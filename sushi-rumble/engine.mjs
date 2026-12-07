export const W = 960, H = 540, STEP = 0.05;
const SPEED = 211, GAP = 1080, COUNTDOWN_TICKS = 5 / STEP;
const REVEAL_MIN_TICKS = 3 / STEP, REVEAL_MAX_TICKS = 8 / STEP;
const OBJECT_STUN={crate:.8,rock:1.1,ball:.4,barrel:1.5,bucket:.55,chair:.95,dumbbell:4};
const OBJECT_KINDS=Object.keys(OBJECT_STUN);
const PUSH_RADIUS = 68;
const CHOICE_MIN_TICKS = 5 / STEP, CHOICE_MAX_TICKS = 10 / STEP;
const choiceDelayTicks=()=>CHOICE_MIN_TICKS+Math.floor(Math.random()*(CHOICE_MAX_TICKS-CHOICE_MIN_TICKS+1));
const TRAIN_WARNING = 32, TRAIN_TICKS = 26, TRAIN_LENGTH = 210;

function trainX(train,tick){
  const progress=(tick-train.at-TRAIN_WARNING)/TRAIN_TICKS;
  const x=-TRAIN_LENGTH+(W+TRAIN_LENGTH)*progress;
  return train.direction===1?x:W-x-TRAIN_LENGTH;
}

function hitsTrain(train,tick,x0,y0,x1,y1){
  const relativeX=x0-trainX(train,tick-1), relativeY=y0-train.y;
  const dx=x1-trainX(train,tick)-relativeX, dy=y1-train.y-relativeY;
  let entry=0,exit=1;
  for(const [position,velocity,low,high] of [[relativeX,dx,-10,TRAIN_LENGTH+10],[relativeY,dy,-25,25]]){
    if(!velocity){if(position<low||position>high)return false;continue;}
    const a=(low-position)/velocity,b=(high-position)/velocity;
    entry=Math.max(entry,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
  }
  return entry<=exit;
}
const clamp = (n,a,b) => Math.max(a, Math.min(b,n));
const shuffle = rows => {
  const result = [...rows];
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
};
export function questions(words,count=6){
  const rows=shuffle([...new Map(words.map(w=>[w.en.trim().toLowerCase(),w])).values()]);
  return rows.flatMap(w=>{
    const meaning=w.jp.trim();
    const wrong=[...new Set(rows.filter(r=>r!==w).map(r=>r.jp.trim()))].filter(r=>r&&r!==meaning).slice(0,count-1);
    if(!meaning || wrong.length<count-1)return [];
    const options=shuffle([meaning,...wrong]);
    return [{word:w.en,options,answer:options.indexOf(meaning)}];
  }).slice(0,19);
}
function spawn(player,x){
  return {...player,x,y:100,alive:true,score:0,dx:0,dy:1,kx:0,ky:0,seq:0,stun:0,shield:0,cooldown:0};
}
export function createGame(roster,deck,settings={}){
  if(!settings.waiting&&(!roster.length||!deck.length))throw new Error('Players and questions required');
  const waiting=settings.waiting===true;
  const game={players:roster.map((p,i)=>spawn(p,W*(i+1)/(roster.length+1))),
    deck,index:0,camera:0,tick:waiting?0:-COUNTDOWN_TICKS,startAt:0,waiting,revealAt:0,choicesAt:0,gate:720,tracks:[],trackY:null,train:null,objects:[],arrivals:[],out:[],settings,over:false,winner:null};
  if(!waiting)scheduleFirstChoices(game);
  addObjects(game);
  return game;
}
export function addWaitingPlayer(g,player){
  if(!g.waiting)return;
  const lanes=Array.from({length:20},(_,i)=>W*(i+1)/21);
  const clearance=x=>Math.min(W,...g.players.map(p=>Math.hypot(p.x-x,p.y-100)));
  const x=lanes.reduce((best,lane)=>clearance(lane)>clearance(best)?lane:best,W/2);
  g.players.push(spawn(player,x));
}
export function startWaitingGame(g,deck=g.deck){
  if(!g.waiting||!g.players.length||!deck.length)return false;
  g.deck=deck;
  g.waiting=false;
  g.startAt=g.tick+COUNTDOWN_TICKS;
  g.revealAt=g.startAt;
  scheduleFirstChoices(g);
  return true;
}
function scheduleFirstChoices(g){
  const delay=choiceDelayTicks();
  g.choicesAt=g.revealAt+delay;
  g.gate=Math.max(g.gate,g.camera+scrollSpeed(g)*delay*STEP+H+40);
}
function addObjects(g){
  const items=shuffle([...OBJECT_KINDS,...OBJECT_KINDS]);
  const sectionStart=g.index===0?165:g.gate-770;
  const placements=[];
  for(const [i,kind] of items.entries()){
    let best=null,clearance=-1;
    for(let attempt=0;attempt<24;attempt++){
      const x=55+Math.random()*(W-110),y=sectionStart+Math.random()*290;
      const distance=Math.min(Infinity,...placements.map(p=>Math.hypot(p.x-x,p.y-y)));
      if(distance>clearance){best={x,y};clearance=distance;}
      if(clearance>=55)break;
    }
    placements.push(best);
    g.objects.push({id:g.index*items.length+i,kind,...best,z:0,vx:0,vy:0,vz:0,owner:null,thrower:null});
  }
}
function drop(g,p){
  const o=g.objects.find(o=>o.owner===p.id);
  if(o)Object.assign(o,{owner:null,x:p.x,y:p.y,z:10,vx:0,vy:0,vz:0,thrower:null});
  return o;
}
function hit(g,p,dx,dy,stun=.65){
  if(p.shield>0)return false;
  drop(g,p);
  p.throwAt=null;
  Object.assign(p,{stun,shield:Math.max(1.35,stun+.35),hitAt:g.tick,kx:dx*235,ky:dy*235});
  return true;
}
function eliminate(g,p,reason){
  drop(g,p);
  p.throwAt=null;
  p.alive=false;
  p.reason=reason;
  p.eliminated=g.tick;
  g.out.push(p.id);
}
export function disconnect(g,id){
  const p=g.players.find(p=>p.id===id&&p.alive);
  if(!p||g.over)return;
  if(g.waiting){
    drop(g,p);
    g.players=g.players.filter(player=>player!==p);
  }else eliminate(g,p,'disconnect');
}
export function input(g,id,message){
  const p=g.players.find(p=>p.id===id&&p.alive);
  if(!p || !Number.isSafeInteger(message.seq) || message.seq<=p.seq)return;
  const axis=n=>Number.isFinite(n)?clamp(n,-1,1):0;
  p.seq=message.seq;
  p.input={x:axis(message.x),y:axis(message.y),punch:message.punch===true||p.input?.punch,action:message.action===true||p.input?.action};
  p.inputTick=g.tick;
}
const spectatorItems=new Set(['apple','can','shuriken']);
export function tossFromSideline(g,id,kind,targetX,targetY){
  if(!g||g.waiting||g.over||!spectatorItems.has(kind)||!Number.isFinite(targetX)||!Number.isFinite(targetY))return false;
  const player=g.players.find(p=>p.id===id&&!p.alive);
  if(!player||g.tick<(player.nextTossAt??0))return false;
  const x=player.x<W/2?14:W-14;
  const y=clamp(player.y,g.camera+30,g.camera+H-30);
  const dx=clamp(targetX,40,W-40)-x,dy=clamp(targetY,g.camera,g.camera+H)-y;
  const distance=Math.hypot(dx,dy);
  const velocity=Math.min(620,distance/.9);
  player.nextTossAt=g.tick+Math.ceil(1.25/STEP);
  g.nextSpectatorObject=(g.nextSpectatorObject??0)-1;
  g.objects.push({id:g.nextSpectatorObject,kind,x,y,z:36,vx:dx/distance*velocity,vy:dy/distance*velocity,vz:184,owner:null,thrower:null,spectator:true});
  return true;
}
function scrollSpeed(g){return (g.settings.speed??72)+g.index*(g.settings.accel??3);}
const PLAYER_DIAMETER = 26;
function separatePlayers(positions,minY,maxY){
  for(let pass=0;pass<4;pass++){
    for(let i=0;i<positions.length;i++){
      const a=positions[i].p;
      for(let j=i+1;j<positions.length;j++){
        const b=positions[j].p;
        const dx=b.x-a.x,dy=b.y-a.y;
        const distance=Math.hypot(dx,dy);
        if(distance>=PLAYER_DIAMETER)continue;
        const push=(PLAYER_DIAMETER-distance)/2;
        const nx=distance?dx/distance:((i+j)%2?1:-1);
        const ny=distance?dy/distance:0;
        a.x=clamp(a.x-nx*push,18,W-18);b.x=clamp(b.x+nx*push,18,W-18);
        a.y=clamp(a.y-ny*push,minY,maxY);b.y=clamp(b.y+ny*push,minY,maxY);
      }
    }
  }
}
export function step(g){
  if(g.over)return;
  g.tick++;
  const running=!g.waiting&&g.tick>=g.startAt;
  if(running)g.camera+=scrollSpeed(g)*STEP;
  if(running&&g.trackY!==null&&!g.train&&g.camera+420>=g.trackY){
    g.train={y:g.trackY,at:g.tick,direction:g.index%2===0?1:-1};
  }
  const trainAge=g.train?g.tick-g.train.at:0;
  const movingTrain=g.train&&trainAge>=TRAIN_WARNING&&trainAge<TRAIN_WARNING+TRAIN_TICKS;
  const choicesVisible=g.tick>=g.choicesAt;
  const q=g.deck[g.index];
  const crossing=[],positions=[];
  for(const p of g.players){
    if(!p.alive)continue;
    if(p.pushWave&&g.tick-p.pushWave.tick>=16)delete p.pushWave;
    positions.push({p,before:p.y,oldX:p.x});
    p.stun=Math.max(0,p.stun-STEP);
    p.shield=Math.max(0,p.shield-STEP);
    p.cooldown=Math.max(0,p.cooldown-STEP);
    if(p.throwAt===g.tick){
      const object=drop(g,p);
      if(object)Object.assign(object,{z:30,vx:p.throwX*540,vy:p.throwY*540,vz:105,thrower:p.id});
      p.throwAt=null;
    }
    const throwing=p.pose==='throw'&&p.poseUntil>g.tick;
    const i=g.tick-p.inputTick<=10?p.input:null;
    if(i&&p.stun===0){
      const norm=Math.max(1,Math.hypot(i.x,i.y));
      if(i.x||i.y){
        const length=Math.hypot(i.x,i.y);
        p.dx=i.x/length; p.dy=i.y/length;
      }
      p.x+=i.x/norm*SPEED*STEP;
      p.y+=i.y/norm*SPEED*STEP;
      p.moving=Boolean(i.x||i.y);
      if(p.slash&&i.punch&&!throwing&&p.cooldown===0&&g.settings.punch!==false){
        p.cooldown=0.7; p.pose='punch'; p.poseUntil=g.tick+6;
        p.pushWave={x:p.x,y:p.y,dx:p.dx,dy:p.dy,tick:g.tick,radius:PUSH_RADIUS};
        for(const target of g.players){
          const dx=target.x-p.x,dy=target.y-p.y;
          if(target!==p&&target.alive&&Math.hypot(dx,dy)<PUSH_RADIUS&&dx*p.dx+dy*p.dy>0)hit(g,target,p.dx,p.dy);
        }
      }
      if(i.action&&!throwing&&g.settings.throwing!==false){
        const o=g.objects.find(o=>o.owner===p.id);
        if(o){
          p.pose='throw';
          p.poseUntil=g.tick+6;
          p.throwAt=g.tick+2;
          p.throwX=p.dx;p.throwY=p.dy;
        }else{
          const near=g.objects.find(o=>!o.spectator&&!o.owner&&o.z===0&&Math.hypot(o.x-p.x,o.y-p.y)<42);
          if(near){near.owner=p.id;p.pose='pickup';p.poseUntil=g.tick+6;}
        }
      }
    }else p.moving=false;
    if(p.input){p.input.action=false;p.input.punch=false;}
    p.x=clamp(p.x+p.kx*STEP,18,W-18);
    p.y=Math.min(g.camera+H-20,p.y+p.ky*STEP);
    p.kx*=0.81;p.ky*=0.81;
    if(!running)p.y=clamp(p.y,18,g.gate-18);
  }
  separatePlayers(positions,running?-Infinity:18,running?g.camera+H-20:Math.min(g.gate-18,g.camera+H-20));
  if(running)for(const {p,before,oldX} of positions){
    if(movingTrain&&hitsTrain(g.train,g.tick,oldX,before,p.x,p.y)){eliminate(g,p,'train');continue;}
    if(p.y<g.camera+12){eliminate(g,p,'danger');continue;}
    if(choicesVisible&&before<g.gate&&p.y>=g.gate&&p.answered!==g.index){
      const t=(g.gate-before)/(p.y-before);
      crossing.push({p,t,x:oldX+(p.x-oldX)*t});
    }
  }
  crossing.sort((a,b)=>a.t-b.t||((g.players.indexOf(a.p)+g.index)%g.players.length)-((g.players.indexOf(b.p)+g.index)%g.players.length));
  for(const {p,x} of crossing){
    if(Math.floor(x/W*q.options.length)!==q.answer){
      p.missed={word:q.word,meaning:q.options[q.answer]};eliminate(g,p,'wrong');
    }else{p.answered=g.index;p.score++;g.arrivals.push(p.id);}
  }
  for(const o of g.objects){
    if(o.owner){
      const p=g.players.find(p=>p.id===o.owner);
      o.x=p.x;o.y=p.y;o.z=38;continue;
    }
    if(o.z<=0)continue;
    const x=o.x,y=o.y;
    o.x=clamp(x+o.vx*STEP,14,W-14);
    o.y=y+o.vy*STEP;
    if(o.x===14||o.x===W-14)o.vx*=-0.5;
    if(!running&&(o.y<14||o.y>H-14)){
      o.y=clamp(o.y,14,H-14);o.vy*=-0.5;
    }
    o.z+=o.vz*STEP;o.vz-=520*STEP;
    if(o.thrower&&o.z<43){
      const dx=o.x-x,dy=o.y-y;
      for(const p of g.players){
        if(!p.alive||p.id===o.thrower)continue;
        const t=clamp(((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy||1),0,1);
        const speed=Math.hypot(o.vx,o.vy)||1;
        if(Math.hypot(p.x-x-dx*t,p.y-y-dy*t)<22&&hit(g,p,o.vx/speed,o.vy/speed,OBJECT_STUN[o.kind]??.65)){
          o.thrower=null;o.vx*=0.18;o.vy*=0.18;break;
        }
      }
    }
    if(o.z<=0){
      if(o.vz< -100){o.z=1;o.vz*=-0.25;o.vx*=0.35;o.vy*=0.35;}
      else Object.assign(o,{z:0,vz:0,vx:0,vy:0,thrower:null});
    }
  }
  g.objects=g.objects.filter(o=>o.owner||(o.y>=g.camera-60&&(!o.spectator||o.z>0)));
  if(!running)return;
  let alive=g.players.filter(p=>p.alive);
  const solo=g.players.length===1;
  if(alive.length&&(alive.every(p=>p.answered===g.index)||g.camera>=g.gate-18)){
    for(const p of alive)if(p.answered!==g.index)eliminate(g,p,'timeout');
    alive=g.arrivals.map(id=>g.players.find(p=>p.id===id)).filter(p=>p.alive);
    if(alive.length>1)eliminate(g,alive.pop(),'last');
    if((solo?alive.length>0:alive.length>1)&&g.index+1<g.deck.length){
      g.index++;g.arrivals=[];
      g.trackY=(g.index+1)%3===0?g.gate+330:null;
      g.train=null;
      if(g.trackY!==null)g.tracks.push(g.trackY);
      const delay=REVEAL_MIN_TICKS+Math.floor(Math.random()*(REVEAL_MAX_TICKS-REVEAL_MIN_TICKS+1));
      g.revealAt=g.tick+delay;
      const choiceDelay=choiceDelayTicks();
      g.choicesAt=g.revealAt+choiceDelay;
      g.gate=Math.max(g.gate+GAP,g.camera+scrollSpeed(g)*(delay+choiceDelay)*STEP+H+40);
      addObjects(g);return;
    }
    if(alive.length)g.winner=alive[0].id;
    g.over=true;
    return;
  }
  if(!alive.length||(!solo&&alive.length===1)){
    g.over=true;g.winner=alive[0]?.id??null;
  }
}
export function snapshot(g){
  const revealed=!g.waiting&&g.tick>=g.revealAt;
  const elapsed=(g.tick-g.startAt)*STEP;
  const countdown=!g.waiting&&elapsed<0.65?Math.max(0,Math.ceil(-elapsed)):null;
  const choicesVisible=revealed&&g.tick>=g.choicesAt;
  const word=revealed?g.deck[g.index].word:null;
  const options=choicesVisible?g.deck[g.index].options:[];
  const age=g.train?g.tick-g.train.at:Infinity;
  const train=age<TRAIN_WARNING+TRAIN_TICKS?{y:g.train.y,direction:g.train.direction,length:TRAIN_LENGTH,
    x:age>=TRAIN_WARNING?trainX(g.train,g.tick):null}:null;
  return {tick:g.tick,train,tracks:g.tracks.filter(y=>y>=g.camera-30&&y<=g.camera+H+30),countdown,waiting:g.waiting,camera:g.camera,gate:choicesVisible?g.gate:null,index:g.index,word,options,over:g.over,winner:g.winner,out:g.out,
    objects:g.objects.map(({id,kind,x,y,z,owner,vx,vy})=>({id,kind,x,y,z,owner,airborne:z>0&&!owner&&Math.hypot(vx,vy)>1})),
    players:g.players.map(({input,inputTick,missed,nextTossAt,...p})=>p)};
}
