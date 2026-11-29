(function(root){
  'use strict';
  const P=root.PhotoProtocol;
  function create(ctx){
    const {flow,esc,img,button,render,go,toast,data}=ctx;let timer;
    const config=()=>P.groups[state().group];
    function state(){const d=data();d.photos||=P.fresh();return d.photos;}
    const title=s=>{const [,heading,copy]=P.screens[s];return `<div class="euro-intro"><h2>${esc(heading)}</h2><p class="muted">${esc(copy)}</p></div>`;};
    const cancelPending=()=>clearTimeout(timer);
    const transient=s=>/Gallery|Camera|Upload|Check|Quality/.test(s)&&P.handles(s);
    function replace(screen){flow.data.screen=screen;flow.data.backCount=0;flow.modal=null;render();}
    function settle(screen){flow.data.trail=flow.data.trail.filter(s=>!transient(s)&&!['photoSecondPlate','photoDetailAdded'].includes(s));replace(screen);}
    function photo(kind,id=kind){return {id,kind,asset:kind==='overall'?'cf4e5.png':'db776.png'};}
    function fullCrop(item){if(item.asset!=='db776.png')return item.crop||{};return {width:'400%',height:'449.34%',left:({side:'-100%',plateA:'-200%',plateB:'-300%',wide:'0%',close:'-100%'})[item.kind]||item.crop?.left||'0%',top:({side:'-24.89%',plateA:'-32.38%',plateB:'-32.38%',wide:'-174.67%',close:'-174.67%'})[item.kind]||item.crop?.top||'0%'};}
    function picture(item,classes='',crop=fullCrop(item)){
      const style=Object.entries(crop).map(([k,v])=>`${k}:${v}`).join(';')+(crop.width?';object-fit:fill':'');
      return `<span class="photo-picture ${classes}"><img src="assets/${esc(item.asset)}" alt="${esc(({overall:'Обе машины на дороге',side:'Вид одной машины',plateA:'Номер первой машины',plateB:'Номер второй машины',wide:'Повреждённая деталь целиком',close:'Крупный план повреждения'})[item.kind]||'Фото из галереи')}" style="${style}"></span>`;
    }
    function startSource(mode,{slot=0,keep=false,from}={}){const p=state(),s=flow.data.screen;
      if(!keep){p.pending=[];p.selection=[];}p.source=mode;p.cameraSlot=slot;p.returnScreen=s;p.origin=from||s;p.job=null;
      if(mode==='gallery'){const items=root.PHOTO_GALLERIES[p.group];p.selection=[...new Set(p.items[p.group].map(x=>items.find(i=>i.id===x.id||i.kind===x.kind)?.id).filter(Boolean))];go(config().gallery);}else go(slot===1&&p.group==='damage'?'photoCloseCamera':config().camera);
    }
    function submit(){const p=state();p.job={phase:'upload',startedAt:Date.now()};go(config().upload);}
    function arm(){cancelPending();const p=state(),job=p.job;if(!job)return;const expected=flow.data.screen,delay=job.phase==='upload'?3000:1000;
      const tick=()=>{if(flow.data.screen!==expected)return;if(flow.modal){timer=setTimeout(tick,100);return;}finish();};
      timer=setTimeout(tick,Math.max(0,delay-(Date.now()-job.startedAt)));
    }
    function finish(){const p=state(),demo=new URLSearchParams(location.search).get('photoError');
      if(p.job.phase==='upload'){
        if(demo==='upload'&&!p.failures.upload){p.failures.upload++;p.job=null;replace('photoUploadError');return;}
        p.job={phase:'check',startedAt:Date.now()};replace(config().check);return;
      }
      p.job=null;
      if(demo==='check'&&!p.failures.check){p.failures.check++;replace('photoCheckError');return;}
      p.failures.quality||={};const demoQuality=demo==='quality'&&!p.failures.quality[p.group];
      if(!P.quality(p)||demoQuality){p.failures.quality[p.group]=1;replace(config().quality);return;}
      settle(P.accept(p));
    }
    function header(s,camera){return `<div class="photo-source-topbar"><span class="photo-header-spacer"></span><h1>${esc(P.screens[s][1])}</h1><button class="icon-button" data-action="photoClose" aria-label="Закрыть ${camera?'камеру':'галерею'}">${img(camera?'e968d.svg':'46167.svg',20)}</button></div><p class="photo-source-copy">${esc(P.screens[s][2])}</p>`;}
    function cameraImage(){const p=state();if(p.group==='overall')return picture({asset:'8ad55.png',kind:'overall'},'camera-image',{});
      const kind=p.group==='plates'?(p.cameraSlot?'plateB':'plateA'):(p.cameraSlot?'close':'wide');
      if(p.group==='plates'&&p.cameraSlot)return picture(photo(kind),'camera-image',{width:'494.93%',height:'auto',left:'-383.07%',top:'0%'});
      return picture(photo(kind),'camera-image',{width:'494.93%',height:'300%',left:p.group==='plates'?'-259.33%':p.cameraSlot?'-135.6%':'-11.87%',top:p.group==='plates'?'0%':'-100%'});
    }
    function renderScreen(s){cancelPending();const p=state();p.group=P.groupFor(s,p.group);let body=title(s),actions='',classes='euro-content photo-content',extra={};
      if(Object.values(P.groups).some(c=>c.start===s)){
        const labels={overall:'Добавьте фото общего вида',plates:'Добавьте фото номеров автомобилей',damage:'Добавьте фото повреждений'},examples={overall:'929aa.png',plates:'b6d22.png',damage:'39fdc.png'};
        body+=`<button class="upload-card photo-add-card" data-action="photoGallery">${img('48041.svg',50)}<h3>${labels[p.group]}</h3></button><section class="photo-example"><p class="muted">Пример фотографии</p><img src="assets/${examples[p.group]}" alt="Пример: ${esc(P.screens[s][1])}"></section>`;
        if(p.items[p.group].length)body+=`<p class="photo-added-count">Уже добавлено фото: ${p.items[p.group].length}</p>`;
        actions=button('Сделать снимок','photoCamera',false,'secondary')+button('Выбрать из фотогаллереи','photoGallery',false,'secondary');classes+=' photo-start';
      }
      if(s.endsWith('Gallery')){
        const items=root.PHOTO_GALLERIES[p.group];body=`<div class="photo-grid" role="group" aria-label="Фотографии">${items.map(item=>`<button class="photo-tile" type="button" data-photo-id="${item.id}" aria-pressed="${p.selection.includes(item.id)}" aria-label="Фотография ${item.id.split('-')[1]}: ${esc(({overall:'общий вид',plateA:'номер первой машины',plateB:'номер второй машины',wide:'деталь целиком',close:'крупный план повреждения'})[item.kind]||'снимок')}">${picture(item,'',item.crop)}${p.selection.includes(item.id)?`<span class="photo-selected">${img('5d63b.svg',24)}</span>`:''}</button>`).join('')}</div><p class="photo-selection-count" aria-live="polite">Выбрано фото: ${p.selection.length}</p>`;
        actions=button(`Добавить (${p.selection.length})`,'photoAdd',!P.validSelection(p));classes+=' photo-gallery-content';extra.header=header(s,false);
      }
      if(s.endsWith('Camera')){
        body=cameraImage();const thumb=p.group==='overall'?{asset:'db776.png',kind:'other'}:p.group==='plates'?(p.cameraSlot?photo('plateA'):photo('overall')):photo(p.cameraSlot?'wide':'plateB');
        const crop=p.group==='overall'?{width:'400%',height:'300%',left:'0%',top:'-200%'}:p.group==='damage'?{width:'400%',height:'300%',left:p.cameraSlot?'0%':'-300%',top:p.cameraSlot?'-100%':'0%'}:p.group==='plates'&&p.cameraSlot?{width:'400%',height:'300%',left:'-200%',top:'0%'}:{};
        actions=`<div class="camera-controls"><button class="camera-gallery" data-action="photoCameraGallery" aria-label="Открыть фотогалерею">${picture(thumb,'',crop)}</button><button class="camera-shutter" data-action="photoShutter" aria-label="Сделать снимок"><img src="assets/${p.group==='overall'?'dbdf7.svg':p.group==='plates'?(p.cameraSlot?'c488f.svg':'c80a6.svg'):p.cameraSlot?'c488f.svg':'d6437.svg'}" alt=""><img class="shutter-center" src="assets/c0785.svg" alt=""></button><button class="camera-flash" data-action="photoFlash" aria-label="Вспышка" aria-pressed="${p.flash}">${img('68304.svg',20)}</button></div>`;
        classes+=' photo-camera-content';extra={header:header(s,true),camera:true,...(p.group==='plates'&&p.cameraSlot?{figmaNode:'495:236'}:{})};
      }
      if(s.endsWith('Upload')||s.endsWith('Check')){
        const main=p.pending.at(-1)||photo('overall');body+=picture(main,'photo-main-image '+(p.group==='overall'?'overall-preview':''));
        if(s.endsWith('Upload')&&p.pending.length>1)body+=`<div class="photo-upload-thumbs">${p.pending.slice(0,-1).map(item=>picture(item)).join('')}</div>`;
        actions=button(s.endsWith('Upload')?'Загружаем…':'Проверяем...','photoBusy',true);classes+=' photo-busy';
        if(!p.job)p.job={phase:s.endsWith('Upload')?'upload':'check',startedAt:Date.now()};arm();
      }
      if(['photoSecondPlate','photoDetailAdded'].includes(s)){
        body+=picture(p.pending[0]||photo(p.group==='plates'?'plateA':'wide'),'photo-main-image');
        actions=button(p.group==='plates'?'Сделать фото второй машины':'Добавить крупный план','photoSecondCamera')+button('Заменить снимок','photoReplace',false,'secondary');
      }
      if(s.endsWith('Quality')){
        const bad=p.pending.find(x=>!['overall','plateA','plateB','wide','close'].includes(x.kind))||p.pending.at(-1)||photo(p.group==='overall'?'side':p.group==='plates'?'plateB':'close');
        body+=picture(bad,'photo-main-image '+(p.group==='overall'?'overall-preview':'photo-blurred'));
        const tips={overall:'Отойдите немного дальше и снимите обе машины целиком вместе с участком дороги',plates:'Снимите номер ближе, без бликов. Все буквы и цифры должны быть видны',damage:'Снимите повреждение ближе. Держите телефон ровно и наведите резкость'};
        body+=`<section class="card photo-tip"><h3>Как сделать подходящее фото</h3><p class="muted">${tips[p.group]}</p></section>`;
        actions=button('Переснять фото','photoRetake')+button('Выбрать другое фото','photoOther',false,'secondary');classes+=' photo-quality';
      }
      if(['photoUploadError','photoCheckError'].includes(s)){
        body+=picture(p.pending.at(-1)||photo('overall'),'photo-main-image '+(p.group==='overall'?'overall-preview':''));
        if(s==='photoCheckError')body+=`<button class="card photo-help" data-action="photoHelp"><span><strong>Нужна помощь</strong><span class="muted">Открыть помощь по оформлению</span></span>${img('8b813.svg',20)}</button>`;
        actions=s==='photoUploadError'?button('Повторить загрузку','photoRetryUpload')+button('Вернуться к фотографии','photoOther',false,'secondary'):button('Повторить проверку','photoRetryCheck');
      }
      if(s==='photoSummary'){
        body+=`<div class="photo-summary-list">${[['overall','Общий вид'],['plates','Номера автомобилей'],['damage','Повреждения']].map(([g,label])=>`<button class="card photo-summary-row" data-photo-group="${g}"><span><strong>${label}</strong><span class="muted">${p.items[g].length} фото</span></span>${img('8b813.svg',20)}</button>`).join('')}</div>`;
        actions=button('Перейти к заявлению','photoStatement',!P.complete(p));
      }
      if(s==='photoStatement'){body=`<section class="card terminal-card"><span class="tag">Следующий блок</span><h2>Заявление</h2><p class="muted">${esc(P.screens[s][2])}</p></section>`;actions=button('Вернуться к фотографиям','photoReturnSummary');classes+=' center-content';}
      return {body,actions,classes,...extra};
    }
    function action(name){const p=state();switch(name){
      case 'photoGallery':p.editing=flow.data.trail.includes('photoSummary');startSource('gallery');return true;
      case 'photoCamera':p.editing=flow.data.trail.includes('photoSummary');startSource('camera');return true;
      case 'photoCameraGallery':startSource('gallery',{keep:true,from:p.origin});return true;
      case 'photoClose':{const target=p.returnScreen;if(flow.data.trail.at(-1)===target)flow.data.trail.pop();replace(target);return true;}
      case 'photoAdd':if(P.validSelection(p)){p.pending=root.PHOTO_GALLERIES[p.group].filter(x=>p.selection.includes(x.id)).map(P.clone);submit();}return true;
      case 'photoShutter':{
        const kind=p.group==='overall'?'overall':p.group==='plates'?(p.cameraSlot?'plateB':'plateA'):(p.cameraSlot?'close':'wide');p.pending[p.cameraSlot]=photo(kind,'camera-'+kind);
        if(p.group!=='overall'&&p.cameraSlot===0)go(p.group==='plates'?'photoSecondPlate':'photoDetailAdded');else submit();return true;
      }
      case 'photoSecondCamera':startSource('camera',{slot:1,keep:true,from:p.origin});return true;
      case 'photoReplace':startSource('camera',{slot:0,keep:true,from:p.origin});return true;
      case 'photoRetake':{const first=p.group==='plates'?'plateA':'wide',keep=p.group!=='overall'&&p.pending[0]?.kind===first;startSource('camera',{slot:keep?1:0,keep,from:p.origin});return true;}
      case 'photoOther':startSource('gallery',{keep:true,from:p.origin});p.selection=[];render();return true;
      case 'photoRetryUpload':submit();return true;
      case 'photoRetryCheck':p.job={phase:'check',startedAt:Date.now()};go(config().check);return true;
      case 'photoFlash':p.flash=!p.flash;render({keepScroll:true,focus:false});return true;
      case 'photoHelp':go('help',{aux:true});return true;
      case 'photoStatement':if(P.complete(p))go('photoStatement');return true;
      case 'photoReturnSummary':go('photoSummary');return true;
    }return false;}
    function click(e){const tile=e.target.closest('[data-photo-id]'),p=state();if(tile){const id=tile.dataset.photoId;if(p.selection.includes(id))p.selection=p.selection.filter(x=>x!==id);else if(config().max===1)p.selection=[id];else if(p.selection.length<config().max)p.selection.push(id);else{toast(`Можно выбрать не больше ${config().max} фото`);return true;}render({keepScroll:true,focus:false});return true;}
      const group=e.target.closest('[data-photo-group]');if(group){p.group=group.dataset.photoGroup;p.editing=true;go(config().start);return true;}return false;
    }
    return {render:renderScreen,action,click,cancelPending,handles:P.handles};
  }
  root.createPhotoUI=create;
})(window);
