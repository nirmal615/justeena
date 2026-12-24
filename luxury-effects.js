(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Elegant scroll progress indicator.
  const progress = document.createElement("div");
  progress.id = "luxury-progress";
  document.body.appendChild(progress);
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
  };
  addEventListener("scroll", updateProgress, {passive:true});
  addEventListener("resize", updateProgress);

  // Add a second, low-cost petal layer. Particle count is intentionally capped for phones.
  const canvas = document.createElement("canvas");
  canvas.id = "petal-canvas";
  canvas.setAttribute("aria-hidden","true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let width=0,height=0,dpr=1,petals=[];
  const count = innerWidth < 600 ? 10 : 18;
  function resize() {
    dpr=Math.min(devicePixelRatio||1,1.35);
    width=innerWidth;height=innerHeight;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    canvas.style.width=width+"px";canvas.style.height=height+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    petals=Array.from({length:count},()=>({
      x:Math.random()*width,y:Math.random()*height,
      size:3+Math.random()*5,speed:.25+Math.random()*.55,
      sway:Math.random()*1.2+.3,phase:Math.random()*6.28,
      rotation:Math.random()*6.28,spin:(Math.random()-.5)*.012,
      gold:Math.random()>.58,alpha:.25+Math.random()*.35
    }));
  }
  resize();addEventListener("resize",resize);
  function drawPetals() {
    if(!document.hidden) {
      ctx.clearRect(0,0,width,height);
      for(const p of petals) {
        p.y+=p.speed;p.phase+=.012;p.x+=Math.sin(p.phase)*p.sway;p.rotation+=p.spin;
        if(p.y>height+20){p.y=-20;p.x=Math.random()*width;}
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rotation);ctx.globalAlpha=p.alpha;
        ctx.fillStyle=p.gold?"#d4af37":"#d99aa5";
        ctx.beginPath();ctx.moveTo(0,-p.size);ctx.bezierCurveTo(p.size*1.3,-p.size*.3,p.size,p.size,0,p.size*1.4);ctx.bezierCurveTo(-p.size,p.size,-p.size*1.3,-p.size*.3,0,-p.size);ctx.fill();ctx.restore();
      }
    }
    requestAnimationFrame(drawPetals);
  }
  if(!reduceMotion) requestAnimationFrame(drawPetals);

  // Pointer sparkles, throttled and disabled on reduced-motion devices.
  let lastSparkle=0;
  if(!reduceMotion) addEventListener("pointermove",e=>{
    const now=performance.now();if(now-lastSparkle<65)return;lastSparkle=now;
    const dot=document.createElement("i");
    Object.assign(dot.style,{position:"fixed",left:e.clientX+"px",top:e.clientY+"px",width:"4px",height:"4px",borderRadius:"50%",background:"#f9e79f",boxShadow:"0 0 9px #d4af37",pointerEvents:"none",zIndex:"999",opacity:"1",transition:"transform .65s ease,opacity .65s ease"});
    document.body.appendChild(dot);
    requestAnimationFrame(()=>{dot.style.transform="translateY(-15px) scale(.2)";dot.style.opacity="0";});
    setTimeout(()=>dot.remove(),700);
  },{passive:true});

  // Small original Web Audio sound design: ribbon shimmer, heart chime and warm ambient pad.
  // Audio only starts after a visitor taps the music control (browser autoplay policy).
  let audio=null,musicTimer=null,step=0,master=null;
  function audioReady() {
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    if(!audio){audio=new AC();master=audio.createGain();master.gain.value=.34;master.connect(audio.destination);}
    if(audio.state==="suspended") audio.resume();
    return audio;
  }
  function tone(freq,when,duration,volume,type="sine",destination=master) {
    if(!audio||!destination)return;
    const osc=audio.createOscillator(),gain=audio.createGain();
    osc.type=type;osc.frequency.setValueAtTime(freq,when);
    gain.gain.setValueAtTime(.0001,when);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),when+.035);
    gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
    osc.connect(gain);gain.connect(destination);osc.start(when);osc.stop(when+duration+.04);
  }
  function chime(kind) {
    const ac=audioReady();if(!ac)return;
    const t=ac.currentTime;
    if(kind==="open") {
      tone(659.25,t,.9,.11,"triangle");tone(880,t+.12,1.2,.09);tone(1318.51,t+.25,1.6,.065);
      tone(196,t,.8,.035,"sine");
    } else if(kind==="heart") {
      [523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,t+i*.105,1.65,.075,"sine"));
      tone(392,t,.7,.045,"triangle");
    } else {
      tone(783.99,t,.35,.05,"sine");
    }
  }
  function stopMusic() {
    if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
    if(master&&audio){master.gain.cancelScheduledValues(audio.currentTime);master.gain.setTargetAtTime(.0001,audio.currentTime,.18);}
    const btn=$("audio-toggle");if(btn){btn.setAttribute("aria-pressed","false");const label=$("audio-status");if(label)label.textContent="Music off";}
  }
  function startMusic() {
    const ac=audioReady();if(!ac)return;
    if(master){master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(.34,ac.currentTime,.4);}
    const progression=[
      [261.63,329.63,392,523.25],
      [220,261.63,329.63,440],
      [174.61,220,261.63,349.23],
      [196,246.94,293.66,392]
    ];
    const playBar=()=>{
      const now=ac.currentTime+.04,notes=progression[step++%progression.length];
      notes.forEach((f,i)=>{
        tone(f,now,3.7,i===0?.024:.012,"sine");
        if(i===2)tone(f*2,now+.08,1.8,.012,"triangle");
      });
      tone(notes[2]*2,now+.42,1.1,.018,"sine");
    };
    playBar();musicTimer=setInterval(playBar,3200);
    const btn=$("audio-toggle");if(btn){btn.setAttribute("aria-pressed","true");const label=$("audio-status");if(label)label.textContent="Music on";}
  }
  const musicButton=$("audio-toggle");
  if(musicButton) {
    // Capture the click so the earlier simple demo synth is not started as well.
    musicButton.addEventListener("click",e=>{
      e.preventDefault();e.stopImmediatePropagation();
      if(musicTimer)stopMusic();else startMusic();
    },true);
  }
  const box=$("royal-box");if(box)box.addEventListener("click",()=>chime("open"));
  const heart=$("single-heart-card");if(heart)heart.addEventListener("click",()=>chime("heart"));
  const enter=$("enter-invitation-btn");if(enter)enter.addEventListener("click",()=>chime("tap"));
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&musicTimer)stopMusic();});

  // Make the button state explicit for assistive technology.
  if(musicButton)musicButton.setAttribute("aria-pressed","false");
})();