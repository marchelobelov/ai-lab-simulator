const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const saved=new Map();
class HTMLElement {
  constructor(data={}) { this.dataset=data; this.listeners={}; this.disabled=false; }
  addEventListener(name,fn){ this.listeners[name]=fn; }
  querySelector(){return null;}
  closest(query){return query==='button'?this:query==='button[data-action]'?this:null;}
  showModal(){ this.open=true; }
  close(){ this.open=false; }
  focus(){}
}
const boot=()=>{
  const elements=Object.fromEntries(['app','dialog','toast','nav','main','stage-label','breadcrumbs','top-actions'].map(x=>['#'+x,new HTMLElement()]));
  const doc={querySelector:q=>elements[q]||null,activeElement:null};
  const context={document:doc,window:{scrollTo(){},addEventListener(){}},HTMLElement,localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},setTimeout(fn){fn();},clearTimeout(){}};
  vm.createContext(context);
  const run=script=>vm.runInContext(script,context);
  run(code);
  const hit=(action,id,selector='#app')=>elements[selector].listeners.click({target:new HTMLElement({action,id})});
  const setting=(key,value,type='number')=>elements['#app'].listeners.change({target:Object.assign(new HTMLElement({setting:key}),{type,value:String(value),checked:Boolean(value)})});
  return {elements,run,hit,setting,body:()=>elements['#main'].innerHTML};
};
let ui=boot();
assert.match(ui.body(),/Кампус Atlas Labs/);
assert.match(ui.body(),/₡65/);
ui.hit('tab','control');assert.match(ui.body(),/ИИ-советник/);ui.hit('hire','research');
assert.equal(ui.run('s.teams.research'),1);
ui.hit('tab','infrastructure');ui.hit('buy','servers');assert.match(ui.body(),/ограничение/);
ui.hit('buy','power');ui.hit('buy','cooling');
ui.hit('tab','market');ui.setting('price',13);ui.setting('subscription',true,'checkbox');assert.match(ui.body(),/Цена подписки/);
ui.hit('tab','research');ui.hit('train');assert.match(ui.body(),/Обучение идёт/);
ui.hit('next');assert.match(ui.elements['#dialog'].innerHTML,/Отчёт · Месяц 1/);
ui.hit('close',undefined,'#dialog');assert.equal(ui.elements['#dialog'].open,false);
ui.hit('next');ui.hit('close',undefined,'#dialog');assert.match(ui.body(),/Модель готова/);
ui.hit('release');assert.match(ui.body(),/Atlas 02/);
ui=boot(); assert.equal(ui.run('s.month'),3); assert.equal(ui.run('s.active.name'),'Atlas 02');
ui.hit('next');ui.hit('close',undefined,'#dialog');
ui.hit('next');ui.hit('close',undefined,'#dialog');
assert.match(ui.body(),/Инцидент в каталоге моделей/);
ui.hit('next');assert.equal(ui.run('s.month'),5);
ui.hit('event','0');ui.hit('next');assert.match(ui.elements['#dialog'].innerHTML,/Ответ на событие/);
ui.hit('close',undefined,'#dialog');
ui.hit('restart');assert.match(ui.elements['#dialog'].innerHTML,/Текущий прогресс/);
ui.hit('reset',undefined,'#dialog');assert.equal(ui.run('s.month'),1);
assert.match(ui.body(),/Кампус Atlas Labs/);

if(ui.run('GAME.scale')===160){
  assert.match(ui.body(),/Посмотри, сколько компания заработает/);
  ui.hit('dismiss-tutorial');assert.doesNotMatch(ui.body(),/Посмотри, сколько компания заработает/);
  ui.run('s.month=14;s.cash=180000;s.active.scores=[87,84,86];s.teams.safety=2;s.legacy={name:"Atlas 00",scores:[45,45,45]};render();');
  ui.hit('tab','market');
  assert.match(ui.body(),/Портфель моделей/);
  ui.hit('recommend');assert.equal(ui.run('s.price'),ui.run('GAME.recommend(s).price'));
  ui.hit('product','agents');assert.equal(ui.run('s.agents'),true);
  assert(ui.run('GAME.planned(s).agentRevenue')>0);
  ui.hit('pause-product','agents');assert.equal(ui.run('GAME.planned(s).agentRevenue'),0);
  ui.hit('pause-product','agents');assert(ui.run('GAME.planned(s).agentRevenue')>0);
  ui.hit('tab','infrastructure');
  ui.hit('engineering','batching');assert.match(ui.body(),/В работе · Пакетный инференс/);
  ui.run('s.alert={risk:70};s.risk=70;render();');
  assert.match(ui.body(),/Предупреждение ИБ/);
  ui.hit('security','0');assert.equal(ui.run('s.restrictions'),2);
  ui.hit('tab','control');assert.match(ui.body(),/Обязательное ограничение/);
  ui.run('s.month=24;s.cash=160000;render();');
  ui.hit('next');assert.match(ui.elements['#dialog'].innerHTML,/end-charts/);
  assert.match(ui.elements['#dialog'].innerHTML,/Завершённые проекты/);
  ui.hit('close',undefined,'#dialog');ui.hit('restart');ui.hit('reset',undefined,'#dialog');
}

const commands=[];
let path;
const canvas={getContext:()=>({
  beginPath(){path=[];},moveTo(x,y){path.push([x,y]);},lineTo(x,y){path.push([x,y]);},closePath(){},
  fill(){commands.push(['polygon',path,this.fillStyle]);},
  stroke(){commands.push(['stroke',path,this.strokeStyle]);},
  fillRect(x,y,w,h){commands.push(['rect',[x,y,w,h],this.fillStyle]);}
})};
const draw=eval(fs.readFileSync('src/scene.js','utf8')+'\ndrawCampus;');
draw(canvas,JSON.parse(ui.run('JSON.stringify(s)')));
assert.equal(canvas.width,590);
assert(commands.length>250);
const staticScene=JSON.stringify(commands);
commands.length=0;
draw(canvas,JSON.parse(ui.run('JSON.stringify(s)')),15);
assert.notEqual(JSON.stringify(commands),staticScene);
console.log('Packaged interface flows, reload persistence, event, reset, and drawing commands passed.');
