// Cutting-mat project card renderer, interactive 2D spatial board, and slide-up Case Study drawer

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

export function initCuttingMatBoard({
  stage,
  flagshipProjects,
  archiveProjects = [],
  clusters = [],
  onOpenCaseStudy
}) {
  if (!stage) return;

  const allProjects = [...flagshipProjects, ...archiveProjects];
  const MAT_W = 2520;
  const MAT_H = 1620;
  const MAJOR = 90;
  const MINOR = 18;
  const CENTER_X = 1260;
  const CENTER_Y = 810;

  const isMobile = () => window.innerWidth <= 768;

  if (isMobile()) {
    renderMobileGallery(stage, allProjects, clusters, onOpenCaseStudy);
    let wasMobile = true;
    window.addEventListener('resize', () => {
      const nowMobile = isMobile();
      if (nowMobile !== wasMobile) {
        location.reload();
      }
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
          <span class="mat-anchor-kicker">Interactive Cutting Mat · 9 Systems</span>
          <h1>SIKANDAR'S<br><em>WORKSHOP</em></h1>
          <p>AI/ML &amp; Full-Stack Engineer. Drag anywhere on the board or pick a cluster to inspect calibrated ML models, RAG pipelines, and web products.</p>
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

        ${allProjects.map((p, idx) => {
          const rot = typeof p.rot === 'number' ? p.rot : (idx % 2 === 0 ? -1.4 : 1.4);
          const pos = p.matPos || { x: CENTER_X, y: CENTER_Y };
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
        }).join('')}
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

  // Build ruler ticks
  let topHtml = '';
  for (let x = 0; x <= MAT_W; x += MINOR) {
    const isMajor = x % MAJOR === 0;
    const label = isMajor && x > 0 && x < MAT_W ? `<span>${Math.round(x / 18)}</span>` : '';
    topHtml += `<div class="tick ${isMajor ? 'major' : ''}" style="left:${x}px">${label}</div>`;
  }
  rulerTop.innerHTML = `<div class="ruler-track" id="ruler-track-top" style="width:${MAT_W}px">${topHtml}</div>`;

  let leftHtml = '';
  for (let y = 0; y <= MAT_H; y += MINOR) {
    const isMajor = y % MAJOR === 0;
    const label = isMajor && y > 0 && y < MAT_H ? `<span>${Math.round(y / 18)}</span>` : '';
    leftHtml += `<div class="tick ${isMajor ? 'major' : ''}" style="top:${y}px">${label}</div>`;
  }
  rulerLeft.innerHTML = `<div class="ruler-track" id="ruler-track-left" style="height:${MAT_H}px">${leftHtml}</div>`;

  const trackTop = document.getElementById('ruler-track-top');
  const trackLeft = document.getElementById('ruler-track-left');

  let tx = 0;
  let ty = 0;
  let vx = 0;
  let vy = 0;
  let dragging = false;
  let movedDist = 0;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let lastTime = 0;
  let rafId = null;
  let animRafId = null;

  function clampPan(x, y) {
    const vw = stage.clientWidth;
    const vh = stage.clientHeight;
    const padX = Math.min(180, vw * 0.25);
    const padY = Math.min(140, vh * 0.25);
    const minX = vw - MAT_W - padX;
    const maxX = padX;
    const minY = vh - MAT_H - padY;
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

  function panTo(matX, matY, duration = 620) {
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

  // Initial center
  panTo(CENTER_X, CENTER_Y, 0);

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
    if (e.target.closest('.mat-dock') || e.target.closest('.mat-jump-pill')) return;

    if (rafId) cancelAnimationFrame(rafId);
    if (animRafId) cancelAnimationFrame(animRafId);
    dragging = true;
    movedDist = 0;
    startX = lastX = e.clientX;
    startY = lastY = e.clientY;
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
    e.preventDefault();
    if (rafId) cancelAnimationFrame(rafId);
    if (animRafId) cancelAnimationFrame(animRafId);
    tx -= e.deltaX;
    ty -= e.deltaY;
    applyTransform();
  }, { passive: false });

  // Card clicks (ignore if user was dragging)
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

  // Jump buttons & dock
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

  hintPill?.addEventListener('click', () => hintPill.classList.add('dismissed'));

  let wasMobile = false;
  window.addEventListener('resize', () => {
    const nowMobile = isMobile();
    if (nowMobile !== wasMobile) {
      location.reload();
      return;
    }
    applyTransform();
  });
}

function renderMobileGallery(stage, allProjects, clusters, onOpenCaseStudy) {
  stage.classList.add('is-mobile');
  stage.innerHTML = `
    <div class="mat-mobile-wrap">
      <div class="mat-mobile-hero">
        <span class="mat-anchor-kicker">Engineering Portfolio · 9 Systems</span>
        <h1>SIKANDAR'S <em>WORKSHOP</em></h1>
        <p>Calibrated ML systems, ONNX pipelines, multi-agent RAG, and full-stack software. Tap any print to open its case study.</p>
      </div>
      ${clusters.map(c => {
        const items = allProjects.filter(p => p.category === c.id);
        return `
          <section class="mat-mobile-cluster">
            <div class="mat-mobile-cluster-head">
              <h2>${escapeHtml(c.label)}</h2>
              ${c.subtitle ? `<small>${escapeHtml(c.subtitle)}</small>` : ''}
            </div>
            <div class="mat-mobile-grid" data-cluster-grid="${escapeHtml(c.id)}"></div>
          </section>
        `;
      }).join('')}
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
