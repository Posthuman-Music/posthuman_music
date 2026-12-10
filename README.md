# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project in the current directory
npx sv create

# create a new project in my-app
npx sv create my-app
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

## Maintaining events

Add or edit records in `src/lib/data/events.js`. Keep the existing title, display date, location, type, summary, image and link fields. The horizontal timeline automatically orders all records from oldest to newest and keeps undated/TBA events visible at the end. The legacy `status` field does not split or hide records, so events need no manual move when their date passes.

Existing dates such as `Nov 2025` work as they are. For a precise date or a range, optionally supply `startDate: '2027-05-12'` and `endDate: '2027-05-14'`, retaining a readable display `date` such as `12–14 May 2027`. A month-only `startDate: '2027-05'` is also supported. Ordering uses the start date; omit it until known rather than guessing a day. The complete timeline and its future branches always fit the available width. New records are positioned automatically. When space becomes tight, consecutive events share a compact marker; selecting it opens all their details. No manual grouping, navigation or layout updates are needed as the archive grows.

Timeline thumbnails use the existing `image` field. Titles wrap in full, with the timeline height adjusting to fit. Small groups of up to three events show each title and thumbnail; larger archive groups retain a compact event-count preview and open all full details on selection. Events without an image simply display their title.

Give new events a unique, permanent `id` (for example `creative-lab-02`). Detail links use that ID, so keep it unchanged when updating the title or date. Older entries without an ID still work using a generated date/title key. Profiles, events and publications offer Copy link; their detail windows reopen from the URL and support browser Back/Forward. Directly opened links close within the platform.

## Maintaining news and glossary entries

News and glossary entries are maintained directly in the repository, including through team members' AI agents. The former login and browser editor at `/admin/` have been removed; existing entries and uploaded images are retained.

Edit `src/lib/data/news.json` for news and `src/lib/data/glossary.json` for glossary entries, keeping each file's existing JSON structure. Preserve existing entries when adding new ones. Changes merged or pushed to `main` are published by Netlify on the next successful build.

News supports optional `link` and `linkLabel` fields. Dates are calendar dates (`YYYY-MM-DD`) and are displayed consistently across time zones. Separate paragraphs with blank lines. Put news images in `static/images/news/` and reference them with `/images/news/` URLs.

Glossary search includes both terms and definitions, and each concept has a permanent entry page. Glossary entry pages and `sitemap.xml` are generated during the build from the same glossary data. Adding or editing a term in `src/lib/data/glossary.json` takes effect on the next build. All term pages are served as static HTML; the sitemap includes them alongside the existing public pages, without a separate manual list of terms to maintain.

## Content images

Original image assets are retained. Responsive WebP copies and the lookup manifest are generated with `python3 scripts/generate-images.py` (requires Python Pillow with WebP support; AVIF sources additionally need Pillow 11.3 or newer). Run it after changing content images; new or remote images without generated variants still display normally. PNG, JPEG and AVIF sources are all resized, so a full-resolution AVIF portrait is no longer sent whole to a thumbnail; if the installed Pillow cannot read AVIF, those sources are skipped with a notice and keep using their original files. The generator never upscales images.

## Analytics preferences

Google Analytics loads only after an explicit analytics acceptance, and only on the existing approved production domains. Declining disables collection and clears analytics cookies. Cookie preferences in the footer reopens the choice. The previous generic preference cookie is not treated as analytics consent.

## Checks

Run `npm test` for interaction, layout, date/search, history and analytics checks, then `npm run build` for client/server compilation and static prerendering.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.
