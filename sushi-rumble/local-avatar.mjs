import {STEP} from './engine.mjs';

const frames=new Map();
let avatar=null;
let lastFrame=null;

function loadFrame(direction,action,frame,moving){
  const key=[direction,action,frame,moving].join(':');
  if(!frames.has(key)){
    const time=action==='throw'?frame*STEP:moving
      ?(avatar.renderStyle==='pixel'?(frame+0.01)/7:frame*Math.PI/(2*7.8)):frame*0.1;
    const pixel=avatar.renderStyle==='pixel';
    const svg=window.SushiAvatarV2.render(avatar,{direction,action,time,moving})
      .replace('<svg ',pixel?'<svg width="48" height="64" ':'<svg width="160" height="204" ');
    const image=new Image();
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    frames.set(key,image);
  }
  return frames.get(key);
}

export function hasLocalAvatar(){return avatar!==null;}
export function hasSushiSlash(){return avatar?.hand==='reward-sushigiri';}

export function refreshLocalAvatar(){
  let saved=null;
  try{saved=window.SushiAvatarStore?.load().avatar??null;}catch{}
  if(JSON.stringify(saved)===JSON.stringify(avatar))return;
  avatar=saved;
  frames.clear();
  lastFrame=null;
  if(avatar){
    for(const direction of ['front','back','left','right']){
      loadFrame(direction,'idle',0,false);
      loadFrame(direction,'carry',0,false);
      for(let frame=0;frame<4;frame++){
        loadFrame(direction,'walk',frame,true);
        loadFrame(direction,'carry',frame,true);
      }
    }
  }
}

export function localAvatarFrame(player,state,carrying,now,endElapsed){
  if(!avatar)return null;
  const throwing=player.pose==='throw'&&player.poseUntil>state.tick;
  const dx=throwing?player.throwX:player.dx,dy=throwing?player.throwY:player.dy;
  let direction=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy>0?'back':'front');
  let action=player.moving?'walk':'idle';
  let frame=player.moving?Math.floor(now/90)%4:0;
  if(!player.alive){
    const elapsed=(state.tick-player.eliminated)*STEP+endElapsed;
    action=elapsed<0.65?'exit':'sad';
    frame=action==='exit'?Math.min(6,Math.floor(elapsed*10)):0;
    if(action==='sad')direction='front';
  }else if(state.over&&state.winner===player.id){
    action='celebrate';direction='front';frame=Math.floor(now/100)%12;
  }else if(throwing){
    action='throw';frame=6-(player.poseUntil-state.tick);
  }else if(carrying){
    action='carry';
  }
  const moving=action==='walk'||(action==='carry'&&player.moving);
  const image=loadFrame(direction,action,frame,moving);
  if(image.complete&&image.naturalWidth)lastFrame=image;
  if(!lastFrame){
    const idle=loadFrame(direction,'idle',0,false);
    if(idle.complete&&idle.naturalWidth)lastFrame=idle;
  }
  return lastFrame;
}

