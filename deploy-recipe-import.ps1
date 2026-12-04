# Self-Care Cortex: deploy the recipe import service (Windows PowerShell or pwsh).
# The app itself deploys on push (Amplify). This sets up the one small Lambda that reads recipe pages.
#   .\deploy-recipe-import.ps1             CloudFormation + Lambda code + src\config.ts
#   .\deploy-recipe-import.ps1 -CodeOnly   just the Lambda code
#   .\deploy-recipe-import.ps1 -AmplifyOrigin https://main.d123abc.amplifyapp.com   also allow the Amplify preview URL
param(
  [string]$AwsProfile = 'prismcortex',
  [string]$Region = 'us-east-1',
  [string]$Stack = 'self-care-cortex-recipe-import',
  [string]$AppOrigin = 'https://scc.prismcortex.net',
  [string]$AmplifyOrigin = '',
  [switch]$CodeOnly
)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

function Invoke-Aws {
  $out = & aws @args --profile $AwsProfile --region $Region
  if ($LASTEXITCODE -ne 0) { throw "aws $($args -join ' ') failed (exit $LASTEXITCODE)" }
  return ($out -join "`n")
}
function Step($msg) { Write-Host "`n== $msg" -ForegroundColor Cyan }

if (-not $CodeOnly) {
  Step 'CloudFormation (Lambda + Function URL)'
  & aws cloudformation deploy --template-file infra/recipe-import.yaml --stack-name $Stack `
    --capabilities CAPABILITY_IAM --no-fail-on-empty-changeset `
    --parameter-overrides "AppOrigin=$AppOrigin" "AmplifyOrigin=$AmplifyOrigin" --profile $AwsProfile --region $Region
  if ($LASTEXITCODE -ne 0) { throw 'CloudFormation deploy failed - see the stack events in the AWS console' }
}

$outputs = @{}
(Invoke-Aws cloudformation describe-stacks --stack-name $Stack --query 'Stacks[0].Outputs' --output json | ConvertFrom-Json) |
  ForEach-Object { $outputs[$_.OutputKey] = $_.OutputValue }

Step 'Lambda code'
$zip = Join-Path $env:TEMP 'scc-recipe-import.zip'
if (Test-Path $zip) { Remove-Item $zip }
Compress-Archive -Path backend\recipe-import\*.mjs -DestinationPath $zip
Invoke-Aws lambda update-function-code --function-name $outputs.FunctionName --zip-file "fileb://$zip" | Out-Null
Invoke-Aws lambda wait function-updated --function-name $outputs.FunctionName | Out-Null
Write-Host "Updated $($outputs.FunctionName)"

Step 'src\config.ts'
$url = $outputs.ImportUrl.TrimEnd('/')
$config = @"
// Written by deploy-recipe-import.ps1. A public address (no secrets), so this file is committed.
// While it is empty, the recipe form hides "Import from a link" and offers paste instead.
export const RECIPE_IMPORT_URL = '$url'
"@
$old = if (Test-Path src\config.ts) { Get-Content src\config.ts -Raw } else { '' }
$config | Set-Content -Encoding UTF8 src\config.ts
if ($old.Trim() -ne $config.Trim()) {
  Write-Host 'config.ts changed - commit and push it so the live app turns on link import:' -ForegroundColor Yellow
  Write-Host '  git add src/config.ts; git commit -m "Turn on recipe import"; git push'
} else { Write-Host 'config.ts unchanged' }
