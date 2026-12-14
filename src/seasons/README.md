# Seasons

A season changes the look of the page for a while: its colours, a bar across the top, the
hero's photo and words, an icon drifting down the hero, and (if it has one) the gift set it
promotes. Each season is one folder here, and stays here when it is switched off.

## Switch one on or off

In `src/content/settings.ts`:

| Setting | Where it shows | Value |
|---|---|---|
| `season` | cakeonstick.com | a folder name here (`'christmas'`, `'cny'`), or `'none'` for the everyday site |
| `devSeason` | the dev site (`/dev/`) and `npm run dev` | the same, usually equal to `season`; set it to the next season to try it on dev first |

The live site changes only with a release, like any other change.

## What is in a season's folder

| File | What it holds | To change it |
|---|---|---|
| `season.ts` | the set it promotes (`featuredSet`, or none), whether the icon drifts, and its words in both languages | edit the values; both languages are required |
| `style.css` | its colours (what each one is for: `season.css`, at the top) | change the colour codes |
| `hero.png` | the hero photo: a tall picture, about 4:5 (1122 × 1402), with its own background | replace the file, same name, without its hidden data (the repo is public) |
| `Icon.astro` | a hairline drawing: in the bar, and drifting down the hero | draw lines only; CSS gives the colour |

`season.css` beside the folders is shared by every season: the bar, the photo frame, the
drifting icons, the marked shop card and the footer, all in the season's colours.

## Add a new season

1. Copy a season's folder (`christmas/` if the season has a set, `cny/` if not) and rename it.
2. In the copy: change `name` in `season.ts` and the name in `style.css`'s first line to
   the folder's name; then its words, colours, photo and icon.
3. Add it to the list in `index.ts`.
4. Set `devSeason` to it, push `dev`, and look at it on the dev site.
5. When it is ready: set `season` to it and release.
