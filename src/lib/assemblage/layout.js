const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const outerCorners = { "top-left": 0, "top-right": 3, "bottom-right": 4, "bottom-left": 7 };

// The heading and every paragraph share one exclusion area, including their gaps.
export function copyExclusion(panelRect, copyRect, width, height) {
  const scaleX = width / (panelRect.width || 1);
  const scaleY = height / (panelRect.height || 1);
  const left = clamp((copyRect.left - panelRect.left) * scaleX - 18, 0, width);
  const top = clamp((copyRect.top - panelRect.top) * scaleY - 18, 0, height);
  const right = clamp((copyRect.right - panelRect.left) * scaleX + 18, left, width);
  const bottom = clamp((copyRect.bottom - panelRect.top) * scaleY + 18, top, height);
  return { left, top, right, bottom };
}

export function cornerFragments(width, height, exclusion, opposite = false, singleCorner = null) {
  const scale = clamp(width / 640, 0.55, 1);
  const spread = clamp(width * 0.22, 90, 190);
  const topBand = Math.min(110, exclusion.top);
  const bottomBand = Math.min(110, height - exclusion.bottom);
  const placements = [
    [spread * 0.35, topBand * 0.32, -0.12],
    [spread * 0.82, topBand * 0.73, 0.15],
    [width - spread * 0.82, topBand * 0.70, -0.10],
    [width - spread * 0.35, topBand * 0.30, 0.20],
    [width - spread * 0.35, height - bottomBand * 0.32, -0.16],
    [width - spread * 0.82, height - bottomBand * 0.73, 0.09],
    [spread * 0.82, height - bottomBand * 0.70, -0.18],
    [spread * 0.35, height - bottomBand * 0.30, 0.12],
  ];
  return placements.map(([x, y, angle], index) => ({
    x, y, angle, scale,
    length: (index % 2 === 0 ? 66 : 84) * scale,
    visible: (singleCorner === null
      ? (opposite ? index % 4 >= 2 : index % 4 < 2)
      : index === outerCorners[singleCorner]) &&
      (index < 4 ? topBand : bottomBand) >= 50,
  }));
}

export function withinCopy(x, y, exclusion) {
  return x >= exclusion.left && x <= exclusion.right &&
    y >= exclusion.top && y <= exclusion.bottom;
}
