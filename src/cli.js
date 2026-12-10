import { createInterface } from 'node:readline/promises';
import path from 'node:path';
import { stdin, stdout } from 'node:process';
import { packs, agentIds, questions } from './packs.js';
import { renderSetup, writeSetup, loadSetup, saveFeedback, feedbackEntry } from './setup.js';

const help = `agent-brain - local profession-based AI starter kit

Commands:
  init         Choose a profession, personalize, preview, and generate files
  professions  List available profession packs
  optimize     Preview and save an approved workflow improvement

Options:
  --profession <id>       Profession ID (see professions)
  --agents <ids>          Comma-separated: copilot,claude,codex,portable (default: all)
  --output <folder>       Output folder (default: ./my-agent-brain)
  --interview <mode>      defaults, quick (4 questions), deep (25 questions)
  --feedback <text>       Non-sensitive workflow feedback for optimize
  --dry-run               Print proposed contents without writing
  --yes                  Accept preview; init skips interview unless explicitly requested
  --help                 Show help

Examples:
  agent-brain init
  agent-brain init --profession product-manager --yes
  agent-brain init --profession designer --dry-run --yes
  agent-brain optimize --output ./my-agent-brain --feedback "Compare two options first"
`;

function parse(args) {
  const options = {};
  const values = new Set(['profession', 'agents', 'output', 'interview', 'feedback']);
  const flags = new Set(['yes', 'dry-run', 'help']);
  let command = 'init';
  if (args[0] && !args[0].startsWith('-')) command = args.shift();
  if (!['init', 'professions', 'optimize'].includes(command)) {
    throw new Error(`Unknown command: ${command}. Use --help.`);
  }
  while (args.length) {
    const token = args.shift();
    const key = token.startsWith('--') ? token.slice(2) : '';
    if (!values.has(key) && !flags.has(key)) throw new Error(`Unknown option: ${token}`);
    if (Object.hasOwn(options, key)) throw new Error(`Duplicate option: ${token}`);
    if (flags.has(key)) {
      options[key] = true;
    } else {
      if (!args[0] || args[0].startsWith('--')) throw new Error(`Missing value for ${token}`);
      options[key] = args.shift();
    }
  }
  const allowed = command === 'init'
    ? new Set(['profession', 'agents', 'output', 'interview', 'yes', 'dry-run', 'help'])
    : command === 'optimize'
      ? new Set(['output', 'feedback', 'yes', 'dry-run', 'help'])
      : new Set(['help']);
  for (const key of Object.keys(options)) {
    if (!allowed.has(key)) throw new Error(`--${key} is not valid for ${command}.`);
  }
  return { command, options };
}

export async function run(args) {
  const { command, options } = parse([...args]);
  if (options.help) {
    console.log(help);
    return;
  }
  if (command === 'professions') {
    console.log(packs.map(p => `${p.id.padEnd(20)} ${p.name}`).join('\n'));
    return;
  }
  let readline;
  async function ask(prompt) {
    if (!stdin.isTTY) throw new Error('Interactive input requires a terminal. Supply flags and --yes, or --dry-run.');
    readline ??= createInterface({ input: stdin, output: stdout });
    return (await readline.question(prompt)).trim();
  }
  async function approve() {
    return options.yes || options['dry-run'] || (await ask('Write these changes? [y/N] ')).toLowerCase() === 'y';
  }
  const root = path.resolve(options.output || 'my-agent-brain');
  try {
    console.log('Local only. Do not enter secrets, personal details, customer data, or confidential material.');
    if (command === 'optimize') {
      await loadSetup(root);
      const feedback = options.feedback ?? await ask('Reusable workflow preference to improve: ');
      console.log(`\nProposed append to ${path.join(root, 'brain', 'feedback.md')}:\n${feedbackEntry(feedback)}`);
      console.log('This saves guidance, not a measured improvement. Validate it on a real task using evals/rubric.md.');
      if (options['dry-run']) return;
      if (!await approve()) {
        console.log('Cancelled. No changes written.');
        return;
      }
      await saveFeedback(root, feedback);
      console.log('Approved feedback saved. Existing preferences were preserved.');
      return;
    }

    let profession = options.profession;
    if (!profession) {
      if (options.yes || options['dry-run']) throw new Error('--profession is required for unattended setup.');
      console.log(packs.map((p, index) => `${index + 1}. ${p.name} (${p.id})`).join('\n'));
      const choice = await ask('Choose a profession [1-6 or ID]: ');
      profession = packs.find((p, index) => p.id === choice || String(index + 1) === choice)?.id;
    }
    if (!packs.some(p => p.id === profession)) throw new Error('Unknown profession. Run: agent-brain professions');
    let interview = options.interview;
    if (!interview) {
      interview = options.yes || options['dry-run']
        ? 'defaults'
        : (await ask('Onboarding: defaults, quick (4), or deep (25)? [quick] ')) || 'quick';
    }
    if (!['defaults', 'quick', 'deep'].includes(interview)) throw new Error('Interview must be defaults, quick, or deep.');
    const config = {
      version: 1,
      profession,
      agents: options.agents ? options.agents.split(',').map(id => id.trim()) : [...agentIds],
      interview,
      answers: {},
    };
    // Validate flags before asking for any interview answers.
    renderSetup(config);
    const selected = interview === 'deep' ? questions : interview === 'quick' ? questions.slice(0, 4) : [];
    for (const [index, [id, question]] of selected.entries()) {
      const answer = await ask(`${index + 1}/${selected.length}: ${question} [Enter to use default] `);
      if (answer) config.answers[id] = answer;
    }
    const files = renderSetup(config);
    console.log(`\nPreview: ${profession} -> ${root}\nAgents: ${config.agents.join(', ')}\nOnboarding: ${interview}`);
    console.log(Object.keys(files).map(file => `  ${file}`).join('\n'));
    console.log(`\nDefault goal: ${packs.find(p => p.id === profession).goal}`);
    console.log('Unanswered preferences remain labeled defaults. No existing files will be overwritten.');
    if (options['dry-run']) {
      for (const [file, content] of Object.entries(files)) console.log(`\n--- ${file} ---\n${content}`);
      return;
    }
    if (!await approve()) {
      console.log('Cancelled. No files written.');
      return;
    }
    await writeSetup(root, files);
    console.log(`\nCreated ${Object.keys(files).length} files. Open ${root} as your agent workspace.`);
    console.log('Start with SETUP.md. Verify instruction loading in a fresh agent session.');
  } finally {
    readline?.close();
  }
}
