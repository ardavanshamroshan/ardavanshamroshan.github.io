<div align="center">
  <img src=".github/readme/banner.png" alt="Open source field guide" width="100%">
</div>

# Ardavan Shamroshan’s packages and guides

[Browse the live directory](https://ardavanshamroshan.github.io/) · [GitHub profile](https://github.com/ardavanshamroshan) · [Portfolio](https://ardavanshamroshan.ir/) · [معرفی فارسی](README.fa.md)

I collect the experiments, tools and design decisions from my backend work here. The courses include runnable SQL and Python examples. The project guides show how I build Laravel and FastAPI applications and work with coding agents.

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
| Find an Eloquent N+1 query | [Laravel Quality](https://ardavanshamroshan.github.io/ai-skills/skills/laravel-quality) and its [runnable example](https://github.com/ardavanshamroshan/laravel-quality/tree/main/examples/orders) |
| Explore distributed systems | [Checkout retries](https://github.com/ardavanshamroshan/isib-store) and [replica lag in Laravel for Go](https://github.com/laravel/go-framework/pull/730) |
| Inspect a Python object | [pydd in the browser](https://ardavanshamroshan.github.io/pydd/) or [pydump in a terminal](https://ardavanshamroshan.github.io/pydump/) |
| Study a transaction | [Database Engineering](https://ardavanshamroshan.github.io/database-engineering-fundumentals/) and [System Design](https://ardavanshamroshan.github.io/system-design/) |
| Explore AI workflows | [AI Skills](https://ardavanshamroshan.github.io/ai-skills/) and [Model Routing](https://ardavanshamroshan.github.io/ai-skills/skills/model-routing) |
| Audit and refactor a FastAPI service | [FastAPI Quality](https://ardavanshamroshan.github.io/ai-skills/skills/fastapi-quality) |
| Edit Persian content and check page layout | [Persian Content & RTL UI](https://ardavanshamroshan.github.io/ai-skills/skills/persian-rtl-ui) |
| Generate a modular FastAPI application | [Forge Kit](https://github.com/ardavanshamroshan/forge-kit), [Forge Runtime](https://github.com/ardavanshamroshan/forge-runtime) and [Forge Console](https://github.com/ardavanshamroshan/forge-console) |

## Shared documentation kit

[Layout.vue](template/Layout.vue) defines the article layout. The [index renderer](template/library.mjs) builds the project directories. Update shared typography, spacing, navigation and responsive behavior in [library](library/) and [template](template/). Change project colors in [themes.json](template/themes.json). Each pair contains the light color followed by the dark color.

All readers load the same [compiled stylesheet](library/reader.min.css). The VitePress projects use this repository as a versioned npm dependency. The package builds use [the same renderer](template/build.mjs) with adapters for their content. The Persian and English editions share the layout.

## Manual builds

Use Node 22. For the Python guides, activate a Python environment with the dependencies in `pydd/requirements-docs.txt`. Check out the projects beside this directory.

```sh
npm ci
npm test
npm run build
npm run build -- pydump
npm run build:all
```

The commands write under `dist/<repository>/`. The first build generates this directory and its shared stylesheets. A single project name builds that site. The last command builds all eight sites. None of these commands pushes or deploys.

## Publishing a documentation update

Review the generated files before pushing. For the library, copy the generated home pages, playground and compiled assets into this checkout, keeping the template and CSS sources. For Design Patterns and File Explorer, update `pages/` and `docs/` respectively. The Python guides use their existing `gh-pages` branches.

For System Design, AI Skills and Database Engineering, pin the new library commit in the existing `developer-library` dependency, refresh the npm lockfile, then run the project build. The individual projects own their content and navigation lists. Run `npm run build:all` to preview a template change across the library before updating the project pins.
