/**
 * Loading screen shown while warmAssets() runs. Rendered by React, revealed
 * when the boot cover lifts, driven by store.loadProgress.
 *
 * Styled in RUN's brand (run-* colors and fonts in styles/app.css), not the
 * game palette, so the hand-off from the RUN app into the game feels seamless.
 */
import { useStore } from '../state/store.ts';

export default function LoadingScreen() {
    const progress = useStore((s) => s.loadProgress);
    const pct = Math.round(progress * 100);
    return (
        <div className="flex h-full flex-col items-center justify-center gap-5 bg-run-canvas px-10 font-sans">
            {/* ADAPT: game title / logo image */}
            <h1 className="text-center font-display text-3xl font-bold tracking-tight text-run-text">The Wandering Reader</h1>
            <div
                className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-run-track"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className="h-full rounded-full bg-run-cyan transition-[width] duration-200 ease-out"
                    style={{ width: `${pct}%` }}
                />
            </div>
            <p className="text-[1.1rem] font-medium tabular-nums text-run-muted">Loading… {pct}%</p>
        </div>
    );
}
