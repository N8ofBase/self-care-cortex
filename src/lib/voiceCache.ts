/*
 * Guided-voice tracks are too many to bundle with the app, so each one downloads the first time it is
 * played and is kept in Cache Storage. After that it plays with no signal.
 */
const CACHE = 'scc-voices-v1'

/** Returns a playable address for `src`, from the cache when it's there. Reports download progress (0–1). */
export async function loadVoice(src: string, onProgress?: (p: number) => void): Promise<string> {
  if (typeof caches === 'undefined') return src // very old browsers: stream it as usual
  try {
    const cache = await caches.open(CACHE)
    let res = await cache.match(src)
    if (!res) {
      const net = await fetch(src)
      if (!net.ok || !net.body) throw new Error(`status ${net.status}`)
      const total = Number(net.headers.get('content-length')) || 0
      const reader = net.body.getReader()
      const chunks: Uint8Array[] = []
      let got = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value); got += value.length
        if (total) onProgress?.(Math.min(1, got / total))
      }
      const blob = new Blob(chunks as BlobPart[], { type: 'audio/mpeg' })
      await cache.put(src, new Response(blob, { headers: { 'content-type': 'audio/mpeg' } }))
      return URL.createObjectURL(blob)
    }
    return URL.createObjectURL(await res.blob())
  } catch {
    return src // offline and not saved yet, or storage is full: try the network directly
  }
}

export async function isVoiceSaved(src: string): Promise<boolean> {
  if (typeof caches === 'undefined') return false
  try { return !!(await (await caches.open(CACHE)).match(src)) } catch { return false }
}
