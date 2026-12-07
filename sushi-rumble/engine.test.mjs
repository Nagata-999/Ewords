import test from 'node:test';
import assert from 'node:assert/strict';
import {addWaitingPlayer,createGame,disconnect,input,startWaitingGame,step,snapshot} from './engine.mjs';
import {createPracticeRivals} from './rivals.mjs';

const deck=[{word:'run',options:['走る','歩く','座る','寝る'],answer:0}];
const start=()=>{const g=createGame([{id:'a'},{id:'b'}],deck);g.tick=0;return g;};
function cross(g,p,x,y=g.gate-1){
  g.camera=g.gate-450;
  g.tick=g.choicesAt;
  Object.assign(p,{x,y});
  input(g,p.id,{seq:1,x:0,y:1});
}
test('last correct arrival is eliminated when everyone answers correctly',()=>{
  const g=start();
  cross(g,g.players[0],60);cross(g,g.players[1],105,g.gate-4);step(g);
  assert.equal(g.winner,'a');assert.equal(g.players[1].reason,'last');
});
test('warmup accepts movement without scrolling or answering for five seconds',()=>{
  const g=start(),p=g.players[0];
  g.tick=-100;
  assert.equal(snapshot(g).word,null);
  p.y=g.gate-1;
  for(let seq=1;seq<=99;seq++){
    input(g,p.id,{seq,x:1,y:1});step(g);
  }
  assert.equal(g.camera,0);
  assert.equal(p.score,0);
  assert.equal(p.alive,true);
  assert.ok(p.x>300);
  step(g);
  assert.ok(g.camera>0);
  assert.equal(snapshot(g).word,'run');
  assert.ok(g.choicesAt-g.revealAt>=100&&g.choicesAt-g.revealAt<=200);
  assert.deepEqual(snapshot(g).options,[]);
});
test('practice rivals submit game inputs',()=>{
  const rivals=createPracticeRivals();
  assert.equal(rivals.roster.length,10);
  const g=createGame([{id:'human'},...rivals.roster],deck);
  rivals.update(g);
  assert.ok(g.players.slice(1).every(p=>p.seq===1));
});
test('waiting players can move indefinitely and keep their positions when the countdown starts',()=>{
  const g=createGame([],[],{waiting:true});
  addWaitingPlayer(g,{id:'first'});
  addWaitingPlayer(g,{id:'second'});
  const p=g.players[0],x=p.x;
  input(g,p.id,{seq:1,x:1});
  for(let i=0;i<130;i++)step(g);
  assert.ok(p.x>x);
  assert.equal(snapshot(g).countdown,null);
  assert.equal(g.camera,0);
  disconnect(g,'second');
  assert.deepEqual(g.players.map(p=>p.id),['first']);
  const position=p.x;
  assert.equal(startWaitingGame(g,deck),true);
  assert.equal(p.x,position);
  assert.equal(snapshot(g).countdown,5);
  for(let i=0;i<99;i++)step(g);
  assert.equal(snapshot(g).countdown,1);
  assert.equal(snapshot(g).word,null);
  step(g);
  assert.equal(snapshot(g).countdown,0);
  assert.equal(snapshot(g).word,'run');
  assert.ok(g.camera>0);
});
test('a throw retains the crate through windup and releases it on the third pose frame',()=>{
  const g=start(),p=g.players[0],crate=g.objects.find(o=>o.kind==='crate');
  p.x=crate.x;p.y=crate.y;
  input(g,p.id,{seq:1,x:1,action:true});step(g);
  assert.equal(crate.owner,p.id);
  input(g,p.id,{seq:2,x:1,action:true});step(g);
  assert.equal(p.pose,'throw');
  assert.equal(crate.owner,p.id);
  step(g);
  assert.equal(crate.owner,p.id);
  step(g);
  assert.equal(crate.owner,null);
  assert.equal(crate.thrower,p.id);
  assert.ok(crate.z>0);
});
test('the next word is shown before its choices and gate',()=>{
  const g=createGame([{id:'a'},{id:'b'},{id:'c'}],[...deck,{...deck[0],word:'next'}]);
  g.tick=0;
  const firstGate=g.gate;
  for(const [i,p] of g.players.entries())cross(g,p,80+i*30,g.gate-1-i);
  step(g);
  assert.equal(g.index,1);
  assert.ok(g.gate-firstGate>=1080);
  assert.ok(g.revealAt-g.tick>=60&&g.revealAt-g.tick<=160);
  assert.equal(snapshot(g).word,null);
  assert.equal(snapshot(g).gate,null);
  assert.deepEqual(snapshot(g).options,[]);
  g.settings.speed=0;g.settings.accel=0;
  for(let i=g.tick;i<g.revealAt;i++)step(g);
  assert.equal(snapshot(g).word,'next');
  assert.deepEqual(snapshot(g).options,[]);
  assert.equal(snapshot(g).gate,null);
  const delay=g.choicesAt-g.tick;
  assert.ok(delay>=100&&delay<=200);
  for(let i=0;i<delay;i++)step(g);
  assert.deepEqual(snapshot(g).options,deck[0].options);
  assert.equal(snapshot(g).gate,g.gate);
  assert.ok(g.camera+540<g.gate);
});
test('each section starts with two of each throwable object',()=>{
  const state=snapshot(start());
  assert.deepEqual(state.objects.map(o=>o.kind).sort(),['ball','barrel','bucket','chair','crate','dumbbell','rock'].flatMap(kind=>[kind,kind]));
  assert.equal(new Set(state.objects.map(o=>o.id)).size,14);
});
test('only the player with Sushi Slash equipped can push with the attack key',()=>{
  for(const slash of [false,true]){
    const g=start(),[attacker,target]=g.players;
    Object.assign(attacker,{x:300,y:100,dx:1,dy:0,slash});
    Object.assign(target,{x:366,y:100});
    input(g,attacker.id,{seq:1,punch:true});
    step(g);
    assert.equal(target.stun>0,slash);
    if(!slash){assert.equal(snapshot(g).players[0].pushWave,undefined);continue;}
    assert.deepEqual(snapshot(g).players[0].pushWave,{x:300,y:100,dx:1,dy:0,tick:g.tick,radius:68});
    for(let i=0;i<16;i++)step(g);
    assert.equal(snapshot(g).players[0].pushWave,undefined);
  }
});
test('all incorrect ends without a winner and snapshots omit answers',()=>{
  const g=start();
  cross(g,g.players[0],300);cross(g,g.players[1],400);step(g);
  assert.equal(g.over,true);assert.equal(g.winner,null);
  assert.equal(g.players[0].missed.meaning,'走る');
  const s=snapshot(g);
  assert.equal(s.answer,undefined);assert.equal(s.players[0].missed,undefined);
});
test('rejects replayed input and normalizes diagonal travel',()=>{
  const g=start(),p=g.players[0],before=[p.x,p.y];
  input(g,p.id,{seq:1,x:1,y:1});input(g,p.id,{seq:1,x:-1,y:0});step(g);
  assert.ok(p.x>before[0]);
  assert.ok(Math.abs(Math.hypot(p.x-before[0],p.y-before[1])-211*0.05)<0.0001);
});

test('the train warns first, then eliminates only players in its path',()=>{
  const g=start(),[a,b]=g.players;
  step(g);
  assert.equal(snapshot(g).train,null);
  g.trackY=360;g.tracks.push(360);
  Object.assign(a,{x:100,y:360});Object.assign(b,{x:100,y:305});
  step(g);
  assert.equal(snapshot(g).train.x,null);
  assert.equal(a.alive,true);
  while(g.tick<45&&!g.over)step(g);
  assert.equal(a.reason,'train');
  assert.equal(g.winner,b.id);
});

test('players push apart while eliminated players do not block movement',()=>{
  const g=createGame([{id:'a'},{id:'b'},{id:'c'}],[],{waiting:true});
  for(const p of g.players)Object.assign(p,{x:280,y:200});
  const [a,b,c]=g.players;
  c.alive=false;
  step(g);
  assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=26);
  assert.equal(c.x,280);
  assert.equal(c.y,200);
});

test('a landed dumbbell hit stuns longer than a ball hit',()=>{
  for(const [kind,duration] of [['ball',.4],['dumbbell',4]]){
    const g=start(),[thrower,target]=g.players;
    Object.assign(target,{x:350,y:140});
    g.objects.push({id:999,kind,x:330,y:140,z:20,vx:400,vy:0,vz:0,owner:null,thrower:thrower.id});
    step(g);
    assert.equal(target.stun,duration);
  }
});
