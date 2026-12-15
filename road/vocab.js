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
export function map(){
  const root=document.getElementById('vocabMap');
  let n;
  try{n=current()}catch{root.textContent='進捗を読み込めません。ブラウザの保存設定を確認してください。';return}
  const cleared=Math.floor(n/2);
  const card=i=>i>n?'<span>'+name(i)+'</span>':
    '<a class="'+(i===n?'current':'')+'" href="'+link(i)+'">'+(i===n?'▶ ':'✓ ')+name(i)+'</a>';
  root.innerHTML=`<article>
    クリア　${cleared*size} / 1,000 語　（${cleared} / 20 区間）
    <progress aria-label="完了したステップ" max="40" value="${n}"></progress>
    ${n===end?'<strong>🎉 1,000語クリア！</strong><a href="skills.html">準1級語彙に挑戦 →</a>':
    `<strong>${label(n)}　${name(n)}</strong>
    <p>${n%2?'苦手な語から出題します。間違えた語は正解するまで解き直しましょう。':'50語を一通り解きましょう。わからない語は次の復習で優先して出ます。'}</p>
    <a href="${link(n)}">${action(n)} →</a>`}
    </article>
    <h2>50語ずつ進むマップ</h2><p>学習 → 復習 → 全語正解で次の50語へ</p>
    <ol>${Array.from({length:count},(_,j)=>{
      const i=2*j, active=i===n||i+1===n, done=i+1<n;
      return `<li class="${active?'active':done?'done':''}"><b>${done?'✓':j+1}</b>
        <section><small>${active?'現在地':done?'クリア':'未開放'}</small><strong>${label(i)}</strong>
        <div>${card(i)} → ${card(i+1)}</div></section></li>`;
    }).join('')}</ol>`;
}

export function quiz(n){
  if(!Number.isInteger(n)||n<0||n>=end||n>current()){location.replace('./road/');return}
  const start=first(n),stop=start+size-1;
  const previous=get(n);
  const missed=new Set(n%2?get(n-1).miss:[]);
  const replay=!!previous?.passed;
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
    if(!replay&&next<end)button(label(next)+'　'+action(next)+' →',()=>location.href='./sushian.html?pre1step='+next,'primary');
    button('マップに戻る',home,'secondary');
  };
  showPanel('quizPanel');renderQuestion();
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
