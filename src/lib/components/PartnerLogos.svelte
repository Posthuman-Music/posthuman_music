<script>
  // The three partner logos (EU emblem, ERC, Orpheus Institute), shared by the
  // home hero and the footer. Each logo is split into its image (flag, ERC dot
  // circle, Orpheus O/I mark) and its text, cut as tight crops from the files.
  // A two-row grid then aligns them (Paulo, 2026-11-04): the three images are
  // centred on one line, the three texts start on one top line. Within each
  // logo the text keeps its original horizontal position under the image.
  //
  // Each logo has two files: light lettering for the dark view, the original
  // for the light view (switched in app.css). The EU dark file adds the white
  // flag border the EU emblem rules require on dark grounds. The EU and ERC
  // come from one combined file.
  //
  // `unit` is px per artwork unit of the EU/ERC file; the ERC is drawn
  // ERC_SCALE larger than the flag. `orpheusHeight` sets the Orpheus scale
  // (the height its full logo would have). `rowGap` separates images from texts.
  let { unit = 0.04237, orpheusHeight = 57.6, rowGap = 8 } = $props(); // Orpheus −20% (Paulo, 2026-11-04)

  const ERC_SCALE = 1.4;
  const ercScale = unit * ERC_SCALE;
  const orpheusScale = orpheusHeight / 2678;

  const EU_FILE_DARK = { href: "/images/LOGO_ERC-FLAG_EU-dark.png", width: 2907, height: 1276 };
  const EU_FILE_LIGHT = { href: "/images/LOGO_ERC-FLAG_EU.png", width: 2907, height: 1252 };
  const ORPHEUS_FILE_DARK = { href: "/images/logo_light.png", width: 4961, height: 3508 };
  const ORPHEUS_FILE_LIGHT = { href: "/images/logo_full_dark.png", width: 4961, height: 3508 };

  // Visible bounds [x, y, width, height] of each part, measured from the files.
  const LOGOS = [
    {
      label: "Funded by the European Union",
      scale: unit,
      dark: { file: EU_FILE_DARK, image: [6, 5, 1371, 940], text: [57, 970, 1256, 281] },
      light: { file: EU_FILE_LIGHT, image: [41, 16, 1301, 870], text: [57, 946, 1256, 281] }
    },
    {
      label: "European Research Council",
      scale: ercScale,
      dark: { file: EU_FILE_DARK, image: [1845, 24, 893, 894], text: [1658, 1001, 1249, 229] },
      light: { file: EU_FILE_LIGHT, image: [1845, 0, 893, 894], text: [1658, 977, 1249, 229] }
    },
    {
      label: "Orpheus Institute",
      scale: orpheusScale,
      dark: { file: ORPHEUS_FILE_DARK, image: [1547, 499, 1897, 1515], text: [1534, 2235, 1910, 942] },
      light: { file: ORPHEUS_FILE_LIGHT, image: [1547, 499, 1897, 1515], text: [1534, 2235, 1910, 942] }
    }
  ];

  // A few units of margin so antialiased edges aren't shaved; far smaller
  // than the gaps to neighbouring artwork in the files.
  const PAD = 4;
  const viewBox = ([x, y, w, h]) => `${x - PAD} ${y - PAD} ${w + 2 * PAD} ${h + 2 * PAD}`;

  // One crop: its size, and its indent from the left edge of its logo.
  const crop = (bounds, left, scale) => ({
    viewBox: viewBox(bounds),
    style:
      `width: ${((bounds[2] + 2 * PAD) * scale).toFixed(2)}px;` +
      ` height: ${((bounds[3] + 2 * PAD) * scale).toFixed(2)}px;` +
      ` margin-left: ${((bounds[0] - left) * scale).toFixed(2)}px;`
  });

  const parts = LOGOS.flatMap((logo, column) =>
    ["dark", "light"].map((view) => {
      const { file, image, text } = logo[view];
      const left = Math.min(image[0], text[0]);
      return {
        key: `${column}-${view}`,
        view,
        column: column + 1,
        label: logo.label,
        file,
        image: crop(image, left, logo.scale),
        text: crop(text, left, logo.scale)
      };
    })
  );
</script>

<div class="partner-logos" style:--row-gap="{rowGap}px">
  {#each parts as part (part.key)}
    <svg
      class="partner-logo logo-image on-{part.view}"
      style="grid-column: {part.column}; {part.image.style}"
      viewBox={part.image.viewBox}
      role="img"
      aria-label={part.label}
    >
      <image href={part.file.href} width={part.file.width} height={part.file.height} />
    </svg>
    <svg
      class="partner-logo logo-text on-{part.view}"
      style="grid-column: {part.column}; {part.text.style}"
      viewBox={part.text.viewBox}
      aria-hidden="true"
    >
      <image href={part.file.href} width={part.file.width} height={part.file.height} />
    </svg>
  {/each}
</div>

<style>
  .partner-logos {
    display: grid;
    grid-template-rows: auto auto;
    grid-auto-columns: auto;
    column-gap: 28px;
    row-gap: var(--row-gap);
    justify-content: start;
  }

  .partner-logo {
    display: block;
    /* Crops of shared files: nothing outside the viewBox may show. */
    overflow: hidden;
  }

  /* Images centred on one line; texts start on one line below them. */
  .logo-image {
    grid-row: 1;
    align-self: center;
  }

  .logo-text {
    grid-row: 2;
    align-self: start;
  }
</style>
