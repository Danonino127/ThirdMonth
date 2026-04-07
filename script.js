(function () {
  const canvas = document.getElementById('particles');
  const ctx    = canvas.getContext('2d');
  let W, H, dots = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  for (let i = 0; i < 40; i++) {
    dots.push({
      x:  Math.random() * 1000,
      y:  Math.random() * 1000,
      r:  Math.random() * 2.5 + 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      a:  Math.random() * 0.5 + 0.1
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    dots.forEach(d => {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0)  d.x = W;
      if (d.x > W)  d.x = 0;
      if (d.y < 0)  d.y = H;
      if (d.y > H)  d.y = 0;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,79,109,${d.a})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
})();


/* ═══════════════════════════════════════════════════════
   CONFIGURACIÓN DEL PUZZLE
   ─────────────────────────────────────────────────────
   MESSAGE  → el texto que se revela letra a letra
   QUESTIONS → array de preguntas. Cada una tiene:
     q        → texto de la pregunta
     options  → 4 respuestas posibles
     answer   → índice (0-3) de la respuesta correcta
     letters  → qué posiciones del MESSAGE se revelan
                al responder correctamente
═══════════════════════════════════════════════════════ */
const MESSAGE = "FELIZ 3 MESES";

const QUESTIONS = [
  {
    q: "¿En qué mes nos conocimos?",
    options: ["Noviembre", "Diciembre", "Enero", "Febrero"],
    answer: 2,          // "Enero"
    letters: [0, 1]     // F, E
  },
  {
    q: "¿Cuántos meses llevamos juntos?",
    options: ["1", "2", "3", "4"],
    answer: 2,          // "3"
    letters: [7]        // el "3"
  },
  {
    q: "¿Cuál fue el primer artista que escuchamos juntos?",
    options: ["Bad Bunny", "Kidd Voodoo", "Peso Pluma", "Emilia"],
    answer: 1,          // "Kidd Voodoo"
    letters: [2, 3, 4]  // L, I, Z
  },
  {
    q: "¿Cuál es el apodo del más lindo?",
    options: ["Bebito", "Osito", "Puppito", "Michi"],
    answer: 2,          // "Puppito"
    letters: [5, 6]     // espacio + 3
  },
  {
    q: "¿En dónde fue nuestra primera vez?",
    options: ["En el carro", "En la cama", "En el baño", "En el sofá"],
    answer: 1,          // "En la cama"
    letters: [8, 9, 10, 11, 12] // M, E, S, E, S
  }
];

/*
  MESSAGE = "FELIZ 3 MESES"
  índices:   0123456789...
             F=0  E=1  L=2  I=3  Z=4  (espacio=5)  3=6  (espacio=7)  M=8  E=9  S=10  E=11  S=12
*/


/* ═══════════════════════════════════════════════════════
   ESTADO
═══════════════════════════════════════════════════════ */
const chars    = MESSAGE.split('');
let current    = 0;
let revealed   = new Array(chars.length).fill(false);


/* ═══════════════════════════════════════════════════════
   CONSTRUIR SLOTS DE LETRAS
═══════════════════════════════════════════════════════ */
function buildSlots() {
  const row = document.getElementById('slots-row');
  row.innerHTML = '';

  chars.forEach((ch, i) => {
    const el = document.createElement('div');
    if (ch === ' ') {
      el.className = 'slot space';
    } else {
      el.className = 'slot' + (revealed[i] ? ' lit' : '');
      el.id = 'slot-' + i;
      el.textContent = revealed[i] ? ch : '·';
    }
    row.appendChild(el);
  });
}


/* ═══════════════════════════════════════════════════════
   RENDERIZAR PREGUNTA ACTUAL
═══════════════════════════════════════════════════════ */
function renderQuestion() {
  const q     = QUESTIONS[current];
  const total = QUESTIONS.length;

  document.getElementById('step-count').textContent   = `${current + 1} / ${total}`;
  document.getElementById('progress-fill').style.width = (current / total * 100) + '%';
  document.getElementById('question-text').textContent = q.q;
  document.getElementById('feedback').textContent      = '';

  const grid = document.getElementById('options-grid');
  grid.innerHTML = '';

  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className   = 'opt';
    btn.textContent = opt;
    btn.addEventListener('click', () => checkAnswer(i, btn));
    grid.appendChild(btn);
  });
}


/* ═══════════════════════════════════════════════════════
   VERIFICAR RESPUESTA
═══════════════════════════════════════════════════════ */
function checkAnswer(idx, btn) {
  const q  = QUESTIONS[current];
  const fb = document.getElementById('feedback');

  // Bloquear todos los botones mientras procesa
  document.querySelectorAll('.opt').forEach(b => {
    b.style.pointerEvents = 'none';
  });

  if (idx === q.answer) {
    btn.classList.add('correct');
    fb.style.color   = '#2d6a4f';
    fb.textContent   = '¡Correcto! Letras reveladas ✨';

    // Revelar letras con delay escalonado
    q.letters.forEach((letterIndex, delay) => {
      setTimeout(() => {
        if (chars[letterIndex] && chars[letterIndex] !== ' ') {
          revealed[letterIndex] = true;
          const slot = document.getElementById('slot-' + letterIndex);
          if (slot) {
            slot.textContent = chars[letterIndex];
            slot.classList.add('lit');
          }
        }
      }, delay * 180);
    });

    setTimeout(nextQuestion, 1100);

  } else {
    btn.classList.add('wrong');
    fb.style.color = '#a32d2d';
    fb.textContent = '¡Inténtalo de nuevo! 😜';

    setTimeout(() => {
      btn.classList.remove('wrong');
      document.querySelectorAll('.opt').forEach(b => {
        b.style.pointerEvents = '';
      });
    }, 750);
  }
}


/* ═══════════════════════════════════════════════════════
   SIGUIENTE PREGUNTA
═══════════════════════════════════════════════════════ */
function nextQuestion() {
  current++;
  if (current >= QUESTIONS.length) {
    finishPuzzle();
  } else {
    renderQuestion();
  }
}


/* ═══════════════════════════════════════════════════════
   TERMINAR PUZZLE → MOSTRAR MENSAJE
═══════════════════════════════════════════════════════ */
function finishPuzzle() {
  // Barra al 100%
  document.getElementById('progress-fill').style.width = '100%';

  // Revelar todas las letras restantes
  revealed.fill(true);
  chars.forEach((ch, i) => {
    if (ch === ' ') return;
    const slot = document.getElementById('slot-' + i);
    if (slot) {
      slot.textContent = ch;
      slot.classList.add('lit');
    }
  });

  // Mostrar pantalla de revelación después de un momento
  setTimeout(() => {
    document.getElementById('puzzle-screen').style.display = 'none';
    const revScreen = document.getElementById('reveal-screen');
    revScreen.style.display = 'block';
    startHearts();
  }, 900);
}


/* ═══════════════════════════════════════════════════════
   CORAZONES FLOTANTES
═══════════════════════════════════════════════════════ */
function spawnHeart() {
  const symbols = ['❤️', '💕', '🌹', '✨', '💖', '💗', '🥰'];
  const h = document.createElement('span');
  h.className = 'fheart';
  h.textContent            = symbols[Math.floor(Math.random() * symbols.length)];
  h.style.left             = Math.random() * 94 + '%';
  h.style.bottom           = '10px';
  h.style.fontSize         = (12 + Math.random() * 14) + 'px';
  h.style.animationDuration = (2.5 + Math.random() * 3.5) + 's';
  document.body.appendChild(h);
  setTimeout(() => h.remove(), 6000);
}

function startHearts() {
  // Ráfaga inicial
  for (let i = 0; i < 22; i++) {
    setTimeout(spawnHeart, i * 180);
  }
  // Lluvia continua
  setInterval(spawnHeart, 900);
}


/* ═══════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════ */
buildSlots();
renderQuestion();