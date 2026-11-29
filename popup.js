const s=document.getElementById("volume"),p=document.getElementById("percent"),g=document.getElementById("gain"),a=document.querySelector(".progress"),k=document.getElementById("knob"),i=document.getElementById("indicator"),st=document.getElementById("status"),ct=document.getElementById("connect"),mb=document.getElementById("mute"),rb=document.getElementById("reset"),d=document.querySelector(".dial");
let ti=null,cn=false,mu=false,lv=100;
const mx=700,al=443;
function pt(v){v=Math.max(0,Math.min(mx,Number(v)));let f=v/mx;p.innerHTML=`${Math.round(v)}<span>%</span>`;g.textContent=`${(v/100).toFixed(1)}×`;a.style.strokeDasharray=`${al*f} 591`;let an=-135+f*270;k.setAttribute("transform",`rotate(${an}, 120, 120)`);i.setAttribute("transform",`rotate(${an}, 120, 120)`);s.value=v;s.style.background=`linear-gradient(90deg, #45f3ff ${f*100}%, #252b42 ${f*100}%)`;}
async function sg(v){if(!cn)return;let r=await chrome.runtime.sendMessage({type:"SET_GAIN",gain:mu?0:v/100});if(!r?.ok)ss(r?.error||"Could not set volume",false);}
function ss(t,b){st.textContent=t;st.classList.toggle("active",!!b);}
async function at(){let [t]=await chrome.tabs.query({active:true,currentWindow:true});if(!t?.id)throw Error("No active tab found.");return t;}
async function ac(){try{ct.textContent="CONNECTING…";let t=await at();ti=t.id;let r=await chrome.runtime.sendMessage({type:"START_CAPTURE",tabId:ti});if(!r?.ok)throw Error(r?.error||"Could not capture this tab.");cn=true;await sg(Number(s.value));ss("Audio control active for this tab",true);ct.textContent="ACTIVE ✓";}catch(e){ct.textContent="FAILED";ss(e.message||"Unable to start audio control",false);}}
s.addEventListener("input",()=>{lv=Number(s.value);mu=false;mb.textContent="MUTE";pt(lv);sg(lv);});
mb.addEventListener("click",async()=>{mu=!mu;mb.textContent=mu?"UNMUTE":"MUTE";await sg(Number(s.value));});
rb.addEventListener("click",async()=>{mu=false;lv=100;mb.textContent="MUTE";pt(100);await sg(100);});
let dr=false;
function vp(e){let r=d.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,q=(Math.atan2(y,x)*180/Math.PI+360)%360,n=(q-225+360)%360;if(n>270)n=q<225?0:1;n=Math.max(0,Math.min(1,n/270));return Math.round(n*mx);}
d.addEventListener("pointerdown",e=>{dr=true;d.setPointerCapture(e.pointerId);s.value=vp(e);s.dispatchEvent(new Event("input",{bubbles:true}));});
d.addEventListener("pointermove",e=>{if(!dr)return;s.value=vp(e);s.dispatchEvent(new Event("input",{bubbles:true}));});
d.addEventListener("pointerup",()=>dr=false);
d.addEventListener("pointercancel",()=>dr=false);
pt(100);
ac();