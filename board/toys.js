// Cookita's fidget moves, round 8. One canvas, one toy at a time. Earlier rounds are in old/.
(()=>{
// Phones before iOS 16 (or 15.4) lack these two. Without them the first picture already failed and no dish started.
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r=0){const m=Math.min(Math.abs(w),Math.abs(h))/2,[a,b,d,e]=(Array.isArray(r)&&r.length===4?r:Array(4).fill(Array.isArray(r)?r[0]:r)).map(v=>Math.max(0,Math.min(v,m)));this.moveTo(x+a,y);this.arcTo(x+w,y,x+w,y+h,b);this.arcTo(x+w,y+h,x,y+h,d);this.arcTo(x,y+h,x,y,e);this.arcTo(x,y,x+w,y,a);this.closePath()};
if(![].at)Object.defineProperty(Array.prototype,'at',{configurable:true,writable:true,value(i){return this[i<0?this.length+i:i]}});
const W=360,L='#4A1B0C',TAU=Math.PI*2,calm=matchMedia('(prefers-reduced-motion: reduce)');
let H=540,ac,c,cv,raf,toy,id,last=0,msg='',msgT=0,shake=0,bits=[],end=null,off=null;try{const v=parseFloat(localStorage.getItem('cookita-delay'));if(v>=0&&v<=.4)off=v}catch(_){}
const on=()=>ac&&ac.state==='running'&&!dumb(),now=()=>sec()-(off===null?ac.outputLatency||ac.baseLatency||0:off),rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Where sound goes: the game's volume nodes (Options in the main menu, map/index.html), or straight out on the board.
const out=(k='fx')=>ac.cookita?.[k]||ac.destination;
function unlock(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(!paused){if(stall>STALL)wake();else if(ac.state!=='running')ac.resume().catch(()=>{})}loadSfx()}
// A phone can stop the sound's clock in the middle of a game (a call, a notification, an iPhone hiccup), sometimes while it still says 'running'.
// stall: seconds the clock has stood still. wake() starts it again; off and on is the only thing that helps when it claims to run.
// extra: seconds the pictures have counted on without it. sec() is the time the game runs by, so the rhythm steps go on in silence too (live).
const STALL=.6;let stall=0,heardAt=-1,wakeAt=0,extra=0;
const dumb=()=>stall>STALL,sec=()=>ac.currentTime+extra,live=()=>on()||ac&&dumb();
function pulse(dt){if(!ac||held||!cook())return;
 if(ac.currentTime!==heardAt){heardAt=ac.currentTime;const back=dumb();stall=0;if(back&&dish.only==null){extra=0;rejoin()}} // it runs again: musicTick starts the song at the right place
 else if((stall+=dt)>STALL){extra+=dt;wake();if(stall>3)window.problem&&problem('sound',ac.state)}}
// The song starts anew at the cooking's own time. A rhythm step gets new notes, they belong to the old start.
function rejoin(){musicStop();if(clk&&!end&&BEATS.includes(id))clk.again=.2}
function wake(){if(performance.now()<wakeAt)return;wakeAt=performance.now()+1500;const a=ac;(a.state==='running'?a.suspend():Promise.resolve()).then(()=>{if(!paused)return a.resume()}).catch(()=>{})}
// His downloaded sounds, cut into short clips (freesound.org, all CC0). The computer sound is the fallback while they load.
const SFX={pop:6,plop:1,fold:1,chop:1,cut:1,crunch:1,tink:1,crack:4,peel:3,boil:4,kalimba:1,shake:4,blend:2,fryA:1,squeeze:1,slice:1,simmer:1,scrape:3,fryF:1,bubble:1,swirl:1},clips={},lastAt={};let asked=false;
function loadSfx(){if(asked)return;asked=true;for(const k in SFX){clips[k]=[];for(let i=0;i<SFX[k];i++)new Promise((y,n)=>ac.decodeAudioData(sfxBytes(k+i),y,n)).then(b=>{const g=(window.LOUDNESS&&LOUDNESS.clips[k+i])||1;if(g!==1)for(let n=0;n<b.numberOfChannels;n++){const d=b.getChannelData(n);for(let j=0;j<d.length;j++)d[j]*=g}clips[k].push(b)}).catch(e=>console.warn('Sound '+k+i+' does not play:',e))}}
// Every song equally loud, measured (levels.js). Computer-made sounds: the quiet ones come up, the loud ones hardly change.
const songGain=u=>(window.LOUDNESS&&LOUDNESS.songs[(/(M\d+)\.mp3/.exec(u)||[])[1]])||.6,even=v=>window.LOUDNESS?Math.min(.9,.95*v**.7):v;
function smp(k,v=.8,at=0,rate=1){const l=clips[k];if(!on()||!l||!l.length)return false;const t=Math.max(at,ac.currentTime);if(!at&&t-(lastAt[k]||0)<.06)return true;lastAt[k]=t;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=l[Math.floor(Math.random()*l.length)];s.playbackRate.value=rate;g.gain.value=v;s.connect(g).connect(out());s.start(t);(ringing[k]=(ringing[k]||[]).filter(q=>q.end>ac.currentTime)).push({g,end:t+s.buffer.duration});return true}
// Fades a sound out right away, e.g. when the finger leaves the blender.
const ringing={},hush=(k,d=.08)=>{for(const q of ringing[k]||[]){const t=ac.currentTime;q.g.gain.setValueAtTime(q.g.gain.value,t);q.g.gain.linearRampToValueAtTime(0,t+d)}ringing[k]=[]};
function tone(a,b,d,v,type='sine',at=0){if(!on())return;const t=Math.max(at,ac.currentTime),o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(even(v),t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out());o.start(t);o.stop(t+d)}
// Noise is kept and used again (four versions per length); building it anew for every hit cost time on phones.
const hiss={};function noise(d,f,v,at=0){if(!on())return;d=Math.max(.01,Math.round(d*100)/100);const key=d+'/'+ac.sampleRate,L5=hiss[key]=hiss[key]||[];let b;if(L5.length<4){const n=Math.ceil(ac.sampleRate*d);b=ac.createBuffer(1,n,ac.sampleRate);const x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);L5.push(b)}else b=L5[Math.floor(Math.random()*4)];const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=even(v);s.connect(q).connect(g).connect(out());s.start(Math.max(at,ac.currentTime))}
const NOTE=[0,2,4,7,9,12,14,16,19,21,24],note=i=>330*2**(NOTE[Math.min(i,NOTE.length-1)]/12),buzz=n=>navigator.vibrate&&navigator.vibrate(n);
// The bloop is for small hits that repeat; the kalimba in pop() is kept for when something is finished.
const tick=i=>{tone(note(i),note(i)*1.9,.09,.32);buzz(10)},pop=i=>{smp('kalimba',.55,0,note(i)/note(4))||tone(note(i),note(i)*1.9,.09,.32);buzz(10)},kick=(t,v=.35)=>tone(110,60,.14,v,'sine',t);
const thump=p=>{tone(170,48,.22,.7);smp('plop',.85,0,.8)||noise(.09,420,.6);buzz(25);shake=6+8*p};
// The stomp: deep and dry, no bubble. v = how hard. It does not shake the screen: random shaking looked like stutter on his phone.
const stomp=(v=1)=>{const q=rnd(.94,1.06);tone(128*q,38,.3,.95*v);tone(205*q,70,.14,.45*v,'triangle');noise(.1,130,1*v);noise(.025,600,.16*v);buzz(18)};
// The big stomp, for the mould: a second, lower blow under the first, a crunch, and a longer buzz.
const bigStomp=(v=1)=>{stomp(v);tone(74,26,.5,.95*v);noise(.22,85,.9*v);noise(.05,1500,.22*v);if(navigator.vibrate)buzz([45,25,30])};
const TR=!!window.tr,tr=window.tr||(t=>t); // lang.js; pages without it stay English
const say=t=>{msg=tr(t);msgT=1.1};
// Look C2: the same shapes plus a shadow underneath and a shine mark. Small dots and see-through fills stay flat.
let SHINE=true;try{SHINE=localStorage.getItem('cookita-look')!=='flat'}catch(_){}
const solid=f=>typeof f==='string'&&!f.startsWith('rgba');
function gloss(path,x,y,w,h){c.save();path();c.clip();c.beginPath();c.rect(x-w,y-h,w*2,h*2);c.ellipse(x-w*.08,y-h*.22,w*.56,h*.56,0,0,TAU);c.fillStyle='rgba(74,27,12,.3)';c.fill('evenodd');c.restore();
 c.beginPath();c.ellipse(x-w*.02,y-h*.02,w*.34,h*.34,0,Math.PI*1.08,Math.PI*1.36);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=clamp(Math.min(w,h)*.1,3,9);c.lineCap='round';c.stroke()}
// The same shadow and shine for a plain ellipse, but without a cut-out (clip), which is slow on phones. The shadow is the part of the ellipse
// outside a second, shifted ellipse; where the two cross never changes with the size, so the angles are worked out once.
const CRES=(()=>{const X=-.16,Y=-.44,R=1.12,d=Math.hypot(X,Y),ux=X/d,uy=Y/d,a=(1-R*R+d*d)/(2*d),h=Math.sqrt(1-a*a),P=[1,-1].map(q=>[a*ux-q*h*uy,a*uy+q*h*ux]),o=P.map(q=>Math.atan2(q[1],q[0])),n=P.map(q=>Math.atan2(q[1]-Y,q[0]-X)),far=Math.atan2(-uy,-ux),i=(((far-o[0])%TAU+TAU)%TAU)<(((o[1]-o[0])%TAU+TAU)%TAU)?0:1;return[o[i],o[1-i],n[1-i],n[i]]})();
const glossE=(x,y,a,b)=>{c.beginPath();c.ellipse(x,y,a,b,0,CRES[0],CRES[1]);c.ellipse(x-a*.16,y-b*.44,a*1.12,b*1.12,0,CRES[2],CRES[3],true);c.closePath();c.fillStyle='rgba(74,27,12,.3)';c.fill();
 c.beginPath();c.ellipse(x-a*.04,y-b*.04,a*.68,b*.68,0,Math.PI*1.08,Math.PI*1.36);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=clamp(Math.min(a,b)*.2,3,9);c.lineCap='round';c.stroke()};
const ell=(x,y,a,b,f,w=5)=>{const path=()=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),0,0,TAU)};path();if(f){c.fillStyle=f;c.fill()}if(SHINE&&w&&a>=8&&b>=8&&solid(f)){glossE(x,y,a,b);path()}if(w){c.lineWidth=w;c.strokeStyle=L;c.stroke()}};
const box=(x,y,w,h,r,f,l=5)=>{const path=()=>{c.beginPath();c.roundRect(x,y,w,h,r)};path();c.fillStyle=f;c.fill();if(SHINE&&l&&w>=24&&h>=24&&solid(f)){const sh=Math.min(h*.28,18),R=Math.min(typeof r==='number'?r:8,w/2,h/2),th=sh<R?Math.asin((R-sh)/R):0,by=y+h-R;c.save();c.beginPath();if(sh>=R){c.moveTo(x,y+h-sh);c.lineTo(x+w,y+h-sh)}c.arc(x+w-R,by,R,th,Math.PI/2);c.arc(x+R,by,R,Math.PI/2,Math.PI-th);c.closePath();c.fillStyle='rgba(74,27,12,.28)';c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.roundRect(x+9,y+7,Math.min(w*.3,70),5,3);c.fill();c.restore();path()}if(l){c.lineWidth=l;c.strokeStyle=L;c.stroke()}};
const line=(p,col,w)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()};
const mix=(a,b,t)=>'rgb('+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t))+')';
const text=(t,x,y,s,col=L)=>{if(clk&&t==='Tap to start')return;t=tr(t);c.font='800 '+s+'px Nunito,system-ui,sans-serif';
 // Spanish, German and Hungarian words are longer: a text that would leave the picture (or the sign, x = 202) gets smaller.
 if(TR&&tr.lang!=='en'&&typeof t==='string'){const q=c.getTransform(),z=c.canvas===cv?cv.width/W:2,k=q.a/z||1,X=k*x+q.e/z,w=c.measureText(t).width*k,m=Math.abs(X-202)<1?238:X>30&&X<W-30?2*Math.min(X,W-X)-10:W;if(w>m&&tr.log)tr.small.set(t,Math.round(s*m/w)+'/'+s);if(w>m)c.font='800 '+Math.max(8,s*m/w)+'px Nunito,system-ui,sans-serif'}
 c.textAlign='center';c.fillStyle=col;c.fillText(t,x,y)};
// In the real game a banner at the top says what to do, so thumbs never hide it. The games hand their words over here.
let tipNow='';const cook=()=>!!(dish&&dish.cook),tip=(t,...a)=>{if(cook())tipNow=t;else text(t,...a)},sub=(...a)=>{if(!cook())text(...a)};
const HEAD=152,headH=()=>cook()?HEAD:0,inGame=f=>{const h=headH();H-=h;try{return f()}finally{H+=h}}; // the games only know the room below the banner
const bar=(p,y,col='#5B8C3E')=>{box(60,y,240,16,8,'#FFF3D6',3);if(p>.03)box(62,y+2,236*clamp(p,0,1),12,6,col,0)};
const star=(x,y,r,f,w=5)=>{c.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,k=i%2?r*.5:r;c.lineTo(x+Math.cos(q)*k,y+Math.sin(q)*k)}c.closePath();c.lineJoin='round';c.fillStyle=f;c.fill();if(w){c.lineWidth=w;c.strokeStyle=L;c.stroke()}};
const burst=(x,y,n,col,kind='dot',s=160)=>{for(let i=0;i<n&&bits.length<150;i++){const a=rnd(0,TAU),v=rnd(.4,1)*s;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,r:rnd(3,7),col,kind,t:rnd(.45,.8)})}};
const turn=(a,b)=>{let d=b-a;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
// Every toy ends here: one to three stars, then a tap plays it again.
// Timed rounds (recipe.timed={times,swap}): the clock ends a step, not the task. A move that is done starts again,
// and the stars count what got done. Per step: word, and how many give 1, 2, 3 stars in 20 seconds. The numbers are guesses.
const TIMED={W1:['kneads',14,22,30],J9:['pieces flattened',20,36,52],W4:['dishes covered',2,3,4],L5:['folded',2,3,4],W2:['good flips',4,7,10],
 B5:['hits on the beat',6,12,18],H1:['seconds in the green',3,6,9],J2:['bowls whisked',1,3,4],J4:['quarters peeled',2,3,4],J11:['plantains peeled',2,3,4],L1:['quarters stirred',2,3,4],L2:['balls rolled',2,3,4],
 L6:['bowls juiced',2,3,4],L7:['hits on the beat',6,12,18],L8:['pieces sliced',3,6,8],L9:['points',6,13,21],L10:['shrimps cleaned',5,10,14],L11:['claps',25,45,65],L12:['hits on the beat',6,12,18],
 N1:['good slices',9,14,19],O2:['baked just right',1,1,2],W3:['good pours',2,5,7],W5:['sieves strained',2,3,5],W6:['fished out',6,12,17],W7:['eggs cracked',4,7,10],W8:['stretches',7,12,18],
 W9:['thin slices',10,18,26],W10:['parcels wrapped',1,2,3],W11:['domes lifted',1,3,4],C1:['full stretches',1,2,3],W12:['round scoops',12,21,32],W13:['trays cooled',2,3,5],W14:['golden batches',1,2,4],W15:['eggs cracked',3,6,9],
 W18:['golden layers',3,6,9],W19:['bowls filled',3,5,7],W16:['spots rescued',2,3,5],W17:['spots rescued',2,3,5]};
// While the clock runs a game never stops after a fixed number of rounds: a finished thing with nothing to do on it left people puzzled.
// SOLO: one try fills the whole step, its quality gives the stars. BEATS: the share of notes that were hit gives them.
const SOLO=['W16','W17','O2'],BEATS=['B5','L7','L12'];
let clk=null;const miss=()=>{if(clk&&!end)clk.missed++},unit=()=>{if(clk&&!end)clk.n++};
const finish=(s,why)=>{if(clk){if(cook()&&BEATS.includes(id))return;if(SOLO.includes(id)){clk.q=Math.max(clk.q||0,s>=.85?3:s>=.55?2:1);clk.why=why;if(clk.left<clk.all*.4)return}clk.again=clk.again||.45;return}end={n:s>=.85?3:s>=.55?2:1,t:0,k:0,why}};
// ---- Rhythm: notes slide from right to left and are hit on the line at X. ----
// A note is {b: beat, k: tap | hold, len, who}. Beats 0-3 are the count-in.
const SPEED=[92,102,112,122],PERF=[.08,.07,.06,.05],GOOD=[.16,.145,.13,.115],levels={}; // each game keeps its own speed
// The cook and the player share this one sound, so the ear can compare.
const chopSnd=(at=0,v=1)=>{if(smp('chop',.85*v,at))return;noise(.04,1500,.45*v,at);tone(700,300,.06,.3*v,'triangle',at)};
// Screens and speakers add a delay, so taps arrive late. lag is learned from every hit and taken out of the judging.
let lag=.02;const learn=d=>{if(Math.abs(d-lag)<.2)lag=clamp(lag+(d-lag)*.15,-.03,.2)};
// A happy steel drum tune, four bars long.
const PAN=[523,0,659,784,0,659,0,523,587,0,698,880,0,698,0,587,784,0,698,659,0,587,0,494,523,0,659,523,0,392,0,0],PBASS=[131,147,98,131];
function pans(i,t){if(i<8){if(i%2===0)tone(i===6?1320:880,i===6?1320:880,.06,.16,'triangle',t);return}const s=(i-8)%32,f=PAN[s],b=PBASS[s>>3];noise(.035,7000,s%2?.09:.05,t);if(s%4===0)kick(t,.28);if(s%8===2||s%8===6)tone(430,300,.06,.12,'triangle',t);if([0,3,6].includes(s%8))tone(b,b*.99,.26,.24,'triangle',t);if(f){tone(f,f,.34,.17,'sine',t);tone(f*2,f*1.995,.2,.08,'sine',t);tone(f*3.01,f*3,.07,.04,'sine',t)}}
// A small salsa groove on the eighth-note grid. loop = 8 repeats it every bar, so the cook's bar and yours sound the same.
const BASS=[110,0,0,165,0,0,147,0,0,0,0,220,0,0,165,0],KEYS=[440,0,523,659,0,523,0,659,494,0,587,659,0,587,0,494],CLAVE=[0,3,6,10,12];
function groove(i,t,loop){const s=i%(loop||16);if(i<8){if(i%2===0)tone(i===6?1320:880,i===6?1320:880,.06,.16,'triangle',t);return}
 noise(.035,7000,s%2?.05:.1,t);if(s%4===0)kick(t,s%8?.2:.32);if(s%8===2)tone(430,300,.06,.13,'triangle',t);if(s%8>5)tone(225,190,.13,.16,'sine',t);if(CLAVE.includes(s))tone(2100,2000,.04,.06,'triangle',t);if(BASS[s])tone(BASS[s],BASS[s]*.99,.24,.22,'triangle',t);if(KEYS[s])tone(KEYS[s],KEYS[s],.13,.045,'triangle',t)}
function clock(spb,endB,loop,cue,play=groove){let run=false,t0=0,step=0;let b0=0;const real=()=>cook()&&mus; // in the game, beat 0 is the first beat of the step's own bar, taken from the recording
 const at=x=>real()?mus.t0+beatTime(b0+x):t0+x*spb;
 return{at,start(){run=true;t0=sec()+.25;if(real()){const b=beatOf(sec()-mus.t0);b0=dish.plan[dish.i].b;if(b>b0+.6)b0+=4*Math.ceil((b+.15-b0)/4);return}if(mixed()&&mus){const h=spb*2;t0=mus.t0+Math.ceil((t0-mus.t0)/h)*h}},stop(){run=false},get run(){return run},get t0(){return t0},beat:()=>run?real()?beatOf(now()-mus.t0)-b0:(now()-t0)/spb:-1,
 tick(){if(!run||!live())return;while(at(step/2)<sec()+.16){const t=at(step/2);if(t>sec()-.05&&step/2<endB-.6){if(!mixed())play(step,t,loop);const q=cue&&step%2===0&&cue(step/2);if(q)tone(q,q,.07,cook()?.32:.2,'triangle',t)}step++}}}}
function rate(me,lv,N,p,g,junk){if(clk){finish();return}const r=clamp((p+g*.6-junk*.4)/N,0,1),next=levels[me]=clamp(lv+(r>=.85?1:r<.45?-1:0),0,3);finish(r,p+' perfect, '+g+' good, '+(N-p-g)+(junk>2?' missed, '+junk+' extra taps':' missed'));end.again=next>lv?'Tap to play again, a bit faster':next<lv?'Tap to play again, a bit slower':''}
// Beat number to song time and back, both from bar 1. A song played by hand has its own list of beats.
const beatTime=k=>{const B=SONG.beats,d=60/SONG.bpm;if(!B)return k*d;if(k<=0)return k*d;const i=Math.min(Math.floor(k),B.length-2);return B[i]+(B[i+1]-B[i])*(k-i)};
const beatOf=t=>{const B=SONG.beats,d=60/SONG.bpm;if(!B||t<=0)return t/d;let a=0,b=B.length-2;while(a<b){const m=(a+b+1)>>1;if(B[m]<=t)a=m;else b=m-1}return a+(t-B[a])/(B[a+1]-B[a])};
// How far a pattern is stretched. Calm: fast songs are felt at half speed, so a pattern takes two bars. Double time (recipe.double): twice as quick.
const pace=()=>cook()?(SONG.bpm>105?2:1)/(dish.double?2:1):1,span=()=>{const q=dish.plan[dish.i];return q.eb-q.b};
// Takes the pattern whose notes fall on what the song itself accents here (SONG.acc, one digit per eighth note). starts: beats in this step where it is played.
function songPick(pool,starts,used,pc=pace()){const A=SONG.acc||'',b0=dish.plan[dish.i].b,at=(b,i)=>{const x=(b0+b+i/2*pc)*2;return x%.5?3:+(A[x*2]||4)};let best=null,top=-99;
 // Notes closer than a quarter second cannot be tapped with one thumb.
 const easy=pool.filter(q=>q.every(([i],j)=>!j||(i-q[j-1][0])*pc*30/SONG.bpm>.24));if(easy.length)pool=easy;if(dish.double){const few=pool.filter(q=>q.length/(4*pc*60/SONG.bpm)<2.6);if(few.length>2)pool=few}if(pool.every(q=>used.includes(q)))used.length=0;
 for(const q of pool){if(used.includes(q))continue;let v=0;for(const b of starts){let all=0;for(let i=0;i<8;i++)all+=at(b,i)/8;v+=q.reduce((a,[i])=>a+at(b,i),0)/q.length-all}v+=rnd(0,.8);if(v>top){top=v;best=q}}
 used.push(best||pool[0]);return best||pool[0]}
// Reads the notes off the song itself: SONG.acc says how strongly it plays each sixteenth note. at: list of beats where the same bar is played (cook, you).
// want = notes in this stretch of len beats, gap = shortest distance in seconds. Notes on the beat are preferred a little.
function chart(at,len,want,gap){const A=SONG.acc||'',b0=dish.plan[dish.i].b,spb=60/SONG.bpm,st=SONG.bpm>110?.5:.25,P=[];
 if(!SONG.prof){const p=SONG.prof=Array(32).fill(0);[...A].forEach((v,i)=>p[i%32]+=+v/(A.length/32))} // what the song usually plays in two bars
 for(let q=0;q<=len+1e-6;q+=st){let v=0;for(const b of at){const i=Math.round((b0+b+q)*4);v+=(+(A[i]||0)+.5*(SONG.prof[(i%32+32)%32]))/at.length}P.push({q,v:v+(q%4===0?2.5:q%1===0?1.2:q%.5===0?.5:0)})}
 const out=[];for(const n of[...P].sort((a,b)=>b.v-a.v)){if(out.length>=want)break;if(out.every(o=>Math.abs(o-n.q)*spb>=gap))out.push(n.q)}return out.sort((a,b)=>a-b)}
// Chopping phrases: three figures of 2 beats each plus a last chop. [beat, length of a hold]. Every figure has its own feel.
const FIG={walk:[[0],[1]],shortlong:[[0],[.5],[1]],longshort:[[0],[1],[1.5]],three:[[0],[.75],[1.5]],hold:[[0,1.25]],skip:[[0],[1.5]],push:[[0],[.5],[1.5]],late:[[.5],[1],[1.5]],slide:[[0],[.5,.75]],run:[[0],[.5],[1],[1.5]],double:[[0],[.25],[1]],doublelate:[[0],[1],[1.25]]};
// Picks the three figures that together fit the song best, are all different and never make more than 4 equal short steps in a row.
// lo-hi = number of dots, quick = a fast double tap is allowed, seen = figures of earlier rounds (new ones are preferred).
function phrase(at,lo,hi,quick,seen){const A=SONG.acc||'',b0=dish.plan[dish.i].b,spb=60/SONG.bpm,val=q=>{const l=at.map(b=>+(A[Math.round((b0+b+q)*4)]||0));return .75*l.at(-1)+.25*l[0]}; // at = [cook, you]: your part counts most, the cook's only a little (his wish)
 const V=Array.from({length:29},(_,i)=>val(i/4)),K=Object.keys(FIG).filter(k=>!k.startsWith('double')||quick&&.25*spb>.17);let best=null,top=-99;
 for(const a of K)for(const b of K)for(const d of K){if(a===b||b===d||a===d||a==='late')continue;const n=[a,b,d].flatMap((k,i)=>FIG[k].map(([q,len])=>({b:q+i*2,len:len||0})));const z=[6,5.5].filter(q=>q-n.at(-1).b-n.at(-1).len>=.5).sort((p,q)=>V[q*4]-V[p*4])[0];if(z)n.push({b:z,len:0});if(n.length<lo||n.length>hi)continue;
  let row=1,most=1;const gaps=n.slice(1).map((q,i)=>q.b-n[i].b);gaps.forEach((g,i)=>{row=g<=.5?row+1:1;most=Math.max(most,row)});if(most>4)continue;
  let v=n.reduce((t,q)=>t+V[q.b*4],0)/n.length;v+=n.filter(q=>+(A[Math.round((b0+at.at(-1)+q.b)*4)]||0)<3).length*-1.2+new Set(gaps).size*.45+(n.some(q=>q.len)?.6:0)+([a,b,d].some(k=>['three','push','late','skip'].includes(k))?.6:0)+(quick&&[a,b,d].some(k=>k.startsWith('double'))?1:0)-[a,b,d].filter(k=>seen.includes(k)).length*.5;
  if(v>top){top=v;best={n,k:[a,b,d]}}}
 seen.push(...best.k);return best.n.map(q=>({...q,k:q.len?'hold':'tap'}))}
// Four bars make a phrase; its last bar has few notes, so it ends on a long one. Long gaps become long notes: a hold that ends well before the next note.
const lengths=(q,end)=>{const spb=60/SONG.bpm;return q.map((b,i)=>{const free=(q[i+1]??end)-b,l=Math.floor((free-Math.max(.5,.32/spb))*2)/2;return{b,k:free*spb>=.85&&l>=1?'hold':'tap',len:free*spb>=.85&&l>=1?Math.min(l,3):0}})};
const count=b=>cook()?b>=0&&b<4?b<3?'Get ready':'Go!':'':b>=0&&b<4?['3','2','1','Go!'][Math.floor(b)]:'';
// Knife seen from above: its left edge is where it cuts.
const knife=(x,y,down,col)=>{if(!down){c.globalAlpha=.18;c.beginPath();c.roundRect(x+4,y-52,16,86,6);c.fillStyle=L;c.fill();c.globalAlpha=1}c.save();c.translate(x+(down?0:7),y-(down?0:13));box(0,32,18,54,8,col,4);c.beginPath();c.moveTo(0,-58);c.quadraticCurveTo(19,-30,18,34);c.lineTo(0,34);c.closePath();c.fillStyle='#FFF3D6';c.fill();c.lineWidth=4;c.strokeStyle=L;c.lineJoin='round';c.stroke();c.restore()};
const VEG=[['#A8D08D','#E4F2D3'],['#F59A4B','#FFD0A0'],['#D9588F','#F9D3E2'],['#FFD166','#FFF3D6']];
const onion=(x,y,v)=>{line([[x+24,y],[x+32,y-3]],L,7);line([[x-24,y],[x-31,y+4]],L,3);line([[x-24,y],[x-31,y-4]],L,3);ell(x,y,27,21,v[0],4);for(const k of[.62,.3]){c.beginPath();c.ellipse(x,y,27*k,19,0,0,TAU);c.strokeStyle=v[1];c.lineWidth=3;c.stroke()}ell(x-12,y-9,6,4,'rgba(255,255,255,.6)',0)};
const veg=(y,n,cuts)=>{const v=sk().veg||VEG[n%4];if(sk().veg){for(let j=0;j<4;j++)onion(boardX((2*j+.5)/8),y,v)}else{box(34,y-21,292,42,21,v[0]);box(44,y-10,272,9,5,v[1],0)}cuts.forEach(q=>{c.fillStyle='#B8643C';c.fillRect(q.x-2.5,y-25,5,50);if(q.w)c.fillRect(q.x,y-2.5,q.w,5)})};
const boardX=u=>42+clamp(u,0,1)*268;
function rhythm(o){const me=id,lv=levels[me]||0,spb=tempo(60/SPEED[lv]),P=PERF[lv],G=GOOD[lv],X=64,V=(W-X)/3.6/(o.view||(cook()?SONG.bpm>105?dish.double?1.3:1.8:1:1)),notes=o.notes(lv),mine=notes.filter(n=>n.who!=='cook'),N=mine.length,endB=cook()?1e9:Math.max(...notes.map(n=>n.b+(n.len||0)))+1.6,C=clock(spb,endB,o.loop,o.cue),snd=o.snd||chopSnd;
 // A sound started by the finger comes out late: the phone needs time to play it, and the tap itself already answers a beat that was heard late. The cook's sound is planned ahead and sits exactly on the beat.
 // So while you hit your notes (flow), yours is planned ahead too. After a missed note only your finger makes the sound, until you hit again; so at most one chop sounds without you.
 let hit=0,jt='',ja=0,perf=0,good=0,junk=0,done=false,held=null,flash=0,flow=true;
 const S={X,V,spb,notes,lv,tapB:-9,last:Math.max(...notes.map(n=>n.b)),beat:C.beat,at:C.at,get hit(){return hit>0},get held(){return held},get run(){return C.run}};
 const tell=t=>{jt=t;ja=.6},score=(n,q)=>{n.j=q;flow=true;unit();if(q==='p'){perf++;tell('Perfect!')}else{good++;tell('Good')}flash=q==='p'?1:.6;burst(X,o.ly(),q==='p'?9:4,q==='p'?'#FFD166':'#FFF3D6',q==='p'?'star':'dot',170);buzz(q==='p'?14:8);o.hit&&o.hit(n,S)};
 return{S,N,up(){if(!C.run&&!done&&live()){C.start();return}o.release&&o.release();if(held){const n=held,d=Math.abs((S.beat()-n.b-n.len)*spb-lag);held=null;if(d<G*1.5)score(n,n.q);else{n.j='m';miss();tell('Hold to the end')}}},
 down(){if(!C.run||done)return;hit=.11;const b=S.tapB=S.beat();if(b<3.4){snd();return}let n=null,m=G;for(const q of mine)if(!q.j){const d=Math.abs((b-q.b)*spb-lag);if(d<m){m=d;n=q}}
  if(!o.guide||clk){if(!n)snd();else if(!n.s){n.s=1;snd(Math.max(0,C.at(n.b)>sec()?C.at(n.b):0))}} // a little early: it still sounds on the beat
  if(!n&&cook()){const k=notes.find(q=>q.who==='cook'&&Math.abs((b-q.b)*spb-lag)<G);if(k){tell('With the cook!');burst(X,o.ly(),3,'#FFD166')}else if(!notes.some(q=>q.who==='cook'&&Math.abs(b-q.b)<2.5))tell('Too early');return} // playing along with the cook is fine
  if(!n){junk++;tell('Too early');tone(200,140,.09,.22,'triangle');return}learn((b-n.b)*spb);const q=m<P?'p':'g';if(n.k==='hold'){held=n;n.q=q;tell('Hold…')}else score(n,q)},
 draw(dt){hit-=dt;ja-=dt;flash=Math.max(0,flash-dt*5);const b=S.beat(),ly=o.ly();C.tick();
  if(C.run&&live()){for(const n of notes){if(n.who!=='cook'&&!n.s&&C.at(n.b)<sec()+.16&&(clk?flow&&!n.j&&C.at(n.b)>sec():o.guide)){n.s=1;snd(C.at(n.b),clk?1:.75)}if(n.who==='cook'&&!n.s&&C.at(n.b)<sec()+.16){n.s=1;snd(C.at(n.b));if(n.k==='hold')for(let k=1;k<n.len*4;k++)noise(.07,2400,.2,C.at(n.b+k/4))}if(n.j)continue;const late=(b-n.b)*spb;if(n.who==='cook'){if(late>=0){n.j='c';hit=.11;o.hit&&o.hit(n,S)}}else if(n===held){if(Math.floor(b*4)!==n.z){n.z=Math.floor(b*4);o.holding?o.holding():noise(.07,2400,.2)}if(late-lag>n.len*spb+G){held=null;score(n,'g')}}else if(late-lag>G){n.j='m';flow=false;miss();tell('Missed')}}
   if(b>endB&&!done){done=true;C.stop();rate(me,lv,N,perf,good,junk)}}
  o.draw(S,b,dt);const pulse=b>=0?Math.max(0,1-(b%1)*3):0;
  c.save();box(8,ly-32,344,64,18,o.tint?o.tint(b):'#FFF3D6');c.beginPath();c.roundRect(11,ly-29,338,58,15);c.clip();for(let k=Math.ceil(b-1);k<b+5;k++){const x=X+(k-b)*V;c.fillStyle=k%4?'#E9CFA0':'#C99A5A';c.fillRect(x-1,ly-29,k%4?2:3,58)}c.fillStyle='#FFD166';c.fillRect(X-4,ly-29,8,58);
  for(const n of[...notes].reverse()){const x=X+(n.b-b)*V,cook=n.who==='cook',going=n===held||cook&&n.k==='hold'&&n.j&&b<n.b+n.len;if((n.j&&!going)||x>W+200||x<-260)continue;if(n.hide)c.globalAlpha=clamp((n.b-b-1)/.9,0,1);const f=cook?'#FFD166':n.k==='hold'?'#D9588F':'#F46036',a=going?X:x;if(n.k==='hold')box(a,ly-10,Math.max(1,X+(n.b+n.len-b)*V-a),20,10,cook?'#FFE599':'#F2B5CF',3);ell(a,ly,going?19:clk?14:16,going?19:clk?14:16,f,4);c.globalAlpha=1}c.restore();
  ell(X,ly,23+pulse*3+flash*7,23+pulse*3+flash*7,null,5);const cnt=o.own?'':count(b);
  if(cnt)text(cnt,180,ly-48,38,'#9C2F0C');else if(ja>0)text(jt,76,ly-46,20,jt==='Perfect!'?'#2F6B1E':'#9C2F0C');else if(!C.run&&!done)text('Tap to start',180,ly-48,22);
  tip(o.help,180,o.hy(),17);if(!mixed())text('Speed '+(lv+1)+' of 4',180,o.hy()+24,14)}}}
// ---- Rings: a ring closes around a spot and touches it exactly on the beat. Notes are {b, x, y, r}. ----
function rings(o){const me=id,lv=levels[me]||0,spb=tempo(60/SPEED[lv]),P=PERF[lv]+.02,G=GOOD[lv]+.03,notes=o.notes(lv),N=notes.length,endB=Math.max(...notes.map(n=>n.b))+1.6,C=clock(spb,endB);let perf=0,good=0,junk=0,done=false,jt='',ja=0;
 const S={notes,beat:C.beat,spb,get run(){return C.run}},tell=t=>{jt=t;ja=.6};
 return{S,N,up(){if(!C.run&&!done&&live())C.start()},
 down(x,y){if(!C.run||done)return;const b=S.beat();let n=null,m=9;for(const q of notes)if(!q.j&&Math.hypot(x-q.x,y-q.y)<q.r+22){const d=Math.abs((b-q.b)*spb-lag);if(d<m){m=d;n=q}}if(b<3.4){o.touch&&o.touch(x,y);return}if(!n||m>G){junk++;tell(n?'Too early':'Follow the ring');o.touch&&o.touch(x,y);return}learn((b-n.b)*spb);n.j=m<P?'p':'g';unit();m<P?perf++:good++;tell(m<P?'Perfect!':'Good');burst(n.x,n.y,m<P?9:4,m<P?'#FFD166':'#FFF3D6',m<P?'star':'dot',200);o.hit(n,m<P)},
 draw(dt){ja-=dt;const b=S.beat();C.tick();if(C.run&&live()){for(const n of notes)if(!n.j&&(b-n.b)*spb-lag>G){n.j='m';tell('Missed')}if(b>endB&&!done){done=true;C.stop();rate(me,lv,N,perf,good,junk)}}
  o.draw(S,b,dt);const look=o.look||1.7;for(const n of notes){const d=n.b-b;if(n.j||!C.run||d>look)continue;const r=n.r+Math.max(0,d)*38,near=Math.abs(d)*spb<G;c.globalAlpha=clamp((look-d)*3,0,1);ell(n.x,n.y,n.r,n.r,near?'rgba(255,209,102,.75)':'rgba(255,243,214,.45)',3);ell(n.x,n.y,r,r,null,near?7:4);c.globalAlpha=1}
  const cnt=count(b);if(cnt)text(cnt,180,o.ty(),38,'#9C2F0C');else if(ja>0)text(jt,180,o.ty(),24,jt==='Perfect!'?'#2F6B1E':'#9C2F0C');else if(!C.run&&!done)text('Tap to start',180,o.ty(),22);tip(o.help,180,o.hy(),17);if(!mixed())text('Speed '+(lv+1)+' of 4',180,o.hy()+24,14)}}}
// How much of a line the finger followed, 0 to 1.
const cover=(pts,tr,tol)=>{let n=0;for(const p of pts){let m=1e9;for(let i=1;i<tr.length;i++){const[a,b]=tr[i-1],dx=tr[i][0]-a,dy=tr[i][1]-b,l=dx*dx+dy*dy,u=l?clamp(((p[0]-a)*dx+(p[1]-b)*dy)/l,0,1):0;m=Math.min(m,Math.hypot(p[0]-a-u*dx,p[1]-b-u*dy))}if(m<tol)n++}return n/pts.length};
const curve=(a,m,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*a[0]+2*u*t*m[0]+t*t*b[0],u*u*a[1]+2*u*t*m[1]+t*t*b[1]]});
const slash=()=>{if(!smp('cut',.9)){noise(.16,2600,.45);tone(900,260,.12,.18,'triangle')}buzz(14)};
const blob=(x,y,r,amp,seed,f,w=5)=>{const path=()=>{c.beginPath();for(let i=0;i<=28;i++){const a=i/28*TAU,k=1+amp*(Math.sin(a*3+seed)*.16+Math.sin(a*5+seed*2.3)*.11);c.lineTo(x+Math.cos(a)*r*k,y+Math.sin(a)*r*k)}c.closePath()};path();c.fillStyle=f;c.fill();if(SHINE&&w&&r>=8&&solid(f)){gloss(path,x,y,r*2,r*2);path()}if(w){c.lineWidth=w;c.strokeStyle=L;c.lineJoin='round';c.stroke()}};
const dash=(p,col,w)=>{c.setLineDash([9,9]);line(p,col,w);c.setLineDash([])};
const plate=cy=>[[88,-62],[180,-80],[272,-62],[280,18],[225,74],[135,74],[80,18],[180,0]].map(q=>({x:q[0],y:cy+q[1],h:0,w:0}));
// Avocado and mayo go into a bowl of shredded chicken. Pieces lie on the chicken, a masher presses them in, and the whole bowl turns green bit by bit.
const threads=(list,edge,col)=>{c.lineCap='round';for(const[w,f]of[[9,edge],[5,col]]){c.beginPath();for(const s of list){c.moveTo(s.x-s.dx,s.y-s.dy);c.quadraticCurveTo(s.x+s.dy*.5,s.y-s.dx*.3,s.x+s.dx,s.y+s.dy)}c.lineWidth=w;c.strokeStyle=f;c.stroke()}};
const thread=(x,y,q,l)=>({x,y,dx:Math.cos(q)*l,dy:Math.sin(q)*l*.8});
const smashMix=(P,cy,h,dt)=>{const u=Math.min(1,h.got/36),S=h.st=h.st||Array.from({length:72},()=>{const a=rnd(0,TAU),r=Math.sqrt(Math.random())*.84;return thread(180+Math.cos(a)*r*150,cy+Math.sin(a)*r*124,rnd(-1.2,1.2),rnd(11,19))});
 ell(180,cy+16,172,148,'#5B8FB0',6);ell(180,cy,172,147,'#8EC5E8',6);ell(180,cy+3,153,129,mix('#D9A867','#9DB85A',u*.85),5);
 threads(S.slice(0,36),mix('#A8743F','#6F8F3A',u*.7),mix('#F2D3A0','#C9D98A',u*.8));threads(S.slice(36),mix('#A8743F','#6F8F3A',u*.7),mix('#FFE9C4','#DCE8A6',u*.8));
 // A piece with a dark outline still needs mashing, one line on it per hit, as on the board (smashDraw). After the third hit it sinks into the chicken. Those are drawn first, so they never cover an open one.
 const mayo=h.kind===1;for(const q of P){q.w=Math.max(0,q.w-dt*5);if(q.h<3)continue;
  c.globalAlpha=.45+q.w*.4;ell(q.x,q.y,33+q.w*8,24+q.w*5,mayo?'#FFF3D6':'#A9CF6B',0);c.globalAlpha=1;
  threads(Array.from({length:6},(_,i)=>thread(q.x+Math.cos(i*2.4+q.y)*23,q.y+Math.sin(i*2.4+q.y)*16,i*1.3+q.x,13)),mix('#A8743F','#6F8F3A',u*.7),mix('#FFE9C4','#DCE8A6',.3+u*.6))}
 for(const q of P){if(q.h>2)continue;const s=1+q.w*.18,r=31+q.h*4,k=25-q.h*2,up=(3-q.h)*3;
  ell(q.x,q.y+up*.6,r*s,k,mayo?'#C9A66B':'#4F7A34',4);ell(q.x,q.y-up,r*s,k*(1-q.w*.12),mayo?'#FFFDF5':'#C5DE8A',4);
  if(!q.h){if(mayo)ell(q.x-6,q.y-up-6,11,6,'#F2E2C4',0);else ell(q.x+3,q.y-up+1,11,8,'#8DB84A',2.5)}
  for(let i=0;i<q.h;i++)line([[q.x-9+i*12,q.y-up-9],[q.x-3+i*12,q.y-up+9]],L,3)}
 const m=h.m;if(m){m.t+=dt;if(m.t<.2){const v=m.t<.08?0:(m.t-.08)*520,y=m.y-v;for(const q of[-1,1])line([[m.x,y-74],[m.x+q*34,y-54],[m.x+q*34,y-12]],L,13);for(const q of[-1,1])line([[m.x,y-74],[m.x+q*34,y-54],[m.x+q*34,y-12]],'#C9D3DA',6);box(m.x-13,y-168,26,98,12,'#D62828',5);ell(m.x,y-6,50,29,'#C9D3DA',5);for(let i=-1;i<2;i++)line([[m.x+i*22,y-24+Math.abs(i)*5],[m.x+i*22,y+12-Math.abs(i)*5]],'#5A6B78',6)}else h.m=null}};
const smashDraw=(P,cy,h,dt,k=1)=>{if(h.mix)return smashMix(P,cy,h,dt);ell(180,cy+12,170,146,'#8A4B2F',6);ell(180,cy,170,146,'#B8643C',6);if(h.mortar){ell(180,cy,156,133,'#8A5A30',6);ell(180,cy,146,124,'#A8743F',0)}for(const q of P){q.w=Math.max(0,q.w-dt*5);const r=26+q.h*3;ell(q.x,q.y+2*(3-q.h),r*(1+q.w*.18),r*.85,h.c[2],4);ell(q.x,q.y-(3-q.h)*3,r*(1+q.w*.18),r*.85*(1-q.w*.12),q.h>2?h.c[1]:h.c[0],4);for(let i=0;i<q.h;i++)line([[q.x-12+i*8,q.y-9],[q.x-6+i*8,q.y+8]],L,2.5)}const m=h.m;if(m){m.t+=dt;if(m.t<.2){const u=m.t<.08?0:(m.t-.08)*520;box(m.x-14,m.y-150-u,28,130,12,'#D9924F');ell(m.x,m.y-14-u,32*k,20*k,'#D9924F')}else h.m=null}};
const clap=()=>{noise(.05,1100,.5);tone(260,150,.08,.35,'triangle');buzz(12);shake=3};
// Dough between two hands. The hand whose turn it is turns yellow.
const hands=(cy,amp,hl,hr,nx)=>{const r=62+(1-amp)*26,sq=(hl+hr)*.08;c.save();c.translate(180,cy);c.scale(1-sq,1+sq);const K=sk();blob(0,8,r,amp,2,K.c?K.c[0]:are()?'#D9A23C':'#D9A765');blob(0,0,r,amp,2,K.c?K.c[1]:are()?'#FFE08A':'#FBE3B5');c.restore();for(const[s,h,k]of[[-1,hl,'L'],[1,hr,'R']]){c.save();c.translate(180+s*(r+54-h*38),cy);c.rotate(s*.12);box(-19,-52,38,98,18,nx===k?'#FFD166':'#D9924F');for(let i=0;i<3;i++)line([[-9+i*9,-44],[-9+i*9,-18]],L,2.5);c.restore()}};
const ice=()=>{if(!smp('tink',.6,0,rnd(.9,1.2))){noise(.07,5200,.4);tone(1900+rnd(-200,300),1500,.05,.1,'triangle')}buzz(10)};
const shaker=(cy,x,y,fz)=>{c.save();c.translate(180+x,cy+y);c.rotate(y*.003+x*.004);c.beginPath();c.moveTo(-50,-40);c.lineTo(50,-40);c.lineTo(38,96);c.lineTo(-38,96);c.closePath();c.fillStyle=mix('#D7EBF2','#FFFFFF',fz);c.fill();c.lineWidth=6;c.strokeStyle=L;c.lineJoin='round';c.stroke();c.fillStyle='#8EC5E8';c.fillRect(18,-30,12,112);c.beginPath();c.moveTo(-50,-40);c.lineTo(-30,-84);c.lineTo(30,-84);c.lineTo(50,-40);c.closePath();c.fill();c.stroke();box(-20,-110,40,28,8,'#FFD166');for(let i=0;i<Math.round(fz*7);i++)ell(-30+i*10,-40,7,7,'#fff',3);c.restore()};
// Soft pat on dough: a low thud, no slime.
let patAt=0;const pat=(v=1,every=false)=>{if(on()&&!every){if(ac.currentTime-patAt<.25)return;patAt=ac.currentTime}noise(.08,240,.9*v);tone(125+rnd(-12,12),62,.11,.45*v)};
// Something slips off: a rising whoop.
const whoop=()=>{if(!on())return;tone(230,920,.2,.26);tone(345,1380,.18,.07,'triangle');noise(.2,1500,.14)};
// Ice in a shaker: recorded, or a handful of tiny hits that never land at exactly the same time.
const rattle=()=>{if(!on())return;if(smp('shake',.9,0,rnd(.95,1.05))){buzz(10);return}const t=ac.currentTime;for(let i=0;i<6;i++)noise(rnd(.012,.03),rnd(2800,7000),rnd(.18,.45),t+rnd(0,.08));tone(rnd(1700,2300),1500,.03,.05,'triangle');noise(.07,700,.22,t+.02);buzz(10)};
// Blender motor: recorded, or a low hum that flutters, plus the whir of the blade.
const motor=(at=0,d=.22,v=1)=>{if(!on()||smp('blend',.75*v,at))return;const t=Math.max(at,ac.currentTime),g=ac.createGain(),f=ac.createBiquadFilter(),o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain();f.type='lowpass';f.frequency.value=900;o.type='sawtooth';o.frequency.setValueAtTime(95,t);o.frequency.linearRampToValueAtTime(128,t+.06);l.frequency.value=38;lg.gain.value=22;l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.3*v,t+.03);g.gain.setValueAtTime(.3*v,t+d-.05);g.gain.linearRampToValueAtTime(.001,t+d);o.connect(f).connect(g).connect(out());o.start(t);l.start(t);o.stop(t+d);l.stop(t+d);noise(d,2100,.2*v,t)};
const byTime=(t,a,b)=>t<a?1:t<b?.6:.3;
// ---- Goo: a soft blob. A pulled part follows the finger, then slowly goes back. ----
const squish=p=>{if(!smp('plop',.75,0,.85+p*.5)){noise(.15,260+p*480,.6);noise(.05,1500+rnd(0,900),.2);const f=rnd(85,125)+p*150;tone(f,f*rnd(1.3,1.9),.13,.24)}buzz(6)},bloop=()=>{tone(340,85,.2,.32);noise(.13,320,.35)};
function goo(cy,base,max,relax,snd=squish){const N=48,r=Array(N).fill(base),lo=Array(N).fill(base),ix=a=>((Math.round(a/TAU*N)%N)+N)%N;let p=null,z=0,ld=0,T=0,wob=0;
 let lim=null;const polar=(x,y)=>{const a=Math.atan2(y-cy,x-180);return[a,Math.min(lim?lim(a):max,Math.hypot(x-180,y-cy))]};
 const pull=()=>{const[a,d]=p,i=ix(a);for(let k=-6;k<=6;k++){const j=(i+k+N)%N,q=base+(d-base)*Math.cos(k/7*Math.PI/2)**2;if(q>r[j])r[j]=q}};
 return{base,set lim(f){lim=f},at:a=>r[ix(a)],get p(){return p},keep(a,d){for(let k=-5;k<=5;k++){const j=(ix(a)+k+N)%N;lo[j]=Math.max(lo[j],base+(d-base)*Math.cos(k/7*Math.PI/2)**2)}},
 down(x,y){const q=polar(x,y);if(q[1]<r[ix(q[0])]+36){p=q;ld=q[1];snd(0)}},move(x,y){if(!p)return;p=polar(x,y);z+=Math.abs(p[1]-ld);ld=p[1];if(z>16){z=0;snd(clamp((p[1]-base)/(max-base),0,1))}},up(){if(p){p=null;wob=1;bloop()}},
 step(dt){T+=dt;wob*=.04**dt;for(let i=0;i<N;i++)r[i]+=(lo[i]-r[i])*relax*dt+((r[(i+1)%N]+r[(i+N-1)%N])/2-r[i])*.15*dt;if(p)pull()},
 shape(f,w=6,k=1,dy=0){c.beginPath();for(let i=0;i<=N;i++){const a=i/N*TAU,q=r[i%N]*k*(1+wob*.06*Math.sin(T*24+i*.8)+.012*Math.sin(T*2+i*.5));c.lineTo(180+Math.cos(a)*q,cy+dy+Math.sin(a)*q)}c.closePath();c.fillStyle=f;c.fill();if(w){c.lineWidth=w;c.strokeStyle=L;c.lineJoin='round';c.stroke()}}}}
// Inside a whole dish every step shows that dish. Alone on the board a move keeps its general look.
const of=n=>!!(dish&&(!dish.mix||dish.mix==='dish')&&dish.name===n),emp=()=>of('Empanadas'),are=()=>of('Arepa');
// One piece of food for the pot, about 48 px wide. col = how far it is cooked.
const foodPiece=(kind,x,y,r,col,k=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);const dark=mix(col,'#4A1B0C',.32),hi=mix(col,'#FFFFFF',.5);
 if(kind==='shrimp'){for(const[w,q]of[[27,L],[18,col]]){c.beginPath();c.arc(0,5,15,Math.PI*.86,Math.PI*2.12);c.lineCap='round';c.lineWidth=w;c.strokeStyle=q;c.stroke()}for(const a of[1.12,1.36,1.6,1.84])line([[Math.cos(Math.PI*a)*7,5+Math.sin(Math.PI*a)*7],[Math.cos(Math.PI*a)*23,5+Math.sin(Math.PI*a)*23]],dark,3);for(const q of[-.55,.35]){c.save();c.translate(-14,12);c.rotate(q+.5);c.beginPath();c.ellipse(-3,11,6,10,0,0,TAU);c.fillStyle=dark;c.fill();c.lineWidth=4;c.strokeStyle=L;c.stroke();c.restore()}ell(17,8,2.8,2.8,L,0);line([[20,14],[30,20]],L,3);line([[22,9],[33,9]],L,3)}
 else if(kind==='chicken'){c.beginPath();c.moveTo(-27,4);c.bezierCurveTo(-28,-20,2,-24,17,-14);c.bezierCurveTo(34,-3,26,16,8,15);c.bezierCurveTo(-4,14,-8,20,-16,18);c.bezierCurveTo(-25,16,-27,10,-27,4);c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke();line([[-14,-6],[-4,-11],[7,-10]],hi,4);line([[-13,6],[0,3],[13,5]],dark,3)}
 else if(kind==='plantain'){ // half a peeled banana: curved, a pointed end, and a cut face with the seeds. It was peeled in the step before, so no peel and no stem; a short round piece looked like pasta
  const body=()=>{c.beginPath();c.moveTo(-33,-12);c.quadraticCurveTo(-8,2,14,-19);c.lineTo(29,8);c.quadraticCurveTo(2,28,-22,11);c.quadraticCurveTo(-35,1,-37,-8);c.quadraticCurveTo(-37,-14,-33,-12);c.closePath()};
  c.lineJoin='round';body();c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke();line(curve([-26,-2],[-6,11],[13,1],10),dark,2.5);line(curve([-18,6],[-4,15],[10,11],8),dark,2);line(curve([-20,-5],[-6,1],[7,-8],8),hi,4);ell(-34,-10,2.6,2.6,'#8A6A3A',0);
  c.save();c.translate(21,-5);c.rotate(-.52);ell(0,0,11,17,hi,4.5);ell(0,0,5.5,10,mix(col,'#FFFFFF',.2),0);for(const[a,b]of[[0,-5],[-1.8,3],[2,3.5]])ell(a,b,1.6,2.4,'#6B4430',0);c.restore()}
 else if(kind==='yuca'){ // a thick peeled piece of root: cut face with the woody string in the middle
  c.lineJoin='round';c.beginPath();c.moveTo(16,-19);c.quadraticCurveTo(-6,-19,-20,-14);c.quadraticCurveTo(-34,-9,-33,1);c.quadraticCurveTo(-33,11,-20,15);c.quadraticCurveTo(-4,20,16,19);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke();
  line([[-20,-7],[0,-11]],hi,4.5);line([[-25,3],[-12,4]],dark,2.5);line([[-13,10],[2,12]],dark,2.5);line([[-6,-2],[1,-2]],dark,2);
  ell(17,0,13,19,L,0);ell(17,0,9.5,15.5,hi,0);for(let i=0;i<6;i++){const a=i/6*TAU;line([[17+Math.cos(a)*3,Math.sin(a)*5],[17+Math.cos(a)*6,Math.sin(a)*10.5]],dark,1.8)}ell(17,0,2.4,3.4,'#8A5A3B',0)}
 else if(kind==='tuna'){c.beginPath();c.moveTo(-24,-11);c.lineTo(17,-17);c.lineTo(26,9);c.lineTo(-17,17);c.closePath();c.lineJoin='round';c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke();for(const q of[-10,2,13])line([[q-3,-9],[q+4,0],[q+1,9]],dark,3)}
 else if(kind==='berry'){ell(0,2,20,19,col,5);for(const[a,b]of[[-9,-5],[1,-9],[10,-3],[-10,6],[0,3],[9,8],[-1,13]])ell(a,b,5.5,5.5,mix(col,'#FFFFFF',.16),2.5);line([[0,-17],[0,-24]],L,8);line([[0,-17],[0,-23]],'#5B8C3E',4)}
 else if(kind==='chorizo'){box(-28,-11,56,22,11,col,5);for(const[a,b]of[[-14,-3],[-2,4],[10,-4],[17,3]])ell(a,b,2.5,2.5,hi,0)}
 else{ell(0,0,25,19,col,5);ell(-8,-6,7,4,hi,0);ell(9,4,2,2,dark,0);ell(-3,8,2,2,dark,0)}c.restore()};
const corn=(x,y,rx,ry)=>{ell(x,y,rx,ry,'#F6D27A',5);for(const[a,b]of[[-.4,-.2],[.3,.1],[0,.45]])ell(x+a*rx,y+b*ry,rx*.16,ry*.14,'#E0A93C',0)};
// One empanada, seen from the front: flat fold below, crimped rim, higher the more it has puffed.
const moon=(x,y,rx,col,puff=0,sq=1)=>{const h=Math.max(6,rx*(.5+.42*puff)*sq);c.beginPath();c.ellipse(x,y,rx,h,0,Math.PI,0);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=5;c.lineJoin='round';c.strokeStyle=L;c.stroke();for(let i=1;i<10;i++){const a=Math.PI+i/10*Math.PI;ell(x+Math.cos(a)*(rx-7),y+Math.sin(a)*(h-7),5,5*sq,col,3)}ell(x-rx*.3,y-h*.55,rx*.18,h*.12,'rgba(255,255,255,.45)',0)};
const cheese=(g,cy)=>{g.shape('#E8942B',6,1,7);g.shape('#FFC83D');g.shape('#FFDD78',0,.7);for(const[x,y,q]of[[-24,-14,9],[18,-22,6],[26,14,10],[-12,22,7]])ell(180+x,cy+y,q,q*.8,'#F2A93B',3)};
// Eight sides. Each one needs a few stretches, goes back less every time, and then stays for good.
function sides(g,cy,G,need,a3,a2,help,paint){const n=Array(8).fill(0);const ix=a=>((Math.round(a/TAU*8)%8)+8)%8,far=i=>g.base+(G-g.base)*[.38,.68,1][Math.min(n[i],need-1)];let t=0,over=false,hot=-1,hr=0;g.lim=a=>n[ix(a)]===need?G+12:far(ix(a))+8;
 return{down:g.down,move:g.move,up:g.up,draw(dt){g.step(dt);const sum=n.reduce((a,b)=>a+b,0);if(!over&&(sum||g.p))t+=dt;const p=g.p,i=p?ix(p[0]):-1;if(hot>=0&&(i!==hot||p[1]<hr-18))hot=-1;
 if(!over&&i>=0&&hot!==i&&n[i]<need&&p[1]>=far(i)-3&&Math.abs(turn(i/8*TAU,p[0]))<.36){hot=i;hr=far(i);n[i]++;const d=n[i]===need,x=180+Math.cos(i/8*TAU)*hr,y=cy+Math.sin(i/8*TAU)*hr;if(d)g.keep(i/8*TAU,G+6);if(d){tick(n.filter(q=>q===need).length);burst(x,y,10,'#FFD166','star');buzz(16)}else{burst(x,y,4,'#FFF3D6');say(n[i]===1?'Now further!':'All the way!')}if(n.every(q=>q===need)){over=true;g.up();say('So stretchy!');burst(180,cy,24,'#FFD166','star',300);finish(byTime(t,a3,a2),'Done in '+Math.round(t)+' seconds')}}
 paint(g);const act=p?ix(p[0]):-1;n.forEach((q,i)=>{if(q>=need)return;const a=i/8*TAU,e=far(i),on1=i===act,go=on1?(t*2.2)%1:.5,P=d=>[180+Math.cos(a)*d,cy+Math.sin(a)*d];if(q||on1)dash([P(Math.min(e,g.at(a)+8)),P(e)],on1?'#FFD166':'#FFF3D6',on1?7:4);if(on1&&e-g.at(a)>20){const m=P(g.at(a)+(e-g.at(a))*go);arrow(m[0],m[1],a,.7)}});n.forEach((q,i)=>{const a=i/8*TAU,d=q===need,D=d?G:far(i),x=180+Math.cos(a)*D,y=cy+Math.sin(a)*D;const z=i===act&&!d?14+4*Math.abs(Math.sin(t*6)):14;ell(x,y,z,z,d?'#5B8C3E':q===2?'#FF9F1C':q?'#FFD166':'#FFF3D6',4);if(!d)text(String(need-q),x,y+6,17)});text(help,180,cy+206,18);bar(sum/8/need,cy+222)}}}
const arrow=(x,y,a,s=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);for(const[col,w]of[[L,14],['#FFF3D6',7]]){line([[-18,0],[16,0]],col,w);line([[4,-13],[18,0],[4,13]],col,w)}c.restore()};
// The pan game reads these every frame, so the sliders on the page act at once.
const TUNE={up:1.45,down:1,snap:4.5,tap:.25,zone:.3,mid:.55,cook:10};
// A steady boiling loop for pots on the stove; set(0) fades it, stop() ends it.
const simmer=(k='simmer')=>{let l=null;return{set(v,r){const b=on()&&clips[k]&&clips[k][0];if(!l){if(!b||!v)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g).connect(out());s.start();l={s,g}}l.g.gain.setTargetAtTime(on()?v:0,ac.currentTime,.2);if(r)l.s.playbackRate.setTargetAtTime(r,ac.currentTime,.08)},stop(){if(l){try{l.s.stop()}catch(_){}l=null}}}};
// What each step looks like inside one dish: words and colours. A move with no entry keeps its own.
const SK={
Empanadas:{J9:{food:[['#FFF0CF','#FBE3B5','#D9A765']],names:['Dough!'],t:'Press the dough balls flat'},W4:{d:['#FBE3B5','#FFC83D','cheese'],size:9,noun:'Dough'}},
'Bolón':{W6:{raw:'#C5DE8A',done:'#FFD166',t:['Lower the green plantain into the pot','Watch the colour, then lift it out']},
 J9:{food:[['#FFE599','#FFD166','#C99A2E']],names:['Plantain!'],t:'Smash the plantain flat'},
 W8:{c:['#C99A2E','#FFE599'],bits:'#FFF3D6',t:'Work the cheese into the mash'},
 L2:{c:'#E8C45A',hi:'#FFF0A8',top:['#FFF3D6','#8DB84A'],tray:'#8EC5E8',t:'Roll the mash into a ball',up:'Flick it up onto the tray'},
 W2:{shape:'ball',raw:'#FFE08A',done:'#D98A2B',oil:1,t:'Turn the balls when the bar is green'}},
Ceviche:{W6:{raw:'#B9C6D4',done:'#FF9E8A',liq:'#8EC5E8',t:['Drop the shrimp into the hot water','Take them out as soon as they turn pink']},
 L10:{t:'Peel the shrimp: head, shell, tail'},B5:{veg:['#C9478A','#F9D3E2'],help:'Chop the onion like the cook'},
 N1:{c:['#B8321F','#F0605C'],mid:'seeds',t:'Slice the tomato along the line'},L6:{t:'Squeeze the limes over the shrimp'},
 W3:{v:'bowl',cols:['#E5484D','#C9DF6A','#E5484D'],noun:'Bowl'},
 W4:{d:['#F0803C','#FFF3D6','popcorn'],size:11,noun:'Bowl'}},
Alfajores:{J2:{c:['#FFF0C2','#FFE08A'],blob:'#FFC94D',t:'Cream the butter'},L3:{t:'Bake: take each biscuit when golden'},
 W8:{c:['#8A4B2F','#D9924F'],board:'#F3D9A0',t:'Spread the caramel over the biscuit'},
 L9:{items:[['#F3D9A0','cookie'],['#B8722C','disc']],lid:'#F3D9A0',base:'#FFF3D6',t:'Sandwich them: biscuit, caramel, biscuit'},
 W4:{d:['#F3D9A0','#FFFFFF','coconut'],size:6,noun:'Biscuit'}},
Llapingachos:{J9:{food:[['#FFF3C4','#F7E2A0','#C9A66B']],names:['Potatoes!'],t:'Mash the potatoes'},
 L5:{c:['#F7E2A0','#E8C87A','#D9B45C'],t:'Close the potato around the cheese',noun:'Patty'},
 W2:{shape:'disc',raw:'#F7E2A0',done:'#D98A2B',oil:1,t:'Turn the patty when the bar is green'},W7:{t:'Crack an egg to go on top'}},
Pupusa:{W1:{c:['#D9B45C','#FFF0C2'],bit:'#8EC5E8',t:'Knead the corn dough'},
 L5:{c:['#FFF0C2','#EBD9A0','#D9B45C'],t:'Close the dough around the filling',noun:'Pupusa'},
 L11:{c:['#D9B45C','#FFF0C2'],t:'Pat it flat between your hands'},
 W2:{shape:'disc',raw:'#FFF0C2',done:'#D9A23C',t:'Flip the pupusa when the bar is green'},
 L9:{items:[['#C5DE8A','leaf'],['#F3F6DC','leaf'],['#E5484D','bar'],['#F59A4B','bar']],base:'#E9B04A',t:'Pile the cabbage on the pupusa'}},
Helado:{L7:{liq:['#F3D9E8','#8A2E6B'],fruit:['#C2255C','#F783AC'],help:'Blend the berries'},
 W3:{v:'pan',cols:['#A8326F','#8A2E6B','#C2255C'],noun:'Pan'},
 L1:{c:['#C2558A','#8A2E6B'],d:'#F3D9E8',t:['Turn the pan and scrape the sides','It is freezing…','Almost! Keep scraping'],title:'Scrape until the metal shows',end:'You see the metal!'},
 W12:{c:['#8A2E6B','#C2558A','#6B1E52']}},
Encebollado:{J4:{skin:['#8A5A3B','#6B4430','#A06E4A'],flesh:'#FFF9E8',t:'Peel the yuca'},
 W6:{raw:'#FFF9E8',done:'#FFE08A',liq:'#8EC5E8',t:['Drop the yuca into the pot','Lift it out when it is soft and yellow']},
 W62:{raw:'#E8707A',done:'#D9A58A',liq:'#E8A04A',t:['Lower the tuna into the broth','Lift it out when it is cooked']},
 W17:{t:'Fry the tomato and onion base',soup:'#C9552E'},
 L8:{c:['#D98A8A','#C97474','#F0B8B0'],t:'Flake the tuna along the lines'},B5:{veg:['#C9478A','#F9D3E2'],help:'Chop the onion like the cook'},
 L6:{t:'Squeeze lime over the onion'},W3:{v:'bowl',cols:['#E8A04A','#D97E2B','#C9478A'],noun:'Bowl'}},
Mofongo:{W14:{raw:'#C5DE8A',done:'#E8A33D',t:'Fry the green plantain'},
 J9:{food:[['#FFE599','#FFD166','#C99A2E'],['#FFF3E0','#F3DDB8','#C9A66B'],['#E2B77A','#C98F4A','#8A4B2F']],names:['Plantain!','Garlic!','Crackling!'],t:'Pound it with garlic and crackling'},
 W11:{c:'#E8B84B',sp:'#8A4B2F'},W3:{v:'bowl',cols:['#D9A23C','#C98F4A','#D9A23C'],noun:'Plate'}},
Maito:{W4:{d:['#F4A98A','#FFFFFF','salt'],size:5,noun:'Fish'},W10:{t:'Wrap the fish in the leaves'},
 H1:{parcel:1,sign:['Grill the leaf parcels','over a steady fire'],t:'Keep the fire in the green'},O2:{parcel:1,t:'Wipe the steam away to check'}},
Tacos:{W4:{meat:1,d:['#D9724A','#9C2F0C','chili'],size:6,noun:'Pork'},
 L9:{rod:1,lid:'pineapple',items:[['#C9543C','bar'],['#B8432E','bar'],['#E8734A','bar']],base:'#FFD166',t:'Stack the pork on the spit'},
 W9:{t:'Shave thin slices off the spit'},N1:{c:['#B8862E','#FFE066'],mid:'core',t:'Cut the pineapple along the line'}},
Lomo:{N1:{c:['#8A2E22','#C9543C'],mid:'fat',t:'Slice the beef along the line'},
 H1:{raw:'#C9543C',done:'#8A4B2F',t:'Sear the beef: keep the fire in the green'},
 W2:{shape:'strips',raw:'#B8632E',done:'#8A4B2F',t:'Toss the pan when the bar is green'},
 W3:{v:'pan',cols:['#6B3420','#8A4B2F','#6B3420'],noun:'Pan'},
 W17:{t:'Stir the fries in',soup:'#7A3F1E'}},
'Piña':{N1:{c:['#B8862E','#FFE066'],mid:'core',t:'Slice the pineapple'},W3:{v:'glass',cols:['#FFF9E8','#FFE08A','#FFF9E8'],noun:'Jug'},
 L7:{liq:['#FFF9E8','#FFE08A'],fruit:['#FFD166','#FFFFFF'],help:'Blend it with the ice'},L12:{t:'Shake it, one swipe per arrow'}},
Colada:{W4:{pot:1,d:['#A9D8EC','#8A4B2F','cinnamon'],size:8,noun:'Pot'},W5:{liq:'#6B2A6E',pulp:'#C2255C',bits:'skins',t:'Strain the berry juice'},
 J2:{c:['#C9A0D9','#6B2A6E'],blob:'#4A1F55',t:'Whisk in the purple corn flour'},
 L1:{c:['#A8559E','#4A1F55'],d:'#D9A8D9',t:['Stir slowly','It gets thicker…','Almost!'],title:'Stir until it is thick',end:'Thick and purple!'},
 L9:{items:[['#FFE066','bar'],['#C2255C','balls'],['#FFD166','bar']],vessel:['#8A8F98','#6B2A6E'],base:'#6B2A6E',t:'Drop the fruit in'}},
Limonada:{N1:{c:['#3F7A2F','#D9EF8B'],mid:'slices',t:'Slice the limes'},L7:{liq:['#EAF7FC','#CFE58A'],fruit:['#5B8C3E','#D9EF8B'],help:'Blend briefly'},
 W5:{liq:'#CFE58A',pulp:'#5B8C3E',t:'Strain out the peel'},W3:{v:'glass',cols:['#CFE58A','#FFF9E8','#CFE58A'],noun:'Glass'}},
Brigadeiro:{W3:{v:'pot',cols:['#FFF0C2','#6B3420','#FFF0C2'],noun:'Pot'},W13:{c:'#6B3420'},
 L2:{t:'Roll the chocolate into balls'},W4:{d:['#5A2A16','#FFD166','sprinkles'],size:6,noun:'Ball'}},
'Pão':{W3:{v:'bowl',cols:['#FFF9E8','#FFFFFF','#FFF9E8'],noun:'Bowl'},W7:{t:'Crack the eggs into the starch'},
 W1:{c:['#E8C87A','#FFF3D6'],bit:'#FFFFFF',t:'Knead the dough until smooth'},
 L2:{c:'#FFF0C2',hi:'#FFFFFF',top:['#FFD166','#FFD166'],tray:'#D9D4CF',t:'Roll little cheese balls',up:'Flick it up onto the tray'},
 O2:{t:'Peek at the cheese breads'},L3:{t:'Take each bread out when golden'}},
'Açaí':{L7:{liq:['#D7C4E8','#4A1F55'],fruit:['#4A1F55','#8A3B9E'],help:'Blend the açaí'},W12:{c:['#4A1F55','#7A3F8A','#2E1238']},L8:{noun:'Strawberry',kind:'berry',c:['#E5484D','#EC5A5E','#FFE08A'],t:'Slice the strawberries'},
 N1:{c:['#E8B83A','#FFF0A8'],mid:'seeds',t:'Slice the banana'},
 L9:{items:[['#FFF0A8','disc'],['#E5484D','balls'],['#FFF0A8','disc'],['#5B3A7A','balls']],vessel:['#A8683C','#4A1F55'],base:'#4A1F55',t:'Stack the fruit on the açaí'},
 W4:{d:['#4A1F55','#E9B04A','granola'],size:8,noun:'Bowl'}},
Coxinha:{L8:{noun:'Chicken',kind:'chicken',c:['#F7DCA8','#EFC98A','#D9A765'],t:'Shred the chicken along the lines'},
 L1:{c:['#FFF3D6','#F2C86A'],d:'#FFF9E8',t:['Stir the dough in the pot','It comes together…','Almost!'],title:'Cook it until it leaves the sides',end:'It leaves the sides!'},
 W8:{c:['#D9A23C','#FFE08A'],bits:'#F7DCA8',t:'Wrap the dough around the chicken'},W15:{t:'Crack eggs for the coating'},
 W14:{raw:'#FFE9A8',done:'#D98A2B',t:'Deep fry the coxinhas'}},
Moqueca:{L8:{noun:'Fish',kind:'fish',c:['#F7C9B8','#F2BBA6','#E09C86'],t:'Cut the fish into steaks'},N1:{c:['#B8321F','#E8433A'],mid:'pepper',t:'Slice the peppers and tomatoes'},
 L9:{items:[['#E5484D','disc'],['#F4A98A','bar'],['#5B8C3E','disc'],['#FFF3D6','bar']],vessel:['#A8532E','#8A3E20'],base:'#8A4B2F',t:'Layer the vegetables and fish'},
 W3:{v:'pot',cols:['#FFF9E8','#F07A22','#FFF9E8'],noun:'Pot'},H1:{clay:1,wet:1,raw:'#F5A9A0',done:'#FFFFFF',sign:['In a clay pot, simmer in','coconut milk and palm oil'],t:'Keep the simmer in the green'}}};
// A move used a second time in one dish has its own entry, its id followed by 2.
const sk=()=>{const d=dish&&(!dish.mix||dish.mix==='dish')&&SK[dish.name];if(!d)return{};const n=dish.ids.slice(0,(dish.i||0)+1).filter(x=>x===id).length;return d[n>1?id+n:id]||{}};
// The peeling sound, picked on the board. Soft on purpose: the crisp peeler was too aggressive.
let peelPick='peel-swish';
const peelDrag=()=>{if(peelPick==='peel-swish')noise(.07,800,.07);else if(peelPick==='peel-old')noise(.06,2200,.22)};
const peelDone=()=>{if(peelPick==='peel-bloop')tone(240,430,.14,.22);else if(peelPick==='peel-pop')smp('pop',.45,0,1.15)||tone(500,900,.06,.2);else if(peelPick==='peel-butter')smp('butter',.6,0,1.1)||noise(.2,700,.12);else if(peelPick==='peel-old')smp('peel',.9,0,rnd(.92,1.08))||noise(.12,2400,.3);else noise(.2,1100,.15)};
const WATER='#8EC5E8',PEEL=['#5B8C3E','#3F6B2A','#6FA24C'];
for(const[d,o]of Object.entries({
Arepa:{W6:{raw:'#F4C7B8',done:'#F2E2C4',liq:WATER,t:['Lower the chicken into the water','Lift it out when it is cooked']},L8:{c:['#F2D3A0','#E8C48A','#C98B4A'],kind:'chicken',noun:'Chicken',t:'Shred the chicken along the lines'},
 J9:{mix:1,food:[['#C5DE8A','#8DB84A','#5B8C3E'],['#FFF9E8','#F2E2C4','#C9A66B']],names:['Avocado!','Mayo!'],t:'Mash avocado and mayo into it'},N1:{c:['#D9A23C','#F6D27A'],mid:'none',t:'Slit the arepa open'}},
'Bolón':{J4:{skin:PEEL,flesh:'#FFF3C4',t:'Peel the green plantain'},W1:{c:['#C99A2E','#FFE599'],bit:'#FFF3D6',t:'Knead the cheese into the mash'},C2:{under:'#E8C45A',t:'Pull it open: look at that cheese'}},
Ceviche:{L1:{c:['#F0803C','#C2452E'],d:'#FFD0A0',t:['Stir it all together','The juices mix…','Almost!'],title:'Stir it together',end:'All mixed!'}},
Alfajores:{J2:{c:['#FFF0C2','#FFE08A'],blob:'#FFC94D',t:'Cream butter, sugar and yolks'},W1:{c:['#E8C87A','#FFF0C2'],bit:'#FFFFFF',t:'Knead in the cornstarch and flour'},
 J9:{food:[['#FFF0C2','#F3D9A0','#C9A66B']],names:['Dough!'],t:'Press out the rounds'},H1:{raw:'#FFF0C2',done:'#E8B84B',t:'Bake: keep the heat in the green'},W13:{c:'#F3D9A0'}},
Llapingachos:{W6:{raw:'#E8D3A0',done:'#F7E2A0',liq:WATER,t:['Lower the potatoes into the water','Lift them out when they are soft']},L2:{c:'#F7E2A0',hi:'#FFF3C4',top:['#F59A4B','#FFD166'],tray:'#D9D4CF',t:'Roll the mash into balls',up:'Flick it up onto the tray'},
 W62:{raw:'#E5604D',done:'#8A2E1E',liq:'#E8A04A',t:['Lower the chorizo into the oil','Lift it out when it is browned']},N1:{c:['#3E6B2F','#CFE58A'],mid:'pit',t:'Slice the avocado'}},
Pupusa:{N1:{c:['#5B8C3E','#C5DE8A'],mid:'none',t:'Shred the cabbage'},W4:{d:['#E4F2D3','#E5484D','chili'],size:7,noun:'Curtido'},W8:{c:['#D9B45C','#FFF0C2'],bits:'#FFC83D',t:'Stretch the dough around the cheese'},C2:{under:'#E9C87A',t:'Pull the pupusa open'}},
Mofongo:{J4:{skin:PEEL,flesh:'#FFF3C4',t:'Peel the green plantain'},N1:{c:['#C9A03C','#FFF0A8'],mid:'none',t:'Cut the plantain into chunks'},W3:{v:'bowl',cols:['#D9A23C','#C98F4A','#D9A23C'],noun:'Plate'}},
Maito:{W8:{c:['#3F6B2A','#6FA24C'],bits:'#F4A98A',t:'Pull the leaves open'}},
Tacos:{W2:{shape:'disc',raw:'#FFF0C2',done:'#E8B84B',t:'Warm the tortillas, turn when green'}},
Lomo:{N1:{c:['#C9A66B','#FFF0A8'],mid:'none',t:'Cut the potato into sticks'},N12:{c:['#8A2E22','#C9543C'],mid:'fat',t:'Slice beef, onion and tomato'},W14:{raw:'#FFF3C4',done:'#F5B83D',t:'Fry the chips'},
 L9:{items:[['#F5B83D','bar'],['#FFF9E8','disc'],['#8A4B2F','bar']],base:'#FFF3D6',t:'Pile chips and rice on the plate'}},
Colada:{W6:{raw:'#C2255C',done:'#6B2A6E',liq:WATER,t:['Lower the berries into the pot','Lift them out when they burst']},W3:{v:'pot',cols:['#6B2A6E','#C9A0D9','#6B2A6E'],noun:'Pot'},W16:{t:'Stir until thick',soup:'#6B2A6E'},N1:{c:['#B8862E','#FFE066'],mid:'core',t:'Cut the pineapple and strawberries'}},
'Pão':{W4:{d:['#FFF3D6','#FFD166','cheese'],size:8,noun:'Bowl'}},
Coxinha:{W6:{raw:'#F4C7B8',done:'#F2E2C4',liq:WATER,t:['Lower the chicken into the water','Lift it out when it is cooked']},W4:{d:['#F3D9A0','#D98A2B','breadcrumbs'],size:6,noun:'Coxinha'}},
Moqueca:{L6:{t:'Squeeze lime over the fish'}},
'Piña':{W3:{v:'bowl',cols:['#FFF9E8','#FFF9E8','#FFF9E8'],noun:'Blender'},W32:{v:'glass',cols:['#FFF9E8','#FFE08A','#FFF9E8'],noun:'Shaker'}}}))SK[d]=Object.assign(SK[d]||{},o);
const POTATO={raw:'#F5B94A',done:'#C9701F'};
for(const[d,o]of Object.entries({
'Piña':{W3:{v:'glass',cols:['#FFE08A','#FFF9E8','#FFE08A'],noun:'Shaker'}},
'Pão':{C2:{under:'#EFBF5A',t:'Break one open'}},
Llapingachos:{W6:{done:'#F5B94A'},J9:{food:[['#FFD98A','#F5B94A','#C9701F']]},L2:{c:'#F5B94A',hi:'#FFD98A'},L5:{round:1,c:['#F5B94A','#E09A2E','#C9701F']},W2:POTATO,W7:{pan:1}},
Tacos:{L9:{rod:1},Z1:{}},
Ceviche:{L6:{into:'onion',t:'Squeeze lime over the onion'},L1:{bowl:1},L10:{c:['#FFC2A8','#E5806A','#FF9E8A','#F07A5E']}},
Encebollado:{L6:{into:'onion'},L8:{c:['#D9B89A','#C9A07E','#A87C5C']},J4:{long:1}},
Moqueca:{L6:{into:'fish'},H1:{clay:1},W3:{v:'clay'}},
Alfajores:{H1:{tray:1,sign:['Bake in a mild oven, only','until the edges are golden'],raw:'#FFFBEF',done:'#E5AE5C',t:'Bake: keep the oven in the green'},W13:{rack:1,c:'#F7DFA8'}},
Helado:{W3:{v:'paila'},L1:{paila:1}},
Maito:{W4:{fish:1},H1:{grill:1}},
Mofongo:{J4:{long:1},J9:{mortar:1},W3:{dome:1,noun:'Bowl'}},
'Bolón':{J4:{long:1}},
Lomo:{W3:{v:'wok'}},
Coxinha:{W4:{drop:1},W14:{drop:1}},
Brigadeiro:{L2:{tray:'#D9A56B',top:['#5A2A16','#3A1A10','#7A4020','#5A2A16']},W4:{d:['#5A2A16','#A8673F','sprinkles']}},
Colada:{W4:{d:['#8EC5E8','#8A4B2F','cinnamon'],pot:1}}}))for(const[m,v]of Object.entries(o))SK[d][m]=Object.assign({},SK[d][m],v);
// What is poured, layer by layer, so the text can name it.
for(const[d,w]of Object.entries({Ceviche:['tomato juice','lime juice','tomato juice'],Encebollado:['fish broth','more broth','onion juice'],Mofongo:['chicken broth','garlic broth','chicken broth'],'Piña':['pineapple juice','coconut cream','pineapple juice'],
 Colada:['berry juice','corn flour mix','berry juice'],Limonada:['lime juice','condensed milk','lime juice'],Brigadeiro:['condensed milk','cocoa','condensed milk'],'Pão':['hot milk','oil','hot milk'],Moqueca:['coconut milk','palm oil','coconut milk']}))SK[d].W3=Object.assign({},SK[d].W3,{say:w});
// Boiling: food, raw and done colour (far apart, so they are easy to tell), and pick = look for the colour.
for(const[d,m,food,raw,done,mode,tap,liq]of[['Arepa','W6','chicken','#EE8F8F','#FFF3D6'],['Bolón','W6','plantain','#DDE3B0','#FFD166'],['Ceviche','W6','shrimp','#8FA6B5','#FF8468','pick','Tap the shrimp that turned pink'],
 ['Encebollado','W6','yuca','#E3E6E4','#FFD97A'],['Encebollado','W62','tuna','#D6405A','#FFE6CC','pick','Tap the tuna that turned pale','#F0B45C'],['Colada','W6','berry','#E0457B','#5B2A86'],['Coxinha','W6','chicken','#EE7F85','#FFF3D6','pick','Tap the chicken that turned white'],
 ['Llapingachos','W6','potato','#C9A66B','#FFE08A'],['Llapingachos','W62','chorizo','#E5604D','#8A2E1E','pick','Tap the browned chorizo']])if(SK[d]){const o=SK[d][m]=Object.assign({},SK[d][m],{food,raw,done,mode,tap});if(liq)o.liq=liq;else if(!o.liq)o.liq=WATER}
SK['Pão'].W3.cols=['#FFF9E8','#F2C230','#FFF9E8']; // milk and oil looked the same
// Wooden spoon: the tip is exactly where the finger stirs, the handle is short.
// The trail behind the spoon: by length, not only by time, or fast stirring drags a ribbon through the whole pot. k: 1 at the spoon, 0 at the end.
const trail=(tr,max)=>{const o=[];let d=0;for(let i=tr.length-1;i>=0;i--){const q=tr[i],n=tr[i+1];if(n){const l=Math.hypot(q.x-n.x,q.y-n.y);if(n.n)break;if(d+l>max){const u=(max-d)/l;o.unshift({...q,n:0,x:n.x+(q.x-n.x)*u,y:n.y+(q.y-n.y)*u,k:0});break}d+=l}q.k=1-d/max;o.unshift(q)}return o};
const spoon=(x,y)=>{line([[x,y],[x+30,y-46]],L,19);line([[x,y],[x+29,y-44]],'#D9924F',10);ell(x,y,17,20,'#D9924F',4);ell(x-1,y+1,9,11,'#B8743A',0)};
// One piece of popcorn: four puffy lumps in one outline and a bit of the golden shell. a turns it, k is its size.
const popcorn=(x,y,k=1,a=0)=>{const P=[[-7,2,8],[6,-5,8.5],[7,6,7.5],[-3,-7,7]].map(([u,v,q])=>[x+(u*Math.cos(a)-v*Math.sin(a))*k,y+(u*Math.sin(a)+v*Math.cos(a))*k,q*k]);
 for(const[f,g,m]of[[L,3,0],['#FFF8DF',0,0],['#FFFFFF',-4,1.5]])for(const[u,v,q]of P){c.beginPath();c.arc(u-m*k,v-m*k,q+g*Math.min(1,k),0,TAU);c.fillStyle=f;c.fill()}
 c.beginPath();c.arc(x+k,y+k,2.6*k,0,TAU);c.fillStyle='#E8A93A';c.fill()};
const drop=(x,y,r,f)=>{c.beginPath();c.moveTo(x,y-r*1.6);c.bezierCurveTo(x+r*1.5,y,x+r*1.2,y+r,x,y+r);c.bezierCurveTo(x-r*1.2,y+r,x-r*1.5,y,x,y-r*1.6);c.fillStyle=f;c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke()};
const ice9=(cx,cy,rx,ry)=>{for(let i=0;i<14;i++){const a=i/14*TAU;c.save();c.translate(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry);c.rotate(i);box(-13,-13,26,26,7,'#E4F4FB',3);c.restore()}};
const shade=(v,G0,G1,a,b)=>v<G0?mix(a,b,v/G0):v<=G1?b:mix(b,'#3A1A10',clamp((v-G1)/.26,0,1));
const parcel=(x,y,w,h,col)=>{box(x-w/2,y-h/2,w,h,10,col,5);line([[x-w/2,y],[x+w/2,y]],'#FFF3D6',4);line([[x,y-h/2],[x,y+h/2]],'#FFF3D6',4)};
// Pouring. Vessel: half width at the top, half width at the bottom, round bowl or straight, colour of the wall.
const VESSEL={glass:[64,50,0,'#D7EBF2'],shaker:[62,46,0,'#C9CED6'],bowl:[104,46,1,'#7FB2D9'],pot:[86,82,0,'#8A93A8'],pan:[104,96,0,'#5A5F73'],clay:[98,56,1,'#B8643C']};
// What the real recipe pours (RECIPES.md): name, colour, how much of the vessel, text colour, packaging, picture.
const W9L='#FFF9E8',POUR={
'Piña':{v:'shaker',noun:'Shaker',list:[['pineapple juice','#FFD94D',.52,L,'carton','pineapple'],['coconut cream','#FFFFFF',.3,L,'can','coconut']]},
Ceviche:{v:'bowl',noun:'Bowl',base:'shrimp',list:[['orange juice','#FFA63D',.42,L,'carton','orange'],['tomato juice','#E5484D',.34,W9L,'carton','tomato']]},
Encebollado:{v:'bowl',noun:'Bowl',base:'stew',list:[['hot fish broth','#E8A04A',.76,L,'ladle','fish']]},
Mofongo:{v:'bowl',noun:'Bowl',base:'dome',list:[['chicken broth','#F2B63A',.3,L,'ladle','chicken']]},
Colada:{v:'pot',noun:'Pot',list:[['berry juice','#C2255C',.48,W9L,'jug','berry'],['purple corn mix','#5B2A86',.32,W9L,'jug','corn']]},
Limonada:{v:'glass',noun:'Glass',base:'ice',list:[['lime drink','#CFE58A',.8,L,'jug','lime']]},
Brigadeiro:{v:'pan',noun:'Pan',list:[['condensed milk','#FFF0C2',.42,L,'can','milk'],['cocoa powder','#6B3420',.2,W9L,'tin','cocoa'],['melted butter','#FFD23F',.18,L,'jug','butter']]},
'Pão':{v:'bowl',noun:'Bowl',base:'starch',list:[['hot milk','#FFF9E8',.46,L,'jug','milk'],['oil','#F2C230',.24,L,'bottle','oil']]},
Moqueca:{v:'clay',noun:'Pot',base:'fish',list:[['coconut milk','#FFFDF5',.5,L,'can','coconut'],['red palm oil','#F0641E',.24,W9L,'bottle','palm']]}};
// Small pictures of the ingredient, for the sign and the packaging.
const icon9=(k,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);
 if(k==='pineapple'){for(const a of[-.6,0,.6])line([[0,-8],[Math.sin(a)*13,-21]],'#3F8F2F',6);ell(0,4,11,14,'#FFC83D',3.5);line([[-6,-2],[6,9]],'#B8862E',2);line([[6,-2],[-6,9]],'#B8862E',2)}
 else if(k==='coconut'){ell(0,0,17,16,'#8A4B2F',3.5);ell(2,1,11,10,'#FFFFFF',2.5)}
 else if(k==='orange'||k==='lime'){const f=k==='lime'?['#5B8C3E','#CFE58A']:['#F07A22','#FFC46B'];ell(0,0,17,17,f[0],3.5);ell(0,0,12,12,f[1],0);for(let i=0;i<3;i++){const a=i*Math.PI/3;line([[Math.cos(a)*11,Math.sin(a)*11],[-Math.cos(a)*11,-Math.sin(a)*11]],'#FFF9E8',2.5)}}
 else if(k==='tomato'){ell(0,2,17,15,'#E5484D',3.5);for(const a of[-1,0,1])line([[0,-11],[a*9,-15+Math.abs(a)*5]],'#3F8F2F',5)}
 else if(k==='fish'){c.beginPath();c.moveTo(8,0);c.lineTo(20,-10);c.lineTo(20,10);c.closePath();c.fillStyle='#6FA8C9';c.fill();c.lineWidth=3.5;c.strokeStyle=L;c.stroke();ell(-3,0,15,10,'#8EC5E8',3.5);ell(-10,-2,2,2,L,0)}
 else if(k==='chicken'){line([[4,6],[15,15]],L,9);line([[4,6],[15,15]],'#FFF9E8',4);ell(-3,-3,14,12,'#D98A2B',3.5)}
 else if(k==='berry'){for(const[a,b]of[[-8,-5],[8,-5],[0,8],[0,-2]])ell(a,b,8,8,'#8A2458',3);line([[0,-8],[4,-17]],'#3F8F2F',5)}
 else if(k==='corn'){ell(0,1,10,17,'#5B2A86',3.5);for(let i=0;i<6;i++)ell(-4+i%2*8,-8+Math.floor(i/2)*8,2.5,2.5,'#B58AD6',0);line([[-11,14],[-8,2]],'#5B8C3E',6);line([[11,14],[8,2]],'#5B8C3E',6)}
 else if(k==='cocoa'){c.save();c.rotate(.6);ell(0,0,11,17,'#A8532E',3.5);line([[0,-11],[0,11]],'#6B3420',3);c.restore()}
 else if(k==='butter')box(-17,-9,34,19,4,'#FFD94D',3.5);
 else drop(0,3,11,k==='milk'?'#FFFFFF':k==='palm'?'#F0641E':'#F2C230');
 c.restore()};
// Whisking: what goes in (name, colour, shape), colours at the start, smooth and creamy, and the words.
const WHISK={
Alfajores:{name:'butter and yolks',icon:'butter',goal:"until it's pale and fluffy",mid:'All smooth!',end:['Fluffy!','So creamy!','Like a cloud!'],bowl:'#7FB2D9',cols:['#F7E3A8','#FFE08A','#FFF6D6'],shine:'#FFFDF2',foam:'#FFFFFF',list:[['butter','#FFC93D','butter'],['yolk','#F59A1B','yolk'],['butter','#FFC93D','butter'],['yolk','#F59A1B','yolk']]},
Colada:{name:'corn flour lumps',icon:'corn',goal:"until it's silky",mid:'No more lumps!',end:['Silky!','So purple!','Smooth!'],bowl:'#FFF3D6',cols:['#BFA6D9','#8A5BB0','#5B2A86'],shine:'#B58AD6',foam:'#A678CC',list:[1,2,3,4].map(()=>['flour','#EADCF5','lump'])}};
// Deep frying: name, shape, raw and golden colour.
const FRY={Mofongo:{name:'plantain chunks',kind:'plantain',raw:'#F4F0C0',done:'#EDA12B'},Coxinha:{name:'coxinhas',kind:'drop',raw:'#FBEFCB',done:'#DB8A22'}};
// The packaging. 0,0 is the spout; the body hangs down to the right of it.
const pack=(k,q)=>{const col=q[1];
 if(k==='carton'){c.beginPath();c.moveTo(0,10);c.lineTo(16,-10);c.lineTo(56,-10);c.lineTo(70,10);c.lineTo(70,104);c.lineTo(0,104);c.closePath();c.fillStyle='#FFF9E8';c.fill();c.save();c.clip();c.fillStyle=col;c.fillRect(0,72,70,40);c.restore();c.lineWidth=5;c.lineJoin='round';c.strokeStyle=L;c.stroke();line([[0,10],[70,10]],L,4);box(-4,-6,18,14,4,'#D9588F',4);icon9(q[5],35,46,1.05)}
 else if(k==='can'){box(0,0,70,88,9,'#D9D4CF',5);c.fillStyle='#5BA8C9';c.fillRect(3,20,64,50);line([[2,20],[68,20]],L,3);line([[2,70],[68,70]],L,3);ell(35,45,23,21,'#FFF9E8',0);icon9(q[5],35,45,.95);ell(14,4,9,4,col,3)}
 else if(k==='tin'){box(0,4,66,82,8,'#8A4B2F',5);box(-2,0,70,14,5,'#FFD166',4);ell(33,50,22,21,'#FFF9E8',0);icon9(q[5],33,50,.9)}
 else if(k==='bottle'){box(0,0,20,40,5,col,5);box(-2,-6,24,14,4,'#3F8F2F',4);box(-8,32,58,82,14,col,5);box(-4,54,50,38,5,'#FFF9E8',3);icon9(q[5],21,74,.8)}
 else if(k==='ladle'){line([[62,14],[84,-92]],L,17);line([[62,14],[84,-92]],'#A8B0BD',8);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(4,58,66,58,70,0);c.closePath();c.fillStyle='#A8B0BD';c.fill();c.lineWidth=5;c.lineJoin='round';c.strokeStyle=L;c.stroke();ell(35,1,34,8,col,4)}
 else{c.beginPath();c.moveTo(0,0);c.lineTo(14,14);c.lineTo(10,92);c.lineTo(78,92);c.lineTo(74,4);c.closePath();c.fillStyle='#E4F4FB';c.fill();c.save();c.clip();c.fillStyle=col;c.fillRect(0,32,90,70);c.restore();c.lineWidth=5;c.lineJoin='round';c.strokeStyle=L;c.stroke();c.beginPath();c.arc(78,46,20,-1.4,1.4);c.lineWidth=9;c.stroke();ell(43,62,20,20,'#FFF9E8',0);icon9(q[5],43,62,.85)}};
const T={
// O1: the hot corner moves. A faint glow warns where it goes next. Swipe to turn the tray so nothing burns.
O1(){const cy=H/2-20,B=[0,0,0,0],POS=[[-1,1],[-1,-1],[1,-1],[1,1]],AT=[[60,100],[60,-100],[300,-100],[300,100]],EVERY=4,WARN=1.3;let rot=0,a=0,s=null,done=false,hot=2,nx=(2+1+Math.floor(Math.random()*3))%4,t=0;
 return{down(x,y){s=[x,y]},up(){s=null},move(x,y){if(!s||done)return;const dx=x-s[0];if(Math.abs(dx)<45)return;const d=dx>0?1:-1;rot+=d;a-=d*Math.PI/2;s=null;smp('tink',.45,0,1)||noise(.14,1400,.3);buzz(10)},
 draw(dt){a*=Math.exp(-dt*14);if(!done){t+=dt;if(t>=EVERY){t=0;hot=nx;nx=(hot+1+Math.floor(Math.random()*3))%4;tone(440,660,.15,.2,'triangle')}
   for(let i=0;i<4;i++){const at=((i+rot)%4+4)%4;B[i]+=(at===hot?.15:.045)*dt}const lo=Math.min(...B),hi=Math.max(...B);if(lo>=.7||hi>=1.25){done=true;finish(hi>=1.25?.3:clamp(1.25-(hi-lo)*1.4,0,1),hi>=1.25?'One bun burned':'All four are done')}}
  box(20,cy-160,320,320,28,'#7A3F5C',6);const g=(q,r,col)=>ell(AT[q][0],cy+AT[q][1]*1.2,r,r,col,0);g(hot,70,'rgba(244,96,54,.6)');g(hot,40,'rgba(255,209,102,.65)');if(t>EVERY-WARN&&Math.floor(t*8)%2)g(nx,52,'rgba(244,96,54,.45)');
  c.save();c.translate(180,cy);c.rotate(rot*Math.PI/2+a);box(-118,-118,236,236,24,'#D9D4CF',5);for(let i=0;i<4;i++){const q=B[i],x=POS[i][0]*62,y=POS[i][1]*62,col=q<.7?mix('#FFF3D6','#F5B54A',q/.7):q<1?'#E8942B':mix('#E8942B','#3A1A10',clamp((q-1)/.25,0,1));ell(x,y,44,44,col,5);ell(x-12,y-14,11,7,'rgba(255,255,255,.55)',0);if(q>=.7&&q<1.05)star(x+28,y-30,11,'#FFD166',3)}c.restore();
  text('Swipe to turn the tray',180,cy+196,18);text('The hot corner moves. A blink shows where next.',180,cy+222,15)}}},
// O2: the window is fully fogged. Each wipe clears for a moment. A sample cake shows the colour to wait for.
O2(){const cy=H/2-50,SPEED=1/(clk?clk.left*rnd(.5,.75):rnd(9,15)),k=document.createElement('canvas');k.width=W;k.height=H;const g=k.getContext('2d');let q=0,s=null,z=0,done=false,holes=[],V=null,vt=0;
 // Says at once how the timing was, with a scale. If there is time for another tray, this one stays long enough to read it.
 const judge=(n,text,why)=>{done=true;V=[n,text];if(clk)clk.again=clk.again||2.2;if(n===3){pop(9);burst(180,cy-60,16,'#FFD166','star',240);buzz([20,30,40])}else if(n===2)tone(440,520,.2,.25,'triangle');else{tone(260,150,.35,.28,'triangle');buzz(60)}finish(n===3?1:n===2?.65:.3,why)};
 // The fog is redrawn from scratch every frame: fading it on top of itself never gets fully opaque again.
 const fog=dt=>{holes=holes.filter(h=>(h.t-=dt)>0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#D7E6EE';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';for(const h of holes){g.globalAlpha=Math.min(1,h.t);g.beginPath();g.arc(h.x,h.y,26,0,TAU);g.fill()}g.globalAlpha=1},wipe=(x,y)=>{holes.push({x,y,t:.8});if(holes.length>60)holes.shift()},out=(x,y)=>x>70&&x<290&&y>cy+150&&y<cy+206;
 const bun=dish&&dish.name==='Pão';
  const K=sk(),cake=(col,rise)=>{if(K.parcel){for(let i=0;i<2;i++)parcel(130+i*100,cy+44,88,54+rise*.2,mix('#8CC06A','#4A6B2A',rise/46));return}if(bun){box(90,cy+58,180,16,6,'#D9D4CF',5);for(let i=0;i<3;i++)ell(125+i*55,cy+44-rise*.3,26+rise*.1,14+rise*.35,col);return}box(100,cy+20,160,52,10,'#D9D4CF',5);c.beginPath();c.moveTo(106,cy+22);c.quadraticCurveTo(180,cy-4-rise*2,254,cy+22);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke()};
 return{down(x,y){if(done)return;if(out(x,y)){const d=Math.abs(q-1);if(d<.2){smp('crunch',.8);unit()}judge(d<.08?3:d<.2?2:1,d<.08?'Just right!':d<.2?q<1?'A bit too early':'A bit too late':q<1?'Too early!':'Too late!',d<.08?'Perfectly golden':q<1?'Still a bit pale':'A bit too dark');return}s=[x,y];wipe(x,y)},up(){s=null},
 move(x,y){if(!s||done)return;const l=Math.hypot(x-s[0],y-s[1]);if(l<10)return;wipe(x,y);z+=l;s=[x,y];if(z>60){z=0;noise(.07,3000,.12)}},
 draw(dt){if(!done){q+=dt*SPEED;if(q>1.6)judge(1,'It burned','It burned')}
  box(30,cy-150,300,270,24,'#4A3B76',6);box(52,cy-128,256,226,16,'#7A3F5C',4);cake(q<1?mix('#FFF3D6','#E8942B',q):mix('#E8942B','#3A1A10',clamp((q-1)/.5,0,1)),Math.min(1,q)*46);
  if(!done){fog(dt);c.save();c.beginPath();c.roundRect(55,cy-125,250,220,13);c.clip();c.drawImage(k,0,0);c.restore()}
  if(!done){box(70,cy+150,220,56,18,'#FFD166',5);text('Take it out!',180,cy+186,24);tip(K.t||'Rub the window to peek',180,cy+238,17)}
  if(V){vt+=dt;const z=dt?Math.min(1,vt*6):1,m=u=>56+u/1.6*248,G=V[0]===3?'#2F6B1E':V[0]===2?'#9C5A0C':'#B3261E';c.save();c.translate(180,cy-66);c.scale(z,z);c.translate(-180,0);box(40,-52,280,104,20,'#FFF3D6',6);fit(V[1],180,-12,30,250,G);
   box(56,8,248,20,10,'#F2C9A0',4);c.fillStyle='#FFD166';c.fillRect(m(.8),10,m(1.2)-m(.8),16);c.fillStyle='#4CC35A';c.fillRect(m(.92),10,m(1.08)-m(.92),16);const x=m(clamp(q,.04,1.56));c.beginPath();c.moveTo(x,22);c.lineTo(x-10,42);c.lineTo(x+10,42);c.closePath();c.fillStyle=G;c.fill();c.lineWidth=4;c.strokeStyle=L;c.stroke();c.restore()}
  c.save();c.translate(bun?66:160,36);box(-52,-28,104,56,14,'#FFF3D6',3);if(bun)for(let i=-1;i<2;i++)ell(i*29,4,14,13,'#E8942B',4);else if(K.parcel)parcel(0,0,64,36,'#4A6B2A');else{c.beginPath();c.moveTo(-34,22);c.quadraticCurveTo(0,-34,34,22);c.closePath();c.fillStyle='#E8942B';c.fill();c.lineWidth=4;c.strokeStyle=L;c.stroke()}c.restore();text('Done looks',bun?172:272,32,17);text('like this',bun?172:272,54,17)}}},
// O3: each tap on the beat puffs the dough one step. Stop at the dashed line.
O3(){const cy=H/2-10,spb=tempo(.6),C=clock(spb,1e9),N=4;let k=0,n=0,need=4,sz=0,idle=0,pts=0,done=false,wait=0,last=-9;const R=m=>30+m*17,fresh=()=>{n=0;idle=0;need=3+Math.floor(Math.random()*4)};fresh();
 const lock=q=>{pts+=q;say(q===1?'Perfect!':q?'Nearly':n>need?'Pop!':'Too flat');if(q===1){pop(4+k);burst(180,cy,14,'#FFD166','star')}else noise(.2,500,.3);wait=1;if(n>need)n=0};
 return{S:{beat:C.beat},up(){if(!C.run&&!done&&on())C.start()},down(){if(!C.run||done||wait)return;const b=C.beat();if(b<0)return;const m=Math.round(b),d=Math.abs((b-m)*spb-lag);if(d<.14&&m!==last){last=m;n++;idle=b;tick(n);if(n>need)lock(0)}else{n=Math.max(0,n-1);tone(200,130,.1,.2,'triangle')}},
 draw(dt){C.tick();const b=C.run?C.beat():-1;sz+=(R(n)-sz)*Math.min(1,dt*14);if(wait){if((wait-=dt)<=0){wait=0;if(++k>=N){done=true;C.stop();finish(pts/N,'Puffed '+Math.round(pts)+' of '+N+' well')}else{fresh();idle=b}}}else if(C.run&&!done&&n>0&&b-idle>2.4)lock(n===need?1:Math.abs(n-need)===1?.5:0);
  const pulse=b>=0?Math.max(0,1-(b%1)*3):0;ell(180,cy,sz,sz*.92,'#F5C36A',6);ell(180-sz*.3,cy-sz*.35,sz*.2,sz*.13,'rgba(255,255,255,.6)',0);c.setLineDash([10,9]);ell(180,cy,R(need),R(need)*.92,null,5);c.setLineDash([]);ell(180,cy-185,16+pulse*12,16+pulse*12,pulse>.4?'#D9588F':'#FFF3D6',5);
  text(!C.run&&!done?'Tap to start':'Tap on the beat up to the line, then stop',180,cy+175,17);text('Ball '+Math.min(N,k+1)+' of '+N,180,cy+199,14)}}},
// H1: keep the pan in the green. The flame and then the heat both lag, so it still climbs after you let go.
// The fire is alive: it climbs and falls at a speed that keeps changing, the green wanders, and now and then it flares up or drops, a moment after a warning.
H1(){const cy=H/2+40;let batch=0,swap=0,p=0,v=0,h=0,d=false,got=0,hot=0,since=0,reached=false,z=0,done=false;const pot=simmer(),fry=simmer('fryF');
 let climb=1,fall=1,wind=1.5,mid=TUNE.mid,goal=mid,move=rnd(2.5,4),next=rnd(2.5,4),gust=0,gt=0,beep=0;
 const alive=dt=>{if((wind-=dt)<=0){wind=rnd(.7,1.8);climb=rnd(.55,1.5);fall=rnd(.6,1.7)}
  if((move-=dt)<=0){move=rnd(3,5);goal=clamp(mid+(Math.random()<.5?-1:1)*rnd(.14,.26),.32,.7)}mid+=(goal-mid)*Math.min(1,dt*1.6);
  if(gust){gt+=dt;if(gt>.4)v+=gust*dt*5;if(gt>.75){gust=0;next=rnd(2.2,4.2)}}else if((next-=dt)<=0){gust=h>mid+.1?-1:h<mid-.1?1:Math.random()<.5?-1:1;gt=0;say(gust>0?'Flare-up!':'The heat drops!');if(gust>0){noise(.5,420,.5);tone(180,420,.35,.25,'sawtooth')}else{noise(.5,1800,.25);tone(420,170,.35,.25,'triangle')}buzz(20)}};
 return{S:{get h(){return h},get mid(){return mid},get batch(){return batch}},off(){pot.stop();fry.stop()},down(){if(done)return;d=true;v=Math.max(v,TUNE.tap);noise(.1,500,.35);tone(130,220,.12,.2,'sawtooth');buzz(10)},up(){d=false},
 draw(dt){const K=sk();if(!done)alive(dt);const LO=mid-TUNE.zone/2,HI=mid+TUNE.zone/2,NEED=clk?4:TUNE.cook;if(K.wet)pot.set(done?0:.2+h*.8,.8+h*.5);else if(!K.tray)fry.set(done?0:.15+h*.8,.75+h*.6);/* the higher the heat, the higher it sings */if(h>HI&&!done&&(beep-=dt)<=0){beep=h>.9?.16:.32;tone(h>.9?1040:780,h>.9?1040:780,.07,.16,'triangle')}if(swap)swap=Math.max(0,swap-dt*2.4);if(!done){p+=((d?1:0)-p)*Math.min(1,dt*10);v+=((d?TUNE.up*climb:-TUNE.down*fall)-v)*Math.min(1,dt*TUNE.snap);h=clamp(h+v*dt,0,1);if(h===0)v=Math.max(0,v);if(h===1)v=Math.min(0,v);
   const green=h>=LO&&h<=HI;if(green){reached=true;if(Math.floor(got+dt)>Math.floor(got))unit();got+=dt}if(reached)since+=dt;if(h>.9){hot+=dt;if(clk&&hot>2.2){hot=0;got=0;swap=1;say('Burnt! Next batch');tone(180,90,.25,.3,'sawtooth');buzz(40)}if(Math.random()<dt*9)burst(150+rnd(-70,70),cy-30,1,'#4A3B76','puff',60)}
   z+=dt;if(h>.25&&z>.16-h*.08){z=0;// Only a pot with liquid boils. An oven hums, a fire crackles.
   if(K.wet);else if(K.tray)noise(.2,170+h*160,.12+h*.2);else noise(rnd(.03,.09),h>.9?900:3000+h*2500,.04+h*.14)}
   if(clk&&got>=NEED){got=0;hot=0;swap=1;batch++;pop(2+batch%8);say(['Done!','Golden!','Next batch!'][batch%3]);burst(150,cy-40,14,'#FFD166','star',260)}
   if(!clk&&(got>=NEED||since>=30)){done=true;const q=got/Math.max(since,NEED);finish(clamp(q*1.1-hot*.08,0,1),got>=NEED?'Cooked! '+Math.round(q*100)+'% of the time in the green':'Time is up')}}
  const x=150,cooked=clamp(got/NEED,0,1),sl=swap>.5?0:swap*swap*-1100,col=hot>.5?mix(K.done||'#E8942B','#3A1A10',clamp((hot-.5)/1.7,0,1)):mix(K.raw||'#FFE599',K.done||'#E8942B',cooked);
  box(20,cy+66,260,26,10,'#4A3B76');for(let i=0;i<5;i++){const fx=x-72+i*36,fh=6+Math.max(p,gust>0?1.35:0)*(gust<0?.3:1)*62*(1+Math.sin(since*22+got*9+i*2)*.14+(d?.12:0));c.beginPath();c.moveTo(fx-15,cy+66);c.quadraticCurveTo(fx-12,cy+66-fh*.6,fx,cy+66-fh);c.quadraticCurveTo(fx+12,cy+66-fh*.6,fx+15,cy+66);c.closePath();c.fillStyle='#F46036';c.fill();c.lineWidth=4;c.strokeStyle=L;c.stroke();ell(fx,cy+62-fh*.2,6,fh*.2,'#FFD166',0)}
  const up=K.clay?30:0;if(K.tray){box(x-134,cy-112,268,162,18,'#B9B3AE',6);box(x-116,cy-92,232,122,12,'#4A2A1E',5);box(x-108,cy-18,216,14,6,'#D9D4CF',4);for(let i=0;i<3;i++)ell(x-90+i*90,cy-118,9,9,'#FFF3D6',4)}else if(K.clay){box(x-112,cy-56,224,74,34,'#A8532E',6);ell(x,cy-54,112,26,'#8A3E20',6);ell(x,cy-54,96,19,'#F07A22',0);line([[x-112,cy-36],[x-136,cy-36]],L,14);line([[x+112,cy-36],[x+136,cy-36]],L,14)}else if(K.grill){line([[x-130,cy-10],[x+130,cy-10]],L,9);for(let i=0;i<9;i++)line([[x-112+i*28,cy-22],[x-112+i*28,cy+2]],L,5)}else{line([[x+100,cy-8],[x+168,cy-26]],L,22);line([[x+100,cy-8],[x+166,cy-25]],'#8A4B2F',12);box(x-112,cy-26,224,42,20,'#7A3F5C',6);ell(x,cy-24,112,30,'#4A3B76',6)}
  c.save();c.beginPath();c.rect(x-126,cy-120,252,170);c.clip();c.translate(sl,0);if(K.parcel){for(let i=0;i<2;i++)parcel(x-48+i*96,cy-32,84,42,mix('#6FA24C','#3F6B2A',cooked))}else for(let i=0;i<5;i++){const j=h>.4?Math.sin(performance.now()/55+i*2)*(h-.4)*7:0;ell(x-66+i*33,cy-26-up+(i%2)*9+j,19,13,col,4)}c.restore();
  const bx=312,by=cy-250,bh=310,Y=q=>by+bh-q*bh;box(bx-16,by,32,bh,14,'#FFF3D6',4);c.fillStyle='#8CC06A';c.fillRect(bx-13,Y(HI),26,Y(LO)-Y(HI));c.fillStyle='#F6B09C';c.fillRect(bx-13,Y(.9),26,Y(HI)-Y(.9));c.fillStyle='#D62828';c.fillRect(bx-13,by+4,26,Y(.9)-by-4);
  c.fillStyle='rgba(74,27,12,.85)';c.fillRect(bx-7,Y(h),14,h*bh-4>0?h*bh-4:0);box(bx-24,Y(h)-6,48,12,6,h>=LO&&h<=HI?'#2F6B1E':h>HI?'#D62828':'#FFD166',4);
  text(h>.9?'Burning!':h>HI?'Too hot':h>=LO?'Just right':reached?'Too cold':'Hold for more fire',150,cy-150,h>.9?32:22,h>.9?'#D62828':h>=LO&&h<=HI?'#2F6B1E':L);
  text('Cooked',180,cy+122,16);bar(cooked,cy+136);if(K.sign){box(12,45,268,58,18,'#FFF9E8',5);text(K.sign[0],146,65,13);fit(K.sign[1],146,90,21,246,'#9C2F0C')}
  tip(K.t||'Keep the marker in the green',180,cy+184,17)}}},
// Q1: tap along with the clicks. The middle of all taps is the delay of this phone.
Q1(){const spb=tempo(.6),N=18,cy=H/2-10;let t0=0,step=0,run=false,over=false,ds=[],fl=0;
 return{S:{},up(){if(!run&&!over&&on()){run=true;t0=ac.currentTime+.5}},down(){fl=1;if(!run)return;const t=(ac.currentTime-t0)/spb,k=Math.floor(t+.25);if(k>=3&&k<N)ds.push((t-k)*spb)},
 draw(dt){fl=Math.max(0,fl-dt*5);if(run&&on()){while(step<N&&t0+step*spb<ac.currentTime+.2){const t=t0+step*spb;tone(step%4?900:1300,step%4?900:1300,.06,.4,'triangle',t);kick(t,.4);step++}if(ac.currentTime>t0+N*spb+.3){run=false;over=true;if(ds.length>=8){ds.sort((a,b)=>a-b);off=clamp(ds[ds.length>>1],0,.4);lag=0;try{localStorage.setItem('cookita-delay',off)}catch(_){}finish(1,'Delay: '+Math.round(off*1000)+' ms. All games use it now')}else finish(.3,'Too few taps. Try once more')}}
 ell(180,cy+16,120,104,'#8A4B2F',6);ell(180,cy-fl*-8,120,96,fl>0?'#FFD166':'#FFF3D6',6);text(run?'Tap with the clicks':'Tap to start',180,cy+8,22);text('Only needed once per phone',180,cy+170,18);bar(step/N,cy+188)}}},
// C1: eight points, all out at the same time. The cheese creeps back, so be quick.
C1(){const cy=H/2-20,G=134,g=goo(cy,58,170,clk?.03:.11);let t=0,run=false,best=0,was=[],over=false,str=[],u=0;
 return{S:{cy,get n(){return was.filter(Boolean).length}},down(x,y){if(over)return;run=true;g.down(x,y)},move:g.move,up(){if(g.p&&!over){str.push({a:g.p[0],d:g.p[1],t:1});if(str.length>6)str.shift()}g.up()},
 draw(dt){if(!over)g.step(dt);u+=dt;if(run&&!over)t+=dt;let n=0;const ok=Array.from({length:8},(_,i)=>g.at(i/8*TAU)>=G-5);ell(180,cy,176,176,'#8A4B2F',5);ell(180,cy,168,168,'#B8643C',3);if(emp())ell(180,cy,156,156,'#FBE3B5',5);
  // Slimy strings: they hang between the pulled tip and the middle, sag and get thinner.
  const strand=(a,d,k)=>{for(const s of[-1,0,1]){const q=a+s*.3,x=180+Math.cos(a)*d,y=cy+Math.sin(a)*d,bx=180+Math.cos(q)*g.at(q)*.8,by=cy+Math.sin(q)*g.at(q)*.8,m=curve([bx,by],[(bx+x)/2,(by+y)/2+22+10*Math.sin(u*5+s)],[x,y]);line(m,'#E8942B',9*k+2);line(m,'#FFDD78',5*k+1)}ell(180+Math.cos(a)*d,cy+Math.sin(a)*d+4,9*k,11*k,'#FFC83D',3)};
  str=str.filter(q=>(q.t-=dt*1.1)>0);for(const q of str){q.d=Math.max(g.at(q.a),q.d-dt*55);strand(q.a,q.d+6,q.t)}cheese(g,cy);if(g.p)strand(g.p[0],g.p[1],1);
  ok.forEach((o,i)=>{const a=i/8*TAU,x=180+Math.cos(a)*G,y=cy+Math.sin(a)*G;if(o){n++;if(!was[i]){tick(i);burst(x,y,4,'#FFD166','star')}}else if(!over)dash([[180+Math.cos(a)*(g.at(a)+6),cy+Math.sin(a)*(g.at(a)+6)],[x,y]],'#FFF3D6',4);ell(x,y,o?14:11,o?14:11,o?'#5B8C3E':'#FFF3D6',4)});was=ok;best=Math.max(best,n);
  if(!over&&(n===8||t>40)){over=true;g.up();if(n===8){unit();say('So stretchy!');burst(180,cy,24,'#FFD166','star',300)}finish(n===8?byTime(t,10,22):best/8*.5,n===8?'All 8 points in '+Math.round(t)+' seconds':'Best: '+best+' of 8 at once')}
  text(cook()?'All 8 at once, it creeps back!':'All 8 green at once. Quick, it creeps back!',180,cy+206,18);bar(n/8,cy+222)}}},
// C2: the arrow calls a direction. Pull far, let it go back, pull the next.
C2(){const cy=H/2-20,M=16,A=[-2,2,4,0,-1,3,-3,1].map(q=>q*Math.PI/4),g=goo(cy,66,162,1.1);let n=0,t=0,over=false,a=A[0],u=0;
 return{down:g.down,move:g.move,up:g.up,
 draw(dt){g.step(dt);u+=dt;if(n&&!over)t+=dt;if(!over&&g.p&&g.p[1]>146&&Math.abs(turn(a,g.p[0]))<.4){n++;tick(n%11);burst(180+Math.cos(a)*150,cy+Math.sin(a)*150,9,'#FFD166','star');buzz(14);if(n===M){over=true;g.up();say('So stretchy!');finish(byTime(t,15,26),M+' stretches in '+Math.round(t)+' seconds')}else if(n<A.length)a=A[n];else{const o=a;while(a===o)a=Math.floor(rnd(-3,5))*Math.PI/4}}
 if(emp()){ell(180,cy,172,172,'#D99A5B',6);ell(180,cy,160,160,'#FBE3B5',5)}if(sk().under){ell(180,cy,160,160,sk().under,5)}cheese(g,cy);if(!over){const d=112+Math.sin(u*7)*8;arrow(180+Math.cos(a)*d,cy+Math.sin(a)*d,a,1.2)}text(sk().t||(emp()?'Spread the cheese over the dough':'Stretch it where the arrow points'),180,cy+206,18);bar(n/M,cy+222)}}},
// C3: cling film over a bowl. Each side sticks to the rim for a while, then comes loose.
C3(){const cy=H/2-20,G=136;return sides(goo(cy,70,168,1.8,p=>{noise(.07,3200+p*2600,.3);noise(.05,1500,.2);buzz(5)}),cy,G,3,22,36,'A little, more, over the edge!',g=>{ell(180,cy,G+12,G+12,'#F46036',6);ell(180,cy,G-8,G-8,'#FFF3D6',4);for(let i=0;i<9;i++)ell(180+Math.cos(i*2.4)*28*Math.sqrt(i),cy+Math.sin(i*2.4)*28*Math.sqrt(i),17,15,['#A8D08D','#D9588F','#FFD166'][i%3],4);g.shape('rgba(200,232,245,.55)',4);g.shape('rgba(255,255,255,.25)',0,.75);line([[128,cy-30],[158,cy-62]],'rgba(255,255,255,.9)',6)})},
// Whisk: the finger holds the whisk, right in the bowl. First run through the lumps to break them up, then fast circles until it is creamy.
J2(){const cy=H/2+56,RX=112,RY=104,K=WHISK[dish&&dish.name]||WHISK.Alfajores,TURNS=5,N=3;let p=null,x=180,y=cy,ang=0,rot=0,w=0,acc=0,sp=0,turns=0,whip=false,ps=[],n=0,wait=0,slide=0,sign=1,time=0,go=false,over=false,tr=[],T0=0,sw=null,rim=0,tilt=0;
 // One unbroken recording of real egg beating; it gets louder and a little faster as you whisk faster.
 const swirl=l=>{const o=window.SWAP&&SWAP.swirl;if(o==='off')l=0;const b=on()&&clips[o&&o!=='now'&&o!=='off'?o:'swirl'];if(!b||!b[0])return;if(!sw){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b[0];s.loop=true;g.gain.value=0;s.connect(g).connect(out());s.start();sw={s,g}}sw.g.gain.setTargetAtTime(l,ac.currentTime,.07);sw.s.playbackRate.setTargetAtTime(.85+l*.25,ac.currentTime,.15)};
 const load=()=>{const a0=rnd(0,TAU);ps=K.list.map((q,i)=>{const a=a0+i/K.list.length*TAU;return{a,d:rnd(46,72),r:24,k:q,hp:2,cool:0,s:rnd(0,9)}});whip=false;turns=0;sign=0};load();
 const at=q=>[180+Math.cos(q.a)*q.d,cy+Math.sin(q.a)*q.d*.93],inside=(a,b)=>{const dx=(a-180)/RX,dy=(b-cy)/RY,r=Math.hypot(dx,dy);if(r>.86){if(performance.now()-rim>500){rim=performance.now();smp('tink',.16,0,1.1)}return[180+dx/r*.86*RX,cy+dy/r*.86*RY]}return[a,b]};
 // The way from the last point to this one is checked, not only its end, so a fast finger never jumps over a lump.
 const hits=(x0,y0,x1,y1)=>{const l2=(x1-x0)**2+(y1-y0)**2||1;for(const q of[...ps]){if(q.cool>0)continue;const[a,b]=at(q),u=clamp(((a-x0)*(x1-x0)+(b-y0)*(y1-y0))/l2,0,1);if(Math.hypot(x0+(x1-x0)*u-a,y0+(y1-y0)*u-b)>q.r+20)continue;q.hp--;pat(.55,true);buzz(8);burst(a,b,4,q.k[1]);
   if(q.hp>0){q.r=15;q.cool=.12;ps.push({...q,a:q.a+.5,d:clamp(q.d+rnd(-22,22),28,80),s:rnd(0,9)})}else ps.splice(ps.indexOf(q),1)}
  if(!ps.length&&!whip){whip=true;turns=0;sign=0;acc=0;tick(6);say(K.mid)}};
 return{S:{get lumps(){return ps.map(at)},get whip(){return whip},get wait(){return wait>0||slide>.05},cy},
 off(){if(sw){try{sw.s.stop()}catch(_){}sw=null}},down(a,b){[x,y]=inside(a,b);p=[x,y];ang=Math.atan2(y-cy,x-180);if(!wait&&!over&&slide<.3)hits(x,y,x,y)},up(){p=null},
 move(a,b){if(over)return;const[nx,ny]=inside(a,b);if(!p){p=[nx,ny];x=nx;y=ny;ang=Math.atan2(y-cy,x-180);return}const d=Math.hypot(nx-x,ny-y),g=Math.atan2(ny-cy,nx-180);if(Math.hypot(nx-180,ny-cy)>26){const t=turn(ang,g);acc+=t;if(whip&&!wait){turns+=Math.abs(t)/TAU;if(turns>=TURNS){n++;unit();wait=.75;pop(n*3);say(K.end[(n-1)%K.end.length]);burst(180,cy,18,'#FFD166','star',260);buzz(16)}}}ang=g;tilt+=(nx-x)*.004;sp+=d;if(!wait&&!whip&&slide<.3&&d>1){go=true;hits(x,y,nx,ny)}x=nx;y=ny;tr.push([x,y,0]);if(tr.length>16)tr.shift()},
 draw(dt){T0+=dt;if(go&&!over)time+=dt;const v=sp/Math.max(dt,.001);sp=0;swirl(over||!p?0:clamp(v/900,0,1)*.85);w+=(clamp(acc/Math.max(dt,.001),-11,11)-w)*Math.min(1,dt*3);acc=0;rot+=w*dt*.75;tilt=clamp(tilt*.02**dt,-.45,.45);sign=Math.min(1,sign+dt*5);slide=Math.max(0,slide-dt*4);
  for(const q of ps){q.a+=w*dt*.4;q.cool-=dt}tr=tr.filter(q=>(q[2]+=dt)<.3);
  if(wait&&(wait-=dt)<=0){wait=0;if(!clk&&n===N){over=true;finish(byTime(time,14,22),N+' bowls in '+Math.round(time)+' seconds')}else{slide=1;load();rot=w=0;tr=[]}}
  const left=ps.reduce((a,q)=>a+q.hp*(q.r>20?1:.5),0)/(K.list.length*2),u=whip?Math.min(1,turns/TURNS):0,col=whip?mix(K.cols[1],K.cols[2],u):mix(K.cols[1],K.cols[0],Math.min(1,left)),ox=slide*380-(wait&&wait<.22?(1-wait/.22)*380:0);
  c.save();c.translate(ox,0);ell(180,cy+16,RX+30,RY+26,'rgba(74,27,12,.16)',0);ell(180,cy,RX+26,RY+25,K.bowl,6);ell(180,cy,RX+4,RY+4,col,5);
  // The swirl: ribbons turn with the whisk and grow while it gets creamy.
  c.save();c.translate(180,cy);c.scale(1,.93);c.rotate(rot);c.lineCap='round';for(let i=0;i<3;i++)for(const[r,len,wd]of[[86,.8,6],[58,1.1,8],[30,1.3,8]]){const a=i*TAU/3+r*.03;c.beginPath();c.arc(0,0,r,a,a+len*(.35+u*.9));c.strokeStyle=K.shine;c.globalAlpha=.3+u*.55;c.lineWidth=wd*(.6+u*.7);c.stroke()}c.globalAlpha=1;c.restore();
  if(u>.45)for(let i=0;i<7;i++){const a=i*2.4+rot*.8,d=18+i*11,k=(u-.45)*1.8;ell(180+Math.cos(a)*d,cy+Math.sin(a)*d*.93,11*k+3,8*k+2,K.foam,0)}
  for(let i=1;i<tr.length;i++){c.globalAlpha=(1-tr[i][2]/.3)*.7;line([[tr[i-1][0],tr[i-1][1]],[tr[i][0],tr[i][1]]],K.shine,15*(1-tr[i][2]/.3)+3)}c.globalAlpha=1;
  for(const q of ps){const[a,b]=at(q);if(q.k[2]==='yolk'){ell(a,b,q.r,q.r*.92,q.k[1],4);ell(a-q.r*.3,b-q.r*.35,q.r*.24,q.r*.18,'rgba(255,255,255,.75)',0)}else if(q.k[2]==='butter'){c.save();c.translate(a,b);c.rotate(q.s+rot*.5);box(-q.r,-q.r*.75,q.r*2,q.r*1.5,6,q.k[1],4);c.restore()}else{blob(a,b,q.r,.9,q.s,q.k[1],4);ell(a-4,b-5,3,3,'rgba(255,255,255,.7)',0)}}
  c.restore();
  // The whisk: a wire balloon where the finger is, the handle points away from the thumb.
  if(!over){c.save();c.translate(x+(wait?0:0),y);c.rotate(.7+tilt);line([[0,-26],[0,-128]],L,20);line([[0,-60],[0,-126]],'#F46036',10);line([[0,-28],[0,-54]],'#D9D4CF',9);for(const[a,wd]of[[25,5],[14,4],[4,4]])ell(0,0,a,33,null,wd);line([[-7,-31],[7,-31]],L,9);c.restore()}
  if(!wait){const s=.8+.2*sign;c.save();c.translate(180,74);c.scale(s,s);box(-158,-29,316,58,18,'#FFF9E8',5);if(whip){c.save();c.translate(-124,0);c.rotate(T0*5);c.beginPath();c.arc(0,0,14,.4,5.4);c.lineWidth=6;c.lineCap='round';c.strokeStyle='#9C2F0C';c.stroke();line([[14,-14],[10,-11],[2,-12]],'#9C2F0C',5);c.restore()}else icon9(K.icon,-124,0,1);text(whip?'Now fast circles':'Break up the',22,-9,13);fit(whip?K.goal:K.name,22,16,24,236,'#9C2F0C');c.restore()}
  bar(whip?.5+u*.5:.5*(1-Math.min(1,left)),cy+RY+44);tip(wait?'Next bowl!':whip?'Round and round, really fast!':'Whisk through the lumps',180,H-14,17)}}},
// Scratch card: the peel is its own picture, and the finger rubs holes into it.
// Peel it down: three peels, one swipe down each, always the glowing one. Then the next plantain slides in.
J11(){const N=4,TOP=86,LEN=300,END=.76,F=[[-1,-1/3],[-1/3,1/3],[1/3,1]];let k=0,done=[0,0,0],order=[1,2,0],s=null,u=0,t=0,go=false,wait=0,inn=0,over=false;
 // Half the width of the plantain at height q (0 is the tip, 1 the stem). It leans a little to one side.
 const half=q=>66*Math.pow(Math.sin(Math.PI*(.04+.92*q)),.62),mid=q=>180+Math.sin(Math.PI*q)*14,X=(f,q)=>mid(q)+f*half(q),Y=q=>TOP+q*LEN;
 const shape=(f,g,a,b,col)=>{c.beginPath();for(let i=0;i<=16;i++){const q=a+(b-a)*i/16;c.lineTo(X(f,q),Y(q))}for(let i=16;i>=0;i--){const q=a+(b-a)*i/16;c.lineTo(X(g,q),Y(q))}c.closePath();c.fillStyle=col;c.fill();c.lineWidth=5;c.lineJoin='round';c.strokeStyle=L;c.stroke()};
 // A pulled peel hangs from the place it is still attached to: the sides curl outwards, the middle one falls to the front.
 const flap=(i,d)=>{const y=Y(d*END),len=d*END*LEN*.42,[f,g]=F[i],ax=X(f,d*END),bx=X(g,d*END),side=i-1,tx=(ax+bx)/2+side*d*86,ty=y+len,cx=(ax+bx)/2+side*d*92,cy=y-(side?18*d:0);c.beginPath();c.moveTo(ax,y);c.quadraticCurveTo(side<0?cx-30:ax+side*40,side<0?cy:y+len*.4,tx,ty);c.quadraticCurveTo(side>0?cx+30:bx+side*40,side>0?cy:y+len*.4,bx,y);c.closePath();c.fillStyle='#E9E7A8';c.fill();c.lineWidth=5;c.strokeStyle=L;c.lineJoin='round';c.stroke();line([[(ax+bx)/2,y+4],[tx,ty-14]],PEEL[0],8)};
 const mix3=()=>{order=[0,1,2].map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1])};
 const now=()=>order.find(i=>!done[i]);
 return{S:{now,get wait(){return wait||inn>.05}},down(x,y){if(over||wait||inn>.05)return;go=true;const i=now();if(Math.abs(x-X((F[i][0]+F[i][1])/2,.4))<34&&y<Y(.75))s={y,i,z:y};else if(Math.abs(x-180)<100){say('The glowing one!');tone(200,140,.09,.2,'triangle')}},
 move(x,y){if(!s||wait)return;u=clamp((y-s.y)/150,0,1);if(y-s.z>28){s.z=y;peelDrag();buzz(4)}if(u===1){done[s.i]=1;s=null;u=0;peelDone();buzz(14);if(done.every(Boolean)){wait=.8;pop(k*2+2);burst(180,Y(.35),14,'#FFD166','star',240);say(['Peeled!','Clean!','Smooth!',clk?'Peeled!':'All done!'][k%4])}else tick(done.filter(Boolean).length*2)}},
 up(){s=null},
 draw(dt){if(go&&!over)t+=dt;inn=Math.max(0,inn-dt*3);if(!s)u=Math.max(0,u-dt*5);if(wait&&(wait-=dt)<=0){wait=0;k++;unit();if(k===N&&!clk){k=N-1;over=true;finish(byTime(t,11,20),N+' plantains in '+Math.round(t)+' seconds')}else{done=[0,0,0];u=0;mix3();inn=1}}
  c.save();c.translate(inn*300,0);ell(mid(.5),Y(1)+16,86,16,'rgba(74,27,12,.2)',0);box(mid(0)-7,TOP-6,14,22,5,'#6B4430',4);shape(-.92,.92,.02,1,'#FFF3C4');for(const q of[.2,.38,.56])line([[X(-.2,q),Y(q)],[X(.25,q+.07),Y(q+.07)]],'#E8C45A',5);box(mid(1)-13,Y(1)-6,26,30,8,PEEL[1],5);
  const cur=over?-1:wait?-1:now(),dr=s?s.i:cur;for(let i=0;i<3;i++){if(done[i]){shape(...F[i],END,1,PEEL[0]);continue}const d=i===dr?u:0;shape(...F[i],d*END,1,i===1?PEEL[2]:PEEL[0]);for(let j=0;j<4;j++){const q=.25+j*.17;if(q>d*END)ell(X((F[i][0]+F[i][1])/2+((j%2)-.5)*.2,q),Y(q),4,7,PEEL[1],0)}}
  if(cur>=0&&!u){const f=(F[cur][0]+F[cur][1])/2,a=Math.sin(performance.now()/150)*7;c.globalAlpha=.85;line([[X(f,.1),Y(.1)],[X(f,.45),Y(.45)]],'#FFF3D6',9);c.globalAlpha=1;arrow(X(f,.5),Y(.5)+a,Math.PI/2,1.2)}
  for(let i of[0,2,1]){const d=done[i]?1:i===dr?u:0;if(d>.02)flap(i,d)}c.restore();
  tip(sk().t||'Swipe the glowing peel down',180,H-52,18);sub('Plantain '+(k+1)+' of '+N,180,H-28,14)}}},
J4(){const cy=H/2-25,long=sk().long,A=long?64:125,B=long?142:150,TIME=clk?1e9:8,k=document.createElement('canvas');k.width=W*2;k.height=H*2;const g=k.getContext('2d');g.scale(2,2);g.beginPath();g.ellipse(180,cy,A+2,B+2,0,0,TAU);g.clip();const SKN=sk().skin||['#B57B47','#A36A3A','#C48D58'];g.fillStyle=SKN[0];g.fillRect(0,0,W,H);for(let i=0;i<46;i++){g.fillStyle=i%3?SKN[1]:SKN[2];g.beginPath();g.ellipse(180+rnd(-A,A),cy+rnd(-B,B),rnd(3,11),rnd(2,5),rnd(0,3),0,TAU);g.fill()}g.globalCompositeOperation='destination-out';g.lineWidth=32;g.lineCap='round';
 const pts=[];for(let x=60;x<=300;x+=9)for(let y=cy-B;y<=cy+B;y+=9)if(((x-180)/A)**2+((y-cy)/B)**2<.97)pts.push([x,y,0]);let left=TIME,go=false,z=0,n=0,beat=0,pul=0,p=null,done=false;
 const rub=(x,y,X,Y)=>{g.beginPath();g.moveTo(X,Y);g.lineTo(x,y+.01);g.stroke();const dx=x-X,dy=y-Y,l=dx*dx+dy*dy;let w=0;for(const q of pts)if(!q[2]){const u=l?clamp(((q[0]-X)*dx+(q[1]-Y)*dy)/l,0,1):0;if(Math.hypot(q[0]-X-u*dx,q[1]-Y-u*dy)<16){q[2]=1;n++;w++;if(Math.floor(4*n/pts.length)>Math.floor(4*(n-1)/pts.length))unit()}}z+=Math.sqrt(l);if(w&&z>26){z=0;smp('peel',.7,0,1)||noise(.07,2200+rnd(0,1200),.32);burst(x,y,2,'#B57B47','curl',150);buzz(6)}};
 return{down(x,y){if(done)return;go=true;p=[x,y];rub(x,y,x,y)},up(){p=null},move(x,y){if(!p||done)return;rub(x,y,...p);p=[x,y]},
 draw(dt){if(go&&!done){left-=dt;beat-=dt;if(beat<=0){beat+=.6;pul=1;kick(0,.4)}const q=n/pts.length;if(left<=0||q>.985){done=true;say(q>.985?'All peeled!':'Time!');finish(q>=.95?1:q>=.8?.6:.3,Math.round(q*100)+'% peeled')}}pul=Math.max(0,pul-dt*3);const s=1+pul*.035;c.save();c.translate(180,cy);c.scale(s,s);c.translate(-180,-cy);ell(180,cy,A,B,sk().flesh||'#FFE08A',6);(long?[[165,-60],[196,10],[170,70]]:[[140,-60],[215,10],[160,70]]).forEach(q=>ell(q[0],cy+q[1],6,4,'#E8BE5A',0));c.drawImage(k,0,0,W,H);ell(180,cy,A,B,null,6);c.restore();(go||!cook())&&text(go?Math.round(n/pts.length*100)+'% peeled':sk().t||'Scratch off the whole peel!',180,cy+188,20);if(!clk)text(String(Math.ceil(left)),180,cy-166,left<3?50:40,left<3?'#D62828':L);bar(clk?n/pts.length:left/TIME,cy+204,left<3?'#F46036':'#5B8C3E')}}},
J5(){const o=H/2-175;let p=0,z=0,d=0,drops=[],sugar=[],time=0,done=false;return{down(){d=1},up(){d=0},
 move(x,y,dx,dy){y-=o;if(!d||done||Math.hypot((x-180)/155,(y-150)/120)>1)return;z+=Math.hypot(dx,dy);if(p<1){if(z>60){z=0;p=clamp(p+.045,0,1);smp('peel',.5,0,1)||noise(.16,1800+p*2600,.28);tone(220+p*300,260+p*380,.12,.12);buzz(6);for(let i=0;i<6;i++)drops.push({x:x+rnd(-8,8),y,vx:rnd(-70,70),v:rnd(-160,-60)});if(p>=1){say('Puffed up! Now sugar it');shake=5;burst(180,o+90,14,'#FFD166','star',260)}}}else if(z>14){z=0;sugar.push([x+rnd(-18,18),y+rnd(-14,14)]);if(sugar.length%3===0)noise(.04,6000,.18);if(sugar.length>=130){done=true;say('Delicious!');finish(time<13?1:time<22?.6:.3,'Ready in '+Math.round(time)+' seconds')}}},
 draw(dt){if((p||d)&&!done)time+=dt;c.save();c.translate(0,o);box(30,215,300,40,[10,10,30,30],'#4A3B76');ell(180,216,148,20,'#FFC94D');const h=34+p*88,w=112+p*14,by=212;const path=()=>{c.beginPath();c.moveTo(180-w,by);c.bezierCurveTo(180-w,by-h*1.33,180+w,by-h*1.33,180+w,by);c.closePath()};path();c.fillStyle=mix('#FBE3B5','#F2A93B',p);c.fill();c.lineWidth=6;c.strokeStyle=L;c.lineJoin='round';c.stroke();for(let i=0;i<13;i++)ell(180-w+6+i*(2*w-12)/12,by,9,8,mix('#FBE3B5','#E8942B',p),3.5);c.save();path();c.clip();sugar.forEach(q=>{c.fillStyle='#fff';c.fillRect(q[0],q[1],5,5)});c.restore();drops=drops.filter(q=>q.y<230);for(const q of drops){q.v+=600*dt;q.x+=q.vx*dt;q.y+=q.v*dt;ell(q.x,q.y,4,5,'#FFD166',2)}c.restore();text(p<1?'Scratch to spoon on hot oil':'Scratch to sprinkle the sugar',180,o+300,20);bar(p<1?p:sugar.length/130,o+316,p<1?'#F46036':'#5B8C3E')}}},
// B5 in a recipe: the cook chops, then you, two bars each, without a stop. The last half bar stays free, so the eyes can move over. Both have their own knife. Outside a recipe: cook's bar, a full bar of counting, your bar, a bar of rest. The music repeats every bar, so both play over the same music.
B5(){const quick=cook(),cut=[{},{}],ME=8,C=16,PLAY=6.4,at=b=>{const k=Math.max(0,Math.floor((b-3.9)/C));return[k,b<4?-1:b-4-k*C]};
 // Whose turn the screen shows: it changes as soon as the last note is over, half a bar before the other side starts.
 const turn=b=>{if(b<4)return{you:false,slide:1,r:0};const r=(b-4)%C,u=r%ME,s=r>=ME,sl=clamp((u-PLAY)/1.1,0,1);return{you:sl>0?!s:s,slide:sl,r:u}};
 const EASY=[[[0],[2],[4]],[[0],[2],[4],[5]],[[0],[2],[3],[4]]],MID=[[[0],[2],[4,1]],[[0,1],[4],[6]],[[0],[2],[3],[4,1]],[[0,1],[4],[5],[6]]],HARD=[[[0],[1],[2],[4,1]],[[0],[3],[4],[6]],[[0,.5],[2],[3],[4,1]]];
 return rhythm({guide:1,loop:8,ly:()=>H/2-120,hy:()=>H/2+176,help:sk().help||((levels[id]||0)>1?'Hard: your dots fade, play from memory':'Chop what the cook chops'),view:1,own:quick,tint:b=>{const r=at(b)[1];return quick?turn(b).you?'#DDEBC8':'#FFF3D6':r>=3.9&&r<12.1?'#DDEBC8':'#FFF3D6'},
 cue:b=>{if(quick){const r=(b-4+C)%C;return r===ME-1?880:r===C-1?660:0}return b>=4?({4:880,5:880,6:880,7:1320})[(b-4)%C]||0:0},
 notes:lv=>{if(quick){const r=[],seen=[],n=Math.max(1,Math.floor((span()-4)/C)),W=dish.double?[[7,8],[8,9],[9,11]]:[[5,6],[6,7],[7,8]];
   for(let k=0;k<n;k++){const b=4+k*C,z=Math.min(k,2);phrase([b,b+ME],...W[z],dish.double&&k>0,seen).forEach(q=>{r.push({...q,b:b+q.b,who:'cook'});r.push({...q,b:b+ME+q.b})})}return r}
  const r=[],pick=l=>l[Math.floor(rnd(0,l.length))];for(let k=0;k<4;k++){const p=k===0?EASY[lv?1:0]:pick(k===1?EASY:lv&&k===3?HARD:MID);p.forEach(([i,len])=>{const n={k:len?'hold':'tap',len:len||0};r.push({...n,b:4+k*C+i/2,who:'cook'});r.push({...n,b:4+k*C+ME+i/2,hide:lv>1})})}return r},
 hit(n){const me=n.who!=='cook',k=Math.floor((n.b-4+.01)/C),l=cut[me?1:0],x=boardX((n.b-4-k*C-(me?ME:0))/(quick?PLAY:4));(l[k]=l[k]||[]).push({x,w:n.len*(quick?268/PLAY:67)})},
 draw(S,b){const[k0,r]=at(b),T=turn(b),k=quick&&r>C-.9&&b<S.last?k0+1:k0,me=quick?T.you:r>=3.9&&r<12.1,y=H/2+28,sl=S.held||S.notes.some(n=>n.who==='cook'&&n.k==='hold'&&b>=n.b&&b<n.b+n.len);box(16,y-90,328,180,18,'#B8643C');if(quick&&b>=0){const e=b<4?1:T.slide*T.slide*(3-2*T.slide),q=T.slide?me?-1+2*e:b<4?-1:1-2*e:me?1:-1;c.beginPath();c.roundRect(24,y+q*42-28,312,56,16);c.fillStyle='rgba(255,209,102,.45)';c.fill()}veg(y-42,k,cut[0][k]||[]);veg(y+42,k,cut[1][k]||[]);text('Cook',180,y-70,14,'#FFF3D6');text('You',180,y+84,14,'#FFF3D6');
  // One knife: it cuts the cook's row, then glides down to yours in the free half bar and turns green on the way, and back up again.
  if(quick){const e=T.slide*T.slide*(3-2*T.slide),end=b>S.last+.4,glide=b>=4&&T.slide>0&&!end,x=b<4?boardX(0):glide?boardX(1)+(boardX(0)-boardX(1))*e:end?boardX(1):boardX(T.r/PLAY),own=b<4?0:glide?(T.you?e:1-e):end||T.you?1:0;
   const down=!glide&&b>=4&&(own?S.held||(b-S.tapB)*S.spb<.11:S.notes.some(n=>n.who==='cook'&&b>=n.b&&(b-n.b)*S.spb<Math.max(.11,n.len*S.spb)));
   knife(x,y-42+84*own-(glide?Math.sin(e*Math.PI)*14:0)+(down&&sl?Math.sin(b*24)*4:0),down,mix('#F46036','#5B8C3E',own));
   if(b>=0&&b<S.last)text(me?'You!':'The cook',180,H/2-196,30,me?'#2F6B1E':'#9C2F0C')}
  else knife(boardX(me?r<8?0:(r-ME)/4:r>12?0:r/4),y+(me?42:-42)+(sl?Math.sin(b*24)*5:0),S.hit||sl,me?'#5B8C3E':'#F46036');
  if(!quick&&b>=4){const g=r>=4&&r<8;text(g?['3','2','1','Go!'][Math.floor(r-4)]:me?'Your turn':r>=12?'Next one…':'Listen…',g?180:262,H/2-166,g?34:20,me?'#2F6B1E':'#9C2F0C')}}})},
// B6: the food lies still, the red line runs ahead and the knife follows it.
B6(){const y=H/2,N=6,SET=[[0,2,4],[1,3,5],[0,2,3,5],[0,1,3,5],[0,1,2,4],[0,1,2,3,4,5]];let k=0,x=14,hit=0,run=false,pts=0,max=0,junk=0,wait=0,jt='',ja=0,tk=0,cuts=[],lines=[];const D=()=>4.6-k*.2;
 const set=()=>{x=14;tk=-9;cuts=[];lines=SET[k].map(i=>({x:52+i*51.2,j:0}));max+=lines.length};set();
 return{S:{get x(){return x},get lines(){return lines},get run(){return run&&!wait}},down(){if(!run||wait)return;hit=.12;chopSnd();let q=null,m=24;for(const l of lines)if(!l.j&&Math.abs(l.x-x)<m){m=Math.abs(l.x-x);q=l}cuts.push({x});if(!q){junk++;jt='Next to the line';ja=.5;return}q.j=m<11?2:1;pts+=m<11?1:.7;jt=m<11?'Perfect!':'Good';ja=.5;burst(x,y,m<8?9:4,VEG[k%4][1],m<8?'star':'dot');buzz(10)},up(){if(!run&&on())run=true},
 draw(dt){hit-=dt;ja-=dt;if(run&&!wait&&k<N){x+=332/D()*dt;const q=Math.floor((x-52)/51.2);if(q!==tk){tk=q;if(q>=0&&q<6)kick(0,.28)}if(x>350){wait=.8;if(lines.every(l=>l.j))pop(k+2)}}if(wait&&(wait-=dt)<=0){wait=0;k++;if(k<N)set();else{run=false;wait=99;finish(clamp((pts-junk*.4)/max,0,1),Math.round(pts/max*100)+'% on the line')}}
  box(8,y-80,344,160,18,'#B8643C');const kk=Math.min(k,N-1),off=wait&&wait<90?(.8-wait)*18:0,go=run&&!wait,nx=go&&lines.find(l=>!l.j&&l.x>x-24),now=nx&&Math.abs(nx.x-x)<20;c.save();c.translate(0,off);veg(y,kk,cuts);c.restore();for(const l of lines)if(!l.j)dash([[l.x,y-36],[l.x,y+36]],l===nx?now?'#B6F08A':'#FFD166':'#FFF3D6',l===nx?now?10:7:4);
  // The lamp over the next line fills up and turns green at the moment to chop.
  if(nx){const u=clamp(1-(nx.x-x)/75,0,1);ell(nx.x,y-100,14,14,'#FFF3D6',4);ell(nx.x,y-100,12*u,12*u,now?'#5B8C3E':'#F46036',0)}
  if(go)line([[x,y-74],[x,y+74]],now?'#5B8C3E':'#F46036',now?6:4);knife(hit>0?x-18:x-46,y-(hit>0?0:40),hit>0,'#F46036');if(ja>0)text(jt,180,y-128,24,jt==='Perfect!'?'#2F6B1E':'#9C2F0C');else if(!run&&k<N)text('Tap to start',180,y-128,22);text('Chop when the lamp turns green',180,y+120,17);text('Piece '+(kk+1)+' of '+N,180,y+146,14)}}},
// N1: the knife draws a line, then you swipe the same one. Later it shows two or three in a row.
N1(){const cy=H/2-10,N=20,R=cook()?104:122,SHOW=.26,COL=[['#5B8C3E','#F0545C'],['#A8D08D','#E4F2D3'],['#D9924F','#FFE599'],['#F46036','#FFB84D']];let n=0,ok=0,l=null,t=0,a=0,wait=.4,tr=null,len=0,bad=false,run=false,over=false;
 const mk=()=>{let b;do b=rnd(0,TAU);while(Math.abs(Math.sin(b-a))<.5);a=b;const o=rnd(-48,48),h=Math.sqrt(R*R-o*o)+8,x=180-Math.sin(a)*o,y=cy+Math.cos(a)*o;l=Array.from({length:15},(_,i)=>{const u=(i/7-1)*h;return[x+Math.cos(a)*u,y+Math.sin(a)*u]});t=0;tone(520,780,.12,.1,'triangle')},life=()=>SHOW+Math.max(.9,1.9-n%N*.05);
 const lobe=i=>(R+10)*(sk().mid==='pepper'?.93+.07*Math.cos(i/48*TAU*4):1),whole=()=>[{p:Array.from({length:48},(_,i)=>[180+Math.cos(i/48*TAU)*lobe(i),cy+Math.sin(i/48*TAU)*lobe(i)]),x:0,y:0,tx:0,ty:0}];let parts=whole();
 // Cuts every piece the line crosses in two, and pushes the halves away from each other.
 const split=v=>{const[ax,ay]=v[0],[bx,by]=v[14],len=Math.hypot(bx-ax,by-ay),nx=-(by-ay)/len,ny=(bx-ax)/len,side=q=>(q[0]-ax)*nx+(q[1]-ay)*ny,out=[];for(const pc of parts){const half=s=>{const r=[];pc.p.forEach((q,i)=>{const w=pc.p[(i+1)%pc.p.length],d=side(q)*s,e=side(w)*s;if(d>=0)r.push(q);if(d*e<0){const u=d/(d-e);r.push([q[0]+(w[0]-q[0])*u,q[1]+(w[1]-q[1])*u])}});return r},a=half(1),b=half(-1);if(a.length<3||b.length<3){out.push(pc);continue}out.push({...pc,p:a,tx:pc.tx+nx*5,ty:pc.ty+ny*5},{...pc,p:b,tx:pc.tx-nx*5,ty:pc.ty-ny*5})}parts=out};
 const end1=hit=>{n++;if(hit){ok++;unit();run=true;slash();split(l);burst(...l[7],10,COL[Math.floor((n-1)/5)%4][1]);if(n%5===0)say('Nice!')}else{say('Too slow!');tone(200,140,.1,.22,'triangle')}l=null;wait=.16;if(n===N&&!clk){over=true;finish(ok/N,ok+' of '+N+' slices')}else if(n%5===0){wait=.55}};
 return{S:{get line(){return l&&t>=SHOW?l:null}},down(x,y){tr=[[x,y]];len=0;bad=!l},up(){if(tr&&l&&!bad&&len>50)say('Follow it!');tr=null},move(x,y){if(!tr)return;const o=tr[tr.length-1];len+=Math.hypot(x-o[0],y-o[1]);tr.push([x,y]);if(bad||!l)return;
 // Scratching around makes a long path for a short way, so it never counts.
 const ux=Math.cos(a),uy=Math.sin(a),P=l[0],D=Math.hypot(l[14][0]-P[0],l[14][1]-P[1]),s=tr[0],al=(x,y)=>(x-P[0])*ux+(y-P[1])*uy,off=(x,y)=>Math.abs((y-P[1])*ux-(x-P[0])*uy),way=Math.hypot(x-s[0],y-s[1]);if(len>60&&len>way*1.35){bad=true;say('One swipe!');return}if(al(...s)<D*.4&&off(...s)<52&&off(x,y)<52&&al(x,y)-al(...s)>D*.55){end1(true);bad=true}},
 draw(dt){const K=sk();if(!l&&!over&&(wait-=dt)<=0){if(n%5===0)parts=whole();mk()}if(l){t+=dt;if(!run)t=Math.min(t,SHOW);if(t>life())end1(false)}const q=K.c||(are()?['#3E6B2F','#CFE58A']:COL[Math.floor((n-(over||(!l&&n%5===0&&n>0)?1:0))/5)%4]);for(const pc of parts){const k=Math.min(1,dt*9);pc.x+=(pc.tx-pc.x)*k;pc.y+=(pc.ty-pc.y)*k;const path=()=>{c.beginPath();pc.p.forEach(v=>c.lineTo(v[0],v[1]));c.closePath()};c.save();c.translate(pc.x,pc.y);path();c.fillStyle=q[0];c.fill();c.save();c.clip();ell(180,cy,R-4,R-4,q[1],0);if(K.mid==='none'){}else if(K.mid==='pepper'){for(let k=0;k<4;k++){const b=k*TAU/4+TAU/8;ell(180+Math.cos(b)*42,cy+Math.sin(b)*42,37,37,'#7A1A12',0)}for(let k=0;k<4;k++){const b=k*TAU/4+TAU/8;ell(180+Math.cos(b)*43,cy+Math.sin(b)*43,33,33,'#FFD9C4',0)}for(let k=0;k<4;k++){const b=k*TAU/4;line([[180,cy],[180+Math.cos(b)*(R-16),cy+Math.sin(b)*(R-16)]],'#F7A08C',11)}ell(180,cy,22,22,'#FFF3D6',3);for(let k=0;k<11;k++){const b=k*2.4,m=26+k%3*9;ell(180+Math.cos(b)*m,cy+Math.sin(b)*m,5,4,'#FFF0B8',2)}}else if(K.mid==='pit'||are()&&!K.mid)ell(180,cy+6,40,46,'#8A4B2F',5);else if(K.mid==='core'){ell(180,cy,26,26,'#FFF0A8',4);for(let k=0;k<12;k++){const b=k/12*TAU;line([[180+Math.cos(b)*34,cy+Math.sin(b)*34],[180+Math.cos(b)*104,cy+Math.sin(b)*104]],'#E8B83A',4)}}else if(K.mid==='slices'){ell(180,cy,100,100,'#EAF6B8',0);for(let k=0;k<8;k++){const b=k/8*TAU;line([[180,cy],[180+Math.cos(b)*100,cy+Math.sin(b)*100]],'#B5D45A',6)}ell(180,cy,14,14,'#FFF9E8',0)}else if(K.mid==='fat'){for(const[x,y,w]of[[-50,-40,44],[30,20,56],[-20,56,34],[44,-52,30]])line([[180+x,cy+y],[180+x+w,cy+y+12]],'#FFD9C4',9)}else for(let k=0;k<9;k++){const b=k/9*TAU;ell(180+Math.cos(b)*70,cy+Math.sin(b)*70,4,7,K.c?'#FFF3D6':L,0)}c.restore();path();c.lineWidth=5;c.lineJoin='round';c.strokeStyle=L;c.stroke();c.restore()}
 if(l){const u=clamp(t/SHOW,0,1),w=clamp((t-SHOW)/(life()-SHOW),0,1),P=l[0],Q=l[14],e=[P[0]+(Q[0]-P[0])*u,P[1]+(Q[1]-P[1])*u],m=Math.max(3,Math.ceil(16*u));for(let i=1;i<m;i++){const v=i/16,gone=w>0&&v<w;ell(P[0]+(Q[0]-P[0])*v,P[1]+(Q[1]-P[1])*v,gone?3:6,gone?3:6,gone?'#B8643C':w>.6?'#F46036':'#FFF3D6',gone?0:3)}ell(P[0],P[1],13,13,'#FFD166',4);arrow(e[0],e[1],a,.75)}if(tr&&tr.length>1)line(tr.slice(-24),bad&&l?'rgba(156,47,12,.6)':'rgba(255,255,255,.85)',6);tip(K.t||(are()?'Slice the avocado along the line':run?'Slice, slice, slice!':'Slice from the dot to the arrow'),180,cy+170,19);bar((clk?n%N:n)/N,cy+186)}}},
// J7: bubbles as before, then marked spots with a shrinking ring. Hit the spot before the ring is gone. Two thumbs work.
J7(){const N=22,M=14,S=[[95,-70,21],[150,-82,24],[208,-76,20],[260,-52,23],[76,-14,23],[134,-22,20],[188,-18,26],[248,4,21],[96,42,20],[150,40,25],[212,56,23]],cy=H/2-30;let b=[],n=0,t=0,run=false,ok=0,smash=false,z=[],zn=0,zt=0,hits=0,sq=0,sv=0,dents=[],wait=0;
 return{up(){if(!run&&on()){run=true;t=ac.currentTime+.6}},
 down(x,y){if(wait)return;if(smash){const q=z.find(q=>Math.hypot(x-q.x,y-q.y)<46);if(!q)return;z.splice(z.indexOf(q),1);hits++;thump(hits/M);sv=3.2;dents.push({x:q.x,y:q.y,t:1});burst(q.x,q.y,14,'#FFF6E0','puff',230);if(q.t>.6){say('Boom!');burst(q.x,q.y,8,'#FFD166','star',240)}return}
  const q=b.find(q=>Math.hypot(x-q.x,y-q.y)<q.r+13);if(q){b.splice(b.indexOf(q),1);ok++;(smp('pop',.9)||tick(ok%11));burst(q.x,q.y,6,'#FFF6E0')}},
 draw(dt){if(run&&n<N&&on())while(n<N&&now()>=t){const free=S.filter(q=>!b.some(v=>v.q===q)),pair=n>10&&n%4===0?2:1;for(let i=0;i<pair&&n<N&&free.length;i++){const q=free.splice(Math.floor(rnd(0,free.length)),1)[0];b.push({q,x:q[0]+rnd(-4,4),y:cy+q[1]+rnd(-4,4),r:q[2],s:0});n++}kick(0,.5);tone(240,420,.08,.12);while(b.length>7){const o=b.shift();smp('pop',.8,0,1)||noise(.12,900,.2);burst(o.x,o.y,3,'#D9A765')}t+=.66*.965**n;sv=.5}
  if(run&&n===N&&!b.length&&!smash){smash=true;zt=.9;say('Now smash it!');tone(330,660,.2,.2)}
  if(smash&&!wait){zt-=dt;if(zt<=0&&zn<M){const two=zn>5&&zn%3===0&&zn<M-1?2:1;for(let i=0;i<two;i++){let p,g=0;do p=[rnd(95,265),cy+rnd(-62,62)];while(z.some(q=>Math.hypot(q.x-p[0],q.y-p[1])<80)&&g++<20);z.push({x:p[0],y:p[1],t:0,d:Math.max(.8,1.5-zn*.05)});zn++}zt=Math.max(.42,.95-zn*.04);tone(520,620,.06,.12)}z=z.filter(q=>{q.t+=dt/q.d;if(q.t<1)return true;smp('pop',.5,0,1)||noise(.1,500,.2);say('Too slow!');return false});if(zn>=M&&!z.length)wait=.9}
  if(wait&&(wait-=dt)<=0){wait=99;finish((ok/N+hits/M)/2,ok+' of '+N+' popped, '+hits+' of '+M+' smashed')}
  sv+=(-260*sq-13*sv)*dt;sq+=sv*dt;const f=hits/M,rx=(128+f*32)*(1+sq),ry=(108+f*28)*(1-sq);ell(180,cy+6+(1-f)*26,rx,ry,'#D9A765',6);ell(180,cy,rx,ry,'#FBE3B5',6);
  dents.forEach(d=>{d.t=Math.max(0,d.t-dt*3);c.globalAlpha=.35;ell(d.x,d.y,22,16,'#D9A765',0);if(d.t){c.globalAlpha=d.t;ell(d.x,d.y,80-58*d.t,66-48*d.t,null,5)}c.globalAlpha=1});
  for(const q of b){q.s=Math.min(1,q.s+dt*7);const r=q.r*(q.s<.8?q.s*1.35:1.08-(q.s-.8)*.4);ell(q.x,q.y,r,r,'#FFF6E0',4);ell(q.x-q.r*.3,q.y-q.r*.35,q.r*.2*q.s,q.r*.2*q.s,'#fff',0)}
  for(const q of z){const u=q.t<.18?q.t/.18:q.t>.82?(1-q.t)/.18:1,R=10+24*u,hot=q.t>.55,x=q.x+(hot?Math.sin(q.t*70)*2:0),y=q.y-10*u;ell(q.x,q.y+8,R*1.1,R*.6,'#D9A765',4);ell(x,y,R,R,hot?'#F8B27A':'#FFF0CF',5);for(const k of[-1,1])ell(x+k*R*.35,y-R*.1,3.5*u,5*u,L,0);c.beginPath();c.arc(x,y+R*.2,R*.32,.2,Math.PI-.2);c.lineWidth=3.5;c.strokeStyle=L;c.lineCap='round';c.stroke()}
  text(!run?'Tap to start':smash?'Smash the lumps before they hide!':'Pop them as they show up',180,cy+190,18);if(run)bar(smash?zn/M:n/N,cy+208,smash?'#F46036':'#5B8C3E')}}},
// J9: no rhythm, just smash everything flat before the time is over.
J9(){const cy=H/2-10,TIME=clk?1e9:15,FOOD=[['#FFE599','#FFD166','#C99A2E'],['#FFF3E0','#F3DDB8','#C9A66B'],['#C5DE8A','#8DB84A','#5B8C3E'],['#F0A08A','#E5604D','#9C2F0C'],['#E2B77A','#C98F4A','#8A4B2F']],NAME=['Plantain!','Garlic!','Avocado!','Tomato!','Cookies!'],F=sk().food||FOOD,FN=sk().names||NAME,h={m:null,c:F[0],mortar:sk().mortar,mix:sk().mix,got:0,kind:0};let P=plate(cy),left=TIME,n=0,go=false,over=false,nx=0,pl=0,wait9=null,dip=0;
 // One smash hits everything under the big mallet, so a spot between pieces is worth the most.
 // A tap while the next plate comes in is kept and lands on it, so no tap is lost.
 const hit9=(x,y)=>{go=true;h.m={x,y,t:0};const hit=P.filter(p=>p.h<3&&Math.hypot(x-p.x,y-p.y)<82);dip=1;if(!hit.length){h.mix?noise(.06,900,.3):stomp(.45);return}let flat=0;for(const p of hit){p.h++;p.w=1;burst(p.x,p.y,p.h===3?6:3,h.c[0]);if(p.h===3){n++;flat++;h.got++;unit()}}if(h.mix){noise(.09,700,.5);noise(.05,1500,.25);tone(210,120,.09,.3);buzz(14)}else stomp(Math.min(1,.7+hit.length*.1));if(flat){tick(n%11);if(flat>1)say(flat+' at once!')}if(P.every(q=>q.h>2))nx=.16};
 return{S:{cy},down(x,y){if(over)return;if(nx){wait9=[x,y];return}hit9(x,y)},
 draw(dt){dip=Math.max(0,dip-dt*8);if(go&&!over){left-=dt;if(left<=0){over=true;left=0;finish(n>=56?1:n>=32?.6:.3,n+' pieces smashed')}}if(nx&&(nx-=dt)<=0){nx=0;P=plate(cy);pl++;h.kind=pl%F.length;h.c=F[h.kind];say(FN[pl%FN.length]);if(wait9){const q=wait9;wait9=null;hit9(...q)}}c.save();c.translate(0,Math.sin(dip*Math.PI)*5+(nx?(.16-nx)*20:0));smashDraw(P,cy,h,dt,1.7);c.restore();text(go?(clk?'':String(Math.ceil(left))):'Tap to start',180,cy-168,go?40:22,left<4?'#D62828':L);tip(sk().t||'Hit between pieces to smash more',180,cy+186,16);sub(n+' smashed',180,cy+212,18)}}},
// J10: no rhythm and no target, just tap the dough. It dents, bulges and can be tugged.
J10(){const cy=H/2-20,TIME=10;let n=0,left=TIME,go=false,over=false,sq=0,d=[],bm=[],hold=null,tug=0,ta=0,T1=0,cnt=Array(9).fill(0);
 // Hint: when one part of the dough gets far more taps than another, the least-touched part glows.
 const cell=(x,y)=>Math.min(2,Math.max(0,Math.floor((clamp(x,70,290)-70)/73.4)))+3*Math.min(2,Math.max(0,Math.floor((clamp(y,cy-70,cy+70)-(cy-70))/46.7)));
 const grab=(x,y)=>[Math.atan2(y-cy,x-180),Math.hypot(x-180,y-cy)];
 return{down(x,y){hold=grab(x,y);ta=hold[0];if(over)return;go=true;n++;sq=1;pat(1,true);shake=n%10?2:8;buzz(15);bm.push({a:ta,t:0});if(bm.length>5)bm.shift();if(n%10===0){tick(n/10);say(n+'!');burst(180,cy,14,'#FFD166','star',260)}const px=clamp(x,70,290),py=clamp(y,cy-70,cy+70);cnt[cell(x,y)]++;d.push([px,py,1]);if(d.length>16)d.shift();burst(px,py,5,'#FFF6E0','puff',200)},
 move(x,y){if(hold){hold=grab(x,y);ta=hold[0]}},up(){hold=null},
 draw(dt){if(go&&!over&&(left-=dt)<=0){over=true;left=0;finish(n>=70?1:n>=40?.6:.3,n+' taps in '+TIME+' seconds')}sq=Math.max(0,sq-dt*7);T1+=dt;const u=Math.min(1,n/70),rx=(96+u*70)*(1+sq*.05),ry=(112-u*14)*(1-sq*.06),th=44*(1-u)+6;
  const edge=(a,px,py)=>Math.hypot(Math.cos(a)*px,Math.sin(a)*py),want=hold?clamp(hold[1]-edge(ta,rx,ry)+18,0,52):0;tug+=(want-tug)*Math.min(1,dt*(hold?14:7));bm=bm.filter(b=>(b.t+=dt)<.7);
  const near=(a,b,w)=>{const q=turn(a,b)/w;return Math.exp(-q*q)};
  const dough=(y,f,px,py)=>{c.beginPath();for(let i=0;i<=56;i++){const a=i/56*TAU;let k=Math.sin(a*3+T1*2)*1.5+tug*near(a,ta,.4);for(const b of bm)k+=26*Math.exp(-b.t*6)*Math.cos(b.t*24)*near(a,b.a,.45);const r=edge(a,px,py)+k;c.lineTo(180+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fillStyle=f;c.fill();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=L;c.stroke()};
  ell(180,cy+10,172,136,'#B8643C',6);dough(cy+th*.5,'#D9A765',rx,ry);dough(cy-th*.5,'#FBE3B5',rx,ry);c.save();c.beginPath();c.ellipse(180,cy-th*.5,rx-4,ry-4,0,0,TAU);c.clip();for(const q of d){q[2]=Math.max(.35,q[2]-dt*1.5);c.globalAlpha=q[2]*.6;ell(q[0],q[1]-th*.3,24+10*q[2],17+7*q[2],'#D9A765',0)}c.globalAlpha=1;c.restore();let hint=-1;if(go&&!over){const mx=Math.max(...cnt),mn=Math.min(...cnt);if(n>=6&&mx-mn>=2)hint=cnt.indexOf(mn)}if(hint>=0){const hx=70+(hint%3+.5)*73.4,hy=cy-70+(Math.floor(hint/3)+.5)*46.7,pu=.55+.45*Math.sin(T1*8);c.save();c.beginPath();c.ellipse(180,cy-th*.5,rx-4,ry-4,0,0,TAU);c.clip();c.globalAlpha=.4+.3*pu;ell(hx,hy-th*.3,40+6*pu,28+4*pu,'#FFB84D',0);c.globalAlpha=.55+.35*pu;c.beginPath();c.ellipse(hx,hy-th*.3,44+6*pu,32+4*pu,0,0,TAU);c.strokeStyle='#F46036';c.lineWidth=4;c.stroke();c.globalAlpha=1;c.restore()}
  text(go?String(Math.ceil(left)):'Tap, tap, tap!',180,cy-158,go?40:24,left<4?'#D62828':L);text(String(n),180,cy+188,40);text(hint>=0?'Try the glowing part of the dough':'Tap or tug the dough as often as you can',180,cy+214,17)}}},
// L1: the trail closes again, slower and slower, until the bottom of the pot stays visible.
L1(){const cy=H*.5,R=132;let tr=[],p=0,dn=null,idle=0,burn=0,z=0,done=false,T0=0,sw=-9,rim=false;const pot=simmer();
 return{S:{get trail(){return tr}},off(){pot.stop()},down(x,y){dn=[x,y];tr.push({x,y,t:T0,n:1})},up(){dn=null;rim=false},move(x,y){if(!dn||done)return;const d=Math.hypot(x-180,y-cy);if(d>R-22&&!rim){rim=true;smp('tink',.4,0,1)||tone(1500,1200,.07,.12,'triangle')}else if(d<R-46)rim=false;const k=d>R-22?(R-22)/d:1;x=180+(x-180)*k;y=cy+(y-cy)*k;const l=Math.hypot(x-dn[0],y-dn[1]);if(l<4)return;dn=[x,y];tr.push({x,y,t:T0});if(Math.floor(clamp(p+l/6500,0,1)*4)>Math.floor(p*4))unit();p=clamp(p+l/6500,0,1);z+=l;idle=0;if(p>=1){done=true;say(sk().end||'You see the bottom!');finish(burn<1?1:burn<4?.6:.3,burn?'It stuck '+burn+' times':'Never stuck to the pot')}},
 draw(dt){const K=sk(),C=K.c||['#B8784A','#5A2A16'];T0+=dt;pot.set(done?0:.5);if(p&&!done){idle+=dt;if(idle>1.1){idle=0;burn++;say('Keep stirring!');tone(200,120,.15,.2,'triangle');burst(180,cy,6,'#8A4B2F','puff')}}const heal=.3+p*p*5;tr=trail(tr.filter(q=>T0-q.t<heal),55+30*p);if(K.paila){ice9(180,cy,R+22,R+22);ell(180,cy,R+14,R+14,'#C98A3C',6)}else if(K.bowl)ell(180,cy,R+12,R+12,'#8EC5E8',6);else{box(180+R-6,cy-16,70,32,14,'#4A3B76');ell(180,cy,R+12,R+12,'#4A3B76',6)}const gone=K.bowl||K.paila||!K.title||dish&&dish.name==='Ceviche'?0:clamp((p-.55)/.45,0,1)*20,DR=R-gone,DC=mix(C[0],C[1],p);if(gone)ell(180,cy,R,R,'#6B5A8A',4);ell(180,cy,DR,DR,DC,4);for(let i=0;i<4;i++){const a=T0*.25+tr.length*.01+i*1.6;c.beginPath();c.arc(180,cy,DR*(.3+i*.17),a,a+1.7);c.lineWidth=5;c.lineCap='round';c.strokeStyle='rgba(74,27,12,.14)';c.stroke()}c.save();c.beginPath();c.arc(180,cy,R-3,0,TAU);c.clip();for(let i=1;i<tr.length;i++){if(tr[i].n)continue;const a=Math.min(1-(T0-tr[i].t)/heal,tr[i].k);if(K.paila){line([[tr[i-1].x,tr[i-1].y],[tr[i].x,tr[i].y]],'#FFB84D',8+30*Math.min(1,a*1.6));continue}const w=Math.min(1,a*1.6);line([[tr[i-1].x+3,tr[i-1].y+4],[tr[i].x+3,tr[i].y+4]],mix(C[1],'#4A1B0C',.28),6+26*w)}if(!K.paila)for(let i=1;i<tr.length;i++){if(tr[i].n)continue;const w=Math.min(1,(1-(T0-tr[i].t)/heal)*1.6,tr[i].k*1.6);line([[tr[i-1].x,tr[i-1].y],[tr[i].x,tr[i].y]],mix(C[0],'#FFFFFF',.25),4+18*w)}for(let i=0;i<5;i++)if(p<.75)ell(180+Math.cos(i*2.4+T0)*80,cy+Math.sin(i*1.7+T0*.8)*80,5+2*Math.sin(T0*4+i),5+2*Math.sin(T0*4+i),K.d||'#D9A27A',2);c.restore();const s=dn||[180+60,cy-40];spoon(s[0],s[1]);tip(K.t?K.t[p<.4?0:p<.8?1:2]:p<.4?'Drag the spoon through the pot':p<.8?'It gets thicker…':'Almost! Keep the bottom open',180,cy+R+44,18);bar(p,cy+R+60);cook()||box(24,cy-R-62,312,30,15,'#FFF3D6',3);sub(K.title||'Cook it until you see the bottom',180,cy-R-42,13)}}},
// Z1: the last step of every dish. Shake the finishing touch on, then look at the whole dish.
Z1(){const cy=H/2,name=dish&&dish.name||'Encebollado',full=dish&&dish.full||name, // name looks things up, full is shown

 // vessel, food colour, what goes on top, its colour, what the food looks like
 D={Encebollado:['bowl','#E8A04A','coriander','#3F8F2F','soup'],Ceviche:['bowl','#F0803C','popcorn','#FFF3D6','shrimp'],Moqueca:['pot','#F07A22','coriander','#3F8F2F','soup'],
 Empanadas:['plate','#E8A33D','sugar','#FFFFFF','moons'],Arepa:['plate','#F6D27A','coriander','#3F8F2F','filled'],'Bolón':['plate','#D98A2B','fresh cheese','#FFFFFF','balls'],Llapingachos:['plate','#F5B94A','parsley','#3F8F2F','eggs'],Pupusa:['plate','#EBC478','chili','#D63C2A','pupusa'],
 Alfajores:['plate','#F3D9A0','coconut','#FFFFFF','stacks'],Brigadeiro:['plate','#5A2A16','sprinkles','#A8673F','balls'],'Pão':['plate','#EFBF5A','cheese','#FFF3D6','balls'],Coxinha:['plate','#D98A2B','chili sauce','#D62828','drops'],
 Mofongo:['plate','#D9A23C','coriander','#3F8F2F','dome'],Maito:['plate','#4E8A3A','lime salt','#FFF3D6','leaf'],Tacos:['plate','#F6D27A','onion and coriander','#3F8F2E','tacos'],Lomo:['plate','#8A4B2F','parsley','#5B8C3E','lomo'],
 Helado:['bowl','#7A3F8A','mint','#8CC06A','scoops'],'Açaí':['bowl','#4A1F55','granola','#E9B04A','slices'],Limonada:['glass','#CFE58A','crushed ice','#F4FBFF','drink'],'Piña':['glass','#FFE08A','coconut','#FFFFFF','drink'],Colada:['glass','#6B2A6E','diced fruit','#FFD166','drink']},
 [kind,col,what,tc,look]=D[name]||D.Encebollado,drink=kind==='glass',top=drink?cy-70:cy,N=44;
 // The places the topping lands, spread over the food.
 const spot=Array.from({length:N},(_,i)=>{const a=i*2.4,e=Math.sqrt((i+.5)/N);return[180+Math.cos(a)*e*(drink?52:96),top+Math.sin(a)*e*(drink?12:54),a]});
 let n=0,p=null,sx=180,z=0,dir=0,t=0,ready=0,over=false,fl=[];
 // The big reveal after the last touch: it gets dark, the dish ducks and a drum rolls (WOW seconds), then it leaps up in a flash of light, with rays, confetti and a fanfare.
 const WOW=.9,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let shown=false;
 const roll=()=>{if(!on())return;const a=ac.currentTime;for(let i=0;i<9;i++){const u=1-(1-i/9)**1.6;tone(150+i*12,70,.12,.25+i*.05,'sine',a+u*WOW)}tone(196,784,WOW,.14,'triangle',a)},
 reveal=()=>{shown=true;say('¡Wow!');buzz([30,30,70]);for(let i=0;i<54&&bits.length<110;i++){const a=rnd(-Math.PI,0),v=rnd(170,520);bits.push({x:180,y:cy-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,r:rnd(3.5,6.5),col:['#FFD166','#D9588F','#4CC35A','#8EC5E8','#F46036','#FFF3D6'][i%6],kind:i%3?'dot':'star',t:rnd(1,1.8)})}
  if(on()){const a=ac.currentTime;[[0,0],[2,.11],[4,.22],[5,.36],[7,.36],[9,.36]].forEach(([k,at])=>{const f=note(k)*.8,d=at===.36?1:.16;tone(f,f,d,.34,'triangle',a+at);tone(f*2,f*2,d*.7,.12,'sine',a+at)});kick(a,.6);noise(.5,6500,.35,a);smp('kalimba',.6,a+.5,1.5)}};
 return{down(x,y){if(ready>WOW+.7&&!over){over=true;finish(1,full+' is served');return}p=[x,y];sx=x},up(){p=null},
 serve(){over=true;finish(1,full+' is served')},
 move(x){if(!p||ready||over)return;const dx=x-p[0];sx=x;p=[x,p[1]];if(Math.abs(dx)<2)return;z+=Math.abs(dx);while(z>22&&n+fl.length<N){z-=14;const q=spot[n+fl.length];fl.push({q,y:cy-150})}const d=Math.sign(dx);if(d!==dir){dir=d;smp('shake',.35,0,1.5)||tone(900,1200,.04,.08);buzz(5)}},
 draw(dt){t+=dt;if(ready)ready+=dt;if(cook()&&!ready&&t>12)n=N;if(cook()&&ready>WOW+2.1&&!over)this.serve();if(ready>=WOW&&!shown)reveal();fl=fl.filter(f=>{f.y+=520*dt;if(f.y<f.q[1])return true;n++;return false});
  if(!ready&&n>=N){ready=.01;roll()}
  const u7=ready-WOW,grow=!ready?1:u7<0?1-.1*Math.min(1,ready/WOW*1.4)+(calm?0:Math.sin(ready*70)*.006*ready):1.12+(calm?0:.26*Math.exp(-u7*5)*Math.cos(u7*15));
  if(ready&&u7<0){c.fillStyle='rgba(74,27,12,'+.62*Math.min(1,ready/WOW*1.3)+')';c.fillRect(-20,-200,W+40,H+400)}
  if(u7>=0){c.beginPath();for(let i=0;i<12;i++){const a=i/12*TAU+t*(calm?0:.35),q=TAU/48,R=Math.min(1,u7*4)*620;c.moveTo(180,cy);c.lineTo(180+Math.cos(a-q)*R,cy+Math.sin(a-q)*R);c.lineTo(180+Math.cos(a+q)*R,cy+Math.sin(a+q)*R)}c.fillStyle='rgba(255,243,214,.6)';c.fill()}
  c.save();c.translate(180,cy);c.scale(grow,grow);c.translate(-180,-cy);
  ell(180,cy+(drink?112:66),128,30,'rgba(74,27,12,.22)',0);
  if(drink){box(112,cy-78,136,190,22,'rgba(255,243,214,.8)',6);box(120,cy-66,120,170,16,col,0);ell(180,top,58,14,col,4);line([[200,cy-60],[232,cy-138]],'#D9588F',10);if(name==='Piña'){c.beginPath();c.moveTo(120,cy-84);c.lineTo(78,cy-112);c.quadraticCurveTo(92,cy-52,132,cy-62);c.closePath();c.fillStyle='#FFD166';c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke();line([[82,cy-104],[88,cy-80],[104,cy-64],[126,cy-62]],'#C98F1F',6)}}
  else{ell(180,cy+14,150,96,kind==='pot'?'#B8643C':'#8EC5E8',6);ell(180,cy,136,82,'#FFF3D6',5);if(kind!=='plate')ell(180,cy,120,68,col,5)}
  const at=(l,f)=>l.forEach(([x,y],i)=>f(180+x,cy+y,i)),three=[[-62,6],[0,-22],[60,10]],five=[[-66,-4],[-18,-30],[40,-22],[68,14],[-4,18]];
  if(name==='Limonada'){ell(238,cy-84,27,27,'#5B8C3E',5);ell(238,cy-84,20,20,'#DDF0A0',0);for(let i=0;i<3;i++){const a=i*Math.PI/3+.3;line([[238+Math.cos(a)*18,cy-84+Math.sin(a)*18],[238-Math.cos(a)*18,cy-84-Math.sin(a)*18]],'#FFF9E8',3)}}
  // The bread baby that always comes with colada morada.
  if(name==='Colada'){c.save();c.translate(70,cy+74);c.rotate(-.12);ell(0,16,30,44,'#D9924F',5);ell(0,-34,22,21,'#E0A05C',5);line([[-20,4],[20,22]],'#FFF9E8',5);line([[20,4],[-20,22]],'#D9588F',5);line([[-18,38],[18,38]],'#5B8C3E',5);ell(-7,-36,2.5,2.5,L,0);ell(7,-36,2.5,2.5,L,0);line([[-5,-26],[0,-23],[5,-26]],L,3);c.restore()}
  // Bolón is breakfast: a fried egg lies next to it. Maito comes with yuca.
  if(name==='Bolón'){blob(230,cy+6,40,.12,2,'#FFFFFF',5);ell(230,cy+4,17,14,'#FFB01F',4);ell(225,cy,5,4,'rgba(255,255,255,.7)',0)}
  if(name==='Maito')for(const[a,b,q]of[[-8,-62,.1],[34,-58,-.15],[14,-46,.05]]){c.save();c.translate(180+a,cy+b);c.rotate(q);box(-28,-8,56,16,6,'#FFF6D0',4);c.restore()}
  if(look==='soup'){at([[-40,-6],[30,14],[8,-28]],(x,y)=>ell(x,y,30,18,'#F6D7B0',4));at([[-70,10],[62,-12],[-10,26],[44,32]],(x,y)=>ell(x,y,20,11,'#C9478A',3))}
  if(look==='shrimp'){at(five,(x,y,i)=>{c.beginPath();c.arc(x,y,17,i,i+4.4);c.lineCap='round';c.strokeStyle=L;c.lineWidth=19;c.stroke();c.strokeStyle='#FF9E8A';c.lineWidth=11;c.stroke()});at([[-30,28],[36,36],[0,-2]],(x,y)=>ell(x,y,9,9,'#FFF3D6',3))}
  if(look==='moons')at([[-58,20],[58,20],[0,44]],(x,y)=>moon(x,y,54,col,.9));
  if(look==='balls')at(name==='Bolón'?[[-66,6],[-20,-24],[-22,26]]:five,(x,y)=>{if(name==='Brigadeiro')ell(x,y+12,30,14,'#D9588F',4);ell(x,y,27,25,col,4);ell(x-9,y-9,7,5,'rgba(255,255,255,.45)',0)});
  if(look==='filled')at([[-62,14],[60,18],[0,-18]],(x,y)=>{corn(x,y+14,46,22);ell(x,y+4,44,16,'#FFF9E8',4);for(const[a,b]of[[-24,2],[4,8],[26,0]])ell(x+a,y+b,11,7,a===4?'#F2D3A0':'#8CC06A',3);corn(x,y-10,46,22)});if(look==='discs'||look==='eggs'||look==='stacks')at(three,(x,y)=>{ell(x,y+12,40,24,col,4);if(look==='filled')ell(x,y+2,34,10,'#8CC06A',3);if(look==='stacks')ell(x,y+4,38,14,'#B8722C',3);ell(x,y-6,40,24,col,4);if(look==='eggs'){ell(x,y-10,26,15,'#FFFFFF',3);ell(x,y-12,10,8,'#FF9F1C',3)}else ell(x-12,y-12,7,5,'rgba(255,255,255,.45)',0)});
  if(look==='drops')at(three,(x,y)=>{c.beginPath();c.moveTo(x,y-46);c.bezierCurveTo(x+44,y,x+36,y+30,x,y+30);c.bezierCurveTo(x-36,y+30,x-44,y,x,y-46);c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke()});
  if(look==='dome'){ell(180,cy+4,92,52,'#E07B2A',4);c.beginPath();c.arc(180,cy+6,66,Math.PI,0);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke()}
  if(look==='leaf'){ell(180,cy,104,50,col,5);line([[84,cy],[276,cy]],'#2F6B1E',5);at([[-28,-4],[30,2]],(x,y)=>ell(x,y,34,20,'#F6D7B0',4))}
  if(look==='tacos')at(three,(x,y)=>{ell(x,y,44,32,col,4);ell(x,y,36,24,'#FFE9B0',0);for(const[a,b]of[[-16,-2],[2,6],[16,-4],[-2,-10]]){box(x+a-9,y+b-6,18,12,4,'#B8432E',3)}for(const[a,b]of[[-8,6],[10,8],[8,-12]])box(x+a-3,y+b-3,7,7,2,'#FFFFFF',2);box(x+14,y+4,14,10,3,'#FFD166',3);for(const[a,b]of[[-20,8],[0,-2],[20,-12]])ell(x+a,y+b,5,3,'#3F8F2F',1)});
  if(look==='pupusa'){at([[-54,-14],[30,-22],[-10,28]],(x,y)=>{ell(x,y+5,46,27,'#C9A05A',4);ell(x,y,46,27,col,4);for(const[a,b]of[[-20,-6],[8,8],[18,-8],[-6,10]])ell(x+a,y+b,8,5,'#A8662A',0)});for(let i=0;i<9;i++)ell(232+(i%3)*14,cy+12+(i%4)*8,12,6,i%3?'#E4F2D3':'#C9478A',2);ell(118,cy+20,24,13,'#D63C2A',4)}
  if(look==='lomo'){c.beginPath();c.arc(232,cy+14,46,Math.PI,0);c.closePath();c.fillStyle='#FFF9E8';c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke();at([[-78,6],[-52,28],[-60,-18],[-30,-30],[-24,24]],(x,y,i)=>{c.save();c.translate(x,y);c.rotate(i*.9);box(-24,-6,48,12,4,'#F5B83D',3);c.restore()});at([[-44,2],[-12,14],[-20,-10],[6,-22],[10,30]],(x,y,i)=>box(x-17,y-11,34,22,7,'#8A4B2F',4));at([[-34,18],[-2,-4],[18,12]],(x,y)=>{c.beginPath();c.arc(x,y,15,0,Math.PI);c.closePath();c.fillStyle='#E5484D';c.fill();c.lineWidth=4;c.strokeStyle=L;c.stroke()});at([[-56,-2],[-6,28],[2,-30]],(x,y)=>{c.beginPath();c.arc(x,y,13,3.4,6.1);c.strokeStyle='#C9478A';c.lineWidth=6;c.stroke()})}
  if(look==='scoops')at([[-44,6],[40,8],[0,-24]],(x,y)=>{ell(x,y,42,34,'#9B55AC',4);ell(x-12,y-12,10,7,'rgba(255,255,255,.45)',0)});
  if(look==='slices')at(five,(x,y,i)=>{ell(x,y,20,16,i%2?'#FFF0B8':'#D62828',4);ell(x,y,6,5,i%2?'#D9A23C':'#FF9E8A',0)});
  for(let i=0;i<n;i++){const[x,y,a]=spot[i];if(what==='popcorn'){if(i%2===0)popcorn(x,y,.95,a);continue}c.save();c.translate(x,y);c.rotate(a);if(tc==='#3F8F2E'&&i%2){c.fillStyle='#FFFFFF';c.fillRect(-4,-3,8,6)}else if(tc.startsWith('#3F8F2')||tc==='#8CC06A'){ell(0,0,7,4,tc,2)}else{c.fillStyle=tc;c.fillRect(-4,-2,8,5)}c.restore()}
  c.restore();for(const f of fl){if(what==='popcorn'){popcorn(f.q[0],f.y,.8,f.q[2]);continue}c.fillStyle=tc;c.fillRect(f.q[0]-3,f.y,7,7)}
  if(!ready){c.save();c.translate(sx,cy-178);c.rotate(Math.PI+dir*.25);box(-26,-30,52,60,14,'#D7EBF2',5);box(-30,-48,60,20,8,'#D9588F',5);c.restore();tip('Shake the '+what+' over it',180,cy+164,20);bar(n/N,cy+184)}
  else if(u7>=0){if(!calm&&u7<.3){c.fillStyle='rgba(255,255,255,'+.85*(1-u7/.3)+')';c.fillRect(-20,-200,W+40,H+400)}
   const z=Math.min(1,u7*5);c.save();c.translate(180,cy-158);c.scale(z,z);box(-168,-30,336,60,22,'#FFF3D6',6);fit(full+(dish&&dish.name?'':' (example)'),0,10,28,300);c.restore();if(ready>WOW+.7&&!over&&!cook())text('Tap to serve',180,cy+170,20,'#9C2F0C')}}}},
// L2: rub the lump round, then flick it up into the sprinkles.
L2(){const N=4,y0=H*.6;let k=0,d=0,ph='roll',a=0,q=null,f=null,z=0,time=0,tray=[],cov=0;
 return{S:{get ph(){return ph},y0},down(x,y){q=[x,y]},up(){q=null},move(x,y){if(!q||k>=N)return;const l=Math.hypot(x-q[0],y-q[1]);if(ph==='roll'&&Math.hypot(x-180,y-y0)<130){d+=l;z+=l;a+=l/60;q=[x,y];if(z>60){z=0;noise(.08,700,.18);buzz(4)}if(d>1500){ph='flick';q=null;tone(660,990,.15,.22);say('Round!')}}else if(ph==='flick'&&q[1]-y>45){f={t:0,dx:x-q[0]};ph='fly';q=null;noise(.18,1500,.3)}},
 draw(dt){const K=sk(),BC=K.c||'#6B3420',TC=K.top||['#FFD166','#A8D08D','#FFF3D6','#8EC5E8'];if(d||k)if(k<N)time+=dt;const ty=H*.2;box(30,ty-46,300,92,18,K.tray||'#D9588F');for(let i=0;i<60;i++){c.fillStyle=TC[i%TC.length];c.fillRect(46+(i*47)%268,ty-34+(i*29)%68,8,3)}tray.forEach((b,i)=>ball(66+i*76,ty,30,1));
  const amp=ph==='roll'?1-clamp(d/1500,0,1):0;if(ph==='fly'){f.t+=dt*1.9;const u=Math.min(1,f.t),x=180+(66+k*76-180)*u,y=y0+(ty-y0)*u-Math.sin(u*Math.PI)*40;ball(x,y,58-28*u,u);if(u>=1){tray.push(1);unit();pop(k*2+1);burst(x,ty,14,'#FFD166','star');k++;d=0;ph='roll';if(k===N&&clk){k=0;tray=[];say('All rolled!')}else if(k===N){ph='end';say('All rolled!');finish(byTime(time,16,28),'4 balls in '+Math.round(time)+' seconds')}}}else if(k<N){ell(180,y0+52,64,14,'rgba(74,27,12,.2)',0);blob(180,y0,58,amp,a*.6+k,BC);ell(180-20+Math.cos(a)*6,y0-22,11,7,K.hi||'#A9694A',0);if(ph==='flick'){const u=Math.sin(time*7)*6;line([[180,y0-82+u],[180,y0-128+u]],L,9);line([[162,y0-112+u],[180,y0-132+u],[198,y0-112+u]],L,9)}}
  tip(ph==='flick'?K.up||'Flick it up into the sprinkles!':K.t||'Rub in circles until it is round',180,y0+104,18);sub('Ball '+Math.min(N,k+1)+' of '+N,180,y0+128,14);
  function ball(x,y,r,s){ell(x,y,r,r,BC,4);if(s>.6)for(let i=0;i<14;i++){const g=i*2.4,e=r*.8*Math.sqrt((i+.5)/14);c.fillStyle=TC[i%TC.length];c.fillRect(x+Math.cos(g)*e-3,y+Math.sin(g)*e-1,7,3)}}}}},
// L3: take each ball out while it is golden.
L3(){const cy=H/2-20,spb=tempo(.6),C=clock(spb,1e9);let gb=5;const ord=Array.from({length:12},(_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),gold=ord.map((_,k)=>{const b=gb;gb+=k%3===2?1:k<6?2:1;return b}),
 // Every ball turns golden exactly on a beat of the music. The music is only a hint and gives no points.
 B=Array.from({length:12},(_,i)=>{const d=rnd(2.4,3.1)-ord[i]*.05;return{x:78+(i%4)*68,y:cy-72+Math.floor(i/4)*72,d,at:gold[ord[i]]*spb-.82*d,s:0,w:0}});let ok=0,left=12,pale=0;
 return{S:{beat:C.beat},up(){if(!C.run&&left===12&&on())C.start()},down(x,y){if(!C.run)return;const q=B.find(q=>!q.s&&q.t>0&&Math.hypot(x-q.x,y-q.y)<34);if(!q)return;const p=q.t/q.d;if(p<.78){q.w=1;pale++;say('Still pale');tone(220,200,.08,.18,'triangle');return}q.s=1;left--;if(p<1.28){ok++;tick(ok-1);burst(q.x,q.y,10,'#FFD166','star');buzz(12)}else{say('A bit dark');noise(.12,900,.25)}},
 draw(dt){C.tick();const T=C.run?C.beat()*spb:-9;box(18,cy-124,324,248,20,'#4A3B76');box(32,cy-110,296,220,12,'#7A3F5C',4);for(let i=0;i<5;i++){c.fillStyle='rgba(255,159,28,.35)';c.fillRect(46+i*56,cy+98,44,6)}for(const q of B){q.w=Math.max(0,q.w-dt*5);if(q.s===1){ell(q.x,q.y,20,14,'rgba(74,27,12,.35)',0);continue}if(q.s===2){ell(q.x,q.y,24,20,'#3A1A10',4);continue}q.t=T-q.at;const p=q.t/q.d;if(p<0){ell(q.x,q.y+6,14,11,'#FFF3D6',4);continue}if(p>1.6){q.s=2;left--;smp('pop',.8,0,1)||noise(.2,600,.3);burst(q.x,q.y,8,'#4A3B76','puff');continue}const g=p>=.82&&p<1.28;if(g&&!q.g){q.g=1;q.w=1}const r=14+14*Math.min(1,p)+q.w*4,col=p<.82?mix('#FFF3D6','#FFE08A',p/.82):p<1.28?'#F5A623':mix('#B8643C','#3A1A10',(p-1.28)/.32);if(g)ell(q.x,q.y,r+6,r*.9+6,'rgba(255,209,102,.5)',0);ell(q.x,q.y,r,r*.9,col,4);ell(q.x-r*.3,q.y-r*.35,r*.25,r*.16,'rgba(255,255,255,.6)',0)}
  if(left===0){left=-1;C.stop();finish(clamp((ok-pale*.5)/12,0,1),ok+' of 12 golden'+(pale?', '+pale+' too early':''))}if(!C.run&&left===12)text('Tap to start',180,cy-140,22);text(sk().t||('Tap each one when it is golden'),180,cy+162,18);bar(ok/12,cy+178)}}},
// L4: two hands clap the dough flat. Left thumb, right thumb, then both.
L4(){const cy=H/2-40;let amp=1,hl=0,hr=0;return rings({look:.95,ty:()=>cy-150,hy:()=>cy+240,help:'Left, right, left, right, on the beat',touch(x){x<180?hl=1:hr=1},
 notes:lv=>{const r=[],Y=cy+112;let b=4;for(let i=0;i<32;i++){r.push({b,x:i%2?276:84,y:Y,r:40,h:i%2?'R':'L'});b+=lv&&i>=16?.5:1}return r},
 hit(q){q.h==='L'?hl=1:hr=1;amp=Math.max(0,amp-.035);clap()},
 draw(S,b,dt){hl=Math.max(0,hl-dt*6);hr=Math.max(0,hr-dt*6);const n=S.notes.find(n=>!n.j);hands(cy,amp,hl,hr,S.run&&n?n.h:'')}})},
// L11: clapping without a beat. Left, right, left, right, as fast as possible.
L11(){const cy=H/2-40,TIME=clk?1e9:12;let amp=1,hl=0,hr=0,n=0,left=TIME,go=false,over=false,nx='L',bad=0;
 return{down(x){if(over)return;const s=x<180?'L':'R';s==='L'?hl=1:hr=1;if(s!==nx){bad=.2;tone(200,150,.07,.2,'triangle');return}go=true;nx=s==='L'?'R':'L';n++;unit();amp=Math.max(0,1-n/55);clap();if(n%10===0){tick(n/10);burst(180,cy,12,'#FFD166','star',240)}},
 draw(dt){if(go&&!over&&(left-=dt)<=0){over=true;left=0;finish(n>=62?1:n>=36?.6:.3,n+' claps in '+TIME+' seconds')}bad-=dt;hl=Math.max(0,hl-dt*9);hr=Math.max(0,hr-dt*9);if(!over){c.fillStyle=bad>0?'#F2845C':'#FFE08A';c.fillRect(nx==='L'?0:180,0,180,H)}dash([[180,16],[180,cy-100]],L,5);dash([[180,cy+104],[180,H-16]],L,5);hands(cy,amp,hl,hr,over?'':nx);if(are()||sk().t){cook()||box(34,cy+264,292,30,12,'#FFF3D6',0);tip(sk().t||'Clap the arepa flat and round',180,cy+285,17)};for(const s of['L','R']){const q=s===nx&&!over,X=s==='L'?90:270;ell(X,cy+150,q?50:34,q?50:34,q?'#F46036':'#FFF3D6',5);text(s==='L'?'Left':'Right',X,cy+156,q?20:15,q?'#FFF3D6':L)}const t=go?String(Math.ceil(left)):'Tap left';if(!clk)box(130,cy-164,100,48,16,'#FFF3D6',4),text(t,180,cy-130,go?36:20,left<4?'#D62828':L);box(112,cy+212,136,42,14,'#FFF3D6',4);text(n+' claps',180,cy+241,22)}}},
// L5: a race down the edge, left and right in turns.
L5(){const cy=H/2-70,R=132,N=13,RD=3,ORD=[0,12,1,11,2,10,3,9,4,8,5,7,6],pt=i=>{if(sk().round){const q=i/N*TAU-Math.PI/2;return[180+Math.cos(q)*96,cy+80+Math.sin(q)*96]}const a=Math.PI-i/(N-1)*Math.PI;return[180+Math.cos(a)*R,cy+Math.sin(a)*R]};let k=0,r=0,t=0,run=false,wait=0,over=false,sl=0;
 return{S:{get at(){return wait?null:pt(ORD[k])}},down(x,y){if(wait||over)return;const p=pt(ORD[k]);if(Math.hypot(x-p[0],y-p[1])>36)return;run=true;const up=1+k/(N-1)*.8;smp('fold',.9,0,.8*up)||tone(500*up,900*up,.06,.25);buzz(10);burst(p[0],p[1],5,'#FFF3D6');if(++k===N){r++;unit();smp('plop',.9);burst(180,cy+50,18,'#FFD166','star',260);if(r===RD&&!clk){over=true;finish(byTime(t,15,25),RD+' empanadas in '+t.toFixed(1)+' seconds')}else wait=.4}},
 draw(dt){const K=sk(),C=K.c||['#F7CF8E','#EDB76A','#E8942B'];if(run&&!over&&!wait)t+=dt;if(wait){sl=(.4-wait)*900;if((wait-=dt)<=0){wait=0;k=0;sl=0}}c.save();c.translate(sl,0);c.beginPath();if(K.round)c.arc(180,cy+80,100,0,TAU);else c.arc(180,cy,R-8,0,Math.PI);c.closePath();c.fillStyle=C[0];c.fill();c.lineWidth=6;c.strokeStyle=L;c.lineJoin='round';c.stroke();if(K.round){const u=1-k/N;ell(180,cy+80,20+34*u,16+28*u,'#FFF3D6',4)}else for(let i=0;i<4;i++)ell(120+i*40,cy+40+(i%2)*26,9,6,C[1],0);for(let j=N-1;j>=0;j--){const i=ORD[j],p=pt(i);if(j<k&&K.round){ell(p[0],p[1],10,8,C[2],3)}else if(j<k){c.save();c.translate(p[0],p[1]);c.rotate(Math.PI-i/(N-1)*Math.PI+.6);box(-17,-10,34,20,10,C[2],4);c.restore()}else{const q=j===k?19:j===k+1?12:8;ell(p[0],p[1],q,q,j===k?'#FFD166':j===k+1?'#FFE599':'#FFF3D6',j===k?5:3)}}c.restore();sub(t.toFixed(1),180,cy-40,36);tip(K.t||(emp()?'Seal it so the cheese stays in':'Left, right, left, right, down to the middle'),180,cy+196,17);sub((K.noun||'Empanada')+' '+Math.min(RD,r+1)+' of '+RD,180,cy+220,14)}}},
// L6: hold the lime half and move it over the food. Where the juice lands the onion turns pink (the fish turns white). A lime has only so much juice.
L6(){const cy=H/2+104,RX=118,RY=90,N=4,FALL=92,fish=sk().into==='fish',RAW=fish?'#EFA092':'#EBD3E2',WET=fish?'#FFFBF2':'#E8358F',MAX=88;
 let k=0,x=180,y=cy-FALL-40,tx=x,ty=y,h=false,v=0,left=MAX,ps=[],drops=[],z=0,wait=0,slide=0,ok=0,sum=0,over=false,T0=0,after=0,soak=0,res=0,t=0,go=false;
 const load=()=>{const a0=rnd(0,TAU);ps=[[0,0],...Array.from({length:8},(_,i)=>[Math.cos(a0+i*TAU/8)*rnd(66,80),Math.sin(a0+i*TAU/8)*rnd(50,59)])].map(([a,b],i)=>({x:180+a,y:cy+b,w:0,r:rnd(0,TAU),u:0}));left=MAX;drops=[];after=0;soak=0;tx=180;ty=cy-FALL-40};load();
 const put=(a,b)=>{let dx=(a-180)/RX,dy=(b+FALL-cy)/RY;const r=Math.hypot(dx,dy);if(r>.92){dx*=.92/r;dy*=.92/r}tx=180+dx*RX;ty=cy+dy*RY-FALL};
 const end=()=>{const n=ps.filter(q=>q.w>=1).length;k++;res=n===9?1:n>=7?.6:.2;sum+=res;wait=.9;h=false;if(n===9){ok++;unit();pop(k*2+2);burst(180,cy,16,'#FFD166','star',250);say(fish?['All white!','Fresh!','Lovely!'][k%3]:['So pink!','Bright pink!','Lovely!'][k%3])}else{say(n>=7?'You missed a bit!':'Out of juice!');tone(210,140,.14,.22,'triangle')}buzz(12)};
 return{S:{get dry(){return ps.filter(q=>q.w<1).map(q=>[q.x,q.y-FALL])},get wait(){return wait>0||slide>.05},get left(){return left}},
 down(a,b){if(wait||over||slide>.3)return;go=true;h=true;put(a,b);smp('squeeze',.8,0,rnd(.92,1.06))},move(a,b){if(h)put(a,b)},up(){if(h)after=.22;h=false},
 draw(dt){T0+=dt;if(go&&!over)t+=dt;slide=Math.max(0,slide-dt*4);const e=Math.min(1,dt*20);x+=(tx-x)*e;y+=(ty-y)*e;after=Math.max(0,after-dt);v=clamp(v+(h&&left>0?dt*7:-dt*5),0,1);
  // It keeps dripping for a moment after you let go.
  if(!wait&&!over&&left>0&&(h&&v>.4||after>0)){z+=dt*(h?20:9);while(z>1&&left>0){z--;left--;drops.push({x:x+rnd(-13,13),y:y+12,v:330,to:y+FALL+rnd(-9,9)});if(left%3===0)noise(.05,1500,.12)}}
  drops=drops.filter(d=>{d.v+=1500*dt;d.y+=d.v*dt;if(d.y<d.to)return true;soak++;for(const q of ps){const D=Math.hypot((q.x-d.x),(q.y-d.to)*1.2);if(D<38&&q.w<1){q.w=Math.min(1,q.w+.34);if(q.w===1){q.u=1;tick(ps.filter(o=>o.w>=1).length)}}}if(bits.length<70)bits.push({x:d.x,y:d.to,vx:rnd(-50,50),vy:rnd(-90,-30),r:2.5,col:'#CFE58A',kind:'dot',t:.22});return false});
  if(!wait&&!over&&slide<.1){if(ps.every(q=>q.w>=1)||left<=0&&!drops.length)end()}
  if(wait&&(wait-=dt)<=0){wait=0;if(!clk&&k===N){over=true;finish(sum/N,ok+' of '+N+' bowls all juicy')}else{slide=1;load();x=tx;y=ty}}
  const ox=slide*380-(wait&&wait<.22?(1-wait/.22)*380:0);c.save();c.translate(ox,0);ell(180,cy+15,RX+36,RY+30,'rgba(74,27,12,.16)',0);ell(180,cy,RX+32,RY+29,'#7FB2D9',6);ell(180,cy,RX+12,RY+10,mix('#FFF9E8','#DDEB9A',clamp(soak/70,0,1)),5);
  if(h||after>0)ell(x,y+FALL,24,15,'rgba(74,27,12,.18)',0);
  for(const q of ps){q.u=Math.max(0,q.u-dt*3);const col=mix(RAW,WET,q.w),s=1+Math.sin(q.u*Math.PI)*.22;c.save();c.translate(q.x,q.y);c.rotate(q.r);c.scale(s,s);
   if(fish){box(-23,-16,46,32,11,col,5);for(const a of[-8,6])line([[a,-9],[a+5,0],[a,9]],mix(col,'#C97B6B',.35),2.5)}
   else for(const[r,w9,off]of[[21,11,0],[11,8,2]]){c.beginPath();c.arc(0,off,r,.4,Math.PI*1.55);c.lineCap='round';c.lineWidth=w9+6;c.strokeStyle=L;c.stroke();c.lineWidth=w9;c.strokeStyle=col;c.stroke();c.beginPath();c.arc(0,off,r+1.5,.9,Math.PI*1.2);c.lineWidth=2.2;c.strokeStyle='rgba(255,255,255,.6)';c.stroke()}
   c.restore()}
  for(const d of drops)drop(d.x,d.y,5,'#CFE58A');
  // The lime half, cut side down. It gets flatter the less juice is left.
  if(!wait&&!over){const f=left/MAX,sx=1-.2*v+(h?Math.sin(T0*40)*.02:0),sy=(.72+.28*f)*(1+.1*v);c.save();c.translate(x,y);c.scale(sx,sy);c.beginPath();c.arc(0,0,50,Math.PI,0);c.closePath();c.fillStyle='#5B8C3E';c.fill();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=L;c.stroke();line([[-31,-20],[-14,-37]],'rgba(255,255,255,.55)',7);for(const[a,b]of[[12,-34],[26,-20],[6,-20]])ell(a,b,2,2,'#3F6B2A',0);ell(0,2,50,17,'#EEF5D0',6);ell(0,2,39,11.5,mix('#E6EBC4','#B9DB62',f),0);for(let i=0;i<4;i++){const a=i*Math.PI/4+.2;line([[Math.cos(a)*38,2+Math.sin(a)*11],[-Math.cos(a)*38,2-Math.sin(a)*11]],'#F6FAE4',3)}c.restore()}
  c.restore();
  if(!wait){box(22,45,316,58,18,'#FFF9E8',5);icon9('lime',56,74,1);text('Squeeze lime over the',202,65,13);fit(fish?"fish until it's white":"onion until it's pink",202,90,23,236,'#9C2F0C')}
  c.save();bar(left/MAX,116,'#A8CF4A');c.restore();
  tip(wait?'Next lime!':h?'Move it over every piece':'Hold the lime to squeeze',180,H-50,16);sub('Lime '+Math.min(N,k+1)+' of '+N,180,H-6,14)}}},
// L7: short presses on the beat. While you press, everything shakes.
L7(){let g=0,sp=0;const fr=Array.from({length:7},(_,i)=>({a:i*.9,r:rnd(14,44),y:rnd(-30,40)})),brr=(at=0,v=1)=>motor(at,.2,v);return rhythm({guide:1,loop:8,ly:()=>H/2-150,hy:()=>H/2+216,help:sk().help||'Tap the dots, hold the pink bars',snd:brr,release(){hush('blend')},holding(){motor(0,.24,.9);shake=7;g=clamp(g+.02,0,1);buzz(20)},hit(n,S){tone(150,55,.12,.55);tone(note(n.b%4?4:2),note(n.b%4?4:2),.1,.13,'triangle');g=clamp(g+1/S.notes.length,0,1);shake=5;sp=20},
 // Every pattern comes twice, so the second time you know it.
 notes:lv=>{if(cook()){const q=[],used=[],P=[[[0],[4]],[[0],[2],[4]],[[0],[4],[6]],[[0],[2],[4,1.5]],[[0,1.5],[4],[6]],[[0,1.5],[4,1.5]],...(dish.double?[[[0],[2],[4],[6]],[[0],[3],[4],[6]]]:[])];let m;for(let j=0;4+j*4<=span()-1;j++){const b=4+j*4;if(j%2===0)m=j?songPick(P.slice(1),[b],used,1):P[0];for(const[i,len]of m)if(b+i/2+(len||0)<=span()-.8)q.push({b:b+i/2,k:len?'hold':'tap',len:len||0})}return q}
  if(false){const end=span()-1.2,q=[],W=dish.double?[4,5,4,2,5,6,5,3]:[2,3,2,1,3,4,3,1];for(let j=0,b=4;b<=end;b+=4,j++)chart([b],Math.min(3.75,end-b),W[j<8?j:4+j%4],dish.double?.21:.42).forEach(x=>{if(!q.length||(b+x-q.at(-1))*60/SONG.bpm>=(dish.double?.21:.42)-.001&&!(q.length>3&&b+x-q.at(-4)<=2))q.push(b+x)});return lengths(q,span()-.3)}
  const r=[],A=[[[0,1],[4,1]],[[0,1],[4],[6]],[[0],[2],[4,1]],[[0],[2],[3],[4,1]],[[0,1],[3],[4],[6]],[[0],[1],[2],[4],[5],[6]]],P=lv>1?[2,3,4,5]:lv?[1,2,3,4]:[0,1,2,3];P.forEach((p,k)=>{for(let j=0;j<2;j++)A[p].forEach(([i,len])=>r.push({b:4+(k*2+j)*4+i/2,k:len?'hold':'tap',len:len||0}))});return r},
 draw(S,b,dt){const K=sk(),LQ=K.liq||['#D7EBF2','#A8D08D'],FR=K.fruit||['#5B8C3E','#E4F2D3'];sp+=((S.held?22:0)-sp)*Math.min(1,dt*6);const x=180,y=H/2+10;box(x-58,y+84,116,62,14,'#F46036');ell(x,y+115,18,18,S.held||S.hit?'#FFD166':'#FFF3D6',4);c.beginPath();c.moveTo(x-72,y-92);c.lineTo(x+72,y-92);c.lineTo(x+48,y+84);c.lineTo(x-48,y+84);c.closePath();c.fillStyle='#EAF7FC';c.fill();c.save();c.clip();c.fillStyle=mix(LQ[0],LQ[1],g);c.fillRect(x-80,y-40-g*30,160,170);for(const q of fr){q.a+=dt*sp*.5;const s=(1-g*.75);ell(x+Math.cos(q.a)*q.r,y+20+q.y+Math.sin(q.a*1.3)*sp,14*s,14*s,FR[0],3);ell(x+Math.cos(q.a)*q.r,y+20+q.y+Math.sin(q.a*1.3)*sp,8*s,8*s,FR[1],0)}c.restore();line([[x-72,y-92],[x-48,y+84],[x+48,y+84],[x+72,y-92],[x-72,y-92]],L,6);box(x-64,y-110,128,20,8,'#4A3B76')}})},
// L12: one swipe per arrow, in four directions. The steel drum tune is played by the game itself.
L12(){const me=id,lv=levels[me]||0,spb=tempo(60/SPEED[lv]),P=PERF[lv]+.03,G=GOOD[lv]+.05,X=64,V=(W-X)/3.6/pace(),cy=H/2+50,BAR=[[2,0,2,0],[3,1,3,1],[2,0,3,1],[0,2,1,3]],ns=[];if(cook()){const k=pace(),used=[],P=[[[0],[2],[4],[6]],[[0],[2],[4],[6],[7]],[[0],[3],[4],[6]],[[0],[2],[4],[5],[6]],[[0],[3],[4],[7]],...(dish.double?[[[0],[2],[4]],[[0],[4],[6]],[[0],[3],[6]],[[0],[2],[6]]]:[])],D=[[0,2],[3,1],[0,2,3,1]],n=Math.ceil((span()-4)/4/k);let q;for(let j=0;j<n;j++){const b=4+j*4*k,d=D[Math.min(2,j>>1)];if(j%2===0)q=songPick(j?dish.double?P.slice(1):P:dish.double?P.slice(5):P.slice(0,1),[b],used);q.forEach(([i],m)=>{if(b+i/2*k<=span()-1.2)ns.push({b:b+i/2*k,d:d[m%d.length]})})}}else for(let i=0;i<32;i++)ns.push({b:4+i,d:BAR[Math.floor(i/8)][i%4]}); // 0 right, 1 down, 2 left, 3 up
 const END=cook()?1e9:ns.at(-1).b+1.6,C=clock(spb,END,0,null,pans);let p=null,fl=0,dir=0,perf=0,good=0,over=false,jt='',ja=0,fz=0;
 return{S:{beat:C.beat,at:C.at,notes:ns,get run(){return C.run}},down(a,b){p=[a,b]},move(a,q){if(!p)return;const dx=a-p[0],dy=q-p[1];if(Math.hypot(dx,dy)<30)return;p=null;dir=Math.abs(dx)>Math.abs(dy)?dx>0?0:2:dy>0?1:3;fl=1;rattle();if(!C.run||over)return;const b=C.beat();let n=null,m=G;for(const k of ns)if(!k.j){const e=Math.abs((b-k.b)*spb-lag);if(e<m){m=e;n=k}}if(!n)return;if(n.d!==dir){n.j=2;miss();jt='Other way!';ja=.5;tone(200,150,.08,.2,'triangle');return}learn((b-n.b)*spb);n.j=1;unit();const f=m<P;f?perf++:good++;jt=f?'Perfect!':'Good';ja=.5;fz=Math.min(1,fz+1.1/ns.length);burst(X,H/2-150,f?8:4,f?'#FFD166':'#FFF3D6',f?'star':'dot')},
 up(){p=null;if(!C.run&&!over&&live())C.start()},
 draw(dt){C.tick();ja-=dt;fl=Math.max(0,fl-dt*4);const b=C.beat(),ly=H/2-150;if(C.run&&live()){for(const n of ns)if(!n.j&&(b-n.b)*spb-lag>G){n.j=2;miss();jt='Missed';ja=.5}if(b>END&&!over){over=true;C.stop();rate(me,lv,ns.length,perf,good,0)}}
  box(8,ly-32,344,64,18,'#FFF3D6');c.save();c.beginPath();c.roundRect(11,ly-29,338,58,15);c.clip();c.fillStyle='#FFD166';c.fillRect(X-4,ly-29,8,58);for(const n of ns){const x=X+(n.b-b)*V;if(n.j||x>W+40||!C.run)continue;arrow(x,ly,n.d*Math.PI/2,.8)}c.restore();ell(X,ly,27,27,null,5);const o=Math.sin(fl*Math.PI)*70+Math.sin(fl*22)*fl*8;shaker(cy,[o,0,-o,0][dir],[0,o,0,-o][dir],fz);
  const k=count(b);text(k||(ja>0?jt:C.run||over?'':'Tap to start'),180,ly-48,k?38:22,jt==='Perfect!'&&!k?'#2F6B1E':'#9C2F0C');tip(sk().t||('One swipe per arrow, on the beat'),180,H/2+232,17);if(!mixed())text('Speed '+(lv+1)+' of 4',180,H/2+256,14)}}},
// L13: the same shaker with the scratching move. Any direction, no beat, the tune just plays along.
L13(){const cy=H/2-10,N=44,C=clock(tempo(.56),1e9,0,null,pans);let y=0,x=0,p=null,n=0,t=0,dir=null,ac0=0,over=false;
 return{down(a,b){p=[a,b,x,y]},move(a,b,dx,dy){if(!p)return;x=clamp(p[2]+a-p[0],-60,60);y=clamp(p[3]+b-p[1],-70,70);if(Math.abs(x)===60||Math.abs(y)===70)p=[a,b,x,y];if(over)return;const l=Math.hypot(dx,dy);if(l<1.5)return;const q=[dx/l,dy/l];if(!dir)dir=q;ac0+=l;if(q[0]*dir[0]+q[1]*dir[1]<-.2){if(ac0>28){n++;rattle();if(n%11===0){tick(n/11+2);say(['','Cold!','Colder!','Ice cold!'][n/11]||'')}if(n>=N){over=true;C.stop();burst(180,cy,24,'#fff','star',300);finish(byTime(t,11,18),'Ice cold in '+Math.round(t)+' seconds')}}ac0=0;dir=q}},
 up(){p=null;if(!C.run&&!over&&on())C.start()},
 draw(dt){C.tick();if(n&&!over)t+=dt;if(!p){y*=.02**dt;x*=.02**dt}const u=n/N;c.globalAlpha=u*.55;c.fillStyle='#BFE6F5';c.fillRect(0,0,W,H);c.globalAlpha=1;shaker(cy,x,y,u);text('Scratch the shaker up and down, like crazy',180,cy+206,16);bar(u,cy+222,'#3D8FB8')}}},
// L8: cut along the lines, in one zigzag or line by line. Every line remembers which parts the finger has passed, so nothing is ever forgotten:
// phones report the finger up to 240 times a second, a trail of a fixed number of points was already gone before a line was finished.
L8(){const cy=H/2-6,F=[[0,3],[-.4,3],[.4,4],[0,4]],NC=12,KIND=sk().kind||'fish',[LW,LH]={fish:[104,70],chicken:[98,74],berry:[66,72]}[KIND];let f=0,p=null,time=0,wait=0,ls=[],fly=0,combo=0,ct=0,go=false,over=false,inn=1,tr=[],T0=0;
 const cfg=()=>F[f%F.length],mk=()=>{const n=cfg()[1],sp=LH*2/n;ls=Array.from({length:n},(_,i)=>{const y=(i-(n-1)/2)*sp;return{y,h:LW*Math.sqrt(1-(y/(LH*1.28))**2)*.86,sp,c:Array(NC).fill(0),d:0}});fly=0};mk();
 const shape=()=>{c.beginPath();if(KIND==='berry'){c.moveTo(-LW-4,0);c.bezierCurveTo(-LW-2,-LH*1.25,LW*.35,-LH*1.1,LW+16,0);c.bezierCurveTo(LW*.35,LH*1.1,-LW-2,LH*1.25,-LW-4,0)}else if(KIND==='chicken'){c.moveTo(-LW,-6);c.bezierCurveTo(-LW,-LH*1.3,20,-LH*1.2,LW,-20);c.bezierCurveTo(LW+16,8,LW-10,LH*.9,10,LH);c.bezierCurveTo(-60,LH*1.1,-LW,LH*.7,-LW,-6)}else{c.moveTo(-LW-2,-10);c.bezierCurveTo(-LW,-LH*1.2,LW*.5,-LH*1.25,LW+4,-14);c.bezierCurveTo(LW+18,20,LW*.5,LH*1.15,-10,LH);c.bezierCurveTo(-LW*.8,LH,-LW-10,LH*.5,-LW-2,-10)}c.closePath()};
 // Drawn once per colour and then shown in bands: cutting the shape anew in every frame made phones stutter.
 const pics=[0,1].map(q=>{const K=sk(),C=K.c||['#D98A8A','#C97474','#F0B8B0'],k=document.createElement('canvas'),o=c;k.width=608;k.height=480;c=k.getContext('2d');c.scale(2,2);c.translate(152,120);
  shape();c.fillStyle=C[q?0:1];c.fill();c.save();c.clip();if(KIND==='berry'){for(let i=0;i<26;i++){const a=i*2.4,m=13*Math.sqrt(i);ell(Math.cos(a)*m,Math.sin(a)*m,2.6,4.2,C[2],0)}}else if(KIND==='chicken')for(let i=-4;i<5;i++)line([[i*26-10,-LH],[i*26+12,LH]],C[2],2.5);else for(let i=-4;i<5;i++)line(curve([i*30-26,-LH],[i*30+22,0],[i*30-26,LH],10),C[2],5);
  c.globalAlpha=.35;ell(-LW*.35,-LH*.62,LW*.4,9,'#FFFFFF',0);c.globalAlpha=1;c.restore();shape();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=L;c.stroke();
  if(KIND==='berry')for(const a of[-1,-.5,0,.5,1]){c.save();c.translate(-LW-2,0);c.rotate(Math.PI+a*.95);c.beginPath();c.moveTo(-14,-9);c.quadraticCurveTo(14,-12,28,0);c.quadraticCurveTo(14,12,-14,9);c.closePath();c.fillStyle='#5B9C3E';c.fill();c.lineWidth=4;c.strokeStyle=L;c.stroke();c.restore()}c=o;return k});
 const loc=(x,y)=>{const a=-cfg()[0],X=x-180,Y=y-cy;return[X*Math.cos(a)-Y*Math.sin(a),X*Math.sin(a)+Y*Math.cos(a)]};
 const cut=s=>{s.d=.01;combo=ct>0?combo+1:1;ct=1.1;slash();tick(Math.min(10,combo));const a=cfg()[0];for(const u of[-50,0,50])burst(180+Math.cos(a)*u-Math.sin(a)*s.y,cy+Math.sin(a)*u+Math.cos(a)*s.y,3,'#FFF3D6','puff');if(combo>2)say(combo+' in a row!');if(ls.every(q=>q.d)){wait=.5;p=null;unit();pop(3+f%8)}};
 // The whole way between two reports counts, and a slanted stroke counts for the line it leaves and the line it reaches.
 const pass=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6));for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;for(const s of ls){if(s.d||Math.abs(y-s.y)>Math.min(34,s.sp*.8))continue;const k=Math.floor((x+s.h)/(2*s.h)*NC);if(k>=0&&k<NC&&!s.c[k]){s.c[k]=1;if(k%3===0)noise(.03,2400,.12)}}}for(const s of ls)if(!s.d&&s.c.reduce((q,v)=>q+v,0)>=NC*.62)cut(s)};
 return{S:{get lines(){return ls},get ready(){return !wait&&inn<=0},get a(){return cfg()[0]},cy},
 down(x,y){go=true;p=[x,y];tr=[[x,y,T0]]},up(){p=null},move(x,y){if(!p||over)return;tr.push([x,y,T0]);if(!wait&&inn<.4)pass(loc(...p),loc(x,y));p=p&&[x,y]},
 draw(dt){const K=sk();T0+=dt;ct-=dt;inn=Math.max(0,inn-dt*4.5);if(go&&!over)time+=dt;ls.forEach(s=>{if(s.d)s.d=Math.min(1,s.d+dt*6)});if(wait){fly=Math.max(0,.36-wait);if((wait-=dt)<=0){wait=0;f++;if(!clk&&f===4){over=true;finish(byTime(time,9,16),'4 pieces in '+time.toFixed(1)+' seconds')}else{mk();inn=1}}}
  box(34,cy-128,292,256,26,'#B8643C',6);for(let i=0;i<4;i++)line([[54,cy-92+i*62],[306,cy-88+i*62]],'rgba(74,27,12,.16)',4);
  if(KIND==='berry')for(const[x,y]of[[78,cy+92],[278,cy-90]]){c.save();c.translate(x,y);c.rotate(x>180?2:.5);c.scale(.27,.27);c.drawImage(pics[1],-152,-120,304,240);c.restore()}
  if(!over){const n=ls.length;c.save();c.translate(180-inn*inn*330,cy);c.rotate(cfg()[0]);for(let i=0;i<=n;i++){const o=ls.reduce((q,s,k)=>q+(k<i?1:-1)*s.d*5,0),y0=i?ls[i-1].y:-119,y1=i<n?ls[i].y:119;c.drawImage(pics[i%2],0,(y0+120)*2,608,(y1-y0)*2,-152+fly*fly*2600*(i%2?1:-1),y0+o,304,y1-y0)}
   if(!fly)for(const s of ls){if(s.d){line([[-s.h-8,s.y],[s.h+8,s.y]],L,6);continue}line([[-s.h,s.y],[s.h,s.y]],'rgba(74,27,12,.75)',12);dash([[-s.h,s.y],[s.h,s.y]],'#FFF9E8',6);const w=2*s.h/NC;for(let k=0;k<NC;k++)if(s.c[k])line([[-s.h+w*k,s.y],[-s.h+w*(k+1),s.y]],'#FFD166',9)}c.restore();
   if(!go){const u=(T0*.7)%1,s=ls[0],X=-s.h+2*s.h*u;ell(180+X,cy+s.y,15,15,'rgba(255,255,255,.85)',4)}}
  tr=tr.filter(q=>T0-q[2]<.16);if(tr.length>1)line(tr,'rgba(255,255,255,.8)',7);
  tip(go?'Zigzag or line by line':'Run your finger over the lines',180,cy+160,17)}}},
// L9: the skyscraper game from old phones, with food. A crane swings the next piece on the beat of the song; the tower sways, more with every
// piece and with every crooked one, a hit in the middle calms it. It grows out of the picture, so the view moves up with it.
// On a spit (rod) the tip spears the piece, so nothing sways or falls, only misses.
L9(){const rod=()=>sk().rod,N=8,by=H-(rod()?104:92),SC=rod()?1.12:1.5,PH=rod()?22:30,HALF=rod()?33:45,MID=rod()?15:14,A=rod()?92:104,K=['banana','berry','granola','blue'];let st=[],n=0,f=null,off=[],T0=0,ph=0,ins=0,amp=0,sq=0,hang=.2,done=0,over=false,sum=0,towers=0,lid=0,inn=0,cam=0,best=0,row=0,hi=0,knock=0;
 const SHOW=5,top=()=>st.length*PH-cam,topY=()=>by-20-(rod()?st.length*PH:top()),tipY=by-20-N*PH-34,hangY=()=>rod()?tipY-74:130,
 // One pass over the middle takes 1, 2 or 4 beats, whatever is closest to a second.
 spb=60/SONG.bpm,P=[.5,1,2,4].find(m=>m*spb>=.78)||4,swing=()=>Math.sin(Math.PI*(cook()?beatOf(dish.time)/P:T0/(P*spb))),sx=()=>180+A*swing(),
 // How far piece number i stands to the side right now: the higher, the more.
 // From the fourth piece on the lower ones calm down more and more, but never stand quite still. The top always swings in full.
 lean=i=>{if(rod()||!st.length)return 0;const u=i/Math.max(4,st.length),more=Math.max(0,st.length-3),low=.15*Math.min(1,more/2);return Math.sin(ph)*amp*(low*u+(1-low)*Math.pow(u,1.4+Math.min(2.2,more*.45)))};
 const piece=(x,y,k,r=0,sy=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(SC*(2-sy),SC*sy);const K9=sk();if(K9.items){const[col,kind]=K9.items[k%K9.items.length];if(kind==='disc'){ell(0,0,31,11,col,4);ell(0,-1,15,4,'rgba(255,255,255,.5)',0)}else if(kind==='cookie'){box(-31,-10,62,20,9,col,4);for(const a of[-17,0,17])ell(a,0,2.4,2.4,'#B8863C',0)}else if(kind==='balls'){for(let i=-1;i<2;i++)ell(i*19,0,11,11,col,4)}else if(kind==='leaf'){blob(0,0,13,.8,k,col,4)}else{box(-30,-10,60,20,7,col,4)}c.restore();return}const q=are()?['chicken','avocado','chicken','mayo'][k%4]:K[k%4];if(q==='chicken'){box(-30,-10,60,20,9,'#F2D3A0',4);for(let i=-1;i<2;i++)line([[i*15-6,-4],[i*15+6,4]],'#C98B4A',3)}else if(q==='avocado'){ell(0,0,32,11,'#8CC06A',4);ell(2,-1,22,6,'#E4F2B0',0)}else if(q==='mayo'){ell(0,0,30,10,'#FFF9E8',4);ell(-8,-3,9,3,'#FFFFFF',0)}else if(q==='banana'){ell(0,0,32,11,'#FFE08A',4);ell(0,-1,16,4,'#FFF3D6',0)}else if(q==='berry'){box(-28,-10,56,21,10,'#E5484D',4);for(let i=0;i<5;i++)ell(-18+i*9,i%2?3:-3,2,2,'#FFD166',0)}else if(q==='granola'){box(-32,-10,64,20,5,'#D9A765',4);for(let i=0;i<5;i++)ell(-22+i*11,i%2?3:-3,4,3,'#8A4B2F',0)}else{for(let i=-1;i<2;i++)ell(i*19,0,11,11,'#5B3A7A',4)}c.restore()};
 const fall=(q,x,y,dir,k=0)=>off.push({x,y,k:q.k,s:dir,v:-60-k*25,r:0});
 const land=()=>{const px=!rod()&&st.length?st[st.length-1].x:0,x=f.x-180-lean(st.length),d=x-px,mid=Math.abs(d)<=MID;
  if(Math.abs(d)>HALF){fall(f,f.x,f.y,Math.sign(d));say('Missed!');noise(.12,500,.3);miss();row=0;ins=Math.min(1,ins+.15);f=null;hang=.2;return}
  // A hit in the middle snaps into place.
  st.push({x:mid?px:x,k:f.k});n++;f=null;hang=.1;sq=1;unit();sum+=mid?2:1;stomp(.55);best=Math.max(best,st.length);
  if(mid){row++;unit();ins=Math.max(0,ins-.3);tick(Math.min(10,2+row));say(row>2?row+' perfect!':['Perfect!','Right in the middle!','Yes!'][n%3]);burst(180+px+lean(st.length),topY()+PH*.5,10,'#FFD166','star')}else{row=0;tick(1);ins=Math.min(1,ins+Math.abs(d)/HALF*.42);knock=Math.sign(d)*.9;if(Math.abs(d)>HALF*.7)say('Wobbly!')}
  // What hangs over the edge too far tips off, together with everything on it.
  if(!rod())for(let j=st.length-2;j>=0;j--){const up=st.slice(j+1),m=up.reduce((t,q)=>t+q.x,0)/up.length-st[j].x;if(Math.abs(m)>HALF){const y0=by-20-(j+1)*PH+cam;up.forEach((q,i)=>fall(q,180+q.x+lean(j+1+i),y0-i*PH,Math.sign(m),i));st.length=j+1;ins=.35;row=0;say('Timber!');noise(.2,400,.4);buzz(30);hang=.45;break}}
  if(rod()&&st.length===N){done=.001;towers++;pop(9)}};
 return{S:{get free(){return !f&&!done&&hang<=0},get x(){return sx()},get aim(){return 180+(rod()||!st.length?0:st[st.length-1].x+lean(st.length))},get size(){return st.length},get towers(){return towers},get best(){return best},get amp(){return amp}},up(){},
 down(){if(f||done||over||hang>0)return;f={x:sx(),y:hangY(),v:60,k:n,stuck:false};noise(.05,900,.2)},
 draw(dt){const K=sk();T0+=dt;hang=Math.max(0,hang-dt);sq=Math.max(0,sq-dt*5);knock*=.02**dt;ph+=dt*(2.1+ins*.9);amp+=((st.length<2?0:Math.min(66,4+st.length*2.6+ins*(16+st.length*2.2)))-amp)*Math.min(1,dt*3);cam+=(Math.max(0,st.length-SHOW)*PH-cam)*Math.min(1,dt*6);if(rod())cam=0;
  if(f){if(f.stuck){f.y+=760*dt;f.x+=(180+f.d-f.x)*Math.min(1,dt*20)}else{f.v+=2600*dt;f.y+=f.v*dt}
   if(rod()&&!f.stuck&&f.y>=tipY){const d=f.x-180;if(Math.abs(d)>HALF){fall(f,f.x,f.y,Math.sign(d));say('Missed!');noise(.12,500,.3);miss();f=null;hang=.25}else{f.stuck=true;f.d=Math.abs(d)<=MID?0:d;f.y=tipY;noise(.06,2600,.35);burst(180,tipY,5,K.items[f.k%K.items.length][0])}}
   if(f&&f.y>=topY())land()}
  if(!clk&&!rod()&&n>=14&&!over){over=true;finish(sum>=24?1:sum>=18?.6:.3,best+' pieces high')}
  // A full spit gets its pineapple, slides away, and the next one comes in.
  let dx=0;if(done){done+=dt;lid=clamp((done-.1)*4,0,1);if(done>.75)dx=-Math.pow((done-.75)/.3,2)*330;if(!clk&&done>.9&&!over){over=true;finish(sum>=13?1:sum>=9?.6:.3,sum+' of '+N*2+' points')}if(clk&&done>1.05){done=0;lid=0;st=[];hang=.2;inn=1}if(over){dx=0}}
  inn=Math.max(0,inn-dt*4);if(inn)dx=inn*inn*330;
  off=off.filter(o=>(o.v+=1100*dt,o.y+=o.v*dt,o.x+=o.s*120*dt,o.r+=o.s*5*dt,o.y<H+40));
  // Height marks at the side, so you see the tower grow.
  if(!rod())for(let i=Math.floor(cam/PH);i<cam/PH+10;i++)if(i>0&&i%5===0){const y=by-20-i*PH+PH/2+cam;dash([[14,y],[70,y]],'rgba(74,27,12,.35)',4);text(String(i),34,y-7,17,'rgba(74,27,12,.55)')}
  c.save();c.translate(dx,rod()?0:cam);if(rod()||cam<150){
  if(are()){ell(180,by+26,140,26,'#FFF9E8',5);corn(180,by+8,104,30)}else if(K.vessel){const[body,inside]=K.vessel;ell(180,by+62,96,12,'rgba(74,27,12,.16)',0);ell(180,by-6,122,26,inside,6);c.beginPath();c.moveTo(58,by-4);c.bezierCurveTo(66,by+46,112,by+62,180,by+62);c.bezierCurveTo(248,by+62,294,by+46,302,by-4);c.quadraticCurveTo(180,by+44,58,by-4);c.closePath();c.fillStyle=body;c.fill();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=L;c.stroke();line([[86,by+26],[108,by+44]],'rgba(255,255,255,.45)',7)}else if(K.base){ell(180,by+22,136,30,'#8EC5E8',6);ell(180,by+16,118,23,K.base,4)}else{ell(180,by+22,136,30,'#8EC5E8',6);ell(180,by+16,118,23,'#FFF9E8',4)}}
  const spit=(y0,y1)=>{line([[180,y0],[180,y1]],L,14);line([[180,y0],[180,y1]],'#D9D4CF',7)};
  if(K.rod){spit(by+6,tipY+14);c.beginPath();c.moveTo(172,tipY+16);c.lineTo(180,tipY-8);c.lineTo(188,tipY+16);c.closePath();c.fillStyle='#D9D4CF';c.fill();c.lineWidth=4;c.strokeStyle=L;c.stroke()}
  st.forEach((q,i)=>{const y=by-20-i*PH+(K.vessel||rod()?0:8*Math.max(0,1-i));if(!rod()&&y+cam>H+40)return;piece(180+q.x+lean(i+1),y,q.k,K.rod?0:Math.sin(ph)*amp*.0032*Math.min(1,(i+1)/4)+(i===st.length-1?knock*.12:0),1-sq*.28*Math.max(0,1-(st.length-1-i)*.3))});
  if(lid&&K.lid==='pineapple'){const y=topY()+6-(1-lid)*150;ell(180,y-12,30,25,'#FFD166',5);for(const[a,b]of[[-10,-18],[8,-20],[-2,-6],[14,-6],[-16,-6]])ell(180+a,y+b,2.5,2.5,'#B8722C',0);for(const a of[-1,0,1])line([[180,y-34],[180+a*13,y-54+Math.abs(a)*6]],L,10),line([[180,y-34],[180+a*13,y-54+Math.abs(a)*6]],'#5B8C3E',5)}
  c.restore();off.forEach(o=>piece(o.x,o.y,o.k,o.r));
  if(!done&&!over){const y=hangY(),x=sx(),aim=180+(K.rod||!st.length?0:st[st.length-1].x+lean(st.length));
   if(!inn)dash([[aim,y+(rod()?20:34)],[aim,(K.rod?tipY-12:topY()+4)]],'#FFF3D6',5);
   if(rod()){if(!f&&hang<=0){line([[x,y-46],[x,y-12]],L,4);ell(x,y-48,7,7,'#FFF3D6',4);piece(x,y,n)}}
   else{const px=180+(x-180)*.25;line([[60,54],[300,54]],L,7);box(px-26,52,52,18,7,'#FFD166',4);if(!f&&hang<=0){line([[px,70],[x,y-22]],L,4);ell(x,y-20,7,7,'#D9D4CF',4);piece(x,y,n,-swing()*.16)}else line([[px,70],[px+(x-px)*.5,92]],L,4)}}
  if(f)piece(f.x,f.y,f.k);
  if(K.rod&&f&&f.stuck){spit(tipY+14,Math.max(tipY+15,f.y-12))}
  tip(!n?(K.t||(are()?'Tap to drop the filling on the arepa':'Tap to drop it in the middle')):rod()?'Middle = double points  ·  '+Math.min(N,st.length+(done?0:1))+' of '+N:st.length+' high  ·  the middle calms the wobble',180,H-16,17)}}},
// L10: three snaps per shrimp, in the direction of the arrows. In a dish the shrimps keep coming until the time is up; stopping after five showed a bare one with nothing to do.
L10(){const N=5,cy=H/2-20,PT=[{x:88,y:cy+34,dx:-1,dy:0,n:'head'},{x:180,y:cy-88,dx:0,dy:-1,n:'shell'},{x:272,y:cy+40,dx:1,dy:0,n:'tail'}];let k=0,off=[0,0,0],s=null,time=0,fl=[],wait=0,inn=0;
 const arc=(a,b,r,w,col)=>{c.beginPath();c.arc(180,cy+30,r,a,b);c.lineCap='butt';c.lineWidth=w+9;c.strokeStyle=L;c.stroke();c.beginPath();c.arc(180,cy+30,r,a+.03,b-.03);c.lineWidth=w;c.strokeStyle=col;c.stroke()};
 // The direction alone decides which part comes off, wherever the finger starts; one long wipe can take all three.
 return{S:{off:()=>off,get wait(){return wait}},down(x,y){s=[x,y]},up(){s=null},move(x,y){if(!s||wait)return;const dx=x-s[0],dy=y-s[1];if(Math.hypot(dx,dy)<18)return;s=[x,y];const i=Math.abs(dy)>Math.abs(dx)?dy<0?1:-1:dx<0?0:2;if(i<0||off[i])return;const p=PT[i];off[i]=1;fl.push({x:p.x,y:p.y,vx:p.dx*340+rnd(-40,40),vy:p.dy*300-120,r:0,i});whoop();buzz(14);burst(p.x,p.y,6,'#FFF3D6');if(off.every(Boolean)){wait=.32;pop(5+k);say('Clean!')}},
 draw(dt){if((off.some(Boolean)||k)&&k<N)time+=dt;inn=Math.min(1,inn+dt*5);if(wait&&(wait-=dt)<=0){wait=0;k++;unit();off=[0,0,0];inn=0;if(k===N&&!clk){wait=99;off=[1,1,1];finish(byTime(time,11,19),N+' shrimps in '+Math.round(time)+' seconds')}}ell(180,cy+40,170,124,'#8EC5E8',6);ell(180,cy+40,150,106,'#D7EBF2',3);c.save();c.translate((1-inn)*320,0);const P9=sk().c||['#F7A58B','#E5806A','#9DB4C0','#7F99A8'];arc(Math.PI*1.02,Math.PI*1.98,86,44,P9[0]);for(let i=0;i<5;i++){const a=Math.PI*(1.18+i*.16);line([[180+Math.cos(a)*66,cy+30+Math.sin(a)*66],[180+Math.cos(a)*106,cy+30+Math.sin(a)*106]],P9[1],3)}
  const part=i=>{if(i===1){arc(Math.PI*1.16,Math.PI*1.84,92,52,P9[2]);for(let j=0;j<4;j++){const a=Math.PI*(1.29+j*.14);line([[180+Math.cos(a)*68,cy+30+Math.sin(a)*68],[180+Math.cos(a)*116,cy+30+Math.sin(a)*116]],L,3)}}else if(i===0){line([[70,cy+22],[30,cy-10]],L,4);line([[74,cy+16],[46,cy-26]],L,4);ell(92,cy+36,32,28,P9[3]);ell(80,cy+28,5,5,L,0)}else{for(const q of[-.5,.1,.7])c.save(),c.translate(266,cy+36),c.rotate(q),box(0,-9,44,18,9,P9[3],4),c.restore()}};for(const i of[1,0,2])if(!off[i])part(i);
  PT.forEach((p,i)=>{if(off[i])return;const u=10+Math.sin(time*6+last/200)*5,x=p.x+p.dx*(44+u),y=p.y+p.dy*(30+u),a=Math.atan2(p.dy,p.dx);c.save();c.translate(x,y);c.rotate(a);line([[-14,0],[14,0]],L,12);line([[4,-11],[16,0],[4,11]],L,12);line([[-14,0],[14,0]],'#FFD166',6);line([[4,-11],[16,0],[4,11]],'#FFD166',6);c.restore()});c.restore();fl=fl.filter(q=>(q.vy+=900*dt,q.x+=q.vx*dt,q.y+=q.vy*dt,q.r+=8*dt,q.y<H+60));for(const q of fl){c.save();c.translate(q.x,q.y);c.rotate(q.r);box(-24,-13,48,26,12,(sk().c||[0,0,'#9DB4C0'])[2],4);c.restore()}
  tip(sk().t||('Swipe off head, shell and tail'),180,cy+206,18);sub('Shrimp '+Math.min(N,k+1)+' of '+N,180,cy+230,14)}}}};
// ---- Round 13: the new techniques from the recipe book (W1-W13). ----
// Kneading: push the dough up, it folds back.
Object.assign(T,{
// Kneading: push the dough the way the arrow points: up, down, left or right.
W1(){const cy=H/2-10,N=12,DR=[[0,-1],[0,1],[-1,0],[1,0]];let n=0,s=null,f=0,t=0,over=false,d=0,fx=0,fy=-1;
 const pick=()=>{let q;do q=Math.floor(rnd(0,4));while(q===d&&Math.random()<.7);d=q};d=0;
 return{S:{get dir(){return f>0?null:DR[d]}},down(x,y){s=[x,y]},up(){s=null},move(x,y){if(!s||over||f>0)return;const mx=x-s[0],my=y-s[1],l=Math.hypot(mx,my);if(l<55)return;s=null;if((mx*DR[d][0]+my*DR[d][1])/l<.8){say('Other way!');tone(200,140,.09,.2,'triangle');return}f=1;fx=DR[d][0];fy=DR[d][1];n++;unit();pat();buzz(14);if(n%4===0){tick(n/2);say(['Stretchy!','Smooth!','Silky!'][n/4-1]||'')}if(n===N&&clk)n=0;if(n===N){over=true;finish(byTime(t,12,20),N+' kneads in '+Math.round(t)+' seconds')}else pick()},
 draw(dt){const K=sk();if(n&&!over)t+=dt;f=Math.max(0,f-dt*3.2);const u=n/N,push=f>.5?(1-f)*2:f*2,ox=fx*push*40,oy=fy*push*40;box(14,cy-150,332,300,26,'#B8643C',6);for(let i=0;i<14;i++)ell(40+(i*83)%280,cy-120+(i*59)%240,7,4,'#FFF3D6',0);
  blob(180+ox,cy+12+oy,92,(1-u)*.9+.08,n*.7+2,K.c?K.c[0]:are()?'#D9A23C':'#D9A765');blob(180+ox*1.3,cy+oy*1.3,88-push*10,(1-u)*.9+.08,n*.7+2,K.c?K.c[1]:are()?'#FFE08A':'#FBE3B5');if(are()&&u<.9)for(const[x,y]of[[-34,-22],[30,-8],[-6,30],[26,36]]){const z=1-u/.9;ell(180+ox*1.3+x,cy+oy*1.3+y,11*z,14*z,'#8EC5E8',3)}if(emp()&&u<.9)for(const[x,y]of[[-34,-22],[30,-8],[-6,30],[26,36]]){const z=24*(1-u/.9);box(180+ox*1.3+x-z/2,cy+oy*1.3+y-z/2,z,z,5,'#FFD166',3)}
  if(K.bit&&u<.9)for(const[x,y]of[[-34,-22],[30,-8],[-6,30],[26,36]]){const z=1-u/.9;ell(180+ox*1.3+x,cy+oy*1.3+y,12*z,12*z,K.bit,3)}if(!over){const a=Math.sin(t*5+n)*8,D=DR[d];arrow(180-D[0]*(128-a),cy-D[1]*(128-a),Math.atan2(D[1],D[0]),1.2)}tip(K.t||(emp()?'Knead the butter into the dough':are()?'Knead the water into the corn flour':'Push the dough the way the arrow points'),180,cy+188,K.t||emp()||are()?18:17);bar(u,cy+204)}}},
// Flip it: the bar races up and you swipe up while it is green. It turns green on a beat of the song, but nobody knows which one:
// it goes straight up, stops halfway, or pretends and drops back. Four flips and the piece is golden, then the next one lands in the pan.
W2(){const cy=H/2+34,PX=148,N=4,OK=.2,NEAR=.3,LATE=.5,TOP=1.4,BX=322,BT=cy-196,BH=292;let k=0,u=0,T=9,kind=0,low=null,fly=0,sum=0,over=false,side=0,lv=[0,0],inn=1,out=0,z=0,smoke=[],kick5=0,row=0,done=0,T0=0,last5=-1,turn5=0;
 const oil=simmer('fryF'),MEAT=()=>sk().shape==='meat',tempo=clamp(SONG.bpm/100,.95,1.2);
 // When does it turn green? A random wait, then the next half beat of the song.
 const plan=(first)=>{u=0;const w=(first?.9:rnd(.55,1.45))/tempo;T=cook()?beatTime(Math.ceil(beatOf(dish.time+w)*2)/2)-dish.time:w;let q;do q=Math.floor(rnd(0,3));while(q===last5&&Math.random()<.6);kind=T<.72?0:q;last5=q};
 // The height of the bar: any way it likes up to just below the green, then always the same speed, so the green is fair.
 const level=()=>{const a=T-NEAR;if(u>=a)return 1+(u-T)*.8;const v=clamp(u/a,0,1),e=1-NEAR*.8;if(kind===1)return e*(v<.3?v/.3*.5:v<.72?.5+Math.sin(v*60)*.012:.5+(v-.72)/.28*.5);if(kind===2)return e*(v<.42?v/.42*.88:v<.62?.88-(v-.42)/.2*.6:.28+(v-.62)/.38*.72);return e*v};
 const flip=burn=>{const d=u-T,g=!burn&&Math.abs(d)<=OK,n=!burn&&!g&&Math.abs(d)<=NEAR;sum+=g?1:n?.6:.1;lv[side]=burn?1.7:Math.min(1,lv[side]+(g?.55:n?.4:d<0?.12:.9));if(d>NEAR&&!burn)lv[side]=1.35;
  if(g||n)unit();else miss();row=g?row+1:0;say(burn?'Burned!':g?(row>2?row+' in a row!':'Perfect!'):n?'Almost!':d<0?'Too early!':'Too late!');
  if(g){pop(2+row%7);burst(PX,cy-40,10,'#FFD166','star')}else if(!n)tone(210,150,.1,.2,'triangle');if(burn){noise(.3,500,.35);for(let i=0;i<8;i++)smoke.push({x:PX+rnd(-60,60),y:cy-10,u:0,r:rnd(12,20)})}
  fly=.001;kick5=1;turn5=MEAT()?1:0;noise(.09,1100,.25);buzz(16)};
 plan(true);
 return{S:{get dt(){return u-T},get busy(){return !!fly||!!out||inn>0},get kind(){return kind}},off(){oil.stop()},down(x,y){low=y},up(){low=null},
 move(x,y){if(over)return;if(low===null)low=y;low=Math.max(low,y);if(low-y>34&&!fly&&!out&&inn<=0){low=y;flip(false)}},
 draw(dt){const K=sk();T0+=dt;const free=!fly&&!out&&inn<=0&&!over;oil.set(over?0:free?1.1:.7);kick5=Math.max(0,kick5-dt*4);
  if(inn>0){inn=Math.max(0,inn-dt*3.6);u+=dt;if(!inn&&!MEAT()){smp('plop',.45,0,1.1);noise(.45,5200,.4);kick5=.4}}
  else if(fly){fly+=dt*2.5;if(fly>=1){fly=0;side=1-side;k++;kick5=.5;smp('plop',.5,0,1.2);noise(.45,5200,.4); /* it sizzles where it lands */if(k%N===0){done++;out=.001;say(Math.max(...lv)>1.2?'Next one!':'Golden!');pop(9);if(!clk){over=true;finish(sum/N,'Golden score '+Math.round(sum/N*100)+'%')}}else plan()}}
  else if(out&&!over){out+=dt*2.6;if(out>=1){out=0;lv=[0,0];side=0;inn=1;plan()}}
  else if(free){u+=dt;if(u-T>LATE)flip(true)}
  const q=free||inn>0?clamp(level(),0,TOP):0,green=free&&Math.abs(u-T)<=OK,hot=free?clamp((q-1.16)/.24,0,1):0;
  if(free&&Math.random()<dt*(3+q*7+hot*30)&&smoke.length<30)smoke.push({x:PX+rnd(-70,70),y:cy-10,u:0,r:rnd(6,11)+hot*8});
  const jolt=Math.sin(kick5*Math.PI)*12,raw=K.raw||(are()?'#FFE9A8':'#FBE3B5'),dn=K.done||(are()?'#D98A2B':'#E8942B'),
   col=l=>l<=1?mix(raw,dn,clamp(l,0,1)):mix(dn,'#3A1A10',clamp((l-1)/.7,0,1));
  const flame=(x,y,h,w)=>{const a=Math.sin(T0*13+x)*4;for(const[f,m]of[['#F46036',1],['#FFD166',.55]]){c.beginPath();c.moveTo(x-w*m,y);c.quadraticCurveTo(x-w*m,y-h*m*.6,x+a*m,y-h*m);c.quadraticCurveTo(x+w*m,y-h*m*.6,x+w*m,y);c.closePath();c.fillStyle=f;c.fill();if(m===1){c.lineWidth=4;c.strokeStyle=L;c.stroke()}}};
  // Four dots: the flips this piece needs.
  for(let i=0;i<N;i++)ell(PX-45+i*30,cy-232,9,9,i<(k%N||(out?N:0))?'#FFD166':'#E9CFA0',4);
  if(MEAT()){ // The spit stands in front of the fire; a swipe spins it to the raw side.
   box(4,cy-170,54,270,16,'#6B4430',6);c.save();c.translate(54,cy+84);c.rotate(Math.PI/2);for(let i=0;i<5;i++)flame(-228+i*50,0,-(34+Math.sin(T0*8+i*2)*7),20);c.restore();
   const a=fly?fly*3*Math.PI:0,w=Math.cos(a),s5=w>=0?side:1-side,sw=Math.max(.35,Math.abs(w));line([[PX+16,cy-186],[PX+16,cy+112]],L,16);line([[PX+16,cy-186],[PX+16,cy+112]],'#D9D4CF',8);ell(PX+16,cy+116,74,18,'#D9D4CF',6);
   c.save();c.translate(PX+16+(out?out*out*260:0)+inn*inn*260,cy-30);for(let i=0;i<7;i++){const W5=(80-i*7.5)*(i%2?1:.94),y=-94+i*29,g=ctx=>ctx;box(-W5*(.55+.45*sw),y,W5*2*(.55+.45*sw),31,13,col(clamp(lv[s5]+(i%2?.06:-.06),0,1.7)),5);line([[-W5*.4*sw+w*14,y+9],[W5*.25*sw+w*14,y+7]],'rgba(255,240,220,.55)',5)}c.restore()}
  else{
   // Fire under a pan with its handle towards you.
   for(const[x,h]of[[-104,40],[-70,54],[70,54],[104,40]])flame(PX+x,cy+(Math.abs(x)>90?92:108),h+Math.sin(T0*9+x)*6,18);
   c.save();c.translate(0,jolt*.6);c.beginPath();c.moveTo(PX-17,cy+60);c.lineTo(PX+17,cy+60);c.lineTo(PX+25,H-44);c.quadraticCurveTo(PX,H-26,PX-25,H-44);c.closePath();c.fillStyle='#8A4B2F';c.fill();c.lineWidth=6;c.strokeStyle=L;c.stroke();ell(PX,H-56,7,7,L,0);
   ell(PX,cy+16,134,82,'#2A1B45',6);ell(PX,cy,134,82,'#4A3B76',6);if(green){ell(PX,cy,126,75,'#8CC06A',0)}ell(PX,cy+2,114,66,'#33244F',3);
   if(K.oil||emp()){ell(PX,cy+5,104,58,'#F2B134',0);ell(PX-30,cy-18,34,10,'rgba(255,255,255,.35)',0)}
   if(free||inn>0)for(let i=0;i<13;i++){const a=i*.483+.2,w=(T0*(1.6+q)+i*.37)%1,R=.86+(i%2)*.1;c.globalAlpha=1-w;ell(PX+Math.cos(a)*92*R,cy+5+Math.sin(a)*50*R,2+w*6*(.6+q*.6),2+w*5*(.6+q*.6),'#FFF0B8',2)}c.globalAlpha=1;
   const up=fly?Math.sin(fly*Math.PI)*205:0,a=fly?fly*3*Math.PI:0,w=Math.cos(a),s5=w>=0?side:1-side,sq=Math.max(.16,Math.abs(w)),wob=free?Math.sin(T0*34)*hot*2.5:0,
    X=PX+wob+(out?out*out*280:0),Y=cy-6-up-inn*inn*330-(out?Math.sin(out*2.4)*90:0),top=col(lv[s5]),bot=col(lv[1-s5]);
   if(!out)ell(PX,cy+16,84*(1-up/420)*(1-inn*.5),34*(1-up/420)*(1-inn*.5),'rgba(74,27,12,.3)',0);
   c.save();c.translate(X,Y);if(fly)c.rotate(Math.sin(fly*Math.PI*2)*.22);
   if(emp()){moon(0,24,84,top,clamp(lv[s5],0,1),sq)}
   else if(K.shape==='ball'){for(const[x,y,r]of[[-46,8,34],[46,8,34],[0,-14,35]]){const yy=y-(fly?Math.sin(fly*Math.PI)*(x?x*.35:26):0);ell(x,yy,r,r*.95,top,5);c.save();c.beginPath();c.ellipse(x,yy,r-3,r-4,0,0,TAU);c.clip();ell(x,yy+r*.9,r*1.1,r*.7,bot,0);for(let i=0;i<4;i++){const b=i*1.7+x*.1+a;ell(x+Math.cos(b)*r*.55,yy+Math.sin(b)*r*.5,3.5,3,i%2?'rgba(255,249,232,.85)':'rgba(74,27,12,.35)',0)}c.restore();ell(x-r*.35,yy-r*.42,r*.26,r*.15,'rgba(255,255,255,.65)',0);ell(x,yy,r,r*.95,null,5)}}
   else if(are()){const h=46*sq;ell(0,13,84,h,mix(bot,'#8A4B2F',.25),6);ell(0,0,84,h,top,6);if(lv[s5]>.3){c.globalAlpha=clamp(lv[s5],0,1);for(const[x,y,r]of[[-38,-12,10],[-6,14,12],[34,-8,11],[8,-22,8],[44,14,7],[-30,16,7]])ell(x,y*sq,r,r*.6*sq,'#8A4B2F',0);c.globalAlpha=1}ell(-34,-24*sq,22,6*sq,'rgba(255,255,255,.45)',0)}
   else if(K.shape==='strips'){for(let i=0;i<7;i++){c.save();c.translate(-54+i*18,(i%2?-10:10)-(i%3)*up*.12);c.rotate(i*.9+a);box(-22,-7,44,14,6,i%3===1?'#C9478A':i%3===2?'#E5484D':top,4);c.restore()}}
   else{const h=52*sq;ell(0,6,92,h,mix(bot,'#8A4B2F',.25),5);ell(0,0,92,h,top,5);if(lv[s5]>.2){c.globalAlpha=clamp(lv[s5],0,1)*.8;for(let i=0;i<9;i++){const b=i*2.4,r=.25+(i%4)*.18;ell(Math.cos(b)*92*r,Math.sin(b)*h*r,7+(i%3)*3,(4+(i%3)*2)*sq,'#9C5A24',0)}c.globalAlpha=1}}
   c.restore();c.restore()}
  smoke=smoke.filter(o=>(o.u+=dt*1.3,o.y-=dt*95,o.x+=Math.sin(o.u*8+o.r)*dt*22,o.u<1));for(const o of smoke){c.globalAlpha=(1-o.u)*.6;ell(o.x,o.y,o.r*(1+o.u),o.r*(1+o.u),hot>.3?'#8A7A6E':'#FFF9EE',0)}c.globalAlpha=1;
  // The bar.
  const Yb=v=>BT+BH-v/TOP*BH;box(BX-24,BT-6,48,BH+12,20,'#FFF3D6',6);c.save();c.beginPath();c.roundRect(BX-18,BT,36,BH,14);c.clip();c.fillStyle='#F2D9A6';c.fillRect(BX-18,BT,36,BH);c.fillStyle='#F2845C';c.fillRect(BX-18,BT,36,Yb(1.16)-BT);c.fillStyle=green?'#B6E68A':'#8CC06A';c.fillRect(BX-18,Yb(1.16),36,Yb(.84)-Yb(1.16));c.fillStyle=green?'#2F6B1E':q>1.16?'#D62828':'#F5A623';c.fillRect(BX-12,Yb(q),24,BT+BH-Yb(q));c.restore();line([[BX-18,Yb(.84)],[BX+18,Yb(.84)]],L,3);line([[BX-18,Yb(1.16)],[BX+18,Yb(1.16)]],L,3);box(BX-27,Yb(q)-7,54,14,7,'#FFD166',4);
  if(green){const g=1+Math.sin(T0*30)*.06;text('Now!',BX-4,BT-18,24*g,'#2F6B1E')}
  tip(MEAT()?'Swipe up in the green to spin it':'Swipe up in the green, watch out!',180,H-12,17)}}},
// Pour to the line. A big sign, the packaging and the filled layers all say what it is, from the real recipe of the dish (POUR).
W3(){const cy=H/2+52,BOT=cy+110,GH=170,top=BOT-GH,K=sk(),P=dish&&(!dish.mix||dish.mix==='dish')&&POUR[dish.name]||POUR.Limonada,kind=P.v,[VW,VB,round,wall]=VESSEL[kind],N=3;
 let g=0,li=0,l=0,pv=0,h=false,used=false,v=0,wait=0,z=0,layers=[],sum=0,cnt=0,over=false,T0=0,slide=0,sign=1,am=[];
 const mk=()=>{am=P.list.map(q=>q[2]*rnd(.9,1.1))};mk();
 // Where line number i is now: the space that is left is shared out again, so the lines never go above the rim.
 const tg=i=>{const rest=am.slice(li).reduce((a,q)=>a+q,0),sc=Math.min(1,(.96-pv)/rest);let a=pv;for(let j=li;j<=i;j++)a+=am[j]*sc;return a};
 const judge=()=>{const T=tg(li),e=Math.abs(l-T),q=l>1.04?0:e<.04?1:e<.1?.6:.2;sum+=q;cnt++;if(q>=.6)unit();layers.push([pv,Math.min(l,1.04),P.list[li]]);say(l>1.04?'Overflow!':q===1?'Perfect!':l>T?'A bit much':'A bit little');if(q===1){pop(cnt*2);burst(180,BOT-GH*l,10,'#FFD166','star')}else if(!q)tone(200,120,.2,.3,'sawtooth');pv=l;li++;used=false;if(l>1.04||li===am.length)wait=.8;else sign=0}; // after the last one nothing new slides in, the packaging leaves
 const shape=()=>{c.beginPath();c.moveTo(180-VW,top);if(round){c.bezierCurveTo(180-VW,top+GH*.72,180-VB-22,BOT,180-VB,BOT);c.lineTo(180+VB,BOT);c.bezierCurveTo(180+VB+22,BOT,180+VW,top+GH*.72,180+VW,top)}else{const r=18;c.lineTo(180-VB-1,BOT-r);c.quadraticCurveTo(180-VB,BOT,180-VB+r,BOT);c.lineTo(180+VB-r,BOT);c.quadraticCurveTo(180+VB,BOT,180+VB+1,BOT-r);c.lineTo(180+VW,top)}};
 const layer=(a,b,q,name)=>{const y=BOT-GH*Math.min(1,b),hh=GH*(Math.min(1,b)-a);c.fillStyle=q[1];c.globalAlpha=P.base&&P.base!=='starch'&&a===0?.68:1;c.beginPath();c.moveTo(60,y+hh+1);c.lineTo(60,y);for(let x=60;x<=300;x+=20)c.lineTo(x,y+Math.sin(x*.06+T0*6)*(used?2.6:1.2));c.lineTo(300,y+hh+1);c.fill();c.globalAlpha=1;if(name&&hh>17&&am.length>1)fit(q[0],180,y+hh/2+5,14,VB*1.9,q[3]||L)};
 return{S:{get l(){return l},get target(){return !wait&&li<am.length?tg(li):null},get used(){return used},get idle(){return !used&&!wait&&v<.05}},
 down(){if(!wait&&!over&&!used&&v<.05)h=used=true},up(){h=false},
 draw(dt){T0+=dt;sign=Math.min(1,sign+dt*5);slide=Math.max(0,slide-dt*4);const cur=P.list[Math.min(li,am.length-1)],from=cur[4],thick=from==='can',dry=from==='tin';
  v=h?Math.min(1,v+dt*2.4):Math.max(0,v-dt*5);if(v>0&&used&&!wait){l=Math.min(1.06,l+dt*v*(am.length===1?.62:thick?.36:.44));z+=dt*v;if(z>.11){z=0;if(dry)noise(.09,3000,.12);else{const f=(thick?170:240)+l*420+rnd(-30,30);tone(f,f*1.7,.07,.08+.1*v)}}}
  if(!wait&&!over&&used&&((!h&&v<.02)||l>1.04))judge();
  if(wait&&(wait-=dt)<=0){wait=0;g++;l=pv=0;li=0;layers=[];used=false;slide=1;sign=0;mk();if(!clk&&g===N){g=N-1;over=true;finish(sum/cnt,'Mixing score '+Math.round(sum/cnt*100)+'%')}}
  c.save();c.translate(slide*380-(wait&&wait<.25?(1-wait/.25)*380:0),0);
  if(kind==='pot'||kind==='clay')for(const s of[-1,1]){line([[180+s*(VW+4),top+34],[180+s*(VW+26),top+34]],L,18);line([[180+s*(VW+4),top+34],[180+s*(VW+26),top+34]],wall,9)}
  if(kind==='pan'){line([[180-VW,top+22],[180-VW-56,top+6]],L,20);line([[180-VW,top+22],[180-VW-56,top+6]],'#D9588F',10)}
  if(round)box(180-VB+4,BOT+6,VB*2-8,14,5,wall,5);
  shape();c.lineCap=c.lineJoin='round';c.lineWidth=21;c.strokeStyle=L;c.stroke();c.lineWidth=11;c.strokeStyle=wall;c.stroke();c.fillStyle='#FFF9E8';c.fill();
  c.save();shape();c.clip();
  if(P.base==='starch'){ell(180,BOT+6,VW*.86,34,'#FFFFFF',4)}
  if(P.base==='dome'){c.beginPath();c.arc(180,BOT+2,50,Math.PI,0);c.closePath();c.fillStyle='#D9A23C';c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke();for(let i=0;i<6;i++)ell(148+(i*37)%66,BOT-12-(i*13)%26,4,3,'#8A4B2F',0)}
  if(P.base==='stew'){for(const[x,y,a,b,f]of[[138,-14,24,14,'#FFE9A8'],[182,-12,26,15,'#E8C9A8'],[224,-14,24,14,'#FFE9A8'],[160,-36,24,14,'#E8C9A8'],[204,-38,24,13,'#FFE9A8']])ell(x,BOT+y,a,b,f,4);for(const x of[150,184,214]){c.beginPath();c.arc(x,BOT-46,13,Math.PI,0);c.lineWidth=7;c.strokeStyle='#C9478A';c.stroke()}}
  if(P.base==='fish')for(const[x,y,a,b,f]of[[136,-12,26,14,'#E5484D'],[186,-12,26,14,'#FFF3D6'],[232,-14,24,14,'#5B8C3E'],[160,-34,26,13,'#FFF3D6'],[212,-35,24,13,'#E5484D']])ell(x,BOT+y,a,b,f,4);
  if(P.base==='shrimp')for(const[x,y]of[[140,-16],[186,-14],[226,-18]]){c.beginPath();c.arc(x,BOT+y,13,2.4,6.2);c.lineCap='round';c.lineWidth=17;c.strokeStyle=L;c.stroke();c.lineWidth=9;c.strokeStyle='#FF9E8A';c.stroke()}
  for(const[a,b,q]of layers)layer(a,b,q,true);if(used&&!wait)layer(pv,l,cur);
  if(P.base==='ice')for(const[x,y,r]of[[158,16,.2],[200,22,-.3],[172,54,.5]]){const Y=Math.min(BOT-y,BOT-GH*Math.min(1,l)+18+y*.5);c.save();c.translate(x,Y);c.rotate(r);box(-14,-14,28,28,7,'rgba(228,244,251,.8)',3);c.restore()}
  c.restore();line([[180-VW+15,top+20],[180-VW*.93+17,top+70]],'rgba(255,255,255,.6)',7);
  if(!wait&&!over&&li<am.length){const y=BOT-GH*tg(li),near=used&&Math.abs(l-tg(li))<.1;line([[180-VW-8,y],[180+VW+8,y]],'rgba(255,249,232,.9)',9);dash([[180-VW-8,y],[180+VW+8,y]],near?'#2F6B1E':'#9C2F0C',5);c.save();c.translate(180+VW+24,y);c.beginPath();c.moveTo(-10,0);c.lineTo(9,-11);c.lineTo(9,11);c.closePath();c.fillStyle='#FFD166';c.fill();c.lineWidth=4;c.strokeStyle=L;c.stroke();c.restore()}
  c.restore();
  // The packaging turns around its spout, so the stream always leaves from there.
  if(!over){const e=Math.min(1,v*1.8),sx=180+(1-e)*66+(1-sign)*160+(wait?(1-wait/.8)*260:0),sy=top-26-(1-e)*62;
   if(v>.05&&!wait&&used){const y1=BOT-GH*Math.min(1,l);if(dry)for(let i=0;i<14;i++){const u=(i/14+T0*2.2)%1;ell(180+Math.sin(i*7)*7,sy+u*(y1-sy),4,4,cur[1],0)}else{line([[180,sy+4],[180,y1]],L,(thick?15:10)+v*8);line([[180,sy+2],[180,y1]],cur[1],(thick?8:4)+v*8);ell(180,y1,18+Math.sin(T0*20)*3,5,cur[1],0)}}
   c.save();c.translate(sx,sy);c.rotate(-.12-e*(from==='ladle'?.75:1.45));pack(from,cur);c.restore()}
  // The sign: what goes in now.
  if(!wait&&!over){const s=.8+.2*sign;c.save();c.translate(180,82);c.scale(s,s);box(-158,-29,316,58,18,'#FFF9E8',5);icon9(cur[5],-124,0,1);text('Pour the',22,-9,13);fit(cur[0],22,16,25,236,'#9C2F0C');c.restore()}
  tip(wait?(P.done||'Next one!'):used?'Let go at the line':'Hold to pour the '+cur[0],180,BOT+42,17);if(!clk)sub(P.noun+' '+(g+1)+' of '+N,180,BOT+66,14)}}},
// Sprinkle: a different dish shows up each time. Sprinkle it, then the next one slides in.
W4(){const cy=H/2+20,N=5,D=[['#F2A93B','#fff','sugar'],['#D9588F','#FFD166','sprinkles'],['#E8942B','#8A4B2F','cinnamon'],['#C5DE8A','#5B8C3E','herbs'],['#8A3B6B','#FFF3D6','coconut']];const K=sk();if(K.d)D.forEach((q,i)=>D[i]=K.d);const mk=()=>{const a=[];for(let x=-90;x<=90;x+=22)for(let y=-34;y<=34;y+=20)if((x/96)**2+(y/38)**2<=1)a.push({x:180+x,y:cy+y,h:0});return a};
 let k=0,cell=mk(),slide=1,p=null,s=[180,60],z=0,fl=[],t=0,over=false,go=false,dir=0,tilt=0,wait=0;
 return{down(x,y){p=[x,y];s=[x,clamp(y,50,cy-60)]},up(){p=null},move(x,y){if(!p||over||wait||slide>.05)return;const dx=x-p[0];s=[x,clamp(y,50,cy-60)];p=[x,y];if(Math.abs(dx)<2)return;go=true;tilt=clamp(dx/20,-1,1);z+=Math.abs(dx);if(z>16){z=0;for(let i=0;i<3;i++)fl.push({x:x+rnd(-18,18),y:s[1]+24,v:rnd(60,160),to:cy+rnd(-30,30)});const d=Math.sign(dx);if(d!==dir){dir=d;smp('shake',.35,0,1.5)||noise(.06,5200,.25);buzz(5)}}},
 draw(dt){if(go&&!over)t+=dt;tilt*=.02**dt;slide=Math.max(0,slide-dt*2.5);fl=fl.filter(f=>{f.v+=900*dt;f.y+=f.v*dt;if(f.y<f.to)return true;if(!wait&&!slide)for(const q of cell)if(Math.hypot(q.x-f.x,q.y-f.to)<22)q.h++;return false});const cov=cell.filter(q=>q.h).length/cell.length;
  if(!over&&!wait&&!slide&&cov>=.95){wait=.7;pop(k*2+2);burst(180,cy,14,'#FFD166','star',240);unit();say(['Sweet!','Pretty!','Spicy!','Fresh!','Done!'][k%5])}
  if(wait&&(wait-=dt)<=0){wait=0;k++;if(!clk&&k===N){over=true;finish(byTime(t,22,38),N+' dishes in '+Math.round(t)+' seconds')}else{cell=mk();slide=1;fl=[]}}
  const d=D[k%N],ox=(wait?(1-wait/.7)*400:0)+slide*-400*(-1);c.save();c.translate(wait?(1-wait/.7)*420:-slide*420,0);if(K.drop){ell(180,cy+14,112,50,'#FFF3D6',6);for(let i=-1;i<2;i++)drop(180+i*62,cy+8,26,d[0])}else if(K.fish){ell(180,cy+14,130,54,'#FFF3D6',6);c.beginPath();c.moveTo(250,cy);c.lineTo(300,cy-34);c.lineTo(300,cy+34);c.closePath();c.fillStyle=d[0];c.fill();c.lineWidth=6;c.strokeStyle=L;c.stroke();ell(170,cy,94,36,d[0],6);ell(106,cy-8,7,7,'#fff',3);line([[132,cy-28],[140,cy],[132,cy+28]],L,4)}else if(K.meat){box(62,cy-46,236,112,20,'#C98B4A',6);box(82,cy-38,196,84,36,d[0],6);for(const[x,y,w]of[[-70,-16,44],[-10,8,56],[36,-20,34],[-52,22,30]])line([[180+x,cy+y],[180+x+w,cy+y+7]],'#FFD9C4',7)}else if(K.pot){for(const s of[-1,1])line([[180+s*108,cy+6],[180+s*138,cy+6],[180+s*138,cy+28],[180+s*108,cy+28]],L,9);ell(180,cy+22,116,58,'#4A3B76',6);ell(180,cy,100,42,d[0],6);for(let i=0;i<5;i++)ell(130+i*25,cy-12+(i%2)*22+Math.sin(last/300+i)*2,6,4,'rgba(255,255,255,.7)',0)}else{ell(180,cy+14,112,50,K.pot?'#4A3B76':'#FFF3D6',6);ell(180,cy,98,40,d[0],6)}for(const q of cell)for(let i=0;i<Math.min(q.h,4);i++){c.fillStyle=d[1];c.fillRect(q.x+((i*11)%19)-9,q.y+((i*7)%17)-8,K.size||5,K.size||5)}c.restore();for(const f of fl){c.fillStyle=d[1];c.fillRect(f.x,f.y,K.size||4,K.size||6)}
  c.save();c.translate(s[0],s[1]);c.rotate(Math.PI+tilt*.4);box(-26,-30,52,60,14,'#D7EBF2',5);box(-30,-48,60,20,8,'#D9588F',5);for(let i=-1;i<2;i++)ell(i*12,-38,3,3,L,0);c.restore();tip(go?'Cover it with '+d[2]:'Hold and shake left and right',180,cy+96,18);sub((K.noun||'Dish')+' '+Math.min(N,k+1)+' of '+N,180,cy+120,14);bar(cov/.95,cy+136)}}},
// Strain, one finger, one thing at a time: shake until the juice is through, swipe up to throw the peel out, the next load pours in.
W5(){const cy=H/2-66,NB=7,NEED=14,FULL=6;let p=null,x=0,y=0,vx=0,lx=0,ly=0,run=0,juice=0,show=0,pour=.001,low=0,shk=0,z=0,t=0,n=0,jug=0,over=false,fly=[],drops=[],T0=0,bits5=[];
 const deep=q=>{const u=(q+100)/200;return 2*u*(1-u)*160},
 load=()=>{bits5=Array.from({length:NB},(_,i)=>({x:-57+i*19,h:(i%2)*11,f:rnd(8,34),r:rnd(0,TAU),a:rnd(0,TAU)}))};load();
 const bit=(X,Y,r,k=1)=>{const K=sk(),col=K.pulp||'#5B8C3E';c.save();c.translate(X,Y);c.rotate(r);c.scale(k,k);if(K.bits==='skins'){ell(0,0,10,8,col,4);ell(-2,-3,2.5,2,'rgba(255,255,255,.55)',0)}else for(const[w,q]of[[13,L],[6,col]]){c.beginPath();c.arc(0,5,10,Math.PI*1.1,Math.PI*1.9);c.lineCap='round';c.lineWidth=w;c.strokeStyle=q;c.stroke()}c.restore()};
 const bowl=()=>{c.beginPath();c.moveTo(-100,0);c.quadraticCurveTo(0,160,100,0);c.closePath()};
 const toss=()=>{const K=sk();bits5.forEach(b=>fly.push({x:180+x+b.x,y:cy+y+deep(b.x)-14-b.h,vx:rnd(-190,190),vy:rnd(-900,-640),r:b.r,w:rnd(-9,9)}));bits5=[];whoop();buzz(16);say(['Out with it!','Clean!','Next one!'][n%3]);burst(180+x,cy+y+40,8,K.pulp||'#5B8C3E','puff');if(!clk&&n===4){over=true;finish(byTime(t,15,24),'4 sieves in '+Math.round(t)+' seconds');return}pour=.001;run=0};
 return{S:{get drained(){return juice<=0&&!pour&&bits5.length>0},get juice(){return juice}},down(a,b){p=[a,b];lx=ly=0;run=0;low=b},up(){p=null},
 move(a,b){if(over)return;if(!p){p=[a,b];low=b}const dx=a-p[0],dy=b-p[1],l=Math.hypot(dx,dy);p=[a,b];x=clamp(x+dx,-52,52);y=clamp(y+dy,-26,26);vx+=dx*.02;if(l<1)return;
  if(pour)return;
  if(juice<=0){low=Math.max(low,b);if(low-b>64&&bits5.length)toss();return}
  // Every change of direction shakes some juice through, whatever the direction.
  if(lx*dx+ly*dy<0&&run>20){shk=1;run=0;juice=Math.max(0,juice-1/NEED);noise(.09,1500,.26);buzz(6);if(juice<.02){juice=0;n++;low=b;unit();pop(3+n);say('All through!')}}run+=l;lx=dx;ly=dy},
 draw(dt){const K=sk(),LQ=K.liq||'#C9DF6A',hi=mix(LQ,'#FFFFFF',.35);T0+=dt;if(!over)t+=dt;shk=Math.max(0,shk-dt*3);vx*=.02**dt;if(!p){x*=.03**dt;y*=.03**dt}
  if(pour){if(!bits5.length&&pour>.12)load();pour+=dt;juice=clamp((pour-.12)/.38,0,1);z+=dt;if(z>.09){z=0;noise(.07,900,.14)}if(pour>.5){pour=0;juice=1;run=0;lx=ly=0}}
  show+=(juice-show)*Math.min(1,dt*14);const want=Math.min(1,(n+(pour||juice<=0?0:1-juice))/FULL);jug+=(want-jug)*Math.min(1,dt*6);
  // The jug below collects everything.
  const gy=cy+262,gh=128,top=gy-8-(gh-20)*jug;line([[264,gy-88],[298,gy-84],[294,gy-36],[264,gy-32]],L,16);line([[264,gy-88],[298,gy-84],[294,gy-36],[264,gy-32]],'#FFF3D6',6);
  c.beginPath();c.roundRect(104,gy-gh,152,gh,[8,8,24,24]);c.fillStyle='rgba(255,243,214,.85)';c.fill();c.save();c.clip();if(jug>.004){c.fillStyle=LQ;c.beginPath();c.moveTo(100,gy+4);for(let i=0;i<=8;i++)c.lineTo(100+i*20,top+Math.sin(T0*7+i)*(1+shk*2.5));c.lineTo(262,gy+4);c.fill()}c.restore();c.beginPath();c.roundRect(104,gy-gh,152,gh,[8,8,24,24]);c.lineWidth=6;c.strokeStyle=L;c.stroke();
  for(let i=1;i<FULL;i++){const q=gy-8-(gh-20)*i/FULL;line([[112,q],[i%2?122:130,q]],L,3)}
  // Juice through the mesh.
  if(shk>.05&&juice>0&&drops.length<40)for(let i=0;i<2;i++){const q=rnd(-48,48);drops.push({x:180+x+q,y:cy+y+deep(q),v:rnd(60,160)})}
  drops=drops.filter(d=>(d.v+=1500*dt,d.y+=d.v*dt,d.x+=(180-d.x)*dt*1.6,d.y<Math.min(top,gy-6)));for(const d of drops){line([[d.x,d.y-11],[d.x,d.y]],L,9);line([[d.x,d.y-11],[d.x,d.y]],LQ,5)}
  c.save();c.translate(180+x,cy+y);c.rotate(clamp(vx*.05,-.12,.12));line([[98,-2],[160,-14]],L,20);line([[100,-2],[158,-13]],'#F46036',10);
  bowl();c.fillStyle='#F4F1EA';c.fill();c.save();bowl();c.clip();const sy=76*(1-show*.82);
  if(show>.01){c.fillStyle=LQ;c.beginPath();c.moveTo(-110,90);for(let i=0;i<=10;i++)c.lineTo(-110+i*22,sy+Math.sin(T0*9+i*1.3)*(1.5+shk*5)-(i-5)*vx*1.2);c.lineTo(110,90);c.fill()}
  for(const b of bits5){const bot=deep(b.x)-14-b.h,Y=bot+(Math.min(bot,sy+b.f)-bot)*show+Math.sin(T0*22+b.a)*shk*4;bit(b.x+Math.sin(T0*17+b.a)*shk*5,Y,b.r+shk*Math.sin(T0*13+b.a)*.4)}
  // The mesh in front makes it a sieve.
  for(let i=-7;i<8;i++){line([[i*17-46,0],[i*17+34,92]],'rgba(74,27,12,.2)',2);line([[i*17+46,0],[i*17-34,92]],'rgba(74,27,12,.2)',2)}c.restore();
  bowl();c.lineWidth=6;c.strokeStyle=L;c.stroke();line([[-104,0],[104,0]],L,17);line([[-103,0],[103,0]],'#D9D4CF',8);c.restore();
  if(pour){const a=clamp(pour/.12,0,1);c.save();c.translate(262,cy-104);c.rotate(-.95*a);box(-34,-40,68,76,12,'#D7EBF2',5);box(-28,-12+30*juice,56,Math.max(6,42-30*juice),8,LQ,0);c.restore();if(pour>.1){line([[212,cy-104],[196+x*.5,cy+20]],L,20);line([[212,cy-104],[196+x*.5,cy+20]],LQ,11);line([[210,cy-98],[196+x*.5,cy+10]],hi,3)}}
  const out=juice<=0&&!pour&&bits5.length;if(out&&!over){const u=(T0*1.6)%1,Y=cy-34-u*52;c.globalAlpha=1-u*.7;line([[180,Y+34],[180,Y]],L,16);line([[162,Y+16],[180,Y-4],[198,Y+16]],L,16);line([[180,Y+34],[180,Y]],'#FFD166',8);line([[162,Y+16],[180,Y-4],[198,Y+16]],'#FFD166',8);c.globalAlpha=1}
  fly=fly.filter(b=>(b.vy+=1500*dt,b.x+=b.vx*dt,b.y+=b.vy*dt,b.r+=b.w*dt,b.y<H+40));for(const b of fly)bit(b.x,b.y,b.r,1.15);
  const w=K.bits||'peel';tip(out?'Swipe up, throw the '+w+' out':pour?'The next load comes in':'Shake it until the juice is out',180,H-16,17)}}},
// Boiling: fish the pieces out with a tap, two kinds of game.
// float (default): they cook under water and come up when they are done, one by one, then a whole bunch.
// pick: the pot is full, every piece cooks at its own speed, only the ones with the right colour come out.
W6(){const cy=H/2-44,RX=138,RY=126,PX=180,PY=H-74,PICK=sk().mode==='pick',NP=9,KIND=sk().food||'potato';let ps=[],deep=[],fly=[],pile=[],rings=[],bub=[],t=0,k=0,row=0,over=false,plan=[],pi=0,said=false;const pot=simmer(),pops=simmer('bubble'); // boiling water: one steady sound, not a short one started again and again
 const spot=()=>{let b=null,far=-1;for(let i=0;i<14;i++){const a=rnd(0,TAU),r=Math.sqrt(rnd(0,1))*.74,q=[Math.cos(a)*r*RX,Math.sin(a)*r*RY],d=Math.min(200,...ps.map(o=>Math.hypot(o.x-q[0],o.y-q[1])));if(d>far){far=d;b=q}}return b};
 const add=(o={})=>{const[x,y]=spot();ps.push({x,y,vx:rnd(-9,9),vy:rnd(-9,9),r:rnd(-.5,.5),w:rnd(0,TAU),age:0,in:0,ready:rnd(3.2,8),win:2.6,no:0,...o})};
 if(PICK)for(let i=0;i<NP;i++)add({in:-i*.07,ready:1.3+i*.75+rnd(-.3,.3)});
 else{for(let i=0;i<7;i++)deep.push({x:rnd(-80,80),y:rnd(-70,70),r:rnd(0,TAU),w:rnd(0,TAU)});
  // They come up on the beat of the song: singles first, a short breath, then a lot.
  const D=clk?clk.left:20,g=60/SONG.bpm/2,snap=v=>Math.max(1,Math.round(v/g))*g;for(let v=.8;v<D*.46;v+=snap(1.05))plan.push(snap(v));for(let v=D*.56;v<D*.93;v+=snap(.52))plan.push(snap(v))}
 const grab=o=>{ps.splice(ps.indexOf(o),1);fly.push({...o,X:180+o.x,Y:cy+o.y,u:0});k++;row++;unit();pop(2+row%8);smp('plop',.4,0,1.3);burst(180+o.x,cy+o.y,7,'#FFFFFF','dot',130);rings.push({x:o.x,y:o.y,u:0});if(row%6===0)say([row+' in a row!','Great eye!','So quick!'][(row/6)%3]);if(PICK)add({in:-.35});if(!clk&&k===15&&!over){over=true;finish(byTime(t,16,24),'15 pieces in '+Math.round(t)+' seconds')}},
 state=o=>o.in<1?'in':o.age<o.ready?'raw':o.age<o.ready+o.win?'done':'late';
 return{S:{get done(){return ps.filter(o=>state(o)==='done').map(o=>[180+o.x,cy+o.y,o.age-o.ready])},get raw(){return ps.filter(o=>state(o)==='raw').map(o=>[180+o.x,cy+o.y])},get late(){return row},total:plan.length},off(){pot.stop();pops.stop()},up(){},
 down(a,b){if(over)return;const near=(st,m)=>{let q=null;for(const o of ps)if(state(o)===st){const d=Math.hypot(a-180-o.x,b-cy-o.y);if(d<m){m=d;q=o}}return q};const o=near('done',50);if(o){grab(o);return}const r=near('raw',34);if(r){r.no=1;r.ready+=.8;row=0;say('Not yet!');tone(210,150,.09,.2,'triangle')}else if(Math.hypot((a-180)/RX,(b-cy)/RY)<1){rings.push({x:a-180,y:b-cy,u:0});noise(.05,1800,.15)}},
 draw(dt){const K=sk(),LQ=K.liq||'#8EC5E8',raw=K.raw||'#FFF3D6',done=K.done||'#F5A623',light=mix(LQ,'#FFFFFF',.38);if(!over)t+=dt;const now5=clk?clk.all-clk.left:t;
  while(pi<plan.length&&plan[pi]<=now5&&!over){if(plan[pi]>(clk?clk.all:20)*.5&&!said){said=true;say('Here they come!')}add({ready:0,win:pi<4?2.3:1.8,in:0});const o=ps[ps.length-1];rings.push({x:o.x,y:o.y,u:0});pi++}
  pot.set(over?0:.75);pops.set(over?0:.4);
  if(bub.length<16&&Math.random()<dt*22){const a=rnd(0,TAU),r=Math.sqrt(rnd(0,1))*.9;bub.push({x:Math.cos(a)*r*RX,y:Math.sin(a)*r*RY,u:0,s:rnd(5,12)})}
  // The pot, seen from above.
  for(const q of[-1,1])box(q<0?4:328,cy-26,28,52,13,'#F46036',5);ell(180,cy+7,164,150,'#4A3B76',6);ell(180,cy,164,150,'#6B5AA6',6);ell(180,cy,RX+10,RY+10,LQ,6);ell(180,cy+4,RX-6,RY-8,light,0);
  c.save();c.beginPath();c.ellipse(180,cy,RX+7,RY+7,0,0,TAU);c.clip();
  c.globalAlpha=.3;for(const o of deep){o.w+=dt;foodPiece(KIND,180+o.x+Math.sin(o.w*.7)*16,cy+o.y+Math.cos(o.w*.9)*13,o.r+Math.sin(o.w*.5)*.4,mix(raw,done,.35),.8)}c.globalAlpha=1;
  bub=bub.filter(q=>(q.u+=dt*1.7)<1);for(const q of bub){c.globalAlpha=q.u>.8?(1-q.u)*5:.85;ell(180+q.x,cy+q.y,q.s*Math.min(1,q.u*1.6),q.s*Math.min(1,q.u*1.6),'rgba(255,255,255,.55)',0);ell(180+q.x-q.s*.25,cy+q.y-q.s*.3,q.s*.22,q.s*.22,'#FFFFFF',0)}c.globalAlpha=1;
  rings=rings.filter(q=>(q.u+=dt*2.4)<1);for(const q of rings){c.beginPath();c.ellipse(180+q.x,cy+q.y,16+q.u*34,14+q.u*30,0,0,TAU);c.strokeStyle='rgba(255,255,255,'+(1-q.u)*.9+')';c.lineWidth=4;c.stroke()}
  for(const o of[...ps]){const was=o.in;o.in=Math.min(1,o.in+dt*(PICK?3.2:5.5));if(o.in<0)continue;if(PICK&&was<1&&o.in===1){rings.push({x:o.x,y:o.y,u:0});noise(.09,1500,.12)}if(o.in===1)o.age+=dt;o.w+=dt*3;o.no=Math.max(0,o.no-dt*3);
   if(PICK){for(const q of ps)if(q!==o){const dx=o.x-q.x,dy=o.y-q.y,d=Math.hypot(dx,dy)||1;if(d<62){o.vx+=dx/d*(62-d)*dt*5;o.vy+=dy/d*(62-d)*dt*5}}const e=Math.hypot(o.x/(RX-24),o.y/(RY-24));if(e>1){o.vx-=o.x*dt*3;o.vy-=o.y*dt*3}o.vx*=.5**dt;o.vy*=.5**dt;o.x+=o.vx*dt;o.y+=o.vy*dt}
   const e=o.age-o.ready-o.win;if(e>.55){ps.splice(ps.indexOf(o),1);row=0;miss();say('Too late!');burst(180+o.x,cy+o.y,5,'#8A7A6E','puff');if(PICK)add({in:-.3});continue}
   const st=state(o),v=o.ready?clamp(o.age/o.ready,0,1):1,left=o.age-o.ready;
   // Raw stays clearly raw, the colour turns in the last moments before it is done.
   let col=st==='late'?mix(done,'#5A4636',clamp(e/.25,0,1)):st==='done'?(left>o.win-.5?mix(done,'#5A4636',(left-o.win+.5)*.7):done):mix(raw,done,clamp((v-.8)*2,0,.4)),sc=1,X=180+o.x+Math.sin(o.no*20)*5,Y=cy+o.y+Math.sin(o.w)*2.5;
   if(PICK){Y-=(1-o.in)*70;sc=1+(1-o.in)*.35;if(st==='done')sc=1.1+Math.sin(o.w*2.4)*.05}else{sc=.45+.65*o.in+(o.in<1?Math.sin(o.in*Math.PI)*.2:Math.sin(o.w*2)*.04)}
   if(st==='late'){sc*=1-e*.9;c.globalAlpha=clamp(1-e*1.4,0,1)}
   if(st!=='in'||!PICK)ell(180+o.x,cy+o.y+15*sc,25*sc,9*sc,'rgba(74,27,12,.16)',0);foodPiece(KIND,X,Y,o.r+Math.sin(o.w*.6)*.12,col,sc);c.globalAlpha=1}
  c.restore();
  // The plate fills up.
  ell(PX,PY+6,104,27,'#FFF3D6',6);ell(PX,PY+4,80,17,'#F9E2B8',0);pile.forEach((o,i)=>foodPiece(KIND,PX+o.x,PY+o.y,o.r,done,.68));
  fly=fly.filter(o=>{o.u+=dt*2.9;if(o.u<1)return true;if(pile.length<15){const i=pile.length,lv=i<6?0:i<11?1:2,at5=i-[0,6,11][lv],n5=[6,5,4][lv];pile.push({x:(at5-(n5-1)/2)*25,y:-2-lv*15,r:rnd(-.5,.5)})}return false});
  for(const o of fly){const u=o.u;foodPiece(KIND,o.X+(PX-o.X)*u,o.Y+(PY-10-o.Y)*u-Math.sin(u*Math.PI)*70,o.r+u*5,done,1.15-.45*u)}
  // What a finished one looks like.
  box(8,50,108,58,18,'#FFF3D6',4);foodPiece(KIND,38,79,0,done,KIND==='plantain'?.62:.8);text('Take',86,75,16);text('these',86,94,16);
  tip(K.tap||(PICK?'Tap the ones that are done':'Tap them when they float up'),180,H-16,17)}}},
// Eggs: three little taps knock the egg on the rim, a sideways pull opens it. More taps than that and shell falls in: tap it out.
// clumsy: how often a bit of shell falls in although you did it right.
W7(){return this.egg(0,'into the dough','dough')},
W15(){return this.egg(.4,'for the crumb coating','')},
egg(clumsy,where,base){const by=H/2+118,RX=126,RY=52,N=5,TAPS=3,SH='#F7D3AE';let taps=0,kn=0,s=null,open=0,dir=1,phase='tap',y0=0,vy=0,fall=null,yolks=[],bits9=[],k=0,wait=0,inn=1,t=0,go=false,over=false,T0=0,dirty=0,halves=null,wob=0,flying=[];
 const spot=i=>{const a=i*2.4+.6,r=.2+.17*Math.sqrt(i%9);return[180+Math.cos(a)*RX*r*1.25,by+6+Math.sin(a)*RY*r*1.1]},ey=()=>by-170+(1-inn)*-190;
 const shell=()=>{const a=rnd(0,TAU);if(bits9.length<3){bits9.push({x:180+Math.cos(a)*rnd(40,78),y:by+Math.sin(a)*rnd(12,26),r:rnd(0,TAU),u:0});dirty=1}};
 const next=()=>{if(bits9.length)return;k++;unit();pop(k*2);say(dirty?'Saved it!':['Clean!','Nice crack!','Perfect!'][k%3]);if(!dirty)burst(180,by-10,10,'#FFD166','star');dirty=0;if(!clk&&k===N){over=true;finish(byTime(t,14,24),N+' eggs in '+Math.round(t)+' seconds');return}phase='tap';taps=0;open=0;inn=0;halves=null;if(yolks.length>=9)yolks=[]};
 return{S:{get phase(){return phase},get taps(){return taps},get bits(){return bits9.map(q=>[q.x,q.y])},get ready(){return inn>.75}},
 down(x,y){if(over)return;go=true;const b=bits9.find(q=>Math.hypot(q.x-x,(q.y-y))<40);
  if(phase==='shell'){if(b){bits9.splice(bits9.indexOf(b),1);flying.push({...b,vx:rnd(-160,160),vy:-520});tick(4+bits9.length);smp('tink',.4,0,1.2);if(!bits9.length)next()}return}
  if(inn<.7)return;s=[x,y,0,phase==='open']; // the last flag: this touch began after the third tap, so only it can be one tap too many

  if(phase==='tap'){taps++;kn=1;smp('crack',.5+taps*.12,0,.86+taps*.09)||noise(.08,3000,.4);noise(.04,700,.3);buzz(12);burst(180,by-RY-4,3,SH);if(taps>=TAPS){phase='open'}}},
 move(x){if(!s)return;const d=x-s[0];if(Math.abs(d)>14)s[2]=1;if(phase!=='open')return;dir=Math.sign(d)||1;open=clamp(Math.abs(d)/78,0,1);if(open===1){phase='fall';s=null;smp('crack',.85,0,.78)||noise(.1,2500,.3);buzz(16);halves={u:0};fall={y:ey()+16,v:60};if(clumsy&&Math.random()<clumsy)shell()}},
 up(){if(s&&s[3]&&!s[2]&&phase==='open'){kn=1;smp('crack',.7,0,1.25);shell();say('Easy! Shell!');buzz(20)}s=null;if(phase==='open')open=0},
 draw(dt){T0+=dt;if(go&&!over)t+=dt;kn=Math.max(0,kn-dt*7);inn=Math.min(1,inn+dt*4.5);wob=Math.max(0,wob-dt*1.6);
  if(fall){fall.v+=1900*dt;fall.y+=fall.v*dt;const p=spot(yolks.length);if(fall.y>=p[1]){yolks.push({x:p[0],y:p[1],u:1});fall=null;wob=1;smp('plop',.45,0,.8)||noise(.08,400,.4);buzz(8);if(bits9.length){phase='shell';say('Oops, shell!')}else next()}}
  if(halves&&(halves.u+=dt*2.6)>1)halves=null;flying=flying.filter(q=>{q.vy+=1300*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=dt*9;return q.y<H+30});
  // The bowl: round body, open top, the yolks lie inside.
  ell(180,by+88,96,15,'rgba(74,27,12,.16)',0);c.beginPath();c.moveTo(180-RX-12,by);c.bezierCurveTo(180-RX-4,by+72,180-62,by+94,180,by+94);c.bezierCurveTo(180+62,by+94,180+RX+4,by+72,180+RX+12,by);c.closePath();c.fillStyle='#7FB2D9';c.fill();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=L;c.stroke();line([[180-RX+18,by+42],[180-RX+44,by+66]],'rgba(255,255,255,.5)',8);
  ell(180,by,RX+13,RY+11,'#9CC8E8',6);ell(180,by,RX,RY,'#FFF9E8',5);if(base==='dough'){ell(180,by+6,RX*.84,RY*.74,'#F3E3B8',0);for(let i=0;i<7;i++)ell(110+i*23,by+6+((i*17)%40-20)*.8,9,5,'#FFF6DC',0)}
  yolks.forEach((q,i)=>{q.u=Math.max(0,q.u-dt*2.5);const w=1+Math.sin(q.u*14)*q.u*.18;ell(q.x,q.y+4,30*w,14/w,'rgba(255,255,255,.8)',2.5);ell(q.x,q.y,15*w,11/w,'#FF9F1C',4);ell(q.x-5,q.y-4,4,2.5,'rgba(255,255,255,.8)',0)});
  const chip=q=>{c.save();c.translate(q.x,q.y);c.rotate(q.r);c.beginPath();c.moveTo(-11,6);c.lineTo(-5,-8);c.lineTo(3,-3);c.lineTo(11,-7);c.lineTo(8,7);c.closePath();c.fillStyle=SH;c.fill();c.lineWidth=4;c.lineJoin='round';c.strokeStyle=L;c.stroke();c.restore()};
  for(const q of bits9){if(phase==='shell'){const u=.5+.5*Math.sin(T0*12);ell(q.x,q.y,24+u*5,19+u*4,'rgba(214,40,40,'+(.18+u*.2)+')',0)}chip(q)}for(const q of flying)chip(q);
  if(fall){const p=spot(yolks.length),u=clamp((fall.y-ey()-16)/(p[1]-ey()-16),0,1),X=180+(p[0]-180)*u;ell(X,fall.y-26,7,30,'rgba(255,255,255,.7)',0);ell(X,fall.y,26,22,'rgba(255,255,255,.85)',3);ell(X,fall.y+2,16,16,'#FF9F1C',4)}
  // One half of the shell; both share the same zigzag edge.
  const Z=[[0,62],[-9,44],[9,28],[-9,10],[9,-8],[-9,-26],[7,-44],[0,-62]],half=(d,x,y,r)=>{c.save();c.translate(x,y);c.rotate(r);c.beginPath();c.ellipse(0,0,48,62,0,-Math.PI/2,Math.PI/2,d<0);for(const q of Z)c.lineTo(...q);c.closePath();c.fillStyle=SH;c.fill();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=L;c.stroke();ell(d*28,-18,5,13,'rgba(255,255,255,.65)',0);c.restore()};
  if(!over){if(halves){const u=halves.u;for(const d of[-1,1])half(d,180+d*(62+u*170),ey()-Math.sin(u*2.4)*40+u*u*60,d*(.75+u*2))}
   else if(phase==='tap'||phase==='open'){const Y=ey()+Math.sin(kn*Math.PI)*57,r=Math.sin(kn*Math.PI)*.12+(phase==='open'&&!open?Math.sin(T0*18)*.025:0);if(open>0){const g=open*58;ell(180,Y+6,14+g*.7,34,'rgba(255,255,255,.9)',3);ell(180,Y+10+open*8,18,18,'#FF9F1C',4);for(const d of[-1,1])half(d,180+d*g,Y,d*open*.7)}
    else{c.save();c.translate(180,Y);c.rotate(r);ell(0,0,48,62,SH,6);const m=Math.min(taps,TAPS)/TAPS;if(m){const n=Math.ceil(m*Z.length);line(Z.slice(0,n),L,4);if(taps>1)line([[-9,10],[-25,3],[-30,-8]],L,3);if(taps>2){line([[9,-8],[25,-14],[31,-4]],L,3);line([[9,28],[24,34]],L,3)}}c.restore();
     if(phase==='open')for(const d of[-1,1])arrow(180+d*(88+Math.abs(Math.sin(T0*5))*14),Y,d>0?0:Math.PI,1.15);else if(inn>.9&&!kn)for(let i=0;i<TAPS;i++)ell(152+i*28,Y-84,8,8,i<taps?'#FFD166':'#FFF3D6',4)}}}
  box(22,45,316,58,18,'#FFF9E8',5);ell(56,74,13,17,SH,3.5);text(phase==='shell'?'Oops, shell inside!':phase==='open'?'Now pull it apart:':'Crack the eggs',202,65,13);fit(phase==='shell'?'Tap it out':phase==='open'?'swipe sideways':where,202,90,23,236,'#9C2F0C');
  tip(phase==='shell'?'Tap the shell in the bowl':phase==='open'?'Swipe sideways to open it':'Three little taps',180,H-6,16);sub('Egg '+Math.min(N,k+1)+' of '+N,180,H-26,14)}}},
// Spread before it shrinks: pull at the glowing spot, one after another.
W8(){const cy=H/2-20,G=132,BASE=62,g=goo(cy,BASE,160,.09,()=>{pat(.7);buzz(5)});let a=rnd(0,TAU),t=0,run=false,over=false,n=0,u=0;
 return{down(x,y){if(over)return;run=true;g.down(x,y)},move:g.move,up:g.up,
 draw(dt){const K=sk();g.step(dt);u+=dt;if(run&&!over)t+=dt;let sum=0;for(let i=0;i<16;i++)sum+=Math.min(G,g.at(i/16*TAU))-BASE;const done=sum/16/(G-BASE);
  if(!over&&g.p&&g.p[1]>=G-8&&Math.abs(turn(a,g.p[0]))<.5){n++;unit();tick(n%11);burst(180+Math.cos(a)*G,cy+Math.sin(a)*G,7,'#FFD166','star');g.up();let best=a,low=1e9;for(let i=0;i<12;i++){const b=i/12*TAU+rnd(-.2,.2),v=g.at(b)+Math.abs(turn(a,b))*-6;if(v<low){low=v;best=b}}a=best}
  if(!over&&(done>=.8||t>45)){over=true;g.up();say(done>=.8?'Nice and round!':'Time!');finish(done>=.8?byTime(t,12,24):.3,done>=.8?'Spread in '+Math.round(t)+' seconds':Math.round(done*100)+'% spread')}
  ell(180,cy,176,176,K.board||(emp()?'#D99A5B':'#B8643C'),6);if(emp())for(let i=0;i<26;i++)ell(180+Math.cos(i*2.4)*(30+i*5.2),cy+Math.sin(i*2.4)*(30+i*5.2),5,3,'#FFF3D6',0);c.setLineDash([10,10]);ell(180,cy,G,G,null,4);c.setLineDash([]);g.shape(K.c?K.c[0]:'#D9A765',6,1,7);g.shape(K.c?K.c[1]:'#FBE3B5');if(K.bits)for(let i=0;i<9;i++)ell(180+Math.cos(i*2.4)*(8+i*4),cy+Math.sin(i*2.4)*(8+i*4),7,6,K.bits,3);
  if(!over){const r=g.at(a)-6,z=15+Math.sin(u*8)*4,x=180+Math.cos(a)*r,y=cy+Math.sin(a)*r;ell(x,y,z,z,'#FFD166',4);arrow(180+Math.cos(a)*(r+34),cy+Math.sin(a)*(r+34),a,.8)}
  tip(K.t||(emp()?'Stretch the dough into a round':'Pull the glowing spot out to the line'),180,cy+204,18);bar(done/.8,cy+220)}}},
// Shave the spit: long swipes down along the edge of the meat.
W9(){const cy=H/2-10,N=18;let n=0,edge=92,s=null,pts=0,fl=[],t=0,over=false,last2='',lt=0,pile=[];
 return{S:{get edge(){return 180+edge}},down(x,y){s=[x,y]},up(){s=null},move(x,y){if(!s||over)return;const dy=y-s[1];if(dy<110){if(dy<0)s=[x,y];return}const mx=(x+s[0])/2,depth=180+edge-mx;s=null;if(depth<-22){last2='Missed the meat';lt=.7;return}const q=depth<=24?1:depth<=46?.6:.3;pts+=q;n++;if(q>=.6)unit();last2=q===1?'Thin and even!':q>.3?'A bit thick':'Way too thick';lt=.7;fl.push({e:edge,w:clamp(depth,9,34),u:0,r:rnd(-.3,.3)});slash();edge-=q===1?4:7;if(edge<46){edge=92;say('Next side!');tick(5)}if(n%6===0)tick(n/3);if(n===N&&!clk){over=true;finish(pts/N,Math.round(pts/N*100)+'% thin slices')}},
 draw(dt){if(n&&!over)t+=dt;lt-=dt;box(172,cy-190,16,360,7,'#D9D4CF',5);box(70,cy+150,220,24,10,'#4A3B76',5);
  const lx=92;c.beginPath();c.moveTo(180-lx,cy-120);c.lineTo(180+edge,cy-120);c.lineTo(180+edge*.6,cy+138);c.lineTo(180-lx*.6,cy+138);c.closePath();c.fillStyle='#B8432E';c.fill();c.lineWidth=6;c.strokeStyle=L;c.stroke();for(let i=0;i<6;i++){const y=cy-96+i*40,k=1-i*.065;line([[180-92*k+10,y],[180+edge*k-10,y+8]],'#E8734A',7)}ell(180,cy-136,52,26,'#FFD166',5);
  if(!over){dash([[180+edge-8,cy-110],[180+edge*.6-4,cy+128]],'#FFF3D6',5);arrow(180+edge+26,cy+((t*160)%120)-60,Math.PI/2,.9)}
    // The plate with everything you cut so far.
  ell(270,cy+186,72,17,'#FFF9E8',5);for(const f of pile){c.save();c.translate(f.x,f.y);c.rotate(f.r);box(-f.w/2,-22,f.w,44,Math.min(8,f.w/2),'#D9724A',3.5);line([[0,-14],[0,14]],'#F0A070',3);c.restore()}
  fl=fl.filter(f=>{f.u+=dt*1.9;const u=Math.min(1,f.u),fall=Math.max(0,(u-.3)/.7),x0=180+f.e*.8-4,X=x0+Math.min(1,u*2)*34+(270+f.r*90-x0-34)*fall,Y=cy+8+(cy+172-(pile.length%5)*5-cy-8)*fall*fall,h=236-190*Math.min(1,u*1.3),a=-.16+u*.5+fall*(1.1+f.r);c.save();c.translate(X,Y);c.rotate(a);box(-f.w/2,-h/2,f.w,h,Math.min(9,f.w/2),'#D9724A',4);line([[0,-h/2+12],[0,h/2-12]],'#F0A070',3);c.restore();if(u<1)return true;pile.push({x:X,y:Y,w:f.w,r:a});if(pile.length>16)pile.shift();noise(.05,500,.2);return false});
  if(lt>0)fit(last2,284,cy-150,18,132,'#9C2F0C');tip(sk().t||('Swipe down along the dashed edge'),180,cy+206,17);bar(n/N,cy+222)}}},
// Roast on the turning spit: every hard swipe sideways gives it a push, the push fades. Fast enough and the meat roasts evenly;
// too slow and the side at the fire burns.
W18(){const cy=H/2+36,NEED=8,MAXW=17,BX=158;let w=0,rot=0,p=null,roast=0,burn=0,n=0,t=0,go=false,over=false,T0=0,z=0,flash=0,burnt=0;
 return{S:{get w(){return w}},down(x){p=x;go=true},up(){p=null},
 move(x){if(p===null||over)return;const d=x-p;p=x;if(Math.sign(d)!==Math.sign(w)&&Math.abs(w)>2)w*=.9;w=clamp(w+d*.042,-MAXW,MAXW)},
 draw(dt){T0+=dt;if(go&&!over)t+=dt;w*=.34**dt;rot+=w*dt;flash=Math.max(0,flash-dt*2);burnt=Math.max(0,burnt-dt);const sp=Math.abs(w),fast=sp>=NEED;
  if(go&&!over){if(fast){roast+=dt*.4*Math.min(1.5,sp/NEED);burn=Math.max(0,burn-dt*.8)}else burn+=dt*.42*(1-sp/NEED);
   if((z-=dt)<0){z=.13;noise(.09,fast?2600:3800,.05+burn*.16);if(sp>3)noise(.07,300+sp*30,.07)}
   if(burn>=1){burn=.25;roast=0;burnt=1.2;say('Burnt!');tone(180,90,.25,.3,'sawtooth');buzz(40);burst(BX+60,cy-20,10,'#4A3B76','puff')}
   if(roast>=1){roast=0;n++;unit();flash=1;pop(2+n%8);say(['Golden!','What a smell!','So juicy!'][n%3]);burst(BX,cy-40,12,'#FFD166','star',260);if(!clk&&n===6){over=true;finish(byTime(t,14,24),'6 layers in '+Math.round(t)+' seconds')}}}
  // The fire stands on the right, the meat turns in front of it.
  box(286,cy-150,50,300,18,'#4A3B76',6);for(let i=0;i<6;i++){const y=cy-122+i*49,k=26+Math.sin(T0*13+i*2)*7+burn*16;c.beginPath();c.moveTo(292,y+20);c.quadraticCurveTo(286-k,y+12,280-k,y-8);c.quadraticCurveTo(296-k*.4,y-6,292,y-20);c.closePath();c.fillStyle='#F46036';c.fill();c.lineWidth=4;c.lineJoin='round';c.strokeStyle=L;c.stroke();ell(292,y+3,9,11,'#FFD166',0)}
  box(BX-7,cy-186,14,368,7,'#D9D4CF',5);box(BX-84,cy+160,168,22,10,'#4A3B76',5);
  const raw='#D9573F',done='#A8542A',R=y=>92-(y+140)/280*40,front=[];
  c.beginPath();c.moveTo(BX-R(-140),cy-140);c.lineTo(BX+R(-140),cy-140);c.lineTo(BX+R(140),cy+140);c.lineTo(BX-R(140),cy+140);c.closePath();c.fillStyle=mix(raw,done,roast);c.fill();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=L;c.stroke();
  for(let j=0;j<6;j++){const y=-116+j*46,r=R(y)-5;for(let i=0;i<7;i++){const a=rot+i*TAU/7+j*.45,k=Math.cos(a);if(k<.08)continue;const x=Math.sin(a)*r*.86,hot=clamp((x/r-.1)*1.3,0,1)*burn;ell(BX+x,cy+y,r*.4*k,17,hot>.02?mix(i%2?'#E8734A':'#C9543C','#2A120A',Math.min(.9,hot*1.2)):mix(i%2?'#E8734A':'#C9543C',i%2?'#D98A3C':'#A8542A',roast),k>.35?3:0)}}
  ell(BX,cy-150,46,22,'#FFD166',5);for(const a of[-.5,0,.5])line([[BX,cy-166],[BX+Math.sin(a)*34,cy-196]],'#3F8F2F',8);
  if(flash){c.globalAlpha=flash*.5;ell(BX,cy,98,150,'#FFF3D6',0);c.globalAlpha=1}
  if(sp>4)for(let i=0;i<4;i++){const y=cy-96+i*62,q=(T0*3+i*.3)%1,s=Math.sign(w);line([[BX-s*70+s*q*110,y],[BX-s*70+s*(q*110+26*sp/MAXW+8),y]],'rgba(255,255,255,.65)',5)}
  if(burn>.35)for(let i=0;i<3;i++)ell(BX+66+Math.sin(T0*3+i*2)*10,cy-40-((T0*70+i*46)%130),9+burn*6,9+burn*6,'rgba(90,80,90,.4)',0);
  if(!go||sp<2)for(const s of[1])arrow(BX+Math.sin(T0*6)*34,cy+20,0,1.6);
  box(22,45,316,58,18,'#FFF9E8',5);ell(56,74,17,15,'#C9543C',3.5);line([[46,70],[64,77]],'#FFD9C4',4);text(burnt?'It stood still too long:':burn>.45?'It is burning!':'Roast the marinated pork',202,65,13);fit(burnt?'spin it hard':burn>.45?'spin faster!':'spin the spit',202,90,23,236,burn>.45?'#D62828':'#9C2F0C');
  tip(fast?'Keep it spinning!':'Swipe sideways, hard!',180,H-6,16);bar(roast,cy+194,'#E8942B')}}},
// Ladle the soup: dip into the pot, carry it up, it runs into the bowl by itself. Too fast and it spills on the way.
W19(){const PY=H-142,BY=H/2-54,SAFE=950;let p=null,x=180,y=PY-30,full=0,v=0,px=180,py=0,bowl=0,k=0,out=0,inn=1,t=0,go=false,over=false,T0=0,z=0,run=0,fl=[],side=-1,lost=0,gone=0;py=y;
 const P=()=>(POUR[dish&&dish.name]||POUR.Encebollado).list[0],D=()=>dish&&dish.name==='Mofongo',bx=()=>180+side*58;
 return{S:{get full(){return full},get bx(){return bx()},BY,PY,get ready(){return !out&&inn>=1}},
 down(a,b){if(over)return;p=1;go=true;px=x=a;py=y=clamp(b,120,PY+10);v=0},up(){p=null},move(a,b){if(!p||over)return;x=clamp(a,40,320);y=clamp(b,120,PY+10)},
 draw(dt){T0+=dt;if(go&&!over)t+=dt;lost=Math.max(0,lost-dt);gone=Math.max(0,gone-dt);const col=P()[1],q=Math.hypot(x-px,y-py)/Math.max(dt,.004);v+=(q-v)*Math.min(1,dt*14);px=x;py=y;inn=Math.min(1,inn+dt*3.6);
  const inPot=y>PY-26&&x>70&&x<290,over9=!inPot&&Math.abs(x-bx())<74&&y<BY+14&&y>BY-120&&!out&&inn>=1;
  if(inPot&&p){lost=gone=0;if(full<1){if(full<.3)smp('plop',.35,0,.8)||noise(.08,400,.3);full=Math.min(1,full+dt*4)}}
  else if(over9&&full>0){const d=Math.min(full,dt*3.4);full-=d;bowl+=d;run=.12;if((z-=dt)<0){z=.09;noise(.1,700+bowl*500,.16)}
   if(full<=.001){full=0;tick(2+Math.round(bowl*3))}
   if(bowl>=1.7){out=.001;full=0; /* the last drops go in too: an empty ladle has nothing to spill on the way back */k++;unit();pop(k*2%12);say(['Steaming hot!','Full bowl!','Next guest!'][k%3]);burst(bx(),BY-20,12,'#FFD166','star',240);if(!clk&&k===5){over=true;finish(byTime(t,14,24),'5 bowls in '+Math.round(t)+' seconds')}}}
  else if(full>0&&v>SAFE){const d=Math.min(full,dt*(v-SAFE)/120);full-=d;lost=1;if(full<=.05){full=0;lost=0;gone=1.5}if(fl.length<30)for(let i=0;i<2;i++)fl.push({x:x+rnd(-20,20),y:y-6,vx:rnd(-140,140),vy:rnd(-220,-60)});if((z-=dt)<0){z=.12;noise(.06,1500,.14)}}
  run=Math.max(0,run-dt);
  const bowlAt=(X,lv)=>{ell(X,BY+66,66,9,'rgba(74,27,12,.16)',0);ell(X,BY,84,24,'#FFF9E8',5);ell(X,BY,73,18,'#E9DFC8',3);if(!D()){for(const[a,b,w,h,f]of[[-34,2,17,8,'#FFF3C4'],[26,-4,18,8,'#FFF3C4'],[-4,-5,16,8,'#C98A72'],[8,7,15,6,'#C98A72']])ell(X+a,BY+b,w,h,f,3)}if(lv>0)ell(X,BY+2,73*Math.min(1,.5+lv*.3),18*Math.min(1,.5+lv*.3),col,0);if(!D()&&lv>0)for(const[a,b]of[[-30,0],[18,-4],[36,4],[0,7]]){c.beginPath();c.ellipse(X+a,BY+b,9,4,0,0,TAU);c.lineWidth=3;c.strokeStyle='#C9478A';c.stroke()}
   if(D()){c.beginPath();c.moveTo(X-40,BY+4);c.quadraticCurveTo(X-38,BY-46,X,BY-46);c.quadraticCurveTo(X+38,BY-46,X+40,BY+4);c.quadraticCurveTo(X,BY+16,X-40,BY+4);c.closePath();c.fillStyle='#E8B84B';c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke();for(const[a,b]of[[-18,-14],[6,-28],[18,-8],[-4,-4]])ell(X+a,BY+b,5,4,'#8A4B2F',0)}
   c.beginPath();c.moveTo(X-84,BY+2);c.bezierCurveTo(X-78,BY+48,X-40,BY+66,X,BY+66);c.bezierCurveTo(X+40,BY+66,X+78,BY+48,X+84,BY+2);c.quadraticCurveTo(X,BY+42,X-84,BY+2);c.closePath();c.fillStyle='#5BA3C9';c.fill();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=L;c.stroke();line([[X-58,BY+30],[X-40,BY+46]],'rgba(255,255,255,.5)',7)};
  if(out){bowlAt(bx()+side*out*out*300,bowl);if((out+=dt*3)>1){out=0;bowl=0;side=-side;inn=0}}else bowlAt(bx()+side*(1-inn)*260,bowl);
  // The pot with the soup, then the ladle; the pot's front hides the ladle while it dips in.
  ell(180,PY,136,34,'#8A8F98',6);ell(180,PY,122,26,col,4);for(let i=0;i<4;i++){const a=T0*.5+i*1.6;ell(180+Math.cos(a)*78,PY+Math.sin(a)*13,9,4,'rgba(255,255,255,.45)',0)}
  if(!over){const tilt=over9&&full>0?-.5:clamp((x-180)*.0006,-.1,.1);if(run)line([[x-16,y+4],[bx()+clamp(x-bx()-16,-40,40),BY-2]],col,10);c.save();c.translate(x,y);c.rotate(tilt);line([[30,-4],[44,-78]],L,14);line([[30,-4],[44,-78]],'#C9CED6',7);ell(45,-80,9,9,'#D9588F',4);c.beginPath();c.moveTo(-34,-6);c.quadraticCurveTo(-32,28,0,28);c.quadraticCurveTo(32,28,34,-6);c.closePath();c.fillStyle='#AEB5C0';c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke();const wob=Math.sin(T0*22)*Math.min(1,v/SAFE)*3;ell(0,-6,34,10,'#8A919D',4);if(full>.05)ell(0,-6+wob*.4,30*Math.sqrt(full),8*Math.sqrt(full),col,0);c.restore()}
  c.beginPath();c.moveTo(44,PY+4);c.quadraticCurveTo(180,PY+66,316,PY+4);c.lineTo(308,H-52);c.quadraticCurveTo(180,H-26,52,H-52);c.closePath();c.fillStyle='#8A8F98';c.fill();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=L;c.stroke();line([[70,PY+34],[74,H-66]],'rgba(255,255,255,.4)',7);
  fl=fl.filter(f=>(f.vy+=1100*dt,f.x+=f.vx*dt,f.y+=f.vy*dt,f.y<H));for(const f of fl)ell(f.x,f.y,5,6,col,2);
  if(!p&&!full&&!over)arrow(180,PY-66+Math.sin(T0*6)*8,Math.PI/2,1.2);else if(p&&full>.9&&inPot)arrow(bx(),BY+116+Math.sin(T0*6)*8,-Math.PI/2,1.2);
  box(22,45,316,58,18,'#FFF9E8',5);icon9(P()[5],56,74,1);text(gone?'It all spilled!':lost?'You are spilling:':D()?'Around the mofongo, ladle the':'Over yuca and tuna, ladle the',202,65,13);fit(gone?'dip in again':lost?'slower with a full ladle':P()[0],202,90,23,236,lost||gone?'#D62828':'#9C2F0C');
  tip(full>.4?'Carry it up to the bowl':'Dip into the pot',180,H-12,15)}}},
// Wrap and tie: four flaps in order, then pull the string a long way to close the parcel.
W10(){const cy=H/2-20,N=3,DIR=[[0,1],[-1,0],[0,-1],[1,0]],LEN=230;let k=0,f=0,s=null,anim=0,wait=0,t=0,bad=0,go=false,over=false,pull=0;
 return{S:{get f(){return wait?-1:f}},down(x,y){if(wait||over)return;go=true;s=[x,y]},up(){s=null;if(f===4&&!wait)pull=0},move(x,y){if(!s||wait||over)return;const dx=x-s[0],dy=y-s[1];if(f===4){pull=clamp(dy/LEN,0,1);if(pull>.15&&Math.random()<.1)noise(.05,1500,.12);if(pull===1){s=null;wait=.9;pop(k*3+2);say('Tied!');burst(180,cy,16,'#FFD166','star',260)}return}if(Math.hypot(dx,dy)<60)return;s=null;const d=DIR[f];if((dx*d[0]+dy*d[1])/Math.hypot(dx,dy)>.75){f++;anim=1;noise(.14,900,.35);buzz(12)}else{bad++;say('Other flap!');tone(200,140,.09,.2,'triangle')}},
 draw(dt){if(go&&!over&&!wait)t+=dt;anim=Math.max(0,anim-dt*5);if(wait&&(wait-=dt)<=0){wait=0;k++;f=0;pull=0;unit();if(k===N&&!clk){k=N-1;f=4;pull=1;over=true;finish(clamp(byTime(t,16,28)-bad*.1,0,1),N+' parcels in '+Math.round(t)+' seconds')}}
  const G=['#5B8C3E','#6FA24C'];ell(180,cy,160,160,'#B8643C',6);const sc=1-.2*pull;c.save();c.translate(180,cy);c.scale(sc,sc);c.translate(-180,-cy);
  const flap=i=>{const d=DIR[i],done=i<f,u=done?(i===f-1?1-anim:1):0,out=118-u*96;c.save();c.translate(180,cy);c.rotate(Math.atan2(-d[1],-d[0]));c.beginPath();c.moveTo(58,-64);c.quadraticCurveTo(out+30,-40,out,0);c.quadraticCurveTo(out+30,40,58,64);c.closePath();c.fillStyle=G[i%2];c.fill();c.lineWidth=6;c.strokeStyle=L;c.lineJoin='round';c.stroke();c.restore()};
  for(let i=f;i<4;i++)flap(i);box(116,cy-64,128,128,18,'#6FA24C',6);ell(180,cy,48*(1-.3*pull),20,'#F4A98A',5);for(let i=0;i<f;i++)flap(i);
  if(f===4){line([[104,cy],[256,cy]],'#FFF3D6',4+pull*6);line([[180,cy-72],[180,cy+72]],'#FFF3D6',4+pull*6)}c.restore();
  if(f<4){const d=DIR[f];arrow(180-d[0]*(108+Math.sin(t*6)*8),cy-d[1]*(108+Math.sin(t*6)*8),Math.atan2(d[1],d[0]),1.3)}else{line([[180,cy+70],[180,cy+70+pull*130]],'#FFF3D6',5);ell(180,cy+78+pull*130,13,13,'#FFD166',4);if(!wait)dash([[180,cy+84],[180,cy+82+130]],'#FFF3D6',3)}
  tip(f<4?sk().t||'Fold the flaps in, follow the arrow':'Pull the string all the way down',180,cy+222,17);sub('Parcel '+(k+1)+' of '+N,180,cy+246,14)}}},
// Turn out the dome: a spot on the mould flashes red, stomp it three times, then the next one. Then flick the mould up.
W11(){const cy=H/2+56,N=3,Z=1.32,HITS=3,SP=4,AT=[[-56,26],[56,26],[-46,-34],[46,-34],[0,-4],[0,-62]],shuf=()=>[0,1,2,3,4,5].sort(()=>Math.random()-.5).slice(0,SP);let k=0,ord=shuf(),nt=0,h=0,s=null,up=0,wait=0,sum=0,over=false,sq=0,T0=0,fist=null,marks=[],t=0;
 const at=i=>[180+AT[i][0]*Z,cy+AT[i][1]*Z];
 return{S:{get spot(){return nt<SP&&!wait?at(ord[nt]):null},get lift(){return nt>=SP&&!wait}},
 down(x,y){if(wait||over)return;if(nt<SP){const p=at(ord[nt]);fist={x,y,t:0};if(Math.hypot(x-p[0],y-p[1])<52){h++;sq=1;bigStomp(.85+h*.07);burst(p[0],p[1],7,'#FFD166');for(const q of[-1,1])for(let i=0;i<3;i++)bits.push({x:180+q*120,y:cy+76,vx:q*rnd(60,190),vy:rnd(-90,-20),r:rnd(6,11),col:'#FFF3D6',kind:'puff',t:rnd(.3,.5)});marks.push({x:p[0],y:p[1],u:0});if(h===HITS){h=0;nt++;tick(nt*2);if(nt===SP)say('Now lift it!')}}else stomp(.35);return}s=[x,y]},up(){s=null;if(!wait)up=0},
 move(x,y){if(wait||over||nt<SP)return;if(!s){s=[x,y];return}s[1]=Math.max(s[1],y);up=clamp((s[1]-y)/110,0,1);if(up===1){sum++;unit();say(['Perfect dome!','Beautiful!','Out it comes!'][k%3]);smp('plop',.7,0,.9);pop(k*3+3);burst(180,cy-20,18,'#FFD166','star',260);wait=.85;s=null}},
 draw(dt){T0+=dt;if(!over)t+=dt;sq=Math.max(0,sq-dt*4.5);if(wait&&(wait-=dt)<=0){wait=0;k++;ord=shuf();nt=0;h=0;up=0;if(k===N&&!clk){k=N-1;nt=SP;up=1;over=true;finish(byTime(t,14,22),N+' domes in '+Math.round(t)+' seconds')}}
  c.save();c.translate(0,sq*sq*10); /* the table gives way once and comes back: a blow, not a shake */ell(180,cy+60*Z+8,166,40,'#FFF3D6',6);const dome=(y,col,w,b=0)=>{c.beginPath();c.moveTo(180-w,y+58*Z);c.bezierCurveTo(180-w*1.02,y-(94-b)*Z,180+w*1.02,y-(94-b)*Z,180+w,y+58*Z);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=6;c.strokeStyle=L;c.stroke()};
  if(up>0||wait){dome(cy,sk().c||'#C5DE8A',86*Z,4);for(let i=0;i<11;i++)ell(112+(i*53)%140,cy-34+(i*29)%88,8,6,sk().sp||'#8A4B2F',0);line([[128,cy-26],[142,cy-48]],'rgba(255,255,255,.6)',8)}
  const fl=wait?clamp((.85-wait)*3,0,1):0,my=cy-up*150-fl*fl*420,b=sq*sq*26;
  dome(my-4,'#D9924F',94*Z+b*.5,b);for(const q of[.45,.8])line([[180-94*Z*(.62+q*.4),my+58*Z-q*70],[180+94*Z*(.62+q*.4),my+58*Z-q*70]].map(([x,y])=>[180+(x-180)*.86,y]),'rgba(74,27,12,.22)',4);line([[112,my-10],[126,my-44]],'rgba(255,255,255,.5)',9);box(166,my-82*Z+b*.6,28,24,9,'#8A4B2F',5);
  if(nt<SP&&!wait){const[x,y]=at(ord[nt]),u=.5+.5*Math.sin(T0*16),R=33+u*5;ell(x,y+b*.5,R+9,R+7,'rgba(214,40,40,'+(.2+u*.25)+')',0);ell(x,y+b*.5,R,R*.92,mix('#D62828','#FF8A6B',u*.7),5);for(let i=0;i<HITS;i++)ell(x-16+i*16,y+b*.5,5.5,5.5,i<h?'#FFD166':'rgba(255,243,214,.55)',2.5)}
  marks=marks.filter(m=>(m.u+=dt*3.4)<1);for(const m of marks){c.beginPath();c.arc(m.x,m.y,34+m.u*44,0,TAU);c.strokeStyle='rgba(255,243,214,'+(1-m.u)+')';c.lineWidth=6*(1-m.u)+1;c.stroke()}
  if(fist){fist.t+=dt;if(fist.t<.24){const q=fist.t<.1?0:(fist.t-.1)*520;box(fist.x-17,fist.y-156-q,34,120,14,'#B8643C',5);box(fist.x-46,fist.y-52-q,92,54,17,'#D9924F',5);for(let i=-1;i<2;i++)line([[fist.x+i*22,fist.y-22-q],[fist.x+i*22,fist.y-4-q]],L,4)}else fist=null}c.restore();
  if(nt>=SP&&!wait&&!up)arrow(180,cy-150-Math.abs(Math.sin(T0*5))*12,-Math.PI/2,1.3);
  tip(nt<SP?'Stomp the red spot three times':'Swipe up to lift the mould',180,H-12,17)}}},
// Scoop: pull the scoop left and right through the tub, fast. A long pull over a fresh row rolls a round ball; a row that was just scraped is empty
// and fills up again by itself. Three balls make a bowl.
W12(){const X0=44,X1=316,Y0=H/2+22,ROWS=4,RH=53,COLS=12,CW=(X1-X0)/COLS,BY=H/2-78,FULL=6.6,GOOD=4.6,SLOT=[[-37,-12],[37,-12],[0,-44]],N=9;
 let fill=Array.from({length:ROWS},()=>Array(COLS).fill(1)),p=null,run=0,dir=0,got=0,x=180,y=Y0+RH*2,launched=0,landed=[],fly=[],out=null,inn=1,k=0,good=0,sum=0,t=0,go=false,over=false,T0=0,thin=0,last=-1,rolled=0;
 const C=()=>sk().c||['#4A1F55','#7A3F8A','#2E1238'],row=b=>clamp(Math.floor((b-Y0)/RH),0,ROWS-1),R=q=>11+20*Math.min(1,q/FULL);
 const throwIt=()=>{const q=got>=FULL?1:got>=GOOD?.7:.3;sum+=q;k++;if(q<.5){thin=1.6;say('Too thin!');tone(230,150,.1,.2,'triangle');for(let i=0;i<4;i++)bits.push({x,y,vx:rnd(-80,80),vy:rnd(-160,-60),r:rnd(3,6),col:C()[1],kind:'dot',t:.35})}else{good++;unit();thin=0;fly.push({x,y,r:R(got),s:launched++%3,u:0});pop(good%12);buzz(12)}got=0;run=0;if(!clk&&k===N){over=true;finish(sum/N,good+' of '+N+' round scoops')}};
 // Every cell on the way is taken, so a fast finger leaves no gaps. A cell less than half full is left alone, so eager scraping does not ruin the tub.
 const drag=(a,b,a1,b1)=>{const n=Math.max(1,Math.ceil(Math.abs(a1-a)/(CW*.5)));for(let i=1;i<=n;i++){const X=a+(a1-a)*i/n,r=row(b+(b1-b)*i/n),q=clamp(Math.floor((X-X0)/CW),0,COLS-1),f=fill[r][q];if(f>.52){got+=f;fill[r][q]=0;if(r*99+q!==last){last=r*99+q;noise(.05,360+got*45,.2)}}}};
 return{S:{fill,Y0,RH,get good(){return good}},
 down(a,b){if(over)return;go=true;x=clamp(a,X0+22,X1-22);y=clamp(b,Y0+20,Y0+RH*ROWS-20);p=[x,y];run=0;dir=0;got=0},
 move(a,b){if(!p||over)return;const nx=clamp(a,X0+22,X1-22),ny=clamp(b,Y0+20,Y0+RH*ROWS-20),dx=nx-x,d=Math.sign(dx);
  if(d&&d!==dir&&Math.abs(dx)>1.5){if(run>115)throwIt();else if(dir)got*=.5;run=0;dir=d}
  drag(x,y,nx,ny);run+=Math.abs(dx);rolled+=dx*.05;x=nx;y=ny;if(run>115&&(dir>0?x>=X1-26:x<=X0+26)){throwIt();dir=0}},
 up(){if(p&&run>115)throwIt();else if(p&&got>1){say('Longer pulls!')}p=null;got=0;run=0;dir=0},
 draw(dt){T0+=dt;if(go&&!over)t+=dt;thin=Math.max(0,thin-dt);inn=Math.min(1,inn+dt*4);const[c0,c1,c2]=C(),ballCol=mix(c1,'#FFFFFF',.12);
  for(const r of fill)for(let i=0;i<COLS;i++)r[i]=Math.min(1,r[i]+dt*.42);
  if(out&&(out.u+=dt*3)>1)out=null;
  const ball=(X,Y,r,a=0)=>{ell(X,Y,r,r*.95,ballCol,5);c.beginPath();c.arc(X,Y,r*.55,a+.4,a+2.6);c.lineWidth=3;c.lineCap='round';c.strokeStyle=c0;c.stroke();c.beginPath();c.arc(X,Y,r*.25,a+3,a+5);c.stroke()};
  const bowl=(ox,balls)=>{c.save();c.translate(180+ox,BY);ell(0,56,60,10,'rgba(74,27,12,.16)',0);ell(0,0,82,20,'#6E3A1E',5);for(const b of balls.slice().sort((q,w)=>q.s-w.s)){const w=1+Math.sin(b.w*12)*b.w*.16;ball(SLOT[b.s][0],SLOT[b.s][1],b.r*w,b.s*2)}
   c.beginPath();c.moveTo(-84,-2);c.bezierCurveTo(-78,40,-40,56,0,56);c.bezierCurveTo(40,56,78,40,84,-2);c.quadraticCurveTo(0,30,-84,-2);c.closePath();c.fillStyle='#A8683C';c.fill();c.lineWidth=6;c.lineJoin='round';c.strokeStyle=L;c.stroke();line([[-58,24],[-40,39]],'rgba(255,255,255,.45)',7);line([[20,34],[52,20]],'rgba(74,27,12,.28)',4);c.restore()};
  for(const b of landed)b.w=Math.max(0,b.w-dt*2.5);if(out)bowl(out.u*out.u*340,out.balls);bowl((1-inn)*-330,landed);
  // The tub from above, with the grooves of the last pulls.
  box(X0-20,Y0-18,X1-X0+40,RH*ROWS+36,38,'#D7DCE3',6);c.beginPath();c.roundRect(X0-4,Y0-4,X1-X0+8,RH*ROWS+8,26);c.fillStyle=c0;c.fill();c.lineWidth=5;c.strokeStyle=L;c.stroke();
  for(let r=0;r<ROWS;r++){const Y=Y0+RH*(r+.5);for(let i=0;i<COLS;i++){const f=fill[r][i];if(f<.95){const X=X0+CW*(i+.5);line([[Math.max(X0+22,X-CW*.5),Y],[Math.min(X1-22,X+CW*.5),Y]],mix(c2,c0,f*f),42)}}
   for(let i=0;i<COLS;i++)if(fill[r][i]>.7){const X=X0+CW*(i+.5);c.globalAlpha=(fill[r][i]-.7)*2.6;line([[X-6,Y-7+(i%3)*6],[X+6,Y-10+(i%3)*6]],c1,4);c.globalAlpha=1}}
  // The scoop: a steel cup with the ball rolling up in front of it.
  if(!over){const d=dir||1,rr=R(got);c.save();c.translate(x,y);line([[8,10],[66,86]],L,23);line([[10,13],[30,39]],'#C9CED6',12);line([[34,44],[65,85]],'#D9588F',13);ell(0,0,31,29,'#C9CED6',6);ell(0,0,21,19,'#9AA3B0',0);if(got>.4)ball(d*9,-3,rr*.95,rolled);c.restore();
   if(!p&&!go){const X=180+Math.sin(T0*4)*84;arrow(X,Y0+RH*1.5,Math.cos(T0*4)>0?0:Math.PI,1.3)}}
  fly=fly.filter(b=>{b.u+=dt*3.4;const q=Math.min(1,b.u),tx=180+SLOT[b.s][0],ty=BY+SLOT[b.s][1];ball(b.x+(tx-b.x)*q,b.y+(ty-b.y)*q-Math.sin(q*Math.PI)*46,b.r+(28-b.r)*q*.5,q*6);if(b.u<1)return true;landed.push({s:b.s,r:b.r+(28-b.r)*.5,w:1});smp('plop',.4,0,.9+b.s*.12)||noise(.06,420,.4);if(landed.length===3){out={balls:landed,u:0};landed=[];inn=0;say(['Full bowl!','Yum!','So round!'][good%4%3]);burst(180,BY-30,10,'#FFD166','star',220);tick(9)}return false});
  box(22,45,316,58,18,'#FFF9E8',5);ball(56,74,16,1);text(thin?'That row is empty:':'Scoop the',202,65,13);fit(thin?'try a fresh one':'frozen açaí',202,90,23,236,'#9C2F0C');
  tip(thin?'Up or down, to a fresh row':'Fast, left and right!',180,H-4,16)}}},
// Fan it cool: shake the fan left and right as fast as you can. Every change of direction takes heat away, but the heat creeps back,
// so slow fanning gets nowhere. A cool tray slides out and the next hot one comes in.
W13(){const cy=H/2-70,FY=H-150,NEED=13;let p=null,x=0,vx=0,dir=0,run=0,heat=1,show=1,wind=0,slow=0,n=0,t=0,cool=0,inn=1,over=false,steam=[],gust=[],T0=0,z=0;
 const RACK=()=>sk().rack;
 const swish=()=>{heat-=1/NEED;wind=Math.min(1,wind+.2);slow=0;noise(.1,700+wind*900,.2+wind*.14);buzz(5);if(gust.length<26)for(let i=0;i<3;i++)gust.push({x:180+x*.5+rnd(-70,70),y:FY-70+rnd(-10,20),v:rnd(420,640),u:0,l:rnd(24,46),s:rnd(-30,30)});
  if(heat<=0&&!cool){heat=0;cool=.001;n++;unit();pop(3+n);say(['Cool!','Nice and cool!','What a wind!'][(n-1)%3]);burst(180,cy,12,'#D7EBF2','star');if(!clk&&n===3){over=true;finish(byTime(t,11,17),'3 trays in '+Math.round(t)+' seconds')}}};
 return{S:{get heat(){return heat},get busy(){return !!cool||inn>0}},down(a){p=a;run=0;dir=0},up(){p=null},
 move(a){if(over)return;if(p===null)p=a;const dx=a-p;p=a;if(!dx)return;x=clamp(x+dx,-105,105);vx+=dx*.09;const d=Math.sign(dx);if(d!==dir){if(run>24&&!cool&&inn<=0)swish();run=0;dir=d}run+=Math.abs(dx)},
 draw(dt){const K=sk(),base=K.c||'#6B3420';T0+=dt;if(!over)t+=dt;wind=Math.max(0,wind-dt*1.1);vx*=.0006**dt;slow+=dt;if(p===null)x*=.05**dt;
  // The heat creeps back, a little faster with every tray.
  if(!cool&&inn<=0&&!over)heat=Math.min(1,heat+dt*(.2+Math.min(n,4)*.015));show+=(heat-show)*Math.min(1,dt*12);
  let dx=0;if(cool&&!over){cool+=dt;if(cool>.3)dx=-Math.pow((cool-.3)/.22,2)*340;if(cool>.52){cool=0;inn=1;heat=show=1}}else if(inn>0){inn=Math.max(0,inn-dt*4.2);dx=inn*inn*340}
  c.save();c.translate(180+dx,cy);
  const hot=q=>mix(base,'#F0491F',clamp(q,0,1)*.85);
  if(RACK()){ // Nine biscuits, they cool one after the other.
   box(-142,-92,284,190,20,'#8A8580',6);for(let i=0;i<8;i++)line([[-122+i*35,-82],[-122+i*35,88]],'#D9D4CF',5);for(let i=0;i<3;i++)line([[-132,-54+i*58],[132,-54+i*58]],'#D9D4CF',5);
   for(let i=0;i<9;i++){const X=(i%3-1)*88,Y=(Math.floor(i/3)-1)*58,q=clamp(show*9-i,0,1),w=Math.sin(T0*30+i)*wind*1.5;if(q>.05){c.globalAlpha=q*.4;ell(X+w,Y,43,31,'#FF8A3D',0);c.globalAlpha=1}ell(X+w,Y+5,35,22,mix(base,'#8A4B2F',.4),5);ell(X+w,Y,35,22,hot(q),5);for(const a of[-12,0,12])ell(X+w+a,Y-1,2.4,2.4,'rgba(74,27,12,.45)',0)}}
  else{ // A dish of chocolate: glowing and bubbling when hot, dark and shiny when cool.
   if(show>.05){c.globalAlpha=show*.35;ell(0,2,160,106,'#FF8A3D',0);c.globalAlpha=1}ell(0,10,146,94,'#D9D4CF',6);ell(0,0,146,92,'#FFF3D6',6);ell(0,2,122,72,hot(show),5);
   if(show>.25)for(let i=0;i<7;i++){const u=(T0*(.8+i*.09)+i*.31)%1,a=i*2.4,r=.25+(i%3)*.25;c.globalAlpha=(1-u)*show;ell(Math.cos(a)*r*115,2+Math.sin(a)*r*66,4+u*11,3+u*8,mix(hot(show),'#FFFFFF',.3),2)}c.globalAlpha=1;
   c.globalAlpha=clamp(1.1-show*1.3,0,1);c.beginPath();c.ellipse(-22,-14,74,36,-.1,Math.PI*1.05,Math.PI*1.6);c.lineCap='round';c.lineWidth=8;c.strokeStyle='rgba(255,255,255,.7)';c.stroke();c.globalAlpha=1;
   for(let i=0;i<2;i++){c.beginPath();c.ellipse(Math.sin(T0*9)*wind*4,4,50+i*32,24+i*18,0,.3,2.4);c.lineWidth=4;c.strokeStyle='rgba(74,27,12,.25)';c.stroke()}}
  c.restore();
  // Steam: the hotter the more. The wind blows it away.
  if(!cool&&Math.random()<dt*24*show&&steam.length<34)steam.push({x:180+dx+rnd(-105,105),y:cy+rnd(-55,45),u:0,r:rnd(9,16),s:rnd(0,TAU)});
  steam=steam.filter(q=>(q.u+=dt*(1+wind*1.2),q.y-=dt*(70+wind*330),q.x+=Math.sin(q.s+q.u*7)*dt*30+(q.x-180)*dt*wind*2.2,q.u<1));for(const q of steam){c.globalAlpha=(1-q.u)*.8;ell(q.x,q.y,q.r*(1+q.u),q.r*(1+q.u),'#FFF9EE',0)}c.globalAlpha=1;
  gust=gust.filter(q=>(q.y-=q.v*dt,q.x+=q.s*dt,q.u+=dt*2.2,q.u<1));for(const q of gust){c.globalAlpha=1-q.u;line([[q.x,q.y],[q.x+q.s*.1,q.y-q.l]],'#FFFFFF',5)}c.globalAlpha=1;
  if(!cool&&inn<=0&&heat>.6){z+=dt;if(z>.2){z=0;noise(.05,4200,.05*heat)}}
  bar(1-show,cy+124,'#8EC5E8');
  // The woven straw fan.
  c.save();c.translate(180+x,FY+76);c.rotate(clamp(x*.0042+vx*.05,-.75,.75));const sq=1-Math.min(.3,Math.abs(vx)*.03);c.scale(sq,1);
  line([[0,-6],[0,62]],L,22);line([[0,-6],[0,60]],'#8A4B2F',12);
  const leaf=()=>{c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-46,2,-80,-34,-70,-82);c.bezierCurveTo(-58,-124,58,-124,70,-82);c.bezierCurveTo(80,-34,46,2,0,8);c.closePath()};leaf();c.fillStyle='#EFC46A';c.fill();c.save();c.clip();for(let a=-6;a<7;a++)for(let b=0;b<8;b++)if((a+b)%2===0){c.fillStyle='#D9A03F';c.fillRect(a*14-7,-122+b*17,14,17)}c.fillStyle='#D9588F';c.fillRect(-90,-74,180,11);c.fillStyle='#5B8C3E';c.fillRect(-90,-56,180,7);c.restore();leaf();c.lineWidth=6;c.strokeStyle=L;c.stroke();c.restore();
  if(!n&&t<2.2&&wind<.2)for(const q of[-1,1]){const X=180+q*(138+Math.sin(T0*9)*6),Y=FY+20;for(const[w,k]of[[15,L],[7,'#FFD166']])line([[X-q*10,Y-13],[X+q*4,Y],[X-q*10,Y+13]],k,w)}
  tip(slow>.55&&t>1.6&&!cool&&inn<=0?'Faster! It is heating up again':'Fan left and right, really fast',180,H-8,17)}}},
// Fry: the finger moves the basket. Dip it, watch the bubbles (raw food bubbles hard, golden food hardly), pull it all the way up when it is golden.
// A little lift is a look; it cooks only in the oil. Let go in the oil and the basket stays there.
W14(){const OY=H/2+66,BOT=OY+150,RIM=OY-40,PW=126,REST=OY-122,OUT=REST-62,LOW=OY+84,K=FRY[dish&&dish.name]||FRY.Mofongo,N=4,SP=[[-42,9],[0,13],[42,9],[-22,-13],[22,-13]];
 let y=REST,ty=REST,s=null,v=0,need=0,wait=0,slide=0,n=0,k=0,over=false,t=0,go=false,T0=0,bub=[],zb=0,wet=false,sum=0,fly=0,res=null,drip=0,vy=0,smoke=[];
 const oil=simmer('fryF'),bo=simmer('bubble');
 const load=()=>{v=0;need=rnd(2,3.3);y=ty=REST;s=null;wet=false;res=null};load();
 const serve=()=>{const q=v<.6?0:v<.86?1:v<=1.2?3:v<=1.5?1:0;res=q;sum+=q/3;k++;wait=.75;fly=0;if(q===3){n++;unit();pop(n*2+3);burst(180,y,16,'#FFD166','star',250);say(['Golden!','Crispy!','Perfect!'][n%3])}else{tone(210,140,.14,.25,'triangle');say(v<.6?'Still raw!':v<1?'A bit pale':v<=1.5?'A bit dark':'Burnt!')}buzz(14)};
 return{S:{get v(){return v},get y(){return y},get wait(){return wait>0||slide>.05},OY,OUT,REST,LOW},
 off(){oil.stop();bo.stop()},down(a,b){if(!wait&&!over)s={b,y:ty}},up(){s=null;if(!wait&&ty<OY-20)ty=REST},
 move(a,b){if(!s||wait||over)return;go=true;ty=clamp(s.y+(b-s.b)*1.25,OUT-20,LOW)},
 draw(dt){T0+=dt;if(go&&!over)t+=dt;slide=Math.max(0,slide-dt*4);const py=y;y+=(ty-y)*Math.min(1,dt*18);vy=(y-py)/Math.max(dt,.001);
  const inn=clamp((y+16-OY)/40,0,1),wild=v<.55?1:clamp(1-(v-.55)/.5,.1,1);
  if(!wait&&!over){if(inn>.6)v+=dt/need;
   if(inn>.3&&!wet){wet=true;smp('boil',.45,0,rnd(.95,1.1));noise(.18,3800,.25);for(let i=0;i<9;i++)bits.push({x:180+rnd(-80,80),y:OY-4,vx:rnd(-90,90),vy:rnd(-260,-120),r:rnd(3,6),col:'#FFD166',kind:'dot',t:rnd(.35,.6)});buzz(10)}else if(inn<.05&&wet){wet=false;drip=.7}
   if(y<OUT+8&&ty<OUT+8){if(v>.12)serve();else{ty=REST;s=null;say('Dip it in first!')}}}
  oil.set(over?0:.28+inn*.5*wild);bo.set(over?0:inn*.6*wild);
  if(wait){fly+=dt;if((wait-=dt)<=0){wait=0;if(!clk&&k===N){over=true;finish(sum/N,n+' of '+N+' batches golden')}else{slide=1;load()}}}
  // Many big bubbles while it is raw, a few small ones when it is golden, smoke when it is too long in.
  zb+=dt*inn*(6+wild*52);while(zb>1){zb--;bub.push({x:180+rnd(-84,84),y:y+rnd(-10,30),r:rnd(2.5,4)+wild*rnd(1,5),w:rnd(0,9)})}bub=bub.filter(b=>{b.y-=dt*(120+b.r*14);b.x+=Math.sin(T0*9+b.w)*.6;return b.y>OY-2});
  if(v>1.2&&inn>.5&&Math.random()<dt*14)smoke.push({x:180+rnd(-60,60),y:OY-10,r:rnd(8,14),t:0});smoke=smoke.filter(q=>(q.t+=dt)<1.1);
  if(drip>0){drip-=dt;if(Math.random()<dt*22)bits.push({x:180+rnd(-66,66),y:y+34,vx:0,vy:60,r:3,col:'#F2B632',kind:'dot',t:.4})}
  // The pot, cut open: walls, oil, then the basket, then the oil again as a thin veil over what is in it.
  for(const q of[-1,1]){line([[180+q*(PW+4),RIM+34],[180+q*(PW+24),RIM+34]],L,20);line([[180+q*(PW+4),RIM+34],[180+q*(PW+24),RIM+34]],'#5A5F73',10)}
  const pot=()=>{const r=26;c.beginPath();c.moveTo(180-PW,RIM);c.lineTo(180-PW,BOT-r);c.quadraticCurveTo(180-PW,BOT,180-PW+r,BOT);c.lineTo(180+PW-r,BOT);c.quadraticCurveTo(180+PW,BOT,180+PW,BOT-r);c.lineTo(180+PW,RIM)};
  for(let i=0;i<5;i++){const h=15+Math.sin(T0*13+i*2)*5;drop(100+i*40,BOT+22,h*.6,i%2?'#FFD166':'#F46036')}
  c.lineCap=c.lineJoin='round';pot();c.lineWidth=21;c.strokeStyle=L;c.stroke();c.lineWidth=11;c.strokeStyle='#5A5F73';c.stroke();c.fillStyle='#FFF3D6';c.fill();
  const surf=()=>{c.beginPath();c.moveTo(180-PW,BOT-22);c.lineTo(180-PW,OY);for(let x=-PW;x<=PW;x+=14)c.lineTo(180+x,OY+Math.sin(x*.09+T0*(5+inn*wild*8))*(1.5+inn*wild*3.5));c.lineTo(180+PW,BOT-22);c.quadraticCurveTo(180+PW,BOT,180+PW-22,BOT);c.lineTo(180-PW+22,BOT);c.quadraticCurveTo(180-PW,BOT,180-PW,BOT-22);c.closePath()};
  surf();c.fillStyle='#F7C548';c.fill();
  const col=v<1?mix(K.raw,K.done,clamp((v-.15)/.85,0,1)):v<=1.2?K.done:mix(K.done,'#3A1A10',clamp((v-1.2)/.5,0,1));
  const food=(X,Y,kk,cc)=>{for(let i=0;i<5;i++){const[a,b]=SP[i];if(K.kind==='drop')drop(X+a*kk,Y+(b-1)*kk,17*kk,cc);else foodPiece(K.kind,X+a*kk,Y+b*kk,[.2,-.3,.4,-.1,.3][i],cc,.8*kk)}};
  const ox=slide*380+(wait?fly*fly*760:0),ry=wait?-Math.sin(Math.min(1,fly*1.6)*1.6)*8:0;c.save();c.translate(ox,ry);
  line([[232,y-6],[318,y-128]],L,20);line([[236,y-12],[290,y-88]],'#A8B0BD',9);line([[288,y-86],[317,y-126]],'#F46036',10);
  food(180,y,1,col);
  c.beginPath();c.moveTo(94,y-22);c.lineTo(108,y+36);c.lineTo(252,y+36);c.lineTo(266,y-22);c.lineWidth=11;c.strokeStyle=L;c.stroke();c.lineWidth=5;c.strokeStyle='#C9CED6';c.stroke();for(let i=1;i<6;i++)line([[94+i*28.6,y-12],[108+i*24,y+34]],'rgba(74,27,12,.45)',2.5);for(const q of[4,20])line([[100+q*.24,y+q-4],[260-q*.24,y+q-4]],'rgba(74,27,12,.45)',2.5);line([[92,y-22],[268,y-22]],L,10);line([[93,y-22],[267,y-22]],'#C9CED6',4);
  if(res===3||(!wait&&inn<.1&&v>=.86&&v<=1.2))for(let i=0;i<3;i++)star(128+i*52,y-34-(i%2)*12+Math.sin(T0*8+i)*3,8,'#FFD166',3);
  c.restore();
  if(inn>0||y>OY-40){surf();c.fillStyle='rgba(240,172,40,.6)';c.fill()}
  for(const b of bub)ell(b.x,Math.max(b.y,OY),b.r,b.r,'rgba(255,249,232,.85)',2);
  if(inn>.4)for(let i=0;i<10*wild;i++)ell(100+i*18+Math.sin(T0*7+i*3)*5,OY-2+Math.sin(T0*11+i)*3,4+wild*5,3+wild*4,'#FFF9E8',2.5);
  for(const q of smoke){c.globalAlpha=(1-q.t/1.1)*.6;ell(q.x+Math.sin(q.t*5)*8,q.y-q.t*110,q.r*(1+q.t),q.r*(1+q.t),'#6B6470',0)}c.globalAlpha=1;
  // Up to here means: take it out.
  if(!wait&&!over&&v>.12){const Y=OUT-14;dash([[40,Y],[320,Y]],inn<.1?'#2F6B1E':'rgba(156,47,12,.55)',5);if(inn>.5&&wild<.35||inn<.1&&v>.86)arrow(50,OY-70-Math.abs(Math.sin(T0*6))*12,-Math.PI/2,1.1)}
  if(!v&&!wait&&slide<.1&&y<OY-40)arrow(50,OY-80+Math.abs(Math.sin(T0*5))*12,Math.PI/2,1.1);
  if(!wait){box(22,45,316,58,18,'#FFF9E8',5);if(K.kind==='drop')drop(56,75,14,K.done);else foodPiece(K.kind,56,74,.3,K.done,.75);text(inn>.4?(v>1.2?'Oh no, smoke!':'Fewer bubbles means'):v>.12?'Pull it all the way up when':'Dip it in the hot oil:',202,65,13);fit(inn>.4?(v>1.2?'Quick, pull it up!':"it's nearly golden"):v>.12?"it's golden":K.name,202,90,23,236,'#9C2F0C')}
  tip(wait?'Next basket!':inn>.4?'Watch the bubbles, pull it up':v>.12?(v<.86?'Too pale, dip it again':v<=1.2?'Golden! Pull it up!':'Too dark! Pull it up!'):'Pull the basket down',180,H-8,17)}}},
 // The pot: stir until it is cooked, and scrape the spots that start to burn on the way.
 // W16 is brigadeiro, which thickens until the bottom stays visible. W17 is the broth for encebollado, which stays thin.
 W16(){return this.pot(false)},
 W17(){return this.pot(true)},
 pot(broth){const cy=H/2-10,PR=112,DUR=clk?clk.all*.82:26,MAX=60,NEED=330,TIMES=clk?[2.5,8,14,20].map(q=>q*DUR/26):[2.5,7,11.5,16,19.5,23.5],POS=[[-52,-34],[56,28],[-30,58],[44,-52],[-60,24],[18,-6]];
  let lp=null,t=0,px=180,py=cy,ang=0,acc=0,sp=0,swirl=0,stick=0,sn=0,okN=0,burnN=0,stuckN=0,spots=[],over=false,p=0,tr=[],rim=false,clink=-9;
  const clampP=(x,y)=>{const dx=x-180,dy=y-cy,d=Math.hypot(dx,dy);return d>PR-8?[180+dx/d*(PR-8),cy+dy/d*(PR-8)]:[x,y]};
  // Sounds are made from the motion: a low, thick drag and glop every quarter turn of the big circle, a dull scratch while you circle on a burning spot.
  const pot=simmer();
  let was=0;const scrape=v=>{if(!on()||ac.currentTime-was<.3)return;was=ac.currentTime;smp('scrape',.8*v,0,rnd(.92,1.08))||tone(rnd(200,250),150,.05,.12*v)};
  // A sizzle that swells while any spot burns: the cue that something is catching on the bottom.
  const sizzleTo=v=>{const b=on()&&clips.fryA&&clips.fryA[0];if(!b)return;if(!lp){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g).connect(out());s.start();lp={s,g}}lp.g.gain.setTargetAtTime(v,ac.currentTime,.15)};
  return{S:{get trail(){return tr}},down(x,y){tr=[];[px,py]=clampP(x,y);ang=Math.atan2(py-cy,px-180)},
  move(x,y){if(over)return;const q=clampP(x,y),d=Math.hypot(q[0]-px,q[1]-py);px=q[0];py=q[1];const a=Math.atan2(py-cy,px-180);if(Math.hypot(px-180,py-cy)>38)acc+=turn(ang,a);ang=a;
   if(d>3)tr.push({x:px,y:py,t});const edge=Math.hypot(px-180,py-cy);if(edge>PR-18&&!rim){rim=true;if(t-clink>.6){clink=t;smp('tink',.4,0,1)||tone(1500,1200,.07,.12,'triangle')}}else if(edge<PR-40)rim=false;
   for(const o of spots){if(o.done)continue;if(Math.hypot(px-o.x,py-o.y)>o.r+10){o.a=null;continue}o.a=1;if(d<60){o.prog+=d;if(d>8)scrape(.6)}
    if(o.prog>=NEED){o.done=1;o.t=0;okN++;unit();tick(okN*2);say('Not burnt!');burst(o.x,o.y,10,'#FFD166','star')}}},
  up(){acc=0},
  off(){pot.stop();if(lp){try{lp.s.stop()}catch(_){}lp=null}},
  draw(dt){const K=sk();t+=dt;pot.set(over?0:.55);sp=sp*.8+(acc/Math.max(dt,.001))*.2;acc=0;sizzleTo(over?0:Math.max(0,...spots.filter(o=>!o.done).map(o=>.12+o.burn*.5),0));const circ=Math.abs(sp)>2.4;
   if(!over){while(sn<TIMES.length&&t>=TIMES[sn]){const q=POS[sn];spots.push({x:180+q[0],y:cy+q[1],r:36,burn:.02,done:0,t:0,prog:0,sg:0,a:null});sn++;tone(520,520,.08,.12,'triangle')}
    for(const o of spots){if(o.done){o.t+=dt;continue}o.burn+=dt*.2;if(o.burn>=1){o.done=2;o.t=0;burnN++;say('Burnt!');tone(180,90,.25,.3,'sawtooth');buzz(40);burst(o.x,o.y,8,'#4A1B0C')}}
    const live=spots.some(o=>!o.done),busy=spots.some(o=>!o.done&&o.a!=null);
    if(circ)stick=Math.max(0,stick-dt*.5);else if(!busy)stick+=dt*.25;
    if(stick>=1){stick=.45;stuckN++;say('It is starting to burn!');tone(200,120,.18,.25,'sawtooth');buzz(30)}
    // It only thickens while the spoon works, so standing still never finishes the dish.
    if(circ||busy)p=Math.min(1,p+dt/DUR);
    const cooked=p>=1&&sn===TIMES.length&&!live;
    if(cooked||t>=MAX){over=true;if(cooked)say(broth?'The broth is ready!':K.soup?'Thick and shiny!':'You see the bottom!');const s=Math.max(0,(cooked?okN/TIMES.length:.3*p)-stuckN*.08);finish(s,okN+' of '+TIMES.length+' spots rescued'+(stuckN?' · '+stuckN+' scares':''))}}
   if(over&&clk&&msg)msgT=Math.max(msgT,.6); // cooked before the time is up: the words stay, so it is clear that nothing is left to do
   swirl+=dt*(.4+Math.min(Math.abs(sp),9)*.5)*(sp<0?-1:1);
   ell(180,cy+PR*.82,PR+6,26,'rgba(74,27,12,.25)',0);ell(180,cy,PR+12,PR+12,'#8A8F98',6);ell(180,cy,PR,PR,K.soup||broth?mix(K.soup||'#F7C65B',K.soup||'#E07B2A',p):mix('#B8784A','#5A2A16',p),5);ell(180,cy,PR-3,PR-3,'rgba(30,8,0,'+Math.min(1,stick)*.35+')',0);
   // The spoon's trail shows the bottom of the pot; the thicker it gets, the slower it closes again.
   const heal=.3+p*p*5;tr=trail(tr.filter(q=>over||t-q.t<heal),55+30*p);c.save();c.beginPath();c.arc(180,cy,PR-3,0,TAU);c.clip();for(let i=1;!broth&&i<tr.length;i++){const a=Math.min(over?1:1-(t-tr[i].t)/heal,tr[i].k);line([[tr[i-1].x,tr[i-1].y],[tr[i].x,tr[i].y]],K.soup?mix(K.soup,'#FFFFFF',.28):p>.85?'#C9CDD3':'#A9714A',6+24*p*Math.min(1,a*1.6))}c.restore();
   if(broth)for(let i=0;i<9;i++){const a=swirl*.6+i*2.4,e=28+(i*37)%70;ell(180+Math.cos(a)*e,cy+Math.sin(a)*e,i%3?9:13,i%3?5:9,i%3?'#C9478A':'#FFF3D6',3)}
   for(let i=0;i<4;i++){const a=swirl+i*TAU/4;c.beginPath();c.arc(180,cy,PR*(.35+i*.15),a,a+1.5);c.strokeStyle='rgba(255,243,214,.55)';c.lineWidth=5;c.lineCap='round';c.stroke()}
   for(const o of spots){if(o.done===1){ell(o.x,o.y,o.r*Math.max(0,1-o.t*2),o.r*Math.max(0,1-o.t*2),'#FFD166',0);continue}const b=o.done===2?1:o.burn;ell(o.x,o.y,o.r*(.6+b*.4),o.r*(.6+b*.4),mix(K.soup||(broth?'#E07B2A':'#5A2A16'),'#140603',.4+b*.55),3);if(!o.done){c.beginPath();c.arc(o.x,o.y,o.r+6+Math.sin(t*9)*3,0,TAU);c.strokeStyle='rgba(244,96,54,'+(.4+b*.6)+')';c.lineWidth=4;c.stroke();const pg=clamp(o.prog/NEED,0,1);if(pg>.01){c.beginPath();c.arc(o.x,o.y,o.r+16,-Math.PI/2,-Math.PI/2+pg*TAU);c.strokeStyle='#5B8C3E';c.lineWidth=7;c.lineCap='round';c.stroke()}if(b>.4)for(let i=0;i<2;i++)ell(o.x+Math.sin(t*3+i*2)*10,o.y-30-((t*40+i*30)%50),6,6,'rgba(120,120,120,.45)',0)}}
   spoon(px,py);
   const hotSpot=spots.find(o=>!o.done);if(hotSpot&&!over){const a=t*7;arrow(hotSpot.x+Math.cos(a)*(hotSpot.r+4),hotSpot.y+Math.sin(a)*(hotSpot.r+4),a+Math.PI/2,.75)}
   if(cook()){box(22,45,316,58,18,hotSpot?'#FFE0D2':'#FFF9E8',5);ell(56,74,15,15,hotSpot?'#3A1A10':K.soup||(broth?'#E07B2A':'#6B3420'),3.5);if(hotSpot)for(const q of[-6,4])line([[56+q,58],[60+q,51],[56+q,46]],'#D62828',3);text(hotSpot?'It is burning! Put the spoon on it and':'Keep the spoon moving, stir',202,65,13);fit(hotSpot?'rub the dark spot':dish.name==='Encebollado'?'tomato and onion':dish.name==='Colada'?'the purple colada':'milk and cocoa',202,90,23,236,hotSpot?'#D62828':'#9C2F0C')}
   tip(over?'Done!':spots.some(o=>!o.done)?'Scrape the burning spot!':p<.4?K.t||'Stir in big circles':broth?(p<.8?'It smells good…':'Almost ready!'):p<.8?'It gets thicker…':K.soup?'Almost ready!':'Almost! Look for the bottom',180,cy-PR-34,20);
   box(60,cy+PR+34,240,14,7,'#FFF3D6',3);box(62,cy+PR+36,Math.max(0,236*(1-stick)),10,5,stick>.7?'#F46036':'#5B8C3E',0);sub('Keep stirring or it burns',180,cy+PR+68,13);
   sub('Rescued '+okN+' · burnt '+burnN,180,cy+PR+94,14);bar(p,cy+PR+104);sub(dish&&(!dish.mix||dish.mix==='dish')?dish.full||dish.name:broth?'Encebollado: the broth':'Brigadeiro: how thick it is',180,cy+PR+138,13)}}}
});
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height-headH()]};
// A recipe is a list of toys played one after another; the stars of all steps make the dish.
let dish=null;
// ---- Try-outs: one long run of random moves while the music plays through. ----
// mix 'song': Latin Life alone (82 BPM, first beat at 0.01 s, measured). mix 'build': no song, one more instrument every two moves.
// In both, the rhythm moves take the music's tempo and beat and drop their own backing, so only one music plays.
const SONG={url:'audio/M23.mp3',bpm:82,first:.01},RUN=150,BEAT=['B5','L4','L7','L12','L3'],CALM=['N1','J10','C1','C2','C3','J7','J9','L11','L5','L9','L6','L8','L1','L2','L10','J2','J4','J5','L13'];
let song=null,songBuf=null,mus=null,held=false,shared=false,paused=false; // paused: the settings are open over the game (Toys.pause). held: frozen and silent while a countdown runs. shared: ac belongs to the page around us
// A dish can bring its own song: recipe.song={url,bpm,first,from}. from cuts the start of the file; first is the first beat after it.
// loop=[a,b] (songs/loops.py): a long dish jumps from b back to a, so the quiet intro and the fade-out are not repeated.
const BASE={...SONG,from:0,loop:null,beats:null,acc:null};
const mixed=()=>!!(dish&&dish.mix),tempo=d=>mixed()?60/(dish.mix==='build'?100:SONG.bpm):d,elapsed=()=>mus?Math.max(0,sec()-mus.t0):0;
// Calm and beat moves take turns, starting calm so the music is running before the first rhythm move.
function mixList(){const sh=a=>[...a].sort(()=>Math.random()-.5),x=sh(CALM),y=sh(BEAT),l=[];while(x.length){l.push(x.shift());if(y.length)l.push(y.shift())}return l}
function loadSong(){const u=SONG.url;if(!song)song=fetch(u).then(r=>{if(!r.ok&&r.status)throw 0; /* status 0: a file inside the phone app */ return r.arrayBuffer()}).then(a=>new Promise((y,n)=>ac.decodeAudioData(a,y,n))).then(x=>{const q=SONG.loop;if(q&&u===SONG.url){const r=x.sampleRate,L=Math.round(q[0]*r),J=Math.min(x.length,Math.round(q[1]*r)),F=Math.min(Math.round(.08*r),L);
  for(let k=0;k<x.numberOfChannels;k++){const d=x.getChannelData(k);for(let i=0;i<F;i++){const a=(i+1)/F;d[J-F+i]=d[J-F+i]*(1-a)+d[L-F+i]*a}}}if(u===SONG.url)songBuf=x}).catch(()=>{song=null;songAt=performance.now()+5000})}
let songAt=0; // after a failed download: not again in every picture
let results=null,resultsSrc=null; // recipe.results={url}: a loop for the final score screen
function loadResults(u){results=null;fetch(u).then(r=>{if(!r.ok&&r.status)throw 0; /* status 0: a file inside the phone app */ return r.arrayBuffer()}).then(a=>new Promise((y,n)=>ac.decodeAudioData(a,y,n))).then(b=>{results=b}).catch(()=>{})}
function playResults(){if(!results||!on())return;const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;s.buffer=results;s.loop=true;g.gain.setValueAtTime(.001,t+.3);g.gain.linearRampToValueAtTime(songGain(dish.results.url),t+1.5);s.connect(g).connect(out('music'));s.start(t+.3);resultsSrc=s}
function musicStop(){if(resultsSrc){try{resultsSrc.stop()}catch(_){}resultsSrc=null}if(mus&&mus.src)try{mus.src.stop()}catch(_){}mus=null}
// The dish is done: the song plays on while the stars drop in, then it dies away and stays silent until the tap, so it feels like an end. The kitchen's song starts again after that.
function musicFade(){if(cook()&&mus&&mus.gain){const g=mus.gain.gain,t=ac.currentTime;g.setValueAtTime(g.value,t);g.setValueAtTime(g.value,t+.7);g.linearRampToValueAtTime(.0001,t+3.2);try{mus.src.stop(t+3.3)}catch(_){}return}if(cook())return;
 if(mus&&mus.gain){mus.gain.gain.setValueAtTime(mus.gain.gain.value,ac.currentTime);mus.gain.gain.linearRampToValueAtTime(.001,ac.currentTime+(results?.3:4))}else if(mus)mus.off=true;if(dish&&dish.results)playResults()}
// No song (not loaded, or the sound is asleep): the same clock without a source, so every step finds its beats.
function hum(){if(mus||!cook()||dish.only!=null||!ac)return;mus={t0:sec()-(dish.time||0),src:null,gain:null,hum:true};dish.off=0}
function musicTick(){if(held||!mixed()||cook()&&end&&end.dish&&!mus)return;if(!on()){if(dumb())hum();return}const isSong=dish.mix!=='build';if(isSong&&!songBuf){if(performance.now()>songAt)loadSong();hum();return}
 if(mus&&mus.hum&&!mus.broken){if(end&&end.dish)return;rejoin()}if(mus&&mus.broken)return;
 if(!mus){mus={t0:ac.currentTime+.1,n:0,src:null,gain:null};if(isSong){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=songBuf;s.loop=true;s.loopStart=SONG.loop?SONG.loop[0]:SONG.from;s.loopEnd=SONG.loop?SONG.loop[1]:songBuf.duration;g.gain.value=songGain(SONG.url);s.connect(g).connect(out('music'));const late=cook()&&dish.only==null&&dish.time>.5,skip=dish.only!=null?Math.max(0,SONG.first+dish.plan[dish.only].at-.3):late?SONG.first+dish.time:0;let at=SONG.from+skip;if(at>=s.loopEnd)at=s.loopStart+(at-s.loopStart)%(s.loopEnd-s.loopStart);if(late)dish.off=0; /* the sound came back late: join the song where the cooking is */s.start(mus.t0,at);mus.src=s;mus.gain=g;mus.t0+=SONG.first-skip}mus.t=mus.t0}
 if(isSong||mus.off)return;const L4=1+Math.floor(dish.i/2),spb=.6;
 while(mus.t<ac.currentTime+.16){const t=mus.t,s=mus.n%16,beat=s%4===0;if(t>ac.currentTime-.05){
  if(s===0||s===8)tone(110,109,.5,.14,'triangle',t);if(beat)kick(t,.3);if(L4>1&&BASS[s])tone(BASS[s],BASS[s]*.99,.24,.24,'triangle',t);if(L4>2){noise(.035,7000,s%2?.05:.1,t);if(CLAVE.includes(s))tone(2100,2000,.04,.07,'triangle',t)}if(L4>3&&KEYS[s])tone(KEYS[s],KEYS[s],.16,.08,'triangle',t);if(L4>4){const q=mus.n%64,f=q%2?0:PAN[q/2];if(f){tone(f,f,.34,.1,'sine',t);tone(f*2,f*1.995,.2,.05,'sine',t)}}if(L4>5&&s%8===4)noise(.06,1200,.3,t)}
  mus.n++;mus.t+=spb/4}}
// Eyes like a lying D: a calm upper lid covers the top of a big soft pupil, so nobody stares. Round eyes with a small dot looked frightening.
// 0 friendly, 1 doubting look to the side, 2 smiling eyes, 3 and 4 closed for joy. They blink now and then.
function eye(s,n,t,w=10){const x=s*15;c.lineCap=c.lineJoin='round';
 if(n>=3){c.beginPath();c.moveTo(x-9,2);c.quadraticCurveTo(x,-13,x+9,2);c.lineWidth=4.5;c.strokeStyle=L;c.stroke();return}
 if(!calm.matches&&(t+1)%3.4<.13){c.beginPath();c.moveTo(x-w,0);c.quadraticCurveTo(x,5,x+w,0);c.lineWidth=4;c.strokeStyle=L;c.stroke();return}
 const top=n===1?-5:-8,low=n===2?9:12,gx=n===1?3.2:0,lid=()=>{c.moveTo(x-w,top+(s<0?1.5:0));c.quadraticCurveTo(x,top-(n===1?0:3),x+w,top+(s>0?1.5:0))};
 c.beginPath();lid();if(n===2)c.bezierCurveTo(x+w,low-1,x+w*.5,low-3,x,low-3),c.bezierCurveTo(x-w*.5,low-3,x-w,low-1,x-w,top+(s<0?1.5:0));else c.bezierCurveTo(x+w,low+1,x-w,low+1,x-w,top+(s<0?1.5:0));c.closePath();c.fillStyle='#FFF9EE';c.fill();
 c.save();c.clip();ell(x+gx,top+7,5.4,6.4,L,0);ell(x+gx+1.9,top+4.6,2.1,2.1,'#FFFFFF',0);c.restore();c.lineWidth=2.5;c.strokeStyle=L;c.stroke();c.beginPath();lid();c.lineWidth=4;c.stroke()}
function grandma(x,y,n,t){const bob=calm.matches?0:n===3?Math.abs(Math.sin(t*8))*14:n===2?Math.sin(t*7)*4:0,tilt=calm.matches?0:n===3?Math.sin(t*8)*.18:0;c.save();c.translate(x,y-bob);c.rotate(tilt);
 ell(0,-40,22,20,'#D9D4CF',4);ell(0,0,40,40,'#D9924F',5);ell(0,-26,34,16,'#D9D4CF',4);
 for(const s of[-1,1]){eye(s,n,t);const up=n===1&&s===1?9:0;line([[s*15-9,-17-up],[s*15+9,-17-up-(up?3:0)]],L,4)}
 if(n===3){ell(0,19,13,10,'#9C2F0C',4)}else if(n===2)line([[-12,16],[0,23],[12,16]],L,4);else if(n===0)line([[-9,18],[0,22],[9,18]],L,4);else line([[-10,20],[10,18]],L,4);c.restore()}
// The stars come from the person who lives where the dish is from: dish.host=[face, name], faces from cast.js. Grandma steps in where none is given.
const BRAZIL=['Brigadeiro','Pão','Açaí','Coxinha','Moqueca'];let cast=null,castC=null;
function host(x,y,n,t){if(!window.CAST||!dish.host)return grandma(x,y,n,t);if(castC!==c){cast=CAST(c);castC=c}c.save();c.translate(x,y+4);c.scale(.84,.84);cast.face(0,0,n,t,cast.LOOKS[dish.host[0]]);c.restore()}
const makeToy=()=>inGame(()=>T[id]());
// Seconds per step. The rest get 20. A step plus its break is a whole number of bars, so every step starts on the first beat of a bar,
// and long recipes get shorter steps, so the song is not over before the food is.
const SECS={W1:15,J9:15,W4:15,L11:15,J2:15,W8:15,N1:15,J4:15,J11:15,L5:15,W12:15,W17:15,W19:15,W13:12,W15:15,W7:15};
function makePlan(){if(dish.fullIds)return planOf(dish.fullIds);return planOf(dish.ids)}
function planOf(list){const beat=60/SONG.bpm,bar=beat*4,ids=list.filter(k=>k!=='Z1'),rest=beat*2*Math.ceil(4.2/(beat*2)),
  room=(SONG.loop?SONG.loop[1]:songBuf?songBuf.duration:1e9)-SONG.from-SONG.first+(SONG.again||0),R=Math.round(rest/beat), // again: seconds at the end that may play from the loop, for a song whose quiet intro is skipped
  bars=ids.map(k=>Math.round(((k==='B5'?beat*52:SECS[k]||20)+rest)/bar)),least=Math.ceil((10+rest)/bar),keep=ids.map(k=>k==='B5');
 while(bars.reduce((a,n)=>a+n,0)*bar>room){const i=bars.reduce((m,n,j)=>!keep[j]&&n>least&&(m<0||n>bars[m])?j:m,-1);if(i<0)break;bars[i]--}
 let b=0;return ids.map((k,i)=>{const nb=b+bars[i]*4,o={b,eb:nb-R,nb,at:beatTime(b),end:beatTime(nb-R),next:beatTime(nb)};b=nb;return o})}
// Seconds since the song's first beat. Without sound the frames count, so the game still runs.
function runTime(dt){if(held)return;if(!mus){dish.time=(dish.time||0)+dt;return}
 if(dish.off==null)dish.off=dish.time||0;dish.time=dish.off+elapsed()}
const fresh=()=>{if(toy&&toy.off)toy.off();end=null;bits=[];shake=0;msgT=0;tipNow='';const t=dish&&dish.timed,q=dish&&dish.cook&&TIMED[id]&&(dish.plan=dish.plan||makePlan())[dish.i];
 clk=q?{all:q.end-q.at,left:q.end-Math.max(q.at,dish.time||0),n:0,missed:0,again:0}:t&&TIMED[id]?{all:t.times[id]||20,left:t.times[id]||20,n:0,missed:0,again:0}:null;toy=makeToy()};
const clkStars=()=>{const k=clk.all/20,n=clk.n;if(BEATS.includes(id)){const h=n/Math.max(1,n+clk.missed);return n<2?1:h>=.8?3:h>=.5?2:1}if(cook()&&SOLO.includes(id))return clk.q||1;return TIMED[id].slice(1).filter(v=>n>=Math.max(1,Math.round(v*k))).length};
function stepClock(dt){if(cook())runTime(dt);if(!clk||end)return;if(cook())clk.left=dish.plan[dish.i].end-(dish.time||0);else if(dish.started)clk.left-=dt;
 if(clk.again&&(clk.again-=dt)<=0){clk.again=0;if(clk.left>.5){if(toy.off)toy.off();toy=makeToy();dish.auto=false;dish.age=0}}
 if(clk.left<=0){clk.left=0;if(toy.off)toy.off();const solo=cook()&&SOLO.includes(id);end={n:Math.max(1,clkStars()),t:.9,k:0,why:solo?clk.why||'Not quite done':BEATS.includes(id)?clk.n+' of '+(clk.n+clk.missed)+' on the beat':clk.n+' '+TIMED[id][0]}}}
// What each step is about, in the banner: which food, and what happens to it.
const STEPS={Empanadas:['Knead the empanada dough','Press the dough balls flat','Spread cheese to all eight points','Fold the empanadas shut','Fry the empanadas'],
Arepa:['Boil the chicken','Shred the chicken','Mash avocado into the chicken','Knead the corn dough','Clap the arepa flat','Flip the arepa','Slit the arepa open','Fill the arepa'],
'Bolón':['Peel the green plantain','Boil the plantain','Smash the plantain','Knead cheese into the mash','Roll the mash into balls','Fry the balls'],
Ceviche:['Boil the shrimp','Peel the shrimp','Chop the red onion','Lime juice over the onion','Slice the tomato','Mix the ceviche juice','Stir the ceviche'],
Alfajores:['Cream the butter and sugar','Knead the biscuit dough','Press out the biscuits','Bake the biscuits','Cool the biscuits','Spread the caramel','Stack biscuits and caramel'],
Encebollado:['Peel the yuca','Boil the yuca','Chop the red onion','Lime juice over the onion','Fry tomato and onion','Cook the tuna in the broth','Flake the tuna','Ladle the hot fish broth'],
Mofongo:['Peel the green plantain','Cut the plantain','Fry the plantain','Pound it with garlic','Turn out the mofongo','Ladle the chicken broth'],
Maito:['Salt the fish','Wrap the fish in leaves','Cook it over the fire','Pull the leaves open'],
Tacos:['Rub chili on the pork','Stack the pork on the spit','Roast the pork on the spit','Shave the pork','Flip the tortillas','Cut the pineapple'],
'Piña':['Slice the pineapple','Mix the piña colada','Shake the piña colada'],
Colada:['Cinnamon into the pot of water','Boil the blackberries','Strain the berry juice','Whisk in purple corn flour','Fill the big pot','Stir the colada morada','Cut the pineapple','Fruit into the pot'],
Limonada:['Slice the limes','Blend the limes','Strain the lemonade','Fill the glasses'],
Brigadeiro:['Mix the chocolate','Stir the chocolate','Cool the chocolate','Roll chocolate balls'],
'Pão':['Wet the cassava starch','Crack eggs into the dough','Cheese into the dough','Knead the cheese dough','Roll little cheese balls','Bake the cheese breads'],
'Açaí':['Blend the açaí','Scoop the açaí','Slice the banana','Slice the strawberries','Stack fruit on the açaí bowl'],
Coxinha:['Boil the chicken','Shred the chicken','Stir the dough','Wrap the chicken in dough','Crack eggs for the coating','Breadcrumbs on the coxinhas','Deep fry the coxinhas'],
Moqueca:['Cut the fish into steaks','Lime juice over the fish','Slice the peppers','Layer vegetables and fish in the pot','Pour in the sauce','Keep it simmering']};
// How to do it. Games that change what they ask for (LIVE) say it themselves.
const HOW={C1:'Pull it out to all eight points',W1:'Push the way the arrow points',J9:'Tap, as many as you can',W4:'Hold and shake left and right',L5:'Tap left, right, down to the middle',W2:'Swipe up in the green, watch out!',L8:'Zigzag or line by line',L11:'Tap left, right, left, right',N1:'Swipe from the dot to the arrow',
L9:'Tap when it hangs over the middle',J11:'Swipe the glowing peel down',L2:'Rub in circles until it is round',L10:'Flick left, up and right',B5:'Listen, then chop the same',L6:'Hold the lime to squeeze',L1:'Drag the spoon through the pot',J2:'Whisk through the lumps',H1:'Hold for more fire, stay in the green',
W13:'Fan left and right, really fast',W8:'Pull the glowing spot out to the line',J4:'Scratch off the whole peel',L7:'Tap the dots, hold the pink bars',L12:'One swipe per arrow, on the beat',W5:'Shake the sieve any way you like',O2:'Rub the window, take it out golden',W9:'Swipe down along the dashed edge',W15:'Three little taps',W14:'Dip the basket, pull it up golden',W10:'Fold the flaps in, follow the arrow',W11:'Stomp the red spot three times',W12:'Fast, left and right!',W18:'Swipe sideways, hard!',W19:'Dip, then carry it up slowly',W16:'Stir in big circles',W17:'Stir in big circles',W3:'Hold to pour, let go at the line',W6:'Drag it in, lift it out when it is done',W7:'Three little taps',Z1:'Shake left and right'};
const LIVE=['L8','W18','W19','W15','J2','L6','W2','W3','W5','W6','W7','W10','W11','W12','W13','W14','W16','W17','L2','L9','Z1'];
const stepName=i=>dish.ids[i]==='Z1'?'Finish the dish':(STEPS[dish.name]||[])[i]||dish.full||dish.name;
const fit=(t,x,y,s,w,col)=>{t=tr(t);c.font='800 '+s+'px Nunito,system-ui,sans-serif';const z=Math.min(s,s*w/c.measureText(t).width);if(TR&&tr.log&&z<s*.74)tr.small.set(t,Math.round(z)+'/'+s);text(t,x,y,z,col)};
function banner(){const own=sk().t,how=LIVE.includes(id)&&tipNow&&tipNow!==own?tipNow:HOW[id]||tipNow;box(10,58,340,74,20,'#FFF3D6',5);fit(stepName(dish.i),180,92,27,316,'#9C2F0C');fit(how,180,118,17,316);
 const low=clk&&clk.left<=5;box(74,12,212,34,17,'#FFF3D6',5);if(clk&&clk.left>.2)box(78,16,Math.max(20,204*clamp(clk.left/clk.all,0,1)),26,13,low?'#F2845C':'#FFD166',0);
 text((dish.only!=null?dish.double?'Double time':'Calm':'Step '+(dish.i+1)+' of '+dish.ids.length)+(clk?'  ·  '+Math.ceil(clk.left)+' s':''),180,35,17);
 if(clk&&!SOLO.includes(id)){const n=clkStars();for(let i=0;i<3;i++)star(154+i*26,145,11,i<n?'#FFD166':'#E9CFA0',3)}}
const next=()=>{if(mixed()){if(end.dish){if(dish.leave){dish.leave();return} /* the game goes back to the kitchen, only the board plays again */musicStop();if(dish.mix!=='dish')dish.ids=mixList();dish.i=dish.only||0;dish.stars=[];dish.time=0;dish.off=null}else{if(id!=='Z1')dish.stars.push(end.n);if(dish.mix==='dish'?dish.i===dish.ids.length-1:elapsed()>=RUN||dish.i===dish.ids.length-1){const s=dish.stars,a=s.reduce((x,y)=>x+y,0)/s.length,el=elapsed(),mmss=q=>Math.floor(Math.round(q)/60)+':'+String(Math.round(q)%60).padStart(2,'0');musicFade();if(dish.done)dish.done(Math.round(a));if(dish.mix==='dish'){end={n:Math.round(a),t:.3,k:0,dish:1,title:dish.only!=null?(dish.double?'Double time':'Calm'):(dish.full||dish.name),why:dish.only!=null?end.why:cook()?'¡Buen provecho!':dish.ids.length+' steps in '+mmss(el)+'. The song is '+mmss(songBuf?songBuf.duration-SONG.from:0)+' long.',again:dish.leave?'Tap to go on':'Tap to cook it again'};return}end={n:Math.round(a),t:.3,k:0,dish:1,title:'Kitchen closed!',why:s.length+' moves, '+s.reduce((x,y)=>x+y,0)+' of '+s.length*3+' stars',again:'Tap to play a new mix'};return}dish.i++}dish.auto=false;dish.age=0;id=dish.ids[dish.i];fresh();return}
 if(dish){if(end.dish){dish.i=0;dish.stars=[]}else{if(id!=='Z1')dish.stars.push(end.n);if(dish.i===dish.ids.length-1){const s=dish.stars;end={n:Math.round(s.reduce((a,b)=>a+b,0)/s.length),t:.3,k:0,dish:1,title:(dish.full||dish.name),why:'Stars per step: '+s.join(', '),again:'Tap to cook it again'};return}dish.i++}id=dish.ids[dish.i]}fresh()};
let dark=false,wasDark=false; // the score card darkens the screen: play.html darkens the strips beside the notch and home bar too
let still=null; // the picture of a finished step
let lighter=null; // fewer pixels when the phone can't keep up (pace.js)
// The next picture is ordered first: one error in a picture used to stop the game for good. Now that picture is skipped and the step's clock goes on.
let slips=0;
function frame(t){raf=requestAnimationFrame(frame);if(paused){last=t;return}const dt=held?0:Math.min(.05,(t-last)/1000||0);
 try{paint(t);slips=0}catch(e){if(!slips++){console.error('A picture failed:',e);window.problem&&problem('picture',e)}last=t;c=cv.getContext('2d');for(let i=0;i<12;i++)c.restore();c.globalAlpha=1;
  if(end)end.t+=dt;else if(!clk&&slips>60)finish(1,'')}} // the last step has no clock: it ends by itself if nothing can be drawn
function paint(t){if(lighter&&!held)lighter(t-last);const dt=held?0:Math.min(.05,(t-last)/1000||0);last=t;dark=false;c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.fillStyle='#FFB84D';c.fillRect(0,0,W,H);if(SHINE){c.beginPath();c.moveTo(0,0);c.lineTo(W*.6,0);c.lineTo(W,0);c.lineTo(W,H*.1);c.lineTo(0,H*.62);c.closePath();c.fillStyle='rgba(255,209,102,.4)';c.fill()}pulse(dt);try{musicTick()}catch(e){console.error('The song failed:',e);window.problem&&problem('error',e);musicStop();hum();if(mus)mus.broken=true}stepClock(dt);if(cook()&&end&&!end.dish&&clk)end.t=Math.max(end.t,.9+dish.time-dish.plan[dish.i].end); /* slow phones: the stars keep up with the song */if(cook()&&end&&!end.dish&&clk&&dish.time>=dish.plan[dish.i].next-(dish.only!=null?2:0))next();const served=end&&!end.dish&&dish&&id==='Z1';if(served&&end.t>(cook()?2:1.2))next(); /* serving is not scored: straight to the dish's score */if(mixed()){if(!cook()&&end&&!end.dish&&end.t>(dish.timed?.9+dish.timed.swap:2.4))next();dish.age=(dish.age||0)+dt;if(!end&&!dish.auto&&!held&&(cook()||dish.i&&dish.age>.8)&&BEAT.includes(id)&&live()&&toy.up){dish.auto=true;toy.up()}}c.save();if(shake>.3){if(!calm.matches)c.translate(0,shake*.55) /* one smooth bump; random shaking looked like stutter */;shake*=.86**(dt*60)}if(cook())c.translate(0,HEAD);if(end&&clk&&id!=='Z1'){if(!still){still=document.createElement('canvas');inGame(()=>toy.draw(0));if(toy.off)toy.off();still.width=cv.width;still.height=cv.height;still.getContext('2d').drawImage(cv,0,0)}else{c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(still,0,0);c.restore()}}else{still=null;inGame(()=>toy.draw(dt))}
 bits=bits.filter(b=>(b.t-=dt)>0);for(const b of bits){b.vy+=(b.kind==='puff'?-40:520)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;c.globalAlpha=Math.min(1,b.t*3);if(b.kind==='star')star(b.x,b.y,b.r*1.8,b.col,2);else if(b.kind==='curl'){c.beginPath();c.arc(b.x,b.y,b.r+3,b.t*9,b.t*9+3.6);c.strokeStyle=b.col;c.lineWidth=5;c.lineCap='round';c.stroke()}else ell(b.x,b.y,b.kind==='puff'?b.r*2.4:b.r,b.kind==='puff'?b.r*2.4:b.r,b.col,b.kind==='puff'?0:2)}c.globalAlpha=1;c.restore();
 if(msgT>0&&!(end&&end.t>.9)){msgT-=dt;c.globalAlpha=clamp(msgT*2,0,1);c.font='800 30px Nunito,system-ui,sans-serif';const ms=Math.min(30,30*340/c.measureText(msg).width);c.font='800 '+ms+'px Nunito,system-ui,sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=8;c.strokeStyle='#FFF3D6';const my=cook()?HEAD+34:clk?88:44;c.strokeText(msg,180,my);text(msg,180,my,ms,'#9C2F0C');c.globalAlpha=1}
 if(end){end.t+=dt;const u=end.t-.9;if(u>0&&!(dish&&id==='Z1'&&!end.dish)){dark=true;c.fillStyle='rgba(74,27,12,.45)';c.fillRect(0,0,W,H);const y=H/2-105;box(30,y,300,210,24,'#FFF3D6',6);for(let i=0;i<3;i++){const x=180+(i-1)*84,yy=y+70-(i===1?8:0),q=clamp((u-.25-i*.3)*5,0,1);star(x,yy,34,'#E9CFA0',4);if(i<end.n&&q>0){if(end.k===i){end.k++;tone(note(i*2+1),note(i*2+1),.4,.22,'triangle');buzz(15);burst(x,yy-headH(),10,'#FFD166','star',220)}star(x,yy,34*(1+Math.sin(q*Math.PI)*.35),'#FFD166',5)}}fit(end.title||['','Good start!','Great!','Amazing!'][end.n],180,y+136,26,268);text(end.why,180,y+160,15);fit(cook()&&!end.dish?dish.only!=null?' ':'Next: '+stepName(dish.i+1):mixed()&&!end.dish?(dish.timed&&dish.i<dish.ids.length-1?'Next step in':'Next one is coming…'):dish&&!end.dish?(dish.i<dish.ids.length-1?'Tap for step '+(dish.i+2)+' of '+dish.ids.length:'Tap to see your dish'):end.again||'Tap to play again',180,y+190,16,276,'#9C2F0C');if(dish&&dish.mix){box(30,y-112,300,104,20,'#D9588F',5);host(92,y-52,end.n,end.t);fit((BRAZIL.includes(dish.name)?['','Hmm… tá bom.','Que gostoso!','Que delícia!']:['','Hmm… okay.','¡Qué rico!','¡Buenísimo!'])[end.n],232,y-56,24,180,'#FFF3D6');if(dish.host&&window.CAST)text(dish.host[1],232,y-30,14,'#FFE3EE')}}}
 if(cook()&&!end)banner();
 if(cook()&&dish.only==null&&clk&&end&&!end.dish){const w=Math.ceil((dish.plan[dish.i].nb-beatOf(dish.time))/pace());if(w<=3&&w>0){if(dish.said!==w){dish.said=w;tone(520,520,.12,.3)}ell(180,H/2+160,38,38,'#FFF3D6',6);text(String(w),180,H/2+175,42,'#9C2F0C')}else dish.said=0}
 if(clk&&!end&&!cook()){const s=Math.ceil(clk.left);box(134,12,92,30,10,'#FFF3D6',4);text(s+' s',180,34,20,s<=5?'#D62828':L);box(134,46,92,8,4,'#FFF3D6',3);box(136,48,88*clk.left/clk.all,4,2,s<=5?'#D62828':'#5B8C3E',0)}
 if(dish&&dish.timed&&!cook()&&end&&!end.dish&&dish.i<dish.ids.length-1){const w=Math.ceil(.9+dish.timed.swap-end.t);if(w<=3&&w>0&&end.t>1.4){ell(180,H/2+150,34,34,'#FFF3D6',6);text(String(w),180,H/2+164,38,'#9C2F0C')}}
 if(mixed()){if(!(end&&end.dish)){box(90,H-21,180,10,5,'#FFF3D6',3);if(elapsed()>2)box(92,H-19,176*Math.min(1,elapsed()/(cook()?dish.plan.at(-1).next:dish.mix==='dish'&&songBuf?songBuf.duration-SONG.from:RUN)),6,3,'#D9588F',0);const ph=(elapsed()/(60/SONG.bpm))%1;if(dish.mix!=='build')ell(60,H-16,5+Math.pow(1-ph,3)*7,5+Math.pow(1-ph,3)*7,'#FFF3D6',3)}if(!end&&!cook())text(dish.mix==='dish'?'Step '+(dish.i+1)+' of '+dish.ids.length:'Move '+(dish.i+1),dish.mix==='dish'?296:318,30,16)}
 else if(dish&&!end)text('Step '+(dish.i+1)+' of '+dish.ids.length,302,30,16);
 if(id[0]==='W'&&!end&&!cook()){box(10,12,92,26,13,'#FFD166',3);text('NEW move',56,30,14)}
 if(dark!==wasDark){wasDark=dark;document.documentElement.classList.toggle('dark',dark)}}
window.Toys={ready:()=>!!songBuf,hold(ctx){held=true;if(ctx&&!ac){ac=ctx;shared=true}unlock();loadSong();if(dish&&dish.results)loadResults(dish.results.url);return song},go(){held=false;unlock()},get paused(){return paused},pause(v){paused=!!v;if(!ac)return;if(paused)ac.suspend();else if(toy)unlock()},set peel(v){peelPick=v},hearPeel(v){unlock();peelPick=v;setTimeout(()=>{for(let i=0;i<4;i++)setTimeout(peelDrag,i*70);setTimeout(peelDone,320)},250)},tune:TUNE,get shine(){return SHINE},set shine(v){SHINE=!!v;try{localStorage.setItem('cookita-look',v?'shine':'flat')}catch(_){}},stop(){cancelAnimationFrame(raf);musicStop();if(toy&&toy.off)toy.off();toy=null;if(ac&&!shared&&ac.state==='running')ac.suspend()},
 snap(canvas,name,recipe,i){Toys.play(canvas,name,recipe);if(dish)dish.i=i;for(let k=0;k<14;k++)frame(last+40);Toys.stop()},
 play(canvas,name,recipe){Toys.stop();stall=extra=slips=0;heardAt=-1;cv=canvas;const tune={...BASE,...(recipe&&recipe.song)};if(tune.url!==SONG.url){song=songBuf=null}Object.assign(SONG,tune);dish=recipe?{...recipe,i:0,stars:[]}:null;if(dish&&dish.only!=null){dish.fullIds=dish.ids;dish.ids=dish.ids.slice(0,dish.only+1);dish.i=dish.only}if(mixed()&&dish.mix!=='dish')dish.ids=mixList();id=mixed()?dish.ids[dish.i]:name;c=cv.getContext('2d');const r=cv.getBoundingClientRect();H=r.width?clamp(Math.round(W*r.height/r.width),480,860):540;const size=s=>{cv.width=Math.round(W*s);cv.height=Math.round(H*s);still=null};lighter=null;window.makePace?lighter=makePace('level',[2,1.5,1.15],size):size(2);fresh();last=performance.now();let p=null,pid=null,skip=false,seen=0;const gone=new Set(); // seen: when the finger last moved
  cv.onpointerdown=e=>{unlock();if(dish)dish.started=true;if(dish&&dish.mix==='song')loadSong();try{cv.setPointerCapture(e.pointerId)}catch(_){}const q=at(e);if(end){if(end.t>2.2&&!(dish&&(dish.timed||cook())&&!end.dish)){next();skip=true}return}
   // A phone sometimes never says that a finger was lifted. That finger then blocked every later swipe, so one that has been still for a moment gives way.
   if(pid!==null&&pid!==e.pointerId&&performance.now()-seen>250){const lost=pid;gone.add(lost);setTimeout(()=>{if(gone.has(lost)&&window.problem)problem('finger')},5000);pid=null;if(toy.up)toy.up()}
   if(pid===null){pid=e.pointerId;p=q}if(pid===e.pointerId)seen=performance.now();gone.delete(e.pointerId);toy.down&&toy.down(...q)};
  cv.onpointermove=e=>{if(e.pointerId!==pid)return;seen=performance.now();const q=at(e);if(!end&&toy.move)toy.move(q[0],q[1],q[0]-p[0],q[1]-p[1]);p=q};
  cv.onpointerup=cv.onpointercancel=e=>{unlock();if(gone.delete(e.pointerId))return;if(e.pointerId===pid)pid=p=null;if(skip){skip=false;return}const me=toy;if(me.up)on()||paused||cook()?me.up():ac.resume().then(()=>toy===me&&me.up())};
 
  // On a computer the space bar taps.
  cv.tabIndex=0;let sp=false;cv.onkeydown=e=>{if(e.code!=='Space')return;e.preventDefault();if(e.repeat||pid!==null)return;unlock();if(end){if(end.t>2.2&&(!cook()||end.dish))next();return}sp=true;toy.S&&toy.down(180,0)};
  cv.onkeyup=e=>{if(e.code==='Space'&&sp){sp=false;const me=toy;if(me.S)on()||paused||cook()?me.up():ac.resume().then(()=>toy===me&&me.up())}};
  raf=requestAnimationFrame(frame)},peek:()=>toy,state:()=>({id,i:dish&&dish.i,time:dish&&dish.time,left:clk&&clk.left,n:clk&&clk.n,missed:clk&&clk.missed,end:end&&{n:end.n,why:end.why,dish:end.dish},plan:dish&&dish.plan,tip:tipNow})}; // peek is for automatic play-tests
document.addEventListener('visibilitychange',()=>{if(shared&&!toy)return;if(document.hidden&&ac)ac.suspend();else if(ac&&toy&&!paused)ac.resume()});
})();
