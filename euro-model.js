/* Электронный европротокол: данные заявления, проверка форм и состояния схемы. */
(function(root){
  'use strict';
  const P=typeof module==='object'&&module.exports?require('./photo-model.js'):root.PhotoProtocol;
  const screens={
    electronic:['242:3167','Проверьте свой полис','Сверьте данные с полисом. При обнаружении ошибок, внесите изменения данных'],
    euroInvite:['242:3366','Пригласите второго участника','Покажите QR-код второму водителю. Попросите его отсканировать код и войти через Госуслуги, чтобы продолжить оформление вместе'],
    euroAccident:['242:3480','Где и когда произошло ДТП','Укажите время и место происшествия'],
    euroDriver:['242:3542','Ваши данные','Проверьте ваши сведения. При обнаружении ошибок, внесите изменения данных'],
    euroOwner:['439:2858','Данные собственника','Укажите, кому принадлежит автомобиль. Данные для европротокола можно посмотреть в СТС'],
    euroParticipant:['242:3746','Второй участник','Проверьте сведенья второго участника. При обнаружении ошибок, внесите изменения данных'],
    euroVehicle:['242:3882','Ваш автомобиль','Сверьте ваши данные с документами. При обнаружении ошибок, внесите изменения данных'],
    euroDamage:['242:3948','Что повреждено','Отметьте первое место удара'],
    euroDisagreements:['271:4317','Примечания и разногласия',''],
    euroCompensation:['289:7106','',''],
    schemeLocation:['578:8664','Точное место ДТП','Выберите точное место ДТП или укажите точку вручную. Карта зафиксирована, передвигать её не получится'],
    schemeManual:['578:9030','Выбор места ДТП вручную','Передвиньте на карте точку на место ДТП, затем нажмите «Выбрать эту точку»'],
    schemePlacement:['580:9233','Расположение автомобилей','Поместите автомобили на полосы движения, по которым вы двигались'],
    schemeMovement:['865:12741','Движение автомобилей до ДТП',''],
    schemeImpact:['743:7332','Положение автомобилей во время удара','Покажите, как стояли машины в момент столкновения. Передвиньте и при необходимости поверните их на схеме'],
    schemeContact:['753:7852','Отметьте точку столкновения','Нажмите на схему там, где машины соприкоснулись при ударе. Точка удара отметится автоматически'],
    schemeRest:['753:7982','Где машины остановились после удара?','Если после столкновения положение машин изменилось, покажите на схеме, как они стояли после остановки. Если не изменилось — нажмите «Продолжить»'],
    schemeReview:['753:8292','Проверьте схему ДТП','Проверьте положение машин после остановки и место столкновения'],
    schemeSaved:['580:10317','Схема ДТП сохранена',''],
    ...P.screens,...(typeof module==='object'&&module.exports?require('./statement-model.js'):root.StatementProtocol).screens
  };
  const fields={
    policy:[['brand','Марка автомобиля','Марка и модель'],['plate','Госномер','А000АА 000'],['policy','Полис ОСАГО','Серия и номер полиса']],
    accident:[['date','Дата','Укажите дату ДТП'],['time','Время','Местное время ДТП'],['place','Место','Город, улица, дом']],
    driver:[['name','Фамилия, имя, отчество','Как в водительском удостоверении'],['license','Водительское удостоверение','Серия и номер'],['phone','Номер телефона','+7']],
    owner:[['name','Фамилия, имя, отчество','Как указано в СТС'],['address','Адрес регистрации','Адрес собственника по СТС']],
    participant:[['name','Фамилия, имя, отчество','Как в водительском удостоверении'],['brand','Марка автомобиля','Марка и модель'],['plate','Госномер','А000АА 000'],['policy','Полис ОСАГО','Серия и номер полиса']],
    vehicle:[['brand','Марка и модель','Марка и модель автомобиля'],['plate','Госномер','А000АА 000'],['vin','VIN','17 символов VIN'],['sts','СТС','Серия и номер СТС']]
  };
  const formFor={electronic:'policy',euroAccident:'accident',euroDriver:'driver',euroOwner:'owner',euroParticipant:'participant',euroVehicle:'vehicle'};
  const fixture={policy:{brand:'Kio Rio',plate:'A444KB 877',policy:'XXX 0000000000'},driver:{name:'Кирова Ксения Викторовна',license:'00 00 000000',phone:'+7 (999) 999-99-99'},participant:{name:'Петров Михаил Сергеевич',brand:'Mercedes GLE coupe',plate:'Т777ТТ 777',policy:'ХХХ 0000000001'},vehicle:{brand:'Kio Rio',plate:'A444KB 877',vin:'XTA21144050123456',sts:'00 00 000000'}};
  const clone=v=>JSON.parse(JSON.stringify(v));
  const blank=group=>Object.fromEntries(fields[group].map(([key])=>[key,'']));
  function fresh({driverSource='account'}={}){return {version:1,driverSource,route:null,connected:false,policy:clone(fixture.policy),accident:blank('accident'),driver:driverSource==='manual'?blank('driver'):clone(fixture.driver),owner:blank('owner'),participant:blank('participant'),vehicle:clone(fixture.vehicle),ownership:null,disagreement:null,notes:'',compensation:null,damage:{point:null,text:''},edit:{policy:false,driver:driverSource==='manual',participant:true,vehicle:false},touched:{},scheme:{point:{x:.5,y:.5},pan:{x:0,y:0},placement:{A:{x:.54,y:.84,angle:0},B:{x:.84,y:.45,angle:-90}},impact:null,rest:null,active:null,directions:{A:null,B:null},contact:null,tab:'rest',saved:false}};}
  const normalized=v=>String(v||'').trim();
  const compact=v=>normalized(v).replace(/[\s()–—-]/g,'').toUpperCase();
  function error(key,value){
    const v=normalized(value),c=compact(value);if(!v)return 'Заполните поле';
    if(key==='name')return /^[А-ЯЁA-Zа-яёa-z-]+(?:\s+[А-ЯЁA-Zа-яёa-z-]+){1,4}$/.test(v)?'':'Укажите фамилию и имя полностью';
    if(key==='plate')return /^[АВЕКМНОРСТУХABEKMHOPCTYX]\d{3}[АВЕКМНОРСТУХABEKMHOPCTYX]{2}\d{2,3}$/.test(c)?'':'Укажите номер в формате А000АА 000';
    if(key==='policy')return /^[A-ZА-ЯЁ]{3}\d{10}$/.test(c)?'':'Укажите серию из 3 букв и 10 цифр';
    if(key==='license'||key==='sts')return /^\d{10}$/.test(c)?'':'Укажите серию и номер — 10 цифр';
    if(key==='phone')return /^\+?[78]\d{10}$/.test(c)?'':'Укажите номер телефона с кодом +7';
    if(key==='vin')return /^[A-HJ-NPR-Z0-9]{17}$/.test(c)?'':'VIN должен содержать 17 латинских букв и цифр, без I, O и Q';
    if(key==='date'){
      const m=v.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);if(!m)return 'Укажите дату в формате ДД.ММ.ГГГГ';
      const d=new Date(+m[3],+m[2]-1,+m[1]),today=new Date();today.setHours(23,59,59,999);
      if(d.getFullYear()!==+m[3]||d.getMonth()!==+m[2]-1||d.getDate()!==+m[1]||+m[3]<1900)return 'Такой даты нет в календаре';
      return d>today?'Дата ДТП не может быть в будущем':'';
    }
    if(key==='time')return /^([01]?\d|2[0-3]):[0-5]\d$/.test(v)?'':'Укажите время в формате ЧЧ:ММ';
    if(key==='place')return v.length>=6&&/\d/.test(v)?'':'Укажите город, улицу и номер дома';
    if(key==='address')return v.length>=6?'':'Укажите адрес полностью';
    return v.length>=2?'':'Введите не менее двух символов';
  }
  const validGroup=(data,group)=>fields[group].every(([key])=>!error(key,data[group][key]));
  function valid(data,screen){
    const group=formFor[screen];if(group&&!validGroup(data,group))return false;
    if(screen==='euroDriver')return ['yes','no'].includes(data.ownership);
    if(screen==='euroInvite')return data.connected;
    if(screen==='euroDamage')return !!data.damage.point&&!!data.damage.text.trim();
    if(screen==='euroDisagreements')return data.disagreement==='no'||data.disagreement==='yes'&&!!data.notes.trim();
    if(screen==='euroCompensation')return ['repair','payment'].includes(data.compensation);
    if(screen==='schemeMovement')return !!data.scheme.directions.A&&!!data.scheme.directions.B;
    if(screen==='schemeContact')return !!data.scheme.contact;
    return true;
  }
  function setChoice(data,key,value){if(key==='ownership'&&data.ownership!==value&&value==='yes')data.owner=blank('owner');if(key==='disagreement'&&value==='no')data.notes='';data[key]=value;}
  function route(data,mode){if(data.route!==mode){data.route=mode;data.participant=mode==='qr'?clone(fixture.participant):blank('participant');data.edit.participant=mode==='manual';data.touched.participant={};}data.connected=mode==='qr';}
  const turn=direction=>({right:90,left:-90,uturn:180}[direction]||0);
  function syncDirections(data){const s=data.scheme;s.directionTurns||={A:0,B:0};
    for(const car of ['A','B']){const next=turn(s.directions[car]),delta=next-s.directionTurns[car];
      if(s.impact)s.impact[car].angle+=delta;
      if(s.rest)s.rest[car].angle+=delta;
      s.directionTurns[car]=next;
    }
  }
  function setDirection(data,car,value){const s=data.scheme;if(!['A','B'].includes(car)||!['straight','reverse','right','left','parked','uturn','unknown'].includes(value)||car==='A'&&value==='unknown'||s.directions[car]===value)return;
    syncDirections(data);s.directions[car]=value;syncDirections(data);s.rest=null;s.contact=null;s.saved=false;
  }
  function scene(data,screen){const s=data.scheme;syncDirections(data);
    if(['schemePlacement','schemeMovement'].includes(screen))return s.placement;
    if(!s.impact){s.impact=clone(s.placement);for(const car of ['A','B'])s.impact[car].angle+=turn(s.directions[car]);}
    if(['schemeImpact','schemeContact'].includes(screen))return s.impact;
    if(!s.rest)s.rest=clone(s.impact);
    if(screen==='schemeReview')return s.tab==='impact'?s.impact:s.rest;
    return s.rest;
  }
  function next(data,screen){
    if(!valid(data,screen))return null;
    return {electronic:'euroInvite',euroInvite:'euroAccident',euroAccident:'euroDriver',euroDriver:data.ownership==='no'?'euroOwner':'euroParticipant',euroOwner:'euroParticipant',euroParticipant:'euroVehicle',euroVehicle:'euroDamage',euroDamage:'euroDisagreements',euroDisagreements:'euroCompensation',euroCompensation:'schemeLocation',schemeLocation:'schemePlacement',schemeManual:'schemePlacement',schemePlacement:'schemeMovement',schemeMovement:'schemeImpact',schemeImpact:'schemeContact',schemeContact:'schemeRest',schemeRest:'schemeReview',schemeReview:'schemeSaved',schemeSaved:'euroPhotos'}[screen]||null;
  }
  const api={screens,fields,formFor,fixture,fresh,error,validGroup,valid,setChoice,route,scene,next,clone,turn,setDirection};
  if(typeof module==='object'&&module.exports)module.exports=api;root.EuroProtocol=api;
})(typeof window==='object'?window:globalThis);
