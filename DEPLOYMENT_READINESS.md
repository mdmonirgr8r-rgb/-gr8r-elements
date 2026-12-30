# Deployment readiness

**Verdict: the code is ready for a private preview once a database is connected. It is not ready for production.** Nothing was pushed or deployed with this work.

## Before the next preview

| Step | Who | Where |
| --- | --- | --- |
| Two database users in the Atlas project Gr8r Elements, one for each database, and network access for Vercel | Owner confirms | MongoDB Atlas |
| The address with the database `gr8r_elements_preview` as `MONGODB_URI` for **Preview** only | | Vercel |
| `CREDENTIALS_KEY` for Preview | Done | |
| Open `/api/health`. It has to report the database as ready | Owner | |

Without a database the new version refuses to create accounts and to save. The old one accepted both and lost them.

## Before production

| Step | Why it blocks |
| --- | --- |
| Approve the 321 interface sounds | The owner releases first and listens afterwards. `npm run release:check` warns, and stops the build once a sound is rejected. 0 of 321 are approved |
| `MONGODB_URI` with the database `gr8r_elements` for **Production** | Accounts and saving are off without it. The app refuses a database that belongs to Preview |
| A new `CREDENTIALS_KEY` for Production, kept safe | Without it the build stops. If it is lost, everyone has to connect their platforms again |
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
