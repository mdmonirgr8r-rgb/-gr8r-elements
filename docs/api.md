# REST API

Base path `/api/v1`. Send `Authorization: Bearer lum_...` with every request. Create keys under Account. They need Pro.

## `GET /icons`

| Parameter | Default | Notes |
| --- | --- | --- |
| `query` | | Up to 120 characters. Matches names, tags and meanings, and corrects typos |
| `category` | | Exact category name |
| `limit` | 50 | 1 to 2000 |
| `offset` | 0 | |
| `fields` | `basic` | `all` adds geometry and keywords |

## `GET /icons/:id`

| Parameter | Default | Notes |
| --- | --- | --- |
| `format` | `json` | Or any export format listed on the Developer page |
| `style` | `line` | One of the 13 style ids |
| `size` | 24 | 8 to 2048 |
| `color`, `color2` | | `#rrggbb` or `currentColor` |
| `stroke` | style default | 0.5 to 4 |

## Limits and errors

120 requests a minute per key. Errors are JSON with `error` and `code`: 400 invalid parameter, 401 missing or revoked key, 402 no Pro plan, 404 unknown icon, 429 too many requests with `Retry-After`.
