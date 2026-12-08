/* す界し・過去問リバース教材：法政大学2025年度 世界史2 第I問 */
(function(){
'use strict';
const sourceLabel='法政大学 2025年度 世界史2 第Ⅰ問';
const questions=[
{n:2,type:'choice',q:'下線部(2)に関連して、宗教に立脚した共同体を表す語として最も適切なものを選べ。',options:['ア　ウンマ','イ　シャリーア','ウ　ズィンミー','エ　マワーリー'],a:0,why:'ウンマは信仰を共にする共同体。シャリーアは宗教的規範、ズィンミーは一定の保護を受ける非ムスリム、マワーリーは主に非アラブ系の改宗者を指す。',section:'society'},
{n:6,type:'choice',q:'正統カリフ時代に行われた戦いとして最も適切なものを選べ。',options:['ア　カイロネイアの戦い','イ　タラス河畔の戦い','ウ　ニハーヴァンドの戦い','エ　パーニーパットの戦い'],a:2,why:'ニハーヴァンドの戦い（642年頃）は第2代カリフ・ウマルの時代の対ササン朝戦。カイロネイアは前338年、タラス河畔は751年、第一次パーニーパットは1526年。',section:'expansion'},
{n:7,type:'choice',q:'スンナ派の「スンナ」という語の示す具体的な内容として最も適切なものを選べ。',options:['ア　アッラーの啓示','イ　正統カリフの誓約','ウ　コーランの音辞','エ　ムハンマドの言行'],a:3,why:'スンナは預言者ムハンマドの言行・慣行。神の啓示とされるクルアーンとは区別する。ハディースはその言行を伝える伝承である。',section:'belief'},
{n:8,type:'choice',q:'六信に数えられる信仰の対象として適切でないものを選べ。',options:['ア　アッラー','イ　神の予定（定命）','ウ　前世','エ　天使'],a:2,why:'六信は神・天使・啓典・預言者・来世・神の定め。前世への輪廻転生は六信に含まれない。「来世」と「前世」を取り違えない。',section:'belief'},
{n:9,type:'choice',q:'五行に数えられる信仰行為として適切でないものを選べ。',options:['ア　喜捨','イ　信仰告白','ウ　聖戦','エ　礼拝'],a:2,why:'五行は信仰告白・礼拝・喜捨・断食・巡礼。ジハードは文脈により様々な意味を持つが、五行の一つではない。',section:'belief'},
{n:11,type:'text',q:'ムハンマドの生まれたハーシム家が属していたメッカの名門一族は何か。',accept:['クライシュ','クライシュ族'],answer:'クライシュ族',why:'ハーシム家はメッカのクライシュ族に属する一門。ハーシムは家系名、クライシュはより大きな部族名である。',section:'society'},
{n:12,type:'text',q:'聖遷（ヒジュラ）が行われたのは西暦何年か。数字で答えよ。',accept:['622','622年'],answer:'622年',why:'622年、ムハンマドらはメッカからヤスリブ（後のメディナ）へ移住した。信仰共同体が政治的な共同体として発展する転機で、イスラーム暦の起点となった。',section:'hijra'},
{n:13,type:'text',q:'4代目の正統カリフは誰か。',accept:['アリー','アリ―','アリー・イブン・アビー・ターリブ'],answer:'アリー',why:'順にアブー＝バクル、ウマル、ウスマーン、アリー。アリーの後継をめぐる対立は後の宗派史を理解する鍵になる。',section:'leaders'},
{n:14,type:'text',q:'ウマイヤ朝の首都はどこか。',accept:['ダマスクス','ダマスカス'],answer:'ダマスクス',why:'ムアーウィヤが661年にウマイヤ朝を開き、シリアのダマスクスを首都とした。バグダードは後のアッバース朝が建設した都。',section:'expansion'},
{n:15,type:'text',q:'シーア派において共同体の最高指導者の称号とされ、アリーを最初とする宗教的指導者の称号は何か。',accept:['イマーム','イマム'],answer:'イマーム',why:'シーア派ではアリーを最初のイマームと位置づける伝統がある。一般にイマームという語は礼拝の指導者にも用いられるが、シーア派の文脈では特別な宗教的権威を持つ。',section:'leaders'}
];
const reading=[
{id:'society',title:'砂漠の町に「仲間のルール」は通用するのか？',paragraphs:[
'7世紀初め、メッカはアラビア半島の商業と巡礼の中心地の一つだった。ムハンマドはこの町のクライシュ族に属し、その中のハーシム家に生まれた。クライシュ族は一つの「家族」ではなく複数の家系を抱える大きな集団。ハーシム家はその一門だ。名前の階層を間違えると、難しい入試問題より先に家系図で迷子になる。',
'当時、部族は血縁や協力関係によって人を守る重要な仕組みだった。そこに「神は唯一であり、人々はその前に責任を負う」と説くムハンマドが現れた。古来の聖所カーバに関わる慣習や町の有力者の権威も、問い直されることになる。迫害や保護者の喪失を経て、彼は別の都市に向かう。',
'移住先で形を取った信徒の共同体をウンマと呼ぶ。「同じ部族だから守る」だけでなく「同じ信仰と取り決めに従い、共同生活を組み立てる」という発想が重要だ。シャリーアはイスラームの宗教的・倫理的規範、ズィンミーはイスラーム支配下で一定の保護を受ける非ムスリム、マワーリーは歴史上主として非アラブ系の改宗者などを指す。どれもウンマという共同体の名前ではない。'
]},
{id:'hijra',title:'なぜ622年の「引っ越し」が暦の始まりなのか？',paragraphs:[
'ムハンマドが教えを説き始めたのは610年頃。しかしメッカでは信者が増える一方で反発も強まった。ヤスリブ（後のメディナ）では複数の集団の対立を調停する指導者が必要とされ、ムハンマドを迎える動きがあった。622年、ムハンマドと信徒たちはメッカを離れて移住する。これがヒジュラ（聖遷）だ。',
'重要なのは距離ではない。メッカでは保護を求める少数の信仰集団だった人々が、メディナでは共同体の規則・対外交渉・紛争の調停などに責任を負うようになる。信仰が「個人の信念」だけでなく「社会を運営する原理」へ進んだ節目だから、後にイスラーム暦の起点として622年が選ばれた。日本ではその少し後の645年に乙巳の変、中国では618年に唐が成立している。同じ7世紀でも各地の課題は違った。'
]},
{id:'belief',title:'信じることと、毎日することは別の話',paragraphs:[
'イスラームの「六信」は、神（アッラー）、天使、啓典、預言者、来世、神の定めへの信仰を整理したもの。来世とは死後の生や最後の審判に関わる考え方であって、前世を何度も生きたという輪廻転生の話ではない。だから「前世」は六信の選択肢に混ぜられていても外せる。',
'対して「五行」は信仰告白、礼拝、喜捨、断食、巡礼という基本的な行為だ。喜捨は困っている人を支える義務的な施し、断食はラマダーン月の日中に行う。ジハードは「努力・奮闘」を含む幅広い語で、戦闘を意味する場合もあるが、五行の項目ではない。',
'クルアーン（コーラン）は神の啓示とされる聖典。ハディースは預言者の言葉や行動を伝える伝承で、そこから知られるムハンマドの言行・慣行がスンナだ。「啓示」と「言行」を同じ箱に入れない。なおアッラーはアラビア語で「神」を表す語で、アラビア語を用いるキリスト教徒も使う。'
]},
{id:'leaders',title:'預言者が亡くなった。次は誰が指揮を執る？',paragraphs:[
'632年にムハンマドが亡くなると、共同体の政治的指導者をどう選ぶかが問題になる。後継者の称号がカリフ。スンナ派の伝統で「正統カリフ」と呼ばれる最初の四人は、アブー＝バクル、ウマル、ウスマーン、アリーの順だ。単なる名前暗記ではなく、何を引き継いだかを考えよう。第1代は離反した部族との争いを経て半島の統合を維持し、第2代の時代に征服が進み、第3代にはクルアーンの本文の統一に関わる事業が行われ、第4代は内戦に直面した。',
'アリーはムハンマドの従弟かつ娘婿でもあった。誰が宗教的・政治的権威を継ぐべきかという問題は、長い時間をかけてスンナ派・シーア派の違いへ発展する。シーア派ではアリーを最初のイマーム（特別な宗教的権威を持つ指導者）と位置づける。一方、日常語としてのイマームは礼拝の指導者も意味する。文脈で意味が変わる言葉だ。'
]},
{id:'expansion',title:'なぜ半島の共同体が大帝国を揺るがせた？',paragraphs:[
'アラビア半島の北には、長く争ってきた東ローマ帝国とササン朝ペルシアがあった。第2代カリフ・ウマルの時代、イスラーム勢力は636年のヤルムークの戦いで東ローマ軍を破り、636〜637年頃のカーディシーヤ、642年頃のニハーヴァンドでササン朝軍を破った。軍事的成功の背景は一つではないが、両大国の長年の戦争による疲弊も重要だ。',
'入試では「どれが正統カリフ時代の戦いか」と聞かれる。カイロネイアの戦いは前338年、マケドニア王フィリッポス2世がギリシア諸都市を破った戦い。タラス河畔の戦いは751年、唐とアッバース朝側の勢力が中央アジアで争った戦い。第一次パーニーパットの戦いは1526年、バーブルがインドで勝利しムガル帝国成立につながった戦い。ニハーヴァンドだけが632〜661年の正統カリフ時代に入る。',
'661年、アリーの政敵だったムアーウィヤがウマイヤ朝を開いた。その首都はシリアのダマスクス。後のアッバース朝の都バグダードとは区別したい。「誰の王朝か」と「どの都市か」が結びつくと、地理も政治も覚えやすくなる。'
]}
];
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function normalize(v){return String(v||'').normalize('NFKC').replace(/[\s　・=＝\-－]/g,'').toLowerCase()}
function createExam(){const section=el('section','exam-shell');section.id='hosei-exam';section.append(el('small','','原資料確認済み・短い設問を抜粋（一部読みやすく整形）'),el('h2','','法政大学 2025｜過去問に挑戦'),el('p','','世界史2 第Ⅰ問から10問を抜粋。出題順を維持しています。問題本文全体は転載していません。解答・解説はすし単独自作成（大学公式解答とは未照合）です。'));
const summary=el('p','exam-summary','先に記事を読み、10問に挑戦してみよう。');section.append(summary);
const start=el('button','exam-primary','過去問10問を始める');section.append(start);
function begin(){start.hidden=true;section.querySelectorAll('.exam-item,.exam-submit,.exam-result,.exam-retry').forEach(e=>e.remove());const controls=[];questions.forEach(q=>{const card=el('div','exam-item');card.append(el('small','','法政2025 第Ⅰ問・問'+q.n),el('h3','',q.q));let read;
if(q.type==='choice'){const opts=el('div','exam-opts');const name='hosei-q'+q.n;const choices=[];q.options.forEach((v,j)=>{const label=el('label','exam-option');const input=document.createElement('input');input.type='radio';input.name=name;input.value=String(j);label.append(input,document.createTextNode(' '+v));opts.append(label);choices.push(input)});card.append(opts);read=()=>{const selected=choices.find(e=>e.checked);return selected?Number(selected.value):-1}}else{const input=el('input','exam-text');input.type='text';input.setAttribute('aria-label','問'+q.n+'の解答');input.placeholder='解答を入力';card.append(input);read=()=>input.value}controls.push({q,card,read});section.append(card)});
const submit=el('button','exam-primary exam-submit','採点する');submit.onclick=()=>{let score=0;controls.forEach(({q,card,read})=>{const a=read();const ok=q.type==='choice'?a===q.a:q.accept.some(s=>normalize(s)===normalize(a));if(ok)score++;const feedback=el('p','exam-feedback'+(ok?' correct':' incorrect'));feedback.textContent=(ok?'正解！ ':'確認：')+(q.type==='choice'?q.options[q.a]:q.answer)+'。'+q.why;card.append(feedback);const back=el('button','exam-small','記事の該当箇所を読む');back.onclick=()=>document.getElementById('hosei-'+q.section)?.scrollIntoView({behavior:'smooth',block:'start'});card.append(back);card.querySelectorAll('input').forEach(i=>i.disabled=true)});submit.remove();const output=el('div','exam-result');output.setAttribute('role','status');output.append(el('h3','',score+' / '+questions.length+' 問正解'),el('p','','この成績は法政大学の原設問を用いた抜粋演習の結果です。'));section.insertBefore(output,section.querySelector('.exam-item'));const retry=el('button','exam-retry','もう一度解く');retry.onclick=begin;section.append(retry);summary.textContent='解答した問題を見直し、間違えた項目は記事に戻ろう。';try{localStorage.setItem('sukaishi-hosei2025-I-demo',JSON.stringify({score,total:questions.length,at:new Date().toISOString()}))}catch{};output.scrollIntoView({behavior:'smooth',block:'center'})};section.append(submit);summary.textContent='全10問を解いたら「採点する」を押してください。解説は採点後に表示されます。'}start.onclick=begin;return section}
function addReading(){const section=el('section','exam-reading');section.append(el('small','','法政大学2025年度の設問から逆算した読み物'),el('h2','','「引っ越し」から大帝国まで――イスラーム史の謎を解く'));reading.forEach(part=>{const partEl=el('div','exam-reading-part');partEl.id='hosei-'+part.id;partEl.append(el('h3','',part.title));part.paragraphs.forEach(p=>partEl.append(el('p','',p)));section.append(partEl)});section.append(el('p','exam-reading-end','ここまで読んだら、実際の出題形式で腕試し。この記事の中に、全10問の判断材料を用意してあります。'));return section}
function injectHome(main){if(!main.querySelector('.tl-scroll')||main.querySelector('#hosei-home'))return;const card=el('section','exam-home');card.id='hosei-home';card.append(el('small','','過去問リバース方式・第1弾'),el('h3','','法政大学2025｜イスラーム史の過去問に挑戦'),el('p','','まず歴史の読み物で「なぜ？」を理解し、その知識で実際の入試の短い設問10問を解く。'));const btn=el('button','exam-primary','記事を読んで過去問へ');btn.onclick=()=>openChapter(data.find(c=>c[0]==='islam'));card.append(btn);main.insertBefore(card,main.querySelector('.tl-scroll'))}
window.sukaishiExamsHome=injectHome;
const previous=openChapter;
openChapter=function(c){previous(c);if(c[0]==='islam'){const readingEl=addReading();const article=main.querySelector('article');if(article)article.after(readingEl);else main.append(readingEl);main.append(createExam());}else if(['faith','sect','rashidun'].includes(c[0])){const related=el('section','exam-home');related.append(el('h3','','法政大学の関連過去問を解こう'));const b=el('button','exam-primary','解説記事から10問に挑戦');b.onclick=()=>openChapter(data.find(x=>x[0]==='islam'));related.append(b);main.append(related)}};
if(document.querySelector('.tl-scroll'))injectHome(main);
})();