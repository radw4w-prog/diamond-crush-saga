import {prepareSpecialJewels} from './special-jewels';
import {gemSprites} from './gemCache';

/** Original, pre-rendered glass jewels: six rounded, recognisable silhouettes.
 * Rendered once at startup; the animation loop only draws cached canvases. */
async function prepareFallbackJewels(progress:(value:number)=>void):Promise<void>{
 const colors=[
  ['#f3d5ff','#c58aff','#773ccb','#3b1f78'],
  ['#e6ffff','#72e9fa','#1a9fc8','#0c5d95'],
  ['#ffe7f1','#ff85ad','#e23b6f','#8e1949'],
  ['#fffbd9','#ffdd67','#efa823','#a25d0b'],
  ['#e7fff1','#8df3b2','#29bf79','#096d56'],
  ['#fff0de','#ffb880','#f47d3d','#a9431a']
 ];
 function shape(ctx:CanvasRenderingContext2D,kind:number){
  ctx.beginPath();
  if(kind===0){ctx.moveTo(192,30);ctx.bezierCurveTo(208,30,276,89,308,128);ctx.quadraticCurveTo(325,148,315,170);ctx.lineTo(220,326);ctx.quadraticCurveTo(192,361,164,326);ctx.lineTo(69,170);ctx.quadraticCurveTo(59,148,76,128);ctx.bezierCurveTo(108,89,176,30,192,30)}
  else if(kind===1){ctx.moveTo(192,35);ctx.quadraticCurveTo(210,35,225,54);ctx.lineTo(320,150);ctx.quadraticCurveTo(340,172,320,194);ctx.lineTo(225,300);ctx.quadraticCurveTo(192,338,159,300);ctx.lineTo(64,194);ctx.quadraticCurveTo(44,172,64,150);ctx.lineTo(159,54);ctx.quadraticCurveTo(174,35,192,35)}
  else if(kind===2){ctx.moveTo(192,60);ctx.bezierCurveTo(224,25,291,33,310,76);ctx.bezierCurveTo(343,149,274,228,210,300);ctx.quadraticCurveTo(192,321,174,300);ctx.bezierCurveTo(110,228,41,149,74,76);ctx.bezierCurveTo(93,33,160,25,192,60)}
  else if(kind===3){ctx.moveTo(192,27);ctx.bezierCurveTo(225,30,307,169,307,222);ctx.bezierCurveTo(307,294,259,326,192,326);ctx.bezierCurveTo(125,326,77,294,77,222);ctx.bezierCurveTo(77,169,159,30,192,27)}
  else if(kind===4){ctx.moveTo(100,55);ctx.quadraticCurveTo(192,37,284,55);ctx.quadraticCurveTo(326,64,320,105);ctx.quadraticCurveTo(307,188,320,269);ctx.quadraticCurveTo(326,310,284,319);ctx.quadraticCurveTo(192,337,100,319);ctx.quadraticCurveTo(58,310,64,269);ctx.quadraticCurveTo(77,188,64,105);ctx.quadraticCurveTo(58,64,100,55)}
  else {ctx.ellipse(192,189,117,150,.12,0,Math.PI*2)}
  ctx.closePath();
 }
 for(let kind=0;kind<6;kind++){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=384;const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)continue;
  const [light,bright,body,dark]=colors[kind];
  shape(ctx,kind);ctx.save();ctx.shadowColor=dark;ctx.shadowBlur=15;ctx.shadowOffsetY=9;ctx.fillStyle=dark;ctx.fill();ctx.restore();
  shape(ctx,kind);const base=ctx.createLinearGradient(70,34,300,335);base.addColorStop(0,light);base.addColorStop(.22,bright);base.addColorStop(.63,body);base.addColorStop(1,dark);ctx.fillStyle=base;ctx.fill();
  ctx.save();shape(ctx,kind);ctx.clip();
  const depth=ctx.createRadialGradient(135,87,3,182,170,235);depth.addColorStop(0,'rgba(255,255,255,.85)');depth.addColorStop(.22,'rgba(255,255,255,.14)');depth.addColorStop(.62,'rgba(255,255,255,0)');depth.addColorStop(1,'rgba(10,25,70,.35)');ctx.fillStyle=depth;ctx.fillRect(20,15,344,344);
  ctx.globalAlpha=.25;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(70,137);ctx.quadraticCurveTo(146,105,192,147);ctx.lineTo(192,300);ctx.quadraticCurveTo(124,261,70,137);ctx.fill();
  ctx.fillStyle=dark;ctx.globalAlpha=.18;ctx.beginPath();ctx.moveTo(192,147);ctx.quadraticCurveTo(257,100,321,151);ctx.quadraticCurveTo(284,267,192,300);ctx.closePath();ctx.fill();
  ctx.globalAlpha=.8;const shine=ctx.createLinearGradient(0,65,0,175);shine.addColorStop(0,'rgba(255,255,255,.85)');shine.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=shine;ctx.beginPath();ctx.ellipse(154,100,58,23,-.45,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=.48;ctx.strokeStyle='#ffffff';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(114,232);ctx.quadraticCurveTo(145,281,185,290);ctx.stroke();ctx.restore();
  shape(ctx,kind);ctx.strokeStyle='rgba(255,255,255,.78)';ctx.lineWidth=6;ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.96)';ctx.beginPath();ctx.ellipse(119,94,12,7,-.55,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(143,77,4,0,Math.PI*2);ctx.fill();
  gemSprites[kind]=[canvas];progress((kind+1)/6);
 }
}

/** Original pre-rendered gemstone artwork, with the procedural renderer as a fallback. */
export async function prepareJewels(progress:(value:number)=>void):Promise<void>{
 await prepareFallbackJewels(()=>{});
 const paths=['purple','blue','red','yellow','green','orange'];
 let completed=0;
 await Promise.all(paths.map((name,index)=>new Promise<void>(resolve=>{
  const image=new Image();let done=false;
  const finish=(ok:boolean)=>{
   if(done)return;done=true;clearTimeout(timeout);
   if(ok){const canvas=document.createElement('canvas');canvas.width=320;canvas.height=320;const ctx=canvas.getContext('2d');if(ctx){ctx.drawImage(image,0,0,320,320);gemSprites[index]=[canvas]}}
   completed++;progress(.85*completed/paths.length);resolve();
  };
  const timeout=setTimeout(()=>finish(false),5000);
  image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=`/vip-gems/${name}.png`;
 })));
 await prepareSpecialJewels();
 progress(1);
}
