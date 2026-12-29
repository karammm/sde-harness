# jobkit: search, read and apply by script (Wellfound, Instahyre)

`scripts/jobkit.js` runs inside the signed-in tab through Claude in Chrome's `javascript_tool` and returns a few
lines of text. Load it at the start of every call, since a page change clears it:

```js
(0,eval)(await (await fetch('https://raw.githubusercontent.com/rajultandi/sde-harness/main/skills/apply-jobs/scripts/jobkit.js')).text());
```

## Wellfound (any wellfound.com page)

| Step | Call |
|---|---|
| Search | `await kit.search({roles:['ai-engineer','full-stack-engineer'], minLakh:10})` |
| Read one | `await kit.read('<id-slug>')` |
| Rule out | `kit.skip(id, id)`: never shown again in this browser |
| See the question | open `/jobs/<id-slug>`, then `await kit.apply('')` |
| Fill, not sent | `await kit.apply('<note>')` |
| Fill and send | `await kit.apply('<note>', {send:true})`: returns the row for `applications.md` |
| Check | open `/jobs/applications`, then `await kit.status()` |

Search options, with defaults: `place:'india'`, `pages:2`, `maxYears:2`, `minLakh:0`, `activeOnly:true`, `limit:12`. Take roles,
place and pay from `profile.json`. Senior and intern titles, jobs already seen and jobs closed to the user's location
are dropped. Jobs that show no pay are kept. "text 4+ years" is what the description asks for: trust it over the card.

## Instahyre (`/candidate/opportunities/?matching=true`)

`await kit.search()`, `await kit.read(id)`, `await kit.apply(id)` (checks only), `await kit.apply(id, {send:true})`. There is no note.

## Rules

- One job per `apply` call, after reading its description, with a note written for that job. No loops over `apply`.
- `{send:true}` only with the approval SKILL.md section 5 asks for.
- An error starting with `stop:` means a bot check, a sign-out or a site change: stop and look at the page once.
- The seen list lives in the browser. If it is ever cleared, refill it with `kit.skip(...)` from the IDs in `applications.md`.
