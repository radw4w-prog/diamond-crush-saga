import {gemSprites} from './gemCache';

/**
 * Premium faceted crystal renderer.
 * These are drawn as original vector-like crystal meshes rather than filters
 * over the legacy PNG illustrations, so the new silhouettes and cut faces are
 * visible on desktop and mobile alike.
 */
export async function prepareJewels(progress:(value:number)=>void):Promise<void>{
  const shapes:number[][][]=[
    [[.50,.04],[.82,.25],[.72,.70],[.50,.96],[.28,.70],[.18,.25]],
    [[.50,.05],[.84,.30],[.50,.95],[.16,.30]],
    [[.18,.20],[.82,.20],[.94,.48],[.50,.94],[.06,.48]],
    [[.28,.06],[.72,.06],[.91,.28],[.84,.73],[.50,.95],[.16,.73],[.09,.28]],
    [[.50,.04],[.91,.75],[.50,.93],[.09,.75]],
    [[.25,.10],[.75,.10],[.94,.45],[.50,.94],[.06,.45]]
  ];
  const palette=[
    ['#f5d9ff','#b36aff','#7133c8','#29104f'],
    ['#e1ffff','#69edff','#20a9dc','#075078'],
    ['#ffe2ee','#ff8eb6','#e33d75','#741333'],
    ['#fff8d5','#ffe078','#e9a92e','#81500c'],
    ['#e2ffed','#8af6b5','#31c77c','#07583e'],
    ['#ffe9d6','#ffb276','#f17b37','#77310f']
  ];
  const facets=[
    [[0,1,5],[1,2,3],[1,3,4],[1,4,5]],
    [[0,1,2],[0,2,3]],
    [[0,1,3],[1,2,3],[0,3,4],[0,4,5]],
    [[0,1,3],[1,2,3],[0,3,6],[3,4,5],[3,5,6]],
    [[0,1,2],[0,2,3]],
    [[0,1,3],[1,2,3],[0,3,4],[0,4,5]]
  ];
  const point=(p:number[])=>[p[0]*384,p[1]*384] as const;
  const polygon=(ctx:CanvasRenderingContext2D,points:number[][])=>{
    ctx.beginPath();
    points.forEach((p,i)=>{const [x,y]=point(p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});
    ctx.closePath();
  };
  for(let kind=0;kind<6;kind++){
    const canvas=document.createElement('canvas');
    canvas.width=384;canvas.height=384;
    const ctx=canvas.getContext('2d',{alpha:true});
    if(!ctx)continue;
    const shape=shapes[kind],colors=palette[kind];
    // Soft colored aura, clipped by the actual crystal silhouette.
    ctx.save();polygon(ctx,shape);ctx.shadowColor=colors[1];ctx.shadowBlur=28;ctx.fillStyle=colors[2];ctx.fill();ctx.restore();
    // Dark lower bevel and luminous upper crown.
    polygon(ctx,shape);
    const body=ctx.createLinearGradient(80,35,300,355);
    body.addColorStop(0,colors[0]);body.addColorStop(.28,colors[1]);body.addColorStop(.68,colors[2]);body.addColorStop(1,colors[3]);
    ctx.fillStyle=body;ctx.fill();
    ctx.save();polygon(ctx,shape);ctx.clip();
    // Large cut planes, each with a distinct light direction.
    for(let i=0;i<facets[kind].length;i++){
      const indices=facets[kind][i],pts=indices.map(index=>shape[index]);
      polygon(ctx,pts);
      const g=ctx.createLinearGradient(50+i*17,40,320-i*11,350);
      g.addColorStop(0,i%2===0?colors[0]+'ee':colors[1]+'aa');
      g.addColorStop(.55,i%2===0?colors[1]+'66':colors[2]+'bb');
      g.addColorStop(1,colors[3]+'cc');
      ctx.fillStyle=g;ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=2;ctx.stroke();
    }
    const crown=ctx.createRadialGradient(120,85,4,170,155,250);
    crown.addColorStop(0,'rgba(255,255,255,.78)');
    crown.addColorStop(.18,'rgba(255,255,255,.25)');
    crown.addColorStop(.52,'rgba(255,255,255,.035)');
    crown.addColorStop(1,'rgba(0,0,0,.32)');
    ctx.fillStyle=crown;ctx.fillRect(0,0,384,384);
    // Crisp diagonal specular glints and a lower internal reflection.
    ctx.globalCompositeOperation='screen';
    const streak=ctx.createLinearGradient(65,65,260,280);
    streak.addColorStop(0,'rgba(255,255,255,.88)');
    streak.addColorStop(.14,'rgba(255,255,255,.24)');
    streak.addColorStop(.42,'rgba(255,255,255,0)');
    ctx.fillStyle=streak;ctx.beginPath();ctx.moveTo(75,68);ctx.lineTo(125,52);ctx.lineTo(235,275);ctx.lineTo(202,290);ctx.closePath();ctx.fill();
    ctx.globalCompositeOperation='source-over';
    ctx.restore();
    // Thick glass edge, inner bevel and bright crown facets.
    polygon(ctx,shape);ctx.strokeStyle='rgba(255,255,255,.94)';ctx.lineWidth=8;ctx.stroke();
    polygon(ctx,shape.map(([x,y])=>[.5+(x-.5)*.91,.5+(y-.5)*.91]));
    ctx.strokeStyle='rgba(255,255,255,.30)';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle='#fff';ctx.globalAlpha=.92;
    for(const [x,y,r] of [[112,80,7],[135,96,3],[278,250,4],[94,180,2]]){
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
    // A crisp white reflection on the upper-left edge.
    ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=4;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(120,54);ctx.lineTo(160,34);ctx.stroke();
    gemSprites[kind]=[canvas];
    progress((kind+1)/6);
  }
}
