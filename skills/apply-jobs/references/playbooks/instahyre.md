# Instahyre (instahyre.com)

**Script first:** `references/jobkit.md`. The steps below are for setup and for when it reports a problem.

Seen 2026-12. Onboarding at `/candidate/onboard/`, four steps. Applying needs the phone number verified first.

1. **Skills**: fresher or professional, full-time or internship, preferred role, up to 20 skills. Skills can be typed as one
   comma-separated string; "CI/CD" splits into two. The first click on Next only closes the skill list, click again.
2. **Preferences**: current city (pick from the list), "Anywhere in India" and "Work From Home" chips, minimum LPA, joining time.
3. **Resume**: internships, degree, file input (use `file_upload`). Course, specialisation, year and college only keep a value
   picked from the list (type, wait, `Return`); a missing college can be added with "Add ...".
4. **Privacy**: phone (`phone`), WhatsApp alerts off by default, gender is required (`gender`).

Then an SMS code: the user types it. Chrome may put the tab to sleep while waiting.
