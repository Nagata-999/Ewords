const frames=new Map();
let avatar=null;

export function refreshLocalAvatar(){
  let saved=null;
  try{saved=window.SushiAvatarStore?.load().avatar??null;}catch{}
  if(JSON.stringify(saved)===JSON.stringify(avatar))return;
  avatar=saved;
  frames.clear();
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
  const key=[direction,action,frame,moving].join(':');
  if(!frames.has(key)){
    const time=frame*(action==='throw'?STEP:action==='walk'||action==='carry'?1/7:0.1);
    const svg=window.SushiAvatarV2.render(avatar,{direction,action,time,moving});
    const image=new Image();
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    frames.set(key,image);
  }
  const image=frames.get(key);
  return image.complete&&image.naturalWidth?image:null;
}
import {STEP} from './engine.mjs';

