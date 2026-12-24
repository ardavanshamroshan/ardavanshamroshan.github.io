<div align="center">
  <img src=".github/readme/banner.png" alt="Open source field guide" width="100%">
</div>

# Ardavan Shamroshan’s packages and guides

[Browse the live directory](https://ardavanshamroshan.github.io/) · [GitHub profile](https://github.com/ardavanshamroshan) · [Portfolio](https://ardavanshamroshan.ir/)

## Free GitHub courses

[Browse the four free courses](https://ardavanshamroshan.github.io/#learning). Each one includes a guide or runnable examples.

Start free with [Database Engineering](https://ardavanshamroshan.github.io/database-engineering-fundumentals/fundamentals/), [System Design](https://ardavanshamroshan.github.io/system-design/labs/notification), [Design Patterns](https://ardavanshamroshan.github.io/designpatterns/) or [AI Skills](https://ardavanshamroshan.github.io/ai-skills/).

## Engineering Playground

[English](https://ardavanshamroshan.github.io/engineering-playground/) · [فارسی](https://ardavanshamroshan.github.io/engineering-playground/fa/) · [Browser bookmarks](engineering-playground/bookmarks.html)

The first guide in [Engineering guides](https://ardavanshamroshan.github.io/#docs) collects 20 hands-on resources. Start with OS Visualized, LabEx, Designed to Scale and Breakscale. Use the four shortcuts to visit a site directly. Select a numbered row to preview its exercise, save it, mark it complete or write a private note. Use the status filter next to the list heading to find saved labs. Both languages share progress in the same browser. Export a private JSON backup before switching devices. Importing replaces matching entries after confirmation.

To add a resource, edit [the catalog](template/labs.json) and use a stable, unique ID. Keep the exercise and its Persian translation together. Groups and difficulty levels use zero-based indexes in [the renderer](template/playground.mjs). Add a signed-out 16:10 preview to `engineering-playground/previews/<id>.jpg` when available. Run `node template/sync.mjs --hub-only` to refresh both directories, both guide pages and the bookmarks file. Keep personal notes and exported backups outside this repository.

## Choose a starting point

| Task | Try this |
| --- | --- |
| Attach files to a Filament record | [Filament File Explorer](https://ardavanshamroshan.github.io/filament-file-explorer/) |
| Find an Eloquent N+1 query | [Laravel Quality](https://github.com/ardavanshamroshan/laravel-quality) and its [runnable example](https://github.com/ardavanshamroshan/laravel-quality/tree/main/examples/orders) |
| Explore distributed systems | [Checkout retries](https://github.com/ardavanshamroshan/isib-store) and [replica lag in Laravel for Go](https://github.com/laravel/go-framework/pull/730) |
| Inspect a Python object | [pydd in the browser](https://ardavanshamroshan.github.io/pydd/) or [pydump in a terminal](https://ardavanshamroshan.github.io/pydump/) |
| Study a transaction | [Database Engineering](https://ardavanshamroshan.github.io/database-engineering-fundumentals/) and [System Design](https://ardavanshamroshan.github.io/system-design/) |
| Explore AI workflows | [AI Skills](https://ardavanshamroshan.github.io/ai-skills/) and [Model Routing](https://github.com/ardavanshamroshan/model-routing) |

## Local preview

From this checkout, serve the directory with Python 3.

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [the preview](http://127.0.0.1:8080/) and check the directory links on a narrow screen. Edit [directory.json](template/directory.json) and run `node template/sync.mjs --hub-only` to rebuild the directory with Node 20 or later.

## Shared documentation template

Edit [compact.css](library/compact.css) for shared sizing, colors, buttons and mobile layout. The [illustration sheet](library/plates.webp) contains one illustration per project in a three-column grid. The [project marks](library/marks/) include SVG icons and 32 px and 180 px PNG versions.

The documentation tabs in [Layout.vue](template/Layout.vue) point directly to the database labs, notification lab, design patterns guide and AI getting started guide. Keep these destinations separate from the course indexes. Patterns uses the System Design reader and its own active tab.

The landing pages use the Software Engineering [journal](library/home.css) and [shortcut styles](library/learning-paths.css). The lessons use the [reader theme](library/reader-theme.css). The local [typefaces](library/reference-type.css) keep the title, reading text and monospace labels consistent. The [adapter](library/library.css) isolates this styling from framework defaults. Keep the same typography and responsive breakpoints when editing the templates.

The [renderer](template/library.mjs), [controls](template/controls.mjs) and [stylesheet](library/library.css) define the shared navigation and course layout. The [Vue layout](template/Layout.vue) and [reader styles](template/paths.css) adapt it to VitePress. Each course owns its lesson list and shortcut labels in the home page front matter.

To update the family, check out `system-design`, `ai-skills`, `database-engineering-fundumentals`, `designpatterns`, `filament-file-explorer`, `pydd` and `pydump` next to this repository. Run `node template/sync.mjs`, then `python3 ../filament-file-explorer/docs/_build.py`. Review the changes and build each course before publishing. The sync command writes local copies into these checkouts. It never pushes changes. Each published site serves its own assets.

The Design Patterns landing page links into System Design. The Filament plugin overrides the shared color and font settings in its own stylesheet. Both Python packages use the same journal markup and a MkDocs Material reader. Build each with `mkdocs build --strict`. Keep the language-specific home partials generated from [package.mjs](template/package.mjs).

## Deploy

GitHub Pages serves this user site from the root of `main`. After publishing, verify the [live directory](https://ardavanshamroshan.github.io/) and follow the changed links.

## Persian pages

The Persian locale owns the document direction. Keep code, command names and English-only cells left to right. Edit [Persian styles](library/persian.css), the [VitePress text renderer](template/bidi.mjs) and the [MkDocs hooks](template/persian_docs.py) here before syncing the sites. The hooks run during the build so the text is readable before JavaScript starts.

The shared [Persian font](library/persian.woff2) retains the Estedad weight axis and uses the default kashida length. To regenerate it from the original, run `python3 template/persian_font.py` with FontTools and Brotli installed. Run `node template/sync.mjs` after rebuilding the font.

Check a Persian article at 320 px and desktop width. The sidebar and search belong on the right, with the page outline on the left. Check the order of inline commands and version numbers, paste a Persian query, then switch to an English lesson.
