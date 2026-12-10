import { packs, questions } from '../src/packs.js';
import { renderSetup } from '../src/render.js';
import { createArchive } from './archive.js';
import { createDownloadTracker } from './analytics.js';
import { startSetupNavigation } from './navigation.js';

const form = document.querySelector('#setup-form');
const back = document.querySelector('#back');
const next = document.querySelector('#next');
const download = document.querySelector('#download');
const fileSelect = document.querySelector('#preview-file');
const preview = document.querySelector('#preview');
const status = document.querySelector('#status');
const actionError = document.querySelector('#action-error');
const toolError = document.querySelector('#tool-error');
const analytics = createDownloadTracker(window, message => {
  document.querySelector('#analytics-status').textContent = message;
});
document.querySelector('#analytics-consent').hidden = !analytics.available;
document.querySelector('#allow-analytics').addEventListener('change', event => {
  if (!event.target.checked) {
    analytics.disable();
    document.querySelector('#analytics-status').textContent = 'Optional analytics is off.';
  }
});
let step = 0;
let reviewedConfig;
let files;

const roleIcons = {
  'product-manager': 'M4 5h16v15H4z M8 3v4 M16 3v4 M4 10h16 M8 14h3 M8 17h6',
  'software-engineer': 'm8 7-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',
  designer: 'm14 4 6 6-10 10H4v-6L14 4Z M11 7l6 6 M4 16l4 4',
  founder: 'M12 3v4 M12 17v4 M3 12h4 M17 12h4 M6 6l3 3 M15 15l3 3 M18 6l-3 3 M9 15l-3 3 M12 8l4 4-4 4-4-4 4-4Z',
  marketer: 'm4 10 15-6v16L4 14v-4Z M8 16l2 5h3l-2-4 M4 10H2v4h2 M15 6v12',
  'data-analyst': 'M4 3v17h17 M8 16v-5 M13 16V6 M18 16V9',
};
const questionExamples = {
  goal: 'For example: compare options and turn them into a clear recommendation.',
  audience: 'For example: a cross-functional team reviewing a proposal.',
  deliverable: 'For example: a one-page brief with options and next steps.',
  avoid: 'For example: unsupported claims, jargon, and long introductions.',
};

for (const [index, pack] of packs.entries()) {
  const label = document.createElement('label');
  label.className = 'choice role-choice';
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'profession';
  radio.value = pack.id;
  radio.checked = index === 0;
  const icon = document.createElement('span');
  icon.className = 'role-icon';
  icon.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  const iconPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  iconPath.setAttribute('d', roleIcons[pack.id]);
  iconPath.setAttribute('stroke', 'currentColor');
  iconPath.setAttribute('stroke-width', '1.5');
  iconPath.setAttribute('stroke-linecap', 'round');
  iconPath.setAttribute('stroke-linejoin', 'round');
  svg.append(iconPath);
  icon.append(svg);
  const description = document.createElement('span');
  const title = document.createElement('strong');
  title.textContent = pack.name;
  const detail = document.createElement('small');
  detail.textContent = pack.goal;
  description.append(title, detail);
  label.append(radio, icon, description);
  document.querySelector('#professions').append(label);
}

for (const [index, [id, question]] of questions.slice(0, 4).entries()) {
  const group = document.createElement('div');
  const labelRow = document.createElement('div');
  labelRow.className = 'question-label';
  const number = document.createElement('span');
  number.className = 'question-number';
  number.setAttribute('aria-hidden', 'true');
  number.textContent = `0${index + 1}`;
  const label = document.createElement('label');
  label.htmlFor = `answer-${id}`;
  label.textContent = `${question} (optional)`;
  const input = document.createElement('textarea');
  input.id = label.htmlFor;
  input.name = id;
  input.rows = 3;
  input.maxLength = 4000;
  input.placeholder = questionExamples[id];
  labelRow.append(number, label);
  group.append(labelRow, input);
  document.querySelector('#questions').append(group);
}

function readConfig() {
  const data = new FormData(form);
  const answers = Object.fromEntries(questions.slice(0, 4)
    .map(([id]) => [id, String(data.get(id) ?? '').trim()])
    .filter(([, answer]) => answer));
  return {
    version: 1,
    profession: String(data.get('profession')),
    agents: data.getAll('agents').map(String),
    interview: Object.keys(answers).length ? 'quick' : 'defaults',
    answers,
  };
}

function showStep(value) {
  step = value;
  document.querySelectorAll('.step').forEach(section => {
    section.hidden = Number(section.dataset.step) !== step;
  });
  document.querySelectorAll('.steps li').forEach((item, index) => {
    if (index === step) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
    item.toggleAttribute('data-complete', index < step);
  });
  back.hidden = step === 0;
  next.hidden = step === 2;
  download.hidden = step !== 2;
  next.querySelector('span').textContent = step === 0 ? 'Continue to preferences' : 'Review my kit';
  document.querySelector('#step-position').textContent = `Step ${step + 1} of 3`;
  document.querySelector('#action-hint').textContent = [
    'Up next: your working preferences',
    'Blank answers? Your defaults are ready.',
    'A fresh folder. A better starting point.',
  ][step];
  status.textContent = '';
  actionError.hidden = true;
  document.querySelector(`[data-step="${step}"] h2`).focus();
}

function updateKitSummary() {
  const config = readConfig();
  const pack = packs.find(item => item.id === config.profession);
  document.querySelector('#kit-title').textContent = pack.name;
  document.querySelector('#context-role').textContent = pack.name;
  document.querySelector('#kit-deliverable').textContent = pack.deliverable;
  document.querySelector('#kit-tool-count').textContent = config.agents.length;
  document.querySelector('#kit-format-label').textContent = config.agents.length === 1 ? 'tool format' : 'tool formats';
  const fileCount = config.agents.length
    ? Object.keys(renderSetup(config)).length
    : '\u2014';
  document.querySelector('#kit-file-count').textContent = fileCount;
  document.querySelector('#kit-announcement').textContent = config.agents.length
    ? `${pack.name} kit: ${fileCount} editable files for ${config.agents.length} selected ${config.agents.length === 1 ? 'tool' : 'tools'}.`
    : `${pack.name} kit: select at least one AI tool to generate files.`;
}

function showError(error) {
  console.error(error);
  actionError.textContent = `Could not generate your kit: ${error.message}. Your answers are still on this page. Go back to review them and retry.`;
  actionError.hidden = false;
}

form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('change', () => {
  updateKitSummary();
  if (new FormData(form).getAll('agents').length) {
    toolError.hidden = true;
    form.querySelector('[name="agents"]').removeAttribute('aria-invalid');
  }
});

back.addEventListener('click', () => showStep(step - 1));
next.addEventListener('click', () => {
  if (!new FormData(form).getAll('agents').length) {
    toolError.hidden = false;
    const firstTool = form.querySelector('[name="agents"]');
    firstTool.setAttribute('aria-invalid', 'true');
    firstTool.setAttribute('aria-describedby', 'tool-error');
    firstTool.focus();
    return;
  }
  try {
    if (step === 1) {
      reviewedConfig = readConfig();
      files = renderSetup(reviewedConfig);
      const pack = packs.find(item => item.id === reviewedConfig.profession);
      document.querySelector('#summary').textContent =
        `${pack.name} / ${reviewedConfig.agents.join(', ')} / ${Object.keys(files).length} files`;
      fileSelect.replaceChildren(...Object.keys(files).map(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        return option;
      }));
      fileSelect.value = 'brain/me.md';
      preview.textContent = files[fileSelect.value];
    }
    showStep(step + 1);
  } catch (error) {
    showError(error);
  }
});

fileSelect.addEventListener('change', () => {
  preview.textContent = files[fileSelect.value];
});

download.addEventListener('click', () => {
  let downloadRequested = false;
  download.disabled = true;
  actionError.hidden = true;
  status.textContent = 'Preparing your ZIP...';
  try {
    const blob = new Blob([createArchive(reviewedConfig)], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agent-brain-${reviewedConfig.profession}.zip`;
    document.body.append(link);
    link.click();
    downloadRequested = true;
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status.textContent = 'Download requested. Check your browser downloads, extract the ZIP, and follow the steps above. You can download again if needed.';
  } catch (error) {
    status.textContent = '';
    showError(error);
  } finally {
    download.disabled = false;
  }
  if (downloadRequested) analytics.track(document.querySelector('#allow-analytics').checked);
});

document.querySelector('#load-error').hidden = true;
document.querySelector('#app').hidden = false;
updateKitSummary();
startSetupNavigation(window);

document.querySelector('#copy-command').addEventListener('click', async () => {
  const copyStatus = document.querySelector('#copy-status');
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable in this browser.');
    await navigator.clipboard.writeText(document.querySelector('#cli-command').textContent);
    copyStatus.textContent = 'Command copied. Paste it into your terminal to get started.';
  } catch (error) {
    console.warn('Could not copy the CLI command.', error);
    copyStatus.textContent = 'Could not copy automatically. Select and copy the command above.';
  }
});
