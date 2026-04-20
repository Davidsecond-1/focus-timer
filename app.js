/* ===== DATA ===== */
const QUOTES = [
  "You were made for more than this. Every time you resist, you reclaim a piece of your God-given strength.",
  "The same God who created the stars placed zeal and purpose inside you. Don't let a screen steal what heaven gave you.",
  "Purity is not weakness — it is power. It is choosing who you truly are over what addiction says you need.",
  "Your spirit is a temple. What you allow in shapes what comes out. Guard it fiercely.",
  "This struggle does not define you. Your identity is already settled in God. Walk in it.",
  "Every craving is a lie dressed as a need. The real need is for God — and that is freely given.",
  "The version of you on the other side of this battle is someone the world is waiting to meet.",
  "You have broken every chain before. You can break this one too — and you are not alone.",
];

const TRACKER_MESSAGES = [
  "Keep going. Every day of freedom is a victory.",
  "You are doing this. God sees every choice you make for freedom.",
  "Small steps compound. Your spirit is healing right now.",
  "The enemy wants you to stop. Keep going anyway.",
  "You are not the same person who started this journey.",
];

/* ===== STATE ===== */
let quoteIndex = 0;
let freeDays = new Set();

function loadFreeDays() {
  try {
    const saved = JSON.parse(localStorage.getItem('freedom_days_v2') || '[]');
    return new Set(saved);
  } catch { return new Set(); }
}

function saveFreeDays() {
  try {
    localStorage.setItem('freedom_days_v2', JSON.stringify([...freeDays]));
  } catch {}
}

/* ===== TABS ===== */
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + tab).classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

/* ===== QUOTES ===== */
function initQuotes() {
  const dots = document.getElementById('quote-dots');
  QUOTES.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'q-dot' + (i === 0 ? ' active' : '');
    dots.appendChild(dot);
  });

  document.getElementById('quote-refresh-btn').addEventListener('click', () => {
    quoteIndex = (quoteIndex + 1) % QUOTES.length;
    document.getElementById('quote-body').textContent = QUOTES[quoteIndex];
    document.querySelectorAll('.q-dot').forEach((d, i) => {
      d.classList.toggle('active', i === quoteIndex);
    });
  });
}

/* ===== TRACKER ===== */
function initTracker() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDow = new Date(year, month, 1).getDay();

  const monthName = now.toLocaleString('default', { month: 'long', year: 'numeric' });
  document.getElementById('tracker-month-label').textContent = monthName;

  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  // Empty cells before month start
  for (let i = 0; i < firstDow; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day empty-day';
    grid.appendChild(empty);
  }

  // Day cells
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement('button');
    cell.className = 'cal-day';
    cell.textContent = d;
    if (d === today) cell.classList.add('today');
    if (freeDays.has(d)) cell.classList.add('free');

    cell.addEventListener('click', () => {
      if (freeDays.has(d)) {
        freeDays.delete(d);
        cell.classList.remove('free');
      } else {
        freeDays.add(d);
        cell.classList.add('free');
      }
      saveFreeDays();
      updateTrackerCount();
    });

    grid.appendChild(cell);
  }

  updateTrackerCount();
}

function updateTrackerCount() {
  const count = freeDays.size;
  document.getElementById('tracker-count').textContent = count;
  updateHeroStreak(count);

  const msg = document.getElementById('tracker-message');
  if (count === 0) {
    msg.textContent = 'Tap any day you stayed free. This is your story.';
  } else {
    msg.textContent = TRACKER_MESSAGES[Math.floor(Math.random() * TRACKER_MESSAGES.length)];
  }
}

function updateHeroStreak(count) {
  const el = document.getElementById('hero-streak-text');
  if (el) el.textContent = count + (count === 1 ? ' day' : ' days') + ' free this month';
}

/* ===== AFFIRMATIONS ===== */
function initAffirmations() {
  document.querySelectorAll('.affirm-speak').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.affirm-card');
      const text = card.querySelector('.affirm-text').textContent;

      btn.textContent = '✓ Spoken';
      btn.classList.add('spoken');
      card.style.borderColor = 'var(--teal-b)';

      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.9;
        utter.pitch = 1;
        window.speechSynthesis.speak(utter);
      }

      setTimeout(() => {
        btn.textContent = 'Speak it ↑';
        btn.classList.remove('spoken');
        card.style.borderColor = '';
      }, 3500);
    });
  });
}

/* ===== PRAYER MODAL ===== */
function openPrayer() {
  const overlay = document.getElementById('modal-overlay');
  const body = document.getElementById('modal-body');
  overlay.classList.add('open');

  body.innerHTML = `
    <div class="modal-loading">
      <div class="spinner"></div>
      <p>Seeking wisdom for you…</p>
    </div>`;

  // Static prayers and scriptures — no API call needed for reliability
  const options = [
    {
      ref: 'Romans 8:37',
      verse: 'No, in all these things we are more than conquerors through him who loved us.',
      prayer: `Heavenly Father, I come before You broken but believing. I confess that I have given space to what does not belong in Your temple. Forgive me, Lord. Restore the fire You placed in me. Renew my spirit, my zeal, and my mind. Give me strength when temptation comes, and let Your love be louder than any craving. I am Yours. I choose freedom today. In Jesus' name, Amen.`
    },
    {
      ref: '1 Corinthians 10:13',
      verse: 'No temptation has overtaken you except what is common to mankind. God is faithful — He will not let you be tempted beyond what you can bear.',
      prayer: `Lord, thank You that You do not leave me to fight alone. I surrender this battle to You. Fill me with the Holy Spirit today. Where shame tries to speak, let Your grace speak louder. Where habit pulls me down, let Your power lift me up. I am not a slave to this. I am free — help me walk in that freedom every single hour. Amen.`
    },
    {
      ref: 'Isaiah 43:18–19',
      verse: 'Forget the former things; do not dwell on the past. See, I am doing a new thing! Now it springs up; do you not perceive it?',
      prayer: `God of new beginnings, I refuse to let my past define my future. You are doing something new in me — I believe it even when I cannot see it. Take my eyes off the screen and fix them on You. Give me holy hunger for Your presence. Let every day I choose freedom be a seed of the life You designed for me. Amen.`
    },
    {
      ref: 'Psalm 51:10',
      verse: 'Create in me a pure heart, O God, and renew a steadfast spirit within me.',
      prayer: `Father, I cry out for a clean heart. Not just clean hands, but a transformed desire. Rewire what addiction has distorted. Restore what it has stolen — my energy, my zeal, my clarity, my intimacy with You. I am made in Your image. Help me live like it today. Amen.`
    },
  ];

  const chosen = options[Math.floor(Math.random() * options.length)];

  setTimeout(() => {
    body.innerHTML = `
      <div class="modal-content">
        <div class="modal-scripture">
          <div class="modal-scripture-ref">${chosen.ref}</div>
          <div class="modal-scripture-text">"${chosen.verse}"</div>
        </div>
        <div class="modal-prayer-label">A prayer for you</div>
        <p class="modal-prayer-text">${chosen.prayer}</p>
      </div>`;
  }, 1200);
}

function initModal() {
  document.getElementById('modal-close').addEventListener('click', () => {
    document.getElementById('modal-overlay').classList.remove('open');
  });

  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      document.getElementById('modal-overlay').classList.remove('open');
    }
  });
}

window.openPrayer = openPrayer;

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
  freeDays = loadFreeDays();

  initTabs();
  initQuotes();
  initTracker();
  initAffirmations();
  initModal();
});
