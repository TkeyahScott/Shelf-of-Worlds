import React from 'react';
import { createRoot } from 'react-dom/client';
import RundotGameAPI from '@series-inc/rundot-game-sdk/api';
import App from './ui/app.tsx';
import { store } from './state/store.ts';
import { initSdk } from './sdk/runsdk.ts';
import { loadProgress } from './state/progress.ts';
import { event } from './sdk/events.ts';
import { warmAssets } from './assets/preload.ts';
import './styles/app.css';
import './styles/reader.css';

/**
 * Boot sequence. The ORDER here matters — it's the pattern production RUN
 * games use. Keep the numbered steps in this order; add your own work at the
 * marked points.
 */
async function boot() {
    // 1. SDK readiness first. The SDK starts itself on import; this checks
    //    that the RUN host answered. Never throws (local dev outside the host).
    await initSdk();

    // 2. Restore the reader and shelf before showing the library.
    await loadProgress();

    // 3. Mount React. `phase` starts at 'loading', so this paints the
    //    loading screen (progress bar at 0%).
    createRoot(document.getElementById('root')!).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );

    // 4. Lift the boot cover once the loading screen has actually painted
    //    (double-rAF = after the next rendered frame). Asset warming continues
    //    behind it — the player watches the progress bar, not a black screen.
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            const cover = document.getElementById('boot-cover');
            if (!cover) return;
            cover.classList.add('hidden');
            setTimeout(() => cover.remove(), 400); // matches the CSS transition
        });
    });

    // 5. Warm all critical assets (see src/assets/manifest.ts). Deferred
    //    assets keep loading in the background after this resolves.
    await warmAssets((p) => store.patch({ loadProgress: p }));

    // 6. Loading done — straight into play, not the menu. Games that open on
    //    gameplay retain far better than games that open on a title screen or
    //    a Play button; the menu stays reachable from game over / quit.
    store.patch({ phase: 'playing' });

    // 7. Lifecycle listeners are registered once in sdk/events.ts.
    // 8. Post-boot analytics never block play.
    event('game_loaded');
    try { void Promise.resolve(RundotGameAPI.analytics.trackFunnelStep(1, 'game_loaded', 'boot', 1)).catch(() => {}); }
    catch { /* optional signal */ }
}

if (document.readyState === 'complete') boot();
else window.addEventListener('load', boot);
