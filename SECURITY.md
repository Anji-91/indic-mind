# Security and privacy

Notebook content, reading progress, searches and Council questions stay in the reader’s browser. Local storage can be cleared or exposed by a compromised browser or device. The site has no payment integration.

Visit counting is off until a reader opts in. A random browser ID is hashed server-side with a secret and a domain separator. The visit table stores an India date, coded ID and a workbook flag. A separate completion table stores only the coded browser ID, India date and following date for opted-in readers. Earlier visit-only consent requires a new opt-in. Feedback stores user-submitted text and category, submission ID, date and timestamp. Do not solicit private notes or identifying information.

Feedback, visit and discussion rows older than the current 90-day window are cleared on the first accepted request of the next India day. Daily abuse limits use a keyed digest of request type, day and network address on Vercel. The application does not persist raw client IP addresses. Account for hosting logs and database backups separately.

The owner API checks a bearer key using a fixed-length digest comparison. Keep the key out of links, client code, public environment variables, analytics and logs. Rotate PILOT_ADMIN_KEY if exposed. The owner page never embeds a report in HTML. Report responses are private and uncached. Community sign-in uses server-generated random bearer keys, keyed hashes and HttpOnly session cookies. Users must save their own keys. Never collect a key via feedback. See [community operations](docs/COMMUNITY.md) for account deletion, retention and moderation.

See [deployment](docs/DEPLOYMENT.md) for operational controls.
