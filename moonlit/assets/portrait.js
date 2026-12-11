import { i as react } from './framework-D_rUT4EX.js';

const { createElement: h, useEffect, useRef } = react();
const SIZE = 600;
const WIDTH = 720;
const HEIGHT = 780;
const LEFT = 60;
const TOP = 58;
const REVEAL_MS = 1700;

export function composeBrief(fields) {
  const body = ['Name: ' + fields.name, 'Reply to: ' + fields.email, 'Service: ' + fields.service,
    'Budget: ' + fields.budget, '', fields.message].join('\n');
  location.href = 'mailto:muhammadzeeshan182004@gmail.com?subject=' + encodeURIComponent('Freelance project — ' + fields.service) + '&body=' + encodeURIComponent(body);
}

function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

function removeBackdrop(data) {
  const visited = new Uint8Array(SIZE * SIZE);
  const queue = new Uint32Array(SIZE * SIZE);
  let tail = 0;

  // Only remove blue-grey pixels connected to the edge of the photo.
  function visit(pixel) {
    if (visited[pixel]) return;
    visited[pixel] = 1;
    const offset = pixel * 4;
    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];
    if (b - r > 8 && g - r > 2 && b >= g && b > 48) {
      data[offset + 3] = 0;
      queue[tail++] = pixel;
    }
  }

  for (let i = 0; i < SIZE; i++) {
    visit(i);
    visit((SIZE - 1) * SIZE + i);
    visit(i * SIZE);
    visit(i * SIZE + SIZE - 1);
  }
  for (let head = 0; head < tail; head++) {
    const pixel = queue[head];
    const x = pixel % SIZE;
    if (x > 0) visit(pixel - 1);
    if (x < SIZE - 1) visit(pixel + 1);
    if (pixel >= SIZE) visit(pixel - SIZE);
    if (pixel < SIZE * (SIZE - 1)) visit(pixel + SIZE);
  }
}

function prepare(image) {
  const matte = document.createElement('canvas');
  matte.width = matte.height = SIZE;
  const ctx = matte.getContext('2d', { willReadFrequently: true });
  const crop = Math.min(image.naturalWidth, image.naturalHeight);
  ctx.drawImage(image, (image.naturalWidth - crop) / 2, (image.naturalHeight - crop) / 2,
    crop, crop, 0, 0, SIZE, SIZE);
  const pixels = ctx.getImageData(0, 0, SIZE, SIZE);
  const { data } = pixels;
  removeBackdrop(data);

  // Sample the original features as fine white grains, with brighter grains along the silhouette.
  let seed = 913;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const dots = [];
  const step = 4;
  for (let row = 0; row < SIZE; row += step) {
    for (let column = 0; column < SIZE; column += step) {
      const x = column + Math.floor(random() * step);
      const y = row + Math.floor(random() * step);
      const offset = (y * SIZE + x) * 4;
      if (!data[offset + 3]) continue;

      const fade = clamp((SIZE - y) / 130) * clamp(Math.min(x, SIZE - 1 - x) / 37);
      const luminance = (.2126 * data[offset] + .7152 * data[offset + 1] + .0722 * data[offset + 2]) / 255;
      const edge = x >= step && x < SIZE - step && y >= step && y < SIZE - step && (
        !data[offset - step * 4 + 3] || !data[offset + step * 4 + 3] ||
        !data[offset - step * SIZE * 4 + 3] || !data[offset + step * SIZE * 4 + 3]
      );
      const light = Math.max(clamp((luminance - .07) / .73) ** 1.3, edge ? .74 : 0);
      if (random() > .17 + .78 * light || fade < .07) continue;

      const angle = random() * 2 * Math.PI;
      const distance = 38 + random() * 230;
      dots.push({
        x, y,
        scatterX: Math.cos(angle) * distance,
        scatterY: Math.sin(angle) * distance * .78,
        delay: random() * .32,
        size: .8 + random() * 1.65 + light * .65,
        alpha: fade * (.14 + .76 * light),
      });
    }
  }

  // A shaded underlay keeps the facial features legible in both site themes.
  for (let y = 0; y < SIZE; y++) {
    const bottom = clamp((SIZE - y) / 130);
    for (let x = 0; x < SIZE; x++) {
      const offset = (y * SIZE + x) * 4;
      if (!data[offset + 3]) continue;
      const tone = Math.round((.2126 * data[offset] + .7152 * data[offset + 1] + .0722 * data[offset + 2]) * .26);
      data[offset] = data[offset + 1] = data[offset + 2] = tone;
      data[offset + 3] *= bottom * clamp(Math.min(x, SIZE - 1 - x) / 37);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return { matte, dots };
}

export function Portrait({ src, alt, paused }) {
  const ref = useRef(null);
  const motionPaused = useRef(paused);
  const redraw = useRef(null);

  useEffect(() => {
    motionPaused.current = paused;
    redraw.current?.();
  }, [paused]);

  useEffect(() => {
    const canvas = ref.current;
    const frame = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    if (!ctx || !src) return;

    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const image = new Image();
    const pointer = { x: SIZE / 2, y: SIZE / 2, strength: 0 };
    let target = null;
    let asset = null;
    let animation = 0;
    let startedAt = null;
    let revealed = false;
    let loaderObserver;

    function schedule() {
      if (!animation && asset && !loaderObserver) animation = requestAnimationFrame(paint);
    }

    function paint(now) {
      animation = 0;
      const still = motionPaused.current || media.matches;
      startedAt ??= now;
      const progress = still || revealed ? 1 : clamp((now - startedAt) / REVEAL_MS);
      revealed = progress === 1;

      const strength = !still && target ? 1 : 0;
      pointer.strength = still ? 0 : pointer.strength + (strength - pointer.strength) * .18;
      if (target) {
        pointer.x += (target.x - pointer.x) * .22;
        pointer.y += (target.y - pointer.y) * .22;
      }

      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      ctx.save();
      ctx.translate(LEFT, TOP);
      ctx.globalAlpha = clamp((progress - .3) / .7) * .88;
      ctx.drawImage(asset.matte, 0, 0);
      ctx.fillStyle = '#f3f6ff';
      for (const dot of asset.dots) {
        const travel = revealed ? 0 : (1 - clamp((progress - dot.delay) / (1 - dot.delay))) ** 2;
        const dx = dot.x - pointer.x;
        const dy = dot.y - pointer.y;
        const push = pointer.strength ? clamp(1 - Math.hypot(dx, dy) / 120) * pointer.strength : 0;
        const x = dot.x + travel * dot.scatterX + dx * push * .44;
        const y = dot.y + travel * dot.scatterY + dy * push * .37;
        const size = dot.size + push * .7;
        ctx.globalAlpha = dot.alpha * (.56 + (1 - travel) * .44);
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
      ctx.restore();

      if (!revealed || Math.abs(strength - pointer.strength) > .004 ||
          (strength && Math.hypot(pointer.x - target.x, pointer.y - target.y) > .5)) schedule();
    }

    function move(event) {
      if (event.pointerType === 'touch' || motionPaused.current || media.matches) return;
      const bounds = frame.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      target = { x: x * WIDTH - LEFT, y: y * HEIGHT - TOP };
      frame.style.setProperty('--yaw', `${(x - .5) * 8}deg`);
      frame.style.setProperty('--pitch', `${(.5 - y) * 6}deg`);
      schedule();
    }

    function reset() {
      target = null;
      frame.style.removeProperty('--yaw');
      frame.style.removeProperty('--pitch');
      schedule();
    }

    image.onload = () => {
      asset = prepare(image);
      const loader = frame.closest('#studio')?.querySelector('.experience-loader:not(.departing)');
      if (loader && !motionPaused.current && !media.matches) {
        loaderObserver = new MutationObserver(() => {
          if (loader.isConnected && !loader.classList.contains('departing')) return;
          loaderObserver.disconnect();
          loaderObserver = null;
          schedule();
        });
        loaderObserver.observe(loader.parentElement, { childList: true });
        loaderObserver.observe(loader, { attributes: true, attributeFilter: ['class'] });
      }
      schedule();
    };
    redraw.current = reset;
    image.src = src;
    frame.addEventListener('pointermove', move);
    frame.addEventListener('pointerleave', reset);
    media.addEventListener('change', reset);

    return () => {
      image.onload = null;
      redraw.current = null;
      cancelAnimationFrame(animation);
      loaderObserver?.disconnect();
      frame.removeEventListener('pointermove', move);
      frame.removeEventListener('pointerleave', reset);
      media.removeEventListener('change', reset);
      frame.style.removeProperty('--yaw');
      frame.style.removeProperty('--pitch');
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
    };
  }, [src]);

  return h('figure', { className: 'lake-portrait' },
    h('canvas', { ref, width: WIDTH, height: HEIGHT, role: 'img', 'aria-label': alt }),
    h('figcaption', {}, 'Zeeshan'));
}
