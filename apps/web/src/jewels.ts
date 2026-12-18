import {gemSprites} from './gemCache';

/**
 * Build high-resolution cached crystal materials once at startup.
 * All extra lighting is clipped to the original jewel silhouette, preserving
 * the six supplied illustrations while adding depth, bevels and cut facets.
 */
export async function prepareJewels(progress:(value:number)=>void):Promise<void>{
  const names=['amethyst','cyan','ruby','topaz','emerald','amber'];
  const images=await Promise.all(names.map(name=>new Promise<HTMLImageElement>((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>{progress(imagesLoaded()/names.length);resolve(image)};
    image.onerror=()=>reject(new Error(`Could not load jewel ${name}`));
    image.decoding='async';
    image.src=`/jewel-${name}.png`;
  })));
  const cuts=[
    [[.50,.08],[.79,.27],[.70,.57],[.50,.82],[.28,.57],[.20,.27]],
    [[.50,.06],[.77,.31],[.50,.88],[.23,.31]],
    [[.18,.23],[.80,.22],[.88,.48],[.50,.88],[.12,.48]],
    [[.31,.08],[.69,.08],[.88,.30],[.82,.70],[.50,.91],[.18,.70],[.12,.30]],
    [[.50,.06],[.86,.68],[.14,.68]],
    [[.25,.12],[.75,.12],[.89,.43],[.50,.90],[.11,.43]]
  ];
  const palettes=[
    ['#f2d8ff','#7134bd','#24104e'],['#e2ffff','#38d9f3','#075b8d'],
    ['#ffd5e4','#fa527e','#74122e'],['#fff2bb','#ffc64d','#80500d'],
    ['#d6ffdf','#55e6a1','#07583d'],['#ffe2c4','#ff9a50','#77320e']
  ];
  let completed=0;
  for(let i=0;i<images.length;i++){
    const canvas=document.createElement('canvas');
    canvas.width=384;canvas.height=384;
    const ctx=canvas.getContext('2d',{alpha:true});
    if(!ctx)continue;
    ctx.drawImage(images[i],0,0,384,384);
    const [light,mid,deep]=palettes[i];
    const polygon=(points:number[][])=>{
      ctx.beginPath();
      points.forEach(([x,y],index)=>index?ctx.lineTo(x*384,y*384):ctx.moveTo(x*384,y*384));
      ctx.closePath();
    };

    // Soft internal light and a darker lower bevel create a rounded, glassy body.
    ctx.save();
    ctx.globalCompositeOperation='source-atop';
    const glow=ctx.createRadialGradient(112,78,5,170,145,250);
    glow.addColorStop(0,'rgba(255,255,255,.62)');
    glow.addColorStop(.22,`${light}88`);
    glow.addColorStop(.58,`${mid}18`);
    glow.addColorStop(1,`${deep}55`);
    ctx.fillStyle=glow;ctx.fillRect(0,0,384,384);

    const bevel=ctx.createLinearGradient(0,30,0,370);
    bevel.addColorStop(0,'rgba(255,255,255,.34)');
    bevel.addColorStop(.28,'rgba(255,255,255,.035)');
    bevel.addColorStop(.72,'rgba(0,0,0,.025)');
    bevel.addColorStop(1,'rgba(0,0,0,.38)');
    ctx.fillStyle=bevel;ctx.fillRect(0,0,384,384);

    // Individual cut geometry gives each colour a slightly different crystal identity.
    ctx.globalAlpha=.34;
    ctx.fillStyle=light;
    polygon(cuts[i].slice(0,Math.max(3,Math.floor(cuts[i].length/2)+1)));ctx.fill();
    ctx.globalAlpha=.2;
    ctx.fillStyle=deep;
    polygon(cuts[i].slice(Math.floor(cuts[i].length/2)));ctx.fill();

    ctx.globalAlpha=.34;
    ctx.strokeStyle='#ffffff';ctx.lineWidth=3;
    polygon(cuts[i]);ctx.stroke();
    ctx.globalAlpha=.2;ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(192,28);ctx.lineTo(192,344);
    ctx.moveTo(58,140);ctx.lineTo(192,192);ctx.lineTo(326,140);
    ctx.stroke();
    ctx.globalAlpha=.58;
    const shine=ctx.createLinearGradient(72,52,244,286);
    shine.addColorStop(0,'rgba(255,255,255,.72)');
    shine.addColorStop(.18,'rgba(255,255,255,.18)');
    shine.addColorStop(.46,'rgba(255,255,255,0)');
    ctx.fillStyle=shine;
    ctx.beginPath();ctx.ellipse(112,126,32,104,-.55,0,Math.PI*2);ctx.fill();

    // Small specular points mimic reflected studio lights.
    ctx.globalAlpha=.76;ctx.fillStyle='#fff';
    for(const [x,y,r] of [[91,74,7],[116,91,3],[280,254,4]]){
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
    gemSprites[i]=[canvas];
    progress(++completed/names.length);
  }
  function imagesLoaded(){return completed;}
}
