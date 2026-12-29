// node jobkit.test.js
const assert = require('node:assert');
const { maxLakh, yearsAsked, cardFits } = require('./jobkit.js');
assert.equal(maxLakh('₹5L – ₹14L • No equity'), 14);
assert.equal(maxLakh('₹80L – ₹1.2Cr'), 120);
assert.equal(maxLakh('No equity'), null);
assert.deepEqual(yearsAsked('Need 4+ years, or 0-2 yrs with 3 to 5 years of Go'), ['4+ years', '0-2 yrs', '3 to 5 years']);
const o = { maxYears: 2, minLakh: 10, activeOnly: true };
const job = { title: 'AI Engineer', min: 1, pay: '₹8L – ₹12L', active: true };
assert.ok(cardFits(job, o));
assert.ok(cardFits({ ...job, min: null, pay: null }, o));
for (const bad of [{ title: 'Sr. AI Engineer' }, { min: 4 }, { pay: '₹5L – ₹8L' }, { active: false }]) assert.ok(!cardFits({ ...job, ...bad }, o));
console.log('ok');
