# Contributing

This repository is the source of Manoj Kumar Sharma's personal portfolio
site, hosted on GitHub Pages at https://manoj-2424150118.github.io/.
Corrections and small, well-scoped improvements are welcome; please open
an issue first for anything larger so the change can be agreed before you
invest time in it.

## Ground rules

- **Personal content is not open for reuse.** The MIT license in
  [LICENSE](./LICENSE) covers the site's source code (HTML, CSS and
  JavaScript) only. The portrait, logo, résumé, biography and other
  personal data remain copyright Manoj Kumar Sharma — do not copy them
  into forks or other sites. Fonts are under the SIL Open Font License
  1.1 (see [NOTICE.md](./NOTICE.md)).
- **No personal contact details beyond what is already published.**
  In particular, never add a phone number anywhere in this repository.
- **Keep the security posture intact.** The site is fully self-hosted:
  no third-party scripts, styles, fonts or trackers, and every page
  carries the strict Content-Security-Policy described in
  [SECURITY.md](./SECURITY.md). A change that needs an external request
  or a weaker CSP will not be merged.
- **Facts only.** Claims about experience, projects and credentials must
  match what is already stated on the site; do not add metrics,
  employers or qualifications that are not there.

## Making a change

The site is hand-built static HTML, CSS and JavaScript — there is no
build step for the pages themselves. Edit the files, then run the same
checks CI runs (Node 20+ required for the tooling in `tools/`):

```bash
npm --prefix tools ci          # install the pinned check tooling
npm --prefix tools run validate  # html-validate, zero errors expected
node tools/verify-csp-hashes.mjs # CSP inline hashes match the pages
```

If you touch inline scripts or styles, the CSP hashes in the pages and
in `_headers` must be updated to match — `verify-csp-hashes.mjs` fails
until they do. The full gate is the Security Check workflow
(`.github/workflows/security-check.yml`), which also runs browser
regression checks and a PII scan on every push and pull request.

## Reporting a security issue

Do not open a public issue for a vulnerability. Follow
[SECURITY.md](./SECURITY.md) instead.
