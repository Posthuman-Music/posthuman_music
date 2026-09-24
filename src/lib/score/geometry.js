// Segment boundaries are carried by the history, so a rest can never be bridged
// by a curve, its parallel traces, or the faint staff beneath it.
export function voiceGeometry(lane, { edge, unit, visibleUnits, baseline, pitchUnit }) {
  const firstVisible = lane.records.findIndex((record) => record.at >= lane.distance - visibleUnits);
  const first = firstVisible < 0 ? Math.max(0, lane.records.length - 1) : Math.max(0, firstVisible - 1);
  const history = lane.records.slice(first);
  const pointFor = (record) => ({
    x: edge - (lane.distance - record.at) * unit,
    y: baseline - record.pitch * pitchUnit,
    record,
  });
  const segments = [];
  for (const record of history) {
    if (segments.at(-1)?.id !== record.segment) {
      segments.push({ id: record.segment, points: [] });
    }
    segments.at(-1).points.push(pointFor(record));
  }

  const last = lane.records.at(-1);
  const head = last && !lane.resting
    ? { x: edge, y: baseline - last.pitch * pitchUnit, record: null }
    : null;
  if (head && segments.length && segments.at(-1).points.at(-1).x < edge) {
    segments.at(-1).points.push(head);
  }
  const mark = history.findLast((record) => record.mark);
  return { segments, head, lastMark: mark ? pointFor(mark) : null };
}
