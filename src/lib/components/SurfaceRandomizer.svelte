<script>
	import { onMount } from "svelte";

	const randBetween = (min, max) => Math.random() * (max - min) + min;

	const applyRandomSurface = (el) => {
		if (!el || el.dataset.surfaceRand) return;
		el.dataset.surfaceRand = "1";
		const angle = randBetween(95, 135).toFixed(2);
		const posX = randBetween(0, 100).toFixed(1);
		const posY = randBetween(30, 70).toFixed(1);
		const shiftX = Math.round(randBetween(-60, 60));
		const shiftY = Math.round(randBetween(-60, 60));
		const shift2X = Math.round(randBetween(-90, 90));
		const shift2Y = Math.round(randBetween(-90, 90));
		const scale = randBetween(0.96, 1.06).toFixed(2);
		const scale2 = randBetween(0.92, 1.08).toFixed(2);

		el.style.setProperty("--surface-angle", `${angle}deg`);
		el.style.setProperty("--surface-pos", `${posX}% ${posY}%`);
		el.style.setProperty("--surface-shift-x", `${shiftX}px`);
		el.style.setProperty("--surface-shift-y", `${shiftY}px`);
		el.style.setProperty("--surface-shift2-x", `${shift2X}px`);
		el.style.setProperty("--surface-shift2-y", `${shift2Y}px`);
		el.style.setProperty("--surface-scale", scale);
		el.style.setProperty("--surface-scale2", scale2);
	};

	onMount(() => {
		if (typeof document === "undefined") return;

		const applyAll = (root = document) => {
			root
				.querySelectorAll(".anim-surface.anim-static")
				.forEach(applyRandomSurface);
		};

		applyAll();

		const observer = new MutationObserver((mutations) => {
			for (const mutation of mutations) {
				for (const node of mutation.addedNodes) {
					if (!(node instanceof HTMLElement)) continue;
					if (node.matches(".anim-surface.anim-static")) {
						applyRandomSurface(node);
					}
					if (node.querySelectorAll) {
						node
							.querySelectorAll(".anim-surface.anim-static")
							.forEach(applyRandomSurface);
					}
				}
			}
		});

		observer.observe(document.body, { childList: true, subtree: true });

		return () => observer.disconnect();
	});
</script>
