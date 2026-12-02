document.documentElement.lang='fr';
const KEY='sereine-v1';
const DAY=864e5;
const today=new Date(); today.setHours(0,0,0,0);
const iso=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const parse=s=>{if(!s)return null;const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x}; /* jours de calendrier : juste malgré le changement d'heure */
const diff=(a,b)=>Math.round((a-b)/DAY);
const yr=d=>d.getFullYear()!==today.getFullYear()?{year:'numeric'}:{};
const fmt=d=>d.toLocaleDateString('fr-FR',Object.assign({day:'numeric',month:'short'},yr(d)));
const fmtL=d=>d.toLocaleDateString('fr-FR',Object.assign({day:'numeric',month:'long'},yr(d)));
const fmtY=d=>d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function defaults(){
  return {dpa:'', birth:'', example:false, nb:1, rank:0,
    done:{}, received:{}, asked:{}, nounouCheck:{}, mood:{},
    nounou:{h:40,w:46,t:4.2,k:0}, garde:[], suivi:{},
    aides:{sit:'',rev:'',kids:'',brut:'',brut2:''}, job:'', job2:'', me:{}, reviewed:false, csn:false, cp:'', nn:{}, nnQ:{}, pjm:{}, nnH:{}, nnC:[], pasEncore:{}};
}
let S;
try{S=JSON.parse(localStorage.getItem(KEY))||defaults()}catch(e){S=defaults()}
S=Object.assign(defaults(),S); S.nn=S.nn||{}; S.nnQ=S.nnQ||{}; S.pjm=S.pjm||{}; S.nnH=S.nnH||{}; S.nnC=S.nnC||[]; S.pasEncore=(S.pasEncore&&typeof S.pasEncore==='object')?S.pasEncore:{}; S.suivi=S.suivi||{}; S.aides=Object.assign(defaults().aides,S.aides||{}); if(S.aides.rev==='')S.aides.sit=''; S.asked=S.asked||{}; S.rvLater=S.rvLater||{}; S.notif=Object.assign({on:false,steps:true,pay:true,garde:true,days:3},S.notif||{}); S.notifSeen=S.notifSeen||{}; S.nb=+S.nb||1; S.rank=+S.rank||0; S.me=(S.me&&typeof S.me==='object')?S.me:{};
/* Anciennes données d'exemple : on repart de l'écran de démarrage */
if(S.example){S.dpa='';S.example=false;S.garde=(S.garde||[]).filter(g=>!g.ex)}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const ready=()=>!!S.dpa;
const saNow=()=>{const {start}=refs();return Math.max(0,Math.floor(diff(today,start)/7))};
/* Congé maternité (salariée) : 1 bébé 6+10 sem., 3e enfant 8+18, jumeaux 12+22, triplés ou plus 24+22 */
function conge(){
  if(S.nb>=3)return {pre:24,post:22};
  if(S.nb===2)return {pre:12,post:22};
  if(S.rank>=2)return {pre:8,post:18};
  return {pre:6,post:10};
}
const multi=()=>S.nb>=2;
const bebes=()=>S.nb===2?'tes jumeaux':S.nb>=3?'tes bébés':'bébé';
const xN=()=>S.nb>=2?' ×'+S.nb:'';
