import { Container, Graphics, Text } from 'pixi.js';
import { MAP_H, MAP_W, READERS, type Point, type Reader, type World } from './books.ts';

const brass = 0xbc8c5f, pale = 0xffe4b3;
const seed = (n: number) => ((Math.sin(n * 157.13) * 43758.5453) % 1 + 1) % 1;
export function diamond(g: Graphics, x: number, y: number, w: number, h: number, color: number, alpha = 1) {
    g.poly([x, y-h, x+w, y, x, y+h, x-w, y]).fill({ color, alpha });
}
function orb(g: Graphics, x: number, y: number, r: number, c: number) {
    for (let i = 4; i >= 1; i--) g.circle(x,y,r*i/2).fill({color:c, alpha:0.07});
    diamond(g,x,y,r*.43,r*.8,c);
    diamond(g,x-1,y-2,r*.18,r*.35,0xfff5d0);
}
function shelf(g: Graphics, x: number, y: number, w: number, h: number, n: number, archive = false, filled = 0) {
    g.roundRect(x-7,y+10,w+14,h+11,8).fill(0x201427);
    g.roundRect(x,y,w,h,5).fill(0x704443).stroke({color:brass,width:2});
    g.rect(x+7,y+8,w-14,h-16).fill(0x271b2c);
    const colors = [0x588a7b,0x9f5864,0xbe8753,0x527189,0x745486,0x956948];
    const rows = archive ? 1 : 3;
    for (let row=0; row<rows; row++) {
        const base = y+8+(row+1)*(h-16)/rows;
        if (archive) {
            for (let i=0; i<2; i++) {
                const sx=x+w*(i+1)/3;
                g.roundRect(sx-24,base-50,48,45,5).fill(0x372536).stroke({color:0x865f56,width:2});
                if (i<filled) {
                    g.roundRect(sx-12,base-42,24,29,3).fill(colors[i]);
                    diamond(g,sx,base-28,5,8,pale);
                } else diamond(g,sx,base-27,4,7,0x6a4856);
            }
        } else {
            let offset=10, i=0;
            while (offset+14<w-8) {
                const bw=6+Math.floor(seed(n+i+row*61)*8);
                const bh=(h-16)/rows*(.51+seed(n+i+95+row*47)*.36);
                g.roundRect(x+offset,base-bh-3,bw,bh,2).fill(colors[(row+n+i)%colors.length]);
                g.rect(x+offset+1,base-bh+4,bw-2,2).fill({color:pale,alpha:.55});
                offset+=bw+2; i++;
            }
        }
        g.rect(x+3,base-3,w-6,5).fill(0x885b4c);
    }
    g.rect(x+2,y+3,w-4,3).fill(0xc29469);
}
function candle(g: Graphics,x: number,y: number) {
    g.circle(x,y-9,29).fill({color:0xffb76a,alpha:.065});
    g.circle(x,y-9,17).fill({color:0xffb76a,alpha:.105});
    g.ellipse(x,y+6,10,4).fill(0x8f603e);
    g.roundRect(x-4,y-8,8,14,2).fill(0xe9cb9a);
    diamond(g,x,y-13,4,8,0xffc477);
    diamond(g,x,y-11,2,4,0xfff1bb);
}
function home(g: Graphics, filled: number) {
    g.rect(0,0,MAP_W,MAP_H).fill(0x27192a);
    g.roundRect(17,34,686,812,40).fill(0x503337).stroke({color:0x94634e,width:5});
    for(let row=0;row<21;row++) for(let col=0;col<9;col++) {
        const x=30+col*74, y=76+row*36;
        g.rect(x,y,72,34).fill({color:seed(row*99+col)>.49?0xbf7960:0x2d1729,alpha:.14});
        if ((row+col)%3===0) g.rect(x+13,y+15,39,1).fill({color:0xe8a16d,alpha:.14});
    }
    g.roundRect(29,45,662,771,26).stroke({color:0xa87254,width:3});
    g.roundRect(38,53,644,755,22).stroke({color:0x2b1d30,width:3});
    // Midnight window and gallery.
    g.roundRect(62,60,596,232,22).fill(0x382337).stroke({color:0x694254,width:2});
    g.roundRect(286,58,148,108,51).fill(0x69465a).stroke({color:brass,width:3});
    g.roundRect(295,67,130,90,43).fill(0x212745);
    g.circle(361,109,22).fill(0xfdd5a0).circle(372,103,20).fill(0x212745);
    g.rect(359,70,3,83).fill({color:0x96677b,alpha:.55});
    for (let i=0;i<14;i++) diamond(g,312+seed(i+50)*97,83+seed(i+72)*50,1.7,2.7,0xe6c2a1,.68);
    shelf(g,80,101,173,166,1); shelf(g,467,101,173,166,4); shelf(g,264,177,192,67,5,true,filled);
    candle(g,274,147); candle(g,446,147);
    // Woven runner with brocade and tassels.
    g.roundRect(278,299,164,476,17).fill(0x3c2037);
    g.roundRect(285,295,150,474,13).fill(0x683453).stroke({color:0xc68d65,width:3});
    g.roundRect(299,306,122,449,10).stroke({color:0xa56867,width:2});
    for(let y=337;y<750;y+=57) {
        diamond(g,360,y,27,21,0x985474,.42);
        diamond(g,360,y,5,8,0xd29b78,.48);
        diamond(g,306,y,3,5,0xdbac82,.8); diamond(g,414,y,3,5,0xdbac82,.8);
    }
    for(let x=293;x<438;x+=10) g.rect(x,769,3,12).fill(0xbb8267);
    g.circle(360,614,50).fill(0x753f59).stroke({color:0xa87163,width:2});
    g.circle(360,614,42).stroke({color:0xc68d65,width:2});
    diamond(g,360,614,21,31,0xd3a17b,.59);
    // Side reading alcoves.
    for(const x of [49,586]) {
        shelf(g,x,314,85,94,7+x);
        shelf(g,x,554,85,109,13+x);
        g.roundRect(x+2,690,90,55,15).fill(0x2e1d30);
        g.roundRect(x+3,685,88,53,13).fill(0x855047).stroke({color:brass,width:2});
        g.roundRect(x+11,692,71,34,8).fill(0x57364c);
        candle(g,x+45,697);
    }
    for (let i=0;i<37;i++) {
        const x=48+seed(i+590)*625,y=298+seed(i+722)*500;
        g.circle(x,y,1+seed(i+620)*1.5).fill({color:0xffc787,alpha:.25});
    }
    for (const x of [178,543]) { candle(g,x,369); candle(g,x,650); }
}
function tree(g: Graphics,x: number,y: number, s: number, k: number) {
    g.ellipse(x+10*s,y+8*s,45*s,20*s).fill({color:0x0a2021,alpha:.65});
    g.poly([x-11*s,y+13*s,x-7*s,y-38*s,x+11*s,y-34*s,x+15*s,y+13*s]).fill(0x58474b);
    g.poly([x,y+9*s,x+6*s,y-29*s,x+9*s,y+8*s]).fill(0xa07562);
    const colors=[0x215455,0x2e6e64,0x3d8472,0x4c9178];
    for(let i=0;i<7;i++) {
        const a=i*2.39+k; const rx=x+Math.cos(a)*27*s, ry=y-44*s+Math.sin(a)*22*s;
        g.ellipse(rx,ry,(24+seed(k+i)*16)*s,(22+seed(k+i+6)*9)*s).fill(colors[i%4]);
        if(i%2===0) g.ellipse(rx-6*s,ry-9*s,14*s,6*s).fill({color:0x92be8a,alpha:.29});
    }
    for(let i=0;i<5;i++) diamond(g,x+(seed(k+i+75)-.5)*70*s,y-36*s-seed(k+i+26)*40*s,2*s,3*s,0xadd995,.6);
}
function forest(g: Graphics) {
    g.rect(0,0,MAP_W,MAP_H).fill(0x0e2c31);
    for(let i=0;i<90;i++) {
        const x=seed(i+900)*720,y=seed(i+1600)*870;
        g.ellipse(x,y,12+seed(i+1300)*37,9+seed(i+1500)*25).fill({color:i%2?0x467868:0x163f41,alpha:.24});
    }
    // An illuminated trail weaving between the clearings.
    const trail=(color:number,width:number)=>g.moveTo(360,846).bezierCurveTo(398,732,274,694,351,578).bezierCurveTo(424,482,327,440,358,350).bezierCurveTo(378,301,355,258,360,230).stroke({color,width,cap:'round'});
    trail(0x214c47,148); trail(0x315c50,105); trail(0x406a55,65);
    for(const [x,y] of [[175,580],[544,456],[177,337]]) {
        g.ellipse(x,y,77,58).fill(0x285647).stroke({color:0x4b7561,width:3});
        g.ellipse(x,y,62,46).fill(0x396751);
    }
    for(let i=0;i<140;i++) {
        const x=seed(i+4300)*720,y=seed(i+4700)*850;
        const hue=i%6===0?0xa6c78d:0x659678;
        if(i%4) g.moveTo(x-4,y-5).lineTo(x,y).lineTo(x+3,y-7).stroke({color:hue,alpha:.45,width:2});
        else diamond(g,x,y,2,4,0xe1d28a,.57);
    }
    for(let i=0;i<10;i++) {
        tree(g,35+seed(i+12)*48,101+i*76,.71+seed(i+61)*.27,i+1);
        tree(g,641+seed(i+45)*38,110+i*75,.76+seed(i+21)*.28,i+8);
    }
    tree(g,180,170,1.03,31); tree(g,525,181,1.14,47); tree(g,360,157,1.65,63);
    tree(g,138,750,.92,86); tree(g,569,748,.92,87);
    for (let i=0;i<50;i++) g.circle(90+seed(i+270)*540,115+seed(i+340)*690,1.7+seed(i+490)*2.4).fill({color:0xb2ebad,alpha:.28});
}
function vault(g: Graphics) {
    g.rect(0,0,MAP_W,MAP_H).fill(0x201e40);
    g.roundRect(38,49,644,770,28).fill(0x302a50).stroke({color:0x77709b,width:4});
    for(let row=0;row<14;row++) for(let col=0;col<10;col++) {
        const x=50+col*62,y=66+row*53;
        g.roundRect(x,y,59,50,3).fill(seed(row*31+col)>.5?0x373052:0x322e50);
        if ((row+col)%3===0) g.moveTo(x+4,y+12).lineTo(x+20,y+13).lineTo(x+25,y+23).stroke({color:0x282441,width:2});
    }
    for(const r of [61,112,154]) g.circle(360,465,r).stroke({color:0x8d7fae,alpha:.55,width:2});
    diamond(g,360,465,143,143,0x7970a1,.19);
    diamond(g,360,465,60,83,0x8b80ae,.29);
    g.rect(344,259,32,62).fill(0x484063);
    for(let i=0;i<10;i++) for(const x of [67,653]) {
        const y=112+i*71;
        g.roundRect(x-12,y-16,24,33,4).fill(0x24213e).stroke({color:0x53496f,width:2});
        if (i%3===0) { orb(g,x,y-12,17,0xb39eff); g.rect(x-7,y+4,14,5).fill(0x9c85af); }
    }
    g.roundRect(221,77,278,159,37).fill(0x211c38).stroke({color:0x6c5b95,width:4});
    for(let i=0;i<5;i++) g.roundRect(239+i*12,91+i*10,242-i*24,114-i*13,21).stroke({color:0x6b5e91,alpha:.6,width:2});
    g.circle(360,142,24).fill(0xc9b6f5).circle(371,135,23).fill(0x211c38);
    for(let i=0;i<36;i++) diamond(g,98+seed(i+728)*524,107+seed(i+828)*676,2,4,0xb7a7df,.4);
}
export function backdrop(world: World, shelfCount: number): Graphics {
    const g = new Graphics();
    if (world==='home') home(g,shelfCount); else if(world==='forest') forest(g); else vault(g);
    g.roundRect(7,8,706,854,25).stroke({color:0xd8a976,alpha:.45,width:2});
    for (const x of [17,703]) for (const y of [18,851]) diamond(g,x,y,5,8,0xddad7b,.8);
    return g;
}
export function pointArt(p: Point, world: World, lit: boolean) {
    const c = new Container(); c.position.set(p.x,p.y);
    const g = new Graphics(); c.addChild(g);
    const isBook = p.id==='forest'||p.id==='vault';
    const r = p.id==='shelf'? 24 : 37;
    if (p.id!=='shelf') {
        g.ellipse(0,24,r+18,24).fill({color:0x170f21,alpha:.48});
        g.ellipse(0,16,r+13,21).fill({color:p.hue,alpha:.13}).stroke({color:p.hue,alpha:.57,width:2});
        g.ellipse(0,9,r+5,15).fill(world==='home'?0x795056:world==='forest'?0x4a7464:0x57517d).stroke({color:p.hue,alpha:.62,width:2});
    }
    if (isBook) {
        g.circle(0,-21,49).fill({color:p.hue,alpha:.09});
        g.poly([-29,-29,-5,-26,0,-21,7,-26,28,-29,28,1,7,6,0,11,-8,6,-29,1]).fill(p.hue);
        g.poly([-25,-34,-6,-30,0,-23,6,-30,25,-34,25,-8,7,-5,0,1,-7,-5,-25,-8]).fill(0xffdfaa);
        g.moveTo(0,-21).lineTo(0,-1).stroke({color:0x9b6657,width:2});
        for(const x of [-15,15]) { g.moveTo(x-5,-20).lineTo(x+5,-18).moveTo(x-5,-14).lineTo(x+5,-12).stroke({color:0xb17b63,width:2}); }
        diamond(g,0,-46,5,8,p.hue);
    } else if(p.id==='shelf') diamond(g,0,-4,6,9,p.hue);
    else if(world==='forest') {
        if(p.id==='shrine') { g.roundRect(-17,-34,34,45,9).fill(0x355e55).stroke({color:0x7dbe9d,width:2}); }
        if(!lit || p.id==='shrine') orb(g,0,-22,p.id==='shrine'?25:18,p.hue);
        else diamond(g,0,-2,5,7,0x84b9a4,.67);
    } else {
        g.roundRect(-20,-34,40,44,8).fill(lit?0x786597:0x3a3253).stroke({color:p.hue,width:2,alpha:lit?1:.67});
        const cy=-13;
        if(p.id==='moon'||p.id==='shrine') g.circle(-2,cy,10).fill(p.hue).circle(3,cy-4,9).fill(lit?0x786597:0x3a3253);
        else if(p.id==='sun') {
            g.circle(0,cy,6).fill(p.hue);
            for(let i=0;i<8;i++) {const a=i*Math.PI/4; g.moveTo(Math.cos(a)*8,cy+Math.sin(a)*8).lineTo(Math.cos(a)*12,cy+Math.sin(a)*12).stroke({color:p.hue,width:2});}
        } else diamond(g,0,cy,9,13,p.hue);
    }
    const label = new Text({text: p.label, style: {fontFamily:'Georgia',fontWeight:'bold',fontSize:23,fill:pale,stroke:{color:0x211629,width:4},align:'center'}});
    label.anchor.set(.5,0); label.y=p.id==='shelf'?5:36; c.addChild(label);
    return c;
}
export function readerArt(reader: Reader) {
    const g = new Graphics(); const hue=READERS[reader].hue; const mara=reader==='mara';
    g.ellipse(0,6,23,9).fill({color:0x150f23,alpha:.68});
    g.roundRect(-13,-10,10,16,3).fill(0x352635).roundRect(4,-10,10,16,3).fill(0x352635);
    g.poly([-13,-40,13,-40,26,-3,10,0,0,-5,-11,0,-24,-3]).fill(mara?0x2e766d:0x65488c).stroke({color:0x2b213b,width:2});
    g.poly([-10,-36,10,-36,16,-9,-16,-9]).fill(hue);
    g.rect(-14,-19,29,4).fill(0x79504a); diamond(g,0,-17,4,4,0xffd48e);
    g.roundRect(10,-25,12,14,3).fill(0xf3c886).stroke({color:0x744454,width:2});
    if (mara) g.ellipse(-13,-45,7,15).fill(0x573042);
    g.circle(0,-47,16).fill(mara?0x582d43:0x594645).stroke({color:0x2b2235,width:2});
    g.roundRect(-12,-50,24,19,8).fill(mara?0xeeb28b:0xd99479);
    g.poly(mara?[-15,-47,-11,-58,3,-61,13,-54,13,-49,4,-54,-5,-47,-13,-42]:[-15,-49,-12,-58,-1,-62,13,-57,15,-48,5,-53,-4,-51,-12,-45]).fill(mara?0x67334c:0x5c4446);
    g.circle(-5,-43,1.5).fill(0x3b2433).circle(5,-43,1.5).fill(0x3b2433);
    g.roundRect(-11,-33,22,6,3).fill(mara?0xf3c07d:0xd6b1fa);
    return g;
}