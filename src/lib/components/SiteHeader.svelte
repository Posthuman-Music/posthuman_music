<script>
  import { onMount, tick } from "svelte";
  import { page } from "$app/state";
  import { navItems } from "$lib/data/navigation.js";

  let menuOpen = $state(false);
  let mobileView = $state(false);
  let focusRevision = 0;
  let mounted = false;
  let navBox;
  let toggleButton;

  // Dark (Mineral) is the default for every visit; the light view is its
  // negative and lasts for the tab's session (see app.html).
  let lightView = $state(false);
  const toggleView = () => {
    lightView = !lightView;
    const theme = lightView ? "mineral-light" : "mineral";
    document.documentElement.dataset.theme = theme;
    try {
      sessionStorage.setItem("pm-theme", theme);
    } catch {}
  };

  const closeMenu = async ({ returnFocus = true } = {}) => {
    const shouldRestore = menuOpen && mobileView && returnFocus;
    menuOpen = false;
    const revision = ++focusRevision;
    if (!shouldRestore) return;
    await tick();
    if (!mounted || menuOpen || revision !== focusRevision) return;
    if (mobileView) toggleButton?.focus({ preventScroll: true });
  };

  const toggleMenu = () => {
    if (menuOpen) {
      closeMenu();
    } else {
      ++focusRevision;
      menuOpen = true;
    }
  };

  const handleNavClick = (event) => {
    // Preserve native new-tab/window activation and let the router manage route focus.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    closeMenu({ returnFocus: false });
  };

  onMount(() => {
    mounted = true;
    lightView = document.documentElement.dataset.theme === "mineral-light";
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
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };
</script>

<header class="site-header" class:overlay={page.url.pathname === "/"}>
  <a
    class="wordmark"
    href="/"
    aria-current={page.url.pathname === "/" ? "page" : undefined}
    onclick={handleNavClick}
  >
    Posthuman Music
  </a>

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
          aria-current={isActive(item) ? "page" : undefined}
          href={item.href}
          onclick={handleNavClick}
        >
          {item.label}
        </a>
      {/each}
    </nav>
  </div>

  <button
    class="view-toggle"
    type="button"
    aria-pressed={lightView}
    aria-label="Light view"
    title={lightView ? "Switch to dark view" : "Switch to light view"}
    onclick={toggleView}
  >
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" stroke-width="1" />
      <path d="M10 1.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
    </svg>
  </button>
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
    position: relative;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding: 28px var(--side-gutter, 48px);
    z-index: 1100;
    font-family: var(--body);
  }

  /* On the home page the header sits over the full-bleed hero. */
  .site-header.overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
  }

  .wordmark,
  .nav a {
    border-bottom: 1px solid transparent;
    transition: color 0.2s ease, border-color 0.2s ease;
  }

  .wordmark:hover,
  .nav a:hover {
    opacity: 1;
  }

  .wordmark {
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink);
  }

  .wordmark:hover {
    color: var(--ink-bright);
    border-color: transparent;
  }

  .nav {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 26px;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
  }

  .nav a {
    color: var(--ink-muted);
    padding-bottom: 3px;
  }

  .nav a:hover {
    color: var(--ink-bright);
    border-color: transparent;
  }

  .nav a.active {
    color: var(--ink-bright);
    border-color: var(--accent);
  }

  /* The nav takes the free space so the view toggle sits at the far right. */
  .nav-box {
    margin-left: auto;
  }

  .view-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin: -12px -12px -12px 0;
    padding: 0;
    border: none;
    border-radius: 0;
    background: transparent;
    color: var(--ink-muted);
    cursor: pointer;
    transition: color 0.2s ease;
  }

  .view-toggle:hover {
    color: var(--ink-bright);
  }

  .view-toggle:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -6px;
  }

  .view-toggle svg {
    width: 18px;
    height: 18px;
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
    height: 1px;
    background: currentColor;
    position: relative;
  }

  .nav-toggle .bars::before,
  .nav-toggle .bars::after {
    content: "";
    position: absolute;
    left: 0;
    width: 100%;
    height: 1px;
    background: currentColor;
  }

  .nav-toggle .bars::before {
    top: -5px;
  }

  .nav-toggle .bars::after {
    top: 5px;
  }

  @media (max-width: 900px) {
    .site-header {
      flex-wrap: nowrap;
      padding-block: 18px;
    }

    .view-toggle {
      order: 1;
      margin: 0 0 0 auto;
    }

    .nav-toggle {
      order: 2;
      display: inline-flex;
      align-items: center;
      gap: 12px;
      min-height: 44px;
      padding: 0 0 0 12px;
      border: none;
      background: transparent;
      color: var(--ink);
      font-family: var(--body);
      font-size: 14px;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
    }

    .nav-box {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      max-height: calc(100vh - 80px);
      overflow-y: auto;
      padding: 8px var(--side-gutter, 20px) 24px;
      background: var(--panel-bg);
      border-top: 1px solid var(--rule);
      border-bottom: 1px solid var(--rule);
      opacity: 0;
      transform: translateY(-8px);
      pointer-events: none;
      transition:
        opacity 0.2s ease,
        transform 0.2s ease;
    }

    .nav-box.open {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .nav {
      flex-direction: column;
      flex-wrap: nowrap;
      gap: 0;
      font-size: 18px;
      font-weight: 400;
    }

    .nav a {
      display: flex;
      align-items: center;
      min-height: 48px;
      padding: 0;
      border-bottom: 1px solid var(--rule);
    }

    .nav a.active {
      border-bottom-color: var(--accent);
    }
  }

  .menu-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    z-index: 1050;
    pointer-events: auto;
  }

  @media (min-width: 901px) {
    .menu-backdrop {
      display: none;
    }
  }
</style>
