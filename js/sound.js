/* ============================================================
   sound.js — Motor de audio del proyecto
   Sintetiza los sonidos de interfaz (no requiere archivos).
   Para usar archivos reales, mira playFile() al final.
   ============================================================ */
export const SFX = (function () {
        'use strict';

        let ctx = null;
        let enabled = true;
        let unlocked = false;

        function init() {
                if (!ctx) {
                        const AC = window.AudioContext || window.webkitAudioContext;
                        if (!AC) return null;
                        ctx = new AC();
                }
                if (ctx.state === 'suspended') ctx.resume();
                unlocked = true;
                return ctx;
        }

        function tone(freq, dur, opts) {
                if (!enabled) return;
                const ac = init();
                if (!ac) return;

                const o = opts || {};
                const vol = o.vol != null ? o.vol : 0.05;
                const type = o.type || 'square';
                const when = o.when || 0;
                const slide = o.slide || null;

                const t0 = ac.currentTime + when;
                const osc = ac.createOscillator();
                const g = ac.createGain();

                osc.type = type;
                osc.frequency.setValueAtTime(freq, t0);
                if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur);

                g.gain.setValueAtTime(0.0001, t0);
                g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

                osc.connect(g).connect(ac.destination);
                osc.start(t0);
                osc.stop(t0 + dur + 0.03);
        }

        /* --- Anti-spam para el hover --- */
        let lastHover = 0;
        function throttle(ms) {
                const now = performance.now();
                if (now - lastHover < ms) return false;
                lastHover = now;
                return true;
        }

        return {
                /* Desbloquea el audio en el primer gesto del usuario */
                unlock() { init(); },

                hover() {
                        if (!throttle(55)) return;
                        tone(1046, 0.04, { vol: 0.018, type: 'square' });
                },

                click() {
                        tone(660, 0.05, { vol: 0.05 });
                        tone(494, 0.07, { vol: 0.045, when: 0.045 });
                },

                tab() {
                        tone(523, 0.05, { vol: 0.05 });
                        tone(698, 0.07, { vol: 0.045, when: 0.05 });
                },

                open() {
                        tone(523, 0.08, { vol: 0.05 });
                        tone(784, 0.10, { vol: 0.045, when: 0.07 });
                        tone(1046, 0.12, { vol: 0.035, when: 0.15 });
                },

                close() {
                        tone(523, 0.08, { vol: 0.045 });
                        tone(349, 0.12, { vol: 0.04, when: 0.06 });
                },

                deny() {
                        tone(196, 0.16, { vol: 0.05, type: 'sawtooth', slide: 120 });
                },

                /* Marca "boing" de la barra de progreso / confirmación */
                confirm() {
                        tone(392, 0.06, { vol: 0.05 });
                        tone(587, 0.08, { vol: 0.05, when: 0.06 });
                        tone(784, 0.14, { vol: 0.045, when: 0.13 });
                },

                toggle() {
                        enabled = !enabled;
                        if (enabled) { init(); this.confirm(); }
                        return enabled;
                },

                isEnabled() { return enabled; },
                isUnlocked() { return unlocked; }
        };
})();