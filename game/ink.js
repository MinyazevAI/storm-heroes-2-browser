'use strict';
// Draw in 1280 × 720 units on the screen, or on a cached offscreen layer.
var canvas=document.getElementById('screen'),ctx=canvas.getContext('2d',{alpha:false});
var C=ctx, PI=Math.PI, TAU=2*PI, clamp=Storm.limit, A={}, ink='#060f29';
var ratio=1;
function sizeCanvas(){
  var width=canvas.clientWidth*(window.devicePixelRatio||1);
  ratio=width>1470?1.5:1;
  canvas.width=1280*ratio; canvas.height=720*ratio;
  ctx.scale(ratio,ratio);
  ctx.lineJoin='round'; ctx.lineCap='round';
  ctx.imageSmoothingQuality='high';
}
function layer(w,h,draw,scale){
  var tmp=document.createElement('canvas'),prior=C; scale=scale||1;
  tmp.width=Math.ceil(w*scale);tmp.height=Math.ceil(h*scale);
  C=tmp.getContext('2d'); C.lineJoin='round'; C.lineCap='round';
  C.imageSmoothingQuality='high'; C.scale(scale,scale);
  draw(); C=prior;return tmp;
}
function finish(fill,stroke,lw){
  if(fill){C.fillStyle=fill;C.fill();}
  if(stroke&&lw){C.lineWidth=lw;C.strokeStyle=stroke;C.stroke();}
}
function box(x,y,w,h,fill){C.fillStyle=fill;C.fillRect(x,y,w,h);}
function poly(p,fill,stroke,lw,open){
  C.beginPath(); C.moveTo(p[0],p[1]);
  for(var i=2;i<p.length;i+=2) C.lineTo(p[i],p[i+1]);
  if(!open)C.closePath();
  finish(fill,stroke,lw);
}
function line(p,col,width){poly(p,null,col,width,true);}
function ring(x,y,r,fill,stroke,lw){
  C.beginPath(); C.arc(x,y,r,0,TAU); finish(fill,stroke,lw);
}
function oval(x,y,rx,ry,fill,stroke,lw){
  C.beginPath(); C.ellipse(x,y,rx,ry,0,0,TAU);finish(fill,stroke,lw);
}
function rounded(x,y,w,h,r,fill,stroke,lw){
  r=Math.min(w/2,h/2,r);
  C.beginPath(); C.moveTo(x+r,y); C.arcTo(x+w,y,x+w,y+h,r);
  C.arcTo(x+w,y+h,x,y+h,r); C.arcTo(x,y+h,x,y,r); C.arcTo(x,y,x+w,y,r);
  C.closePath(); finish(fill,stroke,lw);
}
function colors(grad,stops){
  for(var i=0;i<stops.length;i++) grad.addColorStop(i/(stops.length-1),stops[i]);
  return grad;
}
function grad(y,h,stops){return colors(C.createLinearGradient(0,y,0,y+h),stops);}
function horiz(x,w,stops){return colors(C.createLinearGradient(x,0,x+w,0),stops);}
function radial(x,y,r,stops){return colors(C.createRadialGradient(x,y,0,x,y,r),stops);}
function tint(col,opacity){
  var n=parseInt(col.substring(1),16);
  return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+opacity+')';
}
function glow(x,y,r,col,a){
  box(x-r,y-r,2*r,2*r,radial(x,y,r,[tint(col,a),tint(col,0)]));
}
function label(t,x,y,size,fill,align,slant,outline,max){
  C.save();C.translate(x,y);
  if(slant)C.transform(1,0,-.16,1,0,0);
  C.font=size+'px Russo, Arial, sans-serif'; C.textAlign=align||'center';
  C.textBaseline='middle';
  if(outline){
    C.strokeStyle=ink; C.lineWidth=outline;C.strokeText(t,0,1,max||2000);
  }
  C.fillStyle=fill||'#fff'; C.fillText(t,0,1,max||2000);
  C.restore();
}
function title(t,x,y,size,gold,max){
  C.save();C.translate(x,y); C.transform(1,0,-.16,1,0,0);
  var depth=size*.09, border=size*.14;
  C.font=size+'px Russo, Arial, sans-serif'; C.textAlign='center';C.textBaseline='middle';
  C.strokeStyle='#040a22'; C.lineWidth=border;C.strokeText(t,0,depth,max||2000);
  C.fillStyle=gold?'#bf5107':'#2564b5';C.fillText(t,0,depth,max||2000);
  C.lineWidth=border*.72;C.strokeText(t,0,0,max||2000);
  C.fillStyle=grad(-size*.42,size*.82,gold?['#fff789','#ffdc25','#ff9e14']:['#fff','#ffffff','#b0e8ff']);
  C.fillText(t,0,0,max||2000);C.restore();
}
function star(x,y,r,a,n,col,stroke,width,rot){
  var points=[];
  for(var i=0;i<n*2;i++){
    var angle=(rot||0)+PI*i/n, d=r*(i%2?a:1);
    points.push(x+Math.cos(angle)*d,y+Math.sin(angle)*d);
  }
  poly(points,col,stroke,width);
}
function seedRand(seed){
  var n=seed;
  return function(){n=(n*16807)%2147483647;return n/2147483647;};
}
function icon(type,x,y,size,col,edge){
  C.save();C.translate(x,y);C.scale(size/24,size/24);
  var f=col||'#fff',sw=edge?1.5:0;
  switch(type){
    case 'bolt':
      poly([-1,-11,9,-11,2,-2,9,-2,-6,12,-2,2,-9,2],f,edge,sw);break;
    case 'sun':
      star(0,0,12,.64,9,f,edge,sw,-PI/2);ring(0,0,6.8,f,edge||ink,1.3);break;
    case 'trophy':
      line([-7,-7,-11,-7,-10,-2,-7,1,-4,1],f,2);
      line([7,-7,11,-7,10,-2,7,1,4,1],f,2);
      poly([-7,-10,7,-10,6,-1,4,2,1.4,4,1.4,7,5,8,6,10,-6,10,-5,8,-1.4,7,-1.4,4,-4,2,-6,-1],f);
      star(0,-4,3.8,.48,5,ink,null,0,-PI/2);break;
    case 'full': case 'exit':
      for(var i=0;i<4;i++){ line(type==='full'?[3,-9,9,-9,9,-3]:[9,-3,3,-3,3,-9],f,2.4); C.rotate(PI/2); }break;
    case 'sound': case 'mute':
      poly([-10,-4,-6,-4,0,-9,0,9,-6,4,-10,4],f);
      if(type==='sound'){
        for(var j=0;j<2;j++){C.beginPath();C.arc(-2,0,7+j*4,-.78,.78);finish(null,f,2.1);}
      }else{line([4,-3,10,3],f,2.3);line([4,3,10,-3],f,2.3);}break;
    case 'pause': rounded(-7,-8,5,16,1,f);rounded(2,-8,5,16,1,f);break;
    case 'play':poly([-6,-9,9,0,-6,9],f);break;
    case 'check':line([-8,0,-2,6,9,-6],f,3.9);break;
    case 'lock':
      rounded(-6,-10,12,16,6,null,f,2.4);rounded(-9,-2,18,13,2,f);ring(0,3,2,ink);box(-1,4,2,3,ink);break;
    case 'coin':
      ring(0,0,10.5,f,edge||'#7a4300',2);ring(0,0,7.6,null,'#fff09a',1.5);
      star(0,0,5.2,.45,5,'#fff6b8');break;
    case 'heart':
      C.beginPath();C.moveTo(0,10);C.bezierCurveTo(-23,-4,-6,-16,0,-7);
      C.bezierCurveTo(6,-16,23,-4,0,10);finish(f,edge,sw);break;
    case 'flag':line([-7,-10,-7,10],f,2);poly([-6,-9,10,-9,6,-4,10,1,-6,1],f);break;
    case 'pad':
      C.beginPath();C.moveTo(-7,-7); C.quadraticCurveTo(-12,-5,-11,7);C.quadraticCurveTo(-10,11,-5,5);
      C.lineTo(5,5); C.quadraticCurveTo(10,11,11,7);C.quadraticCurveTo(12,-5,7,-7);C.closePath();finish(f);
      line([-7,-1,-2,-1],ink,1.9);line([-4.5,-3.5,-4.5,1.5],ink,1.9);ring(4,0,1.4,ink);ring(7,-2.5,1.4,ink);break;
    case 'map':
      poly([-10,-7,-4,-10,4,-7,10,-10,10,7,4,10,-4,7,-10,10],null,f,1.9);
      line([-4,-9,-4,7],f,1.7);line([4,-7,4,9],f,1.7);break;
    case 'back':line([-4,-7,-10,-1,-4,5],f,2.5);line([-9,-1,5,-1,8,2,8,8],f,2.5);break;
    case 'chev':poly([-7,-10,0,-10,9,0,0,10,-7,10,1,0],f,edge,sw);break;
    case 'left': case 'right': case 'up': case 'down':
      C.rotate(({left:PI,right:0,up:-PI/2,down:PI/2})[type]);
      poly([-10,-2.8,1,-2.8,1,-9,11,0,1,9,1,2.8,-10,2.8],f,edge,sw);break;
  }
  C.restore();
}
function plate(x,y,w,h,bg,border,lw,cut){
  var s=cut||12;
  poly([x+s,y,x+w,y,x+w,y+h-s,x+w-s,y+h,x,y+h,x,y+s],bg,border,lw);
}
function imagePart(img,sx,sy,sw,sh,x,y,w,h){
  C.drawImage(img,sx,sy,sw,sh,x,y,w,h);
}
function face(index,x,y,r){
  C.save();ring(x,y,r,index?'#3871f4':'#15baab');C.clip();
  var f=index?[96,0,146]:[80,-2,169],u=1024/356;
  imagePart(A['hero'+index],f[0]*u,0,f[2]*u,f[2]*u,x-r,y-r,2*r,2*r);
  C.restore();
}
function world(level,x,y,w,h){
  var st=Storm.stages[level]||Storm.stages[5];
  imagePart(A[st.worldImg],1,st.sy,1252,415,x,y,w,h);
}
function fileList(){
  var obj={hero0:'Рамазан.png',hero1:'Сулейман.png',gang:'game/art/gang.png',
    space:'game/art/space.png',worlds:'game/art/worlds.png'};
  Storm.stages.forEach(function(s,i){obj['boss'+i]='злодеи/'+s.file+'.png';});
  return obj;
}
