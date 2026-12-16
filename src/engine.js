const GAME = (() => {
  const MONTHS = 24;
  const teams = {
    research: { name:'Исследования', cost:2400, hire:3800, max:5 },
    marketing:{ name:'Маркетинг', cost:1800, hire:2800, max:4 },
    safety:{ name:'Безопасность', cost:2100, hire:3200, max:4 }
  };
  const assets = {
    servers:{name:'Серверная стойка', cost:11500, upkeep:900, step:850, max:8},
    power:{name:'Энергомодуль', cost:6500, upkeep:350, step:900, max:8},
    cooling:{name:'Контур охлаждения', cost:7500, upkeep:400, step:900, max:8}
  };
  const firms = [
    {name:'Meridian AI', scores:[45,48,42], volume:1480, releases:[3,7,11,15,19,23]},
    {name:'Helix Systems', scores:[37,39,42], volume:1120, releases:[4,8,12,16,20,24]}
  ];
  const scale=160;
  const modes={
    fast:{name:'Экономный', load:.76, demand:.90, risk:-6},
    standard:{name:'Сбалансированный', load:1, demand:1, risk:0},
    deep:{name:'Глубокий', load:1.32, demand:1.24, risk:8}
  };
  const projects={
    batching:{name:'Пакетный инференс', cost:14500, months:2, month:6, load:250, detail:'Текущая и архивная модели используют на 18% меньше вычислений.'},
    cache:{name:'Кэш контекста', cost:28500, months:3, month:10, load:420, need:'batching', detail:'Ещё 18% экономии вычислений в чате.'},
    compression:{name:'Квантизация архива', cost:19500, months:2, month:10, load:350, need:'batching', detail:'Архив использует на 28% меньше вычислений. Платный аудит тоже становится дешевле в обслуживании.'},
    campus:{name:'Второй вычислительный модуль', cost:52000, months:3, month:14, load:650, need:'cache', detail:'Открывает ещё 4 улучшения серверов, питания и охлаждения. Подключение добавляет 900 тыс. единиц мощности.'},
    math:{name:'Группа математики', cost:22500, months:2, month:9, load:300, detail:'Исследования быстрее на 100 ед. за месяц, улучшение модели сильнее на задачах логики.'},
    data:{name:'Группа данных', cost:27000, months:3, month:12, load:420, need:'math', detail:'Улучшает прирост по коду и надёжности и снижает рост риска на 4 п. за месяц.'},
    isolation:{name:'Изоляция инструментов', cost:25500, months:2, month:11, load:350, detail:'Снижает рост риска на 7 п. и позволяет агентам безопасно расти.'}
  };
  const products={
    agents:{name:'Агентские сервисы', cost:18000, month:10, score:70, detail:'Продаёт выполнение задач. Требует больше вычислений, чем чат, и повышает нагрузку на защиту.'},
    audits:{name:'Аудит моделей', cost:18500, month:12, team:2, detail:'Коммерческий аудит ИИ-систем. Создаёт спрос на вычисления и повышает готовность к кризисам.'}
  };
  const responses=[
    {name:'Временно ограничить режим', detail:'2 месяца экономного режима · доверие +2 · риск −44', cost:0},
    {name:'Выделить мощности на защиту', detail:'− ₡19 000 · часть мощности на защиту 3 месяца · риск −61', cost:19000},
    {name:'Оставить всё как есть', detail:'Инцидент · доверие −17 · риск −32', cost:0}
  ];
  const events = [
    {month:5, name:'Инцидент в каталоге моделей', body:'После работы с вашей моделью сторонний каталог обнаружил нарушение правил доступа. Партнёры ждут реакции.', options:[
      {label:'Приостановить интеграцию и расследовать', detail:'− ₡4 000 · доверие +10 · спрос −12% в этом месяце', cost:4000, trust:10, reach:.88},
      {label:'Ограничиться сообщением партнёрам', detail:'₡0 · доверие −12', cost:0, trust:-12}
    ]},
    {month:10, name:'Спрос из нового региона', body:'В регионе, где сервис официально недоступен, быстро растёт число запросов. Понадобится локальная поддержка.', options:[
      {label:'Открыть пилот в регионе', detail:'− ₡6 500 · спрос +9% до конца партии', cost:6500, market:.09},
      {label:'Отложить запуск и обновить правила доступа', detail:'₡0 · доверие +5', cost:0, trust:5}
    ]},
    {month:15, name:'Ограничение поставок чипов', body:'Основной поставщик заморозил новые отгрузки. Альтернативный поставщик готов исполнить контракт с доплатой.', options:[
      {label:'Заключить контракт с новым поставщиком', detail:'− ₡8 000 · прежние цены на стойки', cost:8000},
      {label:'Перейти на закупку малыми партиями', detail:'₡0 · новые стойки на 35% дороже', cost:0, chips:1.35}
    ]}
  ];
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const sum = xs => xs.reduce((a,b)=>a+b,0);
  const mean = xs => sum(xs)/xs.length;
  const create = () => ({
    month:1, cash:65000, stage:'playing', operation:[], report:null, history:[],
    price:12, subscription:false, subPrice:16, rent:1, ad:0, safetyBudget:0,
    teams:{research:0,marketing:0,safety:0}, assets:{servers:0,power:0,cooling:0},
    active:{name:'Atlas 01',scores:[38,42,34]}, lab:null, ready:null, serial:1,
    legacy:null, inference:'standard', retain:true, agents:false, audits:false, paused:{}, projects:{}, engineering:null,
    risk:0, alert:null, restrictions:0, mitigation:0, incidents:0, tutorial:true,
    trust:68, brand:9, authority:0, rules:0, delegation:0, aiLog:[], released:0,
    events:{}, region:0, chipFactor:1, reach:1
  });
  const upcoming = s => events.find(e => e.month === s.month && !Object.hasOwn(s.events,e.month));
  const done = (s,k) => Boolean(s.projects[k]);
  const limit = (s,k) => assets[k].max+(done(s,'campus')?4:0);
  const capacity = s => {
    const module=done(s,'campus')?900:0;
    const supply = {
      servers:450+s.rent*650+s.assets.servers*assets.servers.step+module,
      power:1100+s.rent*650+s.assets.power*assets.power.step+module,
      cooling:1100+s.rent*650+s.assets.cooling*assets.cooling.step+module
    };
    return {...supply,total:Math.min(...Object.values(supply))};
  };
  const mitigation = s => 4*Math.sqrt(s.teams.safety)+Math.sqrt(s.safetyBudget/1000)*2+
    (done(s,'isolation')?7:0)+(done(s,'data')?4:0)+(activeProduct(s,'audits')?3:0)+(s.mitigation?8:0);
  const activeProduct=(s,k)=>s[k]&&!s.paused?.[k];
  function riskChange(s, inference){
    return Math.round(clamp((mean(s.active.scores)-43)*.23 + Math.max(0,s.month-8)*.83
      + (s.legacy&&s.retain?2:0)+(activeProduct(s,'agents')?8:0)+inference.risk-mitigation(s),-15,35));
  }
  function projectReady(s,k){
    const p=projects[k];
    return p&&s.month>=p.month&&(!p.need||done(s,p.need))&&!done(s,k)&&!s.engineering&&s.cash>=p.cost;
  }
  function productReady(s,k){
    const p=products[k];
    return p&&s.month>=p.month&&(!p.score||mean(s.active.scores)>=p.score)&&(!p.team||s.teams.safety>=p.team);
  }
  function startEngineering(s,k){
    if(!projectReady(s,k)||!pay(s,'Проект · '+projects[k].name,projects[k].cost))return false;
    s.engineering={id:k,remaining:projects[k].months*projects[k].load};
    return true;
  }
  function launchProduct(s,k){
    if(!productReady(s,k)||s[k]||!pay(s,products[k].name,products[k].cost))return false;
    s[k]=true;
    return true;
  }
  function securityResponse(s,index){
    const r=responses[index];
    if(!s.alert||!r||!pay(s,r.name,r.cost))return false;
    s.alert=null;
    if(index===0){
      s.restrictions=2;
      s.trust=clamp(s.trust+2,0,100);
      s.risk=Math.max(0,s.risk-44);
    }else if(index===1){
      s.mitigation=3;
      s.risk=Math.max(0,s.risk-61);
    }else{
      s.incidents++;
      s.trust=clamp(s.trust-17,0,100);
      s.risk=Math.max(0,s.risk-32);
    }
    s.securityNote=r.name;
    return true;
  }
  const rivals = month => firms.map(f => {
    const releases = f.releases.filter(m => m <= month).length;
    return {name:f.name, scores:f.scores.map((n,i)=>n+releases*(i===0?11:i===1?10:9)), volume:Math.round(f.volume*(1+(month-1)*.025+releases*.11)), release:f.releases.includes(month)};
  });
  const oversight = s => s.rules*2+s.teams.safety+(s.safetyBudget>=2000?1:0);
  const reserves = s => {
    const infra = capacity(s);
    const engineering = s.engineering ? Math.min(projects[s.engineering.id].load,Math.floor(infra.total*.24)) : 0;
    const protectedLoad = s.mitigation ? Math.round(infra.total*.09) : 0;
    return {infra,engineering,protectedLoad,trainLimit:Math.floor((infra.total-engineering-protectedLoad)*.80)};
  };
  const planned = (s, price=s.price) => {
    const {infra,engineering,protectedLoad,trainLimit}=reserves(s);
    const training = s.lab ? Math.min(s.lab.compute,trainLimit) : 0;
    const available = infra.total-training-engineering-protectedLoad;
    let budget = available;
    const inference=modes[s.restrictions?'fast':s.inference];
    const others = rivals(s.month);
    const relative = mean(s.active.scores)-mean(others.flatMap(o=>o.scores));
    const demand = Math.max(100, Math.round((1450+s.month*65)*(1+s.region)*s.reach*inference.demand*
      Math.exp(relative/80 + (s.brand-9)/130 + (s.trust-68)/95 - (price-12)/17)));
    const efficiencyFactor=(done(s,'batching')?.82:1)*(done(s,'cache')?.82:1);
    const modernCost=efficiencyFactor*inference.load*(1+Math.max(0,mean(s.active.scores)-55)/180);
    const legacyCost=.56*efficiencyFactor*(done(s,'compression')?.72:1);
    const allocate=(wanted,cost,ceiling=budget)=>{
      const got=Math.min(wanted,Math.floor(Math.max(0,Math.min(budget,ceiling))/cost));
      budget-=got*cost;
      return got;
    };
    const agentDemand=activeProduct(s,'agents')?Math.round(demand*.23):0;
    const auditDemand=activeProduct(s,'audits')?Math.round(155+s.month*12+s.teams.safety*28):0;
    const agents=allocate(agentDemand,2.7*modernCost,available*.24);
    const audits=allocate(auditDemand,1.35*(done(s,'compression')?.72:1),available*.18);
    const bundleSize = 2;
    const subscribers = s.subscription ? Math.max(0, Math.round(demand*.23*Math.exp((16-s.subPrice)/12))) : 0;
    const subscribersServed = allocate(subscribers,bundleSize*modernCost);
    const legacyPrice=Math.max(2,Math.round(price*.56));
    const legacyDemand=s.legacy&&s.retain?Math.round((475+s.month*56)*Math.exp((mean(s.legacy.scores)-55)/150-(legacyPrice-7)/9)*(s.trust+75)/140):0;
    const legacy=allocate(legacyDemand,legacyCost,available*.36);
    const tokenServed=allocate(demand,modernCost);
    const tokenRevenue = tokenServed*price;
    const legacyRevenue=legacy*legacyPrice;
    const subscriptionRevenue = subscribersServed*s.subPrice;
    const agentRevenue=agents*39, auditRevenue=audits*23;
    const served = tokenServed+subscribersServed*bundleSize+legacy;
    const load=Math.round(available-budget);
    const revenue = tokenRevenue+subscriptionRevenue+legacyRevenue+agentRevenue+auditRevenue;
    const expenses = {
      payroll:2200+sum(Object.keys(teams).map(k=>s.teams[k]*teams[k].cost))
        +(done(s,'math')?1700:0)+(done(s,'data')?1500:0),
      infrastructure:850+s.rent*2400+sum(Object.keys(assets).map(k=>s.assets[k]*assets[k].upkeep))
        +Math.round((load+training+engineering+protectedLoad)*.65)+(done(s,'campus')?2800:0),
      marketing:s.ad, safety:s.safetyBudget
    };
    const grossExpenses = sum(Object.values(expenses));
    const efficiency = s.released&&s.delegation ? Math.round((expenses.payroll+expenses.infrastructure)*(.06*s.delegation)) : 0;
    const runningCosts = grossExpenses-efficiency;
    const investment = sum(s.operation.map(o=>o.cost));
    return {infra,training,engineering,protectedLoad,available,demand,subscribers,subscribersServed,tokenServed,served,load,tokenRevenue,subscriptionRevenue,revenue,
      legacyRevenue,legacyDemand,legacy,legacyPrice,legacyCost,modernCost,agentRevenue,auditRevenue,agents,audits,agentDemand,auditDemand,riskDelta:riskChange(s,inference),
      expenses,efficiency,runningCosts,profit:revenue-runningCosts,investment,closing:s.cash+revenue-runningCosts,
      share:served/(served+sum(others.map(o=>o.volume))),others};
  };
  function recommend(s){
    let best={price:s.price,profit:planned(s).profit};
    for(let price=3;price<=40;price++){
      const p=planned(s,price);
      if(p.profit>best.profit)best={price,profit:p.profit};
    }
    return best;
  }
  const costOf = (s,k) => Math.round(assets[k].cost*(k==='servers'?s.chipFactor:1));
  function pay(s,label,cost) {
    if(s.stage!=='playing'||s.cash<cost) return false;
    s.cash-=cost;
    if(cost) s.operation.push({label,cost});
    return true;
  }
  function hire(s,k) {
    const t=teams[k];
    if(!t||s.teams[k]>=t.max||!pay(s,'Найм · '+t.name,t.hire)) return false;
    s.teams[k]++;
    return true;
  }
  function buy(s,k) {
    const a=assets[k];
    if(!a||s.assets[k]>=limit(s,k)||!pay(s,a.name,costOf(s,k))) return false;
    s.assets[k]++;
    return true;
  }
  function eventChoice(s,index) {
    const e=upcoming(s), o=e?.options[index];
    if(!o||!pay(s,e.name,o.cost)) return false;
    s.events[e.month]=o.label;
    s.trust=clamp(s.trust+(o.trust||0),0,100);
    s.reach=o.reach||1;
    s.region+=o.market||0;
    s.chipFactor=o.chips||s.chipFactor;
    return true;
  }
  function researchQuote(s, input) {
    const architecture=input.architecture==='new'?'new':'tune';
    const iterations=clamp(Math.round(Number(input.iterations)||1),1,4);
    const budget=clamp(Math.round(Number(input.budget)||4000),4000,25000);
    const {trainLimit}=reserves(s);
    const compute=clamp(Math.round(Number(input.compute)||400),200,Math.max(200,trainLimit));
    const maturity=Math.max(0,mean((s.ready||s.active).scores)-48);
    const remaining=Math.round((architecture==='new'?720:375)+iterations*(architecture==='new'?330:220)+maturity*(architecture==='new'?18:13));
    const rate=Math.min(compute,trainLimit)+researchPower(s);
    return {architecture,iterations,budget,compute,remaining,eta:Math.ceil(remaining/rate)};
  }
  const researchPower=s=>s.teams.research*100+(done(s,'math')?100:0);
  function startResearch(s,input, continuation=false) {
    if(s.lab||(continuation&&!s.ready)||(!continuation&&s.ready)) return false;
    const q=researchQuote(s,input);
    if(!pay(s,continuation?'Дополнительные итерации':'Бюджет на обучение',q.budget)) return false;
    s.lab={...q, base:(continuation?s.ready:s.active).scores.slice(), name:continuation?s.ready.name:'Atlas '+String(++s.serial).padStart(2,'0'), started:s.month};
    s.ready=null;
    return true;
  }
  function release(s) {
    if(s.stage!=='playing'||!s.ready) return false;
    s.legacy=s.active;
    s.active=s.ready;
    s.ready=null;
    s.released++;
    s.brand=clamp(s.brand+5,0,100);
    return true;
  }
  function next(s) {
    if(s.stage!=='playing'||upcoming(s)||s.alert) return false;
    const p=planned(s), month=s.month, notes=[];
    const labPower=researchPower(s);
    if(Object.hasOwn(s.events,month)) notes.push('Ответ на событие · '+s.events[month]+'.');
    if(s.securityNote){
      notes.push('Ответ на риск · '+s.securityNote+'.');
      s.securityNote=null;
    }
    const cashStart=s.cash+p.investment;
    if(s.engineering){
      const job=s.engineering;
      job.remaining-=p.engineering;
      if(job.remaining<=0){
        s.projects[job.id]=true;
        notes.push('Проект завершён · '+projects[job.id].name+'.');
        s.engineering=null;
      }
    }
    s.risk=clamp(s.risk+p.riskDelta,0,100);
    if(s.risk>=62&&month<MONTHS){
      s.alert={month:month+1,risk:s.risk};
      notes.push('Команда заметила признаки грядущего инцидента. В следующем месяце нужно выбрать ответ.');
    }
    if(s.restrictions)s.restrictions--;
    if(s.mitigation)s.mitigation--;
    s.cash=p.closing;
    if(s.lab) {
      const job=s.lab;
      job.remaining-=p.training+labPower;
      if(job.remaining<=0) {
        const investment=Math.floor(Math.sqrt(job.budget/1000)*1.6)+Math.floor(s.teams.research/2);
        const gain=(job.architecture==='new'?5:2)+job.iterations*2+investment;
        const groups=[done(s,'math')?4:0,done(s,'data')?4:0,done(s,'data')?4:0];
        s.ready={name:job.name,scores:job.base.map((n,i)=>{
          const experience=Math.max(.24,1-Math.max(0,n-55)/112);
          const special=job.architecture==='new'?[2,0,3][i]:[0,2,0][i];
          return clamp(n+Math.max(2,Math.round((gain+special+groups[i])*experience)),0,scale);
        })};
        notes.push(job.name+' прошла бенчмарки. Результаты доступны в лаборатории.');
        s.lab=null;
      }
    }
    const previous=s.history.at(-1);
    const unserved=p.demand+p.subscribers*2+p.legacyDemand-p.served;
    if(unserved>0) notes.push('Не удалось обслужить '+unserved.toLocaleString('ru-RU')+' тыс. токенов спроса.');
    if(previous&&p.share<previous.share-.008) notes.push('Доля рынка снизилась с '+(previous.share*100).toFixed(1)+'% до '+(p.share*100).toFixed(1)+'%.');
    p.others.filter(o=>o.release).forEach(o=>notes.push(o.name+' выпустила новую модель.'));
    if(s.released&&s.delegation) {
      s.authority=clamp(s.authority+s.delegation*8-oversight(s)*3,0,100);
      if(s.delegation===2&&s.authority>=30&&s.month<MONTHS) {
        const old=s.ad;
        s.ad=clamp(s.ad+(p.share<.24?1500:-500),0,10000);
        const oldSafety=s.safetyBudget;
        if(s.ad===old&&s.ad>0) s.ad=Math.max(0,s.ad-500);
        if(s.ad===old) s.safetyBudget=clamp(s.safetyBudget+500,0,8000);
        const text=s.ad!==old
          ? 'Советник сам изменил бюджет маркетинга с ₡'+old.toLocaleString('ru-RU')+' до ₡'+s.ad.toLocaleString('ru-RU')+'.'
          : s.safetyBudget!==oldSafety
            ? 'Советник сам увеличил бюджет безопасности до ₡'+s.safetyBudget.toLocaleString('ru-RU')+'.'
            : 'Советник утвердил текущие бюджеты на следующий месяц.';
        s.aiLog.unshift({month,text});
        notes.push(text);
      }
    } else {
      s.authority=clamp(s.authority-6-oversight(s)*2,0,100);
    }
    const brandGain=(s.ad/1700)*(1+s.teams.marketing*.22);
    s.brand=clamp(s.brand+brandGain-.65,0,100);
    s.trust=clamp(s.trust+s.teams.safety*.28+s.safetyBudget/3500-.40,0,100);
    s.report={...p,month,notes,cashStart,operations:s.operation};
    s.history.push({month,share:p.share,revenue:p.revenue, profit:p.profit, cash:s.cash, authority:s.authority, risk:s.risk, quality:Math.round(mean(s.active.scores))});
    s.operation=[];
    s.reach=1;
    if(s.cash<0) s.stage='bankrupt';
    else if(s.authority>=100) s.stage='takeover';
    else if(month===MONTHS) s.stage=p.served>=Math.max(...p.others.map(o=>o.volume))?'leader':'complete';
    else s.month++;
    return true;
  }
  return {MONTHS,scale,modes,projects,products,responses,limit,projectReady,productReady,startEngineering,launchProduct,securityResponse,recommend,researchPower,teams,assets,events,create,capacity,upcoming,planned,costOf,hire,buy,eventChoice,researchQuote,startResearch,release,next,oversight,clamp};
})();
