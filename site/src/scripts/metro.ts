// Interactions for the home page: station selection, reel player (side panel on desktop, bottom sheet on phones),
// scroll-drawn rails, bottom tab bar and the enquiry form. Markup is rendered at build time.
const $ = <T extends HTMLElement = HTMLElement>(sel: string): T => {
  const el = document.querySelector<T>(sel);
  if (!el) throw new Error(`Missing element: ${sel}`);
  return el;
};
import { COLOR, type LineName } from '../data/map';


const v = $<HTMLVideoElement>('#pv');
const cover = $<HTMLImageElement>('#pc');
const phone = $('#phone');
const scrim = $('#scrim');
const mq = window.matchMedia('(max-width:820px)');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const stations = [...document.querySelectorAll<SVGElement>('.st[data-id]')];
let lastBtn: Element | null = null;
let current: SVGElement | null = null;

// If the browser refuses playback with sound, fall back to muted rather than showing a frozen frame.
const play = () => {
  void v.play().catch(() => {
    if (v.muted) return;
    v.muted = true;
    syncSound();
    void v.play().catch(() => {});
  });
};
const syncSound = () => {
  const b = $('#sound');
  b.textContent = v.muted ? 'Sound on' : 'Mute';
  b.setAttribute('aria-pressed', String(!v.muted));
};
v.addEventListener('playing', () => cover.classList.add('off'));

function setOpen(open: boolean) {
  if (!mq.matches) {
    phone.removeAttribute('inert');
    phone.classList.remove('open');
    scrim.classList.remove('on');
    document.documentElement.classList.remove('sheet-open');
    return;
  }
  if (open && !phone.classList.contains('open')) history.pushState({ reel: true }, '');
  document.documentElement.classList.toggle('sheet-open', open);
  phone.classList.toggle('open', open);
  scrim.classList.toggle('on', open);
  if (open) {
    phone.removeAttribute('inert');
    setTimeout(() => $('#pclose').focus({ preventScroll: true }), 350);
  } else {
    phone.setAttribute('inert', '');
    v.pause();
    (lastBtn as HTMLElement | null)?.focus({ preventScroll: true });
  }
}

const laneOf = (el: SVGElement) => stations.filter((s) => s.closest('svg') === el.closest('svg') && s.dataset.line === el.dataset.line);

function select(el: SVGElement, user: boolean) {
  current = el;
  const id = el.dataset.id;
  const line = el.dataset.line ?? 'Beauty';
  if (user) lastBtn = el;
  for (const s of stations) s.setAttribute('aria-pressed', String(!!user || !mq.matches ? s.dataset.id === id : false));
  cover.classList.remove('off');
  cover.src = el.dataset.poster ?? '';
  v.poster = el.dataset.poster ?? '';
  // On phones nothing is downloaded until the visitor asks for a reel.
  if (user || !mq.matches) {
    v.src = el.dataset.src ?? '';
    v.load();
  }
  for (const e of [$('.scr'), $('.info')]) { e.classList.remove('swap'); void e.offsetWidth; e.classList.add('swap'); }
  const chip = $('#pl');
  const lane = laneOf(el);
  chip.textContent = `${line} ${lane.indexOf(el) + 1}/${lane.length}`;
  chip.style.background = COLOR[line as LineName] ?? '#f2a900';
  chip.style.color = line === 'Café' ? '#14161f' : '#fff';
  $('#pb').textContent = el.dataset.brand ?? '';
  $<HTMLAnchorElement>('#pg').href = el.dataset.ig ?? '#';
  if (mq.matches) {
    if (user) {
      setOpen(true);
      play();
    }
  } else if (user || !reduce.matches) {
    play();
  }
}

const pick = (e: Event) => {
  const el = (e.target as Element).closest<SVGElement>('.st[data-id]');
  if (el) select(el, true);
};
for (const svg of document.querySelectorAll('#map, #mapm')) {
  svg.addEventListener('click', (e) => {
    pick(e);
    if ((e.target as Element).closest('.hub')) location.hash = '#contact';
  });
  svg.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k !== 'Enter' && k !== ' ') return;
    e.preventDefault();
    if ((e.target as Element).closest('.hub')) location.hash = '#contact';
    else pick(e);
  });
}

// Featured thumbnails open the matching station on the phone map.
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-play]')) {
  b.addEventListener('click', () => {
    const el = stations.find((s) => s.dataset.id === b.dataset.play && s.closest('#mapm'));
    if (!el) return;
    select(el, true);
    lastBtn = b;
  });
}

function step(delta: 1 | -1) {
  if (!current) return;
  const lane = laneOf(current);
  const next = lane[(lane.indexOf(current) + delta + lane.length) % lane.length];
  if (next) select(next, true);
}
// On phones the open sheet owns a history entry, so the system back gesture closes it instead of leaving the site.
const close = () => {
  if (history.state?.reel) history.back();
  else setOpen(false);
};
window.addEventListener('popstate', () => { if (phone.classList.contains('open')) setOpen(false); });

// "Book a reel like this": close the player, go to the form and say which reel they meant.
let prefill = '';
$('#pbook').addEventListener('click', (e) => {
  e.preventDefault();
  const brand = current?.dataset.brand ?? '';
  const visit = current?.dataset.line === 'Café';
  const go = () => {
    const brief = $<HTMLTextAreaElement>('#brief');
    if (!brief.value || brief.value === prefill) {
      prefill = `I’d like a reel like your ${brand} one.`;
      brief.value = prefill;
      $<HTMLSelectElement>('select[name="need"]').value = visit ? 'Store or café visit' : 'Instagram Reel';
    }
    v.pause();
    $('#contact').scrollIntoView();
  };
  if (phone.classList.contains('open') && history.state?.reel) {
    // Wait for the history entry to unwind, or the browser restores the old scroll position over ours.
    window.addEventListener('popstate', () => setTimeout(go, 60), { once: true });
    history.back();
  } else {
    setOpen(false);
    go();
  }
});

$('#next').addEventListener('click', () => step(1));
$('#prev').addEventListener('click', () => step(-1));
$('#sound').addEventListener('click', () => { v.muted = !v.muted; syncSound(); play(); });
$('.scr').addEventListener('click', () => { if (v.paused) play(); else v.pause(); });
$('#pclose').addEventListener('click', close);
scrim.addEventListener('click', close);

// Swipe sideways for the next or previous stop, swipe down to close.
let from: { x: number; y: number } | null = null;
phone.addEventListener('touchstart', (e) => {
  const t = e.touches[0];
  from = t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
}, { passive: true });
phone.addEventListener('touchend', (e) => {
  const t = e.changedTouches[0];
  if (!mq.matches || !from || !t) return;
  const dx = t.clientX - from.x;
  const dy = t.clientY - from.y;
  from = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  else if (dy > 80 && dy > Math.abs(dx) * 1.4) close();
}, { passive: true });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && phone.classList.contains('open')) close(); });
mq.addEventListener('change', () => { setOpen(false); if (!mq.matches) play(); });

// First reel: autoplay on desktop only.
const firstEl = stations.find((s) => s.dataset.id === 'isntree' && !s.closest('#mapm'));
if (firstEl) select(firstEl, false);
if (mq.matches) phone.setAttribute('inert', '');

// Rails draw in as they scroll into view.
const rails = [...document.querySelectorAll<HTMLElement>('.rail')];
for (const r of rails) [...r.children].forEach((c, i) => { c.classList.add('rv'); (c as HTMLElement).style.setProperty('--i', String(i)); });
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.12 });
  rails.forEach((r) => io.observe(r));
  const tabs = document.getElementById('tabs');
  const contact = document.getElementById('contact');
  // The bar would sit on top of the form, so it steps aside there.
  if (tabs && contact) new IntersectionObserver((es) => tabs.classList.toggle('hide', !!es[0]?.isIntersecting), { threshold: 0.15 }).observe(contact);
} else {
  rails.forEach((r) => r.classList.add('in'));
}

// Enquiry form: posts to Formspree with fetch, falls back to a normal submit if that fails.
const form = document.getElementById('form') as HTMLFormElement | null;
if (form) {
  const msg = form.querySelector<HTMLElement>('[data-msg]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (msg) msg.textContent = 'Sending…';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      if (msg) msg.textContent = 'Thanks. I’ll reply within 24 hours.';
    } catch {
      if (msg) msg.textContent = `That didn’t send. Please email ${form.dataset.email} instead.`;
    }
  });
}
