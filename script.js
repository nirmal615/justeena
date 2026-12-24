(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const couple = "Justeena & Jobin";
  const target = new Date("2027-01-02T10:30:00+05:30").getTime();

  // Stage transitions
  $("royal-box").addEventListener("click", () => {
    const box = $("royal-box");
    if (box.classList.contains("open")) return;
    box.classList.add("open");
    setTimeout(() => {
      $("unboxing-stage").classList.remove("active");
      setTimeout(() => $("heart-reveal-stage").classList.add("active"), 350);
    }, 1150);
  });
  $("single-heart-card").addEventListener("click", () => {
    if ($("single-heart-card").classList.contains("revealed")) return;
    $("single-heart-card").classList.add("revealed");
    $("heart-symbol-icon").textContent = "♥";
    $("single-heart-label").hidden = true;
    $("revealed-names-text").textContent = couple;
    $("unified-reveal-box").classList.remove("hidden");
  });
  $("enter-invitation-btn").addEventListener("click", () => {
    $("heart-reveal-stage").classList.remove("active");
    setTimeout(() => {
      $("main-app").classList.remove("locked");
      initCountdown();
      initObserver();
      window.scrollTo({top:0,behavior:"smooth"});
    }, 450);
  });

  // Countdown, with an explicit post-event state
  function initCountdown() {
    const update = () => {
      let ms = target - Date.now();
      if (ms <= 0) {
        ["cd-days","cd-hours","cd-mins","cd-secs"].forEach(id => $(id).textContent = "00");
        document.querySelector(".countdown-heading")?.replaceChildren("THE WEDDING DAY HAS ARRIVED");
        return;
      }
      const vals = [
        Math.floor(ms/86400000),
        Math.floor(ms%86400000/3600000),
        Math.floor(ms%3600000/60000),
        Math.floor(ms%60000/1000)
      ];
      ["cd-days","cd-hours","cd-mins","cd-secs"].forEach((id,i)=>$(id).textContent=String(vals[i]).padStart(2,"0"));
    };
    update(); setInterval(update,1000);
  }

  function initObserver() {
    const observer = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); }
    }), {threshold:.12});
    document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
  }

  // Calendar links: 10:30 AM IST = 05:00 UTC. Two-hour event.
  $("gcal-btn").addEventListener("click", () => {
    const params = new URLSearchParams({
      action:"TEMPLATE", text:"Wedding Celebration: Justeena & Jobin",
      dates:"20270102T050000Z/20270102T070000Z",
      details:"Wedding ceremony at 10:30 AM, followed by a reception at the Parish Hall.",
      location:"St. Sebastian's Church, Mutholapuram, Kerala, India"
    });
    window.open("https://calendar.google.com/calendar/render?"+params.toString(),"_blank","noopener");
  });
  $("ical-btn").addEventListener("click", () => {
    const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Justeena and Jobin Wedding//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:justeena-jobin-wedding-20270102@example.invalid","DTSTAMP:20261224T000000Z","DTSTART:20270102T050000Z","DTEND:20270102T070000Z","SUMMARY:Wedding Celebration - Justeena & Jobin","DESCRIPTION:Wedding ceremony at 10:30 AM, followed by a reception at the Parish Hall.","LOCATION:St. Sebastian's Church\\, Mutholapuram\\, Kerala\\, India","END:VEVENT","END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics],{type:"text/calendar;charset=utf-8"}));
    const a = document.createElement("a"); a.href=url; a.download="Justeena-Jobin-Wedding.ics"; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });

  // Wishes: local fallback. Configure Supabase in README for cross-device sharing.
  const defaults = [
    {name:"Father Thomas & Family",message:"May Almighty God abundantly bless your marriage with grace, love, and endless happiness!",time:"Sample wish"},
    {name:"Dr. Mathew & Alice",message:"Heartiest congratulations! Excited to celebrate this blessed occasion in Mutholapuram.",time:"Sample wish"}
  ];
  const KEY="justeena_jobin_wishes_v2";
  let wishes=[];
  try { wishes=JSON.parse(localStorage.getItem(KEY)||"[]"); if(!Array.isArray(wishes)) wishes=[]; } catch { wishes=[]; }
  const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function renderWishes(){
    const all=[...wishes,...defaults];
    $("wishes-list").innerHTML=all.map(w=>`<article class="wish"><b>${esc(w.name)}</b><small>${esc(w.time)}</small><p>${esc(w.message)}</p></article>`).join("");
    $("wish-count").textContent=`${all.length} Wishes`;
  }
  $("wish-form").addEventListener("submit",e=>{
    e.preventDefault();
    const name=$("guest-name").value.trim(), message=$("guest-message").value.trim();
    if(!name||!message)return;
    wishes.unshift({name,message,time:"Just now"});
    try { localStorage.setItem(KEY,JSON.stringify(wishes.slice(0,100))); } catch {}
    renderWishes(); e.target.reset();
    $("storage-note").textContent="Saved on this device. To share wishes with all guests, follow the Supabase setup in README.";
  });
  renderWishes();

  $("back-to-top").addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));

  // Lightweight ambient gold particles; pauses when tab is hidden.
  const canvas=$("fx-canvas"), ctx=canvas.getContext("2d");
  let w=0,h=0,particles=[];
  function resize(){const dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:28},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2+1,v:Math.random()*.45+.15,a:Math.random()*.55+.2}));}
  resize();addEventListener("resize",resize);
  function frame(){
    if(document.hidden){requestAnimationFrame(frame);return;}
    ctx.clearRect(0,0,w,h);
    for(const p of particles){p.y+=p.v;if(p.y>h+4){p.y=-4;p.x=Math.random()*w;}ctx.globalAlpha=p.a;ctx.fillStyle="#d4af37";ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}
    ctx.globalAlpha=1;requestAnimationFrame(frame);
  }
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(frame);

  // Soft synthesized ambient notes. User-initiated only; no autoplay.
  let audioCtx=null, timer=null, note=0;
  const notes=[261.63,329.63,392,523.25,392,329.63];
  $("audio-toggle").addEventListener("click",async()=>{
    const button=$("audio-toggle");
    if(timer){clearInterval(timer);timer=null;$("audio-status").textContent="Music off";button.setAttribute("aria-label","Turn ambient music on");return;}
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC){$("audio-status").textContent="Audio unavailable";return;}
    audioCtx ||= new AC(); if(audioCtx.state==="suspended") await audioCtx.resume();
    const play=()=>{
      const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
      osc.type="sine";osc.frequency.value=notes[note++%notes.length];
      gain.gain.setValueAtTime(.0001,audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.035,audioCtx.currentTime+.08);
      gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+1.8);
      osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+1.85);
    };
    play();timer=setInterval(play,1250);$("audio-status").textContent="Music on";button.setAttribute("aria-label","Turn ambient music off");
  });
})();