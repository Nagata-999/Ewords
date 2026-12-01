import assert from 'node:assert/strict';
import test from 'node:test';
import {RumbleRoom} from './worker.mjs';

function peer(room,id){
  const messages=[];
  const record={id,count:0,window:0};
  const socket={send:value=>messages.push(JSON.parse(value)),close(){}};
  room.clients.set(socket,record);
  return {messages,send:value=>room.message(socket,record,JSON.stringify(value))};
}

test('a host can start with NPCs and they share the room capacity',async t=>{
  const words=Array.from({length:24},(_,i)=>({en:'word'+i,jp:'meaning'+i}));
  t.mock.method(globalThis,'fetch',async()=>new Response('window.SushiWordRegistry='+JSON.stringify({words})+';'));
  const room=new RumbleRoom({}, {WORD_REGISTRY_URL:'https://example.test/words'});
  const host=peer(room,'host');
  const guest=peer(room,'guest');
  try{
    await host.send({type:'join',create:true,name:'Host',npcCount:25});
    assert.equal(room.game.players.length,20);
    assert.deepEqual(host.messages.find(m=>m.type==='lobby'),{
      type:'lobby',host:'host',players:['Host'],npcCount:19,canStart:true
    });
    await guest.send({type:'join',name:'Guest'});
    assert.equal(guest.messages[0].type,'error');
    await host.send({type:'start'});
    assert.equal(room.game.waiting,false);
  }finally{clearInterval(room.timer);}
});

test('an observer needs a human player even with NPCs in the room',async()=>{
  const room=new RumbleRoom({},{});
  const host=peer(room,'host');
  try{
    await host.send({type:'join',create:true,spectate:true,npcCount:3});
    assert.equal(host.messages.find(m=>m.type==='lobby').canStart,false);
    const guest=peer(room,'guest');
    await guest.send({type:'join',name:'Guest',npcCount:19});
    assert.equal(guest.messages.find(m=>m.type==='lobby').canStart,true);
    assert.equal(room.game.players.length,4);
  }finally{clearInterval(room.timer);}
});
