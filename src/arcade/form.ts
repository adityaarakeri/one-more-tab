// The "get your game listed" form. The banner is a plain link to X underneath, so it still works without this.
export function setupForm() {
  const box = document.querySelector<HTMLDialogElement>('#submit')!, form = box.querySelector('form')!, note = box.querySelector<HTMLElement>('#s-note')!, send = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  const inputs = [...form.querySelectorAll('input')];
  const tell = (text: string, bad = false) => { note.textContent = text; note.classList.toggle('bad', bad); };
  const clear = () => { for (const i of inputs) i.removeAttribute('aria-invalid'); tell(''); };

  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (send.disabled) return;
    clear(); send.disabled = true; tell('Sending...');
    try {
      const res = await fetch('/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (res.status === 201) { form.reset(); tell('Got it. If it makes the cut, a cabinet shows up here.'); }
      else if (res.status === 429) tell('That was a lot at once. Wait a minute and try again.', true);
      else {
        const { field, error } = (await res.json()) as { field?: string; error: string };
        tell(`${error}.`, true);
        const input = inputs.find((i) => i.name === field); if (input) { input.setAttribute('aria-invalid', 'true'); input.focus(); }
      }
    } catch { tell("That didn't go through. Try again, or use the X link below.", true); }
    send.disabled = false;
  });
  box.querySelector('#s-close')!.addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); }); // a click outside the paper
  return () => { if (!box.open) { clear(); box.showModal(); } };
}
