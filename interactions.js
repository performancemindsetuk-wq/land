const copy={belief:"Confidence grows when you recognise your strengths, trust your preparation and act with conviction, even when the outcome is uncertain.",attention:"Focus improves when you bring your attention back to the next action, rather than worrying about what has already happened or what might happen next.",response:"Composure is not about avoiding pressure. It is about noticing your response, resetting after setbacks and choosing what you do next."};document.querySelectorAll(".insight-tab").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(".insight-tab").forEach(tab=>{const active=tab===button;tab.classList.toggle("active",active);tab.setAttribute("aria-selected",String(active));});document.getElementById("insight-copy").textContent=copy[button.dataset.insight];}));
const sportContent={
football:{label:"FOOTBALL",title:"Think clearly. Compete confidently. Respond to the game.",intro:"Football is full of changing situations, split second decisions and moments when confidence can shift. Mental training helps players stay connected to the next action.",points:[["Confidence on the ball","Trust your ability, make decisions with conviction and stay involved after a mistake."],["Focus and decision making","Scan, assess options and commit to the next action instead of dwelling on the last one."],["Composure under pressure","Manage nerves in key moments, recover quickly from setbacks and maintain concentration."],["Consistency and preparation","Build pre match routines, clear intentions and habits that support dependable performances."]]},
golf:{label:"GOLF",title:"Commit to the shot. Reset. Stay in your round.",intro:"Golf places a premium on patience, attention and commitment. Each shot is its own challenge, and the ability to let go of the previous one can shape the round.",points:[["Pre shot commitment","Create a repeatable routine, choose a clear target and commit to the shot."],["Managing frustration","Respond constructively to poor shots and avoid letting one hole define the next."],["Focus and course management","Stay present, make considered decisions and focus on the process rather than the score."],["Confidence under pressure","Prepare for important putts and difficult moments with calm, trust and a clear routine."]]},
other:{label:"OTHER SPORTS",title:"Build the mindset your sport demands.",intro:"The details vary between sports, but athletes can develop mental skills that transfer across training, competition and performance environments.",points:[["Confidence and self belief","Build trust in your preparation and approach competition with a clear sense of purpose."],["Attention and concentration","Recognise distractions and return your focus to the task, cue or decision that matters now."],["Pressure and emotional control","Understand your responses to pressure and practise ways to stay composed."],["Resilience and consistency","Learn from setbacks, reset effectively and develop routines that support repeatable performance."]]}
};
document.querySelectorAll(".sport-tab").forEach(button=>button.addEventListener("click",()=>{const data=sportContent[button.dataset.sport];if(!data)return;document.querySelectorAll(".sport-tab").forEach(tab=>{const active=tab===button;tab.classList.toggle("active",active);tab.setAttribute("aria-selected",String(active));});document.getElementById("sport-label").textContent=data.label;const visual=document.getElementById("sport-visual");if(visual)visual.classList.toggle("golf-mode",button.dataset.sport==="golf");document.getElementById("sport-title").textContent=data.title;document.getElementById("sport-intro").textContent=data.intro;document.getElementById("sport-points").innerHTML=data.points.map((point,index)=>'<article><b>'+String(index+1).padStart(2,"0")+'</b><h4>'+point[0]+'</h4><p>'+point[1]+'</p></article>').join("");}));


/* Coaching package spotlight and accessible all-packages view */
(()=>{
 const grid=document.getElementById("service-grid"),toggle=document.getElementById("service-view-toggle");
 if(!grid||!toggle)return;
 const cards=[...grid.querySelectorAll(".service-card")],prev=document.getElementById("service-prev"),next=document.getElementById("service-next"),position=document.getElementById("service-position"),controls=document.getElementById("service-carousel-controls");
 let active=0,all=false;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function render(){
  cards.forEach((card,i)=>{
   card.classList.toggle("is-focused",!all&&i===active);
   card.classList.toggle("is-before",!all&&i===(active+cards.length-1)%cards.length);
   card.classList.toggle("is-after",!all&&i===(active+1)%cards.length);
   card.setAttribute("aria-hidden",String(!all&&i!==active));
  });
  grid.classList.toggle("all-packages",all);
  toggle.textContent=all?"Return to spotlight view":"View all packages";
  toggle.setAttribute("aria-pressed",String(all));
  controls.hidden=all;
  if(position)position.textContent=String(active+1).padStart(2,"0")+" / "+String(cards.length).padStart(2,"0");
 }
 function move(step){active=(active+step+cards.length)%cards.length;render();}
 prev?.addEventListener("click",()=>move(-1));next?.addEventListener("click",()=>move(1));
 toggle.addEventListener("click",()=>{all=!all;render();});
 let startX=null;
 grid.addEventListener("touchstart",e=>{startX=e.changedTouches[0].clientX},{passive:true});
 grid.addEventListener("touchend",e=>{if(all||startX===null)return;const delta=e.changedTouches[0].clientX-startX;if(Math.abs(delta)>45)move(delta<0?1:-1);startX=null},{passive:true});
 document.addEventListener("keydown",e=>{if(all||!grid.contains(document.activeElement))return;if(e.key==="ArrowLeft")move(-1);if(e.key==="ArrowRight")move(1);});
 render();
})();
