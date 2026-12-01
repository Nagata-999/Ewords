const frames=new Map();
let avatar=null;

export function refreshLocalAvatar(){
  let saved=null;
  try{saved=window.SushiAvatarStore?.load().avatar??null;}catch{}
  if(JSON.stringify(saved)===JSON.stringify(avatar))return;
  avatar=saved;
  frames.clear();
}

export function localAvatarFrame(player,now){
  if(!avatar)return null;
  const direction=Math.abs(player.dx)>Math.abs(player.dy)
    ?(player.dx<0?'left':'right'):(player.dy>0?'back':'front');
  const action=player.moving?'walk':'idle';
  const frame=player.moving?Math.floor(now/90)%4:0;
  const key=direction+':'+action+':'+frame;
  if(!frames.has(key)){
    const svg=window.SushiAvatarV2.render(avatar,{direction,action,time:frame*0.2});
    const image=new Image();
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    frames.set(key,image);
  }
  const image=frames.get(key);
  return image.complete&&image.naturalWidth?image:null;
}
