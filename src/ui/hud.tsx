import { useEffect, useRef, useState, type PointerEvent } from 'react';
import GameCanvas from '../game/gamecanvas.tsx';
import { BOOK_IDS, BOOKS, POINTS, READERS, type Reader, type World } from '../game/books.ts';
import { closePanel, commands, enterBook, openPanel, returnHome, stick } from '../game/readerscene.ts';
import { event } from '../sdk/events.ts';
import { keepProgress } from '../state/progress.ts';
import { store, useStore } from '../state/store.ts';

function Icon({ name, size=22 }: { name: 'book'|'shelf'|'home'|'reader'|'spark'; size?: number }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {name==='book' && <path d="M12 6v15M12 6C9 3 5 3 2 4v14c4-1 7 0 10 3 3-3 6-4 10-3V4c-3-1-7-1-10 2Z"/>}
        {name==='shelf' && <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16h18M7 8v7m4-9v9m3-6 3-1 2 7"/></>}
        {name==='home' && <path d="m2 11 10-8 10 8m-17-2v12h14V9m-9 12v-6h4v6"/>}
        {name==='reader' && <><circle cx="12" cy="8" r="3.4"/><path d="M5 21v-3a7 7 0 0 1 14 0v3Z"/></>}
        {name==='spark' && <path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z"/>}
    </svg>;
}
function Pad({ disabled }: { disabled: boolean }) {
    const pointer=useRef<number|null>(null);
    const [knob,setKnob]=useState({x:0,y:0});
    function stop() { pointer.current=null; stick.x=0; stick.y=0; setKnob({x:0,y:0}); }
    useEffect(()=>{ if(disabled) stop(); },[disabled]);
    useEffect(()=>{ window.addEventListener('blur',stop); return ()=>window.removeEventListener('blur',stop); },[]);
    function move(e:PointerEvent<HTMLDivElement>) {
        if(pointer.current!==e.pointerId) return;
        const b=e.currentTarget.getBoundingClientRect();
        const x=(e.clientX-b.left-b.width/2),y=(e.clientY-b.top-b.height/2);
        const r=b.width*.31; const norm=Math.max(r,Math.hypot(x,y));
        stick.x=x/norm; stick.y=y/norm;
        setKnob({x:stick.x*r,y:stick.y*r});
    }
    return <div className="reader-pad" aria-label="Drag to move" onPointerDown={e=>{ if(disabled||pointer.current!==null||e.button!==0) return; pointer.current=e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); event('control_stick_pressed'); move(e); }} onPointerMove={move} onPointerUp={e=>{if(pointer.current===e.pointerId) stop();}} onPointerCancel={e=>{if(pointer.current===e.pointerId) stop();}} onLostPointerCapture={e=>{if(pointer.current===e.pointerId) stop();}}>
        <span className="pad-n">▴</span><span className="pad-e">▸</span><span className="pad-s">▾</span><span className="pad-w">◂</span>
        <div className="pad-knob" style={{transform:`translate(${knob.x}px,${knob.y}px)`}}><Icon name="spark" size={15}/></div>
    </div>;
}
function Panel() {
    const { panel, shelf, reader }=useStore();
    const dialog=useRef<HTMLDialogElement>(null);
    useEffect(()=>{
        const d=dialog.current;
        if(panel && !d?.open) d?.showModal();
        else if(!panel && d?.open) d.close();
    },[panel]);
    function choose(id:Reader) {
        event('reader_selected',{ reader:id, changed:reader!==id });
        store.patch({ reader:id, panel:null }); if(reader!==id) keepProgress();
    }
    return <dialog ref={dialog} className="reader-dialog" onCancel={e=>{e.preventDefault();closePanel();}} aria-labelledby="dialog-title">
        {panel && <>
            <div className="dialog-top"><span className="eyebrow">{panel==='shelf'?'THE LIBRARY ARCHIVE':'THE TRAVELING PARTY'}</span><button className="reader-icon" aria-label="Close" onClick={closePanel}>×</button></div>
            <h2 id="dialog-title">{panel==='shelf'?'Replay Shelf':'Choose your reader'}</h2>
            <p>{panel==='shelf'?`${shelf.length} of ${BOOK_IDS.length} chapters shelved. Finished books can be opened again anytime.`:'Mara and Rowan share the same adventure. Swap anytime.'}</p>
            {panel==='shelf'? BOOK_IDS.map(id=>{
                const b=BOOKS[id], own=shelf.includes(id);
                return <button key={id} className={'reader-list-card '+id} disabled={!own} onClick={()=>enterBook(id,'shelf')}>
                    <span className="card-monogram">{b.numeral}</span><span><strong>{b.title}</strong><small>{own?'Revisit this world':'Finish this chapter to shelve it'}</small></span><span aria-hidden="true">{own?'↗':'—'}</span>
                </button>;
            }): (Object.keys(READERS) as Reader[]).map(id=><button key={id} className={'reader-list-card '+id} onClick={()=>choose(id)}>
                <span className="card-monogram"><Icon name="reader"/></span><span><strong>{READERS[id].name}</strong><small>{READERS[id].role}</small></span><span>{id===reader?'✓':'↗'}</span>
            </button>)}
        </>}
    </dialog>;
}
const actionText = (world:World,id:string|null) => !id?'Interact':id==='shelf'?'Open shelf':id==='forest'||id==='vault'?'Open book':id.startsWith('light')?'Gather light':id==='shrine'?(world==='forest'?'Heart Tree':'Read altar'):'Touch rune';

export default function Hud() {
    const { world, reader, shelf, panel, near, progress, notice, paused, ready }=useStore();
    const book=world==='home'? null : BOOKS[world];
    const label=near ? POINTS[world].find(p=>p.id===near)?.label : null;
    const target=world==='home'?'Find a book on a reading stand':world==='forest'?'Gather three lost lights':'Awaken the runes in order';
    return <main className={'reader-game '+world}>
        <header className="reader-head">
            <div className="reader-brand"><span className="brand-icon"><Icon name="book" size={18}/></span><span>The Wandering Reader</span></div>
            <div className="head-buttons">
                <button className="reader-icon" onClick={()=>openPanel('readers')} disabled={!ready||paused} aria-label="Change reader" title="Change reader"><Icon name="reader"/></button>
                <button className="reader-icon" onClick={()=>world==='home'?openPanel('shelf'):returnHome()} disabled={!ready||paused} aria-label={world==='home'?'Open replay shelf':'Return to library'} title={world==='home'?'Open replay shelf':'Return to library'}><Icon name={world==='home'?'shelf':'home'}/></button>
            </div>
            <div className="reader-heading">
                <div className="eyebrow"><span className="mini-diamond"/>{book?`CHAPTER ${book.numeral}`:'THE HOME BASE'}</div>
                <h1>{book?book.title:'The Library'}</h1>
            </div>
            <div className="reader-quest"><span>{target}</span><span className="quest-count">{book?`${progress} / 3`: `${shelf.length} / ${BOOK_IDS.length} SHELVED`}</span></div>
        </header>
        <section className="reader-map" aria-label={book?book.title:'Explore the library'}><GameCanvas /></section>
        <footer className="reader-footer">
            <div className="reader-notice" aria-live="polite"><Icon name="spark" size={14}/><span>{notice || 'Tap a book to walk over and open it.'}</span></div>
            <div className="reader-controls">
                <div className="pad-wrap"><Pad disabled={!!panel||paused||!ready}/><span>MOVE</span></div>
                <div className="reader-current"><span className={'reader-pip '+reader}/><strong>{READERS[reader].name}</strong><small>{label || READERS[reader].role}</small></div>
                <div className="action-wrap"><button className="reader-action" disabled={!near||!ready||paused||!!panel} onClick={()=>commands.interact()}><Icon name={world==='home'?'book':'spark'} size={24}/></button><span>{near==='shrine'&&progress===3?'Finish chapter':actionText(world,near)}</span></div>
            </div>
            <div className="reader-keyboard">WASD / arrows to move · E to interact</div>
        </footer>
        <Panel />
        {paused && <div className="reader-paused">Paused</div>}
    </main>;
}
