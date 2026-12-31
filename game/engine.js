'use strict';
// A single coordinate system, independent of resolution. X runs along the level,
// height is measured up from the ground. All timers are in seconds.
var Storm = (function () {
  var heroes = [
    { name:'Рамазан', power:'Удар молнии', color:'#40ffde', hp:115, rate:1, hit:13 },
    { name:'Сулейман', power:'Солнечный удар', color:'#ffce39', hp:130, rate:1.10, hit:15 }
  ];
  // 10 stages. rig picks the boss artwork (0..4), worldImg/sy pick the background strip,
  // pal selects the level palette, obs selects the obstacle skin.
  var stages = [
    { name:'Ночной порт', boss:'Крушитель', file:'cc10109f-bcbc-4903-9c15-7d2327c83998', rig:0,
      worldImg:'worlds', sy:1, pal:0, obs:'crate', hp:265, scale:1,
      waves:[[0,1],[1,0],[0,1,2]], moves:['rush','high','rush'], color:'#ffac35' },
    { name:'Затерянный храм', boss:'Крокозавр', file:'4110d5ab-bb91-41c4-807a-77fa1c8023a2', rig:1,
      worldImg:'worlds', sy:419, pal:1, obs:'stone', hp:325, scale:1,
      waves:[[1,0],[1,1],[2,0,1]], moves:['quake','rush','quake'], color:'#89f547' },
    { name:'Подводный город', boss:'Октопус', file:'fc5c9d05-32ea-4b00-b44b-054f677ffa4c', rig:2,
      worldImg:'worlds', sy:837, pal:2, obs:'pipe', hp:385, scale:1,
      waves:[[0,1],[1,2],[0,1,1]], moves:['high','low','high','quake'], color:'#ff67cd' },
    { name:'Огненная крепость', boss:'Дракон Теней', file:'3bedb6d8-a170-43ec-bbef-7f241696a25b', rig:3,
      worldImg:'space', sy:1, pal:3, obs:'rock', hp:445, scale:1,
      waves:[[2,1],[1,0,1],[2,0,2]], moves:['low','high','rush','quake'], color:'#ff6842' },
    { name:'Космическая база', boss:'Звёздный Страж', file:'b067a653-01ba-4877-8e66-82fa2b9b267e', rig:4,
      worldImg:'space', sy:419, pal:4, obs:'barrier', hp:505, scale:1,
      waves:[[2,1,0],[1,2,1],[2,1,2]], moves:['high','rush','low','quake'], color:'#bb84ff' },
    { name:'Неоновый мегаполис', boss:'Кибер-Крушитель', file:'cc10109f-bcbc-4903-9c15-7d2327c83998', rig:0,
      worldImg:'space', sy:837, pal:5, obs:'barrier', hp:565, scale:1.09,
      waves:[[1,2,0],[0,2,1],[2,2,1]], moves:['rush','quake','high','low'], color:'#3cf2ff' },
    { name:'Джунгли Хаоса', boss:'Крокозавр Прайм', file:'4110d5ab-bb91-41c4-807a-77fa1c8023a2', rig:1,
      worldImg:'worlds', sy:419, pal:6, obs:'stone', hp:635, scale:1.11,
      waves:[[1,1,0],[2,1,2],[1,0,2]], moves:['quake','low','rush','quake'], color:'#c4ff3d' },
    { name:'Лавовое ядро', boss:'Дракон Магмы', file:'3bedb6d8-a170-43ec-bbef-7f241696a25b', rig:3,
      worldImg:'space', sy:1, pal:7, obs:'rock', hp:680, scale:1.12,
      waves:[[2,0,2],[1,2,0],[2,2,1]], moves:['low','rush','quake','high'], color:'#ff552e' },
    { name:'Глубокая бездна', boss:'Левиафан Октопус', file:'fc5c9d05-32ea-4b00-b44b-054f677ffa4c', rig:2,
      worldImg:'worlds', sy:837, pal:8, obs:'pipe', hp:725, scale:1.13,
      waves:[[0,2,1],[1,1,2],[2,0,1]], moves:['high','low','quake','rush'], color:'#59d6ff' },
    { name:'Цитадель Хаоса', boss:'Звёздный Император', file:'b067a653-01ba-4877-8e66-82fa2b9b267e', rig:4,
      worldImg:'space', sy:419, pal:9, obs:'barrier', hp:800, scale:1.15,
      waves:[[2,1,2],[1,0,2,1],[2,2,0]], moves:['high','quake','low','rush'], color:'#d67bff' }
  ];
  // Four wave stops spaced ~2140 units apart: corridors are ~1200 units long, twice the old map.
  var stops = [240, 2380, 4520, 6660];
  var MEDKIT_COUNT = 4;
  var warnings = {rush:'РЫВОК!   БЛОК', high:'ЛУЧ!   ПРИСЯДЬ', quake:'ВОЛНА!   ПРЫГАЙ', low:'ОГОНЬ!   ПРЫГАЙ'};
  var limit = function (v,lo,hi) { return Math.min(hi,Math.max(lo,v)); };

  function unit(x,hp) {
    return { x:x,hp:hp,max:hp,z:0,vz:0,dx:0,dir:1,step:0,motion:0,hurt:0,stun:0,
             push:0,dead:0,act:'idle',age:0,duration:1,hit:false };
  }

  // Height of solid obstacle top supporting a fighter whose feet were at prevZ.
  function groundHeight(list,x,prevZ,r){
    var h=0;
    for(var i=0;i<list.length;i++){
      var ob=list[i];
      if(Math.abs(x-ob.x)<ob.w*.5+r*.35&&prevZ>=ob.h-24&&ob.h>h)h=ob.h;
    }
    return h;
  }
  function resolveObstacles(list,o,oldX,r){
    for(var i=0;i<list.length;i++){
      var ob=list[i];
      if(o.z>=ob.h-10)continue;
      var half=ob.w*.5+r,dx=o.x-ob.x;
      if(Math.abs(dx)<half){
        if(oldX<=ob.x-half*.5)o.x=ob.x-half;
        else if(oldX>=ob.x+half*.5)o.x=ob.x+half;
        else o.x=dx<0?ob.x-half:ob.x+half;
        o.push=0;
      }
    }
  }
  function obstacleAhead(list,x,z,dir,reach){
    for(var i=0;i<list.length;i++){
      var ob=list[i];
      if(z>=ob.h-12)continue;
      var edge=ob.x-dir*(ob.w*.5);
      var gap=(edge-x)*dir;
      if(gap>-ob.w*.5&&gap<reach)return ob;
    }
    return null;
  }

  function Run(index,level,score,play) {
    this.hero=index; this.level=level; this.def=stages[level];
    this.sound=play || function(){};
    this.base=score||0; this.score=this.base;
    this.t=0; this.camera=0; this.wave=-1; this.locked=false;
    this.fx=[]; this.shots=[]; this.enemies=[]; this.items=[];
    this.coins=[]; this.coinsTaken=0; this.obstacles=[];
    this.combo=0; this.chain=0; this.comboTime=0;
    this.freeze=0; this.shake=0; this.intro=1.35;
    this.result=''; this.ending=0; this.win=false;
    this.buffer=''; this.bufferTime=0; this.blockTime=0; this.stepTime=0; this.stepDir=0;
    this.boss=null; this.specialTime=0; this.kills=0; this.medkitsSpawned=0;

    // Exactly 4 random minions across the whole level carry a medkit.
    var minionTotal=0,w,i;
    for(w=0;w<this.def.waves.length;w++)minionTotal+=this.def.waves[w].length;
    var pool=[];
    for(i=0;i<minionTotal;i++)pool.push(i);
    for(i=pool.length-1;i>0;i--){
      var j=Math.floor(Math.random()*(i+1)),tmp=pool[i];pool[i]=pool[j];pool[j]=tmp;
    }
    this.dropSet={};
    for(i=0;i<Math.min(MEDKIT_COUNT,minionTotal);i++)this.dropSet[pool[i]]=true;
    this.minionSeq=0;

    this.buildMap();
    var p=this.p=unit(248,heroes[index].hp);
    p.power=0; p.safe=0; p.block=false; p.crouch=0; p.grace=0;
    this.spawn();
  }

  var R=Run.prototype;

  R.buildMap=function(){
    var obsStyles=['crate','barrel'],w,i;
    for(w=0;w<3;w++){
      var a0=stops[w]+1045, a1=stops[w+1]-115, span=a1-a0;
      // Two jump-over obstacles per corridor with landing space between them.
      var fracs=[0.28+Math.random()*.06, 0.68+Math.random()*.06];
      for(i=0;i<2;i++){
        var ox=Math.round(a0+span*fracs[i]);
        var oh=62+Math.floor(Math.random()*28);
        var ow=78+Math.floor(Math.random()*22);
        var type=i===0?(w%2===0?'crate':'barrier'):(w%2===0?'barrel':'crate');
        this.obstacles.push({x:ox,w:ow,h:oh,kind:type,skin:this.def.obs,seed:Math.floor(Math.random()*999)});
        // Arc of 5 coins over each obstacle.
        for(var c=0;c<5;c++){
          var dx=(c-2)*54;
          var cz=oh+50+(2-Math.abs(c-2))*11;
          this.coins.push({x:ox+dx,z:cz});
        }
      }
      // Coin line on the ground in the middle of the corridor and before the first obstacle.
      var midX=(this.obstacles[this.obstacles.length-2].x+this.obstacles[this.obstacles.length-1].x)/2;
      for(i=-1;i<=2;i++)this.coins.push({x:Math.round(midX+i*50-12),z:44});
      for(i=0;i<3;i++)this.coins.push({x:Math.round(a0+45+i*52),z:44});
    }
    this.totalCoins=this.coins.length;
  };

  R.spawn=function () {
    this.wave++;
    this.locked=true;
    var boss=this.wave===3, origin=stops[this.wave], list=boss?[3]:this.def.waves[this.wave];
    for(var i=0;i<list.length;i++){
      var type=list[i];
      var hp=boss ? this.def.hp : [44,38,74][type]+this.level*4+(type===2?this.level*2:0);
      var n=list.length;
      var ex=boss?origin+640:origin+(n===1?580:360+i*(480/(n-1)));
      var e=unit(ex,hp);
      e.dir=-1; e.kind=type; e.boss=boss; e.wave=this.wave;
      e.speed=boss?148+this.level*7:[168,212,126][type]+this.level*4;
      e.wait=0.3+i*0.25; e.step=i+this.wave; e.turn=0;
      e.ready=1.25; e.phase=0; e.armor=0;
      e.jumpCd=0.8+Math.random()*1.6+i*0.3;
      e.dodgeCd=1.4+i*0.35;
      e.shotCd=2.4+Math.random()*1.4;
      e.guardCd=1.6+Math.random()*1.5;
      e.backSpeed=0; e.airDir=0; e.airSpeed=0; e.pounce=false; e.castMode=''; e.scale=1;
      e.medDrop=false;
      if(boss) {
        this.boss=e; this.intro=1.45; this.sound('boss');
        e.ready=1.75; e.scale=this.def.scale||1;
      }else{
        var seq=this.minionSeq++;
        if(this.dropSet[seq])e.medDrop=true;
      }
      this.enemies.push(e);
    }
  };

  R.effect=function(type,x,z,life,color,label,dx,dz,size){
    this.fx.push({type:type,x:x,z:z,life:life,left:life,color:color,label:label||'',
                  dx:dx||0,dz:dz||0,size:size||1,angle:Math.random()*6.28});
  };
  R.burst=function(x,z,col,n,f){
    this.effect('flash',x,z,.21,col,'',0,0,f||1);
    for(var i=0;i<n;i++){
      var a=Math.random()*6.28, speed=85+Math.random()*370;
      this.effect('spark',x,z,.18+Math.random()*.23,i%3===0?'#fff':col,'',
                   Math.cos(a)*speed,Math.sin(a)*speed,.45+Math.random());
    }
  };
  R.press=function(key){
    if(this.ending||this.result) return;
    if(key==='down') this.blockTime=.32;
    if(key==='left'||key==='right'){this.stepDir=key==='right'?1:-1;this.stepTime=.115;}
    if(key==='up'||key==='ok'||key==='kick'||key==='super') {
      this.buffer=key; this.bufferTime=.26;
    }
  };
  R.act=function(o,act,duration){
    o.act=act; o.duration=duration; o.age=0; o.hit=false;
  };
  R.scoreUp=function(n){this.score+=n;};
  R.end=function(win){
    this.win=win; this.ending=win?1.35:1; this.shots=[];
    if(win) this.scoreUp(300+this.level*150+this.p.hp*3+this.coinsTaken*5);
    this.sound(win?'win':'loss');
  };
  R.hurtHero=function(amount,dir,move){
    var p=this.p;
    if(p.safe>0||this.ending||p.hp<=0) return;
    if((move==='high'&&p.block)||((move==='quake'||move==='low')&&p.z>56)||
       (move==='rush'&&p.z>111)||(!move&&p.z>125)) return;
    var guarded=p.block && move!=='quake' && move!=='low';
    if(guarded){
      this.burst(p.x+58*p.dir,110,'#56f6ff',5,.7);
      this.effect('text',p.x,178,.48,'#83ffff','БЛОК',0,55,.8);
      p.push=dir*84; p.safe=.28; p.power=Math.min(100,p.power+7); this.sound('block');
      return;
    }
    p.hp=Math.max(0,p.hp-amount); p.hurt=.27; p.safe=.82; p.stun=.22;
    p.push=dir*(move?390:205); p.power=Math.min(100,p.power+9);
    this.act(p,'idle',1); this.combo=0; this.chain=0; this.shake=6;
    this.burst(p.x-dir*34,p.z+130,'#ff6941',8);
    this.effect('text',p.x,p.z+238,.65,'#ff7358','−'+amount,0,95);
    this.sound('hurt');
    if(!p.hp){p.dead=.01; this.end(false);}
  };
  R.damage=function(e,n,skill,heavy){
    if(!e.hp||this.ending) return;
    var p=this.p,dir=e.x>p.x?1:-1;
    var guarded=e.act==='guard'&&!skill&&((p.x-e.x)*e.dir>-30);
    if(guarded){
      n=Math.max(3,Math.round(n*(heavy?.45:.25)));
      this.burst(e.x+dir*52,108,'#7fd8ff',5,.65);
      if(heavy&&Math.random()<.45){e.stun=.38;this.act(e,'idle',1);}
    }
    var dealt=Math.min(n,e.hp);
    e.hp=Math.max(0,e.hp-n); e.hurt=.16;
    this.combo++; this.comboTime=1.65;
    this.scoreUp(dealt+Math.min(this.combo,15)*2);
    if(!skill) p.power=limit(p.power+(heavy?14:10),0,100);
    var col=skill?heroes[this.hero].color:guarded?'#7fd8ff':heavy?'#ff8b24':'#ffdd43';
    var impact=e.x-dir*(e.boss?80:55);
    this.burst(impact,(e.boss?158:112)+e.z,col,skill?18:8,heavy?1.7:1.12);
    this.effect('text',impact,(e.boss?265:201)+e.z,.52,col,''+n,dir*42,115,heavy?1.3:1);
    this.shake=Math.max(this.shake,skill?10:heavy?5:3);
    this.freeze=Math.max(this.freeze,heavy?.058:.032);
    if(!e.boss){
      e.push=dir*(guarded?30:heavy?490:92);
      if(!guarded&&(e.act!=='strike'||e.kind!==2)&&e.act!=='rush'){
        e.stun=heavy?.38:.145;
        if(e.act==='strike'&&e.age<.22)this.act(e,'idle',1);
      }
    } else if(e.act!=='rush'){
      e.push=dir*(heavy?155:32);
      if(e.act==='idle'&&heavy)e.stun=Math.max(e.stun,.14);
    }
    if(!e.hp){
      e.dead=.001; e.push=dir*(e.boss?340:740); this.kills++;
      var bonus=e.boss?1000:100+e.kind*50;
      this.scoreUp(bonus);
      this.effect('text',e.x,265,.9,'#ffdf31','+'+bonus,0,60,1.22);
      if(e.medDrop){
        e.medDrop=false; this.medkitsSpawned++;
        var mx=e.x,left=stops[this.wave]-130,right=stops[this.wave]+930;
        mx=limit(mx,left,right);
        for(var k=0;k<this.obstacles.length;k++){
          var ob=this.obstacles[k];
          if(Math.abs(mx-ob.x)<ob.w*.5+34)mx=ob.x+(mx<ob.x?-1:1)*(ob.w*.5+36);
        }
        this.items.push({x:mx,z:0});
      }
      if(e.boss) this.end(true);
      this.sound('smash');
    }else if(!skill) this.sound(guarded?'block':heavy?'smash':'hit');
  };
  R.closest=function(){
    var best=null, dist=Infinity;
    for(var i=0;i<this.enemies.length;i++){
      var e=this.enemies[i],d=Math.abs(e.x-this.p.x);
      if(e.hp&&d<dist){best=e;dist=d;}
    }
    return best;
  };
  R.attack=function(what){
    var p=this.p,def=heroes[this.hero],target=this.closest();
    if(target&&Math.abs(target.x-p.x)<410) p.dir=target.x>=p.x?1:-1;
    if(what==='super'&&p.power<100){
      this.effect('text',p.x,264,.6,'#abfcff','ЗАРЯД  '+p.power+'%',0,40,.75);
      return;
    }
    if(p.power>=100 && (what==='super'||(what==='ok'&&target&&Math.abs(target.x-p.x)<410))){
      this.act(p,'super',.62); p.safe=1.04; p.power=0;
      this.specialTime=.82; this.chain=0; this.sound('power'); return;
    }
    var kick=what==='kick'||p.z>6;
    this.chain=(p.grace>0 ? (this.chain+1)%3 : 0);
    var name=kick?'kick':['jab','cross','hook'][this.chain];
    this.act(p,name,(kick?.50:this.chain===2?.41:.29)*def.rate);
    p.grace=p.duration+.36; this.sound('swing');
  };
  R.connect=function(){
    var p=this.p,skill=p.act==='super',kick=p.act==='kick',heavy=skill||kick||p.act==='hook',
        dist=skill?740:kick?239:heavy?211:195,def=heroes[this.hero];
    if(skill){
      this.shots=[];
      if(this.hero===1) p.hp=Math.min(p.max,p.hp+12);
      this.burst(p.x,p.z+145,def.color,26,2.4);
    }
    for(var i=0;i<this.enemies.length;i++){
      var e=this.enemies[i],d=(e.x-p.x)*p.dir;
      if(!e.hp||(!skill&&(d< -32))||Math.abs(d)>dist+(e.boss?44:0)) continue;
      if(!skill){
        var eh=e.boss?238:166;
        if(p.z+(kick?-8:22)>e.z+eh||p.z+(kick?118:148)<e.z)continue;
      }
      if(skill) this.effect(this.hero?'nova':'bolt',e.x,0,.49,def.color);
      this.damage(e,skill?(this.hero?67:82):kick?(p.z>26?31:23):heavy?def.hit+8:def.hit,skill,heavy);
    }
  };

  function decay(o,dt){
    o.stun=Math.max(0,o.stun-dt); o.hurt=Math.max(0,o.hurt-dt);
    o.x+=o.push*dt; o.push*=Math.exp(-dt*8);
    o.age+=dt;
  }

  R.player=function(dt,keys){
    var p=this.p,dir=(keys.right?1:0)-(keys.left?1:0),target=this.closest();
    var oldX=p.x, prevZ=p.z;
    decay(p,dt); p.safe=Math.max(0,p.safe-dt); p.grace-=dt;
    if(!dir&&this.stepTime>0)dir=this.stepDir;
    this.stepTime-=dt; this.blockTime-=dt; this.bufferTime-=dt;
    if(this.bufferTime<=0)this.buffer='';
    if(p.act!=='idle'){
      if(!p.hit&&p.age>=p.duration*.36){ p.hit=true; this.connect(); }
      if(p.age>=p.duration)this.act(p,'idle',1);
    }
    if(this.ending)return;
    var free=p.act==='idle'&&!p.stun;
    if(this.buffer==='up'&&p.z<=groundHeight(this.obstacles,p.x,p.z,26)+1&&Math.abs(p.vz)<1&&!p.stun&&(free||p.hit)){
      this.buffer=''; this.blockTime=0; p.vz=845; p.z+=1;
      this.effect('dust',p.x,p.z,.34,'#c7e9ff'); this.sound('jump');
    }
    var onGround=Math.abs(p.vz)<1&&p.z<=groundHeight(this.obstacles,p.x,prevZ,26)+1;
    p.block=Boolean((keys.down||this.blockTime>0)&&onGround&&!p.stun&&(free||p.hit)&&p.act!=='super');
    if(p.block&&p.act!=='idle')this.act(p,'idle',1);
    p.crouch=limit(p.crouch+(p.block?1:-1)*dt*10,0,1);
    if(p.z>0||p.vz>0){
      p.z+=p.vz*dt-1040*dt*dt; p.vz-=2080*dt;
      var gh=groundHeight(this.obstacles,p.x,prevZ,26);
      if(p.z<=gh){
        p.z=gh;p.vz=0;
        this.effect('dust',p.x,p.z,.25,'#c7e9ff');
      }
    }
    if(free&&!p.block){
      if(dir) p.dir=dir;
      else if(target&&Math.abs(target.x-p.x)<405) p.dir=target.x>=p.x?1:-1;
      var cmd=this.buffer||(keys.kick?'kick':keys.ok?'ok':'');
      if(cmd&&cmd!=='up'){
        this.attack(cmd); this.buffer='';
      }
    }
    var speed=dir*(this.hero?337:356);
    if(p.stun||p.block||p.act==='super')speed=0;
    else if(p.act!=='idle'&&p.z<1){
      speed*=.37;
      if(target&&!dir) {
        var d=(target.x-p.x)*p.dir;
        if(d>160+(target.boss?42:0)&&d<395) speed=p.dir*185;
      }
    }
    p.dx=speed; p.x+=dt*speed;
    p.motion=limit(p.motion+((Math.abs(speed)>40&&onGround&&p.act==='idle')?1:-1)*dt*10,0,1);
    p.step+=dt*Math.abs(speed)*.031;

    // Solid obstacles block horizontal movement until jumped over.
    resolveObstacles(this.obstacles,p,oldX,28);

    for(var i=0;i<this.enemies.length;i++){
      var e=this.enemies[i],gap=e.boss?155*(e.scale||1):118;
      if(!e.hp||e.act==='rush'||Math.abs(p.z-e.z)>95||Math.abs(e.x-p.x)>=gap)continue;
      p.x=e.x+(p.x<=e.x?-gap:gap);
    }
    var left=stops[this.wave]-175, right=this.locked?stops[this.wave]+(this.wave===3?870:940):stops[this.wave+1]+120;
    p.x=limit(p.x,left,right);

    // Medkits: only the 4 dropped per level.
    for(var j=this.items.length-1;j>=0;j--){
      var item=this.items[j];
      if(Math.abs(p.x-item.x)<68&&p.z<125){
        var restore=Math.min(22,p.max-p.hp);
        if(restore) p.hp+=restore;
        else this.scoreUp(90);
        this.burst(item.x,52,'#55ffc2',8,.8);
        this.effect('text',item.x,125,.78,'#64ffd0',restore?'+'+restore+' ЗДОРОВЬЯ':'+'+90,0,90,.8);
        this.sound('item'); this.items.splice(j,1);
      }
    }
    // Coins.
    for(var c=this.coins.length-1;c>=0;c--){
      var coin=this.coins[c];
      var cx=coin.x-p.x, cz=coin.z-(p.z+85);
      if(cx*cx+cz*cz<88*88){
        this.coins.splice(c,1); this.coinsTaken++;
        this.scoreUp(20); p.power=limit(p.power+4,0,100);
        this.burst(coin.x,coin.z,'#ffe14a',4,.55);
        this.effect('text',coin.x,coin.z+34,.42,'#ffe66d','+20',0,70,.62);
        this.sound('coin');
      }
    }
  };

  R.launch=function(e,mode){
    var dir=e.dir;
    if(mode==='rush'){
      this.act(e,'rush',.57); this.sound('swing'); return;
    }
    var count=mode==='high'||(mode==='low'&&this.level%5===3)?2:1;
    for(var i=0;i<count;i++){
      this.shots.push({x:e.x+dir*91,z:mode==='high'?182:39,vx:dir*(mode==='quake'?480:565),
                        life:2.1,kind:mode,delay:i*.21,damage:15+Math.round(this.level*1.3),boss:true});
    }
    this.act(e,'cast',.66); this.sound('blast');
  };

  R.backstep=function(e,speed){
    this.act(e,'back',.32+Math.random()*.08);
    e.backSpeed=speed||390;
    if(e.z===0){e.vz=330;e.z=1;}
    e.dodgeCd=1.5+Math.random()*.8;
    this.effect('dust',e.x,e.z,.25,'#c7e9ff');
  };
  R.enemyJump=function(e,vz,dir,speed,pounce){
    e.vz=vz; e.z=Math.max(1,e.z); e.airDir=dir; e.airSpeed=speed; e.pounce=!!pounce;
    e.jumpCd=(e.kind===1?1.7:3.2)+Math.random()*1.5;
    this.effect('dust',e.x,2,.3,'#c7e9ff');
  };

  R.enemy=function(e,dt){
    var oldX=e.x, prevZ=e.z;
    decay(e,dt);
    e.wait-=dt; e.ready-=dt; e.jumpCd-=dt; e.dodgeCd-=dt; e.shotCd-=dt; e.guardCd-=dt;
    var p=this.p,delta=p.x-e.x,dist=Math.abs(delta),dir=delta<0?-1:1,heavy=e.boss||e.kind===2;
    e.dx=0;

    // Opportunistic dodge: hop back when the hero swings right next to them.
    if(!e.boss&&e.stun<=0&&e.z===0&&e.act!=='back'&&e.act!=='guard'&&e.act!=='cast'&&e.dodgeCd<=0&&dist<235){
      var pSwing=p.act==='jab'||p.act==='cross'||p.act==='hook'||p.act==='kick';
      if(pSwing&&p.age<p.duration*.45&&Math.random()<dt*7.5){
        this.backstep(e,440); return;
      }
    }

    if(!e.stun){
      if(e.act==='warn'){
        if(e.age>=e.duration) this.launch(e,e.move);
      }else if(e.act==='rush'){
        e.dx=e.dir*925;
        if(dist<156*(e.scale||1)&&!e.hit&&Math.abs(p.z-e.z)<112){
          this.hurtHero(16+Math.round(this.level*1.15),e.dir,'rush'); e.hit=true;
        }
        if(e.age>e.duration) this.act(e,'cast',.55);
      }else if(e.act==='cast'){
        if(e.castMode==='low'&&!e.hit&&e.age>.3){
          e.hit=true;
          this.shots.push({x:e.x+e.dir*88,z:36,vx:e.dir*445,life:2.3,kind:'low',
                           delay:0,damage:10+Math.floor(this.level*1.2),small:true});
          this.sound('blast');
        }
        if(e.age>e.duration){ this.act(e,'idle',1); e.wait=.3+Math.random()*.3; e.castMode=''; }
      }else if(e.act==='back'){
        e.dx=-e.dir*e.backSpeed;
        if(e.age>=e.duration){
          this.act(e,'idle',1); e.wait=.16+Math.random()*.3;
          e.dir=p.x>=e.x?1:-1;
          // After hopping back, an acrobat may immediately spring in.
          if(e.kind===1&&e.jumpCd<=0&&Math.abs(p.x-e.x)<340){
            var d=p.x>=e.x?1:-1; e.dir=d;
            this.enemyJump(e,760,d,300,true);
          }
        }
      }else if(e.act==='guard'){
        if(e.age>=e.duration){ this.act(e,'idle',1); e.wait=.25+Math.random()*.35; e.guardCd=2.6+Math.random()*1.6; }
      }else if(e.act==='strike'){
        var reach=e.boss?242*e.scale:e.kind===2?214:e.kind===1?196:202;
        if(!e.hit&&e.age>e.duration*.61) {
          e.hit=true;
          if(dist<reach&&delta*e.dir>-28&&Math.abs(p.z-e.z)<(e.boss?135:112)){
            this.hurtHero((e.boss?12:heavy?10:e.kind===1?8:7)+Math.round(this.level*.55),e.dir,'');
          }
        }
        if(e.age>e.duration){
          this.act(e,'idle',1);
          e.wait=(e.boss?.5:.52+Math.random()*.36)+e.kind*.05;
          // Regular enemies often step back after an attack instead of standing still.
          if(!e.boss&&e.z===0&&Math.random()<(e.kind===0?.58:e.kind===1?.42:.55)){
            // Do not back into an arena wall: jump over the hero or strike instead.
            var backRoom=(e.x-p.x>0?stops[this.wave]+940-e.x:e.x-(stops[this.wave]-175));
            if(backRoom>170)this.backstep(e,360+Math.random()*90);
            else if(e.kind!==2&&e.jumpCd<=0){this.enemyJump(e,740,-dir,280,false);e.dir=-dir;}
          }
        }
      }else{
        // Free / moving state.
        e.dir=dir;
        var inAir=e.z>0||e.vz!==0;
        if(e.boss){
          if(inAir)e.dx=e.airDir*e.airSpeed;
          else if(e.ready<=0&&dist<690){
            e.move=this.def.moves[e.turn++%this.def.moves.length];
            this.act(e,'warn',Math.max(.74,1.16-this.level*.032));
            e.ready=(e.hp<e.max*.5?3.0:3.6)-.05*this.level;
            this.sound('warn');
          }else if(dist>(201*e.scale)){
            e.dx=e.speed*dir;
          }else if(e.wait<=0) this.act(e,'strike',e.boss?.72:.7);
        }else if(inAir){
          e.dx=e.airSpeed*e.airDir;
          // Air dive kick when descending close to the hero.
          if(e.pounce&&!e.hit&&e.vz<120&&dist<105&&Math.abs(p.z-e.z)<100){
            e.hit=true; this.hurtHero(9+Math.floor(this.level*.8),e.airDir,'');
          }
        }else{
          // Grounded regular enemy brain.
          var blockOb=obstacleAhead(this.obstacles,e.x,e.z,dir,72);
          if(blockOb&&e.jumpCd<=0){
            this.enemyJump(e,795,dir,e.speed*1.15,false);
          }else if(e.kind===0){
            // Brawler: closes in, mixes punches, hop-ins and backsteps.
            if(e.jumpCd<=0&&dist>165&&dist<335&&Math.random()<dt*2.4){
              this.enemyJump(e,700,dir,340,true);
            }else if(dist>138){
              e.dx=e.speed*dir;
            }else if(e.wait<=0){
              this.act(e,'strike',.62+Math.random()*.14);
            }
          }else if(e.kind===1){
            // Acrobat: frequent leaps toward or over the hero, fast strikes.
            if(e.jumpCd<=0&&dist<480&&dist>70){
              if(dist<185&&Math.random()<.48){
                // Vault over the hero to attack from behind.
                this.enemyJump(e,790,dir,395,false);
              }else{
                this.enemyJump(e,815,dir,340,true);
              }
            }else if(dist>128){
              e.dx=e.speed*dir*(dist<330?1.15:1);
            }else if(e.wait<=0){
              this.act(e,'strike',.54+Math.random()*.12);
            }
          }else{
            // Tank (kind 2): guards, retreats from close pressure, hop-stomps and fires ground waves.
            if(e.shotCd<=0&&dist>255&&dist<600){
              e.shotCd=3.5+Math.random()*1.5-Math.min(.8,this.level*.07);
              e.castMode='low'; this.act(e,'cast',.62);
            }else if(dist<210&&e.guardCd<=0&&Math.random()<dt*2.4){
              this.act(e,'guard',.62+Math.random()*.3);
            }else if(dist<150&&e.dodgeCd<=0&&Math.random()<dt*1.9){
              this.backstep(e,365);
            }else if(dist<195&&dist>95&&e.jumpCd<=0&&Math.random()<dt*.7){
              this.enemyJump(e,610,dir,230,true);
            }else if(dist>162){
              e.dx=e.speed*dir;
            }else if(e.wait<=0){
              this.act(e,'strike',.84);
            }
          }
        }
      }
    }

    // Apply horizontal motion, jumping over obstacles that block the path.
    if(e.z>0||e.vz!==0){
      if(!e.dx&&e.airSpeed)e.dx=e.airDir*e.airSpeed;
    }else{
      var ghNow=groundHeight(this.obstacles,e.x,e.z,22);
      if(e.z>ghNow){e.z=ghNow;}
      var obAhead=e.dx?obstacleAhead(this.obstacles,e.x,e.z,e.dx>0?1:-1,34):null;
      if(obAhead&&e.stun<=0&&e.act!=='guard'&&e.act!=='cast'){
        e.vz=795;e.z=1;e.airDir=e.dx>0?1:-1;e.airSpeed=Math.abs(e.dx)||220;
      }
    }
    e.x+=e.dx*dt;
    if(e.z>0||e.vz!==0){
      e.z+=e.vz*dt-1050*dt*dt; e.vz-=2100*dt;
      var gh=groundHeight(this.obstacles,e.x,prevZ,22);
      if(e.z<=gh){
        e.z=gh; e.vz=0;
        this.effect('dust',e.x,e.z,.25,'#c7e9ff');
        if(e.pounce){
          e.pounce=false; e.airSpeed=0;
          if(!e.hp){}
          else{
            var pd=p.x-e.x;
            if(Math.abs(pd)<225&&Math.abs(p.z-e.z)<80){
              e.dir=pd>=0?1:-1; this.act(e,'strike',.46); e.stun=0;
            }else{e.airDir=0;}
          }
        }else{
          e.airSpeed=0; e.airDir=0;
        }
      }
    }
    resolveObstacles(this.obstacles,e,oldX,e.boss?40:24);

    var minX=stops[this.wave]-165, maxX=stops[this.wave]+(this.wave===3?860:955);
    if(e.boss){ minX=stops[3]-135; maxX=stops[3]+865; }
    e.x=limit(e.x,minX,maxX);
    e.motion=limit(e.motion+(Math.abs(e.dx)>1&&e.z===0?1:-1)*dt*8,0,1);
    e.step+=dt*e.speed*.058*e.motion;
  };

  R.tick=function(dt,keys){
    if(this.result)return;
    if(this.freeze>0){this.freeze-=dt;return;}
    this.t+=dt;
    this.shake=Math.max(0,this.shake-29*dt); this.intro=Math.max(0,this.intro-dt);
    this.specialTime=Math.max(0,this.specialTime-dt);
    this.comboTime-=dt; if(this.comboTime<0)this.combo=0;
    for(var i=this.fx.length-1;i>=0;i--){
      var f=this.fx[i]; f.left-=dt; f.x+=f.dx*dt; f.z+=f.dz*dt;
      if(f.type==='spark')f.dz-=720*dt;
      if(f.left<=0)this.fx.splice(i,1);
    }
    var p=this.p;
    if(this.ending){
      this.ending=Math.max(0,this.ending-dt);
      if(!this.win)p.dead+=dt;
      if(!this.ending)this.result=this.win?'clear':'lost';
    }else this.player(dt,keys);

    var alive=0;
    for(i=this.enemies.length-1;i>=0;i--){
      var e=this.enemies[i];
      if(e.dead){
        e.dead+=dt; e.x+=e.push*dt; e.push*=Math.exp(-dt*4);
        if(e.dead>.62)this.enemies.splice(i,1);
      }else{
        alive++;
        if(!this.ending) this.enemy(e,dt);
      }
    }

    // Keep fighters from standing inside one another.
    for(i=0;i<this.enemies.length;i++){
      var a=this.enemies[i];
      if(!a.hp)continue;
      for(var j=i+1;j<this.enemies.length;j++){
        var b=this.enemies[j];
        if(!b.hp||Math.abs(a.x-b.x)>151||Math.abs(a.z-b.z)>95)continue;
        if(Math.abs(a.x-p.x)<Math.abs(b.x-p.x))b.x=a.x+(a.x>p.x?151:-151);
        else a.x=b.x+(b.x>p.x?151:-151);
      }
    }
    for(i=0;i<this.shots.length;i++){
      var s=this.shots[i];
      if(s.delay>0){s.delay-=dt;continue;}
      s.x+=s.vx*dt;s.life-=dt;
      if(Math.abs(s.x-p.x)<57){
        this.hurtHero(s.damage,s.vx>0?1:-1,s.kind); s.life=0;
      }
      // Solid obstacles stop low ground waves and projectiles.
      if(s.life>0){
        for(var k=0;k<this.obstacles.length;k++){
          var ob=this.obstacles[k];
          if(Math.abs(s.x-ob.x)<ob.w*.5+12&&s.z+12<ob.h){
            this.burst(s.x,s.z,'#ffbd45',5,.7); s.life=0; break;
          }
        }
      }
      if(s.life<=0)this.shots.splice(i,1);
    }

    if(!alive&&this.locked&&this.wave<3&&!this.ending){
      this.locked=false;
    }
    if(!this.locked&&p.x>=stops[this.wave+1])this.spawn();
    var cam=limit(p.x-416,0,stops[3]-40);
    if(this.locked)cam=Math.min(cam,stops[this.wave]+(this.wave===3?-20:20));
    if(this.boss&&this.boss.hp){
      var mid=(this.boss.x+p.x)/2;
      cam=limit(mid-640,stops[3]-660,stops[3]-40);
    }
    this.camera+=(cam-this.camera)*(1-Math.exp(-dt*9));
  };

  return { Run:Run,heroes:heroes,stages:stages,limit:limit,stops:stops,warnings:warnings,medkits:MEDKIT_COUNT };
})();
