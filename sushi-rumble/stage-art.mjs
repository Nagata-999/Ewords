const turf=['#3c6653','#426e56','#487459','#3e6952'];
const paving=['#c5ab86','#c9af8a','#cbb392','#bea47f','#cfb694'];
const hash=(x,y)=>((Math.imul(x+37,374761393)^Math.imul(y+71,668265263))>>>0);

export function drawStage(rect,camera,height,Y){
  rect('#385f50',0,0,960,height);
  rect('#a38866',49,0,862,height);
  rect('#3c5a50',39,0,9,height);
  rect('#3c5a50',912,0,9,height);
  const rowHeight=48;
  for(let row=Math.floor(camera/rowHeight)-1;Y(row*rowHeight)>-130;row++){
    const y=Y((row+1)*rowHeight);
    const h=Y(row*rowHeight)-y;
    const offset=(row&1)*32;
    for(let col=-1;col<14;col++){
      const start=Math.max(50,50+col*64+offset),end=Math.min(910,50+(col+1)*64+offset);
      if(end<=start)continue;
      const seed=hash(col,row),w=end-start;
      rect(paving[seed%paving.length],start,y,w-2,h-2);
      rect('#e1c6a0',start+2,y+2,w-5,2);
      if(w>18){
        const chip=start+6+(seed>>>4)%(w-13);
        rect('#ad9069',chip,y+h*.63,5,2);
        if(seed%3===0)rect('#e2c49b',chip-3,y+h*.63+3,9,2);
      }
    }
    for(const x of [0,920]){
      const seed=hash(x,row);
      rect(turf[seed%4],x,y,40,h);
      rect('#649171',x+4+(seed%20),y+h*.30,12,3);
      rect('#7ca67e',x+9+(seed%18),y+h*.21,3,7);
      if(seed%3===0)rect('#e2b36f',x+20,y+h*.64,4,4);
    }
    const trim=row%4===0?'#e4c599':'#a98b68';
    rect(trim,43,y+2,6,h-4);rect(trim,911,y+2,6,h-4);
  }
}
