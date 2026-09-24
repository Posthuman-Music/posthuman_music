<script>
  import { onMount } from "svelte";

  const MIN_SCALE = 0.75;
  let previousCompensation;

  const applyCompensation = () => {
    const viewport = window.visualViewport;
    const scale = viewport ? viewport.scale : 1;
    const comp = scale < MIN_SCALE ? MIN_SCALE / scale : 1;
    const value = comp.toFixed(3);
    if (value === previousCompensation) return;
    document.documentElement.style.setProperty("--zoom-comp", value);
    previousCompensation = value;
  };

  onMount(() => {
    applyCompensation();
    const handler = () => applyCompensation();
    const viewport = window.visualViewport;
    window.addEventListener("resize", handler);
    if (viewport) {
      viewport.addEventListener("resize", handler);
    }

    return () => {
      window.removeEventListener("resize", handler);
      if (viewport) {
        viewport.removeEventListener("resize", handler);
      }
    };
  });
</script>
