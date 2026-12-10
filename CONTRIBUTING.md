# Contributing to Agent Brain

Thanks for helping make reusable AI workflows useful to more professions.
Contributions can include clearer documentation, better workflows, additional
profession packs, accessibility improvements, and focused bug fixes.
You do not need to write code to contribute.

## Report a bug or suggest a feature

Search [existing issues](https://github.com/sajeetharan/agent-brain/issues)
before opening a new one. Use the
[issue templates](https://github.com/sajeetharan/agent-brain/issues/new/choose)
to report a bug or propose a feature.

- For bugs, include reproducible steps, expected and actual behavior, and the
  relevant browser or Node.js version.
- For features, describe the problem, who it affects, and a concrete example.
- For a new profession, suggest a repeatable task, expected deliverable,
  evidence requirements, and pass/fail quality checks.

Use fictional examples. Issues and pull requests are public: do not include
secrets, onboarding answers, personalized kits, employee data, customer
information, or confidential prompts and outputs. Remove sensitive content
from screenshots and logs before sharing. Do not post exploitable security
details publicly; use the repository's private vulnerability reporting option
if available, or contact the maintainer privately.

## Set up for development

Using the built browser wizard does not require Node.js. Developing the source
requires **Node.js 22 or newer** and npm.

1. Fork the repository on GitHub and clone your fork.
2. Open a terminal in the cloned repository.
3. Create a branch and install the locked development dependencies:

```powershell
git switch -c improve-workflow
npm ci
```

### Where to make changes

| Area | Source |
| --- | --- |
| Profession definitions and workflows | [src/packs.js](src/packs.js) |
| Shared generated-file templates | [src/render.js](src/render.js) |
| CLI commands and filesystem behavior | [src/](src/) and [bin/](bin/) |
| Browser wizard, styles, and optional analytics | [web/](web/) |
| Browser build | [scripts/build-web.js](scripts/build-web.js) |
| Automated tests | [test/](test/) |

The root [index.html](index.html) and [analytics.html](analytics.html) are
generated deployment files. Edit their sources, then run `npm run build:web`;
do not edit the generated files directly. Include rebuilt output when changing
browser code, styles, profession packs, shared templates, or the analytics frame.

## Make a focused change

- Discuss substantial changes in an issue before investing in implementation.
- Keep each pull request focused on one problem.
- Follow existing JavaScript patterns and keep dependencies minimal.
- Keep defaults visibly provisional and separate from user-provided answers.
- Preserve offline kit generation, keyboard access, and readable mobile layouts.
- Keep analytics optional and consent-based; never send answers or generated
  content, and preserve the official-site-only restriction.
- Do not commit generated personal kits or local preferences, even when ignored
  files can be force-added.
- Update documentation affected by your change.
- Add focused tests for behavior you introduce or fix.

## Validate your change

For code changes, run the relevant checks:

```powershell
npm run check
npm test
```

For browser-related changes, also rebuild:

```powershell
npm run build:web
```

Open the rebuilt [index.html](index.html) directly in a browser. Check the
affected wizard steps, keyboard navigation, narrow layouts, file previews, and
downloaded ZIP contents using fictional answers. Confirm offline generation
still works. For CLI changes, use a fresh output folder or `--dry-run`; do not
test against a personalized kit.

Documentation-only changes do not require a build or test run. Check links and
command examples, and preview the Markdown instead.

## Open a pull request

Push your branch to your fork and open a pull request against `main` in
[sajeetharan/agent-brain](https://github.com/sajeetharan/agent-brain).

Include:

- The problem and a short explanation of your solution.
- A linked issue, if one exists; use `Fixes #123` only if the change resolves it.
- The checks you ran and their results, or why a check was not applicable.
- Sanitized before/after screenshots for visual changes.
- Any intentional behavior changes or known limitations.

Before submitting, confirm that your diff contains no private data, unrelated
changes, or manually edited generated pages. Respond constructively to review
feedback and keep discussion focused on the work.
