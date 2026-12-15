/* -------------------------------------------------------------
 * script.js
 * Interactive scripts for Arastu Thakur's Data Science Portfolio
 * Includes: Typewriter, Counters, Project, Pub & Cert Filters,
 *           and Precision Data Reticle Cursor
 * ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('js-anim');

  // --- SCROLL PROGRESS BAR ---
  const scrollProgress = document.getElementById('scroll-progress');
  if (scrollProgress) {
    const updateScrollProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      scrollProgress.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    updateScrollProgress();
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
        t.setAttribute('aria-selected', isTarget ? 'true' : 'false');
      });
      studioPanels.forEach(p => {
        p.classList.toggle('active', p.getAttribute('data-studio-panel') === tabName);
      });
    };

    studioTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        activateStudioTab(tab.getAttribute('data-studio-tab'));
      });
    });

    if (studioRerunBtn && studioLogOutput) {
      studioRerunBtn.addEventListener('click', () => {
        activateStudioTab('pipeline');
        studioLogOutput.textContent = '>> Running DefectViT & VAEAnomaly benchmark on intel_defect_prod...';
        studioLogOutput.style.animation = 'none';
        void studioLogOutput.offsetWidth;
        studioLogOutput.style.animation = '';
        setTimeout(() => {
          studioLogOutput.textContent = '>> Acc: 96.0% (~94% val) | Inference: 172m → 6m [PROD]';
        }, 520);
      });
    }
  }

  // --- MOBILE NAV TOGGLE ---
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const navLinksList = document.getElementById('nav-links');
  const navItems = document.querySelectorAll('.nav-item');

  if (mobileMenuBtn && navLinksList) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinksList.classList.toggle('mobile-active');
      mobileMenuBtn.classList.toggle('active');
    });

    // Close mobile menu when a link is clicked
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        navLinksList.classList.remove('mobile-active');
        mobileMenuBtn.classList.remove('active');
      });
    });
  }


  // --- TYPEWRITER EFFECT ---
  const typewriterText = document.getElementById('typewriter-text');
  const phrases = [
    'Data Scientist & AI/ML Engineer at Intel',
    '15+ Production DL Models (VAEs & ViTs)',
    'Apache Airflow ETL & MLOps Pipelines',
    '15 Publications | 750+ Citations'
  ];
  let phraseIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typeSpeed = 100;

  function type() {
    const currentPhrase = phrases[phraseIdx];
    
    if (isDeleting) {
      typewriterText.textContent = currentPhrase.substring(0, charIdx - 1);
      charIdx--;
      typeSpeed = 40;
    } else {
      typewriterText.textContent = currentPhrase.substring(0, charIdx + 1);
      charIdx++;
      typeSpeed = 100;
    }

    if (!isDeleting && charIdx === currentPhrase.length) {
      typeSpeed = 2000;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      typeSpeed = 400;
    }

    setTimeout(type, typeSpeed);
  }

  if (typewriterText) {
    type();
  }


  // --- ANIMATED COUNTERS FOR STATS ---
  const statNumbers = document.querySelectorAll('.metric-number');
  const statsSection = document.getElementById('about');

  const animateStats = () => {
    statNumbers.forEach(stat => {
      const target = +stat.getAttribute('data-target');
      const speed = target / 40; 
      
      const updateCount = () => {
        const current = +stat.innerText;
        if (current < target) {
          stat.innerText = Math.ceil(current + speed);
          setTimeout(updateCount, 25);
        } else {
          stat.innerText = target;
        }
      };
      
      updateCount();
    });
  };

  if (statsSection) {
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateStats();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    observer.observe(statsSection);
  }


  // --- PROJECT FILTER LOGIC ---
  const projFilterBtns = document.querySelectorAll('.project-filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  function filterProjects(activeFilter) {
    projectCards.forEach(card => {
      const category = card.getAttribute('data-proj-category');
      
      if (activeFilter === 'all' || category === activeFilter) {
        card.style.display = 'flex';
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, 10);
      } else {
        card.style.opacity = '0';
        card.style.transform = 'translateY(10px)';
        setTimeout(() => {
          card.style.display = 'none';
        }, 250);
      }
    });
  }

  projFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      projFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const activeFilter = btn.getAttribute('data-proj-filter');
      filterProjects(activeFilter);
    });
  });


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
      certificateUrl: 'https://coursera.org/verify/specialization/NYLN4DFH49A2',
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
      certificateUrl: 'https://coursera.org/verify/specialization/HK87TXCQG8ON',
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
      certificateUrl: 'https://coursera.org/verify/specialization/R7NAWDY144XA',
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
    btn.addEventListener('click', () => {
      certTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const activeTabId = btn.getAttribute('data-cert-tab');
      renderCertification(activeTabId);
    });
  });

  // Render Default on Startup
  if (certMainInfo && certCoursesList) {
    renderCertification('ibm-genai');
  }


  // --- SEARCH, SORT, AND FILTER FOR PUBLICATIONS ---
  const searchInput = document.getElementById('pub-search');
  const sortSelect = document.getElementById('pub-sort');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const pubListContainer = document.getElementById('pub-list-container');
  const pubCards = Array.from(document.querySelectorAll('.pub-card'));

  function filterAndSortPublications() {
    const query = searchInput.value.toLowerCase().trim();
    const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
    const sortKey = sortSelect.value;

    // 1. Sort the array of cards in-memory
    pubCards.sort((a, b) => {
      if (sortKey === 'citations') {
        const citationsA = parseInt(a.getAttribute('data-citations')) || 0;
        const citationsB = parseInt(b.getAttribute('data-citations')) || 0;
        return citationsB - citationsA; // Descending citations
      } else {
        const yearA = parseInt(a.getAttribute('data-year')) || 0;
        const yearB = parseInt(b.getAttribute('data-year')) || 0;
        
        if (yearA !== yearB) {
          return yearB - yearA; // Descending year
        }
        // Sub-sort by citations if years match
        const citationsA = parseInt(a.getAttribute('data-citations')) || 0;
        const citationsB = parseInt(b.getAttribute('data-citations')) || 0;
        return citationsB - citationsA;
      }
    });

    // 2. Append sorted elements back to DOM and toggle visibility
    pubCards.forEach(card => {
      pubListContainer.appendChild(card); // Re-orders DOM node

      const title = card.querySelector('.pub-title').textContent.toLowerCase();
      const authors = card.querySelector('.pub-authors').textContent.toLowerCase();
      const details = card.querySelector('.pub-details').textContent.toLowerCase();
      const venue = card.querySelector('.pub-venue').textContent.toLowerCase();
      const category = card.getAttribute('data-category');

      const matchesSearch = title.includes(query) || authors.includes(query) || details.includes(query) || venue.includes(query);
      const matchesCategory = activeFilter === 'all' || category === activeFilter;

      if (matchesSearch && matchesCategory) {
        card.style.display = 'block';
        setTimeout(() => {
          card.style.opacity = '1';
        }, 10);
      } else {
        card.style.display = 'none';
        card.style.opacity = '0';
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', filterAndSortPublications);
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', filterAndSortPublications);
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterAndSortPublications();
    });
  });


  // --- SMOOTH SCROLL FOR NAV LINKS ---
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = item.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        window.scrollTo({
          top: targetSection.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });


  // --- SCROLLSPY NAV ACTIVE LINKS ---
  const sections = document.querySelectorAll('section');
  
  function scrollspy() {
    let scrollPos = window.scrollY || document.documentElement.scrollTop || 0;
    
    sections.forEach(section => {
      if (scrollPos >= section.offsetTop - 200 && scrollPos < section.offsetTop + section.offsetHeight - 200) {
        const currentId = section.getAttribute('id');
        navItems.forEach(item => {
          item.classList.remove('active');
          if (item.getAttribute('href') === `#${currentId}`) {
            item.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', scrollspy);

  // Trigger initial sort (by Citations by default)
  if (pubListContainer) {
    filterAndSortPublications();
  }

  // --- RESUME MODAL CONTROLLER ---
  const resumeModal = document.getElementById('resume-download-modal');
  const openResumeModalBtn = document.getElementById('open-resume-modal-btn');
  const closeResumeModalBtn = document.getElementById('close-resume-modal-btn');

  function openResumeModal() {
    if (!resumeModal) return;
    resumeModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (openResumeModalBtn) openResumeModalBtn.setAttribute('aria-expanded', 'true');
  }

  function closeResumeModal() {
    if (!resumeModal) return;
    resumeModal.classList.remove('open');
    document.body.style.overflow = '';
    if (openResumeModalBtn) openResumeModalBtn.setAttribute('aria-expanded', 'false');
  }

  if (openResumeModalBtn) {
    openResumeModalBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openResumeModal();
    });
  }

  if (closeResumeModalBtn) {
    closeResumeModalBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeResumeModal();
    });
  }

  if (resumeModal) {
    // Close when clicking backdrop
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) {
        closeResumeModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && resumeModal && resumeModal.classList.contains('open')) {
      closeResumeModal();
    }
  });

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
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isFinePointer && !prefersReducedMotion) {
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
      if (activePulses >= MAX_PULSES) return;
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
      requestAnimationFrame(renderCursor);
    };

    requestAnimationFrame(renderCursor);
  }

  // --- PUBLICATIONS CITATION BREAKDOWN BAR ---
  const scholarChartEl = document.getElementById('scholar-chart');
  if (scholarChartEl && pubCards.length) {
    const totals = { medical: 0, llm: 0, security: 0 };
    const counts = { medical: 0, llm: 0, security: 0 };
    pubCards.forEach(card => {
      const cat = card.getAttribute('data-category');
      const cites = parseInt(card.getAttribute('data-citations'), 10) || 0;
      if (cat in totals) {
        totals[cat] += cites;
        counts[cat] += 1;
      }
    });
    const grandTotal = totals.medical + totals.llm + totals.security;
    if (grandTotal > 0) {
      const pct = (val) => ((val / grandTotal) * 100).toFixed(1);
      scholarChartEl.innerHTML = `
        <div class="scholar-domain-title">
          <span>Citation Distribution by Research Domain</span>
          <span>${pubCards.length} Indexed Entries</span>
        </div>
        <div class="scholar-stacked-bar" role="img" aria-label="Citations distribution across Medical AI, LLMs, and Security/Systems">
          <div class="scholar-seg medical" style="width: ${pct(totals.medical)}%" title="Medical AI: ${totals.medical} citations"></div>
          <div class="scholar-seg llm" style="width: ${pct(totals.llm)}%" title="LLMs & GenAI: ${totals.llm} citations"></div>
          <div class="scholar-seg security" style="width: ${pct(totals.security)}%" title="Security & Systems: ${totals.security} citations"></div>
        </div>
        <div class="scholar-legend">
          <span class="scholar-legend-item"><span class="legend-dot medical"></span>Medical AI (${counts.medical} papers &bull; ${totals.medical} cites)</span>
          <span class="scholar-legend-item"><span class="legend-dot llm"></span>LLMs &amp; GenAI (${counts.llm} paper &bull; ${totals.llm} cites)</span>
          <span class="scholar-legend-item"><span class="legend-dot security"></span>Security &amp; Edge AI (${counts.security} papers &bull; ${totals.security} cites)</span>
        </div>
      `;
    }
  }

  // --- SCROLL-TRIGGERED SKILL BARS & REVEAL ANIMATIONS ---
  const skillFills = document.querySelectorAll('.skill-bar-fill');
  if (skillFills.length) {
    skillFills.forEach(bar => {
      const target = bar.style.width || '0%';
      bar.setAttribute('data-target-width', target);
      bar.style.width = '0%';
    });
    const skillsSection = document.getElementById('skills');
    if (skillsSection) {
      const skillObs = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            skillFills.forEach((bar, idx) => {
              setTimeout(() => {
                bar.style.width = bar.getAttribute('data-target-width');
              }, idx * 45);
            });
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      skillObs.observe(skillsSection);
    }
  }

  const revealTargets = document.querySelectorAll(
    '.metric-card, .about-bio, .about-academic, .timeline-item, .project-card, .skills-card, .resume-hub-card, .contact-info-panel, .contact-form-panel'
  );
  if (revealTargets.length && !prefersReducedMotion) {
    revealTargets.forEach(el => el.classList.add('reveal-item'));
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach(el => revealObs.observe(el));
  }

  // --- CARD SPOTLIGHT TRACKING ---
  if (isFinePointer && !prefersReducedMotion) {
    document.addEventListener('mousemove', (e) => {
      const card = e.target.closest('.glass');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    }, { passive: true });
  }

  // --- NEURAL DATA MESH BACKGROUND CANVAS ---
  const neuralCanvas = document.getElementById('neural-bg');
  if (neuralCanvas && !prefersReducedMotion) {
    const ctx = neuralCanvas.getContext('2d');
    if (ctx) {
      let width = 0;
      let height = 0;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pointer = { x: -9999, y: -9999 };
      let nodes = [];

      const initNodes = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        neuralCanvas.width = width * dpr;
        neuralCanvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = width < 768 ? 22 : 44;
        nodes = Array.from({ length: count }, (_, idx) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: (idx % 3 === 0) ? 2.1 : 1.4,
          hue: idx % 2 === 0 ? '121, 192, 255' : '210, 166, 255'
        }));
      };

      initNodes();
      window.addEventListener('resize', initNodes, { passive: true });

      if (isFinePointer) {
        window.addEventListener('mousemove', (e) => {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
        }, { passive: true });
        document.addEventListener('mouseleave', () => {
          pointer.x = -9999;
          pointer.y = -9999;
        });
      }

      const drawMesh = () => {
        if (!document.hidden) {
          ctx.clearRect(0, 0, width, height);
          const maxDist = width < 768 ? 115 : 145;

          for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            n.x += n.vx;
            n.y += n.vy;

            if (n.x < 0 || n.x > width) n.vx *= -1;
            if (n.y < 0 || n.y > height) n.vy *= -1;

            const pdx = pointer.x - n.x;
            const pdy = pointer.y - n.y;
            const pdist = Math.hypot(pdx, pdy);
            if (pdist < 160 && pdist > 0) {
              n.x -= (pdx / pdist) * 0.25;
              n.y -= (pdy / pdist) * 0.25;
            }

            for (let j = i + 1; j < nodes.length; j++) {
              const m = nodes[j];
              const dx = n.x - m.x;
              const dy = n.y - m.y;
              const dist = Math.hypot(dx, dy);
              if (dist < maxDist) {
                const alpha = (1 - dist / maxDist) * 0.18;
                ctx.strokeStyle = `rgba(121, 192, 255, ${alpha.toFixed(3)})`;
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(n.x, n.y);
                ctx.lineTo(m.x, m.y);
                ctx.stroke();
              }
            }

            if (pdist < 180) {
              const pAlpha = (1 - pdist / 180) * 0.35;
              ctx.strokeStyle = `rgba(210, 166, 255, ${pAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.stroke();
            }

            ctx.fillStyle = `rgba(${n.hue}, 0.55)`;
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        requestAnimationFrame(drawMesh);
      };

      requestAnimationFrame(drawMesh);
    }
  }

});


