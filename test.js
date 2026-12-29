"use strict";
const C=require("./core.js");let n=0,fail=0;
function ok(c,m){n++;if(!c){fail++;console.error("FAIL",m)}}
function eq(a,b,m){ok(a===b,m+" got "+a+" want "+b)}
const tomato=C.cropById("tomato"),lettuce=C.cropById("lettuce");
// interval model monotonicity
ok(C.waterInterval(tomato,20,6,4,1)>C.waterInterval(tomato,5,6,4,1),"bigger pot longer");
ok(C.waterInterval(tomato,10,6,7,1)<C.waterInterval(tomato,10,6,1,1),"summer shorter");
ok(C.waterInterval(tomato,10,9,4,1)<C.waterInterval(tomato,10,3,4,1),"more sun shorter");
eq(C.waterInterval(tomato,10,6,4,1),2,"base interval");
ok(C.waterInterval(tomato,10000,14,7,2)<=21&&C.waterInterval(tomato,.1,0,1,.5)>=1,"clamp");
// adapt learning bounds
eq(C.adaptAfter(1,"dry"),.85,"dry shorten");eq(C.adaptAfter(1,"wet"),1.2,"wet lengthen");
let a=1;for(let i=0;i<50;i++)a=C.adaptAfter(a,"dry");eq(a,.5,"adapt floor");
a=1;for(let i=0;i<50;i++)a=C.adaptAfter(a,"wet");eq(a,2,"adapt ceil");
// dates
eq(C.fmt(C.addDays(C.parseDate("2026-02-28"),1)),"2026-03-01","leap-ish add");
eq(C.parseDate("2026-02-30"),null,"invalid date rejected");
eq(C.diffDays(C.parseDate("2026-03-01"),C.parseDate("2026-03-10")),9,"diff");
// status
const now=C.parseDate("2026-04-10");
const p={cropId:"tomato",sowDate:"2026-03-15",potL:10,sunH:6,lastWater:"2026-04-08",adapt:1};
eq(C.waterStatus(p,now).state,"today","due today");
eq(C.waterStatus({...p,lastWater:"2026-04-05"},now).state,"overdue","overdue");
eq(C.waterStatus({...p,lastWater:"2026-04-10"},now).due,"2026-04-12","next date");
// fit & recommend
ok(C.fitScore(tomato,12,6,"huadong",4).score===100,"perfect fit");
ok(C.fitScore(tomato,2,2,"huadong",12).score<50,"bad fit low");
const rec=C.recommend(10,6,"huadong",4,8);eq(rec.length,8,"rec count");
for(let i=1;i<rec.length;i++)ok(rec[i-1].score>=rec[i].score,"rec sorted");
ok(C.inSowWindow(tomato,"huadong",4)&&!C.inSowWindow(tomato,"huadong",12),"sow window");
ok(C.sowWindow(tomato,"huanan")[0]<C.sowWindow(tomato,"north")[0],"south earlier");
// plants per pot
ok(C.plantsPerPot(lettuce,45)>C.plantsPerPot(lettuce,20),"bigger pot more plants");
eq(C.plantsPerPot(tomato,10),1,"at least one");
// timeline & stage
const tl=C.timeline(p);eq(tl[0].date,"2026-03-15","timeline start");
ok(tl[tl.length-1].date>tl[0].date,"timeline ordered end");
ok(C.stageOf(p,now).includes("生长中"),"stage growing");
ok(C.stageOf({...p,sowDate:"2026-01-01"},C.parseDate("2026-03-20")).includes("采收"),"stage harvest");
// handover
const hand=C.handoverText([{...p,nick:"番茄",loc:"南阳台"}],"2026-04-11","2026-04-17",now);
ok(hand.includes("番茄")&&hand.includes("04-12")&&hand.includes("04-14"),"handover dates: "+hand);
eq(C.handoverText([p],"2026-04-17","2026-04-11",now),"","handover bad range");
// harvest, csv, paste, validate
const hs=C.harvestStats([{cropName:"生菜",grams:300},{cropName:"生菜",grams:200}]);eq(hs.grams,500,"harvest sum");
ok(C.csvEscape("=SUM(A1)").startsWith("'="),"csv injection guard");
ok(C.plantsCsv([p],now).includes("小番茄"),"csv content");
const parsed=C.parsePaste("小番茄 2026-03-15 10 6 南阳台\n不存在的菜 2026-01-01\n生菜");
eq(parsed.plants.length,2,"paste ok count");eq(parsed.errors.length,1,"paste error count");
eq(C.validatePlant(p),"","valid plant");ok(C.validatePlant({...p,potL:0})!=="","invalid pot");
// fuzz invariants
let seed=42;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
for(let i=0;i<300;i++){
 const c=C.CROPS[Math.floor(rnd()*C.CROPS.length)];
 const iv=C.waterInterval(c,rnd()*50,rnd()*14,1+Math.floor(rnd()*12),.5+rnd()*1.5);
 ok(iv>=1&&iv<=21,"fuzz interval range");
 const f=C.fitScore(c,rnd()*30,rnd()*12,"huadong",1+Math.floor(rnd()*12));
 ok(f.score>=0&&f.score<=100,"fuzz fit range");
 const pl={cropId:c.id,sowDate:"2026-03-01",potL:5+rnd()*15,sunH:6,lastWater:"2026-04-01",adapt:1};
 ok(!!C.waterStatus(pl,now).due,"fuzz due exists");
}
console.log(n+" assertions, "+fail+" failed");
process.exit(fail?1:0);
