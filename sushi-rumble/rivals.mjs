import {input, W, H} from './engine.mjs';

const names=['ミケ','ポチ','ラビ','コン','クマ','パン','ケロ','ペン','ハム','モン'];
const between=(min,max)=>min+(max-min)*Math.random();

export function createPracticeRivals(count=10){
  const bots=Array.from({length:count},(_,i)=>({
    id:'rival-'+i,name:names[i%names.length]+(i>=names.length?' 2':''),
    avatar:i+1,next:-Infinity,question:-1
  }));
  return {
    roster:bots.map(({id,name,avatar})=>({id,name,avatar})),
    update(game){
      const question=game.deck[game.index];
      for(const bot of bots){
        const player=game.players.find(p=>p.id===bot.id);
        if(!player?.alive)continue;
        const revealed=!game.waiting&&game.tick>=game.choicesAt;
        if(revealed&&bot.question!==game.index){
          const width=W/question.options.length;
          const lane=Math.random()<0.88?question.answer:Math.floor(Math.random()*question.options.length);
          bot.gateX=width*(lane+between(0.2,0.8));
          bot.question=game.index;
        }
        const warmup=game.waiting||game.tick<game.startAt;
        const distance=game.gate-player.y;
        const approach=revealed&&!warmup&&player.answered!==game.index&&distance<280;
        const reconsider=game.tick>=bot.next;
        if(reconsider){
          bot.next=game.tick+Math.floor(between(5,18));
          bot.x=player.x+between(-170,170);
          bot.y=warmup?between(85,410):game.camera+between(270,H-55);
        }
        const dx=(approach?bot.gateX:bot.x)-player.x;
        const dy=approach?(Math.abs(dx)<23?100:Math.max(0,distance-28)):bot.y-player.y;
        const nearby=game.players.some(p=>p!==player&&p.alive&&Math.hypot(p.x-player.x,p.y-player.y)<52);
        input(game,bot.id,{
          seq:player.seq+1,
          x:Math.max(-1,Math.min(1,dx/28)),
          y:Math.max(-1,Math.min(1,dy/28)),
          punch:reconsider&&Math.random()<(nearby?0.62:0.12),
          action:reconsider&&Math.random()<0.23
        });
      }
    }
  };
}
