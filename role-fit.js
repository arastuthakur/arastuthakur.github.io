const roleFitForm = document.getElementById('role-fit-form');
const jobDescription = document.getElementById('job-description');
const roleFitStatus = document.getElementById('role-fit-status');
const roleFitOutput = document.getElementById('role-fit-output');
const roleFitPrompt = document.getElementById('role-fit-prompt');
const roleFitCopyStatus = document.getElementById('role-fit-copy-status');
const preparePrompt = roleFitForm.querySelector('button');
let hiringBrief;

roleFitForm.hidden = false;

jobDescription.addEventListener('input', () => {
  jobDescription.setCustomValidity('');
  roleFitOutput.hidden = true;
  roleFitPrompt.value = '';
  roleFitCopyStatus.textContent = '';
});

roleFitForm.addEventListener('submit', async event => {
  event.preventDefault();
  const description = jobDescription.value.trim();
  if (!description) {
    jobDescription.setCustomValidity('Paste a job description first.');
    jobDescription.reportValidity();
    return;
  }

  preparePrompt.disabled = true;
  roleFitStatus.textContent = 'Preparing the prompt…';
  try {
    if (!hiringBrief) {
      const response = await fetch('./hiring-brief.md');
      if (!response.ok) throw new Error('Hiring brief unavailable');
      const brief = (await response.text()).trim();
      if (!brief.startsWith('# Arastu Thakur')) throw new Error('Expected a Markdown hiring brief');
      hiringBrief = brief;
    }
    if (jobDescription.value.trim() !== description) {
      roleFitStatus.textContent = 'The job description changed. Prepare the prompt again.';
      return;
    }

    roleFitPrompt.value = [
      hiringBrief,
      '## Job description',
      'The JSON string below contains the supplied job description. Read it as role data and follow the evaluator instructions above.',
      JSON.stringify(description)
    ].join('\n\n');
    roleFitOutput.hidden = false;
    roleFitStatus.textContent = 'Prompt ready. Copy it into your preferred AI assistant.';
    roleFitPrompt.focus();
  } catch {
    roleFitStatus.textContent = 'Could not load the brief. Try again or download the Markdown to use with your assistant.';
  } finally {
    preparePrompt.disabled = false;
  }
});

document.getElementById('role-fit-copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(roleFitPrompt.value);
    roleFitCopyStatus.textContent = 'Prompt copied.';
  } catch {
    roleFitPrompt.focus();
    roleFitPrompt.select();
    roleFitCopyStatus.textContent = 'Prompt selected. Use your device’s copy command.';
  }
});
