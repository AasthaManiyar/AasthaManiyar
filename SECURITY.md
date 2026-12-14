# Security policy

This repository holds a static personal portfolio site. It has no backend,
no database, no login and no form that collects anything, so the realistic
risk is to the repository and the accounts that own it, not to visitors.

## Reporting a problem

Email **aasthamaniyar@gmail.com** with the word *security* in the subject.
Please do not open a public issue for anything exploitable. Expect a reply
within a week.

## In scope

* Anything that lets a non-owner change what the published site serves.
* Cross-site scripting or content injection in the published pages.
* A leaked credential, token or key found anywhere in this repository
  or in its history.

## Out of scope

* The content of the site being publicly readable. It is a portfolio; that
  is the point.
* Missing HTTP response headers that GitHub Pages does not let this
  repository set. See CYBERSECURITY.md for which ones and why.
* Findings from automated scanners with no demonstrated impact.
