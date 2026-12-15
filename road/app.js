const root=document.querySelector('main'), {missions:M,stages,unit,syn}=course
const words=unit.map((id,i)=>({...SushiWordRegistry.words.find(w=>w.word_id===id),syn:syn[i]}))
const key='sushi.road.pre1.v1', day=86400000
let db={log:[],minutes:15,date:''}
function warning(){document.querySelector('#warn').textContent='端末に保存できません。この画面内のみ記録します。'}
try{Object.assign(db,JSON.parse(localStorage.getItem(key)))}catch{warning()}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{warning()}}
function show(html){root.innerHTML=html;scrollTo(0,0)}
function btn(label,action,main=false){return '<button class="'+(main?'main':'')+'" onclick="'+action+'">'+label+'</button>'}
const game=i=>['meaning','syn','type'].includes(M[i][0])
function status(i){
 const runs=db.log.filter(r=>r.id===M[i][0] && r.done)
 const last=runs.at(-1)
 if(!last)return db.log.some(r=>r.id===M[i][0])?'学習中':'未学習'
 if(db.log.some(r=>r.id===M[i][0]&&!r.done))return '学習中'
 if(last.rate<90)return '要復習'
 if(runs.some(r=>r.rate>=90 && last.at-r.at>=day))return 'マスター'
 return Date.now()-last.at>=day?'要復習':'クリア'
}
function home(){
 const states=M.map((_,i)=>status(i)), ok=i=>['クリア','マスター'].includes(states[i])
 const left=db.date?Math.ceil((new Date(db.date+'T00:00:00')-Date.now())/day):null
 const order=M.map((_,i)=>i).sort((a,b)=>Number(states[b]==='要復習')-Number(states[a]==='要復習'))
 let budget=db.minutes
 if(left!==null&&left>=0&&left<=7)order.sort((a,b)=>Number(states[b]==='要復習'||b===5)-Number(states[a]==='要復習'||a===5))
 const plan=order.filter(i=>{if(ok(i)||M[i][3]>budget)return false;budget-=M[i][3];return true})
 const next=plan[0]??order.find(i=>!ok(i))??1
 const count=states.filter((_,i)=>ok(i)).length
 const link=i=>btn(M[i][2]+'　'+M[i][3]+'分 ・ '+states[i],'read('+i+')')
 show(`<article><small>ROAD TO PRE-1　 /　初期版</small><h1>英検準1級への道</h1>
 公開ミッション　${count} / ${M.length}　${left===null?'':left<0?'試験日を更新してください':'試験まで '+left+' 日'}
 <progress value="${count}" max="${M.length}"></progress>
 <small>STAGE 0${M[next][1]}　・　${M[next][3]} 分</small><h2>${M[next][2]}</h2>
 ${btn('次のミッションを開始 →','read('+next+')',true)}</article>
 <section><h2>今日のクエスト</h2>
 <label>試験日 <input type=date value="${db.date}" onchange="db.date=this.value;save();home()"></label>
 <label>毎日 <input type=number min=3 max=180 value="${db.minutes}" onchange="db.minutes=Math.max(3,Math.min(180,Number(this.value)));save();home()"> 分</label>
 ${plan.map(link).join('')||(count===M.length?'全課題クリア。翌日以降に復習しましょう。':'残りの課題は設定時間を超えます。')}
 </section>
 <h2>攻略ルート</h2>${stages.map((s,j)=>{
 const ids=order.filter(i=>M[i][1]===j).sort()
 return ids.length?`<section><small>STAGE 0${j}　 /　${ids.filter(ok).length} of ${ids.length}</small><h3>${s}</h3>${ids.map(link).join('')}</section>`:`<p>　0${j}　${s}　·　準備中</p>`
 }).join('')}<h3>🏁 英検準1級合格を目指そう</h3>進捗は公開教材のみ。合格判定ではありません。
 <section><h3>学習履歴 ・ この端末のみ</h3>${db.log.filter(r=>r.done).slice(-8).reverse().map(r=>'<p>'+new Date(r.at).toLocaleDateString()+'　'+M.find(m=>m[0]===r.id)?.[2]+'　'+r.rate+'%</p>').join('')||'まだ記録がありません。'}</section>
 <a href="https://www.eiken.or.jp/eiken/exam/grade_p1/">英検公式の試験内容・過去問へ ↗</a>`)
}
function read(i){
 const m=M[i]
 show(`<small>STAGE 0${m[1]}　 /　${m[3]}分</small><h1>${m[2]}</h1><section><p>${m[4]}</p><hr><p>${m[5]}</p>
 ${game(i)?'<details><summary>Unit 01 ｜ 20語を確認</summary>2026年度第2回 大問1 問1〜14の選択肢から選定（誤答を含む）。<ol>'+words.map(w=>'<li>'+w.en+'　'+w.jp+'</li>').join('')+'</ol></details>18問正解でクリア。':i===5?'先読み5問すべてに正解するとクリア。':'確認問題に正解するとクリア。'} 24時間後に再度クリアでマスター。
 ${btn(game(i)?m[6]+'で練習する':'確認問題へ','launch('+i+')',true)}</section>`)
}
function launch(i){
 if(game(i)&&location.protocol!=='file:')location.href='../'+M[i][7]+'.html?road=pre1-'+M[i][0]
 else start(i)
}
function shuffle(a){for(let n=a.length-1;n>0;n--){let j=Math.floor(Math.random()*(n+1));[a[n],a[j]]=[a[j],a[n]]}return a}
let run,index,list,answer,t0
function start(i){
 index=i
 const id=M[i][0]
 run=db.log.find(r=>r.id===id&&!r.done)
 if(!run){
 const weak=db.log.filter(r=>r.id===id).at(-1)?.answers.filter(a=>!a.ok).map(a=>a.id)||[]
 run={id,answers:[],order:game(i)?shuffle([...unit]).sort((a,b)=>Number(weak.includes(b))-Number(weak.includes(a))):course.drills[id]?.map((_,n)=>id+n)||[id]}
 db.log.push(run);save()
 }
 list=run.order.map(id=>words.find(w=>w.word_id===id))
 ask()
}
function ask(){
 const n=run.answers.length,m=[...M[index].slice(0,6),...(course.drills[run.id]?.[n]||M[index].slice(6))],w=list[n],prop=run.id==='meaning'?'jp':run.id==='syn'?'syn':'en'
 answer=w?w[prop]:m[7]
 const choices=w?[answer,...shuffle(words.filter(x=>x!==w)).slice(0,3).map(x=>x[prop])]:[answer,m[8]]
 show(`<article>${w?m[6]+' ｜ Unit 01':'確認問題'}　${n+1} / ${list.length}<p><strong>${w?(run.id==='type'?w.jp:w.en):m[6]}</strong></p></article><section>${run.id==='type'?'<form><input required autocomplete=off autocapitalize=none spellcheck=false aria-label="英単語" placeholder="英単語を入力"><button>決定</button></form>':shuffle(choices).map(c=>btn(c,'grade(this.textContent)')).join('')}</section>`)
 if(run.id==='type'){root.querySelector('form').onsubmit=e=>{e.preventDefault();grade(root.querySelector('input').value.trim().toLowerCase())};root.querySelector('input').focus()}
 t0=Date.now()
}
function grade(value){
 const n=run.answers.length,w=list[n],ok=value===answer
 run.answers.push({id:run.order[n],ok,ms:Date.now()-t0,at:Date.now()})
 run.done=n+1===list.length
 run.rate=Math.round(100*run.answers.filter(a=>a.ok).length/(n+1))
 run.at=Date.now();save()
 const next=M.findIndex((_,i)=>['未学習','学習中','要復習'].includes(status(i))&&i!==index)
 show('<section><h2>'+(ok?'正解！':'もう一度確認')+'</h2><b>'+answer+'</b><p>'+(w?w.en+'　'+w.jp+' / '+w.syn:(course.drills[run.id]?.[n]?.[3]||M[index][9]))+'</p>'+
 (run.done?'<h3>'+run.rate+'%　'+status(index)+'</h3>'+run.answers.filter(a=>!a.ok).map(a=>words.find(w=>w.word_id===a.id)?.en).filter(Boolean).join(' ・ ')+btn('再挑戦','start(index)')+(next>=0?btn('次へ　'+M[next][2],'location.href=\'./index.html#read'+next+'\';location.reload()',true):''):btn('次の問題 →','ask()',true))+'</section>')
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
const target=M.findIndex(m=>location.hash==='#'+m[0])
if(target>=0&&game(target))start(target)
else if(/^#read[0-5]$/.test(location.hash))read(Number(location.hash.at(-1)))
else home()
