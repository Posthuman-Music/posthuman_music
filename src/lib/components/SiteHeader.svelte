<script>
  import { onMount, tick } from "svelte";
  import { page } from "$app/state";
  import { replaceState } from "$app/navigation";
  import { navItems } from "$lib/data/navigation.js";
  import { activeSection } from "$lib/stores/scrollSections.js";

  let menuOpen = $state(false);
  let mobileView = $state(false);
  let focusRevision = 0;
  let mounted = false;
  let navBox;
  let toggleButton;

  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const focusSection = (target) => {
    const needsTabIndex = !target.hasAttribute("tabindex");
    if (needsTabIndex) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    if (needsTabIndex) {
      target.addEventListener("blur", () => target.removeAttribute("tabindex"), {
        once: true,
      });
    }
  };

  const closeMenu = async ({ focusTarget = null, returnFocus = true } = {}) => {
    const shouldRestore = menuOpen && mobileView && returnFocus;
    menuOpen = false;
    const revision = ++focusRevision;
    if (!focusTarget && !shouldRestore) return;
    await tick();
    if (!mounted || menuOpen || revision !== focusRevision) return;
    if (focusTarget) focusSection(focusTarget);
    else if (mobileView) toggleButton?.focus({ preventScroll: true });
  };

  const toggleMenu = () => {
    if (menuOpen) {
      closeMenu();
    } else {
      ++focusRevision;
      menuOpen = true;
    }
  };

  const handleNavClick = (event, item) => {
    // Preserve native new-tab/window activation and let the router manage route focus.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (item.section && page.url.pathname === "/") {
      const target = document.getElementById(item.section);
      if (target) {
        event.preventDefault();
        window.dispatchEvent(
          new CustomEvent("pm-nav-scroll", {
            detail: { until: Date.now() + 2500, target: item.section },
          }),
        );
        const offset = window.matchMedia("(max-width: 900px)").matches ? 56 : 0;
        const top = Math.max(0, target.offsetTop - offset);
        window.scrollTo({
          top,
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
        const destination = new URL(window.location.href);
        destination.hash = item.section;
        replaceState(destination, page.state);
        closeMenu({ focusTarget: event.detail === 0 ? target : null });
        return;
      }
    }
    closeMenu({ returnFocus: false });
  };

  onMount(() => {
    mounted = true;
    document.documentElement.dataset.theme = "light";
    const media = window.matchMedia("(max-width: 900px)");
    const syncViewport = () => {
      const leavingMobile = mobileView && !media.matches;
      const enteringMobile = !mobileView && media.matches;
      const navHadFocus = navBox?.contains(document.activeElement);
      mobileView = media.matches;
      if (leavingMobile) {
        const toggleHadFocus = document.activeElement === toggleButton;
        closeMenu({ returnFocus: false });
        if (toggleHadFocus) {
          const revision = focusRevision;
          tick().then(() => {
            if (mounted && !mobileView && revision === focusRevision) {
              (navBox?.querySelector("a[aria-current]") ?? navBox?.querySelector("a"))?.focus({ preventScroll: true });
            }
          });
        }
      } else if (enteringMobile && !menuOpen && navHadFocus) {
        const revision = ++focusRevision;
        tick().then(() => {
          if (mounted && mobileView && !menuOpen && revision === focusRevision) {
            toggleButton?.focus({ preventScroll: true });
          }
        });
      }
    };
    syncViewport();
    media.addEventListener("change", syncViewport);
    return () => {
      mounted = false;
      ++focusRevision;
      media.removeEventListener("change", syncViewport);
    };
  });

  $effect(() => {
    if (typeof document === "undefined" || !menuOpen || !mobileView) return;
    const surfaces = [document.querySelector("main"), document.querySelector("footer")]
      .filter(Boolean)
      .map((element) => ({
        element,
        hidden: element.getAttribute("aria-hidden"),
        inert: element.getAttribute("inert"),
      }));
    for (const { element } of surfaces) {
      element.setAttribute("aria-hidden", "true");
      element.setAttribute("inert", "");
    }
    const focusTimer = window.setTimeout(() => {
      navBox?.querySelector("a")?.focus({ preventScroll: true });
    }, 0);
    return () => {
      window.clearTimeout(focusTimer);
      for (const { element, hidden, inert } of surfaces) {
        if (hidden === null) element.removeAttribute("aria-hidden");
        else element.setAttribute("aria-hidden", hidden);
        if (inert === null) element.removeAttribute("inert");
        else element.setAttribute("inert", inert);
      }
    };
  });

  $effect(() => {
    if (typeof document === "undefined") return;
    const handleKey = (event) => {
      if (event.key === "Escape" && menuOpen && mobileView) {
        event.preventDefault();
        closeMenu();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  });

  const isActive = (item) => {
    const { pathname } = page.url;
    if (item.section && pathname === "/") {
      return $activeSection === item.section;
    }
    if (item.path) {
      return pathname === item.path || pathname.startsWith(`${item.path}/`);
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };
</script>

<header class="site-header">
  <button
    class="nav-toggle"
    type="button"
    aria-controls="primary-nav"
    aria-expanded={menuOpen}
    aria-label={menuOpen ? "Close menu" : "Open menu"}
    onclick={toggleMenu}
    bind:this={toggleButton}
  >
    <span>{menuOpen ? "Close" : "Menu"}</span>
    <span class="bars" aria-hidden="true"></span>
  </button>

  <div
    class="nav-box"
    class:open={menuOpen}
    id="primary-nav"
    inert={mobileView && !menuOpen}
    aria-hidden={mobileView && !menuOpen ? "true" : undefined}
    bind:this={navBox}
  >
    <nav class="nav" aria-label="Primary">
      {#each navItems as item (item.href)}
        <a
          class:active={isActive(item)}
          aria-current={isActive(item) ? (item.section && page.url.pathname === "/" ? "location" : "page") : undefined}
          href={item.href}
          onclick={(event) => handleNavClick(event, item)}
        >
          {item.label}
        </a>
        {#if item.label === "Ethics"}
          <span class="nav-separator" aria-hidden="true"></span>
        {/if}
      {/each}
    </nav>
  </div>
</header>

{#if menuOpen}
  <div
    class="menu-backdrop"
    role="presentation"
    aria-hidden="true"
    onclick={() => closeMenu()}
  ></div>
{/if}

<style>
  .site-header {
    position: fixed;
    top: 50%;
    left: var(--nav-inset);
    width: var(--nav-width);
    height: auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 22px;
    z-index: 1100;
    transform: translateY(-50%);
  }

  .nav-box {
    position: relative;
    width: calc(100% - 18px);
    padding: 12px 14px 10px;
    color: var(--panel-text);
    border: none;
    border-radius: 6px;
  }

  .nav {
    display: grid;
    align-content: start;
    font-family: var(--mono);
    font-size: 19px;
    letter-spacing: 0.04em;
    text-transform: none;
    color: var(--panel-text);
  }

  .nav a {
    position: relative;
    color: var(--panel-text);
    padding: 2px 4px;
    border: 1px solid transparent;
    display: inline-flex;
    background: transparent;
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    cursor: pointer;
  }

  .nav a.active {
    color: var(--panel-text);
  }

  .nav a::before {
    position: absolute;
    top: 50%;
    left: -7px;
    width: 2px;
    height: 12px;
    background: currentColor;
    content: "";
    transform: translateY(-50%) scaleY(0);
    transition: transform 180ms ease;
  }

  .nav a.active::before {
    transform: translateY(-50%) scaleY(1);
  }

  .nav a:hover {
    color: #666666;
  }

  .nav-separator {
    height: 1px;
    background: var(--panel-border);
    margin: 6px 0 8px;
  }

  .nav-toggle {
    display: none;
    border-radius: 0;
    appearance: none;
    -webkit-appearance: none;
  }

  .nav-toggle .bars {
    display: inline-block;
    width: 18px;
    height: 2px;
    background: var(--panel-text);
    position: relative;
  }

  .nav-toggle .bars::before,
  .nav-toggle .bars::after {
    content: "";
    position: absolute;
    left: 0;
    width: 100%;
    height: 2px;
    background: var(--panel-text);
  }

  .nav-toggle .bars::before {
    top: -6px;
  }

  .nav-toggle .bars::after {
    top: 6px;
  }

  @media (max-width: 900px) {
    .site-header {
      width: auto;
      height: auto;
      gap: 0;
      align-items: flex-start;
      pointer-events: none;
      top: var(--nav-inset);
      transform: none;
    }

    .nav-toggle {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border: none;
      color: var(--panel-text);
      font-family: var(--mono);
      text-transform: none;
      letter-spacing: 0.12em;
      font-size: 0.78rem;
      background: var(--surface-bg);
      pointer-events: auto;
      box-shadow: 6px 6px 0 var(--panel-border);
    }

    .nav-box {
      position: fixed;
      top: calc(var(--nav-inset) + 52px);
      left: var(--nav-inset);
      width: min(280px, 82vw);
      max-height: calc(100vh - var(--footer-height) - 96px);
      overflow-y: auto;
      opacity: 0;
      transform: translateY(-8px);
      pointer-events: none;
      transition:
        opacity 0.2s ease,
        transform 0.2s ease;
      background: var(--page-bg);
    }

    .nav-box.open {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .nav {
      font-size: 1.1rem;
      letter-spacing: 0.06em;
    }

    .nav a {
      padding: 10px 8px;
      white-space: nowrap;
    }
  }

  .menu-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.35);
    backdrop-filter: blur(4px);
    z-index: 1050;
    pointer-events: auto;
  }

  @media (min-width: 901px) {
    .menu-backdrop {
      display: none;
    }
  }
</style>
