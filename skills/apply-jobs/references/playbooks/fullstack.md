# FullStack Connect (talent.fullstack.com)

Seen on: FullStack (2026-12). Job page: `talent.fullstack.com/jobs/<uuid>`; the form is the same URL + `/apply`.
No sign-in, one page, no CAPTCHA seen. The role seen asked for 4+ years: check fit first.

## Steps
1. Open `/apply`, then `read_page` (all) once for refs.
2. Fill everything in one or two `browser_batch` calls, in page order.

| Field | Type | Profile key |
|---|---|---|
| First / Last name *, Email *, Phone *, LinkedIn URL * | text | same names (phone with country code) |
| Resume/CV * | file input | resume PDF or DOCX, use `file_upload` |
| Portfolio URL | text | github_url (optional) |
| Current company * | text | employment_status |
| Country *, work authorization *, background check notice * | combobox | current_location, work_authorization |
| Years of IT experience *, years as software engineer * | combobox 0 to 10+ | experience |
| Degree * | combobox: Yes, No, Still Studying, Incomplete | education |
| English level * | combobox, Little to Native | answers.english_proficiency |
| Desired gross salary, local currency * | free text | expected_salary |
| Referred by a team member * | combobox Yes/No | |
| Agentic tools used * | multi-select | |
| Seniority * | combobox: Junior, Mid-level, Senior, Principal | |
| Role questions (production Go/TS/LLM Yes/No, two long answers) | combobox, textarea | answer truthfully; differs per job |

## Quirks
- Combobox: click the ref, type the option, `ArrowDown Enter`. For "Advanced" click the option, since
  "Advanced Low" is listed first.
- Success page says "Application Submitted For <role>".
