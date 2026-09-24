<footer class="site-footer anim-surface">
  <div class="container grid two">
    <div class="footer-block">
      <p class="eyebrow">Posthuman Music</p>
      <p class="footer-text">
        ERC Advanced Grant led by Paulo de Assis funded by the European Research
        Council under the EU Horizon Europe research and innovation programme
        (Grant Agreement No. 101200558).
      </p>
      <a class="footer-link" href="/accessibility">Accessibility statement</a>
      <button class="footer-link preferences-link" type="button" onclick={() => window.dispatchEvent(new Event("pm-cookie-preferences"))}>Cookie preferences</button>
    </div>
    <div class="footer-block">
      <p class="eyebrow">Contact</p>
      <a class="footer-text contact-link" href="mailto:paulo.deassis@orpheusinstituut.be">paulo.deassis@orpheusinstituut.be</a>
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
    font-size: var(--text-meta);
  }

  .footer-link {
    font-family: var(--mono);
    font-size: var(--text-small);
    letter-spacing: 0.015em;
    color: var(--panel-text);
  }

  .preferences-link { align-self: flex-start; padding: 0; border: 0; background: none; cursor: pointer; min-height: 32px; }
  .footer-link, .contact-link { border-bottom: 0; }
  .footer-link:hover, .contact-link:hover { text-decoration: underline; text-underline-offset: 4px; }
  .contact-link { overflow-wrap: anywhere; }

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
