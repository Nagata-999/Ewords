export const exitReasons={
  last:{label:'Too Slow',detail:'正解ゲートに最後に到達',color:'#ffdb77',kind:0},
  wrong:{label:'Wrong Gate',detail:'不正解のゲート',color:'#ff9083',kind:1},
  timeout:{label:'Time Up',detail:'制限時間内にゲートへ未到達',color:'#ffe9bc',kind:2},
  danger:{label:'Left Behind',detail:'スクロールに取り残された',color:'#8ee2ed',kind:3},
  train:{label:'Train Hit',detail:'列車に接触して失格',color:'#ffc878',kind:1},
  disconnect:{label:'Disconnected',detail:'接続が切れた',color:'#d6c4ff',kind:4}
};
const events=new Map();
export function resetExits(){events.clear();}

export function drawExits(c,state,id,now,screenY,height,scale){
  for(const p of state.players){
    if(!p.alive&&!events.has(p.id)){
      events.set(p.id,{player:p,at:now,worldOffset:p.y-state.camera});
    }
  }
  for(const {player:p,at,worldOffset} of events.values()){
    const age=(now-at)/1000;
    if(age>=2)continue;
    const y=Math.min(height-56,Math.max(64,screenY(worldOffset+state.camera)));
    const {label,color,kind}=exitReasons[p.reason]??{label:'Out',color:'#fff3cd',kind:5};
    const variant=kind===1&&p.avatar%2===0?5:kind;
    c.save();
    c.globalAlpha=Math.min(1,(2-age)*2);
    if(age<0.72){
      const progress=age/0.72;
      c.fillStyle=color;c.strokeStyle=color;
      for(let i=0;i<9;i++){
        const angle=i*Math.PI*2/9;
        let dx=Math.cos(angle)*(12+progress*52);
        let dy=Math.sin(angle)*(12+progress*37);
        if(variant===2){dx*=0.52;dy-=progress*29;}
        if(variant===3){dx*=0.57;dy=dy/2+progress*36;}
        if(variant===4){dx=(i-4)*10;dy=15-progress*(35+i%3*9);}
        if(variant===5){dx*=0.7;dy=dy/2-progress*41;}
        const x=p.x+dx,py=y+dy-12,size=3+i%3;
        if(variant===0)c.fillRect(x,py,size*2.6,2);
        if(variant===1){c.fillRect(x-size,py,size*2,2);c.fillRect(x,py-size,2,size*2);}
        if(variant===2)c.strokeRect(x,py,size,size);
        if(variant===3){c.beginPath();c.arc(x,py,size,0,Math.PI*2);c.stroke();}
        if(variant===4)c.fillRect(x,py,size,size*2);
        if(variant===5){c.beginPath();c.arc(x,py,size*1.6,0,Math.PI*2);c.fill();}
      }
    }
    const own=p.id===id;
    const row=own?0:1+(Number(p.avatar)||0)%3;
    const top=Math.max(8,y-70-row*26-Math.min(age*18,20));
    c.font=(own?'900 '+21*scale:'800 '+15*scale)+'px system-ui';
    const caption=own?label:p.name+' · '+label;
    const width=c.measureText(caption).width+22;
    const center=Math.max(width/2+4,Math.min(956-width/2,p.x));
    c.fillStyle='#232c2c';c.fillRect(center-width/2,top,width,25*scale);
    c.fillStyle=color;c.fillRect(center-width/2,top,width,2);
    c.textAlign='center';c.textBaseline='middle';
    c.fillText(caption,center,top+13*scale);
    c.restore();
  }
}
