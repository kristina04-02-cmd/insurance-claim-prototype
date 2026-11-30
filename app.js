(function () {
  'use strict';
  const {Flow,questions,validSnapshot}=window.InsuranceFlow;
  const flow=new Flow();
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const app=$('app'), content=$('content'), footer=$('actions'), header=$('header'), overlay=$('overlay');
  const sessionParam=new URLSearchParams(location.search).get('session')||'';
  const sessionSuffix=/^[a-zA-Z0-9_-]{1,64}$/.test(sessionParam)?':'+sessionParam:'';
  const DRAFT_KEY='insurance-prototype:draft:v1'+sessionSuffix, SUBMITTED_KEY='insurance-prototype:submitted:v1'+sessionSuffix;
  let draft=read(DRAFT_KEY), submitted=read(SUBMITTED_KEY), previewURL='', previewFile=null;
  let connectedTimer, toastTimer, modalFocus=null, swipeStart=null;
  const messages=[];
  let fileDatabase;
  function documentStore(mode,operation){
    if(!fileDatabase)fileDatabase=new Promise((resolve,reject)=>{
      const request=indexedDB.open('insurance-prototype-files'+sessionSuffix,1);
      request.onupgradeneeded=()=>request.result.createObjectStore('documents');
      request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(new Error('Хранилище документов недоступно'));
    });
    return fileDatabase.then(db=>new Promise((resolve,reject)=>{
      const transaction=db.transaction('documents',mode),request=operation(transaction.objectStore('documents'));
      let value;request.onsuccess=()=>{value=request.result;};transaction.oncomplete=()=>resolve(value);
      transaction.onerror=()=>reject(transaction.error);transaction.onabort=()=>reject(transaction.error);
    }));
  }
  async function restoreDocument(){
    const id=flow.data.file?.blobId;if(!id)return;
    try{const file=await documentStore('readonly',store=>store.get(id));
      if(file&&flow.data.file?.blobId===id){if(previewURL)URL.revokeObjectURL(previewURL);previewFile=file;previewURL=URL.createObjectURL(file);if(flow.data.screen==='upload')render({keepScroll:true,focus:false});}
    }catch{toast('Сведения о документе восстановлены. Для просмотра загрузите файл ещё раз.');}
  }
  const ids={home:'885:13392',category:'120:7464',event:'141:645',reported:'227:2375',injured:'141:833',agreement:'161:1220',pressure:'161:1302',methods:'161:1336',paper:'296:8589',blank:'296:8691',upload:'306:2670',uploaded:'309:3021',emergency:'309:2985',safety:'399:2686',waiting:'309:3459',safetyBeforePosts:'313:3525',permission:'314:3998',noLocation:'317:4643',posts:'314:4073',map:'316:4368',share:'316:4214',help:'321:5465',chat:'785:11771',electronic:null,status:'517:40',external:null};
  const titles={home:'Главная',category:'Сообщить о страховом случае',event:'Страховой случай по авто',reported:'Страховой случай ДТП',injured:'Страховой случай ДТП',agreement:'Страховой случай ДТП',pressure:'Страховой случай ДТП',methods:'Оформление ДТП',paper:'Бумажный европротокол',blank:'Бумажный европротокол',upload:'Бумажный европротокол',uploaded:'Бумажный европротокол',emergency:'Страховой случай ДТП',safety:'Страховой случай ДТП',waiting:'ГИБДД',safetyBeforePosts:'Безопасность',permission:'Посты',noLocation:'Оформление в ГИБДД',posts:'Посты',map:'Посты',share:'Подключение второго участника',help:'Помощь',chat:'ИИ-помощник',electronic:'Электронный европротокол',status:'Мой страховой случай',external:'Карты'};
  const posts=[['1','8 мин, 3,2 км','ул. Мира 30'],['23','14 мин, 5,1 км','ул. Кирова 2'],['44','22 мин, 9,4 км','ул. Энергетиков 8'],['18','55 мин, 24 км','ул. Эдальго 9']];
  Object.entries(window.EuroProtocol.screens).forEach(([screen,info])=>{ids[screen]=info[0];titles[screen]='Оформление европротокола';});
  function read(key) {try {const v=JSON.parse(localStorage.getItem(key));return v&&validSnapshot(v.data)?v:null;} catch {return null;}}
  function write(key,value) {try {if(value)localStorage.setItem(key,JSON.stringify(value));else localStorage.removeItem(key);return true;}catch {toast('Браузер не разрешает сохранять данные. Черновик доступен до закрытия страницы.');return false;}}
  function toast(text) {$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3800);}
  function img(file,w=20,h=w,alt='') {
    const size=window.ASSET_SIZES?.[file];
    let style='';
    if(file.endsWith('.svg')&&size) style=`transform:scale(${Math.min(w/size[0],h/size[1])})`;
    else style=`width:${w}px;height:${h}px;object-fit:contain`;
    return `<span class="asset-slot" style="width:${w}px;height:${h}px"><img src="assets/${file}" alt="${esc(alt)}" style="${style}" ${alt?'':'aria-hidden="true"'}></span>`;
  }
  function travel(size=48) {
    // Исходные слои иллюстрации Figma, без перерисовки SVG.
    return `<span class="asset-slot travel" style="width:${size}px;height:${size}px"><span style="position:absolute;left:0;top:0;width:88px;height:88px;transform-origin:0 0;transform:scale(${size/88})" aria-hidden="true">
      <img src="assets/67064.svg" class="piece" style="left:13.75px;top:22px" alt="">
      <span style="position:absolute;left:15.136px;top:24.077px;width:62px;height:59px;mask-image:url('assets/92d9b.svg');mask-position:-1.386px -2.08px;mask-size:61px 61px;mask-repeat:no-repeat"><img src="assets/76c40.svg" alt=""></span>
      <img src="assets/025db.svg" class="piece" style="left:14.26px;top:37.24px" alt="">
      <img src="assets/9d189.svg" class="piece" style="left:19.25px;top:6.875px" alt="">
      <img src="assets/68445.svg" class="piece" style="left:19.25px;top:7px" alt="">
      <img src="assets/26144.svg" class="piece" style="left:35.06px;top:7px" alt="">
      <img src="assets/b4165.svg" class="piece" style="left:40.56px;top:7px" alt="">
    </span></span>`;
  }
  function button(label,action='continue',disabled=false,kind='') {return `<button class="button ${kind}" type="button" data-action="${action}" ${disabled?'disabled':''}>${esc(label)}</button>`;}
  function radio(selected,post=false) {return `<span class="radio-icon" aria-hidden="true">${img(post?(selected?'d410d.svg':'62dc7.svg'):(selected?'2ff64.svg':'bc331.svg'),post?16:18.4)}</span>`;}
  function selectCard(key,value,title,copy='',icon='',disabled=false,tag='') {
    const selected=flow.data.answers[key]===value;
    return `<button type="button" class="select-card ${selected?'selected':''} ${key==='method'?'method-card':''}" role="radio" aria-checked="${selected}" data-key="${key}" data-value="${value}" ${disabled?'disabled':''}>${icon}<span class="card-text">${tag?`<span class="tag">${esc(tag)}</span>`:''}<strong>${esc(title)}</strong>${copy?`<span>${esc(copy)}</span>`:''}</span><span class="chevron">${img('8b813.svg')}</span><span class="selected-indicator">${radio(true)}</span></button>`;
  }
  function options(key,items) {return `<div class="options" role="radiogroup" aria-label="${esc(titles[flow.data.screen])}">${items.map(([value,label])=>`<button type="button" class="option" role="radio" aria-checked="${flow.data.answers[key]===value}" data-key="${key}" data-value="${value}"><span>${esc(label)}</span>${radio(flow.data.answers[key]===value)}</button>`).join('')}</div>`;}
  function group(cards,label) {return `<div class="stack" role="radiogroup" aria-label="${esc(label)}">${cards}</div>`;}
  function navCard(action,title,copy='',icon='',tag='') {return `<button type="button" class="select-card ${action.startsWith('method')?'method-card':''}" data-action="${action}" data-title="${esc(title)}">${icon}<span class="card-text">${tag?`<span class="tag">${esc(tag)}</span>`:''}<strong>${esc(title)}</strong>${copy?`<span>${esc(copy)}</span>`:''}</span><span class="chevron">${img('8b813.svg')}</span></button>`;}
  function question(key,title,copy='',items=[['yes','Да'],['no','Нет']]) {return `<section class="card question-card" aria-labelledby="question-heading"><div class="question-copy"><h2 id="question-heading">${esc(title)}</h2>${copy?`<p class="muted">${esc(copy)}</p>`:''}</div>${options(key,items)}</section>`;}
  function nav() {return `<nav class="bottom-nav" aria-label="Основная навигация">
    <button data-action="home" aria-label="Главная"><span class="nav-icon">${img('5c357.svg')}</span>Главная</button>
    <button data-action="help"><span class="nav-icon">${img('f9fb7.svg',20,18)}</span>Помощь</button>
    <button data-action="placeholder" data-title="Меню" aria-label="Меню"><span class="menu-icon">${img('6c3d5.svg',40,39)}</span></button>
    <button data-action="placeholder" data-title="Мои данные"><span class="nav-icon">${img('9eb99.svg',20)}</span>Мои данные</button>
    <button data-action="start"><span class="nav-icon">${img('db74f.svg',24)}</span>SOS</button>
    </nav>`;}
  function topbar(screen) {
    if(screen==='home')return `<div class="home-header home-header-policy"><div class="account"><button class="logo-button" data-action="home" aria-label="Главная">${img('c3f62.svg',32)}</button><button class="account-label" data-action="placeholder" data-title="Мои данные">Кристина К.<span class="account-person">${img('86580.svg',12)}</span></button></div><button class="notification" data-action="placeholder" data-title="Уведомления" aria-label="Уведомления">${img('d96e3.svg',16)}</button></div>`;
    if(screen==='chat')return `<div class="topbar"><span></span><h1 class="chat-heading">${img('f80cc.svg')}ИИ-помощник</h1><button class="icon-button" data-action="back" aria-label="Закрыть чат">${img('46167.svg')}</button></div>`;
    return `<div class="topbar"><button class="icon-button back-button" data-action="back" aria-label="Назад">${img('ec1cc.svg')}</button><h1>${esc(screen==='placeholder'?flow.data.placeholderTitle:titles[screen])}</h1>${screen==='help'?'<span></span>':`<button class="icon-button help-button" data-action="help" aria-label="Помощь">${img(screen==='photoSummary'?'c95af.svg':window.EuroProtocol.screens[screen]?'634a3.svg':'e2279.svg')}</button>`}</div>`;
  }
  function homeContent() {
    return `<section class="policy home-policy"><div class="policy-head"><h2>Полис ОСАГО</h2><button data-action="placeholder" data-title="Мои полисы">Все полисы</button></div><section class="home-policy-card"><h3>Kio Rio — A444KB 877</h3><p>Полис № XXX 0000000000</p><p>Действует по 02.12.2027</p></section></section><div class="home-inset"><div class="home-tiles"><button class="home-tile" data-action="${draft?'resume':'start'}" ${draft?'aria-label="Продолжить оформление ДТП" title="Продолжить оформление ДТП"':''}><span class="home-tile-content">${img('680fb.svg',32)}<span>Страховой случай</span></span></button><button class="home-tile" data-action="status"><span class="home-tile-content">${img('0cb03.svg',32)}<span>Мои происшествия</span></span></button></div><section class="online"><h2>Оформить полисы онлайн</h2><div class="online-grid"><button data-action="placeholder" data-title="Оформить полис — Авто">${img('cbe23.svg',48,38)}Авто</button><button data-action="placeholder" data-title="Оформить полис — Путешествия">${travel(32)}Путешествия</button></div></section></div>`;
  }
  function postCards() {return posts.map(([id,distance,address])=>`<button class="select-card post-card ${flow.data.answers.post===id?'selected':''}" role="radio" aria-checked="${flow.data.answers.post===id}" data-key="post" data-value="${id}"><span class="card-text"><strong>Пункт №${id}</strong><span>${distance}</span><small>${address}</small></span>${radio(flow.data.answers.post===id,true)}</button>`).join('');}
  function instruction(n,title,copy) {return `<div class="instruction"><span class="step-number">${n}</span><div class="copy"><h3>${title}</h3><p class="muted">${copy}</p></div></div>`;}
  function chatContent() {return `<div class="chat-messages" aria-live="polite"><div class="message assistant">${img('5bf5e.svg')}<span>Здравствуйте! Какой<br>у вас вопрос?</span></div>${messages.map(m=>`<div class="message ${m.role}">${esc(m.text)}</div>`).join('')}</div>`;}
  function render({keepScroll=false,focus=true}={}) {
    const oldScroll=content.scrollTop, pickerScroll=content.querySelector('.map-posts')?.scrollTop||0, movementScroll=content.querySelector('.movement-options')?.scrollTop||0;
    clearTimeout(connectedTimer);
    if(flow.data.screen==='payoutTransfer'){flow.data.screen='status';flow.data.trail=flow.data.trail.filter(screen=>screen!=='payoutTransfer');}
    const s=flow.data.screen, a=flow.data.answers;
    app.className=`app ${['paper','blank','upload','uploaded'].includes(s)?'paper-mode':''} ${s==='chat'?'chat-mode':''}`;
    app.dataset.screen=s;app.dataset.figmaNode=ids[s]||'';
    header.innerHTML=topbar(s); content.className=''; content.innerHTML=''; footer.innerHTML='';
    let body='', actions='';
    if(euro.handles(s)){const view=euro.render(s);body=view.body;actions=view.actions;content.className=view.classes;header.innerHTML=view.header??(topbar(s)+euro.progress(s));if(view.camera)app.classList.add('photo-camera-mode');if(view.figmaNode)app.dataset.figmaNode=view.figmaNode;if(s==='inspectionCalendar'&&flow.data.euro.statement?.time)app.classList.add('calendar-selected');}
    else switch(s) {
      case 'home':content.className='home-content';body=homeContent();actions=nav();break;
      case 'category':body=`<div class="stack">${navCard('auto','Авто','ДТП, повреждения, угон',img('fa423.png',48))+navCard('placeholder','Путешествия','Страховой случай в поездке',travel())+navCard('placeholder','Имущество','Повреждение, утрата имущества',img('35b2f.svg',48))+navCard('placeholder','Здоровье и жизнь','Травмы, болезни',img('528ec.svg',48))}</div>`;actions=nav();break;
      case 'event':body=`<div class="stack">${navCard('dtp','ДТП','Столкновение, наезд или авария')+navCard('placeholder','Повреждение вне ДТП','Например, из-за падения предмета')+navCard('placeholder','Угон','Пропало транспортное средство')}</div>`;break;
      case 'reported':body=question('reported','ДТП уже оформлено?');break;
      case 'injured':body=question('injured','Есть ли пострадавшие?');break;
      case 'agreement':body=question('agreement','Вы согласны с тем, как второй участник описывает ДТП?');break;
      case 'pressure':body=question('pressure','Второй участник оказывает на вас давление?','Например, обвиняет вас в ДТП и убеждает согласиться с его версией',[['yes','Да'],['no','Нет'],['unsure','Не уверен']]);break;
      case 'methods':body='<div class="stack">'+navCard('methodElectronic','Электронный европротокол','Если оба водителя на месте ДТП, поможем оформить европротокол в приложении','','Быстрее и надёжнее')+navCard('methodPaper','Бумажный европротокол','Можете заполнить бланк от руки или загрузить его фото, если уже заполнили')+navCard('methodPolice','Вызов ГИБДД','Если нужна помощь ГИБДД, подскажем, как вызвать сотрудников и что делать дальше')+'</div>'+`<h2 class="info-title">Важно знать</h2><div class="info-grid"><button class="card info-card" data-action="documents"><h3>Документы</h3><p class="muted">Что подготовить обоим водителям</p></button><button class="card info-card" data-action="limits"><h3>Размер выплат</h3><p class="muted">Суммы и условия по европротоколу</p></button></div>`;break;
      case 'paper':body='<div class="stack">'+navCard('paperDownload','Бумажный европротокол','Скачать документ',img('98978.png',48))+navCard('paperUpload','Загрузить европротокол','Заполненный европротокол',img('28ae0.png',48))+'</div>';break;
      case 'blank':body=`<div class="blank-card"><img src="assets/63eac.png" alt="Бланк извещения о дорожно-транспортном происшествии"></div>`;actions=button('Скачать','download');break;
      case 'upload':content.className='center-content';body=`<input id="file-input" type="file" accept="image/jpeg,image/png,image/heic,application/pdf" hidden><button class="upload-card" data-action="pickFile">${flow.data.file?`<span class="file-name">${esc(flow.data.file.name)}</span>${previewURL&&previewFile?.type.startsWith('image/')?`<img class="upload-preview" src="${previewURL}" alt="Предпросмотр загруженного документа">`:img('28ae0.png',48)}<p class="muted">Перед отправкой проверьте документ</p>`:`${img('48041.svg',50)}<h3>Загрузите документ</h3><p class="muted">Перед отправкой проверьте документ</p>`}</button>`;actions=button('Отправить','uploadContinue',!flow.data.file);break;
      case 'uploaded':body=`<div class="card file-row">${img('28ae0.png',44)}<div class="file-meta"><span class="file-name">${esc(flow.data.file?.name||'Страховой случай')}</span><p class="muted">${esc(fileDescription())}</p></div><button class="icon-button" data-action="editFile" aria-label="Изменить документ">${img('edc03.svg',20)}</button></div>`;actions=button('Отправить в страховую','submit');break;
      case 'emergency':body=`<div class="card stack"><h2>Есть пострадавшие</h2><p class="muted">Назовите оператору 112 место ДТП, сколько людей пострадало и в каком они состоянии</p></div><h2 class="info-title">До приезда помощи</h2><div class="instructions">${instruction('01','Убедитесь, что рядом безопасно','Подходите к машине пострадавшего со стороны, где нет движения. Если видите огонь или дым, держитесь на расстоянии и сообщите об этом оператору')}${instruction('02','Не перемещайте пострадавшего','Перемещайте его только при прямой угрозе, например при пожаре, или если иначе нельзя оказать первую помощь')}${instruction('03','Проверьте реакцию и дыхание','Если человек не реагирует, не дышит нормально или сильно кровоточит, сразу сообщите оператору')}</div>`;actions=button('Позвонить 112','call');break;
      case 'safety':body=`<h2 class="body-heading">Ваша безопасность важнее</h2><p class="muted">В такой ситуации бывает непросто решить, что делать дальше. Выберите вариант, который сейчас кажется безопаснее</p><div class="stack" style="margin-top:24px"><section class="card stack"><h3>Обратиться в ГИБДД</h3><p class="muted">Если водитель угрожает или отказывается заполнять и подписывать документы, позвоните 112</p>${button('Позвонить 112','safety112')}</section><section class="card stack"><h3>Оформить вместе</h3><p class="muted">Если вы в безопасности и второй водитель готов предоставить данные, то оформите европротокол с разногласиями</p>${button('Оформить европротокол','safetyElectronic',false,'secondary')}</section></div>`;break;
      case 'waiting':body=`<img class="illustration" src="assets/986db.png" alt="Ожидание сотрудников"><h2 class="body-heading">Ожидание ГИБДД</h2><p class="muted">Ожидание сотрудников может быть длительным, поэтому вы можете проехать на ближайший пост и оформить ДТП</p>`;actions=button('Ближайшие посты','nearestPosts')+button('Ожидаю сотрудников','waitForPolice',false,'secondary');break;
      case 'safetyBeforePosts':body=`<h2 class="body-heading">Зафиксируйте данные о ДТП</h2><p class="muted">Перед поездкой сохраните сведения о происшествии, для случая, если второй участник не приедет.</p><section class="info-block" style="margin-top:24px"><h3>Сфотографируйте</h3>${list(['Оба автомобиля и их положение на дороге','Повреждения и госномера автомобилей','Место ДТП, знаки и следы на дороге'])}</section><section class="info-block"><h3>Запишите</h3>${list(['Телефон второго водителя, полис ОСАГО, водительское удостоверение','Дату, время и место ДТП','Контакты очевидцев, если они готовы их предоставить'])}</section>`;actions=button('Перейти к постам','postsIntro');break;
      case 'permission':body=`<img class="illustration" src="assets/d7802.png" alt="Геолокация"><h2 class="body-heading">Ближайшие посты</h2><p class="muted">Чтобы найти посты ГИБДД рядом с вами, разрешите доступ к геолокации</p>`;actions=button('Разрешить','allowLocation')+button('Не разрешать','denyLocation',false,'secondary');break;
      case 'noLocation':content.className='center-content';body=`<section class="card stack"><h2>После оформления ДТП</h2><p class="muted">После оформления ДТП на посту ГИБДД ваш страховой случай отобразится во вкладке «Мои происшествия»</p></section>`;actions=button('На главную','leaveToHome');break;
      case 'posts':body=`<h2>Выберите пункт оформления</h2><div class="posts-list" role="radiogroup" aria-label="Пункт оформления">${postCards()}</div>`;actions=button('Поделиться с другим участником','share',!a.post)+button('Открыть в картах','map',!a.post,'secondary');break;
      case 'map':content.className='map-content';body=`<div class="map-visual"><img class="map-image" src="assets/48d52.png" alt="Демонстрационная карта ближайших постов ГИБДД"><div class="my-location">${img('45cf3.svg')}<span>Вы здесь</span></div></div><section class="map-picker"><h2>Выберите пост ГИБДД</h2><button class="filter-button" data-action="nearby">${img('b6512.svg',15,14)}Рядом со мной</button><div class="map-posts" role="radiogroup" aria-label="Посты на карте">${postCards()}</div></section>`;actions=button('В путь!','navigate',!a.post);break;
      case 'share':body=`<h2 class="body-heading">Пригласите второго участника</h2><p class="muted">Доступ к локации поста №${esc(a.post)}</p><div class="qr-card"><img src="assets/931a9.svg" alt="Демонстрационный QR-код для подключения второго участника"></div>`;actions=button('Участник подключен','connected',!flow.data.participantConnected);if(!flow.data.participantConnected)connectedTimer=setTimeout(()=>{if(flow.data.screen==='share'){flow.data.participantConnected=true;render({keepScroll:true,focus:false});toast('Второй участник подключён — демонстрация');}},1600);break;
      case 'help':body=`<h2 class="body-heading">Выберите удобный способ связи</h2><p class="muted">Чат или звонок в страховую компанию</p><div style="margin-top:24px">${'<div class="stack">'+navCard('helpChat','Написать в чат','Помощник и специалист',supportIcon(false))+navCard('helpCall','Позвонить в поддержку','Поговорить со специалистом',supportIcon(true))+'</div>'}</div>`;break;
      case 'chat':body=chatContent();actions=`<form class="chat-form" id="chat-form"><label class="sr-only" for="message-input">Написать сообщение</label><textarea id="message-input" placeholder="Написать сообщение" rows="1" maxlength="2000"></textarea><button class="send" type="submit" aria-label="Отправить сообщение" disabled>${img('c19a5.svg')}</button></form>`;break;
      case 'external':content.className='center-content';body=`<section class="card terminal-card"><span class="tag">Демонстрация</span><h2>Переход в приложение карт</h2><p class="muted">Маршрут к посту №${esc(a.post)}: ${esc(posts.find(p=>p[0]===a.post)?.[2])}</p><p class="muted">Внешнее приложение не запускается.</p></section>`;actions=button('Вернуться к карте','returnMap');break;
      case 'status':body=statusContent();actions=nav();break;
    }
    if(!euro.handles(s))euro.cancelPending();
    if(!actions&&questions[s]&&!['category','event','methods','paper','help','safety','waiting','permission'].includes(s)) actions=button('Продолжить','continue',!a[questions[s].key]);
    if(s==='placeholder'){content.className='center-content';body=`<section class="card terminal-card"><h2>${esc(flow.data.placeholderTitle)}</h2><p class="muted">Этот раздел будет подключён позже.</p></section>`;actions=button('Вернуться','back');}
    content.innerHTML=body;footer.innerHTML=actions?`<div class="${['home','category','status'].includes(s)?'':'actions-stack'}">${actions}</div>`:'';
    content.scrollTop=keepScroll?oldScroll:0;
    if(keepScroll&&content.querySelector('.map-posts'))content.querySelector('.map-posts').scrollTop=pickerScroll;
    if(keepScroll&&content.querySelector('.movement-options'))content.querySelector('.movement-options').scrollTop=movementScroll;
    renderModal();
    if(focus&&!flow.modal&&s!=='home')content.focus({preventScroll:true});
    if(s==='chat')content.scrollTop=content.scrollHeight;
  }
  function supportIcon(phone) {return `<span class="asset-slot" style="width:48px;height:48px;overflow:hidden"><img src="assets/bca4f.png" alt="" aria-hidden="true" style="position:absolute;top:0;left:${phone?'-48':'0'}px;width:96px;height:48px;max-width:none"></span>`;}
  function list(items) {return `<ul class="list">${items.map(t=>`<li><span class="bullet">${img('40619.svg',8)}</span><span>${esc(t)}</span></li>`).join('')}</ul>`;}
  function fileDescription(){const f=flow.data.file;return f?`${f.type==='application/pdf'?'pdf':'фото'} · ${(f.size/1024).toLocaleString('ru-RU',{maximumFractionDigits:1})} КБ`:'';}
  function statusContent(){return `<section class="timeline"><div class="timeline-head"><h3>№ FFH 00038383</h3><p class="muted">${new Date().toLocaleDateString('ru-RU')}</p><p>Kia Rio, А444КВ 877</p></div>${[['f101e.svg','Проверяем документы','Пока ничего делать не нужно'],['9d643.svg','Осмотр автомобиля','Следующий этап'],['d16a9.svg','Решение страховой','После осмотра автомобиля'],['a6255.svg','Зачисление выплаты','После решения страховой']].map(([asset,title,copy])=>`<div class="timeline-step">${img(asset)}<div class="timeline-copy"><h3>${title}</h3><p class="muted">${copy}</p></div></div>`).join('')}</section><p class="demo-pill">Демонстрационный статус. Документы в страховую не отправлялись.</p>`;}
  function renderModal() {
    if(!flow.modal){overlay.innerHTML='';header.inert=false;content.inert=false;footer.inert=false;return;}
    if(!overlay.firstChild)modalFocus=document.activeElement;
    let title='',body='',actions='';const type=flow.modal;
    if(type==='call'||type==='supportCall'){
      overlay.innerHTML=`<div class="scrim alert-wrap"><section class="call-alert" role="dialog" aria-modal="true" aria-labelledby="modal-title"><h2 id="modal-title">${type==='call'?'Экстренный телефон':'Поддержка страховой'}</h2>${button(type==='call'?'Вызов 112':'Позвонить','confirmCall')}${button('Отмена','cancel',false,'cancel')}</section></div>`;
    } else {
      if(type==='exit') {title='Выйти из оформления?';body='<p class="muted" id="exit-description">Сохраните черновик, чтобы продолжить позже. При выходе без сохранения введённые данные будут потеряны</p>';actions=button('Сохранить и выйти','saveExit')+button('Выйти без сохранения','discardExit',false,'danger');}
      if(type==='documents') {title='Какие документы подготовить';body='<p class="muted">Для оформления европротокола понадобятся данные обоих водителей</p>'+sheetItems([['СТС','Свидетельство о регистрации автомобиля каждого участника ДТП'],['Водительские удостоверения','Подготовьте удостоверения обоих водителей'],['Полисы ОСАГО','Понадобятся номера действующих полисов обоих участников']]);actions=button('Понятно','cancel');}
      if(type==='limits') {title='Размер выплат по ОСАГО';body='<p class="muted">Это максимальные лимиты. Размер возмещения определит страховая после оценки ущерба</p>'+sheetItems([['До 400 000 ₽','Без разногласий, с фотофиксацией через приложение'],['До 200 000 ₽','При разногласиях, с фотофиксацией через приложение'],['До 100 000 ₽','Без разногласий и без фотофиксации через приложение']]);actions=button('Понятно','cancel');}
      const euroModal=euro.modal(type);if(euroModal){title=euroModal.title;body=euroModal.body??sheetItems(euroModal.items);actions=euroModal.actions??button('Понятно','cancel');}
      overlay.innerHTML=`<div class="scrim" data-action="dismissBackdrop"><section class="sheet ${type==='exit'?'exit-sheet':euroModal?(euroModal.className||'euro-info-sheet'):''}" role="dialog" aria-modal="true" aria-labelledby="modal-title" ${type==='exit'?'aria-describedby="exit-description"':''} data-figma-node="${euroModal?.nodeId|| (type==='exit'?'376:2829':type==='documents'?'423:2728':type==='euro-repair'?'768:9958':type==='euro-payment'?'768:10061':'423:2730')}"><div class="sheet-handle"></div><h2 id="modal-title">${title}</h2><div class="sheet-body">${body}</div><div class="sheet-actions">${actions}</div></section>${type==='exit'||euroModal?'<div class="modal-home-indicator" aria-hidden="true"></div>':''}</div>`;
    }
    header.inert=true;content.inert=true;footer.inert=true;overlay.querySelector('button')?.focus({preventScroll:true});
  }
  function sheetItems(items){return items.map(([t,c])=>`<div class="sheet-item"><h3>${t}</h3><p class="muted">${c}</p></div>`).join('');}
  function closeModal(){flow.cancel();renderModal();modalFocus?.focus?.({preventScroll:true});}
  function persistStatement({clearDraft=false}={}){if(!flow.data.submitted)return;const data=flow.snapshot();data.screen='status';data.trail=[];submitted={data,savedAt:Date.now()};write(SUBMITTED_KEY,submitted);if(clearDraft){draft=null;write(DRAFT_KEY,null);}}
  function saveDraft() {const data=flow.snapshot();if(['help','chat','external'].includes(data.screen)){const i=data.trail.findLastIndex(s=>!['home','help','chat','external'].includes(s));data.screen=data.trail[i]||'category';data.trail=data.trail.slice(0,Math.max(i,0));}data.backCount=0;draft={data,savedAt:Date.now()};write(DRAFT_KEY,draft);}
  function go(screen,aux=false){flow.go(screen,{aux});render();}
  function requestBack(){flow.back();render();}
  function choose(key,value){const hadFocus=document.activeElement?.dataset.key===key,hadFile=!!flow.data.file;if(flow.choose(key,value)){if(hadFile&&!flow.data.file){if(previewURL)URL.revokeObjectURL(previewURL);previewURL='';previewFile=null;documentStore('readwrite',store=>store.clear()).catch(()=>{});}render({keepScroll:true,focus:false});if(hadFocus)app.querySelector(`[data-key="${key}"][data-value="${value}"]`)?.focus({preventScroll:true});}}
  function setFile(file,sample=false){if(!file)return;if(file.size>20*1024*1024){toast('Выберите документ размером до 20 МБ');return;}if(!sample&&!/^image\/(jpeg|png|heic|heif)$|^application\/pdf$/.test(file.type)){toast('Подойдёт PDF, JPEG, PNG или HEIC');return;}flow.data.file={name:file.name,size:file.size,type:file.type};previewFile=sample?null:file;if(previewURL)URL.revokeObjectURL(previewURL);previewURL=sample?'':URL.createObjectURL(file);if(!sample){const id='document-'+Date.now();flow.data.file.blobId=id;documentStore('readwrite',store=>store.put(file,id)).catch(()=>toast('Файл доступен до закрытия страницы. Хранилище браузера не разрешает его сохранить.'));}render({keepScroll:true});}
  const handlers={
    methodElectronic(){flow.choose('method','electronic');flow.next();render();},
    methodPaper(){flow.choose('method','paper');flow.next();render();},
    methodPolice(){flow.choose('method','police');flow.next();render();},
    paperDownload(){flow.choose('paperAction','download');flow.next();render();},
    paperUpload(){flow.choose('paperAction','upload');flow.next();render();},
    helpChat(){flow.choose('help','chat');flow.next();render();},
    helpCall(){flow.choose('help','call');flow.next();render();},
    allowLocation(){flow.choose('location','allow');flow.next();render();},
    denyLocation(){flow.choose('location','deny');flow.next();render();},
    waitForPolice(){flow.choose('waiting','wait');saveDraft();flow.home();render();},
    nearestPosts(){flow.choose('waiting','posts');flow.next();render();},
    safety112(){flow.choose('safety','112');flow.next();render();},
    safetyElectronic(){flow.choose('safety','electronic');flow.next();render();},
    placeholder(e){flow.data.placeholderTitle=e.target.closest('[data-title]')?.dataset.title||'Раздел';go('placeholder',true);},
    auto(){flow.choose('category','auto');flow.next();render();},
    dtp(){flow.choose('event','dtp');flow.next();render();},
    start(){if(draft){flow.data=new Flow(draft.data).data;flow.data.backCount=0;render();restoreDocument();toast('Сохранённые данные восстановлены');}else{flow.start();render();}},
    resume(){if(draft){flow.data=new Flow(draft.data).data;flow.data.backCount=0;render();restoreDocument();toast('Продолжайте с этого места — данные восстановлены');}},
    continue(){if(flow.data.screen==='waiting'&&flow.data.answers.waiting==='wait'){saveDraft();flow.home();render();return;}flow.next();render();},
    back:requestBack,
    help(){if(flow.data.screen!=='help'){go('help',true);}},
    home(){if(['home','status'].includes(flow.data.screen)){flow.home();render();}else{flow.modal='exit';renderModal();}},
    status(){if(submitted){flow.data=new Flow(submitted.data).data;render();}else{flow.data.placeholderTitle='Мои происшествия';go('placeholder',true);}},
    documents(){flow.modal='documents';renderModal();},limits(){flow.modal='limits';renderModal();},
    cancel:closeModal,
    transferSupport(){closeModal();go('help',true);},
    dismissBackdrop(e){if(e.target.classList.contains('scrim'))closeModal();},
    call(){flow.modal='call';renderModal();},
    confirmCall(){if(flow.modal==='supportCall'){closeModal();toast('Демонстрация звонка в поддержку. Реальный звонок не выполнялся.');}else{flow.modal=null;go('waiting');toast('Демонстрация вызова. Реальный звонок не выполнялся.');}},
    saveExit(){saveDraft();flow.home();render();toast('Черновик сохранён');},
    discardExit(){draft=null;write(DRAFT_KEY,null);flow.data=new Flow().data;flow.modal=null;render();if(previewURL)URL.revokeObjectURL(previewURL);previewURL='';previewFile=null;documentStore('readwrite',store=>store.clear()).catch(()=>{});},
    download(){toast('Демонстрация скачивания бланка. Документ показан на экране.');},
    pickFile(){document.getElementById('file-input')?.click();},
    sample(){setFile({name:'Страховой случай.pdf',size:1229,type:'application/pdf'},true);},
    uploadContinue(){if(flow.data.file)go('uploaded');},
    editFile(){go('upload');},
    submit(){if(!flow.data.file)return;flow.data.submitted=true;flow.go('status');submitted={data:flow.snapshot(),savedAt:Date.now()};write(SUBMITTED_KEY,submitted);draft=null;write(DRAFT_KEY,null);render();toast('Демонстрация отправки. Данные остались в браузере.');},
    postsIntro(){go('permission');},leaveToHome(){saveDraft();flow.home();render();},
    share(){if(flow.data.answers.post)go('share');},map(){if(flow.data.answers.post)go('map');},
    connected(){if(flow.data.participantConnected)go('map');},
    navigate(){if(flow.data.answers.post)go('external');},
    returnMap(){flow.data.screen=flow.data.trail.pop()||'map';flow.data.backCount=0;render();},
    nearby(){const list=content.querySelector('.map-posts');list?.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});toast('Показаны ближайшие посты — демонстрационные данные');}
  };
  const euro=window.createEuroUI({flow,esc,img,button,render,go,toast,renderModal,nav,onStatementChange:persistStatement});
  app.addEventListener('click',e=>{if(!flow.modal&&euro.handles(flow.data.screen)&&euro.click(e))return;const el=e.target.closest('button,[data-action="dismissBackdrop"]');if(!el||el.disabled)return;if(el.dataset.key){choose(el.dataset.key,el.dataset.value);return;}if(!flow.modal&&euro.handles(flow.data.screen)&&euro.action(el.dataset.action))return;handlers[el.dataset.action]?.(e);});
  app.addEventListener('change',e=>{if(e.target.id==='file-input')setFile(e.target.files[0]);});
  app.addEventListener('input',e=>{if(euro.handles(flow.data.screen)&&euro.input(e))return;if(e.target.id==='message-input'){const send=footer.querySelector('.send');send.disabled=!e.target.value.trim();e.target.style.height='auto';e.target.style.height=Math.min(120,e.target.scrollHeight)+'px';}});
  app.addEventListener('focusout',e=>{if(euro.handles(flow.data.screen))euro.blur(e);});
  app.addEventListener('pointerdown',e=>{if(!flow.modal&&euro.handles(flow.data.screen))euro.pointerDown(e);});
  app.addEventListener('pointermove',e=>{if(!flow.modal&&euro.handles(flow.data.screen))euro.pointerMove(e);});
  app.addEventListener('pointerup',e=>{if(!flow.modal&&euro.handles(flow.data.screen))euro.pointerUp(e);});
  app.addEventListener('pointercancel',e=>{if(euro.handles(flow.data.screen))euro.pointerUp(e);});
  app.addEventListener('submit',e=>{if(e.target.id!=='chat-form')return;e.preventDefault();const input=$('message-input'),text=input.value.trim();if(!text)return;messages.push({role:'user',text});messages.push({role:'assistant',text:'Сообщение добавлено в демонстрационный чат. Специалист его не получал.'});render({focus:false});$('message-input').focus();});
  app.addEventListener('keydown',e=>{
    if(!flow.modal&&euro.handles(flow.data.screen)&&euro.keydown(e))return;
    if(flow.modal){if(e.key==='Escape'){e.preventDefault();closeModal();}if(e.key==='Tab'){const buttons=[...overlay.querySelectorAll('button:not(:disabled)')];const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}return;}
    if(e.target.id==='message-input'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('chat-form').requestSubmit();}
    if(e.target.getAttribute('role')==='radio'&&['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)){e.preventDefault();const items=[...e.target.closest('[role="radiogroup"]').querySelectorAll('[role="radio"]:not(:disabled)')];const i=items.indexOf(e.target),delta=['ArrowDown','ArrowRight'].includes(e.key)?1:-1;const next=items[(i+delta+items.length)%items.length];const key=next.dataset.key,value=next.dataset.value;choose(key,value);app.querySelector(`[data-key="${key}"][data-value="${value}"]`)?.focus();}
  });
  overlay.addEventListener('pointerdown',e=>{const sheet=e.target.closest('.sheet');if(sheet&&(e.target.classList.contains('sheet-handle')||e.clientY<sheet.getBoundingClientRect().top+48)){swipeStart=e.clientY;sheet.setPointerCapture?.(e.pointerId);}});
  overlay.addEventListener('pointerup',e=>{if(swipeStart!==null&&e.clientY-swipeStart>60)closeModal();swipeStart=null;});
  try{history.replaceState({prototype:true},'',location.href);history.pushState({prototype:true},'',location.href);window.addEventListener('popstate',()=>{if(flow.data.screen!=='home'||flow.modal){requestBack();history.pushState({prototype:true},'',location.href);}});}catch{/* file://: кнопка «Назад» внутри прототипа остаётся доступна */}
  window.insurancePrototype={getState:()=>flow.snapshot(),getDraft:()=>draft?JSON.parse(JSON.stringify(draft)):null,getMessages:()=>JSON.parse(JSON.stringify(messages))};
  render({focus:false});
})();
