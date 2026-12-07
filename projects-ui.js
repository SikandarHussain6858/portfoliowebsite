// Shared project card renderer and accessible Case Study modal
export function renderProjectCards(container, projects, onOpenCaseStudy) {
  if (!container) return;

  container.innerHTML = projects.map((p, idx) => {
    const delayClass = idx % 3 === 1 ? 'd1' : idx % 3 === 2 ? 'd2' : '';
    const statusDot = p.statusTone === 'live'
      ? '<span class="pulse-dot"></span>'
      : '';

    const demoBtn = p.demoUrl
      ? `<a href="${p.demoUrl}" target="_blank" rel="noopener noreferrer" class="proj-action-btn primary"><i class="fas fa-arrow-up-right-from-square"></i> Live Demo</a>`
      : '';

    const metricsHtml = p.metrics
      .map(m => `<span class="metric-chip">${escapeHtml(m)}</span>`)
      .join('');

    const tagsHtml = p.stack
      .map(t => `<span class="ptag">${escapeHtml(t)}</span>`)
      .join('');

    return `
      <article class="proj-card reveal ${delayClass}" data-cat="${escapeHtml(p.category)}">
        <div class="proj-visual tone-${escapeHtml(p.statusTone)}">
          <div class="proj-visual-top">
            <span class="proj-index">${escapeHtml(p.index)} / ${escapeHtml(p.categoryLabel)}</span>
            <span class="status-pill ${escapeHtml(p.statusTone)}">${statusDot}${escapeHtml(p.status)}</span>
          </div>
          <div class="proj-visual-metric">
            <strong>${escapeHtml(p.headlineMetric)}</strong>
            <span>${escapeHtml(p.headlineSub)}</span>
          </div>
        </div>

        <div class="proj-body">
          <h3>${escapeHtml(p.title)}</h3>
          <p class="proj-tagline">${escapeHtml(p.tagline)}</p>

          <div class="proj-metrics">${metricsHtml}</div>
          <div class="proj-tags">${tagsHtml}</div>

          <div class="proj-actions">
            <button type="button" class="proj-action-btn case-btn" data-project-id="${escapeHtml(p.id)}">
              <i class="fas fa-layer-group"></i> Case Study
            </button>
            <a href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer" class="proj-action-btn">
              <i class="fab fa-github"></i> Code
            </a>
            ${demoBtn}
          </div>
        </div>
      </article>
    `;
  }).join('');

  container.querySelectorAll('.case-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const proj = projects.find(p => p.id === btn.dataset.projectId);
      if (proj && onOpenCaseStudy) onOpenCaseStudy(proj);
    });
  });
}

export function initCaseStudyModal() {
  let backdrop = document.getElementById('case-modal-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'case-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.innerHTML = `
      <div class="case-modal" role="dialog" aria-modal="true" aria-labelledby="case-modal-title">
        <button type="button" class="modal-close" id="case-modal-close" aria-label="Close case study">
          <i class="fas fa-times"></i>
        </button>
        <div id="case-modal-content"></div>
      </div>
    `;
    document.body.appendChild(backdrop);
  }

  const content = document.getElementById('case-modal-content');
  const closeBtn = document.getElementById('case-modal-close');

  function closeModal() {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal();
  });

  return function openCaseStudy(proj) {
    const demoLink = proj.demoUrl
      ? `<a href="${escapeHtml(proj.demoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-fill"><i class="fas fa-arrow-up-right-from-square"></i> Live Demo</a>`
      : '';

    content.innerHTML = `
      <div class="modal-header">
        <div class="modal-badges">
          <span class="proj-cat">${escapeHtml(proj.categoryLabel)}</span>
          <span class="status-pill ${escapeHtml(proj.statusTone)}">${escapeHtml(proj.status)}</span>
        </div>
        <h2 id="case-modal-title">${escapeHtml(proj.title)}</h2>
        <p class="modal-role">${escapeHtml(proj.role || 'Developer')} · ${escapeHtml(proj.year)}</p>
      </div>

      <div class="modal-metrics">
        ${proj.metrics.map(m => `<span class="metric-chip">${escapeHtml(m)}</span>`).join('')}
      </div>

      <div class="modal-section">
        <h4>Problem</h4>
        <p>${escapeHtml(proj.caseStudy.problem)}</p>
      </div>

      <div class="modal-section">
        <h4>Architecture &amp; Engineering</h4>
        <p>${escapeHtml(proj.caseStudy.architecture)}</p>
      </div>

      <div class="modal-section">
        <h4>Key Highlights</h4>
        <ul>
          ${proj.caseStudy.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('')}
        </ul>
      </div>

      <div class="modal-section">
        <h4>Impact</h4>
        <p>${escapeHtml(proj.caseStudy.impact)}</p>
      </div>

      <div class="modal-stack">
        ${proj.stack.map(t => `<span class="ptag">${escapeHtml(t)}</span>`).join('')}
      </div>

      <div class="modal-footer-actions">
        <a href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">
          <i class="fab fa-github"></i> View Repository
        </a>
        ${demoLink}
      </div>
    `;

    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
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
