/* Общая модель заявления. Не обращается к сети и не зависит от разметки.
 * Вопросы: выбор ответа, затем нижняя кнопка. До выбора она Disabled.
 * Карточки навигации переходят по нажатию, как в макетах (уточнение пользователя).
 * Электронная ветка
 * подключается позже; status — общая точка входа в будущую ветку статуса заявки.
 */
(function (root) {
  'use strict';
  const choices = {
    category: ['auto'], event: ['dtp'], reported: ['yes','no'], injured: ['yes','no'],
    agreement: ['yes','no'], pressure: ['yes','no','unsure'],
    method: ['electronic','paper','police'], paperAction: ['download','upload'],
    waiting: ['wait','posts'], location: ['allow','deny'], post: ['1','23','44','18'],
    help: ['chat','call'], safety: ['112','electronic']
  };
  const dependencies = {
    category: ['event'], event: ['reported'], reported: ['injured','method'],
    injured: ['agreement'], agreement: ['pressure','method'], pressure: ['safety','method'],
    safety: ['method'], method: ['paperAction','waiting'], waiting: ['location'], location: ['post']
  };
  const questions = {
    category: {key:'category', next: {auto:'event'}},
    event: {key:'event', next: {dtp:'reported'}},
    reported: {key:'reported', next: {yes:'paper', no:'injured'}},
    injured: {key:'injured', next: {yes:'emergency', no:'agreement'}},
    agreement: {key:'agreement', next: {yes:'methods', no:'pressure'}},
    pressure: {key:'pressure', next: {yes:'emergency', no:'methods', unsure:'safety'}},
    methods: {key:'method', next: {electronic:'electronic', paper:'paper', police:'call'}},
    paper: {key:'paperAction', next: {download:'blank', upload:'upload'}},
    waiting: {key:'waiting', next: {wait:'home', posts:'safetyBeforePosts'}},
    permission: {key:'location', next: {allow:'posts', deny:'noLocation'}},
    help: {key:'help', next: {chat:'chat', call:'supportCall'}},
    safety: {key:'safety', next: {'112':'call', electronic:'electronic'}}
  };
  const screens = ['home',...Object.keys(questions),'blank','upload','uploaded','emergency',
    'safetyBeforePosts','posts','map','share','noLocation','chat','electronic','status','external','placeholder',
    'euroInvite','euroAccident','euroDriver','euroOwner','euroParticipant','euroVehicle','euroDamage','euroDisagreements','euroCompensation',
    'schemeLocation','schemeManual','schemePlacement','schemeMovement','schemeImpact','schemeContact','schemeRest','schemeReview','schemeSaved','euroPhotos',...Object.keys((typeof module==='object'&&module.exports?require('./photo-model.js'):root.PhotoProtocol).screens),...Object.keys((typeof module==='object'&&module.exports?require('./statement-model.js'):root.StatementProtocol).screens)];
  const clone = value => JSON.parse(JSON.stringify(value));
  function fresh() { return {version:1,screen:'home',trail:[],answers:{},file:null,backCount:0,submitted:false,participantConnected:false}; }
  function validSnapshot(s) {
    return s && s.version===1 && screens.includes(s.screen) && Array.isArray(s.trail) &&
      s.trail.every(x=>screens.includes(x)) && s.answers && typeof s.answers==='object' &&
      Object.entries(s.answers).every(([k,v])=>choices[k]?.includes(v)) &&
      (!s.file || (typeof s.file.name==='string' && typeof s.file.size==='number'));
  }
  class Flow {
    constructor(snapshot) { this.data=validSnapshot(snapshot)?clone(snapshot):fresh(); this.modal=null; }
    choose(key,value) {
      if(!choices[key]?.includes(value)) return false;
      if(this.data.answers[key]===value) return true;
      const seen = new Set();
      const clear = k => { for(const child of dependencies[k]||[]) if(!seen.has(child)) {seen.add(child); delete this.data.answers[child]; clear(child);} };
      clear(key);
      this.data.answers[key]=value;
      if(key==='method'||seen.has('method'))this.data.euro=null;
      if(['category','event','reported','injured','agreement','pressure','method','paperAction'].includes(key)) {
        this.data.file=null; this.data.submitted=false;
      }
      if(key==='post'||seen.has('post')) this.data.participantConnected=false;
      return true;
    }
    go(screen,{aux=false}={}) {
      if(!screens.includes(screen) || screen===this.data.screen) return false;
      this.data.trail.push(this.data.screen); this.data.screen=screen;
      if(!aux) this.data.backCount=0;
      this.modal=null; return true;
    }
    next() {
      const q=questions[this.data.screen]; if(!q) return false;
      const answer=this.data.answers[q.key], target=q.next[answer]; if(!target) return false;
      if(this.data.screen==='reported' && answer==='yes') this.data.answers.method='paper';
      if(this.data.screen==='safety' && answer==='electronic') this.data.answers.method='electronic';
      if(target==='call' || target==='supportCall') {this.modal=target; this.data.backCount=0; return true;}
      return this.go(target);
    }
    back() {
      if(this.modal) {this.cancel(); return 'cancel';}
      if(this.data.screen==='home') return 'none';
      if(['status','external'].includes(this.data.screen)) {
        if(this.data.screen==='status') {this.home(); return 'back';}
      }
      const previous=this.data.trail.at(-1);
      const auxiliary=['help','chat','placeholder'].includes(this.data.screen);
      if(!auxiliary) this.data.backCount++;
      if(!auxiliary && (this.data.backCount>=3 || !previous || previous==='home')) {
        this.modal='exit'; return 'confirm';
      }
      this.data.screen=this.data.trail.pop()||'home';
      return 'back';
    }
    cancel() { if(this.modal==='exit') this.data.backCount=0; this.modal=null; }
    home() {this.data.screen='home'; this.data.trail=[]; this.data.backCount=0; this.modal=null;}
    start() {this.data=fresh(); this.go('category');}
    snapshot() {return clone(this.data);}
  }
  const api={Flow,questions,choices,screens,validSnapshot};
  if(typeof module==='object'&&module.exports) module.exports=api;
  root.InsuranceFlow=api;
})(typeof window==='object'?window:globalThis);
