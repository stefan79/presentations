/**
 * Live-demo plugin for reveal.js — embed a running web app with deeplinks,
 * with screenshot fallback for PDF export.
 *
 * Markup:
 *   <section data-demo="https://app.example.com/orders" data-demo-id="orders">
 *     <h2>Title</h2>
 *     <div class="demo-slot"></div>            <!-- optional; else appended -->
 *     <p class="fragment" data-fragment-index="1"
 *        data-demo-url="https://app.example.com/orders/42?tab=returns">Step 2</p>
 *   </section>
 *
 *  - data-demo           deeplink for the slide's first state
 *  - data-demo-id        file stem for screenshots (default demo<N>)
 *  - data-demo-url       on a fragment: advancing to it navigates the iframe
 *                        (needs an explicit data-fragment-index; stepping back
 *                        returns to the previous state)
 *
 * Screenshots live in <deck>/assets/demo/<id>-<state>.png, produced by
 *   make demo-shots NAME=<deck>
 * They are shown instead of the iframe in print-pdf mode, with ?static, or
 * when toggled with the D key. As fragments they follow the step, so the
 * PDF gets one correct page per state.
 *
 * URL variables: {base} (from ?base= or window.DEMO_VARS.base) and any key of window.DEMO_VARS, e.g.
 *   data-demo="{base}/?p=astronomy-shop&v=findings"
 *
 * Keys: D live/static · R reload state · O open state in new tab
 * Note: after clicking inside the app, keys go to the app — click the slide
 * margin (outside the frame) to hand the keyboard back to reveal.
 */
const RevealLiveDemo = {
  id: 'demo',
  init(deck) {
    const q = new URLSearchParams(location.search);
    const print = q.has('print-pdf');
    let live = !print && !q.has('static');
    const demos = [];
    const ZOOM = Number(window.DEMO_ZOOM || 1); // <1 renders the app larger-viewport and scales it down so more fits the frame
    // {var} tokens in data-demo / data-demo-url: window.DEMO_VARS plus ?base= (so kind <-> AWS is a URL switch)
    const VARS = Object.assign({}, window.DEMO_VARS || {});
    if (q.get('base')) VARS.base = q.get('base');
    const addParam = (u, k, v) => (/^https?:/.test(u) && !new RegExp('[?&]' + k + '=').test(u)) ? u + (u.includes('?') ? '&' : '?') + k + '=' + encodeURIComponent(v) : u;
    const withPresent = (u) => {
      if (window.DEMO_PRESENT) u = addParam(u, 'present', '1');
      const theme = q.get('theme') || window.DEMO_THEME;   // ?theme= on the deck URL overrides
      if (theme) u = addParam(u, 'theme', theme);
      return u;
    };
    const resolve = (u) => withPresent(String(u).replace(/\{(\w+)\}/g, (m, k) => (VARS[k] !== undefined ? VARS[k] : m)));

    deck.getRevealElement().querySelectorAll('section[data-demo]').forEach((sec, n) => {
      const id = sec.dataset.demoId || `demo${n}`;
      const states = [{ url: resolve(sec.dataset.demo), index: -1 }];
      sec.querySelectorAll('[data-demo-url]').forEach((el) => {
        states.push({ url: resolve(el.dataset.demoUrl), index: Number(el.dataset.fragmentIndex), el });
      });
      states.sort((a, b) => a.index - b.index);

      let slot = sec.querySelector('.demo-slot');
      if (!slot) { slot = document.createElement('div'); slot.className = 'demo-slot'; sec.appendChild(slot); }
      const frame = document.createElement('div');
      frame.className = 'demo-frame';
      states.forEach((s, k) => {
        const img = document.createElement('img');
        img.className = 'demo-shot' + (k ? ' fragment' : '');
        if (k) img.dataset.fragmentIndex = s.index;
        img.alt = '';
        img.src = `assets/demo/${id}-${k}.png`;
        img.onerror = () => { img.style.visibility = 'hidden'; };
        frame.appendChild(img);
      });
      // one caption per state, as fragments, so print/PDF pages show the right URL too
      const bar = document.createElement('div');
      bar.className = 'demo-url';
      states.forEach((s, k) => {
        const u = document.createElement('div');
        u.className = 'demo-url-state' + (k ? ' fragment' : '');
        if (k) u.dataset.fragmentIndex = s.index;
        u.innerHTML = '<b>●</b> ';
        u.append(label(s.url));
        bar.appendChild(u);
      });
      slot.append(frame, bar);

      demos.push({ sec, id, states, frame, bar, iframe: null, cur: 0 });
    });

    function label(u) {
      try { const x = new URL(u); return x.host + '  ·  ' + (x.searchParams.get('v') || 'home'); }
      catch { return u; }
    }
    function load(d, k, force) {
      d.cur = k;
      if (!live) return;
      if (!d.iframe) {
        d.iframe = document.createElement('iframe');
        d.iframe.setAttribute('allow', 'clipboard-read; clipboard-write; fullscreen');
        if (ZOOM !== 1) {
          d.iframe.style.width = (100 / ZOOM) + '%';
          d.iframe.style.height = (100 / ZOOM) + '%';
          d.iframe.style.transform = `scale(${ZOOM})`;
          d.iframe.style.transformOrigin = '0 0';
        }
        d.frame.appendChild(d.iframe);
        // an app inside the frame may grab keyboard focus (e.g. a prefilled chat input): hand it back to the deck so the arrow keys keep working
        d.iframe.addEventListener('load', () => {
          [200, 800, 2000, 4000].forEach((t) => setTimeout(() => {
            if (document.activeElement === d.iframe) { d.iframe.blur(); window.focus(); }
          }, t));
        });
      }
      if (force || d.iframe.dataset.url !== d.states[k].url) {
        d.iframe.dataset.url = d.states[k].url;
        d.iframe.src = d.states[k].url;
      }
    }
    function current() {
      const sec = deck.getCurrentSlide();
      return demos.find((d) => d.sec === sec);
    }
    function stateFor(d) {
      // highest state whose fragment is visible
      let k = 0;
      d.states.forEach((s, i) => { if (i && s.el && s.el.classList.contains('visible')) k = i; });
      return k;
    }
    function sync() {
      const d = current();
      if (d) load(d, stateFor(d));
    }
    function teardown() {
      demos.forEach((d) => {
        if (d.sec !== deck.getCurrentSlide() && d.iframe) { d.iframe.remove(); d.iframe = null; }
      });
    }

    deck.on('ready', sync);
    deck.on('slidechanged', () => { teardown(); sync(); });
    deck.on('fragmentshown', () => setTimeout(sync, 0));
    deck.on('fragmenthidden', () => setTimeout(sync, 0));

    deck.addKeyBinding({ keyCode: 68, key: 'D', description: 'Demo: toggle live / screenshots' }, () => {
      live = !live;
      demos.forEach((d) => { if (d.iframe) { d.iframe.remove(); d.iframe = null; } });
      sync();
    });
    deck.addKeyBinding({ keyCode: 82, key: 'R', description: 'Demo: reload current state' }, () => {
      const d = current(); if (d) load(d, d.cur, true);
    });
    deck.addKeyBinding({ keyCode: 79, key: 'O', description: 'Demo: open current state in new tab' }, () => {
      const d = current(); if (d) window.open(d.states[d.cur].url, '_blank', 'noopener');
    });

    // exposed for scripts/demo-shots.mjs
    window.__demoStates = () => demos.map((d) => ({
      id: d.id,
      urls: d.states.map((s) => s.url),
      size: { w: Math.round(d.frame.offsetWidth / ZOOM), h: Math.round(d.frame.offsetHeight / ZOOM) },
    }));
  },
};
