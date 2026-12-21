import { copyText } from './clipboard';

export const COPY_BUTTON_INNER = `
<svg class="copy-copy" xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="7" width="9" height="9"/><path d="M13 7V4H4v9h3"/></svg>
<svg class="copy-check" xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>
<span data-copy-label>Copy</span>`;

function resetButton(button: HTMLButtonElement, label: string, state: string) {
  const text = button.querySelector<HTMLElement>('[data-copy-label]');
  window.clearTimeout(Number(button.dataset.resetTimer ?? '0'));
  button.dataset.copied = state;
  if (text) text.textContent = label;
  const timer = window.setTimeout(() => {
    button.dataset.copied = 'false';
    if (text) text.textContent = 'Copy';
  }, 1600);
  button.dataset.resetTimer = String(timer);
}

export async function copyFromButton(button: HTMLButtonElement, code: string) {
  const ok = await copyText(code);
  resetButton(button, ok ? 'Copied code' : 'Copy failed', ok ? 'true' : 'failed');
}
