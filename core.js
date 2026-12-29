"use strict";
/* BalconyGrow core — pure logic, no DOM. Crop params are general home-gardening
   reference values written for this project, not a substitute for local advice. */
const CROPS=[
{id:"tomato",name:"小番茄",sun:6,water:2,germ:8,harvest:70,harvestSpan:45,pot:10,space:40,sow:[3,5],tip:"打侧枝、绑蔓，结果期别缺水"},
{id:"cucumber",name:"黄瓜",sun:6,water:1.5,germ:5,harvest:50,harvestSpan:40,pot:15,space:45,sow:[4,6],tip:"搭架引蔓，勤摘嫩瓜"},
{id:"pepper",name:"辣椒",sun:6,water:3,germ:12,harvest:80,harvestSpan:60,pot:8,space:35,sow:[3,5],tip:"怕涝，土表干了再浇透"},
{id:"eggplant",name:"茄子",sun:6,water:2.5,germ:10,harvest:75,harvestSpan:50,pot:12,space:45,sow:[3,5],tip:"喜肥喜水，摘除老叶通风"},
{id:"lettuce",name:"生菜",sun:4,water:2,germ:5,harvest:35,harvestSpan:25,pot:4,space:20,sow:[2,10],tip:"怕热，夏天遮阴、少量多次播"},
{id:"spinach",name:"菠菜",sun:4,water:2.5,germ:7,harvest:40,harvestSpan:20,pot:4,space:15,sow:[9,11],tip:"喜凉，秋播品质最好"},
{id:"pakchoi",name:"小白菜",sun:4,water:2,germ:4,harvest:30,harvestSpan:15,pot:4,space:15,sow:[3,10],tip:"长得快，防虫网比打药省心"},
{id:"radish",name:"樱桃萝卜",sun:4,water:2,germ:4,harvest:28,harvestSpan:10,pot:3,space:8,sow:[3,10],tip:"土要松，间苗后膨大快"},
{id:"carrot",name:"胡萝卜",sun:5,water:3,germ:12,harvest:80,harvestSpan:25,pot:8,space:8,sow:[3,4],tip:"深盆松土，出苗慢别放弃"},
{id:"scallion",name:"小葱",sun:5,water:3,germ:8,harvest:45,harvestSpan:90,pot:3,space:6,sow:[3,10],tip:"剪叶留根，能吃好几茬"},
{id:"garlic",name:"蒜苗",sun:4,water:3,germ:7,harvest:30,harvestSpan:30,pot:3,space:6,sow:[9,11],tip:"秋播，蒜瓣尖朝上"},
{id:"basil",name:"罗勒",sun:6,water:2,germ:7,harvest:40,harvestSpan:60,pot:4,space:20,sow:[4,7],tip:"勤摘心，掐掉花穗叶子更香"},
{id:"mint",name:"薄荷",sun:4,water:2,germ:10,harvest:45,harvestSpan:120,pot:4,space:25,sow:[3,9],tip:"根系霸道，务必单独一盆"},
{id:"cilantro",name:"香菜",sun:4,water:2.5,germ:10,harvest:40,harvestSpan:20,pot:3,space:8,sow:[3,5],tip:"种子碾成两半出苗齐，怕热"},
{id:"strawberry",name:"草莓",sun:6,water:2,germ:14,harvest:90,harvestSpan:45,pot:5,space:25,sow:[9,10],tip:"秋栽苗，果别沾土防烂"},
{id:"bean",name:"四季豆",sun:6,water:2.5,germ:6,harvest:55,harvestSpan:35,pot:10,space:30,sow:[4,7],tip:"搭架，豆荚嫩时勤摘"},
{id:"pea",name:"豌豆尖",sun:4,water:2.5,germ:6,harvest:30,harvestSpan:40,pot:5,space:10,sow:[10,12],tip:"秋冬掐尖，越掐越发"},
{id:"potato",name:"土豆",sun:6,water:3.5,germ:14,harvest:90,harvestSpan:15,pot:20,space:35,sow:[2,3],tip:"深袋培土，见花后控水"},
{id:"sweetpotato",name:"红薯叶",sun:6,water:3,germ:10,harvest:40,harvestSpan:80,pot:15,space:40,sow:[4,6],tip:"扦插成活快，摘叶促分枝"},
{id:"okra",name:"秋葵",sun:6,water:2.5,germ:8,harvest:60,harvestSpan:50,pot:10,space:40,sow:[4,6],tip:"果长到8厘米左右就摘"},
{id:"kale",name:"羽衣甘蓝",sun:5,water:3,germ:6,harvest:55,harvestSpan:90,pot:8,space:35,sow:[8,10],tip:"耐寒，掰外叶留心继续长"},
{id:"chive",name:"韭菜",sun:5,water:3,germ:10,harvest:60,harvestSpan:180,pot:5,space:10,sow:[3,9],tip:"割后补肥，一年多茬"},
{id:"ginger",name:"生姜",sun:4,water:3.5,germ:20,harvest:150,harvestSpan:30,pot:12,space:25,sow:[4,5],tip:"喜阴湿，培土防姜块见光"},
{id:"lemon",name:"柠檬（盆栽）",sun:6,water:4,germ:14,harvest:240,harvestSpan:90,pot:20,space:60,sow:[3,5],tip:"买嫁接苗，冬季防冻入室"},
];
const REGIONS={north:{name:"东北/西北",shift:1},huabei:{name:"华北",shift:0.5},huadong:{name:"华东/华中",shift:0},xinan:{name:"西南",shift:-0.5},huanan:{name:"华南",shift:-1}};
function cropById(id){return CROPS.find(c=>c.id===id)||null}
function cropByName(n){n=String(n||"").trim();return CROPS.find(c=>c.name===n||c.name.startsWith(n))||null}
function parseDate(s){if(!s)return null;const m=String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return null;const d=new Date(+m[1],+m[2]-1,+m[3]);return(d.getFullYear()==+m[1]&&d.getMonth()==+m[2]-1&&d.getDate()==+m[3])?d:null}
function fmt(d){if(!d)return"";const p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())}
function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+Math.round(n));return x}
function diffDays(a,b){return Math.round((new Date(b.getFullYear(),b.getMonth(),b.getDate())-new Date(a.getFullYear(),a.getMonth(),a.getDate()))/864e5)}
function todayStr(now){return fmt(now||new Date())}
function clamp(v,lo,hi){return Math.min(hi,Math.max(lo,v))}
function seasonFactor(month){if(month>=6&&month<=8)return .7;if(month===12||month<=2)return 1.4;return 1}
/* Watering interval in days: crop thirst × pot size × sun × season × learned adapt */
function waterInterval(crop,potL,sunH,month,adapt){
  if(!crop)return 3;
  const potF=clamp(Math.sqrt((+potL||crop.pot)/crop.pot),.6,1.6);
  const sunF=clamp(1-( (+sunH||crop.sun)-crop.sun)*.06,.8,1.25);
  const v=crop.water*potF*sunF*seasonFactor(month)*(+adapt||1);
  return Math.round(clamp(v,1,21)*10)/10;
}
function nextWaterDate(plant,now){
  const crop=cropById(plant.cropId);if(!crop)return null;
  const base=parseDate(plant.lastWater)||parseDate(plant.sowDate);if(!base)return null;
  const iv=waterInterval(crop,plant.potL,plant.sunH,(now||new Date()).getMonth()+1,plant.adapt);
  return addDays(base,Math.max(1,Math.round(iv)));
}
function waterStatus(plant,now){
  now=now||new Date();const due=nextWaterDate(plant,now);if(!due)return{state:"unknown",due:null,days:0};
  const d=diffDays(now,due);
  return{state:d<0?"overdue":d===0?"today":d===1?"tomorrow":"ok",due:fmt(due),days:d};
}
/* Feedback learning: soil already dry -> shorten; still wet -> lengthen */
function adaptAfter(adapt,feedback){
  let a=+adapt||1;
  if(feedback==="dry")a*=.85;else if(feedback==="wet")a*=1.2;else if(feedback==="ok")a*=1;
  return Math.round(clamp(a,.5,2)*100)/100;
}
function sowWindow(crop,region){
  const shift=(REGIONS[region]||REGIONS.huadong).shift;
  let a=crop.sow[0]+shift,b=crop.sow[1]+shift;
  return[clamp(Math.round(a),1,12),clamp(Math.round(b),1,12)];
}
function inSowWindow(crop,region,month){const[a,b]=sowWindow(crop,region);return a<=b?(month>=a&&month<=b):(month>=a||month<=b)}
function fitScore(crop,potL,sunH,region,month){
  let score=100;const reasons=[];
  const sun=+sunH||0,pot=+potL||0;
  if(sun>=crop.sun)reasons.push("日照够");else{score-=(crop.sun-sun)*12;reasons.push("日照少"+(crop.sun-sun)+"小时")}
  if(pot>=crop.pot)reasons.push("盆够大");else{score-=Math.round((1-pot/crop.pot)*30);reasons.push("盆偏小（建议≥"+crop.pot+"L）")}
  if(inSowWindow(crop,region,month))reasons.push("正当播种季");else{score-=25;const[a,b]=sowWindow(crop,region);reasons.push("播种季在"+a+"–"+b+"月")}
  return{score:clamp(Math.round(score),0,100),reasons};
}
function recommend(potL,sunH,region,month,limit){
  return CROPS.map(c=>({crop:c,...fitScore(c,potL,sunH,region,month)}))
    .sort((x,y)=>y.score-x.score||x.crop.harvest-y.crop.harvest).slice(0,limit||8);
}
function plantsPerPot(crop,diameterCm){
  const d=+diameterCm||0;if(!crop||d<=0)return 1;
  const area=Math.PI*(d/2)*(d/2);
  return Math.max(1,Math.floor(area/(crop.space*crop.space)*1.4));
}
function timeline(plant){
  const crop=cropById(plant.cropId),sow=parseDate(plant.sowDate);
  if(!crop||!sow)return[];
  const ev=[{date:fmt(sow),label:"播种/定植"}];
  ev.push({date:fmt(addDays(sow,crop.germ)),label:"预计出芽（约"+crop.germ+"天）"});
  if(crop.harvest>45)ev.push({date:fmt(addDays(sow,Math.round(crop.harvest*.35))),label:"追肥/整枝关键期"});
  ev.push({date:fmt(addDays(sow,crop.harvest)),label:"预计开始采收"});
  ev.push({date:fmt(addDays(sow,crop.harvest+crop.harvestSpan)),label:"采收期大致结束"});
  return ev;
}
function stageOf(plant,now){
  const crop=cropById(plant.cropId),sow=parseDate(plant.sowDate);now=now||new Date();
  if(!crop||!sow)return"未知";
  const age=diffDays(sow,now);
  if(age<0)return"还没种";
  if(age<crop.germ)return"等出芽 · 第"+age+"天";
  if(age<crop.harvest)return"生长中 · 第"+age+"天";
  if(age<=crop.harvest+crop.harvestSpan)return"采收期 · 第"+age+"天";
  return"已过采收期 · 第"+age+"天";
}
/* Handover card for a neighbour while travelling */
function handoverText(plants,startStr,endStr,now){
  const start=parseDate(startStr),end=parseDate(endStr);
  if(!start||!end||diffDays(start,end)<0)return"";
  const lines=["【阳台代浇清单】"+startStr+" 至 "+endStr,"浇水原则：早上或傍晚浇，浇到盆底微微出水；下雨天可跳过露天盆。"];
  let any=false;
  for(const p of plants){
    const crop=cropById(p.cropId);if(!crop)continue;
    const iv=Math.max(1,Math.round(waterInterval(crop,p.potL,p.sunH,start.getMonth()+1,p.adapt)));
    let d=nextWaterDate(p,now||start);
    if(!d)d=start;
    while(diffDays(d,start)>0)d=addDays(d,iv);
    const dates=[];
    while(diffDays(d,end)>=0){if(diffDays(start,d)>=0)dates.push(fmt(d).slice(5));d=addDays(d,iv);if(dates.length>60)break}
    if(dates.length){any=true;lines.push("· "+(p.nick||crop.name)+"（"+crop.name+(p.loc?"，"+p.loc:"")+"）："+dates.join("、")+" 浇水");}
  }
  if(!any)lines.push("这段时间没有需要浇水的盆，帮忙看一眼就行，谢谢！");
  lines.push("谢谢帮忙，回来请你吃菜！");
  return lines.join("\n");
}
function harvestStats(logs){
  let grams=0;const byCrop={};
  for(const l of logs||[]){const g=+l.grams||0;grams+=g;byCrop[l.cropName]=(byCrop[l.cropName]||0)+g}
  return{grams,count:(logs||[]).length,byCrop};
}
function csvEscape(v){let s=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}
function plantsCsv(plants,now){
  const rows=[["昵称","作物","播种日","盆容积L","日照小时","位置","阶段","下次浇水"]];
  for(const p of plants){const c=cropById(p.cropId);rows.push([p.nick||"",c?c.name:p.cropId,p.sowDate,p.potL,p.sunH,p.loc||"",stageOf(p,now),waterStatus(p,now).due||""])}
  return rows.map(r=>r.map(csvEscape).join(",")).join("\n");
}
function parsePaste(text){
  const out=[],errors=[];
  String(text||"").split(/\n/).map(s=>s.trim()).filter(Boolean).forEach((line,i)=>{
    const parts=line.split(/[\s,，\t]+/).filter(Boolean);
    const crop=cropByName(parts[0]);
    if(!crop){errors.push("第"+(i+1)+"行：没认出作物「"+(parts[0]||"")+"」");return}
    out.push({cropId:crop.id,nick:crop.name,sowDate:parseDate(parts[1])?parts[1]:todayStr(),
      potL:clamp(+parts[2]||crop.pot,0.5,200),sunH:clamp(+parts[3]||crop.sun,0,14),loc:parts[4]||"",lastWater:"",adapt:1});
  });
  return{plants:out,errors};
}
function validatePlant(p){
  if(!cropById(p.cropId))return"请选择作物";
  if(!parseDate(p.sowDate))return"播种日期不对";
  if(!(+p.potL>0))return"盆容积要大于 0";
  if(+p.sunH<0||+p.sunH>14)return"日照小时在 0–14 之间";
  return"";
}
const BalconyCore={CROPS,REGIONS,cropById,cropByName,parseDate,fmt,addDays,diffDays,todayStr,clamp,seasonFactor,waterInterval,nextWaterDate,waterStatus,adaptAfter,sowWindow,inSowWindow,fitScore,recommend,plantsPerPot,timeline,stageOf,handoverText,harvestStats,csvEscape,plantsCsv,parsePaste,validatePlant};
if(typeof module!=="undefined"&&module.exports)module.exports=BalconyCore;
