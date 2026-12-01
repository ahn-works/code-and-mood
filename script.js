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
});

/* ==========================================================================
   1. GNB & LNB DYNAMIC ROUTER
   ========================================================================== */
const PAGE_MAP = {
  home: {
    title: '홈 (Overview & Highlights)',
    tabs: [
      { name: '전체 하이라이트', target: 'top' },
      { name: '2대 플래그십 (데이팅 & 드림테크)', target: 'sec-works-preview' }
    ]
  },
  about: {
    title: '회사소개 (대표 안심향 & 4대 원칙)',
    tabs: [
      { name: '안심향 대표 프로필', target: 'sec-profile' },
      { name: '4대 개발 책임 원칙', target: 'sec-principles' },
      { name: '365일 고객 케어 시스템', target: 'sec-care' },
      { name: '실무 경력 & SeSAC AI', target: 'sec-timeline' }
    ]
  },
  services: {
    title: '사업 영역 (4대 핵심 분야)',
    tabs: [
      { name: '01. 소개팅 & 데이팅 앱', target: 'sec-srv-dating' },
      { name: '02. 취향 살롱 커뮤니티', target: 'sec-srv-community' },
      { name: '03. 사주·심리 AI 모델', target: 'sec-srv-ai' },
      { name: '04. B2B 웹 & 200+ 메일 자동화', target: 'sec-srv-b2b' }
    ]
  },
  portfolio: {
    title: '실제 포트폴리오 (Verified Works)',
    tabs: [
      { name: '전체 프로젝트 (04)', filter: 'all' },
      { name: '모바일 데이팅 앱 (Flutter)', filter: 'mobile' },
      { name: 'B2B 웹 & 200+ 메일 자동화', filter: 'b2b' },
      { name: 'AI & 공공데이터 OpenAPI', filter: 'ai' }
    ]
  },
  estimate: {
    title: '실시간 견적 & 의뢰 (Estimate)',
    tabs: [
      { name: '견적 시뮬레이터', target: 'top' },
      { name: '1:1 프로젝트 상담 신청', action: 'openModal' }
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
      } else {
        btn.classList.remove('active');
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
      const name = document.getElementById('cName').value.trim();
      const phone = document.getElementById('cPhone').value.trim();

      if (!name || !phone) {
        alert('성함과 연락처를 입력해주세요.');
        return;
      }

      closeInquiryModal();
      form.reset();

      if (toast && toastMsg) {
        toastMsg.textContent = `${name} 님의 문의가 성공적으로 접수되었습니다. 24시간 내 안심향 대표가 직접 회신드립니다.`;
        toast.classList.add('show');
        setTimeout(() => {
          toast.classList.remove('show');
        }, 4500);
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
    if (window.scrollY > 30) {
      header.style.boxShadow = '0 10px 30px -10px rgba(0, 0, 0, 0.08)';
    } else {
      header.style.boxShadow = 'none';
    }
  });

  if (mobileBtn && drawer) {
    mobileBtn.addEventListener('click', () => {
      drawer.classList.toggle('active');
    });
  }
}
