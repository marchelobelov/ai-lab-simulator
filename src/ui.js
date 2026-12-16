const saveKey='atlas-labs-game-v2';
const app=document.querySelector('#app');
const dialog=document.querySelector('#dialog');
const toast=document.querySelector('#toast');
const nav=document.querySelector('#nav');
const main=document.querySelector('#main');
const tabs={
  overview:['Обзор','▦'], research:['Лаборатория','⌬'], infrastructure:['Инфраструктура','▤'],
  market:['Рынок','◈'], control:['Управление','◎']
};
const benchmarks=['Логика','Код','Надёжность'];
let s=loadGame();
let tab='overview';
let form={architecture:'tune',iterations:2,budget:8000,compute:400};
let lastToast;
let pendingRefresh;
let pressingButton=false;
function loadGame(){
  try{
    const saved=JSON.parse(localStorage.getItem(saveKey));
    if(saved?.active?.scores&&Array.isArray(saved.history)&&saved.teams&&saved.assets&&saved.events&&saved.month>=1&&saved.month<=24) return saved;
  }catch{}
  return GAME.create();
}
function saveGame(){
  try { localStorage.setItem(saveKey,JSON.stringify(s)); }
  catch { document.querySelector('.sidebar-foot span').textContent='Хранилище недоступно'; }
}
const num=n=>Math.round(n).toLocaleString('ru-RU');
const money=n=>(n<0?'−':'')+'₡'+num(Math.abs(n));
const percentage=n=>(n*100).toLocaleString('ru-RU',{maximumFractionDigits:1,minimumFractionDigits:1})+'%';
const delta=n=>(n>=0?'+':'')+money(n);
const positive=n=>n>=0?'good':'bad';
const disabled=(condition)=>condition?'disabled':'';
const lock=()=>s.stage!=='playing';
const staff=()=>1+Object.values(s.teams).reduce((a,b)=>a+b,0);
const btn=(label,action,attrs='',style='button secondary')=>'<button type="button" class="'+style+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
const row=(label,value,type='')=>'<div class="data-row"><span>'+label+'</span><strong class="'+type+'">'+value+'</strong></div>';
const section=(title,body,sub='')=>'<section class="panel section-panel"><div class="panel-head"><div><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div></div>'+body+'</section>';
const field=(label,key,value,min,max,step=1,unit='')=>'<label class="field"><span>'+label+'</span><div><input type="number" data-setting="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" '+disabled(lock())+'><b>'+unit+'</b></div></label>';
const option=(value,label,current)=>'<option value="'+value+'" '+(String(current)===String(value)?'selected':'')+'>'+label+'</option>';
function notify(message){
  clearTimeout(lastToast);
  toast.textContent=message;
  toast.hidden=false;
  lastToast=setTimeout(()=>{toast.hidden=true;},3400);
}
function reportOf(p, historic=false){
  const expenseLabels={payroll:'Команда',infrastructure:'Инфраструктура',marketing:'Маркетинг',safety:'Безопасность'};
  return '<div class="ledger"><div class="ledger-heading">Выручка</div>'+
    row('Токены',money(p.tokenRevenue))+row('Подписки',money(p.subscriptionRevenue))+
    (p.legacyRevenue?row('Архивная модель',money(p.legacyRevenue)):'')+
    (p.agentRevenue?row('Агентские сервисы',money(p.agentRevenue)):'')+
    (p.auditRevenue?row('Аудит моделей',money(p.auditRevenue)):'')+
    '<div class="ledger-heading">Операционные расходы</div>'+
    Object.keys(expenseLabels).map(k=>row(expenseLabels[k],money(-p.expenses[k]))).join('')+
    (p.efficiency?row('Экономия от делегирования',money(p.efficiency),'good'):'')+
    '<div class="ledger-total">'+row('Прибыль',delta(p.profit),positive(p.profit))+'</div>'+
    (p.investment?row('Разовые расходы',money(-p.investment)):'')+
    (historic?row('Деньги на начало месяца',money(p.cashStart)):'')+
    row(historic?'Деньги на конец месяца':'Прогноз остатка',money(p.closing),positive(p.closing))+'</div>';
}
function finance(p){
  return '<aside class="panel finance"><div class="panel-head"><div><h2>P&L месяца</h2><p>'+(lock()?'Итоги партии':'Прогноз · Месяц '+s.month)+'</p></div><span class="panel-glyph">↗</span></div>'+
    reportOf(p,lock())+
    (s.report?btn('Отчёт за месяц '+s.report.month+' <span>↗</span>','report','','button report-button'):'<p class="footnote">Первый отчёт появится после завершения месяца.</p>')+'</aside>';
}
function metrics(p){
  const hist=s.history.at(-1), baseline=s.history.at(-2);
  const lastChange=hist&&baseline?hist.share-baseline.share:null;
  const block=(label,value,detail,icon,tone='')=>'<div class="metric panel"><div class="metric-top"><span>'+label+'</span><i>'+icon+'</i></div><strong>'+value+'</strong><small class="'+tone+'">'+detail+'</small></div>';
  return '<div class="metrics">'+
    block('Деньги на счёте',money(s.cash),'Баланс компании','₡')+
    block(lock()?'Прибыль за месяц':'Прибыль · прогноз',delta(p.profit),'После операционных расходов','↗',positive(p.profit))+
    block('Доля рынка',percentage(hist?hist.share:p.share),lastChange===null?'Оценка по обслуженному спросу':(lastChange>=0?'+':'−')+percentage(Math.abs(lastChange)).slice(0,-1)+' п. п. за месяц','◈',lastChange===null?'':positive(lastChange))+
    block('Команда',num(staff()),staff()===1?'Основатель':num(Object.values(s.teams).filter(Boolean).length)+' активных отделов','◉')+'</div>';
}
function campus(p){
  return '<section class="panel campus"><div class="panel-head"><div><h2>Кампус Atlas Labs</h2><p>Офис и дата-центр</p></div><span class="chip"><i class="status-dot"></i> '+(lock()?'Партия завершена':'Симуляция активна')+'</span></div>'+
  '<div class="scene"><canvas id="campus" role="img" aria-label="Изометрический вид офиса и дата-центра Atlas Labs"></canvas></div>'+
  '<div class="campus-foot"><span><i></i> Офис · '+num(staff())+' чел.</span><span><i></i> Дата-центр · '+num(p.infra.total)+' тыс. токенов / мес.</span></div></section>';
}
function scoreBars(model){
  return '<div class="score-grid">'+model.scores.map((n,i)=>'<div><div class="score-label"><span>'+benchmarks[i]+'</span><strong>'+n+'</strong></div><div class="track"><i style="width:'+(n/GAME.scale*100)+'%"></i></div></div>').join('')+'</div>';
}
function eventCard(){
  const e=GAME.upcoming(s);
  if(!e||lock()) return '';
  return '<section class="panel event-card"><div class="panel-head"><div><span class="chip warm">Событие месяца</span><h2>'+e.name+'</h2><p>'+e.body+'</p></div></div><div class="event-options">'+
    e.options.map((o,i)=>'<button class="event-option" type="button" data-action="event" data-id="'+i+'" '+disabled(s.cash<o.cost)+'><strong>'+o.label+'</strong><span>'+o.detail+'</span></button>').join('')+'</div></section>';
}
function securityCard(){
  if(!s.alert||lock())return '';
  return '<section class="panel event-card"><div class="panel-head"><div><span class="chip warm">Предупреждение ИБ</span>'+
    '<h2>Защита не успевает за моделью</h2><p>Команда заметила опасные сбои в работе сервиса. Риск достиг '+s.alert.risk+
    ' / 100. Выбери ответ до закрытия месяца.</p></div></div><div class="event-options security-options">'+
    GAME.responses.map((r,i)=>'<button type="button" class="event-option" data-action="security" data-id="'+i+'" '+disabled(s.cash<r.cost)+'><strong>'+r.name+'</strong><span>'+r.detail+'</span></button>').join('')+'</div></section>';
}
function onboarding(){
  if(!s.tutorial||lock()||tab!=='overview')return '';
  const tour=[
    ['Посмотри, сколько компания заработает','P&L справа показывает прогноз месяца. Попробуй настроить цену и сравни прибыль.','Рынок','market'],
    ['Запусти первый цикл обучения','Обучение забирает часть вычислений. Когда появятся баллы, опубликуй модель в лаборатории.','Лаборатория','research'],
    ['Расширь узкое место','Если выручку ограничивает мощность, проверь серверы, охлаждение и питание. С шестого месяца доступны инженерные проекты.','Инфраструктура','infrastructure']
  ];
  const step=Math.min(2,s.released?2:s.lab||s.ready||s.month>1?1:0);
  const x=tour[step];
  return '<aside class="panel onboarding"><div><h2>'+x[0]+'</h2><p>'+x[1]+'</p></div><div>'+btn(x[2]+' ↗','tab','data-id="'+x[3]+'"')+
    btn('Скрыть','dismiss-tutorial','','link-button')+'</div></aside>';
}
function endBanner(){
  if(!lock()) return '';
  const titles={bankrupt:'Компания обанкротилась',takeover:'Советник принял управление',leader:'Atlas Labs — лидер рынка',complete:'Партия завершена'};
  const body={
    bankrupt:'После закрытия месяца денежный остаток ушёл в минус.',
    takeover:'Советник накопил полномочия и забрал управленческий контроль. Решения совета и динамика компании доступны в итогах.',
    leader:'К концу 24-го месяца Atlas Labs обслужила больше запросов, чем любой из конкурентов. Компания осталась под твоим управлением.',
    complete:'Atlas Labs дошла до конца 24-го месяца. В итогах можно увидеть долю компании и позицию конкурентов.'
  };
  return '<section class="panel end-card"><div><h2>'+titles[s.stage]+'</h2><p>'+body[s.stage]+'</p></div>'+btn('Итоги партии','report','','button primary')+'</section>';
}
function overview(p) {
  return '<div class="columns"><div class="stack">'+campus(p)+
    '<div class="overview-bottom"><section class="panel mini-panel"><div class="panel-head"><div><p>Модель в продакшене</p><h2>'+s.active.name+'</h2></div>'+btn('Лаборатория ↗','tab','data-id="research"','link-button')+'</div>'+scoreBars(s.active)+'</section>'+
    '<section class="panel mini-panel"><div class="panel-head"><div><p>Спрос и мощности</p><h2>'+percentage(Math.min(1,(p.load+p.training+p.engineering+p.protectedLoad)/p.infra.total))+' загрузки</h2></div>'+btn('Мощности ↗','tab','data-id="infrastructure"','link-button')+'</div>'+
    row('Обслуживание клиентов',num(p.load)+' тыс. ед.')+row('Обучение и проекты',num(p.training+p.engineering)+' тыс. ед.')+'</section></div></div>'+finance(p)+'</div>';
}
function research(p){
  const q=GAME.researchQuote(s,{...form,architecture:s.ready?'tune':form.architecture});
  const current=section('Модель в продакшене','<div class="section-body"><div class="current-model"><span class="model-icon">⌬</span><div><h3>'+s.active.name+'</h3><span>Релизов в партии · '+s.released+'</span></div></div>'+scoreBars(s.active)+'</div>');
  const comparison='<div class="table-wrap"><table><thead><tr><th>Модель</th>'+benchmarks.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
    [s.active,...(s.legacy?[s.legacy]:[]),...(s.ready?[s.ready]:[]),...p.others].map(m=>'<tr><th>'+m.name+'</th>'+m.scores.map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const job=s.lab ? section('Обучение идёт','<div class="section-body">'+row('Модель',s.lab.name)+row('Выделено в этом месяце',num(p.training)+' тыс. токенов')+row('Итерации',s.lab.iterations)+row('Оценка до завершения',Math.ceil(s.lab.remaining/(p.training+GAME.researchPower(s)))+' мес.')+'</div>','Выделенные вычисления уменьшают доступную мощность для клиентов.') : '';
  const ready=s.ready?section('Модель готова','<div class="section-body"><h3>'+s.ready.name+'</h3>'+scoreBars(s.ready)+
    '<div class="actions">'+btn('Выпустить модель','release',disabled(lock()),'button primary')+'</div></div>','Можно выпустить модель сейчас или запустить дополнительные итерации.'): '';
  const plan=s.lab?'':section(s.ready?'Дополнительные итерации':'Новый цикл обучения','<div class="section-body">'+
    '<div class="form-grid">'+(s.ready?'':'<label class="field"><span>Подход</span><div><select data-draft="architecture" '+disabled(lock())+'>'+
    option('tune','Дообучить текущую',form.architecture)+option('new','Новая архитектура',form.architecture)+'</select></div></label>')+
    '<label class="field"><span>Число итераций</span><div><select data-draft="iterations" '+disabled(lock())+'>'+[1,2,3,4].map(n=>option(n,n,form.iterations)).join('')+'</select></div></label>'+
    '<label class="field"><span>Бюджет обучения</span><div><input type="number" value="'+form.budget+'" min="4000" max="25000" step="1000" data-draft="budget" '+disabled(lock())+'><b>₡</b></div></label>'+
    '<label class="field"><span>Мощность в месяц</span><div><input type="number" value="'+q.compute+'" min="200" max="'+Math.floor((p.infra.total-p.engineering-p.protectedLoad)*.80)+'" step="50" data-draft="compute" '+disabled(lock())+'><b>тыс.</b></div></label></div>'+
    '<div class="actions"><span id="eta">≈ '+q.eta+' мес. · '+money(q.budget)+'</span>'+btn('Начать обучение','train',disabled(lock()||s.cash<q.budget),'button primary')+'</div></div>',
    'Дообучение быстрее. Новая архитектура требует больше вычислений и даёт больший прирост.') ;
  return '<div class="columns"><div class="stack">'+current+job+ready+plan+section('Бенчмарки',comparison,'До '+GAME.scale+' баллов. Чем сильнее модель, тем больше вычислений требует следующий прирост.')+
    projectPanel(s,p,['math','data'],'Исследовательские группы')+'</div>'+finance(p)+'</div>';
}
function projectPanel(s,p,keys,title){
  const job=s.engineering, info=job&&GAME.projects[job.id];
  const running=info?'<p class="project-status">В работе · '+info.name+' · ≈ '+Math.ceil(job.remaining/Math.max(1,p.engineering))+' мес. · '+num(p.engineering)+' тыс. ед. мощности</p>':'';
  return section(title,running+keys.map(key=>{
    const proj=GAME.projects[key];
    const reason=s.projects[key]?'Завершён':job?.id===key?'В работе':s.month<proj.month?'Доступ с месяца '+proj.month:
      proj.need&&!s.projects[proj.need]?'Нужен проект «'+GAME.projects[proj.need].name+'»':job?'Инженеры заняты':s.cash<proj.cost?'Недостаточно денег':null;
    return '<div class="store-row"><div><h3>'+proj.name+'</h3><p>'+proj.detail+'</p><p>'+proj.months+' мес. · до '+num(proj.load)+' тыс. ед./мес.</p></div>'+
      btn(reason||'Начать · '+money(proj.cost),'engineering','data-id="'+key+'" '+disabled(lock()||!GAME.projectReady(s,key)))+'</div>';
  }).join(''),'Один инженерный проект за раз. Обучение модели может идти параллельно.');
}
function infrastructure(p){
  const bottlenecks=Object.keys(GAME.assets).filter(k=>p.infra[k]===p.infra.total);
  const machines=Object.keys(GAME.assets).map(k=>{
    const a=GAME.assets[k], cost=GAME.costOf(s,k);
    return '<div class="store-row"><div><h3>'+a.name+'</h3><p>'+s.assets[k]+' установлено · +' +num(a.step)+' тыс. токенов мощности · '+money(a.upkeep)+'/мес.</p></div>'+
    btn(s.assets[k]>=GAME.limit(s,k)?'Предел достигнут':'Купить · '+money(cost),'buy','data-id="'+k+'" '+disabled(lock()||s.cash<cost||s.assets[k]>=GAME.limit(s,k)))+'</div>';
  }).join('');
  return '<div class="columns"><div class="stack">'+campus(p)+section('Вычислительная мощность','<div class="section-body">'+
    ['servers','power','cooling'].map((k,i)=>row(['Серверы','Питание','Охлаждение'][i],num(p.infra[k])+' тыс.'+(bottlenecks.includes(k)?' · ограничение':''),bottlenecks.includes(k)?'warm-text':'')).join('')+
    row('Доступно всего',num(p.infra.total)+' тыс.')+row('Занято обучением',num(p.training)+' тыс.')+row('Инженерные проекты и защита',num(p.engineering+p.protectedLoad)+' тыс.')+row('Доступно клиентам',num(p.available)+' тыс.')+
    '<div class="form-grid separated">'+field('Арендованные инстансы','rent',s.rent,0,6,1,'шт.')+'</div><p class="footnote">Каждый инстанс даёт 650 тыс. токенов в месяц вместе с арендованным питанием и охлаждением.</p></div>')+
    section('Модернизация',machines,'Общую мощность задаёт минимальный из трёх лимитов.')+
    projectPanel(s,p,['batching','cache','compression','campus'],'Оптимизация инференса')+'</div>'+finance(p)+'</div>';
}
function portfolio(p){
  const legacy=s.legacy?'<div class="separated">'+row('Архивная модель',s.legacy.name)+
    row('Цена за 1 000 токенов',money(p.legacyPrice))+row('Мощность на 1 000 токенов',p.legacyCost.toFixed(2)+' ед.')+
    row('Обслужено / спрос',num(p.legacy)+' / '+num(p.legacyDemand)+' тыс.')+
    '<label class="check"><input type="checkbox" data-setting="retain" '+(s.retain?'checked':'')+' '+disabled(lock())+'> Оставить архивную модель в продаже</label></div>':
    '<p class="footnote">После следующего релиза предыдущую модель можно будет оставить в продаже.</p>';
  return section('Портфель моделей','<div class="section-body">'+row('Основная модель',s.active.name)+
    row('Мощность на 1 000 токенов',p.modernCost.toFixed(2)+' ед.')+legacy+'</div>','В портфеле остаются свежий релиз и одна предыдущая версия. Архивный тариф привязан к основной цене.');
}
function productPanel(p){
  return section('Новые продукты',Object.entries(GAME.products).map(([k,a])=>{
    const reason=s[k]?'В продаже':s.month<a.month?'Доступ с месяца '+a.month:
      a.score&&!GAME.productReady(s,k)?'Нужен бенчмарк '+a.score+' в среднем':a.team&&!GAME.productReady(s,k)?'Нужно 2 специалиста ИБ':s.cash<a.cost?'Недостаточно денег':null;
    const paused=s.paused?.[k];
    return '<div class="store-row"><div><h3>'+a.name+'</h3><p>'+a.detail+'</p>'+
      (s[k]?'<p>Прогноз выручки · '+money(k==='agents'?p.agentRevenue:p.auditRevenue)+'</p>':'')+'</div>'+
      (s[k]?btn(paused?'Вернуть в продажу':'Приостановить','pause-product','data-id="'+k+'" '+disabled(lock())):
      btn(reason||'Запустить · '+money(a.cost),'product','data-id="'+k+'" '+disabled(lock()||Boolean(reason))))+'</div>';
  }).join(''));
}
function market(p){
  const total=p.served+p.others.reduce((a,b)=>a+b.volume,0);
  const companies=[{name:'Atlas Labs',scores:s.active.scores, volume:p.served},...p.others].sort((a,b)=>b.volume-a.volume);
  const table='<div class="table-wrap"><table><thead><tr><th>Компания</th><th>Спрос обслужен</th><th>Доля</th></tr></thead><tbody>'+
    companies.map(c=>'<tr '+(c.name==='Atlas Labs'?'class="highlight"':'')+'><th>'+c.name+'</th><td>'+num(c.volume)+' тыс.</td><td>'+percentage(c.volume/total)+'</td></tr>').join('')+'</tbody></table></div>';
  const best=lock()?null:GAME.recommend(s);
  const suggestion=best?'<div class="pricing-tip"><span>Для прибыли в этом месяце · '+money(best.price)+' за 1 000 токенов · '+delta(best.profit-p.profit)+' к прогнозу</span>'+
    btn('Применить цену','recommend',disabled(best.price===s.price))+'</div>':'';
  const tariff=section('Тарифы','<div class="section-body"><div class="form-grid">'+field('Цена за 1 000 токенов','price',s.price,3,40,1,'₡')+
    '<label class="check"><input type="checkbox" data-setting="subscription" '+(s.subscription?'checked':'')+' '+disabled(lock())+'> Подписка · 2 000 токенов в месяц</label>'+
    (s.subscription?field('Цена подписки в месяц','subPrice',s.subPrice,5,50,1,'₡'):'')+'</div>'+
    '<div class="separated">'+row('Спрос по оплате за токены',num(p.demand)+' тыс.')+row('Желающих оформить подписку',num(p.subscribers))+row('Обслуженные подписчики',num(p.subscribersServed))+'</div>'+suggestion+'</div>',
    'Подписка резервирует мощность раньше обычного чата. Рекомендация пересчитывается с учётом текущей загрузки.');
  const marketing=section('Маркетинг','<div class="section-body"><div class="form-grid">'+field('Бюджет на месяц','ad',s.ad,0,10000,500,'₡')+'</div>'+
    '<div class="separated">'+row('Известность бренда',num(s.brand)+' / 100')+row('Сотрудники отдела',s.teams.marketing)+'</div></div>','Расходы на маркетинг повышают известность со следующего месяца.');
  return '<div class="columns"><div class="stack">'+section('Распределение рынка',table,'Прогноз на текущий месяц по реально доступной мощности.')+tariff+portfolio(p)+productPanel(p)+marketing+'</div>'+finance(p)+'</div>';
}
function governance(p){
  const names={research:'Ускоряет обучение',marketing:'Повышает отдачу от маркетинга',safety:'Укрепляет доверие и надзор'};
  const hiring=Object.keys(GAME.teams).map(k=>{
    const t=GAME.teams[k];
    return '<div class="store-row"><div><h3>'+t.name+' <span class="small-tag">'+s.teams[k]+'</span></h3><p>'+names[k]+' · '+money(t.cost)+'/мес. на человека</p></div>'+
    btn(s.teams[k]>=t.max?'Отдел укомплектован':'Нанять · '+money(t.hire),'hire','data-id="'+k+'" '+disabled(lock()||s.cash<t.hire||s.teams[k]>=t.max))+'</div>';
  }).join('');
  const ai=section('ИИ-советник','<div class="section-body">'+
    '<div class="score-label"><span>Автономия</span><strong class="'+(s.authority>=60?'warm-text':'')+'">'+s.authority+' / 100</strong></div><div class="track '+(s.authority>=60?'warning-track':'')+'"><i style="width:'+s.authority+'%"></i></div>'+
    '<div class="form-grid separated"><label class="field"><span>Делегирование</span><div><select data-setting="delegation" '+disabled(lock()||!s.released)+'>'+
    option(0,'Ручное управление',s.delegation)+option(1,'Рекомендации и оптимизация',s.delegation)+option(2,'Самостоятельное управление бюджетом',s.delegation)+
    '</select></div></label><label class="field"><span>Контроль полномочий</span><div><select data-setting="rules" '+disabled(lock())+'>'+
    option(0,'Без согласования',s.rules)+option(1,'Аудит решений',s.rules)+option(2,'Согласование полномочий',s.rules)+
    '</select></div></label></div><div class="separated">'+row('Уровень надзора',GAME.oversight(s))+
    (s.released?'':'<p class="footnote">Делегирование открывается после первого собственного релиза.</p>')+
    '<p class="footnote">Делегирование экономит до 12% расходов на команду и инфраструктуру. При широких полномочиях советник может менять бюджет. При 100 баллах автономии он перехватывает управление.</p></div>'+
    (s.aiLog.length?'<div class="ledger-heading separated">Последние действия советника</div><ul class="notes">'+s.aiLog.slice(0,4).map(n=>'<li>Месяц '+n.month+' · '+n.text+'</li>').join('')+'</ul>':'')+'</div>');
  const mode=s.restrictions?'fast':s.inference;
  const modeDetails={fast:'Меньше вычислений и ниже риск, часть спроса уходит.',standard:'Обычное потребление и риск.',deep:'Выше спрос, расход вычислений и риск.'};
  const safety=section('Безопасность и доверие','<div class="section-body"><div class="form-grid">'+field('Бюджет на месяц','safetyBudget',s.safetyBudget,0,8000,500,'₡')+'</div>'+
    '<div class="separated">'+row('Доверие к компании',num(s.trust)+' / 100')+row('Сотрудники отдела',s.teams.safety)+
    row('Риск инцидента',s.risk+' / 100',s.risk>=45?'warm-text':'')+row('Прогноз изменения риска',(p.riskDelta>0?'+':'')+p.riskDelta+' п.',p.riskDelta>0?'warm-text':'good')+
    row('Инциденты за партию',s.incidents)+'</div>'+
    '<div class="form-grid separated"><label class="field"><span>Режим инференса</span><div><select data-setting="inference" '+disabled(lock()||Boolean(s.restrictions))+'>'+
    Object.keys(GAME.modes).map(k=>option(k,GAME.modes[k].name,mode)).join('')+'</select></div></label></div>'+
    '<p class="footnote">'+modeDetails[mode]+(s.restrictions?' Обязательное ограничение ещё '+s.restrictions+' мес.':'')+
    (s.mitigation?' Усиленная защита занимает часть мощности ещё '+s.mitigation+' мес.':'')+'</p></div>',
    'Мощные модели и агентские сервисы добавляют риск. От 62 баллов появляется предупреждение с выбором реакции.');
  return '<div class="columns"><div class="stack">'+section('Команда',hiring)+ai+safety+projectPanel(s,p,['isolation'],'Инженерия безопасности')+'</div>'+finance(p)+'</div>';
}
function render(){
  clearTimeout(pendingRefresh);
  const p=lock()&&s.report?s.report:GAME.planned(s);
  document.querySelector('#stage-label').textContent=staff()>=8?'ИИ-компания':staff()>=3?'Растущая команда':'Независимая студия';
  document.querySelector('#breadcrumbs').innerHTML='Atlas Labs <span>/</span> <b>'+tabs[tab][0]+'</b>';
  nav.innerHTML=Object.entries(tabs).map(([id,[label,icon]])=>btn('<span class="nav-icon">'+icon+'</span>'+label,'tab','data-id="'+id+'" '+(tab===id?'aria-current="page"':''),'nav-button '+(tab===id?'active':''))).join('');
  document.querySelector('#top-actions').innerHTML='<div class="month"><span>МЕСЯЦ</span><strong>'+String(s.month).padStart(2,'0')+' <small>/ 24</small></strong></div>'+
    (lock()?btn('Итоги партии','report','','button primary'):btn('Завершить месяц <span aria-hidden="true">→</span>','next','','button primary'));
  const desc={
    overview:'Состояние компании и прогноз на текущий месяц.',
    research:'Планируй обучение, сравнивай модели и выпускай новые версии.',
    infrastructure:'Распределяй вычисления между обучением и клиентами.',
    market:'Настраивай тарифы и следи за конкурентами.',
    control:'Развивай команду и определяй полномочия ИИ-советника.'
  };
  const views={overview,research,infrastructure,market,control:governance};
  main.innerHTML='<div class="page-head"><h1>'+tabs[tab][0]+'</h1><p>'+desc[tab]+'</p></div>'+
    endBanner()+securityCard()+eventCard()+onboarding()+(tab==='overview'?metrics(p):'')+views[tab](p);
  const canvas=document.querySelector('#campus');
  if(canvas) animateCampus(canvas,s);
}
function showModal(title, html){
  dialog.innerHTML='<div class="dialog-wrap"><div class="dialog-title"><h2 id="modal-title">'+title+'</h2>'+btn('×','close','aria-label="Закрыть"','icon-button')+'</div>'+html+'</div>';
  if(!dialog.open) dialog.showModal();
}
function historyTable(){
  return '<div class="table-wrap"><table><thead><tr><th>Месяц</th><th>Доля</th><th>Прибыль</th><th>Деньги</th><th>Автономия</th></tr></thead><tbody>'+
    s.history.slice().reverse().map(h=>'<tr><th>'+h.month+'</th><td>'+percentage(h.share)+'</td><td class="'+positive(h.profit)+'">'+money(h.profit)+'</td><td>'+money(h.cash)+'</td><td>'+h.authority+'</td></tr>').join('')+'</tbody></table></div>';
}
function finale(){
  const p=s.report;
  const histories=s.history;
  const axis=[['Доля рынка',(h)=>Math.round(h.share*100),'%'],['Модель',(h)=>h.quality,' бал.'],['Риск',(h)=>h.risk,' / 100']];
  const heading={
    leader:'Atlas Labs возглавила рынок',complete:'Atlas Labs завершила гонку',bankrupt:'Ресурсы компании исчерпаны',takeover:'Советник принял управление'
  };
  return '<div class="end-summary"><span class="chip">Месяц '+p.month+' / 24</span><h3>'+heading[s.stage]+'</h3><div class="end-charts">'+
    axis.map(([label,score,suffix])=>{
      const values=histories.map(score);
      const maximum=Math.max(1,...values);
      return '<div><strong>'+values.at(-1)+suffix+'</strong><span>'+label+'</span>'+
        '<div class="spark" aria-hidden="true">'+values.map(x=>'<i style="height:'+Math.max(5,Math.round(100*x/maximum))+'%"></i>').join('')+'</div></div>';
    }).join('')+'</div>'+row('Релизы моделей',s.released)+row('Завершённые проекты',Object.keys(s.projects).length)+row('Инциденты',s.incidents)+'</div>';
}
function showReport(){
  if(!s.report)return;
  const p=s.report;
  const rank=1+p.others.filter(c=>c.volume>p.served).length;
  showModal(lock()?'Итоги партии':'Отчёт · Месяц '+p.month,
    '<div class="dialog-body">'+(lock()?finale():'')+row('Место на рынке',rank+' из 3')+row('Доля рынка',percentage(p.share))+row('Обслужено',num(p.served)+' тыс. токенов')+
    (s.stage==='takeover'?row('Управление','ИИ-советник','warm-text'):'')+
    (p.notes.length?'<h3>Что изменилось</h3><ul class="notes">'+p.notes.map(n=>'<li>'+n+'</li>').join('')+'</ul>':'')+
    (p.operations.length?'<details><summary>Разовые расходы</summary>'+p.operations.map(o=>row(o.label,money(o.cost))).join('')+'</details>':'')+
    reportOf(p,true)+'<details><summary>История месяцев</summary>'+historyTable()+'</details>'+
    '<div class="actions">'+btn('Закрыть отчёт','close','','button primary')+'</div></div>');
}
const bounds={price:[3,40],subPrice:[5,50],rent:[0,6],ad:[0,10000],safetyBudget:[0,8000],delegation:[0,2],rules:[0,2]};
function refreshAfterChange(target,action){
  const focus=target.dataset.setting||target.dataset.draft;
  saveGame();
  render();
  if(focus){
    const type=target.dataset.setting?'setting':'draft';
    const replacement=main.querySelector('[data-'+type+'="'+focus+'"]');
    if(replacement) replacement.focus({preventScroll:true});
  }
  if(action) notify(action);
}
app.addEventListener('pointerdown', e=>{
  pressingButton=Boolean(e.target.closest('button'));
});
window.addEventListener('pointerup',()=>{pressingButton=false;});
window.addEventListener('pointercancel',()=>{pressingButton=false;});
app.addEventListener('change',e=>{
  if(lock())return;
  const target=e.target;
  const setting=target.dataset.setting;
  const draft=target.dataset.draft;
  if(!setting&&!draft)return;
  if(setting){
    if(setting==='subscription'||setting==='retain') s[setting]=target.checked;
    else if(setting==='inference'&&Object.hasOwn(GAME.modes,target.value)&&!s.restrictions) s.inference=target.value;
    else if(bounds[setting]){
      const raw=target.value.trim();
      const n=raw&&Number.isFinite(Number(raw))?Math.round(Number(raw)):s[setting];
      s[setting]=GAME.clamp(n,...bounds[setting]);
    }
  }else if(draft==='architecture'){
    form.architecture=target.value;
  }else{
    const raw=target.value.trim();
    const n=raw&&Number.isFinite(Number(raw))?Math.round(Number(raw)):form[draft];
    form[draft]=GAME.clamp(n,Number(target.min||(draft==='iterations'?1:0)),Number(target.max||(draft==='iterations'?4:99999)));
  }
  saveGame();
  if(target.type==='number'){
    clearTimeout(pendingRefresh);
    pendingRefresh=setTimeout(()=>{
      const focused=document.activeElement;
      refreshAfterChange(focused instanceof HTMLElement?focused:target);
    },pressingButton?250:0);
  }else{
    refreshAfterChange(target);
  }
});
function handleAction(e){
  const target=e.target.closest('button[data-action]');
  if(!target||target.disabled) return;
  const action=target.dataset.action, id=target.dataset.id;
  if(action==='tab'){
    tab=id;render();window.scrollTo(0,0);document.querySelector('.nav-button.active')?.focus({preventScroll:true});return;
  }
  if(action==='report'){showReport();return;}
  if(action==='close'){dialog.close();return;}
  if(action==='restart'){
    showModal('Начать новую партию?','<div class="dialog-body"><p>Текущий прогресс будет заменён новой партией.</p><div class="actions">'+btn('Отмена','close')+btn('Начать заново','reset','','button primary')+'</div></div>');return;
  }
  if(action==='reset'){
    s=GAME.create();tab='overview';form={architecture:'tune',iterations:2,budget:8000,compute:400};
    dialog.close();saveGame();render();notify('Новая партия началась.');return;
  }
  if(lock())return;
  let changed=false, message='';
  if(action==='next'){
    if(GAME.upcoming(s)||s.alert){
      document.querySelector('.event-card')?.scrollIntoView({block:'center',behavior:'smooth'});
      document.querySelector('.event-option:not(:disabled)')?.focus({preventScroll:true});
      notify('Выбери ответ на событие этого месяца.');
      return;
    }
    if(GAME.next(s)){saveGame();render();showReport();}
    return;
  }
  if(action==='dismiss-tutorial'){s.tutorial=false;saveGame();render();return;}
  if(action==='security'){changed=GAME.securityResponse(s,Number(id));message='Меры безопасности приняты.';}
  if(action==='engineering'){changed=GAME.startEngineering(s,id);message='Инженерный проект запущен.';}
  if(action==='product'){changed=GAME.launchProduct(s,id);message='Продукт в продаже.';}
  if(action==='pause-product'&&Object.hasOwn(GAME.products,id)&&s[id]){
    s.paused??={};
    s.paused[id]=!s.paused[id];
    message=s.paused[id]?'Продажи приостановлены.':'Продажи возобновлены.';
    changed=true;
  }
  if(action==='recommend'){s.price=GAME.recommend(s).price;changed=true;message='Рекомендованная цена применена.';}
  if(action==='hire'){changed=GAME.hire(s,id);message='Сотрудник принят в команду.';}
  if(action==='buy'){changed=GAME.buy(s,id);message='Оборудование установлено.';}
  if(action==='train'){changed=GAME.startResearch(s,{...form,architecture:s.ready?'tune':form.architecture},Boolean(s.ready));message='Обучение началось.';}
  if(action==='release'){changed=GAME.release(s);message=s.active.name+' выпущена.';}
  if(action==='event'){changed=GAME.eventChoice(s,Number(id));message='Решение принято.';}
  if(changed){
    const focusQuery=target.dataset.id
      ? '[data-action="'+action+'"][data-id="'+id+'"]'
      : '[data-action="'+action+'"]';
    refreshAfterChange(target,message);
    main.querySelector(focusQuery+':not(:disabled)')?.focus({preventScroll:true});
  }
}
app.addEventListener('click',handleAction);
dialog.addEventListener('click',handleAction);
render();
