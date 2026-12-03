# Self-Care Cortex: Content Format Spec

Every piece of app content (recipes, meal plans, workouts, exercises, meditations, affirmations and tips) uses the JSON shapes below so it imports cleanly. Claude follows this file exactly when writing app content.

## Rules for all content

- Output one JSON object per item, or a JSON array when asked for several.
- `id` is a lowercase slug with a type prefix and must be unique: `rec-lentil-soup`, `wo-beginner-full-body-20`, `med-stillness-10`.
- `level` is one of `"beginner"`, `"intermediate"`, `"advanced"`. Default is `"beginner"`.
- `tags` are lowercase words used for filtering in the app (e.g. `"vegetarian"`, `"no-equipment"`, `"evening"`).
- `intention` is optional: one sentence in the thotbot voice. It contains no citations.
- Times are in minutes unless the field name says seconds.
- Amounts use US units (cups, tbsp, oz, lb), with metric in `amount_metric` when useful.

## Common fields

Every item has these:

```json
{
  "id": "rec-lentil-soup",
  "type": "recipe",
  "title": "Cozy Lentil Soup",
  "summary": "One or two sentences shown on the card.",
  "level": "beginner",
  "tags": ["vegetarian", "high-fiber", "batch-cook"],
  "intention": "Optional one-line mindful note.",
  "version": 1
}
```

`type` is one of: `recipe`, `meal_plan`, `workout`, `exercise`, `program`, `meditation`, `affirmation_set`, `tip`.

## Recipe

```json
{
  "id": "rec-lentil-soup",
  "type": "recipe",
  "title": "Cozy Lentil Soup",
  "summary": "...",
  "level": "beginner",
  "tags": ["vegetarian", "vegan", "high-fiber"],
  "intention": "...",
  "version": 1,
  "servings": 4,
  "prep_minutes": 10,
  "cook_minutes": 30,
  "ingredients": [
    { "item": "dry brown lentils", "amount": "1 cup", "amount_metric": "200 g", "section": "pantry" }
  ],
  "steps": ["Rinse the lentils.", "..."],
  "nutrition_note": "Good protein and fiber; plant-based.",
  "allergens": ["none"],
  "swaps": ["Use any canned beans if short on time."]
}
```

`section` (used for grocery lists) is one of: `produce`, `protein`, `dairy`, `grains`, `pantry`, `frozen`, `spices`, `other`.

## Meal plan

```json
{
  "id": "mp-7-day-vegetarian-beginner",
  "type": "meal_plan",
  "title": "...",
  "summary": "...",
  "level": "beginner",
  "tags": ["vegetarian"],
  "version": 1,
  "days": [
    {
      "day": 1,
      "focus": "One-line why for the day.",
      "meals": [
        { "slot": "breakfast", "recipe_id": "rec-overnight-oats", "title": "Overnight Oats" },
        { "slot": "snack", "recipe_id": null, "title": "Apple with peanut butter" }
      ]
    }
  ],
  "grocery_list": [
    { "item": "rolled oats", "amount": "3 cups", "section": "grains" }
  ],
  "prep_tips": ["..."]
}
```

`slot` is one of: `breakfast`, `lunch`, `dinner`, `snack`. `recipe_id` points to a recipe item, or is `null` for simple foods.

## Exercise (library entry)

```json
{
  "id": "ex-wall-push-up",
  "type": "exercise",
  "title": "Wall Push-Up",
  "summary": "...",
  "level": "beginner",
  "tags": ["upper-body", "no-equipment"],
  "version": 1,
  "muscles": ["chest", "shoulders", "triceps"],
  "equipment": ["none"],
  "how_to": ["Stand an arm's length from a wall.", "..."],
  "form_cues": ["Keep a straight line from head to heels.", "..."],
  "common_mistakes": ["..."],
  "easier": "ex-...",
  "harder": "ex-incline-push-up"
}
```

`easier` and `harder` are exercise IDs, or a short text description if no entry exists yet.

## Workout

```json
{
  "id": "wo-beginner-full-body-20",
  "type": "workout",
  "title": "...",
  "summary": "...",
  "level": "beginner",
  "tags": ["full-body", "no-equipment"],
  "intention": "...",
  "version": 1,
  "duration_minutes": 20,
  "equipment": ["none"],
  "blocks": [
    {
      "name": "Warm-up",
      "items": [{ "exercise_id": "ex-march-in-place", "time_seconds": 60 }]
    },
    {
      "name": "Main",
      "rounds": 2,
      "items": [
        { "exercise_id": "ex-wall-push-up", "reps": 10, "rest_seconds": 30 },
        { "exercise_id": "ex-chair-squat", "reps": 10, "rest_seconds": 30 }
      ]
    },
    {
      "name": "Cool-down",
      "items": [{ "exercise_id": "ex-standing-quad-stretch", "time_seconds": 30 }]
    }
  ],
  "effort_guide": "Aim for an effort around 5-6 out of 10; you should be able to talk in short sentences.",
  "safety_note": "Stop and rest if you feel sharp pain, chest pain, dizziness, or unusual shortness of breath."
}
```

Each item uses either `reps` or `time_seconds`. A block's `rounds` defaults to 1.

## Program

```json
{
  "id": "pg-first-4-weeks",
  "type": "program",
  "title": "...",
  "summary": "...",
  "level": "beginner",
  "tags": ["starter"],
  "version": 1,
  "weeks": [
    {
      "week": 1,
      "days": [
        { "day": 1, "workout_id": "wo-beginner-full-body-20" },
        { "day": 2, "workout_id": null, "note": "Rest or an easy walk" }
      ]
    }
  ],
  "progression": "How to step up week to week.",
  "missed_day": "Just pick up where you left off. No need to make it up."
}
```

## Meditation

Structured so the app can show text, run timers, or drive recorded audio.

```json
{
  "id": "med-stillness-10",
  "type": "meditation",
  "title": "Stillness with the Indwelling Spirit",
  "summary": "...",
  "level": "beginner",
  "tags": ["stillness", "morning"],
  "version": 1,
  "duration_minutes": 10,
  "theme": "stillness",
  "sections": [
    {
      "name": "Settling in",
      "approx_minutes": 2,
      "steps": [
        { "kind": "speak", "text": "Find a place where you can be undisturbed..." },
        { "kind": "pause", "seconds": 10 },
        { "kind": "speak", "text": "..." }
      ]
    }
  ],
  "closing_line": "Optional line to carry into the day.",
  "music": {
    "track_id": null,
    "center_hz": 528,
    "nearest_note": "C5 +16 cents",
    "pulse": "Free time, swell every ~10s",
    "palette": "Warm pad, distant ocean bed, single bowl",
    "cues": [
      { "at_seconds": 0, "section": "Settling in", "voice": "Silent", "music": "Ocean bed fades in; pad enters softly on C" },
      { "at_seconds": 380, "section": "Worship and communion", "voice": "Now let a feeling of gratitude rise...", "music": "Single bowl strike on C, let it ring out" }
    ],
    "mix_notes": ["Voice sits on top", "No melodic hooks or percussion"]
  }
}
```

`kind` is `speak` or `pause`. Sections usually follow this order: settling, turning inward, theme, worship or communion, returning.

`music` is the cue sheet Nate composes to. `track_id` is `null` until the finished music track exists, then holds that track's file ID (e.g. `snd-528-stillness-10`). `cues` are in time order, and `at_seconds` is counted from the start of the meditation.

## Affirmation set

```json
{
  "id": "aff-morning-connection",
  "type": "affirmation_set",
  "title": "...",
  "summary": "...",
  "level": "beginner",
  "tags": ["morning"],
  "version": 1,
  "affirmations": ["I begin this day with an open heart.", "..."]
}
```

## Tip

```json
{
  "id": "tip-ten-minute-dinner",
  "type": "tip",
  "title": "...",
  "summary": "...",
  "level": "beginner",
  "tags": ["nutrition", "evening"],
  "version": 1,
  "category": "nutrition",
  "idea": "One idea in a sentence or two.",
  "why": "Why it helps.",
  "try_this": "One small action."
}
```

`category` is one of: `nutrition`, `fitness`, `meditation`, `rest`, `mindset`.
