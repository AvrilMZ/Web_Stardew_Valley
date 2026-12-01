/* ============================================================
   app.js — Lógica de navegación, render y efectos
   El contenido de cada subsección se carga desde content/ con fetch().
   ============================================================ */
import { DOCS } from './data/index.js';
import { SFX } from './sound.js';

(function () {
        'use strict';

        /* ---------- Render de mermaid ---------- */
        let mermaidReady = false;

        function initMermaid() {
                if (mermaidReady || !window.mermaid) return false;
                window.mermaid.initialize({
                        startOnLoad: false,
                        securityLevel: 'loose',
                        htmlLabels: false,
                        theme: 'base',
                        themeVariables: {
                                fontFamily: 'VT323, "Courier New", monospace',
                                fontSize: '17px',
                                primaryColor: '#f7e2b8',
                                primaryTextColor: '#3b2410',
                                primaryBorderColor: '#4a2f1a',
                                lineColor: '#8b5a2b',
                                secondaryColor: '#d9a566',
                                tertiaryColor: '#e8c98f',
                                noteBkgColor: '#e8c44a',
                                noteTextColor: '#3b2410',
                                noteBorderColor: '#4a2f1a'
                        },
                        flowchart: {
                                curve: 'basis',
                                htmlLabels: false,
                                useMaxWidth: true,
                                nodeSpacing: 45,
                                rankSpacing: 55
                        }
                });
                mermaidReady = true;
                return true;
        }

        let mermaidLoading = null;

        function loadMermaid() {
                if (window.mermaid) return Promise.resolve();
                if (!mermaidLoading) {
                        mermaidLoading = new Promise(function (resolve, reject) {
                                const script = document.createElement('script');
                                script.src = 'js/vendor/mermaid.min.js?v=2';
                                script.onload = function () { resolve(); };
                                script.onerror = function () {
                                        mermaidLoading = null;
                                        reject(new Error('no se pudo cargar js/vendor/mermaid.min.js'));
                                };
                                document.head.appendChild(script);
                        });
                }
                return mermaidLoading;
        }

        function showDiagramError(nodes, message) {
                nodes.forEach(function (node) {
                        if (node.querySelector('svg')) return;
                        node.classList.add('mermaid-error');
                        node.textContent = message;
                });
        }

        async function renderDiagrams() {
                const nodes = els.panel.querySelectorAll('div.mermaid:not([data-processed])');
                if (!nodes.length) return;

                try {
                        await loadMermaid();
                } catch (err) {
                        showDiagramError(nodes, 'No se pudo cargar Mermaid: ' + err.message +
                                '. Recargá con Ctrl+F5.');
                        return;
                }

                if (!initMermaid()) return;
                try {
                        /* Esperamos a la fuente (con límite) para que Mermaid mida el texto final. */
                        if (document.fonts && document.fonts.ready) {
                                await Promise.race([
                                        document.fonts.ready,
                                        new Promise(function (resolve) { setTimeout(resolve, 1500); })
                                ]);
                        }
                        await window.mermaid.run({ nodes: nodes });
                } catch (err) {
                        console.error('No se pudieron renderizar los diagramas:', err);
                        showDiagramError(nodes, 'Error al renderizar el diagrama: ' + err.message);
                }
        }

        const els = {
                brand: document.getElementById('brandLink'),
                tabs: document.getElementById('mainTabs'),
                sidebar: document.getElementById('sidebar'),
                panel: document.getElementById('contentPanel'),
                dialogue: document.getElementById('dialogueText'),
                soundBtn: document.getElementById('soundToggle'),
                soundIcon: document.getElementById('soundIcon')
        };

        const state = { section: null, sub: null };

        /* ---------- Caché de HTML ---------- */
        const htmlCache = new Map();   // url -> HTML ya descargado
        const inFlight = new Map();    // url -> petición en curso (evita duplicados)
        let renderId = 0;              // descarta respuestas de navegaciones anteriores

        /* ---------- Índice plano para "anterior / siguiente" ---------- */
        const FLAT = [];
        DOCS.forEach(function (sec) {
                sec.subsections.forEach(function (sub) {
                        FLAT.push({ section: sec, sub: sub });
                });
        });

        /* ---------- Utilidades ---------- */
        function findIndex(sectionId, subId) {
                for (let i = 0; i < FLAT.length; i++) {
                        if (FLAT[i].section.id === sectionId && FLAT[i].sub.id === subId) return i;
                }
                return 0;
        }

        function neighbours() {
                const idx = findIndex(state.section.id, state.sub.id);
                return { prev: FLAT[idx - 1] || null, next: FLAT[idx + 1] || null };
        }

        function routeFromHash() {
                const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
                const parts = raw.split('/');
                const sId = parts[0];
                const subId = parts[1];

                let section = DOCS.find(function (s) { return s.id === sId; }) || DOCS[0];
                let sub = section.subsections.find(function (x) { return x.id === subId; }) || section.subsections[0];
                return { section: section, sub: sub };
        }

        function navigate(sectionId, subId) {
                location.hash = '#/' + sectionId + '/' + subId;
        }

        /* ---------- Carga de contenido ---------- */
        const IS_LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';

        function loadHtml(section, sub) {
                const url = 'content/' + section.id + '/' + sub.file;

                /* En desarrollo se salta la caché para ver los cambios al instante */
                if (!IS_LOCAL && htmlCache.has(url)) return Promise.resolve(htmlCache.get(url));
                if (inFlight.has(url)) return inFlight.get(url);

                const req = fetch(url, { cache: IS_LOCAL ? 'no-store' : 'default' })
                        .then(function (res) {
                                if (!res.ok) throw new Error('HTTP ' + res.status);
                                return res.text();
                        })
                        .then(function (html) {
                                htmlCache.set(url, html);
                                inFlight.delete(url);
                                return html;
                        })
                        .catch(function (err) {
                                inFlight.delete(url);
                                throw err;
                        });

                inFlight.set(url, req);
                return req;
        }

        function errorHtml() {
                const hint = location.protocol === 'file:'
                        ? 'Si abrís el <code>index.html</code> directamente con <code>file://</code>, el navegador bloquea <code>fetch()</code>. Serví la carpeta con <code>python3 -m http.server</code> y entrá a <code>http://localhost:8000</code>.'
                        : 'Revisá que exista el archivo dentro de <code>content/</code> y que la página se sirva por HTTP.';
                return '<div class="warn"><strong>No se pudo cargar el contenido.</strong> ' + hint + '</div>';
        }

        /* ---------- Efecto máquina de escribir ---------- */
        let typeTimer = null;
        function typeText(el, text) {
                clearTimeout(typeTimer);
                el.textContent = '';
                let i = 0;
                (function step() {
                        if (i >= text.length) return;
                        el.textContent += text.charAt(i++);
                        typeTimer = setTimeout(step, 12);
                })();
        }

        /* ---------- Render: pestañas principales ---------- */
        function renderTabs() {
                els.tabs.innerHTML = '';
                DOCS.forEach(function (sec, i) {
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        btn.className = 'tab' + (sec.id === state.section.id ? ' active' : '');
                        btn.setAttribute('role', 'tab');
                        btn.setAttribute('aria-selected', sec.id === state.section.id ? 'true' : 'false');
                        btn.innerHTML = (sec.icon || '') + '<span class="tab-label">' + sec.label + '</span>' +
                                '<span class="tab-key">' + (i + 1) + '</span>';

                        btn.addEventListener('mouseenter', function () {
                                SFX.hover();
                                typeText(els.dialogue, sec.hint);
                                loadHtml(sec, sec.subsections[0]).catch(function () { });
                        });

                        btn.addEventListener('click', function () {
                                if (state.section.id === sec.id) { SFX.deny(); return; }
                                SFX.tab();
                                navigate(sec.id, sec.subsections[0].id);
                        });

                        els.tabs.appendChild(btn);
                });
        }

        /* ---------- Render: barra lateral ---------- */
        function renderSidebar() {
                els.sidebar.innerHTML = '';

                const header = document.createElement('h2');
                header.className = 'sidebar-title';
                header.textContent = 'Contenido';
                els.sidebar.appendChild(header);

                const list = document.createElement('ul');
                list.className = 'sub-list';

                state.section.subsections.forEach(function (sub) {
                        const li = document.createElement('li');
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        btn.className = 'sub-btn' + (sub.id === state.sub.id ? ' active' : '');
                        btn.innerHTML = '<span class="sub-marker">▸</span><span>' + sub.label + '</span>';

                        btn.addEventListener('mouseenter', function () {
                                SFX.hover();
                                typeText(els.dialogue, sub.hint);
                                loadHtml(state.section, sub).catch(function () { });
                        });

                        btn.addEventListener('click', function () {
                                if (state.sub.id === sub.id) { SFX.deny(); return; }
                                SFX.click();
                                navigate(state.section.id, sub.id);
                        });

                        li.appendChild(btn);
                        list.appendChild(li);
                });

                els.sidebar.appendChild(list);

                const counter = document.createElement('p');
                counter.className = 'sidebar-counter';
                counter.textContent =
                        (state.section.subsections.indexOf(state.sub) + 1) +
                        ' / ' + state.section.subsections.length;
                els.sidebar.appendChild(counter);
        }

        /* ---------- Render: panel de contenido ---------- */
        function panelMarkup(body, prev, next) {
                return '<div class="panel-head">' +
                        '<span class="panel-icon">' + (state.section.icon || '') + '</span>' +
                        '<div class="panel-head-text">' +
                        '<p class="panel-kicker">' + state.section.label + '</p>' +
                        '<h1 class="panel-title">' + state.sub.label + '</h1>' +
                        '</div>' +
                        '</div>' +
                        '<div class="panel-body">' + body + '</div>' +
                        '<div class="panel-nav">' +
                        (prev
                                ? '<button type="button" class="nav-btn" id="prevBtn">◀ ' + prev.sub.label + '</button>'
                                : '<span></span>') +
                        (next
                                ? '<button type="button" class="nav-btn" id="nextBtn">' + next.sub.label + ' ▶</button>'
                                : '<span></span>') +
                        '</div>';
        }

        function bindNav(prev, next) {
                const prevBtn = document.getElementById('prevBtn');
                const nextBtn = document.getElementById('nextBtn');

                if (prevBtn) {
                        prevBtn.addEventListener('click', function () {
                                SFX.close();
                                navigate(prev.section.id, prev.sub.id);
                        });
                        prevBtn.addEventListener('mouseenter', function () { SFX.hover(); });
                }
                if (nextBtn) {
                        nextBtn.addEventListener('click', function () {
                                SFX.open();
                                navigate(next.section.id, next.sub.id);
                        });
                        nextBtn.addEventListener('mouseenter', function () { SFX.hover(); });
                }
        }

        function bindCopy() {
                /* Botones de copiar en bloques de código */
                els.panel.querySelectorAll('pre').forEach(function (pre) {
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        btn.className = 'copy-btn';
                        btn.textContent = 'Copiar';
                        btn.addEventListener('click', function () {
                                const code = pre.querySelector('code');
                                navigator.clipboard.writeText(code ? code.innerText : pre.innerText)
                                        .then(function () {
                                                btn.textContent = '¡Copiado!';
                                                SFX.confirm();
                                                setTimeout(function () { btn.textContent = 'Copiar'; }, 1400);
                                        })
                                        .catch(function () { SFX.deny(); });
                        });
                        pre.appendChild(btn);
                });
        }

        async function renderPanel() {
                const id = ++renderId;
                const route = neighbours();

                /* Estado de carga: la navegación responde al instante */
                els.panel.innerHTML = panelMarkup('<p class="panel-loading">▸ Cargando…</p>', route.prev, route.next);
                bindNav(route.prev, route.next);

                let body;
                try {
                        body = await loadHtml(state.section, state.sub);
                } catch (err) {
                        if (id !== renderId) return;
                        body = errorHtml();
                }

                /* Si el usuario navegó de nuevo mientras cargaba, descartamos esta respuesta */
                if (id !== renderId) return;

                els.panel.innerHTML = panelMarkup(body, route.prev, route.next);
                bindNav(route.prev, route.next);
                bindCopy();
                renderDiagrams();

                /* Animación de "abrir menú" */
                els.panel.classList.remove('enter');
                void els.panel.offsetWidth;
                els.panel.classList.add('enter');
        }

        /* ---------- Render completo ---------- */
        function render(playSound) {
                const route = routeFromHash();
                state.section = route.section;
                state.sub = route.sub;

                renderTabs();
                renderSidebar();
                renderPanel();

                if (playSound) SFX.open();
                typeText(els.dialogue, state.sub.hint || 'Selecciona una subsección del menú de la izquierda.');
        }

        /* ---------- Logo: volver a la pestaña de inicio ---------- */
        els.brand.addEventListener('click', function (e) {
                e.preventDefault();
                const first = DOCS[0];
                if (state.section.id === first.id && state.sub.id === first.subsections[0].id) {
                        SFX.deny();
                        return;
                }
                SFX.tab();
                navigate(first.id, first.subsections[0].id);
        });

        /* ---------- Toggle de sonido ---------- */
        els.soundBtn.addEventListener('click', function () {
                const on = SFX.toggle();
                els.soundIcon.textContent = on ? '🔊' : '🔇';
                els.soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
                els.soundBtn.classList.toggle('muted', !on);
                typeText(els.dialogue, on ? 'Sonido activado.' : 'Sonido desactivado.');
        });

        /* ---------- Atajos numéricos de pestaña ---------- */
        document.addEventListener('keydown', function (e) {
                if (e.target.matches('input, textarea')) return;
                const n = parseInt(e.key, 10);
                if (n >= 1 && n <= DOCS.length) {
                        const sec = DOCS[n - 1];
                        if (sec.id !== state.section.id) {
                                SFX.tab();
                                navigate(sec.id, sec.subsections[0].id);
                        }
                }
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                        const idx = findIndex(state.section.id, state.sub.id);
                        const target = FLAT[idx + (e.key === 'ArrowRight' ? 1 : -1)];
                        if (target) { SFX.click(); navigate(target.section.id, target.sub.id); }
                }
        });

        /* ---------- Desbloqueo de audio en el primer gesto ---------- */
        ['pointerdown', 'keydown'].forEach(function (evt) {
                window.addEventListener(evt, function once() {
                        SFX.unlock();
                        window.removeEventListener(evt, once);
                }, { once: true });
        });

        /* ---------- Arranque y enrutado ---------- */
        window.addEventListener('hashchange', function () { render(true); });

        if (!location.hash) {
                location.replace('#/' + DOCS[0].id + '/' + DOCS[0].subsections[0].id);
        }
        render(false);
})();
