# Wellfound (wellfound.com)

**Script first:** `references/jobkit.md`. The steps below are for setup and for when it reports a problem.

Seen 2026-12. Applying happens on the site, signed in. No resume upload per job: the profile and its CV are sent.

## Find jobs
- `/jobs` with the Filters dialog (role, location, Full Time, 0-1 years). The list loads more on `End`.
- `/role/l/<role>/india?page=N` (ai-engineer, full-stack-engineer, backend-engineer, python-developer) shows pay and
  years on each card, read with `get_page_text`. A same-origin `fetch` of these pages also works for collecting links.
- Read the description before applying: the card's years and the text often disagree (no years on the card, "4+ years" inside).
- Prefer "Actively Hiring", "Recruiter recently active" and "Top 5% of responders". Skip posts whose text names another company.

## Apply
1. Job page > **Apply** opens a dialog with one free-text question. There are no other fields.
2. Yellow box "does not support the locations on your profile": choose **I can relocate to...**, open the list, pick the
   city. Only then do the text box and the button work.
3. Fill the text box with `form_input`. Right after it is enabled the first `form_input` sets nothing, so repeat it.
   Then click it, press `ctrl+End space BackSpace`, and check a screenshot.
4. **Send application** queues it for 5 minutes (toast with Undo), then offers a video intro: ignore it.
5. Confirm on `/jobs/applications`: Scheduled, then Pending once delivered.

## Profile
- Click labels, not radio or checkbox inputs. Each text section has its own Save.
