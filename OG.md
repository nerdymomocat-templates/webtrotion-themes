# Social preview images

The [PNG route](https://github.com/nerdymomocat-templates/webtrotion-astro-notion-cms-website-blog/blob/main/src/pages/og-image/%5Bslug%5D.png.ts) renders a 1200 × 630 image. Pages with an explicit `ogImage` use that URL. A featured image is separate. Set `og-setup.columns` to 1 (default) for a background photo or 2 for a side-by-side photo. Without a usable photo, text gets the full content width. Set `og-setup.excerpt` to `true` to include the post excerpt. The default is `false`. Themed frames show up to two lines of excerpt.

All themes accept four independent Google Fonts settings in `og-setup`. Use `title-font-name` and `title-font-weight` for the title. Use `footnote-font-name` and `footnote-font-weight` for the excerpt and metadata. Choose a weight that the selected Google font supports.

Classic defaults to Kreon 500 and JetBrains Mono 700. Other themes use the light palette, display font (or body font) at 700 and monospace font at 400. If a family supports a limited set of weights, list them in the manifest's `fontWeights` map. The renderer selects the closest listed weight when the weight setting is omitted.

If the selected fonts lack a glyph, the renderer requests a matching Noto font for supported scripts. It sends only the family and weight to Google Fonts. Han characters use Japanese forms when kana appear in the card and Simplified Chinese forms otherwise.

Use `data-title-font="body"` on the root SVG to use the body family when a decorative display font becomes hard to read at thumbnail size.

## Add a custom design

Without artwork, the renderer uses the theme's `og.style`, `og.radius` and `og.pattern` settings. For a custom design, store the SVG as the `og` string in `artwork.json` beside `theme.json`. This frame replaces the border and pattern. No registry change is needed. See [Bauhaus](bauhaus/artwork.json) for an example.

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" data-content="90 820">
  <circle cx="1060" cy="315" r="110" fill="var(--accent)"/>
</svg>
```

- Keep the SVG self-contained. Use paths or shapes for decorations. The renderer draws the text, logo and split image above the SVG.
- Set `data-content` to the left inset and usable width in pixels, separated by a space. The default is `100 1000`. Keep at least 600 pixels of width for two columns. Keep the area from y = 104 to y = 526 clear of prominent artwork.
- For unusually wide lettering, set the average character width in em units with `data-glyph-width`. The default is 0.59. [Arcade](arcade/artwork.json) uses 0.85.
- Keep the center transparent for background images. Use `var(--bg)`, `var(--text)`, `var(--accent)`, `var(--accent-2)`, `var(--link)` and `var(--quote)` for colors that follow palette overrides.

Run `npm test` to check SVG rendering and dimensions. Inspect generated previews at thumbnail size with a short home title, a long post title, an excerpt and a featured image.
