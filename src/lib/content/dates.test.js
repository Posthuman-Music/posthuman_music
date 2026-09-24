import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { formatNewsDate, newsDateOrder } from './dates.js';

test('calendar dates display the same day across time zones and daylight-saving changes', () => {
  const helperUrl = new URL('./dates.js', import.meta.url).href;
  const script = `import { formatNewsDate } from ${JSON.stringify(helperUrl)};
    process.stdout.write(JSON.stringify(['2026-03-28', '2026-11-01', '2024-02-29'].map(formatNewsDate)));`;
  for (const timeZone of ['UTC', 'America/Los_Angeles', 'Europe/Brussels', 'Pacific/Auckland']) {
    const output = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      encoding: 'utf8', env: { ...process.env, TZ: timeZone },
    });
    assert.deepEqual(JSON.parse(output), ['28 March 2026', '1 November 2026', '29 February 2024'], timeZone);
  }
});

test('missing or invalid dates do not become invented calendar dates', () => {
  assert.equal(formatNewsDate(undefined), '');
  assert.equal(formatNewsDate(''), '');
  assert.equal(formatNewsDate('Date to be confirmed'), 'Date to be confirmed');
  assert.equal(formatNewsDate('2025-02-29'), '2025-02-29');
  assert.equal(formatNewsDate('2026-04-31'), '2026-04-31');
  assert.equal(newsDateOrder('2026-04-31'), -Infinity);
});

test('ordering puts the newest calendar dates first and unknown dates last', () => {
  const dates = ['TBA', '2025-11-19', '2026-03-28', '2026-03-23'];
  assert.deepEqual(dates.sort((a, b) => newsDateOrder(b) - newsDateOrder(a)), [
    '2026-03-28', '2026-03-23', '2025-11-19', 'TBA',
  ]);
});
