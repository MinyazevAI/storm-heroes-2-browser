'use strict';
(function(){
  var storeKey='storm-heroes:2',save={};
  try { save=JSON.parse(localStorage.getItem(storeKey)||'{}')||{}; }catch(ignore){}
  var a={page:'select',hero:0,focus:0,time:0,hover:'',key:{},run:null,
         sound:save.sound!==false,completed:clamp(save.completed|0,0,10),best:Math.max(0,save.best|0)};
  a.open=Math.min(9,a.completed);a.level=a.completed===10?0:a.open;
  var dialogFrom='',pressed={},touches={},ready=false,lastFrame=0,timeBank=0,dirty=true;
  var status=document.getElementById('status'),wait=document.getElementById('wait');
  var audio=null,noise=null;
  function persist(){
    try{localStorage.setItem(storeKey,JSON.stringify({completed:a.completed,best:a.best,sound:a.sound}));}catch(ignore){}
  }
  function wake(){
    if(!a.sound)return;
    try{
      if(!audio){
        var Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return;
        audio=new Audio();noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
        var data=noise.getChannelData(0);for(var i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(audio.state==='suspended'&&audio.resume)audio.resume();
    }catch(ignore){audio=null;}
  }
  // Short non-musical, synthesized impact, noise and interface effects.
  function play(name){
    if(!a.sound||!audio||audio.state==='suspended')return;
    var table={
      enter:[245,470,.13,.085],select:[380,520,.065,.044],jump:[130,402,.18,.052],
      swing:[880,310,.105,.07,1],hit:[152,52,.122,.16],hurt:[170,38,.22,.13],
      smash:[186,32,.24,.21],power:[102,680,.41,.09],warn:[408,295,.2,.08],
      blast:[1580,91,.32,.16,1],boss:[90,27,.56,.14],win:[299,900,.29,.07],
      loss:[190,33,.53,.085],block:[2590,480,.11,.14,1],item:[460,1030,.11,.045],
      coin:[1046,2093,.085,.05]
    };
    var p=table[name]; if(!p)return;
    var t=audio.currentTime,vol=audio.createGain(),osc,d=p[2];
    if(p[4]){
      osc=audio.createBufferSource();osc.buffer=noise;
      var filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(p[0],t);
      filter.frequency.exponentialRampToValueAtTime(p[1],t+d);osc.connect(filter);filter.connect(vol);
    }else{
      osc=audio.createOscillator();osc.type=name==='boss'||name==='hurt'?'triangle':'sine';
      osc.frequency.setValueAtTime(p[0],t);osc.frequency.exponentialRampToValueAtTime(p[1],t+d);
      osc.connect(vol);
    }
    vol.gain.setValueAtTime(.0001,t);vol.gain.linearRampToValueAtTime(p[3],t+.009);
    vol.gain.exponentialRampToValueAtTime(.0001,t+d);vol.connect(audio.destination);
    osc.start(t);osc.stop(t+d+.02);
    if(name==='smash'||name==='hurt'||name==='hit')play('swing');
  }
  function go(page){
    a.page=page;a.key={};a.focus=0;a.hover='';touches={};dirty=true;timeBank=0;
    canvas.style.cursor='default';
    status.textContent=({select:'Выбери героя',help:'Как играть',map:'Карта уровней',pause:'Пауза',
      play:'Уровень '+(a.level+1),outcome:'Результат боя'})[page];
  }
  function begin(stage,score){
    if(stage>a.open||stage<0||stage>9)return;
    a.level=stage;a.run=new Storm.Run(a.hero,stage,score,play);
    go('play');play('enter');
  }
  function toggleFull(){
    try{
      var d=document,elem=d.documentElement;
      var result=(d.fullscreenElement||d.webkitFullscreenElement)?
          (d.exitFullscreen||d.webkitExitFullscreen).call(d):
          (elem.requestFullscreen||elem.webkitRequestFullscreen).call(elem);
      if(result&&result.catch)result.catch(function(){});
    }catch(ignore){}
  }
  function choose(action){
    if(!action)return;
    var r=a.run;
    if(action==='sound'){
      a.sound=!a.sound;persist();
      if(a.sound){wake();play('select');}dirty=true;return;
    }
    if(action==='full'){toggleFull();return;}
    if(action==='start'){begin(a.level,0);return;}
    if(action==='retry'){begin(r.level,r.base);return;}
    if(action==='next'){begin(r.level+1,r.score);return;}
    if(action==='resume'){go('play');return;}
    if(action==='pause'){if(a.page==='play'&&!r.ending)go('pause');return;}
    if(action==='map'){
      a.previousLevel=a.level;
      if(a.page==='outcome')a.previousLevel=0;
      go('map');
    }
    if(action==='home'){
      if(a.page==='map')a.level=a.previousLevel;
      else if(a.page==='outcome'&&r.win)a.level=r.level===9?0:r.level+1;
      a.run=null;go('select');
    }
    if(action==='help'){dialogFrom=a.page;go('help');}
    if(action==='return'){go(dialogFrom||'select');}
    play('select');
  }
  function keyDown(k){
    if(!ready||!k)return;
    dirty=true;
    if(k==='full'||k==='sound'){choose(k);return;}
    if(a.page==='play'){
      if(k==='pause'||k==='back'){choose('pause');return;}
      if(!a.key[k])a.run.press(k);
      a.key[k]=true;
      return;
    }
    var horizontal=k==='left'||k==='right',vertical=k==='down'||k==='up';
    var direction=k==='left'||k==='up'?-1:1;
    if(a.page==='select'){
      if(k==='ok')choose(['start','map','help'][a.focus]);
      else if(horizontal){
        if(!a.focus)a.hero=1-a.hero;
        else a.focus=a.focus===2?1:2;
        play('select');
      }else if(vertical){
        a.focus=a.focus===0?(k==='up'?2:1):0;play('select');
      }else if(k==='back')a.focus=0;
    }else if(a.page==='map'){
      if(k==='left'||k==='right'){
        a.level=(a.level+(k==='left'?-1:1)+10)%10;play('select');
      }else if(k==='up'||k==='down'){
        a.level=(a.level+(k==='up'?-5:5)+10)%10;play('select');
      }else if(k==='ok'){
        if(a.level<=a.open)choose('start');else play('select');
      }else if(k==='back'||k==='pause')choose('home');
    }else if(a.page==='help'){
      if(k==='back'||k==='ok'||k==='pause')choose('return');
    }else{
      var opt=UI.options();
      if(horizontal||vertical){a.focus=(a.focus+direction+opt.length)%opt.length;play('select');}
      if(k==='ok')choose(opt[a.focus][0]);
      if(k==='back'||k==='pause')choose(a.page==='pause'?'resume':'home');
    }
  }
  function code(e){
    var keys={13:'ok',32:'ok',37:'left',38:'up',39:'right',40:'down',8:'back',27:'back',461:'back',
      10009:'back',19:'pause',48:'pause',96:'pause',80:'pause',88:'kick',67:'super',403:'kick',
      404:'super',405:'pause',406:'sound',77:'sound',70:'full',87:'up',65:'left',83:'down',68:'right'};
    return keys[e.keyCode||e.which]||({ArrowLeft:'left',ArrowUp:'up',ArrowRight:'right',
      ArrowDown:'down',Enter:'ok',' ':'ok',Escape:'back',Backspace:'back'})[e.key];
  }
  document.addEventListener('keydown',function(e){
    if(!ready||e.ctrlKey||e.altKey||e.metaKey)return;
    var k=code(e);if(!k)return;
    e.preventDefault();e.stopPropagation();
    if(pressed[k]||e.repeat)return;
    pressed[k]=true; wake();a.hover='';canvas.style.cursor='none';keyDown(k);
  },true);
  document.addEventListener('keyup',function(e){
    var k=code(e); if(!k)return;
    e.preventDefault();pressed[k]=false;a.key[k]=false;dirty=true;
  },true);
  function point(e){
    var r=canvas.getBoundingClientRect();
    return UI.over((e.clientX-r.left)*1280/r.width,(e.clientY-r.top)*720/r.height);
  }
  function mouseMove(e){
    if(!ready)return;
    var id=point(e);canvas.style.cursor=id?'pointer':'default';
    if(id!==a.hover){a.hover=id;dirty=true;}
  }
  function pointerDown(e,id){
    if(!ready)return;
    var k=point(e);if(!k)return;
    wake();dirty=true;touches[id]=k;
    if(k==='hero0'||k==='hero1'){
      a.hero=k==='hero1'?1:0;a.focus=0;play('select');return;
    }
    if(k.indexOf('level')===0){
      var level=Number(k.slice(5));
      if(level===a.level&&a.level<=a.open)choose('start');
      else{a.level=level;play('select');}
      return;
    }
    if(['left','right','up','down','ok','kick','super'].indexOf(k)>=0)keyDown(k);
    else choose(k);
  }
  function pointerUp(id){
    var k=touches[id];
    if(k)a.key[k]=false;
    delete touches[id]; dirty=true;
  }
  if(window.PointerEvent){
    canvas.addEventListener('pointermove',mouseMove);
    canvas.addEventListener('pointerdown',function(e){
      if(e.button!==0)return;e.preventDefault();
      if(canvas.setPointerCapture)try{canvas.setPointerCapture(e.pointerId);}catch(ignore){}
      pointerDown(e,e.pointerId);
    });
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(ev){
      window.addEventListener(ev,function(e){pointerUp(e.pointerId);});
    });
  }else{
    canvas.addEventListener('mousemove',mouseMove);
    canvas.addEventListener('mousedown',function(e){e.preventDefault();pointerDown(e,0);});
    window.addEventListener('mouseup',function(){pointerUp(0);});
    ['touchstart','touchend','touchcancel'].forEach(function(ev){
      canvas.addEventListener(ev,function(e){
        e.preventDefault();
        for(var i=0;i<e.changedTouches.length;i++){
          var t=e.changedTouches[i];
          if(ev==='touchstart')pointerDown(t,t.identifier);else pointerUp(t.identifier);
        }
      },{passive:false});
    });
  }
  canvas.addEventListener('contextmenu',function(e){e.preventDefault();});
  function blur(){
    pressed={};a.key={};touches={};lastFrame=0;
    if(a.page==='play')choose('pause');
  }
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',function(){if(document.hidden)blur();lastFrame=0;});
  window.addEventListener('resize',function(){sizeCanvas();dirty=true;});
  function frame(ms){
    var diff=lastFrame?Math.min((ms-lastFrame)/1000,.1):0;
    if(!dirty&&a.page!=='play'&&diff<.031){requestAnimationFrame(frame);return;}
    lastFrame=ms;
    a.time+=diff;
    if(a.page==='play'){
      var g=a.run;
      timeBank+=diff;
      while(timeBank>=1/60){
        timeBank-=1/60;
        g.tick(1/60,a.key);
        if(g.result){
          a.best=Math.max(a.best,g.score);
          if(g.win){a.completed=Math.max(a.completed,g.level+1);a.open=Math.min(9,a.completed);}
          persist();go('outcome');break;
        }
      }
    }
    if(dirty||a.page==='play'||a.page==='select'||a.page==='map'||a.page==='help'||
       (a.page==='outcome'&&a.run.win))UI.draw(a);
    dirty=false;requestAnimationFrame(frame);
  }
  function start(){
    sizeCanvas();Actors.prepare();UI.draw(a);
    ready=true;wait.style.display='none';canvas.focus();requestAnimationFrame(frame);
  }
  var files=fileList(),pending=Object.keys(files).length,failed=false;
  function loaded(){
    pending--;
    if(pending!==0||failed)return;
    if(document.fonts&&document.fonts.load)document.fonts.load('24px Russo','УДАР').then(start,start);
    else start();
  }
  Object.keys(files).forEach(function(k){
    var img=A[k]=new Image();
    img.onload=loaded;
    img.onerror=function(){
      failed=true;wait.textContent='Не удалось открыть «'+files[k]+'». Проверь, что игра и картинки лежат в одной папке с исходной структурой.';
    };
    img.src=files[k];
  });
})();
