/* Exploded view add-on. Changes no content, fonts or backgrounds. */
(() => {
  const css = `
    .card-grid, .skills-grid, .experience-grid { perspective: 1100px; }
    .xv-card { transform-style: preserve-3d; transition: rotate .25s ease-out, transform .3s, box-shadow .3s; }
    .xv-card > a { transform-style: preserve-3d; }
    .xv-part { transition: translate .45s cubic-bezier(.2,.9,.3,1.3), filter .45s; }
    .xv-open .xv-part {
      translate: 0 calc(var(--n) * 7px) calc(30px + var(--i) * 14px);
      filter: drop-shadow(0 8px 6px rgba(0,0,0,.18));
    }
    .xv-open.experience-card .xv-part { translate: 0 calc(var(--n) * 2px) 22px; filter: none; }
    /* Experience cards are very tall, so they stay flat with no outlines */
    .experience-card.xv-open .xv-part {
      translate: none; filter: none; outline: none;
    }
    section[id] { scroll-margin-top: 75px; }
    .top-nav { position: fixed; top: 0; background: #0d47a1 !important; }
    .top-nav, .top-nav a { color: #fff !important; }
    footer, footer p { color: #fff !important; }
  `;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  const year = document.querySelector('footer p');
  if (year) year.textContent = year.textContent.replace('2025', '2027');

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover)').matches;
  const cards = [...document.querySelectorAll('.info-card, .skill-card, .experience-card')];

  // Split each card into layers that can separate
  cards.forEach(card => {
    card.classList.add('xv-card');
    const parts = card.querySelectorAll('img, h3, h4, p, ul, video');
    parts.forEach((el, i) => {
      el.classList.add('xv-part');
      el.style.setProperty('--i', i);
      el.style.setProperty('--n', i - (parts.length - 1) / 2);
    });

    const open = () => card.classList.add('xv-open');
    const close = () => {
      card.classList.remove('xv-open');
      card.style.rotate = '';
    };
    card.addEventListener('focusin', open);
    card.addEventListener('focusout', close);
    if (!mouse || still || card.classList.contains('experience-card')) return;

    card.addEventListener('pointerenter', open);
    card.addEventListener('pointerleave', close);
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * 18}deg`;
    });
  });

  if (still) return;

  // Scroll: cards fly apart from the grid centre into place; hero layers separate
  const grids = [...document.querySelectorAll('.card-grid, .skills-grid, .experience-grid')];
  const hero = document.querySelector('.hero');
  const layers = hero.querySelectorAll('h1, p, .social-links');
  const stars = document.getElementById('stars-container');
  let waiting = false;

  function update() {
    waiting = false;
    const h = innerHeight;

    const out = Math.min(scrollY / (h * .8), 1);
    layers.forEach((el, i) => {
      el.style.translate = `0 ${(i - 1.5) * out * 55}px`;
      el.style.scale = 1 + out * (.25 - i * .07);
    });
    stars.style.translate = `0 ${out * 120}px`;

    grids.forEach(grid => {
      const box = grid.getBoundingClientRect();
      const p = Math.max(0, Math.min((h - box.top) / (h * .55), 1));
      const gap = 1 - p;
      [...grid.children].forEach(card => {
        const dx = box.width / 2 - (card.offsetLeft - grid.firstElementChild.offsetLeft + card.offsetWidth / 2);
        const row = card.offsetTop - grid.firstElementChild.offsetTop;
        card.style.translate = `${dx * gap * .6}px ${-Math.min(row, 300) * gap * .5}px`;
        card.style.scale = 1 - gap * .2;
        card.style.opacity = .2 + p * .8;
      });
    });
  }

  const queue = () => {
    if (!waiting) { waiting = true; requestAnimationFrame(update); }
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
})();
