import { useStore } from '../state/store.ts';
import LoadingScreen from './loadingscreen.tsx';
import Hud from './hud.tsx';
export default function App() {
    const phase=useStore(s=>s.phase);
    return <div id="app-frame" className="text-white">{phase==='loading'?<LoadingScreen/>:<Hud/>}</div>;
}
