# Theme review map

Use this map to plan a preset and review its rendered pages. Open the linked source folders in [Webtrotion](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog) to find the markup. The selectors below are entry points. A selector match alone cannot prove that the resulting style is visible, legible or usable.

## Site and discovery

| Source | Location and components | States to compare |
| --- | --- | --- |
| [Base layout](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/layouts/Base.astro) | Page measure, safe areas, header, main, footer, skip link, scroll position | Keyboard entry, sticky and fixed controls, short pages, zoom, print |
| [Header and footer](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/layout) | Brand image, emoji and title, main links, mobile button, RSS, search, theme selector, social links, email feedback | No logo, long title, active link, overflow, wrapped menus, Escape, focus return |
| [Search](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/components/ui/Search.astro) and [runtime](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/components/ui/search-runtime.ts) | Dialog, input, clear button, scope, result groups, titles, matched text, result metadata, keyboard selection | Index loading, offline failure, empty query, zero matches, selected result, narrow screen keyboard |
| [Page routes](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/pages) | Home, custom pages, updates, navigation-only pages, missing page, generated metadata | Empty and short pages, illustrations, content below fold, broken URLs |
| [Post lists](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/listing-layout) | List, gallery, full stream, date, pin, external indicator, title, excerpt, avatar, byline, per-post tags, pagination | One, two and many items, partial last rows, missing cover, unequal lengths, previous or next only |
| [Collections](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/pages/collections) | Directory, count, linked title, description, collection introduction, feed and topic area | Empty, long description, full previews with duplicate headings, no tags |
| [Tags](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/pages/tags) and [topic controls](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/themes/topics.ts) | Directory, count, description popover, selected topic, Start folder, index, inline labels | Many tags, long or multilingual labels, zero descriptions, keyboard, no script |
| [Authors](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/pages/authors) and [people](people.css) | Portrait, initials, name, count, profile header, bio, website and archive | Missing or failed image, single author, crowded grid, long names, large counts |
| [Feed](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/pages/rss) | Subscription actions, copied state, feed entries, media and dates | Direct load, deep link, copied URL, reduced motion, long entries |
| [Social cards](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/pages/og-image) | Preview title, site name, image, pattern, type and background | Long titles, missing cover and non-Latin text. Generated image output needs a separate check |

## Reading and interaction

| Source | Location and components | States to compare |
| --- | --- | --- |
| [Post](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/layouts/BlogPost.astro) and [hero](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/components/layout/Hero.astro) | Cover, background, repositioning, title, summary, authors, dates, tags, reading column | Wide and tall images, no cover, no metadata, multiple authors, long title |
| [Contents](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/components/auto-added-sections/TOC.astro) and [controller](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/scripts/toc-controller.ts) | Rail, minimap, ribbon, top drawer, bottom button, nested links and active heading | No headings, deep nesting, long labels, sticky header, focus and scroll |
| [Stacked panes](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/scripts/stacked-panes.ts) | Pane widths, scrollers, active page, back navigation and separators | Multiple links, narrow pane on wide device, history, close and restore |
| [Notes](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/scripts/margin-notes.ts) and [popovers](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/popover) | Markers, previews, footnotes, citations, connectors, back references and tag descriptions | Adjacent markers, tall notes, tables inside notes, edges, touch, overlap with contents |
| [End matter](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/auto-added-sections) | Markdown copy, links to and from this page, external and media lists, bibliography, cite-this-page code, footnotes, comment tabs | Empty section, copy success, many backlinks, long URLs, mixed scripts, disabled services |
| [Webmentions](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/auto-added-sections/webmentions) | Like avatars, author link, response text, source link, provider attribution | Missing avatar, broken image, long name, unbroken URL, keyboard focus |
| [Floating controls](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/scripts) | Copy, back to top, table of contents, overlay, lightbox, scrolling and print behavior | Two controls visible together, short viewport, landscape, reduced motion and print |

## Notion content

| Source | Elements to inspect | Preserve |
| --- | --- | --- |
| [Block dispatcher](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/components/NotionBlocks.astro) | Children, synced blocks, columns, nested content, generated snippets, injected HTML | Document order, empty paragraphs and author-controlled markup |
| [Text](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/notion-blocks/annotations) | Plain text, bold, italic, underline, strike, link, code, text color, inline background and colored paragraph | Combined formatting, wrapping across lines, author colors, clear link affordances |
| [Blocks](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/notion-blocks) | Heading levels, anchors, lists and numbering, tasks, quote, callout, divider, internal contents | Indentation, checked state, icons, rich children, heading hierarchy |
| [Interactive blocks](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/notion-blocks) | Toggles, headings with children, tab bar, overflow edges, active panel | Selected, focused, collapsed, expanded, inactive panels, keyboard navigation |
| [References](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/notion-blocks) | Page links, inaccessible pages, dates, custom emoji, inline math, mentions, files and PDF preview | Baseline, meaningful fallback text, original destination, download action |
| [Tables](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/components/notion-blocks/Table.astro) and [runtime](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/scripts/datatables.ts) | Row and column headers, numbers, wide breakout, sorting, filters, AND and OR search, row count | Scroll inside the table, long cells, empty matches, header alignment |
| [Technical content](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/notion-blocks) | Inline and display equations, syntax highlighting, code toolbar, copy state, diagrams | Local scrolling, indentation, selection and readable foregrounds |
| [Media](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/tree/main/src/components/notion-blocks/embeds) | Images, captions, expansion, video, audio, bookmarks, native social cards, maps, music and embedded players | Aspect ratio, loaded and failed states, long captions, accessible controls |

## Release checks

1. Compare Classic against the same content and settings on main. Compare text, hidden states, link destinations, dimensions and keyboard order.
2. Compare each preset with its own palette and then with a common palette and font. Hide the names when comparing crops from the middle of a page.
3. Exercise widths of 280, 320, 390, 720, 1024 and 1440 CSS pixels. Repeat around layout breakpoints, at high zoom and in both color modes. Test the narrowest pane separately.
4. Inspect focus, hover, touch, selected, disabled, loading, empty, failed and copied states. Confirm that opening a control never removes the only route to content.
5. Check external integrations separately. Site CSS controls wrappers and local HTML. Cross-origin frames, browser-native media controls, remote comment clients and raw RSS readers control their own internals.
