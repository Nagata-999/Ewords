const size=50, count=20, end=count*2;
const key=n=>'sushi.pre1.vocab.v1.'+n;
const get=n=>JSON.parse(localStorage.getItem(key(n))||'null');
const first=n=>Math.floor(n/2)*size+1;
const label=n=>first(n)+'〜'+(first(n)+size-1);
const name=n=>n%2?'復習':'学習';
const link=n=>'../sushian.html?pre1step='+n;
function current(){
  let n=0;
  while(n<end && get(n)?.passed)n++;
  return n;
}
function action(n){
  if(n===end)return '1,000語クリア！';
  const r=get(n);
  if(r?.retry&&!r.index)return '残り'+r.ids.length+'語を解き直す';
  if(r?.index)return name(n)+'を続ける（'+(r.index+1)+'問目から）';
  return name(n)+'を始める';
}
const fish=['サーモン','たまご','まぐろ','いか','えび','中とろ','あなご','赤貝','ほたて','あじ','かつお','たこ','しめさば','ぶり','たい','えんがわ','金目鯛','甘えび','大とろ','黄金たまご'];
const colors=['#ff874b','#ffca38','#ef4757','#bde5ef','#ff946f','#fc7084','#ba6844','#ed754b','#f9daa6','#70b9be','#c33a51','#bf79a6','#759dca','#ecac91','#f7bcc2','#e7d6bd','#ff6347','#ffaaaa','#ff91a5','#ffc120'];
export function sushi(i){
 const stripe=i%5===1?'M42 17H56V57H42Z':'M15 37L32 15H40L23 37ZM44 35L60 15H68L52 35ZM70 36L83 20L89 24L78 37Z';
 return `<svg aria-hidden="true" viewBox="0 0 100 72" width="94" style="max-width:100%;vertical-align:middle">
 <ellipse cx="50" cy="61" rx="44" ry="8" fill="#113545" opacity=".16"/>
 <rect x="12" y="25" width="76" height="36" rx="16" fill="#fffdf5" stroke="#203d48" stroke-width="3"/>
 <path d="M6 33Q8 13 29 13H70Q91 13 94 32Q95 40 84 37Q50 32 16 37Q4 40 6 33" fill="${colors[i]}" stroke="#203d48" stroke-width="3"/>
 <path d="${stripe}" fill="${i%5===1?'#214455':'#fff'}" opacity="${i%5===1?1:.55}"/>
 <g fill="#f49890"><ellipse cx="25" cy="50" rx="5" ry="3"/><ellipse cx="75" cy="50" rx="5" ry="3"/></g>
 <path d="M31 43v3m38-3v3M${i%5===1?'33 51q4 6 7 0':'45 47q5 7 10 0'}" fill="none" stroke="#203d48" stroke-width="3.4" stroke-linecap="round"/>
 ${i%5===4?'<path d="M40 13L35 2L47 7L52 1L59 7L70 2L65 13Z" fill="#ffd446" stroke="#203d48" stroke-width="2"/>':''}</svg>`;
}
function plate(cleared,start=Math.min(15,5*Math.floor(cleared/5))){
 return `<div class="plateTitle"><b>おすし図鑑　${start/5+1}皿目</b><span>${cleared} / 20 貫</span></div>
 <div class="plate">${fish.slice(start,start+5).map((f,k)=>{
 const i=start+k;
 return '<div class="'+(i<cleared?'got':i===cleared?'soon':'later')+'">'+sushi(i)+'<div>'+(i<=cleared?f:'？')+'</div></div>'
 }).join('')}</div>`;
}
export function map(){
  const root=document.getElementById('vocabMap');
  let n;
  try{n=current()}catch{root.textContent='進捗を読み込めません。ブラウザの保存設定を確認してください。';return}
  const cleared=Math.floor(n/2);
  const attempt=n<end?get(n):null;
  const left=(attempt?.ids.length??size)-(attempt?.index||0);
  const card=i=>i>n?'<span>'+name(i)+'</span>':
    '<a class="'+(i===n?'current':'')+'" href="'+link(i)+'">'+(i===n?'▶ ':'✓ ')+name(i)+'</a>';
  root.innerHTML=`<article>
    <div class="track"><b>すし暗</b><span>クリア　${cleared*size} / 1,000 語</span></div>
    <progress aria-label="完了したステップ" max="40" value="${n}"></progress>
    ${n===end?'<strong>🎉 1,000語クリア！</strong><a href="#step2">次は作文へ →</a>':
    `<strong>${label(n)}　${name(n)}</strong>
    <p>${n%2?'あと'+left+'語に正解したら「'+fish[cleared]+'」を獲得！':'あと'+left+'問で復習へ。復習クリアで「'+fish[cleared]+'」をゲット！'}</p>
    <a href="${link(n)}">${action(n)} →</a>`}
    ${plate(cleared)}
    <details style="background:#214f5e;margin:10px 0 0;padding:8px">
      <summary style="color:white">全4皿のコレクションを見る</summary>
      ${[0,5,10,15].map(start=>plate(cleared,start)).join('')}
    </details></article>
    <h2>50語ずつ進むマップ</h2><p>学習 → 復習 → 全語正解で次の50語へ</p>
    <ol>${Array.from({length:count},(_,j)=>{
      const i=2*j, active=i===n||i+1===n, done=i+1<n;
      return `<li class="${active?'active':done?'done':''}"><b>${done?'✓':j+1}</b>
        <section><small>${done?'<span style="display:inline-block;width:42px;padding:0;background:none">'+sushi(j)+'</span>':''}${active?'現在地':done?fish[j]+' ✓':(j+1)%5===0?'👑 ごほうび':'未開放'}</small><strong>${label(i)}</strong>
        <div>${card(i)} → ${card(i+1)}</div></section></li>`;
    }).join('')}</ol>`;
}

export function quiz(n){
  if(!Number.isInteger(n)||n<0||n>=end||n>current()){location.replace('./road/');return}
  const start=first(n),stop=start+size-1;
  const previous=get(n);
  const missed=new Set(n%2?get(n-1).miss:[]);
  const replay=!!previous?.passed;
  const hero=document.querySelector('.hero p');
  if(hero)hero.textContent=replay?'クリア済みの範囲に再挑戦！':n%2?'間違えた語だけ、もう一度挑戦できます。全語正解で「'+fish[Math.floor(n/2)]+'」を獲得！':'50語を解くと復習に進めます。迷ったら「わからない」で次へ！';
  const r=previous&&!replay?previous:{
    ids:shuffle(VOCAB.slice(start-1,stop).map(w=>w.id)).sort((a,b)=>Number(missed.has(b))-Number(missed.has(a))),
    index:0,miss:[],stats:{correct:0,wrong:0,unknown:0}
  };
  const home=()=>location.href='./road/';
  $('learningGuide')?.classList.add('hidden');
  const quit=$('quitQuiz');
  quit.textContent='マップに戻る';
  quit.removeEventListener('click',quitQuiz);
  quit.onclick=home;
  session={mode:'pre1',items:r.ids.map(id=>VOCAB[id-1]),index:r.index,answered:false,stats:r.stats,range:{start,end:stop,count:'all'}};
  const render=renderQuestion;
  renderQuestion=()=>{
    render();
    $('modeLabel').textContent=label(n)+' ・ '+(replay?'再挑戦':r.retry?'解き直し':name(n));
    if(!replay)$('wordNumber').textContent+='　🍣 '+(n%2?fish[Math.floor(n/2)]+'に挑戦中':'復習まであと'+(session.items.length-session.index)+'問');
  };
  const grade=answer;
  let next;
  answer=(selected,kind,clicked)=>{
    if(session.answered)return;
    const item=session.items[session.index];
    grade(selected,kind,clicked);
    if(replay)return;
    if(kind!=='choice'||selected!==item.meaning)r.miss.push(item.id);
    r.index++;
    let save=r;
    if(r.index===r.ids.length){
      if(n%2&&r.miss.length){
        save={ids:shuffle(r.miss),index:0,miss:[],retry:true,stats:{correct:0,wrong:0,unknown:0}};
      }else r.passed=true;
    }
    try{
      const old=get(n);
      if(old?.passed || (old && (old.index!==r.index-1 || old.ids.join()!==r.ids.join())))throw Error('stale');
      localStorage.setItem(key(n),JSON.stringify(save));
      next=save.passed?n+1:n;
    }catch{
      $('feedback').append(' 進捗を保存できませんでした。マップに戻って確認してください。');
      $('nextBtn').classList.add('hidden');
    }
  };
  const results=showResults;
  showResults=()=>{
    results();
    const panel=$('resultPanel');
    panel.querySelector('h2 + p').hidden=true;
    const row=panel.querySelector('.actions');
    row.replaceChildren();
    const button=(title,fn,cls)=>{
      const b=document.createElement('button');
      b.className=cls;b.textContent=title;b.onclick=fn;row.append(b);
    };
    $('resultLead').textContent=label(n)+' ・ '+(replay?'再挑戦の結果です。':next===n?'残り'+r.miss.length+'語です。':next===end?'1,000語クリア！':n%2?'復習クリア！':'学習完了！ 次は同じ50語を復習しましょう。');
    if(!replay){
      const earned=next===n+1&&n%2===1;
      const j=Math.floor(n/2);
      const ribbon=document.createElement('div');
      ribbon.style.cssText='text-align:center;padding:12px;border-radius:18px;background:#fff3d2;color:#173e49;margin:12px 0;font-weight:800';
      ribbon.innerHTML=sushi(j)+'<div>'+(earned?'「'+fish[j]+'」を獲得！ '+(j+1)+' / 20 貫':next===n?'あと'+r.miss.length+'語で「'+fish[j]+'」！':'次の復習で「'+fish[j]+'」を手に入れよう！')+'</div>';
      if(earned&&(j+1)%5===0)ribbon.append('🎊 '+((j+1)/5)+'皿目が完成！');
      row.before(ribbon);
      if(earned&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        ribbon.querySelector('svg').animate([{transform:'scale(.3) rotate(-14deg)'},{transform:'scale(1.23) rotate(8deg)'},{transform:'scale(1)'}],{duration:620,easing:'ease-out'});
      }
      if(next===end)button('次は作文に挑戦 →',()=>location.href='./road/#step2','primary');
    }
    if(!replay&&next<end)button(label(next)+'　'+action(next)+' →',()=>location.href='./sushian.html?pre1step='+next,'primary');
    button('マップに戻る',home,'secondary');
  };
  showPanel('quizPanel');renderQuestion();
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
