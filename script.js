/**
 * CODE & MOOD (코드앤무드) — High-End Studio Interactive Controller
 * Dynamic GNB & LNB Router, Works Filter, Real-time Estimate Engine & Modern Dialog Modal
 */

document.addEventListener('DOMContentLoaded', () => {
  initStudioRouter();
  initWorksFilter();
  initEstimateCalculator();
  initModernInquiryDialog();
  initHeaderInteractions();
  initReveal();
  initCounters();
});

/* ==========================================================================
   1. GNB & LNB DYNAMIC ROUTER
   ========================================================================== */
const PAGE_MAP = {
  home: {
    title: '홈',
    tabs: [
      { name: '개요', target: 'top' },
      { name: '대표 프로젝트', target: 'sec-works-preview' }
    ]
  },
  about: {
    title: '소개 · 역량',
    tabs: [
      { name: '프로필', target: 'sec-profile' },
      { name: '기술 스택', target: 'sec-skills' },
      { name: '개발 원칙', target: 'sec-principles' },
      { name: '고객 관리', target: 'sec-care' },
      { name: '경력 · 교육', target: 'sec-timeline' }
    ]
  },
  services: {
    title: '작업 분야',
    tabs: [
      { name: '소개팅 · 데이팅 앱', target: 'sec-srv-dating' },
      { name: '살롱 · 소모임', target: 'sec-srv-community' },
      { name: '사주 · 심리 AI', target: 'sec-srv-ai' },
      { name: 'B2B 웹 · 자동화', target: 'sec-srv-b2b' }
    ]
  },
  portfolio: {
    title: '포트폴리오',
    tabs: [
      { name: '전체', filter: 'all' },
      { name: '모바일 앱', filter: 'mobile' },
      { name: 'B2B 웹 · 자동화', filter: 'b2b' },
      { name: 'AI · 데이터', filter: 'ai' }
    ]
  },
  estimate: {
    title: '견적 · 문의',
    tabs: [
      { name: '견적 시뮬레이터', target: 'top' },
      { name: '상담 신청', action: 'openModal' }
    ]
  }
};

let currentPage = 'home';

function initStudioRouter() {
  const gnbBtns = document.querySelectorAll('#gnbList .nav-item');
  const pageViews = document.querySelectorAll('.page-view');
  const lnbTitle = document.getElementById('lnbCurrentTitle');
  const lnbGroup = document.getElementById('lnbTabsGroup');

  window.navigateTo = function(pageId, subTarget = null) {
    if (!PAGE_MAP[pageId]) pageId = 'home';
    currentPage = pageId;

    // 1. Update GNB Active State
    gnbBtns.forEach(btn => {
      if (btn.dataset.page === pageId) {
        btn.classList.add('active');
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.classList.remove('active');
        btn.removeAttribute('aria-current');
      }
    });

    // 2. Switch Active Page View
    pageViews.forEach(view => {
      if (view.id === `view-${pageId}`) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });

    // 3. Update LNB Title
    if (lnbTitle) {
      lnbTitle.textContent = PAGE_MAP[pageId].title;
    }

    // 4. Render Dynamic LNB Pills for this page
    if (lnbGroup) {
      lnbGroup.innerHTML = '';
      const tabs = PAGE_MAP[pageId].tabs || [];

      tabs.forEach((tab, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `lnb-tab-btn ${index === 0 ? 'active' : ''}`;
        btn.textContent = tab.name;

        btn.addEventListener('click', () => {
          lnbGroup.querySelectorAll('.lnb-tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');

          if (tab.action === 'openModal') {
            openInquiryModal();
            return;
          }

          if (tab.filter) {
            applyPortfolioFilter(tab.filter);
            return;
          }

          if (tab.target === 'top') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else if (tab.target) {
            const el = document.getElementById(tab.target);
            if (el) {
              const yOffset = -140; // Header 74 + LNB 52 + padding
              const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
              window.scrollTo({ top: y, behavior: 'smooth' });
            }
          }
        });

        lnbGroup.appendChild(btn);
      });
    }

    // 5. Handle initial subTarget if supplied
    if (subTarget) {
      setTimeout(() => {
        const el = document.getElementById(subTarget);
        if (el) {
          const yOffset = -140;
          const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 50);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // 6. Update URL Hash
    history.pushState(null, '', `#${pageId}`);
  };

  // Listen to browser hash changes (back/forward buttons)
  window.addEventListener('hashchange', () => {
    const rawHash = location.hash.replace('#', '').trim();
    if (rawHash && PAGE_MAP[rawHash]) {
      window.navigateTo(rawHash);
    }
  });

  // Check initial hash on load
  const initialHash = location.hash.replace('#', '').trim();
  if (initialHash && PAGE_MAP[initialHash]) {
    window.navigateTo(initialHash);
  } else {
    window.navigateTo('home');
  }
}

/* ==========================================================================
   2. SELECTED WORKS FILTER SYSTEM
   ========================================================================== */
function applyPortfolioFilter(filter) {
  const cards = document.querySelectorAll('#view-portfolio .showcase-card');
  const filterPills = document.querySelectorAll('#worksFilterPills .filter-pill');

  filterPills.forEach(p => {
    if (p.dataset.filter === filter) p.classList.add('active');
    else p.classList.remove('active');
  });

  cards.forEach(card => {
    if (filter === 'all' || card.dataset.category === filter) {
      card.style.display = '';
      card.style.opacity = '1';
    } else {
      card.style.display = 'none';
      card.style.opacity = '0';
    }
  });
}

function initWorksFilter() {
  const filterPills = document.querySelectorAll('#worksFilterPills .filter-pill');

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.filter;
      applyPortfolioFilter(filter);
    });
  });
}

/* ==========================================================================
   3. REAL-TIME ESTIMATE ENGINE
   ========================================================================== */
function initEstimateCalculator() {
  const form = document.getElementById('estimateForm');
  const resPrice = document.getElementById('resPrice');
  const resDuration = document.getElementById('resDuration');
  const applyBtn = document.getElementById('applyEstimateBtn');

  if (!form) return;

  const BASE_PRICES = {
    dating: 3800000,
    community: 3400000,
    b2bweb: 2600000,
    ai: 3200000
  };

  const SCALE_FACTORS = {
    mvp: { mult: 1.0, weeks: '약 4주 ~ 5주' },
    standard: { mult: 1.45, weeks: '약 6주 ~ 8주' },
    enterprise: { mult: 2.1, weeks: '약 10주 ~ 14주' }
  };

  const OPTION_PRICES = {
    bulk_mailer: 700000,
    seo: 600000,
    pass: 500000,
    ai_vision: 800000,
    care: 400000
  };

  function compute() {
    const pType = form.querySelector('input[name="pType"]:checked')?.value || 'dating';
    const pScale = form.querySelector('input[name="pScale"]:checked')?.value || 'mvp';

    const base = BASE_PRICES[pType] || 3800000;
    const scale = SCALE_FACTORS[pScale] || { mult: 1.0, weeks: '약 4주 ~ 5주' };

    let total = Math.round(base * scale.mult);

    const checkedOpts = form.querySelectorAll('input[name="opt"]:checked');
    checkedOpts.forEach(opt => {
      total += OPTION_PRICES[opt.value] || 0;
    });

    if (resPrice) {
      resPrice.textContent = total.toLocaleString('ko-KR');
    }
    if (resDuration) {
      resDuration.textContent = scale.weeks;
    }
  }

  form.addEventListener('change', compute);
  compute();

  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      const pType = form.querySelector('input[name="pType"]:checked')?.value || 'dating';
      const select = document.getElementById('cType');
      const desc = document.getElementById('cDesc');

      if (select) {
        if (pType === 'dating') select.value = 'dating';
        else if (pType === 'community') select.value = 'community';
        else if (pType === 'b2bweb') select.value = 'b2bweb';
        else if (pType === 'ai') select.value = 'ai';
      }

      if (desc && resDuration && resPrice) {
        desc.value = `[견적 시뮬레이터 연동 의뢰]\n• 예상 기간: ${resDuration.textContent}\n• 예상 견적: ₩${resPrice.textContent} (VAT 별도)\n• 상세 요구사항 및 일정 협의 희망합니다.`;
      }

      openInquiryModal();
    });
  }
}

/* ==========================================================================
   4. MODERN WEB GUIDANCE COMPLIANT MODAL DIALOG
   ========================================================================== */
function openInquiryModal() {
  const dialog = document.getElementById('inquiryDialog');
  if (dialog && typeof dialog.showModal === 'function') {
    dialog.showModal();
  }
}

function closeInquiryModal() {
  const dialog = document.getElementById('inquiryDialog');
  if (dialog) {
    dialog.close();
  }
}

function initModernInquiryDialog() {
  const dialog = document.getElementById('inquiryDialog');
  const headerBtn = document.getElementById('headerInquiryBtn');
  const form = document.getElementById('inquiryForm');
  const toast = document.getElementById('toastNotice');
  const toastMsg = document.getElementById('toastMessage');

  if (headerBtn) {
    headerBtn.addEventListener('click', openInquiryModal);
  }

  const ctaBtn = document.getElementById('ctaInquiryBtn');
  if (ctaBtn) {
    ctaBtn.addEventListener('click', openInquiryModal);
  }

  if (dialog) {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });

    // Light-dismissal fallback for backdrop click
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isContent = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!isContent) {
          dialog.close();
        }
      });
    }
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('cName')?.value || '').trim();
      const phone = (document.getElementById('cPhone')?.value || '').trim();
      const email = (document.getElementById('cEmail')?.value || '').trim();
      const typeSel = document.getElementById('cType');
      const typeText = typeSel ? typeSel.options[typeSel.selectedIndex].text : '';
      const desc = (document.getElementById('cDesc')?.value || '').trim();

      if (!name || !phone) {
        return;
      }

      // Build a real mailto so the message is actually sent via the user's mail client.
      const subject = `[프로젝트 문의] ${name} · ${typeText}`;
      const bodyLines = [
        `성함 / 회사명: ${name}`,
        `연락처: ${phone}`,
        `이메일: ${email}`,
        `분야: ${typeText}`,
        '',
        '요청 내용:',
        desc
      ];
      const mailto = `mailto:contact@codeandmood.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

      closeInquiryModal();
      form.reset();
      window.location.href = mailto;

      if (toast && toastMsg) {
        toastMsg.textContent = '메일 앱을 열었습니다. 전송하시면 접수됩니다.';
        toast.classList.add('show');
        setTimeout(() => {
          toast.classList.remove('show');
        }, 4000);
      }
    });
  }
}

/* ==========================================================================
   5. HEADER & MOBILE DRAWER HELPERS
   ========================================================================== */
function closeMobileMenu() {
  const drawer = document.getElementById('mobileDrawer');
  if (drawer) {
    drawer.classList.remove('active');
  }
}

function initHeaderInteractions() {
  const header = document.getElementById('siteHeader');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');

  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  if (mobileBtn && drawer) {
    mobileBtn.addEventListener('click', () => {
      drawer.classList.toggle('active');
    });
  }
}

/* ==========================================================================
   6. SCROLL REVEAL + NUMBER COUNTERS (reduced-motion aware)
   ========================================================================== */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => io.observe(el));
}

function initCounters() {
  const nums = document.querySelectorAll('.stat-num[data-count]');
  if (!nums.length) return;

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const render = (el, val) => {
    const suffix = el.dataset.suffix || '';
    el.innerHTML = `${val.toLocaleString('ko-KR')}<span class="suffix">${suffix}</span>`;
  };

  if (reduce || !('IntersectionObserver' in window)) {
    nums.forEach(el => render(el, parseInt(el.dataset.count, 10) || 0));
    return;
  }

  const animate = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const dur = 1100;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      render(el, Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  nums.forEach(el => io.observe(el));
}
