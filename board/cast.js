// Written by dishes.py from map/index.html. Do not edit here.
window.CAST = c => {
const TAU=Math.PI*2,SHINE=false,L='#4A1B0C',calm=matchMedia('(prefers-reduced-motion: reduce)');
const ell=(x,y,a,b,f,w=5)=>{const path=()=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),0,0,TAU)};path();if(f){c.fillStyle=f;c.fill()}if(SHINE&&w&&a>=8&&b>=8&&solid(f)){gloss(path,x,y,a*2,b*2);path()}if(w){c.lineWidth=w;c.strokeStyle=L;c.stroke()}};
const line=(p,col,w)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()};
// Same proportions, outline and moods as grandma(); only hair, skin and glasses differ.
// Mood n: 0 waiting, 1 hmm, 2 happy, 3 amazed, 4 overjoyed (Mama in the main menu).
function shape(fill,draw){c.beginPath();draw();c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=4;c.strokeStyle=L;c.stroke()}
// A cloud of curls: all outlines first, then all fills, so only the outer edge stays.
function cloud(list,fill){for(const[x,y,r]of list)ell(x,y,r,r,L,0);for(const[x,y,r]of list)ell(x,y,r-4,r-4,fill,0)}
const HAIR='#2E2624';
const LOOKS={
 Grandma:{skin:'#D9924F',glasses:true,
  back(){ell(12,-42,22,20,'#D9D4CF',4)},front(){ell(0,-27,35,16,'#D9D4CF',4)}},
 Mama:{skin:'#D9924F',soft:true,
  back(){shape(HAIR,()=>{c.moveTo(-30,50);c.bezierCurveTo(-58,46,-42,16,-46,-6);c.bezierCurveTo(-50,-62,50,-62,46,-6);c.bezierCurveTo(42,16,58,46,30,50);c.quadraticCurveTo(0,38,-30,50)})},
  front(){c.beginPath();c.moveTo(-43,4);c.bezierCurveTo(-54,-62,54,-62,43,4);c.quadraticCurveTo(38,-26,12,-33);c.quadraticCurveTo(-8,-16,-35,-13);c.quadraticCurveTo(-42,-8,-43,4);c.fillStyle=HAIR;c.fill();
   c.beginPath();c.moveTo(43,4);c.quadraticCurveTo(38,-26,12,-33);c.quadraticCurveTo(-8,-16,-35,-13);c.lineWidth=3;c.strokeStyle=L;c.stroke()}},
 'Curly guy':{skin:'#A4501F',back(){},
  front(){cloud([[-36,-18,15],[-30,-36,19],[-10,-46,20],[14,-46,20],[32,-35,19],[40,-18,14],[0,-34,17],[-18,-31,14],[20,-31,14]],HAIR)}},
 'Curly woman':{skin:'#A4501F',soft:true,
  back(){cloud([[-35,-14,19],[-40,8,17],[-38,29,16],[-28,41,13],[35,-14,19],[40,8,17],[38,29,16],[28,41,13],[-21,-34,20],[0,-40,21],[21,-34,20]],HAIR)},
  front(){cloud([[-32,-24,14],[-16,-33,16],[4,-35,16],[23,-30,15],[35,-19,12]],HAIR)}}};
// Eyes like a lying D: a calm upper lid covers the top of a big soft pupil, so nobody stares. Round eyes with a small dot looked frightening.
// 0 friendly, 1 doubting look to the side, 2 smiling eyes, 3 and 4 closed for joy. They blink now and then.
function eye(s,n,t,w=10){const x=s*15;c.lineCap=c.lineJoin='round';
 if(n>=3){c.beginPath();c.moveTo(x-9,2);c.quadraticCurveTo(x,-13,x+9,2);c.lineWidth=4.5;c.strokeStyle=L;c.stroke();return}
 if(!calm.matches&&(t+1)%3.4<.13){c.beginPath();c.moveTo(x-w,0);c.quadraticCurveTo(x,5,x+w,0);c.lineWidth=4;c.strokeStyle=L;c.stroke();return}
 const top=n===1?-5:-8,low=n===2?9:12,gx=n===1?3.2:0,lid=()=>{c.moveTo(x-w,top+(s<0?1.5:0));c.quadraticCurveTo(x,top-(n===1?0:3),x+w,top+(s>0?1.5:0))};
 c.beginPath();lid();if(n===2)c.bezierCurveTo(x+w,low-1,x+w*.5,low-3,x,low-3),c.bezierCurveTo(x-w*.5,low-3,x-w,low-1,x-w,top+(s<0?1.5:0));else c.bezierCurveTo(x+w,low+1,x-w,low+1,x-w,top+(s<0?1.5:0));c.closePath();c.fillStyle='#FFF9EE';c.fill();
 c.save();c.clip();ell(x+gx,top+7,5.4,6.4,L,0);ell(x+gx+1.9,top+4.6,2.1,2.1,'#FFFFFF',0);c.restore();c.lineWidth=2.5;c.strokeStyle=L;c.stroke();c.beginPath();lid();c.lineWidth=4;c.stroke()}
function face(x,y,n,t,look){const bob=calm.matches?0:n===3?Math.abs(Math.sin(t*8))*14:n===2?Math.sin(t*7)*4:0,tilt=calm.matches?0:n===3?Math.sin(t*8)*.18:0;c.save();c.translate(x,y-bob);c.rotate(tilt);
 look.back();ell(0,0,40,40,look.skin,5);look.front();
 for(const s of[-1,1]){const g=look.glasses;if(g)ell(s*15,-2,14,14,'#DDF6FA',3);eye(s,n,t,g?8.5:look.soft?9.5:10);if(n===4)ell(s*26,11,6.5,4.5,'#E8744A',0);const up=n===1&&s===1?9:0;if(look.soft){if(n<3)line([[s*24,n===1?-5:-8],[s*28,n===1?-8:-12]],L,3);c.beginPath();c.moveTo(s*15-8,-16-up);c.quadraticCurveTo(s*15,-21-up,s*15+8,-16-up);c.lineWidth=3;c.strokeStyle=L;c.stroke()}else{const x=s*15,u=n===1?0:4;c.beginPath();c.moveTo(x-8,-17-up);c.quadraticCurveTo(x,-17-up-u*1.6,x+8,-17-up-(up?3:0));c.lineWidth=4;c.strokeStyle=look.glasses?'#8A817B':L;c.stroke()}}
 if(look.glasses)line([[-3,-4],[0,-6],[3,-4]],L,3);
 if(n===4){const grin=new Path2D('M-19 9Q0 15 19 9Q17 34 0 34Q-17 34 -19 9Z');c.fillStyle='#D62828';c.fill(grin);c.save();c.clip(grin);ell(0,34,11,8,'#FF9DB8',0);c.fillStyle='#FFF3D6';c.fillRect(-20,8,40,8.5);c.restore();c.lineWidth=4;c.lineJoin='round';c.strokeStyle=L;c.stroke(grin)}else if(n===3)ell(0,21,13,10,'#D62828',4);else if(n===2)shape('#D62828',()=>{c.moveTo(-13,16);c.lineTo(13,16);c.quadraticCurveTo(0,32,-13,16)});else if(n===0){c.beginPath();c.moveTo(-9,19);c.quadraticCurveTo(0,26,9,19);c.lineWidth=4;c.strokeStyle=L;c.stroke()}else line([[-10,22],[10,20]],L,4);if(look.extra){look.extra();if(look===LOOKS.Baker){if(n===3)ell(0,24,9,8,'#D62828',3);else if(n===2)shape('#D62828',()=>{c.moveTo(-10,22);c.lineTo(10,22);c.quadraticCurveTo(0,36,-10,22)})}}c.restore()}

// Four friends, one for each landscape on the map. Working names.
const path=(fill,d,w=4)=>{const p=new Path2D(d);c.fillStyle=fill;c.fill(p);c.lineWidth=w;c.strokeStyle=L;c.lineJoin='round';c.stroke(p)};
Object.assign(LOOKS,{
 // Beach: a fisher with a straw hat and a grey moustache.
 'Beach: fisher':{skin:'#B5652E',back(){},
  front(){c.translate(0,-4);path('#F2CE6B','M-58 -22Q-30 -36 0 -35Q30 -36 58 -22Q30 -14 0 -20Q-30 -14 -58 -22Z');path('#F2CE6B','M-30 -30Q-30 -66 0 -66Q30 -66 30 -30Q0 -38 -30 -30Z');path('#2E86C1','M-29 -41Q0 -48 29 -41L30 -31Q0 -39 -30 -31Z',3);c.translate(0,4)},
  extra(){path('#D9D4CF','M0 9Q-9 6 -19 16Q-9 19 0 13Q9 19 19 16Q9 6 0 9Z',3)}},
 // City: big round hair and headphones.
 'City: DJ':{skin:'#8A4B2F',soft:true,
  back(){cloud([[-34,-22,22],[-44,2,17],[34,-22,22],[44,2,17],[-18,-42,23],[18,-42,23],[0,-48,22]],HAIR)},
  front(){cloud([[-24,-28,13],[-8,-33,14],[10,-33,14],[26,-28,12]],HAIR);for(const[col,w]of[[L,11],['#FF9DB8',5]]){c.beginPath();c.arc(0,-6,47,Math.PI*1.02,Math.PI*1.98);c.lineWidth=w;c.strokeStyle=col;c.stroke()}ell(-42,6,10,15,'#FF9DB8',4);ell(42,6,10,15,'#FF9DB8',4)}},
 // Mountain: an Andean market friend with a felt hat and two braids.
 'Mountain: market friend':{skin:'#C27A40',soft:true,
  back(){for(const s of[-1,1])for(const[dy,r]of[[4,14],[22,13],[39,12],[54,10]])ell(s*(38+dy*.12),dy,r,r,HAIR,3);for(const s of[-1,1])ell(s*45.5,64,8,6,'#FF6F91',3)},
  front(){path(HAIR,'M-40 -6Q-38 -38 0 -38Q38 -38 40 -6Q24 -30 0 -26Q-24 -30 -40 -6Z',3);path('#6B4A8E','M-47 -31Q0 -44 47 -31Q0 -21 -47 -31Z');path('#6B4A8E','M-26 -35Q-28 -68 0 -68Q28 -68 26 -35Q0 -42 -26 -35Z');path('#FFD247','M-26 -46Q0 -52 26 -46L26 -37Q0 -44 -26 -37Z',3)}},
 // Jungle: a headband, a bun and a flower.
 'Jungle: forager':{skin:'#A4501F',soft:true,
  back(){ell(0,-50,19,17,HAIR,4);shape(HAIR,()=>{c.moveTo(-41,20);c.bezierCurveTo(-56,-60,56,-60,41,20);c.quadraticCurveTo(0,0,-41,20)})},
  front(){path(HAIR,'M-40 -4Q-40 -42 0 -41Q40 -42 40 -4Q26 -30 0 -30Q-26 -30 -40 -4Z',3);path('#3FA535','M-37 -22Q0 -46 37 -22L35 -32Q0 -54 -35 -32Z',3);for(let i=0;i<5;i++){const a=i*TAU/5;ell(30+Math.cos(a)*8,-34+Math.sin(a)*8,7,7,'#FF9DB8',2.5)}ell(30,-34,5,5,'#FFD247',2.5)}}});
const GINGER='#D2622B',BLOND='#F2C75C',BROWN='#8A5A33';
Object.assign(LOOKS,{
 // A traveller with a ginger bob and freckles.
 'Traveller':{skin:'#F7D0AE',soft:true,
  back(){shape(GINGER,()=>{c.moveTo(-36,30);c.bezierCurveTo(-64,26,-58,-52,0,-50);c.bezierCurveTo(58,-52,64,26,36,30);c.quadraticCurveTo(0,8,-36,30)})},
  front(){path(GINGER,'M-41 -2Q-46 -46 0 -45Q46 -46 41 -2Q34 -26 6 -28Q-20 -24 -41 -2Z',3);for(const[x,y]of[[-30,11],[-23,15],[-33,18],[30,11],[23,15],[33,18]])ell(x,y,2,2,'#C4703C',0)}},
 // A surfer with sun-bleached hair.
 'Surfer':{skin:'#EFB98C',back(){},
  front(){path(BLOND,'M-42 -2Q-52 -40 -22 -44Q-24 -60 -4 -52Q4 -66 18 -51Q40 -56 36 -38Q54 -30 42 -2Q36 -22 24 -24Q14 -18 12 -28Q-2 -18 -8 -28Q-16 -18 -26 -26Q-38 -22 -42 -2Z')}},
 // A baker with a tall hat and a brown beard.
 'Baker':{skin:'#F3C4A0',back(){},
  front(){cloud([[-22,-57,19],[0,-66,22],[22,-57,19]],'#FFFFFF');path('#FFFFFF','M-28 -52L-26 -29Q0 -38 26 -29L28 -52Q0 -44 -28 -52Z')},
  extra(){path(BROWN,'M-38 10Q-34 46 0 48Q34 46 38 10Q24 22 14 13Q0 6 -14 13Q-24 22 -38 10Z',4);c.beginPath();c.moveTo(-10,24);c.quadraticCurveTo(0,33,10,24);c.lineWidth=4;c.strokeStyle=L;c.stroke()}}});

return {LOOKS, face};
};
