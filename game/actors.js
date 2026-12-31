'use strict';
// Articulation uses joint coordinates in the original portrait's aspect ratio.
// Offscreen layers keep clipping, resizing and recolouring out of the game loop.
var Actors=(function(){
  var suits=[
    {dark:'#006678',base:'#00aabc',light:'#30e4e6',band:'#83bf00',edge:'#467c02',gold:'#ffd21b'},
    {dark:'#112570',base:'#113fba',light:'#337cff',band:'#ffae0a',edge:'#d56a06',gold:'#ffcf18'}
  ];
  var players=[],monsters=[];
  function part(img,polyPts,bounds,ox,oy){
    var w=bounds[2],h=bounds[3];
    var tile=layer(w,h,function(){
      C.translate(-bounds[0],-bounds[1]);poly(polyPts);C.clip();C.drawImage(img,0,0,356,534);
    },1.5);
    return function(x,y,angle,scale){
      C.save(); C.translate(x,y); C.rotate(angle);C.scale(scale,scale);
      C.drawImage(tile,bounds[0]-ox,bounds[1]-oy,w,h); C.restore();
    };
  }
  function prepare(){
    var r=A.hero0,s=A.hero1;
    players=[
      {body:part(r,[67,0,248,0,239,181,223,198,217,188,216,218,210,243,216,256,217,283,124,281,124,249,130,236,117,218,132,195,126,194,81,186,75,142],[65,0,190,285],173,266),
       foot:[part(r,[42,437,71,440,108,445,122,456,136,531,39,531],[39,437,97,94],88,456),
             part(r,[180,461,193,443,224,442,245,436,300,468,309,515,180,515],[180,435,129,80],218,450)],
       hand:[part(r,[52,281,62,272,81,265,117,269,129,322,59,324],[50,264,80,61],90,293),
             part(r,[242,184,304,175,303,246,260,238,247,226],[242,175,62,71],270,210)]},
      {body:part(s,[80,0,249,0,249,199,225,182,222,213,218,239,224,244,221,268,138,267,150,240,143,232,133,204,143,184,94,181,78,144],[77,0,175,269],183,254),
       foot:[part(s,[60,437,87,442,122,444,148,530,51,530],[50,437,98,93],102,457),
             part(s,[185,480,206,440,242,437,298,479,295,519,179,519],[179,437,119,82],221,452)],
       hand:[part(s,[74,284,86,272,104,268,132,277,125,318,80,316],[73,267,60,52],101,291),
             part(s,[242,289,252,264,264,255,291,257,289,306,248,308],[242,255,49,53],264,278)]}
    ];
    // [width, height, referenceX, referenceWidth, referenceHeight, shadow,
    //  shoulder, fist outline, left hip, left leg outline, right hip, right leg outline].
    // Coordinates follow the contours, including armour, tails and scarves.
    var rigs=[
      [188,204,2,328,362,'#b8542b',
        [114,155],[0,94,80,97,106,120,119,148,136,182,101,218,0,220],
        [146,235],[60,246,121,217,155,216,185,249,159,309,147,362,0,362],
        [218,238],[187,235,213,218,245,226,280,280,330,303,330,362,173,362,183,249]],
      [183,195,357.5,340,362,'#61a204',
        [465,160],[358,96,424,95,453,133,467,137,483,172,431,214,357,216],
        [475,244],[358,249,450,215,500,224,501,305,491,362,357,362],
        [575,245],[531,227,584,222,613,245,625,264,621,285,684,342,688,362,562,362,538,307]],
      [213,212,716,364.5,362,'#394e78',
        [831,129],[716,76,798,63,811,106,834,120,839,144,854,168,809,212,715,210],
        [867,219],[716,218,819,210,865,192,898,227,881,319,878,362,715,362],
        [950,219],[930,230,946,210,985,211,1082,262,1082,362,930,362]],
      [277,295,0,356,380,'#53709f',
        [99,166],[0,116,77,118,102,127,104,161,118,195,91,224,65,248,0,241],
        [111,251],[37,268,98,236,132,230,145,263,141,380,0,380],
        [187,249],[158,262,170,231,198,222,222,267,255,318,299,380,171,380]],
      [372,249,0,356,237,'#3b7027',
        [90,111],[0,90,64,76,82,94,99,104,96,130,80,144,72,194,0,195],
        [114,164],[53,178,95,151,131,144,137,172,111,205,126,237,0,237],
        [201,166],[179,166,193,147,224,157,236,181,231,195,248,217,271,237,176,237,188,189]],
      [299,310,0,356,368,'#bd165d',
        [96,175],[0,91,72,92,72,157,94,151,118,188,65,214,0,202],
        [117,275],[76,279,122,246,143,260,158,285,147,368,0,368],
        [202,279],[169,285,187,257,213,250,226,274,251,282,306,368,183,368]],
      [293,311,0,356,380,'#721494',
        [88,193],[0,141,57,150,72,159,87,174,103,198,83,225,47,247,0,246],
        [84,263],[24,248,84,232,99,250,100,281,122,312,115,380,0,380],
        [166,269],[129,252,156,232,188,256,186,279,199,294,210,331,244,380,155,380,166,313,151,295]],
      [316,328,0,356,370,'#282364',
        [109,160],[0,142,85,141,103,152,119,153,129,174,108,197,99,207,0,259],
        [125,220],[48,262,104,235,123,207,145,241,140,369,0,369],
        [189,224],[164,238,172,207,200,215,274,256,287,370,156,370]]
    ];
    rigs.forEach(function(r,i){
      var w=r[0],h=r[1],sx=w/r[3],sy=h/r[4];
      var source=layer(w,h,function(){
        if(i<3)imagePart(A.gang,r[2]*2,0,r[3]*2,724,0,0,w,h);
        else C.drawImage(A['boss'+(i-3)],0,0,w,h);
      },1.5);
      function convert(path){
        return path.map(function(t,j){return j%2?t*sy:(t-r[2])*sx;});
      }
      var masks=[convert(r[7]),convert(r[9]),convert(r[11])];
      function cut(n){
        var img=layer(w,h,function(){
          if(n>=0){poly(masks[n]);C.clip();}
          C.drawImage(source,0,0,w,h);
          if(n<0)masks.forEach(function(mask){
            C.save();poly(mask);C.clip();C.clearRect(0,0,w,h);C.restore();
          });
        },1.5);
        var flash=layer(w,h,function(){
          C.drawImage(img,0,0,w,h);C.globalCompositeOperation='source-atop';box(0,0,w,h,'#fff6bd');
        });
        return function(f){
          C.drawImage(img,0,0,w,h);
          if(f){C.save();C.globalAlpha*=f;C.drawImage(flash,0,0,w,h);C.restore();}
        };
      }
      monsters[i]={w:w,h:h,float:i===7,shadow:r[5],arm:convert(r[6]),hip:[convert(r[8]),convert(r[10])],
        body:cut(-1),fist:cut(0),legs:[cut(1),cut(2)]};
    });
  }
  function bone(x,y,X,Y,r,R,base,shade,rim,stripe){
    var dist=Math.hypot(X-x,Y-y);
    C.save(); C.translate(x,y); C.rotate(Math.atan2(Y-y,X-x));
    C.beginPath(); C.moveTo(0,-r);C.lineTo(dist,-R);C.arc(dist,0,R,-PI/2,PI/2);
    C.lineTo(0,r);C.arc(0,0,r,PI/2,1.5*PI);C.closePath();
    finish(base,ink,2.4); C.clip();
    poly([-r,r*.25,dist*.32,r*.46,dist*.68,R*.23,dist+R,0,dist+R,R+8,-r,r+8],shade);
    poly([-r,-r,dist,-R,dist*.58,-R*.49,0,-r*.55],rim);
    if(stripe)poly([-r,-r*.82,dist+R,-R*.85,dist+R,-R*.58,-r,-r*.56],stripe);
    C.restore();
  }
  function leg(id,k,hx,hy,ax,ay,angle){
    var c=suits[id],f=players[id],dx=ax-hx,dy=ay-hy;
    var l=Math.max(1,Math.hypot(dx,dy)),bend=Math.sqrt(Math.max(0,54*54-l*l*.25));
    var kx=hx+dx*.5+dy/l*bend, ky=Math.min(-10,hy+dy*.5-dx/l*bend);
    bone(kx,ky,ax,ay,14,10,c.base,c.dark,c.light,c.gold);
    C.save();C.translate(kx,ky);C.rotate(Math.atan2(ay-ky,ax-kx));
    poly([12,6,16,-3,24,4,36,2,23,9],c.dark);poly([10,-9,34,-6,20,-3],c.light);C.restore();
    f.foot[k](ax,ay,angle,.51);
    bone(hx,hy,kx,ky,18,14.4,c.base,c.dark,c.light,c.gold);
    C.save();C.translate(hx,hy);C.rotate(Math.atan2(ky-hy,kx-hx));
    poly([10,14,23,5,21,9,36,5,25,11],c.dark);C.restore();
    C.save();C.translate(kx+4,ky);C.rotate((ay-ky>0?.27:.45)-angle*.4);
    poly([-10,-8,-4,-14,8,-12,12,-4,9,10,2,14,-10,8],c.band,ink,2);
    poly([-10,-7,-4,-13,8,-11,11,-6,-2,-9,-9,4],c.gold);
    poly([-8,6,9,1,8,10,1,13],c.edge);C.restore();
  }
  function arm(id,k,x,y,tx,ty,extend){
    var c=suits[id],dx=tx-x,dy=ty-y;
    var l=Math.max(1,Math.hypot(dx,dy)),bend=Math.sqrt(Math.max(0,41*41-l*l*.25));
    var ex=x+dx*.51-dy/l*bend,ey=y+dy*.51+dx/l*bend;
    bone(x,y,ex,ey,13.4,10.6,c.base,c.dark,c.light,c.gold);
    var wx=tx+(ex-tx)*.21,wy=ty+(ey-ty)*.21;
    bone(ex,ey,wx,wy,12.4,10.7,c.band,c.edge,c.gold,null);
    bone(ex,ey,ex+(wx-ex)*.16,ey+(wy-ey)*.16,12.5,12.7,id?c.dark:c.gold,c.edge,c.gold,null);
    var rot=(k===0?-2.25:id?-1.35:.08)+extend*(k===0?.73:.45);
    players[id].hand[k](tx,ty,rot,(id?.68:.55)*(1+.36*extend));
  }
  function action(o){
    var n=clamp(o.age/o.duration,0,1);
    if(n<.22)return -.16*Math.sin(n/.22*PI);
    if(n<.37)return 1-Math.pow((.37-n)/.15,3);
    return Math.max(0,1-Math.pow((n-.37)/.63,1.45));
  }
  function shadow(x,ground,w,jump,fade){
    C.save();C.globalAlpha*=fade*(1-.45*jump);
    oval(x,ground,w,12,'rgba(3,5,21,.37)');oval(x,ground,w*.73,8,'rgba(3,5,21,.45)');C.restore();
  }
  function hero(g,x,ground){
    var p=g.p,id=g.hero,c=suits[id], time=g.t,walk=p.motion,cycle=p.step;
    var swing=Math.sin(cycle)*walk,air=clamp(p.z/115,0,1),block=p.crouch;
    var move=p.act,hit=action(p),kick=move==='kick'?hit:0;
    var front=(move==='cross'||move==='hook'||move==='super')?hit:0,back=(move==='jab'||move==='super')?hit:0;
    var impact=Math.max(front,back),hurt=p.hurt/.27;
    var bob=Math.sin(time*5)*1.8,waistY=-129+bob+Math.abs(swing)*6+block*70+air*14;
    var lean=.025+walk*.16+block*.19+front*.135+back*.09-kick*.34-hurt*.22;
    var waistX=-hurt*11+impact*8+walk*4;
    shadow(x,ground,73,air,1);
    C.save(); C.translate(x,ground-p.z); C.scale(p.dir,1);
    if(p.dead){C.rotate(-clamp(p.dead*2.7,0,1)*1.37); C.globalAlpha=.83;}
    if(p.safe>.17&&p.act!=='super'&&Math.sin(time*43)>.35) C.globalAlpha*=.76;
    if(p.power>=100||g.specialTime>.08){
      glow(0,-130,173,Storm.heroes[id].color,.39);
      for(var i=0;i<6;i++) {
        var phase=(time*1.65+i*.167)%1;
        star(Math.sin(i*12+time*.9)*72,-50-212*phase,4+Math.sin(phase*PI)*2,.27,4,Storm.heroes[id].color);
      }
    }
    var ax=41*(1-walk)+swing*52+air*14+kick*95+block*10,
        ay=-25-Math.max(0,Math.cos(cycle))*36*walk-air*33-kick*103;
    leg(id,1,waistX+13,waistY+9,ax,ay,-kick*1.32+.17*swing);
    leg(id,0,waistX-14,waistY+8,-45*(1-walk)-swing*54-air*9-block*7,-29-Math.max(0,-Math.cos(cycle))*36*walk-air*52,.25*swing+air*.52);
    C.save();C.translate(waistX,waistY);C.rotate(lean);
    var raised=block*17, hooks=move==='hook'?25*front:0;
    arm(id,1,15,-42,65+back*59-22*swing-block*22,-39-back*10-8*swing-bob-raised,back);
    players[id].body(0,0,0,.52);
    arm(id,0,-27,-34,14+front*104+24*swing+block*19,-22-front*13-hooks-7*swing-bob-raised*1.55,front);
    // Outer pauldron sits above the moving arm.
    C.save();C.translate(-27,-43);C.rotate(.3+front*.35);
    C.beginPath();C.moveTo(-17,5);C.bezierCurveTo(-14,-16,11,-20,17,-6);C.lineTo(10,9);C.lineTo(-14,10);C.closePath();
    finish(c.band,ink,2.2);line([-14,6,9,5,15,-5],c.gold,4);
    line([-12,-2,-7,-8,3,-10],'#fffa8a',1.8);C.restore(); C.restore();
    if(impact>.45||kick>.52){
      var xx=kick?144:141, yy=kick?-124:waistY-35-hooks;
      glow(xx,yy,47,Storm.heroes[id].color,.6);
      for(i=0;i<3;i++) poly([xx-9,yy-16+i*13,xx-87-i*12,yy-10+i*13,xx-9,yy-10+i*13],'rgba(255,255,220,.71)');
    }
    if(block>.05){
      C.globalAlpha*=block;
      C.beginPath();C.arc(-7,-87,96,-1.05,1.05);C.closePath();
      finish(horiz(25,65,['rgba(50,187,255,0)','rgba(54,225,255,.55)']));
      C.beginPath();C.arc(-7,-87,96,-1.05,1.05);finish(null,'#7bffff',4);
    }
    C.restore();
  }
  function foe(g,e,x,ground){
    var bossRig=g.def.rig!==undefined?g.def.rig:g.level%5;
    var r=monsters[e.boss?bossRig+3:e.kind],w=r.w,h=r.h,sc=e.scale||1;
    var sw=Math.sin(e.step)*e.motion,air=(r.float?14+11*Math.sin(g.t*3):0)+e.z;
    var u=e.age/e.duration,attack=e.act==='strike'?Math.max(0,1-Math.abs(.62-u)*3.25):0;
    var prep=e.act==='warn'?1:e.act==='strike'&&u<.38?Math.sin(u*PI/.38):0;
    var rush=e.act==='rush'?1:0, back=e.act==='back'?1:0, guarding=e.act==='guard'?1:0;
    var tilt=prep*.075-attack*.15+e.hurt*.68-rush*.22-back*.17+guarding*.08;
    var bob=1+2*Math.sin(g.t*4+e.x*.006)+Math.abs(sw)*2+prep*4+guarding*5;
    var alpha=e.dead?clamp(1.48-e.dead*2.8,0,1):1;
    shadow(x,ground,w*.41*sc,0,alpha);
    C.save(); C.globalAlpha*=alpha; C.translate(x,ground-air); C.scale(-e.dir*sc,sc);
    if(e.dead){C.translate(e.dead*90,-Math.sin(Math.min(1,e.dead*1.85)*PI)*84);C.rotate(e.dead*2.7);}
    if(e.act==='warn'||rush)glow(0,-h*.5,h*.73,g.def.color,.57);
    if(guarding)glow(0,-h*.5,h*.6,'#5fd8ff',.35);
    var flash=!e.dead&&e.hurt>.075?e.hurt*4.4:0;
    var waist=(r.hip[0][1]+r.hip[1][1])*.5;
    C.translate(-w/2,-h);
    for(var i=0;i<2;i++){
      var hip=r.hip[i],swing=(i?1:-1)*sw;
      var rot=swing*(e.boss?.105:.16)+(i?-1:1)*attack*.052;
      var lift=r.float?0:Math.max(0,Math.cos(e.step)*(i?1:-1))*e.motion*13;
      ring(hip[0],hip[1]-3,e.boss?17:13,r.shadow);
      C.save();
      C.translate(hip[0],hip[1]-lift);
      C.rotate(rot);
      C.translate(-hip[0],-hip[1]);r.legs[i](flash);
      C.restore();
    }
    C.translate(w/2,waist); C.rotate(tilt); C.translate(-w/2,-waist+bob);
    var arm=r.arm,reach=attack*(e.boss?47:38),radius=e.boss?19:13;
    var liftArm=attack*11;
    bone(arm[0]+7,arm[1],arm[0]-reach,arm[1]-liftArm,radius,radius*.92,r.shadow,ink,r.shadow);
    if(reach>3){
      var v=arm[0]-reach,sy=arm[1]-liftArm;
      poly([v-5,sy-radius*.68,arm[0]+8,arm[1]-radius*.65,arm[0]-2,arm[1]-radius*.33,v-5,sy-radius*.15],'rgba(186,226,255,.4)');
    }
    C.save(); C.translate(arm[0]-reach,arm[1]-liftArm);
    C.rotate(-prep*.13+attack*.14+sw*.09);
    C.translate(-arm[0],-arm[1]);r.fist(flash);
    if(attack>.28) {
      glow(19,arm[1],45,'#ffb22a',.6);
      star(16,arm[1],23*attack,.31,7,'#fff6a4');
    }
    C.restore();
    r.body(flash);
    C.restore();
    if(guarding&&e.hp){
      var gx=x+e.dir*56*sc, gy=ground-air-h*sc*.52;
      C.save();
      C.beginPath(); C.arc(x+e.dir*8,gy,78*sc,e.dir>0?-.95:PI-.95,e.dir>0?.95:PI+.95,false);
      finish('rgba(70,210,255,.12)','#8ef4ff',4);
      C.beginPath(); C.arc(x+e.dir*8,gy,64*sc,e.dir>0?-.9:PI-.9,e.dir>0?.9:PI+.9,false);
      finish(null,'rgba(180,250,255,.55)',2); C.restore();
    }
    if(!e.hp)return;
    var bar=ground-h*sc-air-21+bob;
    if(!e.boss){
      rounded(x-52,bar-5,104,12,6,ink,'#07152f',2);
      rounded(x-49,bar-2,98*(e.hp/e.max),6,3,e.hp/e.max<.31?'#ffcd46':'#ff5169');
    }
    if(e.act==='warn'||(e.act==='strike'&&u<.53)){
      var warn=bar-(e.boss?6:32);
      star(x,warn,21+Math.sin(g.t*16)*2,.78,9,'#ff442d',ink,3);
      label('!',x,warn,29,'#fff','center',true);
    }
  }
  return {prepare:prepare,hero:hero,foe:foe};
})();
