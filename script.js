/* -------------------------------------------------------------
 * script.js
 * Interactive scripts for Arastu Thakur's Data Science Portfolio
 * Includes: Counters, Project, Publication & Certificate Filters,
 *           and Precision Data Reticle Cursor
 * ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  root.classList.add('js');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionToggle = document.getElementById('motion-toggle');
  const motionUpdates = new EventTarget();
  let motionPaused = false;

  const motionAllowed = () => !motionPreference.matches && !motionPaused;

  function updateMotion() {
    root.classList.toggle('motion-paused', !motionAllowed());
    if (motionToggle) {
      const label = motionPaused ? 'Resume motion' : 'Pause motion';
      motionToggle.hidden = motionPreference.matches;
      motionToggle.setAttribute('aria-label', label);
      motionToggle.title = label;
    }
    motionUpdates.dispatchEvent(new Event('change'));
  }

  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      motionPaused = !motionPaused;
      updateMotion();
    });
    motionPreference.addEventListener('change', updateMotion);
    updateMotion();
  }

  function renderWithMotion(render) {
    let frame;
    const step = () => {
      render();
      frame = requestAnimationFrame(step);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (motionAllowed()) frame = requestAnimationFrame(step);
    };
    motionUpdates.addEventListener('change', update);
    update();
  }

  // --- HERO DATA SCIENCE STUDIO TABS & RE-RUN ---
  const studioTabs = document.querySelectorAll('[data-studio-tab]');
  const studioPanels = document.querySelectorAll('[data-studio-panel]');
  const studioRerunBtn = document.getElementById('studio-rerun-btn');
  const studioLogOutput = document.getElementById('studio-log-output');

  if (studioTabs.length && studioPanels.length) {
    const activateStudioTab = (tabName) => {
      studioTabs.forEach(t => {
        const isTarget = t.getAttribute('data-studio-tab') === tabName;
        t.classList.toggle('active', isTarget);
        t.setAttribute('aria-selected', String(isTarget));
        t.tabIndex = isTarget ? 0 : -1;
      });
      studioPanels.forEach(panel => {
        const selected = panel.dataset.studioPanel === tabName;
        panel.classList.toggle('active', selected);
        panel.hidden = !selected;
      });
    };

    studioTabs.forEach((tab, index) => {
      tab.addEventListener('keydown', event => {
        const lastIndex = studioTabs.length - 1;
        const destinations = {
          ArrowRight: index === lastIndex ? 0 : index + 1,
          ArrowLeft: index === 0 ? lastIndex : index - 1,
          Home: 0,
          End: lastIndex
        };
        const nextTab = studioTabs[destinations[event.key]];
        if (!nextTab) return;
        event.preventDefault();
        activateStudioTab(nextTab.dataset.studioTab);
        nextTab.focus();
      });
      tab.addEventListener('click', () => {
        activateStudioTab(tab.getAttribute('data-studio-tab'));
      });
    });

    if (studioRerunBtn && studioLogOutput) {
      studioRerunBtn.addEventListener('click', () => {
        activateStudioTab('pipeline');
        studioLogOutput.textContent = '>> Comparing defect embeddings with historical examples...';
        studioLogOutput.style.animation = 'none';
        void studioLogOutput.offsetWidth;
        studioLogOutput.style.animation = '';
        setTimeout(() => {
          studioLogOutput.textContent = '>> Tuning: 30 to 6 minutes (80% less time)';
        }, 520);
      });
    }
  }

  // --- MOBILE NAV TOGGLE ---
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const navLinksList = document.getElementById('nav-links');
  const navItems = document.querySelectorAll('.nav-item');

  if (mobileMenuBtn && navLinksList) {
    const setMenuOpen = (open) => {
      navLinksList.classList.toggle('mobile-active', open);
      mobileMenuBtn.setAttribute('aria-expanded', String(open));
      mobileMenuBtn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    };

    mobileMenuBtn.addEventListener('click', () => {
      setMenuOpen(mobileMenuBtn.getAttribute('aria-expanded') === 'false');
    });

    navItems.forEach(item => {
      item.addEventListener('click', () => {
        if (mobileMenuBtn.getAttribute('aria-expanded') !== 'true') return;
        setMenuOpen(false);
        document.querySelector(item.hash)?.focus({ preventScroll: true });
      });
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && mobileMenuBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        mobileMenuBtn.focus();
      }
    });
  }

  const metricsGrid = document.querySelector('.metrics-grid');
  if (metricsGrid && 'IntersectionObserver' in window) {
    const statNumbers = metricsGrid.querySelectorAll('.metric-number');
    const statsObserver = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      statsObserver.disconnect();
      if (!motionAllowed()) return;
      const start = performance.now();
      const tick = now => {
        const progress = motionAllowed() ? Math.min(1, (now - start) / 680) : 1;
        statNumbers.forEach(stat => {
          stat.textContent = Math.round(Number(stat.dataset.target) * progress);
        });
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.15 });
    statsObserver.observe(metricsGrid);
  }

  function setupCollection({ filters, cards, status, toggle, noun, limit, matches, attach }) {
    let activeFilter = filters[0];
    let expanded = false;
    let visible = [];

    function render() {
      const matching = cards.filter(card => matches(card, activeFilter));
      visible = expanded ? matching : matching.slice(0, limit);
      cards.forEach(card => { card.hidden = !visible.includes(card); });
      status.textContent = matching.length === 0
        ? `No ${noun} match your search.`
        : `Showing ${visible.length} of ${matching.length} ${matching.length === 1 ? noun.slice(0, -1) : noun}`;
      toggle.hidden = matching.length <= limit;
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? `Show fewer ${noun}` : `Show all ${matching.length} ${noun}`;
    }

    filters.forEach(button => {
      button.setAttribute('aria-pressed', String(button === activeFilter));
      button.addEventListener('click', () => {
        activeFilter = button;
        filters.forEach(filter => {
          filter.classList.toggle('active', filter === button);
          filter.setAttribute('aria-pressed', String(filter === button));
        });
        render();
      });
    });

    toggle.addEventListener('click', () => {
      expanded = !expanded;
      render();

      if (expanded) {
        const firstRevealed = visible[limit];
        firstRevealed.tabIndex = -1;
        firstRevealed.focus();
      } else {
        toggle.scrollIntoView({ block: 'nearest' });
      }
    });

    attach?.(render);
    render();
  }

  // Project topics can overlap. Match each topic as a separate token.
  const projectList = document.getElementById('projects-list-container');
  if (projectList) {
    setupCollection({
      filters: document.querySelectorAll('.project-filter-btn'),
      cards: Array.from(projectList.children),
      status: document.getElementById('project-status'),
      toggle: document.getElementById('project-toggle'),
      noun: 'projects',
      limit: 6,
      matches: (card, filter) => {
        const topic = filter.dataset.projFilter;
        return topic === 'all' || card.dataset.projCategory.split(' ').includes(topic);
      }
    });

    const waferCase = document.getElementById('wafer-retrieval');
    document.querySelector('a[href="#wafer-retrieval"]')?.addEventListener('click', () => {
      if (waferCase.hidden) document.querySelector('[data-proj-filter="all"]').click();
      waferCase.querySelector('details').open = true;
    });
  }

  // --- CERTIFICATIONS HUB RENDERING LOGIC (SIMPLIFIED CURRICULUM LEDGER) ---
  const certTabBtns = document.querySelectorAll('.cert-tab-btn');
  const certMainInfo = document.getElementById('cert-main-info');
  const certCoursesList = document.getElementById('cert-courses-list');

  const certificationsData = {
    'ibm-genai': {
      title: 'Generative AI Engineering with LLMs',
      issuer: 'IBM',
      completedDate: 'October 21, 2024',
      duration: '7 courses',
      courseCount: '7 courses',
      certificateUrl: 'https://www.coursera.org/account/accomplishments/specialization/NYLN4DFH49A2',
      description: 'Learners developed practical skills for AI and NLP engineer roles, including tokenization, data loaders, transformers, attention mechanisms, prompt engineering, GPT, BERT, PyTorch, Hugging Face Transformers, RAG applications, and LangChain document loaders.',
      skills: ['7 Courses', 'Generative AI Architectures', 'LLMs', 'Prompt Engineering', 'PyTorch', 'Hugging Face Transformers', 'RAG Applications', 'LangChain'],
      courseHighlights: [
        'Generative AI and LLMs: Architecture and Data Preparation',
        'Gen AI Foundational Models for NLP & Language Understanding',
        'Generative AI Language Modeling with Transformers',
        'Generative AI Engineering and Fine-Tuning Transformers',
        'Generative AI Advanced Fine-Tuning for LLMs',
        'Fundamentals of AI Agents Using RAG and LangChain',
        'Project: Generative AI Applications with RAG and LangChain'
      ],
    },
    'duke-mlops': {
      title: 'MLOps | Machine Learning Operations',
      issuer: 'Duke University',
      completedDate: 'October 20, 2024',
      duration: '4 courses',
      courseCount: '4 courses',
      certificateUrl: 'https://www.coursera.org/account/accomplishments/specialization/HK87TXCQG8ON',
      description: 'This specialization builds a strong foundation in Python fundamentals, MLOps principles, data management, and production deployment. It includes hands-on work with Amazon SageMaker, AWS, Azure, MLflow, and Hugging Face for end-to-end ML solutions, pipelines, APIs, and ONNX-based container exports.',
      skills: ['4 Courses', 'Python Essentials for MLOps', 'Amazon SageMaker', 'Azure ML', 'MLflow', 'Hugging Face', 'Production ML', 'ONNX'],
      courseHighlights: [
        'Python Essentials for MLOps',
        'DevOps, DataOps, MLOps',
        'MLOps Platforms: Amazon SageMaker and Azure ML',
        'MLOps Tools: MLflow and Hugging Face'
      ],
    },
    'packt-devops': {
      title: 'DevOps Complete Course',
      issuer: 'Packt Publishing',
      completedDate: 'October 21, 2024',
      duration: '4 courses',
      courseCount: '4 courses',
      certificateUrl: 'https://www.coursera.org/account/accomplishments/specialization/R7NAWDY144XA',
      description: 'This certificate focuses on core DevOps principles and modern software delivery, including Git and GitHub workflows, Maven and Jenkins automation, Docker and Kubernetes containerization, and infrastructure management with Ansible, Prometheus, and Grafana.',
      skills: ['4 Courses', 'Git and GitHub', 'Maven', 'Jenkins', 'Docker', 'Kubernetes', 'Ansible', 'Prometheus & Grafana'],
      courseHighlights: [
        'Foundations of DevOps and Git',
        'Advanced Git and GitHub Practices',
        'Build Automation and Continuous Integration',
        'Advanced DevOps Tools and Practices'
      ],
    }
  };

  function renderCertification(tabId) {
    const data = certificationsData[tabId];
    if (!data) return;

    // 1. Render Left Column (Specialization Summary)
    let skillsHtml = data.skills.map(s => `<span class="tag">${s}</span>`).join('');
    
    certMainInfo.innerHTML = `
      <div class="cert-badge-row">
        <span class="cert-logo">${data.issuer}</span>
        <span class="cert-verified">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
          Verified
        </span>
      </div>
      <div class="cert-title-desc">
        <h3>${data.title} Specialization</h3>
        <p>${data.description}</p>
        <div class="tech-tags">${skillsHtml}</div>
        ${data.courseHighlights ? `<div class="course-highlights">${data.courseHighlights.map(course => `<span class="tag">${course}</span>`).join('')}</div>` : ''}
      </div>
    `;

    // 2. Render Right Column (Verified Certificate Replica & Direct Verification)
    certCoursesList.innerHTML = `
      <div class="certificate-replica-frame" style="margin-top: 0;">
        <div class="replica-watermark">${data.issuer}</div>
        <div class="replica-org-logo">${data.issuer} &bull; Coursera</div>
        <div class="replica-cert-lbl">Verified Specialization Certificate</div>
        <div class="replica-name">Arastu Thakur</div>
        <div class="replica-spec">${data.title}</div>
        <div class="replica-footer">
          <span>Completed: ${data.completedDate}</span>
          <span class="replica-seal">OK</span>
          <span>${data.courseCount}</span>
        </div>
      </div>
      <div class="ledger-course-card" style="display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; margin-top: 0.75rem;">
        <div class="course-info">
          <span class="course-title">Official Credential Ledger</span>
          <span class="course-instructor">Issued ${data.completedDate} &bull; ${data.courseCount}</span>
        </div>
        <a href="${data.certificateUrl}" target="_blank" class="btn btn-primary btn-sm" style="border-radius: 6px; white-space: nowrap;">
          Verify Online
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
        </a>
      </div>
    `;
  }

  // Bind Tab clicks
  certTabBtns.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
    btn.addEventListener('click', () => {
      certTabBtns.forEach(tab => {
        tab.classList.toggle('active', tab === btn);
        tab.setAttribute('aria-pressed', String(tab === btn));
      });
      const activeTabId = btn.getAttribute('data-cert-tab');
      renderCertification(activeTabId);
    });
  });

  // Render Default on Startup
  if (certMainInfo && certCoursesList) {
    renderCertification('ibm-genai');
  }


  const searchInput = document.getElementById('pub-search');
  const sortSelect = document.getElementById('pub-sort');
  const pubListContainer = document.getElementById('pub-list-container');
  const pubCards = Array.from(document.querySelectorAll('.pub-card'));

  if (pubListContainer) {
    function sortPublications() {
      const byYear = sortSelect.value === 'year';
      pubCards.sort((first, second) => {
        const yearDifference = byYear ? Number(second.dataset.year) - Number(first.dataset.year) : 0;
        return yearDifference || Number(second.dataset.citations) - Number(first.dataset.citations);
      });
      pubListContainer.append(...pubCards);
    }

    function resetPublications() {
      searchInput.value = '';
      sortSelect.value = 'citations';
      sortPublications();
      document.querySelector('[data-filter="all"]').click();
    }

    sortPublications();
    setupCollection({
      filters: document.querySelectorAll('.filter-btn'),
      cards: pubCards,
      status: document.getElementById('publication-status'),
      toggle: document.getElementById('publication-toggle'),
      noun: 'publications',
      limit: 3,
      matches: (card, filter) => {
        const topic = filter.dataset.filter;
        const query = searchInput.value.trim().toLowerCase();
        return (topic === 'all' || topic === card.dataset.category) &&
          card.textContent.toLowerCase().includes(query);
      },
      attach: render => {
        searchInput.addEventListener('input', render);
        sortSelect.addEventListener('change', () => {
          sortPublications();
          render();
        });
        document.getElementById('publication-reset').addEventListener('click', () => {
          resetPublications();
          searchInput.focus();
        });
        document.querySelector('a[href="#mri-classification-paper"]').addEventListener('click', () => {
          if (document.getElementById('mri-classification-paper').hidden) resetPublications();
        });
      }
    });
  }

  // Update the reading progress and current chapter together.
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar) {
    const chapters = Array.from(document.querySelectorAll('main > .chapter'));
    const siteHeader = document.querySelector('.site-header');
    let pending = false;
    let currentChapter;

    function updateReadingPosition() {
      pending = false;
      const scrollRange = Math.max(1, root.scrollHeight - window.innerHeight);
      root.style.setProperty('--reading-progress', Math.max(0, Math.min(1, window.scrollY / scrollRange)));
      const readingLine = siteHeader.offsetHeight + 32;
      const current = chapters.findLast(chapter => chapter.getBoundingClientRect().top <= readingLine) || chapters[0];
      if (current === currentChapter) return;

      currentChapter = current;
      navItems.forEach(item => {
        const active = item.hash === '#' + current.id;
        item.classList.toggle('active', active);
        if (active) item.setAttribute('aria-current', 'location');
        else item.removeAttribute('aria-current');
      });
    }

    function scheduleReadingUpdate() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(updateReadingPosition);
    }

    window.addEventListener('scroll', scheduleReadingUpdate, { passive: true });
    window.addEventListener('resize', scheduleReadingUpdate);
    if ('ResizeObserver' in window) {
      new ResizeObserver(scheduleReadingUpdate).observe(document.querySelector('main'));
    }
    updateReadingPosition();
  }

  // --- RESUME MODAL CONTROLLER ---
  const resumeModal = document.getElementById('resume-download-modal');
  const openResumeModalBtn = document.getElementById('open-resume-modal-btn');
  const closeResumeModalBtn = document.getElementById('close-resume-modal-btn');

  if (resumeModal && openResumeModalBtn && closeResumeModalBtn) {
    const pageElements = document.querySelectorAll('.site-header, main, footer');

    function setResumeModal(open) {
      resumeModal.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      openResumeModalBtn.setAttribute('aria-expanded', String(open));
      pageElements.forEach(element => { element.inert = open; });
      (open ? closeResumeModalBtn : openResumeModalBtn).focus({ preventScroll: true });
    }

    openResumeModalBtn.addEventListener('click', () => setResumeModal(true));
    closeResumeModalBtn.addEventListener('click', () => setResumeModal(false));
    resumeModal.addEventListener('click', event => {
      if (event.target === resumeModal) setResumeModal(false);
    });

    resumeModal.addEventListener('keydown', event => {
      if (event.key === 'Escape') setResumeModal(false);
      if (event.key !== 'Tab') return;
      const focusable = resumeModal.querySelectorAll('button, a[href]');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  // --- TOAST NOTIFICATIONS & COPY TO CLIPBOARD ---
  let toastTimeout;
  const showToast = (message) => {
    let toast = document.getElementById('toast-notice');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast-notice';
      toast.className = 'toast-notice';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#56d364" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
      <span>${message}</span>
    `;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  };

  const copyButtons = document.querySelectorAll('[data-copy]');
  copyButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const textToCopy = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-label') || 'Text';
      try {
        await navigator.clipboard.writeText(textToCopy);
        showToast(`Copied ${label} to clipboard!`);
      } catch (err) {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast(`Copied ${label} to clipboard!`);
      }
    });
  });

  // --- PRECISION DATA RETICLE CURSOR ---
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (isFinePointer && !document.body.classList.contains("research-portfolio")) {
    const cursorDot = document.createElement('div');
    cursorDot.className = 'ds-cursor-dot cursor-hidden';
    cursorDot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursorDot);

    const cursorRing = document.createElement('div');
    cursorRing.className = 'ds-cursor-ring cursor-hidden';
    cursorRing.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursorRing);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let initialized = false;
    let activePulses = 0;
    const MAX_PULSES = 6;

    const spawnNodePulse = (x, y) => {
      if (!motionAllowed() || activePulses >= MAX_PULSES) return;
      activePulses++;
      const pulse = document.createElement('div');
      pulse.className = 'ds-click-pulse';
      pulse.setAttribute('aria-hidden', 'true');
      pulse.style.left = `${x}px`;
      pulse.style.top = `${y}px`;
      document.body.appendChild(pulse);
      setTimeout(() => {
        pulse.remove();
        activePulses = Math.max(0, activePulses - 1);
      }, 550);
    };

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!initialized) {
        ringX = mouseX;
        ringY = mouseY;
        initialized = true;
      }
      cursorDot.classList.remove('cursor-hidden');
      cursorRing.classList.remove('cursor-hidden');
    });

    document.addEventListener('mouseleave', () => {
      cursorDot.classList.add('cursor-hidden');
      cursorRing.classList.add('cursor-hidden');
    });

    document.addEventListener('mouseenter', () => {
      cursorDot.classList.remove('cursor-hidden');
      cursorRing.classList.remove('cursor-hidden');
    });

    document.addEventListener('mousedown', (e) => {
      document.body.classList.add('cursor-active');
      spawnNodePulse(e.clientX, e.clientY);
    });

    document.addEventListener('mouseup', () => {
      document.body.classList.remove('cursor-active');
    });

    document.addEventListener('mouseover', (e) => {
      const interactive = e.target.closest('a, button, .btn, .social-icon, .filter-btn, .project-filter-btn, .cert-tab-btn, .project-card, .pub-card, .copy-pill-btn, .metric-card, .resume-option-card, [role="button"]');
      const textInput = e.target.closest('input, textarea, select');

      if (textInput) {
        document.body.classList.add('cursor-text');
        document.body.classList.remove('cursor-hover');
      } else if (interactive) {
        document.body.classList.add('cursor-hover');
        document.body.classList.remove('cursor-text');
      } else {
        document.body.classList.remove('cursor-hover', 'cursor-text');
      }
    });

    const renderCursor = () => {
      if (initialized) {
        cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;
        cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
    };

    renderWithMotion(renderCursor);
  }

  // --- PUBLICATIONS CITATION BREAKDOWN BAR ---
  const scholarChartEl = document.getElementById('scholar-chart');
  if (scholarChartEl && pubCards.length) {
    const totals = { medical: 0, llm: 0, applied: 0 };
    const counts = { medical: 0, llm: 0, applied: 0 };
    pubCards.forEach(card => {
      const cat = card.getAttribute('data-category');
      const cites = parseInt(card.getAttribute('data-citations'), 10) || 0;
      if (cat in totals) {
        totals[cat] += cites;
        counts[cat] += 1;
      }
    });
    const grandTotal = totals.medical + totals.llm + totals.applied;
    if (grandTotal > 0) {
      const pct = (val) => ((val / grandTotal) * 100).toFixed(1);
      scholarChartEl.innerHTML = `
        <div class="scholar-domain-title">
          <span>Citations by topic</span>
          <span>${pubCards.length} indexed entries</span>
        </div>
        <div class="scholar-stacked-bar" role="img" aria-label="Citations distribution across Medical AI, language models, and other applied AI">
          <div class="scholar-seg medical" style="width: ${pct(totals.medical)}%" title="Medical AI: ${totals.medical} citations"></div>
          <div class="scholar-seg llm" style="width: ${pct(totals.llm)}%" title="Language models: ${totals.llm} citations"></div>
          <div class="scholar-seg applied" style="width: ${pct(totals.applied)}%" title="Other applied AI: ${totals.applied} citations"></div>
        </div>
        <div class="scholar-legend">
          <span class="scholar-legend-item"><span class="legend-dot medical"></span>Medical AI (${counts.medical} papers &bull; ${totals.medical} cites)</span>
          <span class="scholar-legend-item"><span class="legend-dot llm"></span>Language models (${counts.llm} paper &bull; ${totals.llm} cites)</span>
          <span class="scholar-legend-item"><span class="legend-dot applied"></span>Other applied AI (${counts.applied} papers &bull; ${totals.applied} cites)</span>
        </div>
      `;
    }
  }

  // Older browsers use the same readable reveal with an intersection observer.
  if ('IntersectionObserver' in window && !CSS.supports('animation-timeline: view()')) {
    const revealTargets = document.querySelectorAll('.reveal');
    if (revealTargets.length) {
      root.classList.add('reveal-ready');
      const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.08 });
      revealTargets.forEach(element => revealObserver.observe(element));
    }
  }

  // --- CARD SPOTLIGHT TRACKING ---
  if (isFinePointer) {
    document.addEventListener('mousemove', (e) => {
      if (!motionAllowed()) return;
      const card = e.target.closest('.glass');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    }, { passive: true });
  }

});


