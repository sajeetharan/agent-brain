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

## Privacy

Optional analytics never includes answers, selected roles/tools, or generated
files. After opt-in, Google may set analytics cookies and process network and
device information. This page does not remember consent. Downloads work even
when analytics is declined or blocked.

## Publishing

GitHub Pages serves the root of the `main` branch. Replace `index.html` with a
fresh standalone build to update the website. Also publish `analytics.html`
for optional download reporting on the official hosted page. Offline copies
and other hosting locations never report. Keep `.nojekyll` so the bundle is
served directly without a Jekyll build.
