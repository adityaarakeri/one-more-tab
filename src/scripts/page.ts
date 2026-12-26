const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const $$ = <T extends HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];

// Storage can be blocked (private windows, strict settings). The page still works without it.
const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* nothing to do */ } };

const cards = $$<HTMLLIElement>('.card');
const filters = $$<HTMLButtonElement>('[data-filter]');

/* Theme */
const root = document.documentElement;
const themeButton = $<HTMLButtonElement>('#theme');
const labelTheme = () => { themeButton.textContent = root.dataset.theme === 'dark' ? 'Light' : 'Dark'; };
labelTheme();
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  write('theme', root.dataset.theme);
  labelTheme();
});

/* Saved games */
const parseSaved = (): string[] => {
  try {
    const value: unknown = JSON.parse(read('saved') ?? '[]');
    return Array.isArray(value) ? value.filter((id): id is string => cards.some((c) => c.dataset.id === id)) : [];
  } catch { return []; }
};
const saved = new Set(parseSaved());
let current = 'all';

const showSaved = () => {
  for (const card of cards) {
    const on = saved.has(card.dataset.id!);
    const button = card.querySelector<HTMLButtonElement>('.save')!;
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? 'Saved' : 'Save';
  }
  $('#saved-count').textContent = String(saved.size);
};

/* Filters, kept in the URL hash so a filtered view can be bookmarked too */
const apply = (filter: string) => {
  const button = filters.find((b) => b.dataset.filter === filter) ?? filters[0]!;
  current = button.dataset.filter!;
  for (const b of filters) b.setAttribute('aria-pressed', String(b === button));
  let shown = 0;
  for (const card of cards) {
    const match = current === 'all' || (current === 'saved' ? saved.has(card.dataset.id!) : card.dataset.kind === current);
    card.hidden = !match;
    if (match) shown++;
  }
  $('.grid').classList.toggle('filtered', current !== 'all');
  $('#heading').textContent = button.firstChild!.textContent!.trim();
  $('#empty').hidden = shown > 0;
};

for (const card of cards) {
  card.querySelector('.save')!.addEventListener('click', () => {
    const id = card.dataset.id!;
    if (!saved.delete(id)) saved.add(id);
    write('saved', JSON.stringify([...saved]));
    showSaved();
    if (current === 'saved') {
      apply('saved');
      // The card that had focus may be gone now.
      if (card.hidden) $('#games').focus({ preventScroll: true });
    }
  });
}
for (const b of filters) {
  b.addEventListener('click', () => {
    apply(b.dataset.filter!);
    history.replaceState(null, '', current === 'all' ? location.pathname : `#${current}`);
    if ($('#games').getBoundingClientRect().top < 0 || current !== 'all') $('#games').scrollIntoView();
  });
}
addEventListener('hashchange', () => apply(location.hash.slice(1)));
showSaved();
apply(location.hash.slice(1));

/* What's new since this browser was last here */
const today = new Date().toISOString().slice(0, 10);
const visit = (() => {
  // Compare with the previous day they came, so a refresh doesn't wipe the stickers.
  const last = read('lastVisit');
  if (last === today) return read('prevVisit');
  if (last) write('prevVisit', last);
  write('lastVisit', today);
  return last;
})();
if (visit) {
  const fresh = cards.filter((c) => c.dataset.added! > visit);
  for (const card of fresh) card.querySelector<HTMLElement>('.new')!.hidden = false;
  if (fresh.length) {
    const since = $('#since');
    since.textContent = `${fresh.length} new since your last visit.`;
    since.hidden = false;
  }
}

/* Random game */
let lastRandom = '';
$('#random').addEventListener('click', () => {
  const urls = (window as unknown as { __picks: string[] }).__picks.filter((u) => u !== lastRandom);
  lastRandom = urls[Math.floor(Math.random() * urls.length)]!;
  window.open(lastRandom, '_blank', 'noopener');
});

if (/Mac|iPhone|iPad/.test(navigator.userAgent)) $('#mod').textContent = '⌘';
