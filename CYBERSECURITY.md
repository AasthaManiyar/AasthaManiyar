# Cybersecurity

How this portfolio is protected, what the protection actually covers, and
the three things no file in this repository can do for you.

**Scope:** the site is static. No backend, no database, no login, no form,
no cookies, no analytics, no third-party script. That removes most of the
attack surface a website normally has, and it narrows the real risk down to
one thing: **someone getting into the GitHub accounts and changing what the
site serves.** Almost everything below defends that, not the pages.

## First, two honest limits

**1. The site's content cannot be encrypted.** It is a public portfolio; it
exists to be read by strangers. The encryption that does apply is encryption
*in transit*, so nobody on a shared network can read or tamper with the page
on its way to a visitor. That is HTTPS, and it is already enforced on both
repositories. There is no second kind of encryption to add here, and anyone
offering to "encrypt" a public website is selling something else.

**2. GitHub Pages will not send custom HTTP headers.** Several standard
protections are header-only and simply cannot be set on Pages:

| Protection | Status |
|---|---|
| `Strict-Transport-Security` | Already sent by GitHub, `max-age` ≈ 1 year. Also, `github.io` is on the browsers' HSTS preload list |
| `Content-Security-Policy` | Set in `index.html` as a `<meta>` tag, which browsers honour |
| `Referrer-Policy` | Set as a `<meta>` tag |
| `X-Content-Type-Options` | **Not possible.** Header-only, and Pages does not send it |
| `X-Frame-Options` | **Not possible.** Header-only. `frame-ancestors` is ignored inside `<meta>` |
| `Permissions-Policy` | **Not possible.** Header-only |

The only way to get the bottom three is to put the site behind a CDN that
lets you set headers, such as Cloudflare or Netlify. That is a bigger change
than this site needs, and the three missing headers matter mainly to sites
that have a login or handle money. This one has neither.

## What is in place

| # | Protection | Where | What it stops |
|---|---|---|---|
| S1 | HTTPS enforced | Both repos, Pages setting | Reading or altering the page in transit on public Wi-Fi |
| S2 | Content Security Policy | `index.html` | An injected `<script>`, or any third-party script, style, font, image or media, from running or loading. Strict: no `unsafe-inline` anywhere. The one third party allowed is a video frame, named host by named host |
| S3 | `Referrer-Policy` | `index.html` | Leaking the full URL to Instagram, YouTube and the other sites linked out to |
| S4 | `rel="noopener"` on every outbound link | `index.html` | A linked page reaching back and redirecting this tab |
| S5 | Secret scanning + push protection | `cnaxane/aastha-portfolio` | A key or token being committed, and GitHub blocks the push rather than reporting it afterwards |
| S6 | `main` cannot be force-pushed or deleted | `cnaxane/aastha-portfolio` | History being rewritten or the branch wiped, by accident or otherwise |
| S7 | `CODEOWNERS` | repo root | Records that only @AasthaManiyar and @cnaxane own this code |
| S8 | Hardened `.gitignore` | repo root | `.env`, `*.pem`, `*.key` and similar never being added by accident |
| S9 | `SECURITY.md` | repo root | Gives a finder a private way to report, instead of a public issue |

Ordinary pushes to `main` still work. S6 blocks destruction, not your
day-to-day work, and no pull request or review is required.

### About the CSP

Every asset this site uses is same-origin: fonts, video, images, CSS and JS
are all served from the repository. Nothing is loaded from a CDN. That is
what lets the policy be as tight as it is:

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self';
font-src 'self'; media-src 'self'; connect-src 'self'; object-src 'none';
frame-src https://www.youtube-nocookie.com https://www.youtube.com
          https://drive.google.com;
base-uri 'self'; form-action 'none'; upgrade-insecure-requests
```

`frame-src` is the single exception, and it is as narrow as it can be. Some
of the work only exists on YouTube or in Google Drive, so those clips play
in a frame. Three hosts are named; no wildcard, and no other directive is
loosened. Every thumbnail is served from this repository, so neither host is
contacted at all until a visitor clicks a clip to play it.

The same-origin directives were tested against the real page over HTTP, not
assumed: every stylesheet, script, font, image and video loaded, and the
browser reported no violations. After any change to `frame-src`, open a
clip over HTTP and check the console: a blocked frame renders as a grey box
with a broken-file icon, which is the symptom to look for.

**If you ever add a third-party embed** — a YouTube iframe, Google Fonts, an
analytics snippet — it will be blocked and the page will look broken. That
is the policy working. Add the specific source to the matching directive in
`index.html`, and nothing wider.

## What only you two can do

These cannot be done from a file in this repository, and they matter more
than anything above. S1–S9 protect the code; these protect the accounts that
can change the code.

| # | Action | Who | Why it is the priority |
|---|---|---|---|
| A1 | Turn on **two-factor authentication** | Both accounts | Realistically the whole game. Every protection here is void if someone signs in as you. Use an authenticator app or a passkey, not SMS |
| A2 | Re-check the collaborator list every few months | Both accounts | Both repos are correct today: `AasthaManiyar/AasthaManiyar` has @AasthaManiyar (admin) and @cnaxane (write), and `cnaxane/aastha-portfolio` has @cnaxane (admin) and nobody else. Nothing to fix; just confirm it stays that way |
| A3 | Apply S5 and S6 to `AasthaManiyar/AasthaManiyar` | Aastha | They were applied to `cnaxane/aastha-portfolio`. Aastha's own repo needs owner access to change, which cnaxane does not have |
| A4 | Review personal access tokens and SSH keys | Both accounts | Settings → Developer settings. Delete anything you do not recognise or no longer use |

Note on A3: `AasthaManiyar/AasthaManiyar` is a GitHub user site. It has to stay
public for Pages to serve it on a free account, so "make it private" is not an
option there.

## What this does not protect against

Worth being clear, so the document is not mistaken for more than it is.

* **A compromised GitHub account.** Nothing here survives that. See A1.
* **A determined, well-resourced attacker.** This is proportionate security
  for a public portfolio, not for a bank.
* **Someone copying the work.** The images and copy are public by design.
  That is a licensing and attribution question, not a security one.
* **GitHub itself going down or being breached.** Keep a local copy, which
  the folder beside this repository already is.

## Checking it still holds

After any change to `index.html`, confirm the policy did not break the page:

```sh
cd Source_Code
python3 -m http.server 8777          # then open http://127.0.0.1:8777
```

Open the browser console. A line beginning *"Refused to load…"* means the CSP
blocked something the page needs. Nothing in the console means it is fine.

Checking the live headers:

```sh
curl -sI https://cnaxane.github.io/aastha-portfolio/ | grep -i strict-transport
```
