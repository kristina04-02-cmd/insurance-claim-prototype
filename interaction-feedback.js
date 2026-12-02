(() => {
  'use strict';
  if (document.getElementById('interaction-feedback-layer')) return;

  const layer = document.createElement('div');
  layer.id = 'interaction-feedback-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  const active = new Map();
  const timers = new Set();

  function move(point, x, y) {
    point.style.left = `${x}px`;
    point.style.top = `${y}px`;
  }

  function create(x, y) {
    const point = document.createElement('span');
    point.className = 'interaction-feedback-point';
    move(point, x, y);
    layer.appendChild(point);
    return point;
  }

  function release(point) {
    if (!point || point.classList.contains('is-released')) return;
    point.classList.add('is-released');
    const timer = window.setTimeout(() => {
      point.remove();
      timers.delete(timer);
    }, 1150);
    timers.add(timer);
  }

  function clear() {
    timers.forEach(timer => window.clearTimeout(timer));
    timers.clear();
    active.clear();
    layer.replaceChildren();
  }

  // Capture before the app replaces a screen, without cancelling any input.
  window.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
    const previous = active.get(event.pointerId);
    if (previous) release(previous);
    active.set(event.pointerId, create(event.clientX, event.clientY));
  }, { capture: true, passive: true });

  window.addEventListener('pointermove', event => {
    const point = active.get(event.pointerId);
    if (point) move(point, event.clientX, event.clientY);
  }, { capture: true, passive: true });

  function end(event) {
    const point = active.get(event.pointerId);
    if (!point) return;
    if (event.type !== 'pointercancel') move(point, event.clientX, event.clientY);
    active.delete(event.pointerId);
    release(point);
  }
  window.addEventListener('pointerup', end, { capture: true, passive: true });
  window.addEventListener('pointercancel', end, { capture: true, passive: true });

  // Keyboard activation has no pointer coordinates; mark the activated control.
  window.addEventListener('click', event => {
    if (!event.isTrusted || event.detail !== 0 || event.clientX !== 0 || event.clientY !== 0) return;
    const control = event.target instanceof Element
      ? event.target.closest('button, a, input, select, textarea, [role="button"], [role="radio"], [role="checkbox"]')
      : null;
    if (!control) return;
    const rect = control.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    release(create(rect.left + rect.width / 2, rect.top + rect.height / 2));
  }, { capture: true, passive: true });

  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clear();
  });
})();
