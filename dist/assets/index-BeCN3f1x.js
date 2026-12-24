(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const s of a)if(s.type==="childList")for(const r of s.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function t(a){const s={};return a.integrity&&(s.integrity=a.integrity),a.referrerPolicy&&(s.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?s.credentials="include":a.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(a){if(a.ep)return;a.ep=!0;const s=t(a);fetch(a.href,s)}})();class Qo{constructor(){this._listeners=new Map}on(e,t){return this._listeners.has(e)||this._listeners.set(e,new Set),this._listeners.get(e).add(t),()=>this.off(e,t)}off(e,t){const i=this._listeners.get(e);i&&i.delete(t)}emit(e,t){const i=this._listeners.get(e);if(i)for(const a of i)a(t)}}class el{constructor(){this.seasons=new Map,this.scenes=new Map,this.activities=new Map,this.tools=new Map}registerSeason(e){return this.seasons.set(e.id,e),this}getSeason(e){return this.seasons.get(e)}listSeasons(){return Array.from(this.seasons.values())}registerScene(e,t){return this.scenes.set(e,t),this}createScene(e,t){const i=this.scenes.get(e);if(!i)throw new Error(`Scene "${e}" is not registered.`);return i(t)}registerActivity(e){return this.activities.set(e.id,e),this}getActivity(e){return this.activities.get(e)}listActivities(){return Array.from(this.activities.values())}registerTool(e){return this.tools.set(e.id,e),this}getTool(e){return this.tools.get(e)}listTools(){return Array.from(this.tools.values())}}class tl{constructor(e){this.bus=e;const t=new Date;this.hour=t.getHours()+t.getMinutes()/60+t.getSeconds()/3600,this.month=t.getMonth()+1,this.day=t.getDate(),this.mode="realtime",this.cycleSpeedHoursPerSec=.15,this._lastPhase=this.getPhase()}setMode(e){if(this.mode=e,e==="realtime"){const t=new Date;this.hour=t.getHours()+t.getMinutes()/60,this.month=t.getMonth()+1,this.day=t.getDate(),this.bus.emit("date:changed",{month:this.month,day:this.day})}this.bus.emit("time:modeChanged",{mode:e,hour:this.hour})}setHour(e){this.hour=(e%24+24)%24;const t=this.getPhase();t!==this._lastPhase&&(this._lastPhase=t,this.bus.emit("time:phaseChanged",t)),this.bus.emit("time:updated",this.getSnapshot())}setDate(e,t=15){this.month=e,this.day=t,this.bus.emit("date:changed",{month:e,day:t})}_advanceOneDay(){const e=[31,28,31,30,31,30,31,31,30,31,30,31];this.day+=1;const t=e[(this.month-1)%12]||30;this.day>t&&(this.day=1,this.month=this.month%12+1),this.bus.emit("date:changed",{month:this.month,day:this.day})}update(e){if(this.mode==="realtime"){const i=new Date;this.hour=i.getHours()+i.getMinutes()/60+i.getSeconds()/3600}else if(this.mode==="cycle"){const i=this.hour+e*this.cycleSpeedHoursPerSec;i>=24?(this.hour=i%24,this._advanceOneDay()):this.hour=i}const t=this.getPhase();t!==this._lastPhase&&(this._lastPhase=t,this.bus.emit("time:phaseChanged",t))}isBedtime(){return this.hour>=21.5||this.hour<6.5}getPhase(){const e=this.hour;return e>=5.5&&e<8.5?"dawn":e>=8.5&&e<17?"day":e>=17&&e<20?"dusk":"night"}getPhaseLabelIt(){return{dawn:"Alba",day:"Giorno",dusk:"Tramonto",night:"Notte"}[this.getPhase()]||"Giorno"}getDaylight(){const e=this.hour;return e>=9&&e<=16.5?1:e>=20.5||e<=5?0:e>5&&e<9?(e-5)/4:1-(e-16.5)/4}getWarmth(){const e=this.hour,t=Math.abs(e-7),i=Math.abs(e-18.2),a=Math.min(t,i);return Math.max(0,1-a/2.2)}getFormattedTime(){const e=Math.round((this.hour%24+24)%24*60)%1440,t=Math.floor(e/60),i=e%60;return`${String(t).padStart(2,"0")}:${String(i).padStart(2,"0")}`}getSnapshot(){return{hour:this.hour,month:this.month,day:this.day,phase:this.getPhase(),phaseLabel:this.getPhaseLabelIt(),daylight:this.getDaylight(),warmth:this.getWarmth(),formatted:this.getFormattedTime(),mode:this.mode}}}class il{constructor(e,t,i){this.bus=e,this.registry=t,this.timeSystem=i,this.currentId=this.resolveSeasonForMonth(i.month),this.manualOverride=!1,e.on("date:changed",({month:a})=>{this.manualOverride||this.setSeason(this.resolveSeasonForMonth(a),!1)})}resolveSeasonForMonth(e){const t=this.registry.listSeasons(),i=t.find(s=>s.priority&&s.months.includes(e));if(i)return i.id;const a=t.find(s=>s.months.includes(e));return a?a.id:"december-christmas"}getCurrent(){return this.registry.getSeason(this.currentId)||this.registry.listSeasons()[0]}setSeason(e,t=!0){this.registry.getSeason(e)&&(this.currentId===e&&t===this.manualOverride||(this.currentId=e,this.manualOverride=t,this.bus.emit("season:changed",this.getCurrent())))}list(){return this.registry.listSeasons()}}class nl{constructor(){this.ctx=null,this.muted=!1}_ensure(){if(this.muted)return null;if(!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;this.ctx=new e}return this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{}),this.ctx}setMuted(e){this.muted=e,e?this.stopRain():this._rainWanted&&this.startRain()}startRain(){if(this._rainWanted=!0,this.muted||this._rainNode)return;const e=this._ensure();if(!e)return;const t=e.sampleRate*2,i=e.createBuffer(1,t,e.sampleRate),a=i.getChannelData(0);for(let h=0;h<t;h++)a[h]=(Math.random()*2-1)*.4;const s=e.createBufferSource();s.buffer=i,s.loop=!0;const r=e.createBiquadFilter();r.type="lowpass",r.frequency.value=1150;const o=e.createGain();o.gain.value=.025,s.connect(r),r.connect(o),o.connect(e.destination),s.start(),this._rainNode={noise:s,gain:o}}stopRain(){if(this._rainWanted=!1,!!this._rainNode){try{this._rainNode.noise.stop()}catch{}this._rainNode=null}}_tone(e,t=.2,i="sine",a=.06,s=0,r=null){const o=this._ensure();if(!o)return;const h=o.currentTime+s,l=o.createOscillator(),c=o.createGain();l.type=i,l.frequency.setValueAtTime(e,h),r&&l.frequency.exponentialRampToValueAtTime(r,h+t),c.gain.setValueAtTime(1e-4,h),c.gain.linearRampToValueAtTime(a,h+.02),c.gain.exponentialRampToValueAtTime(1e-4,h+t),l.connect(c),c.connect(o.destination),l.start(h),l.stop(h+t+.02)}playPet(){this._tone(420,.16,"triangle",.045,0,520),this._tone(580,.22,"sine",.04,.06,660)}playKiss(){this._tone(520,.12,"sine",.055,0,740),this._tone(660,.14,"sine",.05,.12,880),this._tone(990,.24,"triangle",.035,.22,1046)}playSnack(){this._tone(360,.1,"triangle",.05,0,480),this._tone(520,.14,"triangle",.045,.09,600)}playBell(){this._tone(1046,.45,"sine",.04,0),this._tone(1568,.38,"sine",.025,.04),this._tone(1318,.42,"sine",.03,.18)}playClickSoft(){this._tone(480,.08,"sine",.03,0,390)}playSparkle(){[784,987,1175,1568].forEach((t,i)=>this._tone(t,.25,"sine",.028,i*.055))}}const cr="red-panda-life-memory-v1";class sl{constructor(){this.data=this._load()}_defaultState(){return{version:1,lastVisit:Date.now(),bond:28,stats:{pets:0,kisses:0,snacks:0,games:0,books:0,drawings:0,fruitHarvested:2,bakedTreats:0},episodes:[],longTerm:{lastDinnerVenue:null,totalBites:0,totalMakeUps:0,visitedRooms:{}},pandas:{stella:{needs:{energy:78,hunger:72,affection:82,fun:68,comfort:86},lastActivity:"cuddle"},luna:{needs:{energy:84,hunger:74,affection:76,fun:80,comfort:78},lastActivity:"gaming"}}}}_load(){var e,t,i,a,s,r;try{const o=localStorage.getItem(cr);if(!o)return this._defaultState();const h=JSON.parse(o),l=this._defaultState();return{...l,...h,stats:{...l.stats,...h.stats||{}},pandas:{stella:{...l.pandas.stella,...((e=h.pandas)==null?void 0:e.stella)||{},needs:{...l.pandas.stella.needs,...((i=(t=h.pandas)==null?void 0:t.stella)==null?void 0:i.needs)||{}}},luna:{...l.pandas.luna,...((a=h.pandas)==null?void 0:a.luna)||{},needs:{...l.pandas.luna.needs,...((r=(s=h.pandas)==null?void 0:s.luna)==null?void 0:r.needs)||{}}}}}}catch{return this._defaultState()}}getElapsedMinutesSinceLastVisit(){return Math.max(0,Date.now()-(this.data.lastVisit||Date.now()))/6e4}save(){try{this.data.lastVisit=Date.now(),localStorage.setItem(cr,JSON.stringify(this.data))}catch{}}incrementStat(e,t=1){this.data.stats[e]===void 0&&(this.data.stats[e]=0),this.data.stats[e]+=t}addBond(e){this.data.bond=Math.max(0,Math.min(100,(this.data.bond||0)+e))}reset(){this.data=this._defaultState(),this.save()}}class al{constructor(e,t=null){this.store=e,this.timeSystem=t,this.store.data.episodes||(this.store.data.episodes=[]),this.store.data.longTerm||(this.store.data.longTerm={lastDinnerVenue:null,totalBites:0,totalMakeUps:0,visitedRooms:{}})}remember(e,t,i={}){const a={type:e,label:t,meta:i,ts:Date.now(),gameTime:this.timeSystem?this.timeSystem.getFormattedTime():null};this.store.data.episodes.unshift(a),this.store.data.episodes.length>24&&(this.store.data.episodes.length=24);const s=this.store.data.longTerm;return e==="bite"&&(s.totalBites=(s.totalBites||0)+1),e==="makeUp"&&(s.totalMakeUps=(s.totalMakeUps||0)+1),e==="dinner"&&i.venue&&(s.lastDinnerVenue=i.venue),e==="visitRoom"&&i.room&&(s.visitedRooms[i.room]=(s.visitedRooms[i.room]||0)+1),a}getLast(e){return this.store.data.episodes.find(t=>t.type===e)||null}hasRecent(e,t=45){const i=this.getLast(e);return i?(Date.now()-i.ts)/1e3<=t:!1}wasLastDinner(e){var t;return((t=this.store.data.longTerm)==null?void 0:t.lastDinnerVenue)===e}getRecentList(e=4){return this.store.data.episodes.slice(0,e).map(t=>{if(t.gameTime)return{...t,time:t.gameTime};const i=new Date(t.ts),a=String(i.getHours()).padStart(2,"0"),s=String(i.getMinutes()).padStart(2,"0");return{...t,time:`${a}:${s}`}})}}class rl{constructor(e,t,i){this.bus=e,this.timeSystem=t,this.seasonSystem=i,this.mode="auto",this.current="clear",this._timer=28,this._computeAuto()}_computeAuto(){const e=this.timeSystem.hour,t=this.seasonSystem.getCurrent();if(e>=6&&e<8.8){this.current="fog";return}if(t.id==="autumn"&&Math.random()<.45){this.current="rain";return}if(t.id==="spring"&&Math.random()<.28){this.current="rain";return}if(Math.random()<.22){this.current="wind";return}this.current="clear"}setMode(e){this.mode=e;const t=this.current;e==="auto"?this._computeAuto():this.current=e,t!==this.current?this.bus.emit("weather:changed",{current:this.current,mode:this.mode}):this.bus.emit("weather:changed",{current:this.current,mode:this.mode})}isRaining(){return this.current==="rain"}getLabelIt(){return{clear:"Sereno",rain:"Pioggia leggera",wind:"Vento",fog:"Nebbia"}[this.current]||"Sereno"}update(e){if(this.mode==="auto"&&(this._timer-=e,this._timer<=0)){this._timer=45+Math.random()*35;const t=this.current;this._computeAuto(),t!==this.current&&this.bus.emit("weather:changed",{current:this.current,mode:this.mode})}}}class ol{constructor(e,t){this.bus=e,this.timeSystem=t,this._in1111Minute=!1,this._lastMonthlyGiftKey=null,this._lastSpecialDayKey=null}getActiveEvents(){const e=this.timeSystem.month,t=this.timeSystem.day,i=[];return(e===12&&t===31||e===1&&t===1)&&i.push({id:"new-year",label:"Capodanno 🎆",fireworks:!0}),e===10&&t===31&&i.push({id:"halloween",label:"Halloween 🎃",pumpkins:!0}),e===10&&t===24&&i.push({id:"luna-birthday",label:"Compleanno di Luna 🎂",celebrate:!0}),e===9&&t===15&&i.push({id:"stella-birthday",label:"Compleanno di Stella 🎂",celebrate:!0}),e===4&&t===25&&i.push({id:"anniversary",label:"Anniversario di Stella & Luna 💕",celebrate:!0}),e===12&&t===25&&i.push({id:"christmas",label:"Buon Natale & Mesiversario! 🎄🎁💕",celebrate:!0}),t===25&&e!==4&&e!==12&&i.push({id:"monthly-gift",label:"Mesiversario · Sorpresa del 25! 🎁",gift:!0}),i}getPrimaryBanner(){const e=this.getActiveEvents();return e.length>0?e[0].label:null}hasFireworks(){return this.getActiveEvents().some(e=>e.fireworks)}hasPumpkins(){return this.getActiveEvents().some(e=>e.pumpkins)}isBirthday(){return this.getActiveEvents().some(e=>e.id==="stella-birthday"||e.id==="luna-birthday")}update(){const e=this.timeSystem.month,t=this.timeSystem.day,i=`${e}-${t}`,a=Math.round((this.timeSystem.hour%24+24)%24*60)%1440,s=Math.floor(a/60),r=a%60,o=s===11&&r===11;if(o&&!this._in1111Minute?(this._in1111Minute=!0,this.bus.emit("event:1111:start",{label:"11:11 ✨ Si danno un bacino speciale!"})):!o&&this._in1111Minute&&(this._in1111Minute=!1,this.bus.emit("event:1111:end",{hh:s,mm:r})),t===25&&e!==4&&e!==12&&this._lastMonthlyGiftKey!==i&&(this._lastMonthlyGiftKey=i,this.bus.emit("event:monthlyGift",{label:"È il 25! Buon mesiversario a Stella & Luna 🎁💕"})),this._lastSpecialDayKey!==i){const h=this.getActiveEvents().find(l=>l.celebrate||l.fireworks||l.pumpkins);h&&(this._lastSpecialDayKey=i,this.bus.emit("event:specialDay",h))}}}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Va="170",ll=0,dr=1,hl=2,vo=1,cl=2,oi=3,wi=0,xt=1,li=2,Ti=0,Hi=1,ur=2,fr=3,pr=4,dl=5,Ni=100,ul=101,fl=102,pl=103,ml=104,gl=200,_l=201,vl=202,yl=203,ia=204,na=205,Sl=206,Ml=207,bl=208,Tl=209,El=210,wl=211,Al=212,Pl=213,xl=214,sa=0,aa=1,ra=2,un=3,oa=4,la=5,ha=6,ca=7,yo=0,Rl=1,Cl=2,Ei=0,Ll=1,Il=2,Dl=3,kl=4,Ul=5,Nl=6,Fl=7,So=300,fn=301,pn=302,da=303,ua=304,_s=306,Dn=1e3,Oi=1001,fa=1002,Yt=1003,Ol=1004,Wn=1005,Ft=1006,bs=1007,Bi=1008,ui=1009,Mo=1010,bo=1011,kn=1012,Xa=1013,Gi=1014,hi=1015,Un=1016,qa=1017,Ya=1018,mn=1020,To=35902,Eo=1021,wo=1022,qt=1023,Ao=1024,Po=1025,cn=1026,gn=1027,xo=1028,$a=1029,Ro=1030,Ka=1031,Za=1033,hs=33776,cs=33777,ds=33778,us=33779,pa=35840,ma=35841,ga=35842,_a=35843,va=36196,ya=37492,Sa=37496,Ma=37808,ba=37809,Ta=37810,Ea=37811,wa=37812,Aa=37813,Pa=37814,xa=37815,Ra=37816,Ca=37817,La=37818,Ia=37819,Da=37820,ka=37821,fs=36492,Ua=36494,Na=36495,Co=36283,Fa=36284,Oa=36285,Ba=36286,Bl=3200,zl=3201,Hl=0,Wl=1,bi="",St="srgb",yn="srgb-linear",vs="linear",nt="srgb",Yi=7680,mr=519,Gl=512,Vl=513,Xl=514,Lo=515,ql=516,Yl=517,$l=518,Kl=519,gr=35044,_r="300 es",ci=2e3,ms=2001;class Sn{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const i=this._listeners;return i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const a=this._listeners[e];if(a!==void 0){const s=a.indexOf(t);s!==-1&&a.splice(s,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const i=this._listeners[e.type];if(i!==void 0){e.target=this;const a=i.slice(0);for(let s=0,r=a.length;s<r;s++)a[s].call(this,e);e.target=null}}}const vt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ts=Math.PI/180,za=180/Math.PI;function Nn(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(vt[n&255]+vt[n>>8&255]+vt[n>>16&255]+vt[n>>24&255]+"-"+vt[e&255]+vt[e>>8&255]+"-"+vt[e>>16&15|64]+vt[e>>24&255]+"-"+vt[t&63|128]+vt[t>>8&255]+"-"+vt[t>>16&255]+vt[t>>24&255]+vt[i&255]+vt[i>>8&255]+vt[i>>16&255]+vt[i>>24&255]).toLowerCase()}function Pt(n,e,t){return Math.max(e,Math.min(t,n))}function Zl(n,e){return(n%e+e)%e}function Es(n,e,t){return(1-t)*n+t*e}function wn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function At(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}class it{constructor(e=0,t=0){it.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,a=e.elements;return this.x=a[0]*t+a[3]*i+a[6],this.y=a[1]*t+a[4]*i+a[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Pt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),a=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*i-r*a+e.x,this.y=s*a+r*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Oe{constructor(e,t,i,a,s,r,o,h,l){Oe.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,a,s,r,o,h,l)}set(e,t,i,a,s,r,o,h,l){const c=this.elements;return c[0]=e,c[1]=a,c[2]=o,c[3]=t,c[4]=s,c[5]=h,c[6]=i,c[7]=r,c[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,a=t.elements,s=this.elements,r=i[0],o=i[3],h=i[6],l=i[1],c=i[4],u=i[7],d=i[2],f=i[5],_=i[8],v=a[0],m=a[3],p=a[6],b=a[1],A=a[4],T=a[7],B=a[2],R=a[5],C=a[8];return s[0]=r*v+o*b+h*B,s[3]=r*m+o*A+h*R,s[6]=r*p+o*T+h*C,s[1]=l*v+c*b+u*B,s[4]=l*m+c*A+u*R,s[7]=l*p+c*T+u*C,s[2]=d*v+f*b+_*B,s[5]=d*m+f*A+_*R,s[8]=d*p+f*T+_*C,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],h=e[6],l=e[7],c=e[8];return t*r*c-t*o*l-i*s*c+i*o*h+a*s*l-a*r*h}invert(){const e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],h=e[6],l=e[7],c=e[8],u=c*r-o*l,d=o*h-c*s,f=l*s-r*h,_=t*u+i*d+a*f;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/_;return e[0]=u*v,e[1]=(a*l-c*i)*v,e[2]=(o*i-a*r)*v,e[3]=d*v,e[4]=(c*t-a*h)*v,e[5]=(a*s-o*t)*v,e[6]=f*v,e[7]=(i*h-l*t)*v,e[8]=(r*t-i*s)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,a,s,r,o){const h=Math.cos(s),l=Math.sin(s);return this.set(i*h,i*l,-i*(h*r+l*o)+r+e,-a*l,a*h,-a*(-l*r+h*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(ws.makeScale(e,t)),this}rotate(e){return this.premultiply(ws.makeRotation(-e)),this}translate(e,t){return this.premultiply(ws.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let a=0;a<9;a++)if(t[a]!==i[a])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const ws=new Oe;function Io(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function gs(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function jl(){const n=gs("canvas");return n.style.display="block",n}const vr={};function Ln(n){n in vr||(vr[n]=!0,console.warn(n))}function Jl(n,e,t){return new Promise(function(i,a){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:a();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}function Ql(n){const e=n.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function eh(n){const e=n.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const qe={enabled:!0,workingColorSpace:yn,spaces:{},convert:function(n,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===nt&&(n.r=di(n.r),n.g=di(n.g),n.b=di(n.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(n.applyMatrix3(this.spaces[e].toXYZ),n.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===nt&&(n.r=dn(n.r),n.g=dn(n.g),n.b=dn(n.b))),n},fromWorkingColorSpace:function(n,e){return this.convert(n,this.workingColorSpace,e)},toWorkingColorSpace:function(n,e){return this.convert(n,e,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===bi?vs:this.spaces[n].transfer},getLuminanceCoefficients:function(n,e=this.workingColorSpace){return n.fromArray(this.spaces[e].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,e,t){return n.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function di(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function dn(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}const yr=[.64,.33,.3,.6,.15,.06],Sr=[.2126,.7152,.0722],Mr=[.3127,.329],br=new Oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Tr=new Oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);qe.define({[yn]:{primaries:yr,whitePoint:Mr,transfer:vs,toXYZ:br,fromXYZ:Tr,luminanceCoefficients:Sr,workingColorSpaceConfig:{unpackColorSpace:St},outputColorSpaceConfig:{drawingBufferColorSpace:St}},[St]:{primaries:yr,whitePoint:Mr,transfer:nt,toXYZ:br,fromXYZ:Tr,luminanceCoefficients:Sr,outputColorSpaceConfig:{drawingBufferColorSpace:St}}});let $i;class th{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{$i===void 0&&($i=gs("canvas")),$i.width=e.width,$i.height=e.height;const i=$i.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=$i}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=gs("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const a=i.getImageData(0,0,e.width,e.height),s=a.data;for(let r=0;r<s.length;r++)s[r]=di(s[r]/255)*255;return i.putImageData(a,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(di(t[i]/255)*255):t[i]=di(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let ih=0;class Do{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ih++}),this.uuid=Nn(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},a=this.data;if(a!==null){let s;if(Array.isArray(a)){s=[];for(let r=0,o=a.length;r<o;r++)a[r].isDataTexture?s.push(As(a[r].image)):s.push(As(a[r]))}else s=As(a);i.url=s}return t||(e.images[this.uuid]=i),i}}function As(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?th.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let nh=0;class Et extends Sn{constructor(e=Et.DEFAULT_IMAGE,t=Et.DEFAULT_MAPPING,i=Oi,a=Oi,s=Ft,r=Bi,o=qt,h=ui,l=Et.DEFAULT_ANISOTROPY,c=bi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:nh++}),this.uuid=Nn(),this.name="",this.source=new Do(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=h,this.offset=new it(0,0),this.repeat=new it(1,1),this.center=new it(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Oe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==So)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Dn:e.x=e.x-Math.floor(e.x);break;case Oi:e.x=e.x<0?0:1;break;case fa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Dn:e.y=e.y-Math.floor(e.y);break;case Oi:e.y=e.y<0?0:1;break;case fa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Et.DEFAULT_IMAGE=null;Et.DEFAULT_MAPPING=So;Et.DEFAULT_ANISOTROPY=1;class ct{constructor(e=0,t=0,i=0,a=1){ct.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=a}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,a){return this.x=e,this.y=t,this.z=i,this.w=a,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,a=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*a+r[12]*s,this.y=r[1]*t+r[5]*i+r[9]*a+r[13]*s,this.z=r[2]*t+r[6]*i+r[10]*a+r[14]*s,this.w=r[3]*t+r[7]*i+r[11]*a+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,a,s;const h=e.elements,l=h[0],c=h[4],u=h[8],d=h[1],f=h[5],_=h[9],v=h[2],m=h[6],p=h[10];if(Math.abs(c-d)<.01&&Math.abs(u-v)<.01&&Math.abs(_-m)<.01){if(Math.abs(c+d)<.1&&Math.abs(u+v)<.1&&Math.abs(_+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const A=(l+1)/2,T=(f+1)/2,B=(p+1)/2,R=(c+d)/4,C=(u+v)/4,N=(_+m)/4;return A>T&&A>B?A<.01?(i=0,a=.707106781,s=.707106781):(i=Math.sqrt(A),a=R/i,s=C/i):T>B?T<.01?(i=.707106781,a=0,s=.707106781):(a=Math.sqrt(T),i=R/a,s=N/a):B<.01?(i=.707106781,a=.707106781,s=0):(s=Math.sqrt(B),i=C/s,a=N/s),this.set(i,a,s,t),this}let b=Math.sqrt((m-_)*(m-_)+(u-v)*(u-v)+(d-c)*(d-c));return Math.abs(b)<.001&&(b=1),this.x=(m-_)/b,this.y=(u-v)/b,this.z=(d-c)/b,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class sh extends Sn{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new ct(0,0,e,t),this.scissorTest=!1,this.viewport=new ct(0,0,e,t);const a={width:e,height:t,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ft,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const s=new Et(a,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];const r=i.count;for(let o=0;o<r;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let a=0,s=this.textures.length;a<s;a++)this.textures[a].image.width=e,this.textures[a].image.height=t,this.textures[a].image.depth=i;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,a=e.textures.length;i<a;i++)this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new Do(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Vi extends sh{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class ko extends Et{constructor(e=null,t=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:a},this.magFilter=Yt,this.minFilter=Yt,this.wrapR=Oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class ah extends Et{constructor(e=null,t=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:a},this.magFilter=Yt,this.minFilter=Yt,this.wrapR=Oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Fn{constructor(e=0,t=0,i=0,a=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=a}static slerpFlat(e,t,i,a,s,r,o){let h=i[a+0],l=i[a+1],c=i[a+2],u=i[a+3];const d=s[r+0],f=s[r+1],_=s[r+2],v=s[r+3];if(o===0){e[t+0]=h,e[t+1]=l,e[t+2]=c,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=_,e[t+3]=v;return}if(u!==v||h!==d||l!==f||c!==_){let m=1-o;const p=h*d+l*f+c*_+u*v,b=p>=0?1:-1,A=1-p*p;if(A>Number.EPSILON){const B=Math.sqrt(A),R=Math.atan2(B,p*b);m=Math.sin(m*R)/B,o=Math.sin(o*R)/B}const T=o*b;if(h=h*m+d*T,l=l*m+f*T,c=c*m+_*T,u=u*m+v*T,m===1-o){const B=1/Math.sqrt(h*h+l*l+c*c+u*u);h*=B,l*=B,c*=B,u*=B}}e[t]=h,e[t+1]=l,e[t+2]=c,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,a,s,r){const o=i[a],h=i[a+1],l=i[a+2],c=i[a+3],u=s[r],d=s[r+1],f=s[r+2],_=s[r+3];return e[t]=o*_+c*u+h*f-l*d,e[t+1]=h*_+c*d+l*u-o*f,e[t+2]=l*_+c*f+o*d-h*u,e[t+3]=c*_-o*u-h*d-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,a){return this._x=e,this._y=t,this._z=i,this._w=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,a=e._y,s=e._z,r=e._order,o=Math.cos,h=Math.sin,l=o(i/2),c=o(a/2),u=o(s/2),d=h(i/2),f=h(a/2),_=h(s/2);switch(r){case"XYZ":this._x=d*c*u+l*f*_,this._y=l*f*u-d*c*_,this._z=l*c*_+d*f*u,this._w=l*c*u-d*f*_;break;case"YXZ":this._x=d*c*u+l*f*_,this._y=l*f*u-d*c*_,this._z=l*c*_-d*f*u,this._w=l*c*u+d*f*_;break;case"ZXY":this._x=d*c*u-l*f*_,this._y=l*f*u+d*c*_,this._z=l*c*_+d*f*u,this._w=l*c*u-d*f*_;break;case"ZYX":this._x=d*c*u-l*f*_,this._y=l*f*u+d*c*_,this._z=l*c*_-d*f*u,this._w=l*c*u+d*f*_;break;case"YZX":this._x=d*c*u+l*f*_,this._y=l*f*u+d*c*_,this._z=l*c*_-d*f*u,this._w=l*c*u-d*f*_;break;case"XZY":this._x=d*c*u-l*f*_,this._y=l*f*u-d*c*_,this._z=l*c*_+d*f*u,this._w=l*c*u+d*f*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,a=Math.sin(i);return this._x=e.x*a,this._y=e.y*a,this._z=e.z*a,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],a=t[4],s=t[8],r=t[1],o=t[5],h=t[9],l=t[2],c=t[6],u=t[10],d=i+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(c-h)*f,this._y=(s-l)*f,this._z=(r-a)*f}else if(i>o&&i>u){const f=2*Math.sqrt(1+i-o-u);this._w=(c-h)/f,this._x=.25*f,this._y=(a+r)/f,this._z=(s+l)/f}else if(o>u){const f=2*Math.sqrt(1+o-i-u);this._w=(s-l)/f,this._x=(a+r)/f,this._y=.25*f,this._z=(h+c)/f}else{const f=2*Math.sqrt(1+u-i-o);this._w=(r-a)/f,this._x=(s+l)/f,this._y=(h+c)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Pt(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const a=Math.min(1,t/i);return this.slerp(e,a),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,a=e._y,s=e._z,r=e._w,o=t._x,h=t._y,l=t._z,c=t._w;return this._x=i*c+r*o+a*l-s*h,this._y=a*c+r*h+s*o-i*l,this._z=s*c+r*l+i*h-a*o,this._w=r*c-i*o-a*h-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const i=this._x,a=this._y,s=this._z,r=this._w;let o=r*e._w+i*e._x+a*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=r,this._x=i,this._y=a,this._z=s,this;const h=1-o*o;if(h<=Number.EPSILON){const f=1-t;return this._w=f*r+t*this._w,this._x=f*i+t*this._x,this._y=f*a+t*this._y,this._z=f*s+t*this._z,this.normalize(),this}const l=Math.sqrt(h),c=Math.atan2(l,o),u=Math.sin((1-t)*c)/l,d=Math.sin(t*c)/l;return this._w=r*u+this._w*d,this._x=i*u+this._x*d,this._y=a*u+this._y*d,this._z=s*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),a=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(a*Math.sin(e),a*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class W{constructor(e=0,t=0,i=0){W.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Er.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Er.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,a=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*a,this.y=s[1]*t+s[4]*i+s[7]*a,this.z=s[2]*t+s[5]*i+s[8]*a,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,a=this.z,s=e.elements,r=1/(s[3]*t+s[7]*i+s[11]*a+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*a+s[12])*r,this.y=(s[1]*t+s[5]*i+s[9]*a+s[13])*r,this.z=(s[2]*t+s[6]*i+s[10]*a+s[14])*r,this}applyQuaternion(e){const t=this.x,i=this.y,a=this.z,s=e.x,r=e.y,o=e.z,h=e.w,l=2*(r*a-o*i),c=2*(o*t-s*a),u=2*(s*i-r*t);return this.x=t+h*l+r*u-o*c,this.y=i+h*c+o*l-s*u,this.z=a+h*u+s*c-r*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,a=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*a,this.y=s[1]*t+s[5]*i+s[9]*a,this.z=s[2]*t+s[6]*i+s[10]*a,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,a=e.y,s=e.z,r=t.x,o=t.y,h=t.z;return this.x=a*h-s*o,this.y=s*r-i*h,this.z=i*o-a*r,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Ps.copy(this).projectOnVector(e),this.sub(Ps)}reflect(e){return this.sub(Ps.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Pt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,a=this.z-e.z;return t*t+i*i+a*a}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const a=Math.sin(t)*e;return this.x=a*Math.sin(i),this.y=Math.cos(t)*e,this.z=a*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),a=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=a,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ps=new W,Er=new Fn;class On{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Ht.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Ht.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=Ht.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,Ht):Ht.fromBufferAttribute(s,r),Ht.applyMatrix4(e.matrixWorld),this.expandByPoint(Ht);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Gn.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Gn.copy(i.boundingBox)),Gn.applyMatrix4(e.matrixWorld),this.union(Gn)}const a=e.children;for(let s=0,r=a.length;s<r;s++)this.expandByObject(a[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ht),Ht.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(An),Vn.subVectors(this.max,An),Ki.subVectors(e.a,An),Zi.subVectors(e.b,An),ji.subVectors(e.c,An),gi.subVectors(Zi,Ki),_i.subVectors(ji,Zi),xi.subVectors(Ki,ji);let t=[0,-gi.z,gi.y,0,-_i.z,_i.y,0,-xi.z,xi.y,gi.z,0,-gi.x,_i.z,0,-_i.x,xi.z,0,-xi.x,-gi.y,gi.x,0,-_i.y,_i.x,0,-xi.y,xi.x,0];return!xs(t,Ki,Zi,ji,Vn)||(t=[1,0,0,0,1,0,0,0,1],!xs(t,Ki,Zi,ji,Vn))?!1:(Xn.crossVectors(gi,_i),t=[Xn.x,Xn.y,Xn.z],xs(t,Ki,Zi,ji,Vn))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ht).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ht).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ii[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ii[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ii[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ii[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ii[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ii[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ii[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ii[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ii),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const ii=[new W,new W,new W,new W,new W,new W,new W,new W],Ht=new W,Gn=new On,Ki=new W,Zi=new W,ji=new W,gi=new W,_i=new W,xi=new W,An=new W,Vn=new W,Xn=new W,Ri=new W;function xs(n,e,t,i,a){for(let s=0,r=n.length-3;s<=r;s+=3){Ri.fromArray(n,s);const o=a.x*Math.abs(Ri.x)+a.y*Math.abs(Ri.y)+a.z*Math.abs(Ri.z),h=e.dot(Ri),l=t.dot(Ri),c=i.dot(Ri);if(Math.max(-Math.max(h,l,c),Math.min(h,l,c))>o)return!1}return!0}const rh=new On,Pn=new W,Rs=new W;class ja{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):rh.setFromPoints(e).getCenter(i);let a=0;for(let s=0,r=e.length;s<r;s++)a=Math.max(a,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(a),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Pn.subVectors(e,this.center);const t=Pn.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),a=(i-this.radius)*.5;this.center.addScaledVector(Pn,a/i),this.radius+=a}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Rs.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Pn.copy(e.center).add(Rs)),this.expandByPoint(Pn.copy(e.center).sub(Rs))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const ni=new W,Cs=new W,qn=new W,vi=new W,Ls=new W,Yn=new W,Is=new W;class Uo{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ni)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=ni.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ni.copy(this.origin).addScaledVector(this.direction,t),ni.distanceToSquared(e))}distanceSqToSegment(e,t,i,a){Cs.copy(e).add(t).multiplyScalar(.5),qn.copy(t).sub(e).normalize(),vi.copy(this.origin).sub(Cs);const s=e.distanceTo(t)*.5,r=-this.direction.dot(qn),o=vi.dot(this.direction),h=-vi.dot(qn),l=vi.lengthSq(),c=Math.abs(1-r*r);let u,d,f,_;if(c>0)if(u=r*h-o,d=r*o-h,_=s*c,u>=0)if(d>=-_)if(d<=_){const v=1/c;u*=v,d*=v,f=u*(u+r*d+2*o)+d*(r*u+d+2*h)+l}else d=s,u=Math.max(0,-(r*d+o)),f=-u*u+d*(d+2*h)+l;else d=-s,u=Math.max(0,-(r*d+o)),f=-u*u+d*(d+2*h)+l;else d<=-_?(u=Math.max(0,-(-r*s+o)),d=u>0?-s:Math.min(Math.max(-s,-h),s),f=-u*u+d*(d+2*h)+l):d<=_?(u=0,d=Math.min(Math.max(-s,-h),s),f=d*(d+2*h)+l):(u=Math.max(0,-(r*s+o)),d=u>0?s:Math.min(Math.max(-s,-h),s),f=-u*u+d*(d+2*h)+l);else d=r>0?-s:s,u=Math.max(0,-(r*d+o)),f=-u*u+d*(d+2*h)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,u),a&&a.copy(Cs).addScaledVector(qn,d),f}intersectSphere(e,t){ni.subVectors(e.center,this.origin);const i=ni.dot(this.direction),a=ni.dot(ni)-i*i,s=e.radius*e.radius;if(a>s)return null;const r=Math.sqrt(s-a),o=i-r,h=i+r;return h<0?null:o<0?this.at(h,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,a,s,r,o,h;const l=1/this.direction.x,c=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(i=(e.min.x-d.x)*l,a=(e.max.x-d.x)*l):(i=(e.max.x-d.x)*l,a=(e.min.x-d.x)*l),c>=0?(s=(e.min.y-d.y)*c,r=(e.max.y-d.y)*c):(s=(e.max.y-d.y)*c,r=(e.min.y-d.y)*c),i>r||s>a||((s>i||isNaN(i))&&(i=s),(r<a||isNaN(a))&&(a=r),u>=0?(o=(e.min.z-d.z)*u,h=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,h=(e.min.z-d.z)*u),i>h||o>a)||((o>i||i!==i)&&(i=o),(h<a||a!==a)&&(a=h),a<0)?null:this.at(i>=0?i:a,t)}intersectsBox(e){return this.intersectBox(e,ni)!==null}intersectTriangle(e,t,i,a,s){Ls.subVectors(t,e),Yn.subVectors(i,e),Is.crossVectors(Ls,Yn);let r=this.direction.dot(Is),o;if(r>0){if(a)return null;o=1}else if(r<0)o=-1,r=-r;else return null;vi.subVectors(this.origin,e);const h=o*this.direction.dot(Yn.crossVectors(vi,Yn));if(h<0)return null;const l=o*this.direction.dot(Ls.cross(vi));if(l<0||h+l>r)return null;const c=-o*vi.dot(Is);return c<0?null:this.at(c/r,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class dt{constructor(e,t,i,a,s,r,o,h,l,c,u,d,f,_,v,m){dt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,a,s,r,o,h,l,c,u,d,f,_,v,m)}set(e,t,i,a,s,r,o,h,l,c,u,d,f,_,v,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=a,p[1]=s,p[5]=r,p[9]=o,p[13]=h,p[2]=l,p[6]=c,p[10]=u,p[14]=d,p[3]=f,p[7]=_,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new dt().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,i=e.elements,a=1/Ji.setFromMatrixColumn(e,0).length(),s=1/Ji.setFromMatrixColumn(e,1).length(),r=1/Ji.setFromMatrixColumn(e,2).length();return t[0]=i[0]*a,t[1]=i[1]*a,t[2]=i[2]*a,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*r,t[9]=i[9]*r,t[10]=i[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,a=e.y,s=e.z,r=Math.cos(i),o=Math.sin(i),h=Math.cos(a),l=Math.sin(a),c=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){const d=r*c,f=r*u,_=o*c,v=o*u;t[0]=h*c,t[4]=-h*u,t[8]=l,t[1]=f+_*l,t[5]=d-v*l,t[9]=-o*h,t[2]=v-d*l,t[6]=_+f*l,t[10]=r*h}else if(e.order==="YXZ"){const d=h*c,f=h*u,_=l*c,v=l*u;t[0]=d+v*o,t[4]=_*o-f,t[8]=r*l,t[1]=r*u,t[5]=r*c,t[9]=-o,t[2]=f*o-_,t[6]=v+d*o,t[10]=r*h}else if(e.order==="ZXY"){const d=h*c,f=h*u,_=l*c,v=l*u;t[0]=d-v*o,t[4]=-r*u,t[8]=_+f*o,t[1]=f+_*o,t[5]=r*c,t[9]=v-d*o,t[2]=-r*l,t[6]=o,t[10]=r*h}else if(e.order==="ZYX"){const d=r*c,f=r*u,_=o*c,v=o*u;t[0]=h*c,t[4]=_*l-f,t[8]=d*l+v,t[1]=h*u,t[5]=v*l+d,t[9]=f*l-_,t[2]=-l,t[6]=o*h,t[10]=r*h}else if(e.order==="YZX"){const d=r*h,f=r*l,_=o*h,v=o*l;t[0]=h*c,t[4]=v-d*u,t[8]=_*u+f,t[1]=u,t[5]=r*c,t[9]=-o*c,t[2]=-l*c,t[6]=f*u+_,t[10]=d-v*u}else if(e.order==="XZY"){const d=r*h,f=r*l,_=o*h,v=o*l;t[0]=h*c,t[4]=-u,t[8]=l*c,t[1]=d*u+v,t[5]=r*c,t[9]=f*u-_,t[2]=_*u-f,t[6]=o*c,t[10]=v*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(oh,e,lh)}lookAt(e,t,i){const a=this.elements;return Lt.subVectors(e,t),Lt.lengthSq()===0&&(Lt.z=1),Lt.normalize(),yi.crossVectors(i,Lt),yi.lengthSq()===0&&(Math.abs(i.z)===1?Lt.x+=1e-4:Lt.z+=1e-4,Lt.normalize(),yi.crossVectors(i,Lt)),yi.normalize(),$n.crossVectors(Lt,yi),a[0]=yi.x,a[4]=$n.x,a[8]=Lt.x,a[1]=yi.y,a[5]=$n.y,a[9]=Lt.y,a[2]=yi.z,a[6]=$n.z,a[10]=Lt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,a=t.elements,s=this.elements,r=i[0],o=i[4],h=i[8],l=i[12],c=i[1],u=i[5],d=i[9],f=i[13],_=i[2],v=i[6],m=i[10],p=i[14],b=i[3],A=i[7],T=i[11],B=i[15],R=a[0],C=a[4],N=a[8],E=a[12],M=a[1],x=a[5],X=a[9],O=a[13],j=a[2],Q=a[6],q=a[10],ee=a[14],G=a[3],he=a[7],ge=a[11],Ae=a[15];return s[0]=r*R+o*M+h*j+l*G,s[4]=r*C+o*x+h*Q+l*he,s[8]=r*N+o*X+h*q+l*ge,s[12]=r*E+o*O+h*ee+l*Ae,s[1]=c*R+u*M+d*j+f*G,s[5]=c*C+u*x+d*Q+f*he,s[9]=c*N+u*X+d*q+f*ge,s[13]=c*E+u*O+d*ee+f*Ae,s[2]=_*R+v*M+m*j+p*G,s[6]=_*C+v*x+m*Q+p*he,s[10]=_*N+v*X+m*q+p*ge,s[14]=_*E+v*O+m*ee+p*Ae,s[3]=b*R+A*M+T*j+B*G,s[7]=b*C+A*x+T*Q+B*he,s[11]=b*N+A*X+T*q+B*ge,s[15]=b*E+A*O+T*ee+B*Ae,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],a=e[8],s=e[12],r=e[1],o=e[5],h=e[9],l=e[13],c=e[2],u=e[6],d=e[10],f=e[14],_=e[3],v=e[7],m=e[11],p=e[15];return _*(+s*h*u-a*l*u-s*o*d+i*l*d+a*o*f-i*h*f)+v*(+t*h*f-t*l*d+s*r*d-a*r*f+a*l*c-s*h*c)+m*(+t*l*u-t*o*f-s*r*u+i*r*f+s*o*c-i*l*c)+p*(-a*o*c-t*h*u+t*o*d+a*r*u-i*r*d+i*h*c)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const a=this.elements;return e.isVector3?(a[12]=e.x,a[13]=e.y,a[14]=e.z):(a[12]=e,a[13]=t,a[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],h=e[6],l=e[7],c=e[8],u=e[9],d=e[10],f=e[11],_=e[12],v=e[13],m=e[14],p=e[15],b=u*m*l-v*d*l+v*h*f-o*m*f-u*h*p+o*d*p,A=_*d*l-c*m*l-_*h*f+r*m*f+c*h*p-r*d*p,T=c*v*l-_*u*l+_*o*f-r*v*f-c*o*p+r*u*p,B=_*u*h-c*v*h-_*o*d+r*v*d+c*o*m-r*u*m,R=t*b+i*A+a*T+s*B;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const C=1/R;return e[0]=b*C,e[1]=(v*d*s-u*m*s-v*a*f+i*m*f+u*a*p-i*d*p)*C,e[2]=(o*m*s-v*h*s+v*a*l-i*m*l-o*a*p+i*h*p)*C,e[3]=(u*h*s-o*d*s-u*a*l+i*d*l+o*a*f-i*h*f)*C,e[4]=A*C,e[5]=(c*m*s-_*d*s+_*a*f-t*m*f-c*a*p+t*d*p)*C,e[6]=(_*h*s-r*m*s-_*a*l+t*m*l+r*a*p-t*h*p)*C,e[7]=(r*d*s-c*h*s+c*a*l-t*d*l-r*a*f+t*h*f)*C,e[8]=T*C,e[9]=(_*u*s-c*v*s-_*i*f+t*v*f+c*i*p-t*u*p)*C,e[10]=(r*v*s-_*o*s+_*i*l-t*v*l-r*i*p+t*o*p)*C,e[11]=(c*o*s-r*u*s-c*i*l+t*u*l+r*i*f-t*o*f)*C,e[12]=B*C,e[13]=(c*v*a-_*u*a+_*i*d-t*v*d-c*i*m+t*u*m)*C,e[14]=(_*o*a-r*v*a-_*i*h+t*v*h+r*i*m-t*o*m)*C,e[15]=(r*u*a-c*o*a+c*i*h-t*u*h-r*i*d+t*o*d)*C,this}scale(e){const t=this.elements,i=e.x,a=e.y,s=e.z;return t[0]*=i,t[4]*=a,t[8]*=s,t[1]*=i,t[5]*=a,t[9]*=s,t[2]*=i,t[6]*=a,t[10]*=s,t[3]*=i,t[7]*=a,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],a=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,a))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),a=Math.sin(t),s=1-i,r=e.x,o=e.y,h=e.z,l=s*r,c=s*o;return this.set(l*r+i,l*o-a*h,l*h+a*o,0,l*o+a*h,c*o+i,c*h-a*r,0,l*h-a*o,c*h+a*r,s*h*h+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,a,s,r){return this.set(1,i,s,0,e,1,r,0,t,a,1,0,0,0,0,1),this}compose(e,t,i){const a=this.elements,s=t._x,r=t._y,o=t._z,h=t._w,l=s+s,c=r+r,u=o+o,d=s*l,f=s*c,_=s*u,v=r*c,m=r*u,p=o*u,b=h*l,A=h*c,T=h*u,B=i.x,R=i.y,C=i.z;return a[0]=(1-(v+p))*B,a[1]=(f+T)*B,a[2]=(_-A)*B,a[3]=0,a[4]=(f-T)*R,a[5]=(1-(d+p))*R,a[6]=(m+b)*R,a[7]=0,a[8]=(_+A)*C,a[9]=(m-b)*C,a[10]=(1-(d+v))*C,a[11]=0,a[12]=e.x,a[13]=e.y,a[14]=e.z,a[15]=1,this}decompose(e,t,i){const a=this.elements;let s=Ji.set(a[0],a[1],a[2]).length();const r=Ji.set(a[4],a[5],a[6]).length(),o=Ji.set(a[8],a[9],a[10]).length();this.determinant()<0&&(s=-s),e.x=a[12],e.y=a[13],e.z=a[14],Wt.copy(this);const l=1/s,c=1/r,u=1/o;return Wt.elements[0]*=l,Wt.elements[1]*=l,Wt.elements[2]*=l,Wt.elements[4]*=c,Wt.elements[5]*=c,Wt.elements[6]*=c,Wt.elements[8]*=u,Wt.elements[9]*=u,Wt.elements[10]*=u,t.setFromRotationMatrix(Wt),i.x=s,i.y=r,i.z=o,this}makePerspective(e,t,i,a,s,r,o=ci){const h=this.elements,l=2*s/(t-e),c=2*s/(i-a),u=(t+e)/(t-e),d=(i+a)/(i-a);let f,_;if(o===ci)f=-(r+s)/(r-s),_=-2*r*s/(r-s);else if(o===ms)f=-r/(r-s),_=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return h[0]=l,h[4]=0,h[8]=u,h[12]=0,h[1]=0,h[5]=c,h[9]=d,h[13]=0,h[2]=0,h[6]=0,h[10]=f,h[14]=_,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(e,t,i,a,s,r,o=ci){const h=this.elements,l=1/(t-e),c=1/(i-a),u=1/(r-s),d=(t+e)*l,f=(i+a)*c;let _,v;if(o===ci)_=(r+s)*u,v=-2*u;else if(o===ms)_=s*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return h[0]=2*l,h[4]=0,h[8]=0,h[12]=-d,h[1]=0,h[5]=2*c,h[9]=0,h[13]=-f,h[2]=0,h[6]=0,h[10]=v,h[14]=-_,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let a=0;a<16;a++)if(t[a]!==i[a])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const Ji=new W,Wt=new dt,oh=new W(0,0,0),lh=new W(1,1,1),yi=new W,$n=new W,Lt=new W,wr=new dt,Ar=new Fn;class fi{constructor(e=0,t=0,i=0,a=fi.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=a}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,a=this._order){return this._x=e,this._y=t,this._z=i,this._order=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const a=e.elements,s=a[0],r=a[4],o=a[8],h=a[1],l=a[5],c=a[9],u=a[2],d=a[6],f=a[10];switch(t){case"XYZ":this._y=Math.asin(Pt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-c,f),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Pt(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(h,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Pt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(h,s));break;case"ZYX":this._y=Math.asin(-Pt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(h,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(Pt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-c,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Pt(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-c,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return wr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(wr,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ar.setFromEuler(this),this.setFromQuaternion(Ar,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}fi.DEFAULT_ORDER="XYZ";class Ja{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let hh=0;const Pr=new W,Qi=new Fn,si=new dt,Kn=new W,xn=new W,ch=new W,dh=new Fn,xr=new W(1,0,0),Rr=new W(0,1,0),Cr=new W(0,0,1),Lr={type:"added"},uh={type:"removed"},en={type:"childadded",child:null},Ds={type:"childremoved",child:null};class kt extends Sn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:hh++}),this.uuid=Nn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=kt.DEFAULT_UP.clone();const e=new W,t=new fi,i=new Fn,a=new W(1,1,1);function s(){i.setFromEuler(t,!1)}function r(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:a},modelViewMatrix:{value:new dt},normalMatrix:{value:new Oe}}),this.matrix=new dt,this.matrixWorld=new dt,this.matrixAutoUpdate=kt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=kt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ja,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.multiply(Qi),this}rotateOnWorldAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.premultiply(Qi),this}rotateX(e){return this.rotateOnAxis(xr,e)}rotateY(e){return this.rotateOnAxis(Rr,e)}rotateZ(e){return this.rotateOnAxis(Cr,e)}translateOnAxis(e,t){return Pr.copy(e).applyQuaternion(this.quaternion),this.position.add(Pr.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(xr,e)}translateY(e){return this.translateOnAxis(Rr,e)}translateZ(e){return this.translateOnAxis(Cr,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(si.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Kn.copy(e):Kn.set(e,t,i);const a=this.parent;this.updateWorldMatrix(!0,!1),xn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?si.lookAt(xn,Kn,this.up):si.lookAt(Kn,xn,this.up),this.quaternion.setFromRotationMatrix(si),a&&(si.extractRotation(a.matrixWorld),Qi.setFromRotationMatrix(si),this.quaternion.premultiply(Qi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Lr),en.child=e,this.dispatchEvent(en),en.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(uh),Ds.child=e,this.dispatchEvent(Ds),Ds.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),si.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),si.multiply(e.parent.matrixWorld)),e.applyMatrix4(si),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Lr),en.child=e,this.dispatchEvent(en),en.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,a=this.children.length;i<a;i++){const r=this.children[i].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const a=this.children;for(let s=0,r=a.length;s<r;s++)a[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xn,e,ch),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xn,dh,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){const i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const a=this.children;for(let s=0,r=a.length;s<r;s++)a[s].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const a={};a.uuid=this.uuid,a.type=this.type,this.name!==""&&(a.name=this.name),this.castShadow===!0&&(a.castShadow=!0),this.receiveShadow===!0&&(a.receiveShadow=!0),this.visible===!1&&(a.visible=!1),this.frustumCulled===!1&&(a.frustumCulled=!1),this.renderOrder!==0&&(a.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(a.userData=this.userData),a.layers=this.layers.mask,a.matrix=this.matrix.toArray(),a.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(a.matrixAutoUpdate=!1),this.isInstancedMesh&&(a.type="InstancedMesh",a.count=this.count,a.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(a.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(a.type="BatchedMesh",a.perObjectFrustumCulled=this.perObjectFrustumCulled,a.sortObjects=this.sortObjects,a.drawRanges=this._drawRanges,a.reservedRanges=this._reservedRanges,a.visibility=this._visibility,a.active=this._active,a.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),a.maxInstanceCount=this._maxInstanceCount,a.maxVertexCount=this._maxVertexCount,a.maxIndexCount=this._maxIndexCount,a.geometryInitialized=this._geometryInitialized,a.geometryCount=this._geometryCount,a.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(a.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(a.boundingSphere={center:a.boundingSphere.center.toArray(),radius:a.boundingSphere.radius}),this.boundingBox!==null&&(a.boundingBox={min:a.boundingBox.min.toArray(),max:a.boundingBox.max.toArray()}));function s(o,h){return o[h.uuid]===void 0&&(o[h.uuid]=h.toJSON(e)),h.uuid}if(this.isScene)this.background&&(this.background.isColor?a.background=this.background.toJSON():this.background.isTexture&&(a.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(a.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){a.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const h=o.shapes;if(Array.isArray(h))for(let l=0,c=h.length;l<c;l++){const u=h[l];s(e.shapes,u)}else s(e.shapes,h)}}if(this.isSkinnedMesh&&(a.bindMode=this.bindMode,a.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),a.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let h=0,l=this.material.length;h<l;h++)o.push(s(e.materials,this.material[h]));a.material=o}else a.material=s(e.materials,this.material);if(this.children.length>0){a.children=[];for(let o=0;o<this.children.length;o++)a.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){a.animations=[];for(let o=0;o<this.animations.length;o++){const h=this.animations[o];a.animations.push(s(e.animations,h))}}if(t){const o=r(e.geometries),h=r(e.materials),l=r(e.textures),c=r(e.images),u=r(e.shapes),d=r(e.skeletons),f=r(e.animations),_=r(e.nodes);o.length>0&&(i.geometries=o),h.length>0&&(i.materials=h),l.length>0&&(i.textures=l),c.length>0&&(i.images=c),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),_.length>0&&(i.nodes=_)}return i.object=a,i;function r(o){const h=[];for(const l in o){const c=o[l];delete c.metadata,h.push(c)}return h}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const a=e.children[i];this.add(a.clone())}return this}}kt.DEFAULT_UP=new W(0,1,0);kt.DEFAULT_MATRIX_AUTO_UPDATE=!0;kt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Gt=new W,ai=new W,ks=new W,ri=new W,tn=new W,nn=new W,Ir=new W,Us=new W,Ns=new W,Fs=new W,Os=new ct,Bs=new ct,zs=new ct;class Xt{constructor(e=new W,t=new W,i=new W){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,a){a.subVectors(i,t),Gt.subVectors(e,t),a.cross(Gt);const s=a.lengthSq();return s>0?a.multiplyScalar(1/Math.sqrt(s)):a.set(0,0,0)}static getBarycoord(e,t,i,a,s){Gt.subVectors(a,t),ai.subVectors(i,t),ks.subVectors(e,t);const r=Gt.dot(Gt),o=Gt.dot(ai),h=Gt.dot(ks),l=ai.dot(ai),c=ai.dot(ks),u=r*l-o*o;if(u===0)return s.set(0,0,0),null;const d=1/u,f=(l*h-o*c)*d,_=(r*c-o*h)*d;return s.set(1-f-_,_,f)}static containsPoint(e,t,i,a){return this.getBarycoord(e,t,i,a,ri)===null?!1:ri.x>=0&&ri.y>=0&&ri.x+ri.y<=1}static getInterpolation(e,t,i,a,s,r,o,h){return this.getBarycoord(e,t,i,a,ri)===null?(h.x=0,h.y=0,"z"in h&&(h.z=0),"w"in h&&(h.w=0),null):(h.setScalar(0),h.addScaledVector(s,ri.x),h.addScaledVector(r,ri.y),h.addScaledVector(o,ri.z),h)}static getInterpolatedAttribute(e,t,i,a,s,r){return Os.setScalar(0),Bs.setScalar(0),zs.setScalar(0),Os.fromBufferAttribute(e,t),Bs.fromBufferAttribute(e,i),zs.fromBufferAttribute(e,a),r.setScalar(0),r.addScaledVector(Os,s.x),r.addScaledVector(Bs,s.y),r.addScaledVector(zs,s.z),r}static isFrontFacing(e,t,i,a){return Gt.subVectors(i,t),ai.subVectors(e,t),Gt.cross(ai).dot(a)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,a){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[a]),this}setFromAttributeAndIndices(e,t,i,a){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,a),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Gt.subVectors(this.c,this.b),ai.subVectors(this.a,this.b),Gt.cross(ai).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Xt.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Xt.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,a,s){return Xt.getInterpolation(e,this.a,this.b,this.c,t,i,a,s)}containsPoint(e){return Xt.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Xt.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,a=this.b,s=this.c;let r,o;tn.subVectors(a,i),nn.subVectors(s,i),Us.subVectors(e,i);const h=tn.dot(Us),l=nn.dot(Us);if(h<=0&&l<=0)return t.copy(i);Ns.subVectors(e,a);const c=tn.dot(Ns),u=nn.dot(Ns);if(c>=0&&u<=c)return t.copy(a);const d=h*u-c*l;if(d<=0&&h>=0&&c<=0)return r=h/(h-c),t.copy(i).addScaledVector(tn,r);Fs.subVectors(e,s);const f=tn.dot(Fs),_=nn.dot(Fs);if(_>=0&&f<=_)return t.copy(s);const v=f*l-h*_;if(v<=0&&l>=0&&_<=0)return o=l/(l-_),t.copy(i).addScaledVector(nn,o);const m=c*_-f*u;if(m<=0&&u-c>=0&&f-_>=0)return Ir.subVectors(s,a),o=(u-c)/(u-c+(f-_)),t.copy(a).addScaledVector(Ir,o);const p=1/(m+v+d);return r=v*p,o=d*p,t.copy(i).addScaledVector(tn,r).addScaledVector(nn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const No={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Si={h:0,s:0,l:0},Zn={h:0,s:0,l:0};function Hs(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class tt{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const a=e;a&&a.isColor?this.copy(a):typeof a=="number"?this.setHex(a):typeof a=="string"&&this.setStyle(a)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=St){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,qe.toWorkingColorSpace(this,t),this}setRGB(e,t,i,a=qe.workingColorSpace){return this.r=e,this.g=t,this.b=i,qe.toWorkingColorSpace(this,a),this}setHSL(e,t,i,a=qe.workingColorSpace){if(e=Zl(e,1),t=Pt(t,0,1),i=Pt(i,0,1),t===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+t):i+t-i*t,r=2*i-s;this.r=Hs(r,s,e+1/3),this.g=Hs(r,s,e),this.b=Hs(r,s,e-1/3)}return qe.toWorkingColorSpace(this,a),this}setStyle(e,t=St){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let a;if(a=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const r=a[1],o=a[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(a=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=a[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=St){const i=No[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=di(e.r),this.g=di(e.g),this.b=di(e.b),this}copyLinearToSRGB(e){return this.r=dn(e.r),this.g=dn(e.g),this.b=dn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=St){return qe.fromWorkingColorSpace(yt.copy(this),e),Math.round(Pt(yt.r*255,0,255))*65536+Math.round(Pt(yt.g*255,0,255))*256+Math.round(Pt(yt.b*255,0,255))}getHexString(e=St){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=qe.workingColorSpace){qe.fromWorkingColorSpace(yt.copy(this),t);const i=yt.r,a=yt.g,s=yt.b,r=Math.max(i,a,s),o=Math.min(i,a,s);let h,l;const c=(o+r)/2;if(o===r)h=0,l=0;else{const u=r-o;switch(l=c<=.5?u/(r+o):u/(2-r-o),r){case i:h=(a-s)/u+(a<s?6:0);break;case a:h=(s-i)/u+2;break;case s:h=(i-a)/u+4;break}h/=6}return e.h=h,e.s=l,e.l=c,e}getRGB(e,t=qe.workingColorSpace){return qe.fromWorkingColorSpace(yt.copy(this),t),e.r=yt.r,e.g=yt.g,e.b=yt.b,e}getStyle(e=St){qe.fromWorkingColorSpace(yt.copy(this),e);const t=yt.r,i=yt.g,a=yt.b;return e!==St?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${a.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(a*255)})`}offsetHSL(e,t,i){return this.getHSL(Si),this.setHSL(Si.h+e,Si.s+t,Si.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Si),e.getHSL(Zn);const i=Es(Si.h,Zn.h,t),a=Es(Si.s,Zn.s,t),s=Es(Si.l,Zn.l,t);return this.setHSL(i,a,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,a=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*a,this.g=s[1]*t+s[4]*i+s[7]*a,this.b=s[2]*t+s[5]*i+s[8]*a,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const yt=new tt;tt.NAMES=No;let fh=0;class ys extends Sn{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:fh++}),this.uuid=Nn(),this.name="",this.blending=Hi,this.side=wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ia,this.blendDst=na,this.blendEquation=Ni,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new tt(0,0,0),this.blendAlpha=0,this.depthFunc=un,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=mr,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Yi,this.stencilZFail=Yi,this.stencilZPass=Yi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const a=this[t];if(a===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}a&&a.isColor?a.set(i):a&&a.isVector3&&i&&i.isVector3?a.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Hi&&(i.blending=this.blending),this.side!==wi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==ia&&(i.blendSrc=this.blendSrc),this.blendDst!==na&&(i.blendDst=this.blendDst),this.blendEquation!==Ni&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==un&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==mr&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Yi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Yi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Yi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function a(s){const r=[];for(const o in s){const h=s[o];delete h.metadata,r.push(h)}return r}if(t){const s=a(e.textures),r=a(e.images);s.length>0&&(i.textures=s),r.length>0&&(i.images=r)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const a=t.length;i=new Array(a);for(let s=0;s!==a;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class jt extends ys{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new tt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fi,this.combine=yo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const ut=new W,jn=new it;class Jt{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=gr,this.updateRanges=[],this.gpuType=hi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let a=0,s=this.itemSize;a<s;a++)this.array[e+a]=t.array[i+a];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)jn.fromBufferAttribute(this,t),jn.applyMatrix3(e),this.setXY(t,jn.x,jn.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)ut.fromBufferAttribute(this,t),ut.applyMatrix3(e),this.setXYZ(t,ut.x,ut.y,ut.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)ut.fromBufferAttribute(this,t),ut.applyMatrix4(e),this.setXYZ(t,ut.x,ut.y,ut.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)ut.fromBufferAttribute(this,t),ut.applyNormalMatrix(e),this.setXYZ(t,ut.x,ut.y,ut.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)ut.fromBufferAttribute(this,t),ut.transformDirection(e),this.setXYZ(t,ut.x,ut.y,ut.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=wn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=At(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=wn(t,this.array)),t}setX(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=wn(t,this.array)),t}setY(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=wn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=wn(t,this.array)),t}setW(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=At(t,this.array),i=At(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,a){return e*=this.itemSize,this.normalized&&(t=At(t,this.array),i=At(i,this.array),a=At(a,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=a,this}setXYZW(e,t,i,a,s){return e*=this.itemSize,this.normalized&&(t=At(t,this.array),i=At(i,this.array),a=At(a,this.array),s=At(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=a,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==gr&&(e.usage=this.usage),e}}class Fo extends Jt{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Oo extends Jt{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class Wi extends Jt{constructor(e,t,i){super(new Float32Array(e),t,i)}}let ph=0;const Nt=new dt,Ws=new kt,sn=new W,It=new On,Rn=new On,mt=new W;class Xi extends Sn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ph++}),this.uuid=Nn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Io(e)?Oo:Fo)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Oe().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}const a=this.attributes.tangent;return a!==void 0&&(a.transformDirection(e),a.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Nt.makeRotationFromQuaternion(e),this.applyMatrix4(Nt),this}rotateX(e){return Nt.makeRotationX(e),this.applyMatrix4(Nt),this}rotateY(e){return Nt.makeRotationY(e),this.applyMatrix4(Nt),this}rotateZ(e){return Nt.makeRotationZ(e),this.applyMatrix4(Nt),this}translate(e,t,i){return Nt.makeTranslation(e,t,i),this.applyMatrix4(Nt),this}scale(e,t,i){return Nt.makeScale(e,t,i),this.applyMatrix4(Nt),this}lookAt(e){return Ws.lookAt(e),Ws.updateMatrix(),this.applyMatrix4(Ws.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(sn).negate(),this.translate(sn.x,sn.y,sn.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let a=0,s=e.length;a<s;a++){const r=e[a];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Wi(i,3))}else{for(let i=0,a=t.count;i<a;i++){const s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new On);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,a=t.length;i<a;i++){const s=t[i];It.setFromBufferAttribute(s),this.morphTargetsRelative?(mt.addVectors(this.boundingBox.min,It.min),this.boundingBox.expandByPoint(mt),mt.addVectors(this.boundingBox.max,It.max),this.boundingBox.expandByPoint(mt)):(this.boundingBox.expandByPoint(It.min),this.boundingBox.expandByPoint(It.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ja);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new W,1/0);return}if(e){const i=this.boundingSphere.center;if(It.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){const o=t[s];Rn.setFromBufferAttribute(o),this.morphTargetsRelative?(mt.addVectors(It.min,Rn.min),It.expandByPoint(mt),mt.addVectors(It.max,Rn.max),It.expandByPoint(mt)):(It.expandByPoint(Rn.min),It.expandByPoint(Rn.max))}It.getCenter(i);let a=0;for(let s=0,r=e.count;s<r;s++)mt.fromBufferAttribute(e,s),a=Math.max(a,i.distanceToSquared(mt));if(t)for(let s=0,r=t.length;s<r;s++){const o=t[s],h=this.morphTargetsRelative;for(let l=0,c=o.count;l<c;l++)mt.fromBufferAttribute(o,l),h&&(sn.fromBufferAttribute(e,l),mt.add(sn)),a=Math.max(a,i.distanceToSquared(mt))}this.boundingSphere.radius=Math.sqrt(a),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,a=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Jt(new Float32Array(4*i.count),4));const r=this.getAttribute("tangent"),o=[],h=[];for(let N=0;N<i.count;N++)o[N]=new W,h[N]=new W;const l=new W,c=new W,u=new W,d=new it,f=new it,_=new it,v=new W,m=new W;function p(N,E,M){l.fromBufferAttribute(i,N),c.fromBufferAttribute(i,E),u.fromBufferAttribute(i,M),d.fromBufferAttribute(s,N),f.fromBufferAttribute(s,E),_.fromBufferAttribute(s,M),c.sub(l),u.sub(l),f.sub(d),_.sub(d);const x=1/(f.x*_.y-_.x*f.y);isFinite(x)&&(v.copy(c).multiplyScalar(_.y).addScaledVector(u,-f.y).multiplyScalar(x),m.copy(u).multiplyScalar(f.x).addScaledVector(c,-_.x).multiplyScalar(x),o[N].add(v),o[E].add(v),o[M].add(v),h[N].add(m),h[E].add(m),h[M].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let N=0,E=b.length;N<E;++N){const M=b[N],x=M.start,X=M.count;for(let O=x,j=x+X;O<j;O+=3)p(e.getX(O+0),e.getX(O+1),e.getX(O+2))}const A=new W,T=new W,B=new W,R=new W;function C(N){B.fromBufferAttribute(a,N),R.copy(B);const E=o[N];A.copy(E),A.sub(B.multiplyScalar(B.dot(E))).normalize(),T.crossVectors(R,E);const x=T.dot(h[N])<0?-1:1;r.setXYZW(N,A.x,A.y,A.z,x)}for(let N=0,E=b.length;N<E;++N){const M=b[N],x=M.start,X=M.count;for(let O=x,j=x+X;O<j;O+=3)C(e.getX(O+0)),C(e.getX(O+1)),C(e.getX(O+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Jt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const a=new W,s=new W,r=new W,o=new W,h=new W,l=new W,c=new W,u=new W;if(e)for(let d=0,f=e.count;d<f;d+=3){const _=e.getX(d+0),v=e.getX(d+1),m=e.getX(d+2);a.fromBufferAttribute(t,_),s.fromBufferAttribute(t,v),r.fromBufferAttribute(t,m),c.subVectors(r,s),u.subVectors(a,s),c.cross(u),o.fromBufferAttribute(i,_),h.fromBufferAttribute(i,v),l.fromBufferAttribute(i,m),o.add(c),h.add(c),l.add(c),i.setXYZ(_,o.x,o.y,o.z),i.setXYZ(v,h.x,h.y,h.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=t.count;d<f;d+=3)a.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),r.fromBufferAttribute(t,d+2),c.subVectors(r,s),u.subVectors(a,s),c.cross(u),i.setXYZ(d+0,c.x,c.y,c.z),i.setXYZ(d+1,c.x,c.y,c.z),i.setXYZ(d+2,c.x,c.y,c.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)mt.fromBufferAttribute(e,t),mt.normalize(),e.setXYZ(t,mt.x,mt.y,mt.z)}toNonIndexed(){function e(o,h){const l=o.array,c=o.itemSize,u=o.normalized,d=new l.constructor(h.length*c);let f=0,_=0;for(let v=0,m=h.length;v<m;v++){o.isInterleavedBufferAttribute?f=h[v]*o.data.stride+o.offset:f=h[v]*c;for(let p=0;p<c;p++)d[_++]=l[f++]}return new Jt(d,c,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Xi,i=this.index.array,a=this.attributes;for(const o in a){const h=a[o],l=e(h,i);t.setAttribute(o,l)}const s=this.morphAttributes;for(const o in s){const h=[],l=s[o];for(let c=0,u=l.length;c<u;c++){const d=l[c],f=e(d,i);h.push(f)}t.morphAttributes[o]=h}t.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,h=r.length;o<h;o++){const l=r[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const h=this.parameters;for(const l in h)h[l]!==void 0&&(e[l]=h[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const h in i){const l=i[h];e.data.attributes[h]=l.toJSON(e.data)}const a={};let s=!1;for(const h in this.morphAttributes){const l=this.morphAttributes[h],c=[];for(let u=0,d=l.length;u<d;u++){const f=l[u];c.push(f.toJSON(e.data))}c.length>0&&(a[h]=c,s=!0)}s&&(e.data.morphAttributes=a,e.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone(t));const a=e.attributes;for(const l in a){const c=a[l];this.setAttribute(l,c.clone(t))}const s=e.morphAttributes;for(const l in s){const c=[],u=s[l];for(let d=0,f=u.length;d<f;d++)c.push(u[d].clone(t));this.morphAttributes[l]=c}this.morphTargetsRelative=e.morphTargetsRelative;const r=e.groups;for(let l=0,c=r.length;l<c;l++){const u=r[l];this.addGroup(u.start,u.count,u.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const h=e.boundingSphere;return h!==null&&(this.boundingSphere=h.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Dr=new dt,Ci=new Uo,Jn=new ja,kr=new W,Qn=new W,es=new W,ts=new W,Gs=new W,is=new W,Ur=new W,ns=new W;class gt extends kt{constructor(e=new Xi,t=new jt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const a=t[i[0]];if(a!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=a.length;s<r;s++){const o=a[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const i=this.geometry,a=i.attributes.position,s=i.morphAttributes.position,r=i.morphTargetsRelative;t.fromBufferAttribute(a,e);const o=this.morphTargetInfluences;if(s&&o){is.set(0,0,0);for(let h=0,l=s.length;h<l;h++){const c=o[h],u=s[h];c!==0&&(Gs.fromBufferAttribute(u,e),r?is.addScaledVector(Gs,c):is.addScaledVector(Gs.sub(t),c))}t.add(is)}return t}raycast(e,t){const i=this.geometry,a=this.material,s=this.matrixWorld;a!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Jn.copy(i.boundingSphere),Jn.applyMatrix4(s),Ci.copy(e.ray).recast(e.near),!(Jn.containsPoint(Ci.origin)===!1&&(Ci.intersectSphere(Jn,kr)===null||Ci.origin.distanceToSquared(kr)>(e.far-e.near)**2))&&(Dr.copy(s).invert(),Ci.copy(e.ray).applyMatrix4(Dr),!(i.boundingBox!==null&&Ci.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ci)))}_computeIntersections(e,t,i){let a;const s=this.geometry,r=this.material,o=s.index,h=s.attributes.position,l=s.attributes.uv,c=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(r))for(let _=0,v=d.length;_<v;_++){const m=d[_],p=r[m.materialIndex],b=Math.max(m.start,f.start),A=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let T=b,B=A;T<B;T+=3){const R=o.getX(T),C=o.getX(T+1),N=o.getX(T+2);a=ss(this,p,e,i,l,c,u,R,C,N),a&&(a.faceIndex=Math.floor(T/3),a.face.materialIndex=m.materialIndex,t.push(a))}}else{const _=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let m=_,p=v;m<p;m+=3){const b=o.getX(m),A=o.getX(m+1),T=o.getX(m+2);a=ss(this,r,e,i,l,c,u,b,A,T),a&&(a.faceIndex=Math.floor(m/3),t.push(a))}}else if(h!==void 0)if(Array.isArray(r))for(let _=0,v=d.length;_<v;_++){const m=d[_],p=r[m.materialIndex],b=Math.max(m.start,f.start),A=Math.min(h.count,Math.min(m.start+m.count,f.start+f.count));for(let T=b,B=A;T<B;T+=3){const R=T,C=T+1,N=T+2;a=ss(this,p,e,i,l,c,u,R,C,N),a&&(a.faceIndex=Math.floor(T/3),a.face.materialIndex=m.materialIndex,t.push(a))}}else{const _=Math.max(0,f.start),v=Math.min(h.count,f.start+f.count);for(let m=_,p=v;m<p;m+=3){const b=m,A=m+1,T=m+2;a=ss(this,r,e,i,l,c,u,b,A,T),a&&(a.faceIndex=Math.floor(m/3),t.push(a))}}}}function mh(n,e,t,i,a,s,r,o){let h;if(e.side===xt?h=i.intersectTriangle(r,s,a,!0,o):h=i.intersectTriangle(a,s,r,e.side===wi,o),h===null)return null;ns.copy(o),ns.applyMatrix4(n.matrixWorld);const l=t.ray.origin.distanceTo(ns);return l<t.near||l>t.far?null:{distance:l,point:ns.clone(),object:n}}function ss(n,e,t,i,a,s,r,o,h,l){n.getVertexPosition(o,Qn),n.getVertexPosition(h,es),n.getVertexPosition(l,ts);const c=mh(n,e,t,i,Qn,es,ts,Ur);if(c){const u=new W;Xt.getBarycoord(Ur,Qn,es,ts,u),a&&(c.uv=Xt.getInterpolatedAttribute(a,o,h,l,u,new it)),s&&(c.uv1=Xt.getInterpolatedAttribute(s,o,h,l,u,new it)),r&&(c.normal=Xt.getInterpolatedAttribute(r,o,h,l,u,new W),c.normal.dot(i.direction)>0&&c.normal.multiplyScalar(-1));const d={a:o,b:h,c:l,normal:new W,materialIndex:0};Xt.getNormal(Qn,es,ts,d.normal),c.face=d,c.barycoord=u}return c}class Bn extends Xi{constructor(e=1,t=1,i=1,a=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:a,heightSegments:s,depthSegments:r};const o=this;a=Math.floor(a),s=Math.floor(s),r=Math.floor(r);const h=[],l=[],c=[],u=[];let d=0,f=0;_("z","y","x",-1,-1,i,t,e,r,s,0),_("z","y","x",1,-1,i,t,-e,r,s,1),_("x","z","y",1,1,e,i,t,a,r,2),_("x","z","y",1,-1,e,i,-t,a,r,3),_("x","y","z",1,-1,e,t,i,a,s,4),_("x","y","z",-1,-1,e,t,-i,a,s,5),this.setIndex(h),this.setAttribute("position",new Wi(l,3)),this.setAttribute("normal",new Wi(c,3)),this.setAttribute("uv",new Wi(u,2));function _(v,m,p,b,A,T,B,R,C,N,E){const M=T/C,x=B/N,X=T/2,O=B/2,j=R/2,Q=C+1,q=N+1;let ee=0,G=0;const he=new W;for(let ge=0;ge<q;ge++){const Ae=ge*x-O;for(let P=0;P<Q;P++){const le=P*M-X;he[v]=le*b,he[m]=Ae*A,he[p]=j,l.push(he.x,he.y,he.z),he[v]=0,he[m]=0,he[p]=R>0?1:-1,c.push(he.x,he.y,he.z),u.push(P/C),u.push(1-ge/N),ee+=1}}for(let ge=0;ge<N;ge++)for(let Ae=0;Ae<C;Ae++){const P=d+Ae+Q*ge,le=d+Ae+Q*(ge+1),U=d+(Ae+1)+Q*(ge+1),$=d+(Ae+1)+Q*ge;h.push(P,le,$),h.push(le,U,$),G+=6}o.addGroup(f,G,E),f+=G,d+=ee}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Bn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function _n(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const a=n[t][i];a&&(a.isColor||a.isMatrix3||a.isMatrix4||a.isVector2||a.isVector3||a.isVector4||a.isTexture||a.isQuaternion)?a.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=a.clone():Array.isArray(a)?e[t][i]=a.slice():e[t][i]=a}}return e}function Tt(n){const e={};for(let t=0;t<n.length;t++){const i=_n(n[t]);for(const a in i)e[a]=i[a]}return e}function gh(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Bo(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:qe.workingColorSpace}const _h={clone:_n,merge:Tt};var vh=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yh=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ai extends ys{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vh,this.fragmentShader=yh,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=_n(e.uniforms),this.uniformsGroups=gh(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const a in this.uniforms){const r=this.uniforms[a].value;r&&r.isTexture?t.uniforms[a]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[a]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[a]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[a]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[a]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[a]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[a]={type:"m4",value:r.toArray()}:t.uniforms[a]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const a in this.extensions)this.extensions[a]===!0&&(i[a]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}}class zo extends kt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new dt,this.projectionMatrix=new dt,this.projectionMatrixInverse=new dt,this.coordinateSystem=ci}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Mi=new W,Nr=new it,Fr=new it;class Vt extends zo{constructor(e=50,t=1,i=.1,a=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=a,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=za*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Ts*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return za*2*Math.atan(Math.tan(Ts*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Mi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Mi.x,Mi.y).multiplyScalar(-e/Mi.z),Mi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Mi.x,Mi.y).multiplyScalar(-e/Mi.z)}getViewSize(e,t){return this.getViewBounds(e,Nr,Fr),t.subVectors(Fr,Nr)}setViewOffset(e,t,i,a,s,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=a,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Ts*.5*this.fov)/this.zoom,i=2*t,a=this.aspect*i,s=-.5*a;const r=this.view;if(this.view!==null&&this.view.enabled){const h=r.fullWidth,l=r.fullHeight;s+=r.offsetX*a/h,t-=r.offsetY*i/l,a*=r.width/h,i*=r.height/l}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+a,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const an=-90,rn=1;class Sh extends kt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const a=new Vt(an,rn,e,t);a.layers=this.layers,this.add(a);const s=new Vt(an,rn,e,t);s.layers=this.layers,this.add(s);const r=new Vt(an,rn,e,t);r.layers=this.layers,this.add(r);const o=new Vt(an,rn,e,t);o.layers=this.layers,this.add(o);const h=new Vt(an,rn,e,t);h.layers=this.layers,this.add(h);const l=new Vt(an,rn,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,a,s,r,o,h]=t;for(const l of t)this.remove(l);if(e===ci)i.up.set(0,1,0),i.lookAt(1,0,0),a.up.set(0,1,0),a.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),h.up.set(0,1,0),h.lookAt(0,0,-1);else if(e===ms)i.up.set(0,-1,0),i.lookAt(-1,0,0),a.up.set(0,-1,0),a.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),h.up.set(0,-1,0),h.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:a}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,r,o,h,l,c]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,a),e.render(t,s),e.setRenderTarget(i,1,a),e.render(t,r),e.setRenderTarget(i,2,a),e.render(t,o),e.setRenderTarget(i,3,a),e.render(t,h),e.setRenderTarget(i,4,a),e.render(t,l),i.texture.generateMipmaps=v,e.setRenderTarget(i,5,a),e.render(t,c),e.setRenderTarget(u,d,f),e.xr.enabled=_,i.texture.needsPMREMUpdate=!0}}class Ho extends Et{constructor(e,t,i,a,s,r,o,h,l,c){e=e!==void 0?e:[],t=t!==void 0?t:fn,super(e,t,i,a,s,r,o,h,l,c),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Mh extends Vi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},a=[i,i,i,i,i,i];this.texture=new Ho(a,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Ft}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},a=new Bn(5,5,5),s=new Ai({name:"CubemapFromEquirect",uniforms:_n(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:xt,blending:Ti});s.uniforms.tEquirect.value=t;const r=new gt(a,s),o=t.minFilter;return t.minFilter===Bi&&(t.minFilter=Ft),new Sh(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t,i,a){const s=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,i,a);e.setRenderTarget(s)}}const Vs=new W,bh=new W,Th=new Oe;class ki{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,a){return this.normal.set(e,t,i),this.constant=a,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const a=Vs.subVectors(i,t).cross(bh.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(a,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const i=e.delta(Vs),a=this.normal.dot(i);if(a===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/a;return s<0||s>1?null:t.copy(e.start).addScaledVector(i,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||Th.getNormalMatrix(e),a=this.coplanarPoint(Vs).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-a.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Li=new ja,as=new W;class Wo{constructor(e=new ki,t=new ki,i=new ki,a=new ki,s=new ki,r=new ki){this.planes=[e,t,i,a,s,r]}set(e,t,i,a,s,r){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(a),o[4].copy(s),o[5].copy(r),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=ci){const i=this.planes,a=e.elements,s=a[0],r=a[1],o=a[2],h=a[3],l=a[4],c=a[5],u=a[6],d=a[7],f=a[8],_=a[9],v=a[10],m=a[11],p=a[12],b=a[13],A=a[14],T=a[15];if(i[0].setComponents(h-s,d-l,m-f,T-p).normalize(),i[1].setComponents(h+s,d+l,m+f,T+p).normalize(),i[2].setComponents(h+r,d+c,m+_,T+b).normalize(),i[3].setComponents(h-r,d-c,m-_,T-b).normalize(),i[4].setComponents(h-o,d-u,m-v,T-A).normalize(),t===ci)i[5].setComponents(h+o,d+u,m+v,T+A).normalize();else if(t===ms)i[5].setComponents(o,u,v,A).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Li.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Li.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Li)}intersectsSprite(e){return Li.center.set(0,0,0),Li.radius=.7071067811865476,Li.applyMatrix4(e.matrixWorld),this.intersectsSphere(Li)}intersectsSphere(e){const t=this.planes,i=e.center,a=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<a)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const a=t[i];if(as.x=a.normal.x>0?e.max.x:e.min.x,as.y=a.normal.y>0?e.max.y:e.min.y,as.z=a.normal.z>0?e.max.z:e.min.z,a.distanceToPoint(as)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Go(){let n=null,e=!1,t=null,i=null;function a(s,r){t(s,r),i=n.requestAnimationFrame(a)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(a),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function Eh(n){const e=new WeakMap;function t(o,h){const l=o.array,c=o.usage,u=l.byteLength,d=n.createBuffer();n.bindBuffer(h,d),n.bufferData(h,l,c),o.onUploadCallback();let f;if(l instanceof Float32Array)f=n.FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=n.SHORT;else if(l instanceof Uint32Array)f=n.UNSIGNED_INT;else if(l instanceof Int32Array)f=n.INT;else if(l instanceof Int8Array)f=n.BYTE;else if(l instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,h,l){const c=h.array,u=h.updateRanges;if(n.bindBuffer(l,o),u.length===0)n.bufferSubData(l,0,c);else{u.sort((f,_)=>f.start-_.start);let d=0;for(let f=1;f<u.length;f++){const _=u[d],v=u[f];v.start<=_.start+_.count+1?_.count=Math.max(_.count,v.start+v.count-_.start):(++d,u[d]=v)}u.length=d+1;for(let f=0,_=u.length;f<_;f++){const v=u[f];n.bufferSubData(l,v.start*c.BYTES_PER_ELEMENT,c,v.start,v.count)}h.clearUpdateRanges()}h.onUploadCallback()}function a(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const h=e.get(o);h&&(n.deleteBuffer(h.buffer),e.delete(o))}function r(o,h){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const c=e.get(o);(!c||c.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=e.get(o);if(l===void 0)e.set(o,t(o,h));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,h),l.version=o.version}}return{get:a,remove:s,update:r}}class Ot extends Xi{constructor(e=1,t=1,i=1,a=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:a};const s=e/2,r=t/2,o=Math.floor(i),h=Math.floor(a),l=o+1,c=h+1,u=e/o,d=t/h,f=[],_=[],v=[],m=[];for(let p=0;p<c;p++){const b=p*d-r;for(let A=0;A<l;A++){const T=A*u-s;_.push(T,-b,0),v.push(0,0,1),m.push(A/o),m.push(1-p/h)}}for(let p=0;p<h;p++)for(let b=0;b<o;b++){const A=b+l*p,T=b+l*(p+1),B=b+1+l*(p+1),R=b+1+l*p;f.push(A,T,R),f.push(T,B,R)}this.setIndex(f),this.setAttribute("position",new Wi(_,3)),this.setAttribute("normal",new Wi(v,3)),this.setAttribute("uv",new Wi(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ot(e.width,e.height,e.widthSegments,e.heightSegments)}}var wh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ah=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ph=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,xh=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rh=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ch=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Lh=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ih=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Dh=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,kh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Uh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Nh=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fh=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Oh=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bh=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,zh=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Hh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Wh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Gh=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Vh=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Xh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,qh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Yh=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,$h=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Kh=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Zh=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,jh=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Jh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Qh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ec=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,tc="gl_FragColor = linearToOutputTexel( gl_FragColor );",ic=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,nc=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,sc=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ac=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,rc=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,oc=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,lc=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,hc=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,cc=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,dc=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,uc=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,fc=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,pc=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,mc=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,gc=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,_c=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,vc=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,yc=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Sc=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Mc=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,bc=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Tc=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Ec=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,wc=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ac=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Pc=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,xc=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Rc=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Cc=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Lc=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ic=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Dc=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,kc=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Uc=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Nc=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Fc=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Oc=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Bc=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,zc=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Hc=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wc=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Gc=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Vc=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xc=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qc=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Yc=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,$c=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Kc=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Zc=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,jc=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Jc=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Qc=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,ed=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,td=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,id=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,nd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,sd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ad=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,rd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,od=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ld=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,hd=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,cd=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,dd=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,ud=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,fd=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,pd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,md=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,gd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,_d=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,vd=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,yd=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Sd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Md=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,bd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Td=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ed=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,wd=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ad=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pd=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Rd=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ld=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Id=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Dd=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,kd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ud=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Nd=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Fd=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Od=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Bd=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zd=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hd=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wd=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Gd=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vd=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Xd=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,qd=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yd=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$d=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Kd=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zd=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jd=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jd=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Qd=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,eu=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,tu=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,iu=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,nu=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ze={alphahash_fragment:wh,alphahash_pars_fragment:Ah,alphamap_fragment:Ph,alphamap_pars_fragment:xh,alphatest_fragment:Rh,alphatest_pars_fragment:Ch,aomap_fragment:Lh,aomap_pars_fragment:Ih,batching_pars_vertex:Dh,batching_vertex:kh,begin_vertex:Uh,beginnormal_vertex:Nh,bsdfs:Fh,iridescence_fragment:Oh,bumpmap_pars_fragment:Bh,clipping_planes_fragment:zh,clipping_planes_pars_fragment:Hh,clipping_planes_pars_vertex:Wh,clipping_planes_vertex:Gh,color_fragment:Vh,color_pars_fragment:Xh,color_pars_vertex:qh,color_vertex:Yh,common:$h,cube_uv_reflection_fragment:Kh,defaultnormal_vertex:Zh,displacementmap_pars_vertex:jh,displacementmap_vertex:Jh,emissivemap_fragment:Qh,emissivemap_pars_fragment:ec,colorspace_fragment:tc,colorspace_pars_fragment:ic,envmap_fragment:nc,envmap_common_pars_fragment:sc,envmap_pars_fragment:ac,envmap_pars_vertex:rc,envmap_physical_pars_fragment:_c,envmap_vertex:oc,fog_vertex:lc,fog_pars_vertex:hc,fog_fragment:cc,fog_pars_fragment:dc,gradientmap_pars_fragment:uc,lightmap_pars_fragment:fc,lights_lambert_fragment:pc,lights_lambert_pars_fragment:mc,lights_pars_begin:gc,lights_toon_fragment:vc,lights_toon_pars_fragment:yc,lights_phong_fragment:Sc,lights_phong_pars_fragment:Mc,lights_physical_fragment:bc,lights_physical_pars_fragment:Tc,lights_fragment_begin:Ec,lights_fragment_maps:wc,lights_fragment_end:Ac,logdepthbuf_fragment:Pc,logdepthbuf_pars_fragment:xc,logdepthbuf_pars_vertex:Rc,logdepthbuf_vertex:Cc,map_fragment:Lc,map_pars_fragment:Ic,map_particle_fragment:Dc,map_particle_pars_fragment:kc,metalnessmap_fragment:Uc,metalnessmap_pars_fragment:Nc,morphinstance_vertex:Fc,morphcolor_vertex:Oc,morphnormal_vertex:Bc,morphtarget_pars_vertex:zc,morphtarget_vertex:Hc,normal_fragment_begin:Wc,normal_fragment_maps:Gc,normal_pars_fragment:Vc,normal_pars_vertex:Xc,normal_vertex:qc,normalmap_pars_fragment:Yc,clearcoat_normal_fragment_begin:$c,clearcoat_normal_fragment_maps:Kc,clearcoat_pars_fragment:Zc,iridescence_pars_fragment:jc,opaque_fragment:Jc,packing:Qc,premultiplied_alpha_fragment:ed,project_vertex:td,dithering_fragment:id,dithering_pars_fragment:nd,roughnessmap_fragment:sd,roughnessmap_pars_fragment:ad,shadowmap_pars_fragment:rd,shadowmap_pars_vertex:od,shadowmap_vertex:ld,shadowmask_pars_fragment:hd,skinbase_vertex:cd,skinning_pars_vertex:dd,skinning_vertex:ud,skinnormal_vertex:fd,specularmap_fragment:pd,specularmap_pars_fragment:md,tonemapping_fragment:gd,tonemapping_pars_fragment:_d,transmission_fragment:vd,transmission_pars_fragment:yd,uv_pars_fragment:Sd,uv_pars_vertex:Md,uv_vertex:bd,worldpos_vertex:Td,background_vert:Ed,background_frag:wd,backgroundCube_vert:Ad,backgroundCube_frag:Pd,cube_vert:xd,cube_frag:Rd,depth_vert:Cd,depth_frag:Ld,distanceRGBA_vert:Id,distanceRGBA_frag:Dd,equirect_vert:kd,equirect_frag:Ud,linedashed_vert:Nd,linedashed_frag:Fd,meshbasic_vert:Od,meshbasic_frag:Bd,meshlambert_vert:zd,meshlambert_frag:Hd,meshmatcap_vert:Wd,meshmatcap_frag:Gd,meshnormal_vert:Vd,meshnormal_frag:Xd,meshphong_vert:qd,meshphong_frag:Yd,meshphysical_vert:$d,meshphysical_frag:Kd,meshtoon_vert:Zd,meshtoon_frag:jd,points_vert:Jd,points_frag:Qd,shadow_vert:eu,shadow_frag:tu,sprite_vert:iu,sprite_frag:nu},ce={common:{diffuse:{value:new tt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new it(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new tt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new tt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new tt(16777215)},opacity:{value:1},center:{value:new it(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},Zt={basic:{uniforms:Tt([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.fog]),vertexShader:ze.meshbasic_vert,fragmentShader:ze.meshbasic_frag},lambert:{uniforms:Tt([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,ce.lights,{emissive:{value:new tt(0)}}]),vertexShader:ze.meshlambert_vert,fragmentShader:ze.meshlambert_frag},phong:{uniforms:Tt([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,ce.lights,{emissive:{value:new tt(0)},specular:{value:new tt(1118481)},shininess:{value:30}}]),vertexShader:ze.meshphong_vert,fragmentShader:ze.meshphong_frag},standard:{uniforms:Tt([ce.common,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.roughnessmap,ce.metalnessmap,ce.fog,ce.lights,{emissive:{value:new tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag},toon:{uniforms:Tt([ce.common,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.gradientmap,ce.fog,ce.lights,{emissive:{value:new tt(0)}}]),vertexShader:ze.meshtoon_vert,fragmentShader:ze.meshtoon_frag},matcap:{uniforms:Tt([ce.common,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,{matcap:{value:null}}]),vertexShader:ze.meshmatcap_vert,fragmentShader:ze.meshmatcap_frag},points:{uniforms:Tt([ce.points,ce.fog]),vertexShader:ze.points_vert,fragmentShader:ze.points_frag},dashed:{uniforms:Tt([ce.common,ce.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ze.linedashed_vert,fragmentShader:ze.linedashed_frag},depth:{uniforms:Tt([ce.common,ce.displacementmap]),vertexShader:ze.depth_vert,fragmentShader:ze.depth_frag},normal:{uniforms:Tt([ce.common,ce.bumpmap,ce.normalmap,ce.displacementmap,{opacity:{value:1}}]),vertexShader:ze.meshnormal_vert,fragmentShader:ze.meshnormal_frag},sprite:{uniforms:Tt([ce.sprite,ce.fog]),vertexShader:ze.sprite_vert,fragmentShader:ze.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ze.background_vert,fragmentShader:ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:ze.backgroundCube_vert,fragmentShader:ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ze.cube_vert,fragmentShader:ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ze.equirect_vert,fragmentShader:ze.equirect_frag},distanceRGBA:{uniforms:Tt([ce.common,ce.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ze.distanceRGBA_vert,fragmentShader:ze.distanceRGBA_frag},shadow:{uniforms:Tt([ce.lights,ce.fog,{color:{value:new tt(0)},opacity:{value:1}}]),vertexShader:ze.shadow_vert,fragmentShader:ze.shadow_frag}};Zt.physical={uniforms:Tt([Zt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new it(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new it},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new tt(0)},specularColor:{value:new tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new it},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag};const rs={r:0,b:0,g:0},Ii=new fi,su=new dt;function au(n,e,t,i,a,s,r){const o=new tt(0);let h=s===!0?0:1,l,c,u=null,d=0,f=null;function _(b){let A=b.isScene===!0?b.background:null;return A&&A.isTexture&&(A=(b.backgroundBlurriness>0?t:e).get(A)),A}function v(b){let A=!1;const T=_(b);T===null?p(o,h):T&&T.isColor&&(p(T,1),A=!0);const B=n.xr.getEnvironmentBlendMode();B==="additive"?i.buffers.color.setClear(0,0,0,1,r):B==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,r),(n.autoClear||A)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(b,A){const T=_(A);T&&(T.isCubeTexture||T.mapping===_s)?(c===void 0&&(c=new gt(new Bn(1,1,1),new Ai({name:"BackgroundCubeMaterial",uniforms:_n(Zt.backgroundCube.uniforms),vertexShader:Zt.backgroundCube.vertexShader,fragmentShader:Zt.backgroundCube.fragmentShader,side:xt,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(B,R,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),a.update(c)),Ii.copy(A.backgroundRotation),Ii.x*=-1,Ii.y*=-1,Ii.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Ii.y*=-1,Ii.z*=-1),c.material.uniforms.envMap.value=T,c.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=A.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(su.makeRotationFromEuler(Ii)),c.material.toneMapped=qe.getTransfer(T.colorSpace)!==nt,(u!==T||d!==T.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,u=T,d=T.version,f=n.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):T&&T.isTexture&&(l===void 0&&(l=new gt(new Ot(2,2),new Ai({name:"BackgroundMaterial",uniforms:_n(Zt.background.uniforms),vertexShader:Zt.background.vertexShader,fragmentShader:Zt.background.fragmentShader,side:wi,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),a.update(l)),l.material.uniforms.t2D.value=T,l.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,l.material.toneMapped=qe.getTransfer(T.colorSpace)!==nt,T.matrixAutoUpdate===!0&&T.updateMatrix(),l.material.uniforms.uvTransform.value.copy(T.matrix),(u!==T||d!==T.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,u=T,d=T.version,f=n.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function p(b,A){b.getRGB(rs,Bo(n)),i.buffers.color.setClear(rs.r,rs.g,rs.b,A,r)}return{getClearColor:function(){return o},setClearColor:function(b,A=1){o.set(b),h=A,p(o,h)},getClearAlpha:function(){return h},setClearAlpha:function(b){h=b,p(o,h)},render:v,addToRenderList:m}}function ru(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},a=d(null);let s=a,r=!1;function o(M,x,X,O,j){let Q=!1;const q=u(O,X,x);s!==q&&(s=q,l(s.object)),Q=f(M,O,X,j),Q&&_(M,O,X,j),j!==null&&e.update(j,n.ELEMENT_ARRAY_BUFFER),(Q||r)&&(r=!1,T(M,x,X,O),j!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(j).buffer))}function h(){return n.createVertexArray()}function l(M){return n.bindVertexArray(M)}function c(M){return n.deleteVertexArray(M)}function u(M,x,X){const O=X.wireframe===!0;let j=i[M.id];j===void 0&&(j={},i[M.id]=j);let Q=j[x.id];Q===void 0&&(Q={},j[x.id]=Q);let q=Q[O];return q===void 0&&(q=d(h()),Q[O]=q),q}function d(M){const x=[],X=[],O=[];for(let j=0;j<t;j++)x[j]=0,X[j]=0,O[j]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:x,enabledAttributes:X,attributeDivisors:O,object:M,attributes:{},index:null}}function f(M,x,X,O){const j=s.attributes,Q=x.attributes;let q=0;const ee=X.getAttributes();for(const G in ee)if(ee[G].location>=0){const ge=j[G];let Ae=Q[G];if(Ae===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(Ae=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(Ae=M.instanceColor)),ge===void 0||ge.attribute!==Ae||Ae&&ge.data!==Ae.data)return!0;q++}return s.attributesNum!==q||s.index!==O}function _(M,x,X,O){const j={},Q=x.attributes;let q=0;const ee=X.getAttributes();for(const G in ee)if(ee[G].location>=0){let ge=Q[G];ge===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(ge=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(ge=M.instanceColor));const Ae={};Ae.attribute=ge,ge&&ge.data&&(Ae.data=ge.data),j[G]=Ae,q++}s.attributes=j,s.attributesNum=q,s.index=O}function v(){const M=s.newAttributes;for(let x=0,X=M.length;x<X;x++)M[x]=0}function m(M){p(M,0)}function p(M,x){const X=s.newAttributes,O=s.enabledAttributes,j=s.attributeDivisors;X[M]=1,O[M]===0&&(n.enableVertexAttribArray(M),O[M]=1),j[M]!==x&&(n.vertexAttribDivisor(M,x),j[M]=x)}function b(){const M=s.newAttributes,x=s.enabledAttributes;for(let X=0,O=x.length;X<O;X++)x[X]!==M[X]&&(n.disableVertexAttribArray(X),x[X]=0)}function A(M,x,X,O,j,Q,q){q===!0?n.vertexAttribIPointer(M,x,X,j,Q):n.vertexAttribPointer(M,x,X,O,j,Q)}function T(M,x,X,O){v();const j=O.attributes,Q=X.getAttributes(),q=x.defaultAttributeValues;for(const ee in Q){const G=Q[ee];if(G.location>=0){let he=j[ee];if(he===void 0&&(ee==="instanceMatrix"&&M.instanceMatrix&&(he=M.instanceMatrix),ee==="instanceColor"&&M.instanceColor&&(he=M.instanceColor)),he!==void 0){const ge=he.normalized,Ae=he.itemSize,P=e.get(he);if(P===void 0)continue;const le=P.buffer,U=P.type,$=P.bytesPerElement,re=U===n.INT||U===n.UNSIGNED_INT||he.gpuType===Xa;if(he.isInterleavedBufferAttribute){const J=he.data,te=J.stride,se=he.offset;if(J.isInstancedInterleavedBuffer){for(let Re=0;Re<G.locationSize;Re++)p(G.location+Re,J.meshPerAttribute);M.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let Re=0;Re<G.locationSize;Re++)m(G.location+Re);n.bindBuffer(n.ARRAY_BUFFER,le);for(let Re=0;Re<G.locationSize;Re++)A(G.location+Re,Ae/G.locationSize,U,ge,te*$,(se+Ae/G.locationSize*Re)*$,re)}else{if(he.isInstancedBufferAttribute){for(let J=0;J<G.locationSize;J++)p(G.location+J,he.meshPerAttribute);M.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=he.meshPerAttribute*he.count)}else for(let J=0;J<G.locationSize;J++)m(G.location+J);n.bindBuffer(n.ARRAY_BUFFER,le);for(let J=0;J<G.locationSize;J++)A(G.location+J,Ae/G.locationSize,U,ge,Ae*$,Ae/G.locationSize*J*$,re)}}else if(q!==void 0){const ge=q[ee];if(ge!==void 0)switch(ge.length){case 2:n.vertexAttrib2fv(G.location,ge);break;case 3:n.vertexAttrib3fv(G.location,ge);break;case 4:n.vertexAttrib4fv(G.location,ge);break;default:n.vertexAttrib1fv(G.location,ge)}}}}b()}function B(){N();for(const M in i){const x=i[M];for(const X in x){const O=x[X];for(const j in O)c(O[j].object),delete O[j];delete x[X]}delete i[M]}}function R(M){if(i[M.id]===void 0)return;const x=i[M.id];for(const X in x){const O=x[X];for(const j in O)c(O[j].object),delete O[j];delete x[X]}delete i[M.id]}function C(M){for(const x in i){const X=i[x];if(X[M.id]===void 0)continue;const O=X[M.id];for(const j in O)c(O[j].object),delete O[j];delete X[M.id]}}function N(){E(),r=!0,s!==a&&(s=a,l(s.object))}function E(){a.geometry=null,a.program=null,a.wireframe=!1}return{setup:o,reset:N,resetDefaultState:E,dispose:B,releaseStatesOfGeometry:R,releaseStatesOfProgram:C,initAttributes:v,enableAttribute:m,disableUnusedAttributes:b}}function ou(n,e,t){let i;function a(l){i=l}function s(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function r(l,c,u){u!==0&&(n.drawArraysInstanced(i,l,c,u),t.update(c,i,u))}function o(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let f=0;for(let _=0;_<u;_++)f+=c[_];t.update(f,i,1)}function h(l,c,u,d){if(u===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let _=0;_<l.length;_++)r(l[_],c[_],d[_]);else{f.multiDrawArraysInstancedWEBGL(i,l,0,c,0,d,0,u);let _=0;for(let v=0;v<u;v++)_+=c[v]*d[v];t.update(_,i,1)}}this.setMode=a,this.render=s,this.renderInstances=r,this.renderMultiDraw=o,this.renderMultiDrawInstances=h}function lu(n,e,t,i){let a;function s(){if(a!==void 0)return a;if(e.has("EXT_texture_filter_anisotropic")===!0){const C=e.get("EXT_texture_filter_anisotropic");a=n.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else a=0;return a}function r(C){return!(C!==qt&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){const N=C===Un&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(C!==ui&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==hi&&!N)}function h(C){if(C==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const c=h(l);c!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",c,"instead."),l=c);const u=t.logarithmicDepthBuffer===!0,d=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),b=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),A=n.getParameter(n.MAX_VARYING_VECTORS),T=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),B=_>0,R=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:h,textureFormatReadable:r,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:_,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:b,maxVaryings:A,maxFragmentUniforms:T,vertexTextures:B,maxSamples:R}}function hu(n){const e=this;let t=null,i=0,a=!1,s=!1;const r=new ki,o=new Oe,h={value:null,needsUpdate:!1};this.uniform=h,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||i!==0||a;return a=d,i=u.length,f},this.beginShadows=function(){s=!0,c(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){t=c(u,d,0)},this.setState=function(u,d,f){const _=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,p=n.get(u);if(!a||_===null||_.length===0||s&&!m)s?c(null):l();else{const b=s?0:i,A=b*4;let T=p.clippingState||null;h.value=T,T=c(_,d,A,f);for(let B=0;B!==A;++B)T[B]=t[B];p.clippingState=T,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=b}};function l(){h.value!==t&&(h.value=t,h.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function c(u,d,f,_){const v=u!==null?u.length:0;let m=null;if(v!==0){if(m=h.value,_!==!0||m===null){const p=f+v*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(m===null||m.length<p)&&(m=new Float32Array(p));for(let A=0,T=f;A!==v;++A,T+=4)r.copy(u[A]).applyMatrix4(b,o),r.normal.toArray(m,T),m[T+3]=r.constant}h.value=m,h.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,m}}function cu(n){let e=new WeakMap;function t(r,o){return o===da?r.mapping=fn:o===ua&&(r.mapping=pn),r}function i(r){if(r&&r.isTexture){const o=r.mapping;if(o===da||o===ua)if(e.has(r)){const h=e.get(r).texture;return t(h,r.mapping)}else{const h=r.image;if(h&&h.height>0){const l=new Mh(h.height);return l.fromEquirectangularTexture(n,r),e.set(r,l),r.addEventListener("dispose",a),t(l.texture,r.mapping)}else return null}}return r}function a(r){const o=r.target;o.removeEventListener("dispose",a);const h=e.get(o);h!==void 0&&(e.delete(o),h.dispose())}function s(){e=new WeakMap}return{get:i,dispose:s}}class Vo extends zo{constructor(e=-1,t=1,i=1,a=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=a,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,a,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=a,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,a=(this.top+this.bottom)/2;let s=i-e,r=i+e,o=a+t,h=a-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,o-=c*this.view.offsetY,h=o-c*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,h,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const hn=4,Or=[.125,.215,.35,.446,.526,.582],Fi=20,Xs=new Vo,Br=new tt;let qs=null,Ys=0,$s=0,Ks=!1;const Ui=(1+Math.sqrt(5))/2,on=1/Ui,zr=[new W(-Ui,on,0),new W(Ui,on,0),new W(-on,0,Ui),new W(on,0,Ui),new W(0,Ui,-on),new W(0,Ui,on),new W(-1,1,-1),new W(1,1,-1),new W(-1,1,1),new W(1,1,1)];class Hr{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,a=100){qs=this._renderer.getRenderTarget(),Ys=this._renderer.getActiveCubeFace(),$s=this._renderer.getActiveMipmapLevel(),Ks=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,i,a,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vr(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Gr(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(qs,Ys,$s),this._renderer.xr.enabled=Ks,e.scissorTest=!1,os(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===fn||e.mapping===pn?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),qs=this._renderer.getRenderTarget(),Ys=this._renderer.getActiveCubeFace(),$s=this._renderer.getActiveMipmapLevel(),Ks=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Ft,minFilter:Ft,generateMipmaps:!1,type:Un,format:qt,colorSpace:yn,depthBuffer:!1},a=Wr(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Wr(e,t,i);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=du(s)),this._blurMaterial=uu(s,e,t)}return a}_compileMaterial(e){const t=new gt(this._lodPlanes[0],e);this._renderer.compile(t,Xs)}_sceneToCubeUV(e,t,i,a){const o=new Vt(90,1,t,i),h=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],c=this._renderer,u=c.autoClear,d=c.toneMapping;c.getClearColor(Br),c.toneMapping=Ei,c.autoClear=!1;const f=new jt({name:"PMREM.Background",side:xt,depthWrite:!1,depthTest:!1}),_=new gt(new Bn,f);let v=!1;const m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,v=!0):(f.color.copy(Br),v=!0);for(let p=0;p<6;p++){const b=p%3;b===0?(o.up.set(0,h[p],0),o.lookAt(l[p],0,0)):b===1?(o.up.set(0,0,h[p]),o.lookAt(0,l[p],0)):(o.up.set(0,h[p],0),o.lookAt(0,0,l[p]));const A=this._cubeSize;os(a,b*A,p>2?A:0,A,A),c.setRenderTarget(a),v&&c.render(_,o),c.render(e,o)}_.geometry.dispose(),_.material.dispose(),c.toneMapping=d,c.autoClear=u,e.background=m}_textureToCubeUV(e,t){const i=this._renderer,a=e.mapping===fn||e.mapping===pn;a?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vr()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Gr());const s=a?this._cubemapMaterial:this._equirectMaterial,r=new gt(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=e;const h=this._cubeSize;os(t,0,0,3*h,2*h),i.setRenderTarget(t),i.render(r,Xs)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const a=this._lodPlanes.length;for(let s=1;s<a;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=zr[(a-s-1)%zr.length];this._blur(e,s-1,s,r,o)}t.autoClear=i}_blur(e,t,i,a,s){const r=this._pingPongRenderTarget;this._halfBlur(e,r,t,i,a,"latitudinal",s),this._halfBlur(r,e,i,i,a,"longitudinal",s)}_halfBlur(e,t,i,a,s,r,o){const h=this._renderer,l=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const c=3,u=new gt(this._lodPlanes[a],l),d=l.uniforms,f=this._sizeLods[i]-1,_=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*Fi-1),v=s/_,m=isFinite(s)?1+Math.floor(c*v):Fi;m>Fi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Fi}`);const p=[];let b=0;for(let C=0;C<Fi;++C){const N=C/v,E=Math.exp(-N*N/2);p.push(E),C===0?b+=E:C<m&&(b+=2*E)}for(let C=0;C<p.length;C++)p[C]=p[C]/b;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=r==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:A}=this;d.dTheta.value=_,d.mipInt.value=A-i;const T=this._sizeLods[a],B=3*T*(a>A-hn?a-A+hn:0),R=4*(this._cubeSize-T);os(t,B,R,3*T,2*T),h.setRenderTarget(t),h.render(u,Xs)}}function du(n){const e=[],t=[],i=[];let a=n;const s=n-hn+1+Or.length;for(let r=0;r<s;r++){const o=Math.pow(2,a);t.push(o);let h=1/o;r>n-hn?h=Or[r-n+hn-1]:r===0&&(h=0),i.push(h);const l=1/(o-2),c=-l,u=1+l,d=[c,c,u,c,u,u,c,c,u,u,c,u],f=6,_=6,v=3,m=2,p=1,b=new Float32Array(v*_*f),A=new Float32Array(m*_*f),T=new Float32Array(p*_*f);for(let R=0;R<f;R++){const C=R%3*2/3-1,N=R>2?0:-1,E=[C,N,0,C+2/3,N,0,C+2/3,N+1,0,C,N,0,C+2/3,N+1,0,C,N+1,0];b.set(E,v*_*R),A.set(d,m*_*R);const M=[R,R,R,R,R,R];T.set(M,p*_*R)}const B=new Xi;B.setAttribute("position",new Jt(b,v)),B.setAttribute("uv",new Jt(A,m)),B.setAttribute("faceIndex",new Jt(T,p)),e.push(B),a>hn&&a--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function Wr(n,e,t){const i=new Vi(n,e,t);return i.texture.mapping=_s,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function os(n,e,t,i,a){n.viewport.set(e,t,i,a),n.scissor.set(e,t,i,a)}function uu(n,e,t){const i=new Float32Array(Fi),a=new W(0,1,0);return new Ai({name:"SphericalGaussianBlur",defines:{n:Fi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:a}},vertexShader:Qa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ti,depthTest:!1,depthWrite:!1})}function Gr(){return new Ai({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Qa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ti,depthTest:!1,depthWrite:!1})}function Vr(){return new Ai({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Qa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ti,depthTest:!1,depthWrite:!1})}function Qa(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function fu(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){const h=o.mapping,l=h===da||h===ua,c=h===fn||h===pn;if(l||c){let u=e.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new Hr(n)),u=l?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return l&&f&&f.height>0||c&&f&&a(f)?(t===null&&(t=new Hr(n)),u=l?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",s),u.texture):null}}}return o}function a(o){let h=0;const l=6;for(let c=0;c<l;c++)o[c]!==void 0&&h++;return h===l}function s(o){const h=o.target;h.removeEventListener("dispose",s);const l=e.get(h);l!==void 0&&(e.delete(h),l.dispose())}function r(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:r}}function pu(n){const e={};function t(i){if(e[i]!==void 0)return e[i];let a;switch(i){case"WEBGL_depth_texture":a=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":a=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":a=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":a=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:a=n.getExtension(i)}return e[i]=a,a}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const a=t(i);return a===null&&Ln("THREE.WebGLRenderer: "+i+" extension not supported."),a}}}function mu(n,e,t,i){const a={},s=new WeakMap;function r(u){const d=u.target;d.index!==null&&e.remove(d.index);for(const _ in d.attributes)e.remove(d.attributes[_]);for(const _ in d.morphAttributes){const v=d.morphAttributes[_];for(let m=0,p=v.length;m<p;m++)e.remove(v[m])}d.removeEventListener("dispose",r),delete a[d.id];const f=s.get(d);f&&(e.remove(f),s.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return a[d.id]===!0||(d.addEventListener("dispose",r),a[d.id]=!0,t.memory.geometries++),d}function h(u){const d=u.attributes;for(const _ in d)e.update(d[_],n.ARRAY_BUFFER);const f=u.morphAttributes;for(const _ in f){const v=f[_];for(let m=0,p=v.length;m<p;m++)e.update(v[m],n.ARRAY_BUFFER)}}function l(u){const d=[],f=u.index,_=u.attributes.position;let v=0;if(f!==null){const b=f.array;v=f.version;for(let A=0,T=b.length;A<T;A+=3){const B=b[A+0],R=b[A+1],C=b[A+2];d.push(B,R,R,C,C,B)}}else if(_!==void 0){const b=_.array;v=_.version;for(let A=0,T=b.length/3-1;A<T;A+=3){const B=A+0,R=A+1,C=A+2;d.push(B,R,R,C,C,B)}}else return;const m=new(Io(d)?Oo:Fo)(d,1);m.version=v;const p=s.get(u);p&&e.remove(p),s.set(u,m)}function c(u){const d=s.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return s.get(u)}return{get:o,update:h,getWireframeAttribute:c}}function gu(n,e,t){let i;function a(d){i=d}let s,r;function o(d){s=d.type,r=d.bytesPerElement}function h(d,f){n.drawElements(i,f,s,d*r),t.update(f,i,1)}function l(d,f,_){_!==0&&(n.drawElementsInstanced(i,f,s,d*r,_),t.update(f,i,_))}function c(d,f,_){if(_===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,s,d,0,_);let m=0;for(let p=0;p<_;p++)m+=f[p];t.update(m,i,1)}function u(d,f,_,v){if(_===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)l(d[p]/r,f[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(i,f,0,s,d,0,v,0,_);let p=0;for(let b=0;b<_;b++)p+=f[b]*v[b];t.update(p,i,1)}}this.setMode=a,this.setIndex=o,this.render=h,this.renderInstances=l,this.renderMultiDraw=c,this.renderMultiDrawInstances=u}function _u(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,r,o){switch(t.calls++,r){case n.TRIANGLES:t.triangles+=o*(s/3);break;case n.LINES:t.lines+=o*(s/2);break;case n.LINE_STRIP:t.lines+=o*(s-1);break;case n.LINE_LOOP:t.lines+=o*s;break;case n.POINTS:t.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function a(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:a,update:i}}function vu(n,e,t){const i=new WeakMap,a=new ct;function s(r,o,h){const l=r.morphTargetInfluences,c=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=c!==void 0?c.length:0;let d=i.get(o);if(d===void 0||d.count!==u){let M=function(){N.dispose(),i.delete(o),o.removeEventListener("dispose",M)};var f=M;d!==void 0&&d.texture.dispose();const _=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],b=o.morphAttributes.normal||[],A=o.morphAttributes.color||[];let T=0;_===!0&&(T=1),v===!0&&(T=2),m===!0&&(T=3);let B=o.attributes.position.count*T,R=1;B>e.maxTextureSize&&(R=Math.ceil(B/e.maxTextureSize),B=e.maxTextureSize);const C=new Float32Array(B*R*4*u),N=new ko(C,B,R,u);N.type=hi,N.needsUpdate=!0;const E=T*4;for(let x=0;x<u;x++){const X=p[x],O=b[x],j=A[x],Q=B*R*4*x;for(let q=0;q<X.count;q++){const ee=q*E;_===!0&&(a.fromBufferAttribute(X,q),C[Q+ee+0]=a.x,C[Q+ee+1]=a.y,C[Q+ee+2]=a.z,C[Q+ee+3]=0),v===!0&&(a.fromBufferAttribute(O,q),C[Q+ee+4]=a.x,C[Q+ee+5]=a.y,C[Q+ee+6]=a.z,C[Q+ee+7]=0),m===!0&&(a.fromBufferAttribute(j,q),C[Q+ee+8]=a.x,C[Q+ee+9]=a.y,C[Q+ee+10]=a.z,C[Q+ee+11]=j.itemSize===4?a.w:1)}}d={count:u,texture:N,size:new it(B,R)},i.set(o,d),o.addEventListener("dispose",M)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)h.getUniforms().setValue(n,"morphTexture",r.morphTexture,t);else{let _=0;for(let m=0;m<l.length;m++)_+=l[m];const v=o.morphTargetsRelative?1:1-_;h.getUniforms().setValue(n,"morphTargetBaseInfluence",v),h.getUniforms().setValue(n,"morphTargetInfluences",l)}h.getUniforms().setValue(n,"morphTargetsTexture",d.texture,t),h.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:s}}function yu(n,e,t,i){let a=new WeakMap;function s(h){const l=i.render.frame,c=h.geometry,u=e.get(h,c);if(a.get(u)!==l&&(e.update(u),a.set(u,l)),h.isInstancedMesh&&(h.hasEventListener("dispose",o)===!1&&h.addEventListener("dispose",o),a.get(h)!==l&&(t.update(h.instanceMatrix,n.ARRAY_BUFFER),h.instanceColor!==null&&t.update(h.instanceColor,n.ARRAY_BUFFER),a.set(h,l))),h.isSkinnedMesh){const d=h.skeleton;a.get(d)!==l&&(d.update(),a.set(d,l))}return u}function r(){a=new WeakMap}function o(h){const l=h.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:r}}class Xo extends Et{constructor(e,t,i,a,s,r,o,h,l,c=cn){if(c!==cn&&c!==gn)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&c===cn&&(i=Gi),i===void 0&&c===gn&&(i=mn),super(null,a,s,r,o,h,c,i,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Yt,this.minFilter=h!==void 0?h:Yt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const qo=new Et,Xr=new Xo(1,1),Yo=new ko,$o=new ah,Ko=new Ho,qr=[],Yr=[],$r=new Float32Array(16),Kr=new Float32Array(9),Zr=new Float32Array(4);function Mn(n,e,t){const i=n[0];if(i<=0||i>0)return n;const a=e*t;let s=qr[a];if(s===void 0&&(s=new Float32Array(a),qr[a]=s),e!==0){i.toArray(s,0);for(let r=1,o=0;r!==e;++r)o+=t,n[r].toArray(s,o)}return s}function ft(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function pt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Ss(n,e){let t=Yr[e];t===void 0&&(t=new Int32Array(e),Yr[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Su(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Mu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ft(t,e))return;n.uniform2fv(this.addr,e),pt(t,e)}}function bu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(ft(t,e))return;n.uniform3fv(this.addr,e),pt(t,e)}}function Tu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ft(t,e))return;n.uniform4fv(this.addr,e),pt(t,e)}}function Eu(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(ft(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),pt(t,e)}else{if(ft(t,i))return;Zr.set(i),n.uniformMatrix2fv(this.addr,!1,Zr),pt(t,i)}}function wu(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(ft(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),pt(t,e)}else{if(ft(t,i))return;Kr.set(i),n.uniformMatrix3fv(this.addr,!1,Kr),pt(t,i)}}function Au(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(ft(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),pt(t,e)}else{if(ft(t,i))return;$r.set(i),n.uniformMatrix4fv(this.addr,!1,$r),pt(t,i)}}function Pu(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function xu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ft(t,e))return;n.uniform2iv(this.addr,e),pt(t,e)}}function Ru(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ft(t,e))return;n.uniform3iv(this.addr,e),pt(t,e)}}function Cu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ft(t,e))return;n.uniform4iv(this.addr,e),pt(t,e)}}function Lu(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Iu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ft(t,e))return;n.uniform2uiv(this.addr,e),pt(t,e)}}function Du(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ft(t,e))return;n.uniform3uiv(this.addr,e),pt(t,e)}}function ku(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ft(t,e))return;n.uniform4uiv(this.addr,e),pt(t,e)}}function Uu(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a);let s;this.type===n.SAMPLER_2D_SHADOW?(Xr.compareFunction=Lo,s=Xr):s=qo,t.setTexture2D(e||s,a)}function Nu(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTexture3D(e||$o,a)}function Fu(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTextureCube(e||Ko,a)}function Ou(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTexture2DArray(e||Yo,a)}function Bu(n){switch(n){case 5126:return Su;case 35664:return Mu;case 35665:return bu;case 35666:return Tu;case 35674:return Eu;case 35675:return wu;case 35676:return Au;case 5124:case 35670:return Pu;case 35667:case 35671:return xu;case 35668:case 35672:return Ru;case 35669:case 35673:return Cu;case 5125:return Lu;case 36294:return Iu;case 36295:return Du;case 36296:return ku;case 35678:case 36198:case 36298:case 36306:case 35682:return Uu;case 35679:case 36299:case 36307:return Nu;case 35680:case 36300:case 36308:case 36293:return Fu;case 36289:case 36303:case 36311:case 36292:return Ou}}function zu(n,e){n.uniform1fv(this.addr,e)}function Hu(n,e){const t=Mn(e,this.size,2);n.uniform2fv(this.addr,t)}function Wu(n,e){const t=Mn(e,this.size,3);n.uniform3fv(this.addr,t)}function Gu(n,e){const t=Mn(e,this.size,4);n.uniform4fv(this.addr,t)}function Vu(n,e){const t=Mn(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Xu(n,e){const t=Mn(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function qu(n,e){const t=Mn(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Yu(n,e){n.uniform1iv(this.addr,e)}function $u(n,e){n.uniform2iv(this.addr,e)}function Ku(n,e){n.uniform3iv(this.addr,e)}function Zu(n,e){n.uniform4iv(this.addr,e)}function ju(n,e){n.uniform1uiv(this.addr,e)}function Ju(n,e){n.uniform2uiv(this.addr,e)}function Qu(n,e){n.uniform3uiv(this.addr,e)}function ef(n,e){n.uniform4uiv(this.addr,e)}function tf(n,e,t){const i=this.cache,a=e.length,s=Ss(t,a);ft(i,s)||(n.uniform1iv(this.addr,s),pt(i,s));for(let r=0;r!==a;++r)t.setTexture2D(e[r]||qo,s[r])}function nf(n,e,t){const i=this.cache,a=e.length,s=Ss(t,a);ft(i,s)||(n.uniform1iv(this.addr,s),pt(i,s));for(let r=0;r!==a;++r)t.setTexture3D(e[r]||$o,s[r])}function sf(n,e,t){const i=this.cache,a=e.length,s=Ss(t,a);ft(i,s)||(n.uniform1iv(this.addr,s),pt(i,s));for(let r=0;r!==a;++r)t.setTextureCube(e[r]||Ko,s[r])}function af(n,e,t){const i=this.cache,a=e.length,s=Ss(t,a);ft(i,s)||(n.uniform1iv(this.addr,s),pt(i,s));for(let r=0;r!==a;++r)t.setTexture2DArray(e[r]||Yo,s[r])}function rf(n){switch(n){case 5126:return zu;case 35664:return Hu;case 35665:return Wu;case 35666:return Gu;case 35674:return Vu;case 35675:return Xu;case 35676:return qu;case 5124:case 35670:return Yu;case 35667:case 35671:return $u;case 35668:case 35672:return Ku;case 35669:case 35673:return Zu;case 5125:return ju;case 36294:return Ju;case 36295:return Qu;case 36296:return ef;case 35678:case 36198:case 36298:case 36306:case 35682:return tf;case 35679:case 36299:case 36307:return nf;case 35680:case 36300:case 36308:case 36293:return sf;case 36289:case 36303:case 36311:case 36292:return af}}class of{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Bu(t.type)}}class lf{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=rf(t.type)}}class hf{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const a=this.seq;for(let s=0,r=a.length;s!==r;++s){const o=a[s];o.setValue(e,t[o.id],i)}}}const Zs=/(\w+)(\])?(\[|\.)?/g;function jr(n,e){n.seq.push(e),n.map[e.id]=e}function cf(n,e,t){const i=n.name,a=i.length;for(Zs.lastIndex=0;;){const s=Zs.exec(i),r=Zs.lastIndex;let o=s[1];const h=s[2]==="]",l=s[3];if(h&&(o=o|0),l===void 0||l==="["&&r+2===a){jr(t,l===void 0?new of(o,n,e):new lf(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new hf(o),jr(t,u)),t=u}}}class ps{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){const s=e.getActiveUniform(t,a),r=e.getUniformLocation(t,s.name);cf(s,r,this)}}setValue(e,t,i,a){const s=this.map[t];s!==void 0&&s.setValue(e,i,a)}setOptional(e,t,i){const a=t[i];a!==void 0&&this.setValue(e,i,a)}static upload(e,t,i,a){for(let s=0,r=t.length;s!==r;++s){const o=t[s],h=i[o.id];h.needsUpdate!==!1&&o.setValue(e,h.value,a)}}static seqWithValue(e,t){const i=[];for(let a=0,s=e.length;a!==s;++a){const r=e[a];r.id in t&&i.push(r)}return i}}function Jr(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const df=37297;let uf=0;function ff(n,e){const t=n.split(`
`),i=[],a=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let r=a;r<s;r++){const o=r+1;i.push(`${o===e?">":" "} ${o}: ${t[r]}`)}return i.join(`
`)}const Qr=new Oe;function pf(n){qe._getMatrix(Qr,qe.workingColorSpace,n);const e=`mat3( ${Qr.elements.map(t=>t.toFixed(4))} )`;switch(qe.getTransfer(n)){case vs:return[e,"LinearTransferOETF"];case nt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function eo(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),a=n.getShaderInfoLog(e).trim();if(i&&a==="")return"";const s=/ERROR: 0:(\d+)/.exec(a);if(s){const r=parseInt(s[1]);return t.toUpperCase()+`

`+a+`

`+ff(n.getShaderSource(e),r)}else return a}function mf(n,e){const t=pf(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function gf(n,e){let t;switch(e){case Ll:t="Linear";break;case Il:t="Reinhard";break;case Dl:t="Cineon";break;case kl:t="ACESFilmic";break;case Nl:t="AgX";break;case Fl:t="Neutral";break;case Ul:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const ls=new W;function _f(){qe.getLuminanceCoefficients(ls);const n=ls.x.toFixed(4),e=ls.y.toFixed(4),t=ls.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function vf(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(In).join(`
`)}function yf(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Sf(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let a=0;a<i;a++){const s=n.getActiveAttrib(e,a),r=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),t[r]={type:s.type,location:n.getAttribLocation(e,r),locationSize:o}}return t}function In(n){return n!==""}function to(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function io(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Mf=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ha(n){return n.replace(Mf,Tf)}const bf=new Map;function Tf(n,e){let t=ze[e];if(t===void 0){const i=bf.get(e);if(i!==void 0)t=ze[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Ha(t)}const Ef=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function no(n){return n.replace(Ef,wf)}function wf(n,e,t,i){let a="";for(let s=parseInt(e);s<parseInt(t);s++)a+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return a}function so(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Af(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===vo?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===cl?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===oi&&(e="SHADOWMAP_TYPE_VSM"),e}function Pf(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case fn:case pn:e="ENVMAP_TYPE_CUBE";break;case _s:e="ENVMAP_TYPE_CUBE_UV";break}return e}function xf(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case pn:e="ENVMAP_MODE_REFRACTION";break}return e}function Rf(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case yo:e="ENVMAP_BLENDING_MULTIPLY";break;case Rl:e="ENVMAP_BLENDING_MIX";break;case Cl:e="ENVMAP_BLENDING_ADD";break}return e}function Cf(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Lf(n,e,t,i){const a=n.getContext(),s=t.defines;let r=t.vertexShader,o=t.fragmentShader;const h=Af(t),l=Pf(t),c=xf(t),u=Rf(t),d=Cf(t),f=vf(t),_=yf(s),v=a.createProgram();let m,p,b=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(In).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(In).join(`
`),p.length>0&&(p+=`
`)):(m=[so(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+h:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(In).join(`
`),p=[so(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+h:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ei?"#define TONE_MAPPING":"",t.toneMapping!==Ei?ze.tonemapping_pars_fragment:"",t.toneMapping!==Ei?gf("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ze.colorspace_pars_fragment,mf("linearToOutputTexel",t.outputColorSpace),_f(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(In).join(`
`)),r=Ha(r),r=to(r,t),r=io(r,t),o=Ha(o),o=to(o,t),o=io(o,t),r=no(r),o=no(o),t.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===_r?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===_r?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const A=b+m+r,T=b+p+o,B=Jr(a,a.VERTEX_SHADER,A),R=Jr(a,a.FRAGMENT_SHADER,T);a.attachShader(v,B),a.attachShader(v,R),t.index0AttributeName!==void 0?a.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&a.bindAttribLocation(v,0,"position"),a.linkProgram(v);function C(x){if(n.debug.checkShaderErrors){const X=a.getProgramInfoLog(v).trim(),O=a.getShaderInfoLog(B).trim(),j=a.getShaderInfoLog(R).trim();let Q=!0,q=!0;if(a.getProgramParameter(v,a.LINK_STATUS)===!1)if(Q=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(a,v,B,R);else{const ee=eo(a,B,"vertex"),G=eo(a,R,"fragment");console.error("THREE.WebGLProgram: Shader Error "+a.getError()+" - VALIDATE_STATUS "+a.getProgramParameter(v,a.VALIDATE_STATUS)+`

Material Name: `+x.name+`
Material Type: `+x.type+`

Program Info Log: `+X+`
`+ee+`
`+G)}else X!==""?console.warn("THREE.WebGLProgram: Program Info Log:",X):(O===""||j==="")&&(q=!1);q&&(x.diagnostics={runnable:Q,programLog:X,vertexShader:{log:O,prefix:m},fragmentShader:{log:j,prefix:p}})}a.deleteShader(B),a.deleteShader(R),N=new ps(a,v),E=Sf(a,v)}let N;this.getUniforms=function(){return N===void 0&&C(this),N};let E;this.getAttributes=function(){return E===void 0&&C(this),E};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=a.getProgramParameter(v,df)),M},this.destroy=function(){i.releaseStatesOfProgram(this),a.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=uf++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=B,this.fragmentShader=R,this}let If=0;class Df{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,i=e.fragmentShader,a=this._getShaderStage(t),s=this._getShaderStage(i),r=this._getShaderCacheForMaterial(e);return r.has(a)===!1&&(r.add(a),a.usedTimes++),r.has(s)===!1&&(r.add(s),s.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new kf(e),t.set(e,i)),i}}class kf{constructor(e){this.id=If++,this.code=e,this.usedTimes=0}}function Uf(n,e,t,i,a,s,r){const o=new Ja,h=new Df,l=new Set,c=[],u=a.logarithmicDepthBuffer,d=a.vertexTextures;let f=a.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(E){return l.add(E),E===0?"uv":`uv${E}`}function m(E,M,x,X,O){const j=X.fog,Q=O.geometry,q=E.isMeshStandardMaterial?X.environment:null,ee=(E.isMeshStandardMaterial?t:e).get(E.envMap||q),G=ee&&ee.mapping===_s?ee.image.height:null,he=_[E.type];E.precision!==null&&(f=a.getMaxPrecision(E.precision),f!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",f,"instead."));const ge=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,Ae=ge!==void 0?ge.length:0;let P=0;Q.morphAttributes.position!==void 0&&(P=1),Q.morphAttributes.normal!==void 0&&(P=2),Q.morphAttributes.color!==void 0&&(P=3);let le,U,$,re;if(he){const et=Zt[he];le=et.vertexShader,U=et.fragmentShader}else le=E.vertexShader,U=E.fragmentShader,h.update(E),$=h.getVertexShaderID(E),re=h.getFragmentShaderID(E);const J=n.getRenderTarget(),te=n.state.buffers.depth.getReversed(),se=O.isInstancedMesh===!0,Re=O.isBatchedMesh===!0,Qe=!!E.map,Pe=!!E.matcap,$e=!!ee,I=!!E.aoMap,bt=!!E.lightMap,We=!!E.bumpMap,He=!!E.normalMap,Le=!!E.displacementMap,rt=!!E.emissiveMap,Ce=!!E.metalnessMap,w=!!E.roughnessMap,y=E.anisotropy>0,F=E.clearcoat>0,K=E.dispersion>0,ne=E.iridescence>0,Y=E.sheen>0,Ee=E.transmission>0,ue=y&&!!E.anisotropyMap,_e=F&&!!E.clearcoatMap,Xe=F&&!!E.clearcoatNormalMap,ae=F&&!!E.clearcoatRoughnessMap,ye=ne&&!!E.iridescenceMap,Ie=ne&&!!E.iridescenceThicknessMap,ke=Y&&!!E.sheenColorMap,Se=Y&&!!E.sheenRoughnessMap,Ve=!!E.specularMap,Be=!!E.specularColorMap,st=!!E.specularIntensityMap,L=Ee&&!!E.transmissionMap,de=Ee&&!!E.thicknessMap,V=!!E.gradientMap,Z=!!E.alphaMap,me=E.alphaTest>0,fe=!!E.alphaHash,Ne=!!E.extensions;let ht=Ei;E.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(ht=n.toneMapping);const _t={shaderID:he,shaderType:E.type,shaderName:E.name,vertexShader:le,fragmentShader:U,defines:E.defines,customVertexShaderID:$,customFragmentShaderID:re,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:f,batching:Re,batchingColor:Re&&O._colorsTexture!==null,instancing:se,instancingColor:se&&O.instanceColor!==null,instancingMorph:se&&O.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:J===null?n.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:yn,alphaToCoverage:!!E.alphaToCoverage,map:Qe,matcap:Pe,envMap:$e,envMapMode:$e&&ee.mapping,envMapCubeUVHeight:G,aoMap:I,lightMap:bt,bumpMap:We,normalMap:He,displacementMap:d&&Le,emissiveMap:rt,normalMapObjectSpace:He&&E.normalMapType===Wl,normalMapTangentSpace:He&&E.normalMapType===Hl,metalnessMap:Ce,roughnessMap:w,anisotropy:y,anisotropyMap:ue,clearcoat:F,clearcoatMap:_e,clearcoatNormalMap:Xe,clearcoatRoughnessMap:ae,dispersion:K,iridescence:ne,iridescenceMap:ye,iridescenceThicknessMap:Ie,sheen:Y,sheenColorMap:ke,sheenRoughnessMap:Se,specularMap:Ve,specularColorMap:Be,specularIntensityMap:st,transmission:Ee,transmissionMap:L,thicknessMap:de,gradientMap:V,opaque:E.transparent===!1&&E.blending===Hi&&E.alphaToCoverage===!1,alphaMap:Z,alphaTest:me,alphaHash:fe,combine:E.combine,mapUv:Qe&&v(E.map.channel),aoMapUv:I&&v(E.aoMap.channel),lightMapUv:bt&&v(E.lightMap.channel),bumpMapUv:We&&v(E.bumpMap.channel),normalMapUv:He&&v(E.normalMap.channel),displacementMapUv:Le&&v(E.displacementMap.channel),emissiveMapUv:rt&&v(E.emissiveMap.channel),metalnessMapUv:Ce&&v(E.metalnessMap.channel),roughnessMapUv:w&&v(E.roughnessMap.channel),anisotropyMapUv:ue&&v(E.anisotropyMap.channel),clearcoatMapUv:_e&&v(E.clearcoatMap.channel),clearcoatNormalMapUv:Xe&&v(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ae&&v(E.clearcoatRoughnessMap.channel),iridescenceMapUv:ye&&v(E.iridescenceMap.channel),iridescenceThicknessMapUv:Ie&&v(E.iridescenceThicknessMap.channel),sheenColorMapUv:ke&&v(E.sheenColorMap.channel),sheenRoughnessMapUv:Se&&v(E.sheenRoughnessMap.channel),specularMapUv:Ve&&v(E.specularMap.channel),specularColorMapUv:Be&&v(E.specularColorMap.channel),specularIntensityMapUv:st&&v(E.specularIntensityMap.channel),transmissionMapUv:L&&v(E.transmissionMap.channel),thicknessMapUv:de&&v(E.thicknessMap.channel),alphaMapUv:Z&&v(E.alphaMap.channel),vertexTangents:!!Q.attributes.tangent&&(He||y),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!Q.attributes.uv&&(Qe||Z),fog:!!j,useFog:E.fog===!0,fogExp2:!!j&&j.isFogExp2,flatShading:E.flatShading===!0,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:te,skinning:O.isSkinnedMesh===!0,morphTargets:Q.morphAttributes.position!==void 0,morphNormals:Q.morphAttributes.normal!==void 0,morphColors:Q.morphAttributes.color!==void 0,morphTargetsCount:Ae,morphTextureStride:P,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:E.dithering,shadowMapEnabled:n.shadowMap.enabled&&x.length>0,shadowMapType:n.shadowMap.type,toneMapping:ht,decodeVideoTexture:Qe&&E.map.isVideoTexture===!0&&qe.getTransfer(E.map.colorSpace)===nt,decodeVideoTextureEmissive:rt&&E.emissiveMap.isVideoTexture===!0&&qe.getTransfer(E.emissiveMap.colorSpace)===nt,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===li,flipSided:E.side===xt,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:Ne&&E.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ne&&E.extensions.multiDraw===!0||Re)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return _t.vertexUv1s=l.has(1),_t.vertexUv2s=l.has(2),_t.vertexUv3s=l.has(3),l.clear(),_t}function p(E){const M=[];if(E.shaderID?M.push(E.shaderID):(M.push(E.customVertexShaderID),M.push(E.customFragmentShaderID)),E.defines!==void 0)for(const x in E.defines)M.push(x),M.push(E.defines[x]);return E.isRawShaderMaterial===!1&&(b(M,E),A(M,E),M.push(n.outputColorSpace)),M.push(E.customProgramCacheKey),M.join()}function b(E,M){E.push(M.precision),E.push(M.outputColorSpace),E.push(M.envMapMode),E.push(M.envMapCubeUVHeight),E.push(M.mapUv),E.push(M.alphaMapUv),E.push(M.lightMapUv),E.push(M.aoMapUv),E.push(M.bumpMapUv),E.push(M.normalMapUv),E.push(M.displacementMapUv),E.push(M.emissiveMapUv),E.push(M.metalnessMapUv),E.push(M.roughnessMapUv),E.push(M.anisotropyMapUv),E.push(M.clearcoatMapUv),E.push(M.clearcoatNormalMapUv),E.push(M.clearcoatRoughnessMapUv),E.push(M.iridescenceMapUv),E.push(M.iridescenceThicknessMapUv),E.push(M.sheenColorMapUv),E.push(M.sheenRoughnessMapUv),E.push(M.specularMapUv),E.push(M.specularColorMapUv),E.push(M.specularIntensityMapUv),E.push(M.transmissionMapUv),E.push(M.thicknessMapUv),E.push(M.combine),E.push(M.fogExp2),E.push(M.sizeAttenuation),E.push(M.morphTargetsCount),E.push(M.morphAttributeCount),E.push(M.numDirLights),E.push(M.numPointLights),E.push(M.numSpotLights),E.push(M.numSpotLightMaps),E.push(M.numHemiLights),E.push(M.numRectAreaLights),E.push(M.numDirLightShadows),E.push(M.numPointLightShadows),E.push(M.numSpotLightShadows),E.push(M.numSpotLightShadowsWithMaps),E.push(M.numLightProbes),E.push(M.shadowMapType),E.push(M.toneMapping),E.push(M.numClippingPlanes),E.push(M.numClipIntersection),E.push(M.depthPacking)}function A(E,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),E.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),E.push(o.mask)}function T(E){const M=_[E.type];let x;if(M){const X=Zt[M];x=_h.clone(X.uniforms)}else x=E.uniforms;return x}function B(E,M){let x;for(let X=0,O=c.length;X<O;X++){const j=c[X];if(j.cacheKey===M){x=j,++x.usedTimes;break}}return x===void 0&&(x=new Lf(n,M,E,s),c.push(x)),x}function R(E){if(--E.usedTimes===0){const M=c.indexOf(E);c[M]=c[c.length-1],c.pop(),E.destroy()}}function C(E){h.remove(E)}function N(){h.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:T,acquireProgram:B,releaseProgram:R,releaseShaderCache:C,programs:c,dispose:N}}function Nf(){let n=new WeakMap;function e(r){return n.has(r)}function t(r){let o=n.get(r);return o===void 0&&(o={},n.set(r,o)),o}function i(r){n.delete(r)}function a(r,o,h){n.get(r)[o]=h}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:a,dispose:s}}function Ff(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function ao(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function ro(){const n=[];let e=0;const t=[],i=[],a=[];function s(){e=0,t.length=0,i.length=0,a.length=0}function r(u,d,f,_,v,m){let p=n[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:_,renderOrder:u.renderOrder,z:v,group:m},n[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=_,p.renderOrder=u.renderOrder,p.z=v,p.group=m),e++,p}function o(u,d,f,_,v,m){const p=r(u,d,f,_,v,m);f.transmission>0?i.push(p):f.transparent===!0?a.push(p):t.push(p)}function h(u,d,f,_,v,m){const p=r(u,d,f,_,v,m);f.transmission>0?i.unshift(p):f.transparent===!0?a.unshift(p):t.unshift(p)}function l(u,d){t.length>1&&t.sort(u||Ff),i.length>1&&i.sort(d||ao),a.length>1&&a.sort(d||ao)}function c(){for(let u=e,d=n.length;u<d;u++){const f=n[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:i,transparent:a,init:s,push:o,unshift:h,finish:c,sort:l}}function Of(){let n=new WeakMap;function e(i,a){const s=n.get(i);let r;return s===void 0?(r=new ro,n.set(i,[r])):a>=s.length?(r=new ro,s.push(r)):r=s[a],r}function t(){n=new WeakMap}return{get:e,dispose:t}}function Bf(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new W,color:new tt};break;case"SpotLight":t={position:new W,direction:new W,color:new tt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new W,color:new tt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new W,skyColor:new tt,groundColor:new tt};break;case"RectAreaLight":t={color:new tt,position:new W,halfWidth:new W,halfHeight:new W};break}return n[e.id]=t,t}}}function zf(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new it};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new it};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new it,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let Hf=0;function Wf(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Gf(n){const e=new Bf,t=zf(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new W);const a=new W,s=new dt,r=new dt;function o(l){let c=0,u=0,d=0;for(let E=0;E<9;E++)i.probe[E].set(0,0,0);let f=0,_=0,v=0,m=0,p=0,b=0,A=0,T=0,B=0,R=0,C=0;l.sort(Wf);for(let E=0,M=l.length;E<M;E++){const x=l[E],X=x.color,O=x.intensity,j=x.distance,Q=x.shadow&&x.shadow.map?x.shadow.map.texture:null;if(x.isAmbientLight)c+=X.r*O,u+=X.g*O,d+=X.b*O;else if(x.isLightProbe){for(let q=0;q<9;q++)i.probe[q].addScaledVector(x.sh.coefficients[q],O);C++}else if(x.isDirectionalLight){const q=e.get(x);if(q.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){const ee=x.shadow,G=t.get(x);G.shadowIntensity=ee.intensity,G.shadowBias=ee.bias,G.shadowNormalBias=ee.normalBias,G.shadowRadius=ee.radius,G.shadowMapSize=ee.mapSize,i.directionalShadow[f]=G,i.directionalShadowMap[f]=Q,i.directionalShadowMatrix[f]=x.shadow.matrix,b++}i.directional[f]=q,f++}else if(x.isSpotLight){const q=e.get(x);q.position.setFromMatrixPosition(x.matrixWorld),q.color.copy(X).multiplyScalar(O),q.distance=j,q.coneCos=Math.cos(x.angle),q.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),q.decay=x.decay,i.spot[v]=q;const ee=x.shadow;if(x.map&&(i.spotLightMap[B]=x.map,B++,ee.updateMatrices(x),x.castShadow&&R++),i.spotLightMatrix[v]=ee.matrix,x.castShadow){const G=t.get(x);G.shadowIntensity=ee.intensity,G.shadowBias=ee.bias,G.shadowNormalBias=ee.normalBias,G.shadowRadius=ee.radius,G.shadowMapSize=ee.mapSize,i.spotShadow[v]=G,i.spotShadowMap[v]=Q,T++}v++}else if(x.isRectAreaLight){const q=e.get(x);q.color.copy(X).multiplyScalar(O),q.halfWidth.set(x.width*.5,0,0),q.halfHeight.set(0,x.height*.5,0),i.rectArea[m]=q,m++}else if(x.isPointLight){const q=e.get(x);if(q.color.copy(x.color).multiplyScalar(x.intensity),q.distance=x.distance,q.decay=x.decay,x.castShadow){const ee=x.shadow,G=t.get(x);G.shadowIntensity=ee.intensity,G.shadowBias=ee.bias,G.shadowNormalBias=ee.normalBias,G.shadowRadius=ee.radius,G.shadowMapSize=ee.mapSize,G.shadowCameraNear=ee.camera.near,G.shadowCameraFar=ee.camera.far,i.pointShadow[_]=G,i.pointShadowMap[_]=Q,i.pointShadowMatrix[_]=x.shadow.matrix,A++}i.point[_]=q,_++}else if(x.isHemisphereLight){const q=e.get(x);q.skyColor.copy(x.color).multiplyScalar(O),q.groundColor.copy(x.groundColor).multiplyScalar(O),i.hemi[p]=q,p++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ce.LTC_FLOAT_1,i.rectAreaLTC2=ce.LTC_FLOAT_2):(i.rectAreaLTC1=ce.LTC_HALF_1,i.rectAreaLTC2=ce.LTC_HALF_2)),i.ambient[0]=c,i.ambient[1]=u,i.ambient[2]=d;const N=i.hash;(N.directionalLength!==f||N.pointLength!==_||N.spotLength!==v||N.rectAreaLength!==m||N.hemiLength!==p||N.numDirectionalShadows!==b||N.numPointShadows!==A||N.numSpotShadows!==T||N.numSpotMaps!==B||N.numLightProbes!==C)&&(i.directional.length=f,i.spot.length=v,i.rectArea.length=m,i.point.length=_,i.hemi.length=p,i.directionalShadow.length=b,i.directionalShadowMap.length=b,i.pointShadow.length=A,i.pointShadowMap.length=A,i.spotShadow.length=T,i.spotShadowMap.length=T,i.directionalShadowMatrix.length=b,i.pointShadowMatrix.length=A,i.spotLightMatrix.length=T+B-R,i.spotLightMap.length=B,i.numSpotLightShadowsWithMaps=R,i.numLightProbes=C,N.directionalLength=f,N.pointLength=_,N.spotLength=v,N.rectAreaLength=m,N.hemiLength=p,N.numDirectionalShadows=b,N.numPointShadows=A,N.numSpotShadows=T,N.numSpotMaps=B,N.numLightProbes=C,i.version=Hf++)}function h(l,c){let u=0,d=0,f=0,_=0,v=0;const m=c.matrixWorldInverse;for(let p=0,b=l.length;p<b;p++){const A=l[p];if(A.isDirectionalLight){const T=i.directional[u];T.direction.setFromMatrixPosition(A.matrixWorld),a.setFromMatrixPosition(A.target.matrixWorld),T.direction.sub(a),T.direction.transformDirection(m),u++}else if(A.isSpotLight){const T=i.spot[f];T.position.setFromMatrixPosition(A.matrixWorld),T.position.applyMatrix4(m),T.direction.setFromMatrixPosition(A.matrixWorld),a.setFromMatrixPosition(A.target.matrixWorld),T.direction.sub(a),T.direction.transformDirection(m),f++}else if(A.isRectAreaLight){const T=i.rectArea[_];T.position.setFromMatrixPosition(A.matrixWorld),T.position.applyMatrix4(m),r.identity(),s.copy(A.matrixWorld),s.premultiply(m),r.extractRotation(s),T.halfWidth.set(A.width*.5,0,0),T.halfHeight.set(0,A.height*.5,0),T.halfWidth.applyMatrix4(r),T.halfHeight.applyMatrix4(r),_++}else if(A.isPointLight){const T=i.point[d];T.position.setFromMatrixPosition(A.matrixWorld),T.position.applyMatrix4(m),d++}else if(A.isHemisphereLight){const T=i.hemi[v];T.direction.setFromMatrixPosition(A.matrixWorld),T.direction.transformDirection(m),v++}}}return{setup:o,setupView:h,state:i}}function oo(n){const e=new Gf(n),t=[],i=[];function a(c){l.camera=c,t.length=0,i.length=0}function s(c){t.push(c)}function r(c){i.push(c)}function o(){e.setup(t)}function h(c){e.setupView(t,c)}const l={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:a,state:l,setupLights:o,setupLightsView:h,pushLight:s,pushShadow:r}}function Vf(n){let e=new WeakMap;function t(a,s=0){const r=e.get(a);let o;return r===void 0?(o=new oo(n),e.set(a,[o])):s>=r.length?(o=new oo(n),r.push(o)):o=r[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}class Xf extends ys{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Bl,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class qf extends ys{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Yf=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,$f=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Kf(n,e,t){let i=new Wo;const a=new it,s=new it,r=new ct,o=new Xf({depthPacking:zl}),h=new qf,l={},c=t.maxTextureSize,u={[wi]:xt,[xt]:wi,[li]:li},d=new Ai({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new it},radius:{value:4}},vertexShader:Yf,fragmentShader:$f}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const _=new Xi;_.setAttribute("position",new Jt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new gt(_,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=vo;let p=this.type;this.render=function(R,C,N){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||R.length===0)return;const E=n.getRenderTarget(),M=n.getActiveCubeFace(),x=n.getActiveMipmapLevel(),X=n.state;X.setBlending(Ti),X.buffers.color.setClear(1,1,1,1),X.buffers.depth.setTest(!0),X.setScissorTest(!1);const O=p!==oi&&this.type===oi,j=p===oi&&this.type!==oi;for(let Q=0,q=R.length;Q<q;Q++){const ee=R[Q],G=ee.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",ee,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;a.copy(G.mapSize);const he=G.getFrameExtents();if(a.multiply(he),s.copy(G.mapSize),(a.x>c||a.y>c)&&(a.x>c&&(s.x=Math.floor(c/he.x),a.x=s.x*he.x,G.mapSize.x=s.x),a.y>c&&(s.y=Math.floor(c/he.y),a.y=s.y*he.y,G.mapSize.y=s.y)),G.map===null||O===!0||j===!0){const Ae=this.type!==oi?{minFilter:Yt,magFilter:Yt}:{};G.map!==null&&G.map.dispose(),G.map=new Vi(a.x,a.y,Ae),G.map.texture.name=ee.name+".shadowMap",G.camera.updateProjectionMatrix()}n.setRenderTarget(G.map),n.clear();const ge=G.getViewportCount();for(let Ae=0;Ae<ge;Ae++){const P=G.getViewport(Ae);r.set(s.x*P.x,s.y*P.y,s.x*P.z,s.y*P.w),X.viewport(r),G.updateMatrices(ee,Ae),i=G.getFrustum(),T(C,N,G.camera,ee,this.type)}G.isPointLightShadow!==!0&&this.type===oi&&b(G,N),G.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(E,M,x)};function b(R,C){const N=e.update(v);d.defines.VSM_SAMPLES!==R.blurSamples&&(d.defines.VSM_SAMPLES=R.blurSamples,f.defines.VSM_SAMPLES=R.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),R.mapPass===null&&(R.mapPass=new Vi(a.x,a.y)),d.uniforms.shadow_pass.value=R.map.texture,d.uniforms.resolution.value=R.mapSize,d.uniforms.radius.value=R.radius,n.setRenderTarget(R.mapPass),n.clear(),n.renderBufferDirect(C,null,N,d,v,null),f.uniforms.shadow_pass.value=R.mapPass.texture,f.uniforms.resolution.value=R.mapSize,f.uniforms.radius.value=R.radius,n.setRenderTarget(R.map),n.clear(),n.renderBufferDirect(C,null,N,f,v,null)}function A(R,C,N,E){let M=null;const x=N.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(x!==void 0)M=x;else if(M=N.isPointLight===!0?h:o,n.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0){const X=M.uuid,O=C.uuid;let j=l[X];j===void 0&&(j={},l[X]=j);let Q=j[O];Q===void 0&&(Q=M.clone(),j[O]=Q,C.addEventListener("dispose",B)),M=Q}if(M.visible=C.visible,M.wireframe=C.wireframe,E===oi?M.side=C.shadowSide!==null?C.shadowSide:C.side:M.side=C.shadowSide!==null?C.shadowSide:u[C.side],M.alphaMap=C.alphaMap,M.alphaTest=C.alphaTest,M.map=C.map,M.clipShadows=C.clipShadows,M.clippingPlanes=C.clippingPlanes,M.clipIntersection=C.clipIntersection,M.displacementMap=C.displacementMap,M.displacementScale=C.displacementScale,M.displacementBias=C.displacementBias,M.wireframeLinewidth=C.wireframeLinewidth,M.linewidth=C.linewidth,N.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const X=n.properties.get(M);X.light=N}return M}function T(R,C,N,E,M){if(R.visible===!1)return;if(R.layers.test(C.layers)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&M===oi)&&(!R.frustumCulled||i.intersectsObject(R))){R.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse,R.matrixWorld);const O=e.update(R),j=R.material;if(Array.isArray(j)){const Q=O.groups;for(let q=0,ee=Q.length;q<ee;q++){const G=Q[q],he=j[G.materialIndex];if(he&&he.visible){const ge=A(R,he,E,M);R.onBeforeShadow(n,R,C,N,O,ge,G),n.renderBufferDirect(N,null,O,ge,R,G),R.onAfterShadow(n,R,C,N,O,ge,G)}}}else if(j.visible){const Q=A(R,j,E,M);R.onBeforeShadow(n,R,C,N,O,Q,null),n.renderBufferDirect(N,null,O,Q,R,null),R.onAfterShadow(n,R,C,N,O,Q,null)}}const X=R.children;for(let O=0,j=X.length;O<j;O++)T(X[O],C,N,E,M)}function B(R){R.target.removeEventListener("dispose",B);for(const N in l){const E=l[N],M=R.target.uuid;M in E&&(E[M].dispose(),delete E[M])}}}const Zf={[sa]:aa,[ra]:ha,[oa]:ca,[un]:la,[aa]:sa,[ha]:ra,[ca]:oa,[la]:un};function jf(n,e){function t(){let L=!1;const de=new ct;let V=null;const Z=new ct(0,0,0,0);return{setMask:function(me){V!==me&&!L&&(n.colorMask(me,me,me,me),V=me)},setLocked:function(me){L=me},setClear:function(me,fe,Ne,ht,_t){_t===!0&&(me*=ht,fe*=ht,Ne*=ht),de.set(me,fe,Ne,ht),Z.equals(de)===!1&&(n.clearColor(me,fe,Ne,ht),Z.copy(de))},reset:function(){L=!1,V=null,Z.set(-1,0,0,0)}}}function i(){let L=!1,de=!1,V=null,Z=null,me=null;return{setReversed:function(fe){if(de!==fe){const Ne=e.get("EXT_clip_control");de?Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.ZERO_TO_ONE_EXT):Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.NEGATIVE_ONE_TO_ONE_EXT);const ht=me;me=null,this.setClear(ht)}de=fe},getReversed:function(){return de},setTest:function(fe){fe?J(n.DEPTH_TEST):te(n.DEPTH_TEST)},setMask:function(fe){V!==fe&&!L&&(n.depthMask(fe),V=fe)},setFunc:function(fe){if(de&&(fe=Zf[fe]),Z!==fe){switch(fe){case sa:n.depthFunc(n.NEVER);break;case aa:n.depthFunc(n.ALWAYS);break;case ra:n.depthFunc(n.LESS);break;case un:n.depthFunc(n.LEQUAL);break;case oa:n.depthFunc(n.EQUAL);break;case la:n.depthFunc(n.GEQUAL);break;case ha:n.depthFunc(n.GREATER);break;case ca:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Z=fe}},setLocked:function(fe){L=fe},setClear:function(fe){me!==fe&&(de&&(fe=1-fe),n.clearDepth(fe),me=fe)},reset:function(){L=!1,V=null,Z=null,me=null,de=!1}}}function a(){let L=!1,de=null,V=null,Z=null,me=null,fe=null,Ne=null,ht=null,_t=null;return{setTest:function(et){L||(et?J(n.STENCIL_TEST):te(n.STENCIL_TEST))},setMask:function(et){de!==et&&!L&&(n.stencilMask(et),de=et)},setFunc:function(et,Bt,ei){(V!==et||Z!==Bt||me!==ei)&&(n.stencilFunc(et,Bt,ei),V=et,Z=Bt,me=ei)},setOp:function(et,Bt,ei){(fe!==et||Ne!==Bt||ht!==ei)&&(n.stencilOp(et,Bt,ei),fe=et,Ne=Bt,ht=ei)},setLocked:function(et){L=et},setClear:function(et){_t!==et&&(n.clearStencil(et),_t=et)},reset:function(){L=!1,de=null,V=null,Z=null,me=null,fe=null,Ne=null,ht=null,_t=null}}}const s=new t,r=new i,o=new a,h=new WeakMap,l=new WeakMap;let c={},u={},d=new WeakMap,f=[],_=null,v=!1,m=null,p=null,b=null,A=null,T=null,B=null,R=null,C=new tt(0,0,0),N=0,E=!1,M=null,x=null,X=null,O=null,j=null;const Q=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let q=!1,ee=0;const G=n.getParameter(n.VERSION);G.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(G)[1]),q=ee>=1):G.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),q=ee>=2);let he=null,ge={};const Ae=n.getParameter(n.SCISSOR_BOX),P=n.getParameter(n.VIEWPORT),le=new ct().fromArray(Ae),U=new ct().fromArray(P);function $(L,de,V,Z){const me=new Uint8Array(4),fe=n.createTexture();n.bindTexture(L,fe),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ne=0;Ne<V;Ne++)L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY?n.texImage3D(de,0,n.RGBA,1,1,Z,0,n.RGBA,n.UNSIGNED_BYTE,me):n.texImage2D(de+Ne,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,me);return fe}const re={};re[n.TEXTURE_2D]=$(n.TEXTURE_2D,n.TEXTURE_2D,1),re[n.TEXTURE_CUBE_MAP]=$(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),re[n.TEXTURE_2D_ARRAY]=$(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),re[n.TEXTURE_3D]=$(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),J(n.DEPTH_TEST),r.setFunc(un),We(!1),He(dr),J(n.CULL_FACE),I(Ti);function J(L){c[L]!==!0&&(n.enable(L),c[L]=!0)}function te(L){c[L]!==!1&&(n.disable(L),c[L]=!1)}function se(L,de){return u[L]!==de?(n.bindFramebuffer(L,de),u[L]=de,L===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=de),L===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=de),!0):!1}function Re(L,de){let V=f,Z=!1;if(L){V=d.get(de),V===void 0&&(V=[],d.set(de,V));const me=L.textures;if(V.length!==me.length||V[0]!==n.COLOR_ATTACHMENT0){for(let fe=0,Ne=me.length;fe<Ne;fe++)V[fe]=n.COLOR_ATTACHMENT0+fe;V.length=me.length,Z=!0}}else V[0]!==n.BACK&&(V[0]=n.BACK,Z=!0);Z&&n.drawBuffers(V)}function Qe(L){return _!==L?(n.useProgram(L),_=L,!0):!1}const Pe={[Ni]:n.FUNC_ADD,[ul]:n.FUNC_SUBTRACT,[fl]:n.FUNC_REVERSE_SUBTRACT};Pe[pl]=n.MIN,Pe[ml]=n.MAX;const $e={[gl]:n.ZERO,[_l]:n.ONE,[vl]:n.SRC_COLOR,[ia]:n.SRC_ALPHA,[El]:n.SRC_ALPHA_SATURATE,[bl]:n.DST_COLOR,[Sl]:n.DST_ALPHA,[yl]:n.ONE_MINUS_SRC_COLOR,[na]:n.ONE_MINUS_SRC_ALPHA,[Tl]:n.ONE_MINUS_DST_COLOR,[Ml]:n.ONE_MINUS_DST_ALPHA,[wl]:n.CONSTANT_COLOR,[Al]:n.ONE_MINUS_CONSTANT_COLOR,[Pl]:n.CONSTANT_ALPHA,[xl]:n.ONE_MINUS_CONSTANT_ALPHA};function I(L,de,V,Z,me,fe,Ne,ht,_t,et){if(L===Ti){v===!0&&(te(n.BLEND),v=!1);return}if(v===!1&&(J(n.BLEND),v=!0),L!==dl){if(L!==m||et!==E){if((p!==Ni||T!==Ni)&&(n.blendEquation(n.FUNC_ADD),p=Ni,T=Ni),et)switch(L){case Hi:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ur:n.blendFunc(n.ONE,n.ONE);break;case fr:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case pr:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case Hi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ur:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case fr:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case pr:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}b=null,A=null,B=null,R=null,C.set(0,0,0),N=0,m=L,E=et}return}me=me||de,fe=fe||V,Ne=Ne||Z,(de!==p||me!==T)&&(n.blendEquationSeparate(Pe[de],Pe[me]),p=de,T=me),(V!==b||Z!==A||fe!==B||Ne!==R)&&(n.blendFuncSeparate($e[V],$e[Z],$e[fe],$e[Ne]),b=V,A=Z,B=fe,R=Ne),(ht.equals(C)===!1||_t!==N)&&(n.blendColor(ht.r,ht.g,ht.b,_t),C.copy(ht),N=_t),m=L,E=!1}function bt(L,de){L.side===li?te(n.CULL_FACE):J(n.CULL_FACE);let V=L.side===xt;de&&(V=!V),We(V),L.blending===Hi&&L.transparent===!1?I(Ti):I(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),r.setFunc(L.depthFunc),r.setTest(L.depthTest),r.setMask(L.depthWrite),s.setMask(L.colorWrite);const Z=L.stencilWrite;o.setTest(Z),Z&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),rt(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?J(n.SAMPLE_ALPHA_TO_COVERAGE):te(n.SAMPLE_ALPHA_TO_COVERAGE)}function We(L){M!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),M=L)}function He(L){L!==ll?(J(n.CULL_FACE),L!==x&&(L===dr?n.cullFace(n.BACK):L===hl?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):te(n.CULL_FACE),x=L}function Le(L){L!==X&&(q&&n.lineWidth(L),X=L)}function rt(L,de,V){L?(J(n.POLYGON_OFFSET_FILL),(O!==de||j!==V)&&(n.polygonOffset(de,V),O=de,j=V)):te(n.POLYGON_OFFSET_FILL)}function Ce(L){L?J(n.SCISSOR_TEST):te(n.SCISSOR_TEST)}function w(L){L===void 0&&(L=n.TEXTURE0+Q-1),he!==L&&(n.activeTexture(L),he=L)}function y(L,de,V){V===void 0&&(he===null?V=n.TEXTURE0+Q-1:V=he);let Z=ge[V];Z===void 0&&(Z={type:void 0,texture:void 0},ge[V]=Z),(Z.type!==L||Z.texture!==de)&&(he!==V&&(n.activeTexture(V),he=V),n.bindTexture(L,de||re[L]),Z.type=L,Z.texture=de)}function F(){const L=ge[he];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function K(){try{n.compressedTexImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ne(){try{n.compressedTexImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Y(){try{n.texSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ee(){try{n.texSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ue(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function _e(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Xe(){try{n.texStorage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ae(){try{n.texStorage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ye(){try{n.texImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ie(){try{n.texImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ke(L){le.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),le.copy(L))}function Se(L){U.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),U.copy(L))}function Ve(L,de){let V=l.get(de);V===void 0&&(V=new WeakMap,l.set(de,V));let Z=V.get(L);Z===void 0&&(Z=n.getUniformBlockIndex(de,L.name),V.set(L,Z))}function Be(L,de){const Z=l.get(de).get(L);h.get(de)!==Z&&(n.uniformBlockBinding(de,Z,L.__bindingPointIndex),h.set(de,Z))}function st(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),r.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),c={},he=null,ge={},u={},d=new WeakMap,f=[],_=null,v=!1,m=null,p=null,b=null,A=null,T=null,B=null,R=null,C=new tt(0,0,0),N=0,E=!1,M=null,x=null,X=null,O=null,j=null,le.set(0,0,n.canvas.width,n.canvas.height),U.set(0,0,n.canvas.width,n.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:J,disable:te,bindFramebuffer:se,drawBuffers:Re,useProgram:Qe,setBlending:I,setMaterial:bt,setFlipSided:We,setCullFace:He,setLineWidth:Le,setPolygonOffset:rt,setScissorTest:Ce,activeTexture:w,bindTexture:y,unbindTexture:F,compressedTexImage2D:K,compressedTexImage3D:ne,texImage2D:ye,texImage3D:Ie,updateUBOMapping:Ve,uniformBlockBinding:Be,texStorage2D:Xe,texStorage3D:ae,texSubImage2D:Y,texSubImage3D:Ee,compressedTexSubImage2D:ue,compressedTexSubImage3D:_e,scissor:ke,viewport:Se,reset:st}}function lo(n,e,t,i){const a=Jf(i);switch(t){case Eo:return n*e;case Ao:return n*e;case Po:return n*e*2;case xo:return n*e/a.components*a.byteLength;case $a:return n*e/a.components*a.byteLength;case Ro:return n*e*2/a.components*a.byteLength;case Ka:return n*e*2/a.components*a.byteLength;case wo:return n*e*3/a.components*a.byteLength;case qt:return n*e*4/a.components*a.byteLength;case Za:return n*e*4/a.components*a.byteLength;case hs:case cs:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ds:case us:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ma:case _a:return Math.max(n,16)*Math.max(e,8)/4;case pa:case ga:return Math.max(n,8)*Math.max(e,8)/2;case va:case ya:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Sa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ma:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ba:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Ta:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Ea:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case wa:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Aa:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Pa:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case xa:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Ra:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Ca:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case La:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Ia:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Da:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case ka:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case fs:case Ua:case Na:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Co:case Fa:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Oa:case Ba:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Jf(n){switch(n){case ui:case Mo:return{byteLength:1,components:1};case kn:case bo:case Un:return{byteLength:2,components:1};case qa:case Ya:return{byteLength:2,components:4};case Gi:case Xa:case hi:return{byteLength:4,components:1};case To:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function Qf(n,e,t,i,a,s,r){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,h=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new it,c=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(w,y){return f?new OffscreenCanvas(w,y):gs("canvas")}function v(w,y,F){let K=1;const ne=Ce(w);if((ne.width>F||ne.height>F)&&(K=F/Math.max(ne.width,ne.height)),K<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const Y=Math.floor(K*ne.width),Ee=Math.floor(K*ne.height);u===void 0&&(u=_(Y,Ee));const ue=y?_(Y,Ee):u;return ue.width=Y,ue.height=Ee,ue.getContext("2d").drawImage(w,0,0,Y,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ne.width+"x"+ne.height+") to ("+Y+"x"+Ee+")."),ue}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ne.width+"x"+ne.height+")."),w;return w}function m(w){return w.generateMipmaps}function p(w){n.generateMipmap(w)}function b(w){return w.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?n.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function A(w,y,F,K,ne=!1){if(w!==null){if(n[w]!==void 0)return n[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let Y=y;if(y===n.RED&&(F===n.FLOAT&&(Y=n.R32F),F===n.HALF_FLOAT&&(Y=n.R16F),F===n.UNSIGNED_BYTE&&(Y=n.R8)),y===n.RED_INTEGER&&(F===n.UNSIGNED_BYTE&&(Y=n.R8UI),F===n.UNSIGNED_SHORT&&(Y=n.R16UI),F===n.UNSIGNED_INT&&(Y=n.R32UI),F===n.BYTE&&(Y=n.R8I),F===n.SHORT&&(Y=n.R16I),F===n.INT&&(Y=n.R32I)),y===n.RG&&(F===n.FLOAT&&(Y=n.RG32F),F===n.HALF_FLOAT&&(Y=n.RG16F),F===n.UNSIGNED_BYTE&&(Y=n.RG8)),y===n.RG_INTEGER&&(F===n.UNSIGNED_BYTE&&(Y=n.RG8UI),F===n.UNSIGNED_SHORT&&(Y=n.RG16UI),F===n.UNSIGNED_INT&&(Y=n.RG32UI),F===n.BYTE&&(Y=n.RG8I),F===n.SHORT&&(Y=n.RG16I),F===n.INT&&(Y=n.RG32I)),y===n.RGB_INTEGER&&(F===n.UNSIGNED_BYTE&&(Y=n.RGB8UI),F===n.UNSIGNED_SHORT&&(Y=n.RGB16UI),F===n.UNSIGNED_INT&&(Y=n.RGB32UI),F===n.BYTE&&(Y=n.RGB8I),F===n.SHORT&&(Y=n.RGB16I),F===n.INT&&(Y=n.RGB32I)),y===n.RGBA_INTEGER&&(F===n.UNSIGNED_BYTE&&(Y=n.RGBA8UI),F===n.UNSIGNED_SHORT&&(Y=n.RGBA16UI),F===n.UNSIGNED_INT&&(Y=n.RGBA32UI),F===n.BYTE&&(Y=n.RGBA8I),F===n.SHORT&&(Y=n.RGBA16I),F===n.INT&&(Y=n.RGBA32I)),y===n.RGB&&F===n.UNSIGNED_INT_5_9_9_9_REV&&(Y=n.RGB9_E5),y===n.RGBA){const Ee=ne?vs:qe.getTransfer(K);F===n.FLOAT&&(Y=n.RGBA32F),F===n.HALF_FLOAT&&(Y=n.RGBA16F),F===n.UNSIGNED_BYTE&&(Y=Ee===nt?n.SRGB8_ALPHA8:n.RGBA8),F===n.UNSIGNED_SHORT_4_4_4_4&&(Y=n.RGBA4),F===n.UNSIGNED_SHORT_5_5_5_1&&(Y=n.RGB5_A1)}return(Y===n.R16F||Y===n.R32F||Y===n.RG16F||Y===n.RG32F||Y===n.RGBA16F||Y===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Y}function T(w,y){let F;return w?y===null||y===Gi||y===mn?F=n.DEPTH24_STENCIL8:y===hi?F=n.DEPTH32F_STENCIL8:y===kn&&(F=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===Gi||y===mn?F=n.DEPTH_COMPONENT24:y===hi?F=n.DEPTH_COMPONENT32F:y===kn&&(F=n.DEPTH_COMPONENT16),F}function B(w,y){return m(w)===!0||w.isFramebufferTexture&&w.minFilter!==Yt&&w.minFilter!==Ft?Math.log2(Math.max(y.width,y.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?y.mipmaps.length:1}function R(w){const y=w.target;y.removeEventListener("dispose",R),N(y),y.isVideoTexture&&c.delete(y)}function C(w){const y=w.target;y.removeEventListener("dispose",C),M(y)}function N(w){const y=i.get(w);if(y.__webglInit===void 0)return;const F=w.source,K=d.get(F);if(K){const ne=K[y.__cacheKey];ne.usedTimes--,ne.usedTimes===0&&E(w),Object.keys(K).length===0&&d.delete(F)}i.remove(w)}function E(w){const y=i.get(w);n.deleteTexture(y.__webglTexture);const F=w.source,K=d.get(F);delete K[y.__cacheKey],r.memory.textures--}function M(w){const y=i.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),i.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(y.__webglFramebuffer[K]))for(let ne=0;ne<y.__webglFramebuffer[K].length;ne++)n.deleteFramebuffer(y.__webglFramebuffer[K][ne]);else n.deleteFramebuffer(y.__webglFramebuffer[K]);y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer[K])}else{if(Array.isArray(y.__webglFramebuffer))for(let K=0;K<y.__webglFramebuffer.length;K++)n.deleteFramebuffer(y.__webglFramebuffer[K]);else n.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&n.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let K=0;K<y.__webglColorRenderbuffer.length;K++)y.__webglColorRenderbuffer[K]&&n.deleteRenderbuffer(y.__webglColorRenderbuffer[K]);y.__webglDepthRenderbuffer&&n.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const F=w.textures;for(let K=0,ne=F.length;K<ne;K++){const Y=i.get(F[K]);Y.__webglTexture&&(n.deleteTexture(Y.__webglTexture),r.memory.textures--),i.remove(F[K])}i.remove(w)}let x=0;function X(){x=0}function O(){const w=x;return w>=a.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+a.maxTextures),x+=1,w}function j(w){const y=[];return y.push(w.wrapS),y.push(w.wrapT),y.push(w.wrapR||0),y.push(w.magFilter),y.push(w.minFilter),y.push(w.anisotropy),y.push(w.internalFormat),y.push(w.format),y.push(w.type),y.push(w.generateMipmaps),y.push(w.premultiplyAlpha),y.push(w.flipY),y.push(w.unpackAlignment),y.push(w.colorSpace),y.join()}function Q(w,y){const F=i.get(w);if(w.isVideoTexture&&Le(w),w.isRenderTargetTexture===!1&&w.version>0&&F.__version!==w.version){const K=w.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{U(F,w,y);return}}t.bindTexture(n.TEXTURE_2D,F.__webglTexture,n.TEXTURE0+y)}function q(w,y){const F=i.get(w);if(w.version>0&&F.__version!==w.version){U(F,w,y);return}t.bindTexture(n.TEXTURE_2D_ARRAY,F.__webglTexture,n.TEXTURE0+y)}function ee(w,y){const F=i.get(w);if(w.version>0&&F.__version!==w.version){U(F,w,y);return}t.bindTexture(n.TEXTURE_3D,F.__webglTexture,n.TEXTURE0+y)}function G(w,y){const F=i.get(w);if(w.version>0&&F.__version!==w.version){$(F,w,y);return}t.bindTexture(n.TEXTURE_CUBE_MAP,F.__webglTexture,n.TEXTURE0+y)}const he={[Dn]:n.REPEAT,[Oi]:n.CLAMP_TO_EDGE,[fa]:n.MIRRORED_REPEAT},ge={[Yt]:n.NEAREST,[Ol]:n.NEAREST_MIPMAP_NEAREST,[Wn]:n.NEAREST_MIPMAP_LINEAR,[Ft]:n.LINEAR,[bs]:n.LINEAR_MIPMAP_NEAREST,[Bi]:n.LINEAR_MIPMAP_LINEAR},Ae={[Gl]:n.NEVER,[Kl]:n.ALWAYS,[Vl]:n.LESS,[Lo]:n.LEQUAL,[Xl]:n.EQUAL,[$l]:n.GEQUAL,[ql]:n.GREATER,[Yl]:n.NOTEQUAL};function P(w,y){if(y.type===hi&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===Ft||y.magFilter===bs||y.magFilter===Wn||y.magFilter===Bi||y.minFilter===Ft||y.minFilter===bs||y.minFilter===Wn||y.minFilter===Bi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(w,n.TEXTURE_WRAP_S,he[y.wrapS]),n.texParameteri(w,n.TEXTURE_WRAP_T,he[y.wrapT]),(w===n.TEXTURE_3D||w===n.TEXTURE_2D_ARRAY)&&n.texParameteri(w,n.TEXTURE_WRAP_R,he[y.wrapR]),n.texParameteri(w,n.TEXTURE_MAG_FILTER,ge[y.magFilter]),n.texParameteri(w,n.TEXTURE_MIN_FILTER,ge[y.minFilter]),y.compareFunction&&(n.texParameteri(w,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(w,n.TEXTURE_COMPARE_FUNC,Ae[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===Yt||y.minFilter!==Wn&&y.minFilter!==Bi||y.type===hi&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||i.get(y).__currentAnisotropy){const F=e.get("EXT_texture_filter_anisotropic");n.texParameterf(w,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,a.getMaxAnisotropy())),i.get(y).__currentAnisotropy=y.anisotropy}}}function le(w,y){let F=!1;w.__webglInit===void 0&&(w.__webglInit=!0,y.addEventListener("dispose",R));const K=y.source;let ne=d.get(K);ne===void 0&&(ne={},d.set(K,ne));const Y=j(y);if(Y!==w.__cacheKey){ne[Y]===void 0&&(ne[Y]={texture:n.createTexture(),usedTimes:0},r.memory.textures++,F=!0),ne[Y].usedTimes++;const Ee=ne[w.__cacheKey];Ee!==void 0&&(ne[w.__cacheKey].usedTimes--,Ee.usedTimes===0&&E(y)),w.__cacheKey=Y,w.__webglTexture=ne[Y].texture}return F}function U(w,y,F){let K=n.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(K=n.TEXTURE_2D_ARRAY),y.isData3DTexture&&(K=n.TEXTURE_3D);const ne=le(w,y),Y=y.source;t.bindTexture(K,w.__webglTexture,n.TEXTURE0+F);const Ee=i.get(Y);if(Y.version!==Ee.__version||ne===!0){t.activeTexture(n.TEXTURE0+F);const ue=qe.getPrimaries(qe.workingColorSpace),_e=y.colorSpace===bi?null:qe.getPrimaries(y.colorSpace),Xe=y.colorSpace===bi||ue===_e?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xe);let ae=v(y.image,!1,a.maxTextureSize);ae=rt(y,ae);const ye=s.convert(y.format,y.colorSpace),Ie=s.convert(y.type);let ke=A(y.internalFormat,ye,Ie,y.colorSpace,y.isVideoTexture);P(K,y);let Se;const Ve=y.mipmaps,Be=y.isVideoTexture!==!0,st=Ee.__version===void 0||ne===!0,L=Y.dataReady,de=B(y,ae);if(y.isDepthTexture)ke=T(y.format===gn,y.type),st&&(Be?t.texStorage2D(n.TEXTURE_2D,1,ke,ae.width,ae.height):t.texImage2D(n.TEXTURE_2D,0,ke,ae.width,ae.height,0,ye,Ie,null));else if(y.isDataTexture)if(Ve.length>0){Be&&st&&t.texStorage2D(n.TEXTURE_2D,de,ke,Ve[0].width,Ve[0].height);for(let V=0,Z=Ve.length;V<Z;V++)Se=Ve[V],Be?L&&t.texSubImage2D(n.TEXTURE_2D,V,0,0,Se.width,Se.height,ye,Ie,Se.data):t.texImage2D(n.TEXTURE_2D,V,ke,Se.width,Se.height,0,ye,Ie,Se.data);y.generateMipmaps=!1}else Be?(st&&t.texStorage2D(n.TEXTURE_2D,de,ke,ae.width,ae.height),L&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ae.width,ae.height,ye,Ie,ae.data)):t.texImage2D(n.TEXTURE_2D,0,ke,ae.width,ae.height,0,ye,Ie,ae.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Be&&st&&t.texStorage3D(n.TEXTURE_2D_ARRAY,de,ke,Ve[0].width,Ve[0].height,ae.depth);for(let V=0,Z=Ve.length;V<Z;V++)if(Se=Ve[V],y.format!==qt)if(ye!==null)if(Be){if(L)if(y.layerUpdates.size>0){const me=lo(Se.width,Se.height,y.format,y.type);for(const fe of y.layerUpdates){const Ne=Se.data.subarray(fe*me/Se.data.BYTES_PER_ELEMENT,(fe+1)*me/Se.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,V,0,0,fe,Se.width,Se.height,1,ye,Ne)}y.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,V,0,0,0,Se.width,Se.height,ae.depth,ye,Se.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,V,ke,Se.width,Se.height,ae.depth,0,Se.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Be?L&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,V,0,0,0,Se.width,Se.height,ae.depth,ye,Ie,Se.data):t.texImage3D(n.TEXTURE_2D_ARRAY,V,ke,Se.width,Se.height,ae.depth,0,ye,Ie,Se.data)}else{Be&&st&&t.texStorage2D(n.TEXTURE_2D,de,ke,Ve[0].width,Ve[0].height);for(let V=0,Z=Ve.length;V<Z;V++)Se=Ve[V],y.format!==qt?ye!==null?Be?L&&t.compressedTexSubImage2D(n.TEXTURE_2D,V,0,0,Se.width,Se.height,ye,Se.data):t.compressedTexImage2D(n.TEXTURE_2D,V,ke,Se.width,Se.height,0,Se.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Be?L&&t.texSubImage2D(n.TEXTURE_2D,V,0,0,Se.width,Se.height,ye,Ie,Se.data):t.texImage2D(n.TEXTURE_2D,V,ke,Se.width,Se.height,0,ye,Ie,Se.data)}else if(y.isDataArrayTexture)if(Be){if(st&&t.texStorage3D(n.TEXTURE_2D_ARRAY,de,ke,ae.width,ae.height,ae.depth),L)if(y.layerUpdates.size>0){const V=lo(ae.width,ae.height,y.format,y.type);for(const Z of y.layerUpdates){const me=ae.data.subarray(Z*V/ae.data.BYTES_PER_ELEMENT,(Z+1)*V/ae.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Z,ae.width,ae.height,1,ye,Ie,me)}y.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ae.width,ae.height,ae.depth,ye,Ie,ae.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ke,ae.width,ae.height,ae.depth,0,ye,Ie,ae.data);else if(y.isData3DTexture)Be?(st&&t.texStorage3D(n.TEXTURE_3D,de,ke,ae.width,ae.height,ae.depth),L&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ae.width,ae.height,ae.depth,ye,Ie,ae.data)):t.texImage3D(n.TEXTURE_3D,0,ke,ae.width,ae.height,ae.depth,0,ye,Ie,ae.data);else if(y.isFramebufferTexture){if(st)if(Be)t.texStorage2D(n.TEXTURE_2D,de,ke,ae.width,ae.height);else{let V=ae.width,Z=ae.height;for(let me=0;me<de;me++)t.texImage2D(n.TEXTURE_2D,me,ke,V,Z,0,ye,Ie,null),V>>=1,Z>>=1}}else if(Ve.length>0){if(Be&&st){const V=Ce(Ve[0]);t.texStorage2D(n.TEXTURE_2D,de,ke,V.width,V.height)}for(let V=0,Z=Ve.length;V<Z;V++)Se=Ve[V],Be?L&&t.texSubImage2D(n.TEXTURE_2D,V,0,0,ye,Ie,Se):t.texImage2D(n.TEXTURE_2D,V,ke,ye,Ie,Se);y.generateMipmaps=!1}else if(Be){if(st){const V=Ce(ae);t.texStorage2D(n.TEXTURE_2D,de,ke,V.width,V.height)}L&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ye,Ie,ae)}else t.texImage2D(n.TEXTURE_2D,0,ke,ye,Ie,ae);m(y)&&p(K),Ee.__version=Y.version,y.onUpdate&&y.onUpdate(y)}w.__version=y.version}function $(w,y,F){if(y.image.length!==6)return;const K=le(w,y),ne=y.source;t.bindTexture(n.TEXTURE_CUBE_MAP,w.__webglTexture,n.TEXTURE0+F);const Y=i.get(ne);if(ne.version!==Y.__version||K===!0){t.activeTexture(n.TEXTURE0+F);const Ee=qe.getPrimaries(qe.workingColorSpace),ue=y.colorSpace===bi?null:qe.getPrimaries(y.colorSpace),_e=y.colorSpace===bi||Ee===ue?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,_e);const Xe=y.isCompressedTexture||y.image[0].isCompressedTexture,ae=y.image[0]&&y.image[0].isDataTexture,ye=[];for(let Z=0;Z<6;Z++)!Xe&&!ae?ye[Z]=v(y.image[Z],!0,a.maxCubemapSize):ye[Z]=ae?y.image[Z].image:y.image[Z],ye[Z]=rt(y,ye[Z]);const Ie=ye[0],ke=s.convert(y.format,y.colorSpace),Se=s.convert(y.type),Ve=A(y.internalFormat,ke,Se,y.colorSpace),Be=y.isVideoTexture!==!0,st=Y.__version===void 0||K===!0,L=ne.dataReady;let de=B(y,Ie);P(n.TEXTURE_CUBE_MAP,y);let V;if(Xe){Be&&st&&t.texStorage2D(n.TEXTURE_CUBE_MAP,de,Ve,Ie.width,Ie.height);for(let Z=0;Z<6;Z++){V=ye[Z].mipmaps;for(let me=0;me<V.length;me++){const fe=V[me];y.format!==qt?ke!==null?Be?L&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,me,0,0,fe.width,fe.height,ke,fe.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,me,Ve,fe.width,fe.height,0,fe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Be?L&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,me,0,0,fe.width,fe.height,ke,Se,fe.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,me,Ve,fe.width,fe.height,0,ke,Se,fe.data)}}}else{if(V=y.mipmaps,Be&&st){V.length>0&&de++;const Z=Ce(ye[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,de,Ve,Z.width,Z.height)}for(let Z=0;Z<6;Z++)if(ae){Be?L&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,ye[Z].width,ye[Z].height,ke,Se,ye[Z].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,Ve,ye[Z].width,ye[Z].height,0,ke,Se,ye[Z].data);for(let me=0;me<V.length;me++){const Ne=V[me].image[Z].image;Be?L&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,me+1,0,0,Ne.width,Ne.height,ke,Se,Ne.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,me+1,Ve,Ne.width,Ne.height,0,ke,Se,Ne.data)}}else{Be?L&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,ke,Se,ye[Z]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,Ve,ke,Se,ye[Z]);for(let me=0;me<V.length;me++){const fe=V[me];Be?L&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,me+1,0,0,ke,Se,fe.image[Z]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,me+1,Ve,ke,Se,fe.image[Z])}}}m(y)&&p(n.TEXTURE_CUBE_MAP),Y.__version=ne.version,y.onUpdate&&y.onUpdate(y)}w.__version=y.version}function re(w,y,F,K,ne,Y){const Ee=s.convert(F.format,F.colorSpace),ue=s.convert(F.type),_e=A(F.internalFormat,Ee,ue,F.colorSpace),Xe=i.get(y),ae=i.get(F);if(ae.__renderTarget=y,!Xe.__hasExternalTextures){const ye=Math.max(1,y.width>>Y),Ie=Math.max(1,y.height>>Y);ne===n.TEXTURE_3D||ne===n.TEXTURE_2D_ARRAY?t.texImage3D(ne,Y,_e,ye,Ie,y.depth,0,Ee,ue,null):t.texImage2D(ne,Y,_e,ye,Ie,0,Ee,ue,null)}t.bindFramebuffer(n.FRAMEBUFFER,w),He(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,K,ne,ae.__webglTexture,0,We(y)):(ne===n.TEXTURE_2D||ne>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ne<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,K,ne,ae.__webglTexture,Y),t.bindFramebuffer(n.FRAMEBUFFER,null)}function J(w,y,F){if(n.bindRenderbuffer(n.RENDERBUFFER,w),y.depthBuffer){const K=y.depthTexture,ne=K&&K.isDepthTexture?K.type:null,Y=T(y.stencilBuffer,ne),Ee=y.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ue=We(y);He(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ue,Y,y.width,y.height):F?n.renderbufferStorageMultisample(n.RENDERBUFFER,ue,Y,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,Y,y.width,y.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ee,n.RENDERBUFFER,w)}else{const K=y.textures;for(let ne=0;ne<K.length;ne++){const Y=K[ne],Ee=s.convert(Y.format,Y.colorSpace),ue=s.convert(Y.type),_e=A(Y.internalFormat,Ee,ue,Y.colorSpace),Xe=We(y);F&&He(y)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Xe,_e,y.width,y.height):He(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Xe,_e,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,_e,y.width,y.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function te(w,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,w),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const K=i.get(y.depthTexture);K.__renderTarget=y,(!K.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),Q(y.depthTexture,0);const ne=K.__webglTexture,Y=We(y);if(y.depthTexture.format===cn)He(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ne,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ne,0);else if(y.depthTexture.format===gn)He(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ne,0,Y):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ne,0);else throw new Error("Unknown depthTexture format")}function se(w){const y=i.get(w),F=w.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==w.depthTexture){const K=w.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),K){const ne=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,K.removeEventListener("dispose",ne)};K.addEventListener("dispose",ne),y.__depthDisposeCallback=ne}y.__boundDepthTexture=K}if(w.depthTexture&&!y.__autoAllocateDepthBuffer){if(F)throw new Error("target.depthTexture not supported in Cube render targets");te(y.__webglFramebuffer,w)}else if(F){y.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[K]),y.__webglDepthbuffer[K]===void 0)y.__webglDepthbuffer[K]=n.createRenderbuffer(),J(y.__webglDepthbuffer[K],w,!1);else{const ne=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Y=y.__webglDepthbuffer[K];n.bindRenderbuffer(n.RENDERBUFFER,Y),n.framebufferRenderbuffer(n.FRAMEBUFFER,ne,n.RENDERBUFFER,Y)}}else if(t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=n.createRenderbuffer(),J(y.__webglDepthbuffer,w,!1);else{const K=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ne=y.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ne),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,ne)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Re(w,y,F){const K=i.get(w);y!==void 0&&re(K.__webglFramebuffer,w,w.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),F!==void 0&&se(w)}function Qe(w){const y=w.texture,F=i.get(w),K=i.get(y);w.addEventListener("dispose",C);const ne=w.textures,Y=w.isWebGLCubeRenderTarget===!0,Ee=ne.length>1;if(Ee||(K.__webglTexture===void 0&&(K.__webglTexture=n.createTexture()),K.__version=y.version,r.memory.textures++),Y){F.__webglFramebuffer=[];for(let ue=0;ue<6;ue++)if(y.mipmaps&&y.mipmaps.length>0){F.__webglFramebuffer[ue]=[];for(let _e=0;_e<y.mipmaps.length;_e++)F.__webglFramebuffer[ue][_e]=n.createFramebuffer()}else F.__webglFramebuffer[ue]=n.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){F.__webglFramebuffer=[];for(let ue=0;ue<y.mipmaps.length;ue++)F.__webglFramebuffer[ue]=n.createFramebuffer()}else F.__webglFramebuffer=n.createFramebuffer();if(Ee)for(let ue=0,_e=ne.length;ue<_e;ue++){const Xe=i.get(ne[ue]);Xe.__webglTexture===void 0&&(Xe.__webglTexture=n.createTexture(),r.memory.textures++)}if(w.samples>0&&He(w)===!1){F.__webglMultisampledFramebuffer=n.createFramebuffer(),F.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let ue=0;ue<ne.length;ue++){const _e=ne[ue];F.__webglColorRenderbuffer[ue]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,F.__webglColorRenderbuffer[ue]);const Xe=s.convert(_e.format,_e.colorSpace),ae=s.convert(_e.type),ye=A(_e.internalFormat,Xe,ae,_e.colorSpace,w.isXRRenderTarget===!0),Ie=We(w);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ie,ye,w.width,w.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.RENDERBUFFER,F.__webglColorRenderbuffer[ue])}n.bindRenderbuffer(n.RENDERBUFFER,null),w.depthBuffer&&(F.__webglDepthRenderbuffer=n.createRenderbuffer(),J(F.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Y){t.bindTexture(n.TEXTURE_CUBE_MAP,K.__webglTexture),P(n.TEXTURE_CUBE_MAP,y);for(let ue=0;ue<6;ue++)if(y.mipmaps&&y.mipmaps.length>0)for(let _e=0;_e<y.mipmaps.length;_e++)re(F.__webglFramebuffer[ue][_e],w,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,_e);else re(F.__webglFramebuffer[ue],w,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0);m(y)&&p(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let ue=0,_e=ne.length;ue<_e;ue++){const Xe=ne[ue],ae=i.get(Xe);t.bindTexture(n.TEXTURE_2D,ae.__webglTexture),P(n.TEXTURE_2D,Xe),re(F.__webglFramebuffer,w,Xe,n.COLOR_ATTACHMENT0+ue,n.TEXTURE_2D,0),m(Xe)&&p(n.TEXTURE_2D)}t.unbindTexture()}else{let ue=n.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(ue=w.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ue,K.__webglTexture),P(ue,y),y.mipmaps&&y.mipmaps.length>0)for(let _e=0;_e<y.mipmaps.length;_e++)re(F.__webglFramebuffer[_e],w,y,n.COLOR_ATTACHMENT0,ue,_e);else re(F.__webglFramebuffer,w,y,n.COLOR_ATTACHMENT0,ue,0);m(y)&&p(ue),t.unbindTexture()}w.depthBuffer&&se(w)}function Pe(w){const y=w.textures;for(let F=0,K=y.length;F<K;F++){const ne=y[F];if(m(ne)){const Y=b(w),Ee=i.get(ne).__webglTexture;t.bindTexture(Y,Ee),p(Y),t.unbindTexture()}}}const $e=[],I=[];function bt(w){if(w.samples>0){if(He(w)===!1){const y=w.textures,F=w.width,K=w.height;let ne=n.COLOR_BUFFER_BIT;const Y=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ee=i.get(w),ue=y.length>1;if(ue)for(let _e=0;_e<y.length;_e++)t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+_e,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+_e,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let _e=0;_e<y.length;_e++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(ne|=n.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(ne|=n.STENCIL_BUFFER_BIT)),ue){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ee.__webglColorRenderbuffer[_e]);const Xe=i.get(y[_e]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Xe,0)}n.blitFramebuffer(0,0,F,K,0,0,F,K,ne,n.NEAREST),h===!0&&($e.length=0,I.length=0,$e.push(n.COLOR_ATTACHMENT0+_e),w.depthBuffer&&w.resolveDepthBuffer===!1&&($e.push(Y),I.push(Y),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,I)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,$e))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ue)for(let _e=0;_e<y.length;_e++){t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+_e,n.RENDERBUFFER,Ee.__webglColorRenderbuffer[_e]);const Xe=i.get(y[_e]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ee.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+_e,n.TEXTURE_2D,Xe,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&h){const y=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[y])}}}function We(w){return Math.min(a.maxSamples,w.samples)}function He(w){const y=i.get(w);return w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Le(w){const y=r.render.frame;c.get(w)!==y&&(c.set(w,y),w.update())}function rt(w,y){const F=w.colorSpace,K=w.format,ne=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||F!==yn&&F!==bi&&(qe.getTransfer(F)===nt?(K!==qt||ne!==ui)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",F)),y}function Ce(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(l.width=w.naturalWidth||w.width,l.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(l.width=w.displayWidth,l.height=w.displayHeight):(l.width=w.width,l.height=w.height),l}this.allocateTextureUnit=O,this.resetTextureUnits=X,this.setTexture2D=Q,this.setTexture2DArray=q,this.setTexture3D=ee,this.setTextureCube=G,this.rebindTextures=Re,this.setupRenderTarget=Qe,this.updateRenderTargetMipmap=Pe,this.updateMultisampleRenderTarget=bt,this.setupDepthRenderbuffer=se,this.setupFrameBufferTexture=re,this.useMultisampledRTT=He}function ep(n,e){function t(i,a=bi){let s;const r=qe.getTransfer(a);if(i===ui)return n.UNSIGNED_BYTE;if(i===qa)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Ya)return n.UNSIGNED_SHORT_5_5_5_1;if(i===To)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Mo)return n.BYTE;if(i===bo)return n.SHORT;if(i===kn)return n.UNSIGNED_SHORT;if(i===Xa)return n.INT;if(i===Gi)return n.UNSIGNED_INT;if(i===hi)return n.FLOAT;if(i===Un)return n.HALF_FLOAT;if(i===Eo)return n.ALPHA;if(i===wo)return n.RGB;if(i===qt)return n.RGBA;if(i===Ao)return n.LUMINANCE;if(i===Po)return n.LUMINANCE_ALPHA;if(i===cn)return n.DEPTH_COMPONENT;if(i===gn)return n.DEPTH_STENCIL;if(i===xo)return n.RED;if(i===$a)return n.RED_INTEGER;if(i===Ro)return n.RG;if(i===Ka)return n.RG_INTEGER;if(i===Za)return n.RGBA_INTEGER;if(i===hs||i===cs||i===ds||i===us)if(r===nt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===hs)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===cs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ds)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===us)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===hs)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===cs)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ds)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===us)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===pa||i===ma||i===ga||i===_a)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===pa)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ma)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===ga)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===_a)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===va||i===ya||i===Sa)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===va||i===ya)return r===nt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===Sa)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Ma||i===ba||i===Ta||i===Ea||i===wa||i===Aa||i===Pa||i===xa||i===Ra||i===Ca||i===La||i===Ia||i===Da||i===ka)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===Ma)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ba)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ta)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ea)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===wa)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Aa)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Pa)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===xa)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ra)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ca)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===La)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ia)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Da)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ka)return r===nt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===fs||i===Ua||i===Na)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===fs)return r===nt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ua)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Na)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Co||i===Fa||i===Oa||i===Ba)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===fs)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Fa)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Oa)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ba)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===mn?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}class tp extends Vt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class zi extends kt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ip={type:"move"};class js{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new zi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new zi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new zi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let a=null,s=null,r=null;const o=this._targetRay,h=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){r=!0;for(const v of e.hand.values()){const m=t.getJointPose(v,i),p=this._getHandJoint(l,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const c=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=c.position.distanceTo(u.position),f=.02,_=.005;l.inputState.pinching&&d>f+_?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=f-_&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else h!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(h.matrix.fromArray(s.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,s.linearVelocity?(h.hasLinearVelocity=!0,h.linearVelocity.copy(s.linearVelocity)):h.hasLinearVelocity=!1,s.angularVelocity?(h.hasAngularVelocity=!0,h.angularVelocity.copy(s.angularVelocity)):h.hasAngularVelocity=!1));o!==null&&(a=t.getPose(e.targetRaySpace,i),a===null&&s!==null&&(a=s),a!==null&&(o.matrix.fromArray(a.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,a.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(a.linearVelocity)):o.hasLinearVelocity=!1,a.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(a.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ip)))}return o!==null&&(o.visible=a!==null),h!==null&&(h.visible=s!==null),l!==null&&(l.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new zi;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const np=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sp=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class ap{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,i){if(this.texture===null){const a=new Et,s=e.properties.get(a);s.__webglTexture=t.texture,(t.depthNear!=i.depthNear||t.depthFar!=i.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=a}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new Ai({vertexShader:np,fragmentShader:sp,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new gt(new Ot(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class rp extends Sn{constructor(e,t){super();const i=this;let a=null,s=1,r=null,o="local-floor",h=1,l=null,c=null,u=null,d=null,f=null,_=null;const v=new ap,m=t.getContextAttributes();let p=null,b=null;const A=[],T=[],B=new it;let R=null;const C=new Vt;C.viewport=new ct;const N=new Vt;N.viewport=new ct;const E=[C,N],M=new tp;let x=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(U){let $=A[U];return $===void 0&&($=new js,A[U]=$),$.getTargetRaySpace()},this.getControllerGrip=function(U){let $=A[U];return $===void 0&&($=new js,A[U]=$),$.getGripSpace()},this.getHand=function(U){let $=A[U];return $===void 0&&($=new js,A[U]=$),$.getHandSpace()};function O(U){const $=T.indexOf(U.inputSource);if($===-1)return;const re=A[$];re!==void 0&&(re.update(U.inputSource,U.frame,l||r),re.dispatchEvent({type:U.type,data:U.inputSource}))}function j(){a.removeEventListener("select",O),a.removeEventListener("selectstart",O),a.removeEventListener("selectend",O),a.removeEventListener("squeeze",O),a.removeEventListener("squeezestart",O),a.removeEventListener("squeezeend",O),a.removeEventListener("end",j),a.removeEventListener("inputsourceschange",Q);for(let U=0;U<A.length;U++){const $=T[U];$!==null&&(T[U]=null,A[U].disconnect($))}x=null,X=null,v.reset(),e.setRenderTarget(p),f=null,d=null,u=null,a=null,b=null,le.stop(),i.isPresenting=!1,e.setPixelRatio(R),e.setSize(B.width,B.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(U){s=U,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(U){o=U,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(U){l=U},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return _},this.getSession=function(){return a},this.setSession=async function(U){if(a=U,a!==null){if(p=e.getRenderTarget(),a.addEventListener("select",O),a.addEventListener("selectstart",O),a.addEventListener("selectend",O),a.addEventListener("squeeze",O),a.addEventListener("squeezestart",O),a.addEventListener("squeezeend",O),a.addEventListener("end",j),a.addEventListener("inputsourceschange",Q),m.xrCompatible!==!0&&await t.makeXRCompatible(),R=e.getPixelRatio(),e.getSize(B),a.renderState.layers===void 0){const $={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(a,t,$),a.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new Vi(f.framebufferWidth,f.framebufferHeight,{format:qt,type:ui,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}else{let $=null,re=null,J=null;m.depth&&(J=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,$=m.stencil?gn:cn,re=m.stencil?mn:Gi);const te={colorFormat:t.RGBA8,depthFormat:J,scaleFactor:s};u=new XRWebGLBinding(a,t),d=u.createProjectionLayer(te),a.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new Vi(d.textureWidth,d.textureHeight,{format:qt,type:ui,depthTexture:new Xo(d.textureWidth,d.textureHeight,re,void 0,void 0,void 0,void 0,void 0,void 0,$),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(h),l=null,r=await a.requestReferenceSpace(o),le.setContext(a),le.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(a!==null)return a.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function Q(U){for(let $=0;$<U.removed.length;$++){const re=U.removed[$],J=T.indexOf(re);J>=0&&(T[J]=null,A[J].disconnect(re))}for(let $=0;$<U.added.length;$++){const re=U.added[$];let J=T.indexOf(re);if(J===-1){for(let se=0;se<A.length;se++)if(se>=T.length){T.push(re),J=se;break}else if(T[se]===null){T[se]=re,J=se;break}if(J===-1)break}const te=A[J];te&&te.connect(re)}}const q=new W,ee=new W;function G(U,$,re){q.setFromMatrixPosition($.matrixWorld),ee.setFromMatrixPosition(re.matrixWorld);const J=q.distanceTo(ee),te=$.projectionMatrix.elements,se=re.projectionMatrix.elements,Re=te[14]/(te[10]-1),Qe=te[14]/(te[10]+1),Pe=(te[9]+1)/te[5],$e=(te[9]-1)/te[5],I=(te[8]-1)/te[0],bt=(se[8]+1)/se[0],We=Re*I,He=Re*bt,Le=J/(-I+bt),rt=Le*-I;if($.matrixWorld.decompose(U.position,U.quaternion,U.scale),U.translateX(rt),U.translateZ(Le),U.matrixWorld.compose(U.position,U.quaternion,U.scale),U.matrixWorldInverse.copy(U.matrixWorld).invert(),te[10]===-1)U.projectionMatrix.copy($.projectionMatrix),U.projectionMatrixInverse.copy($.projectionMatrixInverse);else{const Ce=Re+Le,w=Qe+Le,y=We-rt,F=He+(J-rt),K=Pe*Qe/w*Ce,ne=$e*Qe/w*Ce;U.projectionMatrix.makePerspective(y,F,K,ne,Ce,w),U.projectionMatrixInverse.copy(U.projectionMatrix).invert()}}function he(U,$){$===null?U.matrixWorld.copy(U.matrix):U.matrixWorld.multiplyMatrices($.matrixWorld,U.matrix),U.matrixWorldInverse.copy(U.matrixWorld).invert()}this.updateCamera=function(U){if(a===null)return;let $=U.near,re=U.far;v.texture!==null&&(v.depthNear>0&&($=v.depthNear),v.depthFar>0&&(re=v.depthFar)),M.near=N.near=C.near=$,M.far=N.far=C.far=re,(x!==M.near||X!==M.far)&&(a.updateRenderState({depthNear:M.near,depthFar:M.far}),x=M.near,X=M.far),C.layers.mask=U.layers.mask|2,N.layers.mask=U.layers.mask|4,M.layers.mask=C.layers.mask|N.layers.mask;const J=U.parent,te=M.cameras;he(M,J);for(let se=0;se<te.length;se++)he(te[se],J);te.length===2?G(M,C,N):M.projectionMatrix.copy(C.projectionMatrix),ge(U,M,J)};function ge(U,$,re){re===null?U.matrix.copy($.matrixWorld):(U.matrix.copy(re.matrixWorld),U.matrix.invert(),U.matrix.multiply($.matrixWorld)),U.matrix.decompose(U.position,U.quaternion,U.scale),U.updateMatrixWorld(!0),U.projectionMatrix.copy($.projectionMatrix),U.projectionMatrixInverse.copy($.projectionMatrixInverse),U.isPerspectiveCamera&&(U.fov=za*2*Math.atan(1/U.projectionMatrix.elements[5]),U.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(d===null&&f===null))return h},this.setFoveation=function(U){h=U,d!==null&&(d.fixedFoveation=U),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=U)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(M)};let Ae=null;function P(U,$){if(c=$.getViewerPose(l||r),_=$,c!==null){const re=c.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let J=!1;re.length!==M.cameras.length&&(M.cameras.length=0,J=!0);for(let se=0;se<re.length;se++){const Re=re[se];let Qe=null;if(f!==null)Qe=f.getViewport(Re);else{const $e=u.getViewSubImage(d,Re);Qe=$e.viewport,se===0&&(e.setRenderTargetTextures(b,$e.colorTexture,d.ignoreDepthValues?void 0:$e.depthStencilTexture),e.setRenderTarget(b))}let Pe=E[se];Pe===void 0&&(Pe=new Vt,Pe.layers.enable(se),Pe.viewport=new ct,E[se]=Pe),Pe.matrix.fromArray(Re.transform.matrix),Pe.matrix.decompose(Pe.position,Pe.quaternion,Pe.scale),Pe.projectionMatrix.fromArray(Re.projectionMatrix),Pe.projectionMatrixInverse.copy(Pe.projectionMatrix).invert(),Pe.viewport.set(Qe.x,Qe.y,Qe.width,Qe.height),se===0&&(M.matrix.copy(Pe.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),J===!0&&M.cameras.push(Pe)}const te=a.enabledFeatures;if(te&&te.includes("depth-sensing")){const se=u.getDepthInformation(re[0]);se&&se.isValid&&se.texture&&v.init(e,se,a.renderState)}}for(let re=0;re<A.length;re++){const J=T[re],te=A[re];J!==null&&te!==void 0&&te.update(J,$,l||r)}Ae&&Ae(U,$),$.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:$}),_=null}const le=new Go;le.setAnimationLoop(P),this.setAnimationLoop=function(U){Ae=U},this.dispose=function(){}}}const Di=new fi,op=new dt;function lp(n,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,Bo(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function a(m,p,b,A,T){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(m,p):p.isMeshToonMaterial?(s(m,p),u(m,p)):p.isMeshPhongMaterial?(s(m,p),c(m,p)):p.isMeshStandardMaterial?(s(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,T)):p.isMeshMatcapMaterial?(s(m,p),_(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),v(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(r(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?h(m,p,b,A):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===xt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===xt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const b=e.get(p),A=b.envMap,T=b.envMapRotation;A&&(m.envMap.value=A,Di.copy(T),Di.x*=-1,Di.y*=-1,Di.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(Di.y*=-1,Di.z*=-1),m.envMapRotation.value.setFromMatrix4(op.makeRotationFromEuler(Di)),m.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function r(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function h(m,p,b,A){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*b,m.scale.value=A*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,b){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===xt&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){const b=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:a}}function hp(n,e,t,i){let a={},s={},r=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function h(b,A){const T=A.program;i.uniformBlockBinding(b,T)}function l(b,A){let T=a[b.id];T===void 0&&(_(b),T=c(b),a[b.id]=T,b.addEventListener("dispose",m));const B=A.program;i.updateUBOMapping(b,B);const R=e.render.frame;s[b.id]!==R&&(d(b),s[b.id]=R)}function c(b){const A=u();b.__bindingPointIndex=A;const T=n.createBuffer(),B=b.__size,R=b.usage;return n.bindBuffer(n.UNIFORM_BUFFER,T),n.bufferData(n.UNIFORM_BUFFER,B,R),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,A,T),T}function u(){for(let b=0;b<o;b++)if(r.indexOf(b)===-1)return r.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(b){const A=a[b.id],T=b.uniforms,B=b.__cache;n.bindBuffer(n.UNIFORM_BUFFER,A);for(let R=0,C=T.length;R<C;R++){const N=Array.isArray(T[R])?T[R]:[T[R]];for(let E=0,M=N.length;E<M;E++){const x=N[E];if(f(x,R,E,B)===!0){const X=x.__offset,O=Array.isArray(x.value)?x.value:[x.value];let j=0;for(let Q=0;Q<O.length;Q++){const q=O[Q],ee=v(q);typeof q=="number"||typeof q=="boolean"?(x.__data[0]=q,n.bufferSubData(n.UNIFORM_BUFFER,X+j,x.__data)):q.isMatrix3?(x.__data[0]=q.elements[0],x.__data[1]=q.elements[1],x.__data[2]=q.elements[2],x.__data[3]=0,x.__data[4]=q.elements[3],x.__data[5]=q.elements[4],x.__data[6]=q.elements[5],x.__data[7]=0,x.__data[8]=q.elements[6],x.__data[9]=q.elements[7],x.__data[10]=q.elements[8],x.__data[11]=0):(q.toArray(x.__data,j),j+=ee.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,X,x.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(b,A,T,B){const R=b.value,C=A+"_"+T;if(B[C]===void 0)return typeof R=="number"||typeof R=="boolean"?B[C]=R:B[C]=R.clone(),!0;{const N=B[C];if(typeof R=="number"||typeof R=="boolean"){if(N!==R)return B[C]=R,!0}else if(N.equals(R)===!1)return N.copy(R),!0}return!1}function _(b){const A=b.uniforms;let T=0;const B=16;for(let C=0,N=A.length;C<N;C++){const E=Array.isArray(A[C])?A[C]:[A[C]];for(let M=0,x=E.length;M<x;M++){const X=E[M],O=Array.isArray(X.value)?X.value:[X.value];for(let j=0,Q=O.length;j<Q;j++){const q=O[j],ee=v(q),G=T%B,he=G%ee.boundary,ge=G+he;T+=he,ge!==0&&B-ge<ee.storage&&(T+=B-ge),X.__data=new Float32Array(ee.storage/Float32Array.BYTES_PER_ELEMENT),X.__offset=T,T+=ee.storage}}}const R=T%B;return R>0&&(T+=B-R),b.__size=T,b.__cache={},this}function v(b){const A={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(A.boundary=4,A.storage=4):b.isVector2?(A.boundary=8,A.storage=8):b.isVector3||b.isColor?(A.boundary=16,A.storage=12):b.isVector4?(A.boundary=16,A.storage=16):b.isMatrix3?(A.boundary=48,A.storage=48):b.isMatrix4?(A.boundary=64,A.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),A}function m(b){const A=b.target;A.removeEventListener("dispose",m);const T=r.indexOf(A.__bindingPointIndex);r.splice(T,1),n.deleteBuffer(a[A.id]),delete a[A.id],delete s[A.id]}function p(){for(const b in a)n.deleteBuffer(a[b]);r=[],a={},s={}}return{bind:h,update:l,dispose:p}}class cp{constructor(e={}){const{canvas:t=jl(),context:i=null,depth:a=!0,stencil:s=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:h=!0,preserveDrawingBuffer:l=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=i.getContextAttributes().alpha}else f=r;const _=new Uint32Array(4),v=new Int32Array(4);let m=null,p=null;const b=[],A=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=St,this.toneMapping=Ei,this.toneMappingExposure=1;const T=this;let B=!1,R=0,C=0,N=null,E=-1,M=null;const x=new ct,X=new ct;let O=null;const j=new tt(0);let Q=0,q=t.width,ee=t.height,G=1,he=null,ge=null;const Ae=new ct(0,0,q,ee),P=new ct(0,0,q,ee);let le=!1;const U=new Wo;let $=!1,re=!1;const J=new dt,te=new dt,se=new W,Re=new ct,Qe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Pe=!1;function $e(){return N===null?G:1}let I=i;function bt(S,D){return t.getContext(S,D)}try{const S={alpha:!0,depth:a,stencil:s,antialias:o,premultipliedAlpha:h,preserveDrawingBuffer:l,powerPreference:c,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Va}`),t.addEventListener("webglcontextlost",Z,!1),t.addEventListener("webglcontextrestored",me,!1),t.addEventListener("webglcontextcreationerror",fe,!1),I===null){const D="webgl2";if(I=bt(D,S),I===null)throw bt(D)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let We,He,Le,rt,Ce,w,y,F,K,ne,Y,Ee,ue,_e,Xe,ae,ye,Ie,ke,Se,Ve,Be,st,L;function de(){We=new pu(I),We.init(),Be=new ep(I,We),He=new lu(I,We,e,Be),Le=new jf(I,We),He.reverseDepthBuffer&&d&&Le.buffers.depth.setReversed(!0),rt=new _u(I),Ce=new Nf,w=new Qf(I,We,Le,Ce,He,Be,rt),y=new cu(T),F=new fu(T),K=new Eh(I),st=new ru(I,K),ne=new mu(I,K,rt,st),Y=new yu(I,ne,K,rt),ke=new vu(I,He,w),ae=new hu(Ce),Ee=new Uf(T,y,F,We,He,st,ae),ue=new lp(T,Ce),_e=new Of,Xe=new Vf(We),Ie=new au(T,y,F,Le,Y,f,h),ye=new Kf(T,Y,He),L=new hp(I,rt,He,Le),Se=new ou(I,We,rt),Ve=new gu(I,We,rt),rt.programs=Ee.programs,T.capabilities=He,T.extensions=We,T.properties=Ce,T.renderLists=_e,T.shadowMap=ye,T.state=Le,T.info=rt}de();const V=new rp(T,I);this.xr=V,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const S=We.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){const S=We.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(S){S!==void 0&&(G=S,this.setSize(q,ee,!1))},this.getSize=function(S){return S.set(q,ee)},this.setSize=function(S,D,z=!0){if(V.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}q=S,ee=D,t.width=Math.floor(S*G),t.height=Math.floor(D*G),z===!0&&(t.style.width=S+"px",t.style.height=D+"px"),this.setViewport(0,0,S,D)},this.getDrawingBufferSize=function(S){return S.set(q*G,ee*G).floor()},this.setDrawingBufferSize=function(S,D,z){q=S,ee=D,G=z,t.width=Math.floor(S*z),t.height=Math.floor(D*z),this.setViewport(0,0,S,D)},this.getCurrentViewport=function(S){return S.copy(x)},this.getViewport=function(S){return S.copy(Ae)},this.setViewport=function(S,D,z,H){S.isVector4?Ae.set(S.x,S.y,S.z,S.w):Ae.set(S,D,z,H),Le.viewport(x.copy(Ae).multiplyScalar(G).round())},this.getScissor=function(S){return S.copy(P)},this.setScissor=function(S,D,z,H){S.isVector4?P.set(S.x,S.y,S.z,S.w):P.set(S,D,z,H),Le.scissor(X.copy(P).multiplyScalar(G).round())},this.getScissorTest=function(){return le},this.setScissorTest=function(S){Le.setScissorTest(le=S)},this.setOpaqueSort=function(S){he=S},this.setTransparentSort=function(S){ge=S},this.getClearColor=function(S){return S.copy(Ie.getClearColor())},this.setClearColor=function(){Ie.setClearColor.apply(Ie,arguments)},this.getClearAlpha=function(){return Ie.getClearAlpha()},this.setClearAlpha=function(){Ie.setClearAlpha.apply(Ie,arguments)},this.clear=function(S=!0,D=!0,z=!0){let H=0;if(S){let k=!1;if(N!==null){const oe=N.texture.format;k=oe===Za||oe===Ka||oe===$a}if(k){const oe=N.texture.type,pe=oe===ui||oe===Gi||oe===kn||oe===mn||oe===qa||oe===Ya,Me=Ie.getClearColor(),be=Ie.getClearAlpha(),Ue=Me.r,Fe=Me.g,Te=Me.b;pe?(_[0]=Ue,_[1]=Fe,_[2]=Te,_[3]=be,I.clearBufferuiv(I.COLOR,0,_)):(v[0]=Ue,v[1]=Fe,v[2]=Te,v[3]=be,I.clearBufferiv(I.COLOR,0,v))}else H|=I.COLOR_BUFFER_BIT}D&&(H|=I.DEPTH_BUFFER_BIT),z&&(H|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Z,!1),t.removeEventListener("webglcontextrestored",me,!1),t.removeEventListener("webglcontextcreationerror",fe,!1),_e.dispose(),Xe.dispose(),Ce.dispose(),y.dispose(),F.dispose(),Y.dispose(),st.dispose(),L.dispose(),Ee.dispose(),V.dispose(),V.removeEventListener("sessionstart",ir),V.removeEventListener("sessionend",nr),Pi.stop()};function Z(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),B=!0}function me(){console.log("THREE.WebGLRenderer: Context Restored."),B=!1;const S=rt.autoReset,D=ye.enabled,z=ye.autoUpdate,H=ye.needsUpdate,k=ye.type;de(),rt.autoReset=S,ye.enabled=D,ye.autoUpdate=z,ye.needsUpdate=H,ye.type=k}function fe(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Ne(S){const D=S.target;D.removeEventListener("dispose",Ne),ht(D)}function ht(S){_t(S),Ce.remove(S)}function _t(S){const D=Ce.get(S).programs;D!==void 0&&(D.forEach(function(z){Ee.releaseProgram(z)}),S.isShaderMaterial&&Ee.releaseShaderCache(S))}this.renderBufferDirect=function(S,D,z,H,k,oe){D===null&&(D=Qe);const pe=k.isMesh&&k.matrixWorld.determinant()<0,Me=Zo(S,D,z,H,k);Le.setMaterial(H,pe);let be=z.index,Ue=1;if(H.wireframe===!0){if(be=ne.getWireframeAttribute(z),be===void 0)return;Ue=2}const Fe=z.drawRange,Te=z.attributes.position;let Ke=Fe.start*Ue,at=(Fe.start+Fe.count)*Ue;oe!==null&&(Ke=Math.max(Ke,oe.start*Ue),at=Math.min(at,(oe.start+oe.count)*Ue)),be!==null?(Ke=Math.max(Ke,0),at=Math.min(at,be.count)):Te!=null&&(Ke=Math.max(Ke,0),at=Math.min(at,Te.count));const ot=at-Ke;if(ot<0||ot===1/0)return;st.setup(k,H,Me,z,be);let wt,Ze=Se;if(be!==null&&(wt=K.get(be),Ze=Ve,Ze.setIndex(wt)),k.isMesh)H.wireframe===!0?(Le.setLineWidth(H.wireframeLinewidth*$e()),Ze.setMode(I.LINES)):Ze.setMode(I.TRIANGLES);else if(k.isLine){let we=H.linewidth;we===void 0&&(we=1),Le.setLineWidth(we*$e()),k.isLineSegments?Ze.setMode(I.LINES):k.isLineLoop?Ze.setMode(I.LINE_LOOP):Ze.setMode(I.LINE_STRIP)}else k.isPoints?Ze.setMode(I.POINTS):k.isSprite&&Ze.setMode(I.TRIANGLES);if(k.isBatchedMesh)if(k._multiDrawInstances!==null)Ze.renderMultiDrawInstances(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount,k._multiDrawInstances);else if(We.get("WEBGL_multi_draw"))Ze.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const we=k._multiDrawStarts,ti=k._multiDrawCounts,je=k._multiDrawCount,zt=be?K.get(be).bytesPerElement:1,qi=Ce.get(H).currentProgram.getUniforms();for(let Ct=0;Ct<je;Ct++)qi.setValue(I,"_gl_DrawID",Ct),Ze.render(we[Ct]/zt,ti[Ct])}else if(k.isInstancedMesh)Ze.renderInstances(Ke,ot,k.count);else if(z.isInstancedBufferGeometry){const we=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,ti=Math.min(z.instanceCount,we);Ze.renderInstances(Ke,ot,ti)}else Ze.render(Ke,ot)};function et(S,D,z){S.transparent===!0&&S.side===li&&S.forceSinglePass===!1?(S.side=xt,S.needsUpdate=!0,Hn(S,D,z),S.side=wi,S.needsUpdate=!0,Hn(S,D,z),S.side=li):Hn(S,D,z)}this.compile=function(S,D,z=null){z===null&&(z=S),p=Xe.get(z),p.init(D),A.push(p),z.traverseVisible(function(k){k.isLight&&k.layers.test(D.layers)&&(p.pushLight(k),k.castShadow&&p.pushShadow(k))}),S!==z&&S.traverseVisible(function(k){k.isLight&&k.layers.test(D.layers)&&(p.pushLight(k),k.castShadow&&p.pushShadow(k))}),p.setupLights();const H=new Set;return S.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const oe=k.material;if(oe)if(Array.isArray(oe))for(let pe=0;pe<oe.length;pe++){const Me=oe[pe];et(Me,z,k),H.add(Me)}else et(oe,z,k),H.add(oe)}),A.pop(),p=null,H},this.compileAsync=function(S,D,z=null){const H=this.compile(S,D,z);return new Promise(k=>{function oe(){if(H.forEach(function(pe){Ce.get(pe).currentProgram.isReady()&&H.delete(pe)}),H.size===0){k(S);return}setTimeout(oe,10)}We.get("KHR_parallel_shader_compile")!==null?oe():setTimeout(oe,10)})};let Bt=null;function ei(S){Bt&&Bt(S)}function ir(){Pi.stop()}function nr(){Pi.start()}const Pi=new Go;Pi.setAnimationLoop(ei),typeof self<"u"&&Pi.setContext(self),this.setAnimationLoop=function(S){Bt=S,V.setAnimationLoop(S),S===null?Pi.stop():Pi.start()},V.addEventListener("sessionstart",ir),V.addEventListener("sessionend",nr),this.render=function(S,D){if(D!==void 0&&D.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(B===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),V.enabled===!0&&V.isPresenting===!0&&(V.cameraAutoUpdate===!0&&V.updateCamera(D),D=V.getCamera()),S.isScene===!0&&S.onBeforeRender(T,S,D,N),p=Xe.get(S,A.length),p.init(D),A.push(p),te.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),U.setFromProjectionMatrix(te),re=this.localClippingEnabled,$=ae.init(this.clippingPlanes,re),m=_e.get(S,b.length),m.init(),b.push(m),V.enabled===!0&&V.isPresenting===!0){const oe=T.xr.getDepthSensingMesh();oe!==null&&Ms(oe,D,-1/0,T.sortObjects)}Ms(S,D,0,T.sortObjects),m.finish(),T.sortObjects===!0&&m.sort(he,ge),Pe=V.enabled===!1||V.isPresenting===!1||V.hasDepthSensing()===!1,Pe&&Ie.addToRenderList(m,S),this.info.render.frame++,$===!0&&ae.beginShadows();const z=p.state.shadowsArray;ye.render(z,S,D),$===!0&&ae.endShadows(),this.info.autoReset===!0&&this.info.reset();const H=m.opaque,k=m.transmissive;if(p.setupLights(),D.isArrayCamera){const oe=D.cameras;if(k.length>0)for(let pe=0,Me=oe.length;pe<Me;pe++){const be=oe[pe];ar(H,k,S,be)}Pe&&Ie.render(S);for(let pe=0,Me=oe.length;pe<Me;pe++){const be=oe[pe];sr(m,S,be,be.viewport)}}else k.length>0&&ar(H,k,S,D),Pe&&Ie.render(S),sr(m,S,D);N!==null&&(w.updateMultisampleRenderTarget(N),w.updateRenderTargetMipmap(N)),S.isScene===!0&&S.onAfterRender(T,S,D),st.resetDefaultState(),E=-1,M=null,A.pop(),A.length>0?(p=A[A.length-1],$===!0&&ae.setGlobalState(T.clippingPlanes,p.state.camera)):p=null,b.pop(),b.length>0?m=b[b.length-1]:m=null};function Ms(S,D,z,H){if(S.visible===!1)return;if(S.layers.test(D.layers)){if(S.isGroup)z=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(D);else if(S.isLight)p.pushLight(S),S.castShadow&&p.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||U.intersectsSprite(S)){H&&Re.setFromMatrixPosition(S.matrixWorld).applyMatrix4(te);const pe=Y.update(S),Me=S.material;Me.visible&&m.push(S,pe,Me,z,Re.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||U.intersectsObject(S))){const pe=Y.update(S),Me=S.material;if(H&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Re.copy(S.boundingSphere.center)):(pe.boundingSphere===null&&pe.computeBoundingSphere(),Re.copy(pe.boundingSphere.center)),Re.applyMatrix4(S.matrixWorld).applyMatrix4(te)),Array.isArray(Me)){const be=pe.groups;for(let Ue=0,Fe=be.length;Ue<Fe;Ue++){const Te=be[Ue],Ke=Me[Te.materialIndex];Ke&&Ke.visible&&m.push(S,pe,Ke,z,Re.z,Te)}}else Me.visible&&m.push(S,pe,Me,z,Re.z,null)}}const oe=S.children;for(let pe=0,Me=oe.length;pe<Me;pe++)Ms(oe[pe],D,z,H)}function sr(S,D,z,H){const k=S.opaque,oe=S.transmissive,pe=S.transparent;p.setupLightsView(z),$===!0&&ae.setGlobalState(T.clippingPlanes,z),H&&Le.viewport(x.copy(H)),k.length>0&&zn(k,D,z),oe.length>0&&zn(oe,D,z),pe.length>0&&zn(pe,D,z),Le.buffers.depth.setTest(!0),Le.buffers.depth.setMask(!0),Le.buffers.color.setMask(!0),Le.setPolygonOffset(!1)}function ar(S,D,z,H){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[H.id]===void 0&&(p.state.transmissionRenderTarget[H.id]=new Vi(1,1,{generateMipmaps:!0,type:We.has("EXT_color_buffer_half_float")||We.has("EXT_color_buffer_float")?Un:ui,minFilter:Bi,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:qe.workingColorSpace}));const oe=p.state.transmissionRenderTarget[H.id],pe=H.viewport||x;oe.setSize(pe.z,pe.w);const Me=T.getRenderTarget();T.setRenderTarget(oe),T.getClearColor(j),Q=T.getClearAlpha(),Q<1&&T.setClearColor(16777215,.5),T.clear(),Pe&&Ie.render(z);const be=T.toneMapping;T.toneMapping=Ei;const Ue=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),p.setupLightsView(H),$===!0&&ae.setGlobalState(T.clippingPlanes,H),zn(S,z,H),w.updateMultisampleRenderTarget(oe),w.updateRenderTargetMipmap(oe),We.has("WEBGL_multisampled_render_to_texture")===!1){let Fe=!1;for(let Te=0,Ke=D.length;Te<Ke;Te++){const at=D[Te],ot=at.object,wt=at.geometry,Ze=at.material,we=at.group;if(Ze.side===li&&ot.layers.test(H.layers)){const ti=Ze.side;Ze.side=xt,Ze.needsUpdate=!0,rr(ot,z,H,wt,Ze,we),Ze.side=ti,Ze.needsUpdate=!0,Fe=!0}}Fe===!0&&(w.updateMultisampleRenderTarget(oe),w.updateRenderTargetMipmap(oe))}T.setRenderTarget(Me),T.setClearColor(j,Q),Ue!==void 0&&(H.viewport=Ue),T.toneMapping=be}function zn(S,D,z){const H=D.isScene===!0?D.overrideMaterial:null;for(let k=0,oe=S.length;k<oe;k++){const pe=S[k],Me=pe.object,be=pe.geometry,Ue=H===null?pe.material:H,Fe=pe.group;Me.layers.test(z.layers)&&rr(Me,D,z,be,Ue,Fe)}}function rr(S,D,z,H,k,oe){S.onBeforeRender(T,D,z,H,k,oe),S.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),k.onBeforeRender(T,D,z,H,S,oe),k.transparent===!0&&k.side===li&&k.forceSinglePass===!1?(k.side=xt,k.needsUpdate=!0,T.renderBufferDirect(z,D,H,k,S,oe),k.side=wi,k.needsUpdate=!0,T.renderBufferDirect(z,D,H,k,S,oe),k.side=li):T.renderBufferDirect(z,D,H,k,S,oe),S.onAfterRender(T,D,z,H,k,oe)}function Hn(S,D,z){D.isScene!==!0&&(D=Qe);const H=Ce.get(S),k=p.state.lights,oe=p.state.shadowsArray,pe=k.state.version,Me=Ee.getParameters(S,k.state,oe,D,z),be=Ee.getProgramCacheKey(Me);let Ue=H.programs;H.environment=S.isMeshStandardMaterial?D.environment:null,H.fog=D.fog,H.envMap=(S.isMeshStandardMaterial?F:y).get(S.envMap||H.environment),H.envMapRotation=H.environment!==null&&S.envMap===null?D.environmentRotation:S.envMapRotation,Ue===void 0&&(S.addEventListener("dispose",Ne),Ue=new Map,H.programs=Ue);let Fe=Ue.get(be);if(Fe!==void 0){if(H.currentProgram===Fe&&H.lightsStateVersion===pe)return lr(S,Me),Fe}else Me.uniforms=Ee.getUniforms(S),S.onBeforeCompile(Me,T),Fe=Ee.acquireProgram(Me,be),Ue.set(be,Fe),H.uniforms=Me.uniforms;const Te=H.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Te.clippingPlanes=ae.uniform),lr(S,Me),H.needsLights=Jo(S),H.lightsStateVersion=pe,H.needsLights&&(Te.ambientLightColor.value=k.state.ambient,Te.lightProbe.value=k.state.probe,Te.directionalLights.value=k.state.directional,Te.directionalLightShadows.value=k.state.directionalShadow,Te.spotLights.value=k.state.spot,Te.spotLightShadows.value=k.state.spotShadow,Te.rectAreaLights.value=k.state.rectArea,Te.ltc_1.value=k.state.rectAreaLTC1,Te.ltc_2.value=k.state.rectAreaLTC2,Te.pointLights.value=k.state.point,Te.pointLightShadows.value=k.state.pointShadow,Te.hemisphereLights.value=k.state.hemi,Te.directionalShadowMap.value=k.state.directionalShadowMap,Te.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Te.spotShadowMap.value=k.state.spotShadowMap,Te.spotLightMatrix.value=k.state.spotLightMatrix,Te.spotLightMap.value=k.state.spotLightMap,Te.pointShadowMap.value=k.state.pointShadowMap,Te.pointShadowMatrix.value=k.state.pointShadowMatrix),H.currentProgram=Fe,H.uniformsList=null,Fe}function or(S){if(S.uniformsList===null){const D=S.currentProgram.getUniforms();S.uniformsList=ps.seqWithValue(D.seq,S.uniforms)}return S.uniformsList}function lr(S,D){const z=Ce.get(S);z.outputColorSpace=D.outputColorSpace,z.batching=D.batching,z.batchingColor=D.batchingColor,z.instancing=D.instancing,z.instancingColor=D.instancingColor,z.instancingMorph=D.instancingMorph,z.skinning=D.skinning,z.morphTargets=D.morphTargets,z.morphNormals=D.morphNormals,z.morphColors=D.morphColors,z.morphTargetsCount=D.morphTargetsCount,z.numClippingPlanes=D.numClippingPlanes,z.numIntersection=D.numClipIntersection,z.vertexAlphas=D.vertexAlphas,z.vertexTangents=D.vertexTangents,z.toneMapping=D.toneMapping}function Zo(S,D,z,H,k){D.isScene!==!0&&(D=Qe),w.resetTextureUnits();const oe=D.fog,pe=H.isMeshStandardMaterial?D.environment:null,Me=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:yn,be=(H.isMeshStandardMaterial?F:y).get(H.envMap||pe),Ue=H.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Fe=!!z.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Te=!!z.morphAttributes.position,Ke=!!z.morphAttributes.normal,at=!!z.morphAttributes.color;let ot=Ei;H.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(ot=T.toneMapping);const wt=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,Ze=wt!==void 0?wt.length:0,we=Ce.get(H),ti=p.state.lights;if($===!0&&(re===!0||S!==M)){const Ut=S===M&&H.id===E;ae.setState(H,S,Ut)}let je=!1;H.version===we.__version?(we.needsLights&&we.lightsStateVersion!==ti.state.version||we.outputColorSpace!==Me||k.isBatchedMesh&&we.batching===!1||!k.isBatchedMesh&&we.batching===!0||k.isBatchedMesh&&we.batchingColor===!0&&k.colorTexture===null||k.isBatchedMesh&&we.batchingColor===!1&&k.colorTexture!==null||k.isInstancedMesh&&we.instancing===!1||!k.isInstancedMesh&&we.instancing===!0||k.isSkinnedMesh&&we.skinning===!1||!k.isSkinnedMesh&&we.skinning===!0||k.isInstancedMesh&&we.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&we.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&we.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&we.instancingMorph===!1&&k.morphTexture!==null||we.envMap!==be||H.fog===!0&&we.fog!==oe||we.numClippingPlanes!==void 0&&(we.numClippingPlanes!==ae.numPlanes||we.numIntersection!==ae.numIntersection)||we.vertexAlphas!==Ue||we.vertexTangents!==Fe||we.morphTargets!==Te||we.morphNormals!==Ke||we.morphColors!==at||we.toneMapping!==ot||we.morphTargetsCount!==Ze)&&(je=!0):(je=!0,we.__version=H.version);let zt=we.currentProgram;je===!0&&(zt=Hn(H,D,k));let qi=!1,Ct=!1,Tn=!1;const lt=zt.getUniforms(),Kt=we.uniforms;if(Le.useProgram(zt.program)&&(qi=!0,Ct=!0,Tn=!0),H.id!==E&&(E=H.id,Ct=!0),qi||M!==S){Le.buffers.depth.getReversed()?(J.copy(S.projectionMatrix),Ql(J),eh(J),lt.setValue(I,"projectionMatrix",J)):lt.setValue(I,"projectionMatrix",S.projectionMatrix),lt.setValue(I,"viewMatrix",S.matrixWorldInverse);const pi=lt.map.cameraPosition;pi!==void 0&&pi.setValue(I,se.setFromMatrixPosition(S.matrixWorld)),He.logarithmicDepthBuffer&&lt.setValue(I,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&lt.setValue(I,"isOrthographic",S.isOrthographicCamera===!0),M!==S&&(M=S,Ct=!0,Tn=!0)}if(k.isSkinnedMesh){lt.setOptional(I,k,"bindMatrix"),lt.setOptional(I,k,"bindMatrixInverse");const Ut=k.skeleton;Ut&&(Ut.boneTexture===null&&Ut.computeBoneTexture(),lt.setValue(I,"boneTexture",Ut.boneTexture,w))}k.isBatchedMesh&&(lt.setOptional(I,k,"batchingTexture"),lt.setValue(I,"batchingTexture",k._matricesTexture,w),lt.setOptional(I,k,"batchingIdTexture"),lt.setValue(I,"batchingIdTexture",k._indirectTexture,w),lt.setOptional(I,k,"batchingColorTexture"),k._colorsTexture!==null&&lt.setValue(I,"batchingColorTexture",k._colorsTexture,w));const En=z.morphAttributes;if((En.position!==void 0||En.normal!==void 0||En.color!==void 0)&&ke.update(k,z,zt),(Ct||we.receiveShadow!==k.receiveShadow)&&(we.receiveShadow=k.receiveShadow,lt.setValue(I,"receiveShadow",k.receiveShadow)),H.isMeshGouraudMaterial&&H.envMap!==null&&(Kt.envMap.value=be,Kt.flipEnvMap.value=be.isCubeTexture&&be.isRenderTargetTexture===!1?-1:1),H.isMeshStandardMaterial&&H.envMap===null&&D.environment!==null&&(Kt.envMapIntensity.value=D.environmentIntensity),Ct&&(lt.setValue(I,"toneMappingExposure",T.toneMappingExposure),we.needsLights&&jo(Kt,Tn),oe&&H.fog===!0&&ue.refreshFogUniforms(Kt,oe),ue.refreshMaterialUniforms(Kt,H,G,ee,p.state.transmissionRenderTarget[S.id]),ps.upload(I,or(we),Kt,w)),H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(ps.upload(I,or(we),Kt,w),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&lt.setValue(I,"center",k.center),lt.setValue(I,"modelViewMatrix",k.modelViewMatrix),lt.setValue(I,"normalMatrix",k.normalMatrix),lt.setValue(I,"modelMatrix",k.matrixWorld),H.isShaderMaterial||H.isRawShaderMaterial){const Ut=H.uniformsGroups;for(let pi=0,mi=Ut.length;pi<mi;pi++){const hr=Ut[pi];L.update(hr,zt),L.bind(hr,zt)}}return zt}function jo(S,D){S.ambientLightColor.needsUpdate=D,S.lightProbe.needsUpdate=D,S.directionalLights.needsUpdate=D,S.directionalLightShadows.needsUpdate=D,S.pointLights.needsUpdate=D,S.pointLightShadows.needsUpdate=D,S.spotLights.needsUpdate=D,S.spotLightShadows.needsUpdate=D,S.rectAreaLights.needsUpdate=D,S.hemisphereLights.needsUpdate=D}function Jo(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(S,D,z){Ce.get(S.texture).__webglTexture=D,Ce.get(S.depthTexture).__webglTexture=z;const H=Ce.get(S);H.__hasExternalTextures=!0,H.__autoAllocateDepthBuffer=z===void 0,H.__autoAllocateDepthBuffer||We.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),H.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(S,D){const z=Ce.get(S);z.__webglFramebuffer=D,z.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(S,D=0,z=0){N=S,R=D,C=z;let H=!0,k=null,oe=!1,pe=!1;if(S){const be=Ce.get(S);if(be.__useDefaultFramebuffer!==void 0)Le.bindFramebuffer(I.FRAMEBUFFER,null),H=!1;else if(be.__webglFramebuffer===void 0)w.setupRenderTarget(S);else if(be.__hasExternalTextures)w.rebindTextures(S,Ce.get(S.texture).__webglTexture,Ce.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){const Te=S.depthTexture;if(be.__boundDepthTexture!==Te){if(Te!==null&&Ce.has(Te)&&(S.width!==Te.image.width||S.height!==Te.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");w.setupDepthRenderbuffer(S)}}const Ue=S.texture;(Ue.isData3DTexture||Ue.isDataArrayTexture||Ue.isCompressedArrayTexture)&&(pe=!0);const Fe=Ce.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Fe[D])?k=Fe[D][z]:k=Fe[D],oe=!0):S.samples>0&&w.useMultisampledRTT(S)===!1?k=Ce.get(S).__webglMultisampledFramebuffer:Array.isArray(Fe)?k=Fe[z]:k=Fe,x.copy(S.viewport),X.copy(S.scissor),O=S.scissorTest}else x.copy(Ae).multiplyScalar(G).floor(),X.copy(P).multiplyScalar(G).floor(),O=le;if(Le.bindFramebuffer(I.FRAMEBUFFER,k)&&H&&Le.drawBuffers(S,k),Le.viewport(x),Le.scissor(X),Le.setScissorTest(O),oe){const be=Ce.get(S.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+D,be.__webglTexture,z)}else if(pe){const be=Ce.get(S.texture),Ue=D||0;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,be.__webglTexture,z||0,Ue)}E=-1},this.readRenderTargetPixels=function(S,D,z,H,k,oe,pe){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Me=Ce.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&pe!==void 0&&(Me=Me[pe]),Me){Le.bindFramebuffer(I.FRAMEBUFFER,Me);try{const be=S.texture,Ue=be.format,Fe=be.type;if(!He.textureFormatReadable(Ue)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!He.textureTypeReadable(Fe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=S.width-H&&z>=0&&z<=S.height-k&&I.readPixels(D,z,H,k,Be.convert(Ue),Be.convert(Fe),oe)}finally{const be=N!==null?Ce.get(N).__webglFramebuffer:null;Le.bindFramebuffer(I.FRAMEBUFFER,be)}}},this.readRenderTargetPixelsAsync=async function(S,D,z,H,k,oe,pe){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Me=Ce.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&pe!==void 0&&(Me=Me[pe]),Me){const be=S.texture,Ue=be.format,Fe=be.type;if(!He.textureFormatReadable(Ue))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!He.textureTypeReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(D>=0&&D<=S.width-H&&z>=0&&z<=S.height-k){Le.bindFramebuffer(I.FRAMEBUFFER,Me);const Te=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Te),I.bufferData(I.PIXEL_PACK_BUFFER,oe.byteLength,I.STREAM_READ),I.readPixels(D,z,H,k,Be.convert(Ue),Be.convert(Fe),0);const Ke=N!==null?Ce.get(N).__webglFramebuffer:null;Le.bindFramebuffer(I.FRAMEBUFFER,Ke);const at=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Jl(I,at,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Te),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,oe),I.deleteBuffer(Te),I.deleteSync(at),oe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(S,D=null,z=0){S.isTexture!==!0&&(Ln("WebGLRenderer: copyFramebufferToTexture function signature has changed."),D=arguments[0]||null,S=arguments[1]);const H=Math.pow(2,-z),k=Math.floor(S.image.width*H),oe=Math.floor(S.image.height*H),pe=D!==null?D.x:0,Me=D!==null?D.y:0;w.setTexture2D(S,0),I.copyTexSubImage2D(I.TEXTURE_2D,z,0,0,pe,Me,k,oe),Le.unbindTexture()},this.copyTextureToTexture=function(S,D,z=null,H=null,k=0){S.isTexture!==!0&&(Ln("WebGLRenderer: copyTextureToTexture function signature has changed."),H=arguments[0]||null,S=arguments[1],D=arguments[2],k=arguments[3]||0,z=null);let oe,pe,Me,be,Ue,Fe,Te,Ke,at;const ot=S.isCompressedTexture?S.mipmaps[k]:S.image;z!==null?(oe=z.max.x-z.min.x,pe=z.max.y-z.min.y,Me=z.isBox3?z.max.z-z.min.z:1,be=z.min.x,Ue=z.min.y,Fe=z.isBox3?z.min.z:0):(oe=ot.width,pe=ot.height,Me=ot.depth||1,be=0,Ue=0,Fe=0),H!==null?(Te=H.x,Ke=H.y,at=H.z):(Te=0,Ke=0,at=0);const wt=Be.convert(D.format),Ze=Be.convert(D.type);let we;D.isData3DTexture?(w.setTexture3D(D,0),we=I.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(w.setTexture2DArray(D,0),we=I.TEXTURE_2D_ARRAY):(w.setTexture2D(D,0),we=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,D.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,D.unpackAlignment);const ti=I.getParameter(I.UNPACK_ROW_LENGTH),je=I.getParameter(I.UNPACK_IMAGE_HEIGHT),zt=I.getParameter(I.UNPACK_SKIP_PIXELS),qi=I.getParameter(I.UNPACK_SKIP_ROWS),Ct=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,ot.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,ot.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,be),I.pixelStorei(I.UNPACK_SKIP_ROWS,Ue),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Fe);const Tn=S.isDataArrayTexture||S.isData3DTexture,lt=D.isDataArrayTexture||D.isData3DTexture;if(S.isRenderTargetTexture||S.isDepthTexture){const Kt=Ce.get(S),En=Ce.get(D),Ut=Ce.get(Kt.__renderTarget),pi=Ce.get(En.__renderTarget);Le.bindFramebuffer(I.READ_FRAMEBUFFER,Ut.__webglFramebuffer),Le.bindFramebuffer(I.DRAW_FRAMEBUFFER,pi.__webglFramebuffer);for(let mi=0;mi<Me;mi++)Tn&&I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ce.get(S).__webglTexture,k,Fe+mi),S.isDepthTexture?(lt&&I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ce.get(D).__webglTexture,k,at+mi),I.blitFramebuffer(be,Ue,oe,pe,Te,Ke,oe,pe,I.DEPTH_BUFFER_BIT,I.NEAREST)):lt?I.copyTexSubImage3D(we,k,Te,Ke,at+mi,be,Ue,oe,pe):I.copyTexSubImage2D(we,k,Te,Ke,at+mi,be,Ue,oe,pe);Le.bindFramebuffer(I.READ_FRAMEBUFFER,null),Le.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else lt?S.isDataTexture||S.isData3DTexture?I.texSubImage3D(we,k,Te,Ke,at,oe,pe,Me,wt,Ze,ot.data):D.isCompressedArrayTexture?I.compressedTexSubImage3D(we,k,Te,Ke,at,oe,pe,Me,wt,ot.data):I.texSubImage3D(we,k,Te,Ke,at,oe,pe,Me,wt,Ze,ot):S.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,k,Te,Ke,oe,pe,wt,Ze,ot.data):S.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,k,Te,Ke,ot.width,ot.height,wt,ot.data):I.texSubImage2D(I.TEXTURE_2D,k,Te,Ke,oe,pe,wt,Ze,ot);I.pixelStorei(I.UNPACK_ROW_LENGTH,ti),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,je),I.pixelStorei(I.UNPACK_SKIP_PIXELS,zt),I.pixelStorei(I.UNPACK_SKIP_ROWS,qi),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Ct),k===0&&D.generateMipmaps&&I.generateMipmap(we),Le.unbindTexture()},this.copyTextureToTexture3D=function(S,D,z=null,H=null,k=0){return S.isTexture!==!0&&(Ln("WebGLRenderer: copyTextureToTexture3D function signature has changed."),z=arguments[0]||null,H=arguments[1]||null,S=arguments[2],D=arguments[3],k=arguments[4]||0),Ln('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(S,D,z,H,k)},this.initRenderTarget=function(S){Ce.get(S).__webglFramebuffer===void 0&&w.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?w.setTextureCube(S,0):S.isData3DTexture?w.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?w.setTexture2DArray(S,0):w.setTexture2D(S,0),Le.unbindTexture()},this.resetState=function(){R=0,C=0,N=null,Le.reset(),st.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ci}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=qe._getDrawingBufferColorSpace(e),t.unpackColorSpace=qe._getUnpackColorSpace()}}class dp extends kt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new fi,this.environmentIntensity=1,this.environmentRotation=new fi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class er extends Et{constructor(e,t,i,a,s,r,o,h,l){super(e,t,i,a,s,r,o,h,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}const ho=new dt;class up{constructor(e,t,i=0,a=1/0){this.ray=new Uo(e,t),this.near=i,this.far=a,this.camera=null,this.layers=new Ja,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return ho.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ho),this}intersectObject(e,t=!0,i=[]){return Wa(e,this,i,t),i.sort(co),i}intersectObjects(e,t=!0,i=[]){for(let a=0,s=e.length;a<s;a++)Wa(e[a],this,i,t);return i.sort(co),i}}function co(n,e){return n.distance-e.distance}function Wa(n,e,t,i){let a=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(a=!1),a===!0&&i===!0){const s=n.children;for(let r=0,o=s.length;r<o;r++)Wa(s[r],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Va}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Va);const g={paper:"#f5ebd8",paperLight:"#faf3e4",ink:"#261b15",inkSoft:"#463329",pandaOrange:"#df6027",pandaOrangeLight:"#ec7c40",pandaBrown:"#4b2a1c",pandaCream:"#f6ebd7",pandaBlush:"#e89588",panda2Orange:"#d45424",panda2OrangeLight:"#e6723a",panda2Brown:"#422316",moonYellow:"#f2d96b",starYellow:"#f5d963",grassGreen:"#8ea867",grassLight:"#b4c68e",grassDark:"#698249",flowerPink:"#e69ea4",flowerBlue:"#8ab4d1",wallWarm:"#efe1c8",wallShade:"#e0cdb0",woodWarm:"#8d5b3e",woodDark:"#5b3926",woodLight:"#b8835b",rugRed:"#b4483a",rugCream:"#efe1c4",sofaSage:"#7b8f74",sofaShade:"#5d6e57",treeGreen:"#4f734e",treeGreenLight:"#6e9467",xmasRed:"#c94a3d",xmasGold:"#e7bd5c",xmasCream:"#f7ecda",fireOrange:"#f08b36",fireYellow:"#f7cf6c",hearthStone:"#9e9285",hearthStoneDark:"#786d62"};function Ga(n){const e=n.replace("#",""),t=parseInt(e,16);return{r:t>>16&255,g:t>>8&255,b:t&255}}function Mt(n,e,t){const i=Ga(n),a=Ga(e),s=Math.max(0,Math.min(1,t)),r=Math.round(i.r+(a.r-i.r)*s),o=Math.round(i.g+(a.g-i.g)*s),h=Math.round(i.b+(a.b-i.b)*s);return`#${r.toString(16).padStart(2,"0")}${o.toString(16).padStart(2,"0")}${h.toString(16).padStart(2,"0")}`}function De(n,e){const{r:t,g:i,b:a}=Ga(n);return`rgba(${t}, ${i}, ${a}, ${e})`}function Qt(n=1){let e=n%2147483647;return e<=0&&(e+=2147483646),()=>(e=e*16807%2147483647,(e-1)/2147483646)}function xe(n,e,t,i,a,s={}){const{color:r=g.ink,width:o=2.4,wobble:h=1.6,segments:l=6,seed:c=42,cap:u="round"}=s,d=Qt(c);n.save(),n.strokeStyle=r,n.lineWidth=o,n.lineCap=u,n.lineJoin="round",n.beginPath(),n.moveTo(e,t);const f=i-e,_=a-t,v=Math.hypot(f,_)||1,m=-_/v,p=f/v;for(let b=1;b<=l;b++){const A=b/l,T=b===l?0:(d()-.5)*2*h,B=e+f*A+m*T,R=t+_*A+p*T;n.lineTo(B,R)}n.stroke(),n.restore()}function Dt(n,e,t,i,a,s={}){const{points:r=16,wobble:o=.08,seed:h=11,rot:l=0}=s,c=Qt(h),u=[];for(let _=0;_<r;_++){const v=_/r*Math.PI*2+l,m=1+(c()-.5)*2*o;u.push({x:e+Math.cos(v)*i*m,y:t+Math.sin(v)*a*m})}n.beginPath();const d=u[u.length-1],f=u[0];n.moveTo((d.x+f.x)/2,(d.y+f.y)/2);for(let _=0;_<u.length;_++){const v=u[_],m=u[(_+1)%u.length];n.quadraticCurveTo(v.x,v.y,(v.x+m.x)/2,(v.y+m.y)/2)}n.closePath()}function Je(n,e,t,i,a,s,r={}){const{alpha:o=.9,blooms:h=6,seed:l=7,variationHex:c=null,edgeBleed:u=!0}=r,d=Qt(l);n.save(),n.globalAlpha=o,n.fillStyle=s,n.fill(),n.clip();for(let _=0;_<h;_++){const v=e+d()*i,m=t+d()*a,p=Math.max(i,a)*(.22+d()*.35),b=n.createRadialGradient(v,m,p*.08,v,m,p),A=c||s;b.addColorStop(0,De(A,.14+d()*.12)),b.addColorStop(1,De(A,0)),n.fillStyle=b,n.beginPath(),n.arc(v,m,p,0,Math.PI*2),n.fill()}n.globalAlpha=.08,n.fillStyle=g.paperLight;const f=Math.min(80,Math.floor(i*a/900));for(let _=0;_<f;_++){const v=e+d()*i,m=t+d()*a,p=.8+d()*2.2;n.beginPath(),n.arc(v,m,p,0,Math.PI*2),n.fill()}n.restore(),u&&(n.save(),n.strokeStyle=De(s,.35),n.lineWidth=2.5,n.stroke(),n.restore())}function fp(n=512){const e=document.createElement("canvas");e.width=n,e.height=n;const t=e.getContext("2d"),i=Qt(1337);t.fillStyle=g.paper,t.fillRect(0,0,n,n);for(let a=0;a<24;a++){const s=i()*n,r=i()*n,o=60+i()*140,h=t.createRadialGradient(s,r,4,s,r,o),l=i()>.5?"#ede0c8":"#fbf6ea";h.addColorStop(0,De(l,.22)),h.addColorStop(1,De(l,0)),t.fillStyle=h,t.beginPath(),t.arc(s,r,o,0,Math.PI*2),t.fill()}for(let a=0;a<4200;a++){const s=i()*n,r=i()*n,o=1+i()*2,h=1+i()*1.5;t.fillStyle=i()>.5?"rgba(92, 68, 48, 0.035)":"rgba(255, 250, 238, 0.07)",t.fillRect(s,r,o,h)}t.strokeStyle="rgba(110, 82, 58, 0.025)",t.lineWidth=.8;for(let a=0;a<120;a++){const s=i()*n,r=i()*n,o=8+i()*24;t.beginPath(),t.moveTo(s,r),t.lineTo(s+o,r+(i()-.5)*4),t.stroke()}return e}function Ye(n,e,t,i,a={}){const{fill:s=g.starYellow,stroke:r=g.ink,lineWidth:o=2.1,rot:h=-.18,seed:l=23}=a,c=Qt(l);n.save(),n.beginPath();for(let u=0;u<10;u++){const d=u*Math.PI/5-Math.PI/2+h,_=(u%2===0?i:i*.44)*(.88+c()*.24),v=e+Math.cos(d)*_,m=t+Math.sin(d)*_;u===0?n.moveTo(v,m):n.lineTo(v,m)}n.closePath(),s&&(n.fillStyle=s,n.fill()),r&&(n.strokeStyle=r,n.lineWidth=o,n.lineJoin="round",n.stroke()),n.restore()}function bn(n,e,t,i=.5,a=.3){const s=n>=18?n-18:n+6,r=Math.max(0,Math.min(1,s/12));return{x:e*(.18+r*.64),y:t*(i-Math.sin(r*Math.PI)*a)}}function Rt(n,e,t,i,a={}){const{fill:s=g.moonYellow,stroke:r=g.ink,lineWidth:o=2.2,angle:h=-.45}=a;n.save(),n.translate(e,t),n.rotate(h),n.beginPath(),n.arc(0,0,i,-Math.PI*.62,Math.PI*.68,!1),n.quadraticCurveTo(i*.28,i*.05,Math.cos(-Math.PI*.62)*i,Math.sin(-Math.PI*.62)*i),n.closePath(),n.fillStyle=s,n.fill(),n.strokeStyle=r,n.lineWidth=o,n.lineJoin="round",n.stroke(),n.restore()}function tr(n,e,t,i,a,s={}){const{stemHeight:r=i*2.2,seed:o=9}=s,h=Qt(o);n.save(),r>0&&(n.strokeStyle=g.ink,n.lineWidth=1.6,n.beginPath(),n.moveTo(e,t),n.quadraticCurveTo(e+(h()-.5)*6,t-r*.5,e,t-r),n.stroke());const l=t-r,c=n.createRadialGradient(e,l,1,e,l,i*1.15);c.addColorStop(0,De(a,.85)),c.addColorStop(1,De(a,.05)),n.fillStyle=c,n.beginPath(),n.arc(e,l,i*1.15,0,Math.PI*2),n.fill();const u=6+Math.floor(h()*3);n.strokeStyle=g.ink,n.lineWidth=1.2;for(let d=0;d<u;d++){const f=d/u*Math.PI*2+h()*.3,_=i*(.75+h()*.4);n.beginPath(),n.moveTo(e+Math.cos(f)*i*.25,l+Math.sin(f)*i*.25),n.lineTo(e+Math.cos(f)*_,l+Math.sin(f)*_),n.stroke()}n.fillStyle=g.paperLight,n.beginPath(),n.arc(e,l,i*.26,0,Math.PI*2),n.fill(),n.stroke(),n.restore()}function ie(n,e,t,i,a,s,r={}){const{fill:o=null,stroke:h=g.ink,lineWidth:l=2.4,watercolorSeed:c=0,variationHex:u=null,alpha:d=.96}=r;n.save(),n.beginPath(),n.roundRect(e,t,i,a,s),o&&(c?Je(n,e,t,i,a,o,{alpha:d,seed:c,variationHex:u,edgeBleed:!1}):(n.globalAlpha=d,n.fillStyle=o,n.fill())),h&&(n.globalAlpha=1,n.strokeStyle=h,n.lineWidth=l,n.lineJoin="round",n.stroke()),n.restore()}function vn(n,e={}){const t=new er(n);return t.colorSpace=St,t.minFilter=Ft,t.magFilter=Ft,t.generateMipmaps=!1,e.wrap&&(t.wrapS=Dn,t.wrapT=Dn),t.needsUpdate=!0,t}function pp(n,e,t,i={}){const{z:a=0,opacity:s=1,transparent:r=!0}=i,o=vn(n,i),h=new Ot(e,t),l=new jt({map:o,transparent:r,opacity:s,depthWrite:!1}),c=new gt(h,l);return c.position.z=a,c}function ve(n,e,t,i,a,s={}){const r=document.createElement("canvas");r.width=n,r.height=e;const o=r.getContext("2d");a(o,n,e);const h=pp(r,t,i,s);return h.userData.canvas=r,h.userData.ctx=o,h}function Ge(n,e){const t=n.userData.canvas,i=n.userData.ctx;!t||!i||(i.clearRect(0,0,t.width,t.height),e(i,t.width,t.height),n.material.map.needsUpdate=!0)}class mp{constructor(e,t){this.canvas=e,this.bus=t,this.worldHeightBase=10,this.minWorldWidth=15.8,this.worldHeight=10,this.worldWidth=17.77,this.scene=new dp,this.renderer=new cp({canvas:e,antialias:!0,alpha:!1,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.outputColorSpace=St,this.renderer.setClearColor("#f5ebd8",1);const i=window.innerWidth/Math.max(1,window.innerHeight);this.worldWidth=this.worldHeight*i,this.camera=new Vo(-this.worldWidth/2,this.worldWidth/2,this.worldHeight/2,-this.worldHeight/2,-50,50),this.camera.position.set(0,0,10),this._paperOverlay=this._createPaperOverlay(),this.scene.add(this._paperOverlay),this._ambientWash=this._createAmbientWash(),this.scene.add(this._ambientWash),this.raycaster=new up,this.pointer=new it,this._updatables=new Set,this._raf=null,this._lastTime=0,this._elapsed=0,this._onResize=this.handleResize.bind(this),window.addEventListener("resize",this._onResize),this.handleResize()}_createPaperOverlay(){const e=fp(512),t=vn(e,{wrap:!0});t.repeat.set(3,2);const i=new Ot(40,22),a=new jt({map:t,transparent:!0,opacity:.08,depthWrite:!1,blending:Hi}),s=new gt(i,a);return s.position.z=25,s}_createAmbientWash(){const e=new Ot(40,22),t=new jt({color:new tt("#1d2740"),transparent:!0,opacity:0,depthWrite:!1}),i=new gt(e,t);return i.position.z=20,i}setAmbientWash(e,t){this._ambientWash.material.color.set(e),this._ambientWash.material.opacity=t}addUpdatable(e){return this._updatables.add(e),()=>this._updatables.delete(e)}handleResize(){const e=window.innerWidth,t=Math.max(1,window.innerHeight);this.renderer.setSize(e,t,!1);const i=e/t,a=t<=520&&i>1.3,s=a?11.4:this.worldHeightBase,r=a?16.4:this.minWorldWidth;this.worldHeight=Math.max(s,r/i),this.worldWidth=this.worldHeight*i,this.camera.left=-this.worldWidth/2,this.camera.right=this.worldWidth/2,this.camera.top=this.worldHeight/2,this.camera.bottom=-this.worldHeight/2,this.camera.updateProjectionMatrix();const o=this._paperOverlay.material.map;o&&o.repeat.set(Math.max(2,this.worldWidth/6),2),this.bus.emit("engine:resize",{width:this.worldWidth,height:this.worldHeight,pxW:e,pxH:t})}screenToWorld(e,t){const i=this.canvas.getBoundingClientRect(),a=(e-i.left)/Math.max(1,i.width)*2-1,s=-((t-i.top)/Math.max(1,i.height))*2+1;return new it(a*(this.worldWidth/2),s*(this.worldHeight/2))}pick(e,t,i){const a=this.canvas.getBoundingClientRect();this.pointer.x=(e-a.left)/Math.max(1,a.width)*2-1,this.pointer.y=-((t-a.top)/Math.max(1,a.height))*2+1,this.raycaster.setFromCamera(this.pointer,this.camera);const s=this.raycaster.intersectObjects(i,!0);return s.length>0?s[0]:null}start(){if(this._raf)return;this._lastTime=performance.now();const e=t=>{this._raf=requestAnimationFrame(e);const i=Math.min(.05,Math.max(.001,(t-this._lastTime)/1e3));this._lastTime=t,this._elapsed+=i;for(const a of this._updatables)a(i,this._elapsed);this.renderer.render(this.scene,this.camera)};this._raf=requestAnimationFrame(e)}dispose(){this._raf&&cancelAnimationFrame(this._raf),window.removeEventListener("resize",this._onResize),this.renderer.dispose()}}function ln(n,e,t,i,a,s=10){const r=Qt(s);n.save(),n.lineCap="round",n.lineJoin="round";const o=l=>{const[c,u,d]=e,f=1-l;return{x:f*f*c.x+2*f*l*u.x+l*l*d.x,y:f*f*c.y+2*f*l*u.y+l*l*d.y}},h=28;n.beginPath();for(let l=0;l<=h;l++){const c=l/h,u=o(c);l===0?n.moveTo(u.x,u.y):n.lineTo(u.x,u.y)}n.strokeStyle=g.ink,n.lineWidth=t+6,n.stroke();for(let l=0;l<h;l++){const c=l/h,u=(l+1.2)/h,d=o(Math.min(1,c)),f=o(Math.min(1,u)),_=t*(1-c*.22)+i*(c*.22);let v=a.orange;c>.8?v=a.brown:Math.floor(c*9.5)%2===1&&(v=g.pandaCream),n.strokeStyle=v,n.lineWidth=_,n.beginPath(),n.moveTo(d.x,d.y),n.lineTo(f.x,f.y),n.stroke(),r()>.72&&(n.fillStyle=De(g.paperLight,.22),n.beginPath(),n.arc(d.x+(r()-.5)*6,d.y+(r()-.5)*6,3+r()*3,0,Math.PI*2),n.fill())}n.restore()}function Cn(n,e,t,i,a,s="happy",r={}){const{facingRight:o=!0,showScarf:h=!1,scarfColor:l=g.xmasRed,holly:c=!1,partyHat:u=!1}=r,d=o?1:-1;n.save(),n.translate(e,t),n.save(),n.translate(d*i*.55,-i*.62),n.rotate(d*.35),n.beginPath(),n.moveTo(-i*.32,i*.2),n.quadraticCurveTo(0,-i*.65,i*.34,i*.2),n.closePath(),n.fillStyle=g.pandaCream,n.fill(),n.strokeStyle=g.ink,n.lineWidth=3.2,n.stroke(),n.restore(),n.save(),n.translate(-d*i*.52,-i*.62),n.rotate(-d*.3),n.beginPath(),n.moveTo(-i*.34,i*.2),n.quadraticCurveTo(0,-i*.7,i*.34,i*.2),n.closePath(),n.fillStyle=g.pandaCream,n.fill(),n.strokeStyle=g.ink,n.lineWidth=3.2,n.stroke(),n.beginPath(),n.moveTo(-i*.14,i*.08),n.lineTo(0,-i*.32),n.lineTo(i*.16,i*.08),n.closePath(),n.fillStyle=a.orange,n.fill(),n.restore(),Dt(n,0,0,i*1.08,i*.92,{points:18,wobble:.05,seed:31}),Je(n,-i*1.2,-i,i*2.4,i*2,a.orange,{alpha:.98,blooms:5,seed:19,variationHex:a.orangeLight}),n.strokeStyle=g.ink,n.lineWidth=3.6,n.stroke(),n.fillStyle=g.pandaCream,Dt(n,d*i*.32,i*.14,i*.52,i*.42,{points:12,wobble:.06,seed:4}),n.fill(),Dt(n,-d*i*.35,i*.22,i*.36,i*.3,{points:10,wobble:.05,seed:8}),n.fill(),n.fillStyle=g.pandaCream,n.beginPath(),n.ellipse(d*i*.32,-i*.34,i*.16,i*.1,d*-.2,0,Math.PI*2),n.ellipse(-d*i*.18,-i*.32,i*.14,i*.09,d*.2,0,Math.PI*2),n.fill(),n.fillStyle=g.pandaCream,n.beginPath(),n.ellipse(d*i*.28,i*.26,i*.38,i*.26,0,0,Math.PI*2),n.fill(),n.strokeStyle=g.ink,n.fillStyle=g.ink,n.lineWidth=3.2,n.lineCap="round";const f=-i*.05,_=d*i*.42,v=-d*i*.04;s==="happy"||s==="sleep"||s==="cuddle"?(n.beginPath(),n.arc(_,f+3,i*.11,Math.PI*1.15,Math.PI*1.85),n.stroke(),n.beginPath(),n.arc(v,f+4,i*.11,Math.PI*1.15,Math.PI*1.85),n.stroke()):s==="kiss"?(n.beginPath(),n.arc(_,f+3,i*.11,Math.PI*1.1,Math.PI*1.9),n.stroke(),n.beginPath(),n.arc(v,f+4,i*.1,Math.PI*1.1,Math.PI*1.9),n.stroke()):(n.beginPath(),n.arc(_,f,i*.09,0,Math.PI*2),n.arc(v,f+2,i*.09,0,Math.PI*2),n.fill(),n.fillStyle="#ffffff",n.beginPath(),n.arc(_+d*2,f-2,i*.032,0,Math.PI*2),n.arc(v+d*2,f,i*.032,0,Math.PI*2),n.fill()),n.fillStyle=De(g.pandaBlush,s==="kiss"||s==="cuddle"?.65:.42),n.beginPath(),n.ellipse(_+d*i*.08,f+i*.24,i*.18,i*.11,0,0,Math.PI*2),n.ellipse(v-d*i*.12,f+i*.24,i*.16,i*.1,0,0,Math.PI*2),n.fill(),n.fillStyle=g.ink,n.beginPath(),n.ellipse(d*i*.34,i*.18,i*.09,i*.07,0,0,Math.PI*2),n.fill(),n.strokeStyle=g.ink,n.lineWidth=2.6,s==="laugh"?(n.fillStyle="#c45b4d",n.beginPath(),n.arc(d*i*.3,i*.32,i*.16,0,Math.PI),n.closePath(),n.fill(),n.stroke()):s==="kiss"?(n.beginPath(),n.arc(d*i*.56,i*.28,i*.08,-Math.PI*.4,Math.PI*.6),n.stroke()):(n.beginPath(),n.moveTo(d*i*.2,i*.32),n.quadraticCurveTo(d*i*.32,i*.44,d*i*.44,i*.32),n.stroke()),c&&(n.save(),n.translate(-d*i*.44,-i*.66),n.fillStyle=g.treeGreen,n.strokeStyle=g.ink,n.lineWidth=1.8,n.beginPath(),n.ellipse(-10,-4,12,6,-.5,0,Math.PI*2),n.fill(),n.stroke(),n.beginPath(),n.ellipse(10,-4,12,6,.5,0,Math.PI*2),n.fill(),n.stroke(),n.fillStyle=g.xmasRed,n.beginPath(),n.arc(0,-1,5.5,0,Math.PI*2),n.fill(),n.stroke(),n.restore()),u&&(n.save(),n.translate(0,-i*.68),n.rotate(d*.14),n.beginPath(),n.moveTo(-i*.44,i*.1),n.lineTo(0,-i*.92),n.lineTo(i*.44,i*.1),n.closePath(),n.fillStyle=g.flowerPink,n.fill(),n.strokeStyle=g.ink,n.lineWidth=2.6,n.stroke(),n.strokeStyle=g.starYellow,n.lineWidth=5,n.beginPath(),n.moveTo(-i*.24,-i*.28),n.lineTo(i*.24,-i*.28),n.stroke(),n.fillStyle=g.starYellow,n.strokeStyle=g.ink,n.lineWidth=2.2,n.beginPath(),n.arc(0,-i*.94,i*.18,0,Math.PI*2),n.fill(),n.stroke(),n.restore()),h&&(n.save(),n.fillStyle=l,n.strokeStyle=g.ink,n.lineWidth=2.6,n.beginPath(),n.roundRect(-i*.65,i*.7,i*1.3,i*.28,10),n.fill(),n.stroke(),n.restore()),n.restore()}function gp(n,e,t={}){const a=document.createElement("canvas");a.width=512,a.height=512;const s=a.getContext("2d");s.lineCap="round",s.lineJoin="round";const{scarfColor:r=g.xmasRed,holly:o=!1,showScarf:h=!1,partyHat:l=!1}=t;if(n==="armsUp")ln(s,[{x:265,y:375},{x:430,y:390},{x:390,y:205}],48,36,e,24),s.beginPath(),s.moveTo(200,210),s.quadraticCurveTo(300,195,315,320),s.quadraticCurveTo(318,415,255,425),s.lineTo(185,425),s.quadraticCurveTo(175,320,200,210),s.closePath(),Je(s,165,195,165,240,e.orange,{alpha:.98,seed:25,variationHex:e.orangeLight}),s.strokeStyle=g.ink,s.lineWidth=3.6,s.stroke(),s.fillStyle=e.brown,s.beginPath(),s.moveTo(192,235),s.quadraticCurveTo(255,235,260,320),s.quadraticCurveTo(260,415,255,435),s.lineTo(298,435),s.quadraticCurveTo(300,412,282,405),s.lineTo(250,398),s.lineTo(235,435),s.lineTo(176,435),s.quadraticCurveTo(170,405,192,398),s.closePath(),s.fill(),s.stroke(),Cn(s,224,178,56,e,"laugh",{facingRight:!1,holly:o,partyHat:l}),s.fillStyle=e.brown,s.beginPath(),s.moveTo(198,250),s.quadraticCurveTo(150,185,128,125),s.quadraticCurveTo(124,96,152,102),s.quadraticCurveTo(168,130,205,205),s.closePath(),s.fill(),s.stroke(),s.beginPath(),s.moveTo(235,245),s.quadraticCurveTo(252,175,258,118),s.quadraticCurveTo(262,92,286,102),s.quadraticCurveTo(286,145,258,245),s.closePath(),s.fill(),s.stroke(),s.fillStyle=g.pandaCream,s.beginPath(),s.arc(146,114,5,0,Math.PI*2),s.arc(272,114,5,0,Math.PI*2),s.fill(),h&&(s.fillStyle=r,s.strokeStyle=g.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(184,228,86,20,9),s.fill(),s.stroke());else if(n==="stretch")ln(s,[{x:145,y:318},{x:112,y:215},{x:245,y:120}],48,36,e,44),s.beginPath(),s.moveTo(118,358),s.quadraticCurveTo(110,255,205,270),s.quadraticCurveTo(275,285,310,352),s.lineTo(310,415),s.lineTo(118,415),s.closePath(),Je(s,110,255,210,170,e.orange,{alpha:.98,seed:28,variationHex:e.orangeLight}),s.strokeStyle=g.ink,s.lineWidth=3.6,s.stroke(),s.fillStyle=e.brown,s.beginPath(),s.moveTo(118,365),s.quadraticCurveTo(185,388,285,392),s.lineTo(378,385),s.quadraticCurveTo(405,384,405,405),s.quadraticCurveTo(400,424,365,424),s.lineTo(132,424),s.quadraticCurveTo(106,422,118,365),s.closePath(),s.fill(),s.stroke(),s.beginPath(),s.moveTo(312,390),s.quadraticCurveTo(368,352,384,326),s.quadraticCurveTo(402,322,402,344),s.quadraticCurveTo(382,378,336,408),s.closePath(),s.fill(),s.stroke(),Cn(s,318,316,56,e,"laugh",{facingRight:!0,holly:o,showScarf:h,scarfColor:r,partyHat:l});else if(n==="sitBack")ln(s,[{x:235,y:372},{x:118,y:392},{x:96,y:278}],48,30,e,23),Dt(s,272,336,98,86,{points:18,wobble:.06,seed:23}),Je(s,165,240,215,190,e.orange,{alpha:.98,seed:23,variationHex:e.orangeLight}),s.strokeStyle=g.ink,s.lineWidth=3.6,s.stroke(),s.save(),s.translate(274,216),s.beginPath(),s.moveTo(-48,-14),s.lineTo(-56,-78),s.lineTo(-14,-44),s.closePath(),s.fillStyle=e.orange,s.fill(),s.stroke(),s.beginPath(),s.moveTo(46,-14),s.lineTo(54,-76),s.lineTo(14,-44),s.closePath(),s.fill(),s.stroke(),Dt(s,0,0,62,54,{points:16,wobble:.05,seed:77}),Je(s,-68,-60,136,120,e.orange,{alpha:.98,seed:77,variationHex:e.orangeLight}),s.strokeStyle=g.ink,s.lineWidth=3.6,s.stroke(),s.restore(),h&&(s.fillStyle=r,s.strokeStyle=g.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(222,258,104,24,12),s.fill(),s.stroke(),s.beginPath(),s.roundRect(284,276,22,56,8),s.fill(),s.stroke());else if(n==="sleep")Dt(s,255,345,118,76,{points:20,wobble:.05,seed:91}),Je(s,130,265,250,165,e.orange,{alpha:.98,seed:91,variationHex:e.orangeLight}),s.strokeStyle=g.ink,s.lineWidth=3.6,s.stroke(),s.fillStyle=e.brown,s.beginPath(),s.ellipse(255,405,86,22,0,0,Math.PI),s.fill(),s.stroke(),ln(s,[{x:145,y:368},{x:240,y:425},{x:360,y:362}],42,32,e,93),Cn(s,304,314,52,e,"sleep",{facingRight:!0,holly:o,partyHat:l});else if(n==="cuddle"||n==="kiss"||n==="watchTV"||n==="eat"||n==="eatPizza"||n==="eatBurger"||n==="eatSushi"||n==="cooking"||n==="reading"||n==="gaming"||n==="drawing"||n==="music"||n==="tea"){if(ln(s,[{x:205,y:382},{x:96,y:392},{x:90,y:274}],46,32,e,52),Dt(s,250,326,86,94,{points:16,wobble:.05,seed:63}),Je(s,158,224,185,200,e.orange,{alpha:.98,seed:63,variationHex:e.orangeLight}),s.strokeStyle=g.ink,s.lineWidth=3.6,s.stroke(),s.fillStyle=e.brown,s.beginPath(),s.ellipse(282,355,44,62,.15,0,Math.PI*2),s.fill(),s.stroke(),s.beginPath(),s.ellipse(295,412,26,16,0,0,Math.PI*2),s.fill(),s.stroke(),s.beginPath(),s.ellipse(242,412,26,16,0,0,Math.PI*2),s.fill(),s.stroke(),n==="eat")s.fillStyle=g.grassGreen,s.strokeStyle=g.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(306,304,14,72,6),s.fill(),s.stroke(),s.fillStyle=g.grassLight,s.beginPath(),s.ellipse(324,314,16,7,-.4,0,Math.PI*2),s.fill(),s.stroke();else if(n==="eatPizza")s.save(),s.translate(332,336),s.rotate(-.22),s.fillStyle="#e5a95e",s.strokeStyle=g.ink,s.lineWidth=2.6,s.beginPath(),s.moveTo(-28,-24),s.lineTo(28,-24),s.lineTo(0,32),s.closePath(),s.fill(),s.stroke(),s.fillStyle="#d95742",s.beginPath(),s.moveTo(-20,-14),s.lineTo(20,-14),s.lineTo(0,24),s.closePath(),s.fill(),s.fillStyle="#faf0d6",s.beginPath(),s.arc(-6,-6,6,0,Math.PI*2),s.arc(8,-2,5.5,0,Math.PI*2),s.arc(0,8,5,0,Math.PI*2),s.fill(),s.fillStyle=g.grassGreen,s.beginPath(),s.ellipse(2,-10,6,3.5,.3,0,Math.PI*2),s.fill(),s.restore();else if(n==="eatBurger")s.save(),s.translate(334,336),s.fillStyle="#dfaa68",s.strokeStyle=g.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(-26,4,52,13,6),s.fill(),s.stroke(),s.fillStyle="#6b3e28",s.fillRect(-26,-5,52,10),s.strokeRect(-26,-5,52,10),s.fillStyle="#89ad65",s.fillRect(-28,-10,56,6),s.fillStyle="#e5b16c",s.beginPath(),s.arc(0,-9,26,Math.PI,0),s.closePath(),s.fill(),s.stroke(),s.restore();else if(n==="eatSushi")s.save(),s.translate(334,338),s.fillStyle=g.paperLight,s.strokeStyle=g.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(-22,0,44,18,8),s.fill(),s.stroke(),s.fillStyle="#eb7a54",s.beginPath(),s.roundRect(-24,-10,48,13,6),s.fill(),s.stroke(),s.fillStyle="#2d2b28",s.fillRect(-5,-10,10,28),s.restore();else if(n==="cooking")s.save(),s.translate(332,342),s.fillStyle="#c85a48",s.strokeStyle=g.ink,s.lineWidth=2.6,s.beginPath(),s.arc(0,0,28,0,Math.PI),s.closePath(),s.fill(),s.stroke(),s.strokeStyle=g.woodWarm,s.lineWidth=6,s.beginPath(),s.moveTo(4,-2),s.lineTo(22,-32),s.stroke(),s.strokeStyle=g.ink,s.lineWidth=2,s.stroke(),s.restore();else if(n==="reading"){s.save(),s.translate(332,336),s.rotate(-.18),s.fillStyle="#c45b43",s.strokeStyle=g.ink,s.lineWidth=2.8,s.beginPath(),s.roundRect(-42,-26,84,52,6),s.fill(),s.stroke(),s.fillStyle=g.paperLight,s.beginPath(),s.roundRect(-36,-22,34,42,3),s.roundRect(2,-22,34,42,3),s.fill(),s.stroke(),s.lineWidth=1.6,s.strokeStyle=g.inkSoft;for(let f=0;f<3;f++)s.beginPath(),s.moveTo(-29,-11+f*10),s.lineTo(-9,-11+f*10),s.moveTo(9,-11+f*10),s.lineTo(29,-11+f*10),s.stroke();s.restore()}else n==="gaming"?(s.save(),s.translate(332,338),s.rotate(-.14),s.fillStyle="#7b8f9e",s.strokeStyle=g.ink,s.lineWidth=2.8,s.beginPath(),s.roundRect(-34,-26,68,52,12),s.fill(),s.stroke(),s.fillStyle="#cfe2b8",s.beginPath(),s.roundRect(-24,-18,48,26,5),s.fill(),s.stroke(),s.strokeStyle=g.ink,s.lineWidth=3,s.beginPath(),s.moveTo(-18,16),s.lineTo(-8,16),s.moveTo(-13,11),s.lineTo(-13,21),s.stroke(),s.fillStyle=g.xmasRed,s.beginPath(),s.arc(16,15,3.8,0,Math.PI*2),s.arc(8,19,3.8,0,Math.PI*2),s.fill(),s.restore()):n==="drawing"&&(s.save(),s.translate(332,336),s.rotate(-.12),s.fillStyle=g.paperLight,s.strokeStyle=g.ink,s.lineWidth=2.8,s.beginPath(),s.roundRect(-36,-28,72,56,6),s.fill(),s.stroke(),s.fillStyle=De(g.pandaOrange,.55),s.beginPath(),s.arc(-6,-2,11,0,Math.PI*2),s.fill(),s.save(),s.translate(22,-16),s.rotate(.6),s.fillStyle=g.starYellow,s.strokeStyle=g.ink,s.lineWidth=2.2,s.beginPath(),s.roundRect(-5,-26,10,44,3),s.fill(),s.stroke(),s.fillStyle=g.paperLight,s.beginPath(),s.moveTo(-5,18),s.lineTo(5,18),s.lineTo(0,28),s.closePath(),s.fill(),s.stroke(),s.restore(),s.restore());const c=n==="kiss"?"kiss":n==="cuddle"||n==="music"||n==="tea"?"cuddle":n==="watchTV"||n==="reading"||n==="gaming"||n==="drawing"?"open":"happy",u=n==="kiss"?286:268,d=n==="kiss"?228:222;Cn(s,u,d,58,e,c,{facingRight:!0,holly:o,showScarf:h,scarfColor:r,partyHat:l}),n==="music"&&(s.save(),s.strokeStyle=g.ink,s.lineWidth=7,s.beginPath(),s.arc(u,d-8,56,Math.PI*1.08,Math.PI*1.92),s.stroke(),s.strokeStyle=g.flowerBlue,s.lineWidth=4,s.stroke(),s.fillStyle=g.xmasRed,s.strokeStyle=g.ink,s.lineWidth=2.6,s.beginPath(),s.ellipse(u-48,d+2,14,22,.15,0,Math.PI*2),s.fill(),s.stroke(),s.beginPath(),s.ellipse(u+52,d+4,14,22,-.15,0,Math.PI*2),s.fill(),s.stroke(),s.restore()),n==="tea"&&(s.save(),s.translate(332,338),s.fillStyle=g.xmasCream,s.strokeStyle=g.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(-20,-18,40,36,8),s.fill(),s.stroke(),s.fillStyle="#c48358",s.beginPath(),s.ellipse(0,-16,17,6,0,0,Math.PI*2),s.fill(),s.stroke(),s.beginPath(),s.arc(20,0,8,-Math.PI/2,Math.PI/2),s.stroke(),s.restore())}else{const c=n==="walk"?14:0;ln(s,[{x:175,y:318},{x:76,y:300},{x:88,y:172}],48,34,e,14),s.fillStyle=e.brown,s.strokeStyle=g.ink,s.lineWidth=3.6;const u=[{x:185-c,y:355},{x:225+c,y:358},{x:288-c,y:355},{x:326+c,y:358}];for(const d of u)s.beginPath(),s.roundRect(d.x-16,d.y-10,32,76,14),s.fill(),s.stroke();Dt(s,258,315,108,66,{points:18,wobble:.05,seed:12}),Je(s,142,240,232,150,e.orange,{alpha:.98,seed:12,variationHex:e.orangeLight}),s.strokeStyle=g.ink,s.lineWidth=3.6,s.stroke(),s.fillStyle=e.brown,s.beginPath(),s.ellipse(258,362,86,22,0,0,Math.PI),s.fill(),Cn(s,336,236,58,e,"open",{facingRight:!0,holly:o,showScarf:h,scarfColor:r,partyHat:l})}return a}class uo{constructor(e){this.id=e.id,this.name=e.name,this.gender=e.gender||"♀",this.personality=e.personality||null,this.needs=e.needs||{energy:80,hunger:75,affection:80,fun:75,comfort:80},this.currentActivityLabel="",this.colors=e.colors,this.scarfColor=e.scarfColor||g.xmasRed,this.holly=!!e.holly,this.showScarf=!!e.showScarf,this.partyHat=!!e.partyHat,this.scale=e.scale||1,this.group=new zi,this.group.userData.pandaId=this.id,this.group.userData.interactableType="panda";const t=document.createElement("canvas");t.width=160,t.height=48;const i=t.getContext("2d"),a=i.createRadialGradient(80,24,6,80,24,72);a.addColorStop(0,"rgba(38, 27, 21, 0.24)"),a.addColorStop(1,"rgba(38, 27, 21, 0)"),i.fillStyle=a,i.fillRect(0,0,160,48),this.shadowMesh=new gt(new Ot(2*this.scale,.56*this.scale),new jt({map:vn(t),transparent:!0,depthWrite:!1})),this.shadowMesh.position.set(0,-.82*this.scale,-.05),this.group.add(this.shadowMesh),this._poseTextures=new Map,this.currentPose="stand",this.facingRight=!0,this.bounceTimer=0,this.phaseOffset=Math.random()*Math.PI*2,this.walkFrameTimer=0;const s=this._getPoseTexture("stand");this.spriteMesh=new gt(new Ot(2.5*this.scale,2.5*this.scale),new jt({map:s,transparent:!0,depthWrite:!1})),this.spriteMesh.userData.pandaId=this.id,this.spriteMesh.userData.interactableType="panda",this.group.add(this.spriteMesh),this.x=e.x||0,this.y=e.y||-1.5,this.z=e.z||2,this.targetX=this.x,this.targetY=this.y,this.speed=e.speed||1.6,this.group.position.set(this.x,this.y,this.z)}_getPoseTexture(e){const t=`${e}_${this.showScarf?1:0}_${this.holly?1:0}_${this.partyHat?1:0}`;if(!this._poseTextures.has(t)){const i=gp(e,this.colors,{scarfColor:this.scarfColor,holly:this.holly,showScarf:this.showScarf,partyHat:this.partyHat});this._poseTextures.set(t,vn(i))}return this._poseTextures.get(t)}setAccessory(e={}){e.showScarf!==void 0&&(this.showScarf=e.showScarf),e.holly!==void 0&&(this.holly=e.holly),e.partyHat!==void 0&&(this.partyHat=e.partyHat),this.spriteMesh.material.map=this._getPoseTexture(this.currentPose),this.spriteMesh.material.needsUpdate=!0}setPose(e){this.currentPose!==e&&(this.currentPose=e,this.spriteMesh.material.map=this._getPoseTexture(e),this.spriteMesh.material.needsUpdate=!0)}setFacing(e){this.facingRight=e}triggerBounce(e=1){this.bounceTimer=.55*e}getHitTarget(){return this.spriteMesh}setPosition(e,t,i=this.z){this.x=e,this.y=t,this.z=i,this.targetX=e,this.targetY=t,this.group.position.set(e,t,i)}moveTo(e,t){this.targetX=e,this.targetY=t}update(e,t){var d,f,_,v;const i=this.targetX-this.x,a=this.targetY-this.y,s=Math.hypot(i,a),r=s>.08;if(r){const m=((d=this.needs)==null?void 0:d.energy)??75,p=((f=this.needs)==null?void 0:f.fun)??75,b=m<35?.68:p>76?1.22:1,A=Math.min(1,Math.max(.38,s/1.15)),T=Math.min(s,this.speed*b*A*e);this.x+=i/s*T,this.y+=a/s*T,this.facingRight=i>=0,this.walkFrameTimer+=e*(7*b),this.setPose(Math.sin(this.walkFrameTimer)>0?"walk":"stand")}const o=t+this.phaseOffset;let h=this.facingRight?1:-1,l=1,c=0,u=0;if(this.currentPose==="sleep")l=1+Math.sin(o*1.4)*.032,h*=1+Math.sin(o*1.4+Math.PI)*.02;else if(this.currentPose==="armsUp")c=Math.abs(Math.sin(o*4.5))*.14,u=Math.sin(o*3.8)*.06;else if(this.currentPose==="stretch")u=Math.sin(o*2.4)*.04,l=1+Math.sin(o*2.2)*.03;else if(this.currentPose==="cuddle"||this.currentPose==="kiss")u=Math.sin(o*2.1)*.035,c=Math.sin(o*2.1)*.03;else if(r){const m=(((_=this.needs)==null?void 0:_.energy)??75)<35?.06:(((v=this.needs)==null?void 0:v.fun)??75)>76?.16:.12;c=Math.abs(Math.sin(this.walkFrameTimer))*m,u=Math.sin(this.walkFrameTimer)*(m>.13?.055:.035)}else l=1+Math.sin(o*2.3)*.022,h*=1-Math.sin(o*2.3)*.012;if(this.bounceTimer>0){this.bounceTimer=Math.max(0,this.bounceTimer-e);const m=this.bounceTimer/.55;c+=Math.sin(m*Math.PI)*.38,l*=1+Math.sin(m*Math.PI*2)*.09}this.spriteMesh.scale.set(h,l,1),this.spriteMesh.position.y=c,this.spriteMesh.rotation.z=u,this.group.position.set(this.x,this.y,this.z),this.group.position.z=this.z-this.y*.05}}const fo={stella:{id:"stella",name:"Stella",gender:"♀",traitsLabel:"Dolce · Ama leggere, il camino, stare vicino a Luna e i pisolini",decay:{energy:1.05,hunger:.72,affection:1.15,fun:.65,comfort:1.1},favorites:{reading:1.55,fireplaceWarm:1.85,cuddle:1.8,kiss:1.45,nap:1.65,gaming:.25,drawing:.55,watchMovie:1.25,snack:1.1,playStretchWave:.85,stargaze:1.2}},luna:{id:"luna",name:"Luna",gender:"♂",traitsLabel:"Creativo · Ama i videogiochi, leggere e disegnare",decay:{energy:.82,hunger:.85,affection:.85,fun:1.25,comfort:.75},favorites:{gaming:1.95,reading:1.6,drawing:1.85,playStretchWave:1.15,watchMovie:1.2,cuddle:1.2,kiss:1.2,fireplaceWarm:.9,nap:.85,snack:1.15,stargaze:1.35}}};function _p(n,e=!1,t="♀"){const i=t==="♀";return e?{label:i?"Addormentata":"Addormentato",icon:"💤"}:n.energy<28?{label:i?"Assonnata":"Assonnato",icon:"😴"}:n.hunger<30?{label:i?"Affamata":"Affamato",icon:"🍎"}:n.affection<32?{label:"Cerca coccole",icon:"🧡"}:n.fun<32?{label:i?"Un po’ annoiata":"Cerca giochi",icon:"🎮"}:n.affection>85&&n.comfort>78?{label:i?"Coccolosa":"Felicissimo",icon:"💕"}:n.fun>82?{label:i?"Ispirata":"Ispirato",icon:"✨"}:n.comfort>82?{label:i?"Rilassata":"Rilassato",icon:"☁️"}:{label:i?"Serena":"Sereno",icon:"😊"}}function vp(n){const e=document.createElement("canvas");e.width=96,e.height=96;const t=e.getContext("2d");if(t.lineJoin="round",t.lineCap="round",n==="heart")t.fillStyle="#e46a64",t.strokeStyle=g.ink,t.lineWidth=4,t.beginPath(),t.moveTo(48,76),t.bezierCurveTo(16,52,12,22,34,20),t.bezierCurveTo(44,19,48,30,48,30),t.bezierCurveTo(48,30,52,19,62,20),t.bezierCurveTo(84,22,80,52,48,76),t.closePath(),t.fill(),t.stroke();else if(n==="sparkle")t.fillStyle=g.starYellow,t.strokeStyle=g.ink,t.lineWidth=3.2,t.beginPath(),t.moveTo(48,14),t.quadraticCurveTo(52,44,82,48),t.quadraticCurveTo(52,52,48,82),t.quadraticCurveTo(44,52,14,48),t.quadraticCurveTo(44,44,48,14),t.closePath(),t.fill(),t.stroke();else if(n==="zzz")t.font='bold 54px "Caveat", cursive',t.fillStyle=g.inkSoft,t.textAlign="center",t.textBaseline="middle",t.fillText("z",48,52);else if(n==="snow")t.fillStyle="#fffcf5",t.strokeStyle="rgba(130, 145, 165, 0.35)",t.lineWidth=2,t.beginPath(),t.arc(48,48,18,0,Math.PI*2),t.fill(),t.stroke();else if(n==="petal")t.fillStyle="#f2a9b4",t.strokeStyle="rgba(92, 52, 56, 0.4)",t.lineWidth=2,t.beginPath(),t.ellipse(48,48,22,12,.4,0,Math.PI*2),t.fill(),t.stroke();else if(n==="leaf")t.fillStyle="#d46b2f",t.strokeStyle=g.ink,t.lineWidth=3,t.beginPath(),t.ellipse(48,48,22,13,-.5,0,Math.PI*2),t.fill(),t.stroke();else if(n==="firefly"){const i=t.createRadialGradient(48,48,4,48,48,40);i.addColorStop(0,"rgba(255, 236, 130, 0.95)"),i.addColorStop(.45,"rgba(245, 210, 90, 0.45)"),i.addColorStop(1,"rgba(245, 210, 90, 0)"),t.fillStyle=i,t.fillRect(0,0,96,96)}else n==="apple"?(t.fillStyle="#d95747",t.strokeStyle=g.ink,t.lineWidth=4,t.beginPath(),t.arc(48,54,24,0,Math.PI*2),t.fill(),t.stroke(),t.fillStyle=g.grassGreen,t.beginPath(),t.ellipse(58,26,13,7,-.5,0,Math.PI*2),t.fill(),t.stroke()):n==="note"?(t.font="bold 58px sans-serif",t.fillStyle=g.inkSoft,t.textAlign="center",t.textBaseline="middle",t.fillText("♪",48,50)):n==="book"?(t.font="48px sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText("📖",48,50)):n==="gamepad"?(t.font="48px sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText("🎮",48,50)):n==="pencil"?(t.font="48px sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText("✏️",48,50)):n==="star"?Ye(t,48,48,30,{fill:g.starYellow,stroke:g.ink,lineWidth:3.4,seed:23}):n==="moon"&&Rt(t,48,48,28,{fill:g.moonYellow,stroke:g.ink,lineWidth:3.4,angle:-.45});return e}class yp{constructor(e){this.parent=e,this.group=new zi,this.group.position.z=12,this.parent.add(this.group),this._textures=new Map,this._active=[],this._ambient=[]}_getTex(e){return this._textures.has(e)||this._textures.set(e,vn(vp(e))),this._textures.get(e)}_getBubbleTex(e){const t=`bubble_${e}`;if(!this._textures.has(t)){const i=document.createElement("canvas");i.width=128,i.height=128;const a=i.getContext("2d");a.lineJoin="round",a.lineCap="round",a.fillStyle=g.paperLight,a.strokeStyle=g.ink,a.lineWidth=3.2,a.beginPath(),a.arc(46,108,6,0,Math.PI*2),a.fill(),a.stroke(),a.beginPath(),a.arc(56,94,9,0,Math.PI*2),a.fill(),a.stroke(),a.beginPath(),a.roundRect(22,18,84,66,30),a.fill(),a.stroke(),a.font="40px sans-serif",a.textAlign="center",a.textBaseline="middle",a.fillText(e,64,52),this._textures.set(t,vn(i))}return this._textures.get(t)}spawnThoughtBubble(e,t,i,a=3,s=.85){const r=new jt({map:this._getBubbleTex(e),transparent:!0,opacity:1,depthWrite:!1}),o=new gt(new Ot(s,s),r);o.position.set(t,i,.3),this.group.add(o),this._active.push({mesh:o,vx:0,vy:.14,age:0,life:a,wobble:Math.random()*Math.PI*2})}spawnEmote(e,t,i,a={}){const{count:s=1,scale:r=.55,vx:o=0,vy:h=.9,life:l=1.6}=a;for(let c=0;c<s;c++){const u=new jt({map:this._getTex(e),transparent:!0,opacity:1,depthWrite:!1}),d=new gt(new Ot(r,r),u),f=s>1?(Math.random()-.5)*1.1:0,_=s>1?Math.random()*.45:0;d.position.set(t+f,i+_,Math.random()*.2),this.group.add(d),this._active.push({mesh:d,vx:o+(Math.random()-.5)*.45,vy:h+Math.random()*.35,age:0,life:l*(.85+Math.random()*.3),wobble:Math.random()*Math.PI*2})}}configureAmbient(e,t,i={width:18,height:10}){for(const s of this._ambient)this.group.remove(s.mesh),s.mesh.geometry.dispose(),s.mesh.material.dispose();if(this._ambient=[],!e||t<=0)return;const a=this._getTex(e);for(let s=0;s<t;s++){const r=e==="snow"?.16+Math.random()*.16:.26+Math.random()*.18,o=new jt({map:a,transparent:!0,opacity:e==="firefly"?.75:.85,depthWrite:!1}),h=new gt(new Ot(r,r),o);h.position.set((Math.random()-.5)*i.width,(Math.random()-.5)*i.height,-1),this.group.add(h),this._ambient.push({mesh:h,type:e,speedY:e==="firefly"?0:-(.55+Math.random()*.65),speedX:e==="firefly"?(Math.random()-.5)*.35:(Math.random()-.5)*.45,phase:Math.random()*Math.PI*2,bounds:i})}}update(e,t){for(let i=this._active.length-1;i>=0;i--){const a=this._active[i];if(a.age+=e,a.age>=a.life){this.group.remove(a.mesh),a.mesh.geometry.dispose(),a.mesh.material.dispose(),this._active.splice(i,1);continue}const s=a.age/a.life;a.mesh.position.x+=(a.vx+Math.sin(t*3.5+a.wobble)*.25)*e,a.mesh.position.y+=a.vy*e,a.mesh.material.opacity=s<.7?1:(1-s)/.3;const r=s<.18?.5+s/.18*.6:1.05;a.mesh.scale.setScalar(r)}for(const i of this._ambient)i.type==="firefly"?(i.mesh.position.x+=Math.sin(t*.9+i.phase)*.22*e,i.mesh.position.y+=Math.cos(t*.75+i.phase)*.16*e,i.mesh.material.opacity=.25+.65*Math.abs(Math.sin(t*1.8+i.phase))):(i.mesh.position.x+=(i.speedX+Math.sin(t*1.4+i.phase)*.35)*e,i.mesh.position.y+=i.speedY*e,i.mesh.rotation.z+=Math.sin(t+i.phase)*e*.6,i.mesh.position.y<-i.bounds.height*.55&&(i.mesh.position.y=i.bounds.height*.55,i.mesh.position.x=(Math.random()-.5)*i.bounds.width))}}class Sp{constructor({pandas:e,registry:t,bus:i,effects:a,audio:s,timeSystem:r,memory:o,episodic:h}){this.pandas=e,this.registry=t,this.bus=i,this.effects=a,this.audio=s,this.timeSystem=r,this.memory=o,this.episodic=h,this.scene=null,this.season=null,this.currentActivity=null,this.activitySpec=null,this.timer=0,this.emoteTimer=0,this.arrived=!1,this.yawnTimer=14,this.initiativeTimer=42,this.thoughtTimer=14,this.glanceTimer=10,this.danceTimer=0,this.danceBeat=0,this.cursorWorld=null,this.relationshipState="cozy",this.relationshipTimer=68,this.goalChain=null,this.goalCooldown=125,this.chaseState=null,this.subState=null,this.saveTimer=0,this.uiEmitTimer=0,this.soloStates=new Map,this._syncMoods()}attachScene(e,t){if(this.scene=e,this.season=t,this.soloStates.clear(),this.episodic&&(this.episodic.remember("visitRoom",`In ${e.id}`,{room:e.id}),["pizzeria","burgeria","sushi"].includes(e.id))){const a=e.id==="pizzeria"?"Cena in Pizzeria 🍕":e.id==="burgeria"?"Cena in Hamburgeria 🍔":"Cena al Sushi 🍣";this.episodic.remember("dinner",a,{venue:e.id})}const i=Math.round((this.timeSystem.hour%24+24)%24*60)%1440;if(Math.floor(i/60)===11&&i%60===11){this.startSpecial1111Kiss(!0),this._emitStatus();return}if(this.chaseState){this.currentActivity={id:"chase-bite",label:"Stella vuole mordere Luna! 🦷"},this.bus.emit("activity:changed",{id:"chase-bite",label:this.currentActivity.label}),this.pandas[0].speed=3.1,this.pandas[1].speed=2.65,this._emitStatus();return}e.id==="bedroom"?this.startActivity("nap",!0):e.id==="anniversary"?this.startActivity("kiss",!0):e.id==="city"?this.startActivity(e._showTimer>0?"watchFireworks":"cityWalk",!0):e.id==="pizzeria"?this.startActivity("dinnerPizza",!0):e.id==="burgeria"?this.startActivity("dinnerBurger",!0):e.id==="sushi"?this.startActivity("dinnerSushi",!0):e.id==="kitchen"?this.startActivity("cookTogether",!0):e.id==="onsen"||e.id==="veranda"?this.startActivity("cuddle",!0):t.id==="december-christmas"&&e.id==="christmas-house"?this.startSoloSplit(!0):this.timeSystem.getDaylight()<.3?this.startActivity("stargaze",!0):this.startActivity("playStretchWave",!0),this._emitStatus()}startSoloSplit(e=!1){if(!this.scene)return;const t=this.pandas[0],i=this.pandas[1],a=this._pickSoloActivity(t),s=this._pickSoloActivity(i);this._assignSolo(t,a,e),this._assignSolo(i,s,e),this.currentActivity={id:"solo",label:`${t.name}: ${a.label} · ${i.name}: ${s.label}`},this.activitySpec=null,this.timer=22+Math.random()*14,this.bus.emit("activity:changed",{id:"solo",label:this.currentActivity.label})}_assignSolo(e,t,i=!1){const a=this._getSoloSpotFor(e,t.id);e.moveTo(a.x,a.y),e.currentActivityLabel=t.label,this.soloStates.set(e.id,{activity:t,arrived:i,emoteTimer:1.8+Math.random()*1.5,facing:a.facing??!0}),i&&(e.setPosition(a.x,a.y,e.z),e.setPose(t.pose||"cuddle"),e.setFacing(a.facing??!0)),t.statKey&&this.memory.incrementStat(t.statKey,1),this.episodic&&t.id==="listenMusic"?this.episodic.remember("music",`${e.name} ascolta la musica 🎧`):this.episodic&&t.id==="reading"?this.episodic.remember("reading",`${e.name} legge un libro 📖`):this.episodic&&t.id==="gaming"&&this.episodic.remember("gaming",`${e.name} gioca ai videogiochi 🎮`)}_getSoloSpotFor(e,t){const i=this.scene;return i.id==="christmas-house"?e.id==="stella"?t==="reading"?{x:-.78,y:-.72,facing:!0}:t==="fireplaceWarm"||t==="nap"?{x:-2,y:-1.92,facing:!1}:{x:-.72,y:-.72,facing:!0}:t==="gaming"?{x:.42,y:-.72,facing:!0}:t==="drawing"?{x:.55,y:-2.18,facing:!1}:{x:.45,y:-.72,facing:!1}:i.id==="bedroom"?e.id==="stella"?{...i.getAnchor("bedLeft"),facing:!0}:{...i.getAnchor("bedRight"),facing:!1}:e.id==="stella"?{...i.getAnchor("centerLeft"),facing:!0}:{...i.getAnchor("centerRight"),facing:!1}}_pickSoloActivity(e){var o;const t=e.personality,i=e.needs,a=this.registry.listActivities().filter(h=>h.solo&&h.sceneTypes.includes(this.scene.id));if(a.length===0)return{id:"reading",label:"Legge un libro",pose:"reading",emote:"book",emoteEvery:4.5,effectDelta:{fun:10,comfort:12}};let s=a[0],r=-1/0;for(const h of a){let c=(((o=t==null?void 0:t.favorites)==null?void 0:o[h.id])??1)*22+Math.random()*14;h.id==="gaming"&&i.fun<70&&(c+=(100-i.fun)*.55),h.id==="drawing"&&i.fun<80&&(c+=(100-i.fun)*.42),h.id==="reading"&&i.comfort<85&&(c+=(100-i.comfort)*.35),e.id==="stella"&&h.id==="gaming"&&(c-=35),e.id==="stella"&&i.energy<40&&h.id==="reading"&&(c+=10),c>r&&(r=c,s=h)}return s}startSpecial1111Kiss(e=!1){if(!this.scene)return;this.soloStates.clear(),this.chaseState=null,this.subState=null;const t=this.scene.id==="christmas-house"?this.scene.getAnchor("sofaLeft"):this.scene.id==="bedroom"?this.scene.getAnchor("bedLeft"):this.scene.getAnchor("centerLeft"),i=this.scene.id==="christmas-house"?this.scene.getAnchor("sofaRight"):this.scene.id==="bedroom"?this.scene.getAnchor("bedRight"):this.scene.getAnchor("centerRight"),a=(t.x+i.x)/2;this.pandas[0].moveTo(a-.5,t.y),this.pandas[1].moveTo(a+.5,i.y),e&&(this.pandas[0].setPosition(a-.5,t.y,this.pandas[0].z),this.pandas[1].setPosition(a+.5,i.y,this.pandas[1].z),this.pandas[0].setPose("kiss"),this.pandas[1].setPose("kiss"),this.pandas[0].setFacing(!0),this.pandas[1].setFacing(!1)),this.pandas.forEach(s=>{s.triggerBounce(.6),s.currentActivityLabel="Si danno un bacino speciale"}),this.currentActivity={id:"special1111",label:"Si danno un bacino speciale ✨"},this.activitySpec={poses:["kiss","kiss"],facing:[!0,!1],emote:["heart","star","moon"],emoteEvery:1.5},this.timer=65,this.emoteTimer=.2,this.arrived=e,this.memory.incrementStat("kisses",1),this.memory.addBond(3),this._boostNeeds({affection:25,comfort:16}),this.bus.emit("activity:changed",{id:"special1111",label:this.currentActivity.label}),this._emitStatus()}endSpecial1111AndPickNext(){var t;if(((t=this.currentActivity)==null?void 0:t.id)!=="special1111")return;const e=this._pickNextBehavior();e.type==="solo"?this.startSoloSplit(!1):this.startActivity(e.id,!1)}startPlayfulChase(){var i;if(!this.scene||this.scene.id==="onsen"||this.scene.id==="city"||((i=this.currentActivity)==null?void 0:i.id)==="special1111")return;const e=this.pandas[0],t=this.pandas[1];this.soloStates.clear(),this.chaseState={remaining:16+Math.random()*6,dodgeTimer:.4,roomTimer:5.5,bitten:!1},e.speed=3.1,t.speed=2.65,e.currentActivityLabel="Insegue Luna per morderlo! 🦷",t.currentActivityLabel="Scappa da Stella! 💨",this.currentActivity={id:"chase-bite",label:"Stella vuole mordere Luna! 🦷"},this.effects.spawnThoughtBubble("🦷",e.x,e.y+1.25,2.8,.85),this.effects.spawnThoughtBubble("😱",t.x,t.y+1.25,2.6,.85),this.audio.playBell(),this.bus.emit("activity:changed",{id:"chase-bite",label:this.currentActivity.label}),this.bus.emit("toast","Stella vuole mordere Luna! 🦷"),this._emitStatus()}_endPlayfulChase(e=!1){if(this.chaseState=null,this.pandas[0].speed=1.6,this.pandas[1].speed=1.6,e)this.episodic&&this.episodic.remember("bite","Stella ha morso Luna! 🦷"),this._startMakeUpSequence();else{const t=this._pickNextBehavior();t.type==="solo"?this.startSoloSplit(!1):this.startActivity(t.id,!1)}}_startMakeUpSequence(){const e=this.pandas[0],t=this.pandas[1];this.soloStates.clear(),this.subState={kind:"makeup",phase:"pout",timer:5.5},t.setFacing(!0),t.moveTo(Math.min(this.scene.bounds.maxX-.5,e.x+1.45),t.y),t.setPose("stand"),t.currentActivityLabel="Fa un po’ il broncio… 😤",e.currentActivityLabel="Guarda Luna dispiaciuta…",this.currentActivity={id:"makeup-pout",label:"Luna fa un po’ il broncio… 😤"},this.effects.spawnThoughtBubble("😤",t.x,t.y+1.25,3,.85),this.bus.emit("activity:changed",{id:"makeup-pout",label:this.currentActivity.label}),this._emitStatus()}triggerInitiative(){var r;if(!this.scene||this.scene.id==="bedroom"||((r=this.currentActivity)==null?void 0:r.id)==="special1111")return;const e=this.pandas[0],t=this.pandas[1],i=["christmas-house","kitchen","orchard-garden","outdoor"].includes(this.scene.id),a=this.relationshipState==="playful"?.55:this.relationshipState==="cozy"?.16:.22;if(i&&Math.random()<a){this.startPlayfulChase();return}if((this.scene.id==="christmas-house"||this.scene.id==="outdoor"||this.scene.id==="orchard-garden")&&Math.random()<.5){this.soloStates.clear(),this.currentActivity={id:"initiative-draw",label:"Luna mostra un disegno a Stella ✏️"},this.activitySpec={poses:["cuddle","drawing"],facing:[!0,!1],emote:"heart",emoteEvery:2.6};const o=(e.x+t.x)/2,h=(e.y+t.y)/2;t.moveTo(o+.58,h),e.moveTo(o-.58,h),this.effects.spawnThoughtBubble("✏️",t.x,t.y+1.25,3),setTimeout(()=>{this.effects.spawnThoughtBubble("❤️",e.x,e.y+1.25,2.8),e.triggerBounce(.6),this.audio.playPet()},1300),this.timer=7.5,this.arrived=!1,this._boostNeeds({fun:10,affection:12}),this.memory.addBond(1),this.episodic&&this.episodic.remember("showedDrawing","Luna ha mostrato un disegno ✏️")}else this.soloStates.clear(),this.currentActivity={id:"initiative-cuddle",label:"Stella si appoggia dolce a Luna 🧡"},this.activitySpec={poses:["cuddle","cuddle"],facing:[!0,!1],emote:"heart",emoteEvery:2.4},t.moveTo(t.x,t.y),e.moveTo(t.x-.54,t.y),this.effects.spawnThoughtBubble("🧡",e.x,e.y+1.25,3),setTimeout(()=>{this.effects.spawnThoughtBubble("💕",t.x,t.y+1.25,2.8),this.audio.playPet()},1200),this.timer=8,this.arrived=!1,this._boostNeeds({affection:16,comfort:12}),this.memory.addBond(1);this.bus.emit("activity:changed",{id:this.currentActivity.id,label:this.currentActivity.label}),this._emitStatus()}_emitThoughtBubbleForNeed(){if(!this.scene||this.scene.id==="bedroom")return;const e=this.scene.id,t=this.pandas[Math.random()<.5?0:1];let i=null;e==="onsen"?i=Math.random()<.5?"♨️":"🧡":e==="city"?i=Math.random()<.5?"🎆":"🌙":e==="pizzeria"?i="🍕":e==="burgeria"?i="🍔":e==="sushi"?i="🍣":e==="kitchen"?i=Math.random()<.5?"☕":"🥧":t.needs.hunger<45?i="🍎":t.needs.energy<40?i="😴":t.needs.affection<50?i="🧡":t.id==="luna"&&t.needs.fun<60&&(e==="christmas-house"||e==="outdoor"||e==="orchard-garden")?i=Math.random()<.5?"🎮":"✏️":t.id==="stella"&&e==="christmas-house"?i=Math.random()<.5?"📖":"🔥":i="✨",i&&this.effects.spawnThoughtBubble(i,t.x,t.y+1.28,3,.8)}startActivity(e,t=!1){if(!this.scene)return;const i=this.registry.getActivity(e);if(!i||i.solo)return;this.soloStates.clear(),this.currentActivity=i,this.activitySpec=i.setup({pandas:this.pandas,scene:this.scene,season:this.season});const[a,s]=i.duration||[16,26];if(this.timer=Math.max(16,a)+Math.random()*Math.max(6,s-a),this.emoteTimer=1.2,this.arrived=!1,this.pandas.forEach(r=>{r.currentActivityLabel=i.label}),t&&(this.pandas.forEach((r,o)=>{var h,l;r.setPosition(r.targetX,r.targetY,r.z),(h=this.activitySpec.poses)!=null&&h[o]&&r.setPose(this.activitySpec.poses[o]),((l=this.activitySpec.facing)==null?void 0:l[o])!==void 0&&r.setFacing(this.activitySpec.facing[o])}),this.arrived=!0),e==="kiss")this.memory.incrementStat("kisses",1),this.memory.addBond(2),this._boostNeeds({affection:18,comfort:10}),this.episodic&&this.episodic.remember("kiss","Un dolce bacino 💋");else if(e==="cuddle"||e==="groomEachOther")this.memory.addBond(1),this._boostNeeds({affection:14,comfort:14});else if(e==="danceTogether")this.danceTimer=.2,this.danceBeat=0,this.memory.addBond(2),this._boostNeeds({fun:26,affection:14,energy:-8}),this.episodic&&this.episodic.remember("dance","Hanno ballato insieme 💃🕺"),this.audio.playSparkle();else if(e==="teaTime")this._boostNeeds({comfort:22,affection:10,hunger:8}),this.episodic&&this.episodic.remember("tea","Tisana calda insieme ☕");else if(e==="cookTogether")this._boostNeeds({hunger:18,fun:16,affection:10}),this.episodic&&this.episodic.remember("cook","Hanno cucinato insieme 👩‍🍳");else if(e==="snack")this._boostNeeds({hunger:26,comfort:6}),this.episodic&&this.episodic.remember("snack","Spuntino insieme 🍎");else if(e==="dinnerPizza"||e==="dinnerBurger"||e==="dinnerSushi"){if(this._boostNeeds({hunger:42,comfort:12,affection:8}),this.memory.addBond(1),this.episodic){const r=e==="dinnerPizza"?"pizzeria":e==="dinnerBurger"?"burgeria":"sushi";this.episodic.remember("dinner",i.label,{venue:r})}}else e==="nap"?this._boostNeeds({energy:12,comfort:10}):e==="playStretchWave"&&(this._boostNeeds({fun:20,affection:8,energy:-6}),this.episodic&&this.episodic.remember("play","Hanno giocato felici ✨"));this.bus.emit("activity:changed",{id:i.id,label:i.label}),this._emitStatus()}_boostNeeds(e,t=null){const i=t?[t]:this.pandas;for(const a of i)for(const[s,r]of Object.entries(e))a.needs[s]!==void 0&&(a.needs[s]=Math.max(5,Math.min(100,a.needs[s]+r)))}_pickNextBehavior(){var f;if(!this.scene||!this.season)return{type:"duo",id:"cuddle"};if(this.scene.id==="bedroom")return{type:"duo",id:"nap"};const e=this.pandas[0],t=this.pandas[1],i=(e.needs.hunger+t.needs.hunger)/2,a=(e.needs.affection+t.needs.affection)/2,s=(e.needs.energy+t.needs.energy)/2,r=this.timeSystem.getPhase(),o=this.registry.listActivities().filter(_=>!_.solo&&_.sceneTypes.includes(this.scene.id)),h=_=>o.some(v=>v.id===_);if(i<34&&h("snack"))return{type:"duo",id:"snack"};if((s<26||r==="night"&&Math.random()<.45)&&h("nap"))return{type:"duo",id:"nap"};if(a<38&&(h("kiss")||h("cuddle")))return{type:"duo",id:Math.random()<.45&&h("kiss")?"kiss":"cuddle"};if(this.scene.id==="christmas-house"&&Math.random()<.48&&((f=this.currentActivity)==null?void 0:f.id)!=="solo")return{type:"solo"};if(o.length===0)return{type:"duo",id:"cuddle"};const l=this.season.activityWeights||{};let c=0;const u=o.map(_=>{var m,p,b,A,T;let v=l[_.id]??1;return v*=((((p=(m=e.personality)==null?void 0:m.favorites)==null?void 0:p[_.id])??1)+(((A=(b=t.personality)==null?void 0:b.favorites)==null?void 0:A[_.id])??1))/2,_.id===((T=this.currentActivity)==null?void 0:T.id)&&(v*=.25),r==="night"&&(_.id==="stargaze"||_.id==="cuddle"||_.id==="watchMovie")&&(v*=1.5),c+=v,{id:_.id,weight:v}});let d=Math.random()*c;for(const _ of u)if(d-=_.weight,d<=0)return{type:"duo",id:_.id};return{type:"duo",id:u[0].id}}triggerSnackAt(e,t){if(!this.scene)return;const i=this.scene.bounds,a=Math.max(i.minX,Math.min(i.maxX,e)),s=Math.max(i.minY,Math.min(i.maxY,t));this.effects.spawnEmote("apple",a,s+.25,{count:1,scale:.55,vy:-.25,life:1.8}),this.audio.playSnack(),this.soloStates.clear(),this.currentActivity={id:"snack",label:"Corrono verso lo spuntino!"},this.activitySpec={poses:["eat","eat"],facing:[!0,!1],emote:"heart",emoteEvery:2.2},this.pandas[0].moveTo(a-.72,s),this.pandas[1].moveTo(a+.72,s),this.pandas.forEach(r=>{r.triggerBounce(.5),r.currentActivityLabel="Corre verso lo spuntino"}),this._boostNeeds({hunger:28,comfort:8,affection:4}),this.memory.incrementStat("snacks",1),this.memory.addBond(1),this.timer=7.5,this.emoteTimer=1.4,this.arrived=!1,this.bus.emit("activity:changed",{id:"snack",label:this.currentActivity.label}),this._emitStatus()}reactToPet(e){const t=e.currentPose==="sleep",i=e.currentPose==="gaming"||e.currentPose==="drawing"||e.currentPose==="reading";return this.memory.incrementStat("pets",1),this.memory.addBond(.6),t?(this.audio.playPet(),this.effects.spawnEmote("heart",e.x,e.y+.85,{count:1,scale:.36}),this.effects.spawnEmote("zzz",e.x+.25,e.y+.95,{count:1,scale:.38}),this._boostNeeds({affection:8,comfort:10},e),`${e.name} fa le fusa nel sonno…`):(e.triggerBounce(1.05),this.audio.playPet(),i?(this.effects.spawnEmote("sparkle",e.x,e.y+1.05,{count:2,scale:.42}),this._boostNeeds({affection:10,fun:8},e),`${e.name} sorride felice!`):(this.effects.spawnEmote("heart",e.x,e.y+1.05,{count:2,scale:.46}),this._boostNeeds({affection:14,comfort:6},e),`${e.name} è felice!`))}setCursorWorld(e,t){this.cursorWorld={x:e,y:t}}getRelationshipLabel(){const e={cozy:{icon:"💕",label:"Sintonizzati"},playful:{icon:"🦷",label:"Dispettosi"},calm:{icon:"☕",label:"Calmi"}};return e[this.relationshipState]||e.cozy}_shiftRelationshipState(e=null){if(e)this.relationshipState=e;else{const i=["cozy","playful","calm"].filter(a=>a!==this.relationshipState);this.relationshipState=i[Math.floor(Math.random()*i.length)]}this.relationshipTimer=36+Math.random()*24,this._emitStatus()}startMultiStepGoal(){var i,a;if(this.chaseState||this.subState||((i=this.currentActivity)==null?void 0:i.id)==="special1111"||((a=this.scene)==null?void 0:a.id)==="bedroom")return;const e=[{id:"apple-pie",title:"Voglia di torta di mele 🥧",steps:[{room:"orchard-garden",activity:"snack",bubble:"🍎",duration:9},{room:"kitchen",activity:"cookTogether",bubble:"🥧",duration:11}]},{id:"draw-stars",title:"Disegnare sotto le stelle ⭐",steps:[{room:"veranda",activity:"stargaze",bubble:"⭐",duration:10},{room:"outdoor",activity:"drawing",bubble:"✏️",duration:10}]}],t=e[Math.floor(Math.random()*e.length)];this.goalChain={...t,index:0,timer:t.steps[0].duration},this._runCurrentGoalStep()}_runCurrentGoalStep(){var t;if(!this.goalChain)return;const e=this.goalChain.steps[this.goalChain.index];if(!e){this.goalChain=null;return}this.goalChain.timer=e.duration,this.bus.emit("toast",`${this.goalChain.title}`),this.effects.spawnThoughtBubble(e.bubble,this.pandas[0].x,this.pandas[0].y+1.3,3,.85),((t=this.scene)==null?void 0:t.id)!==e.room?this.bus.emit("goal:roomSwitch",{roomId:e.room,activity:e.activity}):e.activity==="drawing"?this.startSoloSplit(!1):this.startActivity(e.activity,!1)}_syncMoods(){for(const e of this.pandas)e.mood=_p(e.needs,e.currentPose==="sleep",e.gender)}_emitStatus(){this._syncMoods(),this.bus.emit("memory:updated",{bond:Math.round(this.memory.data.bond),relationship:this.getRelationshipLabel(),stats:{...this.memory.data.stats},episodes:this.episodic?this.episodic.getRecentList(8):[],pandas:this.pandas.map(e=>{var t;return{id:e.id,name:e.name,gender:e.gender,needs:{...e.needs},mood:e.mood,activity:e.currentActivityLabel,traits:((t=e.personality)==null?void 0:t.traitsLabel)||""}})})}update(e){var r,o,h,l,c,u;if(!this.scene||!this.currentActivity||this.scene.id==="car-ride"||this.currentActivity.id==="car-ride")return;for(const d of this.pandas){const f=((r=d.personality)==null?void 0:r.decay)||{energy:.8,hunger:.7,affection:.8,fun:.8},_=d.currentPose==="sleep",v=this.scene.id==="christmas-house"&&Math.abs(d.x+2)<1.5;d.needs.hunger=Math.max(5,d.needs.hunger-e*.22*f.hunger),(d.currentPose==="eatPizza"||d.currentPose==="eatBurger"||d.currentPose==="eatSushi"||d.currentPose==="eat")&&(d.needs.hunger=Math.min(100,d.needs.hunger+e*3.8),d.needs.comfort=Math.min(100,d.needs.comfort+e*.6)),d.needs.affection=Math.max(5,d.needs.affection-e*.2*f.affection),d.needs.fun=Math.max(5,d.needs.fun-e*.24*f.fun),_?(d.needs.energy=Math.min(100,d.needs.energy+e*2.1),d.needs.comfort=Math.min(100,d.needs.comfort+e*.9)):d.needs.energy=Math.max(5,d.needs.energy-e*.18*f.energy),v&&(d.needs.comfort=Math.min(100,d.needs.comfort+e*.8)),d.currentPose==="gaming"||d.currentPose==="drawing"?d.needs.fun=Math.min(100,d.needs.fun+e*1.1):d.currentPose==="reading"&&(d.needs.comfort=Math.min(100,d.needs.comfort+e*.7),d.needs.fun=Math.min(100,d.needs.fun+e*.5)),this.memory.data.pandas[d.id].needs={...d.needs}}const[t,i]=this.pandas;if(t&&i&&(t.needs.affection>80&&(i.needs.affection=Math.min(100,i.needs.affection+e*.22)),i.needs.affection>80&&(t.needs.affection=Math.min(100,t.needs.affection+e*.22)),i.needs.fun>82&&(t.needs.fun=Math.min(100,t.needs.fun+e*.18)),t.needs.comfort>82&&(i.needs.comfort=Math.min(100,i.needs.comfort+e*.18))),this.goalChain){if(this.goalChain.timer-=e,this.goalChain.timer<=0)if(this.goalChain.index+=1,this.goalChain.index>=this.goalChain.steps.length)this.episodic&&this.episodic.remember("goalDone",this.goalChain.title),this.memory.addBond(2),this.goalChain=null,this.goalCooldown=68;else{this._runCurrentGoalStep();return}}else if(!this.chaseState&&!this.subState&&this.scene.id!=="bedroom"&&(this.goalCooldown-=e,this.goalCooldown<=0)){this.goalCooldown=65+Math.random()*25,this.startMultiStepGoal();return}if(this.relationshipTimer-=e,this.relationshipTimer<=0&&this._shiftRelationshipState(),this.cursorWorld&&!this.chaseState&&!this.subState&&((o=this.currentActivity)==null?void 0:o.id)!=="special1111")for(const d of this.pandas){if(d.currentPose==="sleep"||d.currentPose==="sitBack"||d.currentPose==="kiss"||Math.hypot(d.targetX-d.x,d.targetY-d.y)>.18)continue;const _=this.cursorWorld.x-d.x,v=this.cursorWorld.y-d.y;Math.hypot(_,v)<2.2&&Math.abs(_)>.25&&d.setFacing(_>0)}if(((h=this.subState)==null?void 0:h.kind)==="makeup"){const d=this.pandas[0],f=this.pandas[1];this.subState.timer-=e,this.subState.phase==="pout"&&this.subState.timer<=0?(this.subState.phase="apologize",this.subState.timer=4.2,d.moveTo(f.x-.56,f.y),d.currentActivityLabel="Si avvicina per chiedere scusa 🥺",this.currentActivity={id:"makeup-apologize",label:"Stella va a fare pace con Luna 🥺"},this.effects.spawnThoughtBubble("🥺",d.x,d.y+1.25,2.8,.85),this.bus.emit("activity:changed",{id:"makeup-apologize",label:this.currentActivity.label}),this._emitStatus()):this.subState.phase==="apologize"&&(this.subState.timer<=0||Math.hypot(d.x-f.x,d.y-f.y)<.72)?(this.subState.phase="kiss",this.subState.timer=4.5,d.setFacing(!0),f.setFacing(!1),d.setPose("kiss"),f.setPose("kiss"),this.audio.playKiss(),this.effects.spawnThoughtBubble("❤️",(d.x+f.x)/2,d.y+1.3,2.8,.85),this.effects.spawnEmote("heart",(d.x+f.x)/2,d.y+1,{count:4,scale:.45}),this.memory.incrementStat("kisses",1),this.memory.addBond(2),this.episodic&&this.episodic.remember("makeUp","Hanno fatto pace con un bacino 💕"),this.currentActivity={id:"makeup-kiss",label:"Hanno fatto pace con un bacino! 💕"},this.bus.emit("activity:changed",{id:"makeup-kiss",label:this.currentActivity.label}),this.bus.emit("toast","Hanno fatto pace con un dolce bacino! 💕"),this._emitStatus()):this.subState.phase==="kiss"&&this.subState.timer<=0&&(this.subState=null,this.startActivity("cuddle",!1));return}if(this.glanceTimer-=e,this.glanceTimer<=0&&!this.chaseState&&this.scene.id!=="bedroom"&&(this.glanceTimer=7.5+Math.random()*6,this.arrived||this.soloStates.size>0)){const d=this.pandas[Math.random()<.5?0:1],f=d===this.pandas[0]?this.pandas[1]:this.pandas[0];d.setFacing(f.x>=d.x)}if(this.chaseState){const d=this.pandas[0],f=this.pandas[1],_=this.scene.bounds;if(this.chaseState.remaining-=e,this.chaseState.dodgeTimer-=e,this.chaseState.roomTimer-=e,this.chaseState.dodgeTimer<=0||Math.hypot(f.targetX-f.x,f.targetY-f.y)<.35){this.chaseState.dodgeTimer=1.35+Math.random()*.7;const p=_.minX+.5+Math.random()*Math.max(1,_.maxX-_.minX-1),b=_.minY+.15+Math.random()*Math.max(.5,_.maxY-_.minY-.3);f.moveTo(p,b)}if(d.moveTo(f.x,f.y),Math.hypot(d.x-f.x,d.y-f.y)<.72&&!this.chaseState.bitten&&(Math.random()<.65||this.chaseState.remaining<4)){this.chaseState.bitten=!0,d.triggerBounce(1.1),f.triggerBounce(1.3),this.audio.playSnack(),this.effects.spawnThoughtBubble("😋",d.x,d.y+1.25,2.8,.85),this.effects.spawnThoughtBubble("😆",f.x,f.y+1.25,2.8,.85),this.effects.spawnEmote("heart",(d.x+f.x)/2,d.y+1,{count:3,scale:.45}),this.memory.addBond(1),this._boostNeeds({fun:16,affection:10}),this.bus.emit("toast","Gnam! Stella è riuscita a mordere Luna! 🦷🧡"),this._endPlayfulChase(!0);return}const m=["christmas-house","kitchen","orchard-garden","bedroom","veranda"];if(this.chaseState.roomTimer<=0&&m.includes(this.scene.id)){this.chaseState.roomTimer=6.5;const p=m.filter(A=>A!==this.scene.id),b=p[Math.floor(Math.random()*p.length)];this.bus.emit("chase:roomSwitch",{roomId:b})}this.chaseState.remaining<=0&&(this.bus.emit("toast","Luna è riuscito a scappare stavolta! 💨"),this._endPlayfulChase(!1));return}if(this.pandas.some(d=>d.needs.energy<=15)&&this.scene.id!=="bedroom"&&!this.chaseState&&((l=this.currentActivity)==null?void 0:l.id)!=="special1111"){const d=this.pandas.find(f=>f.needs.energy<=15)||this.pandas[0];this.effects.spawnThoughtBubble("😴",d.x,d.y+1.25,3,.85),this.bus.emit("toast","Sono stanchissimi… vanno a dormire nel letto! 🛏️"),this.bus.emit("energy:goToBed");return}const s=this.timeSystem.hour;if(s>=20.75&&s<21.5&&(this.yawnTimer-=e,this.yawnTimer<=0)){this.yawnTimer=7+Math.random()*5;const d=this.pandas[0];this.effects.spawnEmote("zzz",d.x+.1,d.y+1,{count:1,scale:.4})}if(this.soloStates.size>0)for(const d of this.pandas){const f=this.soloStates.get(d.id);if(!f)continue;Math.hypot(d.targetX-d.x,d.targetY-d.y)<.12&&!f.arrived&&(f.arrived=!0,d.setPose(f.activity.pose||"cuddle"),d.setFacing(f.facing)),f.arrived&&f.activity.emote&&(f.emoteTimer-=e,f.emoteTimer<=0&&(f.emoteTimer=f.activity.emoteEvery||4.2,this.effects.spawnEmote(f.activity.emote,d.x,d.y+1,{count:1,scale:.4})))}else if(this.activitySpec){if(this.pandas.every(f=>Math.hypot(f.targetX-f.x,f.targetY-f.y)<.24)&&!this.arrived&&(this.arrived=!0,this.pandas.forEach((f,_)=>{var v,m;(v=this.activitySpec.poses)!=null&&v[_]&&f.setPose(this.activitySpec.poses[_]),((m=this.activitySpec.facing)==null?void 0:m[_])!==void 0&&f.setFacing(this.activitySpec.facing[_])})),this.arrived&&((c=this.currentActivity)==null?void 0:c.id)==="danceTogether"&&(this.danceTimer-=e,this.danceTimer<=0)){this.danceTimer=.72,this.danceBeat+=1;const f=["armsUp","stretch","armsUp","stand"],_=f[this.danceBeat%f.length],v=f[(this.danceBeat+2)%f.length];if(this.pandas[0].setPose(_),this.pandas[1].setPose(v),this.pandas[0].setFacing(this.danceBeat%2===0),this.pandas[1].setFacing(this.danceBeat%2===1),this.pandas[0].triggerBounce(.75),this.pandas[1].triggerBounce(.75),this.danceBeat%2===0){const m=(this.pandas[0].x+this.pandas[1].x)/2,p=Math.max(this.pandas[0].y,this.pandas[1].y)+1.05;this.effects.spawnEmote(this.danceBeat%4===0?"heart":"note",m,p,{count:2,scale:.44}),this.audio.playPet()}}if(this.arrived&&this.activitySpec.emote&&this.activitySpec.emoteEvery>0&&(this.emoteTimer-=e,this.emoteTimer<=0)){this.emoteTimer=this.activitySpec.emoteEvery;const f=(this.pandas[0].x+this.pandas[1].x)/2,_=Math.max(this.pandas[0].y,this.pandas[1].y)+.95;Array.isArray(this.activitySpec.emote)?this.activitySpec.emote.forEach((v,m)=>{const p=m%2===0?this.pandas[0].x:this.pandas[1].x,b=Math.max(this.pandas[0].y,this.pandas[1].y)+1+m*.12;this.effects.spawnEmote(v,p,b,{count:2,scale:.46,vy:.95,life:2.2})}):this.effects.spawnEmote(this.activitySpec.emote,f,_,{count:1,scale:.44})}}if(this.thoughtTimer-=e,this.thoughtTimer<=0&&(this.thoughtTimer=9+Math.random()*6,this._emitThoughtBubbleForNeed()),this.initiativeTimer-=e,this.initiativeTimer<=0&&(this.initiativeTimer=48+Math.random()*28,((u=this.currentActivity)==null?void 0:u.id)!=="special1111"&&this.scene.id!=="bedroom")){this.triggerInitiative();return}if(this.uiEmitTimer+=e,this.uiEmitTimer>=2&&(this.uiEmitTimer=0,this._emitStatus()),this.saveTimer+=e,this.saveTimer>=6&&(this.saveTimer=0,this.memory.save()),this.timer-=e,this.timer<=0){const d=this._pickNextBehavior();d.type==="solo"?this.startSoloSplit(!1):this.startActivity(d.id,!1)}}}class Mp{constructor({engine:e,pandas:t,brain:i,effects:a,audio:s,bus:r}){this.engine=e,this.pandas=t,this.brain=i,this.effects=a,this.audio=s,this.bus=r,this.activeScene=null,this.activeTool="pet",this._onPointerDown=this.handlePointerDown.bind(this),this._onPointerMove=this.handlePointerMove.bind(this),this.engine.canvas.addEventListener("pointerdown",this._onPointerDown),this.engine.canvas.addEventListener("pointermove",this._onPointerMove)}setScene(e){this.activeScene=e}setTool(e){this.activeTool=e,this.bus.emit("tool:changed",e)}_collectTargets(){const e=this.pandas.map(t=>t.getHitTarget());return this.activeScene&&e.push(...this.activeScene.getInteractables()),e}handlePointerMove(e){var a;const t=this.engine.screenToWorld(e.clientX,e.clientY);(a=this.brain)!=null&&a.setCursorWorld&&this.brain.setCursorWorld(t.x,t.y);const i=this.engine.pick(e.clientX,e.clientY,this._collectTargets());this.engine.canvas.style.cursor=i?"pointer":this.activeTool==="snack"?"crosshair":"default"}handlePointerDown(e){if(this.activeTool==="snack"){const a=this.engine.screenToWorld(e.clientX,e.clientY);this.brain.triggerSnackAt(a.x,a.y),this.bus.emit("toast","Spuntino offerto!");return}const t=this.engine.pick(e.clientX,e.clientY,this._collectTargets());if(!t)return;const i=t.object;if(i.userData.interactableType==="panda"){const a=this.pandas.find(s=>s.id===i.userData.pandaId);if(a){const s=this.brain.reactToPet(a);this.bus.emit("toast",s)}return}if(this.activeScene){const a=this.activeScene.handleInteractableClick(i);a&&this.bus.emit("toast",a)}}triggerKiss(){this.brain.startActivity("kiss",!1),this.pandas.forEach(t=>t.triggerBounce(.75)),this.audio.playKiss();const e=(this.pandas[0].x+this.pandas[1].x)/2;this.effects.spawnEmote("heart",e,this.pandas[0].y+1.1,{count:4,scale:.48}),this.bus.emit("toast","Un dolce bacino!")}triggerPlay(){this.brain.startActivity("playStretchWave",!1),this.pandas.forEach(t=>t.triggerBounce(1)),this.audio.playBell();const e=(this.pandas[0].x+this.pandas[1].x)/2;this.effects.spawnEmote("sparkle",e,this.pandas[0].y+1.2,{count:3,scale:.48}),this.bus.emit("toast","Tempo di gioco!")}triggerCuddle(){this.brain.startActivity("cuddle",!1),this.audio.playPet(),this.bus.emit("toast","Momento coccole")}dispose(){this.engine.canvas.removeEventListener("pointerdown",this._onPointerDown),this.engine.canvas.removeEventListener("pointermove",this._onPointerMove)}}const bp={id:"spring",label:"Primavera",icon:"🌸",months:[3,4,5],sceneId:"outdoor",groundColor:"#98b473",groundLight:"#bed29a",skyDay:"#d7e6f0",skyDusk:"#f0cbb7",skyNight:"#8f9eb8",flowerColors:["#eb9ea8","#8eb8d6","#f6e49e","#c8a6d6"],ambientParticle:"petal",ambientCount:16,showScarf:!1,holly:!1,activityWeights:{playStretchWave:1.6,walkTogether:1.2,cuddle:1,kiss:.9,stargaze:1.2,snack:1,nap:.7}},Tp={id:"summer",label:"Estate",icon:"☀️",months:[6,7,8],sceneId:"outdoor",groundColor:"#84a85a",groundLight:"#b3cb7f",skyDay:"#c9e2f2",skyDusk:"#f2be90",skyNight:"#7b8ead",flowerColors:["#f4dc7a","#f0a298","#8fc0db","#fff3dc"],ambientParticle:"firefly",ambientCount:18,showScarf:!1,holly:!1,activityWeights:{playStretchWave:1.4,walkTogether:1.3,cuddle:1,kiss:.9,stargaze:1.8,snack:1,nap:.9}},Ep={id:"autumn",label:"Autunno",icon:"🍂",months:[9,10,11],sceneId:"outdoor",groundColor:"#c39758",groundLight:"#dbb77a",skyDay:"#dfd9c7",skyDusk:"#e8ab7b",skyNight:"#8792ac",flowerColors:["#d97448","#e8b663","#c76450","#eedec0"],ambientParticle:"leaf",ambientCount:18,showScarf:!0,holly:!1,activityWeights:{cuddle:1.6,kiss:1.1,playStretchWave:1,walkTogether:1,stargaze:1.2,snack:1.2,nap:1.3}},wp={id:"winter",label:"Inverno",icon:"❄️",months:[1,2],sceneId:"outdoor",groundColor:"#e8e5dc",groundLight:"#f8f6f0",skyDay:"#d2dde8",skyDusk:"#d8b7b4",skyNight:"#7b8aa6",flowerColors:["#a7bed3","#c9d7e4","#e8d7d0"],ambientParticle:"snow",ambientCount:28,showScarf:!0,holly:!1,activityWeights:{cuddle:1.8,kiss:1.2,nap:1.4,playStretchWave:1.2,stargaze:1.4,snack:.9,walkTogether:.8}},Ap={id:"december-christmas",label:"Dicembre · Natale",icon:"🎄",months:[12],priority:!0,sceneId:"christmas-house",groundColor:"#efe1c8",groundLight:"#faf0de",skyDay:"#cedce8",skyDusk:"#d5a8a3",skyNight:"#7c8ca8",flowerColors:["#c94a3d","#e7bd5c","#5e845c"],ambientParticle:"snow",ambientCount:0,showScarf:!0,holly:!0,activityWeights:{cuddle:2,kiss:1.8,watchMovie:2,fireplaceWarm:1.4,playStretchWave:1.2,nap:1.2,snack:1}};function Pp(n){n.registerSeason(bp).registerSeason(Tp).registerSeason(Ep).registerSeason(wp).registerSeason(Ap)}const xp=[{id:"cuddle",label:"Si coccolano sul morbido",duration:[9,14],sceneTypes:["christmas-house","outdoor","orchard-garden","bedroom","kitchen","onsen","veranda","anniversary"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("sofaLeft"):e.id==="bedroom"?e.getAnchor("bedLeft"):e.getAnchor("centerLeft"),i=e.id==="christmas-house"?e.getAnchor("sofaRight"):e.id==="bedroom"?e.getAnchor("bedRight"):e.getAnchor("centerRight"),a=(t.x+i.x)/2;return n[0].moveTo(a-.56,t.y),n[1].moveTo(a+.56,i.y),{poses:["cuddle","cuddle"],facing:[!0,!1],emote:"heart",emoteEvery:2.8}}},{id:"kiss",label:"Si danno un dolce bacino",duration:[7,10],sceneTypes:["christmas-house","outdoor","orchard-garden","bedroom","kitchen","onsen","veranda","anniversary"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("sofaLeft"):e.id==="bedroom"?e.getAnchor("bedLeft"):e.getAnchor("centerLeft"),i=e.id==="christmas-house"?e.getAnchor("sofaRight"):e.id==="bedroom"?e.getAnchor("bedRight"):e.getAnchor("centerRight"),a=(t.x+i.x)/2;return n[0].moveTo(a-.52,t.y),n[1].moveTo(a+.52,i.y),{poses:["kiss","kiss"],facing:[!0,!1],emote:"heart",emoteEvery:1.8}}},{id:"watchMovie",label:"Guardano un film insieme",duration:[12,18],sceneTypes:["christmas-house"],setup({pandas:n,scene:e}){const t=e.getAnchor("sofaLeft"),i=e.getAnchor("sofaRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["watchTV","watchTV"],facing:[!0,!0],emote:"note",emoteEvery:4.5}}},{id:"fireplaceWarm",label:"Si scaldano davanti al camino",duration:[10,15],sceneTypes:["christmas-house"],setup({pandas:n,scene:e}){const t=e.getAnchor("fireLeft"),i=e.getAnchor("fireRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["cuddle","stretch"],facing:[!1,!1],emote:"sparkle",emoteEvery:3.6}}},{id:"playStretchWave",label:"Giocano felici insieme",duration:[9,13],sceneTypes:["christmas-house","outdoor","orchard-garden"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("rugLeft"):e.getAnchor("left"),i=e.id==="christmas-house"?e.getAnchor("rugRight"):e.getAnchor("right");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["stretch","armsUp"],facing:[!0,!0],emote:"sparkle",emoteEvery:3.2}}},{id:"stargaze",label:"Guardano la luna e le stelle",duration:[11,16],sceneTypes:["outdoor","orchard-garden"],setup({pandas:n,scene:e}){const t=e.getAnchor("stargazeLeft"),i=e.getAnchor("stargazeRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["sitBack","sitBack"],facing:[!0,!1],emote:"sparkle",emoteEvery:4.8}}},{id:"walkTogether",label:"Passeggiano insieme",duration:[8,12],sceneTypes:["outdoor","orchard-garden"],setup({pandas:n,scene:e}){const t=e.bounds,i=t.minX+1.5+Math.random()*(t.maxX-t.minX-3),a=t.minY+.35+Math.random()*(t.maxY-t.minY-.6);return n[0].moveTo(i-.75,a),n[1].moveTo(i+.75,a),{poses:["stand","stand"],facing:[!0,!1],emote:null,emoteEvery:0}}},{id:"nap",label:"Dormono insieme",duration:[12,18],sceneTypes:["christmas-house","outdoor","orchard-garden","bedroom","veranda"],setup({pandas:n,scene:e}){const t=e.getAnchor("napSpot");return n[0].moveTo(t.x-.58,t.y),n[1].moveTo(t.x+.58,t.y),{poses:["sleep","sleep"],facing:[!0,!1],emote:"zzz",emoteEvery:2.5}}},{id:"snack",label:"Sgranocchiano frutta e bambù",duration:[8,11],sceneTypes:["christmas-house","outdoor","orchard-garden","kitchen"],setup({pandas:n,scene:e}){const t=e.getAnchor("snackSpot");return n[0].moveTo(t.x-.85,t.y),n[1].moveTo(t.x+.85,t.y),{poses:["eat","eat"],facing:[!0,!1],emote:"heart",emoteEvery:3.4}}},{id:"reading",label:"Legge un libro",solo:!0,duration:[11,16],sceneTypes:["christmas-house","outdoor","orchard-garden","bedroom"],effectDelta:{fun:12,comfort:16,energy:-3},statKey:"books",emote:"book",emoteEvery:4.6,pose:"reading"},{id:"gaming",label:"Gioca ai videogiochi",solo:!0,duration:[11,16],sceneTypes:["christmas-house","bedroom"],effectDelta:{fun:26,energy:-7,comfort:6},statKey:"games",emote:"gamepad",emoteEvery:4.2,pose:"gaming"},{id:"drawing",label:"Disegna sul quaderno",solo:!0,duration:[11,16],sceneTypes:["christmas-house","outdoor","orchard-garden"],effectDelta:{fun:22,comfort:12,energy:-4},statKey:"drawings",emote:"pencil",emoteEvery:4.4,pose:"drawing"},{id:"dinnerPizza",label:"Mangiano una pizza insieme 🍕",duration:[10,14],sceneTypes:["pizzeria","kitchen","christmas-house"],setup({pandas:n,scene:e}){const t=e.getAnchor("snackSpot");return n[0].moveTo(t.x-.85,t.y),n[1].moveTo(t.x+.85,t.y),{poses:["eatPizza","eatPizza"],facing:[!0,!1],emote:"heart",emoteEvery:3}}},{id:"dinnerBurger",label:"Mangiano un hamburger insieme 🍔",duration:[10,14],sceneTypes:["burgeria","kitchen","christmas-house"],setup({pandas:n,scene:e}){const t=e.getAnchor("snackSpot");return n[0].moveTo(t.x-.85,t.y),n[1].moveTo(t.x+.85,t.y),{poses:["eatBurger","eatBurger"],facing:[!0,!1],emote:"heart",emoteEvery:3}}},{id:"cookTogether",label:"Cucinano insieme 👩‍🍳👨‍🍳",duration:[11,16],sceneTypes:["kitchen"],setup({pandas:n,scene:e}){const t=e.getAnchor("centerLeft"),i=e.getAnchor("centerRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["cooking","cooking"],facing:[!0,!1],emote:"sparkle",emoteEvery:3.2}}},{id:"dinnerSushi",label:"Mangiano sushi insieme 🍣",duration:[10,14],sceneTypes:["sushi"],setup({pandas:n,scene:e}){const t=e.getAnchor("snackSpot");return n[0].moveTo(t.x-.85,t.y),n[1].moveTo(t.x+.85,t.y),{poses:["eatSushi","eatSushi"],facing:[!0,!1],emote:"heart",emoteEvery:3}}},{id:"cityWalk",label:"Passeggiano lungo il fiume in città",duration:[9,13],sceneTypes:["city"],setup({pandas:n,scene:e}){const t=e.bounds,i=t.minX+1.6+Math.random()*(t.maxX-t.minX-3.2),a=t.minY+.25+Math.random()*(t.maxY-t.minY-.45);return n[0].moveTo(i-.72,a),n[1].moveTo(i+.72,a),{poses:["stand","stand"],facing:[!0,!1],emote:"heart",emoteEvery:4.5}}},{id:"watchFireworks",label:"Guardano i fuochi d’artificio 🎆",duration:[16,22],sceneTypes:["city"],setup({pandas:n,scene:e}){const t=e.getAnchor("stargazeLeft"),i=e.getAnchor("stargazeRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["sitBack","sitBack"],facing:[!0,!1],emote:"sparkle",emoteEvery:3.2}}},{id:"listenMusic",label:"Ascolta la musica 🎧",solo:!0,duration:[20,32],sceneTypes:["christmas-house","bedroom","veranda","outdoor","orchard-garden"],effectDelta:{fun:16,comfort:18,energy:2},emote:"note",emoteEvery:3.8,pose:"music"},{id:"danceTogether",label:"Ballano insieme 💃🕺",duration:[16,24],sceneTypes:["christmas-house","kitchen","outdoor","orchard-garden"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("rugLeft"):e.getAnchor("centerLeft"),i=e.id==="christmas-house"?e.getAnchor("rugRight"):e.getAnchor("centerRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["armsUp","armsUp"],facing:[!0,!1],emote:"note",emoteEvery:2.8}}},{id:"teaTime",label:"Bevono una tisana calda ☕",duration:[18,28],sceneTypes:["christmas-house","kitchen","veranda"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("sofaLeft"):e.getAnchor("centerLeft"),i=e.id==="christmas-house"?e.getAnchor("sofaRight"):e.getAnchor("centerRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["tea","tea"],facing:[!0,!1],emote:"heart",emoteEvery:4.2}}},{id:"groomEachOther",label:"Si coccolano dolcemente 🧡",duration:[18,26],sceneTypes:["christmas-house","bedroom","veranda","onsen","outdoor"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("sofaLeft"):e.id==="bedroom"?e.getAnchor("bedLeft"):e.getAnchor("centerLeft"),i=e.id==="christmas-house"?e.getAnchor("sofaRight"):e.id==="bedroom"?e.getAnchor("bedRight"):e.getAnchor("centerRight"),a=(t.x+i.x)/2;return n[0].moveTo(a-.56,t.y),n[1].moveTo(a+.56,i.y),{poses:["cuddle","cuddle"],facing:[!0,!1],emote:"heart",emoteEvery:3.4}}},{id:"cloudWatch",label:"Guardano le nuvole insieme ☁️",duration:[18,28],sceneTypes:["outdoor","orchard-garden","veranda"],setup({pandas:n,scene:e}){const t=e.getAnchor("stargazeLeft")||e.getAnchor("centerLeft"),i=e.getAnchor("stargazeRight")||e.getAnchor("centerRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["sitBack","sitBack"],facing:[!0,!1],emote:"sparkle",emoteEvery:4.8}}}];function Rp(n){xp.forEach(e=>n.registerActivity(e))}class $t{constructor(e,t){this.id=e,this.ctx=t,this.group=new zi,this.interactables=[],this.anchors={},this.bounds={minX:-5.2,maxX:5.2,minY:-2.6,maxY:-.7}}mount(e){this.season=e,this.ctx.engine.scene.add(this.group)}unmount(){this.ctx.engine.scene.remove(this.group)}getAnchor(e){return this.anchors[e]||{x:0,y:-1.6}}getInteractables(){return this.interactables}handleInteractableClick(e){return null}update(e,t,i){}dispose(){this.unmount()}}class Cp extends $t{constructor(e){super("outdoor",e),this.anchors={left:{x:-2,y:-1.75},right:{x:2,y:-1.75},centerLeft:{x:-1.05,y:-1.68},centerRight:{x:1.05,y:-1.68},stargazeLeft:{x:-.95,y:-1.35},stargazeRight:{x:.75,y:-1.35},napSpot:{x:-2.5,y:-1.85},snackSpot:{x:0,y:-1.9}},this.bounds={minX:-4.8,maxX:4.8,minY:-2.35,maxY:-1.15},this._lastSkyKey="",this._skyMesh=null,this._groundMesh=null,this._celestialMesh=null,this._buildLayers()}_buildLayers(){const e=ve(512,256,28,14,(t,i,a)=>{t.fillStyle=g.paper,t.fillRect(0,0,i,a)},{z:-6,transparent:!1});this.group.add(e),this._skyMesh=ve(1024,512,13.6,7.2,(t,i,a)=>this._paintSkyWash(t,i,a,"#aab6ca",0),{z:-4}),this._skyMesh.position.y=.7,this.group.add(this._skyMesh),this._celestialMesh=ve(1024,512,13.2,6.8,()=>{},{z:-2.5}),this._celestialMesh.position.y=.85,this.group.add(this._celestialMesh),this._groundMesh=ve(1024,512,14.8,5.2,()=>{},{z:-1}),this._groundMesh.position.y=-2.1,this.group.add(this._groundMesh)}mount(e){super.mount(e),this._lastSkyKey="",this._paintGround(),this.ctx.effects.configureAmbient(e.ambientParticle,e.ambientCount,{width:14,height:9})}_paintSkyWash(e,t,i,a,s){const r=Qt(2324);e.save(),e.beginPath();const o=56,h=34;e.moveTo(o,h);for(let l=o;l<=t-o;l+=64)e.lineTo(l,h+(r()-.5)*18);for(let l=h;l<=i-h;l+=48)e.lineTo(t-o+(r()-.5)*28,l);for(let l=t-o;l>=o;l-=64)e.lineTo(l,i-h+(r()-.5)*14);for(let l=i-h;l>=h;l-=48)e.lineTo(o+(r()-.5)*24,l);e.closePath(),Je(e,o,h,t-o*2,i-h*2,a,{alpha:.78,blooms:12,seed:23,variationHex:s>.2?"#f0c29e":g.paperLight,edgeBleed:!1}),e.restore()}_paintCelestial(e,t,i,a,s){const r=a.daylight,o=a.hour;if(r>.45){const l=Math.min(1,(r-.45)/.35),c=Math.max(0,Math.min(1,(o-6)/13)),u=t*(.2+c*.6),d=i*(.52-Math.sin(c*Math.PI)*.34);e.save(),e.globalAlpha=l*.92;const f=e.createRadialGradient(u,d,10,u,d,86);f.addColorStop(0,"rgba(248, 224, 130, 0.9)"),f.addColorStop(.55,"rgba(248, 214, 128, 0.32)"),f.addColorStop(1,"rgba(248, 214, 128, 0)"),e.fillStyle=f,e.beginPath(),e.arc(u,d,86,0,Math.PI*2),e.fill(),e.fillStyle="#f6d872",e.strokeStyle=g.ink,e.lineWidth=2.4,Dt(e,u,d,34,34,{points:14,wobble:.04,seed:5}),e.fill(),e.stroke(),e.fillStyle=De(g.paperLight,.72),e.strokeStyle=De(g.inkSoft,.45),e.lineWidth=1.8;const _=s*4%(t+200),v=(m,p,b)=>{e.beginPath(),e.ellipse(m,p,52*b,20*b,0,0,Math.PI*2),e.ellipse(m-26*b,p+4*b,32*b,16*b,0,0,Math.PI*2),e.ellipse(m+28*b,p+4*b,34*b,15*b,0,0,Math.PI*2),e.fill()};v((180+_)%(t+180)-90,122,1),v((620+_*.7)%(t+180)-90,165,.85),e.restore()}const h=Math.max(0,Math.min(1,(.55-r)/.35));if(h>.05){e.save(),e.globalAlpha=h;const{x:l,y:c}=bn(o,t,i),u=e.createRadialGradient(l,c,12,l,c,98);u.addColorStop(0,"rgba(255, 244, 178, 0.78)"),u.addColorStop(.5,"rgba(248, 228, 130, 0.28)"),u.addColorStop(1,"rgba(248, 228, 130, 0)"),e.fillStyle=u,e.beginPath(),e.arc(l,c,98,0,Math.PI*2),e.fill(),Rt(e,l,c,42,{fill:"#ffea80",angle:-.45});const d=.92+Math.sin(s*2.4)*.08,f=t*.34,_=i*.34,v=e.createRadialGradient(f,_,6,f,_,56);v.addColorStop(0,"rgba(255, 242, 165, 0.62)"),v.addColorStop(1,"rgba(255, 242, 165, 0)"),e.fillStyle=v,e.beginPath(),e.arc(f,_,56,0,Math.PI*2),e.fill(),Ye(e,f,_,34*d,{fill:"#ffeb82",seed:23,lineWidth:2.6}),Ye(e,t*.53,i*.2,12,{fill:"#ffea80",seed:11,lineWidth:1.7}),Ye(e,t*.79,i*.42,11,{fill:"#ffea80",seed:19,lineWidth:1.6}),Ye(e,t*.23,i*.24,10,{fill:"#ffea80",seed:29,lineWidth:1.6}),e.restore()}}_paintGround(){const e=this.season;Ge(this._groundMesh,(t,i,a)=>{const s=Qt(e.months[0]*100+24);t.save(),t.beginPath(),t.moveTo(40,215),t.quadraticCurveTo(i*.32,178,i*.54,188),t.quadraticCurveTo(i*.78,174,i-40,218),t.quadraticCurveTo(i*.86,360,i*.52,345),t.quadraticCurveTo(i*.18,370,40,215),t.closePath(),Je(t,30,160,i-60,210,e.groundColor,{alpha:.72,blooms:10,seed:24,variationHex:e.groundLight,edgeBleed:!1}),t.restore(),xe(t,56,206,i-56,202,{width:2.3,wobble:3.2,segments:24,seed:23}),t.strokeStyle=g.ink,t.lineWidth=2;for(let o=0;o<16;o++){const h=90+s()*(i-180),l=200+(s()-.5)*14;t.beginPath(),t.moveTo(h-8,l+4),t.lineTo(h-3,l-10),t.lineTo(h+2,l+3),t.lineTo(h+8,l-9),t.lineTo(h+12,l+4),t.stroke()}[{x:165,y:224,sz:12},{x:235,y:258,sz:11},{x:290,y:220,sz:9},{x:740,y:222,sz:10},{x:805,y:256,sz:13},{x:860,y:224,sz:10},{x:520,y:266,sz:10}].forEach((o,h)=>{const l=e.flowerColors[h%e.flowerColors.length];tr(t,o.x,o.y,o.sz,l,{stemHeight:h%2===0?22:0,seed:h*17+9})})})}update(e,t,i){const a=this.season,s=Mt(a.skyNight,a.skyDay,i.daylight),r=`${a.id}_${Math.round(i.daylight*20)}_${Math.round(i.warmth*10)}`;r!==this._lastSkyKey&&(this._lastSkyKey=r,Ge(this._skyMesh,(h,l,c)=>{this._paintSkyWash(h,l,c,s,i.warmth)})),Ge(this._celestialMesh,(h,l,c)=>{this._paintCelestial(h,l,c,i,t)});const o=(1-i.daylight)*.16;this.ctx.engine.setAmbientWash("#2a3552",o)}}const Js=[{id:"snow-night",label:"Notte nevosa"},{id:"hearts",label:"Film romantico"},{id:"stars",label:"Sotto le stelle"},{id:"hearth",label:"Camino calmo"}];class Lp extends $t{constructor(e){super("christmas-house",e),this.lightsOn=!0,this.channelIndex=0,this.fireBoost=0,this._treeShake=0,this._snowFlakes=Array.from({length:18},()=>({x:Math.random(),y:Math.random(),speed:.14+Math.random()*.18,size:2.5+Math.random()*3.5,phase:Math.random()*Math.PI*2})),this.anchors={sofaLeft:{x:-.78,y:-.72},sofaRight:{x:.42,y:-.72},rugLeft:{x:-1.35,y:-2.35},rugRight:{x:.95,y:-2.35},fireLeft:{x:-2.65,y:-1.9},fireRight:{x:-1.45,y:-1.9},tvLeft:{x:1.55,y:-1.85},tvRight:{x:2.55,y:-1.85},snackSpot:{x:-.15,y:-2.1},napSpot:{x:-.18,y:-.68},centerLeft:{x:-.65,y:-1.9},centerRight:{x:.65,y:-1.9}},this.bounds={minX:-4.2,maxX:4,minY:-2.35,maxY:-1.1},this._buildRoom()}_buildRoom(){const e=ve(512,256,28,14,(h,l,c)=>{h.fillStyle=g.paper,h.fillRect(0,0,l,c)},{z:-8,transparent:!1});this.group.add(e),this._windowSky=ve(512,512,3.6,3.8,()=>{},{z:-5.5}),this._windowSky.position.set(0,1.35,-5.5),this.group.add(this._windowSky);const t=ve(1440,810,14.8,8.3,(h,l,c)=>this._paintStaticRoom(h,l,c),{z:-3});t.position.y=-.05,this.group.add(t),this._fireMesh=ve(320,320,2.7,2.7,()=>{},{z:-1.6}),this._fireMesh.position.set(-4.22,-.52,-1.6),this._fireMesh.userData.interactableType="fireplace",this.group.add(this._fireMesh),this.interactables.push(this._fireMesh),this._treeMesh=ve(460,620,3.7,5,()=>{},{z:-1.2}),this._treeMesh.position.set(4.55,.05,-1.2),this._treeMesh.userData.interactableType="tree",this.group.add(this._treeMesh),this.interactables.push(this._treeMesh),this._garlandMesh=ve(1200,180,12.6,1.9,()=>{},{z:-.6}),this._garlandMesh.position.set(0,3.15,-.6),this._garlandMesh.userData.interactableType="lights",this.group.add(this._garlandMesh),this.interactables.push(this._garlandMesh);const i=ve(540,280,4.4,2.3,(h,l,c)=>this._paintSofa(h,l,c),{z:.4});i.position.set(-.18,-1.25,.4),this.group.add(i),this._tvMesh=ve(380,320,2.5,2.1,()=>{},{z:.5}),this._tvMesh.position.set(2.85,-1.35,.5),this._tvMesh.userData.interactableType="tv",this.group.add(this._tvMesh),this.interactables.push(this._tvMesh);const a=document.createElement("canvas");a.width=512,a.height=256;const s=a.getContext("2d"),r=s.createRadialGradient(120,170,20,160,160,220);r.addColorStop(0,"rgba(255, 194, 96, 0.28)"),r.addColorStop(1,"rgba(255, 194, 96, 0)"),s.fillStyle=r,s.fillRect(0,0,512,256);const o=s.createRadialGradient(410,120,10,410,120,160);o.addColorStop(0,"rgba(255, 222, 130, 0.22)"),o.addColorStop(1,"rgba(255, 222, 130, 0)"),s.fillStyle=o,s.fillRect(0,0,512,256),this._warmGlow=ve(512,256,15,8.5,()=>{},{z:14}),this._warmGlow.material.map=new er(a),this._warmGlow.material.map.colorSpace=St,this._warmGlow.material.opacity=.7,this._warmGlow.material.needsUpdate=!0,this.group.add(this._warmGlow)}_paintStaticRoom(e,t,i){const r=t-96,o=530;ie(e,48,30,r,o-30,20,{fill:g.wallWarm,stroke:g.ink,lineWidth:3,watercolorSeed:40,variationHex:g.wallShade}),e.save(),e.strokeStyle=De(g.woodLight,.14),e.lineWidth=10;for(let b=96;b<48+r-20;b+=68)e.beginPath(),e.moveTo(b,42),e.lineTo(b,o-12),e.stroke();e.restore(),ie(e,48,412,r,120,4,{fill:"#d8be98",stroke:g.ink,lineWidth:2.2,watercolorSeed:41,variationHex:g.woodLight}),ie(e,48,o,r,i-o-34,16,{fill:"#be8e66",stroke:g.ink,lineWidth:2.8,watercolorSeed:50,variationHex:g.woodWarm});for(let b=o+42;b<i-42;b+=44)xe(e,56,b,48+r-8,b,{color:De(g.woodDark,.45),width:1.6,wobble:1.4,segments:18,seed:b});const h=t/2,l=235,c=240,u=260;e.save(),e.globalCompositeOperation="destination-out",e.beginPath(),e.arc(h,l-20,c/2,Math.PI,0),e.lineTo(h+c/2,l+u/2-20),e.lineTo(h-c/2,l+u/2-20),e.closePath(),e.fill(),e.restore(),e.save(),e.strokeStyle=g.ink,e.lineWidth=8,e.beginPath(),e.arc(h,l-20,c/2,Math.PI,0),e.lineTo(h+c/2,l+u/2-20),e.lineTo(h-c/2,l+u/2-20),e.closePath(),e.stroke(),e.strokeStyle=g.woodLight,e.lineWidth=4,e.stroke(),xe(e,h,l-c/2-20,h,l+u/2-20,{width:5,wobble:.8,seed:3}),xe(e,h-c/2,l+10,h+c/2,l+10,{width:5,wobble:.8,seed:4}),ie(e,h-c/2-18,l+u/2-24,c+36,22,6,{fill:g.woodLight,stroke:g.ink,lineWidth:2.5});const d=520,f=235;e.save(),e.strokeStyle=g.treeGreen,e.lineWidth=18,e.beginPath(),e.arc(d,f,34,0,Math.PI*2),e.stroke(),e.strokeStyle=g.ink,e.lineWidth=2.2,e.beginPath(),e.arc(d,f,43,0,Math.PI*2),e.stroke(),e.beginPath(),e.arc(d,f,25,0,Math.PI*2),e.stroke(),e.fillStyle=g.xmasRed,e.beginPath(),e.arc(d,f-34,9,0,Math.PI*2),e.fill(),e.stroke(),e.restore(),e.restore(),e.save(),e.beginPath(),e.ellipse(t*.48,655,410,92,0,0,Math.PI*2),Je(e,t*.48-420,555,840,200,g.rugRed,{alpha:.88,blooms:9,seed:61,variationHex:"#cf6452"}),e.strokeStyle=g.ink,e.lineWidth=2.8,e.stroke(),e.strokeStyle=g.rugCream,e.lineWidth=6,e.setLineDash([16,10]),e.beginPath(),e.ellipse(t*.48,655,360,68,0,0,Math.PI*2),e.stroke(),e.restore();const _=175,v=265;ie(e,_,v,265,295,14,{fill:g.hearthStone,stroke:g.ink,lineWidth:2.8,watercolorSeed:70,variationHex:g.hearthStoneDark}),ie(e,_+45,32,175,240,6,{fill:g.hearthStone,stroke:g.ink,lineWidth:2.6,watercolorSeed:71,variationHex:g.hearthStoneDark}),ie(e,_-24,v-18,313,30,8,{fill:g.woodWarm,stroke:g.ink,lineWidth:2.8}),ie(e,_+52,v+85,160,200,74,{fill:"#33221a",stroke:g.ink,lineWidth:3}),[{x:_+42,col:g.xmasRed},{x:_+128,col:g.treeGreen},{x:_+206,col:g.xmasRed}].forEach((b,A)=>{e.save(),e.translate(b.x,v+24+(A===1?6:0)),e.rotate((A-1)*.08),e.fillStyle=b.col,e.strokeStyle=g.ink,e.lineWidth=2.4,e.beginPath(),e.roundRect(-14,0,28,52,8),e.roundRect(-14,38,42,22,10),e.fill(),e.stroke(),e.fillStyle=g.xmasCream,e.beginPath(),e.roundRect(-17,-4,34,15,6),e.fill(),e.stroke(),e.restore()});const p=(b,A,T,B,R,C)=>{ie(e,b,A,T,B,6,{fill:R,stroke:g.ink,lineWidth:2.2}),e.fillStyle=C,e.fillRect(b+T*.42,A,T*.16,B),e.fillRect(b,A+B*.4,T,B*.18)};p(1040,522,68,58,g.xmasRed,g.xmasGold),p(1235,530,58,50,g.flowerBlue,g.xmasCream),p(1095,542,52,42,g.xmasGold,g.xmasRed),ie(e,880,155,110,128,6,{fill:g.paperLight,stroke:g.woodDark,lineWidth:5}),Rt(e,945,200,16,{lineWidth:1.5}),Ye(e,912,208,9,{lineWidth:1.4,seed:88}),e.strokeStyle=g.ink,e.lineWidth=1.6,xe(e,895,250,975,248,{width:1.6,wobble:1.5,seed:99})}_paintSofa(e,t,i){e.fillStyle=g.woodDark,e.strokeStyle=g.ink,e.lineWidth=3,e.fillRect(58,224,24,34),e.fillRect(t-82,224,24,34),ie(e,42,34,t-84,138,34,{fill:g.sofaSage,stroke:g.ink,lineWidth:3.4,watercolorSeed:81,variationHex:g.sofaShade}),ie(e,56,134,(t-118)/2,74,18,{fill:"#8da185",stroke:g.ink,lineWidth:3,watercolorSeed:82}),ie(e,62+(t-118)/2,134,(t-118)/2,74,18,{fill:"#8da185",stroke:g.ink,lineWidth:3,watercolorSeed:83}),e.save(),e.fillStyle=g.xmasRed,e.strokeStyle=g.ink,e.lineWidth=2.6,e.beginPath(),e.moveTo(310,34),e.quadraticCurveTo(360,26,405,42),e.quadraticCurveTo(418,96,396,146),e.quadraticCurveTo(352,138,314,148),e.quadraticCurveTo(302,92,310,34),e.closePath(),e.fill(),e.stroke(),e.restore(),e.save(),e.translate(105,118),e.rotate(-.18),ie(e,-32,-28,64,56,14,{fill:g.xmasCream,stroke:g.ink,lineWidth:2.6}),e.restore(),ie(e,18,108,48,120,20,{fill:g.sofaShade,stroke:g.ink,lineWidth:3.2}),ie(e,t-66,108,48,120,20,{fill:g.sofaShade,stroke:g.ink,lineWidth:3.2})}_paintWindow(e,t,i,a,s){const r=Mt(this.season.skyNight,this.season.skyDay,s.daylight);e.fillStyle=r,e.fillRect(0,0,t,i);const o=Math.max(0,1-s.daylight*1.15);o>.05&&(e.save(),e.globalAlpha=o,Rt(e,t*.65,i*.28,30,{angle:-.45}),Ye(e,t*.34,i*.32,14,{seed:23,lineWidth:1.8}),Ye(e,t*.5,i*.18,8,{seed:7,lineWidth:1.4}),e.restore()),e.fillStyle="#e7edf2",e.strokeStyle=g.inkSoft,e.lineWidth=2,e.beginPath(),e.moveTo(0,i*.72),e.quadraticCurveTo(t*.3,i*.6,t*.62,i*.72),e.quadraticCurveTo(t*.85,i*.64,t,i*.74),e.lineTo(t,i),e.lineTo(0,i),e.closePath(),e.fill(),e.stroke(),e.fillStyle="#ffffff";for(const h of this._snowFlakes){const l=(h.x+Math.sin(a*.9+h.phase)*.03)%1*t,c=(h.y+a*h.speed)%1*i;e.beginPath(),e.arc(l,c,h.size,0,Math.PI*2),e.fill()}}_paintFireplace(e,t,i,a){const s=1+this.fireBoost*.55,r=Math.sin(a*9.5)*6,o=Math.cos(a*13.1)*5,h=t/2,l=i*.72,c=e.createRadialGradient(h,l-26,8,h,l-26,125*s);c.addColorStop(0,"rgba(247, 180, 74, 0.52)"),c.addColorStop(1,"rgba(247, 140, 54, 0)"),e.fillStyle=c,e.beginPath(),e.arc(h,l-26,125*s,0,Math.PI*2),e.fill(),e.fillStyle=g.woodDark,e.strokeStyle=g.ink,e.lineWidth=2.6,e.beginPath(),e.roundRect(h-56,l-12,112,22,8),e.fill(),e.stroke(),e.fillStyle=g.fireOrange,e.beginPath(),e.moveTo(h-38,l-6),e.quadraticCurveTo(h-30,l-72*s+r,h+o,l-94*s),e.quadraticCurveTo(h+34,l-68*s-r,h+38,l-6),e.closePath(),e.fill(),e.stroke(),e.fillStyle=g.fireYellow,e.beginPath(),e.moveTo(h-19,l-6),e.quadraticCurveTo(h-10,l-46*s-r,h+r*.5,l-62*s),e.quadraticCurveTo(h+16,l-44*s+o,h+20,l-6),e.closePath(),e.fill()}_paintTree(e,t,i,a){const s=t/2,r=this._treeShake>0?Math.sin(a*32)*8*this._treeShake:0;e.save(),e.translate(s+r,0),ie(e,-28,i-105,56,70,6,{fill:g.woodWarm,stroke:g.ink,lineWidth:3}),[{y:i-100,width:175,height:155},{y:i-195,width:145,height:145},{y:i-290,width:112,height:135},{y:i-380,width:78,height:120}].forEach((l,c)=>{e.beginPath(),e.moveTo(0,l.y-l.height),e.quadraticCurveTo(l.width*.65,l.y-l.height*.35,l.width,l.y),e.quadraticCurveTo(0,l.y+22,-l.width,l.y),e.quadraticCurveTo(-l.width*.65,l.y-l.height*.35,0,l.y-l.height),e.closePath(),Je(e,-l.width,l.y-l.height,l.width*2,l.height+24,g.treeGreen,{alpha:.96,blooms:4,seed:200+c,variationHex:g.treeGreenLight}),e.strokeStyle=g.ink,e.lineWidth=3.2,e.stroke()}),e.strokeStyle=g.xmasGold,e.lineWidth=4,e.setLineDash([8,6]),[i-145,i-245,i-335].forEach((l,c)=>{const u=128-c*32;e.beginPath(),e.moveTo(-u,l-12),e.quadraticCurveTo(0,l+24,u,l-12),e.stroke()}),e.setLineDash([]),[{x:-75,y:i-135,c:g.xmasRed},{x:45,y:i-120,c:g.xmasGold},{x:-18,y:i-165,c:g.xmasCream},{x:82,y:i-155,c:g.xmasRed},{x:-62,y:i-225,c:g.xmasGold},{x:35,y:i-215,c:g.flowerBlue},{x:-15,y:i-265,c:g.xmasRed},{x:52,y:i-295,c:g.xmasGold},{x:-34,y:i-335,c:g.xmasCream},{x:16,y:i-365,c:g.xmasRed},{x:-8,y:i-412,c:g.xmasGold}].forEach((l,c)=>{const u=this.lightsOn?.55+.45*Math.sin(a*3.2+c*1.1):.25;this.lightsOn&&(e.fillStyle=De(l.c,u*.42),e.beginPath(),e.arc(l.x,l.y,18,0,Math.PI*2),e.fill()),e.fillStyle=l.c,e.strokeStyle=g.ink,e.lineWidth=2,e.beginPath(),e.arc(l.x,l.y,9,0,Math.PI*2),e.fill(),e.stroke()}),Ye(e,0,i-505,34,{seed:25,lineWidth:2.8}),e.restore()}_paintGarland(e,t,i,a){e.save(),e.strokeStyle=g.ink,e.lineWidth=3.2,e.beginPath(),e.moveTo(40,26),e.quadraticCurveTo(t*.25,118,t*.5,42),e.quadraticCurveTo(t*.75,118,t-40,26),e.stroke();const s=16;for(let r=1;r<s;r++){const o=r/s,h=o<.5?o*2:(o-.5)*2,l=40+(t-80)*o,c=(1-h)*(1-h)*28+2*(1-h)*h*118+h*h*38,u=[g.starYellow,g.xmasRed,g.xmasCream],d=u[r%u.length],f=this.lightsOn?.55+.45*Math.sin(a*2.8+r):.2;if(this.lightsOn){const _=e.createRadialGradient(l,c+10,2,l,c+10,26);_.addColorStop(0,De(d,.75*f)),_.addColorStop(1,De(d,0)),e.fillStyle=_,e.beginPath(),e.arc(l,c+10,26,0,Math.PI*2),e.fill()}e.fillStyle=this.lightsOn?d:"#b7afa1",e.strokeStyle=g.ink,e.lineWidth=2,e.beginPath(),e.arc(l,c+10,7,0,Math.PI*2),e.fill(),e.stroke()}e.restore()}_paintTV(e,t,i,a){e.fillStyle=g.woodDark,e.strokeStyle=g.ink,e.lineWidth=3,xe(e,88,i-58,66,i-14,{width:9,color:g.woodDark,wobble:.5}),xe(e,t-88,i-58,t-66,i-14,{width:9,color:g.woodDark,wobble:.5}),ie(e,36,48,t-72,i-102,22,{fill:g.woodWarm,stroke:g.ink,lineWidth:3.4,watercolorSeed:95,variationHex:g.woodLight}),xe(e,t*.5,48,t*.36,12,{width:3.2,wobble:.8}),xe(e,t*.5,48,t*.64,14,{width:3.2,wobble:.8});const s=58,r=70,o=t-160,h=i-146,l=Js[this.channelIndex];if(e.save(),e.beginPath(),e.roundRect(s,r,o,h,16),e.clip(),l.id==="snow-night"){e.fillStyle="#53688a",e.fillRect(s,r,o,h),Rt(e,s+o*.72,r+42,16,{lineWidth:1.5}),Ye(e,s+48,r+36,10,{lineWidth:1.2,seed:5}),e.fillStyle="#ffffff";for(let c=0;c<12;c++){const u=s+(c*29+a*18)%o,d=r+(c*37+a*24)%h;e.beginPath(),e.arc(u,d,3,0,Math.PI*2),e.fill()}e.fillStyle="#2d4039",e.beginPath(),e.moveTo(s+o*.32,r+h),e.lineTo(s+o*.44,r+h-56),e.lineTo(s+o*.56,r+h),e.fill()}else if(l.id==="hearts"){e.fillStyle="#e7b5a8",e.fillRect(s,r,o,h);const c=Math.sin(a*2.5)*10;e.fillStyle="#cf524a",e.strokeStyle=g.ink,e.lineWidth=2,e.beginPath(),e.arc(s+o*.42,r+h*.5+c,16,0,Math.PI*2),e.arc(s+o*.56,r+h*.5+c,16,0,Math.PI*2),e.fill()}else if(l.id==="stars"){e.fillStyle="#394664",e.fillRect(s,r,o,h);for(let c=0;c<4;c++){const u=s+42+c*44,d=r+52+Math.sin(a*2+c)*14;Ye(e,u,d,10+c%2*5,{seed:c+10,lineWidth:1.4})}}else{e.fillStyle="#5c3322",e.fillRect(s,r,o,h);const c=Math.sin(a*10)*6;e.fillStyle=g.fireOrange,e.beginPath(),e.ellipse(s+o/2,r+h-22,34,48+c,0,0,Math.PI*2),e.fill(),e.fillStyle=g.fireYellow,e.beginPath(),e.ellipse(s+o/2,r+h-16,18,28-c*.5,0,0,Math.PI*2),e.fill()}e.restore(),ie(e,s,r,o,h,16,{stroke:g.ink,lineWidth:3}),e.fillStyle=g.xmasCream,e.strokeStyle=g.ink,e.lineWidth=2.4,e.beginPath(),e.arc(t-68,108,14,0,Math.PI*2),e.fill(),e.stroke(),e.beginPath(),e.arc(t-68,154,14,0,Math.PI*2),e.fill(),e.stroke()}handleInteractableClick(e){const t=e.userData.interactableType;return t==="tv"?(this.channelIndex=(this.channelIndex+1)%Js.length,this.ctx.audio.playClickSoft(),this.ctx.effects.spawnEmote("note",2.85,-.35,{count:2,scale:.45}),`TV: ${Js[this.channelIndex].label}`):t==="tree"?(this._treeShake=1,this.ctx.audio.playBell(),this.ctx.effects.spawnEmote("sparkle",4.55,.8,{count:5,scale:.48}),"Albero scintillante!"):t==="lights"?(this.lightsOn=!this.lightsOn,this.ctx.audio.playClickSoft(),this.lightsOn?"Lucine accese":"Lucine spente"):t==="fireplace"?(this.fireBoost=1,this.ctx.audio.playSparkle(),this.ctx.effects.spawnEmote("sparkle",-4.15,-.6,{count:3,scale:.4}),"Fuoco ravvivato!"):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient(null,0)}update(e,t,i){this.fireBoost>0&&(this.fireBoost=Math.max(0,this.fireBoost-e*.45)),this._treeShake>0&&(this._treeShake=Math.max(0,this._treeShake-e*1.4)),Ge(this._windowSky,(s,r,o)=>this._paintWindow(s,r,o,t,i)),Ge(this._fireMesh,(s,r,o)=>this._paintFireplace(s,r,o,t)),Ge(this._treeMesh,(s,r,o)=>this._paintTree(s,r,o,t)),Ge(this._garlandMesh,(s,r,o)=>this._paintGarland(s,r,o,t)),Ge(this._tvMesh,(s,r,o)=>this._paintTV(s,r,o,t));const a=1-i.daylight;this._warmGlow.material.opacity=this.lightsOn?.35+a*.55+this.fireBoost*.2:.15+a*.15,this.ctx.engine.setAmbientWash("#241c28",a*.16)}}class Ip extends $t{constructor(e){super("orchard-garden",e),this.anchors={left:{x:-2.25,y:-2.05},right:{x:2.35,y:-2.05},centerLeft:{x:-.9,y:-1.8},centerRight:{x:.9,y:-1.8},benchLeft:{x:-.55,y:-1.55},benchRight:{x:.55,y:-1.55},treeApple:{x:-4.15,y:-1.9},treePear:{x:3.9,y:-1.9},snackSpot:{x:-.2,y:-2.05},napSpot:{x:0,y:-1.55},stargazeLeft:{x:-.8,y:-1.6},stargazeRight:{x:.8,y:-1.6}},this.bounds={minX:-5,maxX:5,minY:-2.4,maxY:-1.2},this._lastSkyKey="",this._treeShake={apple:0,pear:0,peach:0},this._buildLayers()}_buildLayers(){const e=ve(512,256,28,14,(i,a,s)=>{i.fillStyle=g.paper,i.fillRect(0,0,a,s)},{z:-7,transparent:!1});this.group.add(e),this._skyMesh=ve(1024,512,14,7.2,()=>{},{z:-4.8}),this._skyMesh.position.y=.7,this.group.add(this._skyMesh),this._celestialMesh=ve(1024,512,13.4,6.8,()=>{},{z:-3.2}),this._celestialMesh.position.y=.85,this.group.add(this._celestialMesh),this._groundMesh=ve(1280,520,15.2,5.4,()=>{},{z:-2}),this._groundMesh.position.y=-2,this.group.add(this._groundMesh),this._appleTree=ve(380,440,3.8,4.4,()=>{},{z:-1.2}),this._appleTree.position.set(-4.35,-.05,-1.2),this._appleTree.userData.interactableType="tree-apple",this.group.add(this._appleTree),this.interactables.push(this._appleTree),this._peachTree=ve(340,400,3.4,4,()=>{},{z:-1.5}),this._peachTree.position.set(-1.75,.25,-1.5),this._peachTree.userData.interactableType="tree-peach",this.group.add(this._peachTree),this.interactables.push(this._peachTree),this._pearTree=ve(380,440,3.8,4.4,()=>{},{z:-1.2}),this._pearTree.position.set(4.15,-.02,-1.2),this._pearTree.userData.interactableType="tree-pear",this.group.add(this._pearTree),this.interactables.push(this._pearTree);const t=ve(420,200,3.5,1.7,(i,a,s)=>this._paintBenchAndBasket(i,a,s),{z:-.6});t.position.set(.35,-1.35,-.6),this.group.add(t)}_paintSkyWash(e,t,i,a,s){const r=Qt(409);e.save(),e.beginPath();const o=52,h=30;e.moveTo(o,h);for(let l=o;l<=t-o;l+=64)e.lineTo(l,h+(r()-.5)*16);for(let l=h;l<=i-h;l+=48)e.lineTo(t-o+(r()-.5)*24,l);for(let l=t-o;l>=o;l-=64)e.lineTo(l,i-h+(r()-.5)*14);for(let l=i-h;l>=h;l-=48)e.lineTo(o+(r()-.5)*22,l);e.closePath(),Je(e,o,h,t-o*2,i-h*2,a,{alpha:.8,blooms:12,seed:409,variationHex:s>.2?"#f0c29e":g.paperLight,edgeBleed:!1}),e.restore()}_paintCelestial(e,t,i,a,s){const r=a.daylight,o=a.hour;if(r>.45){const l=Math.min(1,(r-.45)/.35),c=Math.max(0,Math.min(1,(o-6)/13)),u=t*(.22+c*.56),d=i*(.5-Math.sin(c*Math.PI)*.32);e.save(),e.globalAlpha=l*.92;const f=e.createRadialGradient(u,d,10,u,d,84);f.addColorStop(0,"rgba(248, 224, 130, 0.9)"),f.addColorStop(.55,"rgba(248, 214, 128, 0.32)"),f.addColorStop(1,"rgba(248, 214, 128, 0)"),e.fillStyle=f,e.beginPath(),e.arc(u,d,84,0,Math.PI*2),e.fill(),e.fillStyle="#f6d872",e.strokeStyle=g.ink,e.lineWidth=2.4,Dt(e,u,d,32,32,{points:14,wobble:.04,seed:15}),e.fill(),e.stroke(),e.fillStyle=De(g.paperLight,.72);const _=s*3.5%(t+200),v=(m,p,b)=>{e.beginPath(),e.ellipse(m,p,48*b,18*b,0,0,Math.PI*2),e.ellipse(m-24*b,p+4*b,28*b,14*b,0,0,Math.PI*2),e.ellipse(m+24*b,p+4*b,30*b,14*b,0,0,Math.PI*2),e.fill()};v((160+_)%(t+180)-90,118,1),v((680+_*.65)%(t+180)-90,152,.85),e.restore()}const h=Math.max(0,Math.min(1,(.55-r)/.35));if(h>.05){e.save(),e.globalAlpha=h;const{x:l,y:c}=bn(o,t,i),u=e.createRadialGradient(l,c,12,l,c,92);u.addColorStop(0,"rgba(255, 244, 178, 0.78)"),u.addColorStop(.5,"rgba(248, 228, 130, 0.28)"),u.addColorStop(1,"rgba(248, 228, 130, 0)"),e.fillStyle=u,e.beginPath(),e.arc(l,c,92,0,Math.PI*2),e.fill(),Rt(e,l,c,40,{fill:"#ffea80",angle:-.45});const d=t*.38,f=i*.3,_=e.createRadialGradient(d,f,6,d,f,52);_.addColorStop(0,"rgba(255, 242, 165, 0.6)"),_.addColorStop(1,"rgba(255, 242, 165, 0)"),e.fillStyle=_,e.beginPath(),e.arc(d,f,52,0,Math.PI*2),e.fill(),Ye(e,d,f,32,{fill:"#ffeb82",seed:23,lineWidth:2.5}),Ye(e,t*.52,i*.18,11,{fill:"#ffea80",seed:11,lineWidth:1.6}),Ye(e,t*.78,i*.38,10,{fill:"#ffea80",seed:19,lineWidth:1.6}),e.restore()}}_paintGround(){const e=this.season,t=e.id==="winter"||e.id==="december-christmas",i=t?"#dfe4e2":e.id==="autumn"?"#c59d5e":"#8fb169",a=t?"#f5f6f4":e.id==="autumn"?"#dfc185":"#b7ce94";Ge(this._groundMesh,(s,r,o)=>{var c;s.save(),s.beginPath(),s.moveTo(40,210),s.quadraticCurveTo(r*.28,155,r*.55,178),s.quadraticCurveTo(r*.82,158,r-40,212),s.quadraticCurveTo(r*.86,400,r*.5,392),s.quadraticCurveTo(r*.14,405,40,210),s.closePath(),Je(s,30,140,r-60,270,i,{alpha:.84,blooms:12,seed:707,variationHex:a,edgeBleed:!1}),s.restore(),s.save(),s.strokeStyle=g.woodDark,s.fillStyle=g.woodLight,s.lineWidth=2;for(let u=130;u<r-130;u+=58)ie(s,u,148,12,46,3,{fill:g.woodLight,stroke:g.ink,lineWidth:1.8});xe(s,118,160,r-118,158,{width:5,color:g.woodLight,wobble:1.4,seed:3}),xe(s,118,178,r-118,176,{width:5,color:g.woodLight,wobble:1.4,seed:4}),xe(s,118,160,r-118,158,{width:1.8,color:g.ink,wobble:1.4,seed:3}),s.restore(),s.save(),s.beginPath(),s.moveTo(r*.42,186),s.quadraticCurveTo(r*.56,250,r*.45,330),s.quadraticCurveTo(r*.36,370,r*.38,395),s.lineTo(r*.58,395),s.quadraticCurveTo(r*.56,355,r*.61,315),s.quadraticCurveTo(r*.66,250,r*.52,186),s.closePath(),Je(s,r*.35,180,360,220,"#e8d7ba",{alpha:.78,blooms:6,seed:712,variationHex:"#f5ecda",edgeBleed:!1}),s.restore(),xe(s,64,196,r-64,194,{width:2.2,wobble:2.6,segments:24,seed:70});const h=(c=e.flowerColors)!=null&&c.length?e.flowerColors:[g.flowerPink,g.flowerBlue];[{x:180,y:270,sz:12},{x:265,y:318,sz:10},{x:370,y:256,sz:11},{x:870,y:260,sz:11},{x:960,y:314,sz:13},{x:1090,y:278,sz:10}].forEach((u,d)=>{tr(s,u.x,u.y,u.sz,h[d%h.length],{stemHeight:20,seed:d*19+5})})})}_paintTree(e,t,i,a,s){const r=this.season,o=r.id==="autumn",h=r.id==="spring",l=r.id==="winter"||r.id==="december-christmas",c=l?"#c8d6cf":o?a==="peach"?"#d98a4a":"#c97938":h&&a==="peach"?"#ebb3bc":"#6a965a",u=l?"#eef3f0":o?"#ebc06e":h&&a==="peach"?"#f8d7dc":"#98ba78",d=a==="apple"?"#d65242":a==="pear"?"#c8cf62":"#ed9356",f=this._treeShake[a]>0?Math.sin(s*28)*7*this._treeShake[a]:0;e.save(),e.translate(t/2+f,0),e.fillStyle=g.woodWarm,e.strokeStyle=g.ink,e.lineWidth=3,e.beginPath(),e.moveTo(-24,i-24),e.quadraticCurveTo(-18,i-130,-14,i-210),e.lineTo(16,i-210),e.quadraticCurveTo(18,i-130,28,i-24),e.closePath(),e.fill(),e.stroke(),[{x:0,y:150,rx:112,ry:88,seed:11},{x:-64,y:185,rx:72,ry:60,seed:12},{x:66,y:182,rx:74,ry:62,seed:13},{x:0,y:108,rx:76,ry:58,seed:14}].forEach(m=>{Dt(e,m.x,m.y,m.rx,m.ry,{points:16,wobble:.08,seed:m.seed}),Je(e,m.x-m.rx,m.y-m.ry,m.rx*2,m.ry*2,c,{alpha:.94,blooms:4,seed:m.seed+a.length*7,variationHex:u,edgeBleed:!1}),e.strokeStyle=g.ink,e.lineWidth=2.5,e.stroke()}),l||[{x:-58,y:168},{x:-16,y:122},{x:42,y:148},{x:68,y:196},{x:-24,y:204},{x:18,y:190}].forEach((m,p)=>{const b=Math.sin(s*1.8+p)*2;e.save(),e.translate(m.x+b,m.y),e.fillStyle=d,e.strokeStyle=g.ink,e.lineWidth=2,e.beginPath(),a==="pear"?(e.ellipse(0,4,11,13,0,0,Math.PI*2),e.ellipse(0,-5,7,8,0,0,Math.PI*2)):e.arc(0,0,12,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=g.grassGreen,e.beginPath(),e.ellipse(6,-12,6,3.5,-.5,0,Math.PI*2),e.fill(),e.stroke(),e.restore()}),e.restore()}_paintBenchAndBasket(e,t,i){ie(e,42,48,224,34,8,{fill:g.woodLight,stroke:g.ink,lineWidth:2.6}),ie(e,32,92,244,24,7,{fill:g.woodWarm,stroke:g.ink,lineWidth:2.6}),xe(e,64,48,64,152,{width:8,color:g.woodDark,wobble:.4}),xe(e,244,48,244,152,{width:8,color:g.woodDark,wobble:.4}),e.save(),e.translate(332,126),e.fillStyle="#c99b63",e.strokeStyle=g.ink,e.lineWidth=2.5,e.beginPath(),e.roundRect(-38,-14,76,46,12),e.fill(),e.stroke(),e.beginPath(),e.arc(0,-14,28,Math.PI,0),e.stroke(),[{x:-16,y:-14,c:"#d65242"},{x:4,y:-18,c:"#ed9356"},{x:18,y:-12,c:"#c8cf62"}].forEach(s=>{e.fillStyle=s.c,e.beginPath(),e.arc(s.x,s.y,11,0,Math.PI*2),e.fill(),e.stroke()}),e.restore()}handleInteractableClick(e){const t=e.userData.interactableType;if(t==="tree-apple"||t==="tree-pear"||t==="tree-peach"){const i=t.replace("tree-","");this._treeShake[i]=1;const a=e.position.x+(Math.random()-.5)*1.1,s=-1.95;if(this.ctx.memory&&this.ctx.memory.incrementStat("fruitHarvested",1),this.ctx.episodic){const o=i==="apple"?"mela":i==="pear"?"pera":"pesca";this.ctx.episodic.remember("harvest",`Raccolto una ${o} nel frutteto 🍎`)}return this.ctx.onOrchardFruitDrop?this.ctx.onOrchardFruitDrop(a,s,i):this.ctx.effects.spawnEmote("apple",a,s+.6,{count:1,scale:.5}),i==="apple"?"Una mela fresca!":i==="pear"?"Una pera dolce!":"Una pesca matura!"}return null}mount(e){super.mount(e),this._lastSkyKey="",this._paintGround(),this.ctx.effects.configureAmbient(e.ambientParticle,e.ambientCount||12,{width:14,height:9})}update(e,t,i){["apple","pear","peach"].forEach(o=>{this._treeShake[o]>0&&(this._treeShake[o]=Math.max(0,this._treeShake[o]-e*1.6))});const a=this.season,s=Mt(a.skyNight,a.skyDay,i.daylight),r=`${a.id}_${Math.round(i.daylight*20)}`;r!==this._lastSkyKey&&(this._lastSkyKey=r,Ge(this._skyMesh,(o,h,l)=>this._paintSkyWash(o,h,l,s,i.warmth))),Ge(this._celestialMesh,(o,h,l)=>this._paintCelestial(o,h,l,i,t)),Ge(this._appleTree,(o,h,l)=>this._paintTree(o,h,l,"apple",t)),Ge(this._peachTree,(o,h,l)=>this._paintTree(o,h,l,"peach",t)),Ge(this._pearTree,(o,h,l)=>this._paintTree(o,h,l,"pear",t)),this.ctx.engine.setAmbientWash("#24304a",(1-i.daylight)*.16)}}class Dp extends $t{constructor(e){super("bedroom",e),this.lampOn=!0,this.anchors={bedLeft:{x:-.82,y:-.16},bedRight:{x:.72,y:-.16},napSpot:{x:-.05,y:-.16},centerLeft:{x:-.82,y:-.16},centerRight:{x:.72,y:-.16},rugLeft:{x:-1.1,y:-2.05},rugRight:{x:1,y:-2.05},snackSpot:{x:0,y:-2.05}},this.bounds={minX:-4.2,maxX:4.2,minY:-2.35,maxY:-.65},this._buildRoom()}_buildRoom(){const e=ve(512,256,28,14,(h,l,c)=>{h.fillStyle=g.paper,h.fillRect(0,0,l,c)},{z:-8,transparent:!1});this.group.add(e),this._windowSky=ve(512,512,3.8,4,()=>{},{z:-5.5}),this._windowSky.position.set(3.55,1.35,-5.5),this.group.add(this._windowSky);const t=ve(1440,810,14.8,8.3,(h,l,c)=>this._paintStaticRoom(h,l,c),{z:-3});t.position.y=-.05,this.group.add(t);const i=ve(680,360,5.6,3,(h,l,c)=>this._paintBedBack(h,l,c),{z:-.5});i.position.set(-.05,-.95,-.5),this.group.add(i),this._lampMesh=ve(280,380,2.3,3.1,()=>{},{z:-.2}),this._lampMesh.position.set(-3.9,-.65,-.2),this._lampMesh.userData.interactableType="lamp",this.group.add(this._lampMesh),this.interactables.push(this._lampMesh);const a=ve(620,180,5.1,1.5,(h,l,c)=>this._paintBlanketFront(h,l,c),{z:3.2});a.position.set(-.05,-1.68,3.2),this.group.add(a);const s=document.createElement("canvas");s.width=512,s.height=256;const r=s.getContext("2d"),o=r.createRadialGradient(135,118,12,165,130,240);o.addColorStop(0,"rgba(255, 222, 138, 0.44)"),o.addColorStop(.5,"rgba(255, 198, 108, 0.16)"),o.addColorStop(1,"rgba(255, 198, 108, 0)"),r.fillStyle=o,r.fillRect(0,0,512,256),this._lampGlow=ve(512,256,15,8.5,()=>{},{z:14}),this._lampGlow.material.map=new er(s),this._lampGlow.material.map.colorSpace=St,this._lampGlow.material.needsUpdate=!0,this.group.add(this._lampGlow)}_paintStaticRoom(e,t,i){const r=t-96,o=530;ie(e,48,30,r,o-30,20,{fill:"#eae1d7",stroke:g.ink,lineWidth:3,watercolorSeed:88,variationHex:"#d5cdc4"}),e.fillStyle=De(g.woodLight,.14);for(let d=78;d<o-30;d+=54)for(let f=96;f<t-96;f+=72)e.beginPath(),e.arc(f+d/54%2*32,d,4.5,0,Math.PI*2),e.fill();ie(e,48,o,r,i-o-34,16,{fill:"#b78d6a",stroke:g.ink,lineWidth:2.8,watercolorSeed:90,variationHex:g.woodWarm});for(let d=o+42;d<i-42;d+=44)xe(e,56,d,48+r-8,d,{color:De(g.woodDark,.4),width:1.5,wobble:1.2,segments:16,seed:d});const h=1066,l=235,c=240,u=265;e.save(),e.globalCompositeOperation="destination-out",e.beginPath(),e.arc(h,l-22,c/2,Math.PI,0),e.lineTo(h+c/2,l+u/2-22),e.lineTo(h-c/2,l+u/2-22),e.closePath(),e.fill(),e.restore(),e.save(),e.strokeStyle=g.ink,e.lineWidth=8,e.beginPath(),e.arc(h,l-22,c/2,Math.PI,0),e.lineTo(h+c/2,l+u/2-22),e.lineTo(h-c/2,l+u/2-22),e.closePath(),e.stroke(),e.strokeStyle=g.woodLight,e.lineWidth=4,e.stroke(),xe(e,h,l-c/2-22,h,l+u/2-22,{width:4.5,wobble:.7}),xe(e,h-c/2,l+12,h+c/2,l+12,{width:4.5,wobble:.7}),ie(e,h-c/2-18,l+u/2-24,c+36,22,6,{fill:g.woodLight,stroke:g.ink,lineWidth:2.5}),e.restore(),ie(e,645,108,140,128,8,{fill:"#9aa8be",stroke:g.woodDark,lineWidth:6,watercolorSeed:23,variationHex:"#7d8fa8"}),Rt(e,738,152,20,{lineWidth:1.8}),Ye(e,682,162,12,{lineWidth:1.5,seed:23}),e.save(),e.beginPath(),e.ellipse(t*.49,655,360,74,0,0,Math.PI*2),Je(e,t*.49-370,575,740,160,"#d7cbb5",{alpha:.9,blooms:7,seed:91,variationHex:"#efe5d2"}),e.strokeStyle=g.ink,e.lineWidth=2.6,e.stroke(),e.restore()}_paintBedBack(e,t,i){ie(e,64,30,t-128,168,42,{fill:g.woodWarm,stroke:g.ink,lineWidth:3.6,watercolorSeed:120,variationHex:g.woodLight}),ie(e,48,162,t-96,156,28,{fill:g.paperLight,stroke:g.ink,lineWidth:3.2}),ie(e,112,118,198,86,30,{fill:"#fcf6ea",stroke:g.ink,lineWidth:2.8,watercolorSeed:122,variationHex:"#eadec9"}),ie(e,368,118,198,86,30,{fill:"#fcf6ea",stroke:g.ink,lineWidth:2.8,watercolorSeed:123,variationHex:"#eadec9"}),e.fillStyle=g.woodDark,e.strokeStyle=g.ink,e.lineWidth=3,e.fillRect(68,302,28,38),e.strokeRect(68,302,28,38),e.fillRect(t-96,302,28,38),e.strokeRect(t-96,302,28,38)}_paintBlanketFront(e,t,i){e.save(),e.beginPath(),e.moveTo(28,44),e.quadraticCurveTo(t*.25,18,t*.5,36),e.quadraticCurveTo(t*.75,16,t-28,44),e.lineTo(t-18,i-18),e.quadraticCurveTo(t*.5,i-4,18,i-18),e.closePath(),Je(e,16,14,t-32,i-16,g.sofaSage,{alpha:.96,blooms:7,seed:130,variationHex:g.sofaShade}),e.strokeStyle=g.ink,e.lineWidth=3.2,e.stroke(),e.fillStyle="#f5ead6",e.beginPath(),e.roundRect(24,24,t-48,30,14),e.fill(),e.stroke(),e.restore()}_paintLamp(e,t,i){const a=t/2;if(ie(e,a-72,210,144,128,12,{fill:g.woodWarm,stroke:g.ink,lineWidth:3,watercolorSeed:140,variationHex:g.woodLight}),xe(e,a-58,258,a+58,258,{width:2.2,wobble:.6}),e.fillStyle=g.xmasGold,e.strokeStyle=g.ink,e.lineWidth=2,e.beginPath(),e.arc(a,234,7,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=g.woodLight,e.strokeStyle=g.ink,e.lineWidth=2.6,e.beginPath(),e.ellipse(a,206,26,10,0,0,Math.PI*2),e.fill(),e.stroke(),xe(e,a,198,a,146,{width:6,color:g.woodDark,wobble:.4}),this.lampOn){const s=e.createRadialGradient(a,122,8,a,122,92);s.addColorStop(0,"rgba(255, 224, 130, 0.72)"),s.addColorStop(1,"rgba(255, 210, 110, 0)"),e.fillStyle=s,e.beginPath(),e.arc(a,122,92,0,Math.PI*2),e.fill()}e.fillStyle=this.lampOn?"#f9e3a1":"#cfc5b4",e.strokeStyle=g.ink,e.lineWidth=2.8,e.beginPath(),e.moveTo(a-34,88),e.lineTo(a+34,88),e.lineTo(a+54,148),e.lineTo(a-54,148),e.closePath(),e.fill(),e.stroke()}_paintWindow(e,t,i,a,s){const r=Mt("#5d6f91","#c9dce8",s.daylight);e.fillStyle=r,e.fillRect(0,0,t,i);const o=Math.max(0,1-s.daylight*1.15);if(o>.05){e.save(),e.globalAlpha=o,Rt(e,t*.64,i*.28,32,{angle:-.45});const h=.88+Math.sin(a*2.2)*.12;Ye(e,t*.34,i*.34,16*h,{seed:23,lineWidth:1.8}),Ye(e,t*.5,i*.18,8,{seed:9,lineWidth:1.4}),e.restore()}}handleInteractableClick(e){return e.userData.interactableType==="lamp"?(this.lampOn=!this.lampOn,this.ctx.audio.playClickSoft(),this.lampOn?"Abat-jour accesa":"Buonanotte, luce spenta"):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient(null,0)}update(e,t,i){Ge(this._windowSky,(s,r,o)=>this._paintWindow(s,r,o,t,i)),Ge(this._lampMesh,(s,r,o)=>this._paintLamp(s,r,o));const a=1-i.daylight;this._lampGlow.material.opacity=this.lampOn?.5+a*.45:0,this.ctx.engine.setAmbientWash("#1e2236",this.lampOn?a*.22:a*.42)}}const Qs=[{id:"cocoa",label:"Cioccolata calda",emoji:"☕"},{id:"fruit-pie",label:"Torta alla frutta del frutteto",emoji:"🥧"},{id:"xmas-cookies",label:"Biscotti di Natale",emoji:"🍪"}];class kp extends $t{constructor(e){super("kitchen",e),this.recipeIndex=0,this._bakeFlash=0,this.anchors={left:{x:-1.45,y:-1.85},right:{x:1.25,y:-1.85},centerLeft:{x:-.95,y:-1.85},centerRight:{x:.95,y:-1.85},snackSpot:{x:0,y:-1.95},napSpot:{x:-.1,y:-1.95}},this.bounds={minX:-4.2,maxX:4,minY:-2.4,maxY:-1.45},this._buildRoom()}_buildRoom(){const e=ve(512,256,28,14,(i,a,s)=>{i.fillStyle=g.paper,i.fillRect(0,0,a,s)},{z:-8,transparent:!1});this.group.add(e),this._windowSky=ve(460,460,3.2,3,()=>{},{z:-5.5}),this._windowSky.position.set(.05,1.48,-5.5),this.group.add(this._windowSky);const t=ve(1440,810,14.8,8.3,(i,a,s)=>this._paintStaticRoom(i,a,s),{z:-3});t.position.y=-.05,this.group.add(t),this._stoveMesh=ve(320,300,2.6,2.45,()=>{},{z:-1.4}),this._stoveMesh.position.set(-3.45,-.35,-1.4),this._stoveMesh.userData.interactableType="oven",this.group.add(this._stoveMesh),this.interactables.push(this._stoveMesh),this._treatMesh=ve(300,200,2.3,1.5,()=>{},{z:-.6}),this._treatMesh.position.set(3.55,.56,-.6),this._treatMesh.userData.interactableType="treat",this.group.add(this._treatMesh),this.interactables.push(this._treatMesh)}_paintStaticRoom(e,t,i){const r=t-96,o=530,h=382;ie(e,48,30,r,o-30,20,{fill:"#f4e9d6",stroke:g.ink,lineWidth:3,watercolorSeed:201,variationHex:"#e7d7bc"}),ie(e,60,272,r-24,114,4,{fill:"#f9f4ea",stroke:g.inkSoft,lineWidth:1.6}),e.strokeStyle=De(g.sofaShade,.22),e.lineWidth=1.4;for(let p=96;p<48+r-18;p+=44)e.beginPath(),e.moveTo(p,274),e.lineTo(p,384),e.stroke();for(let p=310;p<384;p+=36)e.beginPath(),e.moveTo(62,p),e.lineTo(48+r-14,p),e.stroke();ie(e,48,o,r,i-o-34,16,{fill:"#c4976d",stroke:g.ink,lineWidth:2.8,watercolorSeed:205,variationHex:g.woodWarm});for(let p=o+42;p<i-42;p+=44)xe(e,56,p,48+r-8,p,{color:De(g.woodDark,.42),width:1.5,wobble:1.2,segments:18,seed:p});const l=66,c=r-36,u=o-h;ie(e,l,h,c,u,10,{fill:"#6e8c68",stroke:g.ink,lineWidth:3,watercolorSeed:210,variationHex:"#557250"}),[82,178,520,622,724,826,928,1030,1132,1234].forEach((p,b)=>{const A=b===1?82:90;ie(e,p,h+26,A,32,4,{fill:"#7d9b77",stroke:g.ink,lineWidth:2}),ie(e,p,h+66,A,70,5,{fill:"#7d9b77",stroke:g.ink,lineWidth:2}),e.fillStyle=g.xmasGold,e.strokeStyle=g.ink,e.lineWidth=1.6,e.beginPath(),e.arc(p+A/2,h+42,4.2,0,Math.PI*2),e.fill(),e.stroke(),e.beginPath(),e.arc(p+(b%2===0?A-14:14),h+86,4.2,0,Math.PI*2),e.fill(),e.stroke()}),ie(e,l-6,h-12,c+12,24,7,{fill:"#c89b6e",stroke:g.ink,lineWidth:2.8,watercolorSeed:212,variationHex:g.woodLight});const f=725,_=225,v=246,m=215;e.save(),e.globalCompositeOperation="destination-out",e.beginPath(),e.roundRect(f-v/2,_-m/2,v,m,28),e.fill(),e.restore(),ie(e,f-v/2,_-m/2,v,m,28,{stroke:g.ink,lineWidth:5.5}),xe(e,f,_-m/2,f,_+m/2,{width:4,wobble:.6}),xe(e,f-v/2,_,f+v/2,_,{width:4,wobble:.6}),ie(e,f-v/2-14,_+m/2-10,v+28,16,5,{fill:g.woodLight,stroke:g.ink,lineWidth:2.4}),ie(e,f+64,_+m/2-42,34,32,6,{fill:"#c87250",stroke:g.ink,lineWidth:2}),e.fillStyle=g.grassGreen,e.beginPath(),e.ellipse(f+74,_+m/2-50,10,14,-.4,0,Math.PI*2),e.ellipse(f+88,_+m/2-52,10,14,.4,0,Math.PI*2),e.fill(),e.stroke(),e.strokeStyle=g.ink,e.lineWidth=6,e.beginPath(),e.moveTo(f-4,h-12),e.lineTo(f-4,h-46),e.arc(f+12,h-46,16,Math.PI,0),e.stroke(),e.strokeStyle=g.xmasGold,e.lineWidth=3,e.stroke(),ie(e,118,152,340,20,6,{fill:"#6e8c68",stroke:g.ink,lineWidth:2.5}),[152,204,260,320,382].forEach((p,b)=>{const A=["#d66552","#e8b95c","#98b473","#b894c8","#f5ecda"][b];ie(e,p,108,34,44,8,{fill:A,stroke:g.ink,lineWidth:2}),e.fillStyle=g.paperLight,e.fillRect(p-2,102,38,10),e.strokeRect(p-2,102,38,10)}),xe(e,138,224,438,224,{width:4,color:g.xmasGold,wobble:.4}),[186,256,336].forEach((p,b)=>{xe(e,p,224,p,248,{width:2.2,color:g.ink}),e.fillStyle=b===2?g.woodLight:"#cc7e54",e.strokeStyle=g.ink,e.lineWidth=2.2,e.beginPath(),e.arc(p,268,b===2?14:20,0,Math.PI*2),e.fill(),e.stroke()}),ie(e,945,152,365,20,6,{fill:"#6e8c68",stroke:g.ink,lineWidth:2.5}),[0,1,2].forEach(p=>{ie(e,982,136-p*10,66,12,6,{fill:g.paperLight,stroke:g.ink,lineWidth:1.8})}),ie(e,1096,106,52,46,18,{fill:g.flowerBlue,stroke:g.ink,lineWidth:2.2}),ie(e,1212,106,46,46,8,{fill:"#c87250",stroke:g.ink,lineWidth:2.2}),e.fillStyle=g.grassGreen;for(let p=0;p<4;p++)e.beginPath(),e.ellipse(1218+p*12,100,10,16,(p-1.5)*.4,0,Math.PI*2),e.fill(),e.stroke();e.beginPath(),e.ellipse(1258,138,8,14,.3,0,Math.PI*2),e.ellipse(1264,166,7,13,.4,0,Math.PI*2),e.fill(),e.stroke(),e.save(),e.beginPath(),e.roundRect(185,616,1070,96,38),Je(e,185,616,1070,96,"#d98f6d",{alpha:.88,blooms:10,seed:215,variationHex:"#efc7ab"}),e.strokeStyle=g.ink,e.lineWidth=2.8,e.stroke(),e.strokeStyle=g.paperLight,e.lineWidth=4.5,e.setLineDash([14,10]),e.beginPath(),e.roundRect(212,634,1016,60,26),e.stroke(),e.restore()}_paintWindow(e,t,i,a,s){var c;const r=(c=this.ctx.weatherSystem)==null?void 0:c.isRaining(),l=Mt(r?"#5b6c84":"#6c7fa0",r?"#b7c6d2":"#d2e2ee",s.daylight);if(e.fillStyle=l,e.fillRect(0,0,t,i),s.daylight<.3&&(Rt(e,t*.68,i*.3,28,{angle:-.45}),Ye(e,t*.3,i*.32,13,{seed:23})),r){e.strokeStyle="rgba(255, 255, 255, 0.55)",e.lineWidth=2;for(let u=0;u<18;u++){const d=(u*53+a*38)%t,f=(u*71+a*210)%i;e.beginPath(),e.moveTo(d,f),e.lineTo(d-6,f+22),e.stroke()}}}_paintStove(e,t,i,a){ie(e,36,98,t-72,174,14,{fill:"#5c7c57",stroke:g.ink,lineWidth:3.2,watercolorSeed:220,variationHex:"#4b6847"});const s=.76+Math.sin(a*5.2)*.14+this._bakeFlash*.2;ie(e,68,150,t-136,90,12,{fill:De(g.fireOrange,s),stroke:g.ink,lineWidth:2.8}),xe(e,82,138,t-82,138,{width:5,color:g.xmasGold,wobble:.3}),[82,128,174,220].forEach(r=>{e.fillStyle=g.xmasGold,e.strokeStyle=g.ink,e.lineWidth=2,e.beginPath(),e.arc(r,118,7.5,0,Math.PI*2),e.fill(),e.stroke()}),ie(e,94,48,108,52,12,{fill:"#c45b43",stroke:g.ink,lineWidth:2.8}),e.strokeStyle=De(g.paperLight,.8),e.lineWidth=4,e.lineCap="round";for(let r=0;r<3;r++){const o=122+r*26,h=40-(a*22+r*14)%36;e.beginPath(),e.arc(o+Math.sin(a*2.5+r)*5,h,7,0,Math.PI*1.4),e.stroke()}}_paintTreat(e,t,i,a){const s=Qs[this.recipeIndex],r=t/2,o=i*.72;if(e.fillStyle=g.paperLight,e.strokeStyle=g.ink,e.lineWidth=2.6,e.beginPath(),e.ellipse(r,o+10,78,18,0,0,Math.PI*2),e.fill(),e.stroke(),s.id==="cocoa")[-32,32].forEach((l,c)=>{ie(e,r+l-21,o-34,42,42,9,{fill:c===0?g.xmasRed:g.flowerBlue,stroke:g.ink,lineWidth:2.4}),e.fillStyle="#5c3624",e.beginPath(),e.ellipse(r+l,o-32,18,7,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#ffffff",e.beginPath(),e.arc(r+l-4,o-34,5,0,Math.PI*2),e.fill(),e.stroke()});else if(s.id==="fruit-pie"){e.fillStyle="#d99e57",e.beginPath(),e.ellipse(r,o-6,56,24,0,0,Math.PI*2),e.fill(),e.stroke(),e.strokeStyle="#9f652d",e.lineWidth=3.5;for(let l=-28;l<=28;l+=18)e.beginPath(),e.moveTo(r+l,o-26),e.lineTo(r+l,o+12),e.stroke()}else Ye(e,r-24,o-6,20,{fill:"#d6a468",lineWidth:2}),Ye(e,r+22,o-8,18,{fill:"#c87058",lineWidth:2,seed:8});e.strokeStyle=De(g.paperLight,.72),e.lineWidth=3;const h=o-50-a*18%24;e.beginPath(),e.arc(r,h,7,0,Math.PI*1.2),e.stroke()}handleInteractableClick(e){var i,a,s;const t=e.userData.interactableType;if(t==="oven"||t==="treat"){this.recipeIndex=(this.recipeIndex+1)%Qs.length,this._bakeFlash=1;const r=Qs[this.recipeIndex];return this.ctx.audio.playSparkle(),this.ctx.effects.spawnEmote("sparkle",3.55,.55,{count:4,scale:.42}),this.ctx.memory&&(this.ctx.memory.incrementStat("bakedTreats",1),this.ctx.memory.addBond(1)),this.ctx.episodic&&this.ctx.episodic.remember("baked",`Preparato: ${r.label} ${r.emoji}`),r.id==="fruit-pie"&&((s=(a=(i=this.ctx.memory)==null?void 0:i.data)==null?void 0:a.stats)==null?void 0:s.fruitHarvested)>0?`Preparato: ${r.label} ${r.emoji} (con la frutta del frutteto!)`:`Preparato: ${r.label} ${r.emoji}`}return null}mount(e){super.mount(e),this.ctx.effects.configureAmbient(null,0)}update(e,t,i){this._bakeFlash>0&&(this._bakeFlash=Math.max(0,this._bakeFlash-e*1.5)),Ge(this._windowSky,(a,s,r)=>this._paintWindow(a,s,r,t,i)),Ge(this._stoveMesh,(a,s,r)=>this._paintStove(a,s,r,t)),Ge(this._treatMesh,(a,s,r)=>this._paintTreat(a,s,r,t)),this.ctx.engine.setAmbientWash("#2a201d",(1-i.daylight)*.16)}}class Up extends $t{constructor(e){super("onsen",e),this.lanternGlow=!0,this.anchors={left:{x:-1.1,y:-1.45},right:{x:1.1,y:-1.45},centerLeft:{x:-.95,y:-1.45},centerRight:{x:.95,y:-1.45},napSpot:{x:0,y:-1.45},snackSpot:{x:0,y:-1.45}},this.bounds={minX:-2.6,maxX:2.6,minY:-1.75,maxY:-1.2},this._buildLayers()}_buildLayers(){const e=ve(512,256,28,14,(t,i,a)=>{t.fillStyle=g.paper,t.fillRect(0,0,i,a)},{z:-8,transparent:!1});this.group.add(e),this._skyMesh=ve(1024,512,14.8,7.6,()=>{},{z:-5}),this._skyMesh.position.y=.7,this.group.add(this._skyMesh),this._rockMesh=ve(1280,540,14.8,6.2,(t,i,a)=>this._paintRocksAndBamboo(t,i,a),{z:-2}),this._rockMesh.position.y=-1.65,this.group.add(this._rockMesh),this._lanternMesh=ve(640,260,8.2,3.2,()=>{},{z:-.8}),this._lanternMesh.position.set(0,.35,-.8),this._lanternMesh.userData.interactableType="lantern",this.group.add(this._lanternMesh),this.interactables.push(this._lanternMesh),this._waterFront=ve(1100,320,12.2,3.5,()=>{},{z:3.1}),this._waterFront.position.set(0,-2.05,3.1),this.group.add(this._waterFront)}_paintRocksAndBamboo(e,t,i){e.save();for(let s=140;s<t-140;s+=26)ie(e,s,68,22,195,6,{fill:"#b99c62",stroke:g.inkSoft,lineWidth:1.6,watercolorSeed:s,variationHex:"#9d834e"});e.restore(),e.beginPath(),e.ellipse(t/2,i*.72,600,210,0,0,Math.PI*2),Je(e,40,180,t-80,340,"#e5e9ea",{alpha:.94,blooms:8,seed:311,variationHex:"#f6f8f7",edgeBleed:!1}),[{x:210,y:270,rx:86,ry:52},{x:340,y:238,rx:74,ry:44},{x:520,y:222,rx:92,ry:42},{x:760,y:225,rx:88,ry:42},{x:960,y:245,rx:80,ry:46},{x:1090,y:280,rx:84,ry:52}].forEach((s,r)=>{Dt(e,s.x,s.y,s.rx,s.ry,{points:14,wobble:.08,seed:320+r}),Je(e,s.x-s.rx,s.y-s.ry,s.rx*2,s.ry*2,"#918e89",{alpha:.96,blooms:4,seed:330+r,variationHex:"#73706a"}),e.strokeStyle=g.ink,e.lineWidth=2.6,e.stroke()}),e.beginPath(),e.ellipse(t/2,345,445,118,0,0,Math.PI*2),Je(e,t/2-445,225,890,240,"#8cc0c4",{alpha:.92,blooms:10,seed:340,variationHex:"#badde0"}),e.strokeStyle=g.inkSoft,e.lineWidth=2.4,e.stroke()}_paintLanterns(e,t,i,a){const s=(r,o,h)=>{const l=this.lanternGlow?.65+.3*Math.sin(a*2.2+h):.15;if(this.lanternGlow){const c=e.createRadialGradient(r,o,8,r,o,96);c.addColorStop(0,De("#ffdc85",.68*l)),c.addColorStop(1,De("#ffba52",0)),e.fillStyle=c,e.beginPath(),e.arc(r,o,96,0,Math.PI*2),e.fill()}ie(e,r-28,o-38,56,76,20,{fill:this.lanternGlow?"#f5cf7f":"#c9beab",stroke:g.ink,lineWidth:2.6}),e.fillStyle=g.woodDark,e.fillRect(r-20,o-42,40,8),e.fillRect(r-20,o+34,40,8)};s(120,128,0),s(t-120,128,1)}_paintWaterFront(e,t,i,a){e.save(),e.beginPath(),e.ellipse(t/2,i*.65,510,108,0,0,Math.PI*2),e.fillStyle="rgba(138, 196, 200, 0.52)",e.fill(),e.strokeStyle="rgba(255, 255, 255, 0.55)",e.lineWidth=2.6;const s=1+Math.sin(a*1.4)*.08;e.beginPath(),e.ellipse(t*.42,i*.55,76*s,16*s,0,0,Math.PI*2),e.ellipse(t*.58,i*.55,74*s,16*s,0,0,Math.PI*2),e.stroke(),[{x:250,y:175,phase:0},{x:325,y:205,phase:1.5},{x:760,y:185,phase:2.8},{x:845,y:210,phase:4.1}].forEach(o=>{const h=Math.sin(a*2+o.phase)*5;e.fillStyle="#f2c34f",e.strokeStyle=g.ink,e.lineWidth=2.2,e.beginPath(),e.arc(o.x,o.y+h,16,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=g.grassGreen,e.beginPath(),e.ellipse(o.x+8,o.y+h-14,7,4,-.5,0,Math.PI*2),e.fill(),e.stroke()});for(let o=0;o<6;o++){const h=240+o*125+Math.sin(a*.9+o)*24,l=150-(a*26+o*28)%120,c=Math.max(0,.34*(1-(150-l)/120)),u=e.createRadialGradient(h,l,8,h,l,54);u.addColorStop(0,`rgba(255, 252, 244, ${c})`),u.addColorStop(1,"rgba(255, 252, 244, 0)"),e.fillStyle=u,e.beginPath(),e.arc(h,l,54,0,Math.PI*2),e.fill()}e.restore()}_paintSky(e,t,i,a,s){const r=Mt("#5d6f91","#c7d8e8",s.daylight);e.fillStyle=r,e.fillRect(0,0,t,i);const o=Math.max(0,1-s.daylight*1.15);if(o>.05){e.save(),e.globalAlpha=o;const{x:h,y:l}=bn(s.hour,t,i,.48,.26);Rt(e,h,l,36,{angle:-.45});const c=.88+Math.sin(a*2.2)*.12;Ye(e,t*.32,i*.3,20*c,{seed:23}),Ye(e,t*.52,i*.18,9,{seed:11,lineWidth:1.5}),e.restore()}}handleInteractableClick(e){return e.userData.interactableType==="lantern"?(this.lanternGlow=!this.lanternGlow,this.ctx.audio.playClickSoft(),this.lanternGlow?"Lanterne accese":"Lanterne spente"):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient("snow",22,{width:14,height:9})}update(e,t,i){Ge(this._skyMesh,(a,s,r)=>this._paintSky(a,s,r,t,i)),Ge(this._lanternMesh,(a,s,r)=>this._paintLanterns(a,s,r,t)),Ge(this._waterFront,(a,s,r)=>this._paintWaterFront(a,s,r,t)),this.ctx.engine.setAmbientWash("#24304a",(1-i.daylight)*.16)}}class Np extends $t{constructor(e){super("veranda",e),this.lightsOn=!0,this._shootingStar={active:!1,progress:0,startX:.2,startY:.18,timer:4.5},this.anchors={left:{x:-.78,y:-.44},right:{x:.72,y:-.44},centerLeft:{x:-.68,y:-.44},centerRight:{x:.68,y:-.44},napSpot:{x:0,y:-.44},snackSpot:{x:0,y:-1.95}},this.bounds={minX:-4.2,maxX:4.2,minY:-2.25,maxY:-1.1},this._buildLayers()}_buildLayers(){const e=ve(512,256,28,14,(i,a,s)=>{i.fillStyle=g.paper,i.fillRect(0,0,a,s)},{z:-8,transparent:!1});this.group.add(e),this._skyMesh=ve(1024,512,14.8,7.6,()=>{},{z:-5}),this._skyMesh.position.y=.75,this.group.add(this._skyMesh);const t=ve(1280,460,14.8,5.2,(i,a,s)=>this._paintDeck(i,a,s),{z:-2});t.position.y=-1.75,this.group.add(t),this._hammockMesh=ve(960,260,11.4,2.2,()=>{},{z:3.1}),this._hammockMesh.position.set(0,-.95,3.1),this.group.add(this._hammockMesh),this._lightsMesh=ve(1200,180,13,1.9,()=>{},{z:.4}),this._lightsMesh.position.set(0,3.05,.4),this._lightsMesh.userData.interactableType="veranda-lights",this.group.add(this._lightsMesh),this.interactables.push(this._lightsMesh)}_paintDeck(e,t,i){xe(e,80,152,t-80,152,{width:14,color:g.woodWarm,wobble:.8}),xe(e,80,152,t-80,152,{width:2.8,color:g.ink,wobble:.8});for(let s=110;s<t-90;s+=68)ie(e,s,158,12,118,3,{fill:g.woodLight,stroke:g.ink,lineWidth:1.8});ie(e,46,268,t-92,168,16,{fill:"#b98d62",stroke:g.ink,lineWidth:2.8,watercolorSeed:511,variationHex:g.woodWarm});for(let s=310;s<425;s+=36)xe(e,56,s,t-56,s,{color:De(g.woodDark,.4),width:1.5,wobble:.8,seed:s});ie(e,136,40,34,248,8,{fill:g.woodWarm,stroke:g.ink,lineWidth:2.8}),ie(e,t-170,40,34,248,8,{fill:g.woodWarm,stroke:g.ink,lineWidth:2.8});const a=(s,r)=>{ie(e,s-26,r,52,54,10,{fill:"#c87250",stroke:g.ink,lineWidth:2.4}),e.fillStyle=g.grassGreen,e.strokeStyle=g.ink,e.lineWidth=2,[-.5,-.15,.25,.55].forEach(o=>{e.save(),e.translate(s,r),e.rotate(o),e.beginPath(),e.ellipse(0,-34,10,32,0,0,Math.PI*2),e.fill(),e.stroke(),e.restore()})};a(225,290),a(t-225,290)}_paintHammock(e,t,i,a){const s=Math.sin(a*1.1)*10;e.save(),xe(e,14,42,268,128+s*.4,{width:4,color:g.woodDark,wobble:.6}),xe(e,t-14,42,t-268,128+s*.4,{width:4,color:g.woodDark,wobble:.6}),e.beginPath(),e.moveTo(260,118+s*.4),e.quadraticCurveTo(t/2,225+s,t-260,118+s*.4),e.quadraticCurveTo(t/2,178+s*.6,260,118+s*.4),e.closePath(),Je(e,110,110,t-220,130,"#e89d80",{alpha:.94,blooms:6,seed:525,variationHex:"#f6d6c3"}),e.strokeStyle=g.ink,e.lineWidth=3,e.stroke(),e.restore()}_paintLights(e,t,i,a){e.save(),e.strokeStyle=g.ink,e.lineWidth=3,e.beginPath(),e.moveTo(40,26),e.quadraticCurveTo(t*.25,112,t*.5,42),e.quadraticCurveTo(t*.75,112,t-40,26),e.stroke();for(let s=1;s<14;s++){const r=s/14,o=r<.5?r*2:(r-.5)*2,h=40+(t-80)*r,l=(1-o)*(1-o)*28+2*(1-o)*o*112+o*o*38,c=this.lightsOn?.55+.45*Math.sin(a*2.5+s):.2;if(this.lightsOn){const u=e.createRadialGradient(h,l+10,2,h,l+10,26);u.addColorStop(0,De(g.starYellow,.78*c)),u.addColorStop(1,De(g.starYellow,0)),e.fillStyle=u,e.beginPath(),e.arc(h,l+10,26,0,Math.PI*2),e.fill()}e.fillStyle=this.lightsOn?g.starYellow:"#b7afa1",e.strokeStyle=g.ink,e.lineWidth=2,e.beginPath(),e.arc(h,l+10,7,0,Math.PI*2),e.fill(),e.stroke()}e.restore()}_paintSky(e,t,i,a,s){const r=Mt("#4f6286","#b8d7e8",s.daylight);e.fillStyle=r,e.fillRect(0,0,t,i);const o=Math.max(0,1-s.daylight*1.15);if(o>.05){e.save(),e.globalAlpha=o;const{x:h,y:l}=bn(s.hour,t,i,.48,.26);Rt(e,h,l,36,{angle:-.45});const c=.88+Math.sin(a*2.2)*.12;Ye(e,t*.3,i*.28,20*c,{seed:23}),Ye(e,t*.52,i*.18,9,{seed:11,lineWidth:1.5}),Ye(e,t*.18,i*.4,8,{seed:17,lineWidth:1.4});const u=this._shootingStar;if(u.active){const d=(u.startX+u.progress*.45)*t,f=(u.startY+u.progress*.2)*i,_=e.createLinearGradient(d-95,f-42,d,f);_.addColorStop(0,"rgba(255, 240, 165, 0)"),_.addColorStop(1,"rgba(255, 248, 205, 0.95)"),e.strokeStyle=_,e.lineWidth=4,e.lineCap="round",e.beginPath(),e.moveTo(d-95,f-42),e.lineTo(d,f),e.stroke()}e.restore()}}handleInteractableClick(e){return e.userData.interactableType==="veranda-lights"?(this.lightsOn=!this.lightsOn,this.ctx.audio.playClickSoft(),this.lightsOn?"Lucine veranda accese":"Lucine veranda spente"):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient("firefly",18,{width:14,height:8})}update(e,t,i){const a=this._shootingStar;a.active?(a.progress+=e*1.1,a.progress>=1&&(a.active=!1,a.timer=5+Math.random()*6)):(a.timer-=e,a.timer<=0&&(a.active=!0,a.progress=0,a.startX=.1+Math.random()*.35,a.startY=.12+Math.random()*.18)),Ge(this._skyMesh,(s,r,o)=>this._paintSky(s,r,o,t,i)),Ge(this._hammockMesh,(s,r,o)=>this._paintHammock(s,r,o,t)),Ge(this._lightsMesh,(s,r,o)=>this._paintLights(s,r,o,t)),this.ctx.engine.setAmbientWash("#1e2b45",(1-i.daylight)*.16)}}class Fp extends $t{constructor(e){super("city",e),this.lampsOn=!0,this.fireworks=[],this._showTimer=0,this._spawnCooldown=0,this._nextShowTimer=2,this.anchors={left:{x:-1.85,y:-1.85},right:{x:1.55,y:-1.85},centerLeft:{x:-.95,y:-1.85},centerRight:{x:.95,y:-1.85},snackSpot:{x:-.1,y:-1.9},napSpot:{x:-.1,y:-1.85},stargazeLeft:{x:-.9,y:-1.7},stargazeRight:{x:.8,y:-1.7}},this.bounds={minX:-4.6,maxX:4.6,minY:-2.35,maxY:-1.45},this._buildLayers()}_buildLayers(){const e=ve(512,256,28,14,(a,s,r)=>{a.fillStyle=g.paper,a.fillRect(0,0,s,r)},{z:-8,transparent:!1});this.group.add(e),this._skyMesh=ve(1024,512,14.8,7.6,()=>{},{z:-5}),this._skyMesh.position.y=.85,this.group.add(this._skyMesh);const t=ve(1440,540,14.8,5.5,(a,s,r)=>this._paintCitySkyline(a,s,r),{z:-1.6});t.position.y=1.25,this.group.add(t),this._riverMesh=ve(1440,260,14.8,2.7,()=>{},{z:-2.4}),this._riverMesh.position.y=-.68,this.group.add(this._riverMesh);const i=ve(1440,360,14.8,3.7,(a,s,r)=>this._paintPromenade(a,s,r),{z:-1});i.position.y=-2.25,this.group.add(i),this._lampsMesh=ve(1280,420,13.4,4.4,()=>{},{z:-.4}),this._lampsMesh.position.set(0,-.35,-.4),this._lampsMesh.userData.interactableType="city-lamps",this.group.add(this._lampsMesh),this.interactables.push(this._lampsMesh)}_paintCitySkyline(e,t,i){e.beginPath(),e.moveTo(0,i-120),e.quadraticCurveTo(t*.25,i-185,t*.5,i-145),e.quadraticCurveTo(t*.78,i-195,t,i-135),e.lineTo(t,i),e.lineTo(0,i),e.closePath(),Je(e,0,i-200,t,200,"#8ea09c",{alpha:.55,blooms:6,seed:601,variationHex:"#a7b7b2",edgeBleed:!1});const a=i-146;e.save(),e.beginPath(),e.moveTo(60,a),e.lineTo(t-60,a),e.lineTo(t-60,i-38);const s=5,r=(t-180)/s;for(let l=s-1;l>=0;l--){const c=90+l*r+r/2;e.lineTo(c+r*.42,i-38),e.arc(c,i-38,r*.34,0,Math.PI,!0),e.lineTo(c-r*.42,i-38)}e.lineTo(60,i-38),e.closePath(),Je(e,60,a,t-120,120,"#d2c2aa",{alpha:.94,blooms:8,seed:605,variationHex:"#b8a68d"}),e.strokeStyle=g.ink,e.lineWidth=2.6,e.stroke(),e.restore();const o=(l,c,u,d)=>{const f=a-u+12;e.beginPath(),e.moveTo(l-c/2,a+4),e.lineTo(l-c*.44,f),e.lineTo(l+c*.44,f),e.lineTo(l+c/2,a+4),e.closePath(),Je(e,l-c/2,f,c,u,"#d8cab2",{alpha:.96,blooms:5,seed:d,variationHex:"#b8a78c"}),e.strokeStyle=g.ink,e.lineWidth=2.8,e.stroke(),xe(e,l-c*.14,f+6,l-c*.14,a,{width:1.6,color:De(g.inkSoft,.45),wobble:.6}),[.35,.62].forEach(_=>{e.fillStyle=g.inkSoft,e.beginPath(),e.roundRect(l-6,f+u*_,12,20,[6,6,1,1]),e.fill()});for(let _=-2;_<=2;_++)_%2===0&&ie(e,l+_*(c*.18)-8,f-12,16,14,2,{fill:"#d8cab2",stroke:g.ink,lineWidth:2})},h=t*.5;ie(e,h-66,a-94,132,98,6,{fill:"#ccbea5",stroke:g.ink,lineWidth:2.6}),e.fillStyle="#4a433d",e.beginPath(),e.arc(h,a-22,28,Math.PI,0),e.lineTo(h+28,a+4),e.lineTo(h-28,a+4),e.closePath(),e.fill(),e.stroke(),o(h-102,88,198,610),o(h+102,88,198,611)}_paintRiver(e,t,i,a,s){const r=Mt("#4b6285","#87adc4",s.daylight),o=Mt("#354866","#6d94ad",s.daylight),h=e.createLinearGradient(0,0,0,i);h.addColorStop(0,r),h.addColorStop(1,o),e.fillStyle=h,e.fillRect(0,0,t,i),e.strokeStyle="rgba(255, 248, 224, 0.34)",e.lineWidth=2.6,e.lineCap="round";for(let l=0;l<16;l++){const c=(l*98+Math.sin(a*.9+l)*20)%t,u=28+l%5*38;e.beginPath(),e.moveTo(c,u),e.lineTo(c+46+Math.sin(a*1.4+l)*14,u),e.stroke()}this.lampsOn&&[t*.18,t*.82].forEach((l,c)=>{for(let u=0;u<5;u++){const d=26+u*12+Math.sin(a*2.5+u+c)*8;e.fillStyle=`rgba(255, 220, 125, ${.28-u*.04})`,e.beginPath(),e.ellipse(l,26+u*30,d,5,0,0,Math.PI*2),e.fill()}})}_paintPromenade(e,t,i){ie(e,38,12,t-76,42,8,{fill:"#cfc3b0",stroke:g.ink,lineWidth:2.6,watercolorSeed:630,variationHex:"#b8aa96"}),ie(e,38,52,t-76,i-66,14,{fill:"#c8b498",stroke:g.ink,lineWidth:2.8,watercolorSeed:632,variationHex:"#b59f82"}),e.strokeStyle=De(g.inkSoft,.22),e.lineWidth=1.6;for(let a=96;a<i-42;a+=38)xe(e,64,a,t-64,a,{width:1.4,wobble:1.5,segments:20,seed:a})}_paintLamps(e,t,i,a){const s=(r,o)=>{xe(e,r,i-38,r,86,{width:9,color:g.inkSoft,wobble:.3}),xe(e,r-14,i-38,r+14,i-38,{width:10,color:g.inkSoft,wobble:.2});const h=this.lampsOn?.72+.24*Math.sin(a*2.1+o):.15;if(this.lampsOn){const l=e.createRadialGradient(r,76,8,r,76,110);l.addColorStop(0,De("#ffe28a",.75*h)),l.addColorStop(1,De("#ffbe58",0)),e.fillStyle=l,e.beginPath(),e.arc(r,76,110,0,Math.PI*2),e.fill()}ie(e,r-18,52,36,42,10,{fill:this.lampsOn?"#fae298":"#b7b0a2",stroke:g.ink,lineWidth:2.5})};s(136,0),s(t-136,1)}_paintDish(e,t,i){const a=t/2,s=i/2+8;e.fillStyle=g.paperLight,e.strokeStyle=g.ink,e.lineWidth=2.6,e.beginPath(),e.ellipse(a,s+12,68,22,0,0,Math.PI*2),e.fill(),e.stroke(),DINNER_DISHES[this.dishIndex].id==="pizza"?(e.fillStyle="#e5a95e",e.beginPath(),e.ellipse(a,s+2,46,20,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#d95742",e.beginPath(),e.ellipse(a,s+1,36,14,0,0,Math.PI*2),e.fill(),e.fillStyle="#f8efd6",[[-14,0],[10,-4],[4,6],[-2,-2]].forEach(([o,h])=>{e.beginPath(),e.arc(a+o,s+h,6,0,Math.PI*2),e.fill()}),e.fillStyle=g.grassGreen,e.beginPath(),e.ellipse(a+18,s+4,6,3.5,.4,0,Math.PI*2),e.fill()):(e.fillStyle="#dfaa68",e.beginPath(),e.roundRect(a-28,s+2,56,14,6),e.fill(),e.stroke(),e.fillStyle="#6b3e28",e.fillRect(a-28,s-6,56,10),e.strokeRect(a-28,s-6,56,10),e.fillStyle="#89ad65",e.fillRect(a-30,s-11,60,6),e.fillStyle="#e5b16c",e.beginPath(),e.arc(a,s-10,28,Math.PI,0),e.closePath(),e.fill(),e.stroke())}_paintSky(e,t,i,a,s){const r=s.warmth;let o=Mt("#4f6286","#c5d8e8",s.daylight);r>.25&&(o=Mt(o,"#e8a888",r*.65)),e.fillStyle=o,e.fillRect(0,0,t,i);const h=Math.max(0,1-s.daylight*1.15);if(h>.05){e.save(),e.globalAlpha=h;const{x:l,y:c}=bn(s.hour,t,i,.44,.24);Rt(e,l,c,34,{angle:-.45});const u=.88+Math.sin(a*2.2)*.12;Ye(e,t*.72,i*.24,18*u,{seed:23}),Ye(e,t*.52,i*.16,9,{seed:11,lineWidth:1.5}),Ye(e,t*.84,i*.36,8,{seed:19,lineWidth:1.4}),e.restore()}for(const l of this.fireworks){const c=l.x*t,u=l.y*i,d=l.progress,f=Math.max(0,1-Math.pow(d,1.35));e.save(),e.globalAlpha=f;const _=e.createRadialGradient(c,u,4,c,u,48+d*75);_.addColorStop(0,De(l.color,.55)),_.addColorStop(1,De(l.color,0)),e.fillStyle=_,e.beginPath(),e.arc(c,u,48+d*75,0,Math.PI*2),e.fill(),e.strokeStyle=l.color,e.lineWidth=4.2,e.lineCap="round";for(let v=0;v<14;v++){const m=v/14*Math.PI*2+l.rot,p=12+d*28,b=28+d*92;e.beginPath(),e.moveTo(c+Math.cos(m)*p,u+Math.sin(m)*p),e.lineTo(c+Math.cos(m)*b,u+Math.sin(m)*b),e.stroke(),e.fillStyle="#fff9df",e.beginPath(),e.arc(c+Math.cos(m)*(b+6),u+Math.sin(m)*(b+6),3.6,0,Math.PI*2),e.fill()}e.restore()}}_spawnFireworkBurst(){const e=["#ffd95e","#f27970","#8ac4f0","#cfa0e8","#f5a962"];this.fireworks.push({x:.18+Math.random()*.64,y:.16+Math.random()*.24,progress:0,rot:Math.random()*Math.PI,color:e[Math.floor(Math.random()*e.length)]})}handleInteractableClick(e){return e.userData.interactableType==="city-lamps"?(this.lampsOn=!this.lampsOn,this.ctx.audio.playClickSoft(),this.lampsOn?"Lampioni accesi":"Lampioni spenti"):null}mount(e){super.mount(e),this.fireworks=[],this._showTimer=11,this._spawnCooldown=.05,this.ctx.effects.configureAmbient("firefly",10,{width:14,height:7}),this.ctx.bus.emit("city:fireworks",{label:"Fuochi d’artificio! 🎆 Stella & Luna li guardano insieme"})}update(e,t,i){for(let a=this.fireworks.length-1;a>=0;a--)this.fireworks[a].progress+=e*.58,this.fireworks[a].progress>=1&&this.fireworks.splice(a,1);this._showTimer>0?(this._showTimer-=e,this._spawnCooldown-=e,this._spawnCooldown<=0&&(this._spawnFireworkBurst(),this._spawnCooldown=.65+Math.random()*.55)):(this._nextShowTimer-=e,this._nextShowTimer<=0&&i.daylight<.85&&(this._showTimer=10.5,this._spawnCooldown=0,this._nextShowTimer=14+Math.random()*10,this.ctx.bus.emit("city:fireworks",{label:"Fuochi d’artificio! 🎆 Stella & Luna li guardano insieme"}))),Ge(this._skyMesh,(a,s,r)=>this._paintSky(a,s,r,t,i)),Ge(this._riverMesh,(a,s,r)=>this._paintRiver(a,s,r,t,i)),Ge(this._lampsMesh,(a,s,r)=>this._paintLamps(a,s,r,t)),this.ctx.engine.setAmbientWash("#1e2840",(1-i.daylight)*.18)}}const po={pizzeria:{id:"pizzeria",title:"Pizzeria",wall:"#f2e1cb",wallShade:"#e3ccb0",floor:"#b88562",tablecloth:"#d45a4a",accent:"#6e8c68",toast:"Una deliziosa pizza calda! 🍕"},burgeria:{id:"burgeria",title:"Hamburgeria",wall:"#e9e4d5",wallShade:"#d9d0bd",floor:"#9e7a5a",tablecloth:"#e0a958",accent:"#5d7b8c",toast:"Un hamburger super gustoso! 🍔"},sushi:{id:"sushi",title:"Sushi",wall:"#eee7da",wallShade:"#ddd4c4",floor:"#c7a47c",tablecloth:"#6c8b87",accent:"#b85c4a",toast:"Un vassoio di sushi fresco! 🍣"}};class ea extends $t{constructor(e,t="pizzeria"){super(t,e),this.variant=po[t]||po.pizzeria,this.lightsOn=!0,this.anchors={left:{x:-1.15,y:-1.55},right:{x:1.15,y:-1.55},centerLeft:{x:-1,y:-1.55},centerRight:{x:1,y:-1.55},snackSpot:{x:0,y:-1.55},napSpot:{x:0,y:-1.55}},this.bounds={minX:-4.2,maxX:4.2,minY:-2.25,maxY:-1.35},this._buildRoom()}_buildRoom(){const e=ve(512,256,28,14,(i,a,s)=>{i.fillStyle=g.paper,i.fillRect(0,0,a,s)},{z:-8,transparent:!1});this.group.add(e);const t=ve(1440,810,14.8,8.3,(i,a,s)=>this._paintInterior(i,a,s),{z:-3});t.position.y=-.05,this.group.add(t),this._lampsMesh=ve(1080,260,11.2,2.7,()=>{},{z:-.6}),this._lampsMesh.position.set(0,2.55,-.6),this._lampsMesh.userData.interactableType="rest-lamps",this.group.add(this._lampsMesh),this.interactables.push(this._lampsMesh),this._tableMesh=ve(560,240,4.4,1.9,(i,a,s)=>this._paintTableAndDish(i,a,s),{z:3.1}),this._tableMesh.position.set(0,-2.05,3.1),this._tableMesh.userData.interactableType="rest-dish",this.group.add(this._tableMesh),this.interactables.push(this._tableMesh)}_drawFramedArt(e,t,i,a,s,r,o){ie(e,t,i,a,s,6,{fill:g.paperLight,stroke:r,lineWidth:5}),e.save(),e.beginPath(),e.roundRect(t+4,i+4,a-8,s-8,3),e.clip(),o(e,t,i,a,s),e.restore()}_drawPottedPlant(e,t,i,a="#c87250",s=g.grassGreen){ie(e,t-26,i,52,54,10,{fill:a,stroke:g.ink,lineWidth:2.4}),e.fillStyle=s,e.strokeStyle=g.ink,e.lineWidth=2,[-.55,-.2,.18,.52].forEach(r=>{e.save(),e.translate(t,i),e.rotate(r),e.beginPath(),e.ellipse(0,-34,11,34,0,0,Math.PI*2),e.fill(),e.stroke(),e.restore()})}_paintInterior(e,t,i){const a=this.variant,s=48,r=30,o=t-96,h=530;ie(e,s,r,o,h-r,20,{fill:a.wall,stroke:g.ink,lineWidth:3,watercolorSeed:700+a.id.length,variationHex:a.wallShade}),e.save(),e.strokeStyle=De(a.accent,.12),e.lineWidth=10;for(let l=s+48;l<s+o-20;l+=72)e.beginPath(),e.moveTo(l,r+12),e.lineTo(l,395),e.stroke();e.restore(),ie(e,s,395,o,138,4,{fill:a.accent,stroke:g.ink,lineWidth:2.4,watercolorSeed:710,variationHex:a.wallShade,alpha:.42}),ie(e,s,h,o,i-h-34,16,{fill:a.floor,stroke:g.ink,lineWidth:2.8,watercolorSeed:715,variationHex:g.woodDark});for(let l=h+42;l<i-42;l+=44)xe(e,s+8,l,s+o-8,l,{color:De(g.woodDark,.42),width:1.5,wobble:1.2,segments:18,seed:l});e.save(),e.beginPath(),e.ellipse(t/2,650,360,74,0,0,Math.PI*2),Je(e,t/2-365,572,730,156,a.id==="sushi"?"#c8b88a":a.id==="burgeria"?"#6d838e":"#c9785e",{alpha:.72,blooms:6,seed:718,variationHex:g.paperLight}),e.strokeStyle=g.ink,e.lineWidth=2.4,e.stroke(),e.restore(),e.save(),e.strokeStyle=De(g.ink,.65),e.lineWidth=2.2,e.beginPath(),e.moveTo(86,56),e.quadraticCurveTo(t*.25,118,t*.5,68),e.quadraticCurveTo(t*.75,118,t-86,56),e.stroke();for(let l=1;l<14;l++){const c=l/14,u=c<.5?c*2:(c-.5)*2,d=86+(t-172)*c,f=(1-u)*(1-u)*58+2*(1-u)*u*116+u*u*66;e.fillStyle=l%2===0?g.starYellow:g.paperLight,e.strokeStyle=g.ink,e.lineWidth=1.6,e.beginPath(),e.arc(d,f+8,5.5,0,Math.PI*2),e.fill(),e.stroke()}if(e.restore(),a.id==="pizzeria"){ie(e,560,210,320,320,[140,140,10,10],{fill:"#be6a50",stroke:g.ink,lineWidth:3,watercolorSeed:720,variationHex:"#a15038"}),ie(e,625,310,190,145,[90,90,8,8],{fill:"#3c251c",stroke:g.ink,lineWidth:2.8});const l=e.createRadialGradient(720,410,10,720,410,78);l.addColorStop(0,"rgba(255, 190, 85, 0.9)"),l.addColorStop(1,"rgba(255, 120, 40, 0)"),e.fillStyle=l,e.beginPath(),e.arc(720,410,78,0,Math.PI*2),e.fill(),xe(e,906,520,932,315,{width:8,color:g.woodWarm}),e.fillStyle=g.woodLight,e.strokeStyle=g.ink,e.lineWidth=2.4,e.beginPath(),e.roundRect(890,265,62,68,22),e.fill(),e.stroke(),[0,1,2].forEach(c=>{ie(e,472,492-c*20,74,22,10,{fill:c%2===0?g.woodWarm:g.woodDark,stroke:g.ink,lineWidth:2})}),this._drawFramedArt(e,130,155,118,140,g.woodDark,(c,u,d,f,_)=>{c.fillStyle="#c8dde6",c.fillRect(u,d,f,_),c.fillStyle="#92b073",c.beginPath(),c.ellipse(u+59,d+115,76,36,0,0,Math.PI*2),c.fill(),c.fillStyle="#d95742",c.beginPath(),c.arc(u+59,d+58,24,0,Math.PI*2),c.fill()}),this._drawFramedArt(e,276,178,106,112,"#6e8c68",(c,u,d,f,_)=>{c.fillStyle="#f8f0df",c.fillRect(u,d,f,_),c.fillStyle="#e5a95e",c.beginPath(),c.arc(u+53,d+56,30,0,Math.PI*2),c.fill(),c.fillStyle="#d95742",c.beginPath(),c.arc(u+53,d+56,22,0,Math.PI*2),c.fill()}),this._drawFramedArt(e,1045,160,128,118,g.woodDark,(c,u,d,f,_)=>{c.fillStyle="#d9e3d5",c.fillRect(u,d,f,_),c.fillStyle=g.grassGreen,c.beginPath(),c.ellipse(u+64,d+60,16,32,-.35,0,Math.PI*2),c.ellipse(u+76,d+64,14,28,.4,0,Math.PI*2),c.fill()}),this._drawFramedArt(e,1198,175,102,126,"#c85a48",(c,u,d,f,_)=>{c.fillStyle="#fdf4e3",c.fillRect(u,d,f,_),c.fillStyle="#c85a48",c.font='bold 28px "Caveat", cursive',c.textAlign="center",c.fillText("Pizza!",u+51,d+72)}),this._drawPottedPlant(e,128,495,"#c87250",g.grassGreen),this._drawPottedPlant(e,t-128,495,"#c87250",g.treeGreen)}else if(a.id==="burgeria")ie(e,480,145,480,204,16,{fill:"#344144",stroke:g.woodDark,lineWidth:7}),e.fillStyle="#f8f0dc",e.font='bold 46px "Caveat", cursive',e.textAlign="center",e.fillText("Burger & Patatine",720,220),e.font='26px "Patrick Hand", sans-serif',e.fillStyle="#f5d963",e.fillText("★ Classic   ★ Cheese   ★ Veggie",720,274),e.font='22px "Patrick Hand", sans-serif',e.fillStyle="#d9e3e0",e.fillText("Milkshake · Patatine croccanti",720,314),ie(e,130,365,220,20,6,{fill:g.woodWarm,stroke:g.ink,lineWidth:2.4}),ie(e,168,304,34,62,8,{fill:"#d64b3b",stroke:g.ink,lineWidth:2.2}),ie(e,222,308,34,58,8,{fill:"#ebbf49",stroke:g.ink,lineWidth:2.2}),ie(e,278,318,34,48,8,{fill:"#f2e8d4",stroke:g.ink,lineWidth:2}),ie(e,1085,365,220,20,6,{fill:g.woodWarm,stroke:g.ink,lineWidth:2.4}),ie(e,1126,298,42,68,10,{fill:"#f2a8b8",stroke:g.ink,lineWidth:2.2}),ie(e,1192,314,36,52,8,{fill:"#6ca4cc",stroke:g.ink,lineWidth:2.2}),ie(e,1244,318,32,48,8,{fill:"#88b473",stroke:g.ink,lineWidth:2}),this._drawFramedArt(e,128,152,124,136,"#c94a3d",(l,c,u,d,f)=>{l.fillStyle="#faeccc",l.fillRect(c,u,d,f),l.fillStyle="#e0a958",l.beginPath(),l.arc(c+62,u+66,30,Math.PI,0),l.fill(),l.fillStyle="#6b3e28",l.fillRect(c+32,u+66,60,12),l.fillStyle="#89ad65",l.fillRect(c+30,u+78,64,8),l.fillStyle="#e0a958",l.fillRect(c+32,u+86,60,12)}),this._drawFramedArt(e,276,174,112,118,"#364142",(l,c,u,d,f)=>{l.fillStyle="#f2e8dc",l.fillRect(c,u,d,f),l.fillStyle="#364142",l.beginPath(),l.arc(c+56,u+59,34,0,Math.PI*2),l.fill(),l.fillStyle="#d95742",l.beginPath(),l.arc(c+56,u+59,12,0,Math.PI*2),l.fill()}),this._drawFramedArt(e,1035,148,120,142,"#5d7b8c",(l,c,u,d,f)=>{l.fillStyle="#fff5e0",l.fillRect(c,u,d,f),l.fillStyle="#f2a8b8",l.beginPath(),l.roundRect(c+36,u+48,48,64,12),l.fill(),l.fillStyle="#ffffff",l.beginPath(),l.arc(c+60,u+48,22,Math.PI,0),l.fill(),l.fillStyle="#d64b3b",l.beginPath(),l.arc(c+60,u+26,7,0,Math.PI*2),l.fill()}),this._drawFramedArt(e,1182,172,118,114,"#e0a958",(l,c,u,d,f)=>{l.fillStyle="#364142",l.fillRect(c,u,d,f),l.fillStyle="#f5d963",l.font='bold 34px "Caveat", cursive',l.textAlign="center",l.fillText("YUM! ★",c+59,u+66)}),this._drawPottedPlant(e,128,495,"#5d7b8c",g.grassGreen),this._drawPottedPlant(e,t-128,495,"#e0a958",g.treeGreenLight);else{ie(e,495,128,450,260,10,{fill:"#fbf6ec",stroke:g.woodDark,lineWidth:6});for(let l=585;l<945;l+=90)xe(e,l,130,l,386,{width:3,color:g.woodWarm,wobble:.4});for(let l=214;l<386;l+=86)xe(e,498,l,942,l,{width:3,color:g.woodWarm,wobble:.4});this._drawFramedArt(e,128,146,118,185,g.woodDark,(l,c,u,d,f)=>{l.fillStyle="#f8f2e4",l.fillRect(c,u,d,f),l.fillStyle="#d15043",l.beginPath(),l.arc(c+59,u+64,28,0,Math.PI*2),l.fill(),l.fillStyle="#738596",l.beginPath(),l.moveTo(c+10,u+175),l.lineTo(c+59,u+105),l.lineTo(c+108,u+175),l.closePath(),l.fill()}),this._drawFramedArt(e,278,168,126,134,"#6c8b87",(l,c,u,d,f)=>{l.fillStyle="#ebf0ec",l.fillRect(c,u,d,f),l.strokeStyle=g.woodDark,l.lineWidth=4,l.beginPath(),l.moveTo(c+10,u+96),l.quadraticCurveTo(c+65,u+52,c+114,u+32),l.stroke(),l.fillStyle="#f2a8b8",[[46,68],[72,48],[94,38],[58,86]].forEach(([_,v])=>{l.beginPath(),l.arc(c+_,u+v,9,0,Math.PI*2),l.fill()})}),this._drawFramedArt(e,1020,152,114,178,g.woodDark,(l,c,u,d,f)=>{l.fillStyle="#dce6ee",l.fillRect(c,u,d,f),l.fillStyle="#5d84a6",l.beginPath(),l.arc(c+57,u+165,68,Math.PI,0),l.fill(),l.fillStyle="#f4f8fb",l.beginPath(),l.arc(c+57,u+132,32,Math.PI,0),l.fill()}),this._drawFramedArt(e,1164,168,116,136,"#b85c4a",(l,c,u,d,f)=>{l.fillStyle="#fbf4e6",l.fillRect(c,u,d,f),l.fillStyle="#eb7a54",l.beginPath(),l.ellipse(c+58,u+68,28,14,-.35,0,Math.PI*2),l.fill(),l.fillStyle=g.paperLight,l.beginPath(),l.arc(c+76,u+62,3,0,Math.PI*2),l.fill()}),this._drawPottedPlant(e,128,495,"#6c8b87",g.treeGreenLight),this._drawPottedPlant(e,t-128,495,"#b85c4a",g.treeGreen)}}_paintLamps(e,t,i,a){[210,t/2,t-210].forEach((r,o)=>{xe(e,r,0,r,112,{width:3,color:g.inkSoft,wobble:.3});const h=this.lightsOn?.72+.22*Math.sin(a*2.2+o):.15;if(this.lightsOn){const c=e.createRadialGradient(r,136,8,r,136,104);c.addColorStop(0,De("#ffe28f",.7*h)),c.addColorStop(1,De("#ffbe52",0)),e.fillStyle=c,e.beginPath(),e.arc(r,136,104,0,Math.PI*2),e.fill()}const l=this.variant.id==="sushi"?"#f5cf86":this.variant.accent;e.fillStyle=this.lightsOn?l:"#b8b0a4",e.strokeStyle=g.ink,e.lineWidth=2.6,this.variant.id==="sushi"?(e.beginPath(),e.ellipse(r,140,32,42,0,0,Math.PI*2),e.fill(),e.stroke()):(e.beginPath(),e.moveTo(r-26,108),e.lineTo(r+26,108),e.lineTo(r+48,154),e.lineTo(r-48,154),e.closePath(),e.fill(),e.stroke())})}_paintTableAndDish(e,t,i){const a=t/2;e.fillStyle=g.woodDark,e.strokeStyle=g.ink,e.lineWidth=3,e.fillRect(108,128,24,96),e.fillRect(t-132,128,24,96),ie(e,52,82,t-104,62,20,{fill:this.variant.tablecloth,stroke:g.ink,lineWidth:3,watercolorSeed:750,variationHex:g.paperLight}),this.variant.id==="pizzeria"?(e.fillStyle=g.paperLight,e.beginPath(),e.ellipse(a,84,96,28,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#e5a95e",e.beginPath(),e.ellipse(a,80,78,22,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#d95742",e.beginPath(),e.ellipse(a,79,62,16,0,0,Math.PI*2),e.fill(),e.fillStyle="#f8efd6",[[-28,0],[0,-4],[26,2],[-10,6],[14,-6]].forEach(([s,r])=>{e.beginPath(),e.arc(a+s,79+r,7,0,Math.PI*2),e.fill()})):this.variant.id==="burgeria"?([-86,86].forEach(s=>{const r=a+s;e.fillStyle="#dfaa68",e.beginPath(),e.roundRect(r-30,76,60,14,6),e.fill(),e.stroke(),e.fillStyle="#6b3e28",e.fillRect(r-30,66,60,10),e.strokeRect(r-30,66,60,10),e.fillStyle="#89ad65",e.fillRect(r-32,60,64,6),e.fillStyle="#e5b16c",e.beginPath(),e.arc(r,61,30,Math.PI,0),e.closePath(),e.fill(),e.stroke()}),ie(e,a-22,62,44,28,6,{fill:g.xmasRed,stroke:g.ink,lineWidth:2.2}),[-10,-2,6,12].forEach(s=>{e.fillStyle=g.starYellow,e.fillRect(a+s-3,44,6,22),e.strokeRect(a+s-3,44,6,22)})):(ie(e,a-118,68,236,30,8,{fill:g.woodLight,stroke:g.ink,lineWidth:2.6}),[-76,-24].forEach(s=>{e.fillStyle=g.paperLight,e.beginPath(),e.roundRect(a+s-20,62,40,16,6),e.fill(),e.stroke(),e.fillStyle="#eb7a54",e.beginPath(),e.roundRect(a+s-22,54,44,12,6),e.fill(),e.stroke()}),[34,72].forEach(s=>{e.fillStyle="#33312e",e.beginPath(),e.arc(a+s,66,14,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=g.paperLight,e.beginPath(),e.arc(a+s,66,10,0,Math.PI*2),e.fill(),e.fillStyle="#eb7a54",e.beginPath(),e.arc(a+s,66,4.5,0,Math.PI*2),e.fill()}))}handleInteractableClick(e){return e.userData.interactableType==="rest-lamps"?(this.lightsOn=!this.lightsOn,this.ctx.audio.playClickSoft(),this.lightsOn?"Luci accese":"Luci soffuse"):e.userData.interactableType==="rest-dish"?(this.ctx.audio.playSnack(),this.ctx.effects.spawnEmote("heart",0,-1.25,{count:3,scale:.44}),this.variant.toast):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient(null,0)}update(e,t,i){Ge(this._lampsMesh,(a,s,r)=>this._paintLamps(a,s,r,t)),this.ctx.engine.setAmbientWash("#241d20",(1-i.daylight)*.16)}}class Op extends $t{constructor(e){super("car-ride",e),this.destinationLabel="destinazione",this.anchors={left:{x:-.92,y:-.32},right:{x:.92,y:-.32},centerLeft:{x:-.92,y:-.32},centerRight:{x:.92,y:-.32},napSpot:{x:0,y:-.32},snackSpot:{x:0,y:-.32}},this.bounds={minX:-2,maxX:2,minY:-1.5,maxY:-.5},this._buildLayers()}_buildLayers(){const e=ve(512,256,28,14,(t,i,a)=>{t.fillStyle=g.paper,t.fillRect(0,0,i,a)},{z:-8,transparent:!1});this.group.add(e),this._backMesh=ve(1440,810,14.8,8.3,()=>{},{z:-1.2}),this._backMesh.position.y=-.05,this.group.add(this._backMesh),this._carFrontMesh=ve(1440,810,14.8,8.3,()=>{},{z:3.3}),this._carFrontMesh.position.y=-.05,this.group.add(this._carFrontMesh)}setDestinationLabel(e){this.destinationLabel=e}_paintBack(e,t,i,a,s){const r=Mt("#5d6f91","#cfe1ee",s.daylight);e.save(),e.beginPath(),e.roundRect(48,30,t-96,i-64,20),e.clip(),e.fillStyle=r,e.fillRect(48,30,t-96,i-64),s.daylight<.45?(Rt(e,t*.76,165,36,{angle:-.45}),Ye(e,t*.24,175,18,{seed:23}),Ye(e,t*.5,130,9,{seed:11,lineWidth:1.5})):(e.fillStyle="#f6d872",e.strokeStyle=g.ink,e.lineWidth=2.4,Dt(e,t*.76,165,34,34,{points:14,wobble:.04,seed:5}),e.fill(),e.stroke()),e.fillStyle=Mt("#5f7868","#9eb885",s.daylight),e.beginPath(),e.moveTo(48,430),e.quadraticCurveTo(t*.26,330,t*.5,390),e.quadraticCurveTo(t*.78,325,t-48,425),e.lineTo(t-48,i-34),e.lineTo(48,i-34),e.closePath(),e.fill(),e.fillStyle=Mt("#4f6a56","#88a66c",s.daylight),e.fillRect(48,415,t-96,i-445),e.fillStyle="#6c6864",e.beginPath(),e.moveTo(t/2-48,415),e.lineTo(t/2+48,415),e.lineTo(t-48,i-34),e.lineTo(48,i-34),e.closePath(),e.fill();const o=a*1.9%1;e.strokeStyle="#efe5cf";for(let u=0;u<4;u++){const d=(u/4+o*.25)%1,f=418+Math.pow(d,2)*330,_=f+14+d*28;e.lineWidth=2+d*8,e.beginPath(),e.moveTo(t/2,f),e.lineTo(t/2,_),e.stroke()}for(let u=0;u<3;u++){const d=(a*.55+u*.33)%1,f=.3+d*1.35,_=412+Math.pow(d,1.8)*165,v=135+d*440;[t/2-v,t/2+v].forEach(m=>{e.fillStyle=g.woodWarm,e.fillRect(m-6*f,_-10*f,12*f,44*f),e.fillStyle=Mt("#45624a","#6d945f",s.daylight),e.strokeStyle=g.ink,e.lineWidth=2,e.beginPath(),e.arc(m,_-28*f,30*f,0,Math.PI*2),e.fill(),e.stroke()})}const h=Math.sin(a*11)*3,l=t/2,c=485+h;e.fillStyle="rgba(38, 27, 21, 0.28)",e.beginPath(),e.ellipse(l,668,285,32,0,0,Math.PI*2),e.fill(),ie(e,l-270,c-62,46,28,12,{fill:"#1e2126",stroke:g.ink,lineWidth:3}),ie(e,l+224,c-62,46,28,12,{fill:"#1e2126",stroke:g.ink,lineWidth:3}),ie(e,l-224,c-200,448,192,[58,58,12,12],{fill:"#1e2126",stroke:g.ink,lineWidth:3.6,watercolorSeed:880,variationHex:"#2f343c"}),xe(e,l-150,c-188,l+150,c-188,{color:"rgba(255,255,255,0.22)",width:4,wobble:.3}),ie(e,l-196,c-166,392,148,[34,34,8,8],{fill:"#d9e6ee",stroke:g.ink,lineWidth:3}),ie(e,l-146,c-104,108,72,22,{fill:"#7a685b",stroke:g.ink,lineWidth:2.4}),ie(e,l+38,c-104,108,72,22,{fill:"#7a685b",stroke:g.ink,lineWidth:2.4}),e.restore(),ie(e,48,30,t-96,i-64,20,{stroke:g.ink,lineWidth:3})}_paintCarFront(e,t,i,a,s){const r=Math.sin(a*11)*3,o=t/2,h=485+r;e.save(),e.strokeStyle=g.ink,e.lineWidth=7,e.beginPath(),e.arc(o+88,h-18,44,Math.PI*1.08,Math.PI*1.92),e.stroke(),e.restore(),ie(e,o-238,h+92,74,86,18,{fill:"#232629",stroke:g.ink,lineWidth:3.2}),ie(e,o+164,h+92,74,86,18,{fill:"#232629",stroke:g.ink,lineWidth:3.2}),ie(e,o-254,h-22,508,166,[44,44,24,24],{fill:"#1e5a96",stroke:g.ink,lineWidth:3.6,watercolorSeed:888,variationHex:"#3574b2"}),xe(e,o-158,h-14,o-88,h+20,{color:De("#103152",.48),width:2.6,wobble:.3}),xe(e,o+158,h-14,o+88,h+20,{color:De("#103152",.48),width:2.6,wobble:.3}),xe(e,o-150,h-140,o-108,h-42,{color:"rgba(255,255,255,0.32)",width:10,wobble:.4}),xe(e,o-118,h-144,o-90,h-78,{color:"rgba(255,255,255,0.25)",width:6,wobble:.4}),ie(e,o-152,h+22,304,34,16,{fill:"#1e2126",stroke:g.ink,lineWidth:2.4}),xe(e,o-134,h+33,o-26,h+33,{color:"#dcd9d2",width:2.8,wobble:.2}),xe(e,o+26,h+33,o+134,h+33,{color:"#dcd9d2",width:2.8,wobble:.2}),xe(e,o-122,h+45,o-22,h+45,{color:"#b9b5ae",width:2,wobble:.2}),xe(e,o+22,h+45,o+122,h+45,{color:"#b9b5ae",width:2,wobble:.2}),e.save(),e.translate(o,h+39),e.fillStyle="#1e2126",e.beginPath(),e.arc(0,0,26,0,Math.PI*2),e.fill(),e.fillStyle="#f2f0eb",e.strokeStyle=g.ink,e.lineWidth=2.4,e.beginPath(),e.moveTo(0,-23),e.lineTo(18,0),e.lineTo(0,23),e.lineTo(-18,0),e.closePath(),e.fill(),e.stroke(),e.restore(),[-1,1].forEach(l=>{const c=o+l*184,u=h+34;if(s.daylight<.7){const d=e.createRadialGradient(c,u,8,c,u,82);d.addColorStop(0,"rgba(245, 250, 255, 0.78)"),d.addColorStop(1,"rgba(230, 242, 255, 0)"),e.fillStyle=d,e.beginPath(),e.arc(c,u,82,0,Math.PI*2),e.fill()}e.save(),e.fillStyle="#252930",e.strokeStyle=g.ink,e.lineWidth=2.6,e.beginPath(),e.roundRect(c-42,u-14,84,28,12),e.fill(),e.stroke(),e.fillStyle="#f4f9ff",e.beginPath(),e.arc(c-l*12,u,7.5,0,Math.PI*2),e.arc(c+l*12,u,6.5,0,Math.PI*2),e.fill(),e.strokeStyle="#fff5cf",e.lineWidth=5.5,e.lineCap="round",e.lineJoin="round",e.beginPath(),e.moveTo(c-l*26,u+10),e.lineTo(c+l*34,u+10),e.quadraticCurveTo(c+l*42,u+16,c+l*34,u+42),e.lineTo(c+l*18,u+52),e.stroke(),e.restore()}),ie(e,o-254,h+94,508,52,[10,10,22,22],{fill:"#23262b",stroke:g.ink,lineWidth:3}),e.fillStyle="#141619",e.beginPath(),e.moveTo(o-118,h+72),e.lineTo(o+118,h+72),e.lineTo(o+140,h+118),e.lineTo(o-140,h+118),e.closePath(),e.fill(),e.strokeStyle=g.ink,e.lineWidth=2.2,e.stroke(),[o-196,o+196].forEach(l=>{e.fillStyle="#e8f0f6",e.beginPath(),e.arc(l,h+114,7,0,Math.PI*2),e.fill(),e.stroke()}),ie(e,o-128,h+128,256,15,7,{fill:"#d6d2c9",stroke:g.ink,lineWidth:2}),ie(e,o-56,h+96,112,32,5,{fill:g.paperLight,stroke:g.ink,lineWidth:2.4}),e.fillStyle=g.ink,e.font='bold 20px "Patrick Hand", sans-serif',e.textAlign="center",e.textBaseline="middle",e.fillText("S ♥ L",o,h+112)}mount(e){super.mount(e),this.ctx.effects.configureAmbient(null,0)}update(e,t,i){Ge(this._backMesh,(a,s,r)=>this._paintBack(a,s,r,t,i)),Ge(this._carFrontMesh,(a,s,r)=>this._paintCarFront(a,s,r,t,i)),this.ctx.engine.setAmbientWash("#1e2438",(1-i.daylight)*.12)}}class Bp extends $t{constructor(e){super("anniversary",e),this._lanterns=Array.from({length:5},(t,i)=>({x:.14+i*.18,y:i*.23%1,speed:.045+i%3*.015,phase:i*1.4})),this.anchors={left:{x:-.62,y:-1.35},right:{x:.62,y:-1.35},centerLeft:{x:-.62,y:-1.35},centerRight:{x:.62,y:-1.35},napSpot:{x:0,y:-1.35},snackSpot:{x:0,y:-1.35},stargazeLeft:{x:-.7,y:-1.35},stargazeRight:{x:.7,y:-1.35}},this.bounds={minX:-4,maxX:4,minY:-2.2,maxY:-1.1},this._buildLayers()}_buildLayers(){const e=ve(512,256,28,14,(i,a,s)=>{i.fillStyle=g.paper,i.fillRect(0,0,a,s)},{z:-8,transparent:!1});this.group.add(e),this._skyMesh=ve(1024,512,14.8,7.6,()=>{},{z:-5}),this._skyMesh.position.y=.75,this.group.add(this._skyMesh);const t=ve(1440,810,14.8,8.3,(i,a,s)=>this._paintGardenAndArch(i,a,s),{z:-2.2});t.position.y=-.05,this.group.add(t),this._archLights=ve(900,620,9.2,6.4,()=>{},{z:-.8}),this._archLights.position.set(0,.2,-.8),this._archLights.userData.interactableType="anniv-arch",this.group.add(this._archLights),this.interactables.push(this._archLights),this._cakeMesh=ve(320,200,2.5,1.55,()=>{},{z:3.1}),this._cakeMesh.position.set(0,-2.25,3.1),this._cakeMesh.userData.interactableType="anniv-cake",this.group.add(this._cakeMesh),this.interactables.push(this._cakeMesh)}_paintSky(e,t,i,a,s){const h=Mt("#637196","#e9d3d9",s.daylight);e.fillStyle=h,e.fillRect(0,0,t,i);const l=e.createRadialGradient(t/2,i*.65,24,t/2,i*.65,360);l.addColorStop(0,"rgba(255, 236, 195, 0.42)"),l.addColorStop(1,"rgba(255, 224, 180, 0)"),e.fillStyle=l,e.fillRect(0,0,t,i);const{x:c,y:u}=bn(s.hour,t,i,.46,.24),d=e.createRadialGradient(c,u,10,c,u,82);d.addColorStop(0,"rgba(255, 244, 180, 0.72)"),d.addColorStop(1,"rgba(255, 234, 140, 0)"),e.fillStyle=d,e.beginPath(),e.arc(c,u,82,0,Math.PI*2),e.fill(),Rt(e,c,u,36,{fill:"#ffea82",angle:-.45});const f=.9+Math.sin(a*2.2)*.1;Ye(e,t*.23,i*.26,28*f,{fill:"#ffeb82",seed:23,lineWidth:2.4}),Ye(e,t*.42,i*.16,10,{fill:"#ffea80",seed:11,lineWidth:1.5}),Ye(e,t*.62,i*.18,9,{fill:"#ffea80",seed:19,lineWidth:1.4});for(const _ of this._lanterns){const v=(_.x+Math.sin(a*.6+_.phase)*.025)*t,m=(1-(_.y+a*_.speed)%1)*i*.85,p=e.createRadialGradient(v,m,4,v,m,36);p.addColorStop(0,"rgba(255, 224, 140, 0.75)"),p.addColorStop(1,"rgba(255, 194, 96, 0)"),e.fillStyle=p,e.beginPath(),e.arc(v,m,36,0,Math.PI*2),e.fill(),e.fillStyle="#fce094",e.strokeStyle=g.inkSoft,e.lineWidth=1.6,e.beginPath(),e.roundRect(v-10,m-13,20,26,6),e.fill(),e.stroke()}}_paintGardenAndArch(e,t,i){e.beginPath(),e.moveTo(42,470),e.quadraticCurveTo(t*.3,420,t*.5,435),e.quadraticCurveTo(t*.72,418,t-42,475),e.lineTo(t-42,i-34),e.lineTo(42,i-34),e.closePath(),Je(e,40,410,t-80,i-420,"#8fb170",{alpha:.9,blooms:10,seed:2504,variationHex:"#bdd29c"}),xe(e,56,466,t-56,464,{width:2.2,wobble:2.2,segments:24,seed:25});const a=t/2,s=536,r=235;e.save(),e.strokeStyle=g.woodDark,e.lineWidth=24,e.beginPath(),e.moveTo(a-r,s),e.lineTo(a-r,330),e.arc(a,330,r,Math.PI,0,!1),e.lineTo(a+r,s),e.stroke(),e.strokeStyle=g.woodLight,e.lineWidth=14,e.stroke(),e.restore();const o=["#f2a2ae","#fce8e4","#e87d8f","#f6e1a8"];for(let l=0;l<=14;l++){const c=Math.PI+l/14*Math.PI,u=a+Math.cos(c)*r,d=330+Math.sin(c)*r;e.fillStyle=g.grassGreen,e.strokeStyle=g.ink,e.lineWidth=2,e.beginPath(),e.ellipse(u,d,28,18,c,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=o[l%o.length],e.beginPath(),e.arc(u,d,17,0,Math.PI*2),e.fill(),e.stroke()}e.save(),e.beginPath(),e.ellipse(a,595,290,74,0,0,Math.PI*2),Je(e,a-295,515,590,160,"#f5e8dc",{alpha:.94,blooms:6,seed:2505,variationHex:"#f4c8cd"}),e.strokeStyle=g.ink,e.lineWidth=2.8,e.stroke(),e.strokeStyle="#e48d9a",e.lineWidth=4,e.setLineDash([14,10]),e.beginPath(),e.ellipse(a,595,255,54,0,0,Math.PI*2),e.stroke(),e.restore(),[{x:185,y:545,sz:13},{x:285,y:615,sz:11},{x:355,y:525,sz:10},{x:1080,y:525,sz:11},{x:1160,y:615,sz:13},{x:1260,y:545,sz:11}].forEach((l,c)=>{tr(e,l.x,l.y,l.sz,c%2===0?g.flowerPink:g.flowerBlue,{stemHeight:22,seed:250+c*11})}),ie(e,a-205,44,410,56,24,{fill:"rgba(250, 243, 228, 0.92)",stroke:g.ink,lineWidth:2.6}),e.fillStyle="#c44d5c",e.font='bold 34px "Caveat", cursive',e.textAlign="center",e.textBaseline="middle",e.fillText("25 Aprile · Buon Anniversario 💕",a,72)}_paintArchLights(e,t,i,a){const s=t/2,r=305,o=232;for(let h=1;h<11;h++){const l=Math.PI+h/11*Math.PI,c=s+Math.cos(l)*o,u=r+Math.sin(l)*o+14,d=.6+.4*Math.sin(a*2.8+h),f=e.createRadialGradient(c,u,2,c,u,26);f.addColorStop(0,De("#ffe89a",.85*d)),f.addColorStop(1,De("#ffe89a",0)),e.fillStyle=f,e.beginPath(),e.arc(c,u,26,0,Math.PI*2),e.fill(),e.fillStyle="#fff3b8",e.strokeStyle=g.ink,e.lineWidth=1.6,e.beginPath(),e.arc(c,u,5.5,0,Math.PI*2),e.fill(),e.stroke()}}_paintCake(e,t,i,a){const s=t/2,r=i*.72;e.fillStyle=g.paperLight,e.strokeStyle=g.ink,e.lineWidth=2.6,e.beginPath(),e.ellipse(s,r+10,74,18,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#f2a2ae",e.beginPath(),e.roundRect(s-42,r-36,84,44,14),e.fill(),e.stroke(),e.fillStyle="#fdf2ea",e.beginPath(),e.roundRect(s-44,r-40,88,18,10),e.fill(),e.stroke(),e.fillStyle="#d9525e",e.beginPath(),e.arc(s-6,r-48,8,0,Math.PI*2),e.arc(s+6,r-48,8,0,Math.PI*2),e.fill(),e.stroke(),[-82,82].forEach(h=>{e.fillStyle="rgba(255, 240, 195, 0.85)",e.beginPath(),e.roundRect(s+h-10,r-26,20,26,6),e.fill(),e.stroke(),xe(e,s+h,r,s+h,r+14,{width:3,color:g.inkSoft})});const o=r-66-a*16%24;e.fillStyle=De("#e46a64",.65),e.beginPath(),e.arc(s,o,5,0,Math.PI*2),e.fill()}handleInteractableClick(e){const t=e.userData.interactableType;return t==="anniv-cake"||t==="anniv-arch"?(this.ctx.audio.playKiss(),this.ctx.audio.playSparkle(),this.ctx.effects.spawnEmote("heart",0,-.6,{count:7,scale:.48,vy:1,life:2.3}),this.ctx.effects.spawnEmote("star",0,-.35,{count:5,scale:.46,vy:1.1,life:2.4}),this.ctx.effects.spawnEmote("moon",0,-.3,{count:4,scale:.48,vy:.9,life:2.5}),this.ctx.memory&&this.ctx.memory.addBond(2),"Buon Anniversario, Stella & Luna! 💕"):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient("petal",22,{width:14,height:9})}update(e,t,i){Ge(this._skyMesh,(a,s,r)=>this._paintSky(a,s,r,t,i)),Ge(this._archLights,(a,s,r)=>this._paintArchLights(a,s,r,t)),Ge(this._cakeMesh,(a,s,r)=>this._paintCake(a,s,r,t)),this.ctx.engine.setAmbientWash("#2a2236",(1-i.daylight)*.14)}}class zp{constructor(e,{bus:t,seasonSystem:i,timeSystem:a,weatherSystem:s,calendarEvents:r,interactions:o,audio:h,setRoomOverride:l}){this.root=e,this.bus=t,this.seasonSystem=i,this.timeSystem=a,this.weatherSystem=s,this.calendarEvents=r,this.interactions=o,this.audio=h,this.setRoomOverride=l,this._panelOpen=!1,this._toastTimer=null,this._render(),this._bindEvents()}_render(){const e=this.seasonSystem.list(),t=this.seasonSystem.getCurrent(),i=this.timeSystem.getSnapshot();this.root.innerHTML=`
      <div class="page-fade" id="page-fade"></div>
      <div class="hud-top-left">
        <div class="sketch-chip status-chip">
          <span class="season-icon" id="hud-season-icon">${t.icon}</span>
          <div class="status-text">
            <div class="season-title" id="hud-season-label">${t.label}</div>
            <div class="activity-label" id="hud-activity-label">Si stanno coccolando…</div>
            <div class="event-banner hidden" id="hud-event-banner"></div>
          </div>
          <span class="clock-badge" id="hud-clock">${i.formatted}</span>
        </div>
      </div>

      <div class="hud-top-right">
        <button class="sketch-btn icon-btn" id="btn-audio" title="Suoni">🔊</button>
        <button class="sketch-btn icon-btn" id="btn-menu" title="Stagioni e Tempo">☰</button>
      </div>

      <div class="sketch-drawer hidden" id="hud-drawer">
        <div class="drawer-section">
          <div class="drawer-heading">Luogo</div>
          <div class="season-grid" id="room-buttons">
            <button class="sketch-pill active" data-room="auto">🕒 Auto</button>
            <button class="sketch-pill" data-room="christmas-house">🎄 Casa</button>
            <button class="sketch-pill" data-room="kitchen">☕ Cucina</button>
            <button class="sketch-pill" data-room="orchard-garden">🍎 Frutteto</button>
            <button class="sketch-pill" data-room="onsen">♨️ Onsen</button>
            <button class="sketch-pill" data-room="veranda">🌅 Veranda</button>
            <button class="sketch-pill" data-room="city">🌉 Città</button>
            <button class="sketch-pill" data-room="pizzeria">🍕 Pizzeria</button>
            <button class="sketch-pill" data-room="burgeria">🍔 Hamburgeria</button>
            <button class="sketch-pill" data-room="sushi">🍣 Sushi</button>
            <button class="sketch-pill" data-room="bedroom">🛏️ Camera</button>
            <button class="sketch-pill" data-room="outdoor">🌸 Prato</button>
          </div>
        </div>

        <div class="drawer-section">
          <div class="drawer-heading">Meteo <span id="drawer-weather">${this.weatherSystem?this.weatherSystem.getLabelIt():"Sereno"}</span></div>
          <div class="season-grid" id="weather-buttons">
            <button class="sketch-pill active" data-weather="auto">Auto</button>
            <button class="sketch-pill" data-weather="clear">☀️ Sole</button>
            <button class="sketch-pill" data-weather="rain">🌧️ Pioggia</button>
            <button class="sketch-pill" data-weather="wind">🍃 Vento</button>
            <button class="sketch-pill" data-weather="fog">🌫️ Nebbia</button>
          </div>
        </div>

        <div class="drawer-section">
          <div class="drawer-heading">Stagione</div>
          <div class="season-grid" id="season-buttons">
            ${e.map(a=>`
                <button class="sketch-pill ${a.id===t.id?"active":""}" data-season="${a.id}">
                  <span>${a.icon}</span> ${a.label}
                </button>`).join("")}
          </div>
        </div>

        <div class="drawer-section">
          <div class="drawer-heading">
            Ciclo Giorno / Notte <span id="drawer-phase">${i.phaseLabel}</span>
          </div>
          <div class="mode-row">
            <button class="sketch-pill ${i.mode==="realtime"?"active":""}" data-time-mode="realtime">Reale</button>
            <button class="sketch-pill ${i.mode==="cycle"?"active":""}" data-time-mode="cycle">Ciclo</button>
            <button class="sketch-pill ${i.mode==="manual"?"active":""}" data-time-mode="manual">Manuale</button>
            <input type="time" id="time-custom" class="sketch-time-input" value="${i.formatted}" title="Inserisci un orario personalizzato" />
          </div>
          <div class="date-row">
            <input type="number" id="date-day" class="sketch-date-day" min="1" max="31" value="${i.day}" title="Giorno" />
            <select id="date-month" class="sketch-date-month" title="Mese">
              ${["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"].map((a,s)=>`<option value="${s+1}" ${s+1===i.month?"selected":""}>${a}</option>`).join("")}
            </select>
            <button class="sketch-pill" id="btn-today" title="Torna alla data e ora di oggi">Oggi</button>
          </div>
          <input type="range" id="time-slider" min="0" max="24" step="0.1" value="${i.hour.toFixed(1)}" />
        </div>

        <div class="drawer-section" id="memory-section">
          <div class="drawer-heading">
            Stella & Luna <span id="hud-bond">🧡 Legame 28%</span>
          </div>
          <div id="panda-cards" class="panda-cards"></div>
          <div id="memory-stats" class="memory-stats"></div>
          <div id="episodic-log" class="episodic-log"></div>
        </div>

        <div class="drawer-tip">
          Stella & Luna vivono seguendo l'ora reale (di sera dormono in camera). Clicca sugli alberi del frutteto, sulla TV, sull'albero di Natale o sull'abat-jour!
        </div>
      </div>

      <div class="hud-toast hidden" id="hud-toast"></div>

      <div class="hud-bottom">
        <div class="sketch-toolbar">
          <button class="tool-btn active" data-tool="pet" title="Accarezza i panda o tocca gli oggetti">
            <span>✋</span><small>Carezza</small>
          </button>
          <button class="tool-btn" data-tool="snack" title="Clicca nel mondo per lanciare un bocconcino">
            <span>🍎</span><small>Spuntino</small>
          </button>
          <button class="tool-btn" id="btn-kiss" title="Invitali a darsi un bacino">
            <span>💋</span><small>Bacino</small>
          </button>
          <button class="tool-btn" id="btn-cuddle" title="Momento coccole">
            <span>🧡</span><small>Coccole</small>
          </button>
          <button class="tool-btn" id="btn-play" title="Chiama i panda a giocare">
            <span>✨</span><small>Gioca</small>
          </button>
        </div>
      </div>
    `,this.root.style.setProperty("--ink",g.ink),this.root.style.setProperty("--paper",g.paperLight)}_bindEvents(){const e=this.root.querySelector("#hud-drawer"),t=this.root.querySelector("#btn-menu"),i=this.root.querySelector("#btn-audio"),a=this.root.querySelector("#time-slider"),s=this.root.querySelector("#time-custom"),r=this.root.querySelector("#date-day"),o=this.root.querySelector("#date-month"),h=()=>{if(!r||!o)return;const c=Math.max(1,Math.min(31,parseInt(r.value,10)||1)),u=Math.max(1,Math.min(12,parseInt(o.value,10)||1));r.value=String(c),this.seasonSystem.manualOverride=!1,this.timeSystem.setDate(u,c),this.audio.playClickSoft()};r&&r.addEventListener("change",h),o&&o.addEventListener("change",h);const l=this.root.querySelector("#btn-today");l&&l.addEventListener("click",()=>{const c=new Date,u=c.getMonth()+1,d=c.getDate();r&&(r.value=String(d)),o&&(o.value=String(u)),this.seasonSystem.manualOverride=!1,this.timeSystem.setDate(u,d),this.timeSystem.setMode("realtime"),this._syncTimeModeButtons("realtime"),s&&(s.value=this.timeSystem.getFormattedTime()),a&&(a.value=this.timeSystem.hour.toFixed(1)),this.audio.playClickSoft(),this.showToast("Tornati a oggi! 📅")}),t.addEventListener("click",()=>{this._panelOpen=!this._panelOpen,e.classList.toggle("hidden",!this._panelOpen),this.audio.playClickSoft()}),i.addEventListener("click",()=>{const c=!this.audio.muted;this.audio.setMuted(c),i.textContent=c?"🔇":"🔊"}),this.root.querySelectorAll("[data-room]").forEach(c=>{c.addEventListener("click",()=>{this.setRoomOverride&&this.setRoomOverride(c.dataset.room),this.root.querySelectorAll("[data-room]").forEach(u=>{u.classList.toggle("active",u.dataset.room===c.dataset.room)}),this.audio.playClickSoft()})}),this.root.querySelectorAll("[data-weather]").forEach(c=>{c.addEventListener("click",()=>{this.weatherSystem&&this.weatherSystem.setMode(c.dataset.weather),this.root.querySelectorAll("[data-weather]").forEach(d=>{d.classList.toggle("active",d.dataset.weather===c.dataset.weather)});const u=this.root.querySelector("#drawer-weather");u&&this.weatherSystem&&(u.textContent=this.weatherSystem.getLabelIt()),this.audio.playClickSoft()})}),this.root.querySelectorAll("[data-season]").forEach(c=>{c.addEventListener("click",()=>{this.seasonSystem.setSeason(c.dataset.season,!0),this.audio.playClickSoft()})}),this.root.querySelectorAll("[data-time-mode]").forEach(c=>{c.addEventListener("click",()=>{c.dataset.timeMode==="realtime"&&(this.seasonSystem.manualOverride=!1),this.timeSystem.setMode(c.dataset.timeMode),c.dataset.timeMode==="realtime"&&(r&&(r.value=String(this.timeSystem.day)),o&&(o.value=String(this.timeSystem.month)),s&&(s.value=this.timeSystem.getFormattedTime()),a&&(a.value=this.timeSystem.hour.toFixed(1))),this._syncTimeModeButtons(c.dataset.timeMode),this.audio.playClickSoft()})}),a.addEventListener("input",()=>{this.timeSystem.setMode("manual"),this._syncTimeModeButtons("manual"),this.timeSystem.setHour(parseFloat(a.value)),s&&(s.value=this.timeSystem.getFormattedTime())}),s&&s.addEventListener("input",()=>{if(!s.value)return;const[c,u]=s.value.split(":").map(Number);if(Number.isNaN(c)||Number.isNaN(u))return;this.timeSystem.setMode("manual"),this._syncTimeModeButtons("manual");const d=c+u/60;this.timeSystem.setHour(d),a.value=d.toFixed(2)}),this.root.querySelectorAll("[data-tool]").forEach(c=>{c.addEventListener("click",()=>{this.interactions.setTool(c.dataset.tool),this.audio.playClickSoft()})}),this.root.querySelector("#btn-kiss").addEventListener("click",()=>this.interactions.triggerKiss()),this.root.querySelector("#btn-cuddle").addEventListener("click",()=>this.interactions.triggerCuddle()),this.root.querySelector("#btn-play").addEventListener("click",()=>this.interactions.triggerPlay()),this.bus.on("tool:changed",c=>{this.root.querySelectorAll("[data-tool]").forEach(u=>{u.classList.toggle("active",u.dataset.tool===c)})}),this.bus.on("date:changed",({month:c,day:u})=>{r&&document.activeElement!==r&&(r.value=String(u)),o&&document.activeElement!==o&&(o.value=String(c))}),this.bus.on("season:changed",c=>{this.root.querySelector("#hud-season-icon").textContent=c.icon,this.root.querySelector("#hud-season-label").textContent=c.label,this.root.querySelectorAll("[data-season]").forEach(u=>{u.classList.toggle("active",u.dataset.season===c.id)})}),this.bus.on("activity:changed",({label:c})=>{const u=this.root.querySelector("#hud-activity-label");u&&(u.textContent=c)}),this.bus.on("toast",c=>this.showToast(c)),this.bus.on("memory:updated",c=>this._renderMemory(c))}_renderMemory({bond:e,relationship:t,stats:i,episodes:a,pandas:s}){const r=this.root.querySelector("#hud-bond");if(r){const c=t?`${t.icon} ${t.label} · `:"";r.textContent=`${c}🧡 ${e}%`}const o=this.root.querySelector("#panda-cards");o&&s&&(o.innerHTML=s.map(c=>{const u=(d,f,_)=>`
            <div class="need-row">
              <span>${d}</span>
              <div class="need-track"><div class="need-fill" style="width:${Math.round(f)}%;background:${_}"></div></div>
            </div>`;return`
            <div class="panda-card">
              <div class="panda-card-head">
                <strong>${c.name} ${c.gender}</strong>
                <span class="mood-pill">${c.mood.icon} ${c.mood.label}</span>
              </div>
              <div class="panda-act">${c.activity||""}</div>
              ${u("Energia",c.needs.energy,"#8ea867")}
              ${u("Fame",c.needs.hunger,"#df6027")}
              ${u("Affetto",c.needs.affection,"#e46a64")}
              ${u("Svago",c.needs.fun,"#6e97b8")}
            </div>`}).join(""));const h=this.root.querySelector("#memory-stats");h&&i&&(h.textContent=`💋 ${i.kisses} · ✋ ${i.pets} · 🎮 ${i.games} · 📖 ${i.books} · ✏️ ${i.drawings}`);const l=this.root.querySelector("#episodic-log");if(l&&Array.isArray(a)){const c=a.filter(u=>u.type!=="visitRoom");l.innerHTML=c.length>0?'<div class="ep-title">Ricordi recenti</div>'+c.map(u=>`<div class="ep-item"><span>${u.time}</span> ${u.label}</div>`).join(""):""}}_syncTimeModeButtons(e){this.root.querySelectorAll("[data-time-mode]").forEach(t=>{t.classList.toggle("active",t.dataset.timeMode===e)})}showToast(e){const t=this.root.querySelector("#hud-toast");t&&(t.textContent=e,t.classList.remove("hidden"),this._toastTimer&&clearTimeout(this._toastTimer),this._toastTimer=setTimeout(()=>t.classList.add("hidden"),1800))}update(e){const t=this.root.querySelector("#hud-clock");t&&(t.textContent=e.formatted);const i=this.root.querySelector("#drawer-phase");i&&(i.textContent=e.phaseLabel);const a=this.root.querySelector("#time-slider");a&&e.mode!=="manual"&&(a.value=e.hour.toFixed(1));const s=this.root.querySelector("#time-custom");s&&e.mode!=="manual"&&document.activeElement!==s&&(s.value=e.formatted);const r=this.root.querySelector("#hud-event-banner");if(r&&this.calendarEvents){const o=this.calendarEvents.getPrimaryBanner();o?(r.textContent=o,r.classList.remove("hidden")):r.classList.add("hidden")}}}const mo=new Set(["christmas-house","kitchen","orchard-garden","onsen","veranda","bedroom","outdoor","anniversary"]),go=new Set(["city","pizzeria","burgeria","sushi"]),ta={"christmas-house":"Casa di Natale",kitchen:"Cucina","orchard-garden":"Frutteto",onsen:"Onsen",veranda:"Veranda",bedroom:"Camera da letto",outdoor:"Prato",city:"Città",pizzeria:"Pizzeria",burgeria:"Hamburgeria",sushi:"Sushi",anniversary:"Anniversario 💕"};function _o(n,e){return!n||!e||n===e||n==="car-ride"?!1:go.has(n)||go.has(e)?!0:!(mo.has(n)&&mo.has(e))}function Hp(){const n=document.getElementById("scene-canvas"),e=document.getElementById("hud-root"),t=new Qo,i=new el,a=new nl,s=new sl,r=new tl(t),o=new al(s,r),h=new mp(n,t),l=new yp(h.scene),c=s.getElapsedMinutesSinceLastVisit();if(c>2){const P=Math.min(28,c*.25);["stella","luna"].forEach(le=>{const U=s.data.pandas[le].needs;U.hunger=Math.max(32,U.hunger-P*.8),U.affection=Math.max(38,U.affection-P*.7),U.fun=Math.max(35,U.fun-P*.6)})}Pp(i),Rp(i),i.registerScene("outdoor",P=>new Cp(P)),i.registerScene("christmas-house",P=>new Lp(P)),i.registerScene("orchard-garden",P=>new Ip(P)),i.registerScene("bedroom",P=>new Dp(P)),i.registerScene("kitchen",P=>new kp(P)),i.registerScene("onsen",P=>new Up(P)),i.registerScene("veranda",P=>new Np(P)),i.registerScene("city",P=>new Fp(P)),i.registerScene("pizzeria",P=>new ea(P,"pizzeria")),i.registerScene("burgeria",P=>new ea(P,"burgeria")),i.registerScene("sushi",P=>new ea(P,"sushi")),i.registerScene("car-ride",P=>new Op(P)),i.registerScene("anniversary",P=>new Bp(P));const u=new il(t,i,r),d=new rl(t,r,u),f=new ol(t,r),_=ve(1024,512,18,10.2,()=>{},{z:16});h.scene.add(_);const v=ve(280,260,2,1.85,()=>{},{z:4.5});v.position.set(0,-2.55,4.5),v.visible=!1,h.scene.add(v);const m=ve(1280,240,14,2.6,()=>{},{z:4.4});m.position.set(0,-2.45,4.4),m.visible=!1,h.scene.add(m);function p(P,le,U,$){const re=(J,te,se,Re)=>{const Qe=.72+Math.sin($*8.5+Re*2.1)*.22,Pe=P.createRadialGradient(J,te,8,J,te,82*se);Pe.addColorStop(0,`rgba(255, 198, 92, ${.42*Qe})`),Pe.addColorStop(1,"rgba(255, 152, 52, 0)"),P.fillStyle=Pe,P.beginPath(),P.arc(J,te,82*se,0,Math.PI*2),P.fill(),P.fillStyle=g.grassDark,P.strokeStyle=g.ink,P.lineWidth=2.6,P.beginPath(),P.roundRect(J-7*se,te-52*se,14*se,18*se,4),P.fill(),P.stroke(),P.fillStyle="#e27428",P.beginPath(),P.ellipse(J-18*se,te,24*se,34*se,0,0,Math.PI*2),P.ellipse(J+18*se,te,24*se,34*se,0,0,Math.PI*2),P.fill(),P.stroke(),P.fillStyle="#ec8838",P.beginPath(),P.ellipse(J,te,24*se,36*se,0,0,Math.PI*2),P.fill(),P.stroke(),P.fillStyle=`rgba(255, 232, 130, ${.85+Qe*.15})`,P.beginPath(),P.moveTo(J-18*se,te-8*se),P.lineTo(J-10*se,te-20*se),P.lineTo(J-2*se,te-8*se),P.closePath(),P.moveTo(J+2*se,te-8*se),P.lineTo(J+10*se,te-20*se),P.lineTo(J+18*se,te-8*se),P.closePath(),P.fill(),P.stroke(),P.beginPath(),P.arc(J,te+4*se,14*se,.15,Math.PI-.15),P.closePath(),P.fill(),P.stroke()};re(185,U*.62,1,0),re(255,U*.69,.72,1),re(le-185,U*.62,1,2),re(le-255,U*.69,.72,3)}function b(P,le,U,$){const re=le/2,J=U*.78;P.fillStyle=g.paperLight,P.strokeStyle=g.ink,P.lineWidth=3,P.beginPath(),P.ellipse(re,J+12,82,18,0,0,Math.PI*2),P.fill(),P.stroke(),P.fillStyle="#f5d2c8",P.beginPath(),P.roundRect(re-58,J-52,116,62,14),P.fill(),P.stroke(),P.fillStyle="#f9efe0",P.beginPath(),P.roundRect(re-60,J-56,120,22,10),P.fill(),P.stroke(),P.fillStyle="#fbe3a4",P.beginPath(),P.roundRect(re-38,J-94,76,42,10),P.fill(),P.stroke(),[-26,0,26].forEach(te=>{P.fillStyle="#d95742",P.beginPath(),P.arc(re+te,J-96,8,0,Math.PI*2),P.fill(),P.stroke()}),[-20,0,20].forEach((te,se)=>{P.fillStyle=se===1?"#8ab4d1":"#e69ea4",P.fillRect(re+te-4,J-134,8,36),P.strokeRect(re+te-4,J-134,8,36);const Re=Math.sin($*10+se*1.7)*3;P.fillStyle="#ffe278",P.beginPath(),P.ellipse(re+te+Re*.4,J-146,6,11,0,0,Math.PI*2),P.fill(),P.strokeStyle=g.fireOrange,P.lineWidth=2,P.stroke(),P.strokeStyle=g.ink,P.lineWidth=2.6})}const A=new uo({id:"stella",name:"Stella",gender:"♀",personality:fo.stella,needs:{...s.data.pandas.stella.needs},colors:{orange:g.pandaOrange,orangeLight:g.pandaOrangeLight,brown:g.pandaBrown},scarfColor:g.xmasRed,holly:!1,showScarf:!0,scale:1,x:-.65,y:-1.18,z:2}),T=new uo({id:"luna",name:"Luna",gender:"♂",personality:fo.luna,needs:{...s.data.pandas.luna.needs},colors:{orange:g.panda2Orange,orangeLight:g.panda2OrangeLight,brown:g.panda2Brown},scarfColor:g.flowerBlue,holly:!0,showScarf:!0,scale:.96,x:.52,y:-1.18,z:2}),B=[A,T];B.forEach(P=>h.scene.add(P.group));const R=new Sp({pandas:B,registry:i,bus:t,effects:l,audio:a,timeSystem:r,memory:s,episodic:o}),C=new Mp({engine:h,pandas:B,brain:R,effects:l,audio:a,bus:t});let N="auto";const E={engine:h,bus:t,effects:l,audio:a,timeSystem:r,weatherSystem:d,calendarEvents:f,memory:s,episodic:o,onOrchardFruitDrop:(P,le)=>R.triggerSnackAt(P,le)},M=new Map;let x=null,X=null,O=null;function j(P){if(N!=="auto")return N;const le=r.hour;if(r.month===4&&r.day===25&&!r.isBedtime())return"anniversary";if(r.isBedtime())return"bedroom";if(d.isRaining())return P.id==="december-christmas"?"christmas-house":"kitchen";if(le>=6.5&&le<9.5||le>=12.5&&le<14.5)return"kitchen";if(le>=9.5&&le<12.5)return P.id==="december-christmas"?"christmas-house":"orchard-garden";if(le>=14.5&&le<17.5)return P.id==="summer"?"veranda":P.sceneId;if(le>=17.75&&le<19)return P.id==="winter"||P.id==="december-christmas"||P.id==="autumn"?r.day%7===0?"onsen":P.sceneId:"veranda";if(le>=19.5&&le<21.5){const U=["pizzeria","city","burgeria","sushi","kitchen"],$=U.filter(te=>!o.wasLastDinner(te)),re=$.length>0?$:U,J=Math.floor(r.day%re.length);return re[J]}return P.sceneId}function Q(P,le){if(x&&x.unmount(),M.has(P)||M.set(P,i.createScene(P,E)),x=M.get(P),X=P,x.mount(le),P==="car-ride"){R.soloStates.clear(),R.chaseState=null,R.subState=null,R.currentActivity={id:"car-ride",label:"In viaggio in macchina 🚗"},R.activitySpec=null,B.forEach((re,J)=>{re.group.visible=!0;const te=J===0?x.getAnchor("left"):x.getAnchor("right");re.setPosition(te.x,te.y,1.5),re.setPose("cuddle"),re.setFacing(J===0),re.currentActivityLabel=J===0?"In viaggio con Luna 🚗":"Guida verso la destinazione 🚗"}),t.emit("activity:changed",{id:"car-ride",label:`In macchina verso ${ta[O==null?void 0:O.targetId]||"destinazione"}…`});return}B.forEach(re=>{re.group.visible=!0});const U=P==="bedroom",$=f.isBirthday();A.setAccessory({showScarf:U?!1:le.showScarf,holly:!1,partyHat:$}),T.setAccessory({showScarf:U?!1:le.showScarf,holly:U?!1:le.holly,partyHat:$}),C.setScene(x),R.attachScene(x,le),t.emit("room:changed",{id:P,override:N})}let q=null,ee=null;function G(P,le){const U=document.getElementById("page-fade");if(!U||!x){ee=null,Q(P,le);return}q&&ee===P||(q&&clearTimeout(q),ee=P,U.classList.remove("active","playing"),U.offsetWidth,U.classList.add("playing"),q=setTimeout(()=>{q=null,ee=null;try{Q(P,le)}catch($){console.error("Scene mount error:",$)}},260))}function he(P,le=!1){const U=j(P);if(!le&&(X===U||(O==null?void 0:O.targetId)===U)){if(X!=="car-ride"){const $=f.isBirthday();A.setAccessory({showScarf:U==="bedroom"?!1:P.showScarf,holly:!1,partyHat:$}),T.setAccessory({showScarf:U==="bedroom"?!1:P.showScarf,holly:U==="bedroom"?!1:P.holly,partyHat:$})}return}if(_o(X,U)){const $=r.mode==="cycle"?1.6:4;O={targetId:U,season:P,remaining:$},M.has("car-ride")||M.set("car-ride",i.createScene("car-ride",E)),M.get("car-ride").setDestinationLabel(ta[U]||U),o.remember("carRide",`In macchina verso ${ta[U]||U} 🚗`),a.playClickSoft(),G("car-ride",P);return}O=null,G(U,P)}function ge(P){N=P;const le=j(u.getCurrent());O&&O.targetId!==le&&(O=null),he(u.getCurrent(),!0)}const Ae=new zp(e,{bus:t,seasonSystem:u,timeSystem:r,weatherSystem:d,calendarEvents:f,interactions:C,audio:a,setRoomOverride:ge});t.on("weather:changed",({current:P})=>{P==="rain"?(a.startRain(),o.remember("weather","Pioggia leggera: al caldo in casa 🌧️")):a.stopRain(),N==="auto"&&he(u.getCurrent(),!1)}),t.on("event:1111:start",({label:P})=>{R.startSpecial1111Kiss(),o.remember("special1111","Bacino speciale delle 11:11 ✨"),a.playKiss(),a.playSparkle(),t.emit("toast",P)}),t.on("event:1111:end",()=>{R.endSpecial1111AndPickNext()}),t.on("city:fireworks",({label:P})=>{R.startActivity("watchFireworks",!1),o.remember("watchFireworks","Fuochi d’artificio in città 🎆"),a.playSparkle(),t.emit("toast",P)}),t.on("chase:roomSwitch",({roomId:P})=>{G(P,u.getCurrent())}),t.on("goal:roomSwitch",({roomId:P})=>{N==="auto"&&G(P,u.getCurrent())}),t.on("energy:goToBed",()=>{if(X!=="bedroom"&&X!=="car-ride")if(_o(X,"bedroom")){const P=r.mode==="cycle"?1.6:4;O={targetId:"bedroom",season:u.getCurrent(),remaining:P},M.has("car-ride")||M.set("car-ride",i.createScene("car-ride",E)),M.get("car-ride").setDestinationLabel("Camera da letto"),G("car-ride",u.getCurrent())}else G("bedroom",u.getCurrent())}),t.on("event:monthlyGift",({label:P})=>{s.addBond(5),o.remember("mesiversario","Buon mesiversario del 25 🎁💕"),R.startActivity("kiss",!1),a.playKiss(),a.playSparkle(),l.spawnEmote("heart",(A.x+T.x)/2,A.y+1.05,{count:6,scale:.46}),l.spawnEmote("sparkle",(A.x+T.x)/2,A.y+1.25,{count:6,scale:.46}),t.emit("toast",P)}),t.on("event:specialDay",P=>{setTimeout(()=>{t.emit("toast",`Oggi: ${P.label}`),o.remember("specialDay",P.label);const le=(A.x+T.x)/2,U=Math.max(A.y,T.y)+1.1;P.id==="anniversary"||P.id==="christmas"?(R.startActivity("kiss",!1),s.addBond(10),a.playKiss(),a.playBell(),l.spawnEmote("heart",le,U,{count:8,scale:.5,vy:1,life:2.4}),l.spawnEmote("star",le,U+.2,{count:7,scale:.48,vy:1.1,life:2.4}),l.spawnEmote(P.id==="christmas"?"sparkle":"moon",le,U+.25,{count:6,scale:.48,vy:.9,life:2.5})):P.id==="stella-birthday"||P.id==="luna-birthday"?(R.startActivity("playStretchWave",!1),s.addBond(6),a.playBell(),l.spawnEmote("star",le,U,{count:7,scale:.48,vy:1,life:2.4}),l.spawnEmote("heart",le,U+.15,{count:6,scale:.46,vy:.9,life:2.3})):P.id==="halloween"?(R.startActivity("danceTogether",!1),s.addBond(8),a.playBell(),l.spawnEmote("sparkle",le,U,{count:7,scale:.48,vy:1,life:2.4}),l.spawnEmote("star",le,U+.18,{count:6,scale:.46,vy:1.1,life:2.4}),l.spawnEmote("moon",le,U+.24,{count:5,scale:.48,vy:.9,life:2.5}),t.emit("toast","Dolcetto o scherzetto! Buon Halloween 🎃✨")):(a.playSparkle(),l.spawnEmote("sparkle",le,U,{count:6,scale:.48}))},600)}),t.on("season:changed",P=>he(P,!0)),he(u.getCurrent(),!0),window.addEventListener("beforeunload",()=>s.save()),c>=1&&s.data.stats.pets+s.data.stats.kisses>0&&setTimeout(()=>{t.emit("toast","Bentornato! Stella & Luna ti aspettavano 🧡")},800),h.addUpdatable((P,le)=>{r.update(P),d.update(P),f.update();const U=r.getSnapshot(),$=f.isBirthday();A.partyHat!==$&&A.setAccessory({partyHat:$}),T.partyHat!==$&&T.setAccessory({partyHat:$});const re=$&&X!=="car-ride"&&X!=="bedroom";v.visible=re,re&&Ge(v,(te,se,Re)=>b(te,se,Re,le));const J=f.hasPumpkins()&&X!=="car-ride";if(m.visible=J,J&&Ge(m,(te,se,Re)=>p(te,se,Re,le)),O){if(O.remaining-=P,O.remaining<=0){const{targetId:te,season:se}=O;O=null,G(te,se)}}else if(X==="car-ride"&&!q)G(j(u.getCurrent()),u.getCurrent());else if(N==="auto"&&!q){const te=X==="bedroom"&&B.some(se=>se.needs.energy<80);!R.chaseState&&!R.goalChain&&!te&&he(u.getCurrent(),!1)}Ge(_,(te,se,Re)=>{const Qe=d.current;if(Qe==="rain"){te.strokeStyle="rgba(205, 220, 235, 0.45)",te.lineWidth=2;for(let Pe=0;Pe<42;Pe++){const $e=(Pe*83+le*75)%se,I=(Pe*97+le*360)%Re;te.beginPath(),te.moveTo($e,I),te.lineTo($e-10,I+26),te.stroke()}}else if(Qe==="fog"){const Pe=.14+Math.sin(le*.4)*.04,$e=te.createLinearGradient(0,0,0,Re);$e.addColorStop(0,`rgba(245, 239, 228, ${Pe*.4})`),$e.addColorStop(.55,`rgba(245, 239, 228, ${Pe})`),$e.addColorStop(1,`rgba(245, 239, 228, ${Pe*1.25})`),te.fillStyle=$e,te.fillRect(0,0,se,Re)}if(f.hasFireworks()){const Pe=le*.55%1,$e=se*(.28+Math.floor(le*.55)%3*.22),I=Re*.24,bt=["#f5d963","#e88b82","#9ac4df"];te.strokeStyle=bt[Math.floor(le*.55)%bt.length],te.lineWidth=3,te.globalAlpha=Math.max(0,1-Pe);for(let We=0;We<10;We++){const He=We/10*Math.PI*2;te.beginPath(),te.moveTo($e+Math.cos(He)*Pe*18,I+Math.sin(He)*Pe*18),te.lineTo($e+Math.cos(He)*Pe*64,I+Math.sin(He)*Pe*64),te.stroke()}te.globalAlpha=1}}),x&&x.update(P,le,U),O||(R.update(P),B.forEach(te=>te.update(P,le))),l.update(P,le),Ae.update(U)}),h.start(),window.__redPandaLife={bus:t,registry:i,seasonSystem:u,timeSystem:r,weatherSystem:d,calendarEvents:f,pandas:B,brain:R,memory:s,setRoomOverride:ge}}Hp();
