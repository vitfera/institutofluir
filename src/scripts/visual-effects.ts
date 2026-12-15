const progress = document.querySelector<HTMLElement>('.page-progress');
const fill = progress?.querySelector<HTMLElement>('span');

if (progress && fill) {
  const indicator = progress;
  const bar = fill;
  let scheduled = false;
  let previousPercent = -1;

  const update = () => {
    scheduled = false;
    const length = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = length > 0 ? Math.max(0, Math.min(1, window.scrollY / length)) : 0;
    const percent = Math.round(fraction * 100);
    bar.style.transform = `scaleX(${fraction})`;
    if (percent !== previousPercent) {
      indicator.setAttribute('aria-valuenow', String(percent));
      previousPercent = percent;
    }
  };

  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  };

  indicator.hidden = false;
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
}
