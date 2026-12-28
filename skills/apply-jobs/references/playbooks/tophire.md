# TopHire (tophire.co)

Seen 2026-12. No job board and no apply button: after a review TopHire introduces the candidate to companies, and roles show up
on `/pipeline`. Finishing the profile is the whole job. Four pages under `/profile/edit/`:

1. `main-info`: current pay (0 if none), expected total and fixed, notice period, city, "Anywhere in India". "Negotiable" and
   "buyout" can stay empty.
2. `skillset`: role type, domain, primary role, two backend and two frontend specialisations ("Let me pick my own" for
   plain JavaScript or TypeScript), up to 8 skills with years, level and last used.
   - Search boxes: type, wait, `Down Return`. `Escape` clears the picks already made.
   - Skill dropdowns: click, then first letter and `Return`. Rows reorder as they are filled, so use refs.
   - Some picked skills show as "Skill 198" until saved.
3. `experience`: years, resume (`file_upload`), work history, education.
4. `complete`: about text, GitHub, website. All optional.
