# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.1.x   | Yes       |
| < 1.1   | No        |

## Reporting a Vulnerability

If you believe you have found a security vulnerability in GeoSpoof, **please
do not open a public issue.** Instead, report it privately so it can be
assessed and addressed before disclosure.

### How to report

1. **GitHub private advisory (preferred):**
   Open a [private security advisory](https://github.com/foxbinner/set-location-extension/security/advisories/new)
   on this repository. This keeps the conversation confidential until a fix is
   released.

2. **Email:**
   If you are unable to use GitHub advisories, contact the maintainer directly
   at the email address listed in their GitHub profile.

### What to include

- A clear description of the vulnerability and its potential impact.
- Steps to reproduce (the more specific, the faster the fix).
- Affected files or components, if known.
- Any suggested fix or mitigation, if you have one.

### What to expect

- **Acknowledgment** within 72 hours of your report.
- **Status update** within 7 days with an initial assessment.
- **Fix timeline** communicated once the issue is confirmed; most issues will
  be patched within 14 days. Critical issues (e.g., data exfiltration, remote
  code execution) will be prioritized.

### Scope

The following are in scope:

- The extension source code in this repository.
- The Manifest V3 permission model and content-script behavior.
- Any data handling or storage logic.

The following are **out of scope**:

- Bugs in Chromium or the Chrome Extensions platform itself (report those to
  [Chromium Bug Tracker](https://bugs.chromium.org/)).
- Social-engineering attacks that require tricking a user into installing a
  modified version of the extension.

### Recognition

We are happy to credit reporters in release notes (with your permission).
There is no formal bug-bounty program at this time.

---

Thank you for helping keep GeoSpoof safe for everyone.
