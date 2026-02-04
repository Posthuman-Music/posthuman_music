<script>
  import { page } from "$app/state";

  const showCms = $derived.by(() => page.url.pathname === "/news");
</script>

<footer class="site-footer anim-surface">
  <div class="container grid two">
    <div class="footer-block">
      <p class="eyebrow">Posthuman Music</p>
      <p class="footer-text">
        ERC Advanced Grant led by Paulo de Assis funded by the European Research
        Council under the EU Horizon Europe research and innovation programme
        (Grant Agreement No. 101200558).
      </p>
    </div>
    <div class="footer-block">
      <p class="eyebrow">Contact</p>
      <p class="footer-text">paulo.deassis@orpheusinstituut.be</p>
      {#if showCms}
        <a class="footer-link" href="/admin/">CMS login</a>
      {/if}
    </div>
  </div>
</footer>

<style>
  .site-footer {
    position: static;
    width: 100%;
    min-height: var(--footer-height);
    display: grid;
    grid-template-columns: calc(var(--nav-inset) + var(--nav-width)) minmax(0, 1fr);
    align-items: center;
    border-top: none;
    padding: 36px var(--gutter) 45px;
    margin-top: auto;
    color: var(--panel-text);
    scroll-snap-align: end;
  }

  .site-footer p {
    color: var(--panel-text);
  }

  .site-footer .eyebrow {
    color: var(--panel-text);
  }

  .footer-block {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .site-footer .container {
    width: fit-content;
    max-width: 100%;
    justify-content: center;
    column-gap: clamp(48px, 8vw, 140px);
    margin-right: 0;
    grid-column: 2;
    justify-self: center;
  }

  .footer-text {
    max-width: 420px;
    font-size: 0.8rem;
  }

  .footer-link {
    font-family: var(--mono);
    font-size: 0.65rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--panel-text);
  }

  @media (max-width: 900px) {
    .site-footer {
      grid-template-columns: 1fr;
    }

    .site-footer .container {
      grid-column: 1;
      justify-self: center;
    }
  }
</style>
