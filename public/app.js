(function () {
  let SITE = null;
  let activePillarIdx = 0;
  let activeCollectionIdx = 0;
  let activeFrameFinish = { name: 'Yao Gold', className: 'frame-yao-gold', color: '#C8A258' };
  let activeLightboxIdx = 0;
  let briefItems = [];

  let estState = {
    sectorId: 'villa',
    area: 360,
    tierId: 'signature'
  };

  try {
    briefItems = JSON.parse(localStorage.getItem('fl_brief_items') || '[]');
  } catch {
    briefItems = [];
  }

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2800);
  }

  function primaryWa() {
    const p = SITE?.brand?.phones?.find((x) => x.primary) || SITE?.brand?.phones?.[0];
    return p?.wa || '254725366284';
  }

  function renderSharedShell() {
    const currentPage = document.body.dataset.page || 'home';
    const { brand } = SITE;
    const navItems = [
      { id: 'home', href: '/', label: 'Home' },
      { id: 'process', href: '/process', label: 'Design · Supply · Fix' },
      { id: 'healthcare', href: '/healthcare', label: 'Hospital & Medical' },
      { id: 'collections', href: '/collections', label: 'Factory Collection' },
      { id: 'lookbook', href: '/lookbook', label: 'Lookbook' },
      { id: 'estimator', href: '/estimator', label: 'Estimator' },
      { id: 'contact', href: '/contact', label: 'BOQ Desk' }
    ];

    const headerMount = $('siteShellHeader');
    if (headerMount) {
      headerMount.innerHTML = `
        <header class="site-header">
          <div class="container header-inner">
            <a href="/" class="brand-link">
              <svg width="36" height="36" viewBox="0 0 100 100" aria-hidden="true">
                <rect width="100" height="100" rx="18" fill="#1A1918" stroke="#C29B61" stroke-width="3" />
                <path d="M24 26h32v9H34v11h18v9H34v19H24V26zm40 0h10v48H64V26z" fill="#C29B61" />
              </svg>
              <div class="brand-text">
                <span class="brand-name">${escapeHtml(brand.name)}</span>
                <span class="brand-sub">${escapeHtml(brand.tagline)}</span>
              </div>
            </a>

            <nav class="nav-links" aria-label="Primary">
              ${navItems
                .map(
                  (n) =>
                    `<a href="${n.href}" class="${n.id === currentPage ? 'active' : ''}">${escapeHtml(n.label)}</a>`
                )
                .join('')}
            </nav>

            <div class="header-actions">
              <button class="brief-pill" id="openBriefBtn" type="button">
                Project Brief <span class="brief-count" id="briefCount">0</span>
              </button>
              <a href="/studio" class="studio-link-btn" title="Open Editable Editor Studio">Editor Studio</a>
              <button class="mobile-toggle" id="mobileToggle" type="button" aria-label="Menu">☰</button>
            </div>
          </div>
        </header>

        <div class="drawer" id="mobileMenuDrawer" aria-hidden="true">
          <div class="drawer-header">
            <strong style="font-family: var(--font-head); letter-spacing: .08em;">NAVIGATION</strong>
            <button class="close-x" id="closeMobileMenu" type="button">×</button>
          </div>
          <div class="drawer-body" style="display: grid; gap: 14px; align-content: start;">
            ${navItems
              .map(
                (n) =>
                  `<a href="${n.href}" class="mobile-nav-link" style="font-weight:${n.id === currentPage ? '700' : '500'}; color:${n.id === currentPage ? 'var(--terracotta)' : 'inherit'};">${escapeHtml(n.label)}</a>`
              )
              .join('')}
            <hr style="border: 0; border-top: 1px solid var(--border); width: 100%;" />
            <a href="/studio" class="btn btn-brass">Open Editor Studio Backend</a>
          </div>
        </div>
      `;
    }

    const footerMount = $('siteShellFooter');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <strong style="font-family: var(--font-head); letter-spacing: .12em; color: #fff; font-size: 14px;">${escapeHtml(brand.name)}</strong>
                <p style="margin-top: 8px; max-width: 360px;">${escapeHtml(brand.tagline)}</p>
                <p style="color: var(--brass);">${escapeHtml(brand.email)}</p>
              </div>
              <div class="footer-links">
                <strong style="color: #fff; font-family: var(--font-head); font-size: 12px; letter-spacing: .08em;">PAGES</strong>
                <a href="/">Home</a>
                <a href="/process">Design · Supply · Fix</a>
                <a href="/healthcare">Hospital &amp; Medical Division</a>
                <a href="/collections">Direct Factory Collection (685+ Pgs)</a>
                <a href="/lookbook">Signature Spaces Lookbook</a>
                <a href="/estimator">Mixed-Container Estimator</a>
                <a href="/contact">BOQ Inquiry Desk</a>
              </div>
              <div class="footer-links">
                <strong style="color: #fff; font-family: var(--font-head); font-size: 12px; letter-spacing: .08em;">MANAGEMENT</strong>
                <a href="/studio">Firstline Editor Studio (CMS &amp; Leads)</a>
                <a href="/process#tour">5-Day Foshan &amp; Guangzhou Sourcing Tour</a>
              </div>
            </div>
            <div class="footer-bottom">
              <span>${escapeHtml(brand.copyright)}</span>
              <span>Foshan &amp; Guangzhou Factory QC → Port of Mombasa → East Africa</span>
            </div>
          </div>
        </footer>

        <div class="drawer" id="briefDrawer" aria-hidden="true">
          <div class="drawer-header">
            <div>
              <strong style="font-family: var(--font-head); font-size: 14px;">PROJECT BRIEF</strong>
              <div style="font-size: 12px; color: var(--slate);">Selected SKUs &amp; Packages</div>
            </div>
            <button class="close-x" id="closeBriefBtn" type="button">×</button>
          </div>
          <div class="drawer-body" id="briefDrawerBody"></div>
          <div class="drawer-footer">
            <a href="/contact" class="btn btn-primary" id="proceedBoqBtn">Proceed to BOQ Inquiry →</a>
            <a id="drawerWaBtn" target="_blank" rel="noopener" class="btn btn-whatsapp">Send Brief via WhatsApp</a>
            <button type="button" class="btn btn-outline btn-sm" id="clearBriefBtn">Clear All Items</button>
          </div>
        </div>

        <div class="backdrop" id="modalBackdrop" aria-hidden="true">
          <div class="modal" id="modalContent"></div>
        </div>

        <a id="waFab" class="wa-fab" target="_blank" rel="noopener" href="https://wa.me/${primaryWa()}?text=${encodeURIComponent(
          `Hello ${brand.name}, I would like to request a turnkey Design, Supply & Fix consultation.`
        )}">
          <span>💬</span>
          <span class="wa-text">Chat with Firstline Interiors on WhatsApp</span>
        </a>

        <div class="toast" id="toast"></div>
      `;
    }
  }

  function saveBrief() {
    localStorage.setItem('fl_brief_items', JSON.stringify(briefItems));
    renderBriefUI();
  }

  function addToBrief(item) {
    const exists = briefItems.some((x) => x.sku === item.sku && x.detail === item.detail);
    if (!exists) {
      briefItems.push(item);
      saveBrief();
      showToast(`Added "${item.name}" to Project Brief`);
    } else {
      showToast(`"${item.name}" is already in your Project Brief`);
    }
  }

  function buildWhatsAppBriefUrl() {
    const lines = [
      `Hello ${SITE?.brand?.name || 'Firstline Interiors'}, I would like a factory-direct quote & audited BOQ.`
    ];
    if (briefItems.length) {
      lines.push('', 'Shortlisted SKUs / Packages:');
      briefItems.forEach((b, i) => {
        lines.push(`${i + 1}. [${b.sku}] ${b.name}${b.detail ? ` (${b.detail})` : ''}`);
      });
    }
    return `https://wa.me/${primaryWa()}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function renderBriefUI() {
    if ($('briefCount')) $('briefCount').textContent = briefItems.length;
    if ($('sidebarBriefCount')) $('sidebarBriefCount').textContent = briefItems.length;

    const waUrl = buildWhatsAppBriefUrl();
    if ($('drawerWaBtn')) $('drawerWaBtn').href = waUrl;
    if ($('sendBriefWaBtn')) $('sendBriefWaBtn').href = waUrl;

    const body = $('briefDrawerBody');
    if (body) {
      if (!briefItems.length) {
        body.innerHTML = `<p style="color: var(--slate); font-size: 14px;">Your Project Brief is empty. Add SKUs from the <a href="/collections" style="color:var(--terracotta); text-decoration:underline;">Direct Factory Collection</a>, <a href="/healthcare" style="color:var(--terracotta); text-decoration:underline;">Healthcare</a>, or <a href="/lookbook" style="color:var(--terracotta); text-decoration:underline;">Lookbook</a>.</p>`;
      } else {
        body.innerHTML = briefItems
          .map(
            (item, idx) => `
            <div class="brief-item">
              <div>
                <span class="sku-code" style="margin-bottom:4px; display:inline-block;">${escapeHtml(item.sku)}</span>
                <div style="font-weight:700; font-size:13.5px;">${escapeHtml(item.name)}</div>
                ${item.detail ? `<div style="font-size:12px; color:var(--slate);">${escapeHtml(item.detail)}</div>` : ''}
              </div>
              <button type="button" class="close-x" data-remove-brief="${idx}" title="Remove">×</button>
            </div>
          `
          )
          .join('');
      }
    }

    if ($('sidebarBriefSummary')) {
      if (!briefItems.length) {
        $('sidebarBriefSummary').textContent =
          'No SKUs shortlisted yet. Browse the Direct Factory Collection or Lookbook to add items.';
      } else {
        $('sidebarBriefSummary').innerHTML =
          briefItems
            .slice(0, 5)
            .map((x) => `• <strong>${escapeHtml(x.sku)}</strong> — ${escapeHtml(x.name)}`)
            .join('<br/>') + (briefItems.length > 5 ? `<br/>+ ${briefItems.length - 5} more items` : '');
      }
    }
  }

  function renderHome() {
    if (!$('heroStats')) return;
    const { brand, hero } = SITE;
    $('heroEyebrow').textContent = hero.eyebrow;
    $('heroTitle').textContent = hero.title;
    $('heroLead').textContent = hero.lead;
    $('heroPrimaryCta').textContent = hero.primaryCta.label;
    $('heroSecondaryCta').textContent = hero.secondaryCta.label;
    $('heroTertiaryCta').textContent = hero.tertiaryCta.label;
    $('heroPhones').textContent = brand.phones.map((p) => p.label).join(' / ');
    $('heroFactoryDesk').textContent = `· ${brand.factoryDesk}`;

    if (hero.heroImage && $('heroBgImg')) {
      $('heroBgImg').src = hero.heroImage;
    }

    $('heroStats').innerHTML = hero.stats
      .map(
        (s) => `
        <div class="kpi-card">
          <div class="kpi-val">${escapeHtml(s.value)}</div>
          <div class="kpi-lbl">${escapeHtml(s.label)}</div>
        </div>
      `
      )
      .join('');

    if ($('homeCollectionsPreview')) {
      $('homeCollectionsPreview').innerHTML = (SITE.collections || [])
        .slice(0, 6)
        .map((c) => {
          const thumb = c.items?.[0]?.image;
          return `
            <a href="/collections?c=${encodeURIComponent(c.id)}" class="prod-card">
              ${
                thumb
                  ? `<div class="prod-media img-box"><img src="${escapeHtml(thumb)}" alt="${escapeHtml(c.name)}" loading="lazy" /><span class="prod-badge">${escapeHtml(c.code)}</span><span class="prod-sku-pill">${escapeHtml(c.pages)}</span></div>`
                  : ''
              }
              <div class="prod-body">
                <h4>${escapeHtml(c.name)}</h4>
                <p>${escapeHtml(c.tagline)}</p>
                <div style="font-family:var(--font-head); font-size:11.5px; font-weight:700; color:var(--terracotta);">
                  Explore ${c.items.length} Series →
                </div>
              </div>
            </a>
          `;
        })
        .join('');
    }
  }

  function renderProcess() {
    if (!$('pillarTabs')) return;
    const { process } = SITE;
    $('processEyebrow').textContent = process.eyebrow;
    $('processTitle').textContent = process.title;
    $('processIntro').textContent = process.intro;

    $('pillarTabs').innerHTML = process.pillars
      .map(
        (p, idx) => `
        <button type="button" class="pillar-tab ${idx === activePillarIdx ? 'active' : ''}" data-pillar="${idx}">
          <div class="pillar-tab-label">${escapeHtml(p.tabLabel)}</div>
          <div class="pillar-tab-title">${escapeHtml(p.shortLabel)}</div>
          <div class="pillar-tab-summary">${escapeHtml(p.tabSummary)}</div>
        </button>
      `
      )
      .join('');

    const cur = process.pillars[activePillarIdx] || process.pillars[0];
    $('pillarPanel').innerHTML = `
      <div class="pillar-panel-content">
        <div class="pillar-panel-top">
          <span style="font-family: var(--font-head); font-size: 12px; font-weight: 700; color: var(--terracotta);">${escapeHtml(cur.phaseLabel)}</span>
          <span class="badge badge-brass">${escapeHtml(cur.badge)}</span>
        </div>
        <h3>${escapeHtml(cur.title)}</h3>
        <p style="color: var(--slate);">${escapeHtml(cur.copy)}</p>
        <ul class="check-list">
          ${cur.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
        <div class="pillar-meta">
          <div class="pillar-meta-items">
            <div><span style="color:var(--slate);">Typical Window:</span> <strong>${escapeHtml(cur.window)}</strong></div>
            <div><span style="color:var(--slate);">Quality Gate:</span> <strong>${escapeHtml(cur.gate)}</strong></div>
          </div>
          <a href="/contact" class="btn btn-primary btn-sm">${escapeHtml(cur.ctaLabel)}</a>
        </div>
      </div>
      <div class="pillar-media img-box">
        ${cur.image ? `<img src="${escapeHtml(cur.image)}" alt="${escapeHtml(cur.title)}" loading="lazy" />` : ''}
      </div>
    `;
  }

  function renderTour() {
    if (!$('tourHighlights')) return;
    const { tour } = SITE;
    $('tourEyebrow').textContent = tour.eyebrow;
    $('tourTitle').textContent = tour.title;
    $('tourDesc').textContent = tour.description;
    $('tourCtaBtn').textContent = tour.ctaLabel;
    if (tour.image && $('tourImg')) $('tourImg').src = tour.image;
    $('tourHighlights').innerHTML = tour.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
  }

  function renderHealthcare() {
    if (!$('healthCards')) return;
    const h = SITE.healthcare;
    $('healthEyebrow').textContent = h.eyebrow;
    $('healthTitle').textContent = h.title;
    $('healthIntro').textContent = h.intro;
    $('healthBannerEyebrow').textContent = h.bannerEyebrow;
    $('healthBannerTitle').textContent = h.bannerTitle;
    if (h.bannerImage && $('healthBannerImg')) $('healthBannerImg').src = h.bannerImage;

    $('healthBadges').innerHTML = h.badges
      .map((b) => `<span class="badge badge-light">${escapeHtml(b)}</span>`)
      .join('');

    $('healthCards').innerHTML = h.cards
      .map(
        (c, idx) => `
        <div class="card hc-card">
          ${
            c.image
              ? `<div class="hc-card-media img-box"><img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.title)}" loading="lazy" /></div>`
              : ''
          }
          <div class="hc-card-body">
            <div>
              <span class="badge badge-clinical" style="margin-bottom: 12px;">${escapeHtml(c.tag)}</span>
              <h3>${escapeHtml(c.title)}</h3>
              <ul>
                ${c.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
              </ul>
            </div>
            <button type="button" class="btn btn-clinical btn-sm" data-add-health="${idx}">+ Add Hospital Package to Brief</button>
          </div>
        </div>
      `
      )
      .join('');
  }

  function renderCatalog() {
    if (!$('catalogTabs')) return;
    const cols = SITE.collections || [];
    if (activeCollectionIdx >= cols.length) activeCollectionIdx = 0;
    const col = cols[activeCollectionIdx];
    if (!col) return;

    $('catalogTabs').innerHTML = cols
      .map(
        (c, idx) => `
        <button type="button" class="catalog-tab ${idx === activeCollectionIdx ? 'active' : ''}" data-col="${idx}">
          <span class="catalog-tab-code">${escapeHtml(c.code)} · ${escapeHtml(c.pages)}</span>
          <span class="catalog-tab-name">${escapeHtml(c.name)}</span>
        </button>
      `
      )
      .join('');

    $('specifierLabel').textContent = col.specifierLabel || 'Quick Specifier';
    $('specifierSelect').innerHTML = (col.specifierOptions || ['Standard Spec'])
      .map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`)
      .join('');

    $('waSpecSheetBtn').href = `https://wa.me/${primaryWa()}?text=${encodeURIComponent(
      `Hello Firstline Interiors, please share the white-label spec sheet for ${col.code}: ${col.name}.`
    )}`;

    $('frameSwitcherBox').style.display = col.hasFrameSwitcher ? 'flex' : 'none';

    const query = ($('catalogSearch').value || '').trim().toLowerCase();
    const filtered = col.items.filter(
      (it) =>
        !query ||
        it.sku.toLowerCase().includes(query) ||
        it.name.toLowerCase().includes(query) ||
        it.specs.toLowerCase().includes(query) ||
        (it.finish || '').toLowerCase().includes(query)
    );

    if (!filtered.length) {
      $('skuGrid').innerHTML = `<div style="grid-column:1/-1; padding:32px; background:#fff; border-radius:12px; border:1px solid var(--border); text-align:center; color:var(--slate);">No SKUs matched "${escapeHtml(query)}" in ${escapeHtml(col.name)}.</div>`;
      return;
    }

    $('skuGrid').className = 'catalog-grid';
    $('skuGrid').innerHTML = filtered
      .map((item) => {
        const realIdx = col.items.indexOf(item);
        const mediaHtml = col.hasFrameSwitcher && item.svg
          ? `
            <div class="art-stage">
              <div class="art-stage-top">
                <span class="sku-code">${escapeHtml(item.sku)}</span>
                <span class="badge">${escapeHtml(activeFrameFinish.name)}</span>
              </div>
              <div class="art-frame ${activeFrameFinish.className}">
                <div class="art-inner">${item.svg}</div>
              </div>
            </div>
          `
          : `
            <div class="prod-media img-box" data-specs-sku="${realIdx}">
              ${item.image ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" />` : ''}
              <span class="prod-badge">${escapeHtml(col.code)}</span>
              <span class="prod-sku-pill">${escapeHtml(item.sku.split('·')[0].trim())}</span>
            </div>
          `;

        return `
          <article class="prod-card">
            ${mediaHtml}
            <div class="prod-body">
              <h4>${escapeHtml(item.name)}</h4>
              <p>${escapeHtml(item.specs)}</p>
              <div class="sku-finish">Finish: ${escapeHtml(col.hasFrameSwitcher ? `${activeFrameFinish.name} Frame (0.8×3.5cm)` : item.finish)}</div>
              <div class="prod-actions">
                <button type="button" class="btn btn-primary btn-sm" data-add-sku="${realIdx}">+ Add to Brief</button>
                <button type="button" class="btn btn-outline btn-sm" data-specs-sku="${realIdx}">Specs</button>
                ${
                  col.hasLedConfigurator
                    ? `<button type="button" class="btn btn-brass btn-sm" data-led-sku="${realIdx}">Configure + 3000K LED</button>`
                    : ''
                }
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderLookbook() {
    if (!$('lookbookGrid')) return;
    $('lookbookGrid').innerHTML = (SITE.lookbook || [])
      .map((space, idx) => {
        const spanClass = space.span || 'span-4';
        const catClass = space.clinical ? 'look-cat look-cat-clinical' : 'look-cat';
        return `
          <button type="button" class="look-card img-box ${escapeHtml(spanClass)}" data-lookbook-idx="${idx}">
            ${space.image ? `<img src="${escapeHtml(space.image)}" alt="${escapeHtml(space.title)}" loading="lazy" />` : ''}
            <div class="look-overlay">
              <span class="${catClass}">${escapeHtml(space.category)}</span>
              <div>
                <h3>${escapeHtml(space.title)}</h3>
                <p>${escapeHtml(space.description)}</p>
              </div>
            </div>
          </button>
        `;
      })
      .join('');
  }

  function computeEstimate() {
    const est = SITE.estimator;
    const sector = est.sectors.find((s) => s.id === estState.sectorId) || est.sectors[0];
    const tier = est.tiers.find((t) => t.id === estState.tierId) || est.tiers[0];
    const area = Number(estState.area) || 360;

    let containers = '1 × 20ft GP Container';
    if (area >= 220 && area < 550) containers = '1 × 40ft High-Cube Container';
    else if (area >= 550 && area < 1100) containers = '2 × 40ft High-Cube Containers';
    else if (area >= 1100 && area < 1900) containers = '3 × 40ft High-Cube Containers';
    else if (area >= 1900) containers = '3+ × 40ft HC (Staged Phased Supply)';

    const areaWeeks = Math.round((area / 180) * 1.15 * sector.densityFactor);
    const minWeeks = Math.max(12, sector.baseWeeks + tier.weekDelta + Math.floor(areaWeeks * 0.65));
    const maxWeeks = minWeeks + 4;

    return {
      sector,
      tier,
      area,
      containers,
      window: `${minWeeks}–${maxWeeks} Weeks`,
      savings: tier.savings,
      phases: [
        { name: '01 · Design, Shop Drawings & Audited BOQ', val: area >= 1000 ? '3–5 Weeks' : '2–3 Weeks' },
        { name: '02 · Factory Production & 3-Stage QC', val: area >= 1000 ? '6–8 Weeks' : '4–6 Weeks' },
        { name: '03 · Consolidation, Sea Freight & Mombasa Clearing', val: '4–5 Weeks (Foshan → Mombasa)' },
        { name: '04 · On-Site Fix, Commissioning & Handover', val: area >= 1000 ? '8–14 Weeks' : '4–7 Weeks' }
      ]
    };
  }

  function renderEstimator() {
    if (!$('estimatorOutput')) return;
    const est = SITE.estimator;
    $('estEyebrow').textContent = est.eyebrow;
    $('estTitle').textContent = est.title;
    $('estIntro').textContent = est.intro;

    $('sectorPills').innerHTML = est.sectors
      .map(
        (s) =>
          `<button type="button" class="pill-btn ${s.id === estState.sectorId ? 'active' : ''}" data-sector="${s.id}">${escapeHtml(s.label)}</button>`
      )
      .join('');

    $('areaSlider').value = estState.area;
    $('areaValueLabel').textContent = `${estState.area.toLocaleString()} m²`;

    $('areaPresets').innerHTML = est.presets
      .map(
        (p) =>
          `<button type="button" class="pill-btn ${Number(estState.area) === p ? 'active' : ''}" data-preset="${p}">${p.toLocaleString()} m²</button>`
      )
      .join('');

    $('tierPills').innerHTML = est.tiers
      .map(
        (t) =>
          `<button type="button" class="pill-btn ${t.id === estState.tierId ? 'active' : ''}" data-tier="${t.id}" style="text-align:left;">${escapeHtml(t.label)}</button>`
      )
      .join('');

    const res = computeEstimate();
    $('estimatorOutput').innerHTML = `
      <div class="eyebrow" style="color: var(--brass);">Projected Procurement Plan</div>
      <h3 style="color:#fff; margin-bottom:6px;">${escapeHtml(res.sector.label)} · ${res.area.toLocaleString()} m²</h3>
      <div style="font-size:13px; color:rgba(247,245,240,0.72);">Route: Foshan &amp; Guangzhou → Port of Mombasa → Site</div>
      <div class="est-kpis">
        <div class="est-kpi">
          <div class="est-kpi-label">Container Sizing</div>
          <div class="est-kpi-val">${escapeHtml(res.containers)}</div>
        </div>
        <div class="est-kpi">
          <div class="est-kpi-label">Total Turnkey Window</div>
          <div class="est-kpi-val">${escapeHtml(res.window)}</div>
        </div>
        <div class="est-kpi">
          <div class="est-kpi-label">Direct-Sourcing Savings</div>
          <div class="est-kpi-val">${escapeHtml(res.savings)}</div>
        </div>
        <div class="est-kpi">
          <div class="est-kpi-label">QC &amp; Warranty</div>
          <div class="est-kpi-val">3-Stage Factory QC</div>
        </div>
      </div>
      <div class="phase-bars">
        ${res.phases
          .map(
            (p) => `
            <div class="phase-row">
              <span style="color:rgba(247,245,240,0.82);">${escapeHtml(p.name)}</span>
              <strong style="color:var(--brass);">${escapeHtml(p.val)}</strong>
            </div>
          `
          )
          .join('')}
      </div>
      <button type="button" class="btn btn-brass" id="loadPlanToBoqBtn" style="width:100%;">
        Load This Plan Into My BOQ Inquiry →
      </button>
    `;
  }

  function renderContact() {
    if (!$('boqForm')) return;
    const { brand, contact } = SITE;
    $('contactEyebrow').textContent = contact.eyebrow;
    $('contactTitle').textContent = contact.title;
    $('contactIntro').textContent = contact.intro;
    $('serviceScope').innerHTML = contact.serviceScopes
      .map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`)
      .join('');

    $('sidebarContacts').innerHTML =
      brand.phones
        .map(
          (p) =>
            `<div>📞 <a href="https://wa.me/${p.wa}" target="_blank" rel="noopener" style="color:var(--brass); font-weight:600;">${escapeHtml(p.label)}</a></div>`
        )
        .join('') + `<div>✉️ <a href="mailto:${escapeHtml(brand.email)}" style="color:#fff;">${escapeHtml(brand.email)}</a></div>`;

    const savedPlan = localStorage.getItem('fl_estimator_plan');
    if (savedPlan && !$('notes').value) {
      $('notes').value = savedPlan;
      localStorage.removeItem('fl_estimator_plan');
    }
  }

  function openModal(html) {
    $('modalContent').innerHTML = html;
    $('modalBackdrop').classList.add('open');
    $('modalBackdrop').setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    $('modalBackdrop').classList.remove('open');
    $('modalBackdrop').setAttribute('aria-hidden', 'true');
  }

  function openSpecsModal(item) {
    const col = SITE.collections[activeCollectionIdx];
    const specVal = $('specifierSelect').value;
    openModal(`
      <div class="modal-header">
        <div>
          <span class="sku-code">${escapeHtml(item.sku)}</span>
          <h3 style="margin:4px 0 0;">${escapeHtml(item.name)}</h3>
        </div>
        <button class="close-x" id="modalCloseBtn" type="button">×</button>
      </div>
      <div class="modal-body">
        ${item.image ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" style="width:100%; height:240px; object-fit:cover; border-radius:10px; margin-bottom:16px;" />` : ''}
        <p style="color:var(--slate);">${escapeHtml(item.specs)}</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; background:var(--sand); padding:16px; border-radius:10px; margin:16px 0; font-size:13.5px;">
          <div><strong>Collection:</strong> ${escapeHtml(col.name)}</div>
          <div><strong>Finish:</strong> ${escapeHtml(item.finish)}</div>
          <div><strong>Selected Specifier:</strong> ${escapeHtml(specVal)}</div>
          <div><strong>QC Standard:</strong> 3-Stage Foshan/Guangzhou QC</div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="modalAddBriefBtn">+ Add to Project Brief</button>
          <a href="https://wa.me/${primaryWa()}?text=${encodeURIComponent(`Hello Firstline Interiors, please send factory pricing & lead time for SKU ${item.sku} (${item.name}) — ${specVal}.`)}" target="_blank" rel="noopener" class="btn btn-whatsapp">Request Quote on WhatsApp</a>
        </div>
      </div>
    `);
    $('modalCloseBtn').onclick = closeModal;
    $('modalAddBriefBtn').onclick = () => {
      addToBrief({ sku: item.sku, name: item.name, detail: `${col.name} · ${specVal}` });
      closeModal();
    };
  }

  function openLedArtModal(item) {
    let selectedSize = '80×120 cm';
    let ledEnabled = true;

    const renderLedModal = () => {
      openModal(`
        <div class="modal-header">
          <div>
            <span class="sku-code">${escapeHtml(item.sku)}</span>
            <h3 style="margin:4px 0 0;">Configure Artwork + 3000K LED Backlight</h3>
          </div>
          <button class="close-x" id="modalCloseBtn" type="button">×</button>
        </div>
        <div class="modal-body">
          <div style="background:#131211; padding:34px; border-radius:12px; display:flex; flex-direction:column; align-items:center; margin-bottom:20px;">
            <div class="art-frame ${activeFrameFinish.className}" style="max-width:190px; box-shadow:${ledEnabled ? '0 0 42px rgba(255, 214, 145, 0.65)' : '0 10px 24px rgba(0,0,0,0.4)'};">
              <div class="art-inner">${item.svg || ''}</div>
            </div>
            <div style="color:#fff; margin-top:14px; font-size:12.5px; text-align:center;">
              <strong>${escapeHtml(item.name)}</strong> · ${escapeHtml(activeFrameFinish.name)} · ${escapeHtml(selectedSize)}<br/>
              <span style="color:var(--brass);">${ledEnabled ? '3000K Warm LED Backlight ON (220–240V/50Hz)' : 'Non-Lit Gallery Frame'}</span>
            </div>
          </div>

          <div class="form-row">
            <div class="field">
              <label>Artwork Size</label>
              <select id="ledSizeSelect" class="select">
                ${['60×90 cm', '80×120 cm', '120×180 cm', 'Diptych / Triptych Wall Set']
                  .map((sz) => `<option value="${sz}" ${sz === selectedSize ? 'selected' : ''}>${sz}</option>`)
                  .join('')}
              </select>
            </div>
            <div class="field">
              <label>3000K LED Backlight (220–240V/50Hz)</label>
              <button type="button" id="toggleLedBtn" class="btn ${ledEnabled ? 'btn-brass' : 'btn-outline'}" style="width:100%;">
                ${ledEnabled ? '✓ 3000K LED Backlight Included' : 'Enable 3000K LED Backlight'}
              </button>
            </div>
          </div>

          <div style="margin-top:16px; display:flex; gap:10px;">
            <button type="button" id="saveLedArtBtn" class="btn btn-primary">+ Add Configured Artwork to Brief</button>
          </div>
        </div>
      `);
      $('modalCloseBtn').onclick = closeModal;
      $('ledSizeSelect').onchange = (e) => {
        selectedSize = e.target.value;
        renderLedModal();
      };
      $('toggleLedBtn').onclick = () => {
        ledEnabled = !ledEnabled;
        renderLedModal();
      };
      $('saveLedArtBtn').onclick = () => {
        addToBrief({
          sku: item.sku,
          name: item.name,
          detail: `${activeFrameFinish.name} Frame · ${selectedSize} · ${ledEnabled ? '3000K LED Backlit' : 'Standard'}`
        });
        closeModal();
      };
    };
    renderLedModal();
  }

  function openLightbox(idx) {
    const spaces = SITE.lookbook || [];
    if (!spaces.length) return;
    activeLightboxIdx = (idx + spaces.length) % spaces.length;
    const s = spaces[activeLightboxIdx];

    openModal(`
      <div class="modal-header">
        <div>
          <span class="badge ${s.clinical ? 'badge-clinical' : 'badge-brass'}">${escapeHtml(s.category)}</span>
          <h3 style="margin:6px 0 0;">${escapeHtml(s.title)}</h3>
        </div>
        <button class="close-x" id="modalCloseBtn" type="button">×</button>
      </div>
      <div class="modal-body">
        <div class="lightbox-box">
          <div class="img-box" style="height:320px; border-radius:12px;">
            ${s.image ? `<img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.title)}" style="width:100%;height:100%;object-fit:cover;" />` : ''}
          </div>
          <div>
            <p style="color:var(--slate); margin-top:0;">${escapeHtml(s.description)}</p>
            <div style="margin-bottom:18px; font-size:13px;">
              <strong>Featured SKUs:</strong><br/>
              <span style="font-family:var(--font-mono); color:var(--terracotta);">${(s.skus || []).join(' · ')}</span>
            </div>
            <div style="display:grid; gap:10px;">
              <button type="button" class="btn btn-primary btn-sm" id="lbSpecifyBtn">+ Specify This Look</button>
              <div style="display:flex; gap:8px;">
                <button type="button" class="btn btn-outline btn-sm" id="lbPrevBtn" style="flex:1;">← Prev</button>
                <button type="button" class="btn btn-outline btn-sm" id="lbNextBtn" style="flex:1;">Next →</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);

    $('modalCloseBtn').onclick = closeModal;
    $('lbPrevBtn').onclick = () => openLightbox(activeLightboxIdx - 1);
    $('lbNextBtn').onclick = () => openLightbox(activeLightboxIdx + 1);
    $('lbSpecifyBtn').onclick = () => {
      addToBrief({
        sku: (s.skus || ['LOOKBOOK']).join(', '),
        name: s.title,
        detail: `Lookbook · ${s.category}`
      });
      closeModal();
    };
  }

  function wireEvents() {
    if ($('pillarTabs')) {
      $('pillarTabs').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pillar]');
        if (!btn) return;
        activePillarIdx = Number(btn.dataset.pillar);
        renderProcess();
      });
    }

    if ($('addFullHospitalBtn')) {
      $('addFullHospitalBtn').addEventListener('click', () => {
        addToBrief({
          sku: 'HOSP-TURNKEY-ALL',
          name: 'Complete Hospital Turnkey Package',
          detail: 'Clinical Architecture + Medical Furniture + Public Spaces'
        });
      });
    }

    if ($('healthCards')) {
      $('healthCards').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-add-health]');
        if (!btn) return;
        const card = SITE.healthcare.cards[Number(btn.dataset.addHealth)];
        addToBrief({ sku: card.sku, name: card.title, detail: card.tag });
      });
    }

    if ($('catalogTabs')) {
      $('catalogTabs').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-col]');
        if (!btn) return;
        activeCollectionIdx = Number(btn.dataset.col);
        $('catalogSearch').value = '';
        renderCatalog();
      });

      $('catalogSearch').addEventListener('input', renderCatalog);

      $('frameSwatches').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-finish]');
        if (!btn) return;
        const finish = btn.dataset.finish;
        const classMap = {
          'Yao Gold': 'frame-yao-gold',
          'Dazzle Black': 'frame-dazzle-black',
          'Rose Gold': 'frame-rose-gold'
        };
        activeFrameFinish = {
          name: finish,
          className: classMap[finish] || 'frame-yao-gold',
          color: btn.dataset.color
        };
        document.querySelectorAll('#frameSwatches .swatch-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderCatalog();
      });

      $('skuGrid').addEventListener('click', (e) => {
        const col = SITE.collections[activeCollectionIdx];
        const addBtn = e.target.closest('[data-add-sku]');
        if (addBtn) {
          const item = col.items[Number(addBtn.dataset.addSku)];
          const specVal = $('specifierSelect').value;
          addToBrief({ sku: item.sku, name: item.name, detail: `${col.name} · ${specVal}` });
          return;
        }
        const specBtn = e.target.closest('[data-specs-sku]');
        if (specBtn) {
          openSpecsModal(col.items[Number(specBtn.dataset.specsSku)]);
          return;
        }
        const ledBtn = e.target.closest('[data-led-sku]');
        if (ledBtn) {
          openLedArtModal(col.items[Number(ledBtn.dataset.ledSku)]);
        }
      });
    }

    if ($('lookbookGrid')) {
      $('lookbookGrid').addEventListener('click', (e) => {
        const card = e.target.closest('[data-lookbook-idx]');
        if (card) openLightbox(Number(card.dataset.lookbookIdx));
      });
    }

    if ($('estimatorOutput')) {
      $('sectorPills').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sector]');
        if (!btn) return;
        estState.sectorId = btn.dataset.sector;
        renderEstimator();
      });
      $('areaSlider').addEventListener('input', (e) => {
        estState.area = Number(e.target.value);
        renderEstimator();
      });
      $('areaPresets').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-preset]');
        if (!btn) return;
        estState.area = Number(btn.dataset.preset);
        renderEstimator();
      });
      $('tierPills').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tier]');
        if (!btn) return;
        estState.tierId = btn.dataset.tier;
        renderEstimator();
      });
      $('estimatorOutput').addEventListener('click', (e) => {
        if (e.target.id === 'loadPlanToBoqBtn') {
          const res = computeEstimate();
          const summary = `Estimator Plan: ${res.sector.label} | ${res.area} m² | ${res.tier.label} | ${res.containers} | Window: ${res.window} | Savings: ${res.savings}`;
          localStorage.setItem('fl_estimator_plan', summary);
          window.location.href = '/contact';
        }
      });
    }

    if ($('openBriefBtn')) $('openBriefBtn').addEventListener('click', () => $('briefDrawer').classList.add('open'));
    if ($('closeBriefBtn')) $('closeBriefBtn').addEventListener('click', () => $('briefDrawer').classList.remove('open'));
    if ($('clearBriefBtn')) {
      $('clearBriefBtn').addEventListener('click', () => {
        briefItems = [];
        saveBrief();
        showToast('Project Brief cleared');
      });
    }
    if ($('briefDrawerBody')) {
      $('briefDrawerBody').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-remove-brief]');
        if (!btn) return;
        briefItems.splice(Number(btn.dataset.removeBrief), 1);
        saveBrief();
      });
    }

    if ($('mobileToggle')) $('mobileToggle').addEventListener('click', () => $('mobileMenuDrawer').classList.add('open'));
    if ($('closeMobileMenu')) $('closeMobileMenu').addEventListener('click', () => $('mobileMenuDrawer').classList.remove('open'));

    if ($('modalBackdrop')) {
      $('modalBackdrop').addEventListener('click', (e) => {
        if (e.target === $('modalBackdrop')) closeModal();
      });
      document.addEventListener('keydown', (e) => {
        if (!$('modalBackdrop').classList.contains('open')) return;
        if (e.key === 'Escape') closeModal();
        if (e.key === 'ArrowLeft' && $('lbPrevBtn')) $('lbPrevBtn').click();
        if (e.key === 'ArrowRight' && $('lbNextBtn')) $('lbNextBtn').click();
      });
    }

    if ($('boqForm')) {
      $('boqForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = $('submitBoqBtn');
        const feedback = $('formFeedback');
        btn.disabled = true;
        btn.textContent = 'Submitting...';
        feedback.textContent = '';

        try {
          const fd = new FormData($('boqForm'));
          fd.append('briefItems', JSON.stringify(briefItems));
          fd.append('estimatorSummary', JSON.stringify(computeEstimate()));

          const res = await fetch('/api/inquiries', { method: 'POST', body: fd });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Submission failed');

          feedback.style.color = 'var(--clinical)';
          feedback.textContent = `✓ Received! Reference ${data.inquiry.id} has been logged to our Nairobi & Mombasa Engineering Desk.`;
          $('boqForm').reset();
          showToast('Project Brief submitted successfully');
        } catch (err) {
          feedback.style.color = 'var(--terracotta)';
          feedback.textContent = `Error: ${err.message}`;
        } finally {
          btn.disabled = false;
          btn.textContent = 'Submit Project Brief to Firstline Interiors';
        }
      });
    }
  }

  async function init() {
    try {
      const res = await fetch('/api/content');
      SITE = await res.json();

      const params = new URLSearchParams(window.location.search);
      const colParam = params.get('c');
      if (colParam && SITE.collections) {
        const idx = SITE.collections.findIndex((c) => c.id === colParam);
        if (idx >= 0) activeCollectionIdx = idx;
      }

      renderSharedShell();
      renderHome();
      renderProcess();
      renderTour();
      renderHealthcare();
      renderCatalog();
      renderLookbook();
      renderEstimator();
      renderContact();
      renderBriefUI();
      wireEvents();
    } catch (err) {
      console.error('Failed to load site content:', err);
    }
  }

  init();
})();
