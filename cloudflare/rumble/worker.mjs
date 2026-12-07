import {addWaitingPlayer,createGame,questions,disconnect,input,startWaitingGame,step,snapshot,STEP,tossFromSideline} from '../../sushi-rumble/engine.mjs';
import {speechText} from '../../sushi-rumble/speech.mjs';
import {createPracticeRivals} from '../../sushi-rumble/rivals.mjs';

export default {
  fetch(request,env){
    const match=new URL(request.url).pathname.match(/^\/api\/rumble\/room\/([0-9]{4})$/);
    if(!match)return new Response('Room not found',{status:404});
    if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
    return env.ROOM.get(env.ROOM.idFromName(match[1])).fetch(request);
  }
};

export class RumbleRoom {
  constructor(ctx,env){
    this.env=env;this.clients=new Map();this.host=null;this.game=null;this.timer=null;
  }
  fetch(request){
    const origin=request.headers.get('Origin');
    if(!this.env.ALLOWED_ORIGINS.split(',').includes(origin))return new Response('Forbidden',{status:403});
    if(this.clients.size>=32)return new Response('Room full',{status:429});
    const [client,socket]=Object.values(new WebSocketPair());
    socket.accept();
    const record={id:crypto.randomUUID(),ready:false,window:0,count:0};
    this.clients.set(socket,record);
    const timeout=setTimeout(()=>{if(!record.ready)socket.close(1008,'Join timeout');},5000);
    socket.addEventListener('message',e=>this.message(socket,record,e.data));
    const close=()=>{
      clearTimeout(timeout);
      if(!this.clients.delete(socket))return;
      if(this.game)disconnect(this.game,record.id);
      if(this.host===record.id)this.host=[...this.clients.values()].find(c=>c.ready)?.id??null;
      if(![...this.clients.values()].some(c=>c.ready)){clearInterval(this.timer);this.timer=null;this.game=null;}
      else if(this.game?.waiting)this.lobby();
    };
    socket.addEventListener('close',close);socket.addEventListener('error',close);
    return new Response(null,{status:101,webSocket:client});
  }
  send(socket,value){
    try{socket.send(JSON.stringify(value));}catch{socket.close();}
  }
  lobby(){
    const players=[...this.clients.values()].filter(c=>c.ready&&!c.spectate).map(c=>c.name);
    const npcCount=this.npcCount??0;
    const canStart=players.length>0&&players.length+npcCount>=2;
    for(const [socket,c] of this.clients)if(c.ready)this.send(socket,{type:'lobby',host:this.host,players,npcCount,canStart});
  }
  openWaitingStage(npcCount){
    const rivals=createPracticeRivals(npcCount);
    const game=createGame(rivals.roster,[],{waiting:true});
    this.npcCount=npcCount;
    this.game=game;
    this.timer=setInterval(()=>{
      rivals.update(game);
      step(game);
      const state=snapshot(game);
      for(const [socket,record] of this.clients)if(record.ready)this.publish(socket,record,state);
      if(game.over){clearInterval(this.timer);this.timer=null;}
    },STEP*1000);
  }
  async message(socket,c,data){
    const now=Date.now();
    if(now-c.window>=1000){c.count=0;c.window=now;}
    if(typeof data!=='string'||data.length>512||++c.count>45){socket.close(1008,'Invalid input');return;}
    let m;
    try{m=JSON.parse(data);}catch{return;}
    if(!m||typeof m!=='object')return;
    if(!c.ready){
      if(m.type!=='join')return;
      const active=[...this.clients.values()].filter(r=>r.ready&&!r.spectate);
      const spectate=m.spectate===true;
      const npcCount=m.create===true&&Number.isSafeInteger(m.npcCount)
        ?Math.max(0,Math.min(19,m.npcCount)):0;
      if(m.create===true&&this.host){
        this.send(socket,{type:'error',code:'code_in_use',message:'使用中のルームコードです'});
        socket.close(1008,'Code in use');
        return;
      }
      if((m.create===true)!==!this.host||(!spectate&&(active.length+(this.game?this.npcCount:npcCount)>=20||(this.game&&!this.game.waiting)))){
        this.send(socket,{type:'error',message:'参加できるルームがありません'});socket.close(1008,'Unavailable');return;
      }
      c.ready=true;c.spectate=spectate;
      c.name=String(typeof m.name==='string'?m.name:'').normalize('NFKC').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,16)||'プレイヤー';
      c.avatar=active.length;
      this.host??=c.id;
      if(!this.game)this.openWaitingStage(npcCount);
      if(!spectate)addWaitingPlayer(this.game,{id:c.id,name:c.name,avatar:c.avatar,slash:m.slash===true});
      this.send(socket,{type:'joined',id:c.id});
      if(this.game.waiting)this.lobby();
      this.publish(socket,c);
      return;
    }
    if(m.type==='input'&&this.game&&!c.spectate){input(this.game,c.id,m);return;}
    if(m.type==='toss'){tossFromSideline(this.game,c.id,m.kind,m.x,m.y);return;}
    if(m.type==='speech'){
      const text=speechText(m.text);
      if(!text||now-(c.lastSpeech??0)<900||!this.game?.players.some(p=>p.id===c.id&&p.alive))return;
      c.lastSpeech=now;
      for(const [peer,record] of this.clients)if(record.ready)this.send(peer,{type:'speech',id:c.id,text});
      return;
    }
    if(m.type==='ping'){this.send(socket,{type:'pong'});return;}
    const game=this.game;
    const canStart=()=>game.players.length>=2&&game.players.length>this.npcCount;
    if(m.type!=='start'||c.id!==this.host||!game?.waiting||this.loading===game||!canStart())return;
    this.loading=game;
    try{
      const response=await fetch(this.env.WORD_REGISTRY_URL);
      if(!response.ok)throw new Error('Word registry unavailable');
      const source=await response.text();
      const data=JSON.parse(source.match(/window\.SushiWordRegistry\s*=\s*(\{.*\});/u)?.[1]??'null');
      const deck=questions(data.words);
      if(deck.length<19)throw new Error('Insufficient vocabulary');
      if(this.game!==game||this.host!==c.id||!canStart())return;
      startWaitingGame(game,deck);
    }catch{this.send(socket,{type:'error',message:'単語データを読み込めませんでした'});}
    finally{if(this.loading===game)this.loading=null;}
  }
  publish(socket,c,state=snapshot(this.game)){
    const feedback=this.game.players.find(p=>p.id===c.id)?.missed;
    this.send(socket,{type:'state',state:{...state,feedback}});
  }
}
