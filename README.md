# titelia

**Which funds hold a listed company, and what a fund holds.**

The API reads the filings funds make to their regulators (SEC, CVM, CNMV,
Finansinspektionen, SEBI) and the reports European funds publish themselves.

Nobody else republishes those reports. A fund that files nowhere in the United
States still has to publish its portfolio, and this API reads it.

Anyone can call the API without a key or an account. Every figure here comes
from a public source, so republish it with that source named. Every answer
carries the sentence to do it with.

The API lives on the site, `https://titelia.com`. Its documentation for humans is at
https://titelia.com/en/api. The contract is [`openapi.json`](openapi.json), also served
live at `https://titelia.com/api/openapi.json`.

## Install

```sh
npm install titelia
```

```js
import { company, companyHolders, fund, ApiError } from 'titelia';

// Air Liquide: the funds that hold it, and what share of the company they own.
```

The client has no dependency, ships as ESM and runs on Node 18 or newer. It only
builds the addresses, reads refusals as problem documents and follows pages, so
`curl` works just as well.

## Endpoints

| Address | Answers |
| --- | --- |
| `GET /api/company/{isin}` | Which funds hold one company |
| `GET /api/fund/{id}` | What one fund holds |
| `GET /api/company/{isin}.csv` | The same table, as a file |
| `GET /api/fund/{id}.csv` | The same table, as a file |
| `GET /api/isins` | Every company served: one ISIN and one address per line |
| `GET /api/openapi.json` | The contract, generated from the constants the code serves |
| `GET /api` | The human documentation, in three languages |

## Conventions shared by the three APIs

[auregistre](https://github.com/auregistre/api),
[titelia](https://github.com/titelia/api) and
[quivad](https://github.com/quivad/api) answer by the same rules.

- **No version in the address, and none in the body.** The contract states the
  promise that replaces it, in `x-stability`. A field may be added, but none is
  removed or renamed under a caller, and an address does not move.
- **Refusals are RFC 9457 problem documents**, served as
  `application/problem+json`. `type` points at the documentation of the
  refusal and opens in a browser. `title`, `status` and `detail` carry the rest.
  An error is never an HTML page, because a program that calls `.json()` on one
  gets a parse error and looks for the fault in the wrong place.
- **Long collections are cut by `limit` and `offset`**, never silently. The
  `page` block carries `total`, `more`, and the absolute addresses of the next
  and previous pages. The `Link` header carries the same two links. An
  unreadable parameter falls back to the default rather than refusing, and an
  offset past the end is an empty list, not an error.
- **Every address in an answer is absolute.** A response stored on somebody's
  disk has to say which host it came from.
- **`source` names who produced the figures, and `served_by` who answered.**
  Confusing the two is how a republished figure gets credited to the wrong
  party.
- **Every answer carries a weak `ETag`** and honours `If-None-Match`. Send it
  back and the answer is a `304` with no body.
- **Every answer carries discovery links** (RFC 8631). `service-desc` points at
  the contract and `service-doc` at the human documentation, so one answer in
  hand is enough to find the whole specification.
- **Rate limited by address**, on `/api` only, and a cached answer does not
  count. A `429` carries `retry-after` and says in the body how long to wait.

## What the data does not say

- **A position is the most recent declaration of a fund, never a sum.** A line
  that was sold disappears from the next report, and therefore from the site.
- **Only the equity pocket is covered** on the regulator side, without bonds,
  derivatives or cash. A fund read from its own report carries what the
  document carries.
- **No amount is rewritten into another currency.** Every figure carries its
  currency. Only a total that adds several currencies is converted, and it says
  so.
- **The number of shares outstanding exists for American companies alone**, so
  the share of capital does too. `capital` is null elsewhere rather than zero.

## Examples

Runnable examples are in [`examples/`](examples), in three languages
([`curl.sh`](examples/curl.sh), [`node.mjs`](examples/node.mjs),
[`python.py`](examples/python.py)).

## Licence

The client code in this repository is MIT (see [LICENSE](LICENSE)).

**The data is not covered by that licence**: Public filings of the fund regulators (SEC, CVM, CNMV, FI, SEBI) and published fund reports. Cite the source
when you republish it - every answer carries the sentence to do it with.

## Reporting something wrong

Report a wrong line as an issue at <https://github.com/titelia/api/issues>.
Name the address you called and what you expected. Quote the `served_by` field
of the answer, which shows whether the figure came from here or from the
register itself.
