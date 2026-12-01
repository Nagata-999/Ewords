import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,input,step,snapshot} from './engine.mjs';
import {createPracticeRivals} from './rivals.mjs';

const deck=[{word:'run',options:['走る','歩く','座る','寝る'],answer:0}];
const start=()=>{const g=createGame([{id:'a'},{id:'b'}],deck);g.tick=0;return g;};
function cross(g,p,x,y=g.gate-1){
  Object.assign(p,{x,y});
  input(g,p.id,{seq:1,x:0,y:1});
}
test('last correct arrival is eliminated when everyone answers correctly',()=>{
  const g=start();
  cross(g,g.players[0],80);cross(g,g.players[1],85,g.gate-4);step(g);
  assert.equal(g.winner,'a');assert.equal(g.players[1].reason,'last');
});
test('warmup accepts movement without scrolling or answering for five seconds',()=>{
  const g=start(),p=g.players[0];
  g.tick=-100;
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
});
test('practice rivals submit game inputs',()=>{
  const rivals=createPracticeRivals();
  assert.equal(rivals.roster.length,10);
  const g=createGame([{id:'human'},...rivals.roster],deck);
  rivals.update(g);
  assert.ok(g.players.slice(1).every(p=>p.seq===1));
});
test('a throw retains the crate through windup and releases it on the third pose frame',()=>{
  const g=start(),p=g.players[0],crate=g.objects[0];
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
