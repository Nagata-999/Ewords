import {STEP,H} from './engine.mjs';
import {hasLocalAvatar,localAvatarFrame} from './local-avatar.mjs?v=push-1';
import {drawExits} from './elimination-effects.mjs?v=train-1';
import {drawStage} from './stage-art.mjs?v=stage-art-1';
import {drawObject} from './object-art.mjs?v=scatter-1';
export {resetExits,exitReasons} from './elimination-effects.mjs?v=train-1';

const palette=['#e58855','#b78252','#e4d6bd','#ee953f','#a26b48','#eee3ca','#76ad48','#609ab2','#d3a85e','#ae745b','#8d8172','#ebbb48'];
let endState,endAt;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const celebrationColors=['#ffe394','#8de1d2','#f4a7a3','#fff4d6','#a9c9f8'];

function drawWinnerBackdrop(c,height,time){
  const glow=c.createRadialGradient(480,height*.58,15,480,height*.58,Math.max(530,height*.62));
  glow.addColorStop(0,'#3b7965');glow.addColorStop(1,'#102923');
  c.fillStyle=glow;c.fillRect(0,0,960,height);
  c.fillStyle='#fff4cc24';
  c.beginPath();c.moveTo(365,0);c.lineTo(595,0);
  c.lineTo(700,height*.80);c.lineTo(260,height*.80);c.closePath();c.fill();
  for(let i=0;i<54;i++){
    const x=(i*137+37)%960;
    const y=time===null?(i*73)%height:((i*73+time*(96+i%7*12))%(height+90))-45;
    if(x>260&&x<700&&y>height*.08&&y<height*.76)continue;
    c.save();c.translate(x,y);c.rotate(i+((time??0)*1.8));
    c.fillStyle=celebrationColors[i%celebrationColors.length];
    c.fillRect(-4,-2,8+i%4,5);c.restore();
  }
}

function drawWinnerTitle(c,winner,height){
  c.textAlign='center';
  c.fillStyle='#ffe394';c.font='900 44px system-ui';
  c.fillText('CONGRATULATIONS!',480,height*.16,850);
  c.fillStyle='#fffaf0';c.font='900 76px system-ui';
  c.fillText(winner.name,480,height*.295,820);
  c.fillStyle='#ffe394';c.font='800 28px system-ui';
  c.fillText('優勝',480,height*.88);
}

function drawPushWave(c,wave,slash,tick,Y,verticalScale){
  if(!wave)return;
  const age=(tick-wave.tick)/(slash?16:9);
  if(age>=1)return;
  const radius=wave.radius;
  const angle=Math.atan2(-wave.dy,wave.dx);
  c.save();c.translate(wave.x,Y(wave.y));c.scale(1,verticalScale);c.rotate(angle);
  c.globalAlpha=slash?Math.min(.95,(1-age)*2.5):(1-age)*.95;
  c.lineCap='round';
  if(slash){
    const travel=radius*(.18+1.42*age);
    const arcRadius=radius*.48;
    c.beginPath();c.arc(travel,0,arcRadius,-Math.PI/2,Math.PI/2);
    c.lineWidth=11;c.strokeStyle='#1d5276';c.stroke();
    c.lineWidth=6;c.strokeStyle='#85edff';c.stroke();
    c.lineWidth=2;c.strokeStyle='#fff';c.stroke();
  }else{
    const edge=radius;
    c.beginPath();c.moveTo(0,0);c.arc(0,0,edge,-Math.PI/2,Math.PI/2);c.closePath();
    c.fillStyle='#ffe88b45';c.fill();
    c.beginPath();c.arc(0,0,edge,-Math.PI/2,Math.PI/2);
    c.lineWidth=10;c.strokeStyle='#5b391f';c.stroke();
    c.lineWidth=5;c.strokeStyle='#ffe88b';c.stroke();
    c.lineWidth=2;c.strokeStyle='#fff';c.stroke();
  }
  c.restore();
}

function drawImpact(c,x,y,shield){
  if(shield<1.05)return;
  c.save();c.translate(x,y);
  c.globalAlpha=Math.min(1,(shield-1.05)/.15);
  c.strokeStyle='#fff6b0';c.lineWidth=3;
  const length=24+(1.35-shield)*55;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    c.beginPath();c.moveTo(Math.cos(a)*14,Math.sin(a)*14);
    c.lineTo(Math.cos(a)*length,Math.sin(a)*length);c.stroke();
  }
  c.restore();
}

export function draw(canvas,s,id,now,bubbles){
  if(s.over&&endState!==s){endState=s;endAt=now;}
  const endElapsed=s.over?(now-endAt)/1000:0;
  const c=canvas.getContext('2d');
  const height=canvas.height;
  const scale=height>H?1.55:1;
  const winner=s.over?s.players.find(p=>p.id===s.winner):null;
  const focus=winner?(reducedMotion.matches?1:Math.min(1,endElapsed/.65)):0;
  const zoom=1-(1-focus)**3;
  const Y=y=>(H-y+s.camera)*height/H;
  const speech=[];
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
  if(winner)drawWinnerBackdrop(c,height,reducedMotion.matches?null:Math.min(endElapsed,8));
  else{
  drawStage(rect,s.camera,height,Y);
  const width=960/Math.max(1,s.options.length);
  s.options.forEach((_,i)=>{
    const y=Math.max(20*scale,Y(s.gate)),x=i*width;
    rect('#324641',x+3,y-18*scale,width-6,39*scale);
    rect(i%2?'#37677e':'#39705a',x+7,y-14*scale,width-14,28*scale);
    rect('#d7c594',x+9,y-17*scale,width-18,3*scale);
    rect('#b89961',x+7,y-11*scale,6,29*scale);
    rect('#b89961',x+width-13,y-11*scale,6,29*scale);
    c.fillStyle='#fff3c4';c.textAlign='center';c.font='bold '+(20*scale)+'px monospace';c.fillText(String.fromCharCode(65+i),x+width/2,y+5*scale);
  });
  }
  if(!winner)for(const trackY of s.tracks??[]){
    const train=s.train?.y===trackY?s.train:null;
    const y=Y(trackY),h=17*height/H;
    rect('#5d4946',0,y-h,960,2*h);
    for(let rail=0;rail<960;rail+=27)rect('#473936',rail,y-h-3,9,2*h+6);
    rect('#e1d3b4',0,y-h+3,960,3);rect('#e1d3b4',0,y+h-5,960,3);
    const approaching=train?.x===null;
    const red=!!train&&(!approaching||s.tick%8<4);
    for(const signalX of [32,480,928]){
      rect('#252b35',signalX-18,y-h-32,36,27);
      rect(red?'#ff5a4d':'#603633',signalX-13,y-h-27,10,15);
      rect(!train?'#78e5a4':'#294739',signalX+3,y-h-27,10,15);
    }
    if(train&&train.x!==null){
      const {x,length,direction}=train;
      rect('#252b35',x,y-h-5,length,2*h+10);rect('#b94943',x+4,y-h,length-8,2*h);
      rect('#f28c70',x+6,y-h+1,length-12,3);
      rect('#753b3d',x+4,y+h-5,length-8,5);
      rect('#f0bd77',x+7,y+3,length-14,3);
      for(let window=18;window<length-15;window+=30){
        rect('#382f38',x+window-2,y-h+4,22,h*.8+3);
        rect('#a3c9ce',x+window,y-h+5,18,h*.8);
        rect('#e0f0e9',x+window+1,y-h+6,12,2);
      }
      rect('#ffe28b',x+(direction===1?length-13:4),y+3,9,7);
    }
  }
  const visiblePlayers=winner?[winner]:[...s.players].sort((a,b)=>b.y-a.y);
  if(!winner)for(const p of s.players){
    drawPushWave(c,p.pushWave,p.slash,s.tick,Y,height/H);
  }
  for(const p of visiblePlayers){
    if(!p.alive&&s.tick-p.eliminated>12&&!(s.over&&p.id===id))continue;
    const leap=winner&&!reducedMotion.matches?Math.abs(Math.sin(endElapsed*5))*18:0;
    const x=p.x+(480-p.x)*zoom;
    const worldY=Y(p.y),y=worldY+(height*.74-worldY)*zoom-leap;
    const actorScale=winner?scale+(Math.min(5.6,height/115)-scale)*zoom:scale;
    const color=palette[p.avatar%palette.length]??palette[0];
    const stride=!winner&&p.moving?Math.round(Math.sin(now/62)*4):0;
    const side=!winner&&Math.abs(p.dx)>0.7?Math.sign(p.dx):0;
    const lift=p.alive?0:Math.max(0,Math.min(48,(s.tick-p.eliminated+endElapsed/STEP)*4));
    const carried=s.objects.find(o=>o.owner===p.id);
    const avatar=p.id===id?localAvatarFrame(p,s,Boolean(carried),now,endElapsed):null;
    const actorLift=s.over&&!p.alive&&avatar?Math.max(0,lift-endElapsed*90):lift;
    c.save();
    if(actorScale!==1){c.translate(x,y);c.scale(actorScale,actorScale);c.translate(-x,-y);}
    if(p.id===id&&!winner){
      c.strokeStyle='#fff4b6';c.lineWidth=3;
      c.beginPath();c.ellipse(x,y,17,6,0,0,Math.PI*2);c.stroke();
    }
    rect('#725c42',x-15,y+1,30,5);
    if(avatar){
      c.imageSmoothingEnabled=false;
      const height=49,width=height*avatar.naturalWidth/avatar.naturalHeight;
      const foot=avatar.naturalWidth===48?57/64:190/204;
      c.drawImage(avatar,Math.round(x-width/2),Math.round(y-height*foot-actorLift),width,height);
    }else if(p.id!==id||!hasLocalAvatar()){
    rect('#293334',x-11,y-7-lift+stride,8,9);
    rect('#293334',x+3,y-7-lift-stride,8,9);
    rect('#324244',x-15,y-29-lift,30,22);
    rect(color,x-13,y-28-lift,26,18);
    const ear=p.avatar%4;
    rect('#324244',x-13,y-34-ear-lift,7,10+ear);
    rect('#324244',x+6,y-34-ear-lift,7,10+ear);
    rect(color,x-11,y-32-ear-lift,3,7+ear);
    rect(color,x+8,y-32-ear-lift,3,7+ear);
    if(winner||p.dy<=0||side){
      rect('#f9e6c6',x-8+side*3,y-20-lift,16,7);
      rect('#213534',x-7+side*4,y-23-lift,3,4);
      rect('#213534',x+4+side*4,y-23-lift,3,4);
    }
    }
    if(winner){c.restore();continue;}
    if(p.alive&&Number.isFinite(p.hitAt))drawImpact(c,x,y-17,1.35-(s.tick-p.hitAt)*STEP);
    if(p.stun>0||!p.alive)rect('#ffe764',x+Math.sin(now/75)*16,y-37-lift,6,6);
    c.textAlign='center';c.font='bold '+(scale===1?12:p.id===id?19:15)+'px system-ui';c.strokeStyle='#243332';c.lineWidth=3;
    const name=(p.id===id?'▼ ':'')+p.name;
    const nameY=y-(avatar?51:38)-actorLift;
    c.strokeText(name,x,nameY);c.fillStyle='#fff9d9';c.fillText(name,x,nameY);
    c.restore();
    const bubble=bubbles?.get(p.id);
    if(p.alive&&bubble?.until>now)speech.push({x,y:y+(nameY-y-28)*scale,text:bubble.text});
    else if(bubble&&bubble.until<=now)bubbles.delete(p.id);
  }
  if(winner){drawWinnerTitle(c,winner,height);return;}
  for(const o of s.objects){
    const owner=o.owner===id?s.players.find(p=>p.id===id):null;
    const side=owner&&Math.abs(owner.dx)>Math.abs(owner.dy);
    const x=o.x+(side?Math.sign(owner.dx)*12:0);
    const ground=Y(o.y),y=ground+(owner?13:0);
    c.save();
    if(scale!==1){c.translate(o.x,ground);c.scale(scale,scale);c.translate(-o.x,-ground);}
    if(!o.owner){
      rect('#5a46334d',o.x-13,y-1,26,5);
      rect('#49372b4d',o.x-8,y,16,3);
    }
    drawObject(c,o,x,y,now);
    c.restore();
  }
  const dangerHeight=scale===1?13:28;
  rect('#ad413b',0,height-dangerHeight,960,dangerHeight);
  c.fillStyle='#fff2ca';c.font='bold '+(scale===1?11:23)+'px monospace';c.textAlign='center';c.fillText('DANGER',480,height-(scale===1?2:5));
  for(const {x,y,text} of speech){
    c.font='bold '+(16*scale)+'px system-ui';c.textAlign='center';
    const width=Math.min(730,c.measureText(text).width+20);
    const left=Math.max(4,Math.min(956-width,x-width/2));
    const top=Math.max(4,Math.min(height-45*scale,y));
    rect('#263b35',left-2,top-2,width+4,22*scale+4);
    rect('#fff5d0',left,top,width,22*scale);
    c.fillStyle='#263b35';
    c.fillText(text,left+width/2,top+16*scale,width-16);
  }
  drawExits(c,s,id,now,Y,height,scale);
  if(s.countdown!=null){
    const countdown=s.countdown>0?String(s.countdown):'GO!';
    c.font='bold '+(76*scale)+'px system-ui';c.strokeStyle='#263328';c.lineWidth=7;
    c.strokeText(countdown,480,height*(375/H));c.fillText(countdown,480,height*(375/H));
  }
}
