const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const live=PROJECTS.filter(p=>!p.hidden);
const link=(text,url)=>url?el("a",{className:"btn ghost",href:url,target:"_blank",rel:"noopener",textContent:text}):el("button",{className:"btn ghost",disabled:true,textContent:text+" (coming soon)"});
function tabs(box,items,pick){items.forEach(([key,label],i)=>{const b=el("button",{textContent:label,onclick:()=>{box.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));pick(key)}});b.setAttribute("aria-pressed",i===0);box.append(b)});pick(items[0][0])}
function visual(p){return p.image?el("img",{src:p.image,alt:p.title+" preview",loading:"lazy"}):el("div",{className:"art",textContent:p.title.split(" ").map(w=>w[0]).join("").slice(0,3)})}
function open(p){$("#mBody").replaceChildren(el("h3",{id:"mTitle",textContent:p.title}),el("p",{textContent:p.long}),el("p",{textContent:"Tools: "+p.tech}),link("GitHub",p.github),...(p.demo?[link("Live demo",p.demo)]:[]));$("#modal").showModal()}
tabs($("#filters"),[["all","All"],["data","Data Science"],["ai","AI/ML"],["web","Web Development"]],k=>$("#grid").replaceChildren(...live.filter(p=>k==="all"||p.cat.includes(k)).map(p=>el("article",{className:"card"},visual(p),el("h3",{textContent:p.title}),el("p",{textContent:p.short}),el("small",{textContent:p.tech}),el("div",{},el("button",{className:"btn",textContent:"View Project",onclick:()=>open(p)}),link("GitHub",p.github))))));
tabs($("#skillTabs"),Object.keys(SKILLS).map(k=>[k,k]),k=>$("#skillList").replaceChildren(...SKILLS[k].map(s=>el("li",{textContent:s}))));
$("#certGrid").append(...CERTS.map(c=>el("article",{className:"card"},el("h3",{textContent:c.title}),el("p",{textContent:c.org+", "+c.date}),link("View Certificate",c.file))));
[[live.length,"Projects"],[new Set(Object.values(SKILLS).flat()).size,"Skills listed"],[CERTS.length,"Certificates"]].forEach(([n,t])=>$("#stats").append(el("div",{},el("dt",{textContent:t}),el("dd",{textContent:n}))));
$$("[data-link]").forEach(a=>{const k=a.dataset.link,v=LINKS[k];if(v){a.href=k==="email"?"mailto:"+v:v}else a.hidden=true});
$("#close").onclick=()=>$("#modal").close();
$("#modal").onclick=e=>{if(e.target===e.currentTarget)e.target.close()};
const menu=$("#menu"),nav=$("#nav");
const setMenu=o=>{nav.classList.toggle("open",o);menu.setAttribute("aria-expanded",o)};
menu.onclick=()=>setMenu(!nav.classList.contains("open"));
nav.onclick=e=>{if(e.target.tagName==="A")setMenu(false)};
$("#theme").onclick=e=>{const l=document.body.classList.toggle("light");e.target.textContent=l?"Dark mode":"Light mode"};
$("#form").onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target,
    s = $("#status"),
    btn = f.querySelector("button"),
    bad = [...f.elements].find(
      (i) => i.name && (!i.value.trim() || !i.checkValidity()),
    );
  if (bad) {
    s.textContent = "Enter a valid " + bad.name + ".";
    bad.focus();
    return;
  }
  btn.disabled = true;
  s.textContent = "Sending...";
  try {
    const res = await fetch(f.action, {
      method: "POST",
      body: new FormData(f),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(res.status);
    f.reset();
    s.textContent = "Message sent. Thank you!";
  } catch {
    s.textContent = "Message not sent. Please use the Email me link instead.";
  } finally {
    btn.disabled = false;
  }
};
$("#year").textContent=new Date().getFullYear();
addEventListener("load",()=>$("#loader").classList.add("done"));
addEventListener("scroll",()=>$("#top").classList.toggle("show",scrollY>500),{passive:true});
addEventListener("pointermove",e=>{$("#glow").style.transform=`translate(${e.clientX}px,${e.clientY}px)`});
if(!calm){const io=new IntersectionObserver(a=>a.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}}),{threshold:.08});$$("main h2").forEach(h=>io.observe(h));
let i=0;const roles=["Data Analyst","Data Scientist","Machine Learning Enthusiast"];setInterval(()=>$("#typed").textContent=roles[++i%3],2400)}
const c=$("#net"),x=c.getContext("2d");let pts=[],m={x:-999,y:-999};
function size(){c.width=c.offsetWidth;c.height=c.offsetHeight;pts=Array.from({length:Math.min(70,c.width/18|0)},()=>({x:Math.random()*c.width,y:Math.random()*c.height,a:Math.random()-.5,b:Math.random()-.5}))}
function draw(){x.clearRect(0,0,c.width,c.height);pts.forEach((p,i)=>{if(!calm){p.x+=p.a*.5;p.y+=p.b*.5;if(p.x<0||p.x>c.width)p.a*=-1;if(p.y<0||p.y>c.height)p.b*=-1}
x.fillStyle="#3b8cff";x.fillRect(p.x,p.y,3,3);[...pts.slice(i+1),m].forEach(q=>{const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<120){x.strokeStyle=`rgba(139,108,255,${1-d/120})`;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}})});if(!calm)requestAnimationFrame(draw)}
c.parentElement.onpointermove=e=>{const r=c.getBoundingClientRect();m={x:e.clientX-r.left,y:e.clientY-r.top}};
addEventListener("resize",()=>{size();if(calm)draw()});size();draw();
