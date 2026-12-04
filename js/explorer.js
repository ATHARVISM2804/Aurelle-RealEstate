/* ==========================================================
   Residence explorer v2 — building → floor plate → unit (2D / 3D)
   Plans are rendered images (Google Flow); unit overlays are traced
   polygons in a 1000 × 562.5 space that matches the 16:9 plate image
   (see js/plates.js).
   ========================================================== */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const LEVELS = 16;
  const PENTHOUSE_FROM = 15;
  const VB_W = 1000, VB_H = 558;

  const COLORS = { blue: '#3a78e0', green: '#4f9a52', lilac: '#8f93ec', olive: '#c8c23a', navy: '#3438b0', orange: '#e2952d' };

  const PLANS = window.UNIT_PLANS;
  const ROOMS = window.UNIT_ROOMS;
  const ROOM_TYPES = window.ROOM_TYPES;
  const PLATES = window.FLOOR_PLATES;

  const $ = (s) => document.querySelector(s);
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const pad = (n) => String(n).padStart(2, '0');
  const img = (name) => `assets/img/${name}.webp`;

  /* availability and prices come from window.INVENTORY (js/config.js) */
  const INV = window.INVENTORY;
  function unitStatus(n, u) {
    const id = pad(n) + '-' + u.id;
    return INV.sold.includes(id) ? 'sold' : INV.reserved.includes(id) ? 'reserved' : 'available';
  }
  function unitPrice(n, u) {
    const v = INV.from[u.plan] * (1 + INV.perLevel * (n - 1));
    return `${INV.currency} ${(v / 1e6).toFixed(2)}M`;
  }
  const STATUS = { sold: 'Sold', reserved: 'Reserved', available: 'Available' };
  // what the visitor explores, for the assistant and lead tracking (js/track.js listens)
  const emit = (type, detail) => document.dispatchEvent(new CustomEvent('aurelle:' + type, { detail }));
  const code = (n, u) => pad(n) + '-' + u.id;

  function levelInfo(n) {
    const pent = n >= PENTHOUSE_FROM;
    const plate = pent ? PLATES.penthouse : PLATES.typical;
    const types = [...new Set(plate.units.map((u) => u.name))].join(' · ');
    const shared = pent ? 'Levels 15 & 16' : (n % 2 === 0 ? 'Levels 02, 04, 08 & 10' : 'Levels 01, 03, 05 & 07');
    const sold = plate.units.filter((u) => unitStatus(n, u) !== 'available').length;
    return { n, pent, plate, types, shared, sold, avail: plate.units.length - sold };
  }

  const ptsArr = (pts) => pts.trim().split(/\s+/).map((p) => p.split(',').map(Number));
  function bbox(pts) {
    const p = ptsArr(pts), xs = p.map((a) => a[0]), ys = p.map((a) => a[1]);
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  }
  const clipFor = (pts) => 'polygon(' + ptsArr(pts).map(([x, y]) => `${(x / VB_W) * 100}% ${(y / VB_H) * 100}%`).join(',') + ')';

  function drawOverlays(svg, plate, { mini = false, active = null, level = 0, onPick, onHover } = {}) {
    svg.innerHTML = '';
    plate.units.forEach((u) => {
      const st = level ? unitStatus(level, u) : 'available';
      const g = el('g', { class: 'u-shape' + (active === u.id ? ' is-active' : '') + (st !== 'available' ? ' is-' + st : ''), 'data-id': u.id }, svg);
      el('polygon', { points: u.pts, class: 'u-fill', fill: COLORS[u.color], 'fill-opacity': mini ? (active === u.id ? .85 : .12) : .42, stroke: COLORS[u.color], 'stroke-width': mini ? 6 : 2 }, g);
      if (mini) return;
      g.addEventListener('mouseenter', () => { svg.classList.add('has-hover'); g.classList.add('is-hover'); onHover && onHover(u); });
      g.addEventListener('mouseleave', () => { svg.classList.remove('has-hover'); g.classList.remove('is-hover'); onHover && onHover(null); });
      g.addEventListener('click', () => onPick(u));
    });
  }

  /* ---------- filters and the list of a level's residences ----------
     Phones show these (css): a plate drawn 360 px wide is a poor thing to aim a
     thumb at, so every residence is also a full-width row under it, and a
     visitor who only wants a two-bedroom can say so once. */
  const FILTERS = [['all', 'All'], ['oneBhk', '1 BHK'], ['oneBhkStudy', '1 BHK + Study'], ['twoBhk', '2 BHK'], ['pent', 'Penthouse']];
  const filter = { type: 'all', avail: false };
  const plateOf = (n) => (n >= PENTHOUSE_FROM ? PLATES.penthouse : PLATES.typical);
  const matches = (n, u) =>
    (filter.type === 'all' || u.plan === filter.type || (filter.type === 'pent' && (u.plan === 'threeBhk' || u.plan === 'fourBhk')))
    && (!filter.avail || unitStatus(n, u) === 'available');
  const matchCount = (n) => plateOf(n).units.filter((u) => matches(n, u)).length;
  const button = (cls, text) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; return b; };
  const phone = () => window.matchMedia('(max-width: 860px)').matches;

  /* ---------- phones: pinch, drag and double-tap on the unit plan ----------
     The plan renders are landscape with a wide white margin, so at rest the plan
     is framed on the drawing itself (the union of its rooms) rather than on the
     whole image; from there two fingers zoom up to 4x and one finger moves it. */
  const mid = (p) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
  const Zoom = {
    s: 1, x: 0, y: 0, fitS: 1, cx: 0, cy: 0, dw: 1, dh: 1, pts: new Map(), moved: false, lastTap: 0,
    init(ex) {
      this.ex = ex; this.card = $('.unit__card'); this.box = $('.unit__plans'); this.el = $('#unitZoom');
      const c = this.card;
      c.addEventListener('pointerdown', (e) => this.down(e));
      c.addEventListener('pointermove', (e) => this.move(e));
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => c.addEventListener(t, (e) => this.up(e)));
      addEventListener('resize', () => this.ex.unit && this.fit());
    },
    on() { return phone() && this.ex.unit && this.ex.room == null; },
    fit(animate) {
      if (!phone()) { this.el.style.transform = ''; this.card.style.touchAction = ''; return; }
      const key = this.ex.is3d ? 'd3' : 'd2', rs = this.ex.rooms || [];
      const W = this.box.offsetWidth, H = this.box.offsetHeight;
      if (!rs.length || !W) return;
      const x0 = Math.min(...rs.map((r) => r[key][0])), y0 = Math.min(...rs.map((r) => r[key][1]));
      const x1 = Math.max(...rs.map((r) => r[key][2])), y1 = Math.max(...rs.map((r) => r[key][3]));
      this.dw = (x1 - x0) / 100 * W; this.dh = (y1 - y0) / 100 * H;
      this.cx = ((x0 + x1) / 200 - .5) * W; this.cy = ((y0 + y1) / 200 - .5) * H;
      this.fitS = Math.min(this.card.clientWidth * .9 / this.dw, this.card.clientHeight * .82 / this.dh);
      this.set(this.fitS, -this.cx * this.fitS, -this.cy * this.fitS, animate);
    },
    set(s, x, y, animate) {
      s = Math.max(this.fitS, Math.min(this.fitS * 4, s));
      // the drawing may slide until its edge meets the framed area, no further: at rest it sits centred
      const hx = Math.max(0, (this.dw * s - this.card.clientWidth * .9) / 2), hy = Math.max(0, (this.dh * s - this.card.clientHeight * .82) / 2);
      const xc = -this.cx * s, yc = -this.cy * s;
      this.s = s;
      this.x = Math.max(xc - hx, Math.min(xc + hx, x));
      this.y = Math.max(yc - hy, Math.min(yc + hy, y));
      const zoomed = s > this.fitS * 1.02;
      this.el.style.transition = animate ? 'transform .45s cubic-bezier(.22, 1, .36, 1)' : '';
      this.el.style.transform = `translate(${this.x}px, ${this.y}px) scale(${s})`;
      // at rest a vertical swipe still scrolls the page; zoomed in, the plan takes every gesture
      this.card.style.touchAction = zoomed ? 'none' : 'pan-y';
      this.card.classList.toggle('is-zoomed', zoomed);
    },
    start() {
      const p = [...this.pts.values()], r = this.box.getBoundingClientRect();
      this.o = [r.left + r.width / 2, r.top + r.height / 2];
      this.g = { s: this.s, x: this.x, y: this.y, mid: mid(p), dist: p.length > 1 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0 };
    },
    down(e) {
      if (!this.on()) return;
      if (!this.pts.size) this.moved = false;
      this.pts.set(e.pointerId, [e.clientX, e.clientY]);
      this.start();
    },
    move(e) {
      if (!this.pts.has(e.pointerId)) return;
      this.pts.set(e.pointerId, [e.clientX, e.clientY]);
      const p = [...this.pts.values()], g = this.g, m = mid(p), o = this.o;
      if (p.length > 1 && g.dist) {
        const s = Math.max(this.fitS, Math.min(this.fitS * 4, g.s * Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) / g.dist)), k = s / g.s;
        // the point of the plan under the fingers stays under the fingers
        this.set(s, m[0] - o[0] - (g.mid[0] - o[0] - g.x) * k, m[1] - o[1] - (g.mid[1] - o[1] - g.y) * k);
        this.moved = true;
      } else if (this.s > this.fitS * 1.02) {
        const dx = m[0] - g.mid[0], dy = m[1] - g.mid[1];
        if (Math.abs(dx) + Math.abs(dy) > 6) this.moved = true;
        this.set(this.s, g.x + dx, g.y + dy);
      }
    },
    up(e) {
      if (!this.pts.delete(e.pointerId)) return;
      if (this.pts.size) return this.start();
      if (e.type !== 'pointerup' || this.moved) return;
      // double tap: in on the spot tapped, or back out to the whole plan
      const now = performance.now();
      if (now - this.lastTap > 320) { this.lastTap = now; return; }
      this.lastTap = 0;
      if (this.s > this.fitS * 1.5) return this.fit(true);
      const s = this.fitS * 2.4, k = s / this.s, dx = e.clientX - this.o[0], dy = e.clientY - this.o[1];
      this.set(s, dx - (dx - this.x) * k, dy - (dy - this.y) * k, true);
    },
  };

  const Explorer = {
    level: 4,
    unit: null,
    is3d: false,
    busy: false,

    init() {
      this.root = $('#explorer');
      this.stage = $('#xpStage');
      this.plateEl = $('#plate');
      this.svg = $('#plateSvg');
      this.tip = $('#xpTip');

      const ol = $('#rulerXp');
      for (let n = LEVELS; n >= 1; n--) {
        const li = document.createElement('li');
        li.textContent = pad(n);
        li.dataset.level = n;
        li.addEventListener('click', () => this.switchLevel(n));
        ol.appendChild(li);
      }
      $('#lvlUp').addEventListener('click', () => this.level < LEVELS && this.switchLevel(this.level + 1));
      $('#lvlDown').addEventListener('click', () => this.level > 1 && this.switchLevel(this.level - 1));
      const fbox = $('#xpFilters');
      FILTERS.forEach(([k, label]) => {
        const b = button('xp-chip', label);
        b.dataset.type = k;
        b.addEventListener('click', () => { filter.type = k; this.applyFilter(); });
        fbox.appendChild(b);
      });
      const av = button('xp-chip xp-chip--avail', 'Available only');
      av.addEventListener('click', () => { filter.avail = !filter.avail; this.applyFilter(); });
      fbox.appendChild(av);
      $('#unitShare').addEventListener('click', () => this.share());
      Zoom.init(this);
      $('#backBuilding').addEventListener('click', () => this.close());
      $('#backFloor').addEventListener('click', () => this.backToFloor());
      $('#view3d').addEventListener('click', () => this.toggle3d());
      $('#roomvBack').addEventListener('click', () => this.closeRoom());
      $('#roomvPrev').addEventListener('click', () => this.stepRoom(-1));
      $('#roomvNext').addEventListener('click', () => this.stepRoom(1));
      this.root.addEventListener('mousemove', (e) => { this.tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`; });
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || this.root.style.visibility !== 'visible') return;
        this.whenFree(() => (this.room != null ? this.closeRoom() : this.unit ? this.backToFloor() : this.close()));
      });
      // warm the decoder for every plan so the first open is instant
      const urls = [PLATES.typical.img, PLATES.penthouse.img, ...Object.values(PLANS).flatMap((p) => [p.d2, p.d3])];
      setTimeout(() => urls.forEach((u) => { const i = new Image(); i.src = img(u); i.decode().catch(() => {}); }), 4000);
    },

    fillFloor(n) {
      const info = levelInfo(n);
      this.level = n;
      this.plate = info.plate;
      $('#floorTitle').textContent = 'Level ' + pad(n);
      $('#floorTypes').textContent = info.types;
      $('#floorShared').textContent = 'Floorplate shared with ' + info.shared.toLowerCase();
      $('#floorCaption').textContent = info.plate.caption;
      $('#plateImg').src = img(info.plate.img);
      $('#plateFocus').src = img(info.plate.img);
      gsap.set('#plateFocus', { opacity: 0 });
      drawOverlays(this.svg, info.plate, {
        level: n,
        onPick: (u) => this.openUnit(u),
        onHover: (u) => {
          if (u) {
            const st = unitStatus(n, u);
            this.tip.innerHTML = '';
            const b = document.createElement('b'); b.textContent = u.name;
            const i = document.createElement('i'); i.textContent = st === 'available' ? 'From ' + unitPrice(n, u) : STATUS[st];
            this.tip.append(b, i);
          }
          this.tip.classList.toggle('is-on', !!u);
        },
      });
      document.querySelectorAll('#rulerXp li').forEach((li) => li.classList.toggle('is-on', +li.dataset.level === n));
      $('#lvlUp').disabled = n >= LEVELS;
      $('#lvlDown').disabled = n <= 1;
      this.applyFilter();
      return info;
    },

    // the chips, the level strip (levels with nothing that matches are dimmed) and the list
    applyFilter() {
      document.querySelectorAll('#xpFilters .xp-chip').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.type ? b.dataset.type === filter.type : filter.avail)));
      document.querySelectorAll('#rulerXp li').forEach((li) => li.classList.toggle('is-none', !matchCount(+li.dataset.level)));
      const n = this.level, units = this.plate.units.filter((u) => matches(n, u));
      this.svg.querySelectorAll('.u-shape').forEach((g) => g.classList.toggle('is-off', !units.some((u) => u.id === g.dataset.id)));
      const rows = units.map((u) => {
        const st = unitStatus(n, u), li = document.createElement('li'), b = button('xp-row', '');
        b.dataset.status = st;
        b.innerHTML = '<i></i><span class="xp-row__main"><b></b><small></small></span><span class="xp-row__side"><b></b><small></small></span>';
        b.firstChild.style.background = COLORS[u.color];
        const [name, sub, price, status] = b.querySelectorAll('b, small');
        name.textContent = u.name;
        sub.textContent = `${u.pos} · ${u.areas[2]} sq ft`;
        price.textContent = st === 'sold' ? 'Sold' : unitPrice(n, u);
        status.textContent = st === 'sold' ? 'Ask about similar' : st === 'reserved' ? 'Reserved' : 'From · Available';
        b.setAttribute('aria-label', `${u.name}, ${u.pos}, ${STATUS[st]}. Open the plan.`);
        b.addEventListener('click', () => this.openUnit(u));
        li.appendChild(b);
        return li;
      });
      if (!rows.length) {
        // nothing here: point to the nearest level that has a match
        let near = 0;
        for (let d = 1; d < LEVELS && !near; d++) for (const m of [n + d, n - d]) if (m >= 1 && m <= LEVELS && matchCount(m)) { near = m; break; }
        const li = document.createElement('li');
        li.className = 'xp-none';
        li.textContent = near ? 'Nothing on this level matches. ' : 'No residence matches these filters.';
        if (near) { const go = button('link', 'Go to level ' + pad(near)); go.addEventListener('click', () => this.switchLevel(near)); li.appendChild(go); }
        rows.push(li);
      }
      $('#xpList').replaceChildren(...rows);
    },

    // beamY: viewport y of the light beam, so the plate rises out of that floor
    open(n, beamY) {
      if (this.busy) return;
      this.busy = true;
      window.lenis && window.lenis.stop();
      this.fillFloor(n);
      this.lastFocus = document.activeElement;
      this.root.setAttribute('aria-hidden', 'false');
      setTimeout(() => this.root.style.visibility === 'visible' && $('#backBuilding').focus({ preventScroll: true }), 1300);
      emit('explorer_opened', { level: n });
      const fromY = (beamY ?? innerHeight / 2) - innerHeight / 2;
      gsap.set(this.root, { visibility: 'visible', opacity: 1 });
      gsap.set('#floorView', { visibility: 'visible', opacity: 1 });
      gsap.set('#unitView', { visibility: 'hidden', opacity: 0 });
      gsap.set(this.stage, { visibility: 'visible', opacity: 1, x: 0, y: 0, scale: 1 });
      gsap.set('#plateImg', { filter: 'none' });
      gsap.timeline()
        .add(() => { this.busy = false; }, 1.15) // units clickable as soon as the plate has landed
        .fromTo('.explorer__dim', { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.inOut' }, 0)
        .fromTo('.explorer__grid', { opacity: 0 }, { opacity: 1, duration: .8 }, .3)
        .fromTo(this.plateEl,
          { y: fromY, rotateX: 74, scale: .46, opacity: 0 },
          { y: 0, rotateX: 0, scale: 1, opacity: 1, duration: 1.5, ease: 'expo.inOut' }, .1)
        .fromTo('#plateSvg .u-shape', { opacity: 0 }, { opacity: 1, stagger: .06, duration: .5, clearProps: 'opacity' }, 1.1)
        .fromTo('#floorView .xp-head > *, .plate__tag, #floorCaption, #rulerXp', { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: .04, duration: .7, ease: 'power3.out' }, 1);
    },

    // clicks during a transition are queued, never dropped
    whenFree(fn) { if (this.busy) setTimeout(() => this.whenFree(fn), 80); else fn(); },

    switchLevel(n) {
      if (this.busy) return this.whenFree(() => this.switchLevel(n));
      if (n === this.level) return;
      emit('level_switched', { level: n });
      if (this.unit) this.backToFloor(true);
      const up = n > this.level;
      gsap.timeline()
        .to(this.plateEl, { y: up ? 40 : -40, opacity: 0, duration: .3, ease: 'power2.in' })
        .add(() => this.fillFloor(n))
        .fromTo(this.plateEl, { y: up ? -40 : 40, opacity: 0 }, { y: 0, opacity: 1, duration: .55, ease: 'power3.out' })
        .fromTo('#plateSvg .u-shape', { opacity: 0 }, { opacity: 1, stagger: .05, duration: .4, clearProps: 'opacity' }, '<.15');
    },

    close() {
      if (this.busy) return this.whenFree(() => this.close());
      this.busy = true;
      emit('explorer_closed', {});
      gsap.timeline({ onComplete: () => {
        gsap.set([this.root, '#floorView', '#unitView', this.stage], { visibility: 'hidden' });
        this.unit = null; this.busy = false;
        this.root.setAttribute('aria-hidden', 'true');
        this.root.classList.remove('is-unit');
        this.syncDock(null);
        window.lenis && window.lenis.start();
        if (this.lastFocus && document.contains(this.lastFocus)) this.lastFocus.focus({ preventScroll: true });
      } })
        .to('#floorView .xp-head > *, .plate__tag, #floorCaption, #rulerXp', { opacity: 0, duration: .3 })
        .to(this.plateEl, { rotateX: 74, scale: .46, opacity: 0, duration: .9, ease: 'expo.in' }, 0)
        .to('.explorer__grid', { opacity: 0, duration: .5 }, .2)
        .to('.explorer__dim', { opacity: 0, duration: .7 }, .3)
        .to(this.root, { opacity: 0, duration: .3 }, .75);
    },

    openUnit(u) {
      if (this.busy) return this.whenFree(() => this.openUnit(u));
      this.busy = true;
      this.unit = u;
      emit('unit_opened', { code: code(this.level, u), plan: u.plan, name: u.name, level: this.level, status: unitStatus(this.level, u) });
      this.tip.classList.remove('is-on');
      const info = levelInfo(this.level);
      const plan = PLANS[u.plan];
      $('#unitLevel').textContent = 'Level ' + pad(this.level);
      $('#unitTitle').textContent = u.name;
      $('#unitType').textContent = u.type;
      $('#unitShared').textContent = info.shared;
      $('#unitPos').textContent = u.pos;
      const st = unitStatus(this.level, u);
      $('#unitPrice').textContent = st === 'sold' ? 'Sold' : 'From ' + unitPrice(this.level, u);
      $('#unitStatus').textContent = STATUS[st];
      $('#unitStatus').dataset.status = st;
      $('#unitEnquire').dataset.unit = `${u.name} · Level ${pad(this.level)} · Unit ${u.id}`;
      // the first word alone is the label on phones (css: .pill__more)
      $('#unitEnquire').firstChild.textContent = st === 'sold' ? 'Ask' : 'Enquire';
      $('#unitEnquire .pill__more').textContent = st === 'sold' ? ' about similar residences' : ' about this residence';
      $('#unitAreas').replaceChildren(...[['Apartment area', u.areas[0]], ['Balcony area', u.areas[1]], ['Total area', u.areas[2]]].map(([k, v]) => {
        const li = document.createElement('li');
        li.textContent = `${k} = ${v} sq ft`;
        return li;
      }));
      $('#unitFacts').replaceChildren(...[['Total area', u.areas[2] + ' sq ft'], ['Apartment', u.areas[0] + ' sq ft'], ['Balcony', u.areas[1] + ' sq ft'],
        ['Position', u.pos], ['Floorplate', info.shared]].flatMap(([k, v]) => {
        const dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = k; dd.textContent = v;
        return [dt, dd];
      }));
      this.root.classList.add('is-unit');
      this.syncDock(u);
      $('#unitView').scrollTop = 0;
      $('#plan2d').src = img(plan.d2);
      $('#plan3d').src = img(plan.d3);
      gsap.set('#entryMark', { left: plan.entry[0] + '%', top: plan.entry[1] + '%' });
      $('#keyImg').src = img(info.plate.img);
      drawOverlays($('#keySvg'), info.plate, { mini: true, active: u.id });
      this.is3d = false;
      gsap.set('#plan2d', { opacity: 1, rotateX: 0, scale: 1 });
      gsap.set('#plan3d', { opacity: 0, rotateX: -18, scale: .94 });
      gsap.set('.unit__card .reveal--2d', { opacity: 1 });
      $('#view3d').firstChild.textContent = 'View in 3D ';
      this.buildRooms(u);
      Zoom.fit(); // phones: frame the drawing (the unit view is laid out already, just not visible yet)

      // isolate the unit, then zoom the plate toward it
      const b = bbox(u.pts);
      const r = this.plateEl.getBoundingClientRect();
      const cx = ((b.x0 + b.x1) / 2 / VB_W - .5) * r.width;
      const cy = ((b.y0 + b.y1) / 2 / VB_H - .5) * r.height;
      const z = Math.min(2.6, .7 / Math.max((b.x1 - b.x0) / VB_W, (b.y1 - b.y0) / VB_H * (r.height / r.width)));
      $('#plateFocus').style.clipPath = clipFor(u.pts);
      gsap.timeline({ onComplete: () => { this.busy = false; } })
        .to('#plateSvg .u-shape:not([data-id="' + u.id + '"])', { opacity: 0, duration: .35 }, 0)
        .to('#plateImg', { filter: 'brightness(.18) saturate(.4)', duration: .5 }, 0)
        .to('#plateFocus', { opacity: 1, duration: .5 }, 0)
        .to('#floorView .xp-head > *, .plate__tag, #floorCaption', { opacity: 0, duration: .3 }, 0)
        .to(this.stage, { x: -cx * z, y: -cy * z, scale: z, duration: 1, ease: 'expo.inOut' }, .2)
        .fromTo('#unitChips, #unitFacts', { opacity: 0 }, { opacity: 1, duration: .5 }, 1.5)
        .to(this.stage, { opacity: 0, duration: .45 }, .95)
        .set('#floorView', { visibility: 'hidden' })
        .set('#unitView', { visibility: 'visible', opacity: 1 }, 1.05)
        .fromTo('.unit__card', { opacity: 0, scale: .96, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 1, ease: 'expo.out' }, 1.05)
        .fromTo('#unitView .xp-head > *', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .05, duration: .7, ease: 'power3.out' }, 1.15)
        .fromTo('.unit__card .reveal', { opacity: 0 }, { opacity: 1, stagger: .06, duration: .5 }, 1.4)
        .fromTo('#unitRooms', { opacity: 0 }, { opacity: 1, duration: .4 }, 1.6);
      // outline the rooms once so it is clear they can be opened (outside the timeline, so it never holds `busy`)
      gsap.delayedCall(1.8, () => $('#unitRooms').classList.add('is-hint'));
      gsap.delayedCall(3.4, () => $('#unitRooms').classList.remove('is-hint'));
    },

    /* ---------- rooms: zoom into the plan, then open the room's render ---------- */
    buildRooms(u) {
      this.rooms = ROOMS[u.plan] || [];
      this.room = null;
      const box = $('#unitRooms');
      box.replaceChildren(...this.rooms.map((r, i) => {
        const b = document.createElement('button');
        b.className = 'unit__room';
        const label = document.createElement('span');
        label.textContent = this.roomName(r);
        b.setAttribute('aria-label', 'Step inside: ' + label.textContent);
        b.appendChild(label);
        b.addEventListener('click', () => this.openRoom(i));
        return b;
      }));
      this.placeRooms();
      // phones: the same rooms as a row of buttons (a 30 px box on a plan is no target for a thumb)
      $('#unitChips').replaceChildren(...this.rooms.map((r, i) => {
        const b = button('xp-chip', this.roomName(r));
        b.addEventListener('click', () => { $('.unit__card').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); this.openRoom(i); });
        return b;
      }));
      gsap.set('#roomView', { visibility: 'hidden', opacity: 0 });
    },

    // phones: while a residence is open, the bottom bar enquires about that residence
    syncDock(u) {
      const cta = document.querySelector('.dock__cta'), wa = $('#dockWa');
      if (!cta) return;
      if (u) {
        cta.dataset.enquire = 'unit';
        cta.dataset.unit = `${u.name} · Level ${pad(this.level)} · Unit ${u.id}`;
        cta.firstChild.textContent = unitStatus(this.level, u) === 'sold' ? 'Ask about similar ' : 'Enquire ';
        if (wa && window.Leads) wa.href = window.Leads.wa(`Hello, I’m interested in the ${u.name} on level ${pad(this.level)} (unit ${u.id}) at Aurelle Residence. Could you share availability and prices?`);
      } else {
        cta.dataset.enquire = 'viewing';
        delete cta.dataset.unit;
        cta.firstChild.textContent = 'Book a viewing ';
        if (wa && $('#waBtn')) wa.href = $('#waBtn').href;
      }
    },

    // a link that opens this residence: the phone's own share sheet, or the clipboard
    share() {
      if (!this.unit) return;
      const u = this.unit, b = $('#unitShare');
      const url = `${location.origin}${location.pathname}?unit=${code(this.level, u)}`;
      const said = (msg) => { b.firstChild.textContent = msg + ' '; setTimeout(() => { b.firstChild.textContent = 'Share '; }, 1800); };
      if (navigator.share) navigator.share({ title: `${u.name}, level ${pad(this.level)} · Aurelle Residence`, url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => said('Link copied'), () => said('Copy failed'));
    },

    roomName: (r) => r.name || ROOM_TYPES[r.type].name,

    placeRooms() {
      const key = this.is3d ? 'd3' : 'd2';
      [...$('#unitRooms').children].forEach((b, i) => {
        const [x0, y0, x1, y1] = this.rooms[i][key];
        Object.assign(b.style, { left: x0 + '%', top: y0 + '%', width: (x1 - x0) + '%', height: (y1 - y0) + '%' });
      });
    },

    fillRoom(i) {
      const r = this.rooms[i], t = ROOM_TYPES[r.type];
      this.room = i;
      $('#roomvTitle').textContent = this.roomName(r);
      $('#roomvLine').textContent = t.line;
      $('#roomvMeta').textContent = `Level ${pad(this.level)} · ${this.unit.name}`;
      $('#roomvCount').textContent = `${pad(i + 1)} / ${pad(this.rooms.length)}`;
    },

    // the 2D plan image's box on screen (the 3D model is framed to match it exactly)
    planRect() { return $('#unitZoom').getBoundingClientRect(); },

    // a room opens as a live 3D model: the flat plan lifts into walls and the camera flies in
    openRoom(i) {
      if (this.busy) return this.whenFree(() => this.openRoom(i));
      this.busy = true;
      this.fillRoom(i);
      emit('room_opened', { code: code(this.level, this.unit), room: this.rooms[i] && this.rooms[i].type });
      const plan = PLANS[this.unit.plan].d2;
      gsap.set('#roomView', { visibility: 'visible', opacity: 0 });
      gsap.set('.roomv__text > *, .roomv__back, .roomv__nav, .roomv__tip', { opacity: 0 });
      Model3D.open(plan, this.rooms[i].d2, this.planRect()).then(({ tl: fly }) => {
        gsap.timeline({ onComplete: () => { this.busy = false; } })
          .to('.unit__card .reveal, #unitRooms', { opacity: 0, duration: .3 }, 0)
          .to('#roomView', { opacity: 1, duration: this.is3d ? .6 : .25 }, 0)
          .to(['#plan2d', '#plan3d'], { opacity: 0, duration: .3 }, .2)
          .add(fly.play(), 0)
          .fromTo('.roomv__text > *, .roomv__back, .roomv__nav', { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: .06, duration: .7, ease: 'power3.out' }, 1.3)
          .fromTo('.roomv__tip', { opacity: 0 }, { opacity: .5, duration: .6 }, 1.9);
      }).catch(() => { this.busy = false; });
    },

    stepRoom(dir) {
      if (this.room == null) return;
      if (this.busy) return this.whenFree(() => this.stepRoom(dir));
      this.busy = true;
      const i = (this.room + dir + this.rooms.length) % this.rooms.length;
      gsap.timeline({ onComplete: () => { this.busy = false; } })
        .to('.roomv__text > *', { opacity: 0, y: -12, duration: .25, stagger: .03 }, 0)
        .add(() => this.fillRoom(i), .3)
        .add(Model3D.focus(this.rooms[i].d2), .1)
        .fromTo('.roomv__text > *', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .05, duration: .6, ease: 'power3.out' }, .9);
    },

    closeRoom(instant) {
      if (this.room == null) return;
      const planOpacity = () => {
        gsap.set('#plan2d', { opacity: this.is3d ? 0 : 1 });
        gsap.set('#plan3d', { opacity: this.is3d ? 1 : 0 });
      };
      if (instant) {
        this.room = null;
        Model3D.stop();
        gsap.set('#roomView', { visibility: 'hidden', opacity: 0 });
        planOpacity();
        gsap.set('#unitRooms, .unit__card .reveal:not(.reveal--2d)', { opacity: 1 });
        gsap.set('.unit__card .reveal--2d', { opacity: this.is3d ? 0 : 1 });
        return;
      }
      if (this.busy) return this.whenFree(() => this.closeRoom());
      this.busy = true;
      this.room = null;
      const show = this.is3d ? '#plan3d' : '#plan2d';
      gsap.timeline({ onComplete: () => { this.busy = false; } })
        .to('.roomv__text > *, .roomv__back, .roomv__nav, .roomv__tip', { opacity: 0, duration: .25 }, 0)
        .add(Model3D.close(this.planRect()), 0)
        .set(show, { opacity: 1 }, 1.45)
        .to('#roomView', { opacity: 0, duration: this.is3d ? .6 : .25 }, 1.5)
        .set('#roomView', { visibility: 'hidden' })
        .add(() => Model3D.stop())
        .to('#unitRooms, .unit__card .reveal:not(.reveal--2d)', { opacity: 1, duration: .4 }, 1.6)
        .to('.unit__card .reveal--2d', { opacity: this.is3d ? 0 : 1, duration: .4 }, 1.6);
    },

    backToFloor(instant) {
      if (!instant && this.busy) return this.whenFree(() => this.backToFloor());
      this.closeRoom(true);
      this.unit = null;
      this.root.classList.remove('is-unit');
      this.syncDock(null);
      const restore = () => {
        gsap.set('#unitView', { visibility: 'hidden', opacity: 0 });
        gsap.set('#floorView', { visibility: 'visible', opacity: 1 });
        gsap.set(this.stage, { visibility: 'visible', opacity: 1 });
        gsap.set('#plateImg', { filter: 'none' });
        gsap.set('#plateFocus', { opacity: 0 });
        gsap.set('#plateSvg .u-shape', { clearProps: 'opacity' });
        gsap.set('#floorView .xp-head > *, .plate__tag, #floorCaption', { opacity: 1, y: 0 });
      };
      if (instant) { restore(); gsap.set(this.stage, { x: 0, y: 0, scale: 1 }); return; }
      if (this.busy) return this.whenFree(() => this.backToFloor());
      this.busy = true;
      gsap.timeline({ onComplete: () => { this.busy = false; } })
        .to('#unitView', { opacity: 0, duration: .35 })
        .add(restore)
        .fromTo(this.stage, { opacity: 0 }, { opacity: 1, duration: .35 })
        .to(this.stage, { x: 0, y: 0, scale: 1, duration: 1, ease: 'expo.inOut' }, '<')
        .fromTo('#floorView .xp-head > *, .plate__tag, #floorCaption', { opacity: 0 }, { opacity: 1, stagger: .03, duration: .5 }, '-=.4');
    },

    toggle3d() {
      if (!this.unit) return;
      if (this.busy) return this.whenFree(() => this.toggle3d());
      if (this.room != null) { this.closeRoom(); return this.whenFree(() => this.toggle3d()); }
      this.is3d = !this.is3d;
      emit('toggle_3d', { code: code(this.level, this.unit), on: this.is3d });
      gsap.to('#unitRooms', { opacity: 0, duration: .3, onComplete: () => { this.placeRooms(); Zoom.fit(true); gsap.to('#unitRooms', { opacity: 1, duration: .5, delay: .6 }); } });
      $('#view3d').firstChild.textContent = this.is3d ? 'View in 2D ' : 'View in 3D ';
      const show = this.is3d ? '#plan3d' : '#plan2d', hide = this.is3d ? '#plan2d' : '#plan3d';
      gsap.timeline()
        .to(hide, { opacity: 0, rotateX: this.is3d ? 22 : -18, scale: .94, duration: .7, ease: 'power3.in' }, 0)
        .to(show, { opacity: 1, rotateX: 0, scale: 1, duration: 1, ease: 'expo.out' }, .35)
        .to('.unit__card .reveal--2d', { opacity: this.is3d ? 0 : 1, duration: .4 }, 0);
    },

    // jump straight to one residence from outside the explorer (the assistant's "View in 3D")
    goto(n, unitId) {
      const u = (n >= PENTHOUSE_FROM ? PLATES.penthouse : PLATES.typical).units.find((x) => x.id === unitId);
      if (!u || n < 1 || n > LEVELS) return false;
      const show = () => this.whenFree(() => {
        if (this.unit && this.unit.id === u.id && this.level === n) return;
        if (this.unit) this.backToFloor(true);
        this.whenFree(() => this.openUnit(u));
      });
      if (getComputedStyle(this.root).visibility === 'hidden') { this.open(n); this.whenFree(show); }
      else { if (n !== this.level) this.switchLevel(n); this.whenFree(show); }
      return true;
    },
  };

  window.Explorer = Explorer;
  window.levelInfo = levelInfo;
  window.EXPLORER_LEVELS = LEVELS;
})();
