const HISTORY_END = 82;
const MAX_NODES = 10;
const LABEL_GAP = 12;

/**
 * Two alternating rows share a single, completely visible chronology. The last
 * 18% of its width is always reserved for the future branches. As the archive
 * grows, consecutive entries share a node instead of reducing readable labels
 * or making the timeline scroll. `x` and `labelWidth` are pixels; `historyEnd`
 * is a percentage. Labels are centered on their node's x coordinate.
 */
export function layoutTimeline(entries = [], width = 1000) {
	const safeWidth = Number.isFinite(width) ? Math.max(250, width) : 1000;
	const historyWidth = safeWidth * (HISTORY_END / 100);
	const labelWidth = Math.min(300, Math.max(96, safeWidth * 0.29));
	// Same-row nodes are two positions apart. Reserve a gap between their labels.
	const capacity = Math.max(1, Math.min(MAX_NODES,
		Math.floor(1 + 2 * (historyWidth - labelWidth) / (labelWidth + LABEL_GAP))
	));
	const count = Math.min(entries.length, capacity);
	const nodes = Array.from({ length: count }, (_, index) => {
		const start = Math.floor(index * entries.length / count);
		const end = Math.floor((index + 1) * entries.length / count);
		const group = entries.slice(start, end);
		return {
			key: group.length === 1
				? group[0].key
				: `group:${JSON.stringify([group[0].key, group.at(-1).key])}`,
			entries: group,
			x: count === 1
				? historyWidth / 2
				: labelWidth / 2 + (index / (count - 1)) * (historyWidth - labelWidth),
			side: index % 2 === 0 ? 'above' : 'below',
			labelWidth
		};
	});
	return { nodes, historyEnd: HISTORY_END };
}
