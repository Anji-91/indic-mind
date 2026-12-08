# Security and privacy

Indic Mind is designed for static delivery. It has no analytics, account system, server-side conversation store or external AI call in the current slice. Future local reflection storage must be opt-in, browser-local, exportable and deletable. Browser-local data is not protected from device compromise, malicious scripts or unsafe extensions.

Before deployment, run secret scanning, dependency audits, content-security review and synthetic canary tests to confirm that private questions do not appear in URLs, logs or public assets.
