function facet(c,color,points){
  c.fillStyle=color;c.beginPath();
  c.moveTo(...points[0]);
  for(const point of points.slice(1))c.lineTo(...point);
  c.closePath();c.fill();
}

export function drawObject(c,object,x,y,now){
  c.save();
  c.translate(Math.round(x),Math.round(y-object.z-5));
  if(object.airborne)c.rotate(now/90+object.id);
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const face=(color,...points)=>facet(c,color,points);
  switch(object.kind){
    case 'rock':
      face('#293940',[-13,5],[-11,-5],[-5,-11],[6,-11],[12,-4],[13,5],[6,9],[-7,9]);
      face('#7d8e94',[-10,-4],[-4,-9],[5,-9],[10,-4],[4,2],[-5,3]);
      face('#adc1bd',[-8,-4],[-3,-7],[4,-7],[6,-5],[-2,-1]);
      face('#53676e',[-10,-3],[-5,3],[4,2],[10,-3],[11,5],[5,7],[-7,7]);
      rect('#94a8a6',-2,3,4,2);
      break;
    case 'ball':
      face('#512838',[-12,-6],[-7,-12],[7,-12],[12,-6],[12,6],[7,12],[-7,12],[-12,6]);
      face('#d76053',[-10,-6],[-6,-10],[6,-10],[10,-6],[10,6],[6,10],[-6,10],[-10,6]);
      face('#ffe4ae',[-10,-5],[-4,-2],[4,-1],[10,-3],[10,1],[4,4],[-4,3],[-10,0]);
      rect('#ffa287',-6,-8,6,3);rect('#9b4149',1,7,7,2);
      break;
    case 'barrel':
      rect('#203239',-11,-10,22,22);rect('#203239',-8,-13,16,27);
      rect('#3d7e85',-9,-8,18,19);rect('#64a9a7',-7,-7,5,16);rect('#2e5c65',5,-8,4,19);
      rect('#7ebfbb',-8,-11,16,4);rect('#2b4d54',-5,-10,10,2);
      for(const band of [-6,6]){rect('#223c46',-11,band,22,3);rect('#96b9b6',-8,band,12,1);}
      rect('#e6ce7e',-2,-1,6,4);
      break;
    case 'bucket':
      c.strokeStyle='#293643';
      c.lineWidth=3;c.beginPath();c.arc(0,-5,9,Math.PI,2*Math.PI);c.stroke();
      face('#2d3850',[-11,-5],[11,-5],[8,12],[-8,12]);
      face('#778cbb',[-9,-4],[9,-4],[6,10],[-6,10]);
      face('#b2cae2',[-7,0],[-3,1],[-2,9],[-5,9]);
      face('#253244',[-9,-5],[-5,-8],[5,-8],[9,-5],[5,-2],[-5,-2]);
      rect('#c0d3e7',-9,-3,18,2);
      break;
    case 'chair':
      rect('#4a322d',-9,-13,18,12);rect('#b16b49',-7,-11,14,7);
      rect('#e3aa76',-7,-11,14,2);rect('#7d4737',-7,-6,14,2);
      rect('#553930',-8,-2,4,16);rect('#553930',5,-2,4,16);
      face('#673a2d',[-9,-2],[9,-2],[12,5],[10,8],[-10,8],[-12,5]);
      face('#d18a59',[-8,-1],[8,-1],[10,4],[-10,4]);
      rect('#f3b783',-8,4,16,2);
      break;
    default:
      face('#50382a',[-13,-6],[-8,-12],[8,-12],[13,-6],[13,9],[0,13],[-13,9]);
      face('#e8b970',[-11,-6],[-7,-10],[7,-10],[11,-6],[0,-2]);
      face('#bd793f',[-11,-4],[0,0],[0,11],[-11,7]);
      face('#8a512f',[0,0],[11,-4],[11,7],[0,11]);
      face('#df9851',[-10,-2],[-8,-1],[-2,8],[-4,8]);
      face('#c28349',[2,7],[8,-2],[10,-3],[4,8]);
      rect('#f5ce8c',-8,-8,15,1);rect('#60412e',-9,5,2,2);rect('#593726',8,4,2,2);
  }
  c.restore();
}
