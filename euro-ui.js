(function(root){
  'use strict';
  const E=root.EuroProtocol;
  function create(ctx){
    const {flow,esc,img,button,render,go,toast}=ctx;
    let inviteTimer,drag=null;
    const directions=[['straight','Двигалась прямо'],['reverse','Двигалась назад'],['right','Поворот направо'],['left','Поворот налево'],['parked','Стояла на месте'],['uturn','Разворачивалась']];
    const data=()=>{if(!flow.data.euro||flow.data.euro.version!==1){const source=new URLSearchParams(location.search).get('driver')==='manual'?'manual':'account';flow.data.euro=E.fresh({driverSource:source});}return flow.data.euro;};
    const photos=root.createPhotoUI({...ctx,data});
    const statement=root.createStatementUI({...ctx,data,progress});
    const handles=s=>Object.hasOwn(E.screens,s);
    function progress(s){const step=root.PhotoProtocol.handles(s)?(s==='photoStatement'?4:3):['electronic','euroInvite'].includes(s)?1:2;return `<div class="euro-progress"><div class="euro-bars" aria-hidden="true">${[1,2,3,4].map(n=>`<span class="${n<step?'done':n===step?'current':''}">${n===step?'<img src="assets/21e2b.svg" alt="">':''}</span>`).join('')}</div><p>Этап ${step} из 4 : <span>${step===1?'Подготовка':step===2?'Данные ДТП':step===3?'Фотофиксация':'Заявление'}</span></p></div>`;}
    function intro(s){const [,title,copy]=E.screens[s];return `<div class="euro-intro">${title?`<h2>${esc(title)}</h2>`:''}${copy?`<p class="muted">${esc(copy)}</p>`:''}</div>`;}
    function field(group,key,label,placeholder){
      const d=data(),value=d[group][key]||'',touched=d.touched[group]?.[key],error=E.error(key,value);
      const checked=!!value&&!error&&(touched||['accident','driver','owner'].includes(group));
      const readonly=['policy','driver','participant','vehicle'].includes(group)&&!d.edit[group];
      return `<div class="euro-field-wrap"><div class="euro-field ${checked?'checked':''} ${touched&&error?'invalid':''}"><label for="euro-${group}-${key}"><span class="field-check">${img('5d63b.svg',16)}</span>${esc(label)}</label><input id="euro-${group}-${key}" data-euro-field="${group}.${key}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${readonly?'readonly':''} autocomplete="off" ${['license','phone','sts','date','time'].includes(key)?'inputmode="tel"':''} ${key==='vin'?'maxlength="17"':''} aria-invalid="${!!(touched&&error)}" aria-describedby="error-${group}-${key}"></div><p class="field-error" id="error-${group}-${key}" aria-live="polite">${touched&&error?esc(error):''}</p></div>`;
    }
    function form(group){return `<div class="euro-form" data-form="${group}">${E.fields[group].map(f=>field(group,...f)).join('')}</div>`;}
    function choice(key,items){const d=data();return `<div class="options" role="radiogroup" aria-label="${key==='ownership'?'Вы собственник автомобиля?':key==='disagreement'?'Есть разногласия по случаю ДТП?':'Возмещение ущерба'}">${items.map(([value,label])=>`<button type="button" class="option" role="radio" aria-checked="${d[key]===value}" data-euro-choice="${key}" data-value="${value}"><span>${esc(label)}</span><span class="radio-icon">${img(d[key]===value?'2ff64.svg':'bc331.svg',18.4)}</span></button>`).join('')}</div>`;}
    function textArea(key,label,placeholder,disabled=false){const d=data(),value=key==='damage'?d.damage.text:d.notes;return `<div class="euro-textarea"><label for="euro-text-${key}">${label}</label><textarea id="euro-text-${key}" data-euro-text="${key}" placeholder="${esc(placeholder)}" ${disabled?'disabled':''} maxlength="3000">${esc(value)}</textarea></div>`;}
    function mapScale(){return Math.min(343,(document.getElementById('app')?.clientWidth||375)-32)/343;}
    function pin(manual){const s=data().scheme,point=manual?s.point:{x:.5,y:.5};return `<button class="scheme-pin" type="button" data-scheme-pin ${manual?'':'tabindex="-1" aria-hidden="true"'} aria-label="Точка ДТП. Передвиньте или используйте клавиши со стрелками" style="left:${point.x*100}%;top:${point.y*100}%">${img('a1e4e.svg',32,42)}</button>`;}
    function locationMap(manual){return `<div class="euro-location-map ${manual?'manual-map':''}" data-location-map tabindex="0" aria-label="${manual?'Карта: можно передвинуть точку и карту':'Карта с предложенной точкой ДТП'}"><div class="location-layer ${manual?'':'proposed-layer'}" style="transform:translate(${manual?data().scheme.pan.x*mapScale():0}px,${manual?data().scheme.pan.y*mapScale():0}px)"><img class="location-road" src="assets/${manual?'a93af.png':'aa2a2.png'}" alt="Демонстрационная карта места ДТП"></div>${pin(manual)}</div>`;}
    function arrow(car,dir,angle){if(!dir||['parked','unknown'].includes(dir))return '';const paths={straight:'M50 100 V12',reverse:'M50 12 V100',right:'M18 100 V56 Q18 18 66 18 H96',left:'M96 100 V56 Q96 18 48 18 H12',uturn:'M86 100 V42 Q86 10 54 10 Q22 10 22 42 V76'};const stroke=car==='A'?'white':'#004eee';return `<svg class="movement-arrow" data-movement-arrow="${dir}" aria-label="${esc(directions.find(x=>x[0]===dir)?.[1])}" viewBox="0 0 110 110" style="transform:translate(-50%,-50%) rotate(${angle}deg)"><defs><marker id="arrow-${car}" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M1 1 L5 3.5 L1 6" stroke="${stroke}" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><path d="${paths[dir]}" fill="none" stroke="${stroke}" stroke-width="3" stroke-dasharray="6 6" marker-end="url(#arrow-${car})"/></svg>`;}
    function camera(scene,height){if(height>=359)return 0;const ys=Object.values(scene).map(c=>c.y*359);const lower=Math.max(...ys)+54-height+5,upper=Math.min(...ys)-54-5;return Math.max(0,Math.min(89,lower<=upper?Math.max(lower,Math.min(89,upper)):lower));}
    function board(s){const d=data(),sc=E.scene(d,s),scale=mapScale(),height=s==='schemeMovement'?270:359,cam=camera(sc,height),active=d.scheme.active;const draggable=['schemePlacement','schemeImpact','schemeRest'].includes(s),selectable=draggable||s==='schemeMovement';
      const selected=d.scheme.selectedLocation,manual=selected?.source==='manual';const shift=manual?{x:(selected.pan.x-(selected.point.x-.5)*343)*scale,y:(selected.pan.y-(selected.point.y-.5)*296)*scale}:{x:0,y:0};
      const road=manual?`<img class="scheme-road manual-road" src="assets/a93af.png" alt="Карта выбранного места ДТП" style="transform:translate(-50%,-50%) translate(${shift.x}px,${shift.y}px)">`:'<img class="scheme-road" src="assets/aa2a2.png" alt="Фиксированная карта схемы ДТП">';
      return `<div class="scheme-board ${draggable?'can-drag':''}" data-scheme-board data-camera="${cam}" data-world-height="359" style="height:${height*scale}px;--scene-scale:${scale}" tabindex="0" aria-label="Схема ДТП"><div class="scheme-world" style="height:${359*scale}px;transform:translateY(${-cam*scale}px)">${road}${['A','B'].map(car=>{const c=sc[car];return `<div class="car-anchor" data-anchor="${car}" style="left:${c.x*100}%;top:${c.y*100}%"><button class="scheme-car ${active===car?'active':''}" type="button" data-scheme-car="${car}" ${selectable?'':'disabled'} aria-label="${car==='A'?'А — ваш автомобиль':'Б — автомобиль участника'}${s==='schemeImpact'?'. Повторный клик поворачивает на 180 градусов':''}" aria-pressed="${active===car}" style="transform:translate(-50%,-50%) rotate(${c.angle}deg) scale(${scale})"><span class="car-plane"></span><img class="car-sprite" src="assets/${car==='A'?'f2c78.png':'8201b.png'}" alt=""><span class="car-letter">${car==='A'?'А':'Б'}</span></button>${s==='schemeImpact'&&active===car?`<div class="rotation-ring" style="transform:translate(-50%,-50%) scale(${scale})"><img src="assets/64783.svg" alt=""><button class="rotation-knob left" data-rotate-car="${car}" data-side="left" aria-label="Повернуть автомобиль ${car==='A'?'А':'Б'} влево"></button><button class="rotation-knob right" data-rotate-car="${car}" data-side="right" aria-label="Повернуть автомобиль ${car==='A'?'А':'Б'} вправо"></button></div>`:''}</div>`;}).join('')}${d.scheme.contact&&s==='schemeContact'?`<span class="collision-dot" style="left:${d.scheme.contact.x*100}%;top:${d.scheme.contact.y*100}%">${img('849a6.svg',26)}</span>`:''}${['schemePlacement','schemeMovement','schemeImpact','schemeRest'].includes(s)?`<span class="gesture-finger" style="left:${sc[active||'A'].x*100}%;top:${sc[active||'A'].y*100}%">${img('142f8.svg',30.3562,38.2498)}</span>`:''}</div></div>`;
    }
    const legend=()=>'<p class="scheme-legend">А — ваш автомобиль, Б — автомобиль участника</p>';
    function renderScreen(s){
      clearTimeout(inviteTimer);if(statement.handles(s)){photos.cancelPending();return statement.render(s);}statement.cancelPending();if(photos.handles(s))return photos.render(s);photos.cancelPending();const d=data();let body=intro(s),actions=button(s==='electronic'?'Подтвердить данные':'Продолжить','euroNext',!E.valid(d,s)),classes='euro-content';
      const group=E.formFor[s];if(group){body+=form(group);if(['policy','driver','participant','vehicle'].includes(group))actions+=button('Изменить данные','euroEdit',false,'secondary');}
      if(s==='euroDriver')body+=`<section class="card question-card euro-owner-question"><h2>Вы собственник автомобиля?</h2>${choice('ownership',[['yes','Да'],['no','Нет']])}</section>`;
      if(s==='euroInvite'){
        body+=`<div class="qr-card euro-qr"><img src="assets/931a9.svg" alt="Демонстрационный QR-код приглашения второго участника"></div>`;
        actions=button('Продолжить','euroQrNext',!d.connected)+button('Ручной ввод данных','euroManual',false,'secondary');
        if(!d.connected)inviteTimer=setTimeout(()=>{if(flow.data.screen==='euroInvite'){d.connected=true;render({keepScroll:true,focus:false});toast('Второй участник подключён — демонстрация');}},1800);
      }
      if(s==='euroDamage')body+=`<div class="damage-map" tabindex="0" role="button" aria-label="Отметьте первое место удара" data-damage-map><div class="damage-outline"><img src="assets/3fc6d.svg" alt="Автомобиль сверху"></div>${d.damage.point?`<span class="damage-dot" style="left:${d.damage.point.x*100}%;top:${d.damage.point.y*100}%"></span>`:''}</div>`+textArea('damage','Видимые повреждения','Например, вмятина заднего бампера с левой стороны');
      if(s==='euroDisagreements')body+=`<section class="card question-card euro-disagreement"><h2>Есть разногласия по случаю ДТП?</h2>${choice('disagreement',[['yes','Да'],['no','Нет']])}</section>`+textArea('notes','Ваши примечания','Если ваша версия отличается, опишите ее',d.disagreement!=='yes');
      if(s==='euroCompensation')body=`<section class="card question-card euro-compensation"><h2>Возмещение ущерба в виде:</h2><div class="options" role="radiogroup" aria-label="Возмещение ущерба">${[['repair','Ремонт'],['payment','Выплата']].map(([value,label])=>`<div class="compensation-option"><button class="option" role="radio" aria-checked="${d.compensation===value}" data-euro-choice="compensation" data-value="${value}"><span>${label}</span><span class="radio-icon">${img(d.compensation===value?'2ff64.svg':'bc331.svg',18.4)}</span></button><button class="compensation-info ${value}" data-euro-info="${value}" aria-label="${label}: информация">${img('4c735.svg',20)}</button></div>`).join('')}</div></section>`;
      if(s==='schemeLocation'){body+=`<div class="location-address">${esc(d.accident.place)}</div>`+locationMap(false);actions=button('Да, это место','euroNext')+button('Указать точку вручную','euroSelectPoint',false,'secondary');}
      if(s==='schemeManual'){body+=locationMap(true);actions=button('Выбрать эту точку','euroNext');}
      if(['schemePlacement','schemeImpact','schemeContact','schemeRest','schemeReview'].includes(s)){
        if(s==='schemeReview')body+=`<div class="scheme-tabs" role="tablist" aria-label="Момент ДТП"><button role="tab" aria-selected="${d.scheme.tab==='impact'}" data-scheme-tab="impact">При столкновении</button><button role="tab" aria-selected="${d.scheme.tab==='rest'}" data-scheme-tab="rest">После остановки</button></div>`;
        body+=board(s);if(s!=='schemeReview')body+=legend();
        if(s==='schemeReview')actions+=button('Внести изменения','euroRevise',false,'secondary');
      }
      if(s==='schemeMovement'){
        classes+=' movement-content';
        body+=`<div class="movement-groups">${['A','B'].map(car=>`<section class="movement-picker"><h3>Движение автомобиля ${car==='A'?'А':'Б'}</h3><div class="movement-options" role="radiogroup" aria-label="Движение автомобиля ${car==='A'?'А':'Б'}">${directions.map(([value,label])=>`<button type="button" role="radio" aria-checked="${d.scheme.directions[car]===value}" data-direction-car="${car}" data-direction="${value}">${label}</button>`).join('')}</div>${car==='B'&&d.scheme.directions.B==='unknown'?'<p class="movement-unknown" role="status">Движение автомобиля Б неизвестно</p>':''}</section>`).join('')}</div>`;
        actions+=button('Я не знаю, где была машина участника','euroUnknown',false,'secondary');
      }
      if(s==='schemeSaved'){body=`<div class="card scheme-success">${img('9eb5c.svg',96)}<h3>Схема ДТП сохранена</h3></div>`;actions=button('Продолжить оформление','euroNext');classes+=' success-content';}
      return {body,actions,classes};
    }
    function touchGroup(group){data().touched[group]=Object.fromEntries(E.fields[group].map(([k])=>[k,true]));}
    function updateValidation(){const s=flow.data.screen,d=data();document.querySelectorAll('[data-euro-field]').forEach(input=>{
      const [group,key]=input.dataset.euroField.split('.'),error=E.error(key,d[group][key]),touched=d.touched[group]?.[key],valid=!!d[group][key]&&!error;
      const wrap=input.closest('.euro-field-wrap'),field=wrap.querySelector('.euro-field');field.classList.toggle('invalid',!!touched&&!!error);field.classList.toggle('checked',valid&&(touched||['accident','driver','owner'].includes(group)));input.setAttribute('aria-invalid',String(!!touched&&!!error));wrap.querySelector('.field-error').textContent=touched&&error?error:'';
    });document.querySelectorAll('[data-action="euroNext"]').forEach(b=>b.disabled=!E.valid(d,s));}
    function formatAccidentInput(el,key,event,previous){
      const groups=key==='date'?[2,2,4]:[2,2],separator=key==='date'?'.':':';
      const raw=el.value,caret=el.selectionStart??raw.length;let digits=raw.replace(/\D/g,''),before=raw.slice(0,caret).replace(/\D/g,'').length;
      // Deleting a separator also deletes the neighbouring digit, avoiding a stuck caret.
      if(event.inputType?.startsWith('delete')&&digits===String(previous||'').replace(/\D/g,'')&&raw.length<String(previous||'').length){
        const index=event.inputType==='deleteContentBackward'?before-1:before;
        if(index>=0&&index<digits.length){digits=digits.slice(0,index)+digits.slice(index+1);if(index<before)before--;}
      }
      digits=digits.slice(0,groups.reduce((a,b)=>a+b,0));let offset=0;
      el.value=groups.map(size=>{const part=digits.slice(offset,offset+size);offset+=size;return part;}).filter(Boolean).join(separator);
      let position=0,count=0;while(position<el.value.length&&count<before){if(/\d/.test(el.value[position]))count++;position++;}
      el.setSelectionRange(position,position);
    }
    function input(e){if(statement.handles(flow.data.screen))return statement.input(e);const el=e.target,d=data();if(el.dataset.euroField){const [group,key]=el.dataset.euroField.split('.');if(group==='accident'&&['date','time'].includes(key))formatAccidentInput(el,key,e,d[group][key]);d[group][key]=el.value;updateValidation();return true;}if(el.dataset.euroText){if(el.dataset.euroText==='damage')d.damage.text=el.value;else d.notes=el.value;updateValidation();return true;}return false;}
    function blur(e){if(statement.handles(flow.data.screen)){statement.blur(e);return;}if(!e.target.dataset.euroField)return;const [group,key]=e.target.dataset.euroField.split('.');data().touched[group]??={};data().touched[group][key]=true;updateValidation();}
    function advance(){const d=data(),s=flow.data.screen,group=E.formFor[s];if(group)touchGroup(group);if(!E.valid(d,s)){updateValidation();return;}
      if(s==='electronic'){const fingerprint=d.policy.brand+'|'+d.policy.plate;if(d.policyConfirmed&&d.policyConfirmed!==fingerprint){d.vehicle.brand=d.policy.brand;d.vehicle.plate=d.policy.plate;d.vehicle.vin='';d.vehicle.sts='';d.edit.vehicle=true;}else if(!d.policyConfirmed){d.vehicle.brand=d.policy.brand;d.vehicle.plate=d.policy.plate;}d.policyConfirmed=fingerprint;}
      if(['policy','driver','participant','vehicle'].includes(group))d.edit[group]=false;
      if(s==='schemePlacement'&&!d.scheme.movementVisited){d.scheme.active=null;d.scheme.movementVisited=true;}
      if(s==='schemeLocation'||s==='schemeManual')d.scheme.selectedLocation={source:s==='schemeManual'?'manual':'proposed',point:E.clone(d.scheme.point),pan:E.clone(d.scheme.pan)};
      d.scheme.active=null;
      if(s==='schemeReview')d.scheme.saved=true;
      const target=E.next(d,s);if(target)go(target);
    }
    function action(name){if(statement.handles(flow.data.screen))return statement.action(name);if(photos.handles(flow.data.screen)&&photos.action(name))return true;const d=data();switch(name){
      case 'euroNext':advance();return true;
      case 'euroEdit':{const group=E.formFor[flow.data.screen];if(group){d.edit[group]=true;render({keepScroll:true,focus:false});document.querySelector('[data-euro-field]')?.focus();}return true;}
      case 'euroManual':E.route(d,'manual');go('euroAccident');return true;
      case 'euroQrNext':if(d.connected){E.route(d,'qr');go('euroAccident');}return true;
      case 'euroSelectPoint':go('schemeManual');return true;
      case 'euroUnknown':E.setDirection(d,'B','unknown');render({keepScroll:true,focus:false});return true;
      case 'euroRevise':d.scheme.saved=false;d.scheme.active=null;go('schemeImpact');return true;
    }return false;}
    function clearRotation(e){if(flow.data.screen!=='schemeImpact'||e.target.closest('[data-scheme-car],.rotation-ring'))return;data().scheme.active=null;document.querySelectorAll('.rotation-ring').forEach(el=>el.remove());document.querySelectorAll('.scheme-car.active').forEach(el=>{el.classList.remove('active');el.setAttribute('aria-pressed','false');});}
    function click(e){if(statement.handles(flow.data.screen))return statement.click(e);if(photos.handles(flow.data.screen)&&photos.click(e))return true;clearRotation(e);const d=data(),choiceEl=e.target.closest('[data-euro-choice]');if(choiceEl){E.setChoice(d,choiceEl.dataset.euroChoice,choiceEl.dataset.value);render({keepScroll:true,focus:false});return true;}
      const dir=e.target.closest('[data-direction]');if(dir&&dir.dataset.directionCar){E.setDirection(d,dir.dataset.directionCar,dir.dataset.direction);render({keepScroll:true,focus:false});return true;}
      const tab=e.target.closest('[data-scheme-tab]');if(tab){d.scheme.tab=tab.dataset.schemeTab;render({keepScroll:true,focus:false});return true;}
      const info=e.target.closest('[data-euro-info]');if(info){flow.modal='euro-'+info.dataset.euroInfo;ctx.renderModal();return true;}
      const car=e.target.closest('[data-scheme-car]');if(car&&!car.disabled&&e.detail===0){d.scheme.active=car.dataset.schemeCar;render({keepScroll:true,focus:false});return true;}
      return false;
    }
    const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
    function damagePoint(e,box){const r=box.getBoundingClientRect();data().damage.point={x:clamp((e.clientX-r.left)/r.width,.04,.96),y:clamp((e.clientY-r.top)/r.height,.18,.82)};const dot=box.querySelector('.damage-dot');if(dot){dot.style.left=data().damage.point.x*100+'%';dot.style.top=data().damage.point.y*100+'%';}else{box.insertAdjacentHTML('beforeend','<span class="damage-dot"></span>');damagePoint(e,box);}updateValidation();}
    function invalidateScene(){const s=data().scheme;s.saved=false;if(flow.data.screen==='schemePlacement'){s.impact=null;s.rest=null;s.contact=null;}else if(flow.data.screen==='schemeImpact'){s.rest=null;s.contact=null;}}
    function pointerDown(e){if(e.button!==0)return false;clearRotation(e);const d=data(),s=flow.data.screen,damage=e.target.closest('[data-damage-map]');if(damage){drag={mode:'damage',box:damage,id:e.pointerId};damage.setPointerCapture(e.pointerId);damagePoint(e,damage);e.preventDefault();return true;}
      const loc=e.target.closest('[data-location-map]');if(loc&&s==='schemeManual'){const r=loc.getBoundingClientRect();drag={mode:e.target.closest('[data-scheme-pin]')?'pin':'pan',box:loc,rect:r,id:e.pointerId,start:{x:e.clientX,y:e.clientY},pan:E.clone(d.scheme.pan)};loc.setPointerCapture(e.pointerId);e.preventDefault();return true;}
      const boardEl=e.target.closest('[data-scheme-board]');if(!boardEl)return false;const rect=boardEl.getBoundingClientRect(),scale=rect.width/343;
      if(s==='schemeContact'){d.scheme.contact={x:clamp((e.clientX-rect.left)/rect.width),y:clamp((e.clientY-rect.top)/(359*scale))};render({keepScroll:true,focus:false});return true;}
      const knob=e.target.closest('[data-rotate-car]'),car=e.target.closest('[data-scheme-car]');if(!knob&&!car)return false;
      if(!['schemePlacement','schemeMovement','schemeImpact','schemeRest'].includes(s))return false;
      const key=knob?.dataset.rotateCar||car.dataset.schemeCar,sc=E.scene(d,s),previous=d.scheme.active;d.scheme.active=key;
      if(s==='schemeMovement'){render({keepScroll:true,focus:false});return true;}
      const worldHeight=boardEl.querySelector('.scheme-world').getBoundingClientRect().height;const c=sc[key],cy=rect.top+c.y*worldHeight-(+boardEl.dataset.camera)*scale,cx=rect.left+c.x*rect.width;
      drag={mode:knob?'rotate':'car',side:knob?.dataset.side,box:boardEl,rect,scale,worldHeight,id:e.pointerId,key,scene:sc,start:{x:e.clientX,y:e.clientY},car:E.clone(c),angle:Math.atan2(e.clientY-cy,e.clientX-cx),center:{x:cx,y:cy},moved:false,previous};boardEl.setPointerCapture(e.pointerId);e.preventDefault();return true;
    }
    function pointerMove(e){if(!drag||drag.id!==e.pointerId)return false;const d=data(),g=drag,dx=e.clientX-g.start?.x,dy=e.clientY-g.start?.y;
      if(g.mode==='damage'){damagePoint(e,g.box);return true;}
      if(g.mode==='pan'){d.scheme.pan={x:clamp(g.pan.x+dx/mapScale(),-160,160),y:clamp(g.pan.y+dy/mapScale(),-160,160)};g.box.querySelector('.location-layer').style.transform=`translate(${d.scheme.pan.x*mapScale()}px,${d.scheme.pan.y*mapScale()}px)`;return true;}
      if(g.mode==='pin'){d.scheme.point={x:clamp((e.clientX-g.rect.left)/g.rect.width,.05,.95),y:clamp((e.clientY-g.rect.top)/g.rect.height,.1,.95)};const pinEl=g.box.querySelector('.scheme-pin');pinEl.style.left=d.scheme.point.x*100+'%';pinEl.style.top=d.scheme.point.y*100+'%';return true;}
      if(Math.hypot(dx,dy)>3){g.moved=true;invalidateScene();}
      const c=g.scene[g.key];if(g.mode==='rotate'){const delta=(Math.atan2(e.clientY-g.center.y,e.clientX-g.center.x)-g.angle)*180/Math.PI;c.angle=g.car.angle+delta;}else{c.x=clamp(g.car.x+dx/g.rect.width,.1,.9);c.y=clamp(g.car.y+dy/g.worldHeight,.16,.84);}
      const anchor=g.box.querySelector(`[data-anchor="${g.key}"]`);anchor.style.left=c.x*100+'%';anchor.style.top=c.y*100+'%';anchor.querySelector('.scheme-car').style.transform=`translate(-50%,-50%) rotate(${c.angle}deg) scale(${g.scale})`;
      const arrowEl=anchor.querySelector('.movement-arrow');if(arrowEl)arrowEl.style.transform=`translate(-50%,-50%) rotate(${c.angle-E.turn(d.scheme.directions[g.key])}deg)`;
      const hand=g.box.querySelector('.gesture-finger');if(hand){hand.style.left=((e.clientX-g.rect.left)/g.rect.width)*100+'%';hand.style.top=((e.clientY-g.rect.top+(+g.box.dataset.camera)*g.scale)/g.worldHeight)*100+'%';}
      return true;
    }
    function pointerUp(e){if(!drag||drag.id!==e.pointerId)return false;const g=drag;drag=null;if(g.mode==='car'&&!g.moved&&flow.data.screen==='schemeImpact'&&g.previous===g.key){g.scene[g.key].angle=(g.scene[g.key].angle+180)%360;invalidateScene();}if(g.mode==='rotate'&&!g.moved){g.scene[g.key].angle+=g.side==='left'?-15:15;invalidateScene();}try{g.box.releasePointerCapture(e.pointerId);}catch{}render({keepScroll:true,focus:false});return true;}
    function keydown(e){if(statement.handles(flow.data.screen)&&statement.keydown(e))return true;const d=data(),s=flow.data.screen,car=e.target.closest('[data-scheme-car]'),pinEl=e.target.closest('[data-scheme-pin]');
      const radio=e.target.closest('[data-euro-choice],[data-direction]');if(radio&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const items=[...radio.closest('[role=radiogroup]').querySelectorAll('[role=radio]:not(:disabled)')],i=items.indexOf(radio),delta=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1,next=items[(i+delta+items.length)%items.length];const choiceKey=next.dataset.euroChoice,value=next.dataset.value,direction=next.dataset.direction;next.click();const selector=direction?`[data-direction-car="${next.dataset.directionCar}"][data-direction="${direction}"]`:`[data-euro-choice="${choiceKey}"][data-value="${value}"]`;document.querySelector(selector)?.focus();return true;}
      if(s==='schemeContact'&&e.target.closest('[data-scheme-board]')&&['Enter',' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();d.scheme.contact||={x:.5,y:.5};d.scheme.contact.x=clamp(d.scheme.contact.x+(e.key==='ArrowLeft'?-.02:e.key==='ArrowRight'?.02:0));d.scheme.contact.y=clamp(d.scheme.contact.y+(e.key==='ArrowUp'?-.02:e.key==='ArrowDown'?.02:0));render({keepScroll:true,focus:false});document.querySelector('[data-scheme-board]')?.focus();return true;}
      if(pinEl&&s==='schemeManual'&&e.key.startsWith('Arrow')){e.preventDefault();d.scheme.point.x=clamp(d.scheme.point.x+(e.key==='ArrowLeft'?-.02:e.key==='ArrowRight'?.02:0),.05,.95);d.scheme.point.y=clamp(d.scheme.point.y+(e.key==='ArrowUp'?-.02:e.key==='ArrowDown'?.02:0),.1,.95);render({keepScroll:true,focus:false});document.querySelector('[data-scheme-pin]')?.focus();return true;}
      if(car&&e.key.startsWith('Arrow')&&['schemePlacement','schemeImpact','schemeRest'].includes(s)){e.preventDefault();const key=car.dataset.schemeCar,c=E.scene(d,s)[key];d.scheme.active=key;invalidateScene();if(s==='schemeImpact'&&e.shiftKey)c.angle+=(e.key==='ArrowLeft'?-10:10);else{c.x=clamp(c.x+(e.key==='ArrowLeft'?-.02:e.key==='ArrowRight'?.02:0),.1,.9);c.y=clamp(c.y+(e.key==='ArrowUp'?-.02:e.key==='ArrowDown'?.02:0),.16,.84);}render({keepScroll:true,focus:false});document.querySelector(`[data-scheme-car="${key}"]`)?.focus();return true;}
      if(e.target.closest('[data-damage-map]')&&['Enter',' '].includes(e.key)){e.preventDefault();d.damage.point||={x:.5,y:.5};render({keepScroll:true,focus:false});return true;}return false;
    }
    function modal(type){const statementModal=statement.modal(type);if(statementModal)return statementModal;if(type==='euro-repair')return {title:'Что важно знать о ремонте',items:[['Сервис по направлению','Ремонт проводят в СТО по направлению. Другой сервис нужно согласовать со страховой. Адрес сервиса будет указан в направлении'],['Какие запчасти','По общему правилу устанавливают новые детали. Производителя и перечень запчастей уточняется в предложенном сервисе до ремонта по номеру телефона. Б/у детали будут установлены только по письменному соглашению со страховой'],['Когда возможна доплата','Например, если ремонт дороже лимита ОСАГО для вашего случая. Сумму согласуют до начала работ. При отказе от доплаты может применяться денежная выплата']]};if(type==='euro-payment')return {title:'Что важно знать о выплате',items:[['Вы сами распоряжаетесь деньгами','Страховая перечислит деньги на указанный вами счёт. Вы сами решаете, как их использовать'],['Выплата зависит от ущерба','Страховая оценит повреждения и рассчитает возмещение по правилам ОСАГО. Максимальный лимит — не обещанная сумма: выплата может быть меньше']]};return null;}
    return {handles,progress,render:renderScreen,input,blur,action,click,pointerDown,pointerMove,pointerUp,keydown,modal,cancelPending:()=>{clearTimeout(inviteTimer);photos.cancelPending();statement.cancelPending();}};
  }
  root.createEuroUI=create;
})(window);
