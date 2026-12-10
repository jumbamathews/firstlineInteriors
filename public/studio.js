(function () {
  let SITE = null;
  let INQUIRIES = [];
  let MEDIA = [];
  let activeTab = 'brand-hero';
  let activeColEditIdx = 0;
  let isDirty = false;

  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const el = $('studioToast');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2800);
  }

  function markDirty() {
    isDirty = true;
    $('dirtyBadge').style.display = 'inline';
  }

  function clearDirty() {
    isDirty = false;
    $('dirtyBadge').style.display = 'none';
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, opts);
    if (res.status === 401) {
      showLogin();
      throw new Error('Authentication required');
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  function showLogin() {
    $('loginGate').style.display = 'flex';
    $('studioShell').style.display = 'none';
  }

  async function showStudio() {
    $('loginGate').style.display = 'none';
    $('studioShell').style.display = 'grid';
    await loadAllData();
    renderTab();
  }

  async function loadAllData() {
    const [content, inqData, mediaData] = await Promise.all([
      api('/api/studio/content'),
      api('/api/studio/inquiries'),
      api('/api/studio/media')
    ]);
    SITE = content;
    INQUIRIES = inqData.inquiries || [];
    MEDIA = mediaData.files || [];
    $('inqBadge').textContent = INQUIRIES.length;
    clearDirty();
  }

  function setTab(tab) {
    activeTab = tab;
    document.querySelectorAll('#studioNav .nav-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    const labels = {
      'brand-hero': 'Brand & Hero',
      'process-health': 'Process & Healthcare',
      collections: 'Collections & SKUs',
      lookbook: 'Lookbook Spaces',
      'tour-contact': 'Tour & BOQ Desk',
      inquiries: 'BOQ Inquiries Inbox',
      media: 'Media Library'
    };
    $('tabHeading').textContent = labels[tab] || tab;
    renderTab();
  }

  function renderTab() {
    const main = $('studioMain');
    if (activeTab === 'brand-hero') return renderBrandHero(main);
    if (activeTab === 'process-health') return renderProcessHealth(main);
    if (activeTab === 'collections') return renderCollections(main);
    if (activeTab === 'lookbook') return renderLookbook(main);
    if (activeTab === 'tour-contact') return renderTourContact(main);
    if (activeTab === 'inquiries') return renderInquiries(main);
    if (activeTab === 'media') return renderMedia(main);
  }

  function renderBrandHero(main) {
    const { brand, hero } = SITE;
    main.innerHTML = `
      <div class="card">
        <h3>Brand Identity &amp; Contacts</h3>
        <div class="grid-2">
          <div class="field"><label>Brand Name</label><input class="input" data-path="brand.name" value="${esc(brand.name)}" /></div>
          <div class="field"><label>Tagline</label><input class="input" data-path="brand.tagline" value="${esc(brand.tagline)}" /></div>
          <div class="field"><label>Email</label><input class="input" data-path="brand.email" value="${esc(brand.email)}" /></div>
          <div class="field"><label>Factory QC Desk Label</label><input class="input" data-path="brand.factoryDesk" value="${esc(brand.factoryDesk)}" /></div>
        </div>
        <div class="field"><label>Copyright Line</label><input class="input" data-path="brand.copyright" value="${esc(brand.copyright)}" /></div>
        <div class="grid-3">
          ${brand.phones
            .map(
              (p, i) => `
              <div class="item-box">
                <div class="field"><label>Phone ${i + 1} Display</label><input class="input" data-path="brand.phones.${i}.label" value="${esc(p.label)}" /></div>
                <div class="field" style="margin-bottom:0;"><label>WhatsApp Digits</label><input class="input" data-path="brand.phones.${i}.wa" value="${esc(p.wa)}" /></div>
              </div>
            `
            )
            .join('')}
        </div>
      </div>

      <div class="card">
        <h3>Hero Section &amp; KPI Strip</h3>
        <div class="field"><label>Eyebrow</label><input class="input" data-path="hero.eyebrow" value="${esc(hero.eyebrow)}" /></div>
        <div class="field"><label>Hero Headline (H1)</label><input class="input" data-path="hero.title" value="${esc(hero.title)}" /></div>
        <div class="field"><label>Hero Lead Copy</label><textarea class="textarea" rows="3" data-path="hero.lead">${esc(hero.lead)}</textarea></div>
        <div class="grid-2">
          <div class="field"><label>Primary CTA Label</label><input class="input" data-path="hero.primaryCta.label" value="${esc(hero.primaryCta.label)}" /></div>
          <div class="field"><label>Secondary CTA Label</label><input class="input" data-path="hero.secondaryCta.label" value="${esc(hero.secondaryCta.label)}" /></div>
          <div class="field"><label>Tertiary CTA Label</label><input class="input" data-path="hero.tertiaryCta.label" value="${esc(hero.tertiaryCta.label)}" /></div>
          <div class="field"><label>Hero Image URL (optional)</label><input class="input" data-path="hero.heroImage" value="${esc(hero.heroImage)}" placeholder="/uploads/media/..." /></div>
        </div>
        <div class="grid-2">
          ${hero.stats
            .map(
              (s, i) => `
              <div class="item-box">
                <div class="grid-2">
                  <div class="field" style="margin:0;"><label>KPI ${i + 1} Value</label><input class="input" data-path="hero.stats.${i}.value" value="${esc(s.value)}" /></div>
                  <div class="field" style="margin:0;"><label>KPI ${i + 1} Label</label><input class="input" data-path="hero.stats.${i}.label" value="${esc(s.label)}" /></div>
                </div>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderProcessHealth(main) {
    const { process, healthcare } = SITE;
    main.innerHTML = `
      <div class="card">
        <h3>Turnkey Delivery Model (3 Pillars)</h3>
        <div class="grid-2">
          <div class="field"><label>Section Title</label><input class="input" data-path="process.title" value="${esc(process.title)}" /></div>
          <div class="field"><label>Eyebrow</label><input class="input" data-path="process.eyebrow" value="${esc(process.eyebrow)}" /></div>
        </div>
        <div class="field"><label>Intro</label><textarea class="textarea" rows="2" data-path="process.intro">${esc(process.intro)}</textarea></div>
        ${process.pillars
          .map(
            (p, i) => `
            <div class="item-box">
              <div class="grid-3">
                <div class="field"><label>Tab Label</label><input class="input" data-path="process.pillars.${i}.tabLabel" value="${esc(p.tabLabel)}" /></div>
                <div class="field"><label>Short Title</label><input class="input" data-path="process.pillars.${i}.shortLabel" value="${esc(p.shortLabel)}" /></div>
                <div class="field"><label>Window</label><input class="input" data-path="process.pillars.${i}.window" value="${esc(p.window)}" /></div>
              </div>
              <div class="field"><label>Panel Title</label><input class="input" data-path="process.pillars.${i}.title" value="${esc(p.title)}" /></div>
              <div class="field"><label>Copy</label><textarea class="textarea" rows="2" data-path="process.pillars.${i}.copy">${esc(p.copy)}</textarea></div>
              <div class="field" style="margin-bottom:0;"><label>Bullets (one per line)</label><textarea class="textarea" rows="4" data-lines="process.pillars.${i}.bullets">${esc(p.bullets.join('\n'))}</textarea></div>
            </div>
          `
          )
          .join('')}
      </div>

      <div class="card">
        <h3>Healthcare &amp; Institutional Division</h3>
        <div class="grid-2">
          <div class="field"><label>Section Title</label><input class="input" data-path="healthcare.title" value="${esc(healthcare.title)}" /></div>
          <div class="field"><label>Banner Title</label><input class="input" data-path="healthcare.bannerTitle" value="${esc(healthcare.bannerTitle)}" /></div>
        </div>
        <div class="field"><label>Badges (comma-separated)</label><input class="input" data-csv="healthcare.badges" value="${esc(healthcare.badges.join(', '))}" /></div>
        ${healthcare.cards
          .map(
            (c, i) => `
            <div class="item-box">
              <div class="grid-3">
                <div class="field"><label>Tag</label><input class="input" data-path="healthcare.cards.${i}.tag" value="${esc(c.tag)}" /></div>
                <div class="field"><label>Title</label><input class="input" data-path="healthcare.cards.${i}.title" value="${esc(c.title)}" /></div>
                <div class="field"><label>Package SKU</label><input class="input" data-path="healthcare.cards.${i}.sku" value="${esc(c.sku)}" /></div>
              </div>
              <div class="field" style="margin-bottom:0;"><label>Bullets (one per line)</label><textarea class="textarea" rows="3" data-lines="healthcare.cards.${i}.bullets">${esc(c.bullets.join('\n'))}</textarea></div>
            </div>
          `
          )
          .join('')}
      </div>
    `;
  }

  function renderCollections(main) {
    const cols = SITE.collections;
    const col = cols[activeColEditIdx] || cols[0];
    main.innerHTML = `
      <div class="card">
        <h3>Select Collection to Edit</h3>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${cols
            .map(
              (c, idx) =>
                `<button type="button" class="btn btn-sm ${idx === activeColEditIdx ? 'btn-brass' : 'btn-outline'}" data-select-col="${idx}">${esc(c.code)} · ${esc(c.name)}</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="card">
        <h3>${esc(col.code)} — ${esc(col.name)}</h3>
        <div class="grid-3">
          <div class="field"><label>Collection Name</label><input class="input" data-path="collections.${activeColEditIdx}.name" value="${esc(col.name)}" /></div>
          <div class="field"><label>Pages Label</label><input class="input" data-path="collections.${activeColEditIdx}.pages" value="${esc(col.pages)}" /></div>
          <div class="field"><label>Specifier Label</label><input class="input" data-path="collections.${activeColEditIdx}.specifierLabel" value="${esc(col.specifierLabel)}" /></div>
        </div>
        <div class="field"><label>Specifier Options (one per line)</label><textarea class="textarea" rows="3" data-lines="collections.${activeColEditIdx}.specifierOptions">${esc((col.specifierOptions || []).join('\n'))}</textarea></div>

        <div style="display:flex; justify-content:space-between; align-items:center; margin:18px 0 12px;">
          <strong style="font-family:var(--font-head); font-size:13px;">SKUs &amp; Series (${col.items.length})</strong>
          <button type="button" class="btn btn-brass btn-sm" id="addSkuBtn">+ Add New SKU</button>
        </div>

        ${col.items
          .map(
            (it, sIdx) => `
            <div class="item-box">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <span class="badge">${esc(it.sku)}</span>
                <button type="button" class="btn btn-danger btn-sm" data-del-sku="${sIdx}">Delete SKU</button>
              </div>
              <div class="grid-2">
                <div class="field"><label>SKU Code</label><input class="input" data-path="collections.${activeColEditIdx}.items.${sIdx}.sku" value="${esc(it.sku)}" /></div>
                <div class="field"><label>Series / Product Name</label><input class="input" data-path="collections.${activeColEditIdx}.items.${sIdx}.name" value="${esc(it.name)}" /></div>
                <div class="field"><label>Finish</label><input class="input" data-path="collections.${activeColEditIdx}.items.${sIdx}.finish" value="${esc(it.finish)}" /></div>
                <div class="field"><label>Image URL (optional)</label><input class="input" data-path="collections.${activeColEditIdx}.items.${sIdx}.image" value="${esc(it.image || '')}" placeholder="/uploads/media/..." /></div>
              </div>
              <div class="field" style="margin-bottom:0;"><label>Specifications</label><textarea class="textarea" rows="2" data-path="collections.${activeColEditIdx}.items.${sIdx}.specs">${esc(it.specs)}</textarea></div>
            </div>
          `
          )
          .join('')}
      </div>
    `;
  }

  function renderLookbook(main) {
    main.innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <h3 style="margin:0;">Signature Spaces Lookbook (${SITE.lookbook.length})</h3>
          <button type="button" class="btn btn-brass btn-sm" id="addLookbookBtn">+ Add Lookbook Space</button>
        </div>
        ${SITE.lookbook
          .map(
            (s, i) => `
            <div class="item-box">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <span class="badge">${esc(s.category)}</span>
                <button type="button" class="btn btn-danger btn-sm" data-del-lb="${i}">Remove</button>
              </div>
              <div class="grid-2">
                <div class="field"><label>Category</label><input class="input" data-path="lookbook.${i}.category" value="${esc(s.category)}" /></div>
                <div class="field"><label>Space Title</label><input class="input" data-path="lookbook.${i}.title" value="${esc(s.title)}" /></div>
                <div class="field"><label>Featured SKUs (comma-separated)</label><input class="input" data-csv="lookbook.${i}.skus" value="${esc((s.skus || []).join(', '))}" /></div>
                <div class="field"><label>Image URL (upload in Media Library)</label><input class="input" data-path="lookbook.${i}.image" value="${esc(s.image || '')}" placeholder="/uploads/media/..." /></div>
              </div>
              <div class="field" style="margin-bottom:0;"><label>Description</label><textarea class="textarea" rows="2" data-path="lookbook.${i}.description">${esc(s.description)}</textarea></div>
            </div>
          `
          )
          .join('')}
      </div>
    `;
  }

  function renderTourContact(main) {
    const { tour, contact } = SITE;
    main.innerHTML = `
      <div class="card">
        <h3>5-Day Foshan &amp; Guangzhou Sourcing Tour</h3>
        <div class="field"><label>Title</label><input class="input" data-path="tour.title" value="${esc(tour.title)}" /></div>
        <div class="field"><label>Description</label><textarea class="textarea" rows="3" data-path="tour.description">${esc(tour.description)}</textarea></div>
        <div class="field"><label>Day-by-Day Highlights (one per line)</label><textarea class="textarea" rows="4" data-lines="tour.highlights">${esc(tour.highlights.join('\n'))}</textarea></div>
      </div>

      <div class="card">
        <h3>BOQ Inquiry Desk</h3>
        <div class="field"><label>Title</label><input class="input" data-path="contact.title" value="${esc(contact.title)}" /></div>
        <div class="field"><label>Intro</label><textarea class="textarea" rows="2" data-path="contact.intro">${esc(contact.intro)}</textarea></div>
        <div class="field"><label>Service Scopes Dropdown (one per line)</label><textarea class="textarea" rows="5" data-lines="contact.serviceScopes">${esc(contact.serviceScopes.join('\n'))}</textarea></div>
      </div>
    `;
  }

  function renderInquiries(main) {
    if (!INQUIRIES.length) {
      main.innerHTML = `<div class="card"><h3>BOQ Inquiries Inbox</h3><p style="color:var(--muted);">No BOQ inquiries submitted yet. Submissions from the public website's BOQ Inquiry Desk will appear here.</p></div>`;
      return;
    }

    main.innerHTML = `
      <div class="card">
        <h3>BOQ Inquiries Inbox (${INQUIRIES.length})</h3>
        ${INQUIRIES.map(
          (inq) => `
          <div class="item-box">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:10px; margin-bottom:10px;">
              <div>
                <span class="badge">${esc(inq.id)}</span>
                <strong style="margin-left:8px;">${esc(inq.fullName)}</strong>
                <span style="color:var(--muted); font-size:12.5px; margin-left:8px;">${new Date(inq.createdAt).toLocaleString()}</span>
              </div>
              <div style="display:flex; gap:8px; align-items:center;">
                <select class="select" style="width:auto; padding:5px 10px;" data-inq-status="${esc(inq.id)}">
                  ${['New', 'Reviewing', 'Quoted', 'Won', 'Archived']
                    .map((st) => `<option value="${st}" ${inq.status === st ? 'selected' : ''}>${st}</option>`)
                    .join('')}
                </select>
                <button type="button" class="btn btn-danger btn-sm" data-del-inq="${esc(inq.id)}">Delete</button>
              </div>
            </div>
            <div style="font-size:13.5px; color:var(--muted); margin-bottom:8px;">
              📞 ${esc(inq.phone)} · ✉️ ${esc(inq.email)} · 📍 ${esc(inq.location)} · Scope: <strong style="color:var(--text);">${esc(inq.serviceScope)}</strong>
            </div>
            ${inq.notes ? `<div style="background:rgba(0,0,0,0.22); padding:10px; border-radius:6px; font-size:13px; margin-bottom:8px; white-space:pre-wrap;">${esc(inq.notes)}</div>` : ''}
            ${
              inq.briefItems && inq.briefItems.length
                ? `<div style="font-size:12.5px; margin-bottom:8px;"><strong style="color:var(--brass);">Brief SKUs:</strong> ${inq.briefItems.map((b) => `${esc(b.sku)} (${esc(b.name)})`).join(', ')}</div>`
                : ''
            }
            ${
              inq.attachment
                ? `<div><a href="${esc(inq.attachment.url)}" target="_blank" class="btn btn-outline btn-sm">📎 Download ${esc(inq.attachment.originalName)}</a></div>`
                : ''
            }
          </div>
        `
        ).join('')}
      </div>
    `;
  }

  function renderMedia(main) {
    main.innerHTML = `
      <div class="card">
        <h3>Upload Image to Media Library</h3>
        <form id="mediaUploadForm" style="display:flex; gap:12px; flex-wrap:wrap; align-items:center;">
          <input type="file" id="mediaFileInput" accept="image/*" class="input" style="max-width:340px;" required />
          <button type="submit" class="btn btn-brass">Upload Image</button>
        </form>
      </div>

      <div class="card">
        <h3>Uploaded Assets (${MEDIA.length})</h3>
        ${
          !MEDIA.length
            ? `<p style="color:var(--muted);">No media uploaded yet. Upload project renders or product photos above and copy their URL into Lookbook, Hero, or SKUs.</p>`
            : `<div class="media-grid">
                ${MEDIA.map(
                  (m) => `
                  <div class="media-card">
                    <img src="${esc(m.url)}" alt="${esc(m.filename)}" />
                    <div style="padding:10px;">
                      <div style="font-size:11px; color:var(--muted); word-break:break-all; margin-bottom:8px;">${esc(m.url)}</div>
                      <div style="display:flex; gap:6px;">
                        <button type="button" class="btn btn-outline btn-sm" data-copy-url="${esc(m.url)}">Copy URL</button>
                        <button type="button" class="btn btn-danger btn-sm" data-del-media="${esc(m.filename)}">Del</button>
                      </div>
                    </div>
                  </div>
                `
                ).join('')}
              </div>`
        }
      </div>
    `;
  }

  function setByPath(obj, pathStr, value) {
    const parts = pathStr.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      cur = cur[parts[i]];
      if (!cur) return;
    }
    cur[parts[parts.length - 1]] = value;
  }

  function wireEvents() {
    $('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      $('loginError').textContent = '';
      try {
        await api('/api/studio/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: $('studioPassword').value })
        });
        await showStudio();
      } catch (err) {
        $('loginError').textContent = err.message;
      }
    });

    $('logoutBtn').addEventListener('click', async () => {
      await fetch('/api/studio/logout', { method: 'POST' });
      showLogin();
    });

    $('studioNav').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tab]');
      if (btn) setTab(btn.dataset.tab);
    });

    $('studioMain').addEventListener('input', (e) => {
      const el = e.target;
      if (el.dataset.path) {
        setByPath(SITE, el.dataset.path, el.value);
        markDirty();
      } else if (el.dataset.lines) {
        const arr = el.value
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean);
        setByPath(SITE, el.dataset.lines, arr);
        markDirty();
      } else if (el.dataset.csv) {
        const arr = el.value
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);
        setByPath(SITE, el.dataset.csv, arr);
        markDirty();
      }
    });

    $('studioMain').addEventListener('click', async (e) => {
      const t = e.target;
      if (t.dataset.selectCol !== undefined) {
        activeColEditIdx = Number(t.dataset.selectCol);
        renderTab();
      } else if (t.id === 'addSkuBtn') {
        SITE.collections[activeColEditIdx].items.push({
          sku: `NEW-${Date.now().toString().slice(-4)}`,
          name: 'New Architectural Product',
          specs: 'Enter factory dimensions & technical specifications',
          finish: 'Standard Finish',
          image: ''
        });
        markDirty();
        renderTab();
      } else if (t.dataset.delSku !== undefined) {
        SITE.collections[activeColEditIdx].items.splice(Number(t.dataset.delSku), 1);
        markDirty();
        renderTab();
      } else if (t.id === 'addLookbookBtn') {
        SITE.lookbook.push({
          id: `space-${Date.now()}`,
          category: 'Signature Space',
          title: 'New Curated Interior',
          description: 'Describe materials, porcelain slabs, WPC cladding & lighting.',
          skus: ['SKU-01'],
          palette: ['#1A1918', '#C29B61', '#F7F5F0'],
          image: ''
        });
        markDirty();
        renderTab();
      } else if (t.dataset.delLb !== undefined) {
        SITE.lookbook.splice(Number(t.dataset.delLb), 1);
        markDirty();
        renderTab();
      } else if (t.dataset.delInq) {
        await api(`/api/studio/inquiries/${encodeURIComponent(t.dataset.delInq)}`, { method: 'DELETE' });
        INQUIRIES = INQUIRIES.filter((x) => x.id !== t.dataset.delInq);
        $('inqBadge').textContent = INQUIRIES.length;
        renderTab();
        toast('Inquiry deleted');
      } else if (t.dataset.copyUrl) {
        await navigator.clipboard.writeText(t.dataset.copyUrl);
        toast('Image URL copied to clipboard');
      } else if (t.dataset.delMedia) {
        await api(`/api/studio/media/${encodeURIComponent(t.dataset.delMedia)}`, { method: 'DELETE' });
        MEDIA = MEDIA.filter((x) => x.filename !== t.dataset.delMedia);
        renderTab();
        toast('Media file deleted');
      }
    });

    $('studioMain').addEventListener('change', async (e) => {
      if (e.target.dataset.inqStatus) {
        const id = e.target.dataset.inqStatus;
        const status = e.target.value;
        await api(`/api/studio/inquiries/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        });
        const item = INQUIRIES.find((x) => x.id === id);
        if (item) item.status = status;
        toast(`Status updated to ${status}`);
      }
    });

    $('studioMain').addEventListener('submit', async (e) => {
      if (e.target.id === 'mediaUploadForm') {
        e.preventDefault();
        const fileInput = $('mediaFileInput');
        if (!fileInput.files.length) return;
        const fd = new FormData();
        fd.append('file', fileInput.files[0]);
        const res = await api('/api/studio/upload', { method: 'POST', body: fd });
        MEDIA.unshift(res.file);
        renderTab();
        toast('Image uploaded to Media Library');
      }
    });

    $('saveAllBtn').addEventListener('click', async () => {
      await api('/api/studio/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(SITE)
      });
      clearDirty();
      toast('✓ Saved & published to live website!');
    });

    $('resetDefaultsBtn').addEventListener('click', async () => {
      if (!confirm('Reset all website copy and collections back to original Firstline Interiors defaults?')) return;
      const res = await api('/api/studio/reset', { method: 'POST' });
      SITE = res.content;
      clearDirty();
      renderTab();
      toast('Website content reset to defaults');
    });

    $('exportJsonBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(SITE, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `firstline-site-content-${Date.now()}.json`;
      a.click();
    });
  }

  async function init() {
    wireEvents();
    try {
      const sess = await fetch('/api/studio/session').then((r) => r.json());
      if (sess.authenticated) {
        await showStudio();
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  }

  init();
})();
