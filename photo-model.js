/* Демо-фотофиксация: локальные снимки, без камеры устройства и сетевой отправки. */
(function(root){
  'use strict';
  const screens={
    euroPhotos:['493:56','Общий вид','Добавьте одно фото общего вида, на котором видны обе машины и их положение относительно дороги'],
    photoOverallGallery:['493:270','Фотографии','Выберите одну фотографию, где обе машины должны быть видны целиком'],
    photoOverallCamera:['493:244','Общий вид','Обе машины должны быть видны целиком'],
    photoOverallUpload:['493:409','Загружаем фотографии','Дождитесь завершения загрузки через 3 секунды'],
    photoPlates:['493:564','Номера автомобилей','Добавьте две отдельных фотографии номера вашей машины и автомобиля второго участника'],
    photoPlatesGallery:['493:766','Фотографии','Выберите две фотографии, на которых номера машин видно целиком'],
    photoPlatesCamera:['493:740','Номера автомобилей','Расположите номер целиком в кадре'],
    photoPlatesUpload:['493:909','Загружаем фотографии','Дождитесь завершения загрузки через 3 секунды'],
    photoDamage:['493:1062','Повреждения','Сфотографируйте деталь целиком и повреждение вблизи. Можно добавить до 3 фото'],
    photoDamageGallery:['493:1264','Фотографии','Выберите фотографии повреждённой детали'],
    photoDamageCamera:['493:1238','Повреждения','Покажите повреждённую деталь целиком'],
    photoDamageUpload:['493:1407','Загружаем фотографии','Дождитесь завершения загрузки через 3 секунды'],
    photoSummary:['493:1575','Все фотографии загружены','Ваши фотографии проверены и приложены к оформлению ДТП. При необходимости можете добавить снимки'],
    photoUploadError:['493:1748','Не удалось загрузить фото','Проверьте подключение к интернету и попробуйте ещё раз'],
    photoSecondPlate:['495:63','Номера автомобилей','Первый снимок добавлен. Теперь нужен номер автомобиля второго участника'],
    photoDetailAdded:['495:262','Фото детали добавлено','Теперь снимите повреждение крупным планом, чтобы были видны его границы и детали'],
    photoCloseCamera:['495:425','Крупный план повреждения','Приблизьте повреждение и держите телефон ровно'],
    photoOverallCheck:['500:63','Проверяем фотографии','Оцениваем качество снимков и содержимое кадра'],
    photoOverallQuality:['500:140','Не видна вторая машина','В кадре удалось распознать только один автомобиль'],
    photoPlatesCheck:['500:308','Проверяем фотографии','Оцениваем качество снимков и содержимое кадра'],
    photoPlatesQuality:['500:385','Номер не читается','На одном снимке не удалось распознать номер автомобиля.'],
    photoDamageCheck:['500:539','Проверяем фотографии','Оцениваем качество снимков и содержимое кадра'],
    photoDamageQuality:['500:616','Повреждение плохо видно','На крупном плане не удалось различить границы повреждения'],
    photoCheckError:['500:770','Не удалось проверить фото','Проверка временно недоступна. Попробуйте ещё раз'],
    photoStatement:[null,'Заявление','Следующий блок подключим позже. Фотографии и данные оформления сохранены.']
  };
  const groups={overall:{start:'euroPhotos',gallery:'photoOverallGallery',camera:'photoOverallCamera',upload:'photoOverallUpload',check:'photoOverallCheck',quality:'photoOverallQuality',next:'photoPlates',min:1,max:1},plates:{start:'photoPlates',gallery:'photoPlatesGallery',camera:'photoPlatesCamera',upload:'photoPlatesUpload',check:'photoPlatesCheck',quality:'photoPlatesQuality',next:'photoDamage',min:2,max:2},damage:{start:'photoDamage',gallery:'photoDamageGallery',camera:'photoDamageCamera',upload:'photoDamageUpload',check:'photoDamageCheck',quality:'photoDamageQuality',next:'photoSummary',min:2,max:3}};
  const clone=v=>JSON.parse(JSON.stringify(v));
  const fresh=()=>({version:1,group:'overall',items:{overall:[],plates:[],damage:[]},selection:[],pending:[],cameraSlot:0,source:null,returnScreen:'euroPhotos',origin:'euroPhotos',job:null,editing:false,flash:false,failures:{upload:0,check:0},complete:false});
  const handles=s=>Object.hasOwn(screens,s);
  function groupFor(screen,fallback='overall'){return Object.keys(groups).find(g=>['start','gallery','camera','upload','check','quality'].some(key=>groups[g][key]===screen))||(['photoSecondPlate'].includes(screen)?'plates':['photoDetailAdded','photoCloseCamera'].includes(screen)?'damage':fallback);}
  function validSelection(p){const c=groups[p.group];return p.selection.length>=c.min&&p.selection.length<=c.max;}
  function quality(p){const kinds=p.pending.map(x=>x.kind);return p.group==='overall'?kinds.includes('overall'):p.group==='plates'?kinds.includes('plateA')&&kinds.includes('plateB'):kinds.includes('wide')&&kinds.includes('close')&&kinds.every(k=>['wide','close'].includes(k));}
  function complete(p){return Object.keys(groups).every(g=>p.items[g].length>=groups[g].min);}
  function accept(p){p.items[p.group]=clone(p.pending);p.complete=complete(p);return p.editing?'photoSummary':groups[p.group].next;}
  const api={screens,groups,fresh,clone,handles,groupFor,validSelection,quality,complete,accept};
  if(typeof module==='object'&&module.exports)module.exports=api;root.PhotoProtocol=api;
})(typeof window==='object'?window:globalThis);
