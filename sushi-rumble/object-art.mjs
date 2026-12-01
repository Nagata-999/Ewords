export function drawObject(c,object,x,y,now){
  c.save();
  c.translate(Math.round(x),Math.round(y-object.z-5));
  if(object.airborne)c.rotate(now/90+object.id);
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  switch(object.kind){
    case 'rock':
      rect('#4d555a',-10,-5,20,12);
      rect('#4d555a',-6,-9,13,4);
      rect('#899699',-7,-5,14,8);
      rect('#afbcbc',-4,-6,8,3);
      rect('#697478',0,1,7,4);
      break;
    case 'ball':
      rect('#723948',-7,-10,14,20);
      rect('#723948',-10,-7,20,14);
      rect('#f07165',-7,-7,14,14);
      rect('#ffe4ae',-8,-2,16,4);
      rect('#fff3dc',-5,-6,5,3);
      break;
    case 'barrel':
      rect('#253d51',-9,-12,18,24);
      rect('#5089ab',-7,-10,14,20);
      rect('#8ec3d2',-5,-9,3,19);
      rect('#273f57',-9,-7,18,3);
      rect('#273f57',-9,5,18,3);
      break;
    case 'bucket':
      c.strokeStyle='#333e4e';
      c.lineWidth=2;c.beginPath();c.arc(0,-3,8,Math.PI,2*Math.PI);c.stroke();
      rect('#414d63',-9,-5,18,5);
      rect('#5a6891',-7,0,14,10);
      rect('#9babdc',-5,0,4,8);
      rect('#c9d5ef',-8,-5,16,2);
      break;
    case 'chair':
      rect('#643c34',-8,-11,16,10);
      rect('#bf7951',-6,-9,12,6);
      rect('#623b2e',-8,-1,3,13);
      rect('#623b2e',5,-1,3,13);
      rect('#9b553b',-10,1,20,5);
      rect('#e4a26b',-8,1,16,2);
      break;
    default:
      rect('#704625',-11,-9,22,18);
      rect('#d69a46',-8,-7,16,13);
      rect('#a06734',-2,-7,4,13);
  }
  c.restore();
}
