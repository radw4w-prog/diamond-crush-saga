import {useEffect,useRef} from 'react';
import type {EffectEvent,Board,Pos} from '@diamond/shared';

export type EffectState={id:number;phase:'impact'|'birth';event:EffectEvent;board:Board;sourceBoard?:Board};
const palettes:Record<string,string>={laser:'#75e7ff',laserV:'#75e7ff',bomb:'#ffb35c',burst:'#ff88d7',nova:'#fff1a3'};
const gemTones=['#d69bff','#7ddcff','#ff86a1','#ffdc75','#82f0a2','#ffb96b'];
const UNIT=84;

export function GameEffects({effect,size}:{effect:EffectState|null;size:number}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    if(!ref.current)return;
    const canvas=ref.current,ctx=canvas.getContext('2d',{alpha:true});
    if(!ctx)return;
    if(!effect){ctx.clearRect(0,0,canvas.width,canvas.height);return;}
    const mobile=window.matchMedia('(max-width: 850px)').matches;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scale=Math.min(mobile?1.5:2,Math.max(1,window.devicePixelRatio||1));
    canvas.width=Math.round(size*UNIT*scale);
    canvas.height=Math.round(size*UNIT*scale);
    const started=performance.now();
    const duration=reduced?1:mobile?(effect.phase==='impact'?(effect.event.activated.length?260:180):210):effect.phase==='impact'?460:520;
    let frame=0,lastDraw=0;
    const pos=(p:Pos)=>({x:(p.c+.5)*UNIT,y:(p.r+.5)*UNIT});

    const shard=(x:number,y:number,color:string,t:number,index:number)=>{
      const angle=(index/8)*Math.PI*2+(index%2)*.13;
      const travel=(mobile?18:28)*t;
      const px=x+Math.cos(angle)*travel,py=y+Math.sin(angle)*travel;
      ctx.globalAlpha=(1-t)*.9;
      ctx.fillStyle=index%3===0?'#ffffff':color;
      ctx.shadowColor=color;
      ctx.shadowBlur=mobile?4:9;
      ctx.beginPath();
      ctx.moveTo(px,py-3*(1-t));
      ctx.lineTo(px+3*(1-t),py+3*(1-t));
      ctx.lineTo(px-2*(1-t),py+4*(1-t));
      ctx.closePath();
      ctx.fill();
    };

    const draw=(now:number)=>{
      if(now-lastDraw<15){frame=requestAnimationFrame(draw);return}
      lastDraw=now;
      const t=reduced?1:Math.max(0,Math.min(1,(now-started)/duration));
      ctx.setTransform(scale,0,0,scale,0,0);
      ctx.clearRect(0,0,size*UNIT,size*UNIT);
      ctx.save();
      ctx.globalCompositeOperation='lighter';

      if(effect.phase==='impact'){
        if(effect.event.fusion){
          const fusion=effect.event.fusion,{x,y}=pos(fusion.center),fade=Math.sin(Math.PI*t);
          ctx.save();ctx.globalAlpha=fade;ctx.shadowColor='#ffe08c';ctx.shadowBlur=mobile?12:26;ctx.strokeStyle='#fff4c7';ctx.lineWidth=6*(1-t)+2;
          const line=(r:number,c:number)=>{if(r>=0&&r<size){ctx.beginPath();ctx.moveTo(0,(r+.5)*UNIT);ctx.lineTo(size*UNIT,(r+.5)*UNIT);ctx.stroke()}if(c>=0&&c<size){ctx.beginPath();ctx.moveTo((c+.5)*UNIT,0);ctx.lineTo((c+.5)*UNIT,size*UNIT);ctx.stroke()}};
          if(fusion.name==='astral-cross')line(fusion.center.r,fusion.center.c);
          else if(fusion.name==='triple-ray')for(let d=-1;d<=1;d++)line(fusion.center.r+d,fusion.center.c+d);
          else if(fusion.name==='ray-storm'||fusion.name==='royal-chain')for(const target of fusion.converted.slice(0,40)){const q=pos(target);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(q.x,q.y);ctx.stroke()}
          else{ctx.beginPath();ctx.arc(x,y,(fusion.name==='supreme-eclipse'?size*UNIT:2.5*UNIT)*t,0,Math.PI*2);ctx.stroke()}
          for(const target of fusion.bolts){const q=pos(target);ctx.strokeStyle='#dcabff';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(q.x,q.y);ctx.stroke()}ctx.restore();
        }
        // Only cells whose pane actually vanished receive glass-specific shards.
        // The source pane remains underneath during impact and is removed on settle.
        if(effect.sourceBoard){
          for(let r=0;r<size;r++)for(let c=0;c<size;c++){
            if(!effect.sourceBoard[r]?.[c]?.glass||effect.board[r]?.[c]?.glass)continue;
            const x=(c+.5)*UNIT,y=(r+.5)*UNIT;
            ctx.save();ctx.translate(x,y);ctx.globalAlpha=1-t;ctx.strokeStyle='#e5fbff';ctx.lineWidth=2;ctx.shadowColor='#8ee8ff';ctx.shadowBlur=mobile?3:8;
            ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-15,-25);ctx.moveTo(0,0);ctx.lineTo(23,-16);ctx.moveTo(0,0);ctx.lineTo(12,27);ctx.moveTo(0,0);ctx.lineTo(-26,15);ctx.stroke();
            for(let k=0;k<(mobile?5:8);k++){const angle=k*Math.PI*2/(mobile?5:8),d=8+37*t,px=Math.cos(angle)*d,py=Math.sin(angle)*d+15*t*t;ctx.save();ctx.translate(px,py);ctx.rotate(angle+t*2);ctx.fillStyle=k%2?'rgba(192,244,255,.8)':'rgba(255,255,255,.95)';ctx.beginPath();ctx.moveTo(-4,-7);ctx.lineTo(6,-3);ctx.lineTo(1,8);ctx.closePath();ctx.fill();ctx.restore()}
            ctx.restore();
          }
        }
        // Bound particle work on large cascades to keep frame time predictable.
        const visibleHits=effect.event.hits.slice(0,mobile?12:24);
        for(const [index,p] of visibleHits.entries()){
          const {x,y}=pos(p),radius=12+34*t;
          const gradient=ctx.createRadialGradient(x,y,0,x,y,radius);
          gradient.addColorStop(0,`rgba(255,255,255,${.72*(1-t)})`);
          gradient.addColorStop(.32,`rgba(255,214,138,${.50*(1-t)})`);
          gradient.addColorStop(1,'rgba(242,172,79,0)');
          ctx.fillStyle=gradient;
          ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
          if(index%(mobile?3:2)===0){
            ctx.save();ctx.globalAlpha=(1-t)*.7;ctx.strokeStyle='#ffe8ce';ctx.lineWidth=Math.max(1,3*(1-t));
            ctx.beginPath();ctx.arc(x,y,8+radius*.8*t,0,Math.PI*2);ctx.stroke();ctx.restore();
          }
          if(index%(mobile?2:1)===0)for(let k=0;k<(mobile?4:8);k++)shard(x,y,'#ffdda0',t,k+index);
          if(index%(mobile?3:2)===0){ctx.save();ctx.translate(x,y);ctx.rotate(t*.45);ctx.globalAlpha=Math.sin(Math.PI*t)*.72;ctx.strokeStyle='#fff3cd';ctx.shadowColor='#ffd68c';ctx.shadowBlur=mobile?3:9;ctx.lineWidth=1.5;const ray=7+15*t;ctx.beginPath();ctx.moveTo(-ray,0);ctx.lineTo(ray,0);ctx.moveTo(0,-ray);ctx.lineTo(0,ray);ctx.stroke();ctx.restore()}
        }

        for(const hit of effect.event.activated){
          const {x,y}=pos(hit.pos),kind=effect.sourceBoard?.[hit.pos.r]?.[hit.pos.c]?.kind,color=kind!==undefined&&kind>=0?gemTones[kind]||'#ffffff':palettes[hit.special]||'#ffffff';
          const fade=Math.sin(Math.PI*t);
          ctx.strokeStyle=color;ctx.fillStyle=color;ctx.shadowColor=color;
          ctx.shadowBlur=mobile?9:20;ctx.globalAlpha=fade;
          ctx.lineWidth=Math.max(2,10*(1-t));
          if(hit.special==='laser'||hit.special==='burst'){
            const beam=ctx.createLinearGradient(0,y,size*UNIT,y);
            beam.addColorStop(0,'rgba(255,255,255,0)');beam.addColorStop(.5,color);beam.addColorStop(1,'rgba(255,255,255,0)');
            ctx.strokeStyle=beam;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size*UNIT,y);ctx.stroke();
          }
          if(hit.special==='laserV'||hit.special==='burst'){
            const beam=ctx.createLinearGradient(x,0,x,size*UNIT);
            beam.addColorStop(0,'rgba(255,255,255,0)');beam.addColorStop(.5,color);beam.addColorStop(1,'rgba(255,255,255,0)');
            ctx.strokeStyle=beam;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,size*UNIT);ctx.stroke();
          }
          if(hit.special==='bomb'||hit.special==='nova'){
            const radius=(hit.special==='nova'?size*29:94)*t;
            ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke();
            ctx.globalAlpha=fade*.45;ctx.beginPath();ctx.arc(x,y,radius*.72,0,Math.PI*2);ctx.stroke();
          }
          // A brief gold rim and a rotating starburst make activation distinct from ordinary matches.
          ctx.save();ctx.globalAlpha=fade*.8;ctx.strokeStyle='#ffe0a0';ctx.shadowColor=color;ctx.lineWidth=2;
          const burstRadius=18+45*t;ctx.beginPath();ctx.arc(x,y,burstRadius,0,Math.PI*2);ctx.stroke();
          for(let k=0;k<(mobile?4:8);k++){const angle=k*Math.PI*2/(mobile?4:8)+t*.35;ctx.beginPath();ctx.moveTo(x+Math.cos(angle)*burstRadius*.55,y+Math.sin(angle)*burstRadius*.55);ctx.lineTo(x+Math.cos(angle)*burstRadius*1.2,y+Math.sin(angle)*burstRadius*1.2);ctx.stroke()}ctx.restore();
          ctx.globalAlpha=fade;
          for(let k=0;k<(mobile?5:10);k++)shard(x,y,color,t,k);
          ctx.globalAlpha=1;ctx.shadowBlur=0;
        }
      }else{
        const locations=new Map<number,Pos>();
        effect.board.forEach((row,r)=>row.forEach((gem,c)=>locations.set(gem.id,{r,c})));
        for(const item of effect.event.created){
          const at=locations.get(item.id);if(!at)continue;
          const {x,y}=pos(at),kind=effect.board[at.r]?.[at.c]?.kind,color=kind!==undefined&&kind>=0?gemTones[kind]||'#ffffff':palettes[item.special]||'#ffffff';
          const radius=18+52*t;
          ctx.globalAlpha=1-t;ctx.strokeStyle=color;ctx.shadowColor=color;
          ctx.shadowBlur=mobile?9:20;ctx.lineWidth=4;
          ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke();
          ctx.globalAlpha=(1-t)*.8;
          ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,radius*.72,0,Math.PI*2);ctx.stroke();
          // Gold orbit and a short white flare emphasize the reference's jeweled settings.
          ctx.save();ctx.translate(x,y);ctx.rotate(t*.65);ctx.strokeStyle='#ffe3a6';ctx.globalAlpha=(1-t)*.75;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,radius*1.15,radius*.45,-.45,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#fff8e7';ctx.beginPath();ctx.moveTo(-radius*.42,0);ctx.lineTo(radius*.42,0);ctx.moveTo(0,-radius*.42);ctx.lineTo(0,radius*.42);ctx.stroke();ctx.restore();
          // Give each special a recognizable creation silhouette, without a perpetual idle animation.
          ctx.lineWidth=3;ctx.globalAlpha=(1-t)*.9;ctx.beginPath();
          if(item.special==='laser'||item.special==='laserV'){
            const horizontal=item.special==='laser',length=UNIT*(.35+t*.65);
            ctx.moveTo(x-(horizontal?length:0),y-(horizontal?0:length));
            ctx.lineTo(x+(horizontal?length:0),y+(horizontal?0:length));
          }else{
            const rays=item.special==='nova'?8:item.special==='burst'?4:6;
            for(let k=0;k<rays;k++){
              const angle=k*Math.PI*2/rays+(item.special==='nova'?t*.35:0);
              ctx.moveTo(x+Math.cos(angle)*radius*.55,y+Math.sin(angle)*radius*.55);
              ctx.lineTo(x+Math.cos(angle)*radius*1.15,y+Math.sin(angle)*radius*1.15);
            }
          }
          ctx.stroke();
          const particleCount=mobile?6:12;
          for(let k=0;k<particleCount;k++){
            const angle=(k/particleCount)*Math.PI*2+t*.7;
            const distance=radius*.82;
            ctx.fillStyle=k%2?'#ffffff':color;
            ctx.beginPath();ctx.arc(x+Math.cos(angle)*distance,y+Math.sin(angle)*distance,3.5*(1-t)+.7,0,Math.PI*2);ctx.fill();
          }
          ctx.globalAlpha=1;ctx.shadowBlur=0;
        }
      }
      ctx.restore();
      if(t<1&&!reduced)frame=requestAnimationFrame(draw);
    };
    frame=requestAnimationFrame(draw);
    return()=>cancelAnimationFrame(frame);
  },[effect,size]);

  return <canvas className="effects-canvas" ref={ref} aria-hidden="true" data-phase={effect?.phase||'idle'} data-broken-glass={effect?.phase==='impact'&&effect.sourceBoard?effect.sourceBoard.reduce((sum,row,r)=>sum+row.filter((g,c)=>g.glass&&!effect.board[r]?.[c]?.glass).length,0):0} data-created={effect?.event.created.map(x=>x.special).join(',')||''} data-specials={effect?.event.activated.map(x=>x.special).join(',')||''}/>;
}
