// Drafting-mat project card renderer, whole-site 2D spatial playground, projects board, and slide-up Case Study drawer

export function renderProjectCards(container, projects, onOpenCaseStudy) {
  if (!container) return;

  container.innerHTML = projects.map((p, idx) => {
    const rot = typeof p.rot === 'number' ? p.rot : (idx % 2 === 0 ? -1.4 : 1.4);
    const liveBadge = p.demoUrl
      ? `<span class="mat-live-badge" title="${escapeHtml(p.status)}"><span class="pulse-dot"></span>Live</span>`
      : '';

    return `
      <button type="button" class="mat-piece reveal" style="--rot: ${rot}deg" data-project-id="${escapeHtml(p.id)}">
        <span class="mat-paper" style="background: ${escapeHtml(p.coverBg || '#122620')}">
          <img class="mat-cv" src="${escapeHtml(p.cover)}" alt="${escapeHtml(p.title)}" loading="lazy">
          ${liveBadge}
        </span>
        <span class="mat-caption">
          <b>${escapeHtml(p.title)}</b>
          <small>${escapeHtml(p.shortCat || p.categoryLabel)}</small>
        </span>
      </button>
    `;
  }).join('');

  container.querySelectorAll('.mat-piece').forEach(btn => {
    btn.addEventListener('click', () => {
      const proj = projects.find(p => p.id === btn.dataset.projectId);
      if (proj && onOpenCaseStudy) onOpenCaseStudy(proj);
    });
  });
}

function buildRulers(rulerTop, rulerLeft, matW, matH, major, minor) {
  let topHtml = '';
  for (let x = 0; x <= matW; x += minor) {
    const isMajor = x % major === 0;
    const label = isMajor && x > 0 && x < matW ? `<span>${Math.round(x / 18)}</span>` : '';
    topHtml += `<div class="tick ${isMajor ? 'major' : ''}" style="left:${x}px">${label}</div>`;
  }
  rulerTop.innerHTML = `<div class="ruler-track" id="ruler-track-top" style="width:${matW}px">${topHtml}</div>`;

  let leftHtml = '';
  for (let y = 0; y <= matH; y += minor) {
    const isMajor = y % major === 0;
    const label = isMajor && y > 0 && y < matH ? `<span>${Math.round(y / 18)}</span>` : '';
    leftHtml += `<div class="tick ${isMajor ? 'major' : ''}" style="top:${y}px">${label}</div>`;
  }
  rulerLeft.innerHTML = `<div class="ruler-track" id="ruler-track-left" style="height:${matH}px">${leftHtml}</div>`;

  return {
    trackTop: document.getElementById('ruler-track-top'),
    trackLeft: document.getElementById('ruler-track-left')
  };
}

function setupMatPhysics({
  stage,
  world,
  trackTop,
  trackLeft,
  coordsEl,
  hintPill,
  matW,
  matH,
  initialFocus,
  allProjects,
  onOpenCaseStudy
}) {
  let tx = 0;
  let ty = 0;
  let vx = 0;
  let vy = 0;
  let dragging = false;
  let movedDist = 0;
  let lastX = 0;
  let lastY = 0;
  let lastTime = 0;
  let rafId = null;
  let animRafId = null;

  function clampPan(x, y) {
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    const padX = Math.min(200, vw * 0.25);
    const padY = Math.min(160, vh * 0.25);
    const minX = vw - matW - padX;
    const maxX = padX;
    const minY = vh - matH - padY;
    const maxY = padY;
    return [
      Math.max(minX, Math.min(maxX, x)),
      Math.max(minY, Math.min(maxY, y))
    ];
  }

  function applyTransform() {
    [tx, ty] = clampPan(tx, ty);
    world.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    trackTop.style.transform = `translate3d(${tx}px, 0, 0)`;
    trackLeft.style.transform = `translate3d(0, ${ty}px, 0)`;
  }

  function panTo(matX, matY, duration = 650) {
    if (rafId) cancelAnimationFrame(rafId);
    if (animRafId) cancelAnimationFrame(animRafId);
    vx = 0;
    vy = 0;

    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    const [targetX, targetY] = clampPan(vw / 2 - matX, vh / 2 - matY);

    if (duration <= 0) {
      tx = targetX;
      ty = targetY;
      applyTransform();
      return;
    }

    const fromX = tx;
    const fromY = ty;
    const start = performance.now();

    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      tx = fromX + (targetX - fromX) * ease;
      ty = fromY + (targetY - fromY) * ease;
      applyTransform();
      if (t < 1) {
        animRafId = requestAnimationFrame(step);
      }
    }
    animRafId = requestAnimationFrame(step);
  }

  panTo(initialFocus.x, initialFocus.y, 0);

  function startInertia() {
    if (rafId) cancelAnimationFrame(rafId);
    function loop() {
      vx *= 0.92;
      vy *= 0.92;
      if (Math.abs(vx) < 0.25 && Math.abs(vy) < 0.25) {
        vx = 0;
        vy = 0;
        return;
      }
      tx += vx;
      ty += vy;
      applyTransform();
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (
      e.target.closest('input, textarea, select, button, a, label, form, .mat-dock, .mat-jump-pill')
    ) {
      return;
    }

    if (rafId) cancelAnimationFrame(rafId);
    if (animRafId) cancelAnimationFrame(animRafId);
    dragging = true;
    movedDist = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = performance.now();
    vx = 0;
    vy = 0;
    stage.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', e => {
    const rect = stage.getBoundingClientRect();
    if (
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom
    ) {
      const mx = ((e.clientX - rect.left - tx) / 18).toFixed(1);
      const my = ((e.clientY - rect.top - ty) / 18).toFixed(1);
      coordsEl.textContent = `${mx} , ${my}`;
      coordsEl.style.opacity = '1';
      coordsEl.style.transform = `translate3d(${e.clientX - rect.left + 16}px, ${e.clientY - rect.top - 12}px, 0)`;
    } else {
      coordsEl.style.opacity = '0';
    }

    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    movedDist += Math.hypot(dx, dy);
    tx += dx;
    ty += dy;
    applyTransform();

    const now = performance.now();
    const dt = Math.max(8, now - lastTime);
    vx = (dx / dt) * 16;
    vy = (dy / dt) * 16;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = now;

    if (movedDist > 8 && hintPill && !hintPill.classList.contains('dismissed')) {
      hintPill.classList.add('dismissed');
    }
  });

  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    if (Math.hypot(vx, vy) > 1.2) {
      startInertia();
    }
  });

  window.addEventListener('pointercancel', () => {
    dragging = false;
    stage.classList.remove('is-dragging');
  });

  stage.addEventListener('wheel', e => {
    const drawer = document.getElementById('pview');
    if (drawer && drawer.classList.contains('open')) return;
    e.preventDefault();
    if (rafId) cancelAnimationFrame(rafId);
    if (animRafId) cancelAnimationFrame(animRafId);
    tx -= e.deltaX;
    ty -= e.deltaY;
    applyTransform();
  }, { passive: false });

  stage.querySelectorAll('.mat-piece').forEach(btn => {
    btn.addEventListener('click', e => {
      if (movedDist > 6) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const proj = allProjects.find(p => p.id === btn.dataset.projectId);
      if (proj && onOpenCaseStudy) onOpenCaseStudy(proj);
    });
  });

  hintPill?.addEventListener('click', () => hintPill.classList.add('dismissed'));

  let wasMobile = false;
  window.addEventListener('resize', () => {
    const nowMobile = window.innerWidth <= 768;
    if (nowMobile !== wasMobile) {
      location.reload();
      return;
    }
    applyTransform();
  });

  return { panTo };
}

function renderSpatialPiecesHtml(allProjects, centerX, centerY) {
  return allProjects.map((p, idx) => {
    const rot = typeof p.rot === 'number' ? p.rot : (idx % 2 === 0 ? -1.4 : 1.4);
    const pos = p.matPos || { x: centerX, y: centerY };
    const liveBadge = p.demoUrl
      ? `<span class="mat-live-badge" title="${escapeHtml(p.status)}"><span class="pulse-dot"></span>Live</span>`
      : '';

    return `
      <button
        type="button"
        class="mat-piece is-spatial"
        style="left:${pos.x}px;top:${pos.y}px;--rot:${rot}deg;"
        data-project-id="${escapeHtml(p.id)}"
      >
        <span class="mat-paper" style="background:${escapeHtml(p.coverBg || '#122620')}">
          <img class="mat-cv" src="${escapeHtml(p.cover)}" alt="${escapeHtml(p.title)}" draggable="false">
          ${liveBadge}
        </span>
        <span class="mat-caption">
          <b>${escapeHtml(p.title)}</b>
          <small>${escapeHtml(p.shortCat || p.categoryLabel)}</small>
        </span>
      </button>
    `;
  }).join('');
}

export function initPortfolioPlayground({
  stage,
  flagshipProjects,
  archiveProjects = [],
  clusters = [],
  zones = [],
  onOpenCaseStudy,
  onInitGitHub,
  onInitContactForm
}) {
  if (!stage) return null;

  const allProjects = [...flagshipProjects, ...archiveProjects];
  const MAT_W = 3240;
  const MAT_H = 2160;
  const MAJOR = 90;
  const MINOR = 18;
  const CENTER_X = 1620;
  const CENTER_Y = 1080;

  const isMobile = () => window.innerWidth <= 768;

  if (isMobile()) {
    renderMobilePlayground(stage, allProjects, clusters, onOpenCaseStudy);
    if (onInitGitHub) onInitGitHub();
    if (onInitContactForm) onInitContactForm();

    let wasMobile = true;
    window.addEventListener('resize', () => {
      if (isMobile() !== wasMobile) location.reload();
    });

    return {
      panToZone(zoneId) {
        const el = document.getElementById(`mobile-zone-${zoneId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
      panToCluster(clusterId) {
        const el = document.getElementById(`mobile-cluster-${clusterId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
  }

  stage.innerHTML = `
    <div id="mat-ruler-top" class="mat-ruler-top" aria-hidden="true"></div>
    <div id="mat-ruler-left" class="mat-ruler-left" aria-hidden="true"></div>
    <div id="mat-coords" class="mat-coords" aria-hidden="true">0.0 , 0.0</div>

    <div id="mat-world" class="mat-world" style="width:${MAT_W}px;height:${MAT_H}px;">
      <div id="mat-canvas" class="mat-canvas">
        <div class="mat-dither" aria-hidden="true"></div>

        <!-- CENTER HERO ANCHOR -->
        <div id="mat-center-anchor" class="mat-center-anchor" style="left:${CENTER_X}px;top:${CENTER_Y}px;">
          <div class="mat-hero-top">
            <div class="mat-portrait">
              <img src="profile.jpg" alt="Muhammad Sikandar Hussain" draggable="false">
            </div>
            <div class="mat-hero-badge">
              <span class="pulse-dot"></span> Open to Internships &amp; Junior Roles
            </div>
          </div>
          <span class="mat-anchor-kicker">AI/ML &amp; Full-Stack Engineer · BS AI @ NUST-SEECS</span>
          <h1>SIKANDAR'S<br><em>WORKSHOP</em></h1>
          <p>Former CNIT/PNTLab Pisa research intern building uncertainty-aware ML models, ONNX inference pipelines, multi-agent systems, and TypeScript/FastAPI products.</p>
          <div class="mat-anchor-pills">
            <button type="button" class="mat-jump-pill primary" data-zone="work">Work <i class="fas fa-arrow-right"></i></button>
            <button type="button" class="mat-jump-pill" data-zone="about">About &amp; Contact</button>
            <a href="resume.html" class="mat-jump-pill"><i class="fas fa-file-alt"></i> Resume / CV</a>
          </div>
          <div class="mat-hero-socials">
            <a href="https://github.com/SikandarHussain6858" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><i class="fab fa-github"></i></a>
            <a href="https://www.linkedin.com/in/muhammad-sikandar-hussain-0840632b0" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><i class="fab fa-linkedin-in"></i></a>
            <a href="mailto:sikandarhussain6858358@gmail.com" aria-label="Email"><i class="fas fa-envelope"></i></a>
          </div>
        </div>

        <!-- CLUSTER LABELS -->
        ${clusters.map(c => `
          <div class="mat-cluster-label" style="left:${c.labelPos.x}px;top:${c.labelPos.y}px;">
            <h2>${escapeHtml(c.label)}</h2>
            ${c.subtitle ? `<small>${escapeHtml(c.subtitle)}</small>` : ''}
          </div>
        `).join('')}

        <!-- ALL 9 PROJECT CARDS -->
        ${renderSpatialPiecesHtml(allProjects, CENTER_X, CENTER_Y)}

        <!-- ABOUT & EXPERIENCE ZONE -->
        <div class="mat-cluster-label" style="left:2495px;top:910px;">
          <h2>About &amp; Experience</h2>
          <small>research · education · leadership</small>
        </div>

        <article class="mat-sheet is-spatial" style="left:2270px;top:1190px;width:390px;--rot:-1deg;">
          <span class="mat-sheet-kicker">Engineering Profile</span>
          <h3>From research rigor to <em>shipped</em> software</h3>
          <p>BS Artificial Intelligence student at <strong>NUST-SEECS</strong> (Expected 2028, Islamabad). I focus on closing the gap between notebook prototypes and dependable production software.</p>
          <div class="mat-sheet-metrics">
            <div><strong>75.7%</strong><span>TrustSkin Bal. Acc</span></div>
            <div><strong>163k+</strong><span>Bugs Modeled</span></div>
            <div><strong>ONNX</strong><span>Edge Inference</span></div>
          </div>
          <div class="mat-sheet-tags">
            <span>Deep Learning</span><span>Reinforcement Learning</span><span>Big Data</span><span>DSA &amp; OOP</span>
          </div>
        </article>

        <article class="mat-sheet is-spatial" style="left:2720px;top:1210px;width:410px;--rot:1.1deg;">
          <span class="mat-sheet-kicker">Research &amp; Leadership</span>
          <h3>CNIT / PNTLab Pisa · <em>2026</em></h3>
          <p class="mat-sheet-sub">TECIP · Scuola Superiore Sant'Anna — AI Security Research Intern</p>
          <p>Researched exporting threat-classification models to ONNX Runtime and designing a lightweight semantic security engine for edge inference with minimal latency and memory footprint.</p>
          <div class="mat-sheet-divider"></div>
          <div class="mat-sheet-mini-list">
            <div><strong>Project Lead</strong> · Remote Patient Monitoring (Java / MySQL)</div>
            <div><strong>Executive Member</strong> · NUST Entrepreneurship Club</div>
            <div><strong>Executive Member</strong> · TABA Youth Chapter</div>
          </div>
        </article>

        <!-- TECH STACK & LIVE GITHUB ZONE -->
        <div class="mat-cluster-label" style="left:1620px;top:1485px;">
          <h2>Stack &amp; Activity</h2>
          <small>verified across shipped repositories</small>
        </div>

        <article class="mat-sheet is-spatial mat-stack-sheet" style="left:1620px;top:1770px;width:640px;--rot:-0.6deg;">
          <div class="mat-stack-cols">
            <div>
              <h4>ML &amp; Edge AI</h4>
              <p>PyTorch · ONNX Runtime · CodeBERT · HuggingFace · Scikit-learn · Calibration</p>
            </div>
            <div>
              <h4>Agents &amp; RAG</h4>
              <p>Multi-Agent · LangChain · ChromaDB · FAISS · Ollama (Llama 3.2) · Groq</p>
            </div>
            <div>
              <h4>Full-Stack</h4>
              <p>Python · FastAPI · TypeScript · React 18 · Next.js · Express 5 · Tailwind</p>
            </div>
            <div>
              <h4>Data &amp; DevOps</h4>
              <p>PostgreSQL · MySQL · SQLite · Alembic · Firebase · Docker · Vercel</p>
            </div>
          </div>
          <div class="mat-sheet-divider"></div>
          <div id="github-activity-root" class="gh-activity-card mat-gh-embed">
            <div class="gh-top">
              <div class="gh-title-group">
                <span class="gh-handle"><i class="fab fa-github"></i> @SikandarHussain6858</span>
                <span class="gh-subtitle">Loading live GitHub activity...</span>
              </div>
            </div>
          </div>
        </article>

        <!-- CONTACT ZONE -->
        <div class="mat-cluster-label" style="left:2510px;top:1530px;">
          <h2>Get in Touch</h2>
          <small>open to internships &amp; junior roles</small>
        </div>

        <article class="mat-sheet is-spatial mat-contact-sheet" style="left:2510px;top:1835px;width:540px;--rot:0.8deg;">
          <div class="mat-contact-top">
            <a href="mailto:sikandarhussain6858358@gmail.com" class="mat-contact-pill"><i class="fas fa-envelope"></i> sikandarhussain6858358@gmail.com</a>
            <span class="mat-contact-pill"><i class="fas fa-phone"></i> +92 310 6858358</span>
            <span class="mat-contact-pill"><i class="fas fa-map-marker-alt"></i> Islamabad</span>
          </div>
          <form id="playground-contact-form" class="mat-contact-form">
            <div class="mat-form-row">
              <input type="text" name="name" placeholder="Your name" required>
              <input type="email" name="email" placeholder="you@company.com" required>
            </div>
            <input type="text" name="subject" placeholder="Internship opportunity / Collaboration..." required>
            <textarea name="message" rows="3" placeholder="Tell me about the role or project..." required></textarea>
            <div class="mat-form-actions">
              <button type="submit" class="mat-form-submit">
                <i class="fas fa-paper-plane"></i> Send message
              </button>
              <a href="resume.html" class="mat-form-cv"><i class="fas fa-file-alt"></i> View CV</a>
            </div>
            <div id="playground-form-ok" class="mat-form-ok" style="display:none;">
              <i class="fas fa-check-circle"></i> Message sent! I'll get back to you soon.
            </div>
          </form>
        </article>
      </div>
    </div>

    <!-- BOTTOM FLOATING DOCK -->
    <div class="mat-dock" role="toolbar" aria-label="Board navigation">
      <button type="button" class="mat-hint-pill" id="mat-hint-pill">
        <i class="fas fa-hand-paper"></i> Drag to explore
      </button>
      <div class="mat-dock-jumps">
        <button type="button" class="mat-dock-btn active" data-zone="center">Home</button>
        ${clusters.map(c => `<button type="button" class="mat-dock-btn" data-cluster="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`).join('')}
        <button type="button" class="mat-dock-btn" data-zone="about">About</button>
        <button type="button" class="mat-dock-btn" data-zone="stack">Stack</button>
        <button type="button" class="mat-dock-btn" data-zone="contact">Contact</button>
      </div>
      <button type="button" class="mat-center-btn" id="mat-center-btn" title="Back to center" aria-label="Back to center">
        <i class="fas fa-crosshairs"></i>
      </button>
    </div>
  `;

  const world = document.getElementById('mat-world');
  const rulerTop = document.getElementById('mat-ruler-top');
  const rulerLeft = document.getElementById('mat-ruler-left');
  const coordsEl = document.getElementById('mat-coords');
  const hintPill = document.getElementById('mat-hint-pill');
  const centerBtn = document.getElementById('mat-center-btn');

  const { trackTop, trackLeft } = buildRulers(rulerTop, rulerLeft, MAT_W, MAT_H, MAJOR, MINOR);

  const { panTo } = setupMatPhysics({
    stage,
    world,
    trackTop,
    trackLeft,
    coordsEl,
    hintPill,
    matW: MAT_W,
    matH: MAT_H,
    initialFocus: { x: CENTER_X, y: CENTER_Y },
    allProjects,
    onOpenCaseStudy
  });

  if (onInitGitHub) onInitGitHub();
  if (onInitContactForm) onInitContactForm();

  const dockBtns = stage.querySelectorAll('.mat-dock-btn');
  function setActiveDock(type, id) {
    dockBtns.forEach(b => {
      const match = type === 'zone' ? b.dataset.zone === id : b.dataset.cluster === id;
      b.classList.toggle('active', match);
    });
  }

  function panToZone(zoneId) {
    const z = zones.find(item => item.id === zoneId);
    if (!z) return;
    setActiveDock('zone', z.id);
    panTo(z.focusPos.x, z.focusPos.y, 680);
  }

  function panToCluster(clusterId) {
    const c = clusters.find(item => item.id === clusterId);
    if (!c) return;
    setActiveDock('cluster', c.id);
    panTo(c.focusPos.x, c.focusPos.y, 680);
  }

  stage.querySelectorAll('[data-cluster]').forEach(btn => {
    btn.addEventListener('click', () => panToCluster(btn.dataset.cluster));
  });

  stage.querySelectorAll('[data-zone]').forEach(btn => {
    btn.addEventListener('click', () => panToZone(btn.dataset.zone));
  });

  centerBtn?.addEventListener('click', () => panToZone('center'));

  return { panToZone, panToCluster };
}

function renderMobilePlayground(stage, allProjects, clusters, onOpenCaseStudy) {
  stage.classList.add('is-mobile');
  stage.innerHTML = `
    <div class="mat-mobile-wrap">
      <div id="mobile-zone-center" class="mat-mobile-hero">
        <div class="mat-portrait" style="margin:0 auto 1rem;">
          <img src="profile.jpg" alt="Muhammad Sikandar Hussain">
        </div>
        <div class="mat-hero-badge" style="margin-bottom:.75rem;">
          <span class="pulse-dot"></span> Open to Internships &amp; Junior Roles
        </div>
        <span class="mat-anchor-kicker">AI/ML &amp; Full-Stack Engineer · NUST-SEECS</span>
        <h1>SIKANDAR'S <em>WORKSHOP</em></h1>
        <p>Former CNIT/PNTLab Pisa research intern building uncertainty-aware ML models, ONNX pipelines, multi-agent systems, and full-stack software.</p>
        <div class="mat-anchor-pills" style="margin-top:1rem;">
          <a href="#mobile-zone-work" class="mat-jump-pill primary">Work</a>
          <a href="#mobile-zone-about" class="mat-jump-pill">About</a>
          <a href="#mobile-zone-contact" class="mat-jump-pill">Contact</a>
          <a href="resume.html" class="mat-jump-pill">CV</a>
        </div>
      </div>

      <div id="mobile-zone-work"></div>
      ${clusters.map(c => `
        <section id="mobile-cluster-${escapeHtml(c.id)}" class="mat-mobile-cluster">
          <div class="mat-mobile-cluster-head">
            <h2>${escapeHtml(c.label)}</h2>
            ${c.subtitle ? `<small>${escapeHtml(c.subtitle)}</small>` : ''}
          </div>
          <div class="mat-mobile-grid" data-cluster-grid="${escapeHtml(c.id)}"></div>
        </section>
      `).join('')}

      <section id="mobile-zone-about" class="mat-mobile-cluster">
        <div class="mat-mobile-cluster-head">
          <h2>About &amp; Experience</h2>
          <small>research · education · leadership</small>
        </div>
        <article class="mat-sheet">
          <span class="mat-sheet-kicker">Engineering Profile</span>
          <h3>From research rigor to <em>shipped</em> software</h3>
          <p>BS Artificial Intelligence student at <strong>NUST-SEECS</strong> (Expected 2028). Focused on calibrated ML, ONNX edge inference, and full-stack AI products.</p>
          <div class="mat-sheet-divider"></div>
          <p><strong>CNIT / PNTLab Pisa (2026)</strong> — AI Security Research Intern building an ONNX-based semantic security engine for edge inference.</p>
        </article>
      </section>

      <section id="mobile-zone-stack" class="mat-mobile-cluster">
        <div class="mat-mobile-cluster-head">
          <h2>Stack &amp; Activity</h2>
          <small>verified across repositories</small>
        </div>
        <article class="mat-sheet">
          <div id="github-activity-root" class="gh-activity-card mat-gh-embed">
            <div class="gh-top">
              <div class="gh-title-group">
                <span class="gh-handle"><i class="fab fa-github"></i> @SikandarHussain6858</span>
                <span class="gh-subtitle">Loading live GitHub activity...</span>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section id="mobile-zone-contact" class="mat-mobile-cluster">
        <div class="mat-mobile-cluster-head">
          <h2>Get in Touch</h2>
          <small>open to internships &amp; junior roles</small>
        </div>
        <article class="mat-sheet">
          <div class="mat-contact-top">
            <a href="mailto:sikandarhussain6858358@gmail.com" class="mat-contact-pill"><i class="fas fa-envelope"></i> Email</a>
            <span class="mat-contact-pill"><i class="fas fa-phone"></i> +92 310 6858358</span>
          </div>
          <form id="playground-contact-form" class="mat-contact-form">
            <input type="text" name="name" placeholder="Your name" required>
            <input type="email" name="email" placeholder="you@company.com" required>
            <input type="text" name="subject" placeholder="Subject" required>
            <textarea name="message" rows="3" placeholder="Tell me about the role or project..." required></textarea>
            <button type="submit" class="mat-form-submit"><i class="fas fa-paper-plane"></i> Send message</button>
            <div id="playground-form-ok" class="mat-form-ok" style="display:none;">
              <i class="fas fa-check-circle"></i> Message sent! I'll get back to you soon.
            </div>
          </form>
        </article>
      </section>
    </div>
  `;

  clusters.forEach(c => {
    const grid = stage.querySelector(`[data-cluster-grid="${c.id}"]`);
    const items = allProjects.filter(p => p.category === c.id);
    renderProjectCards(grid, items, onOpenCaseStudy);
  });
}

export function initCuttingMatBoard({
  stage,
  flagshipProjects,
  archiveProjects = [],
  clusters = [],
  onOpenCaseStudy
}) {
  if (!stage) return;

  const allProjects = [...flagshipProjects, ...archiveProjects];
  const MAT_W = 3240;
  const MAT_H = 2160;
  const MAJOR = 90;
  const MINOR = 18;
  const CENTER_X = 1620;
  const CENTER_Y = 1080;

  if (window.innerWidth <= 768) {
    renderMobileProjectsOnly(stage, allProjects, clusters, onOpenCaseStudy);
    let wasMobile = true;
    window.addEventListener('resize', () => {
      if ((window.innerWidth <= 768) !== wasMobile) location.reload();
    });
    return;
  }

  stage.innerHTML = `
    <div id="mat-ruler-top" class="mat-ruler-top" aria-hidden="true"></div>
    <div id="mat-ruler-left" class="mat-ruler-left" aria-hidden="true"></div>
    <div id="mat-coords" class="mat-coords" aria-hidden="true">0.0 , 0.0</div>

    <div id="mat-world" class="mat-world" style="width:${MAT_W}px;height:${MAT_H}px;">
      <div id="mat-canvas" class="mat-canvas">
        <div class="mat-dither" aria-hidden="true"></div>

        <div id="mat-center-anchor" class="mat-center-anchor" style="left:${CENTER_X}px;top:${CENTER_Y}px;">
          <span class="mat-anchor-kicker">Interactive Drafting Mat · 9 Systems</span>
          <h1>PROJECTS &amp;<br><em>CASE STUDIES</em></h1>
          <p>Calibrated ML models, ONNX inference pipelines, multi-agent RAG, and full-stack software. Drag anywhere or jump to a cluster.</p>
          <div class="mat-anchor-pills">
            ${clusters.map(c => `<button type="button" class="mat-jump-pill" data-cluster="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`).join('')}
          </div>
        </div>

        ${clusters.map(c => `
          <div class="mat-cluster-label" style="left:${c.labelPos.x}px;top:${c.labelPos.y}px;">
            <h2>${escapeHtml(c.label)}</h2>
            ${c.subtitle ? `<small>${escapeHtml(c.subtitle)}</small>` : ''}
          </div>
        `).join('')}

        ${renderSpatialPiecesHtml(allProjects, CENTER_X, CENTER_Y)}
      </div>
    </div>

    <div class="mat-dock" role="toolbar" aria-label="Board navigation">
      <button type="button" class="mat-hint-pill" id="mat-hint-pill">
        <i class="fas fa-hand-paper"></i> Drag to explore
      </button>
      <div class="mat-dock-jumps">
        <button type="button" class="mat-dock-btn active" data-jump="center">Center</button>
        ${clusters.map(c => `<button type="button" class="mat-dock-btn" data-cluster="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`).join('')}
      </div>
      <button type="button" class="mat-center-btn" id="mat-center-btn" title="Back to center" aria-label="Back to center">
        <i class="fas fa-crosshairs"></i>
      </button>
    </div>
  `;

  const world = document.getElementById('mat-world');
  const rulerTop = document.getElementById('mat-ruler-top');
  const rulerLeft = document.getElementById('mat-ruler-left');
  const coordsEl = document.getElementById('mat-coords');
  const hintPill = document.getElementById('mat-hint-pill');
  const centerBtn = document.getElementById('mat-center-btn');

  const { trackTop, trackLeft } = buildRulers(rulerTop, rulerLeft, MAT_W, MAT_H, MAJOR, MINOR);

  const { panTo } = setupMatPhysics({
    stage,
    world,
    trackTop,
    trackLeft,
    coordsEl,
    hintPill,
    matW: MAT_W,
    matH: MAT_H,
    initialFocus: { x: CENTER_X, y: CENTER_Y },
    allProjects,
    onOpenCaseStudy
  });

  const dockBtns = stage.querySelectorAll('.mat-dock-btn');
  function setActiveDock(clusterId) {
    dockBtns.forEach(b => {
      const match = clusterId === 'center'
        ? b.dataset.jump === 'center'
        : b.dataset.cluster === clusterId;
      b.classList.toggle('active', match);
    });
  }

  stage.querySelectorAll('[data-cluster]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cluster = clusters.find(c => c.id === btn.dataset.cluster);
      if (!cluster) return;
      setActiveDock(cluster.id);
      panTo(cluster.focusPos.x, cluster.focusPos.y, 650);
    });
  });

  const recenter = () => {
    setActiveDock('center');
    panTo(CENTER_X, CENTER_Y, 650);
  };
  centerBtn?.addEventListener('click', recenter);
  stage.querySelector('[data-jump="center"]')?.addEventListener('click', recenter);
}

function renderMobileProjectsOnly(stage, allProjects, clusters, onOpenCaseStudy) {
  stage.classList.add('is-mobile');
  stage.innerHTML = `
    <div class="mat-mobile-wrap">
      <div class="mat-mobile-hero">
        <span class="mat-anchor-kicker">Engineering Portfolio · 9 Systems</span>
        <h1>PROJECTS &amp; <em>CASE STUDIES</em></h1>
        <p>Calibrated ML systems, ONNX pipelines, multi-agent RAG, and full-stack software. Tap any print to open its case study.</p>
      </div>
      ${clusters.map(c => `
        <section class="mat-mobile-cluster">
          <div class="mat-mobile-cluster-head">
            <h2>${escapeHtml(c.label)}</h2>
            ${c.subtitle ? `<small>${escapeHtml(c.subtitle)}</small>` : ''}
          </div>
          <div class="mat-mobile-grid" data-cluster-grid="${escapeHtml(c.id)}"></div>
        </section>
      `).join('')}
    </div>
  `;

  clusters.forEach(c => {
    const grid = stage.querySelector(`[data-cluster-grid="${c.id}"]`);
    const items = allProjects.filter(p => p.category === c.id);
    renderProjectCards(grid, items, onOpenCaseStudy);
  });
}

export function initCaseStudyModal(allProjects = []) {
  let drawer = document.getElementById('pview');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.id = 'pview';
    drawer.className = 'pview';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('aria-labelledby', 'pview-title');
    drawer.innerHTML = `
      <div class="pview-bar">
        <button type="button" class="pview-back" id="pview-back">
          <i class="fas fa-arrow-left"></i> Back
        </button>
        <span class="pview-bar-meta" id="pview-bar-meta"></span>
      </div>
      <div class="pview-scroll" id="pview-scroll">
        <div class="pview-inner" id="pview-content"></div>
      </div>
    `;
    document.body.appendChild(drawer);
  }

  const content = document.getElementById('pview-content');
  const scrollWrap = document.getElementById('pview-scroll');
  const barMeta = document.getElementById('pview-bar-meta');
  const backBtn = document.getElementById('pview-back');

  function closeDrawer() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  backBtn.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
  });

  return function openCaseStudy(proj) {
    const others = allProjects.filter(p => p.id !== proj.id).slice(0, 4);
    barMeta.textContent = `${proj.index || ''} · ${proj.categoryLabel}`;

    const demoLink = proj.demoUrl
      ? `<a href="${escapeHtml(proj.demoUrl)}" target="_blank" rel="noopener noreferrer" class="pview-cta primary">Live Demo <i class="fas fa-arrow-up-right-from-square"></i></a>`
      : '';

    const moreHtml = others.length
      ? `
        <section class="pview-more">
          <h3>More Projects</h3>
          <div class="pview-more-grid">
            ${others.map(o => `
              <button type="button" class="pview-more-card" data-more-id="${escapeHtml(o.id)}">
                <span class="pview-more-thumb" style="background:${escapeHtml(o.coverBg || '#122620')}">
                  <img src="${escapeHtml(o.cover)}" alt="${escapeHtml(o.title)}" loading="lazy">
                </span>
                <b>${escapeHtml(o.title)}</b>
                <small>${escapeHtml(o.shortCat || o.categoryLabel)}</small>
              </button>
            `).join('')}
          </div>
        </section>
      `
      : '';

    content.innerHTML = `
      <div class="pview-hero">
        <div class="pview-hero-frame" style="background:${escapeHtml(proj.coverBg || '#122620')}">
          <img src="${escapeHtml(proj.cover)}" alt="${escapeHtml(proj.title)}">
        </div>
      </div>

      <div class="pview-intro">
        <div class="pview-intro-main">
          <span class="pview-kicker">${escapeHtml(proj.categoryLabel)} · ${escapeHtml(proj.status)}</span>
          <h1 id="pview-title">${escapeHtml(proj.title)}</h1>
          <p class="pview-tagline">${escapeHtml(proj.tagline)}</p>
        </div>

        <div class="pview-intro-side">
          <dl class="pview-facts">
            <div><dt>Role</dt><dd>${escapeHtml(proj.role || 'Developer')}</dd></div>
            <div><dt>Year</dt><dd>${escapeHtml(proj.year)}</dd></div>
            <div><dt>Headline</dt><dd>${escapeHtml(proj.headlineMetric || proj.status)}</dd></div>
            <div><dt>Status</dt><dd>${escapeHtml(proj.status)}</dd></div>
          </dl>
          <div class="pview-actions">
            ${demoLink}
            <a href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer" class="pview-cta">
              <i class="fab fa-github"></i> View Repository <i class="fas fa-arrow-up-right-from-square"></i>
            </a>
          </div>
        </div>
      </div>

      <div class="pview-metrics">
        ${proj.metrics.map(m => `<span class="pview-chip">${escapeHtml(m)}</span>`).join('')}
      </div>

      <div class="pview-body">
        <section class="pview-block">
          <h4>Problem</h4>
          <p>${escapeHtml(proj.caseStudy.problem)}</p>
        </section>

        <section class="pview-block">
          <h4>Architecture &amp; Engineering</h4>
          <p>${escapeHtml(proj.caseStudy.architecture)}</p>
        </section>

        <section class="pview-block">
          <h4>Key Highlights</h4>
          <ul>
            ${proj.caseStudy.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('')}
          </ul>
        </section>

        <section class="pview-block">
          <h4>Impact</h4>
          <p>${escapeHtml(proj.caseStudy.impact)}</p>
        </section>
      </div>

      <div class="pview-stack">
        ${proj.stack.map(t => `<span class="pview-tag">${escapeHtml(t)}</span>`).join('')}
      </div>

      ${moreHtml}
    `;

    content.querySelectorAll('[data-more-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextProj = allProjects.find(p => p.id === btn.dataset.moreId);
        if (nextProj) {
          openCaseStudy(nextProj);
          scrollWrap.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    scrollWrap.scrollTop = 0;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    backBtn.focus();
  };
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
