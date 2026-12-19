import type {Gem} from '@diamond/shared';
import {gemSprites} from './gemCache';
import {specialArtTier} from './special-art-map';

type Special=NonNullable<Gem['special']>;
const types:readonly Special[]=['laser','laserV','bomb','burst','nova'];
/** Cached still textures; the timeline animates effects, not the idle jewels. */
export const specialSprites:Partial<Record<Special,HTMLCanvasElement>>[]=[];
export let specialArtSource:'fallback'|'reference'='fallback';

function makeSpecial(base:HTMLCanvasElement,type:Special):HTMLCanvasElement|null{
 const result=document.createElement('canvas');result.width=320;result.height=320;
 const ctx=result.getContext('2d');if(!ctx)return null;
 const overlay=document.createElement('canvas');overlay.width=320;overlay.height=320;
 const ink=overlay.getContext('2d');if(!ink)return null;
 const tint=type==='nova'?'#ffe8af':type==='bomb'?'#ffbd85':type==='burst'?'#ffb4ed':'#b5f5ff';
 // A jewel-set metal crown around the actual artwork. The base remains recognizable.
 ctx.save();ctx.shadowColor=tint;ctx.shadowBlur=19;ctx.strokeStyle=tint;ctx.globalAlpha=.72;ctx.lineWidth=8;
 ctx.beginPath();ctx.ellipse(160,160,143,141,0,0,Math.PI*2);ctx.stroke();ctx.restore();
 ctx.drawImage(base,16,16,288,288);
 ink.save();ink.lineCap='round';ink.lineJoin='round';
 if(type==='laser'||type==='laserV'){
  // Parallel crystal ribbons make direction clear without using a text glyph.
  ink.translate(160,160);if(type==='laserV')ink.rotate(Math.PI/2);
  for(const dy of [-28,28]){
   ink.strokeStyle='#3170aa';ink.lineWidth=25;ink.beginPath();ink.moveTo(-142,dy);ink.lineTo(142,dy);ink.stroke();
   ink.strokeStyle='#c5faff';ink.lineWidth=13;ink.beginPath();ink.moveTo(-142,dy-2);ink.lineTo(142,dy-2);ink.stroke();
   ink.strokeStyle='#ffffff';ink.globalAlpha=.85;ink.lineWidth=4;ink.beginPath();ink.moveTo(-125,dy-5);ink.lineTo(125,dy-5);ink.stroke();ink.globalAlpha=1;
  }
 }else if(type==='bomb'||type==='burst'){
  // Fine golden setting, with a compact luminous star at its centre.
  ink.translate(160,160);ink.rotate(Math.PI/4);
  for(const a of [0,Math.PI/2]){ink.save();ink.rotate(a);ink.strokeStyle=type==='burst'?'#a74b94':'#a85b35';ink.lineWidth=24;ink.beginPath();ink.moveTo(-130,0);ink.lineTo(130,0);ink.stroke();ink.strokeStyle=type==='burst'?'#ffc2f3':'#ffe0a1';ink.lineWidth=11;ink.stroke();ink.restore()}
  ink.fillStyle='#fff4cf';ink.shadowColor='#fff';ink.shadowBlur=15;ink.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k%2?14:31;k?ink.lineTo(Math.cos(a)*r,Math.sin(a)*r):ink.moveTo(Math.cos(a)*r,Math.sin(a)*r)}ink.closePath();ink.fill();
 }else{
  // Prismatic six-plus halo: rainbow accents frame the same coloured crystal.
  ink.translate(160,160);ink.lineWidth=13;
  const shades=['#ff8ac1','#ffc777','#fff2a5','#8ff1d8','#a8c9ff','#e4aaff'];
  for(let k=0;k<6;k++){ink.strokeStyle=shades[k];ink.beginPath();ink.arc(0,0,98,k*Math.PI/3+.04,(k+1)*Math.PI/3-.04);ink.stroke()}
  ink.fillStyle='#fff9e7';ink.shadowColor='#fff1bc';ink.shadowBlur=20;ink.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k%2?10:25;k?ink.lineTo(Math.cos(a)*r,Math.sin(a)*r):ink.moveTo(Math.cos(a)*r,Math.sin(a)*r)}ink.closePath();ink.fill();
 }
 ink.restore();
 // Clip the setting to the gem's transparency; no rectangular plates on the board.
 ink.globalCompositeOperation='destination-in';ink.drawImage(base,16,16,288,288);ink.globalCompositeOperation='source-over';
 ctx.drawImage(overlay,0,0);
 // Directional tips and orbiting crown diamonds remain legible at mobile size.
 ctx.save();ctx.strokeStyle=tint;ctx.fillStyle='#fff9ed';ctx.shadowColor=tint;ctx.shadowBlur=9;ctx.lineWidth=5;
 if(type==='laser'||type==='laserV'){
  ctx.translate(160,160);if(type==='laserV')ctx.rotate(Math.PI/2);
  for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*146,-11);ctx.lineTo(side*157,0);ctx.lineTo(side*146,11);ctx.stroke()}
 }else{
  const dots=type==='nova'?8:4;for(let k=0;k<dots;k++){const a=(k/dots)*Math.PI*2;ctx.beginPath();ctx.arc(160+Math.cos(a)*142,160+Math.sin(a)*140,4,0,Math.PI*2);ctx.fill()}
 }
 ctx.restore();return result;
}
/** Build procedural fallback first, then replace it with the supplied reference artwork. */
export async function prepareSpecialJewels():Promise<boolean>{
 for(let kind=0;kind<6;kind++){
  const base=gemSprites[kind]?.[0];if(!base)continue;
  const variants:Partial<Record<Special,HTMLCanvasElement>>={};
  for(const type of types){const texture=makeSpecial(base,type);if(texture)variants[type]=texture}
  specialSprites[kind]=variants;
 }
 const image=await new Promise<HTMLImageElement|null>(resolve=>{
  const img=new Image();let settled=false;const finish=(ok:boolean)=>{if(settled)return;settled=true;clearTimeout(timer);resolve(ok?img:null)};
  const timer=window.setTimeout(()=>finish(false),4000);img.onload=()=>finish(true);img.onerror=()=>finish(false);img.src='/special-gems/royal-atlas.png';
 });
 if(!image||image.naturalWidth!==480||image.naturalHeight!==960){specialArtSource='fallback';return false;}
 for(let kind=0;kind<6;kind++)for(const type of types){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=320;const ctx=canvas.getContext('2d');if(!ctx)continue;
  const tier=specialArtTier(type);ctx.drawImage(image,tier*160,kind*160,160,160,0,0,320,320);
  // Direction stays legible when two orientations use the same SUPER image.
  if(type==='laser'||type==='laserV'||type==='burst'){
   ctx.save();ctx.translate(160,160);if(type==='laserV')ctx.rotate(Math.PI/2);ctx.strokeStyle='#291143';ctx.lineWidth=11;ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor='#ffecad';ctx.shadowBlur=10;
   const arrows=()=>{for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*112,-13);ctx.lineTo(side*133,0);ctx.lineTo(side*112,13);ctx.stroke();ctx.save();ctx.strokeStyle='#ffe5a0';ctx.lineWidth=5;ctx.stroke();ctx.restore()}};arrows();if(type==='burst'){ctx.rotate(Math.PI/2);arrows()}ctx.restore();
  }
  (specialSprites[kind]??={})[type]=canvas;
 }
 specialArtSource='reference';return true;
}
