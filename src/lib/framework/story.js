const stages = [
  { id: "01", start: 0.20, end: 0.40, enter: 0.04 },
  { id: "02", start: 0.40, end: 0.60, enter: 0.02 },
  { id: "03", start: 0.60, end: 0.80, enter: 0.02 },
  { id: "04", start: 0.80, end: 1, enter: 0.02 },
];

// Reading positions, also used when a strand is reached through a direct link.
export const stageStops = Object.freeze({
  overview: 0,
  "01": 0.30,
  "02": 0.50,
  "03": 0.70,
  "04": 0.90,
});

function unit(value) {
  if (typeof value !== "number" || Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function smooth(value) {
  const amount = unit(value);
  return amount * amount * (3 - 2 * amount);
}

/**
 * Derive the complete visual state from scroll progress, without retaining a
 * playback direction. Scrolling back therefore retraces the same composition.
 */
export function storyFrame(progress) {
  const position = unit(progress);
  const compact = smooth((position - 0.10) / 0.14);
  const stage = stages.findLast(({ start }) => position >= start);

  if (!stage) return { strandId: null, compact, textOpacity: 0, textOffset: 12 };

  const entering = smooth((position - stage.start) / stage.enter);
  const leaving = stage.id === "04" ? 1 : smooth((stage.end - position) / 0.02);
  const textOpacity = Math.min(entering, leaving);

  return {
    strandId: stage.id,
    compact,
    textOpacity,
    textOffset: 12 * (1 - textOpacity),
  };
}

/**
 * `top` and `height` come from the story wrapper's getBoundingClientRect().
 * The pinned panel fills the viewport below `stickyTop`; progress measures only
 * its available sticky travel, excluding that panel's own height.
 */
export function progressForStory({ top, height, viewportHeight, stickyTop = 0 } = {}) {
  if (![top, height, viewportHeight, stickyTop].every(Number.isFinite)) return 0;
  if (height <= 0 || viewportHeight <= 0) return 0;

  const panelHeight = Math.max(0, viewportHeight - stickyTop);
  const travel = height - panelHeight;
  if (travel <= 0) return top < stickyTop ? 1 : 0;

  return unit((stickyTop - top) / travel);
}
