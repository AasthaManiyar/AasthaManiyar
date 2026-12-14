# Cybersecurity

**The full document is one level up:** `../CYBERSECURITY.md`

It is kept there rather than here because it is version-controlled with the
code it describes, and because `index.html` and `SECURITY.md` both point to
it. This page is the entry for it in this series.

## The short version

The site is static: no backend, no database, no login, no form, no cookies,
no analytics, no third-party script. So the real risk is not to visitors. It
is **someone getting into the GitHub accounts and changing what the site
serves.** The protections are aimed there.

| Area | State |
|---|---|
| HTTPS | Enforced on both repositories. GitHub also sends HSTS for about a year |
| Content Security Policy | Strict, set in `index.html`. No third-party or inline script can run |
| Referrer policy | Set, so full URLs do not leak to the sites linked out to |
| Secret scanning + push protection | On for `cnaxane/aastha-portfolio` |
| `main` force-push and deletion | Blocked on `cnaxane/aastha-portfolio`. Ordinary pushes still work |
| Collaborators | Exactly the two intended accounts, on both repositories |
| Code owners, `SECURITY.md`, hardened `.gitignore` | In the repository root |

## Two things to know

**A public portfolio cannot have its content encrypted.** It exists to be
read. The encryption that applies is HTTPS, in transit, and it is already on.

**GitHub Pages cannot send custom HTTP headers.** `X-Frame-Options`,
`X-Content-Type-Options` and `Permissions-Policy` are therefore not set and
cannot be, short of moving the site behind a CDN. They matter mainly to sites
with a login or payments. This one has neither.

## What is still outstanding

Neither can be done from a file, and both matter more than anything above:

1. **Two-factor authentication on both GitHub accounts.** Every protection
   listed here is void if someone can simply sign in as you.
2. **Aastha applying secret scanning and branch protection to
   `AasthaManiyar/AasthaManiyar`.** That needs owner access, which cnaxane
   does not have on her repository.

See `../CYBERSECURITY.md` for the reasoning, the exact policy and
how to test that a change has not broken it.
