# Data persistence report

The database is MongoDB since 30 December 2026. The tests below ran again on it.

## Why work was lost

The preview site had no database address. In that case the app opened an embedded database in `/tmp`. A serverless host starts several instances, each with its own `/tmp`, and empties them at any time. One request saved to one instance, the next read from another.

## What holds now

| Promise | How |
| --- | --- |
| "Saved" is only shown after a commit | A save is one transaction for the email and its version. The editor waits for the answer |
| Nothing is dropped in silence | On a host without a database, every write answers 503 and says so. Every change is also kept in IndexedDB until the server has confirmed it |
| Two editors do not overwrite each other | A save names the revision it is based on. An older one is refused |
| Preview and Production stay apart | A database remembers its stage and refuses the other one |
| A deleted account leaves nothing behind | Everything of a person goes in one transaction. Counted copies and downloads stay without a name |
| Limits hold | Two requests of one person at the same moment wait for each other |
| Images last | S3 compatible storage or Vercel Blob. Without either, the database |
| Every record has an owner | Checked on the server for each request. Another account reads "not found" |
| Deleting can be undone | Emails stay in the trash for 30 days |

## What was run

On a real MongoDB 8.0.40 on the test computer, the version that Atlas runs, and an S3 stand-in that checks each signature.

| Test | Result |
| --- | --- |
| Two instances see the same data at once, a new deployment finds it all | Passed |
| 12 saves at the same moment: one accepted, 11 refused, none mixed | Passed |
| The database refuses a save: an error, and nothing half written | Passed |
| Image storage is down: an error, and no empty record | Passed |
| Trash, collections, linked blocks | Passed |
| A deleted account: no record of the person stays, other people keep theirs | Passed |
| Values that MongoDB could read as commands stay text, an empty value matches nobody | Passed |
| 12 collections at the same moment on the free plan: 3 accepted | Passed |
| On a computer without settings: the work is there after a restart | Passed |
| No database, or the database of the other stage: refused with a reason | Passed |
| Editor: banner, Try again, Save as new email, restore after closing the browser | Passed |
| `mongodump` restored into an empty database, every kind of record read back | Passed |
| Ten minutes of work on two instances, both removed with their disks, a new build from scratch | Passed on 23 December 2026 on PostgreSQL: 10 of 10 minutes, then the new build found everything. Not repeated on MongoDB yet |

The ten minute test covers emails, templates, images, campaigns, brand kits, saved blocks, comments, versions and collections. Run it again with `npm run test:persistence`.

## Not tested

* The hosted database. No Neon database exists for the project yet.
* A real S3 bucket and a real Vercel Blob store. The S3 requests are checked against the published signature rules. The Blob path uses the package of Vercel and has not reached a real store.
