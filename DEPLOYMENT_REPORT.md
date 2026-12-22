# Deployment report

Status on 22 December 2026: **not deployed. There is no live address.**

## What stops it

1. **Sound approval.** The brief allows deployment only after a person has approved the sounds. 0 of 309 are approved.
2. **No Vercel project.** The project is not connected to Vercel yet. Use a new project so no other product is overwritten.

## What the live site also needs

- **A database.** Without `DATABASE_URL`, accounts, favorites and collections are lost whenever the host restarts. Browsing, sound, motion, copy and export work without it.
- **A plan that allows commercial use.** The Vercel account is on the Hobby plan. Check its terms before selling Pro from the site.

## Checklist

| Step | Result |
| --- | --- |
| Working tree clean, work committed | Yes, branch `main` |
| Secrets in the repository | None found. Only `.env.example` is tracked |
| Linting | No linter is set up in this project |
| TypeScript | Passes |
| Automated tests | 74 of 74 pass |
| Production build | Passes |
| Icons, sounds and motion in the build | Yes |
| Repository and branch | `gr8r-elements`, branch `main`, private |
| Deployed and checked live | No |

## Set up and waiting

- `.github/workflows/ci.yml` runs type checks, tests, the build and the icon validators on each push. It publishes nothing.
- `vercel.json` turns off automatic deployments. The Vercel build also runs `npm run release:check`, so a manual deployment fails too while any sound is waiting.

## Steps to go live

1. Finish the sound review. Save the results as `docs/sound-approvals.json` and run `npm run release:check`. It must pass.
2. Import `gr8r-elements` in Vercel as a new project. Do not reuse `gr8r-studio` or `gr8rstudio`.
3. Set `DATABASE_URL` and `APP_URL`, then run `npm run ingest` once.
4. Remove the `git` block from `vercel.json` and push to `main`.
5. Check on the live address: icon count 10,451, categories, sound files, the Motion switch, copy, export, console errors and failed requests.
