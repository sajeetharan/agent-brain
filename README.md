# Agent Brain

**Better context. Better AI work.**

[Open the setup wizard](https://sajeetharan.github.io/agent-brain/)

Choose a workflow, select your approved AI tools, and answer four optional
questions. Preview and download an editable Markdown kit of preferences,
workflows, and quality checks.

## Watch the demo

[![Watch the Agent Brain demo](assets/agent-brain-promo-poster.jpg)](https://sajeetharan.github.io/agent-brain/assets/agent-brain-promo.mp4)

[Watch the 30-second video](https://sajeetharan.github.io/agent-brain/assets/agent-brain-promo.mp4)
to see the wizard, personalized kit, and live website.

## Get started

- No installation, account, or API key required for the wizard.
- Six starting workflows: Product Manager, Software Engineer, Designer,
  Founder, Marketer, and Data Analyst.
- Answers stay in page memory until downloaded. The wizard does not upload
  answers or save them in browser storage. Optional download analytics is off
  by default and requires checking the consent option before downloading.
- For offline use, download this repository as a ZIP, extract it, and open
  `index.html` in a current browser.

This repository contains only the standalone website distribution. Generated
kits and local preferences are not published here. The site is served by
GitHub Pages; ordinary website requests are subject to GitHub's privacy policy.

Use your organization's approved AI tools and non-sensitive preferences.
Review the generated files, follow the kit's `SETUP.md`, and verify that your
assistant loads the instructions. The wizard does not install or configure an
AI service, and AI outputs still require review.

## Viewing the download count

1. Sign in to [Google Analytics](https://analytics.google.com/) and select the
   property whose web stream uses **`G-3Y8J03CS81`**. Check **Admin > Data
   streams** to identify it.
2. Open **Reports > Realtime** and look for **`kit_download_requested`** in
   the event-count card after an opted-in download.
3. For historical totals, open the **Events** report (often **Engagement >
   Events**), choose your date range, and read **Event count** for
   `kit_download_requested`, not users. Standard reports can take 24-48 hours.
   If your report collection lacks this event, use **Explore > Free form**:
   rows = **Event name**, metric = **Event count**, filter =
   `kit_download_requested`.

This counts opted-in **download requests**, not completed downloads or unique
people. Repeated requests count again. Declined consent, offline use, blockers,
and network failures cause undercounting. Past downloads and downloads of the
video or GitHub ZIP are not included.

Only a fixed download event is sent, never answers, selected roles/tools, or
generated files. Google's tag runs in a separate empty analytics frame, not
the wizard document; this is not a security sandbox. After opt-in, Google may
set analytics cookies and process network and device information. This page
does not remember consent. Downloads work even
when analytics is declined or blocked.

The GA4 destination was verified from the published container
`GTM-WZSGQV4T`. The container itself is not loaded because it enables automatic
form/user-data collection features. The separate counter connects directly to
the existing GA4 destination, with page views disabled and advertising consent
denied. No new GTM trigger is needed; do not add duplicate download tracking.

## Publishing

GitHub Pages serves the root of the `main` branch. Replace `index.html` with a
fresh standalone build to update the website. Also publish `analytics.html`
for optional download reporting on the official hosted page. Offline copies
and other hosting locations never report. Keep `.nojekyll` so the bundle is
served directly without a Jekyll build.
