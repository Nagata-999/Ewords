import {createGame,questions,input,startWaitingGame,step,snapshot,STEP,W,H,tossFromSideline} from './engine.mjs?v=scatter-1';
import {draw,resetExits,exitReasons} from './renderer.mjs?v=scatter-1';
import {createPracticeRivals} from './rivals.mjs?v=throw-1';
import {refreshLocalAvatar,hasSushiSlash} from './local-avatar.mjs?v=push-1';
import {speechText,SPEECH_LIMIT} from './speech.mjs';
import {createBgm} from './bgm.mjs';
const $=id=>document.getElementById(id);
const setBgmActive=createBgm($('bgm'),$('bgm-toggle'));
const local='practice';
let game,state,ws,id,seq=0,attack=false,action=false,stick=null,timer,host=false;
for(const event of ['storage','sushi-avatar-changed','sushi-profile-synced','focus','pageshow']){
  addEventListener(event,refreshLocalAvatar);
}
const keys=new Set();
const bubbles=new Map();
const speechField=$('speech-text');
speechField.maxLength=SPEECH_LIMIT;
speechField.addEventListener('focus',()=>{keys.clear();attack=false;action=false;});
speechField.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.isComposing)speechField.blur();});
const bindings=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','p','o'];
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if($('play').hidden||e.isComposing||!bindings.includes(k)||e.target.matches('input,textarea,[contenteditable]'))return;
  e.preventDefault();keys.add(k);
  if(!e.repeat){attack||=k==='p'&&!$('attack').hidden;action||=k==='o';}
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>{keys.clear();stick=null;attack=false;action=false;});
const pad=$('stick');
function move(e){
  const r=pad.getBoundingClientRect();
  const radius=r.width*0.36;
  stick={pointer:e.pointerId,x:Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/radius)),y:Math.max(-1,Math.min(1,(r.top+r.height/2-e.clientY)/radius))};
  pad.style.setProperty('--stick-x',stick.x*radius+'px');
  pad.style.setProperty('--stick-y',-stick.y*radius+'px');
}
pad.onpointerdown=e=>{if(stick)return;pad.setPointerCapture(e.pointerId);move(e);};
pad.onpointermove=e=>{if(stick?.pointer===e.pointerId)move(e);};
pad.onlostpointercapture=e=>{
  if(stick?.pointer===e.pointerId)stick=null;
  pad.style.removeProperty('--stick-x');pad.style.removeProperty('--stick-y');
};
$('attack').onpointerdown=()=>{attack=true;};
$('action').onpointerdown=()=>{action=true;};
function controls(){
  const any=(a,b)=>Number(keys.has(a)||keys.has(b));
  const message={type:'input',seq:++seq,x:stick?.x??any('d','arrowright')-any('a','arrowleft'),y:stick?.y??any('w','arrowup')-any('s','arrowdown'),punch:attack,action};
  attack=false;action=false;
  return message;
}
function show(){
  if($('play').hidden)refreshLocalAvatar();
  $('lobby').hidden=true;$('play').hidden=false;
  document.body.classList.add('playing');
}
function reset(){
  setBgmActive(false);
  resetExits();
  bubbles.clear();
  speechField.value='';
  questionKey=null;
  questionMotion?.cancel();
  clearInterval(timer);
  if(ws){ws.onclose=null;ws.close();}
  game=null;state=null;ws=null;keys.clear();stick=null;attack=false;action=false;
  $('lobby').hidden=false;$('play').hidden=true;$('start').hidden=true;
  document.body.classList.remove('playing');
  $('room-ticket').hidden=true;
  $('status').textContent='';$('result').textContent='';
}
$('back').onclick=reset;
function showSpeech(playerId,value){
  const text=speechText(value);
  if(text)bubbles.set(playerId,{text,until:performance.now()+3500});
}
$('speech').onsubmit=e=>{
  e.preventDefault();
  const text=speechText(speechField.value);
  if(!text||!state?.players.some(p=>p.id===id&&p.alive))return;
  if(game)showSpeech(id,text);
  else if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify({type:'speech',text}));
  else return;
  speechField.value='';
  speechField.blur();
};
$('solo').onclick=()=>{
  reset();id=local;
  const deck=questions(window.SushiWordRegistry?.words??[]);
  if(!deck.length){$('status').textContent='単語を読み込めませんでした';return;}
  const rivals=createPracticeRivals();
  refreshLocalAvatar();
  game=createGame([{id,name:'練習',avatar:0,slash:hasSushiSlash()},...rivals.roster],deck,{waiting:true});
  $('start').hidden=false;$('start').disabled=false;
  show();
  timer=setInterval(()=>{
    input(game,id,controls());
    rivals.update(game);
    step(game);
    state={...snapshot(game),feedback:game.players[0].missed};
    if(game.over){setBgmActive(false);clearInterval(timer);}
  },STEP*1000);
};
function setJoinFields(open){
  $('join-fields').hidden=!open;
  $('create-fields').hidden=open;
  $('npc-count').disabled=open;
  $('join-toggle').setAttribute('aria-expanded',String(open));
  if(open)$('code').focus();
}
$('join-toggle').onclick=()=>setJoinFields($('join-fields').hidden);
$('create-room').onclick=()=>{if($('name').reportValidity()&&$('npc-count').reportValidity())connectRoom(true);};
$('room').onsubmit=e=>{
  e.preventDefault();
  if($('join-fields').hidden)setJoinFields(true);
  else connectRoom(false);
};
function connectRoom(create){
  const entered=$('code').value.normalize('NFKC').trim();
  if(!create&&!/^[0-9]{4}$/.test(entered)){
    $('status').textContent='4桁のルームコードを入力してください';return;
  }
  reset();
  host=create;
  const origin=location.hostname==='sushitan.net'
    ?'https://sushi-rumble.sushisushitantan.workers.dev':location.origin;
  const url=new URL('/api/rumble/room/',origin);
  url.protocol=url.protocol==='https:'?'wss:':'ws:';
  refreshLocalAvatar();
  const join={type:'join',create:host,name:$('name').value,spectate:$('spectate').checked,slash:hasSushiSlash()};
  if(host)join.npcCount=$('npc-count').valueAsNumber;
  $('status').textContent='接続中…';
  const tried=new Set();
  function connect(){
    let code=entered;
    if(join.create){
      do{code=String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000);}
      while(tried.has(code));
      tried.add(code);
    }
    url.pathname='/api/rumble/room/'+code;
    const socket=new WebSocket(url);ws=socket;
    let rejected=false,joined=false;
    socket.onopen=()=>socket.send(JSON.stringify(join));
    socket.onclose=()=>{
      if(ws!==socket)return;
      if(!rejected)$('status').textContent=joined?'接続が切れました':'対戦サーバーに接続できませんでした';
      setBgmActive(false);
      clearInterval(timer);$('start').hidden=true;
    };
    socket.onmessage=e=>{
      if(ws!==socket)return;
      const m=JSON.parse(e.data);
      if(m.type==='error'&&m.code==='code_in_use'&&join.create){
        if(tried.size<8){connect();return;}
        rejected=true;
        $('status').textContent='空いている番号を取得できませんでした。作成をやり直してください';
        return;
      }
      if(m.type==='error'){rejected=true;$('status').textContent=m.message;}
      if(m.type==='joined'){
        joined=true;id=m.id;
        $('room-number').textContent=code;$('room-ticket').hidden=false;
        setJoinFields(false);
      }
      if(m.type==='lobby'){
        const names=[...m.players];
        if(m.npcCount>0)names.push('NPC '+m.npcCount+' 体');
        $('status').textContent=names.join('、')||'参加者を待っています';
        $('start').hidden=m.host!==id;
        $('start').disabled=!(m.canStart??m.players.length>=2);
      }
      if(m.type==='state'){
        state=m.state;
        setBgmActive(!state.waiting&&!state.over);
        if(!state.waiting)$('start').hidden=true;
        show();
      }
      if(m.type==='speech')showSpeech(m.id,m.text);
    };
  }
  connect();
  timer=setInterval(()=>{if(state&&!state.over&&ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(controls()));},STEP*1000);
}
$('start').onclick=()=>{
  if(game){
    if(startWaitingGame(game)){$('start').hidden=true;setBgmActive(true);}
  }else if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify({type:'start'}));
};
let label='',questionKey=null,questionMotion;
const canvas=document.querySelector('canvas');
const tossPanel=$('sideline-toss');
canvas.addEventListener('pointerdown',event=>{
  if(tossPanel.hidden||!state||state.over)return;
  const bounds=canvas.getBoundingClientRect(), ratio=W/H;
  const portraitCanvas=canvas.height>H;
  const width=portraitCanvas?bounds.width:Math.min(bounds.width,bounds.height*ratio);
  const height=portraitCanvas?bounds.height:width/ratio;
  const x=(event.clientX-bounds.left-(bounds.width-width)/2)/width*W;
  const y=state.camera+H-(event.clientY-bounds.top-(bounds.height-height)/2)/height*H;
  if(x<0||x>W||y<state.camera||y>state.camera+H)return;
  const kind=$('sideline-item').value;
  if(game)tossFromSideline(game,id,kind,x,y);
  else if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify({type:'toss',kind,x,y}));
});
const portrait=matchMedia('(max-width:600px) and (orientation:portrait)');
function resizeStage(){
  if(!canvas.clientWidth)return;
  const height=portrait.matches?Math.round(canvas.clientHeight*W/canvas.clientWidth):H;
  if(canvas.height!==height)canvas.height=height;
}
new ResizeObserver(resizeStage).observe(canvas);
portrait.addEventListener('change',resizeStage);
function introduceQuestion(state){
  const key=state.over+':'+state.waiting+':'+(state.countdown>0)+':'+state.index+':'+state.word;
  if(questionKey===key)return;
  questionKey=key;
  const word=$('word');
  word.textContent=state.over?'試合終了':state.word??(state.waiting?'操作練習':state.countdown>0?'まもなくスタート':'次の問題を待機中…');
  word.classList.toggle('waiting',state.over||!state.word);
  questionMotion?.cancel();
  if(state.over||!state.word||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const card=word.getBoundingClientRect(),stage=canvas.getBoundingClientRect();
  const x=stage.left+stage.width/2-card.left-card.width/2;
  const y=stage.top+stage.height/2-card.top-card.height/2;
  const scale=Math.min(1.7,(stage.width-24)/Math.max(1,card.width));
  const center='translate('+x+'px,'+y+'px) scale('+scale+')';
  questionMotion=word.animate([
    {transform:center},{transform:center,offset:0.58,easing:'ease-out'},{transform:'none'}
  ],{duration:1050});
}
function frame(now){
  requestAnimationFrame(frame);
  if(!state||$('play').hidden)return;
  const p=state.players.find(p=>p.id===id);
  $('speech').hidden=!p?.alive;
  $('attack').hidden=!p?.alive||!p.slash||state.over;
  $('slash-guide').hidden=$('attack').hidden;
  tossPanel.hidden=!p||p.alive||state.over;
  $('stats').textContent=state.waiting?'参加 '+state.players.length+' 人'+(p?'':'　観戦')
    :'第 '+(state.index+1)+' 問　生存 '+state.players.filter(p=>p.alive).length+' 人'+(p?'　正解 '+p.score:'　観戦');
  const options=state.over?[]:state.options;
  if(label!==JSON.stringify(options)){
    label=JSON.stringify(options);
    $('choices').style.setProperty('--choice-count',String(Math.max(1,options.length)));
    $('choices').replaceChildren(...options.map((meaning,i)=>{
      const choice=document.createElement('div'),letter=document.createElement('b');
      letter.textContent=String.fromCharCode(65+i);
      choice.append(letter,document.createTextNode(meaning));
      return choice;
    }));
  }
  introduceQuestion(state);
  draw(canvas,state,id,now,bubbles);
  const winner=state.players.find(p=>p.id===state.winner);
  const ranking=[...(winner?[winner.id]:[]),...state.out.slice().reverse()].map((id,i)=>{const p=state.players.find(p=>p.id===id);return (i+1)+'位 '+p.name+'（'+p.score+'問正解）';});
  const reason=exitReasons[p?.reason];
  const result=[p&&!p.alive?(reason?reason.label+' — '+reason.detail:'脱落'):'',state.feedback?state.feedback.word+' → '+state.feedback.meaning:'',state.over?(winner?'優勝 '+winner.name:'勝者なし'):'',...(state.over?ranking:[])].filter(Boolean).join('\n');
  if($('result').textContent!==result)$('result').textContent=result;
}
requestAnimationFrame(frame);
