# Cake on Stick (cakeonstick.com): project rules

The website for the Cake on Stick cakesicle business: a static, bilingual (zh-Hant-TW at
`/`, English at `/en/`) one-page site built with Astro and hosted on GitHub Pages.
`README.md` says where content lives, how to run the checks and how deploys work.

- Work on `dev`: a push there deploys the dev environment. Production deploys only when a
  version tag (`v1.2.0`) is pushed, and the workflow refuses a tag that is not a release:
  named after the version in `package.json`, on a commit that is on `main`, with its entry
  in `CHANGELOG.md`. A push to `main` is built and tested, not published. Pushing the tag
  is the production deploy: it is the owner's, unless he says otherwise in the task. Never
  edit the `gh-pages` branch by hand.
- Run `npm run check` before pushing. After pushing, confirm the Actions run is green.
- Copy lives in `src/content/zh.ts` and `en.ts`, and a season's words in its folder
  (`src/seasons/<name>/season.ts`, both languages side by side). Do not rewrite the owner's
  copy; keep both languages in step (`npm run check:content` compares the content files;
  the type check makes every season have both languages).
- The look started from `cake-on-stick-handoff/design/`. Do not restyle; where the live
  site differs from the prototype (the light hero, since v1.2.0), the site is right. Design
  values are tokens in `src/styles/tokens.css`. A season (`src/seasons/`, switched by
  `season` and `devSeason` in `src/content/settings.ts`) changes the look on purpose, from
  its own stylesheets only. Before a release, check `season` is what the owner wants live.
- The repository is public. Never commit secrets or private data.

## No Chinese servers, no Chinese-made AI

The owner's highest-priority rule; his shared rules hold the full text. Nothing of this project may be stored on, processed by or sent through a server in mainland China, Hong Kong or Macau, and no AI model, cloud service or closed-source software from a company based there may be used, wherever it is hosted. Open-source code is fine whoever wrote it, a person or a company, if it passes the shared rules' three tests: it never connects to a server in those places, has no known security vulnerability, and hides no instructions aimed at AI agents. Before adding a host, region, CDN, font, dependency, AI provider or data store, find out who makes it and where it runs, and say so.

This repo's guard is `scripts/check-site.mjs` plus the "loads nothing from another host" test:
the build fails if the site would load anything from a host other than its own, or if any URL
in the output is not on the list in that script. Adding a host to the list means finding out
where it runs first and recording it in `docs/no-chinese-servers.md`, which also holds the audit.
