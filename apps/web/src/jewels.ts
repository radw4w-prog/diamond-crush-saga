import {gemSprites} from './gemCache';

/**
 * Decode the six original jewel illustrations once, then add a small set of
 * GPU-friendly canvas facets. The board keeps drawing cached canvases rather
 * than creating gradients and paths on every animation frame.
 */
export async function prepareJewels(progress:(value:number)=>void):Promise<void>{
  const names=['amethyst','cyan','ruby','topaz','emerald','amber'];
  let completed=0;
  const images=await Promise.all(names.map(name=>new Promise<HTMLImageElement>((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>{progress(++completed/names.length);resolve(image)};
    image.onerror=()=>reject(new Error(`Could not load jewel ${name}`));
    image.decoding='async';
    image.src=`/jewel-${name}.png`;
  })));

  for(let i=0;i<images.length;i++){
    const canvas=document.createElement('canvas');
    canvas.width=256;
    canvas.height=256;
    const ctx=canvas.getContext('2d',{alpha:true});
    if(!ctx) continue;
    ctx.drawImage(images[i],0,0,256,256);

    // A soft internal glint gives the existing artwork a cut-crystal finish.
    ctx.save();
    ctx.globalCompositeOperation='screen';
    const glow=ctx.createRadialGradient(76,54,4,112,92,150);
    glow.addColorStop(0,'rgba(255,255,255,.34)');
    glow.addColorStop(.34,'rgba(196,239,255,.13)');
    glow.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=glow;
    ctx.fillRect(0,0,256,256);

    // Fine facet lines are deliberately subtle so each jewel retains its
    // original silhouette and colour identity.
    ctx.globalAlpha=.22;
    ctx.strokeStyle='#ffffff';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(48,72);ctx.lineTo(128,28);ctx.lineTo(208,76);
    ctx.moveTo(48,72);ctx.lineTo(128,224);ctx.lineTo(208,76);
    ctx.moveTo(82,58);ctx.lineTo(128,224);
    ctx.moveTo(174,58);ctx.lineTo(128,224);
    ctx.stroke();

    ctx.globalAlpha=.5;
    const shine=ctx.createLinearGradient(46,34,152,168);
    shine.addColorStop(0,'rgba(255,255,255,.62)');
    shine.addColorStop(.18,'rgba(255,255,255,.12)');
    shine.addColorStop(.5,'rgba(255,255,255,0)');
    ctx.fillStyle=shine;
    ctx.beginPath();
    ctx.ellipse(94,91,27,64,-.58,0,Math.PI*2);
    ctx.fill();
    ctx.restore();

    gemSprites[i]=[canvas];
  }
}
