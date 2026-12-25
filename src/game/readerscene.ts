import { Container, Graphics, Rectangle, type Application, type FederatedPointerEvent, type Ticker } from 'pixi.js';
import { BOOKS, MAP_H, MAP_W, POINTS, RUNE_ORDER, START, type Book, type Point, type World } from './books.ts';
import { backdrop, diamond, pointArt, readerArt } from './illustration.ts';
import { store } from '../state/store.ts';
import { keepProgress, saveSystem } from '../state/progress.ts';
import { event } from '../sdk/events.ts';
import type { Stage } from './stage.ts';

export interface Scene { destroy(): void }
export const stick = { x: 0, y: 0 };
export const commands = { interact: () => {} };
export function openPanel(panel: 'readers' | 'shelf') {
    event(panel === 'shelf' ? 'shelf_opened' : 'reader_picker_opened');
    store.patch({ panel });
}
export function closePanel() {
    const { panel } = store.get();
    if (!panel) return;
    event('panel_closed', { panel });
    store.patch({ panel: null });
}
export function enterBook(book: Book, source: 'stand' | 'shelf') {
    event('book_entered', { book, source });
    store.patch({ world: book, panel: null, near: null, progress: 0,
        notice: book === 'forest' ? 'The woods are dark. Find the three wandering lights.' : 'The Moon Altar holds a clue. Read it before touching the runes.' });
}
export function returnHome() {
    const book = store.get().world;
    if (book==='home') return;
    event('book_left', { book });
    store.patch({ world: 'home', progress: 0, near: null, notice: 'Back at the library. You can try the chapter again anytime.' });
}
function complete(book: Book) {
    const previous = store.get().shelf;
    const first = !previous.includes(book);
    event('book_completed', { book, first });
    if (first) event('shelf_book_added', { book });
    store.patch({ world: 'home', near: null, progress: 0, shelf: first ? [...previous, book] : previous,
        notice: first ? `${BOOKS[book].title} was added to your Replay Shelf!` : `${BOOKS[book].title} finished again. Welcome home!` });
    if (first) keepProgress();
}
const bound = (n: number, min: number, max: number) => Math.max(min, Math.min(max,n));
const KEY_MOVES = ['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'];

export function createReaderScene(app: Application, stage: Stage): Scene {
    const board = new Container(); stage.root.addChild(board);
    board.eventMode = 'static'; board.hitArea = new Rectangle(0,0,MAP_W,MAP_H); board.cursor='crosshair';
    const keys = new Set<string>();
    const ring = new Graphics(); const marker = new Graphics();
    let floor = new Graphics(); let props = new Container(); let avatar = readerArt(store.get().reader);
    board.addChild(floor,props,ring,marker,avatar);
    let world: World = store.get().world;
    let reader = store.get().reader;
    let shelfCount = store.get().shelf.length;
    let active = new Set<string>();
    let pos = { ...START };
    let goal: { x: number; y: number; action?: Point } | null = null;
    let near: Point | undefined;
    let currentNear = '';
    let time = 0;
    let moving = false;

    function layout() {
        const sw=stage.width, sh=stage.designHeight();
        const scale=Math.max(.01,Math.min((sw-12)/MAP_W,(sh-3)/MAP_H));
        board.scale.set(scale);
        board.position.set((sw-MAP_W*scale)/2,(sh-MAP_H*scale)/2);
    }
    const offResize=stage.onResize(layout); layout();
    function renewProps() {
        props.removeChildren().forEach(child=>child.destroy({children:true}));
        for(const p of POINTS[world]) props.addChild(pointArt(p,world,active.has(p.id)));
    }
    function renewWorld() {
        floor.destroy(); floor=backdrop(world,shelfCount); board.addChildAt(floor,0);
        renewProps();
        ring.clear(); marker.clear();
    }
    renewWorld(); avatar.position.set(pos.x,pos.y);
    store.patch({ ready: true });
    const available = (p: Point) => world==='home' || world==='vault' || !active.has(p.id);
    function interact(p: Point) {
        event('world_interacted', { world, target:p.id });
        if (world === 'home') {
            if (p.id==='shelf') openPanel('shelf');
            else if(p.id==='forest'||p.id==='vault') enterBook(p.id,'stand');
            return;
        }
        if (world === 'forest') {
            if (p.id==='shrine') {
                if (active.size===3) complete(world);
                else store.patch({ notice: 'The Heart Tree is sleeping. Bring it all three lost lights.' });
                return;
            }
            if (active.has(p.id)) return;
            active.add(p.id); renewProps();
            event('forest_light_collected', { count:active.size });
            store.patch({ progress:active.size, notice: active.size===3 ? 'The Heart Tree is ready. Carry the lights there.' : `${active.size} of 3 lost lights found.` });
            return;
        }
        if (p.id==='shrine') {
            if (active.size===3) complete(world);
            else store.patch({ notice:'The altar reads: “First the Star, then the Moon, then the Sun.”' });
        } else if (!active.has(p.id)) {
            if (RUNE_ORDER[active.size]===p.id) {
                active.add(p.id); renewProps();
                event('vault_rune_lit', { rune:p.id, count:active.size });
                store.patch({ progress:active.size, notice: active.size===3 ? 'The three runes sing. Return to the Moon Altar.' : `${p.label} awakened. Follow the altar’s order.` });
            } else {
                active.clear(); renewProps();
                event('vault_runes_reset', { rune:p.id });
                store.patch({ progress:0, notice:'The runes went quiet. Read the Moon Altar for the order.' });
            }
        }
    }
    const clearGoal=()=>{ goal=null; marker.clear(); };
    const tryInteract=()=>{
        const st=store.get();
        if (st.panel||st.paused||st.world!==world) return;
        event('control_interact', { world });
        if(near) { clearGoal(); interact(near); }
    };
    commands.interact=tryInteract;
    const onKey=(e:KeyboardEvent)=>{
        if (e.metaKey||e.ctrlKey||e.altKey) return;
        const key=e.key.toLowerCase();
        if (key==='escape'&&!e.repeat) {
            if (store.get().panel) closePanel();
            else if (store.get().world!=='home'&&!store.get().paused) returnHome();
            return;
        }
        if (KEY_MOVES.includes(key)) {
            if (store.get().panel||store.get().paused) return;
            e.preventDefault(); keys.add(key);
        } else if (key==='e'&&!e.repeat) tryInteract();
    };
    const onUp=(e:KeyboardEvent)=>{ keys.delete(e.key.toLowerCase()); };
    const clear=()=>{ keys.clear(); stick.x=0; stick.y=0; };
    window.addEventListener('keydown',onKey); window.addEventListener('keyup',onUp); window.addEventListener('blur',clear);
    const click=(e: FederatedPointerEvent)=>{
        const st=store.get();
        if(st.panel||st.paused||st.world!==world) return;
        const p=board.toLocal(e.global);
        const point=POINTS[world].find(q=>available(q)&&Math.abs(p.x-q.x)<80&&p.y>q.y-66&&p.y<q.y+68);
        event('control_map_tapped', { world, target:point?.id??'ground' });
        if (point) goal={ x:point.x, y:bound(point.y+59,world==='home'?276:178,779), action:point };
        else goal={x:bound(p.x,101,619),y:bound(p.y,world==='home'?276:176,779)};
        marker.clear();
        if(!point) diamond(marker,goal.x,goal.y,6,10,0xffdda2,.76);
    };
    board.on('pointertap',click);
    const tick=(ticker:Ticker)=>{
        const dt=Math.min(.05,ticker.deltaMS/1000);
        saveSystem.tick(dt);
        const st=store.get();
        if (st.world!==world) {
            world=st.world; shelfCount=st.shelf.length; active=new Set(); pos={...START}; near=undefined;
            currentNear=''; clearGoal(); clear(); renewWorld();
        }
        if (st.reader!==reader) {
            reader=st.reader; avatar.destroy(); avatar=readerArt(reader); board.addChild(avatar);
        }
        if(st.panel||st.paused) { clear(); clearGoal(); moving=false; avatar.position.set(pos.x,pos.y); return; }
        time+=dt;
        let dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))+stick.x;
        let dy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))+stick.y;
        if(Math.hypot(dx,dy)>.05) clearGoal();
        else if(goal) {
            const x=goal.x-pos.x,y=goal.y-pos.y,dist=Math.hypot(x,y);
            if(dist<9) {
                const action=goal.action; clearGoal();
                if(action&&available(action)) { interact(action); if (store.get().world!==world||store.get().panel) return; }
            } else { dx=x/dist; dy=y/dist; }
        }
        const length=Math.hypot(dx,dy);
        const move=length>.05;
        if(move&&!moving) event('control_movement_started', { world, input:goal?'tap':keys.size?'keyboard':'stick' });
        moving=move;
        if(move) {
            const speed=303*dt/Math.max(1,length);
            pos.x=bound(pos.x+dx*speed,101,619);
            pos.y=bound(pos.y+dy*speed,world==='home'?276:176,779);
        }
        avatar.position.set(pos.x,pos.y+(move ? Math.sin(time*19)*3.6 : Math.sin(time*4)*1.2));
        avatar.rotation=move?dx*.075:0;
        const dist=(p:Point)=>Math.hypot(p.x-pos.x,p.y-pos.y);
        near=POINTS[world].filter(p=>available(p)&&dist(p)<=113).sort((a,b)=>dist(a)-dist(b))[0];
        if((near?.id??'')!==currentNear) {
            currentNear=near?.id??'';
            ring.clear();
            if(near) ring.ellipse(near.x,near.y+10,57,29).stroke({color:near.hue,width:2,alpha:.8});
            store.patch({ near: near?.id??null });
        }
        ring.alpha=.74+Math.sin(time*4)*.25;
    };
    app.ticker.add(tick);
    return {destroy() {
        app.ticker.remove(tick); offResize();
        window.removeEventListener('keydown',onKey); window.removeEventListener('keyup',onUp); window.removeEventListener('blur',clear);
        commands.interact=()=>{}; clear(); board.destroy({children:true});
    }};
}
