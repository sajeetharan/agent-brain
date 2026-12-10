# Agent Brain Starter

**A reusable AI work kit tailored to your role and working preferences.**

Stop explaining your working preferences every time. Give your AI assistant a
clear workflow, reusable task brief, and quality checklist you can review and
improve.

The kit is a collection of editable Markdown files, not a new AI service. Use it
with an approved AI assistant. The optional generator runs locally without an
account, API key, model calls, telemetry, or third-party runtime dependencies.
Your chosen AI assistant has its own account, licensing, and data-handling
requirements.

## Watch the demo

[![Watch the Agent Brain demo](https://sajeetharan.github.io/agent-brain/assets/agent-brain-promo-poster.jpg)](https://sajeetharan.github.io/agent-brain/assets/agent-brain-promo.mp4)

[Watch the 40-second video](https://sajeetharan.github.io/agent-brain/assets/agent-brain-promo.mp4)
to see the browser wizard, personalized kit, and `npx` CLI setup.

## What can it help you do?

| Workflow | Example task | Expected deliverable |
| --- | --- | --- |
| Product Manager | Compare directions for a product improvement | Decision memo with options, outcomes, and sequencing |
| Software Engineer | Investigate a bug and implement a focused fix | Working change with tests and a concise handoff |
| Designer | Plan an accessible user flow | Annotated flow or mockup specification with states and validation |
| Founder | Test a business idea before investing | Opportunity brief with an experiment and decision thresholds |
| Marketer | Plan a campaign using approved claims | Campaign brief with positioning, experiments, and measurement |
| Data Analyst | Answer a decision-relevant question | Reproducible analysis with findings and limitations |

These are starting workflows, not claims about your job or expertise. You can
edit them to fit your tasks. Each pack includes distinct steps, evidence
guidance, and pass/fail quality checks, not just a role label.

## Start without Node.js

### Recommended: browser wizard

**[Open the live wizard](https://sajeetharan.github.io/agent-brain/)** to get
started immediately. The landing page offers **Use the browser UI** or
**Start with npx**. The browser option opens the visual wizard; the npx option
opens terminal instructions and a copyable command, with Node.js requirements.
You can link directly to [browser setup](https://sajeetharan.github.io/agent-brain/#wizard)
or [npx setup](https://sajeetharan.github.io/agent-brain/#cli).
The hosted page generates the kit in your browser without
uploading your answers. GitHub serves the website under its own privacy policy.
The [project repository](https://github.com/sajeetharan/agent-brain) includes
the standalone wizard, CLI, source code, build scripts, and tests. Generated
kits and local preferences are not published. GitHub Pages serves the root
of its `main` branch.

For offline use:

1. Download the [website distribution](https://github.com/sajeetharan/agent-brain)
   using **Code > Download ZIP** and extract it, or use your existing local copy.
2. Double-click [index.html](index.html) in a current browser and select
   **Use the browser UI**. No server, terminal, installation, or account is required.
3. Choose your profession and approved AI tools. Answer four optional questions,
   or leave them blank to use provisional defaults.
4. Preview the generated files, then select **Download my kit (.zip)**.
5. Extract the downloaded ZIP into a fresh location. Open its `my-agent-brain`
   folder in your approved AI tool and follow `SETUP.md`.

All six profession packs are available in the wizard. It works offline when
opened from a downloaded copy: scripts, styles, and ZIP generation are bundled
in the page. Answers stay in page memory until downloaded; they are not uploaded
or saved in browser storage. Reloading the page clears them.

On the official live site, an unchecked option lets visitors permit optional
Google Analytics. It sends no answers, selected role,
tools, or generated files. Google's script runs in a separate empty analytics
frame, not in the wizard document. This is not a security sandbox. Google may
set analytics cookies and process network and device information after opt-in.
The wizard does not remember the consent choice. Offline
copies and other hosting locations never report downloads.

The wizard creates files; it does not install an AI assistant or configure a
hosted chat account. Start a fresh assistant session with the verification prompt
below after opening the extracted kit.

### After downloading your kit

No terminal or Node.js installation is needed to use the generated Markdown
files. Generated kits are intentionally excluded from this repository.

1. Extract your downloaded kit into a fresh working location.
2. Open its `my-agent-brain` folder in your approved AI tool. For VS Code-based assistants,
   open it as the workspace folder.
3. Review `brain/me.md` and `workflows/primary.md`. Keep the defaults or replace
   them with non-sensitive working preferences and a suitable workflow.
4. Start a fresh assistant session and use the prompt below.

```text
Read brain/AGENTS.md and the files it references.
Summarize the workflow and distinguish provisional defaults from confirmed
preferences. Tell me explicitly if you cannot access any referenced file.
Do not change files yet.
```

For chat tools without local file access, explicitly attach or paste the reviewed
Markdown contents using an approved attachment or instruction feature. Do not
assume those tools can read local paths or automatically discover the kit.

For terminal-based generation and the optional deeper interview, use the
[CLI](#optional-cli-setup).

## Try your first task

Start with fictional, non-sensitive context before using the kit for real work.
For example, try this with a Product Manager kit generated by the wizard:

```text
Use the task brief, primary workflow, and quality rubric in this kit.

Fictional scenario: a team is considering an onboarding checklist, an interactive
tutorial, or no product change. There is no customer research or usage data yet.

Draft a short decision memo comparing these options, explaining what evidence
is missing, and recommending a small validation step. Label assumptions.
Do not invent customer quotes, metrics, or delivery commitments.
Do not publish anything or take external actions.
```

A useful result compares the options, makes evidence gaps explicit, and proposes
a validation step with a success criterion. It should not present a hypothesis
as a proven product recommendation.

Next, fill in `templates/brief.md` for your own permitted task and evaluate the
output with `evals/rubric.md`. Review every result; instructions do not guarantee
accuracy or tool compliance.

## Choose your AI tool

| Tool or mode | How to supply the kit | What to verify |
| --- | --- | --- |
| GitHub Copilot in VS Code | Open the kit as the workspace; the generated `.github/copilot-instructions.md` points to the workflow | In a fresh session, confirm the assistant can read the referenced files |
| Claude Code | Open the kit as the workspace; `CLAUDE.md` imports the memory operating guide | Confirm the guide and referenced memory files are read |
| Codex | Open the kit as the workspace; root `AGENTS.md` points to the memory operating guide | Confirm workspace instructions and referenced files are read |
| Other chat tools, including Microsoft 365 Copilot | Manually provide reviewed content through a supported, organization-approved feature | Check that the selected product and mode can access the content; local paths alone are not enough |

These are instruction-loading mechanisms, not a tested compatibility guarantee
for every product version, mode, or setting. GitHub Copilot and Microsoft 365
Copilot are different products; do not assume they discover the same files.
The kit does not upload or synchronize files to Claude, ChatGPT, or other hosted
chat accounts.

## Privacy and employee use

- Use only AI tools and data permitted by your organization's policies.
- Company policies and required approvals take precedence over kit preferences.
- Keep secrets, personal profiles, customer information, confidential work, and
  other people's data out of the kit and onboarding answers.
- Local generation does **not** mean local AI processing. Your chosen assistant
  may send supplied files and prompts to its service under its own settings and
  terms.
- Answers and approved feedback are stored in local files. Review the entire kit,
  including `.agent-brain/config.json`, before sharing, uploading, or committing.
- Treat outputs as drafts requiring review. External actions, publication,
  spending, and shared-system changes require separate approval.

## Optional CLI setup

For automatic profession selection and guided personalization, run the local
generator from this repository. This path requires **Node.js 22 or newer**.

```powershell
node .\bin\agent-brain.js init
```

Choose Product Manager, Software Engineer, Designer, Founder, Marketer, or Data
Analyst. Select quick onboarding (4 questions), a deeper interview (25 questions),
or profession defaults. Start with quick onboarding or defaults; the deeper
interview is optional. Blank answers keep defaults explicitly provisional.
Review the file list and approve generation.

The default destination is `my-agent-brain` inside your current directory. This
directory may already contain a personalized kit, so choose a fresh
destination with `--output` when needed.

Unattended setup:

```powershell
node .\bin\agent-brain.js init --profession product-manager --output "C:\Projects\my-brain" --yes
```

Preview complete generated contents without writing:

```powershell
node .\bin\agent-brain.js init --profession designer --agents claude,copilot --dry-run
```

`--yes` selects defaults unless an interview mode is explicitly supplied.
Explicit quick/deep interviews still require an interactive terminal. Without
`--yes`, writing requires confirmation. `--dry-run` never writes files.

Optional: run `npm link` in this repository to make `agent-brain` available on
your local PATH. This links your local checkout; it does not publish a package.

The published CLI can also be run without cloning, from your own working folder
outside the Agent Brain source repository:

```powershell
npx --registry=https://registry.npmjs.org/ agent-brain-starter init
```

This downloads and runs the CLI locally and requires Node.js 22 or newer.
The browser wizard remains the no-install option.

### Generated files

```text
my-agent-brain/
  .agent-brain/config.json
  brain/
    AGENTS.md
    me.md
    voice.md
    facts.md
    decisions.md
    feedback.md
  workflows/primary.md
  templates/brief.md
  evals/rubric.md
  SETUP.md
  AGENTS.md                         # Codex or portable selection
  CLAUDE.md                         # Claude Code selection
  .github/copilot-instructions.md    # Copilot selection
```

All four agent targets are selected by default. Override with a comma-separated
list: `copilot,claude,codex,portable`.

Open the generated folder as the agent workspace and follow
[the tool-specific loading guidance](#choose-your-ai-tool).

## Improve from feedback

First use the generated task brief on a real task and evaluate the result with
the generated rubric. Then propose a reusable correction. Without Node.js, ask
your assistant to draft a dated entry for `brain/feedback.md`, review it, and
approve the exact change before saving. Preserve existing entries and check for
conflicting guidance.

With the CLI:

```powershell
node .\bin\agent-brain.js optimize --output "C:\Projects\my-brain" --feedback "Compare two credible options before recommending one."
```

The CLI previews a dated entry and asks for approval before appending it to
approved feedback. Add `--dry-run` to preview without changes or `--yes` to
explicitly approve unattended. Existing preferences are preserved.

This is a deterministic feedback loop, **not an autonomous model optimizer**.
The CLI does not execute tasks, run models, or score outputs. Compare baseline
and revised results on the same task using the rubric before claiming an
improvement. Review conflicts and stale preferences with your agent.

To start over, create a fresh copy or generate into a new folder. Keep your
previous kit until you have reviewed the replacement. There is no automatic
upgrade or merge process; compare template updates before applying them to a
personalized kit.

## Generator safeguards and limitations

- Generated instructions are templates, not verified claims about a person.
- Existing target files are never overwritten. Conflicts are checked before
  writing; symlink/junction targets inside the output are rejected.
- Use a new folder for each setup. An I/O failure during generation can leave
  partial files; inspect them and choose a fresh folder before retrying.
- As with other local file generators, do not use a destination being modified
  concurrently by an untrusted process.
- Feedback is quoted as context, not treated as action authorization. Agent
  instructions are guidance, not a security sandbox.
- No scheduled jobs or external integrations are installed.

## Help improve the kit

Contributions are welcome, including documentation and profession workflows.
Read the [contribution guide](CONTRIBUTING.md) for development setup, validation,
and pull request guidance. Use the
[bug report or feature request templates](https://github.com/sajeetharan/agent-brain/issues/new/choose)
to report a problem or suggest an improvement.

Try a fictional example first, then a permitted real task. Useful feedback includes:

- Could you finish setup without help?
- How long did it take to get a useful result?
- Did the kit improve the result compared with your usual prompt on the same task?
- Which instructions were confusing or missing?
- Would you use the workflow again?

Share only sanitized observations through your team's approved feedback channel.
Do not include employee performance data, private prompts, or sensitive outputs.
Suggestions for additional roles are welcome; include a repeatable task, expected
deliverable, and quality checks.

## Extend a profession pack

Add a pack in [src/packs.js](src/packs.js) with a unique ID, name, goal,
deliverable, evidence description, workflow steps, and quality checks. Keep
defaults clearly separated from actual user answers. Add a focused test when
introducing new behavior.

## Development

### Building

```powershell
npm ci
npm run build:web
npm run check
npm test
npm pack --dry-run
```

Node.js is needed only for CLI use and development, not for employees using the
built browser wizard. `npm run build:web` bundles the shared profession packs,
templates, and ZIP library into the root `index.html`. Rebuild and include that
file whenever browser code, styles, profession packs, or templates change.
The build also creates `analytics.html` from `web/analytics-frame.html`.
Do not edit the generated root page directly; edit the sources in `web/` and
`src/render.js`.

To share the wizard with employees, distribute the built `index.html` file or
host it on an organization-approved static site. Only that file is needed to
serve the wizard offline; kit generation has no backend or CDN dependencies.
On the official live site, also publish `analytics.html` to enable optional
download analytics; only opted-in reporting loads Google's tag. Hosting and publication
are separate steps and are not performed by the build command.

Tests generate temporary setups, exercise all six packs and agent adapters,
verify no-write previews and overwrite protection, and check approved feedback
and invalid inputs. Browser archive tests verify generated ZIP contents,
including Unicode answers and tool-specific files. Temporary test directories
are removed afterward.

### Publishing the CLI (maintainers)

The npm package includes only the CLI sources, README, package metadata, and
MIT license. It does not include personalized kits, browser assets, or the
promotional video. The browser wizard is distributed separately through
GitHub Pages.

The public package name is `agent-brain-starter`, without an npm scope.
Publishing requires that this name is available or owned by your npm account.

Before publishing, verify that the package name and version are available to
your npm account. Review the archive contents, then authenticate and publish:

```powershell
npm pack --dry-run
npm login --registry=https://registry.npmjs.org/
npm publish --access public --registry=https://registry.npmjs.org/
```

Publishing runs syntax checks and tests through `prepublishOnly`. Complete any
npm browser authentication or two-factor approval yourself; never commit npm
credentials. For later releases, choose a new version before publishing.

## License

The project code is available under the [MIT license](LICENSE).
The promotional video's third-party music is not covered by this code license.
