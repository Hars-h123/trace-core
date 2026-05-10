/* ═══════════════════════════════════════════════════════════
   TraceCore Website — script.js
   Canvas particle grid · Scroll reveals · Demo scan simulation
═══════════════════════════════════════════════════════════ */

'use strict';

/* ── Sticky nav ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ── Mobile menu ── */
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('mobile-open');
});

/* Inject mobile nav styles */
const mobileStyle = document.createElement('style');
mobileStyle.textContent = `
  .nav-links.mobile-open {
    display: flex !important;
    flex-direction: column;
    position: fixed;
    top: 72px; left: 0; right: 0;
    background: rgba(12,18,32,0.97);
    backdrop-filter: blur(20px);
    padding: 20px 24px 32px;
    gap: 4px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .nav-links.mobile-open li a {
    display: block;
    padding: 12px 16px;
    font-size: 16px;
  }
`;
document.head.appendChild(mobileStyle);

/* Close mobile nav on link click */
document.querySelectorAll('.nav-links a').forEach(a => {
  a.addEventListener('click', () => navLinks.classList.remove('mobile-open'));
});

/* ── Hero Canvas — Particle Grid ── */
(function initCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles, mouse = { x: -999, y: -999 };
  const ORANGE = 'rgba(254, 119, 67, ';
  const GRID_SPACING = 60;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    buildGrid();
  }

  function buildGrid() {
    particles = [];
    const cols = Math.ceil(W / GRID_SPACING) + 1;
    const rows = Math.ceil(H / GRID_SPACING) + 1;
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        particles.push({
          x: c * GRID_SPACING,
          y: r * GRID_SPACING,
          ox: c * GRID_SPACING,
          oy: r * GRID_SPACING,
          vx: 0, vy: 0,
          pulse: Math.random() * Math.PI * 2
        });
      }
    }
  }

  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener('mouseleave', () => { mouse.x = -999; mouse.y = -999; });

  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, W, H);
    frame++;

    // Draw grid connections
    ctx.lineWidth = 0.5;
    const cols = Math.ceil(W / GRID_SPACING) + 1;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.pulse += 0.008;

      // Repulsion from mouse
      const dx = p.ox - mouse.x;
      const dy = p.oy - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const repelRadius = 100;

      if (dist < repelRadius) {
        const force = (repelRadius - dist) / repelRadius;
        p.vx += (dx / dist) * force * 1.5;
        p.vy += (dy / dist) * force * 1.5;
      }

      // Spring back
      p.vx += (p.ox - p.x) * 0.06;
      p.vy += (p.oy - p.y) * 0.06;
      p.vx *= 0.85;
      p.vy *= 0.85;
      p.x += p.vx;
      p.y += p.vy;

      // Draw dot
      const alpha = 0.15 + 0.08 * Math.sin(p.pulse);
      const nearMouse = dist < 120 && dist > 0 ? (1 - dist / 120) * 0.6 : 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = ORANGE + (alpha + nearMouse) + ')';
      ctx.fill();

      // Horizontal line
      if ((i % cols) < cols - 1 && i + 1 < particles.length) {
        const next = particles[i + 1];
        if (next) {
          const lineAlpha = 0.04 + nearMouse * 0.15;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(next.x, next.y);
          ctx.strokeStyle = ORANGE + lineAlpha + ')';
          ctx.stroke();
        }
      }

      // Vertical line
      if (i + cols < particles.length) {
        const below = particles[i + cols];
        if (below) {
          const dxB = below.ox - mouse.x;
          const dyB = below.oy - mouse.y;
          const distB = Math.sqrt(dxB * dxB + dyB * dyB);
          const nM2 = distB < 120 ? (1 - distB / 120) * 0.6 : 0;
          const lineAlpha = 0.04 + Math.max(nearMouse, nM2) * 0.15;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(below.x, below.y);
          ctx.strokeStyle = ORANGE + lineAlpha + ')';
          ctx.stroke();
        }
      }
    }

    // Scanning line effect (every 200 frames)
    const scanY = ((frame * 0.4) % (H + 100)) - 50;
    const scanGrad = ctx.createLinearGradient(0, scanY - 60, 0, scanY + 60);
    scanGrad.addColorStop(0, 'rgba(254,119,67,0)');
    scanGrad.addColorStop(0.5, 'rgba(254,119,67,0.04)');
    scanGrad.addColorStop(1, 'rgba(254,119,67,0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 60, W, 120);
  }

  window.addEventListener('resize', resize);
  resize();
  animate();
})();

/* ── Animated counters ── */
function animateCounter(el) {
  const target = parseInt(el.dataset.count || el.textContent, 10);
  const duration = 1800;
  const start = performance.now();
  function tick(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(eased * target);
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  }
  requestAnimationFrame(tick);
}

/* ── Scroll reveal with IntersectionObserver ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = parseInt(el.dataset.delay || 0, 10);
      setTimeout(() => {
        el.classList.add('visible');

        // Counter animation
        if (el.querySelectorAll) {
          el.querySelectorAll('[data-count]').forEach(animateCounter);
        }

        // Stat bar animation
        if (el.classList.contains('stat-bar-fill') ||
            el.querySelectorAll('.stat-bar-fill').length) {
          const bars = el.querySelectorAll
            ? el.querySelectorAll('.stat-bar-fill')
            : [el];
          bars.forEach(b => setTimeout(() => b.classList.add('animated'), 200));
        }

      }, delay);
      revealObserver.unobserve(el);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal-up, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

/* Stat bars observer */
const barObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat-bar-fill').forEach(b => {
        setTimeout(() => b.classList.add('animated'), 300);
      });
      barObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.stat-bars').forEach(el => barObserver.observe(el));

/* ── Mode tabs ── */
document.querySelectorAll('.mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const mode = tab.dataset.mode;
    document.querySelectorAll('.mode-content').forEach(c => c.classList.add('hidden'));
    const target = document.getElementById(`mode-${mode}`);
    if (target) target.classList.remove('hidden');
  });
});

/* ── Demo Scan Simulation ── */
(function initDemoScan() {
  const startBtn = document.getElementById('demo-start-btn');
  if (!startBtn) return;

  const progress = document.getElementById('scan-progress');
  const badge = document.getElementById('scan-badge');
  const statusText = document.getElementById('scan-status-text');
  const foundEl = document.getElementById('stat-found');
  const scannedEl = document.getElementById('stat-scanned');
  const speedEl = document.getElementById('stat-speed');
  const timeEl = document.getElementById('stat-time');
  const resultsEl = document.getElementById('demo-results');

  let running = false;
  let scanInterval = null;
  let timerInterval = null;

  const fakeFiles = [
    { name: 'vacation_paris_2023.jpg',    type: 'JPG',  size: '4.1 MB', status: 'deleted' },
    { name: 'project_report_final.pdf',   type: 'PDF',  size: '2.4 MB', status: 'deleted' },
    { name: 'backup_archive.zip',          type: 'ZIP',  size: '156 MB', status: 'carved' },
    { name: 'meeting_notes_q4.docx',       type: 'DOCX', size: '890 KB', status: 'deleted' },
    { name: 'family_video_christmas.mp4',  type: 'MP4',  size: '1.2 GB', status: 'carved' },
    { name: 'budget_2024.xlsx',            type: 'XLSX', size: '340 KB', status: 'deleted' },
    { name: 'codebase_snapshot.7z',        type: '7Z',   size: '78 MB',  status: 'carved' },
    { name: 'profile_photo.png',           type: 'PNG',  size: '2.8 MB', status: 'deleted' },
    { name: 'system_logs.txt',             type: 'TXT',  size: '12 KB',  status: 'carved' },
    { name: 'invoice_march.pdf',           type: 'PDF',  size: '1.1 MB', status: 'deleted' },
    { name: 'database_export.zip',         type: 'ZIP',  size: '45 MB',  status: 'carved' },
    { name: 'desktop_wallpaper.jpg',       type: 'JPG',  size: '6.2 MB', status: 'deleted' },
    { name: 'source_code_v2.zip',          type: 'ZIP',  size: '23 MB',  status: 'deleted' },
    { name: 'presentation_final.pptx',     type: 'PPTX', size: '8.4 MB', status: 'deleted' },
    { name: 'recovered_00001.mp3',         type: 'MP3',  size: '8.7 MB', status: 'carved'  },
  ];

  const scanPaths = [
    'C:\\Users\\Username\\Documents\\',
    'C:\\Users\\Username\\Desktop\\',
    'C:\\Users\\Username\\Downloads\\',
    'Scanning $RECYCLE.BIN...',
    'C:\\Users\\Username\\Pictures\\',
    'C:\\ProgramData\\temp\\',
    'Parsing $MFT records...',
    'C:\\Users\\Username\\Videos\\',
    'Scanning offset 524,288...',
    'C:\\Windows\\Temp\\',
    'Carving sector 2,048...',
    'C:\\Users\\Username\\AppData\\',
    'Scan complete.',
  ];

  function formatSize(mb) {
    if (mb < 1024) return mb.toFixed(0) + ' MB';
    return (mb / 1024).toFixed(2) + ' GB';
  }

  function addResultRow(file) {
    const existing = resultsEl.querySelector('.results-empty');
    if (existing) existing.remove();

    const row = document.createElement('div');
    row.className = `result-row ${file.status}`;

    const statusClass = file.status === 'deleted' ? 'status-deleted' :
                        file.status === 'carved'  ? 'status-carved'  :
                                                    'status-active';
    const statusLabel = file.status === 'deleted' ? 'Removed' :
                        file.status === 'carved'  ? 'Erased'  :
                                                    'Active';

    row.innerHTML = `
      <span class="result-name">📄 ${file.name}</span>
      <span style="color:rgba(240,237,232,0.5);font-family:var(--font-mono);font-size:10px">${file.type}</span>
      <span style="color:rgba(240,237,232,0.5);font-size:11px">${file.size}</span>
      <span class="result-status-badge ${statusClass}">${statusLabel}</span>
    `;
    resultsEl.appendChild(row);
    resultsEl.scrollTop = resultsEl.scrollHeight;
  }

  function startScan() {
    if (running) return;
    running = true;
    startBtn.textContent = '⏹ Stop Scan';

    resultsEl.innerHTML = '';
    foundEl.textContent = '0';
    scannedEl.textContent = '0 B';
    speedEl.textContent = '—';
    timeEl.textContent = '0s';
    progress.style.width = '0%';

    badge.textContent = 'Scanning...';
    badge.style.background = 'rgba(254,119,67,0.2)';
    badge.style.color = 'var(--orange)';

    let pct = 0;
    let found = 0;
    let scanned = 0;
    let pathIdx = 0;
    let fileIdx = 0;
    let elapsed = 0;

    timerInterval = setInterval(() => {
      elapsed++;
      timeEl.textContent = elapsed + 's';
    }, 1000);

    scanInterval = setInterval(() => {
      pct = Math.min(pct + Math.random() * 4 + 1, 100);
      scanned += Math.random() * 30 + 5;

      progress.style.width = pct + '%';
      scannedEl.textContent = formatSize(scanned);
      speedEl.textContent = (scanned / Math.max(elapsed, 1)).toFixed(0) + ' MB/s';

      if (pathIdx < scanPaths.length) {
        statusText.textContent = scanPaths[pathIdx++];
      }

      // Add a file result occasionally
      if (fileIdx < fakeFiles.length && Math.random() > 0.4) {
        found++;
        foundEl.textContent = found;
        addResultRow(fakeFiles[fileIdx++]);
      }

      if (pct >= 100) {
        clearInterval(scanInterval);
        clearInterval(timerInterval);

        // Add remaining files
        while (fileIdx < fakeFiles.length) {
          found++;
          foundEl.textContent = found;
          addResultRow(fakeFiles[fileIdx++]);
        }

        statusText.textContent = `✅ Scan complete · ${found} files · ${elapsed}s`;
        badge.textContent = 'Complete';
        badge.style.background = 'rgba(39,174,96,0.2)';
        badge.style.color = 'var(--success)';
        startBtn.textContent = '↩ Run Again';
        running = false;
      }
    }, 200);
  }

  startBtn.addEventListener('click', () => {
    if (running) {
      // Stop
      clearInterval(scanInterval);
      clearInterval(timerInterval);
      running = false;
      badge.textContent = 'Stopped';
      badge.style.background = 'rgba(231,76,60,0.2)';
      badge.style.color = 'var(--danger)';
      statusText.textContent = 'Scan stopped by user';
      startBtn.textContent = '▶ Start Scan';
    } else {
      startScan();
    }
  });
})();

/* ── Smooth hero counter on load ── */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.querySelectorAll('.hero-stats [data-count]').forEach(el => {
      animateCounter(el);
    });
  }, 800);
});

/* ── Active nav link highlight on scroll ── */
(function initNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(a => {
          const isActive = a.getAttribute('href') === `#${id}`;
          a.style.color = isActive ? 'var(--orange)' : '';
          a.style.background = isActive ? 'rgba(254,119,67,0.1)' : '';
        });
      }
    });
  }, { threshold: 0.4, rootMargin: '-80px 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));
})();

/* ── Glitch effect on logo hover ── */
document.querySelector('.nav-logo')?.addEventListener('mouseenter', function() {
  this.style.textShadow = '1px 0 var(--orange), -1px 0 rgba(0,200,255,0.5)';
  setTimeout(() => { this.style.textShadow = ''; }, 200);
});

/* ── Signature card hover — hex highlight ── */
document.querySelectorAll('.sig-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    const hex = card.querySelector('.sig-hex');
    if (hex) {
      hex.style.background = 'rgba(254,119,67,0.25)';
      hex.style.borderColor = 'var(--orange)';
    }
  });
  card.addEventListener('mouseleave', () => {
    const hex = card.querySelector('.sig-hex');
    if (hex) {
      hex.style.background = '';
      hex.style.borderColor = '';
    }
  });
});

/* ── Terminal typing effect ── */
(function initTerminalTyping() {
  const terminalEl = document.getElementById('terminal-output');
  if (!terminalEl) return;

  const termObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const lines = terminalEl.querySelectorAll('.term-line');
        lines.forEach((line, i) => {
          line.style.opacity = '0';
          line.style.transition = 'opacity 0.3s ease';
          setTimeout(() => {
            line.style.opacity = '1';
          }, i * 150 + 300);
        });
        termObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  termObserver.observe(terminalEl);
})();

/* ── Timeline items staggered reveal ── */
document.querySelectorAll('.timeline-item').forEach((item, i) => {
  item.style.transitionDelay = (i * 60) + 'ms';
});

/* ── Parallax on hero text ── */
window.addEventListener('scroll', () => {
  const heroContent = document.querySelector('.hero-content');
  if (heroContent) {
    const scrolled = window.scrollY;
    heroContent.style.transform = `translateY(${scrolled * 0.15}px)`;
  }
}, { passive: true });

/* ── Console easter egg ── */
console.log(
  '%cTraceCore',
  'color:#FE7743;font-size:32px;font-weight:900;font-family:monospace;text-shadow:0 0 20px rgba(254,119,67,0.5)'
);
console.log(
  '%c Data Recovery · Built with Python + PyQt6\n Scanning $MFT since 2024...',
  'color:rgba(240,237,232,0.7);font-family:monospace;font-size:13px;line-height:1.8'
);
