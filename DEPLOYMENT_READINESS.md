# Deployment readiness

**Verdict: accounts and saving are live. The rows below are open before Pro is sold or campaigns are sent to real lists.**

What runs where, and what was tested, is in `DEPLOYMENT_REPORT.md`.

## Still open

| Step | Why it blocks |
| --- | --- |
| Approve the 321 interface sounds | The owner releases first and listens afterwards. `npm run release:check` warns, and stops the build once a sound is rejected. 0 of 321 are approved |
| Keep `CREDENTIALS_KEY` of Production as it is | It exists only in Vercel. If it changes, everyone has to connect their platforms again |
| Storage for images: S3 or Vercel Blob | Recommended. Images in a database make it large and slow to back up |
| `APP_URL` with the final address | Images in sent emails point to it |
| Send a test and one small campaign through each platform you will offer | The adapters have only run against stand-ins |
| Look at three emails in real Gmail, Outlook and Apple Mail | A browser cannot show how they draw an email |
| Stripe keys and webhook | Checkout says that payments are not connected until then |

## Optional

| Setting | Gives |
| --- | --- |
| `MAIL_PROVIDER`, `MAIL_KEY`, `MAIL_FROM` | Send test in Preview, and address confirmation |
| `ASSET_BASE_URL` | Built in images from a CDN |

Every variable is described in `.env.example` and in `docs/email-studio.md`, Settings.

## Migrations

The app creates missing collections and indexes by itself at the first start and deletes nothing. The commands for a backup are in `docs/email-studio.md`, Backup. The free Atlas plan makes none by itself.

## Security

* No key, password or user data is in the repository. The history of this work was searched for the usual key formats.
* Provider keys are encrypted and never returned by the API.
* Rate limits are counted per server process. With several instances the real limit is higher. Use a shared store before heavy traffic.
* The repository is public. Make it private if the code should not be.

## Way back

Vercel keeps earlier deployments, and any of them can be promoted again. The migration only adds columns and tables. Running the earlier version on the changed database was not tested. It does not know the trash, so deleted emails would show there again.
