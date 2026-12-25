import RundotGameAPI from '@series-inc/rundot-game-sdk/api';
import { registerLifecycles } from './runSdk.ts';
import { store } from '../state/store.ts';
import { saveSystem } from '../state/progress.ts';

export function event(name: string, details?: Record<string, string | number | boolean>) {
    try { void Promise.resolve(RundotGameAPI.analytics.recordCustomEvent(name, details)).catch(() => {}); }
    catch { /* Play continues without analytics. */ }
}

registerLifecycles({
    onPause: () => { store.patch({ paused: true }); event('game_paused'); void saveSystem.flush(); },
    onResume: () => { store.patch({ paused: false }); event('game_resumed'); },
    onSleep: () => event('game_sleep'),
    onQuit: () => event('game_quit'),
});
