<script>
  import { onMount } from "svelte";

  const MIN_SCALE = 0.75;

  const applyCompensation = () => {
    const viewport = window.visualViewport;
    const scale = viewport ? viewport.scale : 1;
    const comp = scale < MIN_SCALE ? MIN_SCALE / scale : 1;
    document.documentElement.style.setProperty(
      "--zoom-comp",
      comp.toFixed(3)
    );
  };

  onMount(() => {
    applyCompensation();
    const handler = () => applyCompensation();
    const viewport = window.visualViewport;
    window.addEventListener("resize", handler);
    if (viewport) {
      viewport.addEventListener("resize", handler);
      viewport.addEventListener("scroll", handler);
    }

    return () => {
      window.removeEventListener("resize", handler);
      if (viewport) {
        viewport.removeEventListener("resize", handler);
        viewport.removeEventListener("scroll", handler);
      }
    };
  });
</script>
