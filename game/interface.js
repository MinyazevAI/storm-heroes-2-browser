'use strict';
var UI=(function(){
  var bg,cards=[],areas=[],a,now=0,accent='#ffdc31';
  function area(key,x,y,w,h){
    areas.push({id:key,x:x,y:y,w:w,h:h});
    return a.hover===key||!!a.key[key];
  }
  function over(x,y){
    for(var i=areas.length-1;i>=0;i--){
      var r=areas[i]; if(x>=r.x&&y>=r.y&&x<=r.x+r.w&&y<=r.y+r.h)return r.id;
    }
    return '';
  }
  function rays(x,y,r,num,col,seed){
    var rand=seedRand(seed);
    C.save();C.translate(x,y);
    for(var i=0;i<num;i++){
      C.rotate(TAU/num);var k=rand();
      poly([8,1,r,-r*.09*k,r,r*.12*k],col);
    }
    C.restore();
  }
  function dots(x,y,w,h,color,spacing){
    var d=spacing||12;
    for(var j=0;j<h;j+=d){
      for(var i=0;i<w;i+=d){
        var r=3.1*(1-i/w)*(1-j/h);
        if(r>.38)ring(x+i+(j%(2*d)?d/2:0),y+j,r,color);
      }
    }
  }
  function makeBG(){
    bg=layer(1280,720,function(){
      world(5,-285,0,1850,720);
      box(0,0,1280,720,grad(0,720,['rgba(0,4,36,.19)','rgba(11,28,92,.29)','rgba(5,14,55,.52)','#050d28']));
      glow(640,312,498,'#3873ff',.52);
      rays(640,360,832,39,'rgba(108,186,255,.063)',27);
      var rand=seedRand(63541);
      for(var side=-1;side<=1;side+=2){
        C.save();C.translate(640,360);C.scale(side,1);
        for(var i=0;i<34;i++){
          var y=rand()*744-372, k=rand()*.45+.32;
          poly([650,y,650,y+rand()*11,650*k,y*k],i%3?'rgba(75,158,255,.16)':'rgba(172,216,255,.27)');
        }
        C.restore();
      }
      dots(-1,0,260,184,'rgba(74,114,221,.33)',10);
      C.save();C.translate(1280,0); C.scale(-1,1);dots(0,0,245,192,'rgba(82,124,224,.31)',10);C.restore();
      box(0,530,1280,190,grad(530,190,['rgba(5,11,45,0)','rgba(1,7,30,.76)']));
    },1.25);
  }
  function makeCard(n){
    var b=n===0,rand=seedRand(36+n*104);
    cards[n]=layer(500,440,function(){
      box(0,0,500,440,grad(0,440,b?['#006587','#07cab7','#0a867e','#02344a']:['#133093','#1961ed','#2489ff','#092172']));
      var light=b?'#b9ff53':'#45dfff',hot=b?'#e7ff59':'#ffb32a';
      glow(249,202,268,light,.98);
      rays(251,241,459,27,b?'rgba(5,78,95,.24)':'rgba(10,24,138,.35)',16+n);
      rays(250,250,450,17,'rgba(217,255,255,.15)',304+n);
      dots(4,4,282,296,'rgba(0,31,96,.44)',10);
      C.save();C.translate(500,400);C.rotate(PI);dots(0,0,265,280,'rgba(0,32,115,.4)',9);C.restore();
      C.save();C.translate(249,230);
      for(var i=0;i<52;i++){
        C.rotate(rand()*.56);var v=111+rand()*166;
        poly([v,0,358,2,358,rand()*13],rand()>.42?'rgba(255,255,255,.32)':'rgba(255,255,255,.09)');
      }
      C.restore();
      if(b){
        var paths=[[53,7,99,80,68,67,123,170,74,134,148,259],[451,-6,391,110,440,70,354,224,405,190,333,309],
          [0,272,81,244,56,285,166,224],[493,176,433,205,463,221,377,249]];
        paths.forEach(function(p){
          line(p,'rgba(180,254,51,.72)',11);line(p,'#eeff76',5);line(p,'#fff',2.4);
        });
      }else{
        C.save();C.translate(248,209);
        for(i=0;i<3;i++){
          C.rotate(.44);
          C.beginPath(); C.arc(0,0,167+i*23,-1.34,.4); finish(null,'rgba(255,200,39,.84)',i===0?8:3);
          C.beginPath(); C.arc(0,0,170+i*21,1.35,3.54); finish(null,'rgba(255,212,51,.78)',i===1?10:4);
        }
        C.restore();
      }
      for(i=0;i<55;i++){
        var x=17+rand()*466,y=rand()*360;
        if(i%4===0)star(x,y,5+rand()*8,.24,4,i%3?'#fff':hot,null,0,.24);
        else poly([x,y,x+12,y-11,x+7,y-3],i%2?'#fff':hot);
      }
      box(0,275,500,140,grad(275,140,['rgba(4,15,37,0)','rgba(0,10,39,.6)']));
    },1.35);
  }
  function background(){
    if(!bg)makeBG();
    C.drawImage(bg,0,0,1280,720);
    for(var i=0;i<31;i++){
      var x=i*968%1290,y=590-((now*24+i*127)%586);
      C.save();C.globalAlpha=.4+Math.sin(now*3+i*8)*.26;star(x,y,i%4+2,.28,4,'#b1e6ff');C.restore();
    }
  }
  function streaks(x,y,d,w,fill){
    C.save(); C.translate(x,y); C.scale(d,1);
    poly([0,-3,w,-2,w*.23,4,0,4],fill);
    poly([10,8,w*.67,9,13,12],fill); poly([7,-12,w*.7,-11,11,-8],fill); C.restore();
  }
  function logo(){
    C.save();C.translate(116,66);C.rotate(-.07);
    poly([-72,-25,67,-29,52,14,-4,40,-62,21],'#0953a0','#040922',6);
    icon('bolt',-49,-1,70,'#ffb010',ink);
    title('УДАР',9,-13,28,false);title('СТИХИЙ',2,14,29,true);
    C.restore();
  }
  function roundButton(key,type,x,y,r){
    var over=area(key,x-r-3,y-r-3,2*r+6,2*r+6);
    ring(x,y+3,r,'#02091f',ink,3); ring(x,y,r,over?'#144d95':'rgba(8,29,75,.9)',over?accent:'#679bd8',2);
    icon(type,x,y,r*1.07,over?accent:'#fff');
  }
  function badge(n,x,y,r){
    var col=n?'#ffbf1e':'#c5ff2c';
    C.save();C.translate(x,y);
    poly([0,-r,r*.93,-r*.52,r*.86,r*.56,0,r,-r*.89,r*.52,-r*.9,-r*.55],n?'#142e80':'#004459',col,3);
    icon(n?'sun':'bolt',0,0,1.5*r,col);C.restore();
  }
  function card(n,cx,selected){
    var y=343,t=now,hover=area('hero'+n,cx-222,129,444,432);
    var is0=n===0,bright=selected?'#ffe22b':hover?'#e1faff':'#6db7ff';
    C.save();C.translate(cx,y);C.scale(selected?1:.963,selected?1:.963);
    var frame=[-196,-190,213,-190,230,-172,200,187,178,209,-211,209,-230,190,-213,-173];
    if(selected){
      C.save();C.shadowColor='#ffbe19';C.shadowBlur=27;poly(frame,'#ffda15','#ffb520',10);C.restore();
    }
    C.save();C.translate(0,8); poly(frame,ink,ink,13);C.restore();
    poly(frame,ink,ink,17);
    poly(frame,ink,bright,selected?11:5);
    C.save();poly(frame);C.clip();
    if(!cards[n])makeCard(n);
    C.drawImage(cards[n],-250,-197,500,440);
    poly(frame,null,is0?'#006569':'#103583',5);
    C.restore();
    // Portraits break the upper edge of the panel like a comic-book cover.
    C.save();
    poly([-197,-188,-122,-188,-110,-243,127,-243,135,-188,211,-188,227,-170,198,182,-222,185,-227,173,-211,-171]);C.clip();
    if(!is0)C.scale(-1,1);
    var w=is0?464:481,x=is0?-229:-242;
    var top=(is0?-235:-241)+Math.sin(t*2.15+n)*2;
    C.drawImage(A['hero'+n],x,top,w,w*1.5);
    C.restore();
    if(!selected){
      C.save();poly(frame);C.clip();box(-240,-196,480,415,'rgba(6,23,88,.13)');C.restore();
    }
    var stripe=is0?'#35f4ca':'#58bfff';
    poly([-222,117,205,103,198,186,177,206,-209,206,-227,188],grad(105,107,is0?['#074458','#032338','#051630']:['#133875','#0a2258','#051536']));
    poly([-222,115,205,101,204,107,-222,121],stripe);
    poly([-222,119,35,111,-223,125],'#fff');
    for(var i=0;i<3;i++){
      var z=138+i*17;
      poly([z,123,z+10,123,z-33,197,z-43,197],is0?'rgba(10,220,192,.15)':'rgba(40,132,255,.23)');
    }
    badge(n,-153,161,33);
    label(Storm.heroes[n].name.toUpperCase(),-99,145,38,'#fff','left',true,4,262);
    label(Storm.heroes[n].power,-99,181,20,is0?'#5cffe2':'#ffda59','left',false,null,255);
    if(selected){
      ring(-179,-153,28,ink,ink,4);ring(-179,-154,26,grad(-180,52,['#fff37c','#ffda1c','#ffae09']),'#fff47d',2);
      icon('check',-179,-154,32,ink);
      var v=(t*.22)%1;
      star(-188+v*379,-190,10+Math.sin(t*4)*4,.19,4,'#fff',null,0,.14);
    }
    C.restore();
  }
  function navArrow(d,x,y){
    var hot=area(d<0?'left':'right',x-39,y-62,78,124);
    C.save(); C.translate(x+d*Math.sin(now*3)*3,y);C.scale(d,1);
    icon('chev',-10,3,56,'#2759ae',ink);
    icon('chev',-3,0,55,hot?accent:'#fff',ink);C.restore();
  }
  function bigButton(key,x,y,w,text,selected,ok){
    var hot=area(key,x-w/2-5,y-35,w+10,75), focus=selected||hot;
    C.save();C.translate(x,y);C.transform(1,0,-.16,1,0,0);
    var p=[-w/2,-21,-w/2+12,-33,w/2,-33,w/2,19,w/2-14,33,-w/2,33];
    C.save();C.translate(0,6);poly(p,focus?'#c75403':'#0d2759',ink,8);C.restore();
    poly(p,focus?grad(-35,70,hot?['#fffbd1','#ffe555','#ffc321']:['#fff16a','#ffda26','#ffad0f']):'#113263',ink,5);
    poly([-w/2+6,-21,-w/2+14,-29,w/2-5,-29,w/2-5,-24],focus?'#fffad1':'#407caa');
    C.restore();
    var col=focus?ink:'#fff';
    if(ok){
      rounded(x-w/2+20,y-16,52,33,8,null,col,2.5);
      label('OK',x-w/2+46,y,21,col);
    }
    label(text,x+(ok?13:0),y,ok?33:26,col,'center',true,null,w-(ok?139:52));
    if(ok){
      icon('chev',x+w/2-53,y,25,col); icon('chev',x+w/2-39,y,25,col);
    }
  }
  function underButton(id,type,x,y,name,focus){
    var on=area(id,x-112,y-28,224,56)||focus;
    if(on)rounded(x-109,y-24,218,49,12,'#10326d',accent,2);
    var color=on?accent:'#d2e8ff';
    icon(type,x-79,y,30,color);label(name,x-54,y,20,color,'left');
  }
  function select(){
    background(); logo();
    roundButton('sound',a.sound?'sound':'mute',1138,62,26);
    roundButton('full',document.fullscreenElement?'exit':'full',1206,62,26);
    streaks(342,67,-1,86,'#49cbff');streaks(936,67,1,86,'#49cbff');
    title('ВЫБЕРИ',501,69,60,false);title('ГЕРОЯ',793,69,60,true);
    card(0,395,a.hero===0);card(1,885,a.hero===1);
    navArrow(-1,79,342);navArrow(1,1201,342);
    streaks(449,631,-1,94,'#ffbd16');streaks(830,631,1,94,'#ffbd16');
    bigButton('start',640,631,342,a.level?'УРОВЕНЬ '+(a.level+1):'В БОЙ!',a.focus===0,true);
    underButton('map','map',180,634,'Карта уровней',a.focus===1);
    underButton('help','pad',1105,634,'Как играть',a.focus===2);
  }
  function map(){
    background();
    roundButton('home','back',70,63,26);
    title('КАРТА УРОВНЕЙ',640,58,46,false);
    if(a.best){icon('trophy',1036,60,25,accent);label('Рекорд '+a.best,1062,60,18,'#fff','left',false,null,170);}
    var i;
    for(i=0;i<10;i++){
      var s=Storm.stages[i],col=i%5,row=(i-col)/5;
      var x=172+col*234,y=212+row*240,cw=218,ch=226,permitted=i<=a.open;
      var hi=area('level'+i,x-cw/2,y-ch/2,cw,ch)||i===a.level;
      var edge=hi?accent:permitted?'#57ceff':'#40578c';
      C.save();C.translate(x,y);if(hi)C.scale(1.035,1.035);
      plate(-cw/2,-ch/2,cw,ch,'#091734',edge,hi?4.5:2.5,16);
      C.save();plate(-cw/2+5,-ch/2+5,cw-10,ch-10,null,null,0,12);C.clip();
      box(-110,-115,220,160,'#0c2552');
      C.save();C.beginPath();C.rect(-110,-115,220,162);C.clip();
      world(i,-318-(i%3)*26,-115,690,164);
      C.restore();
      box(-110,-115,220,162,'rgba(5,15,48,.34)');
      var img=A['boss'+s.rig],bw=i%5===3?92:84,bh=bw*img.height/img.width;
      C.drawImage(img,6-bw/2,44-bh,bw,bh);
      if(!permitted)box(-110,-115,220,162,'rgba(6,11,38,.52)');
      plate(-110,46,220,72,'#091734');box(-110,46,220,2.5,edge);
      label(s.name,0,65,15,'#fff','center',false,null,198);
      label(s.boss,0,90,14,permitted?s.color:'#96adce','center',true,null,194);
      ring(-84,-88,19,hi?accent:ink,edge,2);label(i+1,-84,-88,20,hi?ink:'#fff','center',true);
      if(!permitted){ring(84,-88,18,ink);icon('lock',84,-88,20,'#d7eaff');}
      if(a.completed>i){ring(84,-88,18,'#17eca6',ink,3);icon('check',84,-88,22,ink);}
      C.restore();
      C.restore();
    }
    var ok=a.level<=a.open;
    label(ok?'Уровень '+(a.level+1)+': '+Storm.stages[a.level].name+'   •   Герой: '+Storm.heroes[a.hero].name:
      'Пройди предыдущий уровень, чтобы открыть «'+Storm.stages[a.level].name+'»',
      640,590,ok?20:19,ok?'#ccf6ff':'#ffce72',null,false,null,1120);
    bigButton(ok?'start':'home',640,650,350,ok?'В БОЙ!':'К ГЕРОЯМ',true,true);
  }
  function keycap(x,y,txt,w){
    rounded(x,y-17,w,35,7,'#102b5d','#65bef4',2);
    if(['up','down','right','left'].indexOf(txt)>=0)icon(txt,x+w*.5,y,24);
    else label(txt,x+w*.5,y,18,'#fff','center',false,null,w-9);
  }
  function help(){
    background();roundButton('return','back',70,62,26);
    title('КАК ИГРАТЬ',640,67,54,false);
    plate(152,126,976,430,'rgba(4,17,50,.96)','#3a87c9',3,29);
    var rows=[
      [['left','right'],'Иди вперёд: 10 уровней, в конце каждого — босс.'],
      [['up'],'Перепрыгивай преграды и монетные дуги. В воздухе OK бьёт ногой.'],
      [['down'],'Присядь и держи блок. Высокие лучи пролетят мимо.'],
      [['OK','Enter'],'Удар. Удерживай для серии. Пробел тоже работает.'],
      [['X','C'],'X — удар ногой. C — суперудар при полном заряде.'],
      [['0','Esc'],'Пауза. Монеты дают очки и заряд суперудара.']
    ];
    rows.forEach(function(row,i){
      var y=166+i*50;
      if(row[0].length===2){
        keycap(190,y,row[0][0],56);keycap(258,y,row[0][1],75);
      }else keycap(221,y,row[0][0],80);
      label(row[1],366,y,20,'#f3f9ff','left',false,null,726);
    });
    line([185,462,1090,462],'#335695',2);
    icon('heart',224,490,26,'#48f5c8');
    label('Аптечек на карте всего 4 — выпадают из случайных врагов.',256,490,20,'#64ffd0','left');
    icon('bolt',224,526,27,accent);
    label('Монеты дают очки и заряд. Полный заряд + OK — суперудар!',256,526,20,accent,'left');
    bigButton('return',640,623,365,'ПОНЯТНО',true,true);
  }
  function meter(x,y,w,h,percent,cols){
    rounded(x-2,y-2,w+4,h+4,h*.3,'#00112c','#486f9b',2);
    if(percent>0)rounded(x,y,Math.max(3,w*percent),h,h*.22,grad(y,h,cols));
    for(var i=1;i<10;i++)box(x+i*w*.1,y,2,h,'rgba(1,24,54,.36)');
  }
  function score(g){
    plate(933,23,184,76,'rgba(4,17,49,.92)','#416ca9',2);
    icon('trophy',963,47,25,accent);label(g.score,1089,47,28,'#fff','right',true,null,104);
    label('РЕКОРД',952,81,14,'#99c9fc','left');label(Math.max(g.score,a.best),1093,80,17,accent,'right');
  }
  function hud(g){
    var p=g.p,h=g.hero,b=g.boss,col=Storm.heroes[h].color;
    plate(56,24,377,80,'rgba(3,15,46,.95)','#3b6ea5',2);
    ring(78,66,47,'#011736',ink,3);ring(78,66,44,null,col,3);face(h,78,66,40);
    label(Storm.heroes[h].name.toUpperCase(),134,44,21,'#fff','left',true);
    label(p.hp+' / '+p.max,412,44,18,'#fff','right');
    meter(145,60,267,14,p.hp/p.max,['#ffac80','#ff5052','#ea2442']);
    meter(145,84,267,9,p.power/100,['#abffde','#2fecbd','#12caaa']);
    icon('heart',131,67,15,'#ff6875');icon('bolt',131,88,17,'#43ffde');
    plate(462,19,354,79,'rgba(4,17,49,.9)','#416ca9',2,16);
    label('УРОВЕНЬ  '+(g.level+1)+' / 10',639,39,16,'#6fedff','center',true);
    label(g.def.name,639,68,25,'#fff','center',false,null,320);
    plate(822,22,102,46,'rgba(4,17,49,.92)','#b9881e',2,10);
    icon('coin',845,45,23,'#ffcf24');label(g.coinsTaken,864,46,20,'#ffe46b','left',false,null,54);
    if(!b){
      var s0=Storm.stops[0],s3=Storm.stops[3],progress=clamp((p.x-s0)/(s3-s0),0,1);
      rounded(479,93,319,9,4,ink,'#4876a6',2);
      rounded(480,95,Math.max(2,315*progress),5,3,'#66edff');
      for(var i=0;i<4;i++){
        var x=485+306*((Storm.stops[i]-s0)/(s3-s0));
        ring(x,97,7,i<=g.wave?'#5fffd7':'#293e67',ink,3);
      }
      icon('flag',808,95,19,accent);
    }else{
      plate(428,109,424,54,'rgba(8,14,44,.95)','#b35084',2);
      label('БОСС   '+g.def.boss.toUpperCase(),447,126,17,'#ffafcc','left',true,null,279);
      label(b.hp+' / '+b.max,831,126,16,'#fff','right');
      meter(447,141,385,10,b.hp/b.max,['#ff878d','#ff3557','#e42962']);
    }
    score(g);
    roundButton('sound',a.sound?'sound':'mute',1156,58,25);
    roundButton('pause','pause',1221,58,25);
    if(g.combo>1&&g.comboTime>0) {
      C.save();C.translate(189,153);C.rotate(-.06);
      title('КОМБО ×'+g.combo,0,0,32+Math.max(0,g.comboTime-1.42)*25,true);C.restore();
    }
    if(!g.locked){
      var offset=Math.sin(g.t*6)*6;
      title('ВПЕРЁД!',1027+offset,216,31,true);icon('chev',1136+offset,215,41,accent,ink);icon('chev',1159+offset,215,41,accent,ink);
    }
    if(g.specialTime>.08){
      title(Storm.heroes[h].power.toUpperCase(),640,225,47,true);
    }else if(b&&b.hp&&b.act==='warn'){
      var jump=b.move==='low'||b.move==='quake',soon=b.duration-b.age<.52;
      var hint=jump&&!soon?'ГОТОВЬСЯ К ПРЫЖКУ':Storm.warnings[b.move];
      plate(419,177,442,56,soon?'#c01833':'#821539',ink,4);
      label(hint,soon||!jump?617:640,201,27,accent,'center',true,3,363);
      if(soon||!jump)icon(jump?'up':'down',810,201,29,'#fff');
      box(442,222,394,5,ink); box(442,222,394*clamp(b.age/b.duration,0,1),5,accent);
    }else if(g.intro>0&&g.locked){
      C.save();C.globalAlpha=clamp(g.intro*3,0,1);
      if(b)title('БОСС НА АРЕНЕ',640,218,38,true);
      else{
        plate(425,148,430,48,'rgba(1,14,43,.86)','#5581c1',2,13);
        label('Победи врагов и доберись до босса',640,172,20,'#fff');
      }
      C.restore();
    }
    controls(g);
  }
  function control(id,x,w,text,style){
    var hover=area(id,x,641,w,67),pressed=a.key[id];
    var colorset=style===1?['#fff06c','#ffaf16','#feeb46']:style===2?['#f54d58','#ab2545','#ff9098']:
        style===3?['#21cfac','#087567','#5bffe3']:['#223f71','#0d2046','#496faa'];
    var y=pressed?654:649,c=style===1?ink:'#fff';
    rounded(x,y+4,w,51,11,'#02091d');
    rounded(x,y,w,51,11,grad(y,51,colorset.slice(0,2)),hover?'#fff':colorset[2],2);
    if(!text)icon(id,x+w/2,y+25,32,c);
    else{
      if(id==='up'||id==='down')icon(id,x+23,y+25,24,c);
      if(id==='super')icon('bolt',x+23,y+25,25,c);
      if(id==='ok'){
        rounded(x+13,y+11,41,28,6,null,c,2);label('OK',x+33,y+25,17,c);
      }
      label(text,x+w*.5+(id==='ok'?22:id==='kick'?0:13),y+25,20,c,'center',false,null,w-20);
    }
  }
  function controls(g){
    box(0,630,1280,90,grad(630,90,['#0d2042','#060e29']));box(0,630,1280,3,'#305184');
    control('left',29,68,'');control('right',108,68,'');control('up',190,137,'Прыжок');control('down',339,117,'Блок');
    var ready=g.p.power>=100;
    label(ready?'Суперудар готов!':'Держи OK для серии',611,675,19,ready?accent:'#bedaee');
    control('ok',768,152,'Удар',1);control('kick',933,133,'Нога',2);control('super',1079,170,ready?'Супер!':'Супер '+g.p.power+'%',3);
  }
  function options(){
    if(a.page==='pause')return [['resume','Продолжить'],['help','Как играть'],['sound',a.sound?'Выключить звук':'Включить звук'],['home','Сменить героя']];
    var g=a.run;
    if(g.result==='lost')return [['retry','Ещё раз'],['home','Сменить героя']];
    if(g.level===9)return [['home','К героям'],['map','Карта уровней']];
    return [['next','Следующий уровень'],['home','Сменить героя']];
  }
  function modal(g){
    box(0,0,1280,720,'rgba(2,7,25,.75)');
    var pause=a.page==='pause',lost=g.result==='lost',last=g.level===9;
    var head=pause?'ПАУЗА':lost?'ПОПРОБУЙ ЕЩЁ!':last?'ПОБЕДА!':'УРОВЕНЬ ПРОЙДЕН!';
    if(!pause&&!lost){
      var rand=seedRand(300+g.level);
      for(var j=0;j<(last?100:43);j++){
        var x=rand()*1280, y=(rand()*880+now*(67+rand()*120))%880-95;
        C.save();C.translate(x,y);C.rotate(x+now*3);
        box(-6,-3,14,5,['#57fff1','#ffe820','#ff6939','#df68ff','#7ebdff'][j%5]);C.restore();
      }
    }
    var opt=options(),h=pause?512:450,y=(720-h)*.5;
    plate(318,y,644,h,grad(y,h,['#143770','#09153c','#060e26']),pause?'#6599eb':lost?'#fc5d76':accent,4,34);
    title(head,640,y+65,46,!pause&&!lost,580);
    if(pause){
      label('Уровень '+(g.level+1)+'   /   '+g.def.name,640,y+126,22,'#acdeff');
    }else{
      label(lost?'Вернись в бой с полным здоровьем':last?Storm.heroes[g.hero].name+' победил всех 10 боссов!':g.def.boss+' побеждён!',640,y+128,last?22:24,'#c6ebff');
      icon('trophy',519,y+188,34,accent);label('СЧЁТ   '+g.score,664,y+188,30,'#fff','center',true);
      icon('coin',535,y+228,25,'#ffcf24');
      label('Монеты:  '+g.coinsTaken+' / '+g.totalCoins+'     Аптечек выпало:  '+g.medkitsSpawned,556,y+228,18,'#ffe38a','left',false,null,470);
    }
    if(!pause&&!lost&&last){
      glow(160,419,247,Storm.heroes[g.hero].color,.55);
      C.drawImage(A['hero'+g.hero],-8,161,339,508);
      glow(1110,407,238,accent,.54);
      star(1114,400,139,.78,15,'#fe8c0c',ink,6,now*.12);
      ring(1114,400,106,'#ffec62',ink,6);ring(1114,400,91,'#152e68',ink,4);icon('trophy',1114,400,133,accent);
      for(var s=0;s<5;s++)star(1028+s*43,260+Math.abs(s-2)*12,22,.55,5,accent,ink,3,-PI/2);
    }
    opt.forEach(function(o,i){
      bigButton(o[0],640,y+(pause?201:292)+i*78,426,o[1],a.focus===i,false);
    });
  }
  function draw(state){
    a=state;now=state.time;areas=[];
    if(a.page==='select')select();
    else if(a.page==='help')help();
    else if(a.page==='map')map();
    else{
      var g=a.run;
      box(0,0,1280,720,'#070d26');Arena.draw(g);hud(g);
      if(a.page!=='play'){areas=[];modal(g);}
    }
  }
  return {draw:draw,over:over,options:options};
})();
