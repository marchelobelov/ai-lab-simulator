const assert = require('node:assert/strict');
const fs=require('node:fs');
const G=eval(fs.readFileSync('src/engine.js','utf8')+'\nGAME;');
function advance(s,strategy=0){
  if(G.upcoming(s)) assert(G.eventChoice(s,s.cash>=8000?0:1));
  if(s.alert) assert(G.securityResponse(s,strategy));
  assert(G.next(s));
  const p=s.report;
  assert.equal(p.cashStart+p.revenue-p.runningCosts-p.investment,p.closing);
  assert.equal(s.cash,p.closing);
  assert(p.load+p.training+p.engineering+p.protectedLoad<=p.infra.total);
}
const base=G.create();
const best=G.recommend(base);
assert(best.profit>=G.planned(base).profit);
for(let price=3;price<=40;price++) assert(G.planned(base,price).profit<=best.profit);
const capacity=G.capacity(base).total;
G.buy(base,'servers'); assert(G.capacity(base).total>capacity);
const capped=G.capacity(base).total;
G.buy(base,'power'); assert.equal(G.capacity(base).total,capped);
G.buy(base,'cooling'); assert(G.capacity(base).total>capped);
base.subscription=true;
const subscriptions=G.planned(base);
assert(subscriptions.subscriptionRevenue>0);
assert.equal(subscriptions.served,subscriptions.tokenServed+2*subscriptions.subscribersServed);
assert(G.startResearch(base,{architecture:'new',iterations:2,budget:8000,compute:600}));
assert(G.planned(base).training>0);
while(base.lab) advance(base);
assert(base.ready.scores[0]>base.active.scores[0]);
const earlierCandidate=base.ready;
assert(G.startResearch(base,{architecture:'tune',iterations:1,budget:4000,compute:600},true));
while(base.lab) advance(base);
assert.equal(base.ready.name,earlierCandidate.name);
assert(base.ready.scores[0]>earlierCandidate.scores[0]);
assert(G.release(base));
const portfolio=G.planned(base);
assert(base.legacy.name==='Atlas 01');
assert(portfolio.legacyRevenue>0);
assert(portfolio.legacyCost<portfolio.modernCost);
base.retain=false;assert.equal(G.planned(base).legacyDemand,0);
while(base.month<6) advance(base);
assert(G.startEngineering(base,'batching'));
assert(!G.startEngineering(base,'cache'));
assert(G.planned(base).engineering>0);
assert(G.planned(base).available< G.planned(base).infra.total-G.planned(base).training);
while(base.engineering)advance(base);
assert(G.planned(base).modernCost<portfolio.modernCost);

const alert=G.create();
alert.month=15;alert.active.scores=[118,117,117];
alert.risk=51;alert.inference='deep';alert.agents=true;alert.teams.safety=4;alert.safetyBudget=5000;
advance(alert);assert(alert.alert);assert.equal(G.next(alert),false);
const deep=G.planned(alert), oldrisk=alert.risk;
assert(G.securityResponse(alert,0));assert.equal(alert.restrictions,2);
assert(G.planned(alert).riskDelta<deep.riskDelta);
assert(G.planned(alert).modernCost<deep.modernCost);
assert(alert.risk<oldrisk);
advance(alert);advance(alert);assert.equal(alert.restrictions,0);
alert.alert={risk:72};const trust=alert.trust;assert(G.securityResponse(alert,2));assert.equal(alert.incidents,1);assert.equal(alert.trust,trust-17);
alert.alert={risk:72};alert.cash=64000;assert(G.securityResponse(alert,1));assert(G.planned(alert).protectedLoad>0);

function game(choices){
  const s=G.create();
  s.rent=2;s.subscription=true;s.subPrice=27;G.hire(s,'research');
  const log=[];
  while(s.stage==='playing'){
    if(G.upcoming(s))G.eventChoice(s,s.cash>=9000?0:1);
    if(s.alert)G.securityResponse(s,s.cash>125000?1:0);
    if(s.ready)G.release(s);
    choices(s);
    advance(s);
    log.push({month:s.report.month,score:s.active.scores[0], cash:s.cash,share:Math.round(s.report.share*100),project:s.engineering?.id, risk:s.risk,releases:s.released, capacity:s.report.infra.total});
  }
  return {s,log};
}
const leader=game(s=>{
  s.price=s.month<19?Math.min(26,G.recommend(s).price):16;
  if(s.month===4)s.rent++;
  if(s.month>=6&&s.month<=12&&s.cash>33000&&s.teams.safety<2) G.hire(s,'safety');
  if(!s.engineering&&s.cash>33000){
    for(const id of ['batching','cache','campus','math','data','isolation','compression']){
      if(s.cash>G.projects[id].cost+18000&&G.startEngineering(s,id))break;
    }
  }
  if(s.cash>43000&&s.month>=12){G.launchProduct(s,'agents');G.launchProduct(s,'audits');}
  if(!s.lab&&s.cash>=28000&&s.month<=22&&(s.month-1)%2===0){
    G.startResearch(s,{architecture:'new',iterations:2,budget:8000,compute:1100});
  }
  const p=G.planned(s);
  if(s.month>=5&&s.rent<5&&s.cash>33000&&p.available-p.load<240)s.rent++;
  if(s.cash>48000&&p.available-p.load<220&&p.infra.total<10500){
    G.buy(s,'servers');
    if(s.assets.servers*850+450>s.assets.power*900+1100) G.buy(s,'power');
    if(s.assets.servers*850+450>s.assets.cooling*900+1100) G.buy(s,'cooling');
  }
});
console.log('Growth scenario:',leader.s.stage,leader.s.active.scores,leader.s.projects,leader.s.agents,leader.s.audits);
console.log('Month 12 vs 24:',leader.log[11],leader.log[23]);
assert.equal(leader.s.stage,'leader');
assert(leader.log[11].score<G.scale*.85);
assert(leader.s.released>leader.log[11].releases);
assert(leader.s.projects.campus);
assert(leader.s.agents&&leader.s.audits);
const takeover=game(s=>{
  if(!s.lab&&!s.released)G.startResearch(s,{architecture:'tune',iterations:1,budget:4500,compute:600});
  if(s.released)s.delegation=2;
});
assert.equal(takeover.s.stage,'takeover');
const bankrupt=G.create();bankrupt.rent=6;bankrupt.price=40;bankrupt.ad=10000;
while(bankrupt.stage==='playing') advance(bankrupt);
assert.equal(bankrupt.stage,'bankrupt');
console.log('Engine, portfolio, projects, pricing, risk responses and endings passed.');
