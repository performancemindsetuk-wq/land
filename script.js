const button=document.querySelector(".menu");const nav=document.querySelector("nav");if(button&&nav){button.addEventListener("click",()=>{const opened=nav.classList.toggle("open");button.setAttribute("aria-expanded",String(opened));button.setAttribute("aria-label",opened?"Close navigation":"Open navigation")});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");button.setAttribute("aria-expanded","false");button.setAttribute("aria-label","Open navigation")}));}document.querySelector("#year").textContent=new Date().getFullYear();
/* Homepage photo carousel and desktop speed-responsive book cursor */
(()=>{
 const root=document.querySelector(".hero-carousel");if(!root)return;
 const slides=[...root.querySelectorAll(".hero-slide")],dots=[...root.querySelectorAll(".hero-dot")];
 if(!slides.length)return;
 let current=0,timer=null,lastX=null,lastAt=0,moveBudget=0,raf=0,pointerX=0,pointerY=0;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const desktop=window.matchMedia("(min-width: 761px)");
 const booking=document.querySelector("#booking")||document.querySelector("#booking");
 function show(index){current=(index+slides.length)%slides.length;slides.forEach((slide,i)=>{const active=i===current;slide.classList.toggle("is-active",active);slide.setAttribute("aria-hidden",String(!active));});dots.forEach((dot,i)=>{const active=i===current;dot.classList.toggle("is-active",active);dot.setAttribute("aria-pressed",String(active));});}
 function stop(){if(timer){clearInterval(timer);timer=null;}}
 function start(){stop();if(!reduced&&!root.matches(":hover"))timer=setInterval(()=>show(current+1),5000);}
 dots.forEach((dot,i)=>dot.addEventListener("click",()=>{show(i);start();}));
 const cursor=document.createElement("div");cursor.className="hero-book-cursor";cursor.setAttribute("aria-hidden","true");
 cursor.innerHTML='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M8 3.5v3M16 3.5v3M3.5 9h17M8 13h3m2 0h3m-8 3h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span>BOOK A CALL</span>';
 root.appendChild(cursor);
 let bookLink=root.querySelector(".hero-book-link");
 if(!bookLink){bookLink=document.createElement("a");bookLink.className="hero-book-link";bookLink.href="#booking";bookLink.setAttribute("aria-label","Book a free 30 minute introductory call");bookLink.style.cssText="position:absolute;inset:0;z-index:7;";root.appendChild(bookLink);}
 bookLink.addEventListener("click",event=>{if(booking){event.preventDefault();booking.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});}});
 root.addEventListener("mouseenter",()=>{stop();root.classList.add("is-book-hover");});
 root.addEventListener("mouseleave",()=>{root.classList.remove("is-book-hover");lastX=null;moveBudget=0;start();});
 root.addEventListener("mousemove",event=>{
  if(!desktop.matches)return;
  const rect=root.getBoundingClientRect();pointerX=event.clientX-rect.left;pointerY=event.clientY-rect.top;
  if(!raf)raf=requestAnimationFrame(()=>{cursor.style.left=pointerX+"px";cursor.style.top=pointerY+"px";raf=0;});
  const now=performance.now();
  if(lastX!==null){const dx=event.clientX-lastX,dt=Math.max(8,now-lastAt),speed=Math.abs(dx)/dt;moveBudget+=Math.abs(dx);
   const threshold=speed>.9?38:speed>.45?75:130;
   if(moveBudget>=threshold){show(current+(dx>=0?1:-1));moveBudget=0;}
  }
  lastX=event.clientX;lastAt=now;
 });
 show(0);start();
})();
/* Reveal page sections as the visitor scrolls */
(()=>{const sections=[...document.querySelectorAll("main>section:not(.hero)")];sections.forEach((section,index)=>{section.classList.add("js-reveal");section.style.setProperty("--reveal-delay",Math.min(index%3,2)*90+"ms");});const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(reduce||!("IntersectionObserver"in window)){sections.forEach(section=>section.classList.add("is-visible"));return;}const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}}),{threshold:.12,rootMargin:"0px 0px -45px 0px"});sections.forEach(section=>observer.observe(section));})();

/* Contact enquiry: prepare a structured email in the visitor's email app */
(()=>{const form=document.querySelector("#contact-enquiry-form");if(!form)return;const status=document.querySelector("#contact-form-status");form.addEventListener("submit",event=>{event.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const fields=[["Name",data.get("name")],["Email",data.get("email")],["Enquiry type",data.get("enquiry_type")],["Interested in",data.get("service")],["Sport or activity",data.get("sport")||"Not specified"],["Message",data.get("message")]];const subject=encodeURIComponent("Website enquiry: "+data.get("service"));const body=encodeURIComponent("Performance Mindset website enquiry\n\n"+fields.map(([label,value])=>label+":\n"+value).join("\n\n")+"\n\nSent via the Performance Mindset website.");status.textContent="Your email app should open with your enquiry ready. Please press Send to deliver it to us.";window.location.href="mailto:performancemindsetuk@gmail.com?subject="+subject+"&body="+body;});})();


/* On mobile, every booking call to action lands directly on the date picker */
document.addEventListener("click",event=>{
 const link=event.target.closest('a[href="#booking"]');
 if(!link||!window.matchMedia("(max-width:760px)").matches)return;
 const calendar=document.querySelector("#booking-calendar");
 if(!calendar)return;
 event.preventDefault();
 history.pushState(null,"","#booking-calendar");
 calendar.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
},true);


/* Drag-to-reveal before/after comparison for the Meet Matt story */
(()=>{
 const frame=document.querySelector("#wins-compare");
 const range=document.querySelector("#wins-compare-range");
 const reveal=document.querySelector("#wins-compare-reveal");
 const divider=document.querySelector("#wins-compare-divider");
 const hint=document.querySelector("#wins-reveal-hint");
 if(!frame||!range||!reveal||!divider)return;
 let value=50,dragging=false;
 function setValue(next,announce){
  value=Math.max(0,Math.min(100,next));
  frame.style.setProperty("--reveal",value+"%");
  range.value=String(Math.round(value));
  range.setAttribute("aria-valuetext",Math.round(value)+" percent of the unseen side revealed");
  if(announce&&hint){
   hint.textContent=value<5?"Almost all of the visible wins are showing.":value>95?"You're seeing almost all of the unseen mental side.":"Keep dragging to compare both sides of performance.";
  }
 }
 function pointToValue(clientX){
  const rect=frame.getBoundingClientRect();
  setValue(((clientX-rect.left)/rect.width)*100,true);
 }
 frame.addEventListener("pointerdown",event=>{
  if(event.pointerType==="mouse"&&event.button!==0)return;
  dragging=true;frame.setPointerCapture(event.pointerId);pointToValue(event.clientX);event.preventDefault();
 });
 frame.addEventListener("pointermove",event=>{if(dragging)pointToValue(event.clientX);});
 const stop=()=>{dragging=false;};
 frame.addEventListener("pointerup",stop);frame.addEventListener("pointercancel",stop);
 range.addEventListener("input",()=>setValue(Number(range.value),true));
 setValue(50,false);
})();