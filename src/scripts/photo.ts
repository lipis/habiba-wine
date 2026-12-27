// The photos come up printed in the two inks of the brand. Then the ink runs
// off, like on the label of Hotline, and the real photo stays.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const width = 720;

const smooth = (value: number, low: number, high: number) => {
  const t = Math.min(1, Math.max(0, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
};

const paper = (height: number, scale = 1) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width / scale);
  canvas.height = Math.ceil(height / scale);
  return canvas;
};

/** The photo as pixels, or a blurred copy of it. */
const pixels = (image: HTMLImageElement, height: number, blur = 1) => {
  const small = paper(height, blur);
  small.getContext('2d')!.drawImage(image, 0, 0, small.width, small.height);
  const page = paper(height).getContext('2d', { willReadFrequently: true })!;
  page.drawImage(small, 0, 0, width, height);
  return page.getImageData(0, 0, width, height).data;
};

const light = (data: Uint8ClampedArray, i: number) =>
  data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;

/** How much ink each tone takes, from the darkest to the lightest. */
const pink = new Float32Array(256);
const blue = pink.map((_, i) => {
  const l = Math.min(1, Math.max(0, (i / 255 - 0.03) / 0.8)) ** 0.74;
  const ink = 1 - smooth(l, 0.1, 0.62);
  pink[i] = (1 - smooth(l, 0.34, 1)) * (1 - 0.65 * smooth(ink, 0.55, 1));
  return ink;
});

/** Paper, pink, blue, and one on top of the other. The red comes last. */
const inks = [0xffffffff, 0xff702cda, 0xffc43314, 0xff540811];

/** Makes the print: grains of pink for the skin, blue for the shadows. */
const etch = (image: HTMLImageElement, height: number) => {
  const photo = pixels(image, height);
  const around = pixels(image, height, 60);
  const tones = new Uint8ClampedArray(width * height);
  for (let i = 0; i < tones.length; i++) {
    const tone = light(photo, i * 4);
    tones[i] = tone + (tone - light(around, i * 4)) * 0.45;
  }
  const page = new ImageData(width, height);
  const grains = new Uint32Array(page.data.buffer);
  for (let i = 0; i < grains.length; i++) {
    // The pink plate is a hair off, as on a real press.
    const off = Math.min(grains.length - 1, i + width - 2);
    grains[i] =
      inks[
        (pink[tones[off]] > Math.random() ? 1 : 0) +
          (blue[tones[i]] > Math.random() ? 2 : 0)
      ];
  }
  const print = paper(height);
  print.getContext('2d')!.putImageData(page, 0, 0);
  return print;
};

const develop = async (figure: Element) => {
  const image = figure.querySelector('img')!;
  if (!image.complete || !image.naturalWidth)
    await new Promise((loaded) =>
      image.addEventListener('load', loaded, { once: true }),
    );
  const canvas = figure.querySelector('canvas')!;
  const button = figure.querySelector('button')!;
  const height = Math.round((width * image.naturalHeight) / image.naturalWidth);
  const print = etch(image, height);
  let printed = false;
  let frame = 0;

  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;

  const show = (on: boolean) => {
    printed = on;
    button.textContent = on ? button.dataset.wash! : button.dataset.print!;
  };

  const animate = (draw: (seconds: number) => boolean) => {
    cancelAnimationFrame(frame);
    const start = performance.now();
    const next = (now: number) => {
      if (draw(Math.max(0, now - start) / 1000))
        frame = requestAnimationFrame(next);
    };
    frame = requestAnimationFrame(next);
  };

  const roll = () => {
    show(true);
    if (still.matches) return context.drawImage(print, 0, 0);
    animate((seconds) => {
      const t = Math.min(1, seconds / 0.9);
      const edge = height * t * t * (3 - 2 * t);
      context.clearRect(0, 0, width, height);
      if (edge >= 1)
        context.drawImage(print, 0, 0, width, edge, 0, 0, width, edge);
      if (t < 1) {
        context.fillStyle = '#1433c4';
        context.fillRect(0, edge, width, 14);
      }
      return t < 1;
    });
  };

  const wash = () => {
    show(false);
    if (still.matches) return context.clearRect(0, 0, width, height);
    const column = 4;
    const waves = [0.011, 0.031, 0.083].map((n) => [n, Math.random() * 9]);
    const drops = Array.from({ length: width / column }, (_, i) => {
      const wave = waves.reduce(
        (sum, [n, from]) => sum + Math.sin(i * column * n + from),
        0,
      );
      return {
        wait: 0.45 + wave * 0.13 + Math.random() * 0.12,
        time: 1.9 + Math.sin(i * 0.9 + waves[0][1]) * 0.25,
      };
    });
    animate((seconds) => {
      let left = false;
      context.clearRect(0, 0, width, height);
      drops.forEach(({ wait, time }, i) => {
        const t = Math.max(0, (seconds - wait) / time);
        if (t >= 1) return;
        left = true;
        const run = height * t ** 2.4;
        const x = i * column;
        context.drawImage(
          print,
          x,
          0,
          column,
          height,
          x,
          run,
          column,
          height + run * 0.8,
        );
      });
      return left;
    });
  };

  const toggle = () => (printed ? wash() : roll());
  button.hidden = false;
  button.addEventListener('click', toggle);
  canvas.addEventListener('click', toggle);
  if (still.matches) return show(false);

  context.drawImage(print, 0, 0);
  show(true);
  let timer: ReturnType<typeof setTimeout>;
  const watcher = new IntersectionObserver(
    ([{ isIntersecting }]) => {
      clearTimeout(timer);
      if (!isIntersecting) return;
      timer = setTimeout(() => {
        watcher.disconnect();
        if (printed) wash();
      }, 1300);
    },
    { threshold: 0.55 },
  );
  watcher.observe(figure);
};

// Each photo is printed shortly before it is seen.
const near = new IntersectionObserver(
  (figures) => {
    for (const { isIntersecting, target } of figures) {
      if (!isIntersecting) continue;
      near.unobserve(target);
      develop(target);
    }
  },
  { rootMargin: '600px' },
);
for (const figure of document.querySelectorAll('.photo')) near.observe(figure);
