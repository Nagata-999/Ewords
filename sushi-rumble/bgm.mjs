export function createBgm(audio,button){
  audio.volume=0.32;
  let enabled=true,active=false,blocked=false;
  function update(){
    button.textContent=blocked?'BGM を再生':enabled?'BGM オン':'BGM オフ';
    button.setAttribute('aria-pressed',String(enabled&&!blocked));
  }
  function play(){
    audio.play().catch(error=>{
      if(active&&enabled&&error.name!=='AbortError'){blocked=true;update();}
    });
  }
  button.onclick=()=>{
    enabled=blocked||!enabled;
    blocked=false;
    if(active&&enabled)play();
    else audio.pause();
    update();
  };
  return function setBgmActive(value){
    if(value===active)return;
    active=value;blocked=false;
    if(active&&enabled)play();
    else if(!active){audio.pause();audio.currentTime=0;}
    update();
  };
}
