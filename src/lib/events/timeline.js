const months = [
	'january', 'february', 'march', 'april', 'may', 'june',
	'july', 'august', 'september', 'october', 'november', 'december'
];

function isoDate(value) {
	if (typeof value !== 'string') return null;
	const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(value.trim());
	if (!match) return null;
	const [, yearText, monthText, dayText] = match;
	const year = Number(yearText);
	const month = Number(monthText);
	const day = dayText === undefined ? 1 : Number(dayText);
	if (year < 1 || month < 1 || month > 12 || day < 1) return null;
	const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
	const monthLength = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
	if (day > monthLength) return null;
	return {
		datetime: `${yearText}-${monthText}${dayText === undefined ? '' : `-${dayText}`}`,
		order: year * 10000 + month * 100 + day
	};
}

function displayDate(value) {
	const exact = isoDate(value);
	if (exact) return exact;
	if (typeof value !== 'string') return null;
	const match = /^([a-z]+)\s+(\d{4})$/i.exec(value.trim());
	if (!match) return null;
	const name = match[1].toLowerCase();
	const month = months.findIndex((candidate) => name === candidate || name === candidate.slice(0, 3));
	if (month < 0) return null;
	return isoDate(`${match[2]}-${String(month + 1).padStart(2, '0')}`);
}

function titleKey(title) {
	return String(title || 'event')
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '') || 'event';
}

/**
 * One continuous chronology, independent of legacy status or the current date.
 * Explicit ISO startDate wins; otherwise retain the existing month/year dates.
 * A range's optional endDate never moves its start along the timeline. Month-only
 * records keep month precision in <time> rather than inventing a displayed day.
 */
export function prepareTimeline(events = []) {
	const occurrences = new Map();
	return events
		.map((event, index) => {
			const date = isoDate(event.startDate) ?? displayDate(event.date);
			const base = `event-${date?.datetime ?? 'undated'}-${titleKey(event.title)}`;
			const occurrence = (occurrences.get(base) ?? 0) + 1;
			occurrences.set(base, occurrence);
			return {
				event,
				key: `${base}--${occurrence}`,
				datetime: date?.datetime,
				order: date?.order ?? Infinity,
				index
			};
		})
		.sort((a, b) => a.order - b.order || a.index - b.index)
		.map(({ event, key, datetime }) => ({ event, key, datetime }));
}

/**
 * Split a prepared chronology at today for the events list: upcoming entries
 * (today on, plus undated/TBA ones) oldest first, past entries newest first.
 * Month-only dates count as upcoming for their whole month.
 */
export function splitByDate(entries = [], now = new Date()) {
	const pad = (value) => String(value).padStart(2, '0');
	const month = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
	const today = `${month}-${pad(now.getDate())}`;
	const upcoming = [];
	const past = [];
	for (const entry of entries) {
		const datetime = entry.datetime;
		const ahead = !datetime || datetime >= (datetime.length === 7 ? month : today);
		(ahead ? upcoming : past).push(entry);
	}
	return { upcoming, past: past.reverse() };
}
