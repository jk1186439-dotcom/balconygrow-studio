"use strict";
const C=BalconyCore,$=id=>document.getElementById(id);
const KEY="balconygrow-v1";
let state=load();
function demo(){const t=new Date();const d=n=>C.fmt(C.addDays(t,n));
 return{region:"huadong",plants:[
  {id:"p1",cropId:"tomato",nick:"窗边小番茄",sowDate:d(-38),potL:12,potD:32,sunH:6,loc:"南阳台",lastWater:d(-2),adapt:1},
  {id:"p2",cropId:"lettuce",nick:"生菜一排",sowDate:d(-20),potL:6,potD:45,sunH:5,loc:"南阳台",lastWater:d(-1),adapt:1},
  {id:"p3",cropId:"basil",nick:"罗勒",sowDate:d(-30),potL:4,potD:20,sunH:6,loc:"厨房窗台",lastWater:d(-3),adapt:1}],
  harvests:[{cropName:"生菜",grams:320,date:d(-2)}]}}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.plants))return s}catch(e){}return demo()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){toast("本机存储已满，请先导出备份")}}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
let toastT;function toast(m){const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),2600)}
function uid(){return "p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function badge(st){return st==="overdue"?'<span class="badge bad">该浇了（已逾期）</span>':st==="today"?'<span class="badge warn">今天浇</span>':st==="tomorrow"?'<span class="badge ok">明天浇</span>':'<span class="badge ok">还不用浇</span>'}
function plantCard(p,compact){
 const crop=C.cropById(p.cropId);if(!crop)return"";
 const ws=C.waterStatus(p),iv=C.waterInterval(crop,p.potL,p.sunH,new Date().getMonth()+1,p.adapt);
 const tl=compact?"":'<div class="timeline">'+C.timeline(p).map(e=>"<span>"+esc(e.date.slice(5))+" "+esc(e.label)+"</span>").join("")+"</div>";
 return '<div class="plant"><div class="plantHead"><b>'+esc(p.nick||crop.name)+'</b>'+badge(ws.state)+'</div>'
 +'<div class="meta">'+esc(crop.name)+" · "+esc(C.stageOf(p))+" · "+esc(p.loc||"未填位置")+"<br>约每 <b>"+iv+" 天</b>浇一次，下次 <b>"+esc(ws.due||"—")+"</b>；上次 "+esc(p.lastWater||"未记录")+"<br>小贴士："+esc(crop.tip)+"</div>"+tl
 +'<div class="row wrap"><button class="small primary" data-act="water" data-id="'+p.id+'">浇了</button>'
 +'<button class="small" data-act="dry" data-id="'+p.id+'">早就干了</button>'
 +'<button class="small" data-act="wet" data-id="'+p.id+'">还湿着，先不浇</button>'
 +(compact?"":'<button class="small ghost" data-act="del" data-id="'+p.id+'">移除</button>')+"</div></div>";
}
function render(){
 $("region").value=state.region||"huadong";
 const due=state.plants.filter(p=>["overdue","today"].includes(C.waterStatus(p).state));
 $("overview").textContent=state.plants.length?("共 "+state.plants.length+" 盆，今天要浇 "+due.length+" 盆。"):"";
 $("today").innerHTML=due.length?due.map(p=>plantCard(p,true)).join(""):'<p class="muted">今天没有要浇的，看看土、晒晒太阳就好。</p>';
 $("plants").innerHTML=state.plants.map(p=>plantCard(p,false)).join("");
 $("empty").hidden=state.plants.length>0;
 $("harvestSel").innerHTML=state.plants.map(p=>{const c=C.cropById(p.cropId);return '<option value="'+p.id+'">'+esc(p.nick||(c?c.name:""))+"</option>"}).join("");
 const hs=C.harvestStats(state.harvests);
 const top=Object.entries(hs.byCrop).sort((a,b)=>b[1]-a[1])[0];
 $("harvestStat").innerHTML="<div><small>累计收获</small><strong>"+(hs.grams>=1000?(hs.grams/1000).toFixed(2)+" kg":hs.grams+" g")+"</strong></div>"
  +"<div><small>记录次数</small><strong>"+hs.count+"</strong></div>"
  +"<div><small>摘得最多</small><strong>"+esc(top?top[0]:"—")+"</strong></div>";
 renderRec();renderFit();
}
function renderRec(){
 const month=new Date().getMonth()+1;
 const list=C.recommend(+$("recPot").value||10,+$("recSun").value||0,state.region,month,8);
 $("recList").innerHTML=list.map(function(r){return '<div class="recRow"><div><b>'+esc(r.crop.name)+'</b> <span class="muted">'+esc(r.reasons.join(" / "))+" · 约"+r.crop.harvest+"天可摘"+'</span></div><span class="score">'+r.score+' 分</span></div>'}).join("");
}
function renderFit(){
 const crop=C.cropById($("cropSel").value);if(!crop)return;
 const f=C.fitScore(crop,+$("potL").value||0,+$("sunH").value||0,state.region,new Date().getMonth()+1);
 const n=C.plantsPerPot(crop,+$("potD").value||0);
 $("fitHint").innerHTML="<b>"+esc(crop.name)+"</b> 适合度 <b>"+f.score+" 分</b>（"+esc(f.reasons.join(" · "))+"）；这个盆大约种 <b>"+n+" 株</b>；约每 "+C.waterInterval(crop,+$("potL").value,+$("sunH").value,new Date().getMonth()+1,1)+" 天浇一次。"+esc(crop.tip)+"。";
}
function download(name,text,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:type||"text/plain;charset=utf-8"}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function init(){
 $("cropSel").innerHTML=C.CROPS.map(c=>'<option value="'+c.id+'">'+esc(c.name)+"</option>").join("");
 $("sowDate").value=C.todayStr();
 const t=new Date();$("handStart").value=C.fmt(C.addDays(t,1));$("handEnd").value=C.fmt(C.addDays(t,7));
 if(localStorage.getItem("balconygrow-theme"))document.documentElement.dataset.theme=localStorage.getItem("balconygrow-theme");
 render();
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button[data-act]");if(!b)return;
 const p=state.plants.find(x=>x.id===b.dataset.id);if(!p)return;
 if(b.dataset.act==="water"){p.lastWater=C.todayStr();toast("浇好了，下次会按新节奏提醒")}
 else if(b.dataset.act==="dry"){p.adapt=C.adaptAfter(p.adapt,"dry");p.lastWater=C.todayStr();toast("记下了，以后浇得勤一点")}
 else if(b.dataset.act==="wet"){p.adapt=C.adaptAfter(p.adapt,"wet");toast("好，间隔拉长一点")}
 else if(b.dataset.act==="del"){if(!confirm("移除「"+(p.nick||"这一盆")+"」？收获记录会保留。"))return;state.plants=state.plants.filter(x=>x.id!==p.id);toast("已移除")}
 save();render();
});
$("addBtn").onclick=()=>{
 const p={id:uid(),cropId:$("cropSel").value,nick:$("nick").value.trim(),sowDate:$("sowDate").value,
  potL:+$("potL").value,potD:+$("potD").value,sunH:+$("sunH").value,loc:$("loc").value.trim(),lastWater:C.todayStr(),adapt:1};
 const err=C.validatePlant(p);$("errBox").textContent=err;if(err)return;
 if(!p.nick)p.nick=C.cropById(p.cropId).name;
 state.plants.push(p);save();render();toast("种下了，浇水节奏已排好");
};
$("pasteBtn").onclick=()=>{$("pasteBox").hidden=!$("pasteBox").hidden};
$("pasteGo").onclick=()=>{
 const r=C.parsePaste($("pasteText").value);
 r.plants.forEach(p=>{p.id=uid();p.potD=30;state.plants.push(p)});
 save();render();
 $("pasteMsg").textContent="导入 "+r.plants.length+" 盆"+(r.errors.length?"；"+r.errors.join("；"):"");
};
$("region").onchange=e=>{state.region=e.target.value;save();render()};
$("demoBtn").onclick=()=>{if(confirm("恢复示例会覆盖当前菜园，确定？")){state=demo();save();render()}};
["cropSel","potL","potD","sunH"].forEach(id=>$(id).addEventListener("input",renderFit));
["recSun","recPot"].forEach(id=>$(id).addEventListener("input",renderRec));
$("harvestBtn").onclick=()=>{
 const p=state.plants.find(x=>x.id===$("harvestSel").value),g=+$("harvestG").value;
 if(!p){$("harvestMsg").textContent="先种一盆再记收获";return}
 if(!(g>0)){$("harvestMsg").textContent="填一下这次摘了多少克";return}
 state.harvests.push({cropName:C.cropById(p.cropId).name,grams:g,date:C.todayStr()});
 save();render();$("harvestG").value="";$("harvestMsg").textContent="记好了，丰收快乐";
};
$("handBtn").onclick=()=>{
 const txt=C.handoverText(state.plants,$("handStart").value,$("handEnd").value);
 $("handText").value=txt||"日期不对：回来日不能早于出门日。";
};
$("copyHand").onclick=async()=>{
 if(!$("handText").value)$("handBtn").click();
 try{await navigator.clipboard.writeText($("handText").value);toast("清单已复制")}
 catch(e){$("handText").select();toast("已选中，长按复制即可")}
};
$("csvBtn").onclick=()=>download("balconygrow.csv","﻿"+C.plantsCsv(state.plants),"text/csv;charset=utf-8");
$("jsonBtn").onclick=()=>download("balconygrow-backup.json",JSON.stringify(state,null,2),"application/json");
$("jsonFile").onchange=e=>{
 const f=e.target.files[0];if(!f)return;
 f.text().then(t=>{const s=JSON.parse(t);
  if(!s||!Array.isArray(s.plants))throw new Error("bad");
  state={region:s.region||"huadong",plants:s.plants.filter(p=>C.cropById(p.cropId)),harvests:Array.isArray(s.harvests)?s.harvests:[]};
  save();render();toast("备份已导入")}).catch(()=>toast("这个文件不是有效的备份"));
};
$("printBtn").onclick=()=>window.print();
$("themeBtn").onclick=()=>{
 const cur=document.documentElement.dataset.theme;
 const next=cur==="dark"?"light":"dark";
 document.documentElement.dataset.theme=next;localStorage.setItem("balconygrow-theme",next);
};
init();
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
