const progress = document.querySelector<HTMLElement>('.page-progress');
const fill = progress?.querySelector<HTMLElement>('span');
const scenes = [...document.querySelectorAll<HTMLElement>('.motion-scene')];
const cards = [...document.querySelectorAll<HTMLElement>('.project-card,.news-card,.partner-card,.indicator-card,.transparency-door,.area,.project-info')];
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 768px)');
const visible = new Set<HTMLElement>();
let scheduled = false;
let pointerX = 0;
let pointerY = 0;
let activeCard: HTMLElement | null = null;
let cardBounds: DOMRect | undefined;
let cardX = 0;
let cardY = 0;
let lastPercent = -1;

cards.forEach(card => card.classList.add('motion-card'));
if (progress) progress.hidden = false;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function resetCard() {
  if (activeCard) {
    activeCard.removeAttribute('data-pointer-active');
    for (const name of ['--card-rx','--card-ry','--card-x','--card-y']) activeCard.style.removeProperty(name);
  }
  activeCard = null;
  cardBounds = undefined;
}

function render() {
  scheduled = false;
  const height = document.documentElement.scrollHeight - innerHeight;
  const fraction = height > 0 ? clamp(scrollY / height, 0, 1) : 0;
  if (fill) fill.style.transform = `scaleX(${fraction})`;
  const percent = Math.round(fraction * 100);
  if (progress && percent !== lastPercent) progress.setAttribute('aria-valuenow', String(percent));
  lastPercent = percent;
  if (!motion.matches) return;
  for (const scene of visible) {
    const bounds = scene.getBoundingClientRect();
    const distance = clamp((innerHeight / 2 - bounds.top - bounds.height / 2) / innerHeight, -1, 1);
    scene.style.setProperty('--scene-x', `${pointerX * 12}px`);
    scene.style.setProperty('--scene-y', `${distance * 28 + pointerY * 8}px`);
  }
  if (activeCard && cardBounds) {
    const x = clamp((cardX - cardBounds.left) / cardBounds.width, 0, 1);
    const y = clamp((cardY - cardBounds.top) / cardBounds.height, 0, 1);
    activeCard.style.setProperty('--card-rx', `${(0.5 - y) * 4}deg`);
    activeCard.style.setProperty('--card-ry', `${(x - 0.5) * 4}deg`);
    activeCard.style.setProperty('--card-x', `${x * 100}%`);
    activeCard.style.setProperty('--card-y', `${y * 100}%`);
    activeCard.dataset.pointerActive = 'true';
  }
}

function schedule() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(render); }
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target as HTMLElement);
    else visible.delete(entry.target as HTMLElement);
  }
  schedule();
}, { rootMargin: '100px' });
scenes.forEach(scene => observer.observe(scene));
new ResizeObserver(schedule).observe(document.body);
addEventListener('scroll', () => { resetCard(); schedule(); }, { passive: true });
addEventListener('resize', () => { resetCard(); schedule(); }, { passive: true });
addEventListener('pageshow', schedule);
addEventListener('blur', resetCard);
document.addEventListener('pointermove', event => {
  if (!motion.matches || event.pointerType !== 'mouse') return;
  pointerX = event.clientX / innerWidth - 0.5;
  pointerY = event.clientY / innerHeight - 0.5;
  const card = event.target instanceof Element ? event.target.closest<HTMLElement>('.motion-card') : null;
  if (card !== activeCard) {
    resetCard();
    activeCard = card;
    if (card) cardBounds = card.getBoundingClientRect();
  }
  cardX = event.clientX;
  cardY = event.clientY;
  schedule();
}, { passive: true });
document.addEventListener('pointerout', event => {
  if (activeCard && (!(event.relatedTarget instanceof Node) || !activeCard.contains(event.relatedTarget))) resetCard();
});
motion.addEventListener('change', () => {
  resetCard();
  for (const scene of scenes) { scene.style.removeProperty('--scene-x'); scene.style.removeProperty('--scene-y'); }
  schedule();
});
schedule();
