'use strict';
/* Hand-authored bilingual lines inspired by Sushi TALK's polite/friendly
 * replies. No network, speech service, or generated-chat cost. */
(function(root,factory){
  const api=factory(root);
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.SushiAvatarPersonality=api;
})(typeof window==='undefined'?null:window,function(root){
  const line=(en,ja)=>({en,ja});
  const lines={
    slang:{"morning":[{"en":"Rise and grind!","ja":"朝から気合い入れてこ！"},{"en":"Let's get this bread!","ja":"今日も成果出してこ！"}],"day":[{"en":"Yo, what's good?","ja":"よっ、調子どう？"},{"en":"Big mood.","ja":"それな。"}],"night":[{"en":"Night-owl vibes.","ja":"夜型のノリだね。"},{"en":"Low-key grinding.","ja":"こっそりコツコツやってる。"}],"late":[{"en":"Touch grass, then catch some Z’s.","ja":"ちょっと現実に戻って、ひと眠りしよ。"}],"idle":[{"en":"No cap.","ja":"マジで。"},{"en":"I'm locked in.","ja":"ガチで集中してる。"},{"en":"Bet.","ja":"了解、任せて。"},{"en":"Let's cook!","ja":"本気出してこ！"},{"en":"We got this, fam.","ja":"いけるって、仲間！"},{"en":"That hits different.","ja":"それ、ひと味違うね。"}],"correct":[{"en":"You ate!","ja":"キマったね！"},{"en":"Big W!","ja":"大勝利！"},{"en":"Straight fire!","ja":"マジ最高！"}],"wrong":[{"en":"No biggie. Run it back.","ja":"気にすんな。もう一回いこ。"},{"en":"Shake off that L.","ja":"そのミス、切り替えてこ。"}],"combo":[{"en":"You're goated!","ja":"最強じゃん！"},{"en":"W after W!","ja":"勝ちまくり！"}]},
    serious:{
      morning:[line('Good morning. Let’s learn something new.','おはようございます。今日も一つずつ学びましょう。'),line('A little practice is a good start.','少しの練習で、一日を始めましょう。')],
      day:[line('Welcome back. Take your time.','おかえりなさい。自分のペースで進めましょう。'),line('I’m here to support you.','今日の学習も応援しています。')],
      night:[line('Good evening. One step at a time.','こんばんは。一歩ずつ進めましょう。'),line('Please take a break when you need one.','疲れたら、休憩も大切にしてください。')],
      late:[line('Still studying? Please get some rest, too.','こんな時間まで学習中ですか。休息も大切に。')],
      idle:[line('Practice makes perfect.','練習を重ねることが、上達につながります。'),line('A little every day goes a long way.','毎日の少しずつが、大きな力になります。'),line('Let’s review one word.','単語を一つ、復習してみましょう。'),line('Take your time.','焦らず、自分のペースで大丈夫です。'),line('Mistakes help us learn.','間違いも、学ぶための大切な一歩です。'),line('I’ll be here when you’re ready.','準備ができたら、一緒に始めましょう。')],
      correct:[line('Well done. Keep it up.','よくできました。その調子です。'),line('Your practice is paying off.','練習の成果が出ていますね。')],
      wrong:[line('No worries. Let’s try again.','大丈夫です。もう一度、確認しましょう。'),line('You can learn from this.','この間違いから、また一つ学べます。')],
      combo:[line('Excellent focus!','素晴らしい集中力です！')]
    },
    casual:{
      morning:[line('Morning! Ready to roll?','おはよ！今日もゆるっといこう。'),line('Let’s start with one word!','まずは一単語、やってみよ！')],
      day:[line('Hey, welcome back!','やっほー、おかえり！'),line('Sounds good. Let’s do it!','いいね、今日もちょっとやろう！')],
      night:[line('Hey! Still got some energy?','やっほ！まだ元気残ってる？'),line('One more word, then a break?','あと一単語やったら、ひと休みしよっか。')],
      late:[line('Up this late? Don’t forget to rest!','まだ起きてるの？ちゃんと休んでね！')],
      idle:[line('You got this!','君ならいけるって！'),line('No worries. We’ll figure it out.','だいじょぶ、なんとかなるよ。'),line('One word at a time. Let’s go!','一単語ずつ。いこいこ！'),line('Practice makes perfect!','コツコツやれば、うまくなる！'),line('A quick break sounds good.','ちょっと休憩するのもいいね。'),line('I’m down for another round.','もう一回？いいね、のった！')],
      correct:[line('Nice! You did great!','いいね！よくできたじゃん！'),line('That’s awesome!','最高じゃん！その調子！')],
      wrong:[line('No worries. You got this!','ドンマイ！次はいけるよ！'),line('I feel you. Let’s try again.','わかる、それ難しいよね。もう一回いこ！')],
      combo:[line('You’re on fire!','ノってるね！すごいじゃん！')]
    }
  };
  const extraTalk={"serious":[["Which word stayed with you today?","今日はどの単語が印象に残りましたか。"],["I like the sound of “perhaps.”","perhaps という響き、少し好きです。"],["Would you like to try a different game?","今日は別のゲームも試してみますか。"],["Some words look almost identical.","よく似たつづりの単語、ありますよね。"],["I wonder what we’ll learn next.","次はどんな単語に出会うでしょう。"],["That outfit suits you.","その服、似合っていますね。"],["I’ll walk a little while you decide.","決まるまで、少し歩いていますね。"],["Do you say new words out loud?","新しい単語は声に出すほうですか。"],["A familiar word can have another meaning.","知っている単語にも、別の意味があるんですね。"],["What’s your favourite English word?","好きな英単語はありますか。"],["I could go for a cup of tea.","お茶が飲みたくなりました。"],["We can leave that tricky word for later.","難しい単語は、あとで戻ってきてもいいですね。"],["I nearly mixed those two up.","その二つ、私も取り違えそうでした。"],["Shall we check the pronunciation?","発音も確かめてみましょうか。"],["A quiet moment is nice, too.","こうして静かに過ごすのもいいですね。"],["I’m curious about your next outfit.","次の着せ替えも楽しみです。"]],"casual":[["Hey, what are we playing today?","ねえ、今日は何で遊ぶ？"],["I keep mixing up left and right.","left と right、たまに迷っちゃう。"],["Got a favourite word?","お気に入りの単語ってある？"],["That outfit looks good on you!","その服いいね！似合ってる！"],["I’m just taking a little walk.","ちょっとお散歩してるとこ。"],["Now I’m craving sushi.","なんかおすし食べたくなってきた。"],["Want to switch things up?","たまには違うゲームにする？"],["Wait, how do you spell that again?","あれ、つづりどうだったっけ？"],["I love it when a word finally clicks.","あ、わかった！ってなる瞬間、好き。"],["Say that one out loud. It’s fun!","それ声に出してみて。なんか楽しいよ！"],["Hey, you found me!","あ、見つかっちゃった！"],["I wonder what’s in the next capsule.","次のガチャ、何が出るかな。"],["That word sounds like a spell.","その単語、魔法の呪文みたい。"],["Fancy a quick round?","ちょっと一回やってく？"],["Oops, I was daydreaming.","あ、ごめん。ぼーっとしてた。"],["What should I wear next?","次はどの服にしよっか？"]],"slang":[["This fit goes hard.","このコーデ、めっちゃキマってる。"],["Main character energy.","主人公感あるわ。"],["Low-key obsessed with this game.","このゲーム、地味にハマってる。"],["The vibes are immaculate.","雰囲気、最高すぎ。"],["Brain buffering, brb.","脳みそ読み込み中、ちょい待ち。"],["That word lives rent-free in my head.","その単語、頭から離れん。"],["Plot twist: I knew that one.","まさかの展開。それ知ってたわ。"],["New fit? Slay.","新コーデ？優勝。"],["Let him cook.","まあ見とけって。"],["We’re so back.","完全復活きた。"],["It’s giving boss battle.","ボス戦みある。"],["Tiny W, still a W.","小さくても勝ちは勝ち。"],["Side quest unlocked.","寄り道クエストきた。"],["Not me forgetting the spelling.","つづり忘れてるの自分で草。"],["Certified banger.","文句なしの神作。"],["Same energy, different fit.","ノリはそのまま、コーデは別。"]]};
  for(const kind of Object.keys(extraTalk))lines[kind].idle.push(...extraTalk[kind].map(([en,ja])=>line(en,ja)));
  function normalize(value){const kind=typeof value==='string'?value:value?.kind;return ['serious','casual','slang'].includes(kind)?kind:'serious';}
  function merge(a,b){const valid=v=>v&&['serious','casual','slang'].includes(v.kind)&&Number.isSafeInteger(v.updatedAt)&&v.updatedAt>=0;return valid(b)&&(!valid(a)||(b.updatedAt>a.updatedAt||(b.updatedAt===a.updatedAt&&b.kind>a.kind)))?b:valid(a)?a:{kind:'serious',updatedAt:0};}
  function choose(personality,event='greeting',hour=12,index=0){
    const key=event==='greeting'?hour<5?'late':hour<11?'morning':hour<18?'day':'night':event;
    const pools=lines[normalize(personality)];
    const pool=key==='talk'?pools.idle:(pools[key]||pools.idle);
    return pool[((Math.floor(index)%pool.length)+pool.length)%pool.length];
  }
  function read(){try{return normalize(merge(JSON.parse(root.localStorage.getItem('sushitan_login_bonus_v1')||'{}').avatarPersonality,JSON.parse(root.localStorage.getItem('sushitan_avatar_personality_local_v1')||'null')));}catch{return 'serious';}}
  function mount(host,{anchor=host,bubble=null,getPersonality=read,isHidden=()=>host.hidden,auto=true,contain=false}={}){
    if(!root)return null;
    if(!root.document.getElementById('avatarSpeechStyle')){
      const style=root.document.createElement('style');style.id='avatarSpeechStyle';
      style.textContent='.avatar-speech{position:absolute;bottom:calc(100% + 4px);width:max-content;max-width:min(260px,calc(100vw - 24px));box-sizing:border-box;padding:10px 13px;border:1px solid #dccdbd;border-radius:15px 15px 15px 4px;background:#fffdf7;color:#45382f;box-shadow:0 5px 16px #3e332e18;text-align:left;font:700 13px/1.5 system-ui;pointer-events:none;z-index:3;white-space:normal}.avatar-speech[hidden]{display:none!important}.avatar-speech strong,.avatar-speech small{display:block}.avatar-speech small{margin-top:3px;font-weight:500;font-size:12px;color:#746658}';
      root.document.head.append(style);
    }
    const created=!bubble;if(created){bubble=root.document.createElement('div');host.append(bubble);}
    bubble.classList.add('avatar-speech');bubble.dataset.avatarSpeech='true';bubble.setAttribute('role','status');bubble.setAttribute('aria-live','polite');bubble.hidden=true;
    let timer=null,idleTimer=null,lastSpoken=0,destroyed=false;
    const progressKey='sushitan_avatar_dialogue_v2';
    let counts={};
    try{const saved=JSON.parse(root.localStorage.getItem(progressKey)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))counts=saved;}catch{}
    let lastMessage='';

    function position(){
      if(bubble.hidden)return;
      const h=host.getBoundingClientRect(),a=anchor.getBoundingClientRect();
      const width=bubble.getBoundingClientRect().width;
      const viewportLeft=contain?Math.max(h.left,Math.min(h.right-width,a.left-12)):Math.max(12,Math.min(root.innerWidth-width-12,a.left-12));
      bubble.style.left=(viewportLeft-h.left)+'px';bubble.style.right='auto';
    }
    function hide(){clearTimeout(timer);bubble.hidden=true;}
    function say(event='greeting',suffix=''){
      if(destroyed||root.document.hidden||isHidden())return null;
      const hour=new Date(Date.now()+9*3600000).getUTCHours();
      const kind=normalize(getPersonality());
      const bucket=event==='greeting'?(hour<5?'late':hour<11?'morning':hour<18?'day':'night'):(event==='talk'?'idle':event);
      const key=kind+':'+bucket;
      let index=Number.isSafeInteger(counts[key])&&counts[key]>=0?counts[key]:0;
      let message=choose(kind,event,hour,index++);
      if(message.en===lastMessage)message=choose(kind,event,hour,index++);
      counts[key]=index;lastMessage=message.en;
      try{root.localStorage.setItem(progressKey,JSON.stringify(counts));}catch{}
      const en=root.document.createElement('strong'),ja=root.document.createElement('small');en.textContent=message.en+(suffix?' '+suffix:'');ja.textContent=message.ja;
      bubble.replaceChildren(en,ja);bubble.hidden=false;position();lastSpoken=Date.now();clearTimeout(timer);timer=root.setTimeout(hide,6500);return message;
    }
    const visibility=()=>{if(root.document.hidden)hide();else if(auto&&Date.now()-lastSpoken>600000)say();};
    root.document.addEventListener('visibilitychange',visibility);
    root.addEventListener('resize',position);
    if(auto){say();idleTimer=root.setInterval(()=>{if(Date.now()-lastSpoken>=40000)say('idle');},45000);}
    return {say,hide,position,bubble,destroy(){destroyed=true;hide();root.clearInterval(idleTimer);root.document.removeEventListener('visibilitychange',visibility);root.removeEventListener('resize',position);if(created)bubble.remove();}};
  }
  return {lines,normalize,merge,choose,read,mount};
});
