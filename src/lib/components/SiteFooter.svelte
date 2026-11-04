<script>
  import { page } from "$app/state";
  import PartnerLogos from "$lib/components/PartnerLogos.svelte";
</script>

<footer class="site-footer">
  <div class="footer-info">
    <p class="footer-address">Orpheus Institute · Korte Meer 12, Ghent</p>
    <!-- The full funding statement once, on the entrance page; the logos carry it elsewhere. -->
    {#if page.url.pathname === "/"}
      <p class="footer-text">
        ERC Advanced Grant led by Paulo de Assis funded by the European Research
        Council under the EU Horizon Europe research and innovation programme
        (Grant Agreement No. 101200558).
      </p>
    {/if}
    <div class="footer-links">
      <a class="footer-link contact-link" href="mailto:paulo.deassis@orpheusinstituut.be">paulo.deassis@orpheusinstituut.be</a>
      <a class="footer-link" href="/accessibility">Accessibility statement</a>
      <button class="footer-link preferences-link" type="button" onclick={() => window.dispatchEvent(new Event("pm-cookie-preferences"))}>Cookie preferences</button>
    </div>
  </div>

  <!-- The home hero already carries the logos. -->
  {#if page.url.pathname !== "/"}
    <div class="footer-logos" aria-label="Project partners">
      <PartnerLogos unit={0.03277} orpheusHeight={44} rowGap={6} />
    </div>
  {/if}
</footer>

<style>
  .site-footer {
    position: relative;
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
    margin-top: auto;
    padding: 32px var(--side-gutter, 48px) 40px;
    border-top: 1px solid var(--rule-footer);
    font-size: 13px;
    color: var(--ink-faint);
  }

  .footer-info {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 560px;
  }

  .site-footer p {
    margin: 0;
    font-size: 13px;
    font-weight: 400;
    line-height: 1.6;
    color: var(--ink-faint);
  }

  .footer-links {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 20px;
    margin-top: 4px;
  }

  .footer-link {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    font-size: 13px;
    color: var(--ink-muted);
    cursor: pointer;
  }

  .footer-link:hover {
    color: var(--ink-bright);
    opacity: 1;
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-underline-offset: 4px;
  }

  .contact-link { overflow-wrap: anywhere; }

  .footer-logos {
    display: flex;
  }
</style>
