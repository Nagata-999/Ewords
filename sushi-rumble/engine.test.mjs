import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,input,step,snapshot} from './engine.mjs';

const deck=[{word:'run',options:['走る','歩く','座る','寝る'],answer:0}];
const start=()=>{const g=createGame([{id:'a'},{id:'b'}],deck);g.tick=0;return g;};
function cross(g,p,x,y=419){
  Object.assign(p,{x,y});
  input(g,p.id,{seq:1,x:0,y:1});
}
test('last correct arrival is eliminated when everyone answers correctly',()=>{
  const g=start();
  cross(g,g.players[0],80);cross(g,g.players[1],85,416);step(g);
  assert.equal(g.winner,'a');assert.equal(g.players[1].reason,'last');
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
