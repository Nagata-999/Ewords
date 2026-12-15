import './course.js';
if (!window.SushiWordRegistry) await import('../shared/word-registry.js');

const storage = 'sushi.road.pre1.v1';
const {unit, syn, missions} = window.course;
const read = () => JSON.parse(localStorage.getItem(storage) || '{"log":[],"minutes":15,"date":""}');
const shuffleDeck = deck => {
  for(let n=deck.length-1;n>0;n--){
    const j=Math.floor(Math.random()*(n+1));
    [deck[n],deck[j]]=[deck[j],deck[n]];
  }
  return deck;
};

export function mount(id) {
  const typing=id==='type';
  const words=unit.map((key,i)=>{
    const word=SushiWordRegistry.words.find(w=>w.word_id===key);
    if(!word?.jp || !syn[i]) throw Error(key);
    return {...word,syn:syn[i]};
  });
  const history=read().log.filter(r=>r.id===id);
  const weak=new Set(history.at(-1)?.answers.filter(a=>!a.ok).map(a=>a.id));
  const run=history.find(r=>!r.done) || {
    id,answers:[],order:shuffleDeck([...unit]).sort((a,b)=>Number(weak.has(b))-Number(weak.has(a)))
  };
  const dialog=document.createElement('dialog');
  dialog.id='pre1';
  dialog.innerHTML=`<style>
    #pre1{margin:auto;background:#f6f7f2;color:#123e45;width:min(96vw,630px);max-width:96vw;max-height:94dvh;overflow:auto;padding:18px;border:0;border-radius:20px;font:16px/1.6 system-ui;text-align:center}
    #pre1::backdrop{background:#0c3039ed}
    #pre1 a{color:#07615c;font-weight:bold;display:block;padding:8px}
    #pre1 button{position:static;transform:none;animation:none;max-width:100%;width:100%;margin:4px 0;padding:12px;font:bold 18px system-ui;border:0;border-radius:18px;background:#ffb577;color:#113b44}
    #pre1 #arena{position:static;display:grid;grid-template-columns:1fr;min-height:0;height:auto;overflow:visible;padding:0}
    #pre1 .balloon{background:linear-gradient(#e0f2fe,#7dd3fc);white-space:normal;overflow-wrap:anywhere}
    #pre1 #questionText,#pre1 h2{font-size:23px;line-height:1.4;color:#123e45;white-space:normal;margin:16px 0}
    #pre1 #promptBox{display:block;min-height:0;height:auto;padding:8px;font-size:24px;overflow-wrap:anywhere}
    #pre1 .char:not(.done){color:transparent;text-shadow:none;border-bottom:2px solid #80a7a7;margin:1px}
    #pre1 .char.current{background:#bde8da}
    #pre1 .char.done{color:#137765}
    #pre1 .jp-translation{display:none}
    #pre1 [hidden]{display:none!important}
    #pre1 textarea{display:block;position:static;opacity:1;pointer-events:auto;resize:none;width:100%;height:48px;padding:8px;font-size:20px;color:#123e45;background:white;border:1px solid #749c99}
  </style>
  <a href="./road/">← ロードマップに戻る</a>
  <strong></strong><section></section><div hidden><h2></h2><p></p>
  <button type="button">次の問題 →</button><a hidden>次のミッション →</a></div>`;
  document.body.append(dialog);
  dialog.oncancel=e=>{e.preventDefault();location.href='./road/'};
  dialog.showModal();
  const board=dialog.querySelector('section'), result=board.nextElementSibling;
  const next=result.querySelector('button');
  let started,word,locked;
  const game=window.Pre1Game={
    pool:words.map(w=>({jp:w.en,en:id==='syn'?w.syn:w.jp})),
    missed:false,
    answer(ok){
      if(locked)return;
      locked=true;
      if(typing)state.finished=true;
      else GAME.questionLocked=true;
      run.answers.push({id:word.word_id,ok,ms:Math.round(performance.now()-started),at:Date.now()});
      run.done=run.answers.length===unit.length;
      run.rate=Math.round(100*run.answers.filter(a=>a.ok).length/run.answers.length);
      run.at=Date.now();
      let saved=true;
      try{
        const db=read();
        const index=db.log.findIndex(r=>r.id===id&&!r.done);
        if(index<0)db.log.push(run);
        else db.log[index]=run;
        localStorage.setItem(storage,JSON.stringify(db));
      }catch{saved=false}
      board.hidden=true;
      result.hidden=false;
      result.querySelector('h2').textContent=(ok?'正解！ ':'もう一度確認　')+word.en;
      result.querySelector('p').textContent=word.jp+' ／ '+word.syn+(saved?'':'　保存できませんでした');
      if(run.done){
        const misses=run.answers.filter(a=>!a.ok).map(a=>words.find(w=>w.word_id===a.id).en);
        result.querySelector('p').append(document.createElement('br'),run.rate+'% ・ '+(run.rate>=90?'クリア':'要復習')+(misses.length?'　復習語 '+misses.join(' / '):''));
        next.textContent='再挑戦';
        const link=result.querySelector('a');
        link.href='./road/index.html#read'+(missions.findIndex(m=>m[0]===id)+1);
        link.hidden=false;
      }
      next.focus();
    }
  };
  if(typing){
    if(typeof state==='undefined')throw Error('typing unavailable');
    state.started=true;
    const skip=document.createElement('button');
    skip.textContent='わからない';
    skip.onclick=()=>game.answer(false);
    board.innerHTML='<h2></h2>英単語を入力してください。ミスした語は復習に回ります。';
    board.append(promptBox,hiddenInput,skip);
    hiddenInput.placeholder='英単語';
    hiddenInput.setAttribute('aria-label','英単語');
    hiddenInput.addEventListener('keydown',()=>{
      if(game.missed)board.querySelector('h2').textContent=word.jp+'（ミスあり）';
    });
    hiddenInput.addEventListener('input',e=>{
      const raw=hiddenInput.value;
      hiddenInput.value=state.typedBuffer;
      if(e.inputType==='deleteContentBackward')handleKeyDown(new KeyboardEvent('keydown',{key:'Backspace'}));
      else for(const key of raw.slice(state.typedBuffer.length).toLowerCase())handleKeyDown(new KeyboardEvent('keydown',{key}));
    });
  }else{
    board.append(questionText,arena);
    GAME.usedQuestions=[];
  }
  function ask(){
    result.hidden=true;
    board.hidden=false;
    locked=false;
    const n=run.answers.length;
    word=words.find(w=>w.word_id===run.order[n]);
    dialog.querySelector('strong').textContent=missions.find(m=>m[0]===id)[6]+' ｜ Unit 01　'+(n+1)+' / '+unit.length;
    if(typing){
      state.finished=false;
      game.missed=false;
      state.currentPrompt=word.en;
      state.typedBuffer=hiddenInput.value='';
      board.querySelector('h2').textContent=word.jp;
      renderPrompt();
      hiddenInput.focus();
    }else{
      GAME.remainingQuestions=[game.pool[words.indexOf(word)]];
      renderQuestion();
    }
    started=performance.now();
  }
  next.onclick=()=>run.done?location.reload():ask();
  ask();
}
