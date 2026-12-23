const laptops = [
  {id:'mac13', short:'MacBook Air', name:'MacBook Air 13″ (M4)', price:94990, cpu:'Apple M4', gpu:'Apple GPU · 10 ядер', ram:32, ssd:'512 ГБ SSD', screen:'13,6″ Liquid Retina', weight:'1,24 кг', use:'Дизайн и монтаж', tasks:['design','code','office'], power:7, portable:10, colors:['#a4bef9','#456db8','#263955']},
  {id:'victus', short:'HP Victus 15', name:'HP Victus 15', price:99990, cpu:'Core i5-13420H', gpu:'GeForce RTX 4050', ram:16, ssd:'1 ТБ SSD', screen:'15,6″ IPS · 144 Гц', weight:'2,30 кг', use:'Игры и монтаж', tasks:['game','design','code'], power:8, portable:4, colors:['#dfa7af','#79538e','#30283f']},
  {id:'huawei', short:'HUAWEI MateBook D 14', name:'HUAWEI MateBook D 14', price:59990, cpu:'Core i5-13420H', gpu:'Intel UHD Graphics', ram:16, ssd:'512 ГБ SSD', screen:'14″ IPS · 1920 × 1200', weight:'1,39 кг', use:'Учёба и офис', tasks:['office','code'], power:4, portable:8, colors:['#a1cfdf','#427f91','#243c46']},
  {id:'hp15', short:'HP 15', name:'HP 15-fd0058ng', price:54990, cpu:'Intel Core i5-1334U', gpu:'Intel Iris Xe', ram:16, ssd:'512 ГБ SSD', screen:'15,6″ Full HD', weight:'1,59 кг', use:'Учёба и офис', tasks:['office','code'], power:3, portable:7, colors:['#a9b5d4','#59658e','#283346']},
  {id:'asus', short:'ASUS Vivobook 16', name:'ASUS Vivobook 16 (M1605)', price:74990, cpu:'AMD Ryzen 7 7730U', gpu:'AMD Radeon Graphics', ram:16, ssd:'512 ГБ SSD', screen:'16″ · 1920 × 1200', weight:'1,88 кг', use:'Работа и программирование', tasks:['office','code','design'], power:5, portable:6, colors:['#e4b7a2','#9d607d','#3b2b3d']},
  {id:'mac15', short:'MacBook Air 15', name:'MacBook Air 15″ (M4)', price:124990, cpu:'Apple M4', gpu:'Apple GPU · 10 ядер', ram:16, ssd:'512 ГБ SSD', screen:'15,3″ Liquid Retina', weight:'1,51 кг', use:'Дизайн и монтаж', tasks:['design','code','office'], power:7, portable:8, colors:['#a1bafb','#476cc6','#293b55']},
  {id:'predator', short:'Predator Neo 16', name:'Acer Predator Helios Neo 16', price:169990, cpu:'Intel Core i9-13900HX', gpu:'GeForce RTX 4060 · 8 ГБ', ram:32, ssd:'1 ТБ SSD', screen:'16″ IPS · 2560 × 1600 · 165 Гц', weight:'2,60 кг', use:'Игры и монтаж', tasks:['game','design','code'], power:10, portable:2, colors:['#f5af99','#a74f5d','#442b35']}
];
const tasks = [
  ['design','Дизайн и монтаж','Графика, фото и видео'],
  ['office','Учёба и офис','Документы, браузер и видеозвонки'],
  ['game','Игры','Современные игры и высокая частота кадров'],
  ['code','Программирование','Редакторы кода и локальная разработка']
];
const budgets = [['65000','До 65 000 ₽','Базовые и офисные модели'],['100000','До 100 000 ₽','Модели среднего класса'],['150000','До 150 000 ₽','Производительные ноутбуки'],['any','Любой бюджет','Допускаются любые цены']];
const priorities = [['power','Производительность','Быстрая работа и высокая частота кадров'],['portable','Мобильность','Небольшой вес и удобство в дороге'],['value','Цена','Выгодное соотношение цены и характеристик'],['balanced','Баланс','Универсальная модель для повседневных задач']];
const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
const getLaptop = id => laptops.find(laptop => laptop.id === id);
function load(key) {
  try {
    const saved = JSON.parse(localStorage.getItem('44laptop-'+key));
    return new Set(Array.isArray(saved) ? saved.filter(id => getLaptop(id)) : []);
  } catch { return new Set(); }
}
const compare = load('compare');
const favorites = load('favorites');
let filters = {budget:'any',ram:'any'};
let pendingFilters = {...filters};
let answers = [null,null,null];
let quizStep = 0;
let detailOrigin = 'catalog';
let noticeTimer;
let comparisonObserver;
const rub = value => new Intl.NumberFormat('ru-RU').format(value)+' ₽';
const route = () => (location.hash.slice(1) || 'home').split('/');
function go(page) {
  if (location.hash === '#'+page) render();
  else location.hash = page;
}
function button(label,action,value='',classes='',extra='') {
  return `<button type="button" class="btn ${classes}" data-action="${action}" data-value="${value}" ${extra}>${label}</button>`;
}
const link = (label,page,classes='') => `<a class="btn ${classes}" href="#${page}">${label}</a>`;
function art(laptop = laptops[0]) {
  const [a,b,c] = laptop.colors;
  return `<div class="laptop-art" aria-hidden="true" style="--screen1:${a};--screen2:${b};--artbg:${c}"><div class="device"><div class="display"><div class="screen"></div></div><div class="base"></div></div></div>`;
}
function header(title,desc='') {
  return `<h1>${title}</h1><p class="subtitle">${desc}</p>`;
}
function summary(laptop) {
  return `${laptop.screen} · ${laptop.ram} ГБ · ${laptop.ssd} · ${laptop.weight}`;
}
function compareButton(laptop) {
  return button(compare.has(laptop.id)?'✓ В сравнении':'Добавить в сравнение','compare',laptop.id,compare.has(laptop.id)?'selected':'');
}
function favoriteButton(laptop) {
  return button(favorites.has(laptop.id)?'Убрать из избранного':'Сохранить','favorite',laptop.id,favorites.has(laptop.id)?'selected':'');
}
function detailButton(laptop) { return button('Подробнее →','detail',laptop.id,'primary'); }
function product(laptop,reason='') {
  return `<article class="panel product-card">${art(laptop)}<h3>${laptop.name}</h3><div class="price">${rub(laptop.price)}</div><p class="spec-summary">${summary(laptop)}</p><span class="tag">${laptop.use}</span>${reason?'<p class="muted">'+reason+'</p>':''}<div class="buttons">${detailButton(laptop)}${favoriteButton(laptop)}${compareButton(laptop)}</div></article>`;
}
function home() {
  return `<section class="hero"><div><h1>Ноутбук под ваши задачи</h1><p>Выберите задачи, бюджет и приоритеты. 44Laptop покажет подходящие модели и объяснит свой выбор.</p><div class="buttons">${link('Начать подбор →','quiz','primary')}${link('Открыть каталог','catalog')}</div></div><img class="hero-laptop" src="hero-laptop.png" width="813" height="600" alt="Ноутбук с синим экраном"></section>
  <h2 class="section-title">Как работает подбор</h2><section class="grid">
  ${[['◇','Расскажите о задачах','Отметьте, для чего будете использовать ноутбук, и укажите бюджет.'],['⌕','Посмотрите варианты','У каждой рекомендации есть краткое объяснение и характеристики.'],['▥','Сравните и сохраните','Откройте модели рядом и сохраните подходящий вариант в избранное.']].map(([icon,title,desc])=>`<article class="panel feature"><h3><span class="feature-icon">${icon}</span>${title}</h3><p>${desc}</p></article>`).join('')}</section>`;
}
function quiz() {
  const steps = [
    {title:'Для чего нужен ноутбук?',desc:'Выберите задачу, которая требует от ноутбука больше всего.',options:tasks,hint:'Задачи помогают понять, какая производительность и какой экран вам нужны.'},
    {title:'Какой у вас бюджет?',desc:'Укажите максимальную сумму, которую готовы потратить.',options:budgets,hint:'Подбор учитывает выбранную верхнюю границу цены.'},
    {title:'Что для вас важнее?',desc:'Выберите главный приоритет при покупке.',options:priorities,hint:'Приоритет влияет на порядок рекомендаций.'}
  ];
  const step = steps[quizStep];
  return `<section class="quiz"><div class="progress">${['Задачи','Бюджет','Приоритет'].map((name,i)=>`<div class="${i<=quizStep?'current':''}">${i+1} · ${name}</div>`).join('')}</div>
  <p class="eyebrow">ШАГ ${quizStep+1} ИЗ 3</p><h1>${step.title}</h1><p class="subtitle">${step.desc}</p><div class="choices">${step.options.map(([id,label,desc])=>`<button type="button" class="choice ${answers[quizStep]===id?'selected':''}" data-action="answer" data-value="${id}" aria-pressed="${answers[quizStep]===id}"><strong>${label}</strong><span>${desc}</span></button>`).join('')}</div>
  <p class="hint">${step.hint}</p><div class="quiz-actions">${button('← Назад','quiz-back')}${button(quizStep===2?'Показать рекомендации →':'Далее →','quiz-next','','primary',answers[quizStep]?'':'disabled')}</div></section>`;
}
function rank(laptop, task, priority) {
  const score = {power:laptop.power*3,portable:laptop.portable*3,value:laptop.power/laptop.price*200000,balanced:laptop.power+laptop.portable}[priority];
  return (laptop.tasks.includes(task)?30:0)+score;
}
function recommendations() {
  if (answers.some(a=>a===null)) return quiz();
  const [task,budget,priority]=answers;
  const matches = laptops.filter(laptop=>budget==='any'||laptop.price<=Number(budget)).sort((a,b)=>rank(b,task,priority)-rank(a,task,priority));
  const reason = laptop => laptop.tasks.includes(task)?'Подходит для выбранной задачи. '+(priority==='power'?'Приоритет — производительность.':priority==='portable'?'Учтён вес устройства.':priority==='value'?'Учтено соотношение цены и характеристик.':'Учтён баланс характеристик.'):'Альтернативный вариант в рамках бюджета.';
  return header('Подходящие ноутбуки',`${tasks.find(t=>t[0]===task)[1]} · ${budgets.find(b=>b[0]===budget)[1]} · ${priorities.find(p=>p[0]===priority)[1]}`)+
    `<div class="buttons" style="margin-bottom:20px">${button('Изменить ответы','edit-quiz')}${link('Открыть каталог','catalog')}</div><div class="grid">${matches.map(l=>product(l,reason(l))).join('')}</div>`;
}
function catalog() {
  const visible = laptops.filter(l=>(filters.budget==='any'||l.price<=Number(filters.budget))&&(filters.ram==='any'||l.ram===Number(filters.ram)));
  const filterGroup = (name,label,options)=>`<fieldset class="filter-group"><legend>${label}</legend><div class="buttons">${options.map(([id,title])=>button(title,'filter',name+':'+id,pendingFilters[name]===id?'selected':'',`aria-pressed="${pendingFilters[name]===id}"`)).join('')}</div></fieldset>`;
  return header('Каталог ноутбуков','Выберите параметры, чтобы сузить список моделей.')+`<div class="catalog"><aside class="panel filters"><h2>Фильтры</h2>${filterGroup('budget','Максимальный бюджет',budgets)}${filterGroup('ram','Оперативная память',[['any','Любая'],['16','16 ГБ'],['32','32 ГБ']])}<div class="buttons">${button('Применить','apply-filters','','primary')}${button('Сбросить','reset-filters','','link')}</div></aside><section><p class="count">Найдено: ${visible.length}</p>${visible.length?visible.map(l=>`<article class="panel catalog-card">${art(l)}<div><h3>${l.name}</h3><p class="spec-summary">${summary(l)}</p><span class="tag">${l.use}</span></div><div class="card-actions"><span class="price">${rub(l.price)}</span>${detailButton(l)}</div></article>`).join(''):`<div class="panel empty"><h2>Нет подходящих моделей</h2><p class="muted">Попробуйте изменить бюджет или память.</p>${button('Сбросить фильтры','reset-filters','','primary')}</div>`}</section></div>`;
}
const specs = [['Цена',l=>rub(l.price)],['Процессор',l=>l.cpu],['Видеокарта',l=>l.gpu],['Оперативная память',l=>l.ram+' ГБ'],['Накопитель',l=>l.ssd],['Экран',l=>l.screen],['Вес',l=>l.weight]];
function detail(id) {
  const l = getLaptop(id);
  if (!l) return header('Модель не найдена')+link('В каталог','catalog');
  return `${link('← Назад',detailOrigin)}<div style="height:22px"></div>${header(l.name,l.use)}<section class="detail"><div>${art(l)}<p class="price">${rub(l.price)}</p><p class="muted">Ориентировочная цена выбранной комплектации</p><div class="buttons">${compareButton(l)}${favoriteButton(l)}${link('К сравнению','compare')}</div></div><div class="panel"><h2>Характеристики</h2><table><tbody>${specs.map(([name,value])=>`<tr><th scope="row" class="muted">${name}</th><td>${value(l)}</td></tr>`).join('')}</tbody></table></div></section>`;
}
function comparison() {
  const selected = laptops.filter(l=>compare.has(l.id));
  return header('Сравнение ноутбуков','Выбрано моделей: '+selected.length)+`<div class="compare-controls">${laptops.map(l=>button((compare.has(l.id)?'✓ ':'+ ')+l.short,'compare',l.id,compare.has(l.id)?'selected':'',`aria-pressed="${compare.has(l.id)}"`)).join('')}</div>`+
    (selected.length?`<section class="panel"><div class="table-wrap" aria-label="Таблица сравнения" tabindex="0"><table class="compare-table"><thead><tr><th scope="col">Характеристики</th>${selected.map(l=>`<th scope="col">${art(l)}<h3>${l.name}</h3><div class="buttons">${button('Открыть','detail',l.id)}${button(favorites.has(l.id)?'✓ Сохранено':'Сохранить','favorite',l.id,favorites.has(l.id)?'selected':'')}${button('Убрать','compare',l.id,'link')}</div></th>`).join('')}</tr></thead><tbody>${specs.map(([name,value])=>`<tr><th scope="row">${name}</th>${selected.map(l=>`<td>${value(l)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><input class="scroll-control" type="range" min="0" value="0" aria-label="Горизонтальная прокрутка сравнения" hidden></section>`:`<section class="panel empty"><h2>Добавьте ноутбуки для сравнения</h2><p class="muted">Выберите модели выше или откройте каталог.</p>${link('В каталог','catalog','primary')}</section>`);
}
function favoritePage() {
  const selected = laptops.filter(l=>favorites.has(l.id));
  return header('Избранное','Здесь хранятся модели, которые вы сохранили.')+(selected.length?`<div class="grid">${selected.map(l=>product(l)).join('')}</div>`:`<div class="panel empty"><h2>Избранное пока пусто</h2><p class="muted">Сохраните ноутбуки, чтобы вернуться к ним позже.</p>${link('В каталог','catalog','primary')}</div>`);
}
function render() {
  const [page,id] = route();
  const renderers = {home,quiz,catalog,recommendations,compare:comparison,favorites:favoritePage,detail:()=>detail(id)};
  const previousScroll = app.querySelector('.table-wrap')?.scrollLeft || 0;
  comparisonObserver?.disconnect();
  app.innerHTML = (renderers[page] || home)();
  document.querySelectorAll('[data-nav]').forEach(node=>{
    const active = node.dataset.nav===(page==='recommendations'?'quiz':page==='detail'?detailOrigin:page);
    node.classList.toggle('active',active);
    if(active) node.setAttribute('aria-current','page'); else node.removeAttribute('aria-current');
  });
  document.querySelector('#compare-count').textContent = compare.size?' · '+compare.size:'';
  const table = app.querySelector('.table-wrap');
  if(table){
    table.scrollLeft = previousScroll;
    const slider=app.querySelector('.scroll-control');
    const sync=()=>{
      const max=table.scrollWidth-table.clientWidth;
      slider.max=max;
      slider.hidden=max<=0;
      slider.value=table.scrollLeft;
    };
    sync();
    table.addEventListener('scroll',sync);
    slider.addEventListener('input',()=>{table.scrollLeft=Number(slider.value);});
    comparisonObserver=new ResizeObserver(sync);
    comparisonObserver.observe(table);
    let startX, startScroll;
    table.addEventListener('pointerdown',event=>{
      if(event.button!==1) return;
      event.preventDefault();
      startX=event.clientX; startScroll=table.scrollLeft;
      table.setPointerCapture(event.pointerId); table.classList.add('grab');
    });
    table.addEventListener('pointermove',event=>{if(startX!==undefined) table.scrollLeft=startScroll+startX-event.clientX;});
    const release=()=>{startX=undefined;table.classList.remove('grab');};
    table.addEventListener('pointerup',release);
    table.addEventListener('pointercancel',release);
    table.addEventListener('auxclick',event=>{if(event.button===1)event.preventDefault();});
  }
}
function toggle(set,key,id) {
  if(!getLaptop(id))return;
  const added=!set.has(id);
  if(added)set.add(id);else set.delete(id);
  try { localStorage.setItem('44laptop-'+key,JSON.stringify([...set])); } catch {}
  notice.textContent=added?(key==='compare'?'Добавлено в сравнение':'Добавлено в избранное'):(key==='compare'?'Удалено из сравнения':'Удалено из избранного');
  notice.classList.add('show');
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>notice.classList.remove('show'),2000);
  render();
}
app.addEventListener('click',event=>{
  const target=event.target.closest('[data-action]');
  if(!target||target.disabled)return;
  const {action,value}=target.dataset;
  switch(action){
    case 'answer': answers[quizStep]=value; render(); break;
    case 'quiz-back': if(quizStep>0){quizStep--;render();}else go('home'); break;
    case 'quiz-next': if(!answers[quizStep])break;if(quizStep<2){quizStep++;render();}else go('recommendations'); break;
    case 'edit-quiz': quizStep=0; go('quiz'); break;
    case 'filter': {const [key,val]=value.split(':');pendingFilters[key]=val;render();break;}
    case 'apply-filters': filters={...pendingFilters};render();break;
    case 'reset-filters': filters={budget:'any',ram:'any'};pendingFilters={...filters};render();break;
    case 'detail': detailOrigin=route()[0];go('detail/'+value);break;
    case 'compare': toggle(compare,'compare',value);break;
    case 'favorite': toggle(favorites,'favorites',value);break;
  }
});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
render();
