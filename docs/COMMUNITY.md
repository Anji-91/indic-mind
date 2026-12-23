# Indic Mind community pilot

The community runs on the existing Next.js host and PostgreSQL database. Local rehearsals use SQLite. Keep the project noncommercial while on Vercel Hobby. Check usage on Vercel and Neon and review their current plan limits before widening invitations. There is no paid AI, email delivery service, custom domain or persistent laptop process required.

## Running the first circle

1. Share /community/ with a small group. Ask each person to choose twice before discussing the current Daily Dilemma. A second choice opens the discussion. Publishing is optional. Public posts include the nickname, both choices, the reasoning and a timestamp. The prior six days are read-only.
2. Have participants ask one clarifying question or explain what evidence would reverse their position. Remind them to use fictional examples and omit other people’s names. Visit /owner/ with the production owner key and select **Review community** daily. Review reports first. Hide harmful posts, pause repeat offenders, dismiss resolved reports and check feedback for appeals. Moderation is manual. There are no automated report notifications.
3. Each Monday invite a forecast at /community/#forecast. One entry per member locks at submission. After five entries, participants see the group average. The target is the following Monday, using the whole day in IST for all cities. At least 1 mm of ERA5 precipitation resolves as yes. Every forecast view checks at most one overdue event starting seven days after its target. Failed lookups retry on a later visit after six hours. Scores use the first available valid total, in millimetres, and the binary Brier formula. The archive links are provided per question. See [Open-Meteo historical data](https://open-meteo.com/en/docs/historical-weather-api) and [terms](https://open-meteo.com/en/terms).
4. After two weeks ask which post changed someone’s thinking and what they would revisit. Use this feedback to plan the next group.

## Account operations

Check **Review stories** on /owner/ for both new decisions and follow-ups. Read the text and question together. Remove identifying, confidential, unsafe or unverifiable third-party material. Only approve a clear yes/no question before its deadline. An author may submit one outcome on or after that date in India. Rejecting a pending update lets the author try again. Publishing shows it to everyone. Deleting a story removes its predictions. The queue displays up to 100 records with pending work first.

Predictions are locked. Returning readers can find them under **My stories & predictions**. Follow-ups are voluntary and self-reported. There is no automatic notification. Public stories omit nicknames, but account links remain in the database. Cleanup runs on subsequent community requests after expiry, 90 days after the follow-up date.

Daily dilemma votes and challenge links use random browser keys independent of the membership record. A vote can be replaced or withdrawn on the originating browser. Totals count submissions over 90 days and percentages appear from five votes onward. These are self-selected votes and browsers can reset their keys. Never describe them as a representative sample or unique people. Challenge links work for anyone who has the link for up to seven days. Disabling one prevents future reveals and cannot recall answers someone has seen.

A user chooses a nickname and saves a one-time displayed private access key. Sign-in on another device uses this key alone. Treat it like a password. There is no email recovery. Keep PILOT_SECRET stable because it verifies access keys and sessions. Rotating it invalidates existing access. PILOT_ADMIN_KEY is the separate owner credential.

Users can delete their account from the nickname button. This cascades to posts, replies on their threads, flags and forecast records. Public discussions and reports age out on the daily cleanup after 90 days. Sessions expire after 30 days. Forecasts and profiles persist until deletion. Local notebook entries are unaffected. Reports are separate from optional visit counting.

## Private challenges

Open /groups/ to choose two different dilemmas. Only share the invite with the intended group. Anyone with a forwarded link can play. The host browser holds the separate organiser key. The same link opens the second question after 48 hours, or earlier if the organiser chooses. Both rounds expire seven days after creation. Daily cleanup on a subsequent request removes expired rows. Closing the room deletes both rounds immediately.

The host and submitting browsers see distributions once the round has at least five responses. Anyone with the link sees the count. Withdrawing a submission can hide the distribution again. Browser keys discourage accidental duplicates but cannot verify people. Changes in small groups may reveal information by comparison. Avoid sensitive questions. No names, keys or choices go into the campaign report.

## Measuring the launch

Use **Make a campaign link** on /owner/ to create one link per partner or channel, for example `/dilemma/?src=club01&lang=hi`. Language options are `en`, `hi` and `hinglish`. Never put names in codes. The first recorded source sticks until its data expires or the browser starts a fresh ID. The India checkbox is voluntary. Count the India row under **Repeat players** for participating browsers that finished on two different IST dates in the last 30 days. A finish can be two choices in a daily, archived or private group round, or a complete five-question friend challenge. Sharing, voting and saving are optional. Seven-day return uses the first finish in the window and excludes players without seven full follow-up days.

The official channel setting starts blank. Save a verified WhatsApp Channel link to show the follow button, or clear the field to remove it. Allow up to a minute for caching. Sharing cards or invitations does not require a channel. Saved summaries use the latest saved round per dilemma on the current browser.

## Test boundaries

Run `npm run test:pilot` for the SQLite tests. PostgreSQL tests require a new disposable cluster on loopback port 56786 under role indic_checks. Never supply production credentials. The tests truncate test tables between cases. Run the production checks without creating fictitious public posts.

Run `python scripts/check_growth.py` and `python scripts/check_social.py` only against the isolated localhost test server described in check_social.py. They exercise the owner controls and create test responses.

## Illustration

The built-in ImageGen tool generated [the wide hero](../public/art-v1/community.webp) and [the mobile crop](../public/art-v1/circle.webp) from a single plate, sized and encoded using Sharp.

> Generate a single horizontal 3:1 panoramic fine-art Indian storybook illustration. A double-page landscape miniature painting for a thoughtful learning community. In the RIGHT half, under a dark lush banyan tree on a grassy river promontory, a small circle of five young adult Indian women and men, varied, modern everyday kurtas and shirts in muted saffron, indigo, ivory, deep forest teal. The figures are seated cross legged with notebooks open, engaged in a warm and thoughtful discussion, one woman gestures while others listen, viewed at a slight distance. Visible recognizable faces and gestures, soft and natural, realistic anatomy. Have figures clustered within rightmost 45%, surrounded above by leaves and below by plants. Behind them on the right a few sandstone arched pillars with vines. Golden sunrise over winding luminous river, misty rolling hills, tiny temples, scattered birds, layers of teal forest in background. Warm finely textured pale ivory paper and morning haze fading to near blank across the left 45 percent of the image. A large part of the frame on left should remain almost empty pale golden cream paper for later typography. Visually rich hand-painted gouache watercolor with etched details like an old Indian miniature with dark emerald and gold palette. Full bleed. No text, no letters, no logo, no border, no inscription.
