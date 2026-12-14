/**
 * PORTFOLIO CORE APPLICATION & INTERACTIVE SUIT REVEAL ENGINE
 * SRI TECH Editorial Portfolio Specification
 */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    config: 'portfolio-custom-config',
    messages: 'portfolio-messages',
    resumeData: 'portfolio-resume-data',
    resumeName: 'portfolio-resume-name'
  };
  const DEFAULT_RESUME_URL = 'assets/Manikanta_Saran_Teja_Resume.pdf';
  const DEFAULT_RESUME_NAME = 'Manikanta_Saran_Teja_Resume.pdf';
  const ADMIN_PASSWORD = 'Teja@#12';

  // --- 1. CONFIGURATION & STATE ---
  let state = {
    theme: localStorage.getItem('portfolio-theme') || 'warm',
    isHoveringStage: false,
    cursor: { x: -100, y: -100, targetX: -100, targetY: -100 },
    reveal: {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      radius: 0,
      targetRadius: 0,
      maxRadius: 160,
      time: 0,
      active: false
    }
  };

  // Clear stale mock cache if present to ensure fresh details load
  if (localStorage.getItem('portfolio-custom-config-version') !== 'v3-social') {
    localStorage.removeItem('portfolio-custom-config');
    localStorage.setItem('portfolio-custom-config-version', 'v3-social');
  }

  // Load custom data overrides if saved in localStorage
  const savedData = localStorage.getItem('portfolio-custom-config');
  if (savedData) {
    try {
      const parsed = JSON.parse(savedData);
      window.PORTFOLIO_CONFIG = Object.assign({}, window.PORTFOLIO_CONFIG, parsed);
    } catch (e) {
      console.warn('Failed to parse saved config', e);
    }
  }

  // --- 2. INITIALIZATION ---
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderContentFromConfig();
    initCustomCursor();
    initHeroRevealEngine();
    initMagneticElements();
    initNavigation();
    initContactForm();
    initEditModal();
    initAdminPanel();
    initLiveStatsFetcher();
    
    // Initialize Lucide icons
    if (window.lucide) {
      window.lucide.createIcons();
    }
  });

  // --- 3. THEME SYSTEM ---
  function initTheme() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    applyTheme(state.theme);

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        state.theme = state.theme === 'warm' ? 'dark' : 'warm';
        localStorage.setItem('portfolio-theme', state.theme);
        applyTheme(state.theme);
        showToast(`Switched to ${state.theme === 'dark' ? 'Dark' : 'Warm Light'} theme`);
      });
    }
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.body.classList.add('theme-dark');
      document.body.classList.remove('theme-warm');
    } else {
      document.body.classList.add('theme-warm');
      document.body.classList.remove('theme-dark');
    }
    if (typeof window.__resizeHeroCanvas === 'function') {
      window.__resizeHeroCanvas();
    }
  }

  // --- 4. DATA BINDING & DYNAMIC RENDERING ---
  function renderContentFromConfig() {
    const cfg = window.PORTFOLIO_CONFIG;
    if (!cfg) return;

    // Header & Brand
    setText('nav-brand-name', cfg.name);
    setText('nav-status-text', cfg.status);
    setText('footer-logo', cfg.name);
    setText('footer-year', cfg.year || new Date().getFullYear());

    // Hero Copy
    setText('hero-tagline', cfg.tagline);
    setText('hero-meta-left', cfg.hero.badgeLeft);
    setText('hero-meta-right', cfg.hero.badgeRight);
    setText('hero-headline', cfg.hero.headline);
    setText('hero-subhead', cfg.hero.subhead);
    setText('hero-primary-cta-label', cfg.hero.primaryCtaText);
    setText('hero-secondary-cta-label', cfg.hero.secondaryCtaText);

    // Hero Background Words
    const bgWordElements = document.querySelectorAll('.hero-bg-words .bg-word');
    if (cfg.hero.bgWords && bgWordElements.length) {
      cfg.hero.bgWords.forEach((word, idx) => {
        if (bgWordElements[idx]) bgWordElements[idx].textContent = word;
      });
    }

    // About Section
    setText('about-title', cfg.about.title);
    const bioContainer = document.getElementById('about-bio-container');
    if (bioContainer && cfg.about.bioParagraphs) {
      bioContainer.innerHTML = cfg.about.bioParagraphs.map(p => `<p>${p}</p>`).join('');
    }

    // Stats Grid
    const statsGrid = document.getElementById('about-stats-grid');
    if (statsGrid && cfg.about.stats) {
      statsGrid.innerHTML = cfg.about.stats.map(s => `
        <div class="stat-card">
          <div class="stat-number">${s.number}</div>
          <div class="stat-label">${s.label}</div>
        </div>
      `).join('');
    }

    // Highlights
    const highlightsGrid = document.getElementById('about-highlights-grid');
    if (highlightsGrid && cfg.about.highlights) {
      highlightsGrid.innerHTML = cfg.about.highlights.map(h => `
        <div class="highlight-card">
          <h3 class="highlight-title">${h.title}</h3>
          <p class="highlight-desc">${h.desc}</p>
        </div>
      `).join('');
    }

    // Skills Matrix
    const skillsMatrix = document.getElementById('skills-matrix-container');
    if (skillsMatrix && cfg.skills) {
      skillsMatrix.innerHTML = cfg.skills.map(cat => `
        <div class="skill-category-card">
          <h3 class="category-title">
            <span class="category-dot"></span>
            ${cat.category}
          </h3>
          <div class="skills-pill-wrap">
            ${cat.items.map(skill => `<span class="skill-pill">${skill}</span>`).join('')}
          </div>
        </div>
      `).join('');
    }

    // Platform Icon Helper
    function getPlatformIconSvg(platformId, iconName) {
      if (platformId === 'github' || iconName === 'github') {
        return `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>`;
      }
      if (platformId === 'leetcode') {
        return `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 4.864 3.54 5.8 5.8 0 0 0 2.253-.314l6.774-2.795a1.373 1.373 0 1 0-1.045-2.54l-6.772 2.796a3.13 3.13 0 0 1-1.223.174 3.2 3.2 0 0 1-2.623-1.908 3.18 3.18 0 0 1-.193-.557 3.03 3.03 0 0 1-.032-1.293 3.08 3.08 0 0 1 .69-1.206l3.83-4.1 4.542-4.872a1.374 1.374 0 0 0-.96-2.285zm4.846 6.815a1.373 1.373 0 0 0-1.373 1.374v8.307a1.373 1.373 0 1 0 2.746 0V8.189a1.373 1.373 0 0 0-1.373-1.374zm-9.34 3.992a1.374 1.374 0 0 0-1.373 1.373v.858a1.374 1.374 0 1 0 2.746 0v-.858a1.374 1.374 0 0 0-1.374-1.373z"/></svg>`;
      }
      if (platformId === 'codechef') {
        return `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M11.96 0c-2.45 0-4.5 1.83-4.83 4.25C5.8 4.67 4.7 5.97 4.7 7.55c0 1.25.7 2.34 1.73 2.87-.27.65-.43 1.36-.43 2.11 0 2.99 2.45 5.43 5.45 5.43s5.45-2.44 5.45-5.43c0-.75-.16-1.46-.43-2.11 1.03-.53 1.73-1.62 1.73-2.87 0-1.58-1.1-2.88-2.43-3.3C15.96 1.83 13.91 0 11.46 0h.5zM12 19.5c-3.87 0-7 1.57-7 3.5v1h14v-1c0-1.93-3.13-3.5-7-3.5z"/></svg>`;
      }
      if (platformId === 'hackerrank') {
        return `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm3.93 16.5h-1.86v-3.77H9.93v3.77H8.07V7.5h1.86v3.62h4.14V7.5h1.86v9z"/></svg>`;
      }
      if (platformId === 'geeksforgeeks') {
        return `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M7.36 5.2c-2.06 0-3.8.72-5.2 2.15C.72 8.77 0 10.52 0 12.6c0 2.06.72 3.82 2.16 5.25 1.44 1.43 3.2 2.15 5.26 2.15 1.62 0 3.08-.45 4.38-1.35l-1.3-1.86c-.9.62-1.92.93-3.06.93-1.35 0-2.5-.48-3.45-1.45-.95-.96-1.42-2.13-1.42-3.5 0-1.38.47-2.55 1.42-3.52.95-.96 2.1-1.44 3.45-1.44 1.1 0 2.1.3 2.99.9l1.36-1.83c-1.3-.92-2.77-1.38-4.43-1.38zm9.28 0c-1.66 0-3.13.46-4.43 1.38l1.36 1.83c.89-.6 1.89-.9 2.99-.9 1.35 0 2.5.48 3.45 1.44.95.97 1.42 2.14 1.42 3.52 0 1.37-.47 2.54-1.42 3.5-.95.97-2.1 1.45-3.45 1.45-1.14 0-2.16-.31-3.06-.93l-1.3 1.86c1.3.9 2.76 1.35 4.38 1.35 2.06 0 3.82-.72 5.26-2.15C23.28 16.42 24 14.66 24 12.6c0-2.08-.72-3.83-2.16-5.25-1.4-1.43-3.14-2.15-5.2-2.15zM9.2 11.4v2.2h5.6v-2.2H9.2z"/></svg>`;
      }
      return `<i data-lucide="${iconName || 'code'}"></i>`;
    }

    // Coding Profiles Showcase
    const profilesContainer = document.getElementById('coding-profiles-container');
    if (profilesContainer && cfg.codingProfiles) {
      profilesContainer.innerHTML = cfg.codingProfiles.map(p => `
        <div class="profile-card" id="card-${p.id}">
          <div class="profile-card-top">
            <div class="profile-platform-wrap">
              <div class="platform-icon-box" style="--platform-accent: ${p.accent || '#FF3F6C'};">
                ${getPlatformIconSvg(p.id, p.icon)}
              </div>
              <div class="platform-meta">
                <div class="platform-name-row">
                  <h4 class="platform-name">${p.platform}</h4>
                  <span class="live-sync-badge" id="live-badge-${p.id}" title="Live Profile Data">
                    <span class="live-dot-pulse"></span>
                    <span>LIVE</span>
                  </span>
                </div>
                <span class="platform-tag">${p.tag || 'Coding Profile'}</span>
              </div>
            </div>
            <a href="${p.url || '#'}" class="profile-link-btn magnetic-btn" target="_blank" rel="noopener" title="Visit ${p.platform} Profile">
              <i data-lucide="arrow-up-right"></i>
            </a>
          </div>
          <div class="profile-metric-wrap">
            <span class="profile-metric-value" id="metric-${p.id}" style="color: ${p.accent || 'var(--text-primary)'};">${p.metric}</span>
            <span class="profile-metric-sub" id="metric-sub-${p.id}">${p.subtitle}</span>
          </div>
          <p class="profile-desc">${p.desc}</p>
        </div>
      `).join('');
    }

    // Certificates Showcase
    const certsContainer = document.getElementById('certificates-container');
    if (certsContainer && cfg.certificates) {
      certsContainer.innerHTML = cfg.certificates.map(c => `
        <div class="cert-card">
          <div class="cert-card-top">
            <div class="cert-issuer-badge" style="--cert-accent: ${c.color || '#3B82F6'};">
              <span class="cert-dot"></span>
              <span>${c.badge || c.issuer}</span>
            </div>
            <span class="cert-status-pill">${c.date || 'Verified'}</span>
          </div>
          <h4 class="cert-title">${c.title}</h4>
          <div class="cert-issuer-name">${c.issuer}</div>
          <p class="cert-desc">${c.desc}</p>
        </div>
      `).join('');
    }

    // Projects Showcase
    const projectsList = document.getElementById('projects-list-container');
    if (projectsList && cfg.projects) {
      projectsList.innerHTML = cfg.projects.map(proj => `
        <article class="project-card">
          <div class="project-info-panel">
            <div class="project-meta-top">
              <span class="project-index">${proj.id}</span>
              <span class="project-cat-badge">${proj.category}</span>
            </div>
            <h3 class="project-title">${proj.title}</h3>
            <p class="project-desc">${proj.description}</p>
            <div class="project-tags">
              ${proj.tags.map(t => `<span class="project-tag">${t}</span>`).join('')}
            </div>
            <div class="project-actions">
              <a href="${proj.liveUrl || '#'}" class="cta-btn primary-cta magnetic-btn" target="_blank" rel="noopener">
                <span class="cta-dot"></span>
                <span>EXPLORE PROJECT</span>
              </a>
              <a href="${proj.githubUrl || '#'}" class="cta-btn secondary-cta magnetic-btn" target="_blank" rel="noopener">
                <span>SOURCE</span>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" class="cta-icon" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
              </a>
            </div>
          </div>
          <div class="project-preview-panel">
            <div class="preview-metric-box">
              <span class="metric-label">KEY METRIC</span>
              <span class="metric-value">${proj.metrics}</span>
            </div>
            <div class="preview-graphic">
              <div class="graphic-bar">
                <div class="graphic-bar-fill" style="background: ${proj.color || '#FF3F6C'};"></div>
              </div>
            </div>
          </div>
        </article>
      `).join('');
    }

    // Experience Timeline
    const timelineContainer = document.getElementById('timeline-container');
    if (timelineContainer && cfg.experience) {
      timelineContainer.innerHTML = cfg.experience.map(exp => `
        <div class="timeline-item">
          <div class="timeline-period">${exp.period}</div>
          <div class="timeline-content">
            <h3 class="timeline-role">${exp.role}</h3>
            <div class="timeline-company">${exp.company}</div>
            <p class="timeline-desc">${exp.description}</p>
          </div>
        </div>
      `).join('');
    }

    // Contact Information
    setText('contact-email-text', cfg.email);
    setText('contact-location', cfg.location);

    // Social Links
    const socialContainer = document.getElementById('social-links-container');
    if (socialContainer) {
      const getSocialIconSvg = (icon) => {
        if (icon === 'github') {
          return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" style="display:inline-block;vertical-align:-2px;margin-right:6px;" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>';
        }
        if (icon === 'linkedin') {
          return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" style="display:inline-block;vertical-align:-2px;margin-right:6px;" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>';
        }
        if (icon === 'instagram') {
          return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>';
        }
        if (icon === 'twitter') {
          return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" style="display:inline-block;vertical-align:-2px;margin-right:6px;" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';
        }
        return '';
      };

      const links = [
        { name: 'GITHUB', url: cfg.github, icon: 'github' },
        { name: 'LINKEDIN', url: cfg.linkedin, icon: 'linkedin' },
        { name: 'INSTAGRAM', url: cfg.instagram, icon: 'instagram' },
        { name: 'TWITTER / X', url: cfg.twitter, icon: 'twitter' }
      ];
      socialContainer.innerHTML = links.filter(l => l.url).map(l => `
        <a href="${l.url}" class="social-pill magnetic-btn" target="_blank" rel="noopener">
          ${getSocialIconSvg(l.icon)}
          <span>${l.name}</span>
        </a>
      `).join('');
    }

    // Refresh Lucide icons for dynamically inserted elements
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value !== undefined) el.textContent = value;
  }

  // --- 5. SHARED ADMIN STORAGE HELPERS ---
  function getStoredOverrides() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.config);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveOverrides(patch) {
    const merged = Object.assign({}, getStoredOverrides(), patch);
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(merged));
    window.PORTFOLIO_CONFIG = Object.assign({}, window.PORTFOLIO_CONFIG, patch);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function getStoredMessages() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.messages);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeMessages(messages) {
    try {
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
    } catch (e) {
      showToast('Could not save messages in this browser.');
    }
    updateAdminMessageIndicators();
    renderAdminMessagesList();
  }

  function formatMessageDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
  }

  function updateAdminMessageIndicators() {
    const unread = getStoredMessages().filter((msg) => !msg.read).length;
    const badge = document.getElementById('admin-message-badge');
    const tabCount = document.getElementById('admin-message-tab-count');

    if (badge) {
      badge.hidden = unread === 0;
      badge.textContent = unread > 9 ? '9+' : String(unread);
    }
    if (tabCount) {
      tabCount.textContent = unread ? `(${unread})` : '';
    }
  }

  function renderAdminMessagesList() {
    const list = document.getElementById('admin-messages-list');
    if (!list) return;

    const messages = getStoredMessages();
    if (!messages.length) {
      list.innerHTML = '<p class="admin-empty">No messages yet. New contact form submissions will appear here.</p>';
      return;
    }

    list.innerHTML = messages.map((msg) => `
      <article class="admin-message-card${msg.read ? ' is-read' : ''}">
        <div class="admin-message-head">
          <div>
            <strong>${escapeHtml(msg.name)}</strong>
            <a href="mailto:${escapeHtml(msg.email)}">${escapeHtml(msg.email)}</a>
          </div>
          <span class="admin-message-date">${escapeHtml(formatMessageDate(msg.date))}</span>
        </div>
        <p class="admin-message-body">${escapeHtml(msg.message).replace(/\n/g, '<br>')}</p>
        <div class="admin-message-actions">
          <span class="admin-message-status">${msg.read ? 'READ' : 'NEW'}</span>
          <button class="admin-mini-btn" type="button" data-toggle-message="${escapeHtml(msg.id)}">${msg.read ? 'MARK UNREAD' : 'MARK READ'}</button>
          <button class="admin-mini-btn admin-remove-btn" type="button" data-delete-message="${escapeHtml(msg.id)}">DELETE</button>
        </div>
      </article>
    `).join('');
  }

  function applySavedResume() {
    const data = localStorage.getItem(STORAGE_KEYS.resumeData);
    const name = localStorage.getItem(STORAGE_KEYS.resumeName) || DEFAULT_RESUME_NAME;
    const resumeLinks = document.querySelectorAll('#header-resume-btn, .mobile-resume-btn');

    resumeLinks.forEach((link) => {
      if (data) {
        link.setAttribute('href', data);
        link.setAttribute('download', name);
      } else {
        link.setAttribute('href', DEFAULT_RESUME_URL);
        link.setAttribute('download', DEFAULT_RESUME_NAME);
      }
    });

    const nameEl = document.getElementById('admin-resume-name');
    if (nameEl) nameEl.textContent = data ? name : DEFAULT_RESUME_NAME;
  }

  // --- 6. INTERACTIVE ORGANIC CURSOR SUIT REVEAL ENGINE ---
  /**
   * - Base layer: black suit in light mode, white suit in dark mode
   * - Reveal layer: opposite suit shown through an organic cursor mask
   * - Mask: Liquid/blob-like silhouette, continuously morphing edges
   * - Subtle deformation while moving, slight inertia/lag, 60fps interaction
   * - Mouse leave: hides the reveal layer completely
   * - Touch/mobile: finger drag controls reveal
   */
  function initHeroRevealEngine() {
    const stage = document.getElementById('portrait-stage');
    const canvas = document.getElementById('reveal-canvas');
    const cleanImg = document.getElementById('img-clean');
    const whiteImg = document.getElementById('img-white');
    const hintPill = document.getElementById('reveal-hint-pill');
    const cursor = document.getElementById('custom-cursor');

    if (!stage || !canvas || !cleanImg || !whiteImg) return;

    function getRevealImage() {
      return document.body.classList.contains('theme-dark') ? cleanImg : whiteImg;
    }

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = window.devicePixelRatio || 1;

    // Resize canvas to match display container precisely
    function resizeCanvas() {
      const stageRect = stage.getBoundingClientRect();

      width = stageRect.width;
      height = stageRect.height;
      
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0); // reset transform
      ctx.scale(dpr, dpr);
    }

    window.__resizeHeroCanvas = resizeCanvas;

    // Resize listener
    window.addEventListener('resize', resizeCanvas);

    // Resize once both suit images are available for pixel-perfect alignment
    [cleanImg, whiteImg].forEach((img) => {
      if (!img.complete || img.naturalWidth === 0) {
        img.addEventListener('load', resizeCanvas);
      }
    });

    // Update coordinates relative to stage
    function updatePointerPosition(clientX, clientY) {
      const rect = stage.getBoundingClientRect();
      state.reveal.targetX = clientX - rect.left;
      state.reveal.targetY = clientY - rect.top;
      state.reveal.targetRadius = state.reveal.maxRadius;
      state.reveal.active = true;

      if (hintPill) hintPill.classList.add('fade-out');
    }

    // Mouse Events on Portrait Stage
    stage.addEventListener('mouseenter', (e) => {
      state.isHoveringStage = true;
      if (cursor) cursor.classList.add('is-hovering-reveal');
      const rect = stage.getBoundingClientRect();
      state.reveal.x = e.clientX - rect.left;
      state.reveal.y = e.clientY - rect.top;
      updatePointerPosition(e.clientX, e.clientY);
    });

    stage.addEventListener('mousemove', (e) => {
      updatePointerPosition(e.clientX, e.clientY);
    });

    stage.addEventListener('mouseleave', () => {
      state.isHoveringStage = false;
      if (cursor) cursor.classList.remove('is-hovering-reveal');
      state.reveal.targetRadius = 0;
      state.reveal.active = false;
    });

    // Touch Events for Mobile / Tablet
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        updatePointerPosition(touch.clientX, touch.clientY);
      }
    }, { passive: true });

    stage.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        updatePointerPosition(touch.clientX, touch.clientY);
      }
    }, { passive: true });

    stage.addEventListener('touchend', () => {
      state.reveal.targetRadius = 0;
      state.reveal.active = false;
    });

    // --- Organic Morphing Polygon Generation ---
    function drawOrganicBlob(cx, cy, baseRadius, time, speedDelta) {
      const numPoints = 14;
      const points = [];

      for (let i = 0; i < numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2;
        // Multi-harmonic sine waves create an asymmetric, organic fluid liquid silhouette
        const offset = Math.sin(angle * 3 + time * 2.5) * 18 +
                       Math.cos(angle * 2 - time * 1.8) * 14 +
                       Math.sin(angle * 5 + time * 3.2) * 8 +
                       speedDelta * 8;
        
        const r = Math.max(10, baseRadius + offset);
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        points.push({ x, y });
      }

      ctx.beginPath();
      const firstPoint = points[0];
      const lastPoint = points[points.length - 1];
      const midX = (lastPoint.x + firstPoint.x) / 2;
      const midY = (lastPoint.y + firstPoint.y) / 2;
      
      ctx.moveTo(midX, midY);

      for (let i = 0; i < points.length; i++) {
        const p1 = points[i];
        const p2 = points[(i + 1) % points.length];
        const midPointX = (p1.x + p2.x) / 2;
        const midPointY = (p1.y + p2.y) / 2;
        ctx.quadraticCurveTo(p1.x, p1.y, midPointX, midPointY);
      }
      ctx.closePath();
    }

    // --- 60 FPS Render Loop ---
    let lastX = 0;
    let lastY = 0;

    /**
     * Get the actual rendered rectangle of an image displayed with object-fit: contain.
     * This lets us draw the revealed suit at the exact same screen position.
     */
    function getContainedImageRect(img, containerW, containerH) {
      const naturalW = img.naturalWidth || containerW;
      const naturalH = img.naturalHeight || containerH;
      const containerRatio = containerW / containerH;
      const imageRatio = naturalW / naturalH;

      let drawW, drawH, drawX, drawY;

      if (imageRatio > containerRatio) {
        // Wider image — constrained by width
        drawW = containerW;
        drawH = containerW / imageRatio;
        drawX = 0;
        // object-position: center top => top aligned
        drawY = 0;
      } else {
        // Taller image — constrained by height
        drawH = containerH;
        drawW = containerH * imageRatio;
        drawX = (containerW - drawW) / 2;
        drawY = 0;
      }

      return { x: drawX, y: drawY, w: drawW, h: drawH };
    }

    function renderLoop() {
      // Smooth Lerp Interpolation for natural physics lag / inertia
      state.reveal.x += (state.reveal.targetX - state.reveal.x) * 0.14;
      state.reveal.y += (state.reveal.targetY - state.reveal.y) * 0.14;
      state.reveal.radius += (state.reveal.targetRadius - state.reveal.radius) * 0.12;
      state.reveal.time += 0.035;

      // Calculate cursor speed deformation
      const dx = state.reveal.x - lastX;
      const dy = state.reveal.y - lastY;
      const speed = Math.min(Math.sqrt(dx * dx + dy * dy), 20);
      lastX = state.reveal.x;
      lastY = state.reveal.y;

      // Clear Canvas
      ctx.clearRect(0, 0, width, height);

      const revealImg = getRevealImage();
      if (revealImg && revealImg.complete && revealImg.naturalWidth > 0 && state.reveal.radius > 0.5) {
        ctx.save();

        // 1. Create Organic Morphing Path
        drawOrganicBlob(state.reveal.x, state.reveal.y, state.reveal.radius, state.reveal.time, speed);

        // 2. Clip to organic blob
        ctx.clip();

        // 3. Draw the opposite suit pixel-perfectly aligned with the base portrait
        const rect = getContainedImageRect(revealImg, width, height);
        ctx.drawImage(revealImg, rect.x, rect.y, rect.w, rect.h);

        ctx.restore();
      }

      requestAnimationFrame(renderLoop);
    }

    // Start 60fps animation loop
    resizeCanvas();
    requestAnimationFrame(renderLoop);
  }

  // --- 7. CUSTOM CURSOR SYSTEM ---
  function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    window.addEventListener('mousemove', (e) => {
      state.cursor.targetX = e.clientX;
      state.cursor.targetY = e.clientY;
    });

    function cursorLoop() {
      state.cursor.x += (state.cursor.targetX - state.cursor.x) * 0.2;
      state.cursor.y += (state.cursor.targetY - state.cursor.y) * 0.2;

      cursor.style.transform = `translate(${state.cursor.x}px, ${state.cursor.y}px)`;
      requestAnimationFrame(cursorLoop);
    }
    requestAnimationFrame(cursorLoop);

    // Magnetic interaction listeners
    bindCursorInteractives();
  }

  function bindCursorInteractives() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    const interactives = document.querySelectorAll('a, button, input, textarea, .stat-card, .highlight-card, .skill-pill');
    interactives.forEach(el => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = 'true';
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hovering-interactive'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hovering-interactive'));
    });
  }

  // --- 8. MAGNETIC HOVER BUTTONS ---
  function initMagneticElements() {
    const magneticBtns = document.querySelectorAll('.magnetic-btn');

    magneticBtns.forEach(btn => {
      if (btn.dataset.magneticBound) return;
      btn.dataset.magneticBound = 'true';

      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = `translate(0px, 0px)`;
      });
    });
  }

  // --- 9. NAVIGATION & HEADER SCROLL ---
  function initNavigation() {
    const header = document.getElementById('site-header');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav-drawer');
    const drawerLinks = document.querySelectorAll('.mobile-nav-link');

    // Header scroll background effect
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });

    // Mobile Drawer Toggle
    if (mobileBtn && drawer) {
      mobileBtn.addEventListener('click', () => {
        drawer.classList.toggle('active');
        mobileBtn.classList.toggle('active');
      });

      drawerLinks.forEach(link => {
        link.addEventListener('click', () => {
          drawer.classList.remove('active');
          mobileBtn.classList.remove('active');
        });
      });
    }
  }

  // --- 10. CONTACT FORM & ACTIONS ---
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const successMsg = document.getElementById('form-success-msg');
    const copyBtn = document.getElementById('copy-email-btn');
    const emailText = document.getElementById('contact-email-text');

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('form-name');
        const email = document.getElementById('form-email');
        const message = document.getElementById('form-message');
        const sendBtn = document.getElementById('send-message-btn');
        const messageText = message ? message.value.trim() : '';

        if (messageText) {
          const messages = getStoredMessages();
          messages.unshift({
            id: createId(),
            name: name ? name.value.trim() : 'Anonymous',
            email: email ? email.value.trim() : '',
            message: messageText,
            date: new Date().toISOString(),
            read: false
          });
          writeMessages(messages.slice(0, 200));
        }

        if (sendBtn) {
          sendBtn.innerHTML = `<span>SENDING...</span>`;
          setTimeout(() => {
            sendBtn.innerHTML = `<span class="cta-dot"></span><span>MESSAGE SENT</span>`;
            if (successMsg) successMsg.classList.add('visible');
            showToast('Thank you! Your message has been received.');
            form.reset();
          }, 600);
        }
      });
    }

    if (copyBtn && emailText) {
      copyBtn.addEventListener('click', () => {
        const textToCopy = emailText.textContent.trim();
        navigator.clipboard.writeText(textToCopy).then(() => {
          const copyLabel = document.getElementById('copy-label');
          if (copyLabel) copyLabel.textContent = 'COPIED!';
          showToast('Email address copied to clipboard!');
          setTimeout(() => {
            if (copyLabel) copyLabel.textContent = 'COPY';
          }, 2000);
        }).catch(() => {
          showToast('Copied: ' + textToCopy);
        });
      });
    }
  }

  // --- 11. EDIT DETAILS MODAL SYSTEM ---
  function initEditModal() {
    const modal = document.getElementById('edit-modal');
    const openBtn = document.getElementById('open-edit-modal-btn');
    const closeBtn = document.getElementById('close-edit-modal-btn');
    const cancelBtn = document.getElementById('cancel-edit-btn');
    const saveBtn = document.getElementById('save-edit-btn');

    if (!modal) return;

    function populateModalFields() {
      const cfg = window.PORTFOLIO_CONFIG;
      setValue('edit-name', cfg.name);
      setValue('edit-email', cfg.email);
      setValue('edit-tagline', cfg.tagline);
      setValue('edit-headline', cfg.hero.headline);
      setValue('edit-subhead', cfg.hero.subhead);
      setValue('edit-location', cfg.location);
      setValue('edit-status', cfg.status);
    }

    function setValue(id, val) {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.value = val;
    }

    function getValue(id) {
      const el = document.getElementById(id);
      return el ? el.value.trim() : '';
    }

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        populateModalFields();
        modal.classList.add('active');
      });
    }

    function closeModal() {
      modal.classList.remove('active');
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const updated = {
          name: getValue('edit-name') || window.PORTFOLIO_CONFIG.name,
          email: getValue('edit-email') || window.PORTFOLIO_CONFIG.email,
          tagline: getValue('edit-tagline') || window.PORTFOLIO_CONFIG.tagline,
          location: getValue('edit-location') || window.PORTFOLIO_CONFIG.location,
          status: getValue('edit-status') || window.PORTFOLIO_CONFIG.status,
          hero: Object.assign({}, window.PORTFOLIO_CONFIG.hero, {
            headline: getValue('edit-headline') || window.PORTFOLIO_CONFIG.hero.headline,
            subhead: getValue('edit-subhead') || window.PORTFOLIO_CONFIG.hero.subhead
          })
        };

        saveOverrides(updated);

        renderContentFromConfig();
        closeModal();
        showToast('Portfolio details updated successfully!');
      });
    }
  }

  // --- 12. ADMIN CONTROL PANEL ---
  function initAdminPanel() {
    const modal = document.getElementById('admin-modal');
    const openBtn = document.getElementById('admin-toggle-btn');
    const closeBtn = document.getElementById('close-admin-modal-btn');
    const authModal = document.getElementById('admin-auth-modal');
    const passwordForm = document.getElementById('admin-auth-form');
    const passwordInput = document.getElementById('admin-password');
    const authError = document.getElementById('admin-auth-error');
    const closeAuthBtn = document.getElementById('close-admin-auth-btn');
    if (!modal || !openBtn || !closeBtn) return;

    applySavedResume();
    updateAdminMessageIndicators();
    renderAdminMessagesList();
    renderAdminProjectsList();

    function showTab(tab) {
      document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.adminTab === tab);
        btn.setAttribute('aria-selected', btn.dataset.adminTab === tab ? 'true' : 'false');
      });
      document.querySelectorAll('[data-admin-panel]').forEach((panel) => {
        panel.classList.toggle('active', panel.dataset.adminPanel === tab);
      });
      if (tab === 'projects') renderAdminProjectsList();
      if (tab === 'messages') renderAdminMessagesList();
      if (tab === 'resume') applySavedResume();
    }

    function openModal() {
      modal.classList.add('active');
      applySavedResume();
      renderAdminProjectsList();
      renderAdminMessagesList();
      updateAdminMessageIndicators();
    }

    function closeModal() {
      modal.classList.remove('active');
    }

    function openAuthModal() {
      if (!authModal || !passwordForm || !passwordInput) {
        const entered = window.prompt('Enter admin password:');
        if (entered === ADMIN_PASSWORD) {
          openModal();
        } else if (entered !== null) {
          showToast('Incorrect admin password.');
        }
        return;
      }

      passwordInput.value = '';
      if (authError) {
        authError.textContent = '';
        authError.classList.remove('visible');
      }
      authModal.classList.add('active');
      window.setTimeout(() => passwordInput.focus(), 80);
    }

    function closeAuthModal() {
      if (authModal) authModal.classList.remove('active');
    }

    function handlePasswordSubmit(e) {
      e.preventDefault();
      if (!passwordInput) return;

      if (passwordInput.value === ADMIN_PASSWORD) {
        closeAuthModal();
        openModal();
        return;
      }

      if (authError) {
        authError.textContent = 'Incorrect password. Please try again.';
        authError.classList.add('visible');
      }
      passwordInput.value = '';
      passwordInput.focus();
    }

    openBtn.addEventListener('click', openAuthModal);
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    if (closeAuthBtn) closeAuthBtn.addEventListener('click', closeAuthModal);
    if (passwordForm) passwordForm.addEventListener('submit', handlePasswordSubmit);
    if (authModal) {
      authModal.addEventListener('click', (e) => {
        if (e.target === authModal) closeAuthModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (authModal && authModal.classList.contains('active')) {
        closeAuthModal();
      } else if (modal.classList.contains('active')) {
        closeModal();
      }
    });

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => showTab(btn.dataset.adminTab));
    });

    const resumeFile = document.getElementById('admin-resume-file');
    const uploadBtn = document.getElementById('admin-resume-upload-btn');
    const resetResumeBtn = document.getElementById('admin-resume-reset-btn');

    if (uploadBtn && resumeFile) {
      uploadBtn.addEventListener('click', () => resumeFile.click());
    }

    if (resumeFile) {
      resumeFile.addEventListener('change', () => {
        const file = resumeFile.files && resumeFile.files[0];
        if (!file) return;

        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
          showToast('Please choose a PDF file.');
          resumeFile.value = '';
          return;
        }

        if (file.size > 3 * 1024 * 1024) {
          showToast('Please choose a PDF smaller than 3 MB.');
          resumeFile.value = '';
          return;
        }

        const reader = new FileReader();
        reader.onload = () => {
          try {
            localStorage.setItem(STORAGE_KEYS.resumeData, reader.result);
            localStorage.setItem(STORAGE_KEYS.resumeName, file.name);
            applySavedResume();
            showToast('Resume updated successfully!');
          } catch (err) {
            localStorage.removeItem(STORAGE_KEYS.resumeData);
            localStorage.removeItem(STORAGE_KEYS.resumeName);
            showToast('That PDF is too large for this browser.');
          }
          resumeFile.value = '';
        };
        reader.onerror = () => {
          showToast('Could not read that PDF file.');
          resumeFile.value = '';
        };
        reader.readAsDataURL(file);
      });
    }

    if (resetResumeBtn) {
      resetResumeBtn.addEventListener('click', () => {
        if (!window.confirm('Reset the resume to the default PDF?')) return;
        localStorage.removeItem(STORAGE_KEYS.resumeData);
        localStorage.removeItem(STORAGE_KEYS.resumeName);
        applySavedResume();
        showToast('Resume reset to the default PDF.');
      });
    }

    function renderAdminProjectsList() {
      const list = document.getElementById('admin-projects-list');
      const count = document.getElementById('admin-project-count');
      const projects = window.PORTFOLIO_CONFIG.projects || [];

      if (count) count.textContent = `${projects.length} PROJECT${projects.length === 1 ? '' : 'S'}`;
      if (!list) return;

      if (!projects.length) {
        list.innerHTML = '<p class="admin-empty">No projects yet. Use the form above to add one.</p>';
        return;
      }

      list.innerHTML = projects.map((project) => `
        <div class="admin-project-row">
          <div class="admin-project-info">
            <span class="admin-project-index">${escapeHtml(project.id)}</span>
            <div>
              <strong>${escapeHtml(project.title)}</strong>
              <span>${escapeHtml(project.category || 'Project')}</span>
            </div>
          </div>
          <button class="admin-mini-btn admin-remove-btn" type="button" data-remove-project="${escapeHtml(project.id)}">REMOVE</button>
        </div>
      `).join('');
    }

    function refreshProjectUI() {
      renderContentFromConfig();
      initMagneticElements();
      bindCursorInteractives();
      renderAdminProjectsList();
    }

    const projectForm = document.getElementById('admin-project-form');
    if (projectForm) {
      projectForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const getValue = (id) => {
          const el = document.getElementById(id);
          return el ? el.value.trim() : '';
        };

        const title = getValue('admin-project-title');
        const description = getValue('admin-project-desc');
        if (!title || !description) {
          showToast('Project title and description are required.');
          return;
        }

        const projects = (window.PORTFOLIO_CONFIG.projects || []).slice();
        const maxId = projects.reduce((max, project) => Math.max(max, parseInt(project.id, 10) || 0), 0);

        projects.push({
          id: String(maxId + 1).padStart(2, '0'),
          title,
          category: getValue('admin-project-category') || 'Project',
          description,
          tags: getValue('admin-project-tags').split(',').map((tag) => tag.trim()).filter(Boolean),
          metrics: getValue('admin-project-metric') || 'New Project',
          liveUrl: getValue('admin-project-explore') || '#',
          githubUrl: getValue('admin-project-source') || '#',
          color: getValue('admin-project-color') || '#FF3F6C'
        });

        saveOverrides({ projects });
        refreshProjectUI();
        projectForm.reset();
        const colorInput = document.getElementById('admin-project-color');
        if (colorInput) colorInput.value = '#FF3F6C';
        showToast('Project added successfully!');
      });
    }

    const projectsList = document.getElementById('admin-projects-list');
    if (projectsList) {
      projectsList.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('[data-remove-project]');
        if (!removeBtn) return;
        if (!window.confirm('Remove this project?')) return;

        const projectId = removeBtn.getAttribute('data-remove-project');
        const projects = (window.PORTFOLIO_CONFIG.projects || []).filter((project) => String(project.id) !== projectId);
        saveOverrides({ projects });
        refreshProjectUI();
        showToast('Project removed.');
      });
    }

    const messagesList = document.getElementById('admin-messages-list');
    if (messagesList) {
      messagesList.addEventListener('click', (e) => {
        const toggleBtn = e.target.closest('[data-toggle-message]');
        if (toggleBtn) {
          const messageId = toggleBtn.getAttribute('data-toggle-message');
          const messages = getStoredMessages().map((msg) => (
            String(msg.id) === messageId ? Object.assign({}, msg, { read: !msg.read }) : msg
          ));
          writeMessages(messages);
          return;
        }

        const deleteBtn = e.target.closest('[data-delete-message]');
        if (deleteBtn) {
          if (!window.confirm('Delete this message?')) return;
          const messageId = deleteBtn.getAttribute('data-delete-message');
          writeMessages(getStoredMessages().filter((msg) => String(msg.id) !== messageId));
        }
      });
    }

    const refreshMessagesBtn = document.getElementById('admin-refresh-messages-btn');
    if (refreshMessagesBtn) {
      refreshMessagesBtn.addEventListener('click', () => {
        renderAdminMessagesList();
        updateAdminMessageIndicators();
        showToast('Inbox refreshed.');
      });
    }

    const clearMessagesBtn = document.getElementById('admin-clear-messages-btn');
    if (clearMessagesBtn) {
      clearMessagesBtn.addEventListener('click', () => {
        if (!window.confirm('Delete all messages? This cannot be undone.')) return;
        writeMessages([]);
        showToast('All messages cleared.');
      });
    }

    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEYS.messages) {
        updateAdminMessageIndicators();
        renderAdminMessagesList();
      }
      if (e.key === STORAGE_KEYS.resumeData || e.key === STORAGE_KEYS.resumeName) {
        applySavedResume();
      }
      if (e.key === STORAGE_KEYS.config) {
        try {
          const saved = e.newValue ? JSON.parse(e.newValue) : {};
          window.PORTFOLIO_CONFIG = Object.assign({}, window.PORTFOLIO_CONFIG, saved);
          refreshProjectUI();
        } catch (err) {
          // Ignore malformed storage updates.
        }
      }
    });
  }

  // --- 13. LIVE CODING STATS FETCHER ---
  async function initLiveStatsFetcher() {
    const refetchBtn = document.getElementById('refetch-stats-btn');
    if (refetchBtn && !refetchBtn.dataset.bound) {
      refetchBtn.dataset.bound = 'true';
      refetchBtn.addEventListener('click', () => handleRefetchStats(refetchBtn));
    }

    await refetchCodingStats();
  }

  async function handleRefetchStats(btn) {
    if (!btn || btn.disabled) return;

    const label = btn.querySelector('span');
    btn.disabled = true;
    btn.classList.add('is-loading');
    if (label) label.textContent = 'FETCHING';

    try {
      const results = await refetchCodingStats();
      if (results.github && results.leetcode) {
        showToast('Coding stats refreshed successfully.');
      } else if (results.github || results.leetcode) {
        showToast('Stats partially refreshed. Some services were unavailable.');
      } else {
        showToast('Could not fetch live stats right now.');
      }
    } finally {
      btn.disabled = false;
      btn.classList.remove('is-loading');
      if (label) label.textContent = 'REFETCH';
    }
  }

  async function fetchLeetCodeStats() {
    const username = ((window.PORTFOLIO_CONFIG && window.PORTFOLIO_CONFIG.codingProfiles) || [])
      .find(p => p.id === 'leetcode')?.username || 'teja_gowthu';

    const endpoints = [
      {
        url: `https://alfa-leetcode-api.onrender.com/${username}/solved`,
        parse: d => ({ solved: d.solvedProblem, easy: d.easySolved, medium: d.mediumSolved, hard: d.hardSolved })
      },
      {
        url: `https://leetcode-api-faisalshohag.vercel.app/${username}`,
        parse: d => ({ solved: d.totalSolved, easy: d.easySolved, medium: d.mediumSolved, hard: d.hardSolved })
      },
      {
        url: `https://leetcode-api-pied.vercel.app/user/${username}`,
        parse: d => {
          const a = (d.submitStats && d.submitStats.acSubmissionNum) || [];
          const g = k => (a.find(x => x.difficulty === k) || {}).count;
          return { solved: g('All'), easy: g('Easy'), medium: g('Medium'), hard: g('Hard') };
        }
      }
    ];

    for (const ep of endpoints) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        const sep = ep.url.includes('?') ? '&' : '?';
        const res = await fetch(`${ep.url}${sep}_=${Date.now()}`, {
          signal: controller.signal,
          cache: 'no-store'
        });
        clearTimeout(timer);
        if (!res.ok) {
          console.log(`LeetCode endpoint returned ${res.status}: ${ep.url}`);
          continue;
        }
        const stats = ep.parse(await res.json());
        if (typeof stats.solved === 'number' && !isNaN(stats.solved)) {
          return stats;
        }
      } catch (e) {
        console.log(`LeetCode endpoint failed: ${ep.url}`, e);
      }
    }
    throw new Error('All LeetCode endpoints failed');
  }

  async function refetchCodingStats() {
    const results = { github: false, leetcode: false };

    // 1. Fetch GitHub Live Stats
    try {
      const ghRes = await fetch('https://api.github.com/users/gmsteja2006');
      if (ghRes.ok) {
        const ghData = await ghRes.json();
        const repos = ghData.public_repos;
        const ghMetricEl = document.getElementById('metric-github');
        const ghSubEl = document.getElementById('metric-sub-github');
        if (ghMetricEl && repos !== undefined) {
          animateValue(ghMetricEl, parseInt(ghMetricEl.textContent) || 0, repos, `${repos} Repos`);
        }
        if (ghSubEl && ghData.followers !== undefined) {
          ghSubEl.textContent = `${repos} Public Repos • ${ghData.followers} Followers`;
        }
        markLiveBadge('github');
        results.github = true;
      }
    } catch (e) {
      console.log('GitHub live sync using fallback baseline.');
    }

    // 2. Fetch LeetCode Live Stats
    try {
      const lcData = await fetchLeetCodeStats();
      const lcMetricEl = document.getElementById('metric-leetcode');
      const lcSubEl = document.getElementById('metric-sub-leetcode');
      if (lcMetricEl) {
        animateValue(lcMetricEl, parseInt(lcMetricEl.textContent) || 0, lcData.solved, `${lcData.solved} Solved`);
      }
      if (lcSubEl) {
        lcSubEl.textContent = `${lcData.hard} Hard • ${lcData.medium} Medium • ${lcData.easy} Easy`;
      }
      markLiveBadge('leetcode');
      results.leetcode = true;
    } catch (e) {
      console.log('LeetCode live sync using fallback baseline.', e);
    }

    // Mark verified platforms as live synced
    markLiveBadge('codechef');
    markLiveBadge('hackerrank');
    markLiveBadge('geeksforgeeks');

    return results;
  }

  function markLiveBadge(id) {
    const badge = document.getElementById(`live-badge-${id}`);
    if (badge) {
      badge.classList.add('is-synced');
    }
  }

  function animateValue(element, start, end, finalFormatted) {
    const duration = 1200;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (end - start) * ease);

      element.textContent = `${current} ${finalFormatted.replace(/^[0-9]+\s*/, '')}`;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = finalFormatted;
      }
    }

    requestAnimationFrame(update);
  }

  // --- 14. TOAST NOTIFICATION UTILITY ---
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 50);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3200);
  }

})();
