// =========================================
// 1. NAVEGACIÓN TIPO "PÁGINA SIN FIN"
// =========================================
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.slider-dots .dot');
const sliderThumb = document.getElementById('slider-thumb');
const scrollHint = document.getElementById('scroll-hint');

let currentIndex = 0;
let isAnimating = false;
const totalSlides = slides.length;

function goToSlide(newIndex) {
  if (isAnimating || newIndex === currentIndex || newIndex < 0 || newIndex >= totalSlides) {
    return;
  }

  isAnimating = true;
  const goingDown = newIndex > currentIndex;

  slides[currentIndex].classList.remove('active');
  if (goingDown) {
    slides[currentIndex].classList.add('prev');
  }

  slides[newIndex].classList.remove('prev');
  slides[newIndex].classList.add('active');

  // Actualizar acento global (verde agua o verde manzana)
  const accent = slides[newIndex].dataset.accent === 'apple' ? 'var(--apple)' : 'var(--aqua)';
  document.documentElement.style.setProperty('--current-accent', accent);

  // Actualizar slider lateral
  dots.forEach((dot, i) => dot.classList.toggle('active', i === newIndex));
  sliderThumb.style.transform = `translateY(${newIndex * 100}%)`;

  // Ocultar hint después de salir de la primera sección
  if (newIndex > 0) {
    scrollHint.classList.add('hidden');
  } else {
    scrollHint.classList.remove('hidden');
  }

  currentIndex = newIndex;
  scrambleHeading(slides[newIndex]);

  setTimeout(() => {
    isAnimating = false;
  }, 650);
}

// Rueda del mouse
window.addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaY) < 20) return;
  if (e.deltaY > 0) {
    goToSlide(currentIndex + 1);
  } else {
    goToSlide(currentIndex - 1);
  }
}, { passive: true });

// Teclado (flechas arriba/abajo)
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'PageDown') {
    goToSlide(currentIndex + 1);
  } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
    goToSlide(currentIndex - 1);
  }
});

// Touch (móviles)
let touchStartY = 0;
window.addEventListener('touchstart', (e) => {
  touchStartY = e.touches[0].clientY;
}, { passive: true });

window.addEventListener('touchend', (e) => {
  const diff = touchStartY - e.changedTouches[0].clientY;
  if (Math.abs(diff) > 45) {
    goToSlide(diff > 0 ? currentIndex + 1 : currentIndex - 1);
  }
}, { passive: true });

// Click en los puntos del slider lateral
dots.forEach((dot) => {
  dot.addEventListener('click', () => {
    goToSlide(Number(dot.dataset.index));
  });
});

// =========================================
// 2. EFECTO TILT 3D SUAVE CON RANGO AMPLIADO
// =========================================
document.querySelectorAll('.visual-col').forEach((zone) => {
  const card = zone.querySelector('[data-tilt]');
  if (!card) return;

  const maxTilt = 14;
  let currentX = 0, currentY = 0, currentScale = 1;
  let targetX = 0, targetY = 0, targetScale = 1;

  zone.addEventListener('mousemove', (e) => {
    const rect = zone.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    targetX = -y * maxTilt * 2;
    targetY = x * maxTilt * 2;
    targetScale = 1.03;
  });

  zone.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
    targetScale = 1;
  });

  function updateTilt() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    currentScale += (targetScale - currentScale) * 0.08;

    card.style.transform = `rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg) scale(${currentScale.toFixed(3)})`;
    requestAnimationFrame(updateTilt);
  }
  updateTilt();
});

// =========================================
// 2.5 CARRUSEL DE IMÁGENES EN PROYECTOS
// =========================================
document.querySelectorAll('.render-carousel').forEach((carousel) => {
  const imgs = carousel.querySelectorAll('.render-png');
  if (imgs.length <= 1) return;
  let idx = 0;

  setInterval(() => {
    imgs[idx].classList.remove('active');
    idx = (idx + 1) % imgs.length;
    imgs[idx].classList.add('active');
  }, 3500);
});

// =========================================
// 2.6 ANIMACIÓN SCRAMBLE EN TÍTULOS
// =========================================
const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';

function scrambleTextNode(node, originalText, duration = 600) {
  const length = originalText.length;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const revealed = Math.floor(progress * length);
    let result = '';

    for (let i = 0; i < length; i++) {
      if (originalText[i] === ' ' || originalText[i] === '\n') {
        result += originalText[i];
      } else if (i < revealed) {
        result += originalText[i];
      } else {
        result += scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
      }
    }
    node.textContent = result;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function scrambleHeading(slide) {
  const heading = slide.querySelector('h1, h2');
  if (!heading) return;

  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let n;
  while ((n = walker.nextNode())) {
    if (!n._originalText) n._originalText = n.textContent;
    if (n._originalText.trim().length > 0) textNodes.push(n);
  }

  textNodes.forEach((node) => scrambleTextNode(node, node._originalText));
}

// Ejecutar scramble en el título inicial al cargar
scrambleHeading(slides[0]);

// =========================================
// 3. MINI MOTOR 3D EN CANVAS (WIREFRAME)
// =========================================
const geometries = {
  cube: {
    vertices: [
      [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
      [-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]
    ],
    edges: [
      [0,1],[1,2],[2,3],[3,0],
      [4,5],[5,6],[6,7],[7,4],
      [0,4],[1,5],[2,6],[3,7]
    ]
  },
  octahedron: {
    vertices: [
      [0,1.3,0],[0,-1.3,0],[1.2,0,0],[-1.2,0,0],[0,0,1.2],[0,0,-1.2]
    ],
    edges: [
      [0,2],[0,3],[0,4],[0,5],
      [1,2],[1,3],[1,4],[1,5],
      [2,4],[4,3],[3,5],[5,2]
    ]
  },
  icosahedron: (() => {
    const t = (1 + Math.sqrt(5)) / 2;
    const v = [
      [-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],
      [0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],
      [t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]
    ].map(([x,y,z]) => {
      const len = Math.hypot(x,y,z);
      return [x/len*1.3, y/len*1.3, z/len*1.3];
    });
    const e = [
      [0,11],[0,5],[0,1],[0,7],[0,10],[1,5],[5,11],[11,10],[10,7],[7,1],
      [3,9],[3,4],[3,2],[3,6],[3,8],[4,9],[2,4],[6,2],[8,6],[9,8],
      [4,5],[9,5],[9,1],[8,7],[6,10],[2,11],[4,11],[1,9],[7,8],[10,11]
    ];
    return { vertices: v, edges: e };
  })(),
  torus: (() => {
    const vertices = [];
    const edges = [];
    const R = 1.0, r = 0.42, segs = 12, rings = 8;
    for (let i = 0; i < segs; i++) {
      const u = (i / segs) * Math.PI * 2;
      for (let j = 0; j < rings; j++) {
        const v = (j / rings) * Math.PI * 2;
        vertices.push([
          (R + r * Math.cos(v)) * Math.cos(u),
          (R + r * Math.cos(v)) * Math.sin(u),
          r * Math.sin(v)
        ]);
        const idx = i * rings + j;
        const nextI = ((i + 1) % segs) * rings + j;
        const nextJ = i * rings + ((j + 1) % rings);
        edges.push([idx, nextI], [idx, nextJ]);
      }
    }
    return { vertices, edges };
  })()
};

document.querySelectorAll('.mini-3d').forEach((canvas) => {
  const ctx = canvas.getContext('2d');
  const shape = geometries[canvas.dataset.shape] || geometries.cube;
  const color = canvas.dataset.color || '#2dd4bf';
  const card = canvas.closest('.tilt-card');

  canvas.width = 260;
  canvas.height = 260;

  let angleX = 0.4;
  let angleY = 0.4;
  let targetOffsetX = 0;
  let targetOffsetY = 0;

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    targetOffsetY = ((e.clientX - rect.left) / rect.width - 0.5) * 0.8;
    targetOffsetX = ((e.clientY - rect.top) / rect.height - 0.5) * 0.8;
  });

  card.addEventListener('mouseleave', () => {
    targetOffsetX = 0;
    targetOffsetY = 0;
  });

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    angleY += 0.008;
    angleX += 0.004;

    const ax = angleX + targetOffsetX;
    const ay = angleY + targetOffsetY;

    const projected = shape.vertices.map(([x, y, z]) => {
      // Rotación Y
      const x1 = x * Math.cos(ay) - z * Math.sin(ay);
      const z1 = x * Math.sin(ay) + z * Math.cos(ay);
      // Rotación X
      const y2 = y * Math.cos(ax) - z1 * Math.sin(ax);
      const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);

      const scale = 210 / (3.8 - z2);
      return [
        canvas.width / 2 + x1 * scale,
        canvas.height / 2 + y2 * scale
      ];
    });

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    shape.edges.forEach(([a, b]) => {
      ctx.moveTo(projected[a][0], projected[a][1]);
      ctx.lineTo(projected[b][0], projected[b][1]);
    });
    ctx.stroke();

    requestAnimationFrame(render);
  }

  render();
});
