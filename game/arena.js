'use strict';
var Arena=(function(){
  var floor=null,mid=null,sky=null,saved=-1,G=581;
  var palettes=[
    ['#385077','#6182a1','#284566','#122944','#ffb332','#a0f4ff'],
    ['#346065','#749776','#4d6760','#173e44','#b0e943','#d4ff6c'],
    ['#31568c','#589ac4','#334985','#142657','#67dcff','#82fff6'],
    ['#503455','#896079','#522d4d','#241939','#ff753c','#ffbe3e'],
    ['#40417c','#878bd2','#50478e','#222058','#b87dff','#51ebff'],
    ['#3b2669','#7b4bb5','#2a1b57','#120c36','#ff4fd8','#4ff7ff'],
    ['#2c5d43','#5f9e62','#244e3d','#0f2d25','#d8ff3d','#8affc1'],
    ['#5e2433','#a34d3f','#4b1c2c','#220c1b','#ff9f1c','#ffe066'],
    ['#1f3f70','#3c74ad','#1c335e','#0a193b','#4de8ff','#a5f7ff'],
    ['#47245e','#8a458f','#351845','#190929','#ff5fa2','#e8a2ff']
  ];
  function build(level){
    saved=level;
    var pal=palettes[level%10],ml=level%5,rand=seedRand(4721+level*37);
    sky=layer(1630,518,function(){
      world(level,0,0,1630,518);
      box(0,0,1630,220,grad(0,220,['rgba(2,7,30,.8)','rgba(6,11,45,0)']));
      box(0,200,1630,318,grad(200,318,['rgba(7,15,51,0)','rgba(10,19,55,.52)']));
    });
    mid=layer(1540,400,function(){
      C.translate(0,-118);
      if(ml===0){
        // Dock lamps, mooring posts, safety rail and cables.
        for(var i=0;i<2;i++){
          var x=138+i*789;
          box(x-8,207,16,311,'#0d203c'); box(x-6,215,4,272,'#344269');
          line([x,252,x+41,208,x+62,208],'#10203e',7);
          poly([x-9,216,x-9,197,x+80,197,x+91,211,x+91,216],'#0a1a33','#344b65',3);
          poly([x+18,216,x+84,216,x+206,482,x-56,482],grad(216,260,['rgba(255,201,97,.22)','rgba(255,171,44,0)']));
          glow(x+46,218,87,'#ffb32a',.4);
          rounded(x+16,212,69,7,3,'#fff2bb');
          for(var n=0;n<3;n++)box(x-10,456+n*14,20,7,'#da8422');
        }
        for(i=0;i<10;i++){
          x=i*154;
          box(x+23,451,10,69,'#0a1f3a');box(x+24,452,2,63,'#3f5886');
          box(x,488,154,4,'#0b2342');
        }
        box(0,449,1540,10,'#0b1f3e'); box(0,449,1540,2,'#577393');
      }else if(ml===1){
        for(i=0;i<6;i++){
          x=44+i*290;
          for(var j=-1;j<5;j++){
            var h=50+rand()*83;
            C.save();C.translate(x,519);C.rotate((j-2)*.47);
            C.beginPath(); C.moveTo(0,0); C.quadraticCurveTo(-32,-h*.5,0,-h); C.quadraticCurveTo(25,-h*.73,0,0);
            finish(j%2?'#105449':'#157558','#143338',3);
            poly([-3,-9,0,-h,5,-18],'#3e9955'); C.restore();
          }
        }
        for(i=0;i<3;i++){
          x=188+i*505;
          box(x,402,76,120,'#163a46');box(x+8,401,42,118,'#336269');
          plate(x-11,387,98,36,'#416c66','#12343d',5,9);box(x-5,390,83,7,'#94bf51');
          poly([x+23,455,x+38,437,x+53,455,x+38,473],pal[5],'#103638',5);
        }
      }else if(ml===3){
        for(i=0;i<5;i++){
          x=i*308;
          C.beginPath();C.moveTo(x,393);C.quadraticCurveTo(x+154,503,x+308,393);finish(null,'#281937',10);
          poly([x-16,520,x-13,361,x,317,x+13,361,x+16,520],'#1b152f','#160e26',4);
          poly([x,319,x+14,361,x+12,395,x+6,363],pal[4]);
          glow(x,355,66,pal[4],.43);
          for(j=0;j<12;j++){
            var b=x+j*26-14;
            poly([b,518,b+18,445+rand()*45,b+36,472+rand()*33,b+52,518],'#291330');
          }
        }
      }else{
        box(0,462,1540,39,'rgba(40,119,189,.26)');
        for(i=0;i<10;i++){
          x=i*154;
          poly([x+7,513,x-3,449,x+16,449,x+39,513],'#132352','#1b3059',3);
          poly([x+7,464,x+12,464,x+28,501,x+22,501],pal[4]);
          box(x,448,154,11,'#17255b');box(x,448,154,3,pal[5]);
          if(i%3===0){glow(x+7,447,52,pal[5],.65);ring(x+7,449,6,'#ddffff');}
        }
      }
    });
    floor=layer(1440,146,function(){
      var s=ml===1||ml===3;
      box(0,0,1440,146,'#080e23');
      box(0,5,1440,141,grad(5,140,[pal[0],pal[1],pal[2]]));
      for(var i=-1;i<10;i++){
        var x=i*144;
        for(var row=0; row<3;row++){
          var y=[5,35,94][row],h=[30,59,52][row], shift=row===1?73:0;
          var dx=x+shift;
          poly([dx,y,dx+144,y,dx+144,y+h,dx,y+h],i%2?'rgba(234,250,255,.023)':'rgba(0,5,60,.065)',pal[3],2);
          box(dx+3,y+1,138,2,'rgba(204,255,255,.23)');
          if(s){
            poly([dx+4,y,dx+17,y+14,dx+15,y+9,dx+42,y+13,dx+9,y+6],pal[3]);
            for(var k=0;k<8;k++)box(dx+rand()*137,y+rand()*(h-5)+2,rand()*8+1,2,'rgba(0,12,23,.19)');
          }else{
            for(var j=0;j<2;j++)ring(dx+9+j*126,y+7,2.1,pal[3]);
          }
        }
        if(!s){
          box(x,6,144,14,'#14223e');box(x+9,9,92,5,pal[4]);box(x+15,9,73,2,'#fffce6');
          for(j=0;j<3;j++)poly([x+106+j*12,9,x+113+j*12,9,x+109+j*12,15,x+102+j*12,15],pal[1]);
          box(x,112,144,9,pal[3]);box(x+8,114,106,3,pal[5]);
        }else{
          for(j=0;j<8;j++){
            var z=x+j*18;
            poly([z,5,z+4,11+rand()*8,z+22,10,z+38,5],pal[4]);
          }
        }
      }
      box(0,0,1440,4,pal[3]);box(0,4,1440,2,pal[5]);
      box(0,103,1440,43,grad(103,43,['rgba(7,13,31,0)','rgba(3,10,28,.76)']));
    });
  }
  function tile(img,cam,y) {
    var x=-Math.round(cam)%img.width;
    C.drawImage(img,x,y);if(x+img.width<1280)C.drawImage(img,x+img.width,y);
  }
  function ambient(g){
    var t=g.t,l=g.level%5;
    for(var i=0;i<31;i++){
      var x=(i*751-t*14-g.camera*.58)%1400;if(x<0)x+=1400;
      var y=519-((i*97+t*(16+i%9*3))%420);
      C.save(); C.globalAlpha=.4+.27*Math.sin(i+t*2);
      if(l===2)ring(x,y,i%7+2,'rgba(60,186,255,.22)','#83edff',1.8);
      else if(l===3)poly([x,y,x+2,y-9,x-3,y-3],'#ffb233');
      else if(l===1)oval(x,y,3,1.6,'#e1ff76');
      else star(x,y,1+i%4,.27,4,'#b8faff');
      C.restore();
    }
  }
  function obstacleOne(ob,g,pal){
    var w=ob.w,h=ob.h,accent=g.def.color;
    C.save();C.translate(ob.x,G);
    oval(0,3,w*.62,10,'rgba(3,5,21,.42)');
    if(ob.kind==='crate'){
      if(ob.skin==='stone'||ob.skin==='rock'){
        poly([-w/2,0,-w/2+4,-h+8,-w/2+16,-h,w/2-14,-h,w/2,-h+10,w/2,0],ob.skin==='rock'?'#3a2442':'#4d6b62',ink,4);
        poly([-w/2+8,-8,-w/2+11,-h+14,w/2-16,-h+6,w/2-10,-h+14,w/2-12,-10],'rgba(255,255,255,.1)');
        poly([-14,-h+8,4,-h+24,20,-h+14,12,-34,-18,-28],accent,ink,3);
        glow(2,-h*.45,46,accent,.35);
        if(ob.skin==='rock')line([-w/2+12,-12,-18,-30,-24,-16,-4,-40,w/2-14,-26],'#ff8b2e',3);
      }else{
        box(-w/2,-h,w,h,'#7c5234');box(-w/2+5,-h+5,w-10,h-10,'#9c6b42');
        // Diagonal planks and steel frame.
        C.save();C.beginPath();C.rect(-w/2+5,-h+5,w-10,h-10);C.clip();
        line([-w/2-6,-h+2,w/2+6,-2],'#6c4428',11);line([-w/2+6,-2,w/2+6,-h+2],'#6c4428',11);
        line([-w/2-6,-h+2,w/2+6,-2],'#b98453',4);C.restore();
        rounded(-w/2,-h,w,h,5,null,ink,4);
        box(-w/2,-h+4,w,6,'#3d4a66');box(-w/2,-8,w,6,'#3d4a66');
        for(var i=0;i<6;i++)poly([-w/2+i*16,-15,-w/2+i*16+8,-15,-w/2+i*16+3,-4,-w/2+i*16-5,-4],accent);
        ring(-w/2+11,-h+14,3,'#dce7f5',ink,2);ring(w/2-11,-h+14,3,'#dce7f5',ink,2);
        ring(-w/2+11,-12,3,'#dce7f5',ink,2);ring(w/2-11,-12,3,'#dce7f5',ink,2);
      }
    }else if(ob.kind==='barrel'){
      var bw=w*.44;
      for(var b=-1;b<=1;b+=2){
        var cx=b*(w*.23), top=-h+(b<0?4:0);
        rounded(cx-bw/2,top,bw,h-2,9,b<0?'#2d8c7c':'#247264',ink,4);
        box(cx-bw/2+4,top+6,5,h-14,'rgba(210,255,245,.26)');
        box(cx-bw/2,top+13,bw,5,'#b8d4d8');box(cx-bw/2,-10,bw,5,'#b8d4d8');
        box(cx-bw/2+2,top+h*.38,bw-4,18,'#f3c624');
        poly([cx-10,top+h*.38+2,cx-4,top+h*.38+2,cx-9,top+h*.38+18,cx-15,top+h*.38+18],ink);
        poly([cx+2,top+h*.38+2,cx+8,top+h*.38+2,cx+3,top+h*.38+18,cx-3,top+h*.38+18],ink);
      }
      box(-w/2-2,-h-1,w+4,7,'#38515e');
      rounded(-w/2-2,-h-1,w+4,7,3,null,ink,2.5);
    }else{
      // Energy barricade with solid top rail.
      box(-w/2,-h,w,h,grad(-h,h,['rgba(80,240,255,0)',accent]));
      C.save();C.globalAlpha=.45+.2*Math.sin(g.t*12+ob.seed);
      for(var y=-h+10;y<-8;y+=12)line([-w/2+10,y,w/2-10,y],accent,2);
      C.restore();
      box(-w/2+8,-h+8,9,h-8,'#1d2f52');box(w/2-17,-h+8,9,h-8,'#1d2f52');
      rounded(-w/2-5,-h-2,14,h+2,4,'#2c456e',ink,3);
      rounded(w/2-9,-h-2,14,h+2,4,'#2c456e',ink,3);
      rounded(-w/2-6,-h-6,w+12,13,4,'#324f7d',ink,3);
      box(-w/2+2,-h-3,w-4,4,accent);
      ring(-w/2+1,-h+12,4,accent,'#fff',1.5);ring(w/2-1,-h+12,4,accent,'#fff',1.5);
    }
    // Subtle jump hint when the hero approaches on the ground.
    var dx=ob.x-pX;
    if(pZ<ob.h&&dx>-30&&dx<290){
      var bob=Math.sin(g.t*8)*5;
      C.save();C.globalAlpha=.8;
      poly([-14,-h-24+bob,0,-h-38+bob,14,-h-24+bob,6,-h-24+bob,0,-h-30+bob,-6,-h-24+bob],accent,ink,2.5);
      C.restore();
    }
    C.restore();
  }
  var pX=0,pZ=0;
  function obstacles(g){
    pX=g.p.x;pZ=g.p.z;
    for(var i=0;i<g.obstacles.length;i++){
      var ob=g.obstacles[i];
      if(ob.x-g.camera>1460||ob.x-g.camera<-220)continue;
      obstacleOne(ob,g,palettes[g.level%10]);
    }
  }
  function pickups(g){
    g.coins.forEach(function(c){
      if(c.x-g.camera>1350||c.x-g.camera<-70)return;
      var bob=Math.sin(g.t*4+c.x*.013)*4, spin=Math.cos(g.t*5+c.x*.025);
      var rx=Math.max(3.2,14.5*Math.abs(spin)), y=G-c.z+bob;
      glow(c.x,y,34,'#ffd329',.42);
      oval(c.x,y,rx+2,16.5,'#7a4300');
      oval(c.x,y,rx,15,'#ffcf24');
      if(rx>5){oval(c.x,y,rx*.62,10.5,null,'#fff09a',2);star(c.x,y,6.2,.45,5,'#fff6b0');}
      else box(c.x-1.2,y-10,2.4,20,'#fff09a');
      star(c.x+rx*.5,y-13,4,.3,4,'#fff');
    });
    g.items.forEach(function(a){
      var x=a.x,y=G-36+Math.sin(g.t*6)*5;
      oval(x,G,26,7,'rgba(4,10,32,.5)');
      glow(x,y,72,'#23ffcc',.85);
      rounded(x-24,y-20,48,40,8,'#f4fffb','#05463c',4);
      box(x-17,y-15,34,5,'#9ffce2');
      rounded(x-11,y-27,22,9,3,null,'#05463c',4);
      box(x-5,y-13,10,26,'#14c994');box(x-13,y-5,26,10,'#14c994');
      star(x+21,y-20,7,.35,4,'#fff');
    });
  }
  function energy(g){
    var b=g.boss,col=g.def.color;
    if(b&&b.hp&&b.act==='warn'){
      var y=b.move==='high'?G-183:G-20;
      var l=b.dir<0?b.x-1130:b.x;
      C.save(); C.globalAlpha=.6+.24*Math.cos(g.t*19);
      box(l,y-20,1130,40,grad(y-20,40,['rgba(255,60,10,0)','rgba(255,53,14,.47)','rgba(255,66,34,0)']));
      C.setLineDash([17,14]);line([l,y,l+1130,y],'#ffb84c',3);C.restore();
      glow(b.x+b.dir*98,G-134,95,col,.8);
    }
    for(var i=0;i<g.shots.length;i++){
      var s=g.shots[i];
      if(s.delay>0)continue;
      var sc=s.small?.72:1, shotCol=s.small?'#ff8b2c':col;
      C.save();C.translate(s.x,G-s.z);C.scale((s.vx>0?1:-1)*sc,sc);
      glow(0,0,85,shotCol,.93);
      if(s.kind==='quake'||s.small){
        poly([-60,37,-31,-17,-24,8,7,-54,34,38],shotCol,ink,3);
        poly([-23,31,7,-47,15,30],'#fffaaa');
      }else{
        poly([-150,-5,-11,-20,17,0,-14,20,-79,19,-68,9],shotCol);
        ring(0,0,24,shotCol,'#fff79a',3);star(0,0,20,.61,6,'#fff',null,0,g.t*10);
      }
      C.restore();
    }
  }
  function effects(g){
    for(var i=0;i<g.fx.length;i++){
      var f=g.fx[i],k=f.left/f.life,s=1-k;
      C.save();C.translate(f.x,G-f.z);C.globalAlpha*=Math.min(1,k*2.35);
      C.scale(f.size,f.size);
      switch(f.type){
        case 'text': label(f.label,0,0,29,f.color,'center',true,6);break;
        case 'flash':
          star(0,0,52-24*s,.36,9,f.color,ink,1.3,f.angle);
          star(0,0,41-18*s,.3,7,'#fffef0',null,0,-f.angle);break;
        case 'spark':
          C.rotate(Math.atan2(-f.dz,f.dx));poly([0,-3,6,0,0,3,-14,0],f.color);break;
        case 'dust':
          C.globalAlpha*=k*.52;
          for(var j=-2;j<3;j++)oval(j*(16+s*29),-s*13,8+14*s,4+10*s,f.color);break;
        case 'bolt':
          var pts=[0,-10];
          for(j=1;j<12;j++){pts.push(Math.sin(j*91+g.t*28)*48,-j*58);}
          line(pts,f.color,26*k+7);line(pts,'#fff',11*k+2);
          glow(0,-90,240,f.color,.86);break;
        case 'nova':
          glow(0,-121,330,f.color,.96);star(0,-141,210*s+50,.67,12,'#fff491',null,0,s);break;
      }
      C.restore();
    }
    if(g.specialTime>0){
      var a=1-g.specialTime/.82;
      C.save();C.globalAlpha=1-a;C.translate(g.p.x,G-132);
      ring(0,0,a*720,null,Storm.heroes[g.hero].color,22-18*a);
      ring(0,0,a*650,null,'#fff',7);C.restore();
    }
  }
  function draw(g){
    if(g.level!==saved)build(g.level);
    C.save();
    var shake=g.shake;
    if(shake)C.translate(Math.sin(g.t*185)*shake,Math.cos(g.t*165)*shake*.63);
    C.drawImage(sky,-Math.floor(350*g.camera/(Storm.stops[3]-40)),0);
    ambient(g);tile(mid,g.camera*.68,118);tile(floor,g.camera,509);
    if(g.specialTime>0)box(0,0,1280,640,'rgba(6,4,46,.42)');
    C.translate(-g.camera,0);
    obstacles(g);pickups(g);energy(g);
    for(var i=g.enemies.length-1;i>=0;i--){
      var e=g.enemies[i];
      if(e.x-g.camera<1510&&e.x-g.camera>-210)Actors.foe(g,e,e.x,G);
    }
    Actors.hero(g,g.p.x,G);
    effects(g);
    C.restore();
  }
  return {draw:draw};
})();
