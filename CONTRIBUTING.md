# Contributing

Thank you for helping. This list is for people who want to use or learn from what is built with Blood, so a short list of useful projects beats a long one.

## What gets in

1. **Blood does the main work.** The core is in `.blood` files, with a `package.blood`. Lessons, editor plugins and packaging for Blood are the exception.
2. **You can use it today.** It has a release, a live demo, a package to add, or build steps that work.
3. **It shows that it works.** It has tests, or a comparison that others can run again.
4. **It has an open licence.**
5. **It says what is unfinished.** This matters most for security, money, personal data and partial ports.
6. **There is a specific reason to use it.** We can say who it helps and with what. Stars don't count.

A **best pick** meets all six rules. A listed project meets rules 1, 2, 5 and 6, and its entry says so when it has no tests.

An app or game that you can use as it is can be listed with no open licence, and its entry carries a **No licence** or **Not open source** label. A library can't, because nobody could build on it.

A project comes off the list when it stops building on a recent Blood version, disappears, or no longer meets the rules.

## Suggest a project

The quickest way is to [open a request](https://github.com/ashutoshpw/awesome-blood/issues/new?template=project-request.yml). You can suggest your own project; say so.

To send a pull request instead:

1. Add one row to [`data/projects.csv`](data/projects.csv). Don't edit the project list in `README.md`, because it is generated.
2. Run `bun run build`, which updates `README.md`.
3. Run `bun run check`.

You need [Bun](https://bun.sh). There is nothing to install.

## The columns

| Column | What goes in it |
| --- | --- |
| `id` | A short name that never changes, like `blood-by-example`. |
| `name` | The name the project uses. |
| `section` | One of the section ids in [`scripts/catalog.ts`](scripts/catalog.ts). |
| `tier` | `listed`, `best`, or `watch` for a promising project that isn't shown yet. |
| `description` | What it does, in one plain sentence of up to 160 characters. |
| `best_for` | Who it helps, and with what. Needed for a best pick. |
| `platforms` | Where the project says it runs or tests it. Empty if it doesn't say. Any of `linux`, `macos`, `windows`, `web`, `ios`, `android`, `playdate`, joined with `;`. |
| `get_it` | `download`, `package`, `browser` or `build`. |
| `install` | One command to copy, if there is one. Never a download piped into a shell. |
| `url` | The repository. |
| `demo_url` | A page where people can try it, if there is one. |
| `license` | The SPDX id, like `MIT`. `none` when there is no licence, `not-open` when the licence isn't an open one. |
| `blood_version` | The Blood version the project names, like `0.0.23`. |
| `tests` | `yes` or `no`. |
| `last_verified` | The day someone last checked the project, as `YYYY-MM-DD`. |
| `status` | `built` if we compiled it and ran its tests, `read` if we only read the code. |
| `risk_notes` | What a reader should know first, such as missing features. |

Write descriptions in your own words. Don't copy them from the project or from another list.

## The site

The site in `web/` is a static Next.js app built from the same data. To run it, use Node 24 or newer and Bun:

```sh
cd web
bun install
bun run dev
```

`bun run build` writes the whole site to `web/out`. Share images and the sitemap use `https://awesome-blood.ashutosh.pw`; set `SITE_URL` to change that.

### How it goes online

`.github/workflows/deploy.yml` deploys the site to Vercel with [W3Dev/vercel-deploy](https://github.com/W3Dev/vercel-deploy). A change on `main` goes to production, and so does each weekly refresh. A pull request from a branch in this repository gets a preview. Pull requests from forks don't.

It needs one repository secret, `VERCEL_TOKEN`. Without it, the workflow leaves a warning and deploys nothing. Vercel's own Git deploys are switched off in `vercel.json` and `web/vercel.json`, so nothing is deployed twice. There are two files so that the project's Root Directory on Vercel can be empty or `web`.
