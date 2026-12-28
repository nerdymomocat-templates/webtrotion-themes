# Webtrotion Themes

Official theme presets for [Webtrotion](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog). The default `classic` theme lives directly in the main Webtrotion repository; all additional presets live here so themes can be iterated on independently or forked into your own theme repository.

## Use a theme in Webtrotion

Choose a preset in your site's `constants-config.json5` and run your normal site build. Webtrotion automatically pulls this repository during build (and caches it by commit SHA).

```json5
"collections-and-listings": {
  "listing-view": "list",
  "reading-navigation": "page",
},
theme: {
  preset: "botanical",
  // Defaults to this repository when omitted. Point to your own fork or repo to use custom themes:
  repo: "https://github.com/nerdymomocat-templates/webtrotion-themes",
  // Optional: pin a branch, tag, or commit SHA
  // ref: "main",
  colors: {},
  "fontfamily-google-fonts": {},
},
```

Edit those fields in their existing sections. Keep the other site settings. List or gallery view, cover visibility, authors and stacked reading are separate choices. Set `"reading-navigation": "stacked"` to open linked pages in adjacent panes.

### Using your own theme repository

1. Fork this repository (or create a minimal repository containing just your custom `<theme-name>/theme.json` and `<theme-name>/style.css` — missing shared files automatically fall back to this repository).
2. Add or edit a preset folder, run `npm test`, and push to GitHub.
3. Set `theme.repo` in your Webtrotion `constants-config.json5` to your repository URL (e.g. `"https://github.com/your-name/webtrotion-themes"` or `"your-name/webtrotion-themes@branch"`) and `theme.preset` to your preset name.

### Local development

When iterating on themes locally alongside a Webtrotion checkout, point Webtrotion directly at your local checkout so edits apply without pushing:

```sh
WEBTROTION_THEMES_DIR=../webtrotion-themes npm run dev
```

You can also override the active preset via `WEBTROTION_THEME_PRESET=botanical`.

## Tag navigation

Win 98 puts the listing directory under **Start → Tags**. On other pages, Start links to the full tag directory when tags exist.

Arcade, Film, Glass, Hardware, Museum, Skeuomorphic, Stationery, System 6 and Terminal place a collapsible index above the listing. In full-preview collections, the other non-Classic presets also place the index beside or below the collection title. In list and gallery views, they keep the directory in the page. On narrow screens, a horizontal tag index with more than three tags shows two tags and an **Expand index** button. These controls reuse the listing’s tag links and counts. With JavaScript disabled, the original listing directory stays visible.

On custom themes, listings with more than three tags and post headers with more than five show the first two linked tags and a **Show more** control with the remaining count. All links remain in the page and work without JavaScript. In Film and Museum, the range and arrow buttons appear only when the gallery scrolls horizontally.

## Suggested palettes and type

Each palette shows background, text and accent, in that order. Leave the color and font maps empty to use the preset defaults. Override individual roles with space-separated RGB channels, for example `colors: { link: { dark: "163 214 181" } }`. The remaining roles keep their defaults. Use `"sans-font-name"` for body text, `"accent-font-name"` for display text and `"mono-font-name"` for code.

| Preset | Page design | Light | Dark | Display / body / code |
| --- | --- | --- | --- | --- |
| `classic` | Original site layout (built-in) | `#F9F9F9` `#22272A` `#CB2941` | `#1C1E20` `#FFFFFF` `#29BC88` | Body / Roboto / Roboto Mono |
| [`arcade`](arcade/theme.json) | Ranked rows, pixel dividers and numbered cartridges | `#F5F6FC` `#14161E` `#B11356` | `#0B0D20` `#EAEEF8` `#FF699D` | Silkscreen / IBM Plex Sans / Share Tech Mono |
| [`bauhaus`](bauhaus/theme.json) | Interlocking poster panels and geometric markers | `#F9F6EB` `#121214` `#BD2718` | `#191715` `#F2EFE8` `#FF6E55` | Jost / Jost / DM Mono |
| [`blueprint`](blueprint/theme.json) | Dimension lines, measured rows and drawing labels | `#EFF6FC` `#0E2448` `#0D4691` | `#072653` `#EEF6FF` `#9EE1FF` | Barlow Condensed / Barlow / Share Tech Mono |
| [`botanical`](botanical/theme.json) | Pressed flowers, fern fronds and specimen labels | `#F8F8EF` `#182F26` `#963950` | `#101B17` `#F6F0EC` `#F494AC` | Fraunces / Lora / Courier Prime |
| [`brutalist`](brutalist/theme.json) | Open ledger and heavy editorial headlines | `#E9E9E4` `#0F100F` `#AE2F06` | `#161717` `#EFEFE8` `#FF7B41` | Archivo Black / Archivo / Space Mono |
| [`crayon`](crayon/theme.json) | Sketchbook spreads and hand-drawn edges | `#FFFBF1` `#242134` `#B82740` | `#181727` `#F6F0E4` `#F47A7E` | Patrick Hand / Nunito Sans / Recursive |
| [`film`](film/theme.json) | Contact sheets and grease-pencil selections | `#F7F4EC` `#211D19` `#AD2D16` | `#141312` `#F7F2E6` `#FF8154` | Barlow Condensed / Source Sans 3 / Courier Prime |
| [`glass`](glass/theme.json) | Frosted navigation and a continuous reading surface | `#F4F8F9` `#131823` `#00658C` | `#0D141B` `#ECF0F8` `#65D8E8` | Manrope / Inter / JetBrains Mono |
| [`hardware`](hardware/theme.json) | Recorder controls and recessed displays | `#EEEEE9` `#1A1B1D` `#AA3909` | `#131718` `#EAEBED` `#FF8340` | Barlow Semi Condensed / Overpass / Azeret Mono |
| [`museum`](museum/theme.json) | Wall labels and typographic ornaments | `#FAF8F2` `#201E1B` `#1E4088` | `#161719` `#F4F2EC` `#92B9F9` | Instrument Serif / DM Sans / DM Mono |
| [`neobrutal`](neobrutal/theme.json) | Offset ink shadows and a featured lead card | `#FFFAF1` `#101012` `#CFF74C` | `#1A141E` `#F6F5F0` `#D8F852` | Syne / Space Grotesk / Space Mono |
| [`risograph`](risograph/theme.json) | Offset inks and an asymmetric cover grid | `#FCF6EA` `#181E38` `#BB1C72` | `#14172C` `#EEECF4` `#F272DD` | Archivo Narrow / Karla / Space Mono |
| [`skeuomorphic`](skeuomorphic/theme.json) | Leather cover, brass rings and dated divider tabs | `#FAF5E6` `#30261F` `#772E1D` | `#24211C` `#F6EBD4` `#F0A477` | Libre Baskerville / Source Sans 3 / IBM Plex Mono |
| [`stationery`](stationery/theme.json) | Graphite, ink and marker strokes on ruled paper | `#FCF9F0` `#182234` `#A82E2E` | `#121B28` `#EAE7E0` `#EE7874` | Caveat / Literata / IBM Plex Mono |
| [`sumi`](sumi/theme.json) | Brushwork, vermilion seals and vertical dates | `#F7F5EF` `#222421` `#A93723` | `#121516` `#EEE7DC` `#EC7A60` | Shippori Mincho / Noto Serif JP / Noto Sans Mono |
| [`swiss`](swiss/theme.json) | Asymmetric columns, numbered sections and aligned dates | `#FBFBF9` `#0E0E0F` `#CA2616` | `#0F0F10` `#F8F8F6` `#FF5944` | Inter / Inter / IBM Plex Mono |
| [`system6`](system6/theme.json) | Monochrome window bars and compact file rows | `#FBFBF8` `#0E0E10` `#0B0C0E` | `#131314` `#F8F8F4` `#F2F2EE` | DotGothic16 / Atkinson Hyperlegible / IBM Plex Mono |
| [`terminal`](terminal/theme.json) | Directory branches and aligned timestamps | `#F2F5ED` `#161E18` `#055C3C` | `#0D110F` `#ECE5CC` `#FFBE5C` | Fira Code / IBM Plex Mono / Fira Code |
| [`washitape`](washitape/theme.json) | Overlapping tape strips and paper edges | `#FBF9F5` `#242637` `#99412F` | `#181929` `#F2F0EA` `#F49486` | Zen Maru Gothic / Figtree / DM Mono |
| [`win98`](win98/theme.json) | Beveled windows and a desktop taskbar | `#E2E3DF` `#101216` `#0C327E` | `#1C222C` `#F0F2F6` `#83BEFF` | Arimo / Arimo / Cousine |

## Build a preset

Run `npm run new-theme -- my-theme` (or copy an existing preset folder) and edit its `theme.json` and `style.css`. Pointing `"$schema": "../theme.schema.json"` inside `theme.json` enables editor autocomplete and validation via [theme.schema.json](theme.schema.json). The manifest selects reusable layouts from [layouts](layouts), a palette, fonts, code highlighting, an icon set, and optional behavior hints (`topicIndexLabel`, `galleryNoun`, `startMenu`). [Icon credits](ICON-CREDITS.md) lists the source collections for [icons.json](icons.json). Each icon specifies its own view box and fill or stroke mode. Match that view box when changing a path.

The build loads [base.css](base.css), the selected layouts, the stacked reader, [article styles](article.css), the preset stylesheet, [people styles](people.css), [Notion contents styles](contents.css) and [responsive spacing](spacing.css). The Notion contents block follows the headings in the post. Its styles are independent of the site navigation in the `toc` layout slot. Use `@layer preset` and scope screen-only styling to screen media. Keep raw HTML and MDX independent. Use the existing color variables so overrides and dark mode work. Use the heading and footnote layouts together. A persistent contents column needs room opposite any margin notes. Check long notes, wide tables, nested headings and pages without an outline.

The standalone RSS reader uses [rss.css](rss.css) with the selected fonts and palette. Scope reader rules to the preset’s `html[data-theme]` attribute. Keep the feed address selectable and the copy control reachable at narrow widths.

Other presets use [search.css](search.css) and per-preset search variables. Classic uses `classic-search.css` inside the main Webtrotion repository.

See [Social preview images](OG.md) for the optional artwork and font settings in each theme.

### Gallery illustrations

Each preset can supply one optional `artwork.json` beside `theme.json`. Its `gallery` array holds trusted SVG strings in selection order. Include a `viewBox` in every drawing. The optional `og` string supplies the social preview frame. For a complete example see [Swiss artwork](swiss/artwork.json).

The built-in sets use eight illustrations each. Use abstract marks and textures so a default illustration does not imply a subject for the post. Cards with featured images keep those images. Classic and themes without gallery artwork display initials. Article covers are independent.

The build inlines each drawing, scopes its IDs to the post and maps `var(--text)`, `var(--bg)`, `var(--accent)`, `var(--accent-2)`, `var(--link)` and `var(--quote)` to the current palette. Each gallery draws from the entire set before reusing an illustration. The post ID and preceding cards determine the selection, so reordering a gallery can change its illustrations.

## Verify

Use the [theme review map](SURFACES.md) to check page layouts, content blocks and interactive states.

Run `npm test` for the CSS, manifest, artwork, OG SVG, and syntax contrast contracts. Also build both listing modes from the same content snapshot in Webtrotion using `WEBTROTION_THEMES_DIR=../webtrotion-themes`. Check the generated pages in both color modes with the preset defaults and again with a common font and palette. Compare Classic with the same routes built from main. Include open toggles, search filters, mobile navigation, overlapping notes, footer controls and a post without a cover. The unit tests alone cannot detect clipped or obscured content.

For a full-preview collection, include entries with and without a cover and check that comments stay on the individual post pages. The Stream check also tests keyboard access to the tag index when present.

To test pagination, serve a local static build with at least three pages of posts. Include a post with four or more tags to exercise the disclosure. Run the following check with Playwright and Chromium. It follows page links at five viewport widths, checks the page width with tags expanded, and exercises visible gallery controls from the keyboard.

```sh
node scripts/check-listings.mjs http://127.0.0.1:4321/posts/
node scripts/check-listings.mjs http://127.0.0.1:4321/collections/stream/
```

To check for collisions between fixed controls and footer links, use a local article with a table of contents. The check covers eight widths from 280 to 1440 pixels.

```sh
node scripts/check-footer.mjs http://127.0.0.1:4321/posts/introducing-webtrotion/
```

For a direct Classic comparison, install Playwright with Chromium in the test environment. Pass two static build directories from the same content snapshot and site settings. Run once for list and once for gallery.

```sh
node scripts/check-classic.mjs /path/to/main/dist /path/to/classic/dist
```

The check compares the route sets and the text, hidden state and bounding boxes of page elements at 320, 768 and 1440 CSS pixels in both color modes. It normalizes the RSS build time and blocks external requests. Verify third-party content, interactions and screenshots separately.
