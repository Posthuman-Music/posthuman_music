import assert from 'node:assert/strict';
import test from 'node:test';
import { prepareTimeline, splitByDate } from './timeline.js';

test('existing records become one oldest-to-newest chronology without status divisions', () => {
	const records = [
		{ title: 'May event', date: 'May 2026', status: 'upcoming' },
		{ title: 'February event', date: 'Feb 2026', status: 'past' },
		{ title: 'April event', date: 'Apr 2026', status: 'past' },
		{ title: 'November event', date: 'Nov 2025', status: 'past' }
	];
	const result = prepareTimeline(records);
	assert.deepEqual(result.map(({ datetime }) => datetime), ['2025-11', '2026-02', '2026-04', '2026-05']);
	assert.equal(result.length, records.length);
});

test('new events can be inserted anywhere, with ISO dates supplying day and range precision', () => {
	const upcoming = { title: 'Future range', date: '3–6 Nov 2028', startDate: '2028-11-03', endDate: '2028-11-06', status: 'upcoming' };
	const result = prepareTimeline([
		upcoming,
		{ title: 'Later in November', date: 'November 2028', startDate: '2028-11-15' },
		{ title: 'Existing date', date: 'Nov 2025', status: 'past' },
		{ title: 'Month known', date: 'Autumn programme', startDate: '2028-11' },
		{ title: 'Unknown status', date: 'Apr 2026', status: 'draft' }
	]);
	assert.deepEqual(result.map(({ datetime }) => datetime), ['2025-11', '2026-04', '2028-11', '2028-11-03', '2028-11-15']);
	assert.equal(result[3].event, upcoming);
});

test('unknown and TBA entries remain visible at the end in source order', () => {
	const result = prepareTimeline([
		{ title: 'Date to announce', date: 'TBA' },
		{ title: 'No date yet' },
		{ title: 'Dated event', date: 'May 2026' },
		{ title: 'End only', date: 'TBA', endDate: '2027-04-06' }
	]);
	assert.deepEqual(result.map(({ event }) => event.title), ['Dated event', 'Date to announce', 'No date yet', 'End only']);
	assert.deepEqual(result.slice(1).map(({ datetime }) => datetime), [undefined, undefined, undefined]);
});

test('startDate takes precedence, with valid display dates as a fallback', () => {
	const result = prepareTimeline([
		{ title: 'Override', date: 'May 2026', startDate: '2027-03-02' },
		{ title: 'Fallback', date: 'Feb 2026', startDate: '2026-02-31' },
		{ title: 'ISO display', date: '2026-04-30' }
	]);
	assert.deepEqual(result.map(({ datetime }) => datetime), ['2026-02', '2026-04-30', '2027-03-02']);
});

test('malformed dates do not roll over or invent precision', () => {
	for (const date of ['2026-00', '2026-13', '0000-05', '2026-04-31', '2026-02-29', '2100-02-29', '2028-02-00', '2026-1-1', '2026-02-03T12:00:00Z', '2026', '11/12/2026', 'Notamonth 2026', '', null]) {
		assert.equal(prepareTimeline([{ title: 'Invalid', date }])[0].datetime, undefined, String(date));
	}
	for (const date of ['2028-02-29', '2000-02-29', '2026-01-31']) {
		assert.equal(prepareTimeline([{ title: 'Valid', startDate: date }])[0].datetime, date);
	}
	assert.equal(prepareTimeline([{ date: ' SEPTEMBER 2026 ' }])[0].datetime, '2026-09');
});

test('equal dates retain source order including month-only and the first of that month', () => {
	const items = [
		{ title: 'First', date: 'May 2026' },
		{ title: 'Second', startDate: '2026-05-01' },
		{ title: 'Third', date: 'May 2026' }
	];
	assert.deepEqual(prepareTimeline(items).map(({ event }) => event), items);
});

test('duplicate titles and complete duplicate records receive deterministic unique keys', () => {
	const duplicate = { title: 'Annual Lab', date: 'May 2026' };
	const items = [duplicate, { ...duplicate }, { ...duplicate, date: 'May 2027' }, { title: 'Annual Lab' }, { title: 'Annual Lab' }];
	const keys = prepareTimeline(items).map(({ key }) => key);
	assert.equal(new Set(keys).size, items.length);
	assert.deepEqual(prepareTimeline(items).map(({ key }) => key), keys);
	assert.deepEqual(prepareTimeline([{ title: 'Earlier', date: 'Nov 2025' }, ...items]).slice(1).map(({ key }) => key), keys);
});

test('preparing a timeline does not mutate its source array or records', () => {
	const items = Object.freeze([
		Object.freeze({ title: 'Later', date: 'May 2026' }),
		Object.freeze({ title: 'Earlier', date: 'Nov 2025' })
	]);
	const result = prepareTimeline(items);
	assert.equal(items[0].title, 'Later');
	assert.equal(result[0].event, items[1]);
	assert.notEqual(result, items);
	assert.deepEqual(prepareTimeline([]), []);
	assert.deepEqual(prepareTimeline(), []);
});

test('the events list splits at today: upcoming oldest first, past newest first', () => {
	const entries = prepareTimeline([
		{ title: 'Kickoff', date: 'Feb 2026' },
		{ title: 'This month', date: 'Oct 2026' },
		{ title: 'Earlier today-month', startDate: '2026-10-02' },
		{ title: 'Later this month', startDate: '2026-10-20' },
		{ title: 'Conference', date: 'Nov 2025' },
		{ title: 'To be announced', date: 'TBA' }
	]);
	const { upcoming, past } = splitByDate(entries, new Date(2026, 9, 11));
	assert.deepEqual(upcoming.map((entry) => entry.event.title), ['This month', 'Later this month', 'To be announced']);
	assert.deepEqual(past.map((entry) => entry.event.title), ['Earlier today-month', 'Kickoff', 'Conference']);
});
