// Page script for apply-jobs: runs inside the signed-in Wellfound or Instahyre tab and returns short text.
// Usage and options: references/jobkit.md. Holds no personal data. Never sends unless called with {send: true}.
(() => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const visible = e => e.offsetParent !== null;
  const button = re => [...document.querySelectorAll('button')].find(b => visible(b) && re.test(b.textContent.trim()));
  const SENIOR = /\b(senior|sr|staff|lead|principal|distinguished|head|architect|manager|director|vp|intern|internship)\b/i;

  // Highest yearly pay in lakh, or null when the card shows none.
  const maxLakh = pay => {
    const n = [...(pay || '').matchAll(/₹\s*([\d.]+)\s*(L|Cr)/gi)].map(m => m[1] * (/cr/i.test(m[2]) ? 100 : 1));
    return n.length ? Math.max(...n) : null;
  };
  // What the text itself asks for: cards often say 0 years when the description says 4+.
  const yearsAsked = text =>
    [...new Set((text.match(/\d+\s*(?:\+|(?:-|–|to)\s*\d+\s*\+?)?\s*(?:years?|yrs?)\b/gi) || []).map(s => s.replace(/\s+/g, ' ')))].slice(0, 4);
  const cardFits = (j, o) =>
    !SENIOR.test(j.title) && (j.min || 0) <= o.maxYears && (maxLakh(j.pay) === null || maxLakh(j.pay) >= o.minLakh) && (!o.activeOnly || j.active);

  // The tool cuts every returned string at 1,000 characters, so long text goes back in pieces.
  const pieces = (text, max) => text.slice(0, max).match(/[\s\S]{1,950}/g) || [];
  const plain = html => new DOMParser().parseFromString((html || '').replace(/<(br|\/p|\/li|\/h\d)[^>]*>/gi, '\n'), 'text/html')
    .body.textContent.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();

  const seen = () => new Set(JSON.parse(localStorage.getItem('jobkit_seen') || '[]'));
  const skip = (...ids) => {
    const s = seen();
    ids.flat().forEach(i => s.add(String(i).split('-')[0]));
    localStorage.setItem('jobkit_seen', JSON.stringify([...s]));
    return `${s.size} jobs will not be shown again`;
  };
  const today = () => new Date().toLocaleDateString('en-CA');

  const wfData = async path => {
    const r = await fetch(path);
    const el = r.ok && new DOMParser().parseFromString(await r.text(), 'text/html').querySelector('#__NEXT_DATA__');
    if (!el) throw new Error(`stop: ${path} gave ${r.status} without job data (bot check, sign-in or a site change)`);
    return JSON.parse(el.textContent).props.pageProps.apolloState.data;
  };
  const wfJob = async slug => {
    const data = await wfData('/jobs/' + slug);
    const job = data['JobListing:' + slug.split('-')[0]];
    if (!job) throw new Error('job is closed or not found: ' + slug);
    return { job, company: data[job.startup.__ref].name, text: plain(job.descriptionHtml || job.description) };
  };

  const wellfound = {
    async search({ roles, place = 'india', pages = 2, maxYears = 2, minLakh = 0, activeOnly = true, limit = 12 }) {
      const old = seen(), found = new Map();
      for (const role of roles) for (let p = 1; p <= pages; p++) {
        const data = await wfData(`/role/l/${role}/${place}?page=${p}`);
        for (const s of Object.values(data)) {
          if (s.__typename !== 'StartupResult') continue;
          for (const ref of s.highlightedJobListings || []) {
            const j = data[ref.__ref];
            const card = { slug: `${j.id}-${j.slug}`, title: j.title, company: s.name, pay: j.compensation, min: j.yearsExperienceMin,
              places: (j.locationNames || []).slice(0, 3).join('/'), active: (s.badges || []).some(b => /ACTIVELY_HIRING/.test(b.__ref)) };
            if (!old.has(j.id) && cardFits(card, { maxYears, minLakh, activeOnly })) found.set(j.id, card);
          }
        }
        await sleep(700);
      }
      const out = [];
      let locked = 0, checked = 0;
      for (const [id, c] of found) {
        if (out.length >= limit) break;
        checked++;
        const { job, text } = await wfJob(c.slug).catch(e => { if (/^stop/.test(e.message)) throw e; return {}; });
        await sleep(700);
        // Wellfound's own check: with this error the form is greyed out, so the job can't be applied to.
        if (!job || job.currentUserQualificationReport?.errors?.includes('LOCATION_MISMATCH')) { locked++; skip(id); continue; }
        out.push([c.slug, c.company, c.title, c.pay, c.places, `card ${c.min ?? '?'}y`, `text ${yearsAsked(text).join(', ') || 'no years'}`].join(' | '));
      }
      return [`${out.length} shown, ${locked} closed to this location, ${found.size - checked} not checked yet`, ...out];
    },
    async read(slug, max = 2800) {
      const { job, company, text } = await wfJob(slug);
      return [`${company} | ${job.title} | ${job.compensation} | ${(job.skills || []).map(s => s.name || s.displayName || '').join(', ')}`, ...pieces(text, max)];
    },
    // On the job's own page. Without send it fills the form and returns what is in it.
    async apply(note, { send = false } = {}) {
      const slug = location.pathname.split('/')[2] || '', id = slug.split('-')[0];
      if (seen().has(id)) return 'already applied or skipped, nothing done';
      if (!button(/^send application$/i)) {
        for (let i = 0; i < 20 && !button(/^apply( now)?$/i); i++) await sleep(500);
        if (!button(/^apply( now)?$/i)) return 'no Apply button: already applied, closed or signed out';
        button(/^apply( now)?$/i).click();
        for (let i = 0; i < 20 && !button(/^send application$/i); i++) await sleep(300);
      }
      const form = button(/^send application$/i)?.closest('form');
      const boxes = form ? [...form.querySelectorAll('textarea')] : [];
      if (!boxes.length) return 'form not recognised: use the playbook by hand';
      const says = form.innerText.replace(/\n+/g, ' | ').slice(0, 500);
      if (boxes[0].disabled) return 'form is locked (pick a city by hand if it offers "I can relocate to"): ' + says;
      const others = [...form.querySelectorAll('input, select')].filter(e => e.type !== 'hidden' && visible(e));
      if (boxes.length > 1 || others.length) return 'more than one question: use the playbook by hand: ' + says;
      if (!note) return says;
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(boxes[0], note);
      boxes[0].dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(500);
      if (boxes[0].value !== note) return 'the note did not stay in the box, nothing sent';
      if (!send) return 'filled, not sent: ' + says;
      const submit = button(/^send application$/i);
      if (submit.disabled) return 'Send is disabled, nothing sent';
      submit.click();
      for (let i = 0; i < 20 && button(/^send application$/i); i++) await sleep(300);
      if (button(/^send application$/i)) return 'clicked Send but the form is still open: check the page';
      skip(id);
      const [title, company] = document.title.split(' • ')[0].split(' at ');
      return `| ${today()} | ${company} | ${title} | https://wellfound.com/jobs/${slug} | submitted |`;
    },
    async status() {
      const main = document.querySelector('main') || document.body;
      if (location.pathname !== '/jobs/applications') return 'open /jobs/applications first';
      return pieces(main.innerText.replace(/\n+/g, ' | ').replace(/^[\s\S]*?Archived \| /, ''), 2800);
    },
  };

  const API = '/api/v1/candidate_opportunities/candidate_matching?matching=true';
  const ihList = async () => {
    const r = await fetch(API, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`stop: Instahyre gave ${r.status} (signed out or a site change)`);
    return (await r.json()).objects;
  };
  const instahyre = {
    async search() {
      const old = seen();
      const list = (await ihList()).filter(o => !old.has(String(o.job.id)));
      return [`${list.length} new recommended`, ...list.map(o =>
        [o.job.id, o.employer.company_name, o.job.title, o.job.locations, (o.job.keywords || []).join(', '), o.is_strong_match ? 'strong match' : ''].join(' | '))];
    },
    // Opens the job's window on /candidate/opportunities/?matching=true and returns its text.
    async read(id, max = 2800) {
      const card = [...document.querySelectorAll('[ng-click^="openApplyModal"]')]
        .find(e => String(window.angular.element(e).scope()?.opp?.job?.id) === String(id));
      if (!card) return ['job not on this page: open /candidate/opportunities/?matching=true'];
      card.click();
      await sleep(2500);
      const box = [...document.querySelectorAll('.application-modal-close')].find(visible)?.parentElement;
      return box ? pieces(box.innerText.replace(/\s*\n\s*/g, '\n'), max) : ['the job window did not open'];
    },
    async apply(id, { send = false } = {}) {
      if (seen().has(String(id))) return 'already applied or skipped, nothing done';
      const opp = (await ihList()).find(o => String(o.job.id) === String(id));
      if (!opp) return 'not in the recommended list';
      await this.read(id);
      const go = [...document.querySelectorAll('.apply')].find(e => visible(e) && /submitChoice\(opp, true\)/.test(e.getAttribute('ng-click')));
      if (!go || String(window.angular.element(go).scope()?.opp?.job?.id) !== String(id)) return 'Apply button for this job not found, nothing sent';
      if (!send) return `ready, not sent: ${opp.employer.company_name}, ${opp.job.title}`;
      (go.querySelector('button') || go).click();
      await sleep(3000);
      if ((await ihList()).some(o => String(o.job.id) === String(id))) return 'clicked Apply but the job is still listed: check the page';
      skip(id);
      return `| ${today()} | ${opp.employer.company_name} | ${opp.job.title} | https://www.instahyre.com${opp.job.opportunity_url} | submitted |`;
    },
  };

  if (typeof module !== 'undefined') module.exports = { maxLakh, yearsAsked, cardFits };
  else window.kit = { skip, ...(location.hostname.endsWith('instahyre.com') ? instahyre : wellfound) };
})();
