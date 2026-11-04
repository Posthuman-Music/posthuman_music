// Easing for the live particle field. Everything is time-based (seconds), so
// the motion feels the same on 60 Hz and 120 Hz displays.

/** Ease-in-out sine: gentle start, gentle arrival. t in [0, 1]. */
export const easeInOutSine = (t) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

/**
 * Critically damped follow (no overshoot, no bounce): moves `s.x` towards
 * `target`, carrying velocity `s.v` so changes of direction stay smooth.
 * `smoothTime` is roughly the seconds it takes to arrive.
 * (Game Programming Gems 4, §1.10.)
 * @param {{ x: number, v: number }} s
 */
export function smoothDamp(s, target, smoothTime, dt) {
	const omega = 2 / Math.max(1e-4, smoothTime);
	const k = omega * dt;
	const decay = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k);
	const change = s.x - target;
	const temp = (s.v + omega * change) * dt;
	s.v = (s.v - omega * temp) * decay;
	s.x = target + (change + temp) * decay;
	return s.x;
}

/** Exponential decay of `value` with the given half-life (seconds). */
export const decay = (value, halfLife, dt) => value * 0.5 ** (dt / halfLife);

/** True once a follower has, for the eye, arrived and stopped. */
export const settled = (s, target, eps = 0.01) => Math.abs(s.x - target) < eps && Math.abs(s.v) < eps;
