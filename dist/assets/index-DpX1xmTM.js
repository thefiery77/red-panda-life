(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function t(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(r){if(r.ep)return;r.ep=!0;const s=t(r);fetch(r.href,s)}})();class Jo{constructor(){this._listeners=new Map}on(e,t){return this._listeners.has(e)||this._listeners.set(e,new Set),this._listeners.get(e).add(t),()=>this.off(e,t)}off(e,t){const i=this._listeners.get(e);i&&i.delete(t)}emit(e,t){const i=this._listeners.get(e);if(i)for(const r of i)r(t)}}class Qo{constructor(){this.seasons=new Map,this.scenes=new Map,this.activities=new Map,this.tools=new Map}registerSeason(e){return this.seasons.set(e.id,e),this}getSeason(e){return this.seasons.get(e)}listSeasons(){return Array.from(this.seasons.values())}registerScene(e,t){return this.scenes.set(e,t),this}createScene(e,t){const i=this.scenes.get(e);if(!i)throw new Error(`Scene "${e}" is not registered.`);return i(t)}registerActivity(e){return this.activities.set(e.id,e),this}getActivity(e){return this.activities.get(e)}listActivities(){return Array.from(this.activities.values())}registerTool(e){return this.tools.set(e.id,e),this}getTool(e){return this.tools.get(e)}listTools(){return Array.from(this.tools.values())}}class el{constructor(e){this.bus=e;const t=new Date;this.hour=t.getHours()+t.getMinutes()/60+t.getSeconds()/3600,this.month=t.getMonth()+1,this.day=t.getDate(),this.mode="realtime",this.cycleSpeedHoursPerSec=.15,this._lastPhase=this.getPhase()}setMode(e){if(this.mode=e,e==="realtime"){const t=new Date;this.hour=t.getHours()+t.getMinutes()/60}this.bus.emit("time:modeChanged",{mode:e,hour:this.hour})}setHour(e){this.hour=(e%24+24)%24;const t=this.getPhase();t!==this._lastPhase&&(this._lastPhase=t,this.bus.emit("time:phaseChanged",t)),this.bus.emit("time:updated",this.getSnapshot())}setDate(e,t=15){this.month=e,this.day=t,this.bus.emit("date:changed",{month:e,day:t})}update(e){if(this.mode==="realtime"){const i=new Date;this.hour=i.getHours()+i.getMinutes()/60+i.getSeconds()/3600}else this.mode==="cycle"&&(this.hour=(this.hour+e*this.cycleSpeedHoursPerSec)%24);const t=this.getPhase();t!==this._lastPhase&&(this._lastPhase=t,this.bus.emit("time:phaseChanged",t))}isBedtime(){return this.hour>=21.5||this.hour<6.5}getPhase(){const e=this.hour;return e>=5.5&&e<8.5?"dawn":e>=8.5&&e<17?"day":e>=17&&e<20?"dusk":"night"}getPhaseLabelIt(){return{dawn:"Alba",day:"Giorno",dusk:"Tramonto",night:"Notte"}[this.getPhase()]||"Giorno"}getDaylight(){const e=this.hour;return e>=9&&e<=16.5?1:e>=20.5||e<=5?0:e>5&&e<9?(e-5)/4:1-(e-16.5)/4}getWarmth(){const e=this.hour,t=Math.abs(e-7),i=Math.abs(e-18.2),r=Math.min(t,i);return Math.max(0,1-r/2.2)}getFormattedTime(){const e=Math.round((this.hour%24+24)%24*60)%1440,t=Math.floor(e/60),i=e%60;return`${String(t).padStart(2,"0")}:${String(i).padStart(2,"0")}`}getSnapshot(){return{hour:this.hour,month:this.month,day:this.day,phase:this.getPhase(),phaseLabel:this.getPhaseLabelIt(),daylight:this.getDaylight(),warmth:this.getWarmth(),formatted:this.getFormattedTime(),mode:this.mode}}}class tl{constructor(e,t,i){this.bus=e,this.registry=t,this.timeSystem=i,this.currentId=this.resolveSeasonForMonth(i.month),this.manualOverride=!1,e.on("date:changed",({month:r})=>{this.manualOverride||this.setSeason(this.resolveSeasonForMonth(r),!1)})}resolveSeasonForMonth(e){const t=this.registry.listSeasons(),i=t.find(s=>s.priority&&s.months.includes(e));if(i)return i.id;const r=t.find(s=>s.months.includes(e));return r?r.id:"december-christmas"}getCurrent(){return this.registry.getSeason(this.currentId)||this.registry.listSeasons()[0]}setSeason(e,t=!0){this.registry.getSeason(e)&&(this.currentId===e&&t===this.manualOverride||(this.currentId=e,this.manualOverride=t,this.bus.emit("season:changed",this.getCurrent())))}list(){return this.registry.listSeasons()}}class il{constructor(){this.ctx=null,this.muted=!1}_ensure(){if(this.muted)return null;if(!this.ctx){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;this.ctx=new e}return this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{}),this.ctx}setMuted(e){this.muted=e,e?this.stopRain():this._rainWanted&&this.startRain()}startRain(){if(this._rainWanted=!0,this.muted||this._rainNode)return;const e=this._ensure();if(!e)return;const t=e.sampleRate*2,i=e.createBuffer(1,t,e.sampleRate),r=i.getChannelData(0);for(let h=0;h<t;h++)r[h]=(Math.random()*2-1)*.4;const s=e.createBufferSource();s.buffer=i,s.loop=!0;const a=e.createBiquadFilter();a.type="lowpass",a.frequency.value=1150;const o=e.createGain();o.gain.value=.025,s.connect(a),a.connect(o),o.connect(e.destination),s.start(),this._rainNode={noise:s,gain:o}}stopRain(){if(this._rainWanted=!1,!!this._rainNode){try{this._rainNode.noise.stop()}catch{}this._rainNode=null}}_tone(e,t=.2,i="sine",r=.06,s=0,a=null){const o=this._ensure();if(!o)return;const h=o.currentTime+s,l=o.createOscillator(),c=o.createGain();l.type=i,l.frequency.setValueAtTime(e,h),a&&l.frequency.exponentialRampToValueAtTime(a,h+t),c.gain.setValueAtTime(1e-4,h),c.gain.linearRampToValueAtTime(r,h+.02),c.gain.exponentialRampToValueAtTime(1e-4,h+t),l.connect(c),c.connect(o.destination),l.start(h),l.stop(h+t+.02)}playPet(){this._tone(420,.16,"triangle",.045,0,520),this._tone(580,.22,"sine",.04,.06,660)}playKiss(){this._tone(520,.12,"sine",.055,0,740),this._tone(660,.14,"sine",.05,.12,880),this._tone(990,.24,"triangle",.035,.22,1046)}playSnack(){this._tone(360,.1,"triangle",.05,0,480),this._tone(520,.14,"triangle",.045,.09,600)}playBell(){this._tone(1046,.45,"sine",.04,0),this._tone(1568,.38,"sine",.025,.04),this._tone(1318,.42,"sine",.03,.18)}playClickSoft(){this._tone(480,.08,"sine",.03,0,390)}playSparkle(){[784,987,1175,1568].forEach((t,i)=>this._tone(t,.25,"sine",.028,i*.055))}}const la="red-panda-life-memory-v1";class nl{constructor(){this.data=this._load()}_defaultState(){return{version:1,lastVisit:Date.now(),bond:28,stats:{pets:0,kisses:0,snacks:0,games:0,books:0,drawings:0,fruitHarvested:2,bakedTreats:0},episodes:[],longTerm:{lastDinnerVenue:null,totalBites:0,totalMakeUps:0,visitedRooms:{}},pandas:{stella:{needs:{energy:78,hunger:72,affection:82,fun:68,comfort:86},lastActivity:"cuddle"},luna:{needs:{energy:84,hunger:74,affection:76,fun:80,comfort:78},lastActivity:"gaming"}}}}_load(){var e,t,i,r,s,a;try{const o=localStorage.getItem(la);if(!o)return this._defaultState();const h=JSON.parse(o),l=this._defaultState();return{...l,...h,stats:{...l.stats,...h.stats||{}},pandas:{stella:{...l.pandas.stella,...((e=h.pandas)==null?void 0:e.stella)||{},needs:{...l.pandas.stella.needs,...((i=(t=h.pandas)==null?void 0:t.stella)==null?void 0:i.needs)||{}}},luna:{...l.pandas.luna,...((r=h.pandas)==null?void 0:r.luna)||{},needs:{...l.pandas.luna.needs,...((a=(s=h.pandas)==null?void 0:s.luna)==null?void 0:a.needs)||{}}}}}}catch{return this._defaultState()}}getElapsedMinutesSinceLastVisit(){return Math.max(0,Date.now()-(this.data.lastVisit||Date.now()))/6e4}save(){try{this.data.lastVisit=Date.now(),localStorage.setItem(la,JSON.stringify(this.data))}catch{}}incrementStat(e,t=1){this.data.stats[e]===void 0&&(this.data.stats[e]=0),this.data.stats[e]+=t}addBond(e){this.data.bond=Math.max(0,Math.min(100,(this.data.bond||0)+e))}reset(){this.data=this._defaultState(),this.save()}}class sl{constructor(e,t=null){this.store=e,this.timeSystem=t,this.store.data.episodes||(this.store.data.episodes=[]),this.store.data.longTerm||(this.store.data.longTerm={lastDinnerVenue:null,totalBites:0,totalMakeUps:0,visitedRooms:{}})}remember(e,t,i={}){const r={type:e,label:t,meta:i,ts:Date.now(),gameTime:this.timeSystem?this.timeSystem.getFormattedTime():null};this.store.data.episodes.unshift(r),this.store.data.episodes.length>24&&(this.store.data.episodes.length=24);const s=this.store.data.longTerm;return e==="bite"&&(s.totalBites=(s.totalBites||0)+1),e==="makeUp"&&(s.totalMakeUps=(s.totalMakeUps||0)+1),e==="dinner"&&i.venue&&(s.lastDinnerVenue=i.venue),e==="visitRoom"&&i.room&&(s.visitedRooms[i.room]=(s.visitedRooms[i.room]||0)+1),r}getLast(e){return this.store.data.episodes.find(t=>t.type===e)||null}hasRecent(e,t=45){const i=this.getLast(e);return i?(Date.now()-i.ts)/1e3<=t:!1}wasLastDinner(e){var t;return((t=this.store.data.longTerm)==null?void 0:t.lastDinnerVenue)===e}getRecentList(e=4){return this.store.data.episodes.slice(0,e).map(t=>{if(t.gameTime)return{...t,time:t.gameTime};const i=new Date(t.ts),r=String(i.getHours()).padStart(2,"0"),s=String(i.getMinutes()).padStart(2,"0");return{...t,time:`${r}:${s}`}})}}class rl{constructor(e,t,i){this.bus=e,this.timeSystem=t,this.seasonSystem=i,this.mode="auto",this.current="clear",this._timer=28,this._computeAuto()}_computeAuto(){const e=this.timeSystem.hour,t=this.seasonSystem.getCurrent();if(e>=6&&e<8.8){this.current="fog";return}if(t.id==="autumn"&&Math.random()<.45){this.current="rain";return}if(t.id==="spring"&&Math.random()<.28){this.current="rain";return}if(Math.random()<.22){this.current="wind";return}this.current="clear"}setMode(e){this.mode=e;const t=this.current;e==="auto"?this._computeAuto():this.current=e,t!==this.current?this.bus.emit("weather:changed",{current:this.current,mode:this.mode}):this.bus.emit("weather:changed",{current:this.current,mode:this.mode})}isRaining(){return this.current==="rain"}getLabelIt(){return{clear:"Sereno",rain:"Pioggia leggera",wind:"Vento",fog:"Nebbia"}[this.current]||"Sereno"}update(e){if(this.mode==="auto"&&(this._timer-=e,this._timer<=0)){this._timer=45+Math.random()*35;const t=this.current;this._computeAuto(),t!==this.current&&this.bus.emit("weather:changed",{current:this.current,mode:this.mode})}}}class al{constructor(e,t){this.bus=e,this.timeSystem=t,this._in1111Minute=!1,this._lastMonthlyGiftKey=null,this._lastSpecialDayKey=null}getActiveEvents(){const e=this.timeSystem.month,t=this.timeSystem.day,i=[];return(e===12&&t===31||e===1&&t===1)&&i.push({id:"new-year",label:"Capodanno 🎆",fireworks:!0}),e===10&&t===31&&i.push({id:"halloween",label:"Halloween 🎃",pumpkins:!0}),e===10&&t===24&&i.push({id:"luna-birthday",label:"Compleanno di Luna 🎂",celebrate:!0}),e===9&&t===15&&i.push({id:"stella-birthday",label:"Compleanno di Stella 🎂",celebrate:!0}),e===4&&t===25&&i.push({id:"anniversary",label:"Anniversario di Stella & Luna 💕",celebrate:!0}),t===25&&i.push({id:"monthly-gift",label:"Sorpresa del 25! 🎁",gift:!0}),i}getPrimaryBanner(){const e=this.getActiveEvents();return e.length>0?e[0].label:null}hasFireworks(){return this.getActiveEvents().some(e=>e.fireworks)}hasPumpkins(){return this.getActiveEvents().some(e=>e.pumpkins)}update(){const e=this.timeSystem.month,t=this.timeSystem.day,i=`${e}-${t}`,r=Math.round((this.timeSystem.hour%24+24)%24*60)%1440,s=Math.floor(r/60),a=r%60,o=s===11&&a===11;if(o&&!this._in1111Minute?(this._in1111Minute=!0,this.bus.emit("event:1111:start",{label:"11:11 ✨ Si danno un bacino speciale!"})):!o&&this._in1111Minute&&(this._in1111Minute=!1,this.bus.emit("event:1111:end",{hh:s,mm:a})),t===25&&this._lastMonthlyGiftKey!==i&&(this._lastMonthlyGiftKey=i,this.bus.emit("event:monthlyGift",{label:"È il 25! Stella & Luna si scambiano una sorpresa 🎁"})),this._lastSpecialDayKey!==i){const h=this.getActiveEvents().find(l=>l.celebrate||l.fireworks||l.pumpkins);h&&(this._lastSpecialDayKey=i,this.bus.emit("event:specialDay",h))}}}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Gr="170",ol=0,ha=1,ll=2,go=1,hl=2,oi=3,wi=0,xt=1,li=2,Ti=0,Hi=1,ca=2,da=3,ua=4,cl=5,Ni=100,dl=101,ul=102,fl=103,pl=104,ml=200,gl=201,_l=202,vl=203,tr=204,ir=205,Sl=206,yl=207,Ml=208,bl=209,Tl=210,El=211,wl=212,Al=213,xl=214,nr=0,sr=1,rr=2,un=3,ar=4,or=5,lr=6,hr=7,_o=0,Rl=1,Pl=2,Ei=0,Cl=1,Ll=2,Il=3,Dl=4,kl=5,Ul=6,Nl=7,vo=300,fn=301,pn=302,cr=303,dr=304,gs=306,In=1e3,Oi=1001,ur=1002,Yt=1003,Fl=1004,Hn=1005,Ft=1006,Ms=1007,Bi=1008,ui=1009,So=1010,yo=1011,Dn=1012,Vr=1013,Gi=1014,hi=1015,kn=1016,Xr=1017,qr=1018,mn=1020,Mo=35902,bo=1021,To=1022,qt=1023,Eo=1024,wo=1025,cn=1026,gn=1027,Ao=1028,Yr=1029,xo=1030,$r=1031,Kr=1033,ls=33776,hs=33777,cs=33778,ds=33779,fr=35840,pr=35841,mr=35842,gr=35843,_r=36196,vr=37492,Sr=37496,yr=37808,Mr=37809,br=37810,Tr=37811,Er=37812,wr=37813,Ar=37814,xr=37815,Rr=37816,Pr=37817,Cr=37818,Lr=37819,Ir=37820,Dr=37821,us=36492,kr=36494,Ur=36495,Ro=36283,Nr=36284,Fr=36285,Or=36286,Ol=3200,Bl=3201,zl=0,Hl=1,bi="",yt="srgb",Sn="srgb-linear",_s="linear",et="srgb",Yi=7680,fa=519,Wl=512,Gl=513,Vl=514,Po=515,Xl=516,ql=517,Yl=518,$l=519,pa=35044,ma="300 es",ci=2e3,ps=2001;class yn{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const i=this._listeners;return i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const r=this._listeners[e];if(r!==void 0){const s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const i=this._listeners[e.type];if(i!==void 0){e.target=this;const r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,e);e.target=null}}}const vt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],bs=Math.PI/180,Br=180/Math.PI;function Un(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(vt[n&255]+vt[n>>8&255]+vt[n>>16&255]+vt[n>>24&255]+"-"+vt[e&255]+vt[e>>8&255]+"-"+vt[e>>16&15|64]+vt[e>>24&255]+"-"+vt[t&63|128]+vt[t>>8&255]+"-"+vt[t>>16&255]+vt[t>>24&255]+vt[i&255]+vt[i>>8&255]+vt[i>>16&255]+vt[i>>24&255]).toLowerCase()}function At(n,e,t){return Math.max(e,Math.min(t,n))}function Kl(n,e){return(n%e+e)%e}function Ts(n,e,t){return(1-t)*n+t*e}function En(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function wt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}class Qe{constructor(e=0,t=0){Qe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(At(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),r=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*i-a*r+e.x,this.y=s*r+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ne{constructor(e,t,i,r,s,a,o,h,l){Ne.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,h,l)}set(e,t,i,r,s,a,o,h,l){const c=this.elements;return c[0]=e,c[1]=r,c[2]=o,c[3]=t,c[4]=s,c[5]=h,c[6]=i,c[7]=a,c[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[3],h=i[6],l=i[1],c=i[4],d=i[7],u=i[2],f=i[5],g=i[8],v=r[0],m=r[3],p=r[6],M=r[1],A=r[4],E=r[7],O=r[2],C=r[5],R=r[8];return s[0]=a*v+o*M+h*O,s[3]=a*m+o*A+h*C,s[6]=a*p+o*E+h*R,s[1]=l*v+c*M+d*O,s[4]=l*m+c*A+d*C,s[7]=l*p+c*E+d*R,s[2]=u*v+f*M+g*O,s[5]=u*m+f*A+g*C,s[8]=u*p+f*E+g*R,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],h=e[6],l=e[7],c=e[8];return t*a*c-t*o*l-i*s*c+i*o*h+r*s*l-r*a*h}invert(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],h=e[6],l=e[7],c=e[8],d=c*a-o*l,u=o*h-c*s,f=l*s-a*h,g=t*d+i*u+r*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=d*v,e[1]=(r*l-c*i)*v,e[2]=(o*i-r*a)*v,e[3]=u*v,e[4]=(c*t-r*h)*v,e[5]=(r*s-o*t)*v,e[6]=f*v,e[7]=(i*h-l*t)*v,e[8]=(a*t-i*s)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,s,a,o){const h=Math.cos(s),l=Math.sin(s);return this.set(i*h,i*l,-i*(h*a+l*o)+a+e,-r*l,r*h,-r*(-l*a+h*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Es.makeScale(e,t)),this}rotate(e){return this.premultiply(Es.makeRotation(-e)),this}translate(e,t){return this.premultiply(Es.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Es=new Ne;function Co(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function ms(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Zl(){const n=ms("canvas");return n.style.display="block",n}const ga={};function Cn(n){n in ga||(ga[n]=!0,console.warn(n))}function jl(n,e,t){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}function Jl(n){const e=n.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Ql(n){const e=n.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const Xe={enabled:!0,workingColorSpace:Sn,spaces:{},convert:function(n,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===et&&(n.r=di(n.r),n.g=di(n.g),n.b=di(n.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(n.applyMatrix3(this.spaces[e].toXYZ),n.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===et&&(n.r=dn(n.r),n.g=dn(n.g),n.b=dn(n.b))),n},fromWorkingColorSpace:function(n,e){return this.convert(n,this.workingColorSpace,e)},toWorkingColorSpace:function(n,e){return this.convert(n,e,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===bi?_s:this.spaces[n].transfer},getLuminanceCoefficients:function(n,e=this.workingColorSpace){return n.fromArray(this.spaces[e].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,e,t){return n.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function di(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function dn(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}const _a=[.64,.33,.3,.6,.15,.06],va=[.2126,.7152,.0722],Sa=[.3127,.329],ya=new Ne().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ma=new Ne().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Xe.define({[Sn]:{primaries:_a,whitePoint:Sa,transfer:_s,toXYZ:ya,fromXYZ:Ma,luminanceCoefficients:va,workingColorSpaceConfig:{unpackColorSpace:yt},outputColorSpaceConfig:{drawingBufferColorSpace:yt}},[yt]:{primaries:_a,whitePoint:Sa,transfer:et,toXYZ:ya,fromXYZ:Ma,luminanceCoefficients:va,outputColorSpaceConfig:{drawingBufferColorSpace:yt}}});let $i;class eh{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{$i===void 0&&($i=ms("canvas")),$i.width=e.width,$i.height=e.height;const i=$i.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=$i}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=ms("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const r=i.getImageData(0,0,e.width,e.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=di(s[a]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(di(t[i]/255)*255):t[i]=di(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let th=0;class Lo{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:th++}),this.uuid=Un(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(ws(r[a].image)):s.push(ws(r[a]))}else s=ws(r);i.url=s}return t||(e.images[this.uuid]=i),i}}function ws(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?eh.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let ih=0;class Tt extends yn{constructor(e=Tt.DEFAULT_IMAGE,t=Tt.DEFAULT_MAPPING,i=Oi,r=Oi,s=Ft,a=Bi,o=qt,h=ui,l=Tt.DEFAULT_ANISOTROPY,c=bi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ih++}),this.uuid=Un(),this.name="",this.source=new Lo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=h,this.offset=new Qe(0,0),this.repeat=new Qe(1,1),this.center=new Qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ne,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==vo)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case In:e.x=e.x-Math.floor(e.x);break;case Oi:e.x=e.x<0?0:1;break;case ur:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case In:e.y=e.y-Math.floor(e.y);break;case Oi:e.y=e.y<0?0:1;break;case ur:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Tt.DEFAULT_IMAGE=null;Tt.DEFAULT_MAPPING=vo;Tt.DEFAULT_ANISOTROPY=1;class ct{constructor(e=0,t=0,i=0,r=1){ct.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,r=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*t+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*t+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*t+a[7]*i+a[11]*r+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,s;const h=e.elements,l=h[0],c=h[4],d=h[8],u=h[1],f=h[5],g=h[9],v=h[2],m=h[6],p=h[10];if(Math.abs(c-u)<.01&&Math.abs(d-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(c+u)<.1&&Math.abs(d+v)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const A=(l+1)/2,E=(f+1)/2,O=(p+1)/2,C=(c+u)/4,R=(d+v)/4,U=(g+m)/4;return A>E&&A>O?A<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(A),r=C/i,s=R/i):E>O?E<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(E),i=C/r,s=U/r):O<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(O),i=R/s,r=U/s),this.set(i,r,s,t),this}let M=Math.sqrt((m-g)*(m-g)+(d-v)*(d-v)+(u-c)*(u-c));return Math.abs(M)<.001&&(M=1),this.x=(m-g)/M,this.y=(d-v)/M,this.z=(u-c)/M,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class nh extends yn{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new ct(0,0,e,t),this.scissorTest=!1,this.viewport=new ct(0,0,e,t);const r={width:e,height:t,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ft,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const s=new Tt(r,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];const a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=i;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,r=e.textures.length;i<r;i++)this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new Lo(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Vi extends nh{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Io extends Tt{constructor(e=null,t=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=Yt,this.minFilter=Yt,this.wrapR=Oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class sh extends Tt{constructor(e=null,t=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=Yt,this.minFilter=Yt,this.wrapR=Oi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Nn{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,s,a,o){let h=i[r+0],l=i[r+1],c=i[r+2],d=i[r+3];const u=s[a+0],f=s[a+1],g=s[a+2],v=s[a+3];if(o===0){e[t+0]=h,e[t+1]=l,e[t+2]=c,e[t+3]=d;return}if(o===1){e[t+0]=u,e[t+1]=f,e[t+2]=g,e[t+3]=v;return}if(d!==v||h!==u||l!==f||c!==g){let m=1-o;const p=h*u+l*f+c*g+d*v,M=p>=0?1:-1,A=1-p*p;if(A>Number.EPSILON){const O=Math.sqrt(A),C=Math.atan2(O,p*M);m=Math.sin(m*C)/O,o=Math.sin(o*C)/O}const E=o*M;if(h=h*m+u*E,l=l*m+f*E,c=c*m+g*E,d=d*m+v*E,m===1-o){const O=1/Math.sqrt(h*h+l*l+c*c+d*d);h*=O,l*=O,c*=O,d*=O}}e[t]=h,e[t+1]=l,e[t+2]=c,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,r,s,a){const o=i[r],h=i[r+1],l=i[r+2],c=i[r+3],d=s[a],u=s[a+1],f=s[a+2],g=s[a+3];return e[t]=o*g+c*d+h*f-l*u,e[t+1]=h*g+c*u+l*d-o*f,e[t+2]=l*g+c*f+o*u-h*d,e[t+3]=c*g-o*d-h*u-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,r=e._y,s=e._z,a=e._order,o=Math.cos,h=Math.sin,l=o(i/2),c=o(r/2),d=o(s/2),u=h(i/2),f=h(r/2),g=h(s/2);switch(a){case"XYZ":this._x=u*c*d+l*f*g,this._y=l*f*d-u*c*g,this._z=l*c*g+u*f*d,this._w=l*c*d-u*f*g;break;case"YXZ":this._x=u*c*d+l*f*g,this._y=l*f*d-u*c*g,this._z=l*c*g-u*f*d,this._w=l*c*d+u*f*g;break;case"ZXY":this._x=u*c*d-l*f*g,this._y=l*f*d+u*c*g,this._z=l*c*g+u*f*d,this._w=l*c*d-u*f*g;break;case"ZYX":this._x=u*c*d-l*f*g,this._y=l*f*d+u*c*g,this._z=l*c*g-u*f*d,this._w=l*c*d+u*f*g;break;case"YZX":this._x=u*c*d+l*f*g,this._y=l*f*d+u*c*g,this._z=l*c*g-u*f*d,this._w=l*c*d-u*f*g;break;case"XZY":this._x=u*c*d-l*f*g,this._y=l*f*d-u*c*g,this._z=l*c*g+u*f*d,this._w=l*c*d+u*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],r=t[4],s=t[8],a=t[1],o=t[5],h=t[9],l=t[2],c=t[6],d=t[10],u=i+o+d;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(c-h)*f,this._y=(s-l)*f,this._z=(a-r)*f}else if(i>o&&i>d){const f=2*Math.sqrt(1+i-o-d);this._w=(c-h)/f,this._x=.25*f,this._y=(r+a)/f,this._z=(s+l)/f}else if(o>d){const f=2*Math.sqrt(1+o-i-d);this._w=(s-l)/f,this._x=(r+a)/f,this._y=.25*f,this._z=(h+c)/f}else{const f=2*Math.sqrt(1+d-i-o);this._w=(a-r)/f,this._x=(s+l)/f,this._y=(h+c)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(At(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,r=e._y,s=e._z,a=e._w,o=t._x,h=t._y,l=t._z,c=t._w;return this._x=i*c+a*o+r*l-s*h,this._y=r*c+a*h+s*o-i*l,this._z=s*c+a*l+i*h-r*o,this._w=a*c-i*o-r*h-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const i=this._x,r=this._y,s=this._z,a=this._w;let o=a*e._w+i*e._x+r*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=i,this._y=r,this._z=s,this;const h=1-o*o;if(h<=Number.EPSILON){const f=1-t;return this._w=f*a+t*this._w,this._x=f*i+t*this._x,this._y=f*r+t*this._y,this._z=f*s+t*this._z,this.normalize(),this}const l=Math.sqrt(h),c=Math.atan2(l,o),d=Math.sin((1-t)*c)/l,u=Math.sin(t*c)/l;return this._w=a*d+this._w*u,this._x=i*d+this._x*u,this._y=r*d+this._y*u,this._z=s*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class z{constructor(e=0,t=0,i=0){z.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ba.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ba.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*r,this.y=s[1]*t+s[4]*i+s[7]*r,this.z=s[2]*t+s[5]*i+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,r=this.z,s=e.elements,a=1/(s[3]*t+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*t+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*t+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(e){const t=this.x,i=this.y,r=this.z,s=e.x,a=e.y,o=e.z,h=e.w,l=2*(a*r-o*i),c=2*(o*t-s*r),d=2*(s*i-a*t);return this.x=t+h*l+a*d-o*c,this.y=i+h*c+o*l-s*d,this.z=r+h*d+s*c-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*r,this.y=s[1]*t+s[5]*i+s[9]*r,this.z=s[2]*t+s[6]*i+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,r=e.y,s=e.z,a=t.x,o=t.y,h=t.z;return this.x=r*h-s*o,this.y=s*a-i*h,this.z=i*o-r*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return As.copy(this).projectOnVector(e),this.sub(As)}reflect(e){return this.sub(As.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(At(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const As=new z,ba=new Nn;class Fn{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Ht.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Ht.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=Ht.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Ht):Ht.fromBufferAttribute(s,a),Ht.applyMatrix4(e.matrixWorld),this.expandByPoint(Ht);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Wn.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Wn.copy(i.boundingBox)),Wn.applyMatrix4(e.matrixWorld),this.union(Wn)}const r=e.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ht),Ht.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(wn),Gn.subVectors(this.max,wn),Ki.subVectors(e.a,wn),Zi.subVectors(e.b,wn),ji.subVectors(e.c,wn),gi.subVectors(Zi,Ki),_i.subVectors(ji,Zi),Ri.subVectors(Ki,ji);let t=[0,-gi.z,gi.y,0,-_i.z,_i.y,0,-Ri.z,Ri.y,gi.z,0,-gi.x,_i.z,0,-_i.x,Ri.z,0,-Ri.x,-gi.y,gi.x,0,-_i.y,_i.x,0,-Ri.y,Ri.x,0];return!xs(t,Ki,Zi,ji,Gn)||(t=[1,0,0,0,1,0,0,0,1],!xs(t,Ki,Zi,ji,Gn))?!1:(Vn.crossVectors(gi,_i),t=[Vn.x,Vn.y,Vn.z],xs(t,Ki,Zi,ji,Gn))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ht).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ht).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ii[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ii[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ii[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ii[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ii[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ii[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ii[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ii[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ii),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const ii=[new z,new z,new z,new z,new z,new z,new z,new z],Ht=new z,Wn=new Fn,Ki=new z,Zi=new z,ji=new z,gi=new z,_i=new z,Ri=new z,wn=new z,Gn=new z,Vn=new z,Pi=new z;function xs(n,e,t,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){Pi.fromArray(n,s);const o=r.x*Math.abs(Pi.x)+r.y*Math.abs(Pi.y)+r.z*Math.abs(Pi.z),h=e.dot(Pi),l=t.dot(Pi),c=i.dot(Pi);if(Math.max(-Math.max(h,l,c),Math.min(h,l,c))>o)return!1}return!0}const rh=new Fn,An=new z,Rs=new z;class Zr{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):rh.setFromPoints(e).getCenter(i);let r=0;for(let s=0,a=e.length;s<a;s++)r=Math.max(r,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;An.subVectors(e,this.center);const t=An.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(An,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Rs.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(An.copy(e.center).add(Rs)),this.expandByPoint(An.copy(e.center).sub(Rs))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const ni=new z,Ps=new z,Xn=new z,vi=new z,Cs=new z,qn=new z,Ls=new z;class Do{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ni)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=ni.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ni.copy(this.origin).addScaledVector(this.direction,t),ni.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){Ps.copy(e).add(t).multiplyScalar(.5),Xn.copy(t).sub(e).normalize(),vi.copy(this.origin).sub(Ps);const s=e.distanceTo(t)*.5,a=-this.direction.dot(Xn),o=vi.dot(this.direction),h=-vi.dot(Xn),l=vi.lengthSq(),c=Math.abs(1-a*a);let d,u,f,g;if(c>0)if(d=a*h-o,u=a*o-h,g=s*c,d>=0)if(u>=-g)if(u<=g){const v=1/c;d*=v,u*=v,f=d*(d+a*u+2*o)+u*(a*d+u+2*h)+l}else u=s,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*h)+l;else u=-s,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*h)+l;else u<=-g?(d=Math.max(0,-(-a*s+o)),u=d>0?-s:Math.min(Math.max(-s,-h),s),f=-d*d+u*(u+2*h)+l):u<=g?(d=0,u=Math.min(Math.max(-s,-h),s),f=u*(u+2*h)+l):(d=Math.max(0,-(a*s+o)),u=d>0?s:Math.min(Math.max(-s,-h),s),f=-d*d+u*(u+2*h)+l);else u=a>0?-s:s,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*h)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,d),r&&r.copy(Ps).addScaledVector(Xn,u),f}intersectSphere(e,t){ni.subVectors(e.center,this.origin);const i=ni.dot(this.direction),r=ni.dot(ni)-i*i,s=e.radius*e.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=i-a,h=i+a;return h<0?null:o<0?this.at(h,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,s,a,o,h;const l=1/this.direction.x,c=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(i=(e.min.x-u.x)*l,r=(e.max.x-u.x)*l):(i=(e.max.x-u.x)*l,r=(e.min.x-u.x)*l),c>=0?(s=(e.min.y-u.y)*c,a=(e.max.y-u.y)*c):(s=(e.max.y-u.y)*c,a=(e.min.y-u.y)*c),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),d>=0?(o=(e.min.z-u.z)*d,h=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,h=(e.min.z-u.z)*d),i>h||o>r)||((o>i||i!==i)&&(i=o),(h<r||r!==r)&&(r=h),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,ni)!==null}intersectTriangle(e,t,i,r,s){Cs.subVectors(t,e),qn.subVectors(i,e),Ls.crossVectors(Cs,qn);let a=this.direction.dot(Ls),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;vi.subVectors(this.origin,e);const h=o*this.direction.dot(qn.crossVectors(vi,qn));if(h<0)return null;const l=o*this.direction.dot(Cs.cross(vi));if(l<0||h+l>a)return null;const c=-o*vi.dot(Ls);return c<0?null:this.at(c/a,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class dt{constructor(e,t,i,r,s,a,o,h,l,c,d,u,f,g,v,m){dt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,h,l,c,d,u,f,g,v,m)}set(e,t,i,r,s,a,o,h,l,c,d,u,f,g,v,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=r,p[1]=s,p[5]=a,p[9]=o,p[13]=h,p[2]=l,p[6]=c,p[10]=d,p[14]=u,p[3]=f,p[7]=g,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new dt().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,i=e.elements,r=1/Ji.setFromMatrixColumn(e,0).length(),s=1/Ji.setFromMatrixColumn(e,1).length(),a=1/Ji.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,r=e.y,s=e.z,a=Math.cos(i),o=Math.sin(i),h=Math.cos(r),l=Math.sin(r),c=Math.cos(s),d=Math.sin(s);if(e.order==="XYZ"){const u=a*c,f=a*d,g=o*c,v=o*d;t[0]=h*c,t[4]=-h*d,t[8]=l,t[1]=f+g*l,t[5]=u-v*l,t[9]=-o*h,t[2]=v-u*l,t[6]=g+f*l,t[10]=a*h}else if(e.order==="YXZ"){const u=h*c,f=h*d,g=l*c,v=l*d;t[0]=u+v*o,t[4]=g*o-f,t[8]=a*l,t[1]=a*d,t[5]=a*c,t[9]=-o,t[2]=f*o-g,t[6]=v+u*o,t[10]=a*h}else if(e.order==="ZXY"){const u=h*c,f=h*d,g=l*c,v=l*d;t[0]=u-v*o,t[4]=-a*d,t[8]=g+f*o,t[1]=f+g*o,t[5]=a*c,t[9]=v-u*o,t[2]=-a*l,t[6]=o,t[10]=a*h}else if(e.order==="ZYX"){const u=a*c,f=a*d,g=o*c,v=o*d;t[0]=h*c,t[4]=g*l-f,t[8]=u*l+v,t[1]=h*d,t[5]=v*l+u,t[9]=f*l-g,t[2]=-l,t[6]=o*h,t[10]=a*h}else if(e.order==="YZX"){const u=a*h,f=a*l,g=o*h,v=o*l;t[0]=h*c,t[4]=v-u*d,t[8]=g*d+f,t[1]=d,t[5]=a*c,t[9]=-o*c,t[2]=-l*c,t[6]=f*d+g,t[10]=u-v*d}else if(e.order==="XZY"){const u=a*h,f=a*l,g=o*h,v=o*l;t[0]=h*c,t[4]=-d,t[8]=l*c,t[1]=u*d+v,t[5]=a*c,t[9]=f*d-g,t[2]=g*d-f,t[6]=o*c,t[10]=v*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ah,e,oh)}lookAt(e,t,i){const r=this.elements;return Pt.subVectors(e,t),Pt.lengthSq()===0&&(Pt.z=1),Pt.normalize(),Si.crossVectors(i,Pt),Si.lengthSq()===0&&(Math.abs(i.z)===1?Pt.x+=1e-4:Pt.z+=1e-4,Pt.normalize(),Si.crossVectors(i,Pt)),Si.normalize(),Yn.crossVectors(Pt,Si),r[0]=Si.x,r[4]=Yn.x,r[8]=Pt.x,r[1]=Si.y,r[5]=Yn.y,r[9]=Pt.y,r[2]=Si.z,r[6]=Yn.z,r[10]=Pt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[4],h=i[8],l=i[12],c=i[1],d=i[5],u=i[9],f=i[13],g=i[2],v=i[6],m=i[10],p=i[14],M=i[3],A=i[7],E=i[11],O=i[15],C=r[0],R=r[4],U=r[8],T=r[12],b=r[1],P=r[5],G=r[9],H=r[13],$=r[2],j=r[6],q=r[10],Q=r[14],x=r[3],Y=r[7],J=r[11],ne=r[15];return s[0]=a*C+o*b+h*$+l*x,s[4]=a*R+o*P+h*j+l*Y,s[8]=a*U+o*G+h*q+l*J,s[12]=a*T+o*H+h*Q+l*ne,s[1]=c*C+d*b+u*$+f*x,s[5]=c*R+d*P+u*j+f*Y,s[9]=c*U+d*G+u*q+f*J,s[13]=c*T+d*H+u*Q+f*ne,s[2]=g*C+v*b+m*$+p*x,s[6]=g*R+v*P+m*j+p*Y,s[10]=g*U+v*G+m*q+p*J,s[14]=g*T+v*H+m*Q+p*ne,s[3]=M*C+A*b+E*$+O*x,s[7]=M*R+A*P+E*j+O*Y,s[11]=M*U+A*G+E*q+O*J,s[15]=M*T+A*H+E*Q+O*ne,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],r=e[8],s=e[12],a=e[1],o=e[5],h=e[9],l=e[13],c=e[2],d=e[6],u=e[10],f=e[14],g=e[3],v=e[7],m=e[11],p=e[15];return g*(+s*h*d-r*l*d-s*o*u+i*l*u+r*o*f-i*h*f)+v*(+t*h*f-t*l*u+s*a*u-r*a*f+r*l*c-s*h*c)+m*(+t*l*d-t*o*f-s*a*d+i*a*f+s*o*c-i*l*c)+p*(-r*o*c-t*h*d+t*o*u+r*a*d-i*a*u+i*h*c)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],h=e[6],l=e[7],c=e[8],d=e[9],u=e[10],f=e[11],g=e[12],v=e[13],m=e[14],p=e[15],M=d*m*l-v*u*l+v*h*f-o*m*f-d*h*p+o*u*p,A=g*u*l-c*m*l-g*h*f+a*m*f+c*h*p-a*u*p,E=c*v*l-g*d*l+g*o*f-a*v*f-c*o*p+a*d*p,O=g*d*h-c*v*h-g*o*u+a*v*u+c*o*m-a*d*m,C=t*M+i*A+r*E+s*O;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const R=1/C;return e[0]=M*R,e[1]=(v*u*s-d*m*s-v*r*f+i*m*f+d*r*p-i*u*p)*R,e[2]=(o*m*s-v*h*s+v*r*l-i*m*l-o*r*p+i*h*p)*R,e[3]=(d*h*s-o*u*s-d*r*l+i*u*l+o*r*f-i*h*f)*R,e[4]=A*R,e[5]=(c*m*s-g*u*s+g*r*f-t*m*f-c*r*p+t*u*p)*R,e[6]=(g*h*s-a*m*s-g*r*l+t*m*l+a*r*p-t*h*p)*R,e[7]=(a*u*s-c*h*s+c*r*l-t*u*l-a*r*f+t*h*f)*R,e[8]=E*R,e[9]=(g*d*s-c*v*s-g*i*f+t*v*f+c*i*p-t*d*p)*R,e[10]=(a*v*s-g*o*s+g*i*l-t*v*l-a*i*p+t*o*p)*R,e[11]=(c*o*s-a*d*s-c*i*l+t*d*l+a*i*f-t*o*f)*R,e[12]=O*R,e[13]=(c*v*r-g*d*r+g*i*u-t*v*u-c*i*m+t*d*m)*R,e[14]=(g*o*r-a*v*r-g*i*h+t*v*h+a*i*m-t*o*m)*R,e[15]=(a*d*r-c*o*r+c*i*h-t*d*h-a*i*u+t*o*u)*R,this}scale(e){const t=this.elements,i=e.x,r=e.y,s=e.z;return t[0]*=i,t[4]*=r,t[8]*=s,t[1]*=i,t[5]*=r,t[9]*=s,t[2]*=i,t[6]*=r,t[10]*=s,t[3]*=i,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),r=Math.sin(t),s=1-i,a=e.x,o=e.y,h=e.z,l=s*a,c=s*o;return this.set(l*a+i,l*o-r*h,l*h+r*o,0,l*o+r*h,c*o+i,c*h-r*a,0,l*h-r*o,c*h+r*a,s*h*h+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,s,a){return this.set(1,i,s,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){const r=this.elements,s=t._x,a=t._y,o=t._z,h=t._w,l=s+s,c=a+a,d=o+o,u=s*l,f=s*c,g=s*d,v=a*c,m=a*d,p=o*d,M=h*l,A=h*c,E=h*d,O=i.x,C=i.y,R=i.z;return r[0]=(1-(v+p))*O,r[1]=(f+E)*O,r[2]=(g-A)*O,r[3]=0,r[4]=(f-E)*C,r[5]=(1-(u+p))*C,r[6]=(m+M)*C,r[7]=0,r[8]=(g+A)*R,r[9]=(m-M)*R,r[10]=(1-(u+v))*R,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){const r=this.elements;let s=Ji.set(r[0],r[1],r[2]).length();const a=Ji.set(r[4],r[5],r[6]).length(),o=Ji.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],Wt.copy(this);const l=1/s,c=1/a,d=1/o;return Wt.elements[0]*=l,Wt.elements[1]*=l,Wt.elements[2]*=l,Wt.elements[4]*=c,Wt.elements[5]*=c,Wt.elements[6]*=c,Wt.elements[8]*=d,Wt.elements[9]*=d,Wt.elements[10]*=d,t.setFromRotationMatrix(Wt),i.x=s,i.y=a,i.z=o,this}makePerspective(e,t,i,r,s,a,o=ci){const h=this.elements,l=2*s/(t-e),c=2*s/(i-r),d=(t+e)/(t-e),u=(i+r)/(i-r);let f,g;if(o===ci)f=-(a+s)/(a-s),g=-2*a*s/(a-s);else if(o===ps)f=-a/(a-s),g=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return h[0]=l,h[4]=0,h[8]=d,h[12]=0,h[1]=0,h[5]=c,h[9]=u,h[13]=0,h[2]=0,h[6]=0,h[10]=f,h[14]=g,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(e,t,i,r,s,a,o=ci){const h=this.elements,l=1/(t-e),c=1/(i-r),d=1/(a-s),u=(t+e)*l,f=(i+r)*c;let g,v;if(o===ci)g=(a+s)*d,v=-2*d;else if(o===ps)g=s*d,v=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return h[0]=2*l,h[4]=0,h[8]=0,h[12]=-u,h[1]=0,h[5]=2*c,h[9]=0,h[13]=-f,h[2]=0,h[6]=0,h[10]=v,h[14]=-g,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const Ji=new z,Wt=new dt,ah=new z(0,0,0),oh=new z(1,1,1),Si=new z,Yn=new z,Pt=new z,Ta=new dt,Ea=new Nn;class fi{constructor(e=0,t=0,i=0,r=fi.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const r=e.elements,s=r[0],a=r[4],o=r[8],h=r[1],l=r[5],c=r[9],d=r[2],u=r[6],f=r[10];switch(t){case"XYZ":this._y=Math.asin(At(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-c,f),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-At(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(h,l)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(At(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(h,s));break;case"ZYX":this._y=Math.asin(-At(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(h,s)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(At(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-c,l),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-At(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-c,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Ta.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ta,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ea.setFromEuler(this),this.setFromQuaternion(Ea,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}fi.DEFAULT_ORDER="XYZ";class jr{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let lh=0;const wa=new z,Qi=new Nn,si=new dt,$n=new z,xn=new z,hh=new z,ch=new Nn,Aa=new z(1,0,0),xa=new z(0,1,0),Ra=new z(0,0,1),Pa={type:"added"},dh={type:"removed"},en={type:"childadded",child:null},Is={type:"childremoved",child:null};class It extends yn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:lh++}),this.uuid=Un(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=It.DEFAULT_UP.clone();const e=new z,t=new fi,i=new Nn,r=new z(1,1,1);function s(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new dt},normalMatrix:{value:new Ne}}),this.matrix=new dt,this.matrixWorld=new dt,this.matrixAutoUpdate=It.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=It.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new jr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.multiply(Qi),this}rotateOnWorldAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.premultiply(Qi),this}rotateX(e){return this.rotateOnAxis(Aa,e)}rotateY(e){return this.rotateOnAxis(xa,e)}rotateZ(e){return this.rotateOnAxis(Ra,e)}translateOnAxis(e,t){return wa.copy(e).applyQuaternion(this.quaternion),this.position.add(wa.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Aa,e)}translateY(e){return this.translateOnAxis(xa,e)}translateZ(e){return this.translateOnAxis(Ra,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(si.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?$n.copy(e):$n.set(e,t,i);const r=this.parent;this.updateWorldMatrix(!0,!1),xn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?si.lookAt(xn,$n,this.up):si.lookAt($n,xn,this.up),this.quaternion.setFromRotationMatrix(si),r&&(si.extractRotation(r.matrixWorld),Qi.setFromRotationMatrix(si),this.quaternion.premultiply(Qi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Pa),en.child=e,this.dispatchEvent(en),en.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(dh),Is.child=e,this.dispatchEvent(Is),Is.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),si.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),si.multiply(e.parent.matrixWorld)),e.applyMatrix4(si),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Pa),en.child=e,this.dispatchEvent(en),en.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){const a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xn,e,hh),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xn,ch,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){const i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(o,h){return o[h.uuid]===void 0&&(o[h.uuid]=h.toJSON(e)),h.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const h=o.shapes;if(Array.isArray(h))for(let l=0,c=h.length;l<c;l++){const d=h[l];s(e.shapes,d)}else s(e.shapes,h)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let h=0,l=this.material.length;h<l;h++)o.push(s(e.materials,this.material[h]));r.material=o}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const h=this.animations[o];r.animations.push(s(e.animations,h))}}if(t){const o=a(e.geometries),h=a(e.materials),l=a(e.textures),c=a(e.images),d=a(e.shapes),u=a(e.skeletons),f=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),h.length>0&&(i.materials=h),l.length>0&&(i.textures=l),c.length>0&&(i.images=c),d.length>0&&(i.shapes=d),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=r,i;function a(o){const h=[];for(const l in o){const c=o[l];delete c.metadata,h.push(c)}return h}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const r=e.children[i];this.add(r.clone())}return this}}It.DEFAULT_UP=new z(0,1,0);It.DEFAULT_MATRIX_AUTO_UPDATE=!0;It.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Gt=new z,ri=new z,Ds=new z,ai=new z,tn=new z,nn=new z,Ca=new z,ks=new z,Us=new z,Ns=new z,Fs=new ct,Os=new ct,Bs=new ct;class Xt{constructor(e=new z,t=new z,i=new z){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),Gt.subVectors(e,t),r.cross(Gt);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,i,r,s){Gt.subVectors(r,t),ri.subVectors(i,t),Ds.subVectors(e,t);const a=Gt.dot(Gt),o=Gt.dot(ri),h=Gt.dot(Ds),l=ri.dot(ri),c=ri.dot(Ds),d=a*l-o*o;if(d===0)return s.set(0,0,0),null;const u=1/d,f=(l*h-o*c)*u,g=(a*c-o*h)*u;return s.set(1-f-g,g,f)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,ai)===null?!1:ai.x>=0&&ai.y>=0&&ai.x+ai.y<=1}static getInterpolation(e,t,i,r,s,a,o,h){return this.getBarycoord(e,t,i,r,ai)===null?(h.x=0,h.y=0,"z"in h&&(h.z=0),"w"in h&&(h.w=0),null):(h.setScalar(0),h.addScaledVector(s,ai.x),h.addScaledVector(a,ai.y),h.addScaledVector(o,ai.z),h)}static getInterpolatedAttribute(e,t,i,r,s,a){return Fs.setScalar(0),Os.setScalar(0),Bs.setScalar(0),Fs.fromBufferAttribute(e,t),Os.fromBufferAttribute(e,i),Bs.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Fs,s.x),a.addScaledVector(Os,s.y),a.addScaledVector(Bs,s.z),a}static isFrontFacing(e,t,i,r){return Gt.subVectors(i,t),ri.subVectors(e,t),Gt.cross(ri).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Gt.subVectors(this.c,this.b),ri.subVectors(this.a,this.b),Gt.cross(ri).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Xt.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Xt.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,s){return Xt.getInterpolation(e,this.a,this.b,this.c,t,i,r,s)}containsPoint(e){return Xt.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Xt.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,r=this.b,s=this.c;let a,o;tn.subVectors(r,i),nn.subVectors(s,i),ks.subVectors(e,i);const h=tn.dot(ks),l=nn.dot(ks);if(h<=0&&l<=0)return t.copy(i);Us.subVectors(e,r);const c=tn.dot(Us),d=nn.dot(Us);if(c>=0&&d<=c)return t.copy(r);const u=h*d-c*l;if(u<=0&&h>=0&&c<=0)return a=h/(h-c),t.copy(i).addScaledVector(tn,a);Ns.subVectors(e,s);const f=tn.dot(Ns),g=nn.dot(Ns);if(g>=0&&f<=g)return t.copy(s);const v=f*l-h*g;if(v<=0&&l>=0&&g<=0)return o=l/(l-g),t.copy(i).addScaledVector(nn,o);const m=c*g-f*d;if(m<=0&&d-c>=0&&f-g>=0)return Ca.subVectors(s,r),o=(d-c)/(d-c+(f-g)),t.copy(r).addScaledVector(Ca,o);const p=1/(m+v+u);return a=v*p,o=u*p,t.copy(i).addScaledVector(tn,a).addScaledVector(nn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const ko={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},yi={h:0,s:0,l:0},Kn={h:0,s:0,l:0};function zs(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Je{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=yt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Xe.toWorkingColorSpace(this,t),this}setRGB(e,t,i,r=Xe.workingColorSpace){return this.r=e,this.g=t,this.b=i,Xe.toWorkingColorSpace(this,r),this}setHSL(e,t,i,r=Xe.workingColorSpace){if(e=Kl(e,1),t=At(t,0,1),i=At(i,0,1),t===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+t):i+t-i*t,a=2*i-s;this.r=zs(a,s,e+1/3),this.g=zs(a,s,e),this.b=zs(a,s,e-1/3)}return Xe.toWorkingColorSpace(this,r),this}setStyle(e,t=yt){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=yt){const i=ko[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=di(e.r),this.g=di(e.g),this.b=di(e.b),this}copyLinearToSRGB(e){return this.r=dn(e.r),this.g=dn(e.g),this.b=dn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=yt){return Xe.fromWorkingColorSpace(St.copy(this),e),Math.round(At(St.r*255,0,255))*65536+Math.round(At(St.g*255,0,255))*256+Math.round(At(St.b*255,0,255))}getHexString(e=yt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Xe.workingColorSpace){Xe.fromWorkingColorSpace(St.copy(this),t);const i=St.r,r=St.g,s=St.b,a=Math.max(i,r,s),o=Math.min(i,r,s);let h,l;const c=(o+a)/2;if(o===a)h=0,l=0;else{const d=a-o;switch(l=c<=.5?d/(a+o):d/(2-a-o),a){case i:h=(r-s)/d+(r<s?6:0);break;case r:h=(s-i)/d+2;break;case s:h=(i-r)/d+4;break}h/=6}return e.h=h,e.s=l,e.l=c,e}getRGB(e,t=Xe.workingColorSpace){return Xe.fromWorkingColorSpace(St.copy(this),t),e.r=St.r,e.g=St.g,e.b=St.b,e}getStyle(e=yt){Xe.fromWorkingColorSpace(St.copy(this),e);const t=St.r,i=St.g,r=St.b;return e!==yt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(yi),this.setHSL(yi.h+e,yi.s+t,yi.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(yi),e.getHSL(Kn);const i=Ts(yi.h,Kn.h,t),r=Ts(yi.s,Kn.s,t),s=Ts(yi.l,Kn.l,t);return this.setHSL(i,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*r,this.g=s[1]*t+s[4]*i+s[7]*r,this.b=s[2]*t+s[5]*i+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const St=new Je;Je.NAMES=ko;let uh=0;class vs extends yn{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:uh++}),this.uuid=Un(),this.name="",this.blending=Hi,this.side=wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=tr,this.blendDst=ir,this.blendEquation=Ni,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Je(0,0,0),this.blendAlpha=0,this.depthFunc=un,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=fa,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Yi,this.stencilZFail=Yi,this.stencilZPass=Yi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Hi&&(i.blending=this.blending),this.side!==wi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==tr&&(i.blendSrc=this.blendSrc),this.blendDst!==ir&&(i.blendDst=this.blendDst),this.blendEquation!==Ni&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==un&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==fa&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Yi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Yi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Yi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){const a=[];for(const o in s){const h=s[o];delete h.metadata,a.push(h)}return a}if(t){const s=r(e.textures),a=r(e.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const r=t.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Zt extends vs{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new Je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fi,this.combine=_o,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const ut=new z,Zn=new Qe;class jt{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=pa,this.updateRanges=[],this.gpuType=hi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Zn.fromBufferAttribute(this,t),Zn.applyMatrix3(e),this.setXY(t,Zn.x,Zn.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)ut.fromBufferAttribute(this,t),ut.applyMatrix3(e),this.setXYZ(t,ut.x,ut.y,ut.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)ut.fromBufferAttribute(this,t),ut.applyMatrix4(e),this.setXYZ(t,ut.x,ut.y,ut.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)ut.fromBufferAttribute(this,t),ut.applyNormalMatrix(e),this.setXYZ(t,ut.x,ut.y,ut.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)ut.fromBufferAttribute(this,t),ut.transformDirection(e),this.setXYZ(t,ut.x,ut.y,ut.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=En(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=wt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=En(t,this.array)),t}setX(e,t){return this.normalized&&(t=wt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=En(t,this.array)),t}setY(e,t){return this.normalized&&(t=wt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=En(t,this.array)),t}setZ(e,t){return this.normalized&&(t=wt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=En(t,this.array)),t}setW(e,t){return this.normalized&&(t=wt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=wt(t,this.array),i=wt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=wt(t,this.array),i=wt(i,this.array),r=wt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e*=this.itemSize,this.normalized&&(t=wt(t,this.array),i=wt(i,this.array),r=wt(r,this.array),s=wt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==pa&&(e.usage=this.usage),e}}class Uo extends jt{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class No extends jt{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class Wi extends jt{constructor(e,t,i){super(new Float32Array(e),t,i)}}let fh=0;const Nt=new dt,Hs=new It,sn=new z,Ct=new Fn,Rn=new Fn,mt=new z;class Xi extends yn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fh++}),this.uuid=Un(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Co(e)?No:Uo)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Ne().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Nt.makeRotationFromQuaternion(e),this.applyMatrix4(Nt),this}rotateX(e){return Nt.makeRotationX(e),this.applyMatrix4(Nt),this}rotateY(e){return Nt.makeRotationY(e),this.applyMatrix4(Nt),this}rotateZ(e){return Nt.makeRotationZ(e),this.applyMatrix4(Nt),this}translate(e,t,i){return Nt.makeTranslation(e,t,i),this.applyMatrix4(Nt),this}scale(e,t,i){return Nt.makeScale(e,t,i),this.applyMatrix4(Nt),this}lookAt(e){return Hs.lookAt(e),Hs.updateMatrix(),this.applyMatrix4(Hs.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(sn).negate(),this.translate(sn.x,sn.y,sn.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let r=0,s=e.length;r<s;r++){const a=e[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Wi(i,3))}else{for(let i=0,r=t.count;i<r;i++){const s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){const s=t[i];Ct.setFromBufferAttribute(s),this.morphTargetsRelative?(mt.addVectors(this.boundingBox.min,Ct.min),this.boundingBox.expandByPoint(mt),mt.addVectors(this.boundingBox.max,Ct.max),this.boundingBox.expandByPoint(mt)):(this.boundingBox.expandByPoint(Ct.min),this.boundingBox.expandByPoint(Ct.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Zr);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){const i=this.boundingSphere.center;if(Ct.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];Rn.setFromBufferAttribute(o),this.morphTargetsRelative?(mt.addVectors(Ct.min,Rn.min),Ct.expandByPoint(mt),mt.addVectors(Ct.max,Rn.max),Ct.expandByPoint(mt)):(Ct.expandByPoint(Rn.min),Ct.expandByPoint(Rn.max))}Ct.getCenter(i);let r=0;for(let s=0,a=e.count;s<a;s++)mt.fromBufferAttribute(e,s),r=Math.max(r,i.distanceToSquared(mt));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],h=this.morphTargetsRelative;for(let l=0,c=o.count;l<c;l++)mt.fromBufferAttribute(o,l),h&&(sn.fromBufferAttribute(e,l),mt.add(sn)),r=Math.max(r,i.distanceToSquared(mt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,r=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new jt(new Float32Array(4*i.count),4));const a=this.getAttribute("tangent"),o=[],h=[];for(let U=0;U<i.count;U++)o[U]=new z,h[U]=new z;const l=new z,c=new z,d=new z,u=new Qe,f=new Qe,g=new Qe,v=new z,m=new z;function p(U,T,b){l.fromBufferAttribute(i,U),c.fromBufferAttribute(i,T),d.fromBufferAttribute(i,b),u.fromBufferAttribute(s,U),f.fromBufferAttribute(s,T),g.fromBufferAttribute(s,b),c.sub(l),d.sub(l),f.sub(u),g.sub(u);const P=1/(f.x*g.y-g.x*f.y);isFinite(P)&&(v.copy(c).multiplyScalar(g.y).addScaledVector(d,-f.y).multiplyScalar(P),m.copy(d).multiplyScalar(f.x).addScaledVector(c,-g.x).multiplyScalar(P),o[U].add(v),o[T].add(v),o[b].add(v),h[U].add(m),h[T].add(m),h[b].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let U=0,T=M.length;U<T;++U){const b=M[U],P=b.start,G=b.count;for(let H=P,$=P+G;H<$;H+=3)p(e.getX(H+0),e.getX(H+1),e.getX(H+2))}const A=new z,E=new z,O=new z,C=new z;function R(U){O.fromBufferAttribute(r,U),C.copy(O);const T=o[U];A.copy(T),A.sub(O.multiplyScalar(O.dot(T))).normalize(),E.crossVectors(C,T);const P=E.dot(h[U])<0?-1:1;a.setXYZW(U,A.x,A.y,A.z,P)}for(let U=0,T=M.length;U<T;++U){const b=M[U],P=b.start,G=b.count;for(let H=P,$=P+G;H<$;H+=3)R(e.getX(H+0)),R(e.getX(H+1)),R(e.getX(H+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new jt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);const r=new z,s=new z,a=new z,o=new z,h=new z,l=new z,c=new z,d=new z;if(e)for(let u=0,f=e.count;u<f;u+=3){const g=e.getX(u+0),v=e.getX(u+1),m=e.getX(u+2);r.fromBufferAttribute(t,g),s.fromBufferAttribute(t,v),a.fromBufferAttribute(t,m),c.subVectors(a,s),d.subVectors(r,s),c.cross(d),o.fromBufferAttribute(i,g),h.fromBufferAttribute(i,v),l.fromBufferAttribute(i,m),o.add(c),h.add(c),l.add(c),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(v,h.x,h.y,h.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=t.count;u<f;u+=3)r.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),c.subVectors(a,s),d.subVectors(r,s),c.cross(d),i.setXYZ(u+0,c.x,c.y,c.z),i.setXYZ(u+1,c.x,c.y,c.z),i.setXYZ(u+2,c.x,c.y,c.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)mt.fromBufferAttribute(e,t),mt.normalize(),e.setXYZ(t,mt.x,mt.y,mt.z)}toNonIndexed(){function e(o,h){const l=o.array,c=o.itemSize,d=o.normalized,u=new l.constructor(h.length*c);let f=0,g=0;for(let v=0,m=h.length;v<m;v++){o.isInterleavedBufferAttribute?f=h[v]*o.data.stride+o.offset:f=h[v]*c;for(let p=0;p<c;p++)u[g++]=l[f++]}return new jt(u,c,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Xi,i=this.index.array,r=this.attributes;for(const o in r){const h=r[o],l=e(h,i);t.setAttribute(o,l)}const s=this.morphAttributes;for(const o in s){const h=[],l=s[o];for(let c=0,d=l.length;c<d;c++){const u=l[c],f=e(u,i);h.push(f)}t.morphAttributes[o]=h}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,h=a.length;o<h;o++){const l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const h=this.parameters;for(const l in h)h[l]!==void 0&&(e[l]=h[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const h in i){const l=i[h];e.data.attributes[h]=l.toJSON(e.data)}const r={};let s=!1;for(const h in this.morphAttributes){const l=this.morphAttributes[h],c=[];for(let d=0,u=l.length;d<u;d++){const f=l[d];c.push(f.toJSON(e.data))}c.length>0&&(r[h]=c,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone(t));const r=e.attributes;for(const l in r){const c=r[l];this.setAttribute(l,c.clone(t))}const s=e.morphAttributes;for(const l in s){const c=[],d=s[l];for(let u=0,f=d.length;u<f;u++)c.push(d[u].clone(t));this.morphAttributes[l]=c}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let l=0,c=a.length;l<c;l++){const d=a[l];this.addGroup(d.start,d.count,d.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const h=e.boundingSphere;return h!==null&&(this.boundingSphere=h.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const La=new dt,Ci=new Do,jn=new Zr,Ia=new z,Jn=new z,Qn=new z,es=new z,Ws=new z,ts=new z,Da=new z,is=new z;class gt extends It{constructor(e=new Xi,t=new Zt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(r,e);const o=this.morphTargetInfluences;if(s&&o){ts.set(0,0,0);for(let h=0,l=s.length;h<l;h++){const c=o[h],d=s[h];c!==0&&(Ws.fromBufferAttribute(d,e),a?ts.addScaledVector(Ws,c):ts.addScaledVector(Ws.sub(t),c))}t.add(ts)}return t}raycast(e,t){const i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),jn.copy(i.boundingSphere),jn.applyMatrix4(s),Ci.copy(e.ray).recast(e.near),!(jn.containsPoint(Ci.origin)===!1&&(Ci.intersectSphere(jn,Ia)===null||Ci.origin.distanceToSquared(Ia)>(e.far-e.near)**2))&&(La.copy(s).invert(),Ci.copy(e.ray).applyMatrix4(La),!(i.boundingBox!==null&&Ci.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ci)))}_computeIntersections(e,t,i){let r;const s=this.geometry,a=this.material,o=s.index,h=s.attributes.position,l=s.attributes.uv,c=s.attributes.uv1,d=s.attributes.normal,u=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const m=u[g],p=a[m.materialIndex],M=Math.max(m.start,f.start),A=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let E=M,O=A;E<O;E+=3){const C=o.getX(E),R=o.getX(E+1),U=o.getX(E+2);r=ns(this,p,e,i,l,c,d,C,R,U),r&&(r.faceIndex=Math.floor(E/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{const g=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const M=o.getX(m),A=o.getX(m+1),E=o.getX(m+2);r=ns(this,a,e,i,l,c,d,M,A,E),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}else if(h!==void 0)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const m=u[g],p=a[m.materialIndex],M=Math.max(m.start,f.start),A=Math.min(h.count,Math.min(m.start+m.count,f.start+f.count));for(let E=M,O=A;E<O;E+=3){const C=E,R=E+1,U=E+2;r=ns(this,p,e,i,l,c,d,C,R,U),r&&(r.faceIndex=Math.floor(E/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{const g=Math.max(0,f.start),v=Math.min(h.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const M=m,A=m+1,E=m+2;r=ns(this,a,e,i,l,c,d,M,A,E),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}}}function ph(n,e,t,i,r,s,a,o){let h;if(e.side===xt?h=i.intersectTriangle(a,s,r,!0,o):h=i.intersectTriangle(r,s,a,e.side===wi,o),h===null)return null;is.copy(o),is.applyMatrix4(n.matrixWorld);const l=t.ray.origin.distanceTo(is);return l<t.near||l>t.far?null:{distance:l,point:is.clone(),object:n}}function ns(n,e,t,i,r,s,a,o,h,l){n.getVertexPosition(o,Jn),n.getVertexPosition(h,Qn),n.getVertexPosition(l,es);const c=ph(n,e,t,i,Jn,Qn,es,Da);if(c){const d=new z;Xt.getBarycoord(Da,Jn,Qn,es,d),r&&(c.uv=Xt.getInterpolatedAttribute(r,o,h,l,d,new Qe)),s&&(c.uv1=Xt.getInterpolatedAttribute(s,o,h,l,d,new Qe)),a&&(c.normal=Xt.getInterpolatedAttribute(a,o,h,l,d,new z),c.normal.dot(i.direction)>0&&c.normal.multiplyScalar(-1));const u={a:o,b:h,c:l,normal:new z,materialIndex:0};Xt.getNormal(Jn,Qn,es,u.normal),c.face=u,c.barycoord=d}return c}class On extends Xi{constructor(e=1,t=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const h=[],l=[],c=[],d=[];let u=0,f=0;g("z","y","x",-1,-1,i,t,e,a,s,0),g("z","y","x",1,-1,i,t,-e,a,s,1),g("x","z","y",1,1,e,i,t,r,a,2),g("x","z","y",1,-1,e,i,-t,r,a,3),g("x","y","z",1,-1,e,t,i,r,s,4),g("x","y","z",-1,-1,e,t,-i,r,s,5),this.setIndex(h),this.setAttribute("position",new Wi(l,3)),this.setAttribute("normal",new Wi(c,3)),this.setAttribute("uv",new Wi(d,2));function g(v,m,p,M,A,E,O,C,R,U,T){const b=E/R,P=O/U,G=E/2,H=O/2,$=C/2,j=R+1,q=U+1;let Q=0,x=0;const Y=new z;for(let J=0;J<q;J++){const ne=J*P-H;for(let Te=0;Te<j;Te++){const Be=Te*b-G;Y[v]=Be*M,Y[m]=ne*A,Y[p]=$,l.push(Y.x,Y.y,Y.z),Y[v]=0,Y[m]=0,Y[p]=C>0?1:-1,c.push(Y.x,Y.y,Y.z),d.push(Te/R),d.push(1-J/U),Q+=1}}for(let J=0;J<U;J++)for(let ne=0;ne<R;ne++){const Te=u+ne+j*J,Be=u+ne+j*(J+1),V=u+(ne+1)+j*(J+1),ee=u+(ne+1)+j*J;h.push(Te,Be,ee),h.push(Be,V,ee),x+=6}o.addGroup(f,x,T),f+=x,u+=Q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new On(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function _n(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const r=n[t][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone():Array.isArray(r)?e[t][i]=r.slice():e[t][i]=r}}return e}function Mt(n){const e={};for(let t=0;t<n.length;t++){const i=_n(n[t]);for(const r in i)e[r]=i[r]}return e}function mh(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Fo(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Xe.workingColorSpace}const gh={clone:_n,merge:Mt};var _h=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vh=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ai extends vs{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_h,this.fragmentShader=vh,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=_n(e.uniforms),this.uniformsGroups=mh(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?t.uniforms[r]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[r]={type:"m4",value:a.toArray()}:t.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}}class Oo extends It{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new dt,this.projectionMatrix=new dt,this.projectionMatrixInverse=new dt,this.coordinateSystem=ci}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Mi=new z,ka=new Qe,Ua=new Qe;class Vt extends Oo{constructor(e=50,t=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Br*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(bs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Br*2*Math.atan(Math.tan(bs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Mi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Mi.x,Mi.y).multiplyScalar(-e/Mi.z),Mi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Mi.x,Mi.y).multiplyScalar(-e/Mi.z)}getViewSize(e,t){return this.getViewBounds(e,ka,Ua),t.subVectors(Ua,ka)}setViewOffset(e,t,i,r,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(bs*.5*this.fov)/this.zoom,i=2*t,r=this.aspect*i,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const h=a.fullWidth,l=a.fullHeight;s+=a.offsetX*r/h,t-=a.offsetY*i/l,r*=a.width/h,i*=a.height/l}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const rn=-90,an=1;class Sh extends It{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new Vt(rn,an,e,t);r.layers=this.layers,this.add(r);const s=new Vt(rn,an,e,t);s.layers=this.layers,this.add(s);const a=new Vt(rn,an,e,t);a.layers=this.layers,this.add(a);const o=new Vt(rn,an,e,t);o.layers=this.layers,this.add(o);const h=new Vt(rn,an,e,t);h.layers=this.layers,this.add(h);const l=new Vt(rn,an,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,r,s,a,o,h]=t;for(const l of t)this.remove(l);if(e===ci)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),h.up.set(0,1,0),h.lookAt(0,0,-1);else if(e===ps)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),h.up.set(0,-1,0),h.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,h,l,c]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,r),e.render(t,s),e.setRenderTarget(i,1,r),e.render(t,a),e.setRenderTarget(i,2,r),e.render(t,o),e.setRenderTarget(i,3,r),e.render(t,h),e.setRenderTarget(i,4,r),e.render(t,l),i.texture.generateMipmaps=v,e.setRenderTarget(i,5,r),e.render(t,c),e.setRenderTarget(d,u,f),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Bo extends Tt{constructor(e,t,i,r,s,a,o,h,l,c){e=e!==void 0?e:[],t=t!==void 0?t:fn,super(e,t,i,r,s,a,o,h,l,c),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class yh extends Vi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},r=[i,i,i,i,i,i];this.texture=new Bo(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Ft}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new On(5,5,5),s=new Ai({name:"CubemapFromEquirect",uniforms:_n(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:xt,blending:Ti});s.uniforms.tEquirect.value=t;const a=new gt(r,s),o=t.minFilter;return t.minFilter===Bi&&(t.minFilter=Ft),new Sh(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,i,r){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,r);e.setRenderTarget(s)}}const Gs=new z,Mh=new z,bh=new Ne;class ki{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const r=Gs.subVectors(i,t).cross(Mh.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const i=e.delta(Gs),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(i,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||bh.getNormalMatrix(e),r=this.coplanarPoint(Gs).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Li=new Zr,ss=new z;class zo{constructor(e=new ki,t=new ki,i=new ki,r=new ki,s=new ki,a=new ki){this.planes=[e,t,i,r,s,a]}set(e,t,i,r,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=ci){const i=this.planes,r=e.elements,s=r[0],a=r[1],o=r[2],h=r[3],l=r[4],c=r[5],d=r[6],u=r[7],f=r[8],g=r[9],v=r[10],m=r[11],p=r[12],M=r[13],A=r[14],E=r[15];if(i[0].setComponents(h-s,u-l,m-f,E-p).normalize(),i[1].setComponents(h+s,u+l,m+f,E+p).normalize(),i[2].setComponents(h+a,u+c,m+g,E+M).normalize(),i[3].setComponents(h-a,u-c,m-g,E-M).normalize(),i[4].setComponents(h-o,u-d,m-v,E-A).normalize(),t===ci)i[5].setComponents(h+o,u+d,m+v,E+A).normalize();else if(t===ps)i[5].setComponents(o,d,v,A).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Li.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Li.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Li)}intersectsSprite(e){return Li.center.set(0,0,0),Li.radius=.7071067811865476,Li.applyMatrix4(e.matrixWorld),this.intersectsSphere(Li)}intersectsSphere(e){const t=this.planes,i=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const r=t[i];if(ss.x=r.normal.x>0?e.max.x:e.min.x,ss.y=r.normal.y>0?e.max.y:e.min.y,ss.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(ss)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Ho(){let n=null,e=!1,t=null,i=null;function r(s,a){t(s,a),i=n.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(r),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function Th(n){const e=new WeakMap;function t(o,h){const l=o.array,c=o.usage,d=l.byteLength,u=n.createBuffer();n.bindBuffer(h,u),n.bufferData(h,l,c),o.onUploadCallback();let f;if(l instanceof Float32Array)f=n.FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=n.SHORT;else if(l instanceof Uint32Array)f=n.UNSIGNED_INT;else if(l instanceof Int32Array)f=n.INT;else if(l instanceof Int8Array)f=n.BYTE;else if(l instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:d}}function i(o,h,l){const c=h.array,d=h.updateRanges;if(n.bindBuffer(l,o),d.length===0)n.bufferSubData(l,0,c);else{d.sort((f,g)=>f.start-g.start);let u=0;for(let f=1;f<d.length;f++){const g=d[u],v=d[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++u,d[u]=v)}d.length=u+1;for(let f=0,g=d.length;f<g;f++){const v=d[f];n.bufferSubData(l,v.start*c.BYTES_PER_ELEMENT,c,v.start,v.count)}h.clearUpdateRanges()}h.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const h=e.get(o);h&&(n.deleteBuffer(h.buffer),e.delete(o))}function a(o,h){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const c=e.get(o);(!c||c.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=e.get(o);if(l===void 0)e.set(o,t(o,h));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,h),l.version=o.version}}return{get:r,remove:s,update:a}}class Ot extends Xi{constructor(e=1,t=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:r};const s=e/2,a=t/2,o=Math.floor(i),h=Math.floor(r),l=o+1,c=h+1,d=e/o,u=t/h,f=[],g=[],v=[],m=[];for(let p=0;p<c;p++){const M=p*u-a;for(let A=0;A<l;A++){const E=A*d-s;g.push(E,-M,0),v.push(0,0,1),m.push(A/o),m.push(1-p/h)}}for(let p=0;p<h;p++)for(let M=0;M<o;M++){const A=M+l*p,E=M+l*(p+1),O=M+1+l*(p+1),C=M+1+l*p;f.push(A,E,C),f.push(E,O,C)}this.setIndex(f),this.setAttribute("position",new Wi(g,3)),this.setAttribute("normal",new Wi(v,3)),this.setAttribute("uv",new Wi(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ot(e.width,e.height,e.widthSegments,e.heightSegments)}}var Eh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,wh=`#ifdef USE_ALPHAHASH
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
#endif`,Ah=`#ifdef USE_ALPHAMAP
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
#endif`,Ph=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ch=`#ifdef USE_AOMAP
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
#endif`,Lh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ih=`#ifdef USE_BATCHING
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
#endif`,Dh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,kh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Uh=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Nh=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Fh=`#ifdef USE_IRIDESCENCE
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
#endif`,Oh=`#ifdef USE_BUMPMAP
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
#endif`,Bh=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,zh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Hh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Wh=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Gh=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Vh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Xh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,qh=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Yh=`#define PI 3.141592653589793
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
} // validated`,$h=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Kh=`vec3 transformedNormal = objectNormal;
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
#endif`,Zh=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,jh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Jh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Qh=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ec="gl_FragColor = linearToOutputTexel( gl_FragColor );",tc=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ic=`#ifdef USE_ENVMAP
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
#endif`,nc=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,sc=`#ifdef USE_ENVMAP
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
#endif`,ac=`#ifdef USE_ENVMAP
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
#endif`,oc=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,lc=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,hc=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,cc=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,dc=`#ifdef USE_GRADIENTMAP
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
}`,uc=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,fc=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,pc=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,mc=`uniform bool receiveShadow;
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
#endif`,gc=`#ifdef USE_ENVMAP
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
#endif`,_c=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,vc=`varying vec3 vViewPosition;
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
material.specularStrength = specularStrength;`,yc=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Mc=`PhysicalMaterial material;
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
#endif`,bc=`struct PhysicalMaterial {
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
}`,Tc=`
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
#endif`,Ec=`#if defined( RE_IndirectDiffuse )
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
#endif`,wc=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ac=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,xc=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Rc=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pc=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Cc=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Lc=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ic=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Dc=`#if defined( USE_POINTS_UV )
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
#endif`,kc=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Uc=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Nc=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Fc=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Oc=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Bc=`#ifdef USE_MORPHTARGETS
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
#endif`,zc=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hc=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Wc=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Gc=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vc=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xc=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,qc=`#ifdef USE_NORMALMAP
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
#endif`,Yc=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,$c=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Kc=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Zc=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,jc=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Jc=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Qc=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ed=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,td=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,id=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,nd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,sd=`#ifdef USE_ROUGHNESSMAP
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
#endif`,ad=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,od=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,ld=`float getShadowMask() {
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
}`,hd=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,cd=`#ifdef USE_SKINNING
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
#endif`,dd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ud=`#ifdef USE_SKINNING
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
#endif`,fd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,pd=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,md=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,gd=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,_d=`#ifdef USE_TRANSMISSION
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
#endif`,vd=`#ifdef USE_TRANSMISSION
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
#endif`,yd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Md=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,bd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Td=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ed=`uniform sampler2D t2D;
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
}`,wd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ad=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Pd=`#include <common>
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
}`,Cd=`#if DEPTH_PACKING == 3200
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
}`,Ld=`#define DISTANCE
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
}`,Id=`#define DISTANCE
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
}`,Dd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,kd=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ud=`uniform float scale;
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
}`,Nd=`uniform vec3 diffuse;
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
}`,Fd=`#include <common>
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
}`,Od=`uniform vec3 diffuse;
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
}`,Bd=`#define LAMBERT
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
}`,zd=`#define LAMBERT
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
}`,Hd=`#define MATCAP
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
}`,Wd=`#define MATCAP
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
}`,Gd=`#define NORMAL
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
}`,Vd=`#define NORMAL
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
}`,Xd=`#define PHONG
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
}`,qd=`#define PHONG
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
}`,Yd=`#define STANDARD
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
}`,$d=`#define STANDARD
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
}`,Kd=`#define TOON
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
}`,Zd=`#define TOON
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
}`,jd=`uniform float size;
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
}`,Jd=`uniform vec3 diffuse;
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
}`,Qd=`#include <common>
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
}`,eu=`uniform vec3 color;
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
}`,tu=`uniform float rotation;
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
}`,iu=`uniform vec3 diffuse;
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
}`,Oe={alphahash_fragment:Eh,alphahash_pars_fragment:wh,alphamap_fragment:Ah,alphamap_pars_fragment:xh,alphatest_fragment:Rh,alphatest_pars_fragment:Ph,aomap_fragment:Ch,aomap_pars_fragment:Lh,batching_pars_vertex:Ih,batching_vertex:Dh,begin_vertex:kh,beginnormal_vertex:Uh,bsdfs:Nh,iridescence_fragment:Fh,bumpmap_pars_fragment:Oh,clipping_planes_fragment:Bh,clipping_planes_pars_fragment:zh,clipping_planes_pars_vertex:Hh,clipping_planes_vertex:Wh,color_fragment:Gh,color_pars_fragment:Vh,color_pars_vertex:Xh,color_vertex:qh,common:Yh,cube_uv_reflection_fragment:$h,defaultnormal_vertex:Kh,displacementmap_pars_vertex:Zh,displacementmap_vertex:jh,emissivemap_fragment:Jh,emissivemap_pars_fragment:Qh,colorspace_fragment:ec,colorspace_pars_fragment:tc,envmap_fragment:ic,envmap_common_pars_fragment:nc,envmap_pars_fragment:sc,envmap_pars_vertex:rc,envmap_physical_pars_fragment:gc,envmap_vertex:ac,fog_vertex:oc,fog_pars_vertex:lc,fog_fragment:hc,fog_pars_fragment:cc,gradientmap_pars_fragment:dc,lightmap_pars_fragment:uc,lights_lambert_fragment:fc,lights_lambert_pars_fragment:pc,lights_pars_begin:mc,lights_toon_fragment:_c,lights_toon_pars_fragment:vc,lights_phong_fragment:Sc,lights_phong_pars_fragment:yc,lights_physical_fragment:Mc,lights_physical_pars_fragment:bc,lights_fragment_begin:Tc,lights_fragment_maps:Ec,lights_fragment_end:wc,logdepthbuf_fragment:Ac,logdepthbuf_pars_fragment:xc,logdepthbuf_pars_vertex:Rc,logdepthbuf_vertex:Pc,map_fragment:Cc,map_pars_fragment:Lc,map_particle_fragment:Ic,map_particle_pars_fragment:Dc,metalnessmap_fragment:kc,metalnessmap_pars_fragment:Uc,morphinstance_vertex:Nc,morphcolor_vertex:Fc,morphnormal_vertex:Oc,morphtarget_pars_vertex:Bc,morphtarget_vertex:zc,normal_fragment_begin:Hc,normal_fragment_maps:Wc,normal_pars_fragment:Gc,normal_pars_vertex:Vc,normal_vertex:Xc,normalmap_pars_fragment:qc,clearcoat_normal_fragment_begin:Yc,clearcoat_normal_fragment_maps:$c,clearcoat_pars_fragment:Kc,iridescence_pars_fragment:Zc,opaque_fragment:jc,packing:Jc,premultiplied_alpha_fragment:Qc,project_vertex:ed,dithering_fragment:td,dithering_pars_fragment:id,roughnessmap_fragment:nd,roughnessmap_pars_fragment:sd,shadowmap_pars_fragment:rd,shadowmap_pars_vertex:ad,shadowmap_vertex:od,shadowmask_pars_fragment:ld,skinbase_vertex:hd,skinning_pars_vertex:cd,skinning_vertex:dd,skinnormal_vertex:ud,specularmap_fragment:fd,specularmap_pars_fragment:pd,tonemapping_fragment:md,tonemapping_pars_fragment:gd,transmission_fragment:_d,transmission_pars_fragment:vd,uv_pars_fragment:Sd,uv_pars_vertex:yd,uv_vertex:Md,worldpos_vertex:bd,background_vert:Td,background_frag:Ed,backgroundCube_vert:wd,backgroundCube_frag:Ad,cube_vert:xd,cube_frag:Rd,depth_vert:Pd,depth_frag:Cd,distanceRGBA_vert:Ld,distanceRGBA_frag:Id,equirect_vert:Dd,equirect_frag:kd,linedashed_vert:Ud,linedashed_frag:Nd,meshbasic_vert:Fd,meshbasic_frag:Od,meshlambert_vert:Bd,meshlambert_frag:zd,meshmatcap_vert:Hd,meshmatcap_frag:Wd,meshnormal_vert:Gd,meshnormal_frag:Vd,meshphong_vert:Xd,meshphong_frag:qd,meshphysical_vert:Yd,meshphysical_frag:$d,meshtoon_vert:Kd,meshtoon_frag:Zd,points_vert:jd,points_frag:Jd,shadow_vert:Qd,shadow_frag:eu,sprite_vert:tu,sprite_frag:iu},oe={common:{diffuse:{value:new Je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ne}},envmap:{envMap:{value:null},envMapRotation:{value:new Ne},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ne}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ne}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ne},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ne},normalScale:{value:new Qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ne},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ne}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ne}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ne}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Je(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0},uvTransform:{value:new Ne}},sprite:{diffuse:{value:new Je(16777215)},opacity:{value:1},center:{value:new Qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}}},Kt={basic:{uniforms:Mt([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.fog]),vertexShader:Oe.meshbasic_vert,fragmentShader:Oe.meshbasic_frag},lambert:{uniforms:Mt([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,oe.lights,{emissive:{value:new Je(0)}}]),vertexShader:Oe.meshlambert_vert,fragmentShader:Oe.meshlambert_frag},phong:{uniforms:Mt([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,oe.lights,{emissive:{value:new Je(0)},specular:{value:new Je(1118481)},shininess:{value:30}}]),vertexShader:Oe.meshphong_vert,fragmentShader:Oe.meshphong_frag},standard:{uniforms:Mt([oe.common,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.roughnessmap,oe.metalnessmap,oe.fog,oe.lights,{emissive:{value:new Je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Oe.meshphysical_vert,fragmentShader:Oe.meshphysical_frag},toon:{uniforms:Mt([oe.common,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.gradientmap,oe.fog,oe.lights,{emissive:{value:new Je(0)}}]),vertexShader:Oe.meshtoon_vert,fragmentShader:Oe.meshtoon_frag},matcap:{uniforms:Mt([oe.common,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,{matcap:{value:null}}]),vertexShader:Oe.meshmatcap_vert,fragmentShader:Oe.meshmatcap_frag},points:{uniforms:Mt([oe.points,oe.fog]),vertexShader:Oe.points_vert,fragmentShader:Oe.points_frag},dashed:{uniforms:Mt([oe.common,oe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Oe.linedashed_vert,fragmentShader:Oe.linedashed_frag},depth:{uniforms:Mt([oe.common,oe.displacementmap]),vertexShader:Oe.depth_vert,fragmentShader:Oe.depth_frag},normal:{uniforms:Mt([oe.common,oe.bumpmap,oe.normalmap,oe.displacementmap,{opacity:{value:1}}]),vertexShader:Oe.meshnormal_vert,fragmentShader:Oe.meshnormal_frag},sprite:{uniforms:Mt([oe.sprite,oe.fog]),vertexShader:Oe.sprite_vert,fragmentShader:Oe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ne},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Oe.background_vert,fragmentShader:Oe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ne}},vertexShader:Oe.backgroundCube_vert,fragmentShader:Oe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Oe.cube_vert,fragmentShader:Oe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Oe.equirect_vert,fragmentShader:Oe.equirect_frag},distanceRGBA:{uniforms:Mt([oe.common,oe.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Oe.distanceRGBA_vert,fragmentShader:Oe.distanceRGBA_frag},shadow:{uniforms:Mt([oe.lights,oe.fog,{color:{value:new Je(0)},opacity:{value:1}}]),vertexShader:Oe.shadow_vert,fragmentShader:Oe.shadow_frag}};Kt.physical={uniforms:Mt([Kt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ne},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ne},clearcoatNormalScale:{value:new Qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ne},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ne},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ne},sheen:{value:0},sheenColor:{value:new Je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ne},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ne},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ne},transmissionSamplerSize:{value:new Qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ne},attenuationDistance:{value:0},attenuationColor:{value:new Je(0)},specularColor:{value:new Je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ne},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ne},anisotropyVector:{value:new Qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ne}}]),vertexShader:Oe.meshphysical_vert,fragmentShader:Oe.meshphysical_frag};const rs={r:0,b:0,g:0},Ii=new fi,nu=new dt;function su(n,e,t,i,r,s,a){const o=new Je(0);let h=s===!0?0:1,l,c,d=null,u=0,f=null;function g(M){let A=M.isScene===!0?M.background:null;return A&&A.isTexture&&(A=(M.backgroundBlurriness>0?t:e).get(A)),A}function v(M){let A=!1;const E=g(M);E===null?p(o,h):E&&E.isColor&&(p(E,1),A=!0);const O=n.xr.getEnvironmentBlendMode();O==="additive"?i.buffers.color.setClear(0,0,0,1,a):O==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||A)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(M,A){const E=g(A);E&&(E.isCubeTexture||E.mapping===gs)?(c===void 0&&(c=new gt(new On(1,1,1),new Ai({name:"BackgroundCubeMaterial",uniforms:_n(Kt.backgroundCube.uniforms),vertexShader:Kt.backgroundCube.vertexShader,fragmentShader:Kt.backgroundCube.fragmentShader,side:xt,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(O,C,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(c)),Ii.copy(A.backgroundRotation),Ii.x*=-1,Ii.y*=-1,Ii.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(Ii.y*=-1,Ii.z*=-1),c.material.uniforms.envMap.value=E,c.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=A.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(nu.makeRotationFromEuler(Ii)),c.material.toneMapped=Xe.getTransfer(E.colorSpace)!==et,(d!==E||u!==E.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,d=E,u=E.version,f=n.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null)):E&&E.isTexture&&(l===void 0&&(l=new gt(new Ot(2,2),new Ai({name:"BackgroundMaterial",uniforms:_n(Kt.background.uniforms),vertexShader:Kt.background.vertexShader,fragmentShader:Kt.background.fragmentShader,side:wi,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=E,l.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,l.material.toneMapped=Xe.getTransfer(E.colorSpace)!==et,E.matrixAutoUpdate===!0&&E.updateMatrix(),l.material.uniforms.uvTransform.value.copy(E.matrix),(d!==E||u!==E.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,d=E,u=E.version,f=n.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function p(M,A){M.getRGB(rs,Fo(n)),i.buffers.color.setClear(rs.r,rs.g,rs.b,A,a)}return{getClearColor:function(){return o},setClearColor:function(M,A=1){o.set(M),h=A,p(o,h)},getClearAlpha:function(){return h},setClearAlpha:function(M){h=M,p(o,h)},render:v,addToRenderList:m}}function ru(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=u(null);let s=r,a=!1;function o(b,P,G,H,$){let j=!1;const q=d(H,G,P);s!==q&&(s=q,l(s.object)),j=f(b,H,G,$),j&&g(b,H,G,$),$!==null&&e.update($,n.ELEMENT_ARRAY_BUFFER),(j||a)&&(a=!1,E(b,P,G,H),$!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get($).buffer))}function h(){return n.createVertexArray()}function l(b){return n.bindVertexArray(b)}function c(b){return n.deleteVertexArray(b)}function d(b,P,G){const H=G.wireframe===!0;let $=i[b.id];$===void 0&&($={},i[b.id]=$);let j=$[P.id];j===void 0&&(j={},$[P.id]=j);let q=j[H];return q===void 0&&(q=u(h()),j[H]=q),q}function u(b){const P=[],G=[],H=[];for(let $=0;$<t;$++)P[$]=0,G[$]=0,H[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:G,attributeDivisors:H,object:b,attributes:{},index:null}}function f(b,P,G,H){const $=s.attributes,j=P.attributes;let q=0;const Q=G.getAttributes();for(const x in Q)if(Q[x].location>=0){const J=$[x];let ne=j[x];if(ne===void 0&&(x==="instanceMatrix"&&b.instanceMatrix&&(ne=b.instanceMatrix),x==="instanceColor"&&b.instanceColor&&(ne=b.instanceColor)),J===void 0||J.attribute!==ne||ne&&J.data!==ne.data)return!0;q++}return s.attributesNum!==q||s.index!==H}function g(b,P,G,H){const $={},j=P.attributes;let q=0;const Q=G.getAttributes();for(const x in Q)if(Q[x].location>=0){let J=j[x];J===void 0&&(x==="instanceMatrix"&&b.instanceMatrix&&(J=b.instanceMatrix),x==="instanceColor"&&b.instanceColor&&(J=b.instanceColor));const ne={};ne.attribute=J,J&&J.data&&(ne.data=J.data),$[x]=ne,q++}s.attributes=$,s.attributesNum=q,s.index=H}function v(){const b=s.newAttributes;for(let P=0,G=b.length;P<G;P++)b[P]=0}function m(b){p(b,0)}function p(b,P){const G=s.newAttributes,H=s.enabledAttributes,$=s.attributeDivisors;G[b]=1,H[b]===0&&(n.enableVertexAttribArray(b),H[b]=1),$[b]!==P&&(n.vertexAttribDivisor(b,P),$[b]=P)}function M(){const b=s.newAttributes,P=s.enabledAttributes;for(let G=0,H=P.length;G<H;G++)P[G]!==b[G]&&(n.disableVertexAttribArray(G),P[G]=0)}function A(b,P,G,H,$,j,q){q===!0?n.vertexAttribIPointer(b,P,G,$,j):n.vertexAttribPointer(b,P,G,H,$,j)}function E(b,P,G,H){v();const $=H.attributes,j=G.getAttributes(),q=P.defaultAttributeValues;for(const Q in j){const x=j[Q];if(x.location>=0){let Y=$[Q];if(Y===void 0&&(Q==="instanceMatrix"&&b.instanceMatrix&&(Y=b.instanceMatrix),Q==="instanceColor"&&b.instanceColor&&(Y=b.instanceColor)),Y!==void 0){const J=Y.normalized,ne=Y.itemSize,Te=e.get(Y);if(Te===void 0)continue;const Be=Te.buffer,V=Te.type,ee=Te.bytesPerElement,fe=V===n.INT||V===n.UNSIGNED_INT||Y.gpuType===Vr;if(Y.isInterleavedBufferAttribute){const ae=Y.data,Ee=ae.stride,Pe=Y.offset;if(ae.isInstancedInterleavedBuffer){for(let De=0;De<x.locationSize;De++)p(x.location+De,ae.meshPerAttribute);b.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let De=0;De<x.locationSize;De++)m(x.location+De);n.bindBuffer(n.ARRAY_BUFFER,Be);for(let De=0;De<x.locationSize;De++)A(x.location+De,ne/x.locationSize,V,J,Ee*ee,(Pe+ne/x.locationSize*De)*ee,fe)}else{if(Y.isInstancedBufferAttribute){for(let ae=0;ae<x.locationSize;ae++)p(x.location+ae,Y.meshPerAttribute);b.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let ae=0;ae<x.locationSize;ae++)m(x.location+ae);n.bindBuffer(n.ARRAY_BUFFER,Be);for(let ae=0;ae<x.locationSize;ae++)A(x.location+ae,ne/x.locationSize,V,J,ne*ee,ne/x.locationSize*ae*ee,fe)}}else if(q!==void 0){const J=q[Q];if(J!==void 0)switch(J.length){case 2:n.vertexAttrib2fv(x.location,J);break;case 3:n.vertexAttrib3fv(x.location,J);break;case 4:n.vertexAttrib4fv(x.location,J);break;default:n.vertexAttrib1fv(x.location,J)}}}}M()}function O(){U();for(const b in i){const P=i[b];for(const G in P){const H=P[G];for(const $ in H)c(H[$].object),delete H[$];delete P[G]}delete i[b]}}function C(b){if(i[b.id]===void 0)return;const P=i[b.id];for(const G in P){const H=P[G];for(const $ in H)c(H[$].object),delete H[$];delete P[G]}delete i[b.id]}function R(b){for(const P in i){const G=i[P];if(G[b.id]===void 0)continue;const H=G[b.id];for(const $ in H)c(H[$].object),delete H[$];delete G[b.id]}}function U(){T(),a=!0,s!==r&&(s=r,l(s.object))}function T(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:U,resetDefaultState:T,dispose:O,releaseStatesOfGeometry:C,releaseStatesOfProgram:R,initAttributes:v,enableAttribute:m,disableUnusedAttributes:M}}function au(n,e,t){let i;function r(l){i=l}function s(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,d){d!==0&&(n.drawArraysInstanced(i,l,c,d),t.update(c,i,d))}function o(l,c,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,d);let f=0;for(let g=0;g<d;g++)f+=c[g];t.update(f,i,1)}function h(l,c,d,u){if(d===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<l.length;g++)a(l[g],c[g],u[g]);else{f.multiDrawArraysInstancedWEBGL(i,l,0,c,0,u,0,d);let g=0;for(let v=0;v<d;v++)g+=c[v]*u[v];t.update(g,i,1)}}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=h}function ou(n,e,t,i){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){const R=e.get("EXT_texture_filter_anisotropic");r=n.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(R){return!(R!==qt&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){const U=R===kn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==ui&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==hi&&!U)}function h(R){if(R==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const c=h(l);c!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",c,"instead."),l=c);const d=t.logarithmicDepthBuffer===!0,u=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),A=n.getParameter(n.MAX_VARYING_VECTORS),E=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),O=g>0,C=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:h,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:d,reverseDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:M,maxVaryings:A,maxFragmentUniforms:E,vertexTextures:O,maxSamples:C}}function lu(n){const e=this;let t=null,i=0,r=!1,s=!1;const a=new ki,o=new Ne,h={value:null,needsUpdate:!1};this.uniform=h,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const f=d.length!==0||u||i!==0||r;return r=u,i=d.length,f},this.beginShadows=function(){s=!0,c(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(d,u){t=c(d,u,0)},this.setState=function(d,u,f){const g=d.clippingPlanes,v=d.clipIntersection,m=d.clipShadows,p=n.get(d);if(!r||g===null||g.length===0||s&&!m)s?c(null):l();else{const M=s?0:i,A=M*4;let E=p.clippingState||null;h.value=E,E=c(g,u,A,f);for(let O=0;O!==A;++O)E[O]=t[O];p.clippingState=E,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function l(){h.value!==t&&(h.value=t,h.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function c(d,u,f,g){const v=d!==null?d.length:0;let m=null;if(v!==0){if(m=h.value,g!==!0||m===null){const p=f+v*4,M=u.matrixWorldInverse;o.getNormalMatrix(M),(m===null||m.length<p)&&(m=new Float32Array(p));for(let A=0,E=f;A!==v;++A,E+=4)a.copy(d[A]).applyMatrix4(M,o),a.normal.toArray(m,E),m[E+3]=a.constant}h.value=m,h.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,m}}function hu(n){let e=new WeakMap;function t(a,o){return o===cr?a.mapping=fn:o===dr&&(a.mapping=pn),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===cr||o===dr)if(e.has(a)){const h=e.get(a).texture;return t(h,a.mapping)}else{const h=a.image;if(h&&h.height>0){const l=new yh(h.height);return l.fromEquirectangularTexture(n,a),e.set(a,l),a.addEventListener("dispose",r),t(l.texture,a.mapping)}else return null}}return a}function r(a){const o=a.target;o.removeEventListener("dispose",r);const h=e.get(o);h!==void 0&&(e.delete(o),h.dispose())}function s(){e=new WeakMap}return{get:i,dispose:s}}class Wo extends Oo{constructor(e=-1,t=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=i-e,a=i+e,o=r+t,h=r-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,a=s+l*this.view.width,o-=c*this.view.offsetY,h=o-c*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,h,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const hn=4,Na=[.125,.215,.35,.446,.526,.582],Fi=20,Vs=new Wo,Fa=new Je;let Xs=null,qs=0,Ys=0,$s=!1;const Ui=(1+Math.sqrt(5))/2,on=1/Ui,Oa=[new z(-Ui,on,0),new z(Ui,on,0),new z(-on,0,Ui),new z(on,0,Ui),new z(0,Ui,-on),new z(0,Ui,on),new z(-1,1,-1),new z(1,1,-1),new z(-1,1,1),new z(1,1,1)];class Ba{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,r=100){Xs=this._renderer.getRenderTarget(),qs=this._renderer.getActiveCubeFace(),Ys=this._renderer.getActiveMipmapLevel(),$s=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,i,r,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Wa(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ha(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Xs,qs,Ys),this._renderer.xr.enabled=$s,e.scissorTest=!1,as(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===fn||e.mapping===pn?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Xs=this._renderer.getRenderTarget(),qs=this._renderer.getActiveCubeFace(),Ys=this._renderer.getActiveMipmapLevel(),$s=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Ft,minFilter:Ft,generateMipmaps:!1,type:kn,format:qt,colorSpace:Sn,depthBuffer:!1},r=za(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=za(e,t,i);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=cu(s)),this._blurMaterial=du(s,e,t)}return r}_compileMaterial(e){const t=new gt(this._lodPlanes[0],e);this._renderer.compile(t,Vs)}_sceneToCubeUV(e,t,i,r){const o=new Vt(90,1,t,i),h=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],c=this._renderer,d=c.autoClear,u=c.toneMapping;c.getClearColor(Fa),c.toneMapping=Ei,c.autoClear=!1;const f=new Zt({name:"PMREM.Background",side:xt,depthWrite:!1,depthTest:!1}),g=new gt(new On,f);let v=!1;const m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,v=!0):(f.color.copy(Fa),v=!0);for(let p=0;p<6;p++){const M=p%3;M===0?(o.up.set(0,h[p],0),o.lookAt(l[p],0,0)):M===1?(o.up.set(0,0,h[p]),o.lookAt(0,l[p],0)):(o.up.set(0,h[p],0),o.lookAt(0,0,l[p]));const A=this._cubeSize;as(r,M*A,p>2?A:0,A,A),c.setRenderTarget(r),v&&c.render(g,o),c.render(e,o)}g.geometry.dispose(),g.material.dispose(),c.toneMapping=u,c.autoClear=d,e.background=m}_textureToCubeUV(e,t){const i=this._renderer,r=e.mapping===fn||e.mapping===pn;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Wa()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ha());const s=r?this._cubemapMaterial:this._equirectMaterial,a=new gt(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=e;const h=this._cubeSize;as(t,0,0,3*h,2*h),i.setRenderTarget(t),i.render(a,Vs)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const r=this._lodPlanes.length;for(let s=1;s<r;s++){const a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Oa[(r-s-1)%Oa.length];this._blur(e,s-1,s,a,o)}t.autoClear=i}_blur(e,t,i,r,s){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,r,"latitudinal",s),this._halfBlur(a,e,i,i,r,"longitudinal",s)}_halfBlur(e,t,i,r,s,a,o){const h=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const c=3,d=new gt(this._lodPlanes[r],l),u=l.uniforms,f=this._sizeLods[i]-1,g=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*Fi-1),v=s/g,m=isFinite(s)?1+Math.floor(c*v):Fi;m>Fi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Fi}`);const p=[];let M=0;for(let R=0;R<Fi;++R){const U=R/v,T=Math.exp(-U*U/2);p.push(T),R===0?M+=T:R<m&&(M+=2*T)}for(let R=0;R<p.length;R++)p[R]=p[R]/M;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:A}=this;u.dTheta.value=g,u.mipInt.value=A-i;const E=this._sizeLods[r],O=3*E*(r>A-hn?r-A+hn:0),C=4*(this._cubeSize-E);as(t,O,C,3*E,2*E),h.setRenderTarget(t),h.render(d,Vs)}}function cu(n){const e=[],t=[],i=[];let r=n;const s=n-hn+1+Na.length;for(let a=0;a<s;a++){const o=Math.pow(2,r);t.push(o);let h=1/o;a>n-hn?h=Na[a-n+hn-1]:a===0&&(h=0),i.push(h);const l=1/(o-2),c=-l,d=1+l,u=[c,c,d,c,d,d,c,c,d,d,c,d],f=6,g=6,v=3,m=2,p=1,M=new Float32Array(v*g*f),A=new Float32Array(m*g*f),E=new Float32Array(p*g*f);for(let C=0;C<f;C++){const R=C%3*2/3-1,U=C>2?0:-1,T=[R,U,0,R+2/3,U,0,R+2/3,U+1,0,R,U,0,R+2/3,U+1,0,R,U+1,0];M.set(T,v*g*C),A.set(u,m*g*C);const b=[C,C,C,C,C,C];E.set(b,p*g*C)}const O=new Xi;O.setAttribute("position",new jt(M,v)),O.setAttribute("uv",new jt(A,m)),O.setAttribute("faceIndex",new jt(E,p)),e.push(O),r>hn&&r--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function za(n,e,t){const i=new Vi(n,e,t);return i.texture.mapping=gs,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function as(n,e,t,i,r){n.viewport.set(e,t,i,r),n.scissor.set(e,t,i,r)}function du(n,e,t){const i=new Float32Array(Fi),r=new z(0,1,0);return new Ai({name:"SphericalGaussianBlur",defines:{n:Fi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Jr(),fragmentShader:`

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
		`,blending:Ti,depthTest:!1,depthWrite:!1})}function Ha(){return new Ai({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Jr(),fragmentShader:`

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
		`,blending:Ti,depthTest:!1,depthWrite:!1})}function Wa(){return new Ai({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Jr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ti,depthTest:!1,depthWrite:!1})}function Jr(){return`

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
	`}function uu(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){const h=o.mapping,l=h===cr||h===dr,c=h===fn||h===pn;if(l||c){let d=e.get(o);const u=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==u)return t===null&&(t=new Ba(n)),d=l?t.fromEquirectangular(o,d):t.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),d.texture;if(d!==void 0)return d.texture;{const f=o.image;return l&&f&&f.height>0||c&&f&&r(f)?(t===null&&(t=new Ba(n)),d=l?t.fromEquirectangular(o):t.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),o.addEventListener("dispose",s),d.texture):null}}}return o}function r(o){let h=0;const l=6;for(let c=0;c<l;c++)o[c]!==void 0&&h++;return h===l}function s(o){const h=o.target;h.removeEventListener("dispose",s);const l=e.get(h);l!==void 0&&(e.delete(h),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function fu(n){const e={};function t(i){if(e[i]!==void 0)return e[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return e[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const r=t(i);return r===null&&Cn("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function pu(n,e,t,i){const r={},s=new WeakMap;function a(d){const u=d.target;u.index!==null&&e.remove(u.index);for(const g in u.attributes)e.remove(u.attributes[g]);for(const g in u.morphAttributes){const v=u.morphAttributes[g];for(let m=0,p=v.length;m<p;m++)e.remove(v[m])}u.removeEventListener("dispose",a),delete r[u.id];const f=s.get(u);f&&(e.remove(f),s.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(d,u){return r[u.id]===!0||(u.addEventListener("dispose",a),r[u.id]=!0,t.memory.geometries++),u}function h(d){const u=d.attributes;for(const g in u)e.update(u[g],n.ARRAY_BUFFER);const f=d.morphAttributes;for(const g in f){const v=f[g];for(let m=0,p=v.length;m<p;m++)e.update(v[m],n.ARRAY_BUFFER)}}function l(d){const u=[],f=d.index,g=d.attributes.position;let v=0;if(f!==null){const M=f.array;v=f.version;for(let A=0,E=M.length;A<E;A+=3){const O=M[A+0],C=M[A+1],R=M[A+2];u.push(O,C,C,R,R,O)}}else if(g!==void 0){const M=g.array;v=g.version;for(let A=0,E=M.length/3-1;A<E;A+=3){const O=A+0,C=A+1,R=A+2;u.push(O,C,C,R,R,O)}}else return;const m=new(Co(u)?No:Uo)(u,1);m.version=v;const p=s.get(d);p&&e.remove(p),s.set(d,m)}function c(d){const u=s.get(d);if(u){const f=d.index;f!==null&&u.version<f.version&&l(d)}else l(d);return s.get(d)}return{get:o,update:h,getWireframeAttribute:c}}function mu(n,e,t){let i;function r(u){i=u}let s,a;function o(u){s=u.type,a=u.bytesPerElement}function h(u,f){n.drawElements(i,f,s,u*a),t.update(f,i,1)}function l(u,f,g){g!==0&&(n.drawElementsInstanced(i,f,s,u*a,g),t.update(f,i,g))}function c(u,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,s,u,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];t.update(m,i,1)}function d(u,f,g,v){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<u.length;p++)l(u[p]/a,f[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(i,f,0,s,u,0,v,0,g);let p=0;for(let M=0;M<g;M++)p+=f[M]*v[M];t.update(p,i,1)}}this.setMode=r,this.setIndex=o,this.render=h,this.renderInstances=l,this.renderMultiDraw=c,this.renderMultiDrawInstances=d}function gu(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(s/3);break;case n.LINES:t.lines+=o*(s/2);break;case n.LINE_STRIP:t.lines+=o*(s-1);break;case n.LINE_LOOP:t.lines+=o*s;break;case n.POINTS:t.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:i}}function _u(n,e,t){const i=new WeakMap,r=new ct;function s(a,o,h){const l=a.morphTargetInfluences,c=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=c!==void 0?c.length:0;let u=i.get(o);if(u===void 0||u.count!==d){let b=function(){U.dispose(),i.delete(o),o.removeEventListener("dispose",b)};var f=b;u!==void 0&&u.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],M=o.morphAttributes.normal||[],A=o.morphAttributes.color||[];let E=0;g===!0&&(E=1),v===!0&&(E=2),m===!0&&(E=3);let O=o.attributes.position.count*E,C=1;O>e.maxTextureSize&&(C=Math.ceil(O/e.maxTextureSize),O=e.maxTextureSize);const R=new Float32Array(O*C*4*d),U=new Io(R,O,C,d);U.type=hi,U.needsUpdate=!0;const T=E*4;for(let P=0;P<d;P++){const G=p[P],H=M[P],$=A[P],j=O*C*4*P;for(let q=0;q<G.count;q++){const Q=q*T;g===!0&&(r.fromBufferAttribute(G,q),R[j+Q+0]=r.x,R[j+Q+1]=r.y,R[j+Q+2]=r.z,R[j+Q+3]=0),v===!0&&(r.fromBufferAttribute(H,q),R[j+Q+4]=r.x,R[j+Q+5]=r.y,R[j+Q+6]=r.z,R[j+Q+7]=0),m===!0&&(r.fromBufferAttribute($,q),R[j+Q+8]=r.x,R[j+Q+9]=r.y,R[j+Q+10]=r.z,R[j+Q+11]=$.itemSize===4?r.w:1)}}u={count:d,texture:U,size:new Qe(O,C)},i.set(o,u),o.addEventListener("dispose",b)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)h.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let g=0;for(let m=0;m<l.length;m++)g+=l[m];const v=o.morphTargetsRelative?1:1-g;h.getUniforms().setValue(n,"morphTargetBaseInfluence",v),h.getUniforms().setValue(n,"morphTargetInfluences",l)}h.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),h.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:s}}function vu(n,e,t,i){let r=new WeakMap;function s(h){const l=i.render.frame,c=h.geometry,d=e.get(h,c);if(r.get(d)!==l&&(e.update(d),r.set(d,l)),h.isInstancedMesh&&(h.hasEventListener("dispose",o)===!1&&h.addEventListener("dispose",o),r.get(h)!==l&&(t.update(h.instanceMatrix,n.ARRAY_BUFFER),h.instanceColor!==null&&t.update(h.instanceColor,n.ARRAY_BUFFER),r.set(h,l))),h.isSkinnedMesh){const u=h.skeleton;r.get(u)!==l&&(u.update(),r.set(u,l))}return d}function a(){r=new WeakMap}function o(h){const l=h.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:a}}class Go extends Tt{constructor(e,t,i,r,s,a,o,h,l,c=cn){if(c!==cn&&c!==gn)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&c===cn&&(i=Gi),i===void 0&&c===gn&&(i=mn),super(null,r,s,a,o,h,c,i,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Yt,this.minFilter=h!==void 0?h:Yt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const Vo=new Tt,Ga=new Go(1,1),Xo=new Io,qo=new sh,Yo=new Bo,Va=[],Xa=[],qa=new Float32Array(16),Ya=new Float32Array(9),$a=new Float32Array(4);function Mn(n,e,t){const i=n[0];if(i<=0||i>0)return n;const r=e*t;let s=Va[r];if(s===void 0&&(s=new Float32Array(r),Va[r]=s),e!==0){i.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(s,o)}return s}function ft(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function pt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Ss(n,e){let t=Xa[e];t===void 0&&(t=new Int32Array(e),Xa[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Su(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function yu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ft(t,e))return;n.uniform2fv(this.addr,e),pt(t,e)}}function Mu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(ft(t,e))return;n.uniform3fv(this.addr,e),pt(t,e)}}function bu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ft(t,e))return;n.uniform4fv(this.addr,e),pt(t,e)}}function Tu(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(ft(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),pt(t,e)}else{if(ft(t,i))return;$a.set(i),n.uniformMatrix2fv(this.addr,!1,$a),pt(t,i)}}function Eu(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(ft(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),pt(t,e)}else{if(ft(t,i))return;Ya.set(i),n.uniformMatrix3fv(this.addr,!1,Ya),pt(t,i)}}function wu(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(ft(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),pt(t,e)}else{if(ft(t,i))return;qa.set(i),n.uniformMatrix4fv(this.addr,!1,qa),pt(t,i)}}function Au(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function xu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ft(t,e))return;n.uniform2iv(this.addr,e),pt(t,e)}}function Ru(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ft(t,e))return;n.uniform3iv(this.addr,e),pt(t,e)}}function Pu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ft(t,e))return;n.uniform4iv(this.addr,e),pt(t,e)}}function Cu(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Lu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ft(t,e))return;n.uniform2uiv(this.addr,e),pt(t,e)}}function Iu(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ft(t,e))return;n.uniform3uiv(this.addr,e),pt(t,e)}}function Du(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ft(t,e))return;n.uniform4uiv(this.addr,e),pt(t,e)}}function ku(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(Ga.compareFunction=Po,s=Ga):s=Vo,t.setTexture2D(e||s,r)}function Uu(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(e||qo,r)}function Nu(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTextureCube(e||Yo,r)}function Fu(n,e,t){const i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(e||Xo,r)}function Ou(n){switch(n){case 5126:return Su;case 35664:return yu;case 35665:return Mu;case 35666:return bu;case 35674:return Tu;case 35675:return Eu;case 35676:return wu;case 5124:case 35670:return Au;case 35667:case 35671:return xu;case 35668:case 35672:return Ru;case 35669:case 35673:return Pu;case 5125:return Cu;case 36294:return Lu;case 36295:return Iu;case 36296:return Du;case 35678:case 36198:case 36298:case 36306:case 35682:return ku;case 35679:case 36299:case 36307:return Uu;case 35680:case 36300:case 36308:case 36293:return Nu;case 36289:case 36303:case 36311:case 36292:return Fu}}function Bu(n,e){n.uniform1fv(this.addr,e)}function zu(n,e){const t=Mn(e,this.size,2);n.uniform2fv(this.addr,t)}function Hu(n,e){const t=Mn(e,this.size,3);n.uniform3fv(this.addr,t)}function Wu(n,e){const t=Mn(e,this.size,4);n.uniform4fv(this.addr,t)}function Gu(n,e){const t=Mn(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Vu(n,e){const t=Mn(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Xu(n,e){const t=Mn(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function qu(n,e){n.uniform1iv(this.addr,e)}function Yu(n,e){n.uniform2iv(this.addr,e)}function $u(n,e){n.uniform3iv(this.addr,e)}function Ku(n,e){n.uniform4iv(this.addr,e)}function Zu(n,e){n.uniform1uiv(this.addr,e)}function ju(n,e){n.uniform2uiv(this.addr,e)}function Ju(n,e){n.uniform3uiv(this.addr,e)}function Qu(n,e){n.uniform4uiv(this.addr,e)}function ef(n,e,t){const i=this.cache,r=e.length,s=Ss(t,r);ft(i,s)||(n.uniform1iv(this.addr,s),pt(i,s));for(let a=0;a!==r;++a)t.setTexture2D(e[a]||Vo,s[a])}function tf(n,e,t){const i=this.cache,r=e.length,s=Ss(t,r);ft(i,s)||(n.uniform1iv(this.addr,s),pt(i,s));for(let a=0;a!==r;++a)t.setTexture3D(e[a]||qo,s[a])}function nf(n,e,t){const i=this.cache,r=e.length,s=Ss(t,r);ft(i,s)||(n.uniform1iv(this.addr,s),pt(i,s));for(let a=0;a!==r;++a)t.setTextureCube(e[a]||Yo,s[a])}function sf(n,e,t){const i=this.cache,r=e.length,s=Ss(t,r);ft(i,s)||(n.uniform1iv(this.addr,s),pt(i,s));for(let a=0;a!==r;++a)t.setTexture2DArray(e[a]||Xo,s[a])}function rf(n){switch(n){case 5126:return Bu;case 35664:return zu;case 35665:return Hu;case 35666:return Wu;case 35674:return Gu;case 35675:return Vu;case 35676:return Xu;case 5124:case 35670:return qu;case 35667:case 35671:return Yu;case 35668:case 35672:return $u;case 35669:case 35673:return Ku;case 5125:return Zu;case 36294:return ju;case 36295:return Ju;case 36296:return Qu;case 35678:case 36198:case 36298:case 36306:case 35682:return ef;case 35679:case 36299:case 36307:return tf;case 35680:case 36300:case 36308:case 36293:return nf;case 36289:case 36303:case 36311:case 36292:return sf}}class af{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Ou(t.type)}}class of{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=rf(t.type)}}class lf{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(e,t[o.id],i)}}}const Ks=/(\w+)(\])?(\[|\.)?/g;function Ka(n,e){n.seq.push(e),n.map[e.id]=e}function hf(n,e,t){const i=n.name,r=i.length;for(Ks.lastIndex=0;;){const s=Ks.exec(i),a=Ks.lastIndex;let o=s[1];const h=s[2]==="]",l=s[3];if(h&&(o=o|0),l===void 0||l==="["&&a+2===r){Ka(t,l===void 0?new af(o,n,e):new of(o,n,e));break}else{let d=t.map[o];d===void 0&&(d=new lf(o),Ka(t,d)),t=d}}}class fs{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const s=e.getActiveUniform(t,r),a=e.getUniformLocation(t,s.name);hf(s,a,this)}}setValue(e,t,i,r){const s=this.map[t];s!==void 0&&s.setValue(e,i,r)}setOptional(e,t,i){const r=t[i];r!==void 0&&this.setValue(e,i,r)}static upload(e,t,i,r){for(let s=0,a=t.length;s!==a;++s){const o=t[s],h=i[o.id];h.needsUpdate!==!1&&o.setValue(e,h.value,r)}}static seqWithValue(e,t){const i=[];for(let r=0,s=e.length;r!==s;++r){const a=e[r];a.id in t&&i.push(a)}return i}}function Za(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const cf=37297;let df=0;function uf(n,e){const t=n.split(`
`),i=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=r;a<s;a++){const o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}const ja=new Ne;function ff(n){Xe._getMatrix(ja,Xe.workingColorSpace,n);const e=`mat3( ${ja.elements.map(t=>t.toFixed(4))} )`;switch(Xe.getTransfer(n)){case _s:return[e,"LinearTransferOETF"];case et:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Ja(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),r=n.getShaderInfoLog(e).trim();if(i&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const a=parseInt(s[1]);return t.toUpperCase()+`

`+r+`

`+uf(n.getShaderSource(e),a)}else return r}function pf(n,e){const t=ff(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function mf(n,e){let t;switch(e){case Cl:t="Linear";break;case Ll:t="Reinhard";break;case Il:t="Cineon";break;case Dl:t="ACESFilmic";break;case Ul:t="AgX";break;case Nl:t="Neutral";break;case kl:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const os=new z;function gf(){Xe.getLuminanceCoefficients(os);const n=os.x.toFixed(4),e=os.y.toFixed(4),t=os.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function _f(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ln).join(`
`)}function vf(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Sf(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=n.getActiveAttrib(e,r),a=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function Ln(n){return n!==""}function Qa(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function eo(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const yf=/^[ \t]*#include +<([\w\d./]+)>/gm;function zr(n){return n.replace(yf,bf)}const Mf=new Map;function bf(n,e){let t=Oe[e];if(t===void 0){const i=Mf.get(e);if(i!==void 0)t=Oe[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return zr(t)}const Tf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function to(n){return n.replace(Tf,Ef)}function Ef(n,e,t,i){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function io(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}function wf(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===go?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===hl?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===oi&&(e="SHADOWMAP_TYPE_VSM"),e}function Af(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case fn:case pn:e="ENVMAP_TYPE_CUBE";break;case gs:e="ENVMAP_TYPE_CUBE_UV";break}return e}function xf(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case pn:e="ENVMAP_MODE_REFRACTION";break}return e}function Rf(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case _o:e="ENVMAP_BLENDING_MULTIPLY";break;case Rl:e="ENVMAP_BLENDING_MIX";break;case Pl:e="ENVMAP_BLENDING_ADD";break}return e}function Pf(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Cf(n,e,t,i){const r=n.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const h=wf(t),l=Af(t),c=xf(t),d=Rf(t),u=Pf(t),f=_f(t),g=vf(s),v=r.createProgram();let m,p,M=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ln).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ln).join(`
`),p.length>0&&(p+=`
`)):(m=[io(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+h:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ln).join(`
`),p=[io(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+h:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ei?"#define TONE_MAPPING":"",t.toneMapping!==Ei?Oe.tonemapping_pars_fragment:"",t.toneMapping!==Ei?mf("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Oe.colorspace_pars_fragment,pf("linearToOutputTexel",t.outputColorSpace),gf(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ln).join(`
`)),a=zr(a),a=Qa(a,t),a=eo(a,t),o=zr(o),o=Qa(o,t),o=eo(o,t),a=to(a),o=to(o),t.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===ma?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ma?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const A=M+m+a,E=M+p+o,O=Za(r,r.VERTEX_SHADER,A),C=Za(r,r.FRAGMENT_SHADER,E);r.attachShader(v,O),r.attachShader(v,C),t.index0AttributeName!==void 0?r.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(v,0,"position"),r.linkProgram(v);function R(P){if(n.debug.checkShaderErrors){const G=r.getProgramInfoLog(v).trim(),H=r.getShaderInfoLog(O).trim(),$=r.getShaderInfoLog(C).trim();let j=!0,q=!0;if(r.getProgramParameter(v,r.LINK_STATUS)===!1)if(j=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,v,O,C);else{const Q=Ja(r,O,"vertex"),x=Ja(r,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(v,r.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+G+`
`+Q+`
`+x)}else G!==""?console.warn("THREE.WebGLProgram: Program Info Log:",G):(H===""||$==="")&&(q=!1);q&&(P.diagnostics={runnable:j,programLog:G,vertexShader:{log:H,prefix:m},fragmentShader:{log:$,prefix:p}})}r.deleteShader(O),r.deleteShader(C),U=new fs(r,v),T=Sf(r,v)}let U;this.getUniforms=function(){return U===void 0&&R(this),U};let T;this.getAttributes=function(){return T===void 0&&R(this),T};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=r.getProgramParameter(v,cf)),b},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=df++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=O,this.fragmentShader=C,this}let Lf=0;class If{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,i=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new Df(e),t.set(e,i)),i}}class Df{constructor(e){this.id=Lf++,this.code=e,this.usedTimes=0}}function kf(n,e,t,i,r,s,a){const o=new jr,h=new If,l=new Set,c=[],d=r.logarithmicDepthBuffer,u=r.vertexTextures;let f=r.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(T){return l.add(T),T===0?"uv":`uv${T}`}function m(T,b,P,G,H){const $=G.fog,j=H.geometry,q=T.isMeshStandardMaterial?G.environment:null,Q=(T.isMeshStandardMaterial?t:e).get(T.envMap||q),x=Q&&Q.mapping===gs?Q.image.height:null,Y=g[T.type];T.precision!==null&&(f=r.getMaxPrecision(T.precision),f!==T.precision&&console.warn("THREE.WebGLProgram.getParameters:",T.precision,"not supported, using",f,"instead."));const J=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,ne=J!==void 0?J.length:0;let Te=0;j.morphAttributes.position!==void 0&&(Te=1),j.morphAttributes.normal!==void 0&&(Te=2),j.morphAttributes.color!==void 0&&(Te=3);let Be,V,ee,fe;if(Y){const je=Kt[Y];Be=je.vertexShader,V=je.fragmentShader}else Be=T.vertexShader,V=T.fragmentShader,h.update(T),ee=h.getVertexShaderID(T),fe=h.getFragmentShaderID(T);const ae=n.getRenderTarget(),Ee=n.state.buffers.depth.getReversed(),Pe=H.isInstancedMesh===!0,De=H.isBatchedMesh===!0,ot=!!T.map,Ge=!!T.matcap,ht=!!Q,k=!!T.aoMap,kt=!!T.lightMap,ze=!!T.bumpMap,He=!!T.normalMap,Ae=!!T.displacementMap,st=!!T.emissiveMap,we=!!T.metalnessMap,w=!!T.roughnessMap,S=T.anisotropy>0,N=T.clearcoat>0,K=T.dispersion>0,te=T.iridescence>0,X=T.sheen>0,Me=T.transmission>0,he=S&&!!T.anisotropyMap,pe=N&&!!T.clearcoatMap,Ve=N&&!!T.clearcoatNormalMap,se=N&&!!T.clearcoatRoughnessMap,me=te&&!!T.iridescenceMap,Re=te&&!!T.iridescenceThicknessMap,Ce=X&&!!T.sheenColorMap,ge=X&&!!T.sheenRoughnessMap,We=!!T.specularMap,Fe=!!T.specularColorMap,it=!!T.specularIntensityMap,L=Me&&!!T.transmissionMap,le=Me&&!!T.thicknessMap,W=!!T.gradientMap,Z=!!T.alphaMap,ue=T.alphaTest>0,ce=!!T.alphaHash,ke=!!T.extensions;let lt=Ei;T.toneMapped&&(ae===null||ae.isXRRenderTarget===!0)&&(lt=n.toneMapping);const _t={shaderID:Y,shaderType:T.type,shaderName:T.name,vertexShader:Be,fragmentShader:V,defines:T.defines,customVertexShaderID:ee,customFragmentShaderID:fe,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:f,batching:De,batchingColor:De&&H._colorsTexture!==null,instancing:Pe,instancingColor:Pe&&H.instanceColor!==null,instancingMorph:Pe&&H.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:ae===null?n.outputColorSpace:ae.isXRRenderTarget===!0?ae.texture.colorSpace:Sn,alphaToCoverage:!!T.alphaToCoverage,map:ot,matcap:Ge,envMap:ht,envMapMode:ht&&Q.mapping,envMapCubeUVHeight:x,aoMap:k,lightMap:kt,bumpMap:ze,normalMap:He,displacementMap:u&&Ae,emissiveMap:st,normalMapObjectSpace:He&&T.normalMapType===Hl,normalMapTangentSpace:He&&T.normalMapType===zl,metalnessMap:we,roughnessMap:w,anisotropy:S,anisotropyMap:he,clearcoat:N,clearcoatMap:pe,clearcoatNormalMap:Ve,clearcoatRoughnessMap:se,dispersion:K,iridescence:te,iridescenceMap:me,iridescenceThicknessMap:Re,sheen:X,sheenColorMap:Ce,sheenRoughnessMap:ge,specularMap:We,specularColorMap:Fe,specularIntensityMap:it,transmission:Me,transmissionMap:L,thicknessMap:le,gradientMap:W,opaque:T.transparent===!1&&T.blending===Hi&&T.alphaToCoverage===!1,alphaMap:Z,alphaTest:ue,alphaHash:ce,combine:T.combine,mapUv:ot&&v(T.map.channel),aoMapUv:k&&v(T.aoMap.channel),lightMapUv:kt&&v(T.lightMap.channel),bumpMapUv:ze&&v(T.bumpMap.channel),normalMapUv:He&&v(T.normalMap.channel),displacementMapUv:Ae&&v(T.displacementMap.channel),emissiveMapUv:st&&v(T.emissiveMap.channel),metalnessMapUv:we&&v(T.metalnessMap.channel),roughnessMapUv:w&&v(T.roughnessMap.channel),anisotropyMapUv:he&&v(T.anisotropyMap.channel),clearcoatMapUv:pe&&v(T.clearcoatMap.channel),clearcoatNormalMapUv:Ve&&v(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:se&&v(T.clearcoatRoughnessMap.channel),iridescenceMapUv:me&&v(T.iridescenceMap.channel),iridescenceThicknessMapUv:Re&&v(T.iridescenceThicknessMap.channel),sheenColorMapUv:Ce&&v(T.sheenColorMap.channel),sheenRoughnessMapUv:ge&&v(T.sheenRoughnessMap.channel),specularMapUv:We&&v(T.specularMap.channel),specularColorMapUv:Fe&&v(T.specularColorMap.channel),specularIntensityMapUv:it&&v(T.specularIntensityMap.channel),transmissionMapUv:L&&v(T.transmissionMap.channel),thicknessMapUv:le&&v(T.thicknessMap.channel),alphaMapUv:Z&&v(T.alphaMap.channel),vertexTangents:!!j.attributes.tangent&&(He||S),vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!j.attributes.uv&&(ot||Z),fog:!!$,useFog:T.fog===!0,fogExp2:!!$&&$.isFogExp2,flatShading:T.flatShading===!0,sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:Ee,skinning:H.isSkinnedMesh===!0,morphTargets:j.morphAttributes.position!==void 0,morphNormals:j.morphAttributes.normal!==void 0,morphColors:j.morphAttributes.color!==void 0,morphTargetsCount:ne,morphTextureStride:Te,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:T.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:lt,decodeVideoTexture:ot&&T.map.isVideoTexture===!0&&Xe.getTransfer(T.map.colorSpace)===et,decodeVideoTextureEmissive:st&&T.emissiveMap.isVideoTexture===!0&&Xe.getTransfer(T.emissiveMap.colorSpace)===et,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===li,flipSided:T.side===xt,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:ke&&T.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ke&&T.extensions.multiDraw===!0||De)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return _t.vertexUv1s=l.has(1),_t.vertexUv2s=l.has(2),_t.vertexUv3s=l.has(3),l.clear(),_t}function p(T){const b=[];if(T.shaderID?b.push(T.shaderID):(b.push(T.customVertexShaderID),b.push(T.customFragmentShaderID)),T.defines!==void 0)for(const P in T.defines)b.push(P),b.push(T.defines[P]);return T.isRawShaderMaterial===!1&&(M(b,T),A(b,T),b.push(n.outputColorSpace)),b.push(T.customProgramCacheKey),b.join()}function M(T,b){T.push(b.precision),T.push(b.outputColorSpace),T.push(b.envMapMode),T.push(b.envMapCubeUVHeight),T.push(b.mapUv),T.push(b.alphaMapUv),T.push(b.lightMapUv),T.push(b.aoMapUv),T.push(b.bumpMapUv),T.push(b.normalMapUv),T.push(b.displacementMapUv),T.push(b.emissiveMapUv),T.push(b.metalnessMapUv),T.push(b.roughnessMapUv),T.push(b.anisotropyMapUv),T.push(b.clearcoatMapUv),T.push(b.clearcoatNormalMapUv),T.push(b.clearcoatRoughnessMapUv),T.push(b.iridescenceMapUv),T.push(b.iridescenceThicknessMapUv),T.push(b.sheenColorMapUv),T.push(b.sheenRoughnessMapUv),T.push(b.specularMapUv),T.push(b.specularColorMapUv),T.push(b.specularIntensityMapUv),T.push(b.transmissionMapUv),T.push(b.thicknessMapUv),T.push(b.combine),T.push(b.fogExp2),T.push(b.sizeAttenuation),T.push(b.morphTargetsCount),T.push(b.morphAttributeCount),T.push(b.numDirLights),T.push(b.numPointLights),T.push(b.numSpotLights),T.push(b.numSpotLightMaps),T.push(b.numHemiLights),T.push(b.numRectAreaLights),T.push(b.numDirLightShadows),T.push(b.numPointLightShadows),T.push(b.numSpotLightShadows),T.push(b.numSpotLightShadowsWithMaps),T.push(b.numLightProbes),T.push(b.shadowMapType),T.push(b.toneMapping),T.push(b.numClippingPlanes),T.push(b.numClipIntersection),T.push(b.depthPacking)}function A(T,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),T.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reverseDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),T.push(o.mask)}function E(T){const b=g[T.type];let P;if(b){const G=Kt[b];P=gh.clone(G.uniforms)}else P=T.uniforms;return P}function O(T,b){let P;for(let G=0,H=c.length;G<H;G++){const $=c[G];if($.cacheKey===b){P=$,++P.usedTimes;break}}return P===void 0&&(P=new Cf(n,b,T,s),c.push(P)),P}function C(T){if(--T.usedTimes===0){const b=c.indexOf(T);c[b]=c[c.length-1],c.pop(),T.destroy()}}function R(T){h.remove(T)}function U(){h.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:E,acquireProgram:O,releaseProgram:C,releaseShaderCache:R,programs:c,dispose:U}}function Uf(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,h){n.get(a)[o]=h}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:r,dispose:s}}function Nf(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function no(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function so(){const n=[];let e=0;const t=[],i=[],r=[];function s(){e=0,t.length=0,i.length=0,r.length=0}function a(d,u,f,g,v,m){let p=n[e];return p===void 0?(p={id:d.id,object:d,geometry:u,material:f,groupOrder:g,renderOrder:d.renderOrder,z:v,group:m},n[e]=p):(p.id=d.id,p.object=d,p.geometry=u,p.material=f,p.groupOrder=g,p.renderOrder=d.renderOrder,p.z=v,p.group=m),e++,p}function o(d,u,f,g,v,m){const p=a(d,u,f,g,v,m);f.transmission>0?i.push(p):f.transparent===!0?r.push(p):t.push(p)}function h(d,u,f,g,v,m){const p=a(d,u,f,g,v,m);f.transmission>0?i.unshift(p):f.transparent===!0?r.unshift(p):t.unshift(p)}function l(d,u){t.length>1&&t.sort(d||Nf),i.length>1&&i.sort(u||no),r.length>1&&r.sort(u||no)}function c(){for(let d=e,u=n.length;d<u;d++){const f=n[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:i,transparent:r,init:s,push:o,unshift:h,finish:c,sort:l}}function Ff(){let n=new WeakMap;function e(i,r){const s=n.get(i);let a;return s===void 0?(a=new so,n.set(i,[a])):r>=s.length?(a=new so,s.push(a)):a=s[r],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function Of(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new z,color:new Je};break;case"SpotLight":t={position:new z,direction:new z,color:new Je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new Je,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new Je,groundColor:new Je};break;case"RectAreaLight":t={color:new Je,position:new z,halfWidth:new z,halfHeight:new z};break}return n[e.id]=t,t}}}function Bf(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let zf=0;function Hf(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Wf(n){const e=new Of,t=Bf(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new z);const r=new z,s=new dt,a=new dt;function o(l){let c=0,d=0,u=0;for(let T=0;T<9;T++)i.probe[T].set(0,0,0);let f=0,g=0,v=0,m=0,p=0,M=0,A=0,E=0,O=0,C=0,R=0;l.sort(Hf);for(let T=0,b=l.length;T<b;T++){const P=l[T],G=P.color,H=P.intensity,$=P.distance,j=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)c+=G.r*H,d+=G.g*H,u+=G.b*H;else if(P.isLightProbe){for(let q=0;q<9;q++)i.probe[q].addScaledVector(P.sh.coefficients[q],H);R++}else if(P.isDirectionalLight){const q=e.get(P);if(q.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Q=P.shadow,x=t.get(P);x.shadowIntensity=Q.intensity,x.shadowBias=Q.bias,x.shadowNormalBias=Q.normalBias,x.shadowRadius=Q.radius,x.shadowMapSize=Q.mapSize,i.directionalShadow[f]=x,i.directionalShadowMap[f]=j,i.directionalShadowMatrix[f]=P.shadow.matrix,M++}i.directional[f]=q,f++}else if(P.isSpotLight){const q=e.get(P);q.position.setFromMatrixPosition(P.matrixWorld),q.color.copy(G).multiplyScalar(H),q.distance=$,q.coneCos=Math.cos(P.angle),q.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),q.decay=P.decay,i.spot[v]=q;const Q=P.shadow;if(P.map&&(i.spotLightMap[O]=P.map,O++,Q.updateMatrices(P),P.castShadow&&C++),i.spotLightMatrix[v]=Q.matrix,P.castShadow){const x=t.get(P);x.shadowIntensity=Q.intensity,x.shadowBias=Q.bias,x.shadowNormalBias=Q.normalBias,x.shadowRadius=Q.radius,x.shadowMapSize=Q.mapSize,i.spotShadow[v]=x,i.spotShadowMap[v]=j,E++}v++}else if(P.isRectAreaLight){const q=e.get(P);q.color.copy(G).multiplyScalar(H),q.halfWidth.set(P.width*.5,0,0),q.halfHeight.set(0,P.height*.5,0),i.rectArea[m]=q,m++}else if(P.isPointLight){const q=e.get(P);if(q.color.copy(P.color).multiplyScalar(P.intensity),q.distance=P.distance,q.decay=P.decay,P.castShadow){const Q=P.shadow,x=t.get(P);x.shadowIntensity=Q.intensity,x.shadowBias=Q.bias,x.shadowNormalBias=Q.normalBias,x.shadowRadius=Q.radius,x.shadowMapSize=Q.mapSize,x.shadowCameraNear=Q.camera.near,x.shadowCameraFar=Q.camera.far,i.pointShadow[g]=x,i.pointShadowMap[g]=j,i.pointShadowMatrix[g]=P.shadow.matrix,A++}i.point[g]=q,g++}else if(P.isHemisphereLight){const q=e.get(P);q.skyColor.copy(P.color).multiplyScalar(H),q.groundColor.copy(P.groundColor).multiplyScalar(H),i.hemi[p]=q,p++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=oe.LTC_FLOAT_1,i.rectAreaLTC2=oe.LTC_FLOAT_2):(i.rectAreaLTC1=oe.LTC_HALF_1,i.rectAreaLTC2=oe.LTC_HALF_2)),i.ambient[0]=c,i.ambient[1]=d,i.ambient[2]=u;const U=i.hash;(U.directionalLength!==f||U.pointLength!==g||U.spotLength!==v||U.rectAreaLength!==m||U.hemiLength!==p||U.numDirectionalShadows!==M||U.numPointShadows!==A||U.numSpotShadows!==E||U.numSpotMaps!==O||U.numLightProbes!==R)&&(i.directional.length=f,i.spot.length=v,i.rectArea.length=m,i.point.length=g,i.hemi.length=p,i.directionalShadow.length=M,i.directionalShadowMap.length=M,i.pointShadow.length=A,i.pointShadowMap.length=A,i.spotShadow.length=E,i.spotShadowMap.length=E,i.directionalShadowMatrix.length=M,i.pointShadowMatrix.length=A,i.spotLightMatrix.length=E+O-C,i.spotLightMap.length=O,i.numSpotLightShadowsWithMaps=C,i.numLightProbes=R,U.directionalLength=f,U.pointLength=g,U.spotLength=v,U.rectAreaLength=m,U.hemiLength=p,U.numDirectionalShadows=M,U.numPointShadows=A,U.numSpotShadows=E,U.numSpotMaps=O,U.numLightProbes=R,i.version=zf++)}function h(l,c){let d=0,u=0,f=0,g=0,v=0;const m=c.matrixWorldInverse;for(let p=0,M=l.length;p<M;p++){const A=l[p];if(A.isDirectionalLight){const E=i.directional[d];E.direction.setFromMatrixPosition(A.matrixWorld),r.setFromMatrixPosition(A.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(m),d++}else if(A.isSpotLight){const E=i.spot[f];E.position.setFromMatrixPosition(A.matrixWorld),E.position.applyMatrix4(m),E.direction.setFromMatrixPosition(A.matrixWorld),r.setFromMatrixPosition(A.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(m),f++}else if(A.isRectAreaLight){const E=i.rectArea[g];E.position.setFromMatrixPosition(A.matrixWorld),E.position.applyMatrix4(m),a.identity(),s.copy(A.matrixWorld),s.premultiply(m),a.extractRotation(s),E.halfWidth.set(A.width*.5,0,0),E.halfHeight.set(0,A.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),g++}else if(A.isPointLight){const E=i.point[u];E.position.setFromMatrixPosition(A.matrixWorld),E.position.applyMatrix4(m),u++}else if(A.isHemisphereLight){const E=i.hemi[v];E.direction.setFromMatrixPosition(A.matrixWorld),E.direction.transformDirection(m),v++}}}return{setup:o,setupView:h,state:i}}function ro(n){const e=new Wf(n),t=[],i=[];function r(c){l.camera=c,t.length=0,i.length=0}function s(c){t.push(c)}function a(c){i.push(c)}function o(){e.setup(t)}function h(c){e.setupView(t,c)}const l={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:r,state:l,setupLights:o,setupLightsView:h,pushLight:s,pushShadow:a}}function Gf(n){let e=new WeakMap;function t(r,s=0){const a=e.get(r);let o;return a===void 0?(o=new ro(n),e.set(r,[o])):s>=a.length?(o=new ro(n),a.push(o)):o=a[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}class Vf extends vs{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Ol,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Xf extends vs{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const qf=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Yf=`uniform sampler2D shadow_pass;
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
}`;function $f(n,e,t){let i=new zo;const r=new Qe,s=new Qe,a=new ct,o=new Vf({depthPacking:Bl}),h=new Xf,l={},c=t.maxTextureSize,d={[wi]:xt,[xt]:wi,[li]:li},u=new Ai({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Qe},radius:{value:4}},vertexShader:qf,fragmentShader:Yf}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const g=new Xi;g.setAttribute("position",new jt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new gt(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=go;let p=this.type;this.render=function(C,R,U){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||C.length===0)return;const T=n.getRenderTarget(),b=n.getActiveCubeFace(),P=n.getActiveMipmapLevel(),G=n.state;G.setBlending(Ti),G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);const H=p!==oi&&this.type===oi,$=p===oi&&this.type!==oi;for(let j=0,q=C.length;j<q;j++){const Q=C[j],x=Q.shadow;if(x===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(x.autoUpdate===!1&&x.needsUpdate===!1)continue;r.copy(x.mapSize);const Y=x.getFrameExtents();if(r.multiply(Y),s.copy(x.mapSize),(r.x>c||r.y>c)&&(r.x>c&&(s.x=Math.floor(c/Y.x),r.x=s.x*Y.x,x.mapSize.x=s.x),r.y>c&&(s.y=Math.floor(c/Y.y),r.y=s.y*Y.y,x.mapSize.y=s.y)),x.map===null||H===!0||$===!0){const ne=this.type!==oi?{minFilter:Yt,magFilter:Yt}:{};x.map!==null&&x.map.dispose(),x.map=new Vi(r.x,r.y,ne),x.map.texture.name=Q.name+".shadowMap",x.camera.updateProjectionMatrix()}n.setRenderTarget(x.map),n.clear();const J=x.getViewportCount();for(let ne=0;ne<J;ne++){const Te=x.getViewport(ne);a.set(s.x*Te.x,s.y*Te.y,s.x*Te.z,s.y*Te.w),G.viewport(a),x.updateMatrices(Q,ne),i=x.getFrustum(),E(R,U,x.camera,Q,this.type)}x.isPointLightShadow!==!0&&this.type===oi&&M(x,U),x.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(T,b,P)};function M(C,R){const U=e.update(v);u.defines.VSM_SAMPLES!==C.blurSamples&&(u.defines.VSM_SAMPLES=C.blurSamples,f.defines.VSM_SAMPLES=C.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new Vi(r.x,r.y)),u.uniforms.shadow_pass.value=C.map.texture,u.uniforms.resolution.value=C.mapSize,u.uniforms.radius.value=C.radius,n.setRenderTarget(C.mapPass),n.clear(),n.renderBufferDirect(R,null,U,u,v,null),f.uniforms.shadow_pass.value=C.mapPass.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,n.setRenderTarget(C.map),n.clear(),n.renderBufferDirect(R,null,U,f,v,null)}function A(C,R,U,T){let b=null;const P=U.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(P!==void 0)b=P;else if(b=U.isPointLight===!0?h:o,n.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){const G=b.uuid,H=R.uuid;let $=l[G];$===void 0&&($={},l[G]=$);let j=$[H];j===void 0&&(j=b.clone(),$[H]=j,R.addEventListener("dispose",O)),b=j}if(b.visible=R.visible,b.wireframe=R.wireframe,T===oi?b.side=R.shadowSide!==null?R.shadowSide:R.side:b.side=R.shadowSide!==null?R.shadowSide:d[R.side],b.alphaMap=R.alphaMap,b.alphaTest=R.alphaTest,b.map=R.map,b.clipShadows=R.clipShadows,b.clippingPlanes=R.clippingPlanes,b.clipIntersection=R.clipIntersection,b.displacementMap=R.displacementMap,b.displacementScale=R.displacementScale,b.displacementBias=R.displacementBias,b.wireframeLinewidth=R.wireframeLinewidth,b.linewidth=R.linewidth,U.isPointLight===!0&&b.isMeshDistanceMaterial===!0){const G=n.properties.get(b);G.light=U}return b}function E(C,R,U,T,b){if(C.visible===!1)return;if(C.layers.test(R.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&b===oi)&&(!C.frustumCulled||i.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(U.matrixWorldInverse,C.matrixWorld);const H=e.update(C),$=C.material;if(Array.isArray($)){const j=H.groups;for(let q=0,Q=j.length;q<Q;q++){const x=j[q],Y=$[x.materialIndex];if(Y&&Y.visible){const J=A(C,Y,T,b);C.onBeforeShadow(n,C,R,U,H,J,x),n.renderBufferDirect(U,null,H,J,C,x),C.onAfterShadow(n,C,R,U,H,J,x)}}}else if($.visible){const j=A(C,$,T,b);C.onBeforeShadow(n,C,R,U,H,j,null),n.renderBufferDirect(U,null,H,j,C,null),C.onAfterShadow(n,C,R,U,H,j,null)}}const G=C.children;for(let H=0,$=G.length;H<$;H++)E(G[H],R,U,T,b)}function O(C){C.target.removeEventListener("dispose",O);for(const U in l){const T=l[U],b=C.target.uuid;b in T&&(T[b].dispose(),delete T[b])}}}const Kf={[nr]:sr,[rr]:lr,[ar]:hr,[un]:or,[sr]:nr,[lr]:rr,[hr]:ar,[or]:un};function Zf(n,e){function t(){let L=!1;const le=new ct;let W=null;const Z=new ct(0,0,0,0);return{setMask:function(ue){W!==ue&&!L&&(n.colorMask(ue,ue,ue,ue),W=ue)},setLocked:function(ue){L=ue},setClear:function(ue,ce,ke,lt,_t){_t===!0&&(ue*=lt,ce*=lt,ke*=lt),le.set(ue,ce,ke,lt),Z.equals(le)===!1&&(n.clearColor(ue,ce,ke,lt),Z.copy(le))},reset:function(){L=!1,W=null,Z.set(-1,0,0,0)}}}function i(){let L=!1,le=!1,W=null,Z=null,ue=null;return{setReversed:function(ce){if(le!==ce){const ke=e.get("EXT_clip_control");le?ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.ZERO_TO_ONE_EXT):ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.NEGATIVE_ONE_TO_ONE_EXT);const lt=ue;ue=null,this.setClear(lt)}le=ce},getReversed:function(){return le},setTest:function(ce){ce?ae(n.DEPTH_TEST):Ee(n.DEPTH_TEST)},setMask:function(ce){W!==ce&&!L&&(n.depthMask(ce),W=ce)},setFunc:function(ce){if(le&&(ce=Kf[ce]),Z!==ce){switch(ce){case nr:n.depthFunc(n.NEVER);break;case sr:n.depthFunc(n.ALWAYS);break;case rr:n.depthFunc(n.LESS);break;case un:n.depthFunc(n.LEQUAL);break;case ar:n.depthFunc(n.EQUAL);break;case or:n.depthFunc(n.GEQUAL);break;case lr:n.depthFunc(n.GREATER);break;case hr:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Z=ce}},setLocked:function(ce){L=ce},setClear:function(ce){ue!==ce&&(le&&(ce=1-ce),n.clearDepth(ce),ue=ce)},reset:function(){L=!1,W=null,Z=null,ue=null,le=!1}}}function r(){let L=!1,le=null,W=null,Z=null,ue=null,ce=null,ke=null,lt=null,_t=null;return{setTest:function(je){L||(je?ae(n.STENCIL_TEST):Ee(n.STENCIL_TEST))},setMask:function(je){le!==je&&!L&&(n.stencilMask(je),le=je)},setFunc:function(je,Bt,ei){(W!==je||Z!==Bt||ue!==ei)&&(n.stencilFunc(je,Bt,ei),W=je,Z=Bt,ue=ei)},setOp:function(je,Bt,ei){(ce!==je||ke!==Bt||lt!==ei)&&(n.stencilOp(je,Bt,ei),ce=je,ke=Bt,lt=ei)},setLocked:function(je){L=je},setClear:function(je){_t!==je&&(n.clearStencil(je),_t=je)},reset:function(){L=!1,le=null,W=null,Z=null,ue=null,ce=null,ke=null,lt=null,_t=null}}}const s=new t,a=new i,o=new r,h=new WeakMap,l=new WeakMap;let c={},d={},u=new WeakMap,f=[],g=null,v=!1,m=null,p=null,M=null,A=null,E=null,O=null,C=null,R=new Je(0,0,0),U=0,T=!1,b=null,P=null,G=null,H=null,$=null;const j=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let q=!1,Q=0;const x=n.getParameter(n.VERSION);x.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(x)[1]),q=Q>=1):x.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(x)[1]),q=Q>=2);let Y=null,J={};const ne=n.getParameter(n.SCISSOR_BOX),Te=n.getParameter(n.VIEWPORT),Be=new ct().fromArray(ne),V=new ct().fromArray(Te);function ee(L,le,W,Z){const ue=new Uint8Array(4),ce=n.createTexture();n.bindTexture(L,ce),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ke=0;ke<W;ke++)L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY?n.texImage3D(le,0,n.RGBA,1,1,Z,0,n.RGBA,n.UNSIGNED_BYTE,ue):n.texImage2D(le+ke,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ue);return ce}const fe={};fe[n.TEXTURE_2D]=ee(n.TEXTURE_2D,n.TEXTURE_2D,1),fe[n.TEXTURE_CUBE_MAP]=ee(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),fe[n.TEXTURE_2D_ARRAY]=ee(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),fe[n.TEXTURE_3D]=ee(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ae(n.DEPTH_TEST),a.setFunc(un),ze(!1),He(ha),ae(n.CULL_FACE),k(Ti);function ae(L){c[L]!==!0&&(n.enable(L),c[L]=!0)}function Ee(L){c[L]!==!1&&(n.disable(L),c[L]=!1)}function Pe(L,le){return d[L]!==le?(n.bindFramebuffer(L,le),d[L]=le,L===n.DRAW_FRAMEBUFFER&&(d[n.FRAMEBUFFER]=le),L===n.FRAMEBUFFER&&(d[n.DRAW_FRAMEBUFFER]=le),!0):!1}function De(L,le){let W=f,Z=!1;if(L){W=u.get(le),W===void 0&&(W=[],u.set(le,W));const ue=L.textures;if(W.length!==ue.length||W[0]!==n.COLOR_ATTACHMENT0){for(let ce=0,ke=ue.length;ce<ke;ce++)W[ce]=n.COLOR_ATTACHMENT0+ce;W.length=ue.length,Z=!0}}else W[0]!==n.BACK&&(W[0]=n.BACK,Z=!0);Z&&n.drawBuffers(W)}function ot(L){return g!==L?(n.useProgram(L),g=L,!0):!1}const Ge={[Ni]:n.FUNC_ADD,[dl]:n.FUNC_SUBTRACT,[ul]:n.FUNC_REVERSE_SUBTRACT};Ge[fl]=n.MIN,Ge[pl]=n.MAX;const ht={[ml]:n.ZERO,[gl]:n.ONE,[_l]:n.SRC_COLOR,[tr]:n.SRC_ALPHA,[Tl]:n.SRC_ALPHA_SATURATE,[Ml]:n.DST_COLOR,[Sl]:n.DST_ALPHA,[vl]:n.ONE_MINUS_SRC_COLOR,[ir]:n.ONE_MINUS_SRC_ALPHA,[bl]:n.ONE_MINUS_DST_COLOR,[yl]:n.ONE_MINUS_DST_ALPHA,[El]:n.CONSTANT_COLOR,[wl]:n.ONE_MINUS_CONSTANT_COLOR,[Al]:n.CONSTANT_ALPHA,[xl]:n.ONE_MINUS_CONSTANT_ALPHA};function k(L,le,W,Z,ue,ce,ke,lt,_t,je){if(L===Ti){v===!0&&(Ee(n.BLEND),v=!1);return}if(v===!1&&(ae(n.BLEND),v=!0),L!==cl){if(L!==m||je!==T){if((p!==Ni||E!==Ni)&&(n.blendEquation(n.FUNC_ADD),p=Ni,E=Ni),je)switch(L){case Hi:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ca:n.blendFunc(n.ONE,n.ONE);break;case da:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case ua:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case Hi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ca:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case da:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case ua:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}M=null,A=null,O=null,C=null,R.set(0,0,0),U=0,m=L,T=je}return}ue=ue||le,ce=ce||W,ke=ke||Z,(le!==p||ue!==E)&&(n.blendEquationSeparate(Ge[le],Ge[ue]),p=le,E=ue),(W!==M||Z!==A||ce!==O||ke!==C)&&(n.blendFuncSeparate(ht[W],ht[Z],ht[ce],ht[ke]),M=W,A=Z,O=ce,C=ke),(lt.equals(R)===!1||_t!==U)&&(n.blendColor(lt.r,lt.g,lt.b,_t),R.copy(lt),U=_t),m=L,T=!1}function kt(L,le){L.side===li?Ee(n.CULL_FACE):ae(n.CULL_FACE);let W=L.side===xt;le&&(W=!W),ze(W),L.blending===Hi&&L.transparent===!1?k(Ti):k(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),s.setMask(L.colorWrite);const Z=L.stencilWrite;o.setTest(Z),Z&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),st(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?ae(n.SAMPLE_ALPHA_TO_COVERAGE):Ee(n.SAMPLE_ALPHA_TO_COVERAGE)}function ze(L){b!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),b=L)}function He(L){L!==ol?(ae(n.CULL_FACE),L!==P&&(L===ha?n.cullFace(n.BACK):L===ll?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Ee(n.CULL_FACE),P=L}function Ae(L){L!==G&&(q&&n.lineWidth(L),G=L)}function st(L,le,W){L?(ae(n.POLYGON_OFFSET_FILL),(H!==le||$!==W)&&(n.polygonOffset(le,W),H=le,$=W)):Ee(n.POLYGON_OFFSET_FILL)}function we(L){L?ae(n.SCISSOR_TEST):Ee(n.SCISSOR_TEST)}function w(L){L===void 0&&(L=n.TEXTURE0+j-1),Y!==L&&(n.activeTexture(L),Y=L)}function S(L,le,W){W===void 0&&(Y===null?W=n.TEXTURE0+j-1:W=Y);let Z=J[W];Z===void 0&&(Z={type:void 0,texture:void 0},J[W]=Z),(Z.type!==L||Z.texture!==le)&&(Y!==W&&(n.activeTexture(W),Y=W),n.bindTexture(L,le||fe[L]),Z.type=L,Z.texture=le)}function N(){const L=J[Y];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function K(){try{n.compressedTexImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function te(){try{n.compressedTexImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function X(){try{n.texSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Me(){try{n.texSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function he(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function pe(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ve(){try{n.texStorage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function se(){try{n.texStorage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function me(){try{n.texImage2D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Re(){try{n.texImage3D.apply(n,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ce(L){Be.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),Be.copy(L))}function ge(L){V.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),V.copy(L))}function We(L,le){let W=l.get(le);W===void 0&&(W=new WeakMap,l.set(le,W));let Z=W.get(L);Z===void 0&&(Z=n.getUniformBlockIndex(le,L.name),W.set(L,Z))}function Fe(L,le){const Z=l.get(le).get(L);h.get(le)!==Z&&(n.uniformBlockBinding(le,Z,L.__bindingPointIndex),h.set(le,Z))}function it(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),c={},Y=null,J={},d={},u=new WeakMap,f=[],g=null,v=!1,m=null,p=null,M=null,A=null,E=null,O=null,C=null,R=new Je(0,0,0),U=0,T=!1,b=null,P=null,G=null,H=null,$=null,Be.set(0,0,n.canvas.width,n.canvas.height),V.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:ae,disable:Ee,bindFramebuffer:Pe,drawBuffers:De,useProgram:ot,setBlending:k,setMaterial:kt,setFlipSided:ze,setCullFace:He,setLineWidth:Ae,setPolygonOffset:st,setScissorTest:we,activeTexture:w,bindTexture:S,unbindTexture:N,compressedTexImage2D:K,compressedTexImage3D:te,texImage2D:me,texImage3D:Re,updateUBOMapping:We,uniformBlockBinding:Fe,texStorage2D:Ve,texStorage3D:se,texSubImage2D:X,texSubImage3D:Me,compressedTexSubImage2D:he,compressedTexSubImage3D:pe,scissor:Ce,viewport:ge,reset:it}}function ao(n,e,t,i){const r=jf(i);switch(t){case bo:return n*e;case Eo:return n*e;case wo:return n*e*2;case Ao:return n*e/r.components*r.byteLength;case Yr:return n*e/r.components*r.byteLength;case xo:return n*e*2/r.components*r.byteLength;case $r:return n*e*2/r.components*r.byteLength;case To:return n*e*3/r.components*r.byteLength;case qt:return n*e*4/r.components*r.byteLength;case Kr:return n*e*4/r.components*r.byteLength;case ls:case hs:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case cs:case ds:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case pr:case gr:return Math.max(n,16)*Math.max(e,8)/4;case fr:case mr:return Math.max(n,8)*Math.max(e,8)/2;case _r:case vr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Sr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case yr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Mr:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case br:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Tr:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Er:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case wr:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ar:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case xr:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Rr:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Pr:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Cr:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Lr:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Ir:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Dr:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case us:case kr:case Ur:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Ro:case Nr:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Fr:case Or:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function jf(n){switch(n){case ui:case So:return{byteLength:1,components:1};case Dn:case yo:case kn:return{byteLength:2,components:1};case Xr:case qr:return{byteLength:2,components:4};case Gi:case Vr:case hi:return{byteLength:4,components:1};case Mo:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function Jf(n,e,t,i,r,s,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,h=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Qe,c=new WeakMap;let d;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(w,S){return f?new OffscreenCanvas(w,S):ms("canvas")}function v(w,S,N){let K=1;const te=we(w);if((te.width>N||te.height>N)&&(K=N/Math.max(te.width,te.height)),K<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const X=Math.floor(K*te.width),Me=Math.floor(K*te.height);d===void 0&&(d=g(X,Me));const he=S?g(X,Me):d;return he.width=X,he.height=Me,he.getContext("2d").drawImage(w,0,0,X,Me),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+X+"x"+Me+")."),he}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),w;return w}function m(w){return w.generateMipmaps}function p(w){n.generateMipmap(w)}function M(w){return w.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?n.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function A(w,S,N,K,te=!1){if(w!==null){if(n[w]!==void 0)return n[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let X=S;if(S===n.RED&&(N===n.FLOAT&&(X=n.R32F),N===n.HALF_FLOAT&&(X=n.R16F),N===n.UNSIGNED_BYTE&&(X=n.R8)),S===n.RED_INTEGER&&(N===n.UNSIGNED_BYTE&&(X=n.R8UI),N===n.UNSIGNED_SHORT&&(X=n.R16UI),N===n.UNSIGNED_INT&&(X=n.R32UI),N===n.BYTE&&(X=n.R8I),N===n.SHORT&&(X=n.R16I),N===n.INT&&(X=n.R32I)),S===n.RG&&(N===n.FLOAT&&(X=n.RG32F),N===n.HALF_FLOAT&&(X=n.RG16F),N===n.UNSIGNED_BYTE&&(X=n.RG8)),S===n.RG_INTEGER&&(N===n.UNSIGNED_BYTE&&(X=n.RG8UI),N===n.UNSIGNED_SHORT&&(X=n.RG16UI),N===n.UNSIGNED_INT&&(X=n.RG32UI),N===n.BYTE&&(X=n.RG8I),N===n.SHORT&&(X=n.RG16I),N===n.INT&&(X=n.RG32I)),S===n.RGB_INTEGER&&(N===n.UNSIGNED_BYTE&&(X=n.RGB8UI),N===n.UNSIGNED_SHORT&&(X=n.RGB16UI),N===n.UNSIGNED_INT&&(X=n.RGB32UI),N===n.BYTE&&(X=n.RGB8I),N===n.SHORT&&(X=n.RGB16I),N===n.INT&&(X=n.RGB32I)),S===n.RGBA_INTEGER&&(N===n.UNSIGNED_BYTE&&(X=n.RGBA8UI),N===n.UNSIGNED_SHORT&&(X=n.RGBA16UI),N===n.UNSIGNED_INT&&(X=n.RGBA32UI),N===n.BYTE&&(X=n.RGBA8I),N===n.SHORT&&(X=n.RGBA16I),N===n.INT&&(X=n.RGBA32I)),S===n.RGB&&N===n.UNSIGNED_INT_5_9_9_9_REV&&(X=n.RGB9_E5),S===n.RGBA){const Me=te?_s:Xe.getTransfer(K);N===n.FLOAT&&(X=n.RGBA32F),N===n.HALF_FLOAT&&(X=n.RGBA16F),N===n.UNSIGNED_BYTE&&(X=Me===et?n.SRGB8_ALPHA8:n.RGBA8),N===n.UNSIGNED_SHORT_4_4_4_4&&(X=n.RGBA4),N===n.UNSIGNED_SHORT_5_5_5_1&&(X=n.RGB5_A1)}return(X===n.R16F||X===n.R32F||X===n.RG16F||X===n.RG32F||X===n.RGBA16F||X===n.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function E(w,S){let N;return w?S===null||S===Gi||S===mn?N=n.DEPTH24_STENCIL8:S===hi?N=n.DEPTH32F_STENCIL8:S===Dn&&(N=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Gi||S===mn?N=n.DEPTH_COMPONENT24:S===hi?N=n.DEPTH_COMPONENT32F:S===Dn&&(N=n.DEPTH_COMPONENT16),N}function O(w,S){return m(w)===!0||w.isFramebufferTexture&&w.minFilter!==Yt&&w.minFilter!==Ft?Math.log2(Math.max(S.width,S.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?S.mipmaps.length:1}function C(w){const S=w.target;S.removeEventListener("dispose",C),U(S),S.isVideoTexture&&c.delete(S)}function R(w){const S=w.target;S.removeEventListener("dispose",R),b(S)}function U(w){const S=i.get(w);if(S.__webglInit===void 0)return;const N=w.source,K=u.get(N);if(K){const te=K[S.__cacheKey];te.usedTimes--,te.usedTimes===0&&T(w),Object.keys(K).length===0&&u.delete(N)}i.remove(w)}function T(w){const S=i.get(w);n.deleteTexture(S.__webglTexture);const N=w.source,K=u.get(N);delete K[S.__cacheKey],a.memory.textures--}function b(w){const S=i.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),i.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(S.__webglFramebuffer[K]))for(let te=0;te<S.__webglFramebuffer[K].length;te++)n.deleteFramebuffer(S.__webglFramebuffer[K][te]);else n.deleteFramebuffer(S.__webglFramebuffer[K]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[K])}else{if(Array.isArray(S.__webglFramebuffer))for(let K=0;K<S.__webglFramebuffer.length;K++)n.deleteFramebuffer(S.__webglFramebuffer[K]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let K=0;K<S.__webglColorRenderbuffer.length;K++)S.__webglColorRenderbuffer[K]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[K]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const N=w.textures;for(let K=0,te=N.length;K<te;K++){const X=i.get(N[K]);X.__webglTexture&&(n.deleteTexture(X.__webglTexture),a.memory.textures--),i.remove(N[K])}i.remove(w)}let P=0;function G(){P=0}function H(){const w=P;return w>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+r.maxTextures),P+=1,w}function $(w){const S=[];return S.push(w.wrapS),S.push(w.wrapT),S.push(w.wrapR||0),S.push(w.magFilter),S.push(w.minFilter),S.push(w.anisotropy),S.push(w.internalFormat),S.push(w.format),S.push(w.type),S.push(w.generateMipmaps),S.push(w.premultiplyAlpha),S.push(w.flipY),S.push(w.unpackAlignment),S.push(w.colorSpace),S.join()}function j(w,S){const N=i.get(w);if(w.isVideoTexture&&Ae(w),w.isRenderTargetTexture===!1&&w.version>0&&N.__version!==w.version){const K=w.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{V(N,w,S);return}}t.bindTexture(n.TEXTURE_2D,N.__webglTexture,n.TEXTURE0+S)}function q(w,S){const N=i.get(w);if(w.version>0&&N.__version!==w.version){V(N,w,S);return}t.bindTexture(n.TEXTURE_2D_ARRAY,N.__webglTexture,n.TEXTURE0+S)}function Q(w,S){const N=i.get(w);if(w.version>0&&N.__version!==w.version){V(N,w,S);return}t.bindTexture(n.TEXTURE_3D,N.__webglTexture,n.TEXTURE0+S)}function x(w,S){const N=i.get(w);if(w.version>0&&N.__version!==w.version){ee(N,w,S);return}t.bindTexture(n.TEXTURE_CUBE_MAP,N.__webglTexture,n.TEXTURE0+S)}const Y={[In]:n.REPEAT,[Oi]:n.CLAMP_TO_EDGE,[ur]:n.MIRRORED_REPEAT},J={[Yt]:n.NEAREST,[Fl]:n.NEAREST_MIPMAP_NEAREST,[Hn]:n.NEAREST_MIPMAP_LINEAR,[Ft]:n.LINEAR,[Ms]:n.LINEAR_MIPMAP_NEAREST,[Bi]:n.LINEAR_MIPMAP_LINEAR},ne={[Wl]:n.NEVER,[$l]:n.ALWAYS,[Gl]:n.LESS,[Po]:n.LEQUAL,[Vl]:n.EQUAL,[Yl]:n.GEQUAL,[Xl]:n.GREATER,[ql]:n.NOTEQUAL};function Te(w,S){if(S.type===hi&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===Ft||S.magFilter===Ms||S.magFilter===Hn||S.magFilter===Bi||S.minFilter===Ft||S.minFilter===Ms||S.minFilter===Hn||S.minFilter===Bi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(w,n.TEXTURE_WRAP_S,Y[S.wrapS]),n.texParameteri(w,n.TEXTURE_WRAP_T,Y[S.wrapT]),(w===n.TEXTURE_3D||w===n.TEXTURE_2D_ARRAY)&&n.texParameteri(w,n.TEXTURE_WRAP_R,Y[S.wrapR]),n.texParameteri(w,n.TEXTURE_MAG_FILTER,J[S.magFilter]),n.texParameteri(w,n.TEXTURE_MIN_FILTER,J[S.minFilter]),S.compareFunction&&(n.texParameteri(w,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(w,n.TEXTURE_COMPARE_FUNC,ne[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Yt||S.minFilter!==Hn&&S.minFilter!==Bi||S.type===hi&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){const N=e.get("EXT_texture_filter_anisotropic");n.texParameterf(w,N.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,r.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function Be(w,S){let N=!1;w.__webglInit===void 0&&(w.__webglInit=!0,S.addEventListener("dispose",C));const K=S.source;let te=u.get(K);te===void 0&&(te={},u.set(K,te));const X=$(S);if(X!==w.__cacheKey){te[X]===void 0&&(te[X]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,N=!0),te[X].usedTimes++;const Me=te[w.__cacheKey];Me!==void 0&&(te[w.__cacheKey].usedTimes--,Me.usedTimes===0&&T(S)),w.__cacheKey=X,w.__webglTexture=te[X].texture}return N}function V(w,S,N){let K=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(K=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&(K=n.TEXTURE_3D);const te=Be(w,S),X=S.source;t.bindTexture(K,w.__webglTexture,n.TEXTURE0+N);const Me=i.get(X);if(X.version!==Me.__version||te===!0){t.activeTexture(n.TEXTURE0+N);const he=Xe.getPrimaries(Xe.workingColorSpace),pe=S.colorSpace===bi?null:Xe.getPrimaries(S.colorSpace),Ve=S.colorSpace===bi||he===pe?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ve);let se=v(S.image,!1,r.maxTextureSize);se=st(S,se);const me=s.convert(S.format,S.colorSpace),Re=s.convert(S.type);let Ce=A(S.internalFormat,me,Re,S.colorSpace,S.isVideoTexture);Te(K,S);let ge;const We=S.mipmaps,Fe=S.isVideoTexture!==!0,it=Me.__version===void 0||te===!0,L=X.dataReady,le=O(S,se);if(S.isDepthTexture)Ce=E(S.format===gn,S.type),it&&(Fe?t.texStorage2D(n.TEXTURE_2D,1,Ce,se.width,se.height):t.texImage2D(n.TEXTURE_2D,0,Ce,se.width,se.height,0,me,Re,null));else if(S.isDataTexture)if(We.length>0){Fe&&it&&t.texStorage2D(n.TEXTURE_2D,le,Ce,We[0].width,We[0].height);for(let W=0,Z=We.length;W<Z;W++)ge=We[W],Fe?L&&t.texSubImage2D(n.TEXTURE_2D,W,0,0,ge.width,ge.height,me,Re,ge.data):t.texImage2D(n.TEXTURE_2D,W,Ce,ge.width,ge.height,0,me,Re,ge.data);S.generateMipmaps=!1}else Fe?(it&&t.texStorage2D(n.TEXTURE_2D,le,Ce,se.width,se.height),L&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,se.width,se.height,me,Re,se.data)):t.texImage2D(n.TEXTURE_2D,0,Ce,se.width,se.height,0,me,Re,se.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Fe&&it&&t.texStorage3D(n.TEXTURE_2D_ARRAY,le,Ce,We[0].width,We[0].height,se.depth);for(let W=0,Z=We.length;W<Z;W++)if(ge=We[W],S.format!==qt)if(me!==null)if(Fe){if(L)if(S.layerUpdates.size>0){const ue=ao(ge.width,ge.height,S.format,S.type);for(const ce of S.layerUpdates){const ke=ge.data.subarray(ce*ue/ge.data.BYTES_PER_ELEMENT,(ce+1)*ue/ge.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,W,0,0,ce,ge.width,ge.height,1,me,ke)}S.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,W,0,0,0,ge.width,ge.height,se.depth,me,ge.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,W,Ce,ge.width,ge.height,se.depth,0,ge.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Fe?L&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,W,0,0,0,ge.width,ge.height,se.depth,me,Re,ge.data):t.texImage3D(n.TEXTURE_2D_ARRAY,W,Ce,ge.width,ge.height,se.depth,0,me,Re,ge.data)}else{Fe&&it&&t.texStorage2D(n.TEXTURE_2D,le,Ce,We[0].width,We[0].height);for(let W=0,Z=We.length;W<Z;W++)ge=We[W],S.format!==qt?me!==null?Fe?L&&t.compressedTexSubImage2D(n.TEXTURE_2D,W,0,0,ge.width,ge.height,me,ge.data):t.compressedTexImage2D(n.TEXTURE_2D,W,Ce,ge.width,ge.height,0,ge.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Fe?L&&t.texSubImage2D(n.TEXTURE_2D,W,0,0,ge.width,ge.height,me,Re,ge.data):t.texImage2D(n.TEXTURE_2D,W,Ce,ge.width,ge.height,0,me,Re,ge.data)}else if(S.isDataArrayTexture)if(Fe){if(it&&t.texStorage3D(n.TEXTURE_2D_ARRAY,le,Ce,se.width,se.height,se.depth),L)if(S.layerUpdates.size>0){const W=ao(se.width,se.height,S.format,S.type);for(const Z of S.layerUpdates){const ue=se.data.subarray(Z*W/se.data.BYTES_PER_ELEMENT,(Z+1)*W/se.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Z,se.width,se.height,1,me,Re,ue)}S.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,se.width,se.height,se.depth,me,Re,se.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ce,se.width,se.height,se.depth,0,me,Re,se.data);else if(S.isData3DTexture)Fe?(it&&t.texStorage3D(n.TEXTURE_3D,le,Ce,se.width,se.height,se.depth),L&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,se.width,se.height,se.depth,me,Re,se.data)):t.texImage3D(n.TEXTURE_3D,0,Ce,se.width,se.height,se.depth,0,me,Re,se.data);else if(S.isFramebufferTexture){if(it)if(Fe)t.texStorage2D(n.TEXTURE_2D,le,Ce,se.width,se.height);else{let W=se.width,Z=se.height;for(let ue=0;ue<le;ue++)t.texImage2D(n.TEXTURE_2D,ue,Ce,W,Z,0,me,Re,null),W>>=1,Z>>=1}}else if(We.length>0){if(Fe&&it){const W=we(We[0]);t.texStorage2D(n.TEXTURE_2D,le,Ce,W.width,W.height)}for(let W=0,Z=We.length;W<Z;W++)ge=We[W],Fe?L&&t.texSubImage2D(n.TEXTURE_2D,W,0,0,me,Re,ge):t.texImage2D(n.TEXTURE_2D,W,Ce,me,Re,ge);S.generateMipmaps=!1}else if(Fe){if(it){const W=we(se);t.texStorage2D(n.TEXTURE_2D,le,Ce,W.width,W.height)}L&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,me,Re,se)}else t.texImage2D(n.TEXTURE_2D,0,Ce,me,Re,se);m(S)&&p(K),Me.__version=X.version,S.onUpdate&&S.onUpdate(S)}w.__version=S.version}function ee(w,S,N){if(S.image.length!==6)return;const K=Be(w,S),te=S.source;t.bindTexture(n.TEXTURE_CUBE_MAP,w.__webglTexture,n.TEXTURE0+N);const X=i.get(te);if(te.version!==X.__version||K===!0){t.activeTexture(n.TEXTURE0+N);const Me=Xe.getPrimaries(Xe.workingColorSpace),he=S.colorSpace===bi?null:Xe.getPrimaries(S.colorSpace),pe=S.colorSpace===bi||Me===he?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,pe);const Ve=S.isCompressedTexture||S.image[0].isCompressedTexture,se=S.image[0]&&S.image[0].isDataTexture,me=[];for(let Z=0;Z<6;Z++)!Ve&&!se?me[Z]=v(S.image[Z],!0,r.maxCubemapSize):me[Z]=se?S.image[Z].image:S.image[Z],me[Z]=st(S,me[Z]);const Re=me[0],Ce=s.convert(S.format,S.colorSpace),ge=s.convert(S.type),We=A(S.internalFormat,Ce,ge,S.colorSpace),Fe=S.isVideoTexture!==!0,it=X.__version===void 0||K===!0,L=te.dataReady;let le=O(S,Re);Te(n.TEXTURE_CUBE_MAP,S);let W;if(Ve){Fe&&it&&t.texStorage2D(n.TEXTURE_CUBE_MAP,le,We,Re.width,Re.height);for(let Z=0;Z<6;Z++){W=me[Z].mipmaps;for(let ue=0;ue<W.length;ue++){const ce=W[ue];S.format!==qt?Ce!==null?Fe?L&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ue,0,0,ce.width,ce.height,Ce,ce.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ue,We,ce.width,ce.height,0,ce.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Fe?L&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ue,0,0,ce.width,ce.height,Ce,ge,ce.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ue,We,ce.width,ce.height,0,Ce,ge,ce.data)}}}else{if(W=S.mipmaps,Fe&&it){W.length>0&&le++;const Z=we(me[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,le,We,Z.width,Z.height)}for(let Z=0;Z<6;Z++)if(se){Fe?L&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,me[Z].width,me[Z].height,Ce,ge,me[Z].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,We,me[Z].width,me[Z].height,0,Ce,ge,me[Z].data);for(let ue=0;ue<W.length;ue++){const ke=W[ue].image[Z].image;Fe?L&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ue+1,0,0,ke.width,ke.height,Ce,ge,ke.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ue+1,We,ke.width,ke.height,0,Ce,ge,ke.data)}}else{Fe?L&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,Ce,ge,me[Z]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,We,Ce,ge,me[Z]);for(let ue=0;ue<W.length;ue++){const ce=W[ue];Fe?L&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ue+1,0,0,Ce,ge,ce.image[Z]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ue+1,We,Ce,ge,ce.image[Z])}}}m(S)&&p(n.TEXTURE_CUBE_MAP),X.__version=te.version,S.onUpdate&&S.onUpdate(S)}w.__version=S.version}function fe(w,S,N,K,te,X){const Me=s.convert(N.format,N.colorSpace),he=s.convert(N.type),pe=A(N.internalFormat,Me,he,N.colorSpace),Ve=i.get(S),se=i.get(N);if(se.__renderTarget=S,!Ve.__hasExternalTextures){const me=Math.max(1,S.width>>X),Re=Math.max(1,S.height>>X);te===n.TEXTURE_3D||te===n.TEXTURE_2D_ARRAY?t.texImage3D(te,X,pe,me,Re,S.depth,0,Me,he,null):t.texImage2D(te,X,pe,me,Re,0,Me,he,null)}t.bindFramebuffer(n.FRAMEBUFFER,w),He(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,K,te,se.__webglTexture,0,ze(S)):(te===n.TEXTURE_2D||te>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,K,te,se.__webglTexture,X),t.bindFramebuffer(n.FRAMEBUFFER,null)}function ae(w,S,N){if(n.bindRenderbuffer(n.RENDERBUFFER,w),S.depthBuffer){const K=S.depthTexture,te=K&&K.isDepthTexture?K.type:null,X=E(S.stencilBuffer,te),Me=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,he=ze(S);He(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,he,X,S.width,S.height):N?n.renderbufferStorageMultisample(n.RENDERBUFFER,he,X,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,X,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Me,n.RENDERBUFFER,w)}else{const K=S.textures;for(let te=0;te<K.length;te++){const X=K[te],Me=s.convert(X.format,X.colorSpace),he=s.convert(X.type),pe=A(X.internalFormat,Me,he,X.colorSpace),Ve=ze(S);N&&He(S)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ve,pe,S.width,S.height):He(S)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ve,pe,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,pe,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Ee(w,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,w),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const K=i.get(S.depthTexture);K.__renderTarget=S,(!K.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),j(S.depthTexture,0);const te=K.__webglTexture,X=ze(S);if(S.depthTexture.format===cn)He(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,te,0,X):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,te,0);else if(S.depthTexture.format===gn)He(S)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,te,0,X):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,te,0);else throw new Error("Unknown depthTexture format")}function Pe(w){const S=i.get(w),N=w.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==w.depthTexture){const K=w.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),K){const te=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,K.removeEventListener("dispose",te)};K.addEventListener("dispose",te),S.__depthDisposeCallback=te}S.__boundDepthTexture=K}if(w.depthTexture&&!S.__autoAllocateDepthBuffer){if(N)throw new Error("target.depthTexture not supported in Cube render targets");Ee(S.__webglFramebuffer,w)}else if(N){S.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[K]),S.__webglDepthbuffer[K]===void 0)S.__webglDepthbuffer[K]=n.createRenderbuffer(),ae(S.__webglDepthbuffer[K],w,!1);else{const te=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,X=S.__webglDepthbuffer[K];n.bindRenderbuffer(n.RENDERBUFFER,X),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,X)}}else if(t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),ae(S.__webglDepthbuffer,w,!1);else{const K=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,te=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,te),n.framebufferRenderbuffer(n.FRAMEBUFFER,K,n.RENDERBUFFER,te)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function De(w,S,N){const K=i.get(w);S!==void 0&&fe(K.__webglFramebuffer,w,w.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),N!==void 0&&Pe(w)}function ot(w){const S=w.texture,N=i.get(w),K=i.get(S);w.addEventListener("dispose",R);const te=w.textures,X=w.isWebGLCubeRenderTarget===!0,Me=te.length>1;if(Me||(K.__webglTexture===void 0&&(K.__webglTexture=n.createTexture()),K.__version=S.version,a.memory.textures++),X){N.__webglFramebuffer=[];for(let he=0;he<6;he++)if(S.mipmaps&&S.mipmaps.length>0){N.__webglFramebuffer[he]=[];for(let pe=0;pe<S.mipmaps.length;pe++)N.__webglFramebuffer[he][pe]=n.createFramebuffer()}else N.__webglFramebuffer[he]=n.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){N.__webglFramebuffer=[];for(let he=0;he<S.mipmaps.length;he++)N.__webglFramebuffer[he]=n.createFramebuffer()}else N.__webglFramebuffer=n.createFramebuffer();if(Me)for(let he=0,pe=te.length;he<pe;he++){const Ve=i.get(te[he]);Ve.__webglTexture===void 0&&(Ve.__webglTexture=n.createTexture(),a.memory.textures++)}if(w.samples>0&&He(w)===!1){N.__webglMultisampledFramebuffer=n.createFramebuffer(),N.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,N.__webglMultisampledFramebuffer);for(let he=0;he<te.length;he++){const pe=te[he];N.__webglColorRenderbuffer[he]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,N.__webglColorRenderbuffer[he]);const Ve=s.convert(pe.format,pe.colorSpace),se=s.convert(pe.type),me=A(pe.internalFormat,Ve,se,pe.colorSpace,w.isXRRenderTarget===!0),Re=ze(w);n.renderbufferStorageMultisample(n.RENDERBUFFER,Re,me,w.width,w.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+he,n.RENDERBUFFER,N.__webglColorRenderbuffer[he])}n.bindRenderbuffer(n.RENDERBUFFER,null),w.depthBuffer&&(N.__webglDepthRenderbuffer=n.createRenderbuffer(),ae(N.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(X){t.bindTexture(n.TEXTURE_CUBE_MAP,K.__webglTexture),Te(n.TEXTURE_CUBE_MAP,S);for(let he=0;he<6;he++)if(S.mipmaps&&S.mipmaps.length>0)for(let pe=0;pe<S.mipmaps.length;pe++)fe(N.__webglFramebuffer[he][pe],w,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+he,pe);else fe(N.__webglFramebuffer[he],w,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+he,0);m(S)&&p(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Me){for(let he=0,pe=te.length;he<pe;he++){const Ve=te[he],se=i.get(Ve);t.bindTexture(n.TEXTURE_2D,se.__webglTexture),Te(n.TEXTURE_2D,Ve),fe(N.__webglFramebuffer,w,Ve,n.COLOR_ATTACHMENT0+he,n.TEXTURE_2D,0),m(Ve)&&p(n.TEXTURE_2D)}t.unbindTexture()}else{let he=n.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(he=w.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(he,K.__webglTexture),Te(he,S),S.mipmaps&&S.mipmaps.length>0)for(let pe=0;pe<S.mipmaps.length;pe++)fe(N.__webglFramebuffer[pe],w,S,n.COLOR_ATTACHMENT0,he,pe);else fe(N.__webglFramebuffer,w,S,n.COLOR_ATTACHMENT0,he,0);m(S)&&p(he),t.unbindTexture()}w.depthBuffer&&Pe(w)}function Ge(w){const S=w.textures;for(let N=0,K=S.length;N<K;N++){const te=S[N];if(m(te)){const X=M(w),Me=i.get(te).__webglTexture;t.bindTexture(X,Me),p(X),t.unbindTexture()}}}const ht=[],k=[];function kt(w){if(w.samples>0){if(He(w)===!1){const S=w.textures,N=w.width,K=w.height;let te=n.COLOR_BUFFER_BIT;const X=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Me=i.get(w),he=S.length>1;if(he)for(let pe=0;pe<S.length;pe++)t.bindFramebuffer(n.FRAMEBUFFER,Me.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pe,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Me.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+pe,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Me.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Me.__webglFramebuffer);for(let pe=0;pe<S.length;pe++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(te|=n.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(te|=n.STENCIL_BUFFER_BIT)),he){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Me.__webglColorRenderbuffer[pe]);const Ve=i.get(S[pe]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ve,0)}n.blitFramebuffer(0,0,N,K,0,0,N,K,te,n.NEAREST),h===!0&&(ht.length=0,k.length=0,ht.push(n.COLOR_ATTACHMENT0+pe),w.depthBuffer&&w.resolveDepthBuffer===!1&&(ht.push(X),k.push(X),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,k)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ht))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),he)for(let pe=0;pe<S.length;pe++){t.bindFramebuffer(n.FRAMEBUFFER,Me.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+pe,n.RENDERBUFFER,Me.__webglColorRenderbuffer[pe]);const Ve=i.get(S[pe]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Me.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+pe,n.TEXTURE_2D,Ve,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Me.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&h){const S=w.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function ze(w){return Math.min(r.maxSamples,w.samples)}function He(w){const S=i.get(w);return w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Ae(w){const S=a.render.frame;c.get(w)!==S&&(c.set(w,S),w.update())}function st(w,S){const N=w.colorSpace,K=w.format,te=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||N!==Sn&&N!==bi&&(Xe.getTransfer(N)===et?(K!==qt||te!==ui)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",N)),S}function we(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(l.width=w.naturalWidth||w.width,l.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(l.width=w.displayWidth,l.height=w.displayHeight):(l.width=w.width,l.height=w.height),l}this.allocateTextureUnit=H,this.resetTextureUnits=G,this.setTexture2D=j,this.setTexture2DArray=q,this.setTexture3D=Q,this.setTextureCube=x,this.rebindTextures=De,this.setupRenderTarget=ot,this.updateRenderTargetMipmap=Ge,this.updateMultisampleRenderTarget=kt,this.setupDepthRenderbuffer=Pe,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=He}function Qf(n,e){function t(i,r=bi){let s;const a=Xe.getTransfer(r);if(i===ui)return n.UNSIGNED_BYTE;if(i===Xr)return n.UNSIGNED_SHORT_4_4_4_4;if(i===qr)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Mo)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===So)return n.BYTE;if(i===yo)return n.SHORT;if(i===Dn)return n.UNSIGNED_SHORT;if(i===Vr)return n.INT;if(i===Gi)return n.UNSIGNED_INT;if(i===hi)return n.FLOAT;if(i===kn)return n.HALF_FLOAT;if(i===bo)return n.ALPHA;if(i===To)return n.RGB;if(i===qt)return n.RGBA;if(i===Eo)return n.LUMINANCE;if(i===wo)return n.LUMINANCE_ALPHA;if(i===cn)return n.DEPTH_COMPONENT;if(i===gn)return n.DEPTH_STENCIL;if(i===Ao)return n.RED;if(i===Yr)return n.RED_INTEGER;if(i===xo)return n.RG;if(i===$r)return n.RG_INTEGER;if(i===Kr)return n.RGBA_INTEGER;if(i===ls||i===hs||i===cs||i===ds)if(a===et)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===ls)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===hs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===cs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ds)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===ls)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===hs)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===cs)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ds)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===fr||i===pr||i===mr||i===gr)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===fr)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===pr)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===mr)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===gr)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===_r||i===vr||i===Sr)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===_r||i===vr)return a===et?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===Sr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===yr||i===Mr||i===br||i===Tr||i===Er||i===wr||i===Ar||i===xr||i===Rr||i===Pr||i===Cr||i===Lr||i===Ir||i===Dr)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===yr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Mr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===br)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Tr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Er)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===wr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ar)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===xr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Rr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Pr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Cr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Lr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ir)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Dr)return a===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===us||i===kr||i===Ur)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===us)return a===et?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===kr)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ur)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ro||i===Nr||i===Fr||i===Or)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===us)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Nr)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Fr)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Or)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===mn?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}class ep extends Vt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class zi extends It{constructor(){super(),this.isGroup=!0,this.type="Group"}}const tp={type:"move"};class Zs{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new zi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new zi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new zi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let r=null,s=null,a=null;const o=this._targetRay,h=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(const v of e.hand.values()){const m=t.getJointPose(v,i),p=this._getHandJoint(l,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const c=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],u=c.position.distanceTo(d.position),f=.02,g=.005;l.inputState.pinching&&u>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else h!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(h.matrix.fromArray(s.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,s.linearVelocity?(h.hasLinearVelocity=!0,h.linearVelocity.copy(s.linearVelocity)):h.hasLinearVelocity=!1,s.angularVelocity?(h.hasAngularVelocity=!0,h.angularVelocity.copy(s.angularVelocity)):h.hasAngularVelocity=!1));o!==null&&(r=t.getPose(e.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(tp)))}return o!==null&&(o.visible=r!==null),h!==null&&(h.visible=s!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new zi;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const ip=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,np=`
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

}`;class sp{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,i){if(this.texture===null){const r=new Tt,s=e.properties.get(r);s.__webglTexture=t.texture,(t.depthNear!=i.depthNear||t.depthFar!=i.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new Ai({vertexShader:ip,fragmentShader:np,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new gt(new Ot(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class rp extends yn{constructor(e,t){super();const i=this;let r=null,s=1,a=null,o="local-floor",h=1,l=null,c=null,d=null,u=null,f=null,g=null;const v=new sp,m=t.getContextAttributes();let p=null,M=null;const A=[],E=[],O=new Qe;let C=null;const R=new Vt;R.viewport=new ct;const U=new Vt;U.viewport=new ct;const T=[R,U],b=new ep;let P=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(V){let ee=A[V];return ee===void 0&&(ee=new Zs,A[V]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function(V){let ee=A[V];return ee===void 0&&(ee=new Zs,A[V]=ee),ee.getGripSpace()},this.getHand=function(V){let ee=A[V];return ee===void 0&&(ee=new Zs,A[V]=ee),ee.getHandSpace()};function H(V){const ee=E.indexOf(V.inputSource);if(ee===-1)return;const fe=A[ee];fe!==void 0&&(fe.update(V.inputSource,V.frame,l||a),fe.dispatchEvent({type:V.type,data:V.inputSource}))}function $(){r.removeEventListener("select",H),r.removeEventListener("selectstart",H),r.removeEventListener("selectend",H),r.removeEventListener("squeeze",H),r.removeEventListener("squeezestart",H),r.removeEventListener("squeezeend",H),r.removeEventListener("end",$),r.removeEventListener("inputsourceschange",j);for(let V=0;V<A.length;V++){const ee=E[V];ee!==null&&(E[V]=null,A[V].disconnect(ee))}P=null,G=null,v.reset(),e.setRenderTarget(p),f=null,u=null,d=null,r=null,M=null,Be.stop(),i.isPresenting=!1,e.setPixelRatio(C),e.setSize(O.width,O.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(V){s=V,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(V){o=V,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(V){l=V},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(V){if(r=V,r!==null){if(p=e.getRenderTarget(),r.addEventListener("select",H),r.addEventListener("selectstart",H),r.addEventListener("selectend",H),r.addEventListener("squeeze",H),r.addEventListener("squeezestart",H),r.addEventListener("squeezeend",H),r.addEventListener("end",$),r.addEventListener("inputsourceschange",j),m.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(O),r.renderState.layers===void 0){const ee={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(r,t,ee),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new Vi(f.framebufferWidth,f.framebufferHeight,{format:qt,type:ui,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}else{let ee=null,fe=null,ae=null;m.depth&&(ae=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ee=m.stencil?gn:cn,fe=m.stencil?mn:Gi);const Ee={colorFormat:t.RGBA8,depthFormat:ae,scaleFactor:s};d=new XRWebGLBinding(r,t),u=d.createProjectionLayer(Ee),r.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),M=new Vi(u.textureWidth,u.textureHeight,{format:qt,type:ui,depthTexture:new Go(u.textureWidth,u.textureHeight,fe,void 0,void 0,void 0,void 0,void 0,void 0,ee),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(h),l=null,a=await r.requestReferenceSpace(o),Be.setContext(r),Be.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function j(V){for(let ee=0;ee<V.removed.length;ee++){const fe=V.removed[ee],ae=E.indexOf(fe);ae>=0&&(E[ae]=null,A[ae].disconnect(fe))}for(let ee=0;ee<V.added.length;ee++){const fe=V.added[ee];let ae=E.indexOf(fe);if(ae===-1){for(let Pe=0;Pe<A.length;Pe++)if(Pe>=E.length){E.push(fe),ae=Pe;break}else if(E[Pe]===null){E[Pe]=fe,ae=Pe;break}if(ae===-1)break}const Ee=A[ae];Ee&&Ee.connect(fe)}}const q=new z,Q=new z;function x(V,ee,fe){q.setFromMatrixPosition(ee.matrixWorld),Q.setFromMatrixPosition(fe.matrixWorld);const ae=q.distanceTo(Q),Ee=ee.projectionMatrix.elements,Pe=fe.projectionMatrix.elements,De=Ee[14]/(Ee[10]-1),ot=Ee[14]/(Ee[10]+1),Ge=(Ee[9]+1)/Ee[5],ht=(Ee[9]-1)/Ee[5],k=(Ee[8]-1)/Ee[0],kt=(Pe[8]+1)/Pe[0],ze=De*k,He=De*kt,Ae=ae/(-k+kt),st=Ae*-k;if(ee.matrixWorld.decompose(V.position,V.quaternion,V.scale),V.translateX(st),V.translateZ(Ae),V.matrixWorld.compose(V.position,V.quaternion,V.scale),V.matrixWorldInverse.copy(V.matrixWorld).invert(),Ee[10]===-1)V.projectionMatrix.copy(ee.projectionMatrix),V.projectionMatrixInverse.copy(ee.projectionMatrixInverse);else{const we=De+Ae,w=ot+Ae,S=ze-st,N=He+(ae-st),K=Ge*ot/w*we,te=ht*ot/w*we;V.projectionMatrix.makePerspective(S,N,K,te,we,w),V.projectionMatrixInverse.copy(V.projectionMatrix).invert()}}function Y(V,ee){ee===null?V.matrixWorld.copy(V.matrix):V.matrixWorld.multiplyMatrices(ee.matrixWorld,V.matrix),V.matrixWorldInverse.copy(V.matrixWorld).invert()}this.updateCamera=function(V){if(r===null)return;let ee=V.near,fe=V.far;v.texture!==null&&(v.depthNear>0&&(ee=v.depthNear),v.depthFar>0&&(fe=v.depthFar)),b.near=U.near=R.near=ee,b.far=U.far=R.far=fe,(P!==b.near||G!==b.far)&&(r.updateRenderState({depthNear:b.near,depthFar:b.far}),P=b.near,G=b.far),R.layers.mask=V.layers.mask|2,U.layers.mask=V.layers.mask|4,b.layers.mask=R.layers.mask|U.layers.mask;const ae=V.parent,Ee=b.cameras;Y(b,ae);for(let Pe=0;Pe<Ee.length;Pe++)Y(Ee[Pe],ae);Ee.length===2?x(b,R,U):b.projectionMatrix.copy(R.projectionMatrix),J(V,b,ae)};function J(V,ee,fe){fe===null?V.matrix.copy(ee.matrixWorld):(V.matrix.copy(fe.matrixWorld),V.matrix.invert(),V.matrix.multiply(ee.matrixWorld)),V.matrix.decompose(V.position,V.quaternion,V.scale),V.updateMatrixWorld(!0),V.projectionMatrix.copy(ee.projectionMatrix),V.projectionMatrixInverse.copy(ee.projectionMatrixInverse),V.isPerspectiveCamera&&(V.fov=Br*2*Math.atan(1/V.projectionMatrix.elements[5]),V.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(u===null&&f===null))return h},this.setFoveation=function(V){h=V,u!==null&&(u.fixedFoveation=V),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=V)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(b)};let ne=null;function Te(V,ee){if(c=ee.getViewerPose(l||a),g=ee,c!==null){const fe=c.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let ae=!1;fe.length!==b.cameras.length&&(b.cameras.length=0,ae=!0);for(let Pe=0;Pe<fe.length;Pe++){const De=fe[Pe];let ot=null;if(f!==null)ot=f.getViewport(De);else{const ht=d.getViewSubImage(u,De);ot=ht.viewport,Pe===0&&(e.setRenderTargetTextures(M,ht.colorTexture,u.ignoreDepthValues?void 0:ht.depthStencilTexture),e.setRenderTarget(M))}let Ge=T[Pe];Ge===void 0&&(Ge=new Vt,Ge.layers.enable(Pe),Ge.viewport=new ct,T[Pe]=Ge),Ge.matrix.fromArray(De.transform.matrix),Ge.matrix.decompose(Ge.position,Ge.quaternion,Ge.scale),Ge.projectionMatrix.fromArray(De.projectionMatrix),Ge.projectionMatrixInverse.copy(Ge.projectionMatrix).invert(),Ge.viewport.set(ot.x,ot.y,ot.width,ot.height),Pe===0&&(b.matrix.copy(Ge.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),ae===!0&&b.cameras.push(Ge)}const Ee=r.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")){const Pe=d.getDepthInformation(fe[0]);Pe&&Pe.isValid&&Pe.texture&&v.init(e,Pe,r.renderState)}}for(let fe=0;fe<A.length;fe++){const ae=E[fe],Ee=A[fe];ae!==null&&Ee!==void 0&&Ee.update(ae,ee,l||a)}ne&&ne(V,ee),ee.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ee}),g=null}const Be=new Ho;Be.setAnimationLoop(Te),this.setAnimationLoop=function(V){ne=V},this.dispose=function(){}}}const Di=new fi,ap=new dt;function op(n,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,Fo(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function r(m,p,M,A,E){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(m,p):p.isMeshToonMaterial?(s(m,p),d(m,p)):p.isMeshPhongMaterial?(s(m,p),c(m,p)):p.isMeshStandardMaterial?(s(m,p),u(m,p),p.isMeshPhysicalMaterial&&f(m,p,E)):p.isMeshMatcapMaterial?(s(m,p),g(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),v(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?h(m,p,M,A):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===xt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===xt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const M=e.get(p),A=M.envMap,E=M.envMapRotation;A&&(m.envMap.value=A,Di.copy(E),Di.x*=-1,Di.y*=-1,Di.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(Di.y*=-1,Di.z*=-1),m.envMapRotation.value.setFromMatrix4(ap.makeRotationFromEuler(Di)),m.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function h(m,p,M,A){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*M,m.scale.value=A*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function d(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,M){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===xt&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){const M=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function lp(n,e,t,i){let r={},s={},a=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function h(M,A){const E=A.program;i.uniformBlockBinding(M,E)}function l(M,A){let E=r[M.id];E===void 0&&(g(M),E=c(M),r[M.id]=E,M.addEventListener("dispose",m));const O=A.program;i.updateUBOMapping(M,O);const C=e.render.frame;s[M.id]!==C&&(u(M),s[M.id]=C)}function c(M){const A=d();M.__bindingPointIndex=A;const E=n.createBuffer(),O=M.__size,C=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,E),n.bufferData(n.UNIFORM_BUFFER,O,C),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,A,E),E}function d(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(M){const A=r[M.id],E=M.uniforms,O=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,A);for(let C=0,R=E.length;C<R;C++){const U=Array.isArray(E[C])?E[C]:[E[C]];for(let T=0,b=U.length;T<b;T++){const P=U[T];if(f(P,C,T,O)===!0){const G=P.__offset,H=Array.isArray(P.value)?P.value:[P.value];let $=0;for(let j=0;j<H.length;j++){const q=H[j],Q=v(q);typeof q=="number"||typeof q=="boolean"?(P.__data[0]=q,n.bufferSubData(n.UNIFORM_BUFFER,G+$,P.__data)):q.isMatrix3?(P.__data[0]=q.elements[0],P.__data[1]=q.elements[1],P.__data[2]=q.elements[2],P.__data[3]=0,P.__data[4]=q.elements[3],P.__data[5]=q.elements[4],P.__data[6]=q.elements[5],P.__data[7]=0,P.__data[8]=q.elements[6],P.__data[9]=q.elements[7],P.__data[10]=q.elements[8],P.__data[11]=0):(q.toArray(P.__data,$),$+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,G,P.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(M,A,E,O){const C=M.value,R=A+"_"+E;if(O[R]===void 0)return typeof C=="number"||typeof C=="boolean"?O[R]=C:O[R]=C.clone(),!0;{const U=O[R];if(typeof C=="number"||typeof C=="boolean"){if(U!==C)return O[R]=C,!0}else if(U.equals(C)===!1)return U.copy(C),!0}return!1}function g(M){const A=M.uniforms;let E=0;const O=16;for(let R=0,U=A.length;R<U;R++){const T=Array.isArray(A[R])?A[R]:[A[R]];for(let b=0,P=T.length;b<P;b++){const G=T[b],H=Array.isArray(G.value)?G.value:[G.value];for(let $=0,j=H.length;$<j;$++){const q=H[$],Q=v(q),x=E%O,Y=x%Q.boundary,J=x+Y;E+=Y,J!==0&&O-J<Q.storage&&(E+=O-J),G.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),G.__offset=E,E+=Q.storage}}}const C=E%O;return C>0&&(E+=O-C),M.__size=E,M.__cache={},this}function v(M){const A={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(A.boundary=4,A.storage=4):M.isVector2?(A.boundary=8,A.storage=8):M.isVector3||M.isColor?(A.boundary=16,A.storage=12):M.isVector4?(A.boundary=16,A.storage=16):M.isMatrix3?(A.boundary=48,A.storage=48):M.isMatrix4?(A.boundary=64,A.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),A}function m(M){const A=M.target;A.removeEventListener("dispose",m);const E=a.indexOf(A.__bindingPointIndex);a.splice(E,1),n.deleteBuffer(r[A.id]),delete r[A.id],delete s[A.id]}function p(){for(const M in r)n.deleteBuffer(r[M]);a=[],r={},s={}}return{bind:h,update:l,dispose:p}}class hp{constructor(e={}){const{canvas:t=Zl(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:h=!0,preserveDrawingBuffer:l=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let f;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=i.getContextAttributes().alpha}else f=a;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,p=null;const M=[],A=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=yt,this.toneMapping=Ei,this.toneMappingExposure=1;const E=this;let O=!1,C=0,R=0,U=null,T=-1,b=null;const P=new ct,G=new ct;let H=null;const $=new Je(0);let j=0,q=t.width,Q=t.height,x=1,Y=null,J=null;const ne=new ct(0,0,q,Q),Te=new ct(0,0,q,Q);let Be=!1;const V=new zo;let ee=!1,fe=!1;const ae=new dt,Ee=new dt,Pe=new z,De=new ct,ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ge=!1;function ht(){return U===null?x:1}let k=i;function kt(y,I){return t.getContext(y,I)}try{const y={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:h,preserveDrawingBuffer:l,powerPreference:c,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Gr}`),t.addEventListener("webglcontextlost",Z,!1),t.addEventListener("webglcontextrestored",ue,!1),t.addEventListener("webglcontextcreationerror",ce,!1),k===null){const I="webgl2";if(k=kt(I,y),k===null)throw kt(I)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(y){throw console.error("THREE.WebGLRenderer: "+y.message),y}let ze,He,Ae,st,we,w,S,N,K,te,X,Me,he,pe,Ve,se,me,Re,Ce,ge,We,Fe,it,L;function le(){ze=new fu(k),ze.init(),Fe=new Qf(k,ze),He=new ou(k,ze,e,Fe),Ae=new Zf(k,ze),He.reverseDepthBuffer&&u&&Ae.buffers.depth.setReversed(!0),st=new gu(k),we=new Uf,w=new Jf(k,ze,Ae,we,He,Fe,st),S=new hu(E),N=new uu(E),K=new Th(k),it=new ru(k,K),te=new pu(k,K,st,it),X=new vu(k,te,K,st),Ce=new _u(k,He,w),se=new lu(we),Me=new kf(E,S,N,ze,He,it,se),he=new op(E,we),pe=new Ff,Ve=new Gf(ze),Re=new su(E,S,N,Ae,X,f,h),me=new $f(E,X,He),L=new lp(k,st,He,Ae),ge=new au(k,ze,st),We=new mu(k,ze,st),st.programs=Me.programs,E.capabilities=He,E.extensions=ze,E.properties=we,E.renderLists=pe,E.shadowMap=me,E.state=Ae,E.info=st}le();const W=new rp(E,k);this.xr=W,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){const y=ze.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){const y=ze.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return x},this.setPixelRatio=function(y){y!==void 0&&(x=y,this.setSize(q,Q,!1))},this.getSize=function(y){return y.set(q,Q)},this.setSize=function(y,I,F=!0){if(W.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}q=y,Q=I,t.width=Math.floor(y*x),t.height=Math.floor(I*x),F===!0&&(t.style.width=y+"px",t.style.height=I+"px"),this.setViewport(0,0,y,I)},this.getDrawingBufferSize=function(y){return y.set(q*x,Q*x).floor()},this.setDrawingBufferSize=function(y,I,F){q=y,Q=I,x=F,t.width=Math.floor(y*F),t.height=Math.floor(I*F),this.setViewport(0,0,y,I)},this.getCurrentViewport=function(y){return y.copy(P)},this.getViewport=function(y){return y.copy(ne)},this.setViewport=function(y,I,F,B){y.isVector4?ne.set(y.x,y.y,y.z,y.w):ne.set(y,I,F,B),Ae.viewport(P.copy(ne).multiplyScalar(x).round())},this.getScissor=function(y){return y.copy(Te)},this.setScissor=function(y,I,F,B){y.isVector4?Te.set(y.x,y.y,y.z,y.w):Te.set(y,I,F,B),Ae.scissor(G.copy(Te).multiplyScalar(x).round())},this.getScissorTest=function(){return Be},this.setScissorTest=function(y){Ae.setScissorTest(Be=y)},this.setOpaqueSort=function(y){Y=y},this.setTransparentSort=function(y){J=y},this.getClearColor=function(y){return y.copy(Re.getClearColor())},this.setClearColor=function(){Re.setClearColor.apply(Re,arguments)},this.getClearAlpha=function(){return Re.getClearAlpha()},this.setClearAlpha=function(){Re.setClearAlpha.apply(Re,arguments)},this.clear=function(y=!0,I=!0,F=!0){let B=0;if(y){let D=!1;if(U!==null){const re=U.texture.format;D=re===Kr||re===$r||re===Yr}if(D){const re=U.texture.type,de=re===ui||re===Gi||re===Dn||re===mn||re===Xr||re===qr,_e=Re.getClearColor(),ve=Re.getClearAlpha(),Le=_e.r,Ue=_e.g,Se=_e.b;de?(g[0]=Le,g[1]=Ue,g[2]=Se,g[3]=ve,k.clearBufferuiv(k.COLOR,0,g)):(v[0]=Le,v[1]=Ue,v[2]=Se,v[3]=ve,k.clearBufferiv(k.COLOR,0,v))}else B|=k.COLOR_BUFFER_BIT}I&&(B|=k.DEPTH_BUFFER_BIT),F&&(B|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Z,!1),t.removeEventListener("webglcontextrestored",ue,!1),t.removeEventListener("webglcontextcreationerror",ce,!1),pe.dispose(),Ve.dispose(),we.dispose(),S.dispose(),N.dispose(),X.dispose(),it.dispose(),L.dispose(),Me.dispose(),W.dispose(),W.removeEventListener("sessionstart",ea),W.removeEventListener("sessionend",ta),xi.stop()};function Z(y){y.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),O=!0}function ue(){console.log("THREE.WebGLRenderer: Context Restored."),O=!1;const y=st.autoReset,I=me.enabled,F=me.autoUpdate,B=me.needsUpdate,D=me.type;le(),st.autoReset=y,me.enabled=I,me.autoUpdate=F,me.needsUpdate=B,me.type=D}function ce(y){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function ke(y){const I=y.target;I.removeEventListener("dispose",ke),lt(I)}function lt(y){_t(y),we.remove(y)}function _t(y){const I=we.get(y).programs;I!==void 0&&(I.forEach(function(F){Me.releaseProgram(F)}),y.isShaderMaterial&&Me.releaseShaderCache(y))}this.renderBufferDirect=function(y,I,F,B,D,re){I===null&&(I=ot);const de=D.isMesh&&D.matrixWorld.determinant()<0,_e=Ko(y,I,F,B,D);Ae.setMaterial(B,de);let ve=F.index,Le=1;if(B.wireframe===!0){if(ve=te.getWireframeAttribute(F),ve===void 0)return;Le=2}const Ue=F.drawRange,Se=F.attributes.position;let qe=Ue.start*Le,nt=(Ue.start+Ue.count)*Le;re!==null&&(qe=Math.max(qe,re.start*Le),nt=Math.min(nt,(re.start+re.count)*Le)),ve!==null?(qe=Math.max(qe,0),nt=Math.min(nt,ve.count)):Se!=null&&(qe=Math.max(qe,0),nt=Math.min(nt,Se.count));const rt=nt-qe;if(rt<0||rt===1/0)return;it.setup(D,B,_e,F,ve);let Et,$e=ge;if(ve!==null&&(Et=K.get(ve),$e=We,$e.setIndex(Et)),D.isMesh)B.wireframe===!0?(Ae.setLineWidth(B.wireframeLinewidth*ht()),$e.setMode(k.LINES)):$e.setMode(k.TRIANGLES);else if(D.isLine){let be=B.linewidth;be===void 0&&(be=1),Ae.setLineWidth(be*ht()),D.isLineSegments?$e.setMode(k.LINES):D.isLineLoop?$e.setMode(k.LINE_LOOP):$e.setMode(k.LINE_STRIP)}else D.isPoints?$e.setMode(k.POINTS):D.isSprite&&$e.setMode(k.TRIANGLES);if(D.isBatchedMesh)if(D._multiDrawInstances!==null)$e.renderMultiDrawInstances(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount,D._multiDrawInstances);else if(ze.get("WEBGL_multi_draw"))$e.renderMultiDraw(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount);else{const be=D._multiDrawStarts,ti=D._multiDrawCounts,Ke=D._multiDrawCount,zt=ve?K.get(ve).bytesPerElement:1,qi=we.get(B).currentProgram.getUniforms();for(let Rt=0;Rt<Ke;Rt++)qi.setValue(k,"_gl_DrawID",Rt),$e.render(be[Rt]/zt,ti[Rt])}else if(D.isInstancedMesh)$e.renderInstances(qe,rt,D.count);else if(F.isInstancedBufferGeometry){const be=F._maxInstanceCount!==void 0?F._maxInstanceCount:1/0,ti=Math.min(F.instanceCount,be);$e.renderInstances(qe,rt,ti)}else $e.render(qe,rt)};function je(y,I,F){y.transparent===!0&&y.side===li&&y.forceSinglePass===!1?(y.side=xt,y.needsUpdate=!0,zn(y,I,F),y.side=wi,y.needsUpdate=!0,zn(y,I,F),y.side=li):zn(y,I,F)}this.compile=function(y,I,F=null){F===null&&(F=y),p=Ve.get(F),p.init(I),A.push(p),F.traverseVisible(function(D){D.isLight&&D.layers.test(I.layers)&&(p.pushLight(D),D.castShadow&&p.pushShadow(D))}),y!==F&&y.traverseVisible(function(D){D.isLight&&D.layers.test(I.layers)&&(p.pushLight(D),D.castShadow&&p.pushShadow(D))}),p.setupLights();const B=new Set;return y.traverse(function(D){if(!(D.isMesh||D.isPoints||D.isLine||D.isSprite))return;const re=D.material;if(re)if(Array.isArray(re))for(let de=0;de<re.length;de++){const _e=re[de];je(_e,F,D),B.add(_e)}else je(re,F,D),B.add(re)}),A.pop(),p=null,B},this.compileAsync=function(y,I,F=null){const B=this.compile(y,I,F);return new Promise(D=>{function re(){if(B.forEach(function(de){we.get(de).currentProgram.isReady()&&B.delete(de)}),B.size===0){D(y);return}setTimeout(re,10)}ze.get("KHR_parallel_shader_compile")!==null?re():setTimeout(re,10)})};let Bt=null;function ei(y){Bt&&Bt(y)}function ea(){xi.stop()}function ta(){xi.start()}const xi=new Ho;xi.setAnimationLoop(ei),typeof self<"u"&&xi.setContext(self),this.setAnimationLoop=function(y){Bt=y,W.setAnimationLoop(y),y===null?xi.stop():xi.start()},W.addEventListener("sessionstart",ea),W.addEventListener("sessionend",ta),this.render=function(y,I){if(I!==void 0&&I.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(O===!0)return;if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),W.enabled===!0&&W.isPresenting===!0&&(W.cameraAutoUpdate===!0&&W.updateCamera(I),I=W.getCamera()),y.isScene===!0&&y.onBeforeRender(E,y,I,U),p=Ve.get(y,A.length),p.init(I),A.push(p),Ee.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),V.setFromProjectionMatrix(Ee),fe=this.localClippingEnabled,ee=se.init(this.clippingPlanes,fe),m=pe.get(y,M.length),m.init(),M.push(m),W.enabled===!0&&W.isPresenting===!0){const re=E.xr.getDepthSensingMesh();re!==null&&ys(re,I,-1/0,E.sortObjects)}ys(y,I,0,E.sortObjects),m.finish(),E.sortObjects===!0&&m.sort(Y,J),Ge=W.enabled===!1||W.isPresenting===!1||W.hasDepthSensing()===!1,Ge&&Re.addToRenderList(m,y),this.info.render.frame++,ee===!0&&se.beginShadows();const F=p.state.shadowsArray;me.render(F,y,I),ee===!0&&se.endShadows(),this.info.autoReset===!0&&this.info.reset();const B=m.opaque,D=m.transmissive;if(p.setupLights(),I.isArrayCamera){const re=I.cameras;if(D.length>0)for(let de=0,_e=re.length;de<_e;de++){const ve=re[de];na(B,D,y,ve)}Ge&&Re.render(y);for(let de=0,_e=re.length;de<_e;de++){const ve=re[de];ia(m,y,ve,ve.viewport)}}else D.length>0&&na(B,D,y,I),Ge&&Re.render(y),ia(m,y,I);U!==null&&(w.updateMultisampleRenderTarget(U),w.updateRenderTargetMipmap(U)),y.isScene===!0&&y.onAfterRender(E,y,I),it.resetDefaultState(),T=-1,b=null,A.pop(),A.length>0?(p=A[A.length-1],ee===!0&&se.setGlobalState(E.clippingPlanes,p.state.camera)):p=null,M.pop(),M.length>0?m=M[M.length-1]:m=null};function ys(y,I,F,B){if(y.visible===!1)return;if(y.layers.test(I.layers)){if(y.isGroup)F=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(I);else if(y.isLight)p.pushLight(y),y.castShadow&&p.pushShadow(y);else if(y.isSprite){if(!y.frustumCulled||V.intersectsSprite(y)){B&&De.setFromMatrixPosition(y.matrixWorld).applyMatrix4(Ee);const de=X.update(y),_e=y.material;_e.visible&&m.push(y,de,_e,F,De.z,null)}}else if((y.isMesh||y.isLine||y.isPoints)&&(!y.frustumCulled||V.intersectsObject(y))){const de=X.update(y),_e=y.material;if(B&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),De.copy(y.boundingSphere.center)):(de.boundingSphere===null&&de.computeBoundingSphere(),De.copy(de.boundingSphere.center)),De.applyMatrix4(y.matrixWorld).applyMatrix4(Ee)),Array.isArray(_e)){const ve=de.groups;for(let Le=0,Ue=ve.length;Le<Ue;Le++){const Se=ve[Le],qe=_e[Se.materialIndex];qe&&qe.visible&&m.push(y,de,qe,F,De.z,Se)}}else _e.visible&&m.push(y,de,_e,F,De.z,null)}}const re=y.children;for(let de=0,_e=re.length;de<_e;de++)ys(re[de],I,F,B)}function ia(y,I,F,B){const D=y.opaque,re=y.transmissive,de=y.transparent;p.setupLightsView(F),ee===!0&&se.setGlobalState(E.clippingPlanes,F),B&&Ae.viewport(P.copy(B)),D.length>0&&Bn(D,I,F),re.length>0&&Bn(re,I,F),de.length>0&&Bn(de,I,F),Ae.buffers.depth.setTest(!0),Ae.buffers.depth.setMask(!0),Ae.buffers.color.setMask(!0),Ae.setPolygonOffset(!1)}function na(y,I,F,B){if((F.isScene===!0?F.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[B.id]===void 0&&(p.state.transmissionRenderTarget[B.id]=new Vi(1,1,{generateMipmaps:!0,type:ze.has("EXT_color_buffer_half_float")||ze.has("EXT_color_buffer_float")?kn:ui,minFilter:Bi,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Xe.workingColorSpace}));const re=p.state.transmissionRenderTarget[B.id],de=B.viewport||P;re.setSize(de.z,de.w);const _e=E.getRenderTarget();E.setRenderTarget(re),E.getClearColor($),j=E.getClearAlpha(),j<1&&E.setClearColor(16777215,.5),E.clear(),Ge&&Re.render(F);const ve=E.toneMapping;E.toneMapping=Ei;const Le=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),p.setupLightsView(B),ee===!0&&se.setGlobalState(E.clippingPlanes,B),Bn(y,F,B),w.updateMultisampleRenderTarget(re),w.updateRenderTargetMipmap(re),ze.has("WEBGL_multisampled_render_to_texture")===!1){let Ue=!1;for(let Se=0,qe=I.length;Se<qe;Se++){const nt=I[Se],rt=nt.object,Et=nt.geometry,$e=nt.material,be=nt.group;if($e.side===li&&rt.layers.test(B.layers)){const ti=$e.side;$e.side=xt,$e.needsUpdate=!0,sa(rt,F,B,Et,$e,be),$e.side=ti,$e.needsUpdate=!0,Ue=!0}}Ue===!0&&(w.updateMultisampleRenderTarget(re),w.updateRenderTargetMipmap(re))}E.setRenderTarget(_e),E.setClearColor($,j),Le!==void 0&&(B.viewport=Le),E.toneMapping=ve}function Bn(y,I,F){const B=I.isScene===!0?I.overrideMaterial:null;for(let D=0,re=y.length;D<re;D++){const de=y[D],_e=de.object,ve=de.geometry,Le=B===null?de.material:B,Ue=de.group;_e.layers.test(F.layers)&&sa(_e,I,F,ve,Le,Ue)}}function sa(y,I,F,B,D,re){y.onBeforeRender(E,I,F,B,D,re),y.modelViewMatrix.multiplyMatrices(F.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),D.onBeforeRender(E,I,F,B,y,re),D.transparent===!0&&D.side===li&&D.forceSinglePass===!1?(D.side=xt,D.needsUpdate=!0,E.renderBufferDirect(F,I,B,D,y,re),D.side=wi,D.needsUpdate=!0,E.renderBufferDirect(F,I,B,D,y,re),D.side=li):E.renderBufferDirect(F,I,B,D,y,re),y.onAfterRender(E,I,F,B,D,re)}function zn(y,I,F){I.isScene!==!0&&(I=ot);const B=we.get(y),D=p.state.lights,re=p.state.shadowsArray,de=D.state.version,_e=Me.getParameters(y,D.state,re,I,F),ve=Me.getProgramCacheKey(_e);let Le=B.programs;B.environment=y.isMeshStandardMaterial?I.environment:null,B.fog=I.fog,B.envMap=(y.isMeshStandardMaterial?N:S).get(y.envMap||B.environment),B.envMapRotation=B.environment!==null&&y.envMap===null?I.environmentRotation:y.envMapRotation,Le===void 0&&(y.addEventListener("dispose",ke),Le=new Map,B.programs=Le);let Ue=Le.get(ve);if(Ue!==void 0){if(B.currentProgram===Ue&&B.lightsStateVersion===de)return aa(y,_e),Ue}else _e.uniforms=Me.getUniforms(y),y.onBeforeCompile(_e,E),Ue=Me.acquireProgram(_e,ve),Le.set(ve,Ue),B.uniforms=_e.uniforms;const Se=B.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Se.clippingPlanes=se.uniform),aa(y,_e),B.needsLights=jo(y),B.lightsStateVersion=de,B.needsLights&&(Se.ambientLightColor.value=D.state.ambient,Se.lightProbe.value=D.state.probe,Se.directionalLights.value=D.state.directional,Se.directionalLightShadows.value=D.state.directionalShadow,Se.spotLights.value=D.state.spot,Se.spotLightShadows.value=D.state.spotShadow,Se.rectAreaLights.value=D.state.rectArea,Se.ltc_1.value=D.state.rectAreaLTC1,Se.ltc_2.value=D.state.rectAreaLTC2,Se.pointLights.value=D.state.point,Se.pointLightShadows.value=D.state.pointShadow,Se.hemisphereLights.value=D.state.hemi,Se.directionalShadowMap.value=D.state.directionalShadowMap,Se.directionalShadowMatrix.value=D.state.directionalShadowMatrix,Se.spotShadowMap.value=D.state.spotShadowMap,Se.spotLightMatrix.value=D.state.spotLightMatrix,Se.spotLightMap.value=D.state.spotLightMap,Se.pointShadowMap.value=D.state.pointShadowMap,Se.pointShadowMatrix.value=D.state.pointShadowMatrix),B.currentProgram=Ue,B.uniformsList=null,Ue}function ra(y){if(y.uniformsList===null){const I=y.currentProgram.getUniforms();y.uniformsList=fs.seqWithValue(I.seq,y.uniforms)}return y.uniformsList}function aa(y,I){const F=we.get(y);F.outputColorSpace=I.outputColorSpace,F.batching=I.batching,F.batchingColor=I.batchingColor,F.instancing=I.instancing,F.instancingColor=I.instancingColor,F.instancingMorph=I.instancingMorph,F.skinning=I.skinning,F.morphTargets=I.morphTargets,F.morphNormals=I.morphNormals,F.morphColors=I.morphColors,F.morphTargetsCount=I.morphTargetsCount,F.numClippingPlanes=I.numClippingPlanes,F.numIntersection=I.numClipIntersection,F.vertexAlphas=I.vertexAlphas,F.vertexTangents=I.vertexTangents,F.toneMapping=I.toneMapping}function Ko(y,I,F,B,D){I.isScene!==!0&&(I=ot),w.resetTextureUnits();const re=I.fog,de=B.isMeshStandardMaterial?I.environment:null,_e=U===null?E.outputColorSpace:U.isXRRenderTarget===!0?U.texture.colorSpace:Sn,ve=(B.isMeshStandardMaterial?N:S).get(B.envMap||de),Le=B.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,Ue=!!F.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Se=!!F.morphAttributes.position,qe=!!F.morphAttributes.normal,nt=!!F.morphAttributes.color;let rt=Ei;B.toneMapped&&(U===null||U.isXRRenderTarget===!0)&&(rt=E.toneMapping);const Et=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,$e=Et!==void 0?Et.length:0,be=we.get(B),ti=p.state.lights;if(ee===!0&&(fe===!0||y!==b)){const Ut=y===b&&B.id===T;se.setState(B,y,Ut)}let Ke=!1;B.version===be.__version?(be.needsLights&&be.lightsStateVersion!==ti.state.version||be.outputColorSpace!==_e||D.isBatchedMesh&&be.batching===!1||!D.isBatchedMesh&&be.batching===!0||D.isBatchedMesh&&be.batchingColor===!0&&D.colorTexture===null||D.isBatchedMesh&&be.batchingColor===!1&&D.colorTexture!==null||D.isInstancedMesh&&be.instancing===!1||!D.isInstancedMesh&&be.instancing===!0||D.isSkinnedMesh&&be.skinning===!1||!D.isSkinnedMesh&&be.skinning===!0||D.isInstancedMesh&&be.instancingColor===!0&&D.instanceColor===null||D.isInstancedMesh&&be.instancingColor===!1&&D.instanceColor!==null||D.isInstancedMesh&&be.instancingMorph===!0&&D.morphTexture===null||D.isInstancedMesh&&be.instancingMorph===!1&&D.morphTexture!==null||be.envMap!==ve||B.fog===!0&&be.fog!==re||be.numClippingPlanes!==void 0&&(be.numClippingPlanes!==se.numPlanes||be.numIntersection!==se.numIntersection)||be.vertexAlphas!==Le||be.vertexTangents!==Ue||be.morphTargets!==Se||be.morphNormals!==qe||be.morphColors!==nt||be.toneMapping!==rt||be.morphTargetsCount!==$e)&&(Ke=!0):(Ke=!0,be.__version=B.version);let zt=be.currentProgram;Ke===!0&&(zt=zn(B,I,D));let qi=!1,Rt=!1,bn=!1;const at=zt.getUniforms(),$t=be.uniforms;if(Ae.useProgram(zt.program)&&(qi=!0,Rt=!0,bn=!0),B.id!==T&&(T=B.id,Rt=!0),qi||b!==y){Ae.buffers.depth.getReversed()?(ae.copy(y.projectionMatrix),Jl(ae),Ql(ae),at.setValue(k,"projectionMatrix",ae)):at.setValue(k,"projectionMatrix",y.projectionMatrix),at.setValue(k,"viewMatrix",y.matrixWorldInverse);const pi=at.map.cameraPosition;pi!==void 0&&pi.setValue(k,Pe.setFromMatrixPosition(y.matrixWorld)),He.logarithmicDepthBuffer&&at.setValue(k,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&at.setValue(k,"isOrthographic",y.isOrthographicCamera===!0),b!==y&&(b=y,Rt=!0,bn=!0)}if(D.isSkinnedMesh){at.setOptional(k,D,"bindMatrix"),at.setOptional(k,D,"bindMatrixInverse");const Ut=D.skeleton;Ut&&(Ut.boneTexture===null&&Ut.computeBoneTexture(),at.setValue(k,"boneTexture",Ut.boneTexture,w))}D.isBatchedMesh&&(at.setOptional(k,D,"batchingTexture"),at.setValue(k,"batchingTexture",D._matricesTexture,w),at.setOptional(k,D,"batchingIdTexture"),at.setValue(k,"batchingIdTexture",D._indirectTexture,w),at.setOptional(k,D,"batchingColorTexture"),D._colorsTexture!==null&&at.setValue(k,"batchingColorTexture",D._colorsTexture,w));const Tn=F.morphAttributes;if((Tn.position!==void 0||Tn.normal!==void 0||Tn.color!==void 0)&&Ce.update(D,F,zt),(Rt||be.receiveShadow!==D.receiveShadow)&&(be.receiveShadow=D.receiveShadow,at.setValue(k,"receiveShadow",D.receiveShadow)),B.isMeshGouraudMaterial&&B.envMap!==null&&($t.envMap.value=ve,$t.flipEnvMap.value=ve.isCubeTexture&&ve.isRenderTargetTexture===!1?-1:1),B.isMeshStandardMaterial&&B.envMap===null&&I.environment!==null&&($t.envMapIntensity.value=I.environmentIntensity),Rt&&(at.setValue(k,"toneMappingExposure",E.toneMappingExposure),be.needsLights&&Zo($t,bn),re&&B.fog===!0&&he.refreshFogUniforms($t,re),he.refreshMaterialUniforms($t,B,x,Q,p.state.transmissionRenderTarget[y.id]),fs.upload(k,ra(be),$t,w)),B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(fs.upload(k,ra(be),$t,w),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&at.setValue(k,"center",D.center),at.setValue(k,"modelViewMatrix",D.modelViewMatrix),at.setValue(k,"normalMatrix",D.normalMatrix),at.setValue(k,"modelMatrix",D.matrixWorld),B.isShaderMaterial||B.isRawShaderMaterial){const Ut=B.uniformsGroups;for(let pi=0,mi=Ut.length;pi<mi;pi++){const oa=Ut[pi];L.update(oa,zt),L.bind(oa,zt)}}return zt}function Zo(y,I){y.ambientLightColor.needsUpdate=I,y.lightProbe.needsUpdate=I,y.directionalLights.needsUpdate=I,y.directionalLightShadows.needsUpdate=I,y.pointLights.needsUpdate=I,y.pointLightShadows.needsUpdate=I,y.spotLights.needsUpdate=I,y.spotLightShadows.needsUpdate=I,y.rectAreaLights.needsUpdate=I,y.hemisphereLights.needsUpdate=I}function jo(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return U},this.setRenderTargetTextures=function(y,I,F){we.get(y.texture).__webglTexture=I,we.get(y.depthTexture).__webglTexture=F;const B=we.get(y);B.__hasExternalTextures=!0,B.__autoAllocateDepthBuffer=F===void 0,B.__autoAllocateDepthBuffer||ze.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),B.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(y,I){const F=we.get(y);F.__webglFramebuffer=I,F.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(y,I=0,F=0){U=y,C=I,R=F;let B=!0,D=null,re=!1,de=!1;if(y){const ve=we.get(y);if(ve.__useDefaultFramebuffer!==void 0)Ae.bindFramebuffer(k.FRAMEBUFFER,null),B=!1;else if(ve.__webglFramebuffer===void 0)w.setupRenderTarget(y);else if(ve.__hasExternalTextures)w.rebindTextures(y,we.get(y.texture).__webglTexture,we.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){const Se=y.depthTexture;if(ve.__boundDepthTexture!==Se){if(Se!==null&&we.has(Se)&&(y.width!==Se.image.width||y.height!==Se.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");w.setupDepthRenderbuffer(y)}}const Le=y.texture;(Le.isData3DTexture||Le.isDataArrayTexture||Le.isCompressedArrayTexture)&&(de=!0);const Ue=we.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Ue[I])?D=Ue[I][F]:D=Ue[I],re=!0):y.samples>0&&w.useMultisampledRTT(y)===!1?D=we.get(y).__webglMultisampledFramebuffer:Array.isArray(Ue)?D=Ue[F]:D=Ue,P.copy(y.viewport),G.copy(y.scissor),H=y.scissorTest}else P.copy(ne).multiplyScalar(x).floor(),G.copy(Te).multiplyScalar(x).floor(),H=Be;if(Ae.bindFramebuffer(k.FRAMEBUFFER,D)&&B&&Ae.drawBuffers(y,D),Ae.viewport(P),Ae.scissor(G),Ae.setScissorTest(H),re){const ve=we.get(y.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+I,ve.__webglTexture,F)}else if(de){const ve=we.get(y.texture),Le=I||0;k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,ve.__webglTexture,F||0,Le)}T=-1},this.readRenderTargetPixels=function(y,I,F,B,D,re,de){if(!(y&&y.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _e=we.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&de!==void 0&&(_e=_e[de]),_e){Ae.bindFramebuffer(k.FRAMEBUFFER,_e);try{const ve=y.texture,Le=ve.format,Ue=ve.type;if(!He.textureFormatReadable(Le)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!He.textureTypeReadable(Ue)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=y.width-B&&F>=0&&F<=y.height-D&&k.readPixels(I,F,B,D,Fe.convert(Le),Fe.convert(Ue),re)}finally{const ve=U!==null?we.get(U).__webglFramebuffer:null;Ae.bindFramebuffer(k.FRAMEBUFFER,ve)}}},this.readRenderTargetPixelsAsync=async function(y,I,F,B,D,re,de){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _e=we.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&de!==void 0&&(_e=_e[de]),_e){const ve=y.texture,Le=ve.format,Ue=ve.type;if(!He.textureFormatReadable(Le))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!He.textureTypeReadable(Ue))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(I>=0&&I<=y.width-B&&F>=0&&F<=y.height-D){Ae.bindFramebuffer(k.FRAMEBUFFER,_e);const Se=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,Se),k.bufferData(k.PIXEL_PACK_BUFFER,re.byteLength,k.STREAM_READ),k.readPixels(I,F,B,D,Fe.convert(Le),Fe.convert(Ue),0);const qe=U!==null?we.get(U).__webglFramebuffer:null;Ae.bindFramebuffer(k.FRAMEBUFFER,qe);const nt=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await jl(k,nt,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,Se),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,re),k.deleteBuffer(Se),k.deleteSync(nt),re}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(y,I=null,F=0){y.isTexture!==!0&&(Cn("WebGLRenderer: copyFramebufferToTexture function signature has changed."),I=arguments[0]||null,y=arguments[1]);const B=Math.pow(2,-F),D=Math.floor(y.image.width*B),re=Math.floor(y.image.height*B),de=I!==null?I.x:0,_e=I!==null?I.y:0;w.setTexture2D(y,0),k.copyTexSubImage2D(k.TEXTURE_2D,F,0,0,de,_e,D,re),Ae.unbindTexture()},this.copyTextureToTexture=function(y,I,F=null,B=null,D=0){y.isTexture!==!0&&(Cn("WebGLRenderer: copyTextureToTexture function signature has changed."),B=arguments[0]||null,y=arguments[1],I=arguments[2],D=arguments[3]||0,F=null);let re,de,_e,ve,Le,Ue,Se,qe,nt;const rt=y.isCompressedTexture?y.mipmaps[D]:y.image;F!==null?(re=F.max.x-F.min.x,de=F.max.y-F.min.y,_e=F.isBox3?F.max.z-F.min.z:1,ve=F.min.x,Le=F.min.y,Ue=F.isBox3?F.min.z:0):(re=rt.width,de=rt.height,_e=rt.depth||1,ve=0,Le=0,Ue=0),B!==null?(Se=B.x,qe=B.y,nt=B.z):(Se=0,qe=0,nt=0);const Et=Fe.convert(I.format),$e=Fe.convert(I.type);let be;I.isData3DTexture?(w.setTexture3D(I,0),be=k.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(w.setTexture2DArray(I,0),be=k.TEXTURE_2D_ARRAY):(w.setTexture2D(I,0),be=k.TEXTURE_2D),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,I.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,I.unpackAlignment);const ti=k.getParameter(k.UNPACK_ROW_LENGTH),Ke=k.getParameter(k.UNPACK_IMAGE_HEIGHT),zt=k.getParameter(k.UNPACK_SKIP_PIXELS),qi=k.getParameter(k.UNPACK_SKIP_ROWS),Rt=k.getParameter(k.UNPACK_SKIP_IMAGES);k.pixelStorei(k.UNPACK_ROW_LENGTH,rt.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,rt.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,ve),k.pixelStorei(k.UNPACK_SKIP_ROWS,Le),k.pixelStorei(k.UNPACK_SKIP_IMAGES,Ue);const bn=y.isDataArrayTexture||y.isData3DTexture,at=I.isDataArrayTexture||I.isData3DTexture;if(y.isRenderTargetTexture||y.isDepthTexture){const $t=we.get(y),Tn=we.get(I),Ut=we.get($t.__renderTarget),pi=we.get(Tn.__renderTarget);Ae.bindFramebuffer(k.READ_FRAMEBUFFER,Ut.__webglFramebuffer),Ae.bindFramebuffer(k.DRAW_FRAMEBUFFER,pi.__webglFramebuffer);for(let mi=0;mi<_e;mi++)bn&&k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,we.get(y).__webglTexture,D,Ue+mi),y.isDepthTexture?(at&&k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,we.get(I).__webglTexture,D,nt+mi),k.blitFramebuffer(ve,Le,re,de,Se,qe,re,de,k.DEPTH_BUFFER_BIT,k.NEAREST)):at?k.copyTexSubImage3D(be,D,Se,qe,nt+mi,ve,Le,re,de):k.copyTexSubImage2D(be,D,Se,qe,nt+mi,ve,Le,re,de);Ae.bindFramebuffer(k.READ_FRAMEBUFFER,null),Ae.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else at?y.isDataTexture||y.isData3DTexture?k.texSubImage3D(be,D,Se,qe,nt,re,de,_e,Et,$e,rt.data):I.isCompressedArrayTexture?k.compressedTexSubImage3D(be,D,Se,qe,nt,re,de,_e,Et,rt.data):k.texSubImage3D(be,D,Se,qe,nt,re,de,_e,Et,$e,rt):y.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,D,Se,qe,re,de,Et,$e,rt.data):y.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,D,Se,qe,rt.width,rt.height,Et,rt.data):k.texSubImage2D(k.TEXTURE_2D,D,Se,qe,re,de,Et,$e,rt);k.pixelStorei(k.UNPACK_ROW_LENGTH,ti),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Ke),k.pixelStorei(k.UNPACK_SKIP_PIXELS,zt),k.pixelStorei(k.UNPACK_SKIP_ROWS,qi),k.pixelStorei(k.UNPACK_SKIP_IMAGES,Rt),D===0&&I.generateMipmaps&&k.generateMipmap(be),Ae.unbindTexture()},this.copyTextureToTexture3D=function(y,I,F=null,B=null,D=0){return y.isTexture!==!0&&(Cn("WebGLRenderer: copyTextureToTexture3D function signature has changed."),F=arguments[0]||null,B=arguments[1]||null,y=arguments[2],I=arguments[3],D=arguments[4]||0),Cn('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(y,I,F,B,D)},this.initRenderTarget=function(y){we.get(y).__webglFramebuffer===void 0&&w.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?w.setTextureCube(y,0):y.isData3DTexture?w.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?w.setTexture2DArray(y,0):w.setTexture2D(y,0),Ae.unbindTexture()},this.resetState=function(){C=0,R=0,U=null,Ae.reset(),it.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ci}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=Xe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Xe._getUnpackColorSpace()}}class cp extends It{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new fi,this.environmentIntensity=1,this.environmentRotation=new fi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Qr extends Tt{constructor(e,t,i,r,s,a,o,h,l){super(e,t,i,r,s,a,o,h,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}const oo=new dt;class dp{constructor(e,t,i=0,r=1/0){this.ray=new Do(e,t),this.near=i,this.far=r,this.camera=null,this.layers=new jr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return oo.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(oo),this}intersectObject(e,t=!0,i=[]){return Hr(e,this,i,t),i.sort(lo),i}intersectObjects(e,t=!0,i=[]){for(let r=0,s=e.length;r<s;r++)Hr(e[r],this,i,t);return i.sort(lo),i}}function lo(n,e){return n.distance-e.distance}function Hr(n,e,t,i){let r=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(r=!1),r===!0&&i===!0){const s=n.children;for(let a=0,o=s.length;a<o;a++)Hr(s[a],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Gr}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Gr);const _={paper:"#f5ebd8",paperLight:"#faf3e4",ink:"#261b15",inkSoft:"#463329",pandaOrange:"#df6027",pandaOrangeLight:"#ec7c40",pandaBrown:"#4b2a1c",pandaCream:"#f6ebd7",pandaBlush:"#e89588",panda2Orange:"#d45424",panda2OrangeLight:"#e6723a",panda2Brown:"#422316",moonYellow:"#f2d96b",starYellow:"#f5d963",grassGreen:"#8ea867",grassLight:"#b4c68e",flowerPink:"#e69ea4",flowerBlue:"#8ab4d1",wallWarm:"#efe1c8",wallShade:"#e0cdb0",woodWarm:"#8d5b3e",woodDark:"#5b3926",woodLight:"#b8835b",rugRed:"#b4483a",rugCream:"#efe1c4",sofaSage:"#7b8f74",sofaShade:"#5d6e57",treeGreen:"#4f734e",treeGreenLight:"#6e9467",xmasRed:"#c94a3d",xmasGold:"#e7bd5c",xmasCream:"#f7ecda",fireOrange:"#f08b36",fireYellow:"#f7cf6c",hearthStone:"#9e9285",hearthStoneDark:"#786d62"};function Wr(n){const e=n.replace("#",""),t=parseInt(e,16);return{r:t>>16&255,g:t>>8&255,b:t&255}}function bt(n,e,t){const i=Wr(n),r=Wr(e),s=Math.max(0,Math.min(1,t)),a=Math.round(i.r+(r.r-i.r)*s),o=Math.round(i.g+(r.g-i.g)*s),h=Math.round(i.b+(r.b-i.b)*s);return`#${a.toString(16).padStart(2,"0")}${o.toString(16).padStart(2,"0")}${h.toString(16).padStart(2,"0")}`}function Ie(n,e){const{r:t,g:i,b:r}=Wr(n);return`rgba(${t}, ${i}, ${r}, ${e})`}function Jt(n=1){let e=n%2147483647;return e<=0&&(e+=2147483646),()=>(e=e*16807%2147483647,(e-1)/2147483646)}function xe(n,e,t,i,r,s={}){const{color:a=_.ink,width:o=2.4,wobble:h=1.6,segments:l=6,seed:c=42,cap:d="round"}=s,u=Jt(c);n.save(),n.strokeStyle=a,n.lineWidth=o,n.lineCap=d,n.lineJoin="round",n.beginPath(),n.moveTo(e,t);const f=i-e,g=r-t,v=Math.hypot(f,g)||1,m=-g/v,p=f/v;for(let M=1;M<=l;M++){const A=M/l,E=M===l?0:(u()-.5)*2*h,O=e+f*A+m*E,C=t+g*A+p*E;n.lineTo(O,C)}n.stroke(),n.restore()}function Lt(n,e,t,i,r,s={}){const{points:a=16,wobble:o=.08,seed:h=11,rot:l=0}=s,c=Jt(h),d=[];for(let g=0;g<a;g++){const v=g/a*Math.PI*2+l,m=1+(c()-.5)*2*o;d.push({x:e+Math.cos(v)*i*m,y:t+Math.sin(v)*r*m})}n.beginPath();const u=d[d.length-1],f=d[0];n.moveTo((u.x+f.x)/2,(u.y+f.y)/2);for(let g=0;g<d.length;g++){const v=d[g],m=d[(g+1)%d.length];n.quadraticCurveTo(v.x,v.y,(v.x+m.x)/2,(v.y+m.y)/2)}n.closePath()}function tt(n,e,t,i,r,s,a={}){const{alpha:o=.9,blooms:h=6,seed:l=7,variationHex:c=null,edgeBleed:d=!0}=a,u=Jt(l);n.save(),n.globalAlpha=o,n.fillStyle=s,n.fill(),n.clip();for(let g=0;g<h;g++){const v=e+u()*i,m=t+u()*r,p=Math.max(i,r)*(.22+u()*.35),M=n.createRadialGradient(v,m,p*.08,v,m,p),A=c||s;M.addColorStop(0,Ie(A,.14+u()*.12)),M.addColorStop(1,Ie(A,0)),n.fillStyle=M,n.beginPath(),n.arc(v,m,p,0,Math.PI*2),n.fill()}n.globalAlpha=.08,n.fillStyle=_.paperLight;const f=Math.min(80,Math.floor(i*r/900));for(let g=0;g<f;g++){const v=e+u()*i,m=t+u()*r,p=.8+u()*2.2;n.beginPath(),n.arc(v,m,p,0,Math.PI*2),n.fill()}n.restore(),d&&(n.save(),n.strokeStyle=Ie(s,.35),n.lineWidth=2.5,n.stroke(),n.restore())}function up(n=512){const e=document.createElement("canvas");e.width=n,e.height=n;const t=e.getContext("2d"),i=Jt(1337);t.fillStyle=_.paper,t.fillRect(0,0,n,n);for(let r=0;r<24;r++){const s=i()*n,a=i()*n,o=60+i()*140,h=t.createRadialGradient(s,a,4,s,a,o),l=i()>.5?"#ede0c8":"#fbf6ea";h.addColorStop(0,Ie(l,.22)),h.addColorStop(1,Ie(l,0)),t.fillStyle=h,t.beginPath(),t.arc(s,a,o,0,Math.PI*2),t.fill()}for(let r=0;r<4200;r++){const s=i()*n,a=i()*n,o=1+i()*2,h=1+i()*1.5;t.fillStyle=i()>.5?"rgba(92, 68, 48, 0.035)":"rgba(255, 250, 238, 0.07)",t.fillRect(s,a,o,h)}t.strokeStyle="rgba(110, 82, 58, 0.025)",t.lineWidth=.8;for(let r=0;r<120;r++){const s=i()*n,a=i()*n,o=8+i()*24;t.beginPath(),t.moveTo(s,a),t.lineTo(s+o,a+(i()-.5)*4),t.stroke()}return e}function Ze(n,e,t,i,r={}){const{fill:s=_.starYellow,stroke:a=_.ink,lineWidth:o=2.1,rot:h=-.18,seed:l=23}=r,c=Jt(l);n.save(),n.beginPath();for(let d=0;d<10;d++){const u=d*Math.PI/5-Math.PI/2+h,g=(d%2===0?i:i*.44)*(.88+c()*.24),v=e+Math.cos(u)*g,m=t+Math.sin(u)*g;d===0?n.moveTo(v,m):n.lineTo(v,m)}n.closePath(),s&&(n.fillStyle=s,n.fill()),a&&(n.strokeStyle=a,n.lineWidth=o,n.lineJoin="round",n.stroke()),n.restore()}function Dt(n,e,t,i,r={}){const{fill:s=_.moonYellow,stroke:a=_.ink,lineWidth:o=2.2,angle:h=-.45}=r;n.save(),n.translate(e,t),n.rotate(h),n.beginPath(),n.arc(0,0,i,-Math.PI*.62,Math.PI*.68,!1),n.quadraticCurveTo(i*.28,i*.05,Math.cos(-Math.PI*.62)*i,Math.sin(-Math.PI*.62)*i),n.closePath(),n.fillStyle=s,n.fill(),n.strokeStyle=a,n.lineWidth=o,n.lineJoin="round",n.stroke(),n.restore()}function $o(n,e,t,i,r,s={}){const{stemHeight:a=i*2.2,seed:o=9}=s,h=Jt(o);n.save(),a>0&&(n.strokeStyle=_.ink,n.lineWidth=1.6,n.beginPath(),n.moveTo(e,t),n.quadraticCurveTo(e+(h()-.5)*6,t-a*.5,e,t-a),n.stroke());const l=t-a,c=n.createRadialGradient(e,l,1,e,l,i*1.15);c.addColorStop(0,Ie(r,.85)),c.addColorStop(1,Ie(r,.05)),n.fillStyle=c,n.beginPath(),n.arc(e,l,i*1.15,0,Math.PI*2),n.fill();const d=6+Math.floor(h()*3);n.strokeStyle=_.ink,n.lineWidth=1.2;for(let u=0;u<d;u++){const f=u/d*Math.PI*2+h()*.3,g=i*(.75+h()*.4);n.beginPath(),n.moveTo(e+Math.cos(f)*i*.25,l+Math.sin(f)*i*.25),n.lineTo(e+Math.cos(f)*g,l+Math.sin(f)*g),n.stroke()}n.fillStyle=_.paperLight,n.beginPath(),n.arc(e,l,i*.26,0,Math.PI*2),n.fill(),n.stroke(),n.restore()}function ie(n,e,t,i,r,s,a={}){const{fill:o=null,stroke:h=_.ink,lineWidth:l=2.4,watercolorSeed:c=0,variationHex:d=null,alpha:u=.96}=a;n.save(),n.beginPath(),n.roundRect(e,t,i,r,s),o&&(c?tt(n,e,t,i,r,o,{alpha:u,seed:c,variationHex:d,edgeBleed:!1}):(n.globalAlpha=u,n.fillStyle=o,n.fill())),h&&(n.globalAlpha=1,n.strokeStyle=h,n.lineWidth=l,n.lineJoin="round",n.stroke()),n.restore()}function vn(n,e={}){const t=new Qr(n);return t.colorSpace=yt,t.minFilter=Ft,t.magFilter=Ft,t.generateMipmaps=!1,e.wrap&&(t.wrapS=In,t.wrapT=In),t.needsUpdate=!0,t}function fp(n,e,t,i={}){const{z:r=0,opacity:s=1,transparent:a=!0}=i,o=vn(n,i),h=new Ot(e,t),l=new Zt({map:o,transparent:a,opacity:s,depthWrite:!1}),c=new gt(h,l);return c.position.z=r,c}function ye(n,e,t,i,r,s={}){const a=document.createElement("canvas");a.width=n,a.height=e;const o=a.getContext("2d");r(o,n,e);const h=fp(a,t,i,s);return h.userData.canvas=a,h.userData.ctx=o,h}function Ye(n,e){const t=n.userData.canvas,i=n.userData.ctx;!t||!i||(i.clearRect(0,0,t.width,t.height),e(i,t.width,t.height),n.material.map.needsUpdate=!0)}class pp{constructor(e,t){this.canvas=e,this.bus=t,this.worldHeightBase=10,this.minWorldWidth=15.8,this.worldHeight=10,this.worldWidth=17.77,this.scene=new cp,this.renderer=new hp({canvas:e,antialias:!0,alpha:!1,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.outputColorSpace=yt,this.renderer.setClearColor("#f5ebd8",1);const i=window.innerWidth/Math.max(1,window.innerHeight);this.worldWidth=this.worldHeight*i,this.camera=new Wo(-this.worldWidth/2,this.worldWidth/2,this.worldHeight/2,-this.worldHeight/2,-50,50),this.camera.position.set(0,0,10),this._paperOverlay=this._createPaperOverlay(),this.scene.add(this._paperOverlay),this._ambientWash=this._createAmbientWash(),this.scene.add(this._ambientWash),this.raycaster=new dp,this.pointer=new Qe,this._updatables=new Set,this._raf=null,this._lastTime=0,this._elapsed=0,this._onResize=this.handleResize.bind(this),window.addEventListener("resize",this._onResize),this.handleResize()}_createPaperOverlay(){const e=up(512),t=vn(e,{wrap:!0});t.repeat.set(3,2);const i=new Ot(40,22),r=new Zt({map:t,transparent:!0,opacity:.08,depthWrite:!1,blending:Hi}),s=new gt(i,r);return s.position.z=25,s}_createAmbientWash(){const e=new Ot(40,22),t=new Zt({color:new Je("#1d2740"),transparent:!0,opacity:0,depthWrite:!1}),i=new gt(e,t);return i.position.z=20,i}setAmbientWash(e,t){this._ambientWash.material.color.set(e),this._ambientWash.material.opacity=t}addUpdatable(e){return this._updatables.add(e),()=>this._updatables.delete(e)}handleResize(){const e=window.innerWidth,t=Math.max(1,window.innerHeight);this.renderer.setSize(e,t,!1);const i=e/t;this.worldHeight=Math.max(this.worldHeightBase,this.minWorldWidth/i),this.worldWidth=this.worldHeight*i,this.camera.left=-this.worldWidth/2,this.camera.right=this.worldWidth/2,this.camera.top=this.worldHeight/2,this.camera.bottom=-this.worldHeight/2,this.camera.updateProjectionMatrix();const r=this._paperOverlay.material.map;r&&r.repeat.set(Math.max(2,this.worldWidth/6),2),this.bus.emit("engine:resize",{width:this.worldWidth,height:this.worldHeight,pxW:e,pxH:t})}screenToWorld(e,t){const i=this.canvas.getBoundingClientRect(),r=(e-i.left)/Math.max(1,i.width)*2-1,s=-((t-i.top)/Math.max(1,i.height))*2+1;return new Qe(r*(this.worldWidth/2),s*(this.worldHeight/2))}pick(e,t,i){const r=this.canvas.getBoundingClientRect();this.pointer.x=(e-r.left)/Math.max(1,r.width)*2-1,this.pointer.y=-((t-r.top)/Math.max(1,r.height))*2+1,this.raycaster.setFromCamera(this.pointer,this.camera);const s=this.raycaster.intersectObjects(i,!0);return s.length>0?s[0]:null}start(){if(this._raf)return;this._lastTime=performance.now();const e=t=>{this._raf=requestAnimationFrame(e);const i=Math.min(.05,Math.max(.001,(t-this._lastTime)/1e3));this._lastTime=t,this._elapsed+=i;for(const r of this._updatables)r(i,this._elapsed);this.renderer.render(this.scene,this.camera)};this._raf=requestAnimationFrame(e)}dispose(){this._raf&&cancelAnimationFrame(this._raf),window.removeEventListener("resize",this._onResize),this.renderer.dispose()}}function ln(n,e,t,i,r,s=10){const a=Jt(s);n.save(),n.lineCap="round",n.lineJoin="round";const o=l=>{const[c,d,u]=e,f=1-l;return{x:f*f*c.x+2*f*l*d.x+l*l*u.x,y:f*f*c.y+2*f*l*d.y+l*l*u.y}},h=28;n.beginPath();for(let l=0;l<=h;l++){const c=l/h,d=o(c);l===0?n.moveTo(d.x,d.y):n.lineTo(d.x,d.y)}n.strokeStyle=_.ink,n.lineWidth=t+6,n.stroke();for(let l=0;l<h;l++){const c=l/h,d=(l+1.2)/h,u=o(Math.min(1,c)),f=o(Math.min(1,d)),g=t*(1-c*.22)+i*(c*.22);let v=r.orange;c>.8?v=r.brown:Math.floor(c*9.5)%2===1&&(v=_.pandaCream),n.strokeStyle=v,n.lineWidth=g,n.beginPath(),n.moveTo(u.x,u.y),n.lineTo(f.x,f.y),n.stroke(),a()>.72&&(n.fillStyle=Ie(_.paperLight,.22),n.beginPath(),n.arc(u.x+(a()-.5)*6,u.y+(a()-.5)*6,3+a()*3,0,Math.PI*2),n.fill())}n.restore()}function Pn(n,e,t,i,r,s="happy",a={}){const{facingRight:o=!0,showScarf:h=!1,scarfColor:l=_.xmasRed,holly:c=!1}=a,d=o?1:-1;n.save(),n.translate(e,t),n.save(),n.translate(d*i*.55,-i*.62),n.rotate(d*.35),n.beginPath(),n.moveTo(-i*.32,i*.2),n.quadraticCurveTo(0,-i*.65,i*.34,i*.2),n.closePath(),n.fillStyle=_.pandaCream,n.fill(),n.strokeStyle=_.ink,n.lineWidth=3.2,n.stroke(),n.restore(),n.save(),n.translate(-d*i*.52,-i*.62),n.rotate(-d*.3),n.beginPath(),n.moveTo(-i*.34,i*.2),n.quadraticCurveTo(0,-i*.7,i*.34,i*.2),n.closePath(),n.fillStyle=_.pandaCream,n.fill(),n.strokeStyle=_.ink,n.lineWidth=3.2,n.stroke(),n.beginPath(),n.moveTo(-i*.14,i*.08),n.lineTo(0,-i*.32),n.lineTo(i*.16,i*.08),n.closePath(),n.fillStyle=r.orange,n.fill(),n.restore(),Lt(n,0,0,i*1.08,i*.92,{points:18,wobble:.05,seed:31}),tt(n,-i*1.2,-i,i*2.4,i*2,r.orange,{alpha:.98,blooms:5,seed:19,variationHex:r.orangeLight}),n.strokeStyle=_.ink,n.lineWidth=3.6,n.stroke(),n.fillStyle=_.pandaCream,Lt(n,d*i*.32,i*.14,i*.52,i*.42,{points:12,wobble:.06,seed:4}),n.fill(),Lt(n,-d*i*.35,i*.22,i*.36,i*.3,{points:10,wobble:.05,seed:8}),n.fill(),n.fillStyle=_.pandaCream,n.beginPath(),n.ellipse(d*i*.32,-i*.34,i*.16,i*.1,d*-.2,0,Math.PI*2),n.ellipse(-d*i*.18,-i*.32,i*.14,i*.09,d*.2,0,Math.PI*2),n.fill(),n.fillStyle=_.pandaCream,n.beginPath(),n.ellipse(d*i*.28,i*.26,i*.38,i*.26,0,0,Math.PI*2),n.fill(),n.strokeStyle=_.ink,n.fillStyle=_.ink,n.lineWidth=3.2,n.lineCap="round";const u=-i*.05,f=d*i*.42,g=-d*i*.04;s==="happy"||s==="sleep"||s==="cuddle"?(n.beginPath(),n.arc(f,u+3,i*.11,Math.PI*1.15,Math.PI*1.85),n.stroke(),n.beginPath(),n.arc(g,u+4,i*.11,Math.PI*1.15,Math.PI*1.85),n.stroke()):s==="kiss"?(n.beginPath(),n.arc(f,u+3,i*.11,Math.PI*1.1,Math.PI*1.9),n.stroke(),n.beginPath(),n.arc(g,u+4,i*.1,Math.PI*1.1,Math.PI*1.9),n.stroke()):(n.beginPath(),n.arc(f,u,i*.09,0,Math.PI*2),n.arc(g,u+2,i*.09,0,Math.PI*2),n.fill(),n.fillStyle="#ffffff",n.beginPath(),n.arc(f+d*2,u-2,i*.032,0,Math.PI*2),n.arc(g+d*2,u,i*.032,0,Math.PI*2),n.fill()),n.fillStyle=Ie(_.pandaBlush,s==="kiss"||s==="cuddle"?.65:.42),n.beginPath(),n.ellipse(f+d*i*.08,u+i*.24,i*.18,i*.11,0,0,Math.PI*2),n.ellipse(g-d*i*.12,u+i*.24,i*.16,i*.1,0,0,Math.PI*2),n.fill(),n.fillStyle=_.ink,n.beginPath(),n.ellipse(d*i*.34,i*.18,i*.09,i*.07,0,0,Math.PI*2),n.fill(),n.strokeStyle=_.ink,n.lineWidth=2.6,s==="laugh"?(n.fillStyle="#c45b4d",n.beginPath(),n.arc(d*i*.3,i*.32,i*.16,0,Math.PI),n.closePath(),n.fill(),n.stroke()):s==="kiss"?(n.beginPath(),n.arc(d*i*.56,i*.28,i*.08,-Math.PI*.4,Math.PI*.6),n.stroke()):(n.beginPath(),n.moveTo(d*i*.2,i*.32),n.quadraticCurveTo(d*i*.32,i*.44,d*i*.44,i*.32),n.stroke()),c&&(n.save(),n.translate(-d*i*.44,-i*.66),n.fillStyle=_.treeGreen,n.strokeStyle=_.ink,n.lineWidth=1.8,n.beginPath(),n.ellipse(-10,-4,12,6,-.5,0,Math.PI*2),n.fill(),n.stroke(),n.beginPath(),n.ellipse(10,-4,12,6,.5,0,Math.PI*2),n.fill(),n.stroke(),n.fillStyle=_.xmasRed,n.beginPath(),n.arc(0,-1,5.5,0,Math.PI*2),n.fill(),n.stroke(),n.restore()),h&&(n.save(),n.fillStyle=l,n.strokeStyle=_.ink,n.lineWidth=2.6,n.beginPath(),n.roundRect(-i*.65,i*.7,i*1.3,i*.28,10),n.fill(),n.stroke(),n.restore()),n.restore()}function mp(n,e,t={}){const r=document.createElement("canvas");r.width=512,r.height=512;const s=r.getContext("2d");s.lineCap="round",s.lineJoin="round";const{scarfColor:a=_.xmasRed,holly:o=!1,showScarf:h=!1}=t;if(n==="armsUp")ln(s,[{x:265,y:375},{x:430,y:390},{x:390,y:205}],48,36,e,24),s.beginPath(),s.moveTo(200,210),s.quadraticCurveTo(300,195,315,320),s.quadraticCurveTo(318,415,255,425),s.lineTo(185,425),s.quadraticCurveTo(175,320,200,210),s.closePath(),tt(s,165,195,165,240,e.orange,{alpha:.98,seed:25,variationHex:e.orangeLight}),s.strokeStyle=_.ink,s.lineWidth=3.6,s.stroke(),s.fillStyle=e.brown,s.beginPath(),s.moveTo(192,235),s.quadraticCurveTo(255,235,260,320),s.quadraticCurveTo(260,415,255,435),s.lineTo(298,435),s.quadraticCurveTo(300,412,282,405),s.lineTo(250,398),s.lineTo(235,435),s.lineTo(176,435),s.quadraticCurveTo(170,405,192,398),s.closePath(),s.fill(),s.stroke(),Pn(s,224,178,56,e,"laugh",{facingRight:!1,holly:o}),s.fillStyle=e.brown,s.beginPath(),s.moveTo(198,250),s.quadraticCurveTo(150,185,128,125),s.quadraticCurveTo(124,96,152,102),s.quadraticCurveTo(168,130,205,205),s.closePath(),s.fill(),s.stroke(),s.beginPath(),s.moveTo(235,245),s.quadraticCurveTo(252,175,258,118),s.quadraticCurveTo(262,92,286,102),s.quadraticCurveTo(286,145,258,245),s.closePath(),s.fill(),s.stroke(),s.fillStyle=_.pandaCream,s.beginPath(),s.arc(146,114,5,0,Math.PI*2),s.arc(272,114,5,0,Math.PI*2),s.fill(),h&&(s.fillStyle=a,s.strokeStyle=_.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(184,228,86,20,9),s.fill(),s.stroke());else if(n==="stretch")ln(s,[{x:145,y:318},{x:112,y:215},{x:245,y:120}],48,36,e,44),s.beginPath(),s.moveTo(118,358),s.quadraticCurveTo(110,255,205,270),s.quadraticCurveTo(275,285,310,352),s.lineTo(310,415),s.lineTo(118,415),s.closePath(),tt(s,110,255,210,170,e.orange,{alpha:.98,seed:28,variationHex:e.orangeLight}),s.strokeStyle=_.ink,s.lineWidth=3.6,s.stroke(),s.fillStyle=e.brown,s.beginPath(),s.moveTo(118,365),s.quadraticCurveTo(185,388,285,392),s.lineTo(378,385),s.quadraticCurveTo(405,384,405,405),s.quadraticCurveTo(400,424,365,424),s.lineTo(132,424),s.quadraticCurveTo(106,422,118,365),s.closePath(),s.fill(),s.stroke(),s.beginPath(),s.moveTo(312,390),s.quadraticCurveTo(368,352,384,326),s.quadraticCurveTo(402,322,402,344),s.quadraticCurveTo(382,378,336,408),s.closePath(),s.fill(),s.stroke(),Pn(s,318,316,56,e,"laugh",{facingRight:!0,holly:o,showScarf:h,scarfColor:a});else if(n==="sitBack")ln(s,[{x:235,y:372},{x:118,y:392},{x:96,y:278}],48,30,e,23),Lt(s,272,336,98,86,{points:18,wobble:.06,seed:23}),tt(s,165,240,215,190,e.orange,{alpha:.98,seed:23,variationHex:e.orangeLight}),s.strokeStyle=_.ink,s.lineWidth=3.6,s.stroke(),s.save(),s.translate(274,216),s.beginPath(),s.moveTo(-48,-14),s.lineTo(-56,-78),s.lineTo(-14,-44),s.closePath(),s.fillStyle=e.orange,s.fill(),s.stroke(),s.beginPath(),s.moveTo(46,-14),s.lineTo(54,-76),s.lineTo(14,-44),s.closePath(),s.fill(),s.stroke(),Lt(s,0,0,62,54,{points:16,wobble:.05,seed:77}),tt(s,-68,-60,136,120,e.orange,{alpha:.98,seed:77,variationHex:e.orangeLight}),s.strokeStyle=_.ink,s.lineWidth=3.6,s.stroke(),s.restore(),h&&(s.fillStyle=a,s.strokeStyle=_.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(222,258,104,24,12),s.fill(),s.stroke(),s.beginPath(),s.roundRect(284,276,22,56,8),s.fill(),s.stroke());else if(n==="sleep")Lt(s,255,345,118,76,{points:20,wobble:.05,seed:91}),tt(s,130,265,250,165,e.orange,{alpha:.98,seed:91,variationHex:e.orangeLight}),s.strokeStyle=_.ink,s.lineWidth=3.6,s.stroke(),s.fillStyle=e.brown,s.beginPath(),s.ellipse(255,405,86,22,0,0,Math.PI),s.fill(),s.stroke(),ln(s,[{x:145,y:368},{x:240,y:425},{x:360,y:362}],42,32,e,93),Pn(s,304,314,52,e,"sleep",{facingRight:!0,holly:o});else if(n==="cuddle"||n==="kiss"||n==="watchTV"||n==="eat"||n==="eatPizza"||n==="eatBurger"||n==="eatSushi"||n==="cooking"||n==="reading"||n==="gaming"||n==="drawing"||n==="music"||n==="tea"){if(ln(s,[{x:205,y:382},{x:96,y:392},{x:90,y:274}],46,32,e,52),Lt(s,250,326,86,94,{points:16,wobble:.05,seed:63}),tt(s,158,224,185,200,e.orange,{alpha:.98,seed:63,variationHex:e.orangeLight}),s.strokeStyle=_.ink,s.lineWidth=3.6,s.stroke(),s.fillStyle=e.brown,s.beginPath(),s.ellipse(282,355,44,62,.15,0,Math.PI*2),s.fill(),s.stroke(),s.beginPath(),s.ellipse(295,412,26,16,0,0,Math.PI*2),s.fill(),s.stroke(),s.beginPath(),s.ellipse(242,412,26,16,0,0,Math.PI*2),s.fill(),s.stroke(),n==="eat")s.fillStyle=_.grassGreen,s.strokeStyle=_.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(306,304,14,72,6),s.fill(),s.stroke(),s.fillStyle=_.grassLight,s.beginPath(),s.ellipse(324,314,16,7,-.4,0,Math.PI*2),s.fill(),s.stroke();else if(n==="eatPizza")s.save(),s.translate(332,336),s.rotate(-.22),s.fillStyle="#e5a95e",s.strokeStyle=_.ink,s.lineWidth=2.6,s.beginPath(),s.moveTo(-28,-24),s.lineTo(28,-24),s.lineTo(0,32),s.closePath(),s.fill(),s.stroke(),s.fillStyle="#d95742",s.beginPath(),s.moveTo(-20,-14),s.lineTo(20,-14),s.lineTo(0,24),s.closePath(),s.fill(),s.fillStyle="#faf0d6",s.beginPath(),s.arc(-6,-6,6,0,Math.PI*2),s.arc(8,-2,5.5,0,Math.PI*2),s.arc(0,8,5,0,Math.PI*2),s.fill(),s.fillStyle=_.grassGreen,s.beginPath(),s.ellipse(2,-10,6,3.5,.3,0,Math.PI*2),s.fill(),s.restore();else if(n==="eatBurger")s.save(),s.translate(334,336),s.fillStyle="#dfaa68",s.strokeStyle=_.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(-26,4,52,13,6),s.fill(),s.stroke(),s.fillStyle="#6b3e28",s.fillRect(-26,-5,52,10),s.strokeRect(-26,-5,52,10),s.fillStyle="#89ad65",s.fillRect(-28,-10,56,6),s.fillStyle="#e5b16c",s.beginPath(),s.arc(0,-9,26,Math.PI,0),s.closePath(),s.fill(),s.stroke(),s.restore();else if(n==="eatSushi")s.save(),s.translate(334,338),s.fillStyle=_.paperLight,s.strokeStyle=_.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(-22,0,44,18,8),s.fill(),s.stroke(),s.fillStyle="#eb7a54",s.beginPath(),s.roundRect(-24,-10,48,13,6),s.fill(),s.stroke(),s.fillStyle="#2d2b28",s.fillRect(-5,-10,10,28),s.restore();else if(n==="cooking")s.save(),s.translate(332,342),s.fillStyle="#c85a48",s.strokeStyle=_.ink,s.lineWidth=2.6,s.beginPath(),s.arc(0,0,28,0,Math.PI),s.closePath(),s.fill(),s.stroke(),s.strokeStyle=_.woodWarm,s.lineWidth=6,s.beginPath(),s.moveTo(4,-2),s.lineTo(22,-32),s.stroke(),s.strokeStyle=_.ink,s.lineWidth=2,s.stroke(),s.restore();else if(n==="reading"){s.save(),s.translate(332,336),s.rotate(-.18),s.fillStyle="#c45b43",s.strokeStyle=_.ink,s.lineWidth=2.8,s.beginPath(),s.roundRect(-42,-26,84,52,6),s.fill(),s.stroke(),s.fillStyle=_.paperLight,s.beginPath(),s.roundRect(-36,-22,34,42,3),s.roundRect(2,-22,34,42,3),s.fill(),s.stroke(),s.lineWidth=1.6,s.strokeStyle=_.inkSoft;for(let u=0;u<3;u++)s.beginPath(),s.moveTo(-29,-11+u*10),s.lineTo(-9,-11+u*10),s.moveTo(9,-11+u*10),s.lineTo(29,-11+u*10),s.stroke();s.restore()}else n==="gaming"?(s.save(),s.translate(332,338),s.rotate(-.14),s.fillStyle="#7b8f9e",s.strokeStyle=_.ink,s.lineWidth=2.8,s.beginPath(),s.roundRect(-34,-26,68,52,12),s.fill(),s.stroke(),s.fillStyle="#cfe2b8",s.beginPath(),s.roundRect(-24,-18,48,26,5),s.fill(),s.stroke(),s.strokeStyle=_.ink,s.lineWidth=3,s.beginPath(),s.moveTo(-18,16),s.lineTo(-8,16),s.moveTo(-13,11),s.lineTo(-13,21),s.stroke(),s.fillStyle=_.xmasRed,s.beginPath(),s.arc(16,15,3.8,0,Math.PI*2),s.arc(8,19,3.8,0,Math.PI*2),s.fill(),s.restore()):n==="drawing"&&(s.save(),s.translate(332,336),s.rotate(-.12),s.fillStyle=_.paperLight,s.strokeStyle=_.ink,s.lineWidth=2.8,s.beginPath(),s.roundRect(-36,-28,72,56,6),s.fill(),s.stroke(),s.fillStyle=Ie(_.pandaOrange,.55),s.beginPath(),s.arc(-6,-2,11,0,Math.PI*2),s.fill(),s.save(),s.translate(22,-16),s.rotate(.6),s.fillStyle=_.starYellow,s.strokeStyle=_.ink,s.lineWidth=2.2,s.beginPath(),s.roundRect(-5,-26,10,44,3),s.fill(),s.stroke(),s.fillStyle=_.paperLight,s.beginPath(),s.moveTo(-5,18),s.lineTo(5,18),s.lineTo(0,28),s.closePath(),s.fill(),s.stroke(),s.restore(),s.restore());const l=n==="kiss"?"kiss":n==="cuddle"||n==="music"||n==="tea"?"cuddle":n==="watchTV"||n==="reading"||n==="gaming"||n==="drawing"?"open":"happy",c=n==="kiss"?286:268,d=n==="kiss"?228:222;Pn(s,c,d,58,e,l,{facingRight:!0,holly:o,showScarf:h,scarfColor:a}),n==="music"&&(s.save(),s.strokeStyle=_.ink,s.lineWidth=7,s.beginPath(),s.arc(c,d-8,56,Math.PI*1.08,Math.PI*1.92),s.stroke(),s.strokeStyle=_.flowerBlue,s.lineWidth=4,s.stroke(),s.fillStyle=_.xmasRed,s.strokeStyle=_.ink,s.lineWidth=2.6,s.beginPath(),s.ellipse(c-48,d+2,14,22,.15,0,Math.PI*2),s.fill(),s.stroke(),s.beginPath(),s.ellipse(c+52,d+4,14,22,-.15,0,Math.PI*2),s.fill(),s.stroke(),s.restore()),n==="tea"&&(s.save(),s.translate(332,338),s.fillStyle=_.xmasCream,s.strokeStyle=_.ink,s.lineWidth=2.6,s.beginPath(),s.roundRect(-20,-18,40,36,8),s.fill(),s.stroke(),s.fillStyle="#c48358",s.beginPath(),s.ellipse(0,-16,17,6,0,0,Math.PI*2),s.fill(),s.stroke(),s.beginPath(),s.arc(20,0,8,-Math.PI/2,Math.PI/2),s.stroke(),s.restore())}else{const l=n==="walk"?14:0;ln(s,[{x:175,y:318},{x:76,y:300},{x:88,y:172}],48,34,e,14),s.fillStyle=e.brown,s.strokeStyle=_.ink,s.lineWidth=3.6;const c=[{x:185-l,y:355},{x:225+l,y:358},{x:288-l,y:355},{x:326+l,y:358}];for(const d of c)s.beginPath(),s.roundRect(d.x-16,d.y-10,32,76,14),s.fill(),s.stroke();Lt(s,258,315,108,66,{points:18,wobble:.05,seed:12}),tt(s,142,240,232,150,e.orange,{alpha:.98,seed:12,variationHex:e.orangeLight}),s.strokeStyle=_.ink,s.lineWidth=3.6,s.stroke(),s.fillStyle=e.brown,s.beginPath(),s.ellipse(258,362,86,22,0,0,Math.PI),s.fill(),Pn(s,336,236,58,e,"open",{facingRight:!0,holly:o,showScarf:h,scarfColor:a})}return r}class ho{constructor(e){this.id=e.id,this.name=e.name,this.gender=e.gender||"♀",this.personality=e.personality||null,this.needs=e.needs||{energy:80,hunger:75,affection:80,fun:75,comfort:80},this.currentActivityLabel="",this.colors=e.colors,this.scarfColor=e.scarfColor||_.xmasRed,this.holly=!!e.holly,this.showScarf=!!e.showScarf,this.scale=e.scale||1,this.group=new zi,this.group.userData.pandaId=this.id,this.group.userData.interactableType="panda";const t=document.createElement("canvas");t.width=160,t.height=48;const i=t.getContext("2d"),r=i.createRadialGradient(80,24,6,80,24,72);r.addColorStop(0,"rgba(38, 27, 21, 0.24)"),r.addColorStop(1,"rgba(38, 27, 21, 0)"),i.fillStyle=r,i.fillRect(0,0,160,48),this.shadowMesh=new gt(new Ot(2*this.scale,.56*this.scale),new Zt({map:vn(t),transparent:!0,depthWrite:!1})),this.shadowMesh.position.set(0,-.82*this.scale,-.05),this.group.add(this.shadowMesh),this._poseTextures=new Map,this.currentPose="stand",this.facingRight=!0,this.bounceTimer=0,this.phaseOffset=Math.random()*Math.PI*2,this.walkFrameTimer=0;const s=this._getPoseTexture("stand");this.spriteMesh=new gt(new Ot(2.5*this.scale,2.5*this.scale),new Zt({map:s,transparent:!0,depthWrite:!1})),this.spriteMesh.userData.pandaId=this.id,this.spriteMesh.userData.interactableType="panda",this.group.add(this.spriteMesh),this.x=e.x||0,this.y=e.y||-1.5,this.z=e.z||2,this.targetX=this.x,this.targetY=this.y,this.speed=e.speed||1.6,this.group.position.set(this.x,this.y,this.z)}_getPoseTexture(e){const t=`${e}_${this.showScarf?1:0}_${this.holly?1:0}`;if(!this._poseTextures.has(t)){const i=mp(e,this.colors,{scarfColor:this.scarfColor,holly:this.holly,showScarf:this.showScarf});this._poseTextures.set(t,vn(i))}return this._poseTextures.get(t)}setAccessory(e={}){e.showScarf!==void 0&&(this.showScarf=e.showScarf),e.holly!==void 0&&(this.holly=e.holly),this.spriteMesh.material.map=this._getPoseTexture(this.currentPose),this.spriteMesh.material.needsUpdate=!0}setPose(e){this.currentPose!==e&&(this.currentPose=e,this.spriteMesh.material.map=this._getPoseTexture(e),this.spriteMesh.material.needsUpdate=!0)}setFacing(e){this.facingRight=e}triggerBounce(e=1){this.bounceTimer=.55*e}getHitTarget(){return this.spriteMesh}setPosition(e,t,i=this.z){this.x=e,this.y=t,this.z=i,this.targetX=e,this.targetY=t,this.group.position.set(e,t,i)}moveTo(e,t){this.targetX=e,this.targetY=t}update(e,t){var u,f,g,v;const i=this.targetX-this.x,r=this.targetY-this.y,s=Math.hypot(i,r),a=s>.08;if(a){const m=((u=this.needs)==null?void 0:u.energy)??75,p=((f=this.needs)==null?void 0:f.fun)??75,M=m<35?.68:p>76?1.22:1,A=Math.min(1,Math.max(.38,s/1.15)),E=Math.min(s,this.speed*M*A*e);this.x+=i/s*E,this.y+=r/s*E,this.facingRight=i>=0,this.walkFrameTimer+=e*(7*M),this.setPose(Math.sin(this.walkFrameTimer)>0?"walk":"stand")}const o=t+this.phaseOffset;let h=this.facingRight?1:-1,l=1,c=0,d=0;if(this.currentPose==="sleep")l=1+Math.sin(o*1.4)*.032,h*=1+Math.sin(o*1.4+Math.PI)*.02;else if(this.currentPose==="armsUp")c=Math.abs(Math.sin(o*4.5))*.14,d=Math.sin(o*3.8)*.06;else if(this.currentPose==="stretch")d=Math.sin(o*2.4)*.04,l=1+Math.sin(o*2.2)*.03;else if(this.currentPose==="cuddle"||this.currentPose==="kiss")d=Math.sin(o*2.1)*.035,c=Math.sin(o*2.1)*.03;else if(a){const m=(((g=this.needs)==null?void 0:g.energy)??75)<35?.06:(((v=this.needs)==null?void 0:v.fun)??75)>76?.16:.12;c=Math.abs(Math.sin(this.walkFrameTimer))*m,d=Math.sin(this.walkFrameTimer)*(m>.13?.055:.035)}else l=1+Math.sin(o*2.3)*.022,h*=1-Math.sin(o*2.3)*.012;if(this.bounceTimer>0){this.bounceTimer=Math.max(0,this.bounceTimer-e);const m=this.bounceTimer/.55;c+=Math.sin(m*Math.PI)*.38,l*=1+Math.sin(m*Math.PI*2)*.09}this.spriteMesh.scale.set(h,l,1),this.spriteMesh.position.y=c,this.spriteMesh.rotation.z=d,this.group.position.set(this.x,this.y,this.z),this.group.position.z=this.z-this.y*.05}}const co={stella:{id:"stella",name:"Stella",gender:"♀",traitsLabel:"Dolce · Ama leggere, il camino, stare vicino a Luna e i pisolini",decay:{energy:1.05,hunger:.72,affection:1.15,fun:.65,comfort:1.1},favorites:{reading:1.55,fireplaceWarm:1.85,cuddle:1.8,kiss:1.45,nap:1.65,gaming:.25,drawing:.55,watchMovie:1.25,snack:1.1,playStretchWave:.85,stargaze:1.2}},luna:{id:"luna",name:"Luna",gender:"♂",traitsLabel:"Creativo · Ama i videogiochi, leggere e disegnare",decay:{energy:.82,hunger:.85,affection:.85,fun:1.25,comfort:.75},favorites:{gaming:1.95,reading:1.6,drawing:1.85,playStretchWave:1.15,watchMovie:1.2,cuddle:1.2,kiss:1.2,fireplaceWarm:.9,nap:.85,snack:1.15,stargaze:1.35}}};function gp(n,e=!1,t="♀"){const i=t==="♀";return e?{label:i?"Addormentata":"Addormentato",icon:"💤"}:n.energy<28?{label:i?"Assonnata":"Assonnato",icon:"😴"}:n.hunger<30?{label:i?"Affamata":"Affamato",icon:"🍎"}:n.affection<32?{label:"Cerca coccole",icon:"🧡"}:n.fun<32?{label:i?"Un po’ annoiata":"Cerca giochi",icon:"🎮"}:n.affection>85&&n.comfort>78?{label:i?"Coccolosa":"Felicissimo",icon:"💕"}:n.fun>82?{label:i?"Ispirata":"Ispirato",icon:"✨"}:n.comfort>82?{label:i?"Rilassata":"Rilassato",icon:"☁️"}:{label:i?"Serena":"Sereno",icon:"😊"}}function _p(n){const e=document.createElement("canvas");e.width=96,e.height=96;const t=e.getContext("2d");if(t.lineJoin="round",t.lineCap="round",n==="heart")t.fillStyle="#e46a64",t.strokeStyle=_.ink,t.lineWidth=4,t.beginPath(),t.moveTo(48,76),t.bezierCurveTo(16,52,12,22,34,20),t.bezierCurveTo(44,19,48,30,48,30),t.bezierCurveTo(48,30,52,19,62,20),t.bezierCurveTo(84,22,80,52,48,76),t.closePath(),t.fill(),t.stroke();else if(n==="sparkle")t.fillStyle=_.starYellow,t.strokeStyle=_.ink,t.lineWidth=3.2,t.beginPath(),t.moveTo(48,14),t.quadraticCurveTo(52,44,82,48),t.quadraticCurveTo(52,52,48,82),t.quadraticCurveTo(44,52,14,48),t.quadraticCurveTo(44,44,48,14),t.closePath(),t.fill(),t.stroke();else if(n==="zzz")t.font='bold 54px "Caveat", cursive',t.fillStyle=_.inkSoft,t.textAlign="center",t.textBaseline="middle",t.fillText("z",48,52);else if(n==="snow")t.fillStyle="#fffcf5",t.strokeStyle="rgba(130, 145, 165, 0.35)",t.lineWidth=2,t.beginPath(),t.arc(48,48,18,0,Math.PI*2),t.fill(),t.stroke();else if(n==="petal")t.fillStyle="#f2a9b4",t.strokeStyle="rgba(92, 52, 56, 0.4)",t.lineWidth=2,t.beginPath(),t.ellipse(48,48,22,12,.4,0,Math.PI*2),t.fill(),t.stroke();else if(n==="leaf")t.fillStyle="#d46b2f",t.strokeStyle=_.ink,t.lineWidth=3,t.beginPath(),t.ellipse(48,48,22,13,-.5,0,Math.PI*2),t.fill(),t.stroke();else if(n==="firefly"){const i=t.createRadialGradient(48,48,4,48,48,40);i.addColorStop(0,"rgba(255, 236, 130, 0.95)"),i.addColorStop(.45,"rgba(245, 210, 90, 0.45)"),i.addColorStop(1,"rgba(245, 210, 90, 0)"),t.fillStyle=i,t.fillRect(0,0,96,96)}else n==="apple"?(t.fillStyle="#d95747",t.strokeStyle=_.ink,t.lineWidth=4,t.beginPath(),t.arc(48,54,24,0,Math.PI*2),t.fill(),t.stroke(),t.fillStyle=_.grassGreen,t.beginPath(),t.ellipse(58,26,13,7,-.5,0,Math.PI*2),t.fill(),t.stroke()):n==="note"?(t.font="bold 58px sans-serif",t.fillStyle=_.inkSoft,t.textAlign="center",t.textBaseline="middle",t.fillText("♪",48,50)):n==="book"?(t.font="48px sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText("📖",48,50)):n==="gamepad"?(t.font="48px sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText("🎮",48,50)):n==="pencil"?(t.font="48px sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText("✏️",48,50)):n==="star"?Ze(t,48,48,30,{fill:_.starYellow,stroke:_.ink,lineWidth:3.4,seed:23}):n==="moon"&&Dt(t,48,48,28,{fill:_.moonYellow,stroke:_.ink,lineWidth:3.4,angle:-.45});return e}class vp{constructor(e){this.parent=e,this.group=new zi,this.group.position.z=12,this.parent.add(this.group),this._textures=new Map,this._active=[],this._ambient=[]}_getTex(e){return this._textures.has(e)||this._textures.set(e,vn(_p(e))),this._textures.get(e)}_getBubbleTex(e){const t=`bubble_${e}`;if(!this._textures.has(t)){const i=document.createElement("canvas");i.width=128,i.height=128;const r=i.getContext("2d");r.lineJoin="round",r.lineCap="round",r.fillStyle=_.paperLight,r.strokeStyle=_.ink,r.lineWidth=3.2,r.beginPath(),r.arc(46,108,6,0,Math.PI*2),r.fill(),r.stroke(),r.beginPath(),r.arc(56,94,9,0,Math.PI*2),r.fill(),r.stroke(),r.beginPath(),r.roundRect(22,18,84,66,30),r.fill(),r.stroke(),r.font="40px sans-serif",r.textAlign="center",r.textBaseline="middle",r.fillText(e,64,52),this._textures.set(t,vn(i))}return this._textures.get(t)}spawnThoughtBubble(e,t,i,r=3,s=.85){const a=new Zt({map:this._getBubbleTex(e),transparent:!0,opacity:1,depthWrite:!1}),o=new gt(new Ot(s,s),a);o.position.set(t,i,.3),this.group.add(o),this._active.push({mesh:o,vx:0,vy:.14,age:0,life:r,wobble:Math.random()*Math.PI*2})}spawnEmote(e,t,i,r={}){const{count:s=1,scale:a=.55,vx:o=0,vy:h=.9,life:l=1.6}=r;for(let c=0;c<s;c++){const d=new Zt({map:this._getTex(e),transparent:!0,opacity:1,depthWrite:!1}),u=new gt(new Ot(a,a),d),f=s>1?(Math.random()-.5)*1.1:0,g=s>1?Math.random()*.45:0;u.position.set(t+f,i+g,Math.random()*.2),this.group.add(u),this._active.push({mesh:u,vx:o+(Math.random()-.5)*.45,vy:h+Math.random()*.35,age:0,life:l*(.85+Math.random()*.3),wobble:Math.random()*Math.PI*2})}}configureAmbient(e,t,i={width:18,height:10}){for(const s of this._ambient)this.group.remove(s.mesh),s.mesh.geometry.dispose(),s.mesh.material.dispose();if(this._ambient=[],!e||t<=0)return;const r=this._getTex(e);for(let s=0;s<t;s++){const a=e==="snow"?.16+Math.random()*.16:.26+Math.random()*.18,o=new Zt({map:r,transparent:!0,opacity:e==="firefly"?.75:.85,depthWrite:!1}),h=new gt(new Ot(a,a),o);h.position.set((Math.random()-.5)*i.width,(Math.random()-.5)*i.height,-1),this.group.add(h),this._ambient.push({mesh:h,type:e,speedY:e==="firefly"?0:-(.55+Math.random()*.65),speedX:e==="firefly"?(Math.random()-.5)*.35:(Math.random()-.5)*.45,phase:Math.random()*Math.PI*2,bounds:i})}}update(e,t){for(let i=this._active.length-1;i>=0;i--){const r=this._active[i];if(r.age+=e,r.age>=r.life){this.group.remove(r.mesh),r.mesh.geometry.dispose(),r.mesh.material.dispose(),this._active.splice(i,1);continue}const s=r.age/r.life;r.mesh.position.x+=(r.vx+Math.sin(t*3.5+r.wobble)*.25)*e,r.mesh.position.y+=r.vy*e,r.mesh.material.opacity=s<.7?1:(1-s)/.3;const a=s<.18?.5+s/.18*.6:1.05;r.mesh.scale.setScalar(a)}for(const i of this._ambient)i.type==="firefly"?(i.mesh.position.x+=Math.sin(t*.9+i.phase)*.22*e,i.mesh.position.y+=Math.cos(t*.75+i.phase)*.16*e,i.mesh.material.opacity=.25+.65*Math.abs(Math.sin(t*1.8+i.phase))):(i.mesh.position.x+=(i.speedX+Math.sin(t*1.4+i.phase)*.35)*e,i.mesh.position.y+=i.speedY*e,i.mesh.rotation.z+=Math.sin(t+i.phase)*e*.6,i.mesh.position.y<-i.bounds.height*.55&&(i.mesh.position.y=i.bounds.height*.55,i.mesh.position.x=(Math.random()-.5)*i.bounds.width))}}class Sp{constructor({pandas:e,registry:t,bus:i,effects:r,audio:s,timeSystem:a,memory:o,episodic:h}){this.pandas=e,this.registry=t,this.bus=i,this.effects=r,this.audio=s,this.timeSystem=a,this.memory=o,this.episodic=h,this.scene=null,this.season=null,this.currentActivity=null,this.activitySpec=null,this.timer=0,this.emoteTimer=0,this.arrived=!1,this.yawnTimer=14,this.initiativeTimer=42,this.thoughtTimer=14,this.glanceTimer=10,this.danceTimer=0,this.danceBeat=0,this.cursorWorld=null,this.relationshipState="cozy",this.relationshipTimer=68,this.goalChain=null,this.goalCooldown=125,this.chaseState=null,this.subState=null,this.saveTimer=0,this.uiEmitTimer=0,this.soloStates=new Map,this._syncMoods()}attachScene(e,t){if(this.scene=e,this.season=t,this.soloStates.clear(),this.episodic&&(this.episodic.remember("visitRoom",`In ${e.id}`,{room:e.id}),["pizzeria","burgeria","sushi"].includes(e.id))){const r=e.id==="pizzeria"?"Cena in Pizzeria 🍕":e.id==="burgeria"?"Cena in Hamburgeria 🍔":"Cena al Sushi 🍣";this.episodic.remember("dinner",r,{venue:e.id})}const i=Math.round((this.timeSystem.hour%24+24)%24*60)%1440;if(Math.floor(i/60)===11&&i%60===11){this.startSpecial1111Kiss(!0),this._emitStatus();return}if(this.chaseState){this.currentActivity={id:"chase-bite",label:"Stella vuole mordere Luna! 🦷"},this.bus.emit("activity:changed",{id:"chase-bite",label:this.currentActivity.label}),this.pandas[0].speed=3.1,this.pandas[1].speed=2.65,this._emitStatus();return}e.id==="bedroom"?this.startActivity("nap",!0):e.id==="city"?this.startActivity(e._showTimer>0?"watchFireworks":"cityWalk",!0):e.id==="pizzeria"?this.startActivity("dinnerPizza",!0):e.id==="burgeria"?this.startActivity("dinnerBurger",!0):e.id==="sushi"?this.startActivity("dinnerSushi",!0):e.id==="kitchen"?this.startActivity("cookTogether",!0):e.id==="onsen"||e.id==="veranda"?this.startActivity("cuddle",!0):t.id==="december-christmas"&&e.id==="christmas-house"?this.startSoloSplit(!0):this.timeSystem.getDaylight()<.3?this.startActivity("stargaze",!0):this.startActivity("playStretchWave",!0),this._emitStatus()}startSoloSplit(e=!1){if(!this.scene)return;const t=this.pandas[0],i=this.pandas[1],r=this._pickSoloActivity(t),s=this._pickSoloActivity(i);this._assignSolo(t,r,e),this._assignSolo(i,s,e),this.currentActivity={id:"solo",label:`${t.name}: ${r.label} · ${i.name}: ${s.label}`},this.activitySpec=null,this.timer=22+Math.random()*14,this.bus.emit("activity:changed",{id:"solo",label:this.currentActivity.label})}_assignSolo(e,t,i=!1){const r=this._getSoloSpotFor(e,t.id);e.moveTo(r.x,r.y),e.currentActivityLabel=t.label,this.soloStates.set(e.id,{activity:t,arrived:i,emoteTimer:1.8+Math.random()*1.5,facing:r.facing??!0}),i&&(e.setPosition(r.x,r.y,e.z),e.setPose(t.pose||"cuddle"),e.setFacing(r.facing??!0)),t.statKey&&this.memory.incrementStat(t.statKey,1),this.episodic&&t.id==="listenMusic"?this.episodic.remember("music",`${e.name} ascolta la musica 🎧`):this.episodic&&t.id==="reading"?this.episodic.remember("reading",`${e.name} legge un libro 📖`):this.episodic&&t.id==="gaming"&&this.episodic.remember("gaming",`${e.name} gioca ai videogiochi 🎮`)}_getSoloSpotFor(e,t){const i=this.scene;return i.id==="christmas-house"?e.id==="stella"?t==="reading"?{x:-.78,y:-.72,facing:!0}:t==="fireplaceWarm"||t==="nap"?{x:-2,y:-1.92,facing:!1}:{x:-.72,y:-.72,facing:!0}:t==="gaming"?{x:.42,y:-.72,facing:!0}:t==="drawing"?{x:.55,y:-2.18,facing:!1}:{x:.45,y:-.72,facing:!1}:i.id==="bedroom"?e.id==="stella"?{...i.getAnchor("bedLeft"),facing:!0}:{...i.getAnchor("bedRight"),facing:!1}:e.id==="stella"?{...i.getAnchor("centerLeft"),facing:!0}:{...i.getAnchor("centerRight"),facing:!1}}_pickSoloActivity(e){var o;const t=e.personality,i=e.needs,r=this.registry.listActivities().filter(h=>h.solo&&h.sceneTypes.includes(this.scene.id));if(r.length===0)return{id:"reading",label:"Legge un libro",pose:"reading",emote:"book",emoteEvery:4.5,effectDelta:{fun:10,comfort:12}};let s=r[0],a=-1/0;for(const h of r){let c=(((o=t==null?void 0:t.favorites)==null?void 0:o[h.id])??1)*22+Math.random()*14;h.id==="gaming"&&i.fun<70&&(c+=(100-i.fun)*.55),h.id==="drawing"&&i.fun<80&&(c+=(100-i.fun)*.42),h.id==="reading"&&i.comfort<85&&(c+=(100-i.comfort)*.35),e.id==="stella"&&h.id==="gaming"&&(c-=35),e.id==="stella"&&i.energy<40&&h.id==="reading"&&(c+=10),c>a&&(a=c,s=h)}return s}startSpecial1111Kiss(e=!1){if(!this.scene)return;this.soloStates.clear(),this.chaseState=null,this.subState=null;const t=this.scene.id==="christmas-house"?this.scene.getAnchor("sofaLeft"):this.scene.id==="bedroom"?this.scene.getAnchor("bedLeft"):this.scene.getAnchor("centerLeft"),i=this.scene.id==="christmas-house"?this.scene.getAnchor("sofaRight"):this.scene.id==="bedroom"?this.scene.getAnchor("bedRight"):this.scene.getAnchor("centerRight"),r=(t.x+i.x)/2;this.pandas[0].moveTo(r-.5,t.y),this.pandas[1].moveTo(r+.5,i.y),e&&(this.pandas[0].setPosition(r-.5,t.y,this.pandas[0].z),this.pandas[1].setPosition(r+.5,i.y,this.pandas[1].z),this.pandas[0].setPose("kiss"),this.pandas[1].setPose("kiss"),this.pandas[0].setFacing(!0),this.pandas[1].setFacing(!1)),this.pandas.forEach(s=>{s.triggerBounce(.6),s.currentActivityLabel="Si danno un bacino speciale"}),this.currentActivity={id:"special1111",label:"Si danno un bacino speciale ✨"},this.activitySpec={poses:["kiss","kiss"],facing:[!0,!1],emote:["heart","star","moon"],emoteEvery:1.5},this.timer=65,this.emoteTimer=.2,this.arrived=e,this.memory.incrementStat("kisses",1),this.memory.addBond(3),this._boostNeeds({affection:25,comfort:16}),this.bus.emit("activity:changed",{id:"special1111",label:this.currentActivity.label}),this._emitStatus()}endSpecial1111AndPickNext(){var t;if(((t=this.currentActivity)==null?void 0:t.id)!=="special1111")return;const e=this._pickNextBehavior();e.type==="solo"?this.startSoloSplit(!1):this.startActivity(e.id,!1)}startPlayfulChase(){var i;if(!this.scene||this.scene.id==="onsen"||this.scene.id==="city"||((i=this.currentActivity)==null?void 0:i.id)==="special1111")return;const e=this.pandas[0],t=this.pandas[1];this.soloStates.clear(),this.chaseState={remaining:16+Math.random()*6,dodgeTimer:.4,roomTimer:5.5,bitten:!1},e.speed=3.1,t.speed=2.65,e.currentActivityLabel="Insegue Luna per morderlo! 🦷",t.currentActivityLabel="Scappa da Stella! 💨",this.currentActivity={id:"chase-bite",label:"Stella vuole mordere Luna! 🦷"},this.effects.spawnThoughtBubble("🦷",e.x,e.y+1.25,2.8,.85),this.effects.spawnThoughtBubble("😱",t.x,t.y+1.25,2.6,.85),this.audio.playBell(),this.bus.emit("activity:changed",{id:"chase-bite",label:this.currentActivity.label}),this.bus.emit("toast","Stella vuole mordere Luna! 🦷"),this._emitStatus()}_endPlayfulChase(e=!1){if(this.chaseState=null,this.pandas[0].speed=1.6,this.pandas[1].speed=1.6,e)this.episodic&&this.episodic.remember("bite","Stella ha morso Luna! 🦷"),this._startMakeUpSequence();else{const t=this._pickNextBehavior();t.type==="solo"?this.startSoloSplit(!1):this.startActivity(t.id,!1)}}_startMakeUpSequence(){const e=this.pandas[0],t=this.pandas[1];this.soloStates.clear(),this.subState={kind:"makeup",phase:"pout",timer:5.5},t.setFacing(!0),t.moveTo(Math.min(this.scene.bounds.maxX-.5,e.x+1.45),t.y),t.setPose("stand"),t.currentActivityLabel="Fa un po’ il broncio… 😤",e.currentActivityLabel="Guarda Luna dispiaciuta…",this.currentActivity={id:"makeup-pout",label:"Luna fa un po’ il broncio… 😤"},this.effects.spawnThoughtBubble("😤",t.x,t.y+1.25,3,.85),this.bus.emit("activity:changed",{id:"makeup-pout",label:this.currentActivity.label}),this._emitStatus()}triggerInitiative(){var a;if(!this.scene||this.scene.id==="bedroom"||((a=this.currentActivity)==null?void 0:a.id)==="special1111")return;const e=this.pandas[0],t=this.pandas[1],i=["christmas-house","kitchen","orchard-garden","outdoor"].includes(this.scene.id),r=this.relationshipState==="playful"?.55:this.relationshipState==="cozy"?.16:.22;if(i&&Math.random()<r){this.startPlayfulChase();return}if((this.scene.id==="christmas-house"||this.scene.id==="outdoor"||this.scene.id==="orchard-garden")&&Math.random()<.5){this.soloStates.clear(),this.currentActivity={id:"initiative-draw",label:"Luna mostra un disegno a Stella ✏️"},this.activitySpec={poses:["cuddle","drawing"],facing:[!0,!1],emote:"heart",emoteEvery:2.6};const o=(e.x+t.x)/2,h=(e.y+t.y)/2;t.moveTo(o+.58,h),e.moveTo(o-.58,h),this.effects.spawnThoughtBubble("✏️",t.x,t.y+1.25,3),setTimeout(()=>{this.effects.spawnThoughtBubble("❤️",e.x,e.y+1.25,2.8),e.triggerBounce(.6),this.audio.playPet()},1300),this.timer=7.5,this.arrived=!1,this._boostNeeds({fun:10,affection:12}),this.memory.addBond(1),this.episodic&&this.episodic.remember("showedDrawing","Luna ha mostrato un disegno ✏️")}else this.soloStates.clear(),this.currentActivity={id:"initiative-cuddle",label:"Stella si appoggia dolce a Luna 🧡"},this.activitySpec={poses:["cuddle","cuddle"],facing:[!0,!1],emote:"heart",emoteEvery:2.4},t.moveTo(t.x,t.y),e.moveTo(t.x-.54,t.y),this.effects.spawnThoughtBubble("🧡",e.x,e.y+1.25,3),setTimeout(()=>{this.effects.spawnThoughtBubble("💕",t.x,t.y+1.25,2.8),this.audio.playPet()},1200),this.timer=8,this.arrived=!1,this._boostNeeds({affection:16,comfort:12}),this.memory.addBond(1);this.bus.emit("activity:changed",{id:this.currentActivity.id,label:this.currentActivity.label}),this._emitStatus()}_emitThoughtBubbleForNeed(){if(!this.scene||this.scene.id==="bedroom")return;const e=this.scene.id,t=this.pandas[Math.random()<.5?0:1];let i=null;e==="onsen"?i=Math.random()<.5?"♨️":"🧡":e==="city"?i=Math.random()<.5?"🎆":"🌙":e==="pizzeria"?i="🍕":e==="burgeria"?i="🍔":e==="sushi"?i="🍣":e==="kitchen"?i=Math.random()<.5?"☕":"🥧":t.needs.hunger<45?i="🍎":t.needs.energy<40?i="😴":t.needs.affection<50?i="🧡":t.id==="luna"&&t.needs.fun<60&&(e==="christmas-house"||e==="outdoor"||e==="orchard-garden")?i=Math.random()<.5?"🎮":"✏️":t.id==="stella"&&e==="christmas-house"?i=Math.random()<.5?"📖":"🔥":i="✨",i&&this.effects.spawnThoughtBubble(i,t.x,t.y+1.28,3,.8)}startActivity(e,t=!1){if(!this.scene)return;const i=this.registry.getActivity(e);if(!i||i.solo)return;this.soloStates.clear(),this.currentActivity=i,this.activitySpec=i.setup({pandas:this.pandas,scene:this.scene,season:this.season});const[r,s]=i.duration||[16,26];if(this.timer=Math.max(16,r)+Math.random()*Math.max(6,s-r),this.emoteTimer=1.2,this.arrived=!1,this.pandas.forEach(a=>{a.currentActivityLabel=i.label}),t&&(this.pandas.forEach((a,o)=>{var h,l;a.setPosition(a.targetX,a.targetY,a.z),(h=this.activitySpec.poses)!=null&&h[o]&&a.setPose(this.activitySpec.poses[o]),((l=this.activitySpec.facing)==null?void 0:l[o])!==void 0&&a.setFacing(this.activitySpec.facing[o])}),this.arrived=!0),e==="kiss")this.memory.incrementStat("kisses",1),this.memory.addBond(2),this._boostNeeds({affection:18,comfort:10}),this.episodic&&this.episodic.remember("kiss","Un dolce bacino 💋");else if(e==="cuddle"||e==="groomEachOther")this.memory.addBond(1),this._boostNeeds({affection:14,comfort:14});else if(e==="danceTogether")this.danceTimer=.2,this.danceBeat=0,this.memory.addBond(2),this._boostNeeds({fun:26,affection:14,energy:-8}),this.episodic&&this.episodic.remember("dance","Hanno ballato insieme 💃🕺"),this.audio.playSparkle();else if(e==="teaTime")this._boostNeeds({comfort:22,affection:10,hunger:8}),this.episodic&&this.episodic.remember("tea","Tisana calda insieme ☕");else if(e==="cookTogether")this._boostNeeds({hunger:18,fun:16,affection:10}),this.episodic&&this.episodic.remember("cook","Hanno cucinato insieme 👩‍🍳");else if(e==="snack")this._boostNeeds({hunger:26,comfort:6}),this.episodic&&this.episodic.remember("snack","Spuntino insieme 🍎");else if(e==="dinnerPizza"||e==="dinnerBurger"||e==="dinnerSushi"){if(this._boostNeeds({hunger:42,comfort:12,affection:8}),this.memory.addBond(1),this.episodic){const a=e==="dinnerPizza"?"pizzeria":e==="dinnerBurger"?"burgeria":"sushi";this.episodic.remember("dinner",i.label,{venue:a})}}else e==="nap"?this._boostNeeds({energy:12,comfort:10}):e==="playStretchWave"&&(this._boostNeeds({fun:20,affection:8,energy:-6}),this.episodic&&this.episodic.remember("play","Hanno giocato felici ✨"));this.bus.emit("activity:changed",{id:i.id,label:i.label}),this._emitStatus()}_boostNeeds(e,t=null){const i=t?[t]:this.pandas;for(const r of i)for(const[s,a]of Object.entries(e))r.needs[s]!==void 0&&(r.needs[s]=Math.max(5,Math.min(100,r.needs[s]+a)))}_pickNextBehavior(){var f;if(!this.scene||!this.season)return{type:"duo",id:"cuddle"};if(this.scene.id==="bedroom")return{type:"duo",id:"nap"};const e=this.pandas[0],t=this.pandas[1],i=(e.needs.hunger+t.needs.hunger)/2,r=(e.needs.affection+t.needs.affection)/2,s=(e.needs.energy+t.needs.energy)/2,a=this.timeSystem.getPhase(),o=this.registry.listActivities().filter(g=>!g.solo&&g.sceneTypes.includes(this.scene.id)),h=g=>o.some(v=>v.id===g);if(i<34&&h("snack"))return{type:"duo",id:"snack"};if((s<26||a==="night"&&Math.random()<.45)&&h("nap"))return{type:"duo",id:"nap"};if(r<38&&(h("kiss")||h("cuddle")))return{type:"duo",id:Math.random()<.45&&h("kiss")?"kiss":"cuddle"};if(this.scene.id==="christmas-house"&&Math.random()<.48&&((f=this.currentActivity)==null?void 0:f.id)!=="solo")return{type:"solo"};if(o.length===0)return{type:"duo",id:"cuddle"};const l=this.season.activityWeights||{};let c=0;const d=o.map(g=>{var m,p,M,A,E;let v=l[g.id]??1;return v*=((((p=(m=e.personality)==null?void 0:m.favorites)==null?void 0:p[g.id])??1)+(((A=(M=t.personality)==null?void 0:M.favorites)==null?void 0:A[g.id])??1))/2,g.id===((E=this.currentActivity)==null?void 0:E.id)&&(v*=.25),a==="night"&&(g.id==="stargaze"||g.id==="cuddle"||g.id==="watchMovie")&&(v*=1.5),c+=v,{id:g.id,weight:v}});let u=Math.random()*c;for(const g of d)if(u-=g.weight,u<=0)return{type:"duo",id:g.id};return{type:"duo",id:d[0].id}}triggerSnackAt(e,t){if(!this.scene)return;const i=this.scene.bounds,r=Math.max(i.minX,Math.min(i.maxX,e)),s=Math.max(i.minY,Math.min(i.maxY,t));this.effects.spawnEmote("apple",r,s+.25,{count:1,scale:.55,vy:-.25,life:1.8}),this.audio.playSnack(),this.soloStates.clear(),this.currentActivity={id:"snack",label:"Corrono verso lo spuntino!"},this.activitySpec={poses:["eat","eat"],facing:[!0,!1],emote:"heart",emoteEvery:2.2},this.pandas[0].moveTo(r-.72,s),this.pandas[1].moveTo(r+.72,s),this.pandas.forEach(a=>{a.triggerBounce(.5),a.currentActivityLabel="Corre verso lo spuntino"}),this._boostNeeds({hunger:28,comfort:8,affection:4}),this.memory.incrementStat("snacks",1),this.memory.addBond(1),this.timer=7.5,this.emoteTimer=1.4,this.arrived=!1,this.bus.emit("activity:changed",{id:"snack",label:this.currentActivity.label}),this._emitStatus()}reactToPet(e){const t=e.currentPose==="sleep",i=e.currentPose==="gaming"||e.currentPose==="drawing"||e.currentPose==="reading";return this.memory.incrementStat("pets",1),this.memory.addBond(.6),t?(this.audio.playPet(),this.effects.spawnEmote("heart",e.x,e.y+.85,{count:1,scale:.36}),this.effects.spawnEmote("zzz",e.x+.25,e.y+.95,{count:1,scale:.38}),this._boostNeeds({affection:8,comfort:10},e),`${e.name} fa le fusa nel sonno…`):(e.triggerBounce(1.05),this.audio.playPet(),i?(this.effects.spawnEmote("sparkle",e.x,e.y+1.05,{count:2,scale:.42}),this._boostNeeds({affection:10,fun:8},e),`${e.name} sorride felice!`):(this.effects.spawnEmote("heart",e.x,e.y+1.05,{count:2,scale:.46}),this._boostNeeds({affection:14,comfort:6},e),`${e.name} è felice!`))}setCursorWorld(e,t){this.cursorWorld={x:e,y:t}}getRelationshipLabel(){const e={cozy:{icon:"💕",label:"Sintonizzati"},playful:{icon:"🦷",label:"Dispettosi"},calm:{icon:"☕",label:"Calmi"}};return e[this.relationshipState]||e.cozy}_shiftRelationshipState(e=null){if(e)this.relationshipState=e;else{const i=["cozy","playful","calm"].filter(r=>r!==this.relationshipState);this.relationshipState=i[Math.floor(Math.random()*i.length)]}this.relationshipTimer=36+Math.random()*24,this._emitStatus()}startMultiStepGoal(){var i,r;if(this.chaseState||this.subState||((i=this.currentActivity)==null?void 0:i.id)==="special1111"||((r=this.scene)==null?void 0:r.id)==="bedroom")return;const e=[{id:"apple-pie",title:"Voglia di torta di mele 🥧",steps:[{room:"orchard-garden",activity:"snack",bubble:"🍎",duration:9},{room:"kitchen",activity:"cookTogether",bubble:"🥧",duration:11}]},{id:"draw-stars",title:"Disegnare sotto le stelle ⭐",steps:[{room:"veranda",activity:"stargaze",bubble:"⭐",duration:10},{room:"outdoor",activity:"drawing",bubble:"✏️",duration:10}]}],t=e[Math.floor(Math.random()*e.length)];this.goalChain={...t,index:0,timer:t.steps[0].duration},this._runCurrentGoalStep()}_runCurrentGoalStep(){var t;if(!this.goalChain)return;const e=this.goalChain.steps[this.goalChain.index];if(!e){this.goalChain=null;return}this.goalChain.timer=e.duration,this.bus.emit("toast",`${this.goalChain.title}`),this.effects.spawnThoughtBubble(e.bubble,this.pandas[0].x,this.pandas[0].y+1.3,3,.85),((t=this.scene)==null?void 0:t.id)!==e.room?this.bus.emit("goal:roomSwitch",{roomId:e.room,activity:e.activity}):e.activity==="drawing"?this.startSoloSplit(!1):this.startActivity(e.activity,!1)}_syncMoods(){for(const e of this.pandas)e.mood=gp(e.needs,e.currentPose==="sleep",e.gender)}_emitStatus(){this._syncMoods(),this.bus.emit("memory:updated",{bond:Math.round(this.memory.data.bond),relationship:this.getRelationshipLabel(),stats:{...this.memory.data.stats},episodes:this.episodic?this.episodic.getRecentList(8):[],pandas:this.pandas.map(e=>{var t;return{id:e.id,name:e.name,gender:e.gender,needs:{...e.needs},mood:e.mood,activity:e.currentActivityLabel,traits:((t=e.personality)==null?void 0:t.traitsLabel)||""}})})}update(e){var a,o,h,l,c,d;if(!this.scene||!this.currentActivity||this.scene.id==="car-ride"||this.currentActivity.id==="car-ride")return;for(const u of this.pandas){const f=((a=u.personality)==null?void 0:a.decay)||{energy:.8,hunger:.7,affection:.8,fun:.8},g=u.currentPose==="sleep",v=this.scene.id==="christmas-house"&&Math.abs(u.x+2)<1.5;u.needs.hunger=Math.max(5,u.needs.hunger-e*.22*f.hunger),(u.currentPose==="eatPizza"||u.currentPose==="eatBurger"||u.currentPose==="eatSushi"||u.currentPose==="eat")&&(u.needs.hunger=Math.min(100,u.needs.hunger+e*3.8),u.needs.comfort=Math.min(100,u.needs.comfort+e*.6)),u.needs.affection=Math.max(5,u.needs.affection-e*.2*f.affection),u.needs.fun=Math.max(5,u.needs.fun-e*.24*f.fun),g?(u.needs.energy=Math.min(100,u.needs.energy+e*2.1),u.needs.comfort=Math.min(100,u.needs.comfort+e*.9)):u.needs.energy=Math.max(5,u.needs.energy-e*.18*f.energy),v&&(u.needs.comfort=Math.min(100,u.needs.comfort+e*.8)),u.currentPose==="gaming"||u.currentPose==="drawing"?u.needs.fun=Math.min(100,u.needs.fun+e*1.1):u.currentPose==="reading"&&(u.needs.comfort=Math.min(100,u.needs.comfort+e*.7),u.needs.fun=Math.min(100,u.needs.fun+e*.5)),this.memory.data.pandas[u.id].needs={...u.needs}}const[t,i]=this.pandas;if(t&&i&&(t.needs.affection>80&&(i.needs.affection=Math.min(100,i.needs.affection+e*.22)),i.needs.affection>80&&(t.needs.affection=Math.min(100,t.needs.affection+e*.22)),i.needs.fun>82&&(t.needs.fun=Math.min(100,t.needs.fun+e*.18)),t.needs.comfort>82&&(i.needs.comfort=Math.min(100,i.needs.comfort+e*.18))),t&&i&&!this.chaseState&&this.scene.id!=="car-ride"){const u=i.x-t.x,f=i.y-t.y,g=Math.hypot(u,f);if(g>.01&&g<.56){const v=(.56-g)*.55*e,m=u/g;t.x-=m*v,i.x+=m*v}}if(this.goalChain){if(this.goalChain.timer-=e,this.goalChain.timer<=0)if(this.goalChain.index+=1,this.goalChain.index>=this.goalChain.steps.length)this.episodic&&this.episodic.remember("goalDone",this.goalChain.title),this.memory.addBond(2),this.goalChain=null,this.goalCooldown=68;else{this._runCurrentGoalStep();return}}else if(!this.chaseState&&!this.subState&&this.scene.id!=="bedroom"&&(this.goalCooldown-=e,this.goalCooldown<=0)){this.goalCooldown=65+Math.random()*25,this.startMultiStepGoal();return}if(this.relationshipTimer-=e,this.relationshipTimer<=0&&this._shiftRelationshipState(),this.cursorWorld&&!this.chaseState&&!this.subState&&((o=this.currentActivity)==null?void 0:o.id)!=="special1111")for(const u of this.pandas){if(u.currentPose==="sleep"||u.currentPose==="sitBack"||u.currentPose==="kiss"||Math.hypot(u.targetX-u.x,u.targetY-u.y)>.18)continue;const g=this.cursorWorld.x-u.x,v=this.cursorWorld.y-u.y;Math.hypot(g,v)<2.2&&Math.abs(g)>.25&&u.setFacing(g>0)}if(((h=this.subState)==null?void 0:h.kind)==="makeup"){const u=this.pandas[0],f=this.pandas[1];this.subState.timer-=e,this.subState.phase==="pout"&&this.subState.timer<=0?(this.subState.phase="apologize",this.subState.timer=4.2,u.moveTo(f.x-.56,f.y),u.currentActivityLabel="Si avvicina per chiedere scusa 🥺",this.currentActivity={id:"makeup-apologize",label:"Stella va a fare pace con Luna 🥺"},this.effects.spawnThoughtBubble("🥺",u.x,u.y+1.25,2.8,.85),this.bus.emit("activity:changed",{id:"makeup-apologize",label:this.currentActivity.label}),this._emitStatus()):this.subState.phase==="apologize"&&(this.subState.timer<=0||Math.hypot(u.x-f.x,u.y-f.y)<.72)?(this.subState.phase="kiss",this.subState.timer=4.5,u.setFacing(!0),f.setFacing(!1),u.setPose("kiss"),f.setPose("kiss"),this.audio.playKiss(),this.effects.spawnThoughtBubble("❤️",(u.x+f.x)/2,u.y+1.3,2.8,.85),this.effects.spawnEmote("heart",(u.x+f.x)/2,u.y+1,{count:4,scale:.45}),this.memory.incrementStat("kisses",1),this.memory.addBond(2),this.episodic&&this.episodic.remember("makeUp","Hanno fatto pace con un bacino 💕"),this.currentActivity={id:"makeup-kiss",label:"Hanno fatto pace con un bacino! 💕"},this.bus.emit("activity:changed",{id:"makeup-kiss",label:this.currentActivity.label}),this.bus.emit("toast","Hanno fatto pace con un dolce bacino! 💕"),this._emitStatus()):this.subState.phase==="kiss"&&this.subState.timer<=0&&(this.subState=null,this.startActivity("cuddle",!1));return}if(this.glanceTimer-=e,this.glanceTimer<=0&&!this.chaseState&&this.scene.id!=="bedroom"&&(this.glanceTimer=7.5+Math.random()*6,this.arrived||this.soloStates.size>0)){const u=this.pandas[Math.random()<.5?0:1],f=u===this.pandas[0]?this.pandas[1]:this.pandas[0];u.setFacing(f.x>=u.x)}if(this.chaseState){const u=this.pandas[0],f=this.pandas[1],g=this.scene.bounds;if(this.chaseState.remaining-=e,this.chaseState.dodgeTimer-=e,this.chaseState.roomTimer-=e,this.chaseState.dodgeTimer<=0||Math.hypot(f.targetX-f.x,f.targetY-f.y)<.35){this.chaseState.dodgeTimer=1.35+Math.random()*.7;const p=g.minX+.5+Math.random()*Math.max(1,g.maxX-g.minX-1),M=g.minY+.15+Math.random()*Math.max(.5,g.maxY-g.minY-.3);f.moveTo(p,M)}if(u.moveTo(f.x,f.y),Math.hypot(u.x-f.x,u.y-f.y)<.72&&!this.chaseState.bitten&&(Math.random()<.65||this.chaseState.remaining<4)){this.chaseState.bitten=!0,u.triggerBounce(1.1),f.triggerBounce(1.3),this.audio.playSnack(),this.effects.spawnThoughtBubble("😋",u.x,u.y+1.25,2.8,.85),this.effects.spawnThoughtBubble("😆",f.x,f.y+1.25,2.8,.85),this.effects.spawnEmote("heart",(u.x+f.x)/2,u.y+1,{count:3,scale:.45}),this.memory.addBond(1),this._boostNeeds({fun:16,affection:10}),this.bus.emit("toast","Gnam! Stella è riuscita a mordere Luna! 🦷🧡"),this._endPlayfulChase(!0);return}const m=["christmas-house","kitchen","orchard-garden","bedroom","veranda"];if(this.chaseState.roomTimer<=0&&m.includes(this.scene.id)){this.chaseState.roomTimer=6.5;const p=m.filter(A=>A!==this.scene.id),M=p[Math.floor(Math.random()*p.length)];this.bus.emit("chase:roomSwitch",{roomId:M})}this.chaseState.remaining<=0&&(this.bus.emit("toast","Luna è riuscito a scappare stavolta! 💨"),this._endPlayfulChase(!1));return}if(this.pandas.some(u=>u.needs.energy<=15)&&this.scene.id!=="bedroom"&&!this.chaseState&&((l=this.currentActivity)==null?void 0:l.id)!=="special1111"){const u=this.pandas.find(f=>f.needs.energy<=15)||this.pandas[0];this.effects.spawnThoughtBubble("😴",u.x,u.y+1.25,3,.85),this.bus.emit("toast","Sono stanchissimi… vanno a dormire nel letto! 🛏️"),this.bus.emit("energy:goToBed");return}const s=this.timeSystem.hour;if(s>=20.75&&s<21.5&&(this.yawnTimer-=e,this.yawnTimer<=0)){this.yawnTimer=7+Math.random()*5;const u=this.pandas[0];this.effects.spawnEmote("zzz",u.x+.1,u.y+1,{count:1,scale:.4})}if(this.soloStates.size>0)for(const u of this.pandas){const f=this.soloStates.get(u.id);if(!f)continue;Math.hypot(u.targetX-u.x,u.targetY-u.y)<.12&&!f.arrived&&(f.arrived=!0,u.setPose(f.activity.pose||"cuddle"),u.setFacing(f.facing)),f.arrived&&f.activity.emote&&(f.emoteTimer-=e,f.emoteTimer<=0&&(f.emoteTimer=f.activity.emoteEvery||4.2,this.effects.spawnEmote(f.activity.emote,u.x,u.y+1,{count:1,scale:.4})))}else if(this.activitySpec){if(this.pandas.every(f=>Math.hypot(f.targetX-f.x,f.targetY-f.y)<.24)&&!this.arrived&&(this.arrived=!0,this.pandas.forEach((f,g)=>{var v,m;(v=this.activitySpec.poses)!=null&&v[g]&&f.setPose(this.activitySpec.poses[g]),((m=this.activitySpec.facing)==null?void 0:m[g])!==void 0&&f.setFacing(this.activitySpec.facing[g])})),this.arrived&&((c=this.currentActivity)==null?void 0:c.id)==="danceTogether"&&(this.danceTimer-=e,this.danceTimer<=0)){this.danceTimer=.72,this.danceBeat+=1;const f=["armsUp","stretch","armsUp","stand"],g=f[this.danceBeat%f.length],v=f[(this.danceBeat+2)%f.length];if(this.pandas[0].setPose(g),this.pandas[1].setPose(v),this.pandas[0].setFacing(this.danceBeat%2===0),this.pandas[1].setFacing(this.danceBeat%2===1),this.pandas[0].triggerBounce(.75),this.pandas[1].triggerBounce(.75),this.danceBeat%2===0){const m=(this.pandas[0].x+this.pandas[1].x)/2,p=Math.max(this.pandas[0].y,this.pandas[1].y)+1.05;this.effects.spawnEmote(this.danceBeat%4===0?"heart":"note",m,p,{count:2,scale:.44}),this.audio.playPet()}}if(this.arrived&&this.activitySpec.emote&&this.activitySpec.emoteEvery>0&&(this.emoteTimer-=e,this.emoteTimer<=0)){this.emoteTimer=this.activitySpec.emoteEvery;const f=(this.pandas[0].x+this.pandas[1].x)/2,g=Math.max(this.pandas[0].y,this.pandas[1].y)+.95;Array.isArray(this.activitySpec.emote)?this.activitySpec.emote.forEach((v,m)=>{const p=m%2===0?this.pandas[0].x:this.pandas[1].x,M=Math.max(this.pandas[0].y,this.pandas[1].y)+1+m*.12;this.effects.spawnEmote(v,p,M,{count:2,scale:.46,vy:.95,life:2.2})}):this.effects.spawnEmote(this.activitySpec.emote,f,g,{count:1,scale:.44})}}if(this.thoughtTimer-=e,this.thoughtTimer<=0&&(this.thoughtTimer=9+Math.random()*6,this._emitThoughtBubbleForNeed()),this.initiativeTimer-=e,this.initiativeTimer<=0&&(this.initiativeTimer=48+Math.random()*28,((d=this.currentActivity)==null?void 0:d.id)!=="special1111"&&this.scene.id!=="bedroom")){this.triggerInitiative();return}if(this.uiEmitTimer+=e,this.uiEmitTimer>=2&&(this.uiEmitTimer=0,this._emitStatus()),this.saveTimer+=e,this.saveTimer>=6&&(this.saveTimer=0,this.memory.save()),this.timer-=e,this.timer<=0){const u=this._pickNextBehavior();u.type==="solo"?this.startSoloSplit(!1):this.startActivity(u.id,!1)}}}class yp{constructor({engine:e,pandas:t,brain:i,effects:r,audio:s,bus:a}){this.engine=e,this.pandas=t,this.brain=i,this.effects=r,this.audio=s,this.bus=a,this.activeScene=null,this.activeTool="pet",this._onPointerDown=this.handlePointerDown.bind(this),this._onPointerMove=this.handlePointerMove.bind(this),this.engine.canvas.addEventListener("pointerdown",this._onPointerDown),this.engine.canvas.addEventListener("pointermove",this._onPointerMove)}setScene(e){this.activeScene=e}setTool(e){this.activeTool=e,this.bus.emit("tool:changed",e)}_collectTargets(){const e=this.pandas.map(t=>t.getHitTarget());return this.activeScene&&e.push(...this.activeScene.getInteractables()),e}handlePointerMove(e){var r;const t=this.engine.screenToWorld(e.clientX,e.clientY);(r=this.brain)!=null&&r.setCursorWorld&&this.brain.setCursorWorld(t.x,t.y);const i=this.engine.pick(e.clientX,e.clientY,this._collectTargets());this.engine.canvas.style.cursor=i?"pointer":this.activeTool==="snack"?"crosshair":"default"}handlePointerDown(e){if(this.activeTool==="snack"){const r=this.engine.screenToWorld(e.clientX,e.clientY);this.brain.triggerSnackAt(r.x,r.y),this.bus.emit("toast","Spuntino offerto!");return}const t=this.engine.pick(e.clientX,e.clientY,this._collectTargets());if(!t)return;const i=t.object;if(i.userData.interactableType==="panda"){const r=this.pandas.find(s=>s.id===i.userData.pandaId);if(r){const s=this.brain.reactToPet(r);this.bus.emit("toast",s)}return}if(this.activeScene){const r=this.activeScene.handleInteractableClick(i);r&&this.bus.emit("toast",r)}}triggerKiss(){this.brain.startActivity("kiss",!1),this.pandas.forEach(t=>t.triggerBounce(.75)),this.audio.playKiss();const e=(this.pandas[0].x+this.pandas[1].x)/2;this.effects.spawnEmote("heart",e,this.pandas[0].y+1.1,{count:4,scale:.48}),this.bus.emit("toast","Un dolce bacino!")}triggerPlay(){this.brain.startActivity("playStretchWave",!1),this.pandas.forEach(t=>t.triggerBounce(1)),this.audio.playBell();const e=(this.pandas[0].x+this.pandas[1].x)/2;this.effects.spawnEmote("sparkle",e,this.pandas[0].y+1.2,{count:3,scale:.48}),this.bus.emit("toast","Tempo di gioco!")}triggerCuddle(){this.brain.startActivity("cuddle",!1),this.audio.playPet(),this.bus.emit("toast","Momento coccole")}dispose(){this.engine.canvas.removeEventListener("pointerdown",this._onPointerDown),this.engine.canvas.removeEventListener("pointermove",this._onPointerMove)}}const Mp={id:"spring",label:"Primavera",icon:"🌸",months:[3,4,5],sceneId:"outdoor",groundColor:"#98b473",groundLight:"#bed29a",skyDay:"#d7e6f0",skyDusk:"#f0cbb7",skyNight:"#8f9eb8",flowerColors:["#eb9ea8","#8eb8d6","#f6e49e","#c8a6d6"],ambientParticle:"petal",ambientCount:16,showScarf:!1,holly:!1,activityWeights:{playStretchWave:1.6,walkTogether:1.2,cuddle:1,kiss:.9,stargaze:1.2,snack:1,nap:.7}},bp={id:"summer",label:"Estate",icon:"☀️",months:[6,7,8],sceneId:"outdoor",groundColor:"#84a85a",groundLight:"#b3cb7f",skyDay:"#c9e2f2",skyDusk:"#f2be90",skyNight:"#7b8ead",flowerColors:["#f4dc7a","#f0a298","#8fc0db","#fff3dc"],ambientParticle:"firefly",ambientCount:18,showScarf:!1,holly:!1,activityWeights:{playStretchWave:1.4,walkTogether:1.3,cuddle:1,kiss:.9,stargaze:1.8,snack:1,nap:.9}},Tp={id:"autumn",label:"Autunno",icon:"🍂",months:[9,10,11],sceneId:"outdoor",groundColor:"#c39758",groundLight:"#dbb77a",skyDay:"#dfd9c7",skyDusk:"#e8ab7b",skyNight:"#8792ac",flowerColors:["#d97448","#e8b663","#c76450","#eedec0"],ambientParticle:"leaf",ambientCount:18,showScarf:!0,holly:!1,activityWeights:{cuddle:1.6,kiss:1.1,playStretchWave:1,walkTogether:1,stargaze:1.2,snack:1.2,nap:1.3}},Ep={id:"winter",label:"Inverno",icon:"❄️",months:[1,2],sceneId:"outdoor",groundColor:"#e8e5dc",groundLight:"#f8f6f0",skyDay:"#d2dde8",skyDusk:"#d8b7b4",skyNight:"#7b8aa6",flowerColors:["#a7bed3","#c9d7e4","#e8d7d0"],ambientParticle:"snow",ambientCount:28,showScarf:!0,holly:!1,activityWeights:{cuddle:1.8,kiss:1.2,nap:1.4,playStretchWave:1.2,stargaze:1.4,snack:.9,walkTogether:.8}},wp={id:"december-christmas",label:"Dicembre · Natale",icon:"🎄",months:[12],priority:!0,sceneId:"christmas-house",groundColor:"#efe1c8",groundLight:"#faf0de",skyDay:"#cedce8",skyDusk:"#d5a8a3",skyNight:"#7c8ca8",flowerColors:["#c94a3d","#e7bd5c","#5e845c"],ambientParticle:"snow",ambientCount:0,showScarf:!0,holly:!0,activityWeights:{cuddle:2,kiss:1.8,watchMovie:2,fireplaceWarm:1.4,playStretchWave:1.2,nap:1.2,snack:1}};function Ap(n){n.registerSeason(Mp).registerSeason(bp).registerSeason(Tp).registerSeason(Ep).registerSeason(wp)}const xp=[{id:"cuddle",label:"Si coccolano sul morbido",duration:[9,14],sceneTypes:["christmas-house","outdoor","orchard-garden","bedroom","kitchen","onsen","veranda"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("sofaLeft"):e.id==="bedroom"?e.getAnchor("bedLeft"):e.getAnchor("centerLeft"),i=e.id==="christmas-house"?e.getAnchor("sofaRight"):e.id==="bedroom"?e.getAnchor("bedRight"):e.getAnchor("centerRight"),r=(t.x+i.x)/2;return n[0].moveTo(r-.56,t.y),n[1].moveTo(r+.56,i.y),{poses:["cuddle","cuddle"],facing:[!0,!1],emote:"heart",emoteEvery:2.8}}},{id:"kiss",label:"Si danno un dolce bacino",duration:[7,10],sceneTypes:["christmas-house","outdoor","orchard-garden","bedroom","kitchen","onsen","veranda"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("sofaLeft"):e.id==="bedroom"?e.getAnchor("bedLeft"):e.getAnchor("centerLeft"),i=e.id==="christmas-house"?e.getAnchor("sofaRight"):e.id==="bedroom"?e.getAnchor("bedRight"):e.getAnchor("centerRight"),r=(t.x+i.x)/2;return n[0].moveTo(r-.52,t.y),n[1].moveTo(r+.52,i.y),{poses:["kiss","kiss"],facing:[!0,!1],emote:"heart",emoteEvery:1.8}}},{id:"watchMovie",label:"Guardano un film insieme",duration:[12,18],sceneTypes:["christmas-house"],setup({pandas:n,scene:e}){const t=e.getAnchor("sofaLeft"),i=e.getAnchor("sofaRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["watchTV","watchTV"],facing:[!0,!0],emote:"note",emoteEvery:4.5}}},{id:"fireplaceWarm",label:"Si scaldano davanti al camino",duration:[10,15],sceneTypes:["christmas-house"],setup({pandas:n,scene:e}){const t=e.getAnchor("fireLeft"),i=e.getAnchor("fireRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["cuddle","stretch"],facing:[!1,!1],emote:"sparkle",emoteEvery:3.6}}},{id:"playStretchWave",label:"Giocano felici insieme",duration:[9,13],sceneTypes:["christmas-house","outdoor","orchard-garden"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("rugLeft"):e.getAnchor("left"),i=e.id==="christmas-house"?e.getAnchor("rugRight"):e.getAnchor("right");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["stretch","armsUp"],facing:[!0,!0],emote:"sparkle",emoteEvery:3.2}}},{id:"stargaze",label:"Guardano la luna e le stelle",duration:[11,16],sceneTypes:["outdoor","orchard-garden"],setup({pandas:n,scene:e}){const t=e.getAnchor("stargazeLeft"),i=e.getAnchor("stargazeRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["sitBack","sitBack"],facing:[!0,!1],emote:"sparkle",emoteEvery:4.8}}},{id:"walkTogether",label:"Passeggiano insieme",duration:[8,12],sceneTypes:["outdoor","orchard-garden"],setup({pandas:n,scene:e}){const t=e.bounds,i=t.minX+1.5+Math.random()*(t.maxX-t.minX-3),r=t.minY+.35+Math.random()*(t.maxY-t.minY-.6);return n[0].moveTo(i-.75,r),n[1].moveTo(i+.75,r),{poses:["stand","stand"],facing:[!0,!1],emote:null,emoteEvery:0}}},{id:"nap",label:"Dormono insieme",duration:[12,18],sceneTypes:["christmas-house","outdoor","orchard-garden","bedroom","veranda"],setup({pandas:n,scene:e}){const t=e.getAnchor("napSpot");return n[0].moveTo(t.x-.58,t.y),n[1].moveTo(t.x+.58,t.y),{poses:["sleep","sleep"],facing:[!0,!1],emote:"zzz",emoteEvery:2.5}}},{id:"snack",label:"Sgranocchiano frutta e bambù",duration:[8,11],sceneTypes:["christmas-house","outdoor","orchard-garden","kitchen"],setup({pandas:n,scene:e}){const t=e.getAnchor("snackSpot");return n[0].moveTo(t.x-.85,t.y),n[1].moveTo(t.x+.85,t.y),{poses:["eat","eat"],facing:[!0,!1],emote:"heart",emoteEvery:3.4}}},{id:"reading",label:"Legge un libro",solo:!0,duration:[11,16],sceneTypes:["christmas-house","outdoor","orchard-garden","bedroom"],effectDelta:{fun:12,comfort:16,energy:-3},statKey:"books",emote:"book",emoteEvery:4.6,pose:"reading"},{id:"gaming",label:"Gioca ai videogiochi",solo:!0,duration:[11,16],sceneTypes:["christmas-house","bedroom"],effectDelta:{fun:26,energy:-7,comfort:6},statKey:"games",emote:"gamepad",emoteEvery:4.2,pose:"gaming"},{id:"drawing",label:"Disegna sul quaderno",solo:!0,duration:[11,16],sceneTypes:["christmas-house","outdoor","orchard-garden"],effectDelta:{fun:22,comfort:12,energy:-4},statKey:"drawings",emote:"pencil",emoteEvery:4.4,pose:"drawing"},{id:"dinnerPizza",label:"Mangiano una pizza insieme 🍕",duration:[10,14],sceneTypes:["pizzeria","kitchen","christmas-house"],setup({pandas:n,scene:e}){const t=e.getAnchor("snackSpot");return n[0].moveTo(t.x-.85,t.y),n[1].moveTo(t.x+.85,t.y),{poses:["eatPizza","eatPizza"],facing:[!0,!1],emote:"heart",emoteEvery:3}}},{id:"dinnerBurger",label:"Mangiano un hamburger insieme 🍔",duration:[10,14],sceneTypes:["burgeria","kitchen","christmas-house"],setup({pandas:n,scene:e}){const t=e.getAnchor("snackSpot");return n[0].moveTo(t.x-.85,t.y),n[1].moveTo(t.x+.85,t.y),{poses:["eatBurger","eatBurger"],facing:[!0,!1],emote:"heart",emoteEvery:3}}},{id:"cookTogether",label:"Cucinano insieme 👩‍🍳👨‍🍳",duration:[11,16],sceneTypes:["kitchen"],setup({pandas:n,scene:e}){const t=e.getAnchor("centerLeft"),i=e.getAnchor("centerRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["cooking","cooking"],facing:[!0,!1],emote:"sparkle",emoteEvery:3.2}}},{id:"dinnerSushi",label:"Mangiano sushi insieme 🍣",duration:[10,14],sceneTypes:["sushi"],setup({pandas:n,scene:e}){const t=e.getAnchor("snackSpot");return n[0].moveTo(t.x-.85,t.y),n[1].moveTo(t.x+.85,t.y),{poses:["eatSushi","eatSushi"],facing:[!0,!1],emote:"heart",emoteEvery:3}}},{id:"cityWalk",label:"Passeggiano lungo il fiume in città",duration:[9,13],sceneTypes:["city"],setup({pandas:n,scene:e}){const t=e.bounds,i=t.minX+1.6+Math.random()*(t.maxX-t.minX-3.2),r=t.minY+.25+Math.random()*(t.maxY-t.minY-.45);return n[0].moveTo(i-.72,r),n[1].moveTo(i+.72,r),{poses:["stand","stand"],facing:[!0,!1],emote:"heart",emoteEvery:4.5}}},{id:"watchFireworks",label:"Guardano i fuochi d’artificio 🎆",duration:[16,22],sceneTypes:["city"],setup({pandas:n,scene:e}){const t=e.getAnchor("stargazeLeft"),i=e.getAnchor("stargazeRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["sitBack","sitBack"],facing:[!0,!1],emote:"sparkle",emoteEvery:3.2}}},{id:"listenMusic",label:"Ascolta la musica 🎧",solo:!0,duration:[20,32],sceneTypes:["christmas-house","bedroom","veranda","outdoor","orchard-garden"],effectDelta:{fun:16,comfort:18,energy:2},emote:"note",emoteEvery:3.8,pose:"music"},{id:"danceTogether",label:"Ballano insieme 💃🕺",duration:[16,24],sceneTypes:["christmas-house","kitchen","outdoor","orchard-garden"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("rugLeft"):e.getAnchor("centerLeft"),i=e.id==="christmas-house"?e.getAnchor("rugRight"):e.getAnchor("centerRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["armsUp","armsUp"],facing:[!0,!1],emote:"note",emoteEvery:2.8}}},{id:"teaTime",label:"Bevono una tisana calda ☕",duration:[18,28],sceneTypes:["christmas-house","kitchen","veranda"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("sofaLeft"):e.getAnchor("centerLeft"),i=e.id==="christmas-house"?e.getAnchor("sofaRight"):e.getAnchor("centerRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["tea","tea"],facing:[!0,!1],emote:"heart",emoteEvery:4.2}}},{id:"groomEachOther",label:"Si coccolano dolcemente 🧡",duration:[18,26],sceneTypes:["christmas-house","bedroom","veranda","onsen","outdoor"],setup({pandas:n,scene:e}){const t=e.id==="christmas-house"?e.getAnchor("sofaLeft"):e.id==="bedroom"?e.getAnchor("bedLeft"):e.getAnchor("centerLeft"),i=e.id==="christmas-house"?e.getAnchor("sofaRight"):e.id==="bedroom"?e.getAnchor("bedRight"):e.getAnchor("centerRight"),r=(t.x+i.x)/2;return n[0].moveTo(r-.56,t.y),n[1].moveTo(r+.56,i.y),{poses:["cuddle","cuddle"],facing:[!0,!1],emote:"heart",emoteEvery:3.4}}},{id:"cloudWatch",label:"Guardano le nuvole insieme ☁️",duration:[18,28],sceneTypes:["outdoor","orchard-garden","veranda"],setup({pandas:n,scene:e}){const t=e.getAnchor("stargazeLeft")||e.getAnchor("centerLeft"),i=e.getAnchor("stargazeRight")||e.getAnchor("centerRight");return n[0].moveTo(t.x,t.y),n[1].moveTo(i.x,i.y),{poses:["sitBack","sitBack"],facing:[!0,!1],emote:"sparkle",emoteEvery:4.8}}}];function Rp(n){xp.forEach(e=>n.registerActivity(e))}class Qt{constructor(e,t){this.id=e,this.ctx=t,this.group=new zi,this.interactables=[],this.anchors={},this.bounds={minX:-5.2,maxX:5.2,minY:-2.6,maxY:-.7}}mount(e){this.season=e,this.ctx.engine.scene.add(this.group)}unmount(){this.ctx.engine.scene.remove(this.group)}getAnchor(e){return this.anchors[e]||{x:0,y:-1.6}}getInteractables(){return this.interactables}handleInteractableClick(e){return null}update(e,t,i){}dispose(){this.unmount()}}class Pp extends Qt{constructor(e){super("outdoor",e),this.anchors={left:{x:-2,y:-1.75},right:{x:2,y:-1.75},centerLeft:{x:-1.05,y:-1.68},centerRight:{x:1.05,y:-1.68},stargazeLeft:{x:-.95,y:-1.35},stargazeRight:{x:.75,y:-1.35},napSpot:{x:-2.5,y:-1.85},snackSpot:{x:0,y:-1.9}},this.bounds={minX:-4.8,maxX:4.8,minY:-2.35,maxY:-1.15},this._lastSkyKey="",this._skyMesh=null,this._groundMesh=null,this._celestialMesh=null,this._buildLayers()}_buildLayers(){const e=ye(512,256,28,14,(t,i,r)=>{t.fillStyle=_.paper,t.fillRect(0,0,i,r)},{z:-6,transparent:!1});this.group.add(e),this._skyMesh=ye(1024,512,13.6,7.2,(t,i,r)=>this._paintSkyWash(t,i,r,"#aab6ca",0),{z:-4}),this._skyMesh.position.y=.7,this.group.add(this._skyMesh),this._celestialMesh=ye(1024,512,13.2,6.8,()=>{},{z:-2.5}),this._celestialMesh.position.y=.85,this.group.add(this._celestialMesh),this._groundMesh=ye(1024,512,14.8,5.2,()=>{},{z:-1}),this._groundMesh.position.y=-2.1,this.group.add(this._groundMesh)}mount(e){super.mount(e),this._lastSkyKey="",this._paintGround(),this.ctx.effects.configureAmbient(e.ambientParticle,e.ambientCount,{width:14,height:9})}_paintSkyWash(e,t,i,r,s){const a=Jt(2324);e.save(),e.beginPath();const o=56,h=34;e.moveTo(o,h);for(let l=o;l<=t-o;l+=64)e.lineTo(l,h+(a()-.5)*18);for(let l=h;l<=i-h;l+=48)e.lineTo(t-o+(a()-.5)*28,l);for(let l=t-o;l>=o;l-=64)e.lineTo(l,i-h+(a()-.5)*14);for(let l=i-h;l>=h;l-=48)e.lineTo(o+(a()-.5)*24,l);e.closePath(),tt(e,o,h,t-o*2,i-h*2,r,{alpha:.78,blooms:12,seed:23,variationHex:s>.2?"#f0c29e":_.paperLight,edgeBleed:!1}),e.restore()}_paintCelestial(e,t,i,r,s){const a=r.daylight,o=r.hour;if(a>.45){const l=Math.min(1,(a-.45)/.35),c=Math.max(0,Math.min(1,(o-6)/13)),d=t*(.2+c*.6),u=i*(.52-Math.sin(c*Math.PI)*.34);e.save(),e.globalAlpha=l*.92;const f=e.createRadialGradient(d,u,10,d,u,86);f.addColorStop(0,"rgba(248, 224, 130, 0.9)"),f.addColorStop(.55,"rgba(248, 214, 128, 0.32)"),f.addColorStop(1,"rgba(248, 214, 128, 0)"),e.fillStyle=f,e.beginPath(),e.arc(d,u,86,0,Math.PI*2),e.fill(),e.fillStyle="#f6d872",e.strokeStyle=_.ink,e.lineWidth=2.4,Lt(e,d,u,34,34,{points:14,wobble:.04,seed:5}),e.fill(),e.stroke(),e.fillStyle=Ie(_.paperLight,.72),e.strokeStyle=Ie(_.inkSoft,.45),e.lineWidth=1.8;const g=s*4%(t+200),v=(m,p,M)=>{e.beginPath(),e.ellipse(m,p,52*M,20*M,0,0,Math.PI*2),e.ellipse(m-26*M,p+4*M,32*M,16*M,0,0,Math.PI*2),e.ellipse(m+28*M,p+4*M,34*M,15*M,0,0,Math.PI*2),e.fill()};v((180+g)%(t+180)-90,122,1),v((620+g*.7)%(t+180)-90,165,.85),e.restore()}const h=Math.max(0,Math.min(1,(.55-a)/.35));if(h>.05){e.save(),e.globalAlpha=h;const l=t*.68,c=i*.28,d=e.createRadialGradient(l,c,12,l,c,98);d.addColorStop(0,"rgba(255, 244, 178, 0.78)"),d.addColorStop(.5,"rgba(248, 228, 130, 0.28)"),d.addColorStop(1,"rgba(248, 228, 130, 0)"),e.fillStyle=d,e.beginPath(),e.arc(l,c,98,0,Math.PI*2),e.fill(),Dt(e,l,c,42,{fill:"#ffea80",angle:-.45});const u=.92+Math.sin(s*2.4)*.08,f=t*.34,g=i*.34,v=e.createRadialGradient(f,g,6,f,g,56);v.addColorStop(0,"rgba(255, 242, 165, 0.62)"),v.addColorStop(1,"rgba(255, 242, 165, 0)"),e.fillStyle=v,e.beginPath(),e.arc(f,g,56,0,Math.PI*2),e.fill(),Ze(e,f,g,34*u,{fill:"#ffeb82",seed:23,lineWidth:2.6}),Ze(e,t*.53,i*.2,12,{fill:"#ffea80",seed:11,lineWidth:1.7}),Ze(e,t*.79,i*.42,11,{fill:"#ffea80",seed:19,lineWidth:1.6}),Ze(e,t*.23,i*.24,10,{fill:"#ffea80",seed:29,lineWidth:1.6}),e.restore()}}_paintGround(){const e=this.season;Ye(this._groundMesh,(t,i,r)=>{const s=Jt(e.months[0]*100+24);t.save(),t.beginPath(),t.moveTo(40,215),t.quadraticCurveTo(i*.32,178,i*.54,188),t.quadraticCurveTo(i*.78,174,i-40,218),t.quadraticCurveTo(i*.86,360,i*.52,345),t.quadraticCurveTo(i*.18,370,40,215),t.closePath(),tt(t,30,160,i-60,210,e.groundColor,{alpha:.72,blooms:10,seed:24,variationHex:e.groundLight,edgeBleed:!1}),t.restore(),xe(t,56,206,i-56,202,{width:2.3,wobble:3.2,segments:24,seed:23}),t.strokeStyle=_.ink,t.lineWidth=2;for(let o=0;o<16;o++){const h=90+s()*(i-180),l=200+(s()-.5)*14;t.beginPath(),t.moveTo(h-8,l+4),t.lineTo(h-3,l-10),t.lineTo(h+2,l+3),t.lineTo(h+8,l-9),t.lineTo(h+12,l+4),t.stroke()}[{x:165,y:224,sz:12},{x:235,y:258,sz:11},{x:290,y:220,sz:9},{x:740,y:222,sz:10},{x:805,y:256,sz:13},{x:860,y:224,sz:10},{x:520,y:266,sz:10}].forEach((o,h)=>{const l=e.flowerColors[h%e.flowerColors.length];$o(t,o.x,o.y,o.sz,l,{stemHeight:h%2===0?22:0,seed:h*17+9})})})}update(e,t,i){const r=this.season,s=bt(r.skyNight,r.skyDay,i.daylight),a=`${r.id}_${Math.round(i.daylight*20)}_${Math.round(i.warmth*10)}`;a!==this._lastSkyKey&&(this._lastSkyKey=a,Ye(this._skyMesh,(h,l,c)=>{this._paintSkyWash(h,l,c,s,i.warmth)})),Ye(this._celestialMesh,(h,l,c)=>{this._paintCelestial(h,l,c,i,t)});const o=(1-i.daylight)*.16;this.ctx.engine.setAmbientWash("#2a3552",o)}}const js=[{id:"snow-night",label:"Notte nevosa"},{id:"hearts",label:"Film romantico"},{id:"stars",label:"Sotto le stelle"},{id:"hearth",label:"Camino calmo"}];class Cp extends Qt{constructor(e){super("christmas-house",e),this.lightsOn=!0,this.channelIndex=0,this.fireBoost=0,this._treeShake=0,this._snowFlakes=Array.from({length:18},()=>({x:Math.random(),y:Math.random(),speed:.14+Math.random()*.18,size:2.5+Math.random()*3.5,phase:Math.random()*Math.PI*2})),this.anchors={sofaLeft:{x:-.78,y:-.72},sofaRight:{x:.42,y:-.72},rugLeft:{x:-1.35,y:-2.35},rugRight:{x:.95,y:-2.35},fireLeft:{x:-2.65,y:-1.9},fireRight:{x:-1.45,y:-1.9},tvLeft:{x:1.55,y:-1.85},tvRight:{x:2.55,y:-1.85},snackSpot:{x:-.15,y:-2.1},napSpot:{x:-.18,y:-.68},centerLeft:{x:-.65,y:-1.9},centerRight:{x:.65,y:-1.9}},this.bounds={minX:-4.2,maxX:4,minY:-2.35,maxY:-1.1},this._buildRoom()}_buildRoom(){const e=ye(512,256,28,14,(h,l,c)=>{h.fillStyle=_.paper,h.fillRect(0,0,l,c)},{z:-8,transparent:!1});this.group.add(e),this._windowSky=ye(512,512,3.6,3.8,()=>{},{z:-5.5}),this._windowSky.position.set(0,1.35,-5.5),this.group.add(this._windowSky);const t=ye(1440,810,14.8,8.3,(h,l,c)=>this._paintStaticRoom(h,l,c),{z:-3});t.position.y=-.05,this.group.add(t),this._fireMesh=ye(320,320,2.7,2.7,()=>{},{z:-1.6}),this._fireMesh.position.set(-4.22,-.52,-1.6),this._fireMesh.userData.interactableType="fireplace",this.group.add(this._fireMesh),this.interactables.push(this._fireMesh),this._treeMesh=ye(460,620,3.7,5,()=>{},{z:-1.2}),this._treeMesh.position.set(4.55,.05,-1.2),this._treeMesh.userData.interactableType="tree",this.group.add(this._treeMesh),this.interactables.push(this._treeMesh),this._garlandMesh=ye(1200,180,12.6,1.9,()=>{},{z:-.6}),this._garlandMesh.position.set(0,3.15,-.6),this._garlandMesh.userData.interactableType="lights",this.group.add(this._garlandMesh),this.interactables.push(this._garlandMesh);const i=ye(540,280,4.4,2.3,(h,l,c)=>this._paintSofa(h,l,c),{z:.4});i.position.set(-.18,-1.25,.4),this.group.add(i),this._tvMesh=ye(380,320,2.5,2.1,()=>{},{z:.5}),this._tvMesh.position.set(2.85,-1.35,.5),this._tvMesh.userData.interactableType="tv",this.group.add(this._tvMesh),this.interactables.push(this._tvMesh);const r=document.createElement("canvas");r.width=512,r.height=256;const s=r.getContext("2d"),a=s.createRadialGradient(120,170,20,160,160,220);a.addColorStop(0,"rgba(255, 194, 96, 0.28)"),a.addColorStop(1,"rgba(255, 194, 96, 0)"),s.fillStyle=a,s.fillRect(0,0,512,256);const o=s.createRadialGradient(410,120,10,410,120,160);o.addColorStop(0,"rgba(255, 222, 130, 0.22)"),o.addColorStop(1,"rgba(255, 222, 130, 0)"),s.fillStyle=o,s.fillRect(0,0,512,256),this._warmGlow=ye(512,256,15,8.5,()=>{},{z:14}),this._warmGlow.material.map=new Qr(r),this._warmGlow.material.map.colorSpace=yt,this._warmGlow.material.opacity=.7,this._warmGlow.material.needsUpdate=!0,this.group.add(this._warmGlow)}_paintStaticRoom(e,t,i){const a=t-96,o=530;ie(e,48,30,a,o-30,20,{fill:_.wallWarm,stroke:_.ink,lineWidth:3,watercolorSeed:40,variationHex:_.wallShade}),e.save(),e.strokeStyle=Ie(_.woodLight,.14),e.lineWidth=10;for(let M=96;M<48+a-20;M+=68)e.beginPath(),e.moveTo(M,42),e.lineTo(M,o-12),e.stroke();e.restore(),ie(e,48,412,a,120,4,{fill:"#d8be98",stroke:_.ink,lineWidth:2.2,watercolorSeed:41,variationHex:_.woodLight}),ie(e,48,o,a,i-o-34,16,{fill:"#be8e66",stroke:_.ink,lineWidth:2.8,watercolorSeed:50,variationHex:_.woodWarm});for(let M=o+42;M<i-42;M+=44)xe(e,56,M,48+a-8,M,{color:Ie(_.woodDark,.45),width:1.6,wobble:1.4,segments:18,seed:M});const h=t/2,l=235,c=240,d=260;e.save(),e.globalCompositeOperation="destination-out",e.beginPath(),e.arc(h,l-20,c/2,Math.PI,0),e.lineTo(h+c/2,l+d/2-20),e.lineTo(h-c/2,l+d/2-20),e.closePath(),e.fill(),e.restore(),e.save(),e.strokeStyle=_.ink,e.lineWidth=8,e.beginPath(),e.arc(h,l-20,c/2,Math.PI,0),e.lineTo(h+c/2,l+d/2-20),e.lineTo(h-c/2,l+d/2-20),e.closePath(),e.stroke(),e.strokeStyle=_.woodLight,e.lineWidth=4,e.stroke(),xe(e,h,l-c/2-20,h,l+d/2-20,{width:5,wobble:.8,seed:3}),xe(e,h-c/2,l+10,h+c/2,l+10,{width:5,wobble:.8,seed:4}),ie(e,h-c/2-18,l+d/2-24,c+36,22,6,{fill:_.woodLight,stroke:_.ink,lineWidth:2.5});const u=520,f=235;e.save(),e.strokeStyle=_.treeGreen,e.lineWidth=18,e.beginPath(),e.arc(u,f,34,0,Math.PI*2),e.stroke(),e.strokeStyle=_.ink,e.lineWidth=2.2,e.beginPath(),e.arc(u,f,43,0,Math.PI*2),e.stroke(),e.beginPath(),e.arc(u,f,25,0,Math.PI*2),e.stroke(),e.fillStyle=_.xmasRed,e.beginPath(),e.arc(u,f-34,9,0,Math.PI*2),e.fill(),e.stroke(),e.restore(),e.restore(),e.save(),e.beginPath(),e.ellipse(t*.48,655,410,92,0,0,Math.PI*2),tt(e,t*.48-420,555,840,200,_.rugRed,{alpha:.88,blooms:9,seed:61,variationHex:"#cf6452"}),e.strokeStyle=_.ink,e.lineWidth=2.8,e.stroke(),e.strokeStyle=_.rugCream,e.lineWidth=6,e.setLineDash([16,10]),e.beginPath(),e.ellipse(t*.48,655,360,68,0,0,Math.PI*2),e.stroke(),e.restore();const g=175,v=265;ie(e,g,v,265,295,14,{fill:_.hearthStone,stroke:_.ink,lineWidth:2.8,watercolorSeed:70,variationHex:_.hearthStoneDark}),ie(e,g+45,32,175,240,6,{fill:_.hearthStone,stroke:_.ink,lineWidth:2.6,watercolorSeed:71,variationHex:_.hearthStoneDark}),ie(e,g-24,v-18,313,30,8,{fill:_.woodWarm,stroke:_.ink,lineWidth:2.8}),ie(e,g+52,v+85,160,200,74,{fill:"#33221a",stroke:_.ink,lineWidth:3}),[{x:g+42,col:_.xmasRed},{x:g+128,col:_.treeGreen},{x:g+206,col:_.xmasRed}].forEach((M,A)=>{e.save(),e.translate(M.x,v+24+(A===1?6:0)),e.rotate((A-1)*.08),e.fillStyle=M.col,e.strokeStyle=_.ink,e.lineWidth=2.4,e.beginPath(),e.roundRect(-14,0,28,52,8),e.roundRect(-14,38,42,22,10),e.fill(),e.stroke(),e.fillStyle=_.xmasCream,e.beginPath(),e.roundRect(-17,-4,34,15,6),e.fill(),e.stroke(),e.restore()});const p=(M,A,E,O,C,R)=>{ie(e,M,A,E,O,6,{fill:C,stroke:_.ink,lineWidth:2.2}),e.fillStyle=R,e.fillRect(M+E*.42,A,E*.16,O),e.fillRect(M,A+O*.4,E,O*.18)};p(1040,522,68,58,_.xmasRed,_.xmasGold),p(1235,530,58,50,_.flowerBlue,_.xmasCream),p(1095,542,52,42,_.xmasGold,_.xmasRed),ie(e,880,155,110,128,6,{fill:_.paperLight,stroke:_.woodDark,lineWidth:5}),Dt(e,945,200,16,{lineWidth:1.5}),Ze(e,912,208,9,{lineWidth:1.4,seed:88}),e.strokeStyle=_.ink,e.lineWidth=1.6,xe(e,895,250,975,248,{width:1.6,wobble:1.5,seed:99})}_paintSofa(e,t,i){e.fillStyle=_.woodDark,e.strokeStyle=_.ink,e.lineWidth=3,e.fillRect(58,224,24,34),e.fillRect(t-82,224,24,34),ie(e,42,34,t-84,138,34,{fill:_.sofaSage,stroke:_.ink,lineWidth:3.4,watercolorSeed:81,variationHex:_.sofaShade}),ie(e,56,134,(t-118)/2,74,18,{fill:"#8da185",stroke:_.ink,lineWidth:3,watercolorSeed:82}),ie(e,62+(t-118)/2,134,(t-118)/2,74,18,{fill:"#8da185",stroke:_.ink,lineWidth:3,watercolorSeed:83}),e.save(),e.fillStyle=_.xmasRed,e.strokeStyle=_.ink,e.lineWidth=2.6,e.beginPath(),e.moveTo(310,34),e.quadraticCurveTo(360,26,405,42),e.quadraticCurveTo(418,96,396,146),e.quadraticCurveTo(352,138,314,148),e.quadraticCurveTo(302,92,310,34),e.closePath(),e.fill(),e.stroke(),e.restore(),e.save(),e.translate(105,118),e.rotate(-.18),ie(e,-32,-28,64,56,14,{fill:_.xmasCream,stroke:_.ink,lineWidth:2.6}),e.restore(),ie(e,18,108,48,120,20,{fill:_.sofaShade,stroke:_.ink,lineWidth:3.2}),ie(e,t-66,108,48,120,20,{fill:_.sofaShade,stroke:_.ink,lineWidth:3.2})}_paintWindow(e,t,i,r,s){const a=bt(this.season.skyNight,this.season.skyDay,s.daylight);e.fillStyle=a,e.fillRect(0,0,t,i);const o=Math.max(0,1-s.daylight*1.15);o>.05&&(e.save(),e.globalAlpha=o,Dt(e,t*.65,i*.28,30,{angle:-.45}),Ze(e,t*.34,i*.32,14,{seed:23,lineWidth:1.8}),Ze(e,t*.5,i*.18,8,{seed:7,lineWidth:1.4}),e.restore()),e.fillStyle="#e7edf2",e.strokeStyle=_.inkSoft,e.lineWidth=2,e.beginPath(),e.moveTo(0,i*.72),e.quadraticCurveTo(t*.3,i*.6,t*.62,i*.72),e.quadraticCurveTo(t*.85,i*.64,t,i*.74),e.lineTo(t,i),e.lineTo(0,i),e.closePath(),e.fill(),e.stroke(),e.fillStyle="#ffffff";for(const h of this._snowFlakes){const l=(h.x+Math.sin(r*.9+h.phase)*.03)%1*t,c=(h.y+r*h.speed)%1*i;e.beginPath(),e.arc(l,c,h.size,0,Math.PI*2),e.fill()}}_paintFireplace(e,t,i,r){const s=1+this.fireBoost*.55,a=Math.sin(r*9.5)*6,o=Math.cos(r*13.1)*5,h=t/2,l=i*.72,c=e.createRadialGradient(h,l-26,8,h,l-26,125*s);c.addColorStop(0,"rgba(247, 180, 74, 0.52)"),c.addColorStop(1,"rgba(247, 140, 54, 0)"),e.fillStyle=c,e.beginPath(),e.arc(h,l-26,125*s,0,Math.PI*2),e.fill(),e.fillStyle=_.woodDark,e.strokeStyle=_.ink,e.lineWidth=2.6,e.beginPath(),e.roundRect(h-56,l-12,112,22,8),e.fill(),e.stroke(),e.fillStyle=_.fireOrange,e.beginPath(),e.moveTo(h-38,l-6),e.quadraticCurveTo(h-30,l-72*s+a,h+o,l-94*s),e.quadraticCurveTo(h+34,l-68*s-a,h+38,l-6),e.closePath(),e.fill(),e.stroke(),e.fillStyle=_.fireYellow,e.beginPath(),e.moveTo(h-19,l-6),e.quadraticCurveTo(h-10,l-46*s-a,h+a*.5,l-62*s),e.quadraticCurveTo(h+16,l-44*s+o,h+20,l-6),e.closePath(),e.fill()}_paintTree(e,t,i,r){const s=t/2,a=this._treeShake>0?Math.sin(r*32)*8*this._treeShake:0;e.save(),e.translate(s+a,0),ie(e,-28,i-105,56,70,6,{fill:_.woodWarm,stroke:_.ink,lineWidth:3}),[{y:i-100,width:175,height:155},{y:i-195,width:145,height:145},{y:i-290,width:112,height:135},{y:i-380,width:78,height:120}].forEach((l,c)=>{e.beginPath(),e.moveTo(0,l.y-l.height),e.quadraticCurveTo(l.width*.65,l.y-l.height*.35,l.width,l.y),e.quadraticCurveTo(0,l.y+22,-l.width,l.y),e.quadraticCurveTo(-l.width*.65,l.y-l.height*.35,0,l.y-l.height),e.closePath(),tt(e,-l.width,l.y-l.height,l.width*2,l.height+24,_.treeGreen,{alpha:.96,blooms:4,seed:200+c,variationHex:_.treeGreenLight}),e.strokeStyle=_.ink,e.lineWidth=3.2,e.stroke()}),e.strokeStyle=_.xmasGold,e.lineWidth=4,e.setLineDash([8,6]),[i-145,i-245,i-335].forEach((l,c)=>{const d=128-c*32;e.beginPath(),e.moveTo(-d,l-12),e.quadraticCurveTo(0,l+24,d,l-12),e.stroke()}),e.setLineDash([]),[{x:-75,y:i-135,c:_.xmasRed},{x:45,y:i-120,c:_.xmasGold},{x:-18,y:i-165,c:_.xmasCream},{x:82,y:i-155,c:_.xmasRed},{x:-62,y:i-225,c:_.xmasGold},{x:35,y:i-215,c:_.flowerBlue},{x:-15,y:i-265,c:_.xmasRed},{x:52,y:i-295,c:_.xmasGold},{x:-34,y:i-335,c:_.xmasCream},{x:16,y:i-365,c:_.xmasRed},{x:-8,y:i-412,c:_.xmasGold}].forEach((l,c)=>{const d=this.lightsOn?.55+.45*Math.sin(r*3.2+c*1.1):.25;this.lightsOn&&(e.fillStyle=Ie(l.c,d*.42),e.beginPath(),e.arc(l.x,l.y,18,0,Math.PI*2),e.fill()),e.fillStyle=l.c,e.strokeStyle=_.ink,e.lineWidth=2,e.beginPath(),e.arc(l.x,l.y,9,0,Math.PI*2),e.fill(),e.stroke()}),Ze(e,0,i-505,34,{seed:25,lineWidth:2.8}),e.restore()}_paintGarland(e,t,i,r){e.save(),e.strokeStyle=_.ink,e.lineWidth=3.2,e.beginPath(),e.moveTo(40,26),e.quadraticCurveTo(t*.25,118,t*.5,42),e.quadraticCurveTo(t*.75,118,t-40,26),e.stroke();const s=16;for(let a=1;a<s;a++){const o=a/s,h=o<.5?o*2:(o-.5)*2,l=40+(t-80)*o,c=(1-h)*(1-h)*28+2*(1-h)*h*118+h*h*38,d=[_.starYellow,_.xmasRed,_.xmasCream],u=d[a%d.length],f=this.lightsOn?.55+.45*Math.sin(r*2.8+a):.2;if(this.lightsOn){const g=e.createRadialGradient(l,c+10,2,l,c+10,26);g.addColorStop(0,Ie(u,.75*f)),g.addColorStop(1,Ie(u,0)),e.fillStyle=g,e.beginPath(),e.arc(l,c+10,26,0,Math.PI*2),e.fill()}e.fillStyle=this.lightsOn?u:"#b7afa1",e.strokeStyle=_.ink,e.lineWidth=2,e.beginPath(),e.arc(l,c+10,7,0,Math.PI*2),e.fill(),e.stroke()}e.restore()}_paintTV(e,t,i,r){e.fillStyle=_.woodDark,e.strokeStyle=_.ink,e.lineWidth=3,xe(e,88,i-58,66,i-14,{width:9,color:_.woodDark,wobble:.5}),xe(e,t-88,i-58,t-66,i-14,{width:9,color:_.woodDark,wobble:.5}),ie(e,36,48,t-72,i-102,22,{fill:_.woodWarm,stroke:_.ink,lineWidth:3.4,watercolorSeed:95,variationHex:_.woodLight}),xe(e,t*.5,48,t*.36,12,{width:3.2,wobble:.8}),xe(e,t*.5,48,t*.64,14,{width:3.2,wobble:.8});const s=58,a=70,o=t-160,h=i-146,l=js[this.channelIndex];if(e.save(),e.beginPath(),e.roundRect(s,a,o,h,16),e.clip(),l.id==="snow-night"){e.fillStyle="#53688a",e.fillRect(s,a,o,h),Dt(e,s+o*.72,a+42,16,{lineWidth:1.5}),Ze(e,s+48,a+36,10,{lineWidth:1.2,seed:5}),e.fillStyle="#ffffff";for(let c=0;c<12;c++){const d=s+(c*29+r*18)%o,u=a+(c*37+r*24)%h;e.beginPath(),e.arc(d,u,3,0,Math.PI*2),e.fill()}e.fillStyle="#2d4039",e.beginPath(),e.moveTo(s+o*.32,a+h),e.lineTo(s+o*.44,a+h-56),e.lineTo(s+o*.56,a+h),e.fill()}else if(l.id==="hearts"){e.fillStyle="#e7b5a8",e.fillRect(s,a,o,h);const c=Math.sin(r*2.5)*10;e.fillStyle="#cf524a",e.strokeStyle=_.ink,e.lineWidth=2,e.beginPath(),e.arc(s+o*.42,a+h*.5+c,16,0,Math.PI*2),e.arc(s+o*.56,a+h*.5+c,16,0,Math.PI*2),e.fill()}else if(l.id==="stars"){e.fillStyle="#394664",e.fillRect(s,a,o,h);for(let c=0;c<4;c++){const d=s+42+c*44,u=a+52+Math.sin(r*2+c)*14;Ze(e,d,u,10+c%2*5,{seed:c+10,lineWidth:1.4})}}else{e.fillStyle="#5c3322",e.fillRect(s,a,o,h);const c=Math.sin(r*10)*6;e.fillStyle=_.fireOrange,e.beginPath(),e.ellipse(s+o/2,a+h-22,34,48+c,0,0,Math.PI*2),e.fill(),e.fillStyle=_.fireYellow,e.beginPath(),e.ellipse(s+o/2,a+h-16,18,28-c*.5,0,0,Math.PI*2),e.fill()}e.restore(),ie(e,s,a,o,h,16,{stroke:_.ink,lineWidth:3}),e.fillStyle=_.xmasCream,e.strokeStyle=_.ink,e.lineWidth=2.4,e.beginPath(),e.arc(t-68,108,14,0,Math.PI*2),e.fill(),e.stroke(),e.beginPath(),e.arc(t-68,154,14,0,Math.PI*2),e.fill(),e.stroke()}handleInteractableClick(e){const t=e.userData.interactableType;return t==="tv"?(this.channelIndex=(this.channelIndex+1)%js.length,this.ctx.audio.playClickSoft(),this.ctx.effects.spawnEmote("note",2.85,-.35,{count:2,scale:.45}),`TV: ${js[this.channelIndex].label}`):t==="tree"?(this._treeShake=1,this.ctx.audio.playBell(),this.ctx.effects.spawnEmote("sparkle",4.55,.8,{count:5,scale:.48}),"Albero scintillante!"):t==="lights"?(this.lightsOn=!this.lightsOn,this.ctx.audio.playClickSoft(),this.lightsOn?"Lucine accese":"Lucine spente"):t==="fireplace"?(this.fireBoost=1,this.ctx.audio.playSparkle(),this.ctx.effects.spawnEmote("sparkle",-4.15,-.6,{count:3,scale:.4}),"Fuoco ravvivato!"):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient(null,0)}update(e,t,i){this.fireBoost>0&&(this.fireBoost=Math.max(0,this.fireBoost-e*.45)),this._treeShake>0&&(this._treeShake=Math.max(0,this._treeShake-e*1.4)),Ye(this._windowSky,(s,a,o)=>this._paintWindow(s,a,o,t,i)),Ye(this._fireMesh,(s,a,o)=>this._paintFireplace(s,a,o,t)),Ye(this._treeMesh,(s,a,o)=>this._paintTree(s,a,o,t)),Ye(this._garlandMesh,(s,a,o)=>this._paintGarland(s,a,o,t)),Ye(this._tvMesh,(s,a,o)=>this._paintTV(s,a,o,t));const r=1-i.daylight;this._warmGlow.material.opacity=this.lightsOn?.35+r*.55+this.fireBoost*.2:.15+r*.15,this.ctx.engine.setAmbientWash("#241c28",r*.16)}}class Lp extends Qt{constructor(e){super("orchard-garden",e),this.anchors={left:{x:-2.25,y:-2.05},right:{x:2.35,y:-2.05},centerLeft:{x:-.9,y:-1.8},centerRight:{x:.9,y:-1.8},benchLeft:{x:-.55,y:-1.55},benchRight:{x:.55,y:-1.55},treeApple:{x:-4.15,y:-1.9},treePear:{x:3.9,y:-1.9},snackSpot:{x:-.2,y:-2.05},napSpot:{x:0,y:-1.55},stargazeLeft:{x:-.8,y:-1.6},stargazeRight:{x:.8,y:-1.6}},this.bounds={minX:-5,maxX:5,minY:-2.4,maxY:-1.2},this._lastSkyKey="",this._treeShake={apple:0,pear:0,peach:0},this._buildLayers()}_buildLayers(){const e=ye(512,256,28,14,(i,r,s)=>{i.fillStyle=_.paper,i.fillRect(0,0,r,s)},{z:-7,transparent:!1});this.group.add(e),this._skyMesh=ye(1024,512,14,7.2,()=>{},{z:-4.8}),this._skyMesh.position.y=.7,this.group.add(this._skyMesh),this._celestialMesh=ye(1024,512,13.4,6.8,()=>{},{z:-3.2}),this._celestialMesh.position.y=.85,this.group.add(this._celestialMesh),this._groundMesh=ye(1280,520,15.2,5.4,()=>{},{z:-2}),this._groundMesh.position.y=-2,this.group.add(this._groundMesh),this._appleTree=ye(380,440,3.8,4.4,()=>{},{z:-1.2}),this._appleTree.position.set(-4.35,-.05,-1.2),this._appleTree.userData.interactableType="tree-apple",this.group.add(this._appleTree),this.interactables.push(this._appleTree),this._peachTree=ye(340,400,3.4,4,()=>{},{z:-1.5}),this._peachTree.position.set(-1.75,.25,-1.5),this._peachTree.userData.interactableType="tree-peach",this.group.add(this._peachTree),this.interactables.push(this._peachTree),this._pearTree=ye(380,440,3.8,4.4,()=>{},{z:-1.2}),this._pearTree.position.set(4.15,-.02,-1.2),this._pearTree.userData.interactableType="tree-pear",this.group.add(this._pearTree),this.interactables.push(this._pearTree);const t=ye(420,200,3.5,1.7,(i,r,s)=>this._paintBenchAndBasket(i,r,s),{z:-.6});t.position.set(.35,-1.35,-.6),this.group.add(t)}_paintSkyWash(e,t,i,r,s){const a=Jt(409);e.save(),e.beginPath();const o=52,h=30;e.moveTo(o,h);for(let l=o;l<=t-o;l+=64)e.lineTo(l,h+(a()-.5)*16);for(let l=h;l<=i-h;l+=48)e.lineTo(t-o+(a()-.5)*24,l);for(let l=t-o;l>=o;l-=64)e.lineTo(l,i-h+(a()-.5)*14);for(let l=i-h;l>=h;l-=48)e.lineTo(o+(a()-.5)*22,l);e.closePath(),tt(e,o,h,t-o*2,i-h*2,r,{alpha:.8,blooms:12,seed:409,variationHex:s>.2?"#f0c29e":_.paperLight,edgeBleed:!1}),e.restore()}_paintCelestial(e,t,i,r,s){const a=r.daylight,o=r.hour;if(a>.45){const l=Math.min(1,(a-.45)/.35),c=Math.max(0,Math.min(1,(o-6)/13)),d=t*(.22+c*.56),u=i*(.5-Math.sin(c*Math.PI)*.32);e.save(),e.globalAlpha=l*.92;const f=e.createRadialGradient(d,u,10,d,u,84);f.addColorStop(0,"rgba(248, 224, 130, 0.9)"),f.addColorStop(.55,"rgba(248, 214, 128, 0.32)"),f.addColorStop(1,"rgba(248, 214, 128, 0)"),e.fillStyle=f,e.beginPath(),e.arc(d,u,84,0,Math.PI*2),e.fill(),e.fillStyle="#f6d872",e.strokeStyle=_.ink,e.lineWidth=2.4,Lt(e,d,u,32,32,{points:14,wobble:.04,seed:15}),e.fill(),e.stroke(),e.fillStyle=Ie(_.paperLight,.72);const g=s*3.5%(t+200),v=(m,p,M)=>{e.beginPath(),e.ellipse(m,p,48*M,18*M,0,0,Math.PI*2),e.ellipse(m-24*M,p+4*M,28*M,14*M,0,0,Math.PI*2),e.ellipse(m+24*M,p+4*M,30*M,14*M,0,0,Math.PI*2),e.fill()};v((160+g)%(t+180)-90,118,1),v((680+g*.65)%(t+180)-90,152,.85),e.restore()}const h=Math.max(0,Math.min(1,(.55-a)/.35));if(h>.05){e.save(),e.globalAlpha=h;const l=t*.64,c=i*.25,d=e.createRadialGradient(l,c,12,l,c,92);d.addColorStop(0,"rgba(255, 244, 178, 0.78)"),d.addColorStop(.5,"rgba(248, 228, 130, 0.28)"),d.addColorStop(1,"rgba(248, 228, 130, 0)"),e.fillStyle=d,e.beginPath(),e.arc(l,c,92,0,Math.PI*2),e.fill(),Dt(e,l,c,40,{fill:"#ffea80",angle:-.45});const u=t*.38,f=i*.3,g=e.createRadialGradient(u,f,6,u,f,52);g.addColorStop(0,"rgba(255, 242, 165, 0.6)"),g.addColorStop(1,"rgba(255, 242, 165, 0)"),e.fillStyle=g,e.beginPath(),e.arc(u,f,52,0,Math.PI*2),e.fill(),Ze(e,u,f,32,{fill:"#ffeb82",seed:23,lineWidth:2.5}),Ze(e,t*.52,i*.18,11,{fill:"#ffea80",seed:11,lineWidth:1.6}),Ze(e,t*.78,i*.38,10,{fill:"#ffea80",seed:19,lineWidth:1.6}),e.restore()}}_paintGround(){const e=this.season,t=e.id==="winter"||e.id==="december-christmas",i=t?"#dfe4e2":e.id==="autumn"?"#c59d5e":"#8fb169",r=t?"#f5f6f4":e.id==="autumn"?"#dfc185":"#b7ce94";Ye(this._groundMesh,(s,a,o)=>{var c;s.save(),s.beginPath(),s.moveTo(40,210),s.quadraticCurveTo(a*.28,155,a*.55,178),s.quadraticCurveTo(a*.82,158,a-40,212),s.quadraticCurveTo(a*.86,400,a*.5,392),s.quadraticCurveTo(a*.14,405,40,210),s.closePath(),tt(s,30,140,a-60,270,i,{alpha:.84,blooms:12,seed:707,variationHex:r,edgeBleed:!1}),s.restore(),s.save(),s.strokeStyle=_.woodDark,s.fillStyle=_.woodLight,s.lineWidth=2;for(let d=130;d<a-130;d+=58)ie(s,d,148,12,46,3,{fill:_.woodLight,stroke:_.ink,lineWidth:1.8});xe(s,118,160,a-118,158,{width:5,color:_.woodLight,wobble:1.4,seed:3}),xe(s,118,178,a-118,176,{width:5,color:_.woodLight,wobble:1.4,seed:4}),xe(s,118,160,a-118,158,{width:1.8,color:_.ink,wobble:1.4,seed:3}),s.restore(),s.save(),s.beginPath(),s.moveTo(a*.42,186),s.quadraticCurveTo(a*.56,250,a*.45,330),s.quadraticCurveTo(a*.36,370,a*.38,395),s.lineTo(a*.58,395),s.quadraticCurveTo(a*.56,355,a*.61,315),s.quadraticCurveTo(a*.66,250,a*.52,186),s.closePath(),tt(s,a*.35,180,360,220,"#e8d7ba",{alpha:.78,blooms:6,seed:712,variationHex:"#f5ecda",edgeBleed:!1}),s.restore(),xe(s,64,196,a-64,194,{width:2.2,wobble:2.6,segments:24,seed:70});const h=(c=e.flowerColors)!=null&&c.length?e.flowerColors:[_.flowerPink,_.flowerBlue];[{x:180,y:270,sz:12},{x:265,y:318,sz:10},{x:370,y:256,sz:11},{x:870,y:260,sz:11},{x:960,y:314,sz:13},{x:1090,y:278,sz:10}].forEach((d,u)=>{$o(s,d.x,d.y,d.sz,h[u%h.length],{stemHeight:20,seed:u*19+5})})})}_paintTree(e,t,i,r,s){const a=this.season,o=a.id==="autumn",h=a.id==="spring",l=a.id==="winter"||a.id==="december-christmas",c=l?"#c8d6cf":o?r==="peach"?"#d98a4a":"#c97938":h&&r==="peach"?"#ebb3bc":"#6a965a",d=l?"#eef3f0":o?"#ebc06e":h&&r==="peach"?"#f8d7dc":"#98ba78",u=r==="apple"?"#d65242":r==="pear"?"#c8cf62":"#ed9356",f=this._treeShake[r]>0?Math.sin(s*28)*7*this._treeShake[r]:0;e.save(),e.translate(t/2+f,0),e.fillStyle=_.woodWarm,e.strokeStyle=_.ink,e.lineWidth=3,e.beginPath(),e.moveTo(-24,i-24),e.quadraticCurveTo(-18,i-130,-14,i-210),e.lineTo(16,i-210),e.quadraticCurveTo(18,i-130,28,i-24),e.closePath(),e.fill(),e.stroke(),[{x:0,y:150,rx:112,ry:88,seed:11},{x:-64,y:185,rx:72,ry:60,seed:12},{x:66,y:182,rx:74,ry:62,seed:13},{x:0,y:108,rx:76,ry:58,seed:14}].forEach(m=>{Lt(e,m.x,m.y,m.rx,m.ry,{points:16,wobble:.08,seed:m.seed}),tt(e,m.x-m.rx,m.y-m.ry,m.rx*2,m.ry*2,c,{alpha:.94,blooms:4,seed:m.seed+r.length*7,variationHex:d,edgeBleed:!1}),e.strokeStyle=_.ink,e.lineWidth=2.5,e.stroke()}),l||[{x:-58,y:168},{x:-16,y:122},{x:42,y:148},{x:68,y:196},{x:-24,y:204},{x:18,y:190}].forEach((m,p)=>{const M=Math.sin(s*1.8+p)*2;e.save(),e.translate(m.x+M,m.y),e.fillStyle=u,e.strokeStyle=_.ink,e.lineWidth=2,e.beginPath(),r==="pear"?(e.ellipse(0,4,11,13,0,0,Math.PI*2),e.ellipse(0,-5,7,8,0,0,Math.PI*2)):e.arc(0,0,12,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=_.grassGreen,e.beginPath(),e.ellipse(6,-12,6,3.5,-.5,0,Math.PI*2),e.fill(),e.stroke(),e.restore()}),e.restore()}_paintBenchAndBasket(e,t,i){ie(e,42,48,224,34,8,{fill:_.woodLight,stroke:_.ink,lineWidth:2.6}),ie(e,32,92,244,24,7,{fill:_.woodWarm,stroke:_.ink,lineWidth:2.6}),xe(e,64,48,64,152,{width:8,color:_.woodDark,wobble:.4}),xe(e,244,48,244,152,{width:8,color:_.woodDark,wobble:.4}),e.save(),e.translate(332,126),e.fillStyle="#c99b63",e.strokeStyle=_.ink,e.lineWidth=2.5,e.beginPath(),e.roundRect(-38,-14,76,46,12),e.fill(),e.stroke(),e.beginPath(),e.arc(0,-14,28,Math.PI,0),e.stroke(),[{x:-16,y:-14,c:"#d65242"},{x:4,y:-18,c:"#ed9356"},{x:18,y:-12,c:"#c8cf62"}].forEach(s=>{e.fillStyle=s.c,e.beginPath(),e.arc(s.x,s.y,11,0,Math.PI*2),e.fill(),e.stroke()}),e.restore()}handleInteractableClick(e){const t=e.userData.interactableType;if(t==="tree-apple"||t==="tree-pear"||t==="tree-peach"){const i=t.replace("tree-","");this._treeShake[i]=1;const r=e.position.x+(Math.random()-.5)*1.1,s=-1.95;if(this.ctx.memory&&this.ctx.memory.incrementStat("fruitHarvested",1),this.ctx.episodic){const o=i==="apple"?"mela":i==="pear"?"pera":"pesca";this.ctx.episodic.remember("harvest",`Raccolto una ${o} nel frutteto 🍎`)}return this.ctx.onOrchardFruitDrop?this.ctx.onOrchardFruitDrop(r,s,i):this.ctx.effects.spawnEmote("apple",r,s+.6,{count:1,scale:.5}),i==="apple"?"Una mela fresca!":i==="pear"?"Una pera dolce!":"Una pesca matura!"}return null}mount(e){super.mount(e),this._lastSkyKey="",this._paintGround(),this.ctx.effects.configureAmbient(e.ambientParticle,e.ambientCount||12,{width:14,height:9})}update(e,t,i){["apple","pear","peach"].forEach(o=>{this._treeShake[o]>0&&(this._treeShake[o]=Math.max(0,this._treeShake[o]-e*1.6))});const r=this.season,s=bt(r.skyNight,r.skyDay,i.daylight),a=`${r.id}_${Math.round(i.daylight*20)}`;a!==this._lastSkyKey&&(this._lastSkyKey=a,Ye(this._skyMesh,(o,h,l)=>this._paintSkyWash(o,h,l,s,i.warmth))),Ye(this._celestialMesh,(o,h,l)=>this._paintCelestial(o,h,l,i,t)),Ye(this._appleTree,(o,h,l)=>this._paintTree(o,h,l,"apple",t)),Ye(this._peachTree,(o,h,l)=>this._paintTree(o,h,l,"peach",t)),Ye(this._pearTree,(o,h,l)=>this._paintTree(o,h,l,"pear",t)),this.ctx.engine.setAmbientWash("#24304a",(1-i.daylight)*.16)}}class Ip extends Qt{constructor(e){super("bedroom",e),this.lampOn=!0,this.anchors={bedLeft:{x:-.82,y:-.16},bedRight:{x:.72,y:-.16},napSpot:{x:-.05,y:-.16},centerLeft:{x:-.82,y:-.16},centerRight:{x:.72,y:-.16},rugLeft:{x:-1.1,y:-2.05},rugRight:{x:1,y:-2.05},snackSpot:{x:0,y:-2.05}},this.bounds={minX:-4.2,maxX:4.2,minY:-2.35,maxY:-.65},this._buildRoom()}_buildRoom(){const e=ye(512,256,28,14,(h,l,c)=>{h.fillStyle=_.paper,h.fillRect(0,0,l,c)},{z:-8,transparent:!1});this.group.add(e),this._windowSky=ye(512,512,3.8,4,()=>{},{z:-5.5}),this._windowSky.position.set(3.55,1.35,-5.5),this.group.add(this._windowSky);const t=ye(1440,810,14.8,8.3,(h,l,c)=>this._paintStaticRoom(h,l,c),{z:-3});t.position.y=-.05,this.group.add(t);const i=ye(680,360,5.6,3,(h,l,c)=>this._paintBedBack(h,l,c),{z:-.5});i.position.set(-.05,-.95,-.5),this.group.add(i),this._lampMesh=ye(280,380,2.3,3.1,()=>{},{z:-.2}),this._lampMesh.position.set(-3.9,-.65,-.2),this._lampMesh.userData.interactableType="lamp",this.group.add(this._lampMesh),this.interactables.push(this._lampMesh);const r=ye(620,180,5.1,1.5,(h,l,c)=>this._paintBlanketFront(h,l,c),{z:3.2});r.position.set(-.05,-1.68,3.2),this.group.add(r);const s=document.createElement("canvas");s.width=512,s.height=256;const a=s.getContext("2d"),o=a.createRadialGradient(135,118,12,165,130,240);o.addColorStop(0,"rgba(255, 222, 138, 0.44)"),o.addColorStop(.5,"rgba(255, 198, 108, 0.16)"),o.addColorStop(1,"rgba(255, 198, 108, 0)"),a.fillStyle=o,a.fillRect(0,0,512,256),this._lampGlow=ye(512,256,15,8.5,()=>{},{z:14}),this._lampGlow.material.map=new Qr(s),this._lampGlow.material.map.colorSpace=yt,this._lampGlow.material.needsUpdate=!0,this.group.add(this._lampGlow)}_paintStaticRoom(e,t,i){const a=t-96,o=530;ie(e,48,30,a,o-30,20,{fill:"#eae1d7",stroke:_.ink,lineWidth:3,watercolorSeed:88,variationHex:"#d5cdc4"}),e.fillStyle=Ie(_.woodLight,.14);for(let u=78;u<o-30;u+=54)for(let f=96;f<t-96;f+=72)e.beginPath(),e.arc(f+u/54%2*32,u,4.5,0,Math.PI*2),e.fill();ie(e,48,o,a,i-o-34,16,{fill:"#b78d6a",stroke:_.ink,lineWidth:2.8,watercolorSeed:90,variationHex:_.woodWarm});for(let u=o+42;u<i-42;u+=44)xe(e,56,u,48+a-8,u,{color:Ie(_.woodDark,.4),width:1.5,wobble:1.2,segments:16,seed:u});const h=1066,l=235,c=240,d=265;e.save(),e.globalCompositeOperation="destination-out",e.beginPath(),e.arc(h,l-22,c/2,Math.PI,0),e.lineTo(h+c/2,l+d/2-22),e.lineTo(h-c/2,l+d/2-22),e.closePath(),e.fill(),e.restore(),e.save(),e.strokeStyle=_.ink,e.lineWidth=8,e.beginPath(),e.arc(h,l-22,c/2,Math.PI,0),e.lineTo(h+c/2,l+d/2-22),e.lineTo(h-c/2,l+d/2-22),e.closePath(),e.stroke(),e.strokeStyle=_.woodLight,e.lineWidth=4,e.stroke(),xe(e,h,l-c/2-22,h,l+d/2-22,{width:4.5,wobble:.7}),xe(e,h-c/2,l+12,h+c/2,l+12,{width:4.5,wobble:.7}),ie(e,h-c/2-18,l+d/2-24,c+36,22,6,{fill:_.woodLight,stroke:_.ink,lineWidth:2.5}),e.restore(),ie(e,645,108,140,128,8,{fill:"#9aa8be",stroke:_.woodDark,lineWidth:6,watercolorSeed:23,variationHex:"#7d8fa8"}),Dt(e,738,152,20,{lineWidth:1.8}),Ze(e,682,162,12,{lineWidth:1.5,seed:23}),e.save(),e.beginPath(),e.ellipse(t*.49,655,360,74,0,0,Math.PI*2),tt(e,t*.49-370,575,740,160,"#d7cbb5",{alpha:.9,blooms:7,seed:91,variationHex:"#efe5d2"}),e.strokeStyle=_.ink,e.lineWidth=2.6,e.stroke(),e.restore()}_paintBedBack(e,t,i){ie(e,64,30,t-128,168,42,{fill:_.woodWarm,stroke:_.ink,lineWidth:3.6,watercolorSeed:120,variationHex:_.woodLight}),ie(e,48,162,t-96,156,28,{fill:_.paperLight,stroke:_.ink,lineWidth:3.2}),ie(e,112,118,198,86,30,{fill:"#fcf6ea",stroke:_.ink,lineWidth:2.8,watercolorSeed:122,variationHex:"#eadec9"}),ie(e,368,118,198,86,30,{fill:"#fcf6ea",stroke:_.ink,lineWidth:2.8,watercolorSeed:123,variationHex:"#eadec9"}),e.fillStyle=_.woodDark,e.strokeStyle=_.ink,e.lineWidth=3,e.fillRect(68,302,28,38),e.strokeRect(68,302,28,38),e.fillRect(t-96,302,28,38),e.strokeRect(t-96,302,28,38)}_paintBlanketFront(e,t,i){e.save(),e.beginPath(),e.moveTo(28,44),e.quadraticCurveTo(t*.25,18,t*.5,36),e.quadraticCurveTo(t*.75,16,t-28,44),e.lineTo(t-18,i-18),e.quadraticCurveTo(t*.5,i-4,18,i-18),e.closePath(),tt(e,16,14,t-32,i-16,_.sofaSage,{alpha:.96,blooms:7,seed:130,variationHex:_.sofaShade}),e.strokeStyle=_.ink,e.lineWidth=3.2,e.stroke(),e.fillStyle="#f5ead6",e.beginPath(),e.roundRect(24,24,t-48,30,14),e.fill(),e.stroke(),e.restore()}_paintLamp(e,t,i){const r=t/2;if(ie(e,r-72,210,144,128,12,{fill:_.woodWarm,stroke:_.ink,lineWidth:3,watercolorSeed:140,variationHex:_.woodLight}),xe(e,r-58,258,r+58,258,{width:2.2,wobble:.6}),e.fillStyle=_.xmasGold,e.strokeStyle=_.ink,e.lineWidth=2,e.beginPath(),e.arc(r,234,7,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=_.woodLight,e.strokeStyle=_.ink,e.lineWidth=2.6,e.beginPath(),e.ellipse(r,206,26,10,0,0,Math.PI*2),e.fill(),e.stroke(),xe(e,r,198,r,146,{width:6,color:_.woodDark,wobble:.4}),this.lampOn){const s=e.createRadialGradient(r,122,8,r,122,92);s.addColorStop(0,"rgba(255, 224, 130, 0.72)"),s.addColorStop(1,"rgba(255, 210, 110, 0)"),e.fillStyle=s,e.beginPath(),e.arc(r,122,92,0,Math.PI*2),e.fill()}e.fillStyle=this.lampOn?"#f9e3a1":"#cfc5b4",e.strokeStyle=_.ink,e.lineWidth=2.8,e.beginPath(),e.moveTo(r-34,88),e.lineTo(r+34,88),e.lineTo(r+54,148),e.lineTo(r-54,148),e.closePath(),e.fill(),e.stroke()}_paintWindow(e,t,i,r,s){const a=bt("#5d6f91","#c9dce8",s.daylight);e.fillStyle=a,e.fillRect(0,0,t,i);const o=Math.max(0,1-s.daylight*1.15);if(o>.05){e.save(),e.globalAlpha=o,Dt(e,t*.64,i*.28,32,{angle:-.45});const h=.88+Math.sin(r*2.2)*.12;Ze(e,t*.34,i*.34,16*h,{seed:23,lineWidth:1.8}),Ze(e,t*.5,i*.18,8,{seed:9,lineWidth:1.4}),e.restore()}}handleInteractableClick(e){return e.userData.interactableType==="lamp"?(this.lampOn=!this.lampOn,this.ctx.audio.playClickSoft(),this.lampOn?"Abat-jour accesa":"Buonanotte, luce spenta"):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient(null,0)}update(e,t,i){Ye(this._windowSky,(s,a,o)=>this._paintWindow(s,a,o,t,i)),Ye(this._lampMesh,(s,a,o)=>this._paintLamp(s,a,o));const r=1-i.daylight;this._lampGlow.material.opacity=this.lampOn?.5+r*.45:0,this.ctx.engine.setAmbientWash("#1e2236",this.lampOn?r*.22:r*.42)}}const Js=[{id:"cocoa",label:"Cioccolata calda",emoji:"☕"},{id:"fruit-pie",label:"Torta alla frutta del frutteto",emoji:"🥧"},{id:"xmas-cookies",label:"Biscotti di Natale",emoji:"🍪"}];class Dp extends Qt{constructor(e){super("kitchen",e),this.recipeIndex=0,this._bakeFlash=0,this.anchors={left:{x:-1.45,y:-1.85},right:{x:1.25,y:-1.85},centerLeft:{x:-.95,y:-1.85},centerRight:{x:.95,y:-1.85},snackSpot:{x:0,y:-1.95},napSpot:{x:-.1,y:-1.95}},this.bounds={minX:-4.2,maxX:4,minY:-2.4,maxY:-1.45},this._buildRoom()}_buildRoom(){const e=ye(512,256,28,14,(i,r,s)=>{i.fillStyle=_.paper,i.fillRect(0,0,r,s)},{z:-8,transparent:!1});this.group.add(e),this._windowSky=ye(460,460,3.2,3,()=>{},{z:-5.5}),this._windowSky.position.set(.05,1.48,-5.5),this.group.add(this._windowSky);const t=ye(1440,810,14.8,8.3,(i,r,s)=>this._paintStaticRoom(i,r,s),{z:-3});t.position.y=-.05,this.group.add(t),this._stoveMesh=ye(320,300,2.6,2.45,()=>{},{z:-1.4}),this._stoveMesh.position.set(-3.45,-.35,-1.4),this._stoveMesh.userData.interactableType="oven",this.group.add(this._stoveMesh),this.interactables.push(this._stoveMesh),this._treatMesh=ye(300,200,2.3,1.5,()=>{},{z:-.6}),this._treatMesh.position.set(3.55,.56,-.6),this._treatMesh.userData.interactableType="treat",this.group.add(this._treatMesh),this.interactables.push(this._treatMesh)}_paintStaticRoom(e,t,i){const a=t-96,o=530,h=382;ie(e,48,30,a,o-30,20,{fill:"#f4e9d6",stroke:_.ink,lineWidth:3,watercolorSeed:201,variationHex:"#e7d7bc"}),ie(e,60,272,a-24,114,4,{fill:"#f9f4ea",stroke:_.inkSoft,lineWidth:1.6}),e.strokeStyle=Ie(_.sofaShade,.22),e.lineWidth=1.4;for(let p=96;p<48+a-18;p+=44)e.beginPath(),e.moveTo(p,274),e.lineTo(p,384),e.stroke();for(let p=310;p<384;p+=36)e.beginPath(),e.moveTo(62,p),e.lineTo(48+a-14,p),e.stroke();ie(e,48,o,a,i-o-34,16,{fill:"#c4976d",stroke:_.ink,lineWidth:2.8,watercolorSeed:205,variationHex:_.woodWarm});for(let p=o+42;p<i-42;p+=44)xe(e,56,p,48+a-8,p,{color:Ie(_.woodDark,.42),width:1.5,wobble:1.2,segments:18,seed:p});const l=66,c=a-36,d=o-h;ie(e,l,h,c,d,10,{fill:"#6e8c68",stroke:_.ink,lineWidth:3,watercolorSeed:210,variationHex:"#557250"}),[82,178,520,622,724,826,928,1030,1132,1234].forEach((p,M)=>{const A=M===1?82:90;ie(e,p,h+26,A,32,4,{fill:"#7d9b77",stroke:_.ink,lineWidth:2}),ie(e,p,h+66,A,70,5,{fill:"#7d9b77",stroke:_.ink,lineWidth:2}),e.fillStyle=_.xmasGold,e.strokeStyle=_.ink,e.lineWidth=1.6,e.beginPath(),e.arc(p+A/2,h+42,4.2,0,Math.PI*2),e.fill(),e.stroke(),e.beginPath(),e.arc(p+(M%2===0?A-14:14),h+86,4.2,0,Math.PI*2),e.fill(),e.stroke()}),ie(e,l-6,h-12,c+12,24,7,{fill:"#c89b6e",stroke:_.ink,lineWidth:2.8,watercolorSeed:212,variationHex:_.woodLight});const f=725,g=225,v=246,m=215;e.save(),e.globalCompositeOperation="destination-out",e.beginPath(),e.roundRect(f-v/2,g-m/2,v,m,28),e.fill(),e.restore(),ie(e,f-v/2,g-m/2,v,m,28,{stroke:_.ink,lineWidth:5.5}),xe(e,f,g-m/2,f,g+m/2,{width:4,wobble:.6}),xe(e,f-v/2,g,f+v/2,g,{width:4,wobble:.6}),ie(e,f-v/2-14,g+m/2-10,v+28,16,5,{fill:_.woodLight,stroke:_.ink,lineWidth:2.4}),ie(e,f+64,g+m/2-42,34,32,6,{fill:"#c87250",stroke:_.ink,lineWidth:2}),e.fillStyle=_.grassGreen,e.beginPath(),e.ellipse(f+74,g+m/2-50,10,14,-.4,0,Math.PI*2),e.ellipse(f+88,g+m/2-52,10,14,.4,0,Math.PI*2),e.fill(),e.stroke(),e.strokeStyle=_.ink,e.lineWidth=6,e.beginPath(),e.moveTo(f-4,h-12),e.lineTo(f-4,h-46),e.arc(f+12,h-46,16,Math.PI,0),e.stroke(),e.strokeStyle=_.xmasGold,e.lineWidth=3,e.stroke(),ie(e,118,152,340,20,6,{fill:"#6e8c68",stroke:_.ink,lineWidth:2.5}),[152,204,260,320,382].forEach((p,M)=>{const A=["#d66552","#e8b95c","#98b473","#b894c8","#f5ecda"][M];ie(e,p,108,34,44,8,{fill:A,stroke:_.ink,lineWidth:2}),e.fillStyle=_.paperLight,e.fillRect(p-2,102,38,10),e.strokeRect(p-2,102,38,10)}),xe(e,138,224,438,224,{width:4,color:_.xmasGold,wobble:.4}),[186,256,336].forEach((p,M)=>{xe(e,p,224,p,248,{width:2.2,color:_.ink}),e.fillStyle=M===2?_.woodLight:"#cc7e54",e.strokeStyle=_.ink,e.lineWidth=2.2,e.beginPath(),e.arc(p,268,M===2?14:20,0,Math.PI*2),e.fill(),e.stroke()}),ie(e,945,152,365,20,6,{fill:"#6e8c68",stroke:_.ink,lineWidth:2.5}),[0,1,2].forEach(p=>{ie(e,982,136-p*10,66,12,6,{fill:_.paperLight,stroke:_.ink,lineWidth:1.8})}),ie(e,1096,106,52,46,18,{fill:_.flowerBlue,stroke:_.ink,lineWidth:2.2}),ie(e,1212,106,46,46,8,{fill:"#c87250",stroke:_.ink,lineWidth:2.2}),e.fillStyle=_.grassGreen;for(let p=0;p<4;p++)e.beginPath(),e.ellipse(1218+p*12,100,10,16,(p-1.5)*.4,0,Math.PI*2),e.fill(),e.stroke();e.beginPath(),e.ellipse(1258,138,8,14,.3,0,Math.PI*2),e.ellipse(1264,166,7,13,.4,0,Math.PI*2),e.fill(),e.stroke(),e.save(),e.beginPath(),e.roundRect(185,616,1070,96,38),tt(e,185,616,1070,96,"#d98f6d",{alpha:.88,blooms:10,seed:215,variationHex:"#efc7ab"}),e.strokeStyle=_.ink,e.lineWidth=2.8,e.stroke(),e.strokeStyle=_.paperLight,e.lineWidth=4.5,e.setLineDash([14,10]),e.beginPath(),e.roundRect(212,634,1016,60,26),e.stroke(),e.restore()}_paintWindow(e,t,i,r,s){var c;const a=(c=this.ctx.weatherSystem)==null?void 0:c.isRaining(),l=bt(a?"#5b6c84":"#6c7fa0",a?"#b7c6d2":"#d2e2ee",s.daylight);if(e.fillStyle=l,e.fillRect(0,0,t,i),s.daylight<.3&&(Dt(e,t*.68,i*.3,28,{angle:-.45}),Ze(e,t*.3,i*.32,13,{seed:23})),a){e.strokeStyle="rgba(255, 255, 255, 0.55)",e.lineWidth=2;for(let d=0;d<18;d++){const u=(d*53+r*38)%t,f=(d*71+r*210)%i;e.beginPath(),e.moveTo(u,f),e.lineTo(u-6,f+22),e.stroke()}}}_paintStove(e,t,i,r){ie(e,36,98,t-72,174,14,{fill:"#5c7c57",stroke:_.ink,lineWidth:3.2,watercolorSeed:220,variationHex:"#4b6847"});const s=.76+Math.sin(r*5.2)*.14+this._bakeFlash*.2;ie(e,68,150,t-136,90,12,{fill:Ie(_.fireOrange,s),stroke:_.ink,lineWidth:2.8}),xe(e,82,138,t-82,138,{width:5,color:_.xmasGold,wobble:.3}),[82,128,174,220].forEach(a=>{e.fillStyle=_.xmasGold,e.strokeStyle=_.ink,e.lineWidth=2,e.beginPath(),e.arc(a,118,7.5,0,Math.PI*2),e.fill(),e.stroke()}),ie(e,94,48,108,52,12,{fill:"#c45b43",stroke:_.ink,lineWidth:2.8}),e.strokeStyle=Ie(_.paperLight,.8),e.lineWidth=4,e.lineCap="round";for(let a=0;a<3;a++){const o=122+a*26,h=40-(r*22+a*14)%36;e.beginPath(),e.arc(o+Math.sin(r*2.5+a)*5,h,7,0,Math.PI*1.4),e.stroke()}}_paintTreat(e,t,i,r){const s=Js[this.recipeIndex],a=t/2,o=i*.72;if(e.fillStyle=_.paperLight,e.strokeStyle=_.ink,e.lineWidth=2.6,e.beginPath(),e.ellipse(a,o+10,78,18,0,0,Math.PI*2),e.fill(),e.stroke(),s.id==="cocoa")[-32,32].forEach((l,c)=>{ie(e,a+l-21,o-34,42,42,9,{fill:c===0?_.xmasRed:_.flowerBlue,stroke:_.ink,lineWidth:2.4}),e.fillStyle="#5c3624",e.beginPath(),e.ellipse(a+l,o-32,18,7,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#ffffff",e.beginPath(),e.arc(a+l-4,o-34,5,0,Math.PI*2),e.fill(),e.stroke()});else if(s.id==="fruit-pie"){e.fillStyle="#d99e57",e.beginPath(),e.ellipse(a,o-6,56,24,0,0,Math.PI*2),e.fill(),e.stroke(),e.strokeStyle="#9f652d",e.lineWidth=3.5;for(let l=-28;l<=28;l+=18)e.beginPath(),e.moveTo(a+l,o-26),e.lineTo(a+l,o+12),e.stroke()}else Ze(e,a-24,o-6,20,{fill:"#d6a468",lineWidth:2}),Ze(e,a+22,o-8,18,{fill:"#c87058",lineWidth:2,seed:8});e.strokeStyle=Ie(_.paperLight,.72),e.lineWidth=3;const h=o-50-r*18%24;e.beginPath(),e.arc(a,h,7,0,Math.PI*1.2),e.stroke()}handleInteractableClick(e){var i,r,s;const t=e.userData.interactableType;if(t==="oven"||t==="treat"){this.recipeIndex=(this.recipeIndex+1)%Js.length,this._bakeFlash=1;const a=Js[this.recipeIndex];return this.ctx.audio.playSparkle(),this.ctx.effects.spawnEmote("sparkle",3.55,.55,{count:4,scale:.42}),this.ctx.memory&&(this.ctx.memory.incrementStat("bakedTreats",1),this.ctx.memory.addBond(1)),this.ctx.episodic&&this.ctx.episodic.remember("baked",`Preparato: ${a.label} ${a.emoji}`),a.id==="fruit-pie"&&((s=(r=(i=this.ctx.memory)==null?void 0:i.data)==null?void 0:r.stats)==null?void 0:s.fruitHarvested)>0?`Preparato: ${a.label} ${a.emoji} (con la frutta del frutteto!)`:`Preparato: ${a.label} ${a.emoji}`}return null}mount(e){super.mount(e),this.ctx.effects.configureAmbient(null,0)}update(e,t,i){this._bakeFlash>0&&(this._bakeFlash=Math.max(0,this._bakeFlash-e*1.5)),Ye(this._windowSky,(r,s,a)=>this._paintWindow(r,s,a,t,i)),Ye(this._stoveMesh,(r,s,a)=>this._paintStove(r,s,a,t)),Ye(this._treatMesh,(r,s,a)=>this._paintTreat(r,s,a,t)),this.ctx.engine.setAmbientWash("#2a201d",(1-i.daylight)*.16)}}class kp extends Qt{constructor(e){super("onsen",e),this.lanternGlow=!0,this.anchors={left:{x:-1.1,y:-1.45},right:{x:1.1,y:-1.45},centerLeft:{x:-.95,y:-1.45},centerRight:{x:.95,y:-1.45},napSpot:{x:0,y:-1.45},snackSpot:{x:0,y:-1.45}},this.bounds={minX:-2.6,maxX:2.6,minY:-1.75,maxY:-1.2},this._buildLayers()}_buildLayers(){const e=ye(512,256,28,14,(t,i,r)=>{t.fillStyle=_.paper,t.fillRect(0,0,i,r)},{z:-8,transparent:!1});this.group.add(e),this._skyMesh=ye(1024,512,14.8,7.6,()=>{},{z:-5}),this._skyMesh.position.y=.7,this.group.add(this._skyMesh),this._rockMesh=ye(1280,540,14.8,6.2,(t,i,r)=>this._paintRocksAndBamboo(t,i,r),{z:-2}),this._rockMesh.position.y=-1.65,this.group.add(this._rockMesh),this._lanternMesh=ye(640,260,8.2,3.2,()=>{},{z:-.8}),this._lanternMesh.position.set(0,.35,-.8),this._lanternMesh.userData.interactableType="lantern",this.group.add(this._lanternMesh),this.interactables.push(this._lanternMesh),this._waterFront=ye(1100,320,12.2,3.5,()=>{},{z:3.1}),this._waterFront.position.set(0,-2.05,3.1),this.group.add(this._waterFront)}_paintRocksAndBamboo(e,t,i){e.save();for(let s=140;s<t-140;s+=26)ie(e,s,68,22,195,6,{fill:"#b99c62",stroke:_.inkSoft,lineWidth:1.6,watercolorSeed:s,variationHex:"#9d834e"});e.restore(),e.beginPath(),e.ellipse(t/2,i*.72,600,210,0,0,Math.PI*2),tt(e,40,180,t-80,340,"#e5e9ea",{alpha:.94,blooms:8,seed:311,variationHex:"#f6f8f7",edgeBleed:!1}),[{x:210,y:270,rx:86,ry:52},{x:340,y:238,rx:74,ry:44},{x:520,y:222,rx:92,ry:42},{x:760,y:225,rx:88,ry:42},{x:960,y:245,rx:80,ry:46},{x:1090,y:280,rx:84,ry:52}].forEach((s,a)=>{Lt(e,s.x,s.y,s.rx,s.ry,{points:14,wobble:.08,seed:320+a}),tt(e,s.x-s.rx,s.y-s.ry,s.rx*2,s.ry*2,"#918e89",{alpha:.96,blooms:4,seed:330+a,variationHex:"#73706a"}),e.strokeStyle=_.ink,e.lineWidth=2.6,e.stroke()}),e.beginPath(),e.ellipse(t/2,345,445,118,0,0,Math.PI*2),tt(e,t/2-445,225,890,240,"#8cc0c4",{alpha:.92,blooms:10,seed:340,variationHex:"#badde0"}),e.strokeStyle=_.inkSoft,e.lineWidth=2.4,e.stroke()}_paintLanterns(e,t,i,r){const s=(a,o,h)=>{const l=this.lanternGlow?.65+.3*Math.sin(r*2.2+h):.15;if(this.lanternGlow){const c=e.createRadialGradient(a,o,8,a,o,96);c.addColorStop(0,Ie("#ffdc85",.68*l)),c.addColorStop(1,Ie("#ffba52",0)),e.fillStyle=c,e.beginPath(),e.arc(a,o,96,0,Math.PI*2),e.fill()}ie(e,a-28,o-38,56,76,20,{fill:this.lanternGlow?"#f5cf7f":"#c9beab",stroke:_.ink,lineWidth:2.6}),e.fillStyle=_.woodDark,e.fillRect(a-20,o-42,40,8),e.fillRect(a-20,o+34,40,8)};s(120,128,0),s(t-120,128,1)}_paintWaterFront(e,t,i,r){e.save(),e.beginPath(),e.ellipse(t/2,i*.65,510,108,0,0,Math.PI*2),e.fillStyle="rgba(138, 196, 200, 0.52)",e.fill(),e.strokeStyle="rgba(255, 255, 255, 0.55)",e.lineWidth=2.6;const s=1+Math.sin(r*1.4)*.08;e.beginPath(),e.ellipse(t*.42,i*.55,76*s,16*s,0,0,Math.PI*2),e.ellipse(t*.58,i*.55,74*s,16*s,0,0,Math.PI*2),e.stroke(),[{x:250,y:175,phase:0},{x:325,y:205,phase:1.5},{x:760,y:185,phase:2.8},{x:845,y:210,phase:4.1}].forEach(o=>{const h=Math.sin(r*2+o.phase)*5;e.fillStyle="#f2c34f",e.strokeStyle=_.ink,e.lineWidth=2.2,e.beginPath(),e.arc(o.x,o.y+h,16,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=_.grassGreen,e.beginPath(),e.ellipse(o.x+8,o.y+h-14,7,4,-.5,0,Math.PI*2),e.fill(),e.stroke()});for(let o=0;o<6;o++){const h=240+o*125+Math.sin(r*.9+o)*24,l=150-(r*26+o*28)%120,c=Math.max(0,.34*(1-(150-l)/120)),d=e.createRadialGradient(h,l,8,h,l,54);d.addColorStop(0,`rgba(255, 252, 244, ${c})`),d.addColorStop(1,"rgba(255, 252, 244, 0)"),e.fillStyle=d,e.beginPath(),e.arc(h,l,54,0,Math.PI*2),e.fill()}e.restore()}_paintSky(e,t,i,r,s){const a=bt("#5d6f91","#c7d8e8",s.daylight);e.fillStyle=a,e.fillRect(0,0,t,i);const o=Math.max(0,1-s.daylight*1.15);if(o>.05){e.save(),e.globalAlpha=o,Dt(e,t*.68,i*.25,36,{angle:-.45});const h=.88+Math.sin(r*2.2)*.12;Ze(e,t*.32,i*.3,20*h,{seed:23}),Ze(e,t*.52,i*.18,9,{seed:11,lineWidth:1.5}),e.restore()}}handleInteractableClick(e){return e.userData.interactableType==="lantern"?(this.lanternGlow=!this.lanternGlow,this.ctx.audio.playClickSoft(),this.lanternGlow?"Lanterne accese":"Lanterne spente"):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient("snow",22,{width:14,height:9})}update(e,t,i){Ye(this._skyMesh,(r,s,a)=>this._paintSky(r,s,a,t,i)),Ye(this._lanternMesh,(r,s,a)=>this._paintLanterns(r,s,a,t)),Ye(this._waterFront,(r,s,a)=>this._paintWaterFront(r,s,a,t)),this.ctx.engine.setAmbientWash("#24304a",(1-i.daylight)*.16)}}class Up extends Qt{constructor(e){super("veranda",e),this.lightsOn=!0,this._shootingStar={active:!1,progress:0,startX:.2,startY:.18,timer:4.5},this.anchors={left:{x:-.78,y:-.44},right:{x:.72,y:-.44},centerLeft:{x:-.68,y:-.44},centerRight:{x:.68,y:-.44},napSpot:{x:0,y:-.44},snackSpot:{x:0,y:-1.95}},this.bounds={minX:-4.2,maxX:4.2,minY:-2.25,maxY:-1.1},this._buildLayers()}_buildLayers(){const e=ye(512,256,28,14,(i,r,s)=>{i.fillStyle=_.paper,i.fillRect(0,0,r,s)},{z:-8,transparent:!1});this.group.add(e),this._skyMesh=ye(1024,512,14.8,7.6,()=>{},{z:-5}),this._skyMesh.position.y=.75,this.group.add(this._skyMesh);const t=ye(1280,460,14.8,5.2,(i,r,s)=>this._paintDeck(i,r,s),{z:-2});t.position.y=-1.75,this.group.add(t),this._hammockMesh=ye(960,260,11.4,2.2,()=>{},{z:3.1}),this._hammockMesh.position.set(0,-.95,3.1),this.group.add(this._hammockMesh),this._lightsMesh=ye(1200,180,13,1.9,()=>{},{z:.4}),this._lightsMesh.position.set(0,3.05,.4),this._lightsMesh.userData.interactableType="veranda-lights",this.group.add(this._lightsMesh),this.interactables.push(this._lightsMesh)}_paintDeck(e,t,i){xe(e,80,152,t-80,152,{width:14,color:_.woodWarm,wobble:.8}),xe(e,80,152,t-80,152,{width:2.8,color:_.ink,wobble:.8});for(let s=110;s<t-90;s+=68)ie(e,s,158,12,118,3,{fill:_.woodLight,stroke:_.ink,lineWidth:1.8});ie(e,46,268,t-92,168,16,{fill:"#b98d62",stroke:_.ink,lineWidth:2.8,watercolorSeed:511,variationHex:_.woodWarm});for(let s=310;s<425;s+=36)xe(e,56,s,t-56,s,{color:Ie(_.woodDark,.4),width:1.5,wobble:.8,seed:s});ie(e,136,40,34,248,8,{fill:_.woodWarm,stroke:_.ink,lineWidth:2.8}),ie(e,t-170,40,34,248,8,{fill:_.woodWarm,stroke:_.ink,lineWidth:2.8});const r=(s,a)=>{ie(e,s-26,a,52,54,10,{fill:"#c87250",stroke:_.ink,lineWidth:2.4}),e.fillStyle=_.grassGreen,e.strokeStyle=_.ink,e.lineWidth=2,[-.5,-.15,.25,.55].forEach(o=>{e.save(),e.translate(s,a),e.rotate(o),e.beginPath(),e.ellipse(0,-34,10,32,0,0,Math.PI*2),e.fill(),e.stroke(),e.restore()})};r(225,290),r(t-225,290)}_paintHammock(e,t,i,r){const s=Math.sin(r*1.1)*10;e.save(),xe(e,14,42,268,128+s*.4,{width:4,color:_.woodDark,wobble:.6}),xe(e,t-14,42,t-268,128+s*.4,{width:4,color:_.woodDark,wobble:.6}),e.beginPath(),e.moveTo(260,118+s*.4),e.quadraticCurveTo(t/2,225+s,t-260,118+s*.4),e.quadraticCurveTo(t/2,178+s*.6,260,118+s*.4),e.closePath(),tt(e,110,110,t-220,130,"#e89d80",{alpha:.94,blooms:6,seed:525,variationHex:"#f6d6c3"}),e.strokeStyle=_.ink,e.lineWidth=3,e.stroke(),e.restore()}_paintLights(e,t,i,r){e.save(),e.strokeStyle=_.ink,e.lineWidth=3,e.beginPath(),e.moveTo(40,26),e.quadraticCurveTo(t*.25,112,t*.5,42),e.quadraticCurveTo(t*.75,112,t-40,26),e.stroke();for(let s=1;s<14;s++){const a=s/14,o=a<.5?a*2:(a-.5)*2,h=40+(t-80)*a,l=(1-o)*(1-o)*28+2*(1-o)*o*112+o*o*38,c=this.lightsOn?.55+.45*Math.sin(r*2.5+s):.2;if(this.lightsOn){const d=e.createRadialGradient(h,l+10,2,h,l+10,26);d.addColorStop(0,Ie(_.starYellow,.78*c)),d.addColorStop(1,Ie(_.starYellow,0)),e.fillStyle=d,e.beginPath(),e.arc(h,l+10,26,0,Math.PI*2),e.fill()}e.fillStyle=this.lightsOn?_.starYellow:"#b7afa1",e.strokeStyle=_.ink,e.lineWidth=2,e.beginPath(),e.arc(h,l+10,7,0,Math.PI*2),e.fill(),e.stroke()}e.restore()}_paintSky(e,t,i,r,s){const a=bt("#4f6286","#b8d7e8",s.daylight);e.fillStyle=a,e.fillRect(0,0,t,i);const o=Math.max(0,1-s.daylight*1.15);if(o>.05){e.save(),e.globalAlpha=o,Dt(e,t*.72,i*.25,36,{angle:-.45});const h=.88+Math.sin(r*2.2)*.12;Ze(e,t*.3,i*.28,20*h,{seed:23}),Ze(e,t*.52,i*.18,9,{seed:11,lineWidth:1.5}),Ze(e,t*.18,i*.4,8,{seed:17,lineWidth:1.4});const l=this._shootingStar;if(l.active){const c=(l.startX+l.progress*.45)*t,d=(l.startY+l.progress*.2)*i,u=e.createLinearGradient(c-95,d-42,c,d);u.addColorStop(0,"rgba(255, 240, 165, 0)"),u.addColorStop(1,"rgba(255, 248, 205, 0.95)"),e.strokeStyle=u,e.lineWidth=4,e.lineCap="round",e.beginPath(),e.moveTo(c-95,d-42),e.lineTo(c,d),e.stroke()}e.restore()}}handleInteractableClick(e){return e.userData.interactableType==="veranda-lights"?(this.lightsOn=!this.lightsOn,this.ctx.audio.playClickSoft(),this.lightsOn?"Lucine veranda accese":"Lucine veranda spente"):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient("firefly",18,{width:14,height:8})}update(e,t,i){const r=this._shootingStar;r.active?(r.progress+=e*1.1,r.progress>=1&&(r.active=!1,r.timer=5+Math.random()*6)):(r.timer-=e,r.timer<=0&&(r.active=!0,r.progress=0,r.startX=.1+Math.random()*.35,r.startY=.12+Math.random()*.18)),Ye(this._skyMesh,(s,a,o)=>this._paintSky(s,a,o,t,i)),Ye(this._hammockMesh,(s,a,o)=>this._paintHammock(s,a,o,t)),Ye(this._lightsMesh,(s,a,o)=>this._paintLights(s,a,o,t)),this.ctx.engine.setAmbientWash("#1e2b45",(1-i.daylight)*.16)}}class Np extends Qt{constructor(e){super("city",e),this.lampsOn=!0,this.fireworks=[],this._showTimer=0,this._spawnCooldown=0,this._nextShowTimer=2,this.anchors={left:{x:-1.85,y:-1.85},right:{x:1.55,y:-1.85},centerLeft:{x:-.95,y:-1.85},centerRight:{x:.95,y:-1.85},snackSpot:{x:-.1,y:-1.9},napSpot:{x:-.1,y:-1.85},stargazeLeft:{x:-.9,y:-1.7},stargazeRight:{x:.8,y:-1.7}},this.bounds={minX:-4.6,maxX:4.6,minY:-2.35,maxY:-1.45},this._buildLayers()}_buildLayers(){const e=ye(512,256,28,14,(r,s,a)=>{r.fillStyle=_.paper,r.fillRect(0,0,s,a)},{z:-8,transparent:!1});this.group.add(e),this._skyMesh=ye(1024,512,14.8,7.6,()=>{},{z:-5}),this._skyMesh.position.y=.85,this.group.add(this._skyMesh);const t=ye(1440,540,14.8,5.5,(r,s,a)=>this._paintCapuaSkyline(r,s,a),{z:-1.6});t.position.y=1.25,this.group.add(t),this._riverMesh=ye(1440,260,14.8,2.7,()=>{},{z:-2.4}),this._riverMesh.position.y=-.68,this.group.add(this._riverMesh);const i=ye(1440,360,14.8,3.7,(r,s,a)=>this._paintPromenade(r,s,a),{z:-1});i.position.y=-2.25,this.group.add(i),this._lampsMesh=ye(1280,420,13.4,4.4,()=>{},{z:-.4}),this._lampsMesh.position.set(0,-.35,-.4),this._lampsMesh.userData.interactableType="city-lamps",this.group.add(this._lampsMesh),this.interactables.push(this._lampsMesh)}_paintCapuaSkyline(e,t,i){e.beginPath(),e.moveTo(0,i-120),e.quadraticCurveTo(t*.25,i-185,t*.5,i-145),e.quadraticCurveTo(t*.78,i-195,t,i-135),e.lineTo(t,i),e.lineTo(0,i),e.closePath(),tt(e,0,i-200,t,200,"#8ea09c",{alpha:.55,blooms:6,seed:601,variationHex:"#a7b7b2",edgeBleed:!1});const r=i-146;e.save(),e.beginPath(),e.moveTo(60,r),e.lineTo(t-60,r),e.lineTo(t-60,i-38);const s=5,a=(t-180)/s;for(let l=s-1;l>=0;l--){const c=90+l*a+a/2;e.lineTo(c+a*.42,i-38),e.arc(c,i-38,a*.34,0,Math.PI,!0),e.lineTo(c-a*.42,i-38)}e.lineTo(60,i-38),e.closePath(),tt(e,60,r,t-120,120,"#d2c2aa",{alpha:.94,blooms:8,seed:605,variationHex:"#b8a68d"}),e.strokeStyle=_.ink,e.lineWidth=2.6,e.stroke(),e.restore();const o=(l,c,d,u)=>{const f=r-d+12;e.beginPath(),e.moveTo(l-c/2,r+4),e.lineTo(l-c*.44,f),e.lineTo(l+c*.44,f),e.lineTo(l+c/2,r+4),e.closePath(),tt(e,l-c/2,f,c,d,"#d8cab2",{alpha:.96,blooms:5,seed:u,variationHex:"#b8a78c"}),e.strokeStyle=_.ink,e.lineWidth=2.8,e.stroke(),xe(e,l-c*.14,f+6,l-c*.14,r,{width:1.6,color:Ie(_.inkSoft,.45),wobble:.6}),[.35,.62].forEach(g=>{e.fillStyle=_.inkSoft,e.beginPath(),e.roundRect(l-6,f+d*g,12,20,[6,6,1,1]),e.fill()});for(let g=-2;g<=2;g++)g%2===0&&ie(e,l+g*(c*.18)-8,f-12,16,14,2,{fill:"#d8cab2",stroke:_.ink,lineWidth:2})},h=t*.5;ie(e,h-66,r-94,132,98,6,{fill:"#ccbea5",stroke:_.ink,lineWidth:2.6}),e.fillStyle="#4a433d",e.beginPath(),e.arc(h,r-22,28,Math.PI,0),e.lineTo(h+28,r+4),e.lineTo(h-28,r+4),e.closePath(),e.fill(),e.stroke(),o(h-102,88,198,610),o(h+102,88,198,611)}_paintRiver(e,t,i,r,s){const a=bt("#4b6285","#87adc4",s.daylight),o=bt("#354866","#6d94ad",s.daylight),h=e.createLinearGradient(0,0,0,i);h.addColorStop(0,a),h.addColorStop(1,o),e.fillStyle=h,e.fillRect(0,0,t,i),e.strokeStyle="rgba(255, 248, 224, 0.34)",e.lineWidth=2.6,e.lineCap="round";for(let l=0;l<16;l++){const c=(l*98+Math.sin(r*.9+l)*20)%t,d=28+l%5*38;e.beginPath(),e.moveTo(c,d),e.lineTo(c+46+Math.sin(r*1.4+l)*14,d),e.stroke()}this.lampsOn&&[t*.18,t*.82].forEach((l,c)=>{for(let d=0;d<5;d++){const u=26+d*12+Math.sin(r*2.5+d+c)*8;e.fillStyle=`rgba(255, 220, 125, ${.28-d*.04})`,e.beginPath(),e.ellipse(l,26+d*30,u,5,0,0,Math.PI*2),e.fill()}})}_paintPromenade(e,t,i){ie(e,38,12,t-76,42,8,{fill:"#cfc3b0",stroke:_.ink,lineWidth:2.6,watercolorSeed:630,variationHex:"#b8aa96"}),ie(e,38,52,t-76,i-66,14,{fill:"#c8b498",stroke:_.ink,lineWidth:2.8,watercolorSeed:632,variationHex:"#b59f82"}),e.strokeStyle=Ie(_.inkSoft,.22),e.lineWidth=1.6;for(let r=96;r<i-42;r+=38)xe(e,64,r,t-64,r,{width:1.4,wobble:1.5,segments:20,seed:r})}_paintLamps(e,t,i,r){const s=(a,o)=>{xe(e,a,i-38,a,86,{width:9,color:_.inkSoft,wobble:.3}),xe(e,a-14,i-38,a+14,i-38,{width:10,color:_.inkSoft,wobble:.2});const h=this.lampsOn?.72+.24*Math.sin(r*2.1+o):.15;if(this.lampsOn){const l=e.createRadialGradient(a,76,8,a,76,110);l.addColorStop(0,Ie("#ffe28a",.75*h)),l.addColorStop(1,Ie("#ffbe58",0)),e.fillStyle=l,e.beginPath(),e.arc(a,76,110,0,Math.PI*2),e.fill()}ie(e,a-18,52,36,42,10,{fill:this.lampsOn?"#fae298":"#b7b0a2",stroke:_.ink,lineWidth:2.5})};s(136,0),s(t-136,1)}_paintDish(e,t,i){const r=t/2,s=i/2+8;e.fillStyle=_.paperLight,e.strokeStyle=_.ink,e.lineWidth=2.6,e.beginPath(),e.ellipse(r,s+12,68,22,0,0,Math.PI*2),e.fill(),e.stroke(),DINNER_DISHES[this.dishIndex].id==="pizza"?(e.fillStyle="#e5a95e",e.beginPath(),e.ellipse(r,s+2,46,20,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#d95742",e.beginPath(),e.ellipse(r,s+1,36,14,0,0,Math.PI*2),e.fill(),e.fillStyle="#f8efd6",[[-14,0],[10,-4],[4,6],[-2,-2]].forEach(([o,h])=>{e.beginPath(),e.arc(r+o,s+h,6,0,Math.PI*2),e.fill()}),e.fillStyle=_.grassGreen,e.beginPath(),e.ellipse(r+18,s+4,6,3.5,.4,0,Math.PI*2),e.fill()):(e.fillStyle="#dfaa68",e.beginPath(),e.roundRect(r-28,s+2,56,14,6),e.fill(),e.stroke(),e.fillStyle="#6b3e28",e.fillRect(r-28,s-6,56,10),e.strokeRect(r-28,s-6,56,10),e.fillStyle="#89ad65",e.fillRect(r-30,s-11,60,6),e.fillStyle="#e5b16c",e.beginPath(),e.arc(r,s-10,28,Math.PI,0),e.closePath(),e.fill(),e.stroke())}_paintSky(e,t,i,r,s){const a=s.warmth;let o=bt("#4f6286","#c5d8e8",s.daylight);a>.25&&(o=bt(o,"#e8a888",a*.65)),e.fillStyle=o,e.fillRect(0,0,t,i);const h=Math.max(0,1-s.daylight*1.15);if(h>.05){e.save(),e.globalAlpha=h,Dt(e,t*.24,i*.22,34,{angle:-.45});const l=.88+Math.sin(r*2.2)*.12;Ze(e,t*.72,i*.24,18*l,{seed:23}),Ze(e,t*.52,i*.16,9,{seed:11,lineWidth:1.5}),Ze(e,t*.84,i*.36,8,{seed:19,lineWidth:1.4}),e.restore()}for(const l of this.fireworks){const c=l.x*t,d=l.y*i,u=l.progress,f=Math.max(0,1-Math.pow(u,1.35));e.save(),e.globalAlpha=f;const g=e.createRadialGradient(c,d,4,c,d,48+u*75);g.addColorStop(0,Ie(l.color,.55)),g.addColorStop(1,Ie(l.color,0)),e.fillStyle=g,e.beginPath(),e.arc(c,d,48+u*75,0,Math.PI*2),e.fill(),e.strokeStyle=l.color,e.lineWidth=4.2,e.lineCap="round";for(let v=0;v<14;v++){const m=v/14*Math.PI*2+l.rot,p=12+u*28,M=28+u*92;e.beginPath(),e.moveTo(c+Math.cos(m)*p,d+Math.sin(m)*p),e.lineTo(c+Math.cos(m)*M,d+Math.sin(m)*M),e.stroke(),e.fillStyle="#fff9df",e.beginPath(),e.arc(c+Math.cos(m)*(M+6),d+Math.sin(m)*(M+6),3.6,0,Math.PI*2),e.fill()}e.restore()}}_spawnFireworkBurst(){const e=["#ffd95e","#f27970","#8ac4f0","#cfa0e8","#f5a962"];this.fireworks.push({x:.18+Math.random()*.64,y:.16+Math.random()*.24,progress:0,rot:Math.random()*Math.PI,color:e[Math.floor(Math.random()*e.length)]})}handleInteractableClick(e){return e.userData.interactableType==="city-lamps"?(this.lampsOn=!this.lampsOn,this.ctx.audio.playClickSoft(),this.lampsOn?"Lampioni accesi":"Lampioni spenti"):null}mount(e){super.mount(e),this.fireworks=[],this._showTimer=11,this._spawnCooldown=.05,this.ctx.effects.configureAmbient("firefly",10,{width:14,height:7}),this.ctx.bus.emit("city:fireworks",{label:"Fuochi d’artificio! 🎆 Stella & Luna li guardano insieme"})}update(e,t,i){for(let r=this.fireworks.length-1;r>=0;r--)this.fireworks[r].progress+=e*.58,this.fireworks[r].progress>=1&&this.fireworks.splice(r,1);this._showTimer>0?(this._showTimer-=e,this._spawnCooldown-=e,this._spawnCooldown<=0&&(this._spawnFireworkBurst(),this._spawnCooldown=.65+Math.random()*.55)):(this._nextShowTimer-=e,this._nextShowTimer<=0&&i.daylight<.85&&(this._showTimer=10.5,this._spawnCooldown=0,this._nextShowTimer=14+Math.random()*10,this.ctx.bus.emit("city:fireworks",{label:"Fuochi d’artificio! 🎆 Stella & Luna li guardano insieme"}))),Ye(this._skyMesh,(r,s,a)=>this._paintSky(r,s,a,t,i)),Ye(this._riverMesh,(r,s,a)=>this._paintRiver(r,s,a,t,i)),Ye(this._lampsMesh,(r,s,a)=>this._paintLamps(r,s,a,t)),this.ctx.engine.setAmbientWash("#1e2840",(1-i.daylight)*.18)}}const uo={pizzeria:{id:"pizzeria",title:"Pizzeria",wall:"#f2e1cb",wallShade:"#e3ccb0",floor:"#b88562",tablecloth:"#d45a4a",accent:"#6e8c68",toast:"Una deliziosa pizza calda! 🍕"},burgeria:{id:"burgeria",title:"Hamburgeria",wall:"#e9e4d5",wallShade:"#d9d0bd",floor:"#9e7a5a",tablecloth:"#e0a958",accent:"#5d7b8c",toast:"Un hamburger super gustoso! 🍔"},sushi:{id:"sushi",title:"Sushi",wall:"#eee7da",wallShade:"#ddd4c4",floor:"#c7a47c",tablecloth:"#6c8b87",accent:"#b85c4a",toast:"Un vassoio di sushi fresco! 🍣"}};class Qs extends Qt{constructor(e,t="pizzeria"){super(t,e),this.variant=uo[t]||uo.pizzeria,this.lightsOn=!0,this.anchors={left:{x:-1.15,y:-1.55},right:{x:1.15,y:-1.55},centerLeft:{x:-1,y:-1.55},centerRight:{x:1,y:-1.55},snackSpot:{x:0,y:-1.55},napSpot:{x:0,y:-1.55}},this.bounds={minX:-4.2,maxX:4.2,minY:-2.25,maxY:-1.35},this._buildRoom()}_buildRoom(){const e=ye(512,256,28,14,(i,r,s)=>{i.fillStyle=_.paper,i.fillRect(0,0,r,s)},{z:-8,transparent:!1});this.group.add(e);const t=ye(1440,810,14.8,8.3,(i,r,s)=>this._paintInterior(i,r,s),{z:-3});t.position.y=-.05,this.group.add(t),this._lampsMesh=ye(1080,260,11.2,2.7,()=>{},{z:-.6}),this._lampsMesh.position.set(0,2.55,-.6),this._lampsMesh.userData.interactableType="rest-lamps",this.group.add(this._lampsMesh),this.interactables.push(this._lampsMesh),this._tableMesh=ye(560,240,4.4,1.9,(i,r,s)=>this._paintTableAndDish(i,r,s),{z:3.1}),this._tableMesh.position.set(0,-2.05,3.1),this._tableMesh.userData.interactableType="rest-dish",this.group.add(this._tableMesh),this.interactables.push(this._tableMesh)}_drawFramedArt(e,t,i,r,s,a,o){ie(e,t,i,r,s,6,{fill:_.paperLight,stroke:a,lineWidth:5}),e.save(),e.beginPath(),e.roundRect(t+4,i+4,r-8,s-8,3),e.clip(),o(e,t,i,r,s),e.restore()}_drawPottedPlant(e,t,i,r="#c87250",s=_.grassGreen){ie(e,t-26,i,52,54,10,{fill:r,stroke:_.ink,lineWidth:2.4}),e.fillStyle=s,e.strokeStyle=_.ink,e.lineWidth=2,[-.55,-.2,.18,.52].forEach(a=>{e.save(),e.translate(t,i),e.rotate(a),e.beginPath(),e.ellipse(0,-34,11,34,0,0,Math.PI*2),e.fill(),e.stroke(),e.restore()})}_paintInterior(e,t,i){const r=this.variant,s=48,a=30,o=t-96,h=530;ie(e,s,a,o,h-a,20,{fill:r.wall,stroke:_.ink,lineWidth:3,watercolorSeed:700+r.id.length,variationHex:r.wallShade}),e.save(),e.strokeStyle=Ie(r.accent,.12),e.lineWidth=10;for(let l=s+48;l<s+o-20;l+=72)e.beginPath(),e.moveTo(l,a+12),e.lineTo(l,395),e.stroke();e.restore(),ie(e,s,395,o,138,4,{fill:r.accent,stroke:_.ink,lineWidth:2.4,watercolorSeed:710,variationHex:r.wallShade,alpha:.42}),ie(e,s,h,o,i-h-34,16,{fill:r.floor,stroke:_.ink,lineWidth:2.8,watercolorSeed:715,variationHex:_.woodDark});for(let l=h+42;l<i-42;l+=44)xe(e,s+8,l,s+o-8,l,{color:Ie(_.woodDark,.42),width:1.5,wobble:1.2,segments:18,seed:l});e.save(),e.beginPath(),e.ellipse(t/2,650,360,74,0,0,Math.PI*2),tt(e,t/2-365,572,730,156,r.id==="sushi"?"#c8b88a":r.id==="burgeria"?"#6d838e":"#c9785e",{alpha:.72,blooms:6,seed:718,variationHex:_.paperLight}),e.strokeStyle=_.ink,e.lineWidth=2.4,e.stroke(),e.restore(),e.save(),e.strokeStyle=Ie(_.ink,.65),e.lineWidth=2.2,e.beginPath(),e.moveTo(86,56),e.quadraticCurveTo(t*.25,118,t*.5,68),e.quadraticCurveTo(t*.75,118,t-86,56),e.stroke();for(let l=1;l<14;l++){const c=l/14,d=c<.5?c*2:(c-.5)*2,u=86+(t-172)*c,f=(1-d)*(1-d)*58+2*(1-d)*d*116+d*d*66;e.fillStyle=l%2===0?_.starYellow:_.paperLight,e.strokeStyle=_.ink,e.lineWidth=1.6,e.beginPath(),e.arc(u,f+8,5.5,0,Math.PI*2),e.fill(),e.stroke()}if(e.restore(),r.id==="pizzeria"){ie(e,560,210,320,320,[140,140,10,10],{fill:"#be6a50",stroke:_.ink,lineWidth:3,watercolorSeed:720,variationHex:"#a15038"}),ie(e,625,310,190,145,[90,90,8,8],{fill:"#3c251c",stroke:_.ink,lineWidth:2.8});const l=e.createRadialGradient(720,410,10,720,410,78);l.addColorStop(0,"rgba(255, 190, 85, 0.9)"),l.addColorStop(1,"rgba(255, 120, 40, 0)"),e.fillStyle=l,e.beginPath(),e.arc(720,410,78,0,Math.PI*2),e.fill(),xe(e,906,520,932,315,{width:8,color:_.woodWarm}),e.fillStyle=_.woodLight,e.strokeStyle=_.ink,e.lineWidth=2.4,e.beginPath(),e.roundRect(890,265,62,68,22),e.fill(),e.stroke(),[0,1,2].forEach(c=>{ie(e,472,492-c*20,74,22,10,{fill:c%2===0?_.woodWarm:_.woodDark,stroke:_.ink,lineWidth:2})}),this._drawFramedArt(e,130,155,118,140,_.woodDark,(c,d,u,f,g)=>{c.fillStyle="#c8dde6",c.fillRect(d,u,f,g),c.fillStyle="#92b073",c.beginPath(),c.ellipse(d+59,u+115,76,36,0,0,Math.PI*2),c.fill(),c.fillStyle="#d95742",c.beginPath(),c.arc(d+59,u+58,24,0,Math.PI*2),c.fill()}),this._drawFramedArt(e,276,178,106,112,"#6e8c68",(c,d,u,f,g)=>{c.fillStyle="#f8f0df",c.fillRect(d,u,f,g),c.fillStyle="#e5a95e",c.beginPath(),c.arc(d+53,u+56,30,0,Math.PI*2),c.fill(),c.fillStyle="#d95742",c.beginPath(),c.arc(d+53,u+56,22,0,Math.PI*2),c.fill()}),this._drawFramedArt(e,1045,160,128,118,_.woodDark,(c,d,u,f,g)=>{c.fillStyle="#d9e3d5",c.fillRect(d,u,f,g),c.fillStyle=_.grassGreen,c.beginPath(),c.ellipse(d+64,u+60,16,32,-.35,0,Math.PI*2),c.ellipse(d+76,u+64,14,28,.4,0,Math.PI*2),c.fill()}),this._drawFramedArt(e,1198,175,102,126,"#c85a48",(c,d,u,f,g)=>{c.fillStyle="#fdf4e3",c.fillRect(d,u,f,g),c.fillStyle="#c85a48",c.font='bold 28px "Caveat", cursive',c.textAlign="center",c.fillText("Pizza!",d+51,u+72)}),this._drawPottedPlant(e,128,495,"#c87250",_.grassGreen),this._drawPottedPlant(e,t-128,495,"#c87250",_.treeGreen)}else if(r.id==="burgeria")ie(e,480,145,480,204,16,{fill:"#344144",stroke:_.woodDark,lineWidth:7}),e.fillStyle="#f8f0dc",e.font='bold 46px "Caveat", cursive',e.textAlign="center",e.fillText("Burger & Patatine",720,220),e.font='26px "Patrick Hand", sans-serif',e.fillStyle="#f5d963",e.fillText("★ Classic   ★ Cheese   ★ Veggie",720,274),e.font='22px "Patrick Hand", sans-serif',e.fillStyle="#d9e3e0",e.fillText("Milkshake · Patatine croccanti",720,314),ie(e,130,365,220,20,6,{fill:_.woodWarm,stroke:_.ink,lineWidth:2.4}),ie(e,168,304,34,62,8,{fill:"#d64b3b",stroke:_.ink,lineWidth:2.2}),ie(e,222,308,34,58,8,{fill:"#ebbf49",stroke:_.ink,lineWidth:2.2}),ie(e,278,318,34,48,8,{fill:"#f2e8d4",stroke:_.ink,lineWidth:2}),ie(e,1085,365,220,20,6,{fill:_.woodWarm,stroke:_.ink,lineWidth:2.4}),ie(e,1126,298,42,68,10,{fill:"#f2a8b8",stroke:_.ink,lineWidth:2.2}),ie(e,1192,314,36,52,8,{fill:"#6ca4cc",stroke:_.ink,lineWidth:2.2}),ie(e,1244,318,32,48,8,{fill:"#88b473",stroke:_.ink,lineWidth:2}),this._drawFramedArt(e,128,152,124,136,"#c94a3d",(l,c,d,u,f)=>{l.fillStyle="#faeccc",l.fillRect(c,d,u,f),l.fillStyle="#e0a958",l.beginPath(),l.arc(c+62,d+66,30,Math.PI,0),l.fill(),l.fillStyle="#6b3e28",l.fillRect(c+32,d+66,60,12),l.fillStyle="#89ad65",l.fillRect(c+30,d+78,64,8),l.fillStyle="#e0a958",l.fillRect(c+32,d+86,60,12)}),this._drawFramedArt(e,276,174,112,118,"#364142",(l,c,d,u,f)=>{l.fillStyle="#f2e8dc",l.fillRect(c,d,u,f),l.fillStyle="#364142",l.beginPath(),l.arc(c+56,d+59,34,0,Math.PI*2),l.fill(),l.fillStyle="#d95742",l.beginPath(),l.arc(c+56,d+59,12,0,Math.PI*2),l.fill()}),this._drawFramedArt(e,1035,148,120,142,"#5d7b8c",(l,c,d,u,f)=>{l.fillStyle="#fff5e0",l.fillRect(c,d,u,f),l.fillStyle="#f2a8b8",l.beginPath(),l.roundRect(c+36,d+48,48,64,12),l.fill(),l.fillStyle="#ffffff",l.beginPath(),l.arc(c+60,d+48,22,Math.PI,0),l.fill(),l.fillStyle="#d64b3b",l.beginPath(),l.arc(c+60,d+26,7,0,Math.PI*2),l.fill()}),this._drawFramedArt(e,1182,172,118,114,"#e0a958",(l,c,d,u,f)=>{l.fillStyle="#364142",l.fillRect(c,d,u,f),l.fillStyle="#f5d963",l.font='bold 34px "Caveat", cursive',l.textAlign="center",l.fillText("YUM! ★",c+59,d+66)}),this._drawPottedPlant(e,128,495,"#5d7b8c",_.grassGreen),this._drawPottedPlant(e,t-128,495,"#e0a958",_.treeGreenLight);else{ie(e,495,128,450,260,10,{fill:"#fbf6ec",stroke:_.woodDark,lineWidth:6});for(let l=585;l<945;l+=90)xe(e,l,130,l,386,{width:3,color:_.woodWarm,wobble:.4});for(let l=214;l<386;l+=86)xe(e,498,l,942,l,{width:3,color:_.woodWarm,wobble:.4});this._drawFramedArt(e,128,146,118,185,_.woodDark,(l,c,d,u,f)=>{l.fillStyle="#f8f2e4",l.fillRect(c,d,u,f),l.fillStyle="#d15043",l.beginPath(),l.arc(c+59,d+64,28,0,Math.PI*2),l.fill(),l.fillStyle="#738596",l.beginPath(),l.moveTo(c+10,d+175),l.lineTo(c+59,d+105),l.lineTo(c+108,d+175),l.closePath(),l.fill()}),this._drawFramedArt(e,278,168,126,134,"#6c8b87",(l,c,d,u,f)=>{l.fillStyle="#ebf0ec",l.fillRect(c,d,u,f),l.strokeStyle=_.woodDark,l.lineWidth=4,l.beginPath(),l.moveTo(c+10,d+96),l.quadraticCurveTo(c+65,d+52,c+114,d+32),l.stroke(),l.fillStyle="#f2a8b8",[[46,68],[72,48],[94,38],[58,86]].forEach(([g,v])=>{l.beginPath(),l.arc(c+g,d+v,9,0,Math.PI*2),l.fill()})}),this._drawFramedArt(e,1020,152,114,178,_.woodDark,(l,c,d,u,f)=>{l.fillStyle="#dce6ee",l.fillRect(c,d,u,f),l.fillStyle="#5d84a6",l.beginPath(),l.arc(c+57,d+165,68,Math.PI,0),l.fill(),l.fillStyle="#f4f8fb",l.beginPath(),l.arc(c+57,d+132,32,Math.PI,0),l.fill()}),this._drawFramedArt(e,1164,168,116,136,"#b85c4a",(l,c,d,u,f)=>{l.fillStyle="#fbf4e6",l.fillRect(c,d,u,f),l.fillStyle="#eb7a54",l.beginPath(),l.ellipse(c+58,d+68,28,14,-.35,0,Math.PI*2),l.fill(),l.fillStyle=_.paperLight,l.beginPath(),l.arc(c+76,d+62,3,0,Math.PI*2),l.fill()}),this._drawPottedPlant(e,128,495,"#6c8b87",_.treeGreenLight),this._drawPottedPlant(e,t-128,495,"#b85c4a",_.treeGreen)}}_paintLamps(e,t,i,r){[210,t/2,t-210].forEach((a,o)=>{xe(e,a,0,a,112,{width:3,color:_.inkSoft,wobble:.3});const h=this.lightsOn?.72+.22*Math.sin(r*2.2+o):.15;if(this.lightsOn){const c=e.createRadialGradient(a,136,8,a,136,104);c.addColorStop(0,Ie("#ffe28f",.7*h)),c.addColorStop(1,Ie("#ffbe52",0)),e.fillStyle=c,e.beginPath(),e.arc(a,136,104,0,Math.PI*2),e.fill()}const l=this.variant.id==="sushi"?"#f5cf86":this.variant.accent;e.fillStyle=this.lightsOn?l:"#b8b0a4",e.strokeStyle=_.ink,e.lineWidth=2.6,this.variant.id==="sushi"?(e.beginPath(),e.ellipse(a,140,32,42,0,0,Math.PI*2),e.fill(),e.stroke()):(e.beginPath(),e.moveTo(a-26,108),e.lineTo(a+26,108),e.lineTo(a+48,154),e.lineTo(a-48,154),e.closePath(),e.fill(),e.stroke())})}_paintTableAndDish(e,t,i){const r=t/2;e.fillStyle=_.woodDark,e.strokeStyle=_.ink,e.lineWidth=3,e.fillRect(108,128,24,96),e.fillRect(t-132,128,24,96),ie(e,52,82,t-104,62,20,{fill:this.variant.tablecloth,stroke:_.ink,lineWidth:3,watercolorSeed:750,variationHex:_.paperLight}),this.variant.id==="pizzeria"?(e.fillStyle=_.paperLight,e.beginPath(),e.ellipse(r,84,96,28,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#e5a95e",e.beginPath(),e.ellipse(r,80,78,22,0,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle="#d95742",e.beginPath(),e.ellipse(r,79,62,16,0,0,Math.PI*2),e.fill(),e.fillStyle="#f8efd6",[[-28,0],[0,-4],[26,2],[-10,6],[14,-6]].forEach(([s,a])=>{e.beginPath(),e.arc(r+s,79+a,7,0,Math.PI*2),e.fill()})):this.variant.id==="burgeria"?([-86,86].forEach(s=>{const a=r+s;e.fillStyle="#dfaa68",e.beginPath(),e.roundRect(a-30,76,60,14,6),e.fill(),e.stroke(),e.fillStyle="#6b3e28",e.fillRect(a-30,66,60,10),e.strokeRect(a-30,66,60,10),e.fillStyle="#89ad65",e.fillRect(a-32,60,64,6),e.fillStyle="#e5b16c",e.beginPath(),e.arc(a,61,30,Math.PI,0),e.closePath(),e.fill(),e.stroke()}),ie(e,r-22,62,44,28,6,{fill:_.xmasRed,stroke:_.ink,lineWidth:2.2}),[-10,-2,6,12].forEach(s=>{e.fillStyle=_.starYellow,e.fillRect(r+s-3,44,6,22),e.strokeRect(r+s-3,44,6,22)})):(ie(e,r-118,68,236,30,8,{fill:_.woodLight,stroke:_.ink,lineWidth:2.6}),[-76,-24].forEach(s=>{e.fillStyle=_.paperLight,e.beginPath(),e.roundRect(r+s-20,62,40,16,6),e.fill(),e.stroke(),e.fillStyle="#eb7a54",e.beginPath(),e.roundRect(r+s-22,54,44,12,6),e.fill(),e.stroke()}),[34,72].forEach(s=>{e.fillStyle="#33312e",e.beginPath(),e.arc(r+s,66,14,0,Math.PI*2),e.fill(),e.stroke(),e.fillStyle=_.paperLight,e.beginPath(),e.arc(r+s,66,10,0,Math.PI*2),e.fill(),e.fillStyle="#eb7a54",e.beginPath(),e.arc(r+s,66,4.5,0,Math.PI*2),e.fill()}))}handleInteractableClick(e){return e.userData.interactableType==="rest-lamps"?(this.lightsOn=!this.lightsOn,this.ctx.audio.playClickSoft(),this.lightsOn?"Luci accese":"Luci soffuse"):e.userData.interactableType==="rest-dish"?(this.ctx.audio.playSnack(),this.ctx.effects.spawnEmote("heart",0,-1.25,{count:3,scale:.44}),this.variant.toast):null}mount(e){super.mount(e),this.ctx.effects.configureAmbient(null,0)}update(e,t,i){Ye(this._lampsMesh,(r,s,a)=>this._paintLamps(r,s,a,t)),this.ctx.engine.setAmbientWash("#241d20",(1-i.daylight)*.16)}}class Fp extends Qt{constructor(e){super("car-ride",e),this.destinationLabel="destinazione",this.anchors={left:{x:-.92,y:-.32},right:{x:.92,y:-.32},centerLeft:{x:-.92,y:-.32},centerRight:{x:.92,y:-.32},napSpot:{x:0,y:-.32},snackSpot:{x:0,y:-.32}},this.bounds={minX:-2,maxX:2,minY:-1.5,maxY:-.5},this._buildLayers()}_buildLayers(){const e=ye(512,256,28,14,(t,i,r)=>{t.fillStyle=_.paper,t.fillRect(0,0,i,r)},{z:-8,transparent:!1});this.group.add(e),this._backMesh=ye(1440,810,14.8,8.3,()=>{},{z:-1.2}),this._backMesh.position.y=-.05,this.group.add(this._backMesh),this._carFrontMesh=ye(1440,810,14.8,8.3,()=>{},{z:3.3}),this._carFrontMesh.position.y=-.05,this.group.add(this._carFrontMesh)}setDestinationLabel(e){this.destinationLabel=e}_paintBack(e,t,i,r,s){const a=bt("#5d6f91","#cfe1ee",s.daylight);e.save(),e.beginPath(),e.roundRect(48,30,t-96,i-64,20),e.clip(),e.fillStyle=a,e.fillRect(48,30,t-96,i-64),s.daylight<.45?(Dt(e,t*.76,165,36,{angle:-.45}),Ze(e,t*.24,175,18,{seed:23}),Ze(e,t*.5,130,9,{seed:11,lineWidth:1.5})):(e.fillStyle="#f6d872",e.strokeStyle=_.ink,e.lineWidth=2.4,Lt(e,t*.76,165,34,34,{points:14,wobble:.04,seed:5}),e.fill(),e.stroke()),e.fillStyle=bt("#5f7868","#9eb885",s.daylight),e.beginPath(),e.moveTo(48,430),e.quadraticCurveTo(t*.26,330,t*.5,390),e.quadraticCurveTo(t*.78,325,t-48,425),e.lineTo(t-48,i-34),e.lineTo(48,i-34),e.closePath(),e.fill(),e.fillStyle=bt("#4f6a56","#88a66c",s.daylight),e.fillRect(48,415,t-96,i-445),e.fillStyle="#6c6864",e.beginPath(),e.moveTo(t/2-48,415),e.lineTo(t/2+48,415),e.lineTo(t-48,i-34),e.lineTo(48,i-34),e.closePath(),e.fill();const o=r*1.9%1;e.strokeStyle="#efe5cf";for(let d=0;d<4;d++){const u=(d/4+o*.25)%1,f=418+Math.pow(u,2)*330,g=f+14+u*28;e.lineWidth=2+u*8,e.beginPath(),e.moveTo(t/2,f),e.lineTo(t/2,g),e.stroke()}for(let d=0;d<3;d++){const u=(r*.55+d*.33)%1,f=.3+u*1.35,g=412+Math.pow(u,1.8)*165,v=135+u*440;[t/2-v,t/2+v].forEach(m=>{e.fillStyle=_.woodWarm,e.fillRect(m-6*f,g-10*f,12*f,44*f),e.fillStyle=bt("#45624a","#6d945f",s.daylight),e.strokeStyle=_.ink,e.lineWidth=2,e.beginPath(),e.arc(m,g-28*f,30*f,0,Math.PI*2),e.fill(),e.stroke()})}const h=Math.sin(r*11)*3,l=t/2,c=485+h;e.fillStyle="rgba(38, 27, 21, 0.28)",e.beginPath(),e.ellipse(l,668,285,32,0,0,Math.PI*2),e.fill(),ie(e,l-270,c-62,46,28,12,{fill:"#1e2126",stroke:_.ink,lineWidth:3}),ie(e,l+224,c-62,46,28,12,{fill:"#1e2126",stroke:_.ink,lineWidth:3}),ie(e,l-224,c-200,448,192,[58,58,12,12],{fill:"#1e2126",stroke:_.ink,lineWidth:3.6,watercolorSeed:880,variationHex:"#2f343c"}),xe(e,l-150,c-188,l+150,c-188,{color:"rgba(255,255,255,0.22)",width:4,wobble:.3}),ie(e,l-196,c-166,392,148,[34,34,8,8],{fill:"#d9e6ee",stroke:_.ink,lineWidth:3}),ie(e,l-146,c-104,108,72,22,{fill:"#7a685b",stroke:_.ink,lineWidth:2.4}),ie(e,l+38,c-104,108,72,22,{fill:"#7a685b",stroke:_.ink,lineWidth:2.4}),e.restore(),ie(e,48,30,t-96,i-64,20,{stroke:_.ink,lineWidth:3})}_paintCarFront(e,t,i,r,s){const a=Math.sin(r*11)*3,o=t/2,h=485+a;e.save(),e.strokeStyle=_.ink,e.lineWidth=7,e.beginPath(),e.arc(o+88,h-18,44,Math.PI*1.08,Math.PI*1.92),e.stroke(),e.restore(),ie(e,o-238,h+92,74,86,18,{fill:"#232629",stroke:_.ink,lineWidth:3.2}),ie(e,o+164,h+92,74,86,18,{fill:"#232629",stroke:_.ink,lineWidth:3.2}),ie(e,o-254,h-22,508,166,[44,44,24,24],{fill:"#1e5a96",stroke:_.ink,lineWidth:3.6,watercolorSeed:888,variationHex:"#3574b2"}),xe(e,o-158,h-14,o-88,h+20,{color:Ie("#103152",.48),width:2.6,wobble:.3}),xe(e,o+158,h-14,o+88,h+20,{color:Ie("#103152",.48),width:2.6,wobble:.3}),xe(e,o-150,h-140,o-108,h-42,{color:"rgba(255,255,255,0.32)",width:10,wobble:.4}),xe(e,o-118,h-144,o-90,h-78,{color:"rgba(255,255,255,0.25)",width:6,wobble:.4}),ie(e,o-152,h+22,304,34,16,{fill:"#1e2126",stroke:_.ink,lineWidth:2.4}),xe(e,o-134,h+33,o-26,h+33,{color:"#dcd9d2",width:2.8,wobble:.2}),xe(e,o+26,h+33,o+134,h+33,{color:"#dcd9d2",width:2.8,wobble:.2}),xe(e,o-122,h+45,o-22,h+45,{color:"#b9b5ae",width:2,wobble:.2}),xe(e,o+22,h+45,o+122,h+45,{color:"#b9b5ae",width:2,wobble:.2}),e.save(),e.translate(o,h+39),e.fillStyle="#1e2126",e.beginPath(),e.arc(0,0,26,0,Math.PI*2),e.fill(),e.fillStyle="#f2f0eb",e.strokeStyle=_.ink,e.lineWidth=2.4,e.beginPath(),e.moveTo(0,-23),e.lineTo(18,0),e.lineTo(0,23),e.lineTo(-18,0),e.closePath(),e.fill(),e.stroke(),e.restore(),[-1,1].forEach(l=>{const c=o+l*184,d=h+34;if(s.daylight<.7){const u=e.createRadialGradient(c,d,8,c,d,82);u.addColorStop(0,"rgba(245, 250, 255, 0.78)"),u.addColorStop(1,"rgba(230, 242, 255, 0)"),e.fillStyle=u,e.beginPath(),e.arc(c,d,82,0,Math.PI*2),e.fill()}e.save(),e.fillStyle="#252930",e.strokeStyle=_.ink,e.lineWidth=2.6,e.beginPath(),e.roundRect(c-42,d-14,84,28,12),e.fill(),e.stroke(),e.fillStyle="#f4f9ff",e.beginPath(),e.arc(c-l*12,d,7.5,0,Math.PI*2),e.arc(c+l*12,d,6.5,0,Math.PI*2),e.fill(),e.strokeStyle="#fff5cf",e.lineWidth=5.5,e.lineCap="round",e.lineJoin="round",e.beginPath(),e.moveTo(c-l*26,d+10),e.lineTo(c+l*34,d+10),e.quadraticCurveTo(c+l*42,d+16,c+l*34,d+42),e.lineTo(c+l*18,d+52),e.stroke(),e.restore()}),ie(e,o-254,h+94,508,52,[10,10,22,22],{fill:"#23262b",stroke:_.ink,lineWidth:3}),e.fillStyle="#141619",e.beginPath(),e.moveTo(o-118,h+72),e.lineTo(o+118,h+72),e.lineTo(o+140,h+118),e.lineTo(o-140,h+118),e.closePath(),e.fill(),e.strokeStyle=_.ink,e.lineWidth=2.2,e.stroke(),[o-196,o+196].forEach(l=>{e.fillStyle="#e8f0f6",e.beginPath(),e.arc(l,h+114,7,0,Math.PI*2),e.fill(),e.stroke()}),ie(e,o-128,h+128,256,15,7,{fill:"#d6d2c9",stroke:_.ink,lineWidth:2}),ie(e,o-56,h+96,112,32,5,{fill:_.paperLight,stroke:_.ink,lineWidth:2.4}),e.fillStyle=_.ink,e.font='bold 20px "Patrick Hand", sans-serif',e.textAlign="center",e.textBaseline="middle",e.fillText("S ♥ L",o,h+112)}mount(e){super.mount(e),this.ctx.effects.configureAmbient(null,0)}update(e,t,i){Ye(this._backMesh,(r,s,a)=>this._paintBack(r,s,a,t,i)),Ye(this._carFrontMesh,(r,s,a)=>this._paintCarFront(r,s,a,t,i)),this.ctx.engine.setAmbientWash("#1e2438",(1-i.daylight)*.12)}}class Op{constructor(e,{bus:t,seasonSystem:i,timeSystem:r,weatherSystem:s,calendarEvents:a,interactions:o,audio:h,setRoomOverride:l}){this.root=e,this.bus=t,this.seasonSystem=i,this.timeSystem=r,this.weatherSystem=s,this.calendarEvents=a,this.interactions=o,this.audio=h,this.setRoomOverride=l,this._panelOpen=!1,this._toastTimer=null,this._render(),this._bindEvents()}_render(){const e=this.seasonSystem.list(),t=this.seasonSystem.getCurrent(),i=this.timeSystem.getSnapshot();this.root.innerHTML=`
      <div class="page-fade" id="page-fade"></div>
      <div class="hud-top-left">
        <div class="sketch-chip status-chip">
          <span class="season-icon" id="hud-season-icon">${t.icon}</span>
          <div class="status-text">
            <div class="season-title" id="hud-season-label">${t.label}</div>
            <div class="activity-label" id="hud-activity-label">Si stanno coccolando…</div>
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
            ${e.map(r=>`
                <button class="sketch-pill ${r.id===t.id?"active":""}" data-season="${r.id}">
                  <span>${r.icon}</span> ${r.label}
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
    `,this.root.style.setProperty("--ink",_.ink),this.root.style.setProperty("--paper",_.paperLight)}_bindEvents(){const e=this.root.querySelector("#hud-drawer"),t=this.root.querySelector("#btn-menu"),i=this.root.querySelector("#btn-audio"),r=this.root.querySelector("#time-slider"),s=this.root.querySelector("#time-custom");t.addEventListener("click",()=>{this._panelOpen=!this._panelOpen,e.classList.toggle("hidden",!this._panelOpen),this.audio.playClickSoft()}),i.addEventListener("click",()=>{const a=!this.audio.muted;this.audio.setMuted(a),i.textContent=a?"🔇":"🔊"}),this.root.querySelectorAll("[data-room]").forEach(a=>{a.addEventListener("click",()=>{this.setRoomOverride&&this.setRoomOverride(a.dataset.room),this.root.querySelectorAll("[data-room]").forEach(o=>{o.classList.toggle("active",o.dataset.room===a.dataset.room)}),this.audio.playClickSoft()})}),this.root.querySelectorAll("[data-weather]").forEach(a=>{a.addEventListener("click",()=>{this.weatherSystem&&this.weatherSystem.setMode(a.dataset.weather),this.root.querySelectorAll("[data-weather]").forEach(h=>{h.classList.toggle("active",h.dataset.weather===a.dataset.weather)});const o=this.root.querySelector("#drawer-weather");o&&this.weatherSystem&&(o.textContent=this.weatherSystem.getLabelIt()),this.audio.playClickSoft()})}),this.root.querySelectorAll("[data-season]").forEach(a=>{a.addEventListener("click",()=>{this.seasonSystem.setSeason(a.dataset.season,!0),this.audio.playClickSoft()})}),this.root.querySelectorAll("[data-time-mode]").forEach(a=>{a.addEventListener("click",()=>{this.timeSystem.setMode(a.dataset.timeMode),this._syncTimeModeButtons(a.dataset.timeMode),this.audio.playClickSoft()})}),r.addEventListener("input",()=>{this.timeSystem.setMode("manual"),this._syncTimeModeButtons("manual"),this.timeSystem.setHour(parseFloat(r.value)),s&&(s.value=this.timeSystem.getFormattedTime())}),s&&s.addEventListener("input",()=>{if(!s.value)return;const[a,o]=s.value.split(":").map(Number);if(Number.isNaN(a)||Number.isNaN(o))return;this.timeSystem.setMode("manual"),this._syncTimeModeButtons("manual");const h=a+o/60;this.timeSystem.setHour(h),r.value=h.toFixed(2)}),this.root.querySelectorAll("[data-tool]").forEach(a=>{a.addEventListener("click",()=>{this.interactions.setTool(a.dataset.tool),this.audio.playClickSoft()})}),this.root.querySelector("#btn-kiss").addEventListener("click",()=>this.interactions.triggerKiss()),this.root.querySelector("#btn-cuddle").addEventListener("click",()=>this.interactions.triggerCuddle()),this.root.querySelector("#btn-play").addEventListener("click",()=>this.interactions.triggerPlay()),this.bus.on("tool:changed",a=>{this.root.querySelectorAll("[data-tool]").forEach(o=>{o.classList.toggle("active",o.dataset.tool===a)})}),this.bus.on("season:changed",a=>{this.root.querySelector("#hud-season-icon").textContent=a.icon,this.root.querySelector("#hud-season-label").textContent=a.label,this.root.querySelectorAll("[data-season]").forEach(o=>{o.classList.toggle("active",o.dataset.season===a.id)})}),this.bus.on("activity:changed",({label:a})=>{const o=this.root.querySelector("#hud-activity-label");o&&(o.textContent=a)}),this.bus.on("toast",a=>this.showToast(a)),this.bus.on("memory:updated",a=>this._renderMemory(a))}_renderMemory({bond:e,relationship:t,stats:i,episodes:r,pandas:s}){const a=this.root.querySelector("#hud-bond");if(a){const c=t?`${t.icon} ${t.label} · `:"";a.textContent=`${c}🧡 ${e}%`}const o=this.root.querySelector("#panda-cards");o&&s&&(o.innerHTML=s.map(c=>{const d=(u,f,g)=>`
            <div class="need-row">
              <span>${u}</span>
              <div class="need-track"><div class="need-fill" style="width:${Math.round(f)}%;background:${g}"></div></div>
            </div>`;return`
            <div class="panda-card">
              <div class="panda-card-head">
                <strong>${c.name} ${c.gender}</strong>
                <span class="mood-pill">${c.mood.icon} ${c.mood.label}</span>
              </div>
              <div class="panda-act">${c.activity||""}</div>
              ${d("Energia",c.needs.energy,"#8ea867")}
              ${d("Fame",c.needs.hunger,"#df6027")}
              ${d("Affetto",c.needs.affection,"#e46a64")}
              ${d("Svago",c.needs.fun,"#6e97b8")}
            </div>`}).join(""));const h=this.root.querySelector("#memory-stats");h&&i&&(h.textContent=`💋 ${i.kisses} · ✋ ${i.pets} · 🎮 ${i.games} · 📖 ${i.books} · ✏️ ${i.drawings}`);const l=this.root.querySelector("#episodic-log");if(l&&Array.isArray(r)){const c=r.filter(d=>d.type!=="visitRoom");l.innerHTML=c.length>0?'<div class="ep-title">Ricordi recenti</div>'+c.map(d=>`<div class="ep-item"><span>${d.time}</span> ${d.label}</div>`).join(""):""}}_syncTimeModeButtons(e){this.root.querySelectorAll("[data-time-mode]").forEach(t=>{t.classList.toggle("active",t.dataset.timeMode===e)})}showToast(e){const t=this.root.querySelector("#hud-toast");t&&(t.textContent=e,t.classList.remove("hidden"),this._toastTimer&&clearTimeout(this._toastTimer),this._toastTimer=setTimeout(()=>t.classList.add("hidden"),1800))}update(e){const t=this.root.querySelector("#hud-clock");t&&(t.textContent=e.formatted);const i=this.root.querySelector("#drawer-phase");i&&(i.textContent=e.phaseLabel);const r=this.root.querySelector("#time-slider");r&&e.mode!=="manual"&&(r.value=e.hour.toFixed(1));const s=this.root.querySelector("#time-custom");s&&e.mode!=="manual"&&document.activeElement!==s&&(s.value=e.formatted)}}const fo=new Set(["christmas-house","kitchen","orchard-garden","onsen","veranda","bedroom","outdoor"]),po=new Set(["city","pizzeria","burgeria","sushi"]),er={"christmas-house":"Casa di Natale",kitchen:"Cucina","orchard-garden":"Frutteto",onsen:"Onsen",veranda:"Veranda",bedroom:"Camera da letto",outdoor:"Prato",city:"Città",pizzeria:"Pizzeria",burgeria:"Hamburgeria",sushi:"Sushi"};function mo(n,e){return!n||!e||n===e||n==="car-ride"?!1:po.has(n)||po.has(e)?!0:!(fo.has(n)&&fo.has(e))}function Bp(){const n=document.getElementById("scene-canvas"),e=document.getElementById("hud-root"),t=new Jo,i=new Qo,r=new il,s=new nl,a=new el(t),o=new sl(s,a),h=new pp(n,t),l=new vp(h.scene),c=s.getElapsedMinutesSinceLastVisit();if(c>2){const x=Math.min(28,c*.25);["stella","luna"].forEach(Y=>{const J=s.data.pandas[Y].needs;J.hunger=Math.max(32,J.hunger-x*.8),J.affection=Math.max(38,J.affection-x*.7),J.fun=Math.max(35,J.fun-x*.6)})}Ap(i),Rp(i),i.registerScene("outdoor",x=>new Pp(x)),i.registerScene("christmas-house",x=>new Cp(x)),i.registerScene("orchard-garden",x=>new Lp(x)),i.registerScene("bedroom",x=>new Ip(x)),i.registerScene("kitchen",x=>new Dp(x)),i.registerScene("onsen",x=>new kp(x)),i.registerScene("veranda",x=>new Up(x)),i.registerScene("city",x=>new Np(x)),i.registerScene("pizzeria",x=>new Qs(x,"pizzeria")),i.registerScene("burgeria",x=>new Qs(x,"burgeria")),i.registerScene("sushi",x=>new Qs(x,"sushi")),i.registerScene("car-ride",x=>new Fp(x));const d=new tl(t,i,a),u=new rl(t,a,d),f=new al(t,a),g=ye(1024,512,18,10.2,()=>{},{z:16});h.scene.add(g);const v=new ho({id:"stella",name:"Stella",gender:"♀",personality:co.stella,needs:{...s.data.pandas.stella.needs},colors:{orange:_.pandaOrange,orangeLight:_.pandaOrangeLight,brown:_.pandaBrown},scarfColor:_.xmasRed,holly:!1,showScarf:!0,scale:1,x:-.65,y:-1.18,z:2}),m=new ho({id:"luna",name:"Luna",gender:"♂",personality:co.luna,needs:{...s.data.pandas.luna.needs},colors:{orange:_.panda2Orange,orangeLight:_.panda2OrangeLight,brown:_.panda2Brown},scarfColor:_.flowerBlue,holly:!0,showScarf:!0,scale:.96,x:.52,y:-1.18,z:2}),p=[v,m];p.forEach(x=>h.scene.add(x.group));const M=new Sp({pandas:p,registry:i,bus:t,effects:l,audio:r,timeSystem:a,memory:s,episodic:o}),A=new yp({engine:h,pandas:p,brain:M,effects:l,audio:r,bus:t});let E="auto";const O={engine:h,bus:t,effects:l,audio:r,timeSystem:a,weatherSystem:u,calendarEvents:f,memory:s,episodic:o,onOrchardFruitDrop:(x,Y)=>M.triggerSnackAt(x,Y)},C=new Map;let R=null,U=null,T=null;function b(x){if(E!=="auto")return E;const Y=a.hour;if(a.isBedtime())return"bedroom";if(u.isRaining())return x.id==="december-christmas"?"christmas-house":"kitchen";if(Y>=6.5&&Y<9.5||Y>=12.5&&Y<14.5)return"kitchen";if(Y>=9.5&&Y<12.5)return x.id==="december-christmas"?"christmas-house":"orchard-garden";if(Y>=14.5&&Y<17.5)return x.id==="summer"?"veranda":x.sceneId;if(Y>=17.75&&Y<19)return x.id==="winter"||x.id==="december-christmas"||x.id==="autumn"?a.day%7===0?"onsen":x.sceneId:"veranda";if(Y>=19.5&&Y<21.5){const J=["pizzeria","city","burgeria","sushi","kitchen"],ne=J.filter(V=>!o.wasLastDinner(V)),Te=ne.length>0?ne:J,Be=Math.floor(a.day%Te.length);return Te[Be]}return x.sceneId}function P(x,Y){if(R&&R.unmount(),C.has(x)||C.set(x,i.createScene(x,O)),R=C.get(x),U=x,R.mount(Y),x==="car-ride"){M.soloStates.clear(),M.chaseState=null,M.subState=null,M.currentActivity={id:"car-ride",label:"In viaggio in macchina 🚗"},M.activitySpec=null,p.forEach((ne,Te)=>{ne.group.visible=!0;const Be=Te===0?R.getAnchor("left"):R.getAnchor("right");ne.setPosition(Be.x,Be.y,1.5),ne.setPose("cuddle"),ne.setFacing(Te===0),ne.currentActivityLabel=Te===0?"In viaggio con Luna 🚗":"Guida verso la destinazione 🚗"}),t.emit("activity:changed",{id:"car-ride",label:`In macchina verso ${er[T==null?void 0:T.targetId]||"destinazione"}…`});return}p.forEach(ne=>{ne.group.visible=!0});const J=x==="bedroom";v.setAccessory({showScarf:J?!1:Y.showScarf,holly:!1}),m.setAccessory({showScarf:J?!1:Y.showScarf,holly:J?!1:Y.holly}),A.setScene(R),M.attachScene(R,Y),t.emit("room:changed",{id:x,override:E})}let G=null,H=null;function $(x,Y){const J=document.getElementById("page-fade");if(!J||!R){H=null,P(x,Y);return}G&&H===x||(G&&clearTimeout(G),H=x,J.classList.remove("active","playing"),J.offsetWidth,J.classList.add("playing"),G=setTimeout(()=>{G=null,H=null;try{P(x,Y)}catch(ne){console.error("Scene mount error:",ne)}},260))}function j(x,Y=!1){const J=b(x);if(!Y&&(U===J||(T==null?void 0:T.targetId)===J)){U!=="car-ride"&&(v.setAccessory({showScarf:J==="bedroom"?!1:x.showScarf,holly:!1}),m.setAccessory({showScarf:J==="bedroom"?!1:x.showScarf,holly:J==="bedroom"?!1:x.holly}));return}if(mo(U,J)){T={targetId:J,season:x,remaining:4},C.has("car-ride")||C.set("car-ride",i.createScene("car-ride",O)),C.get("car-ride").setDestinationLabel(er[J]||J),o.remember("carRide",`In Captur blu verso ${er[J]||J} 🚗`),r.playClickSoft(),$("car-ride",x);return}T=null,$(J,x)}function q(x){E=x;const Y=b(d.getCurrent());T&&T.targetId!==Y&&(T=null),j(d.getCurrent(),!0)}const Q=new Op(e,{bus:t,seasonSystem:d,timeSystem:a,weatherSystem:u,calendarEvents:f,interactions:A,audio:r,setRoomOverride:q});t.on("weather:changed",({current:x})=>{x==="rain"?(r.startRain(),o.remember("weather","Pioggia leggera: al caldo in casa 🌧️")):r.stopRain(),E==="auto"&&j(d.getCurrent(),!1)}),t.on("event:1111:start",({label:x})=>{M.startSpecial1111Kiss(),o.remember("special1111","Bacino speciale delle 11:11 ✨"),r.playKiss(),r.playSparkle(),t.emit("toast",x)}),t.on("event:1111:end",()=>{M.endSpecial1111AndPickNext()}),t.on("city:fireworks",({label:x})=>{M.startActivity("watchFireworks",!1),o.remember("watchFireworks","Fuochi d’artificio in città 🎆"),r.playSparkle(),t.emit("toast",x)}),t.on("chase:roomSwitch",({roomId:x})=>{$(x,d.getCurrent())}),t.on("goal:roomSwitch",({roomId:x})=>{E==="auto"&&$(x,d.getCurrent())}),t.on("energy:goToBed",()=>{U!=="bedroom"&&U!=="car-ride"&&(mo(U,"bedroom")?(T={targetId:"bedroom",season:d.getCurrent(),remaining:4},C.has("car-ride")||C.set("car-ride",i.createScene("car-ride",O)),C.get("car-ride").setDestinationLabel("Camera da letto"),$("car-ride",d.getCurrent())):$("bedroom",d.getCurrent()))}),t.on("event:monthlyGift",({label:x})=>{s.addBond(5),r.playSparkle(),l.spawnEmote("sparkle",0,-.5,{count:6,scale:.46}),t.emit("toast",x)}),t.on("event:specialDay",x=>{setTimeout(()=>{t.emit("toast",`Oggi: ${x.label}`),l.spawnEmote("sparkle",0,.2,{count:5,scale:.48})},1400)}),t.on("season:changed",x=>j(x,!0)),j(d.getCurrent(),!0),window.addEventListener("beforeunload",()=>s.save()),c>=1&&s.data.stats.pets+s.data.stats.kisses>0&&setTimeout(()=>{t.emit("toast","Bentornato! Stella & Luna ti aspettavano 🧡")},800),h.addUpdatable((x,Y)=>{a.update(x),u.update(x),f.update();const J=a.getSnapshot();if(T){if(T.remaining-=x,T.remaining<=0){const{targetId:ne,season:Te}=T;T=null,$(ne,Te)}}else if(U==="car-ride"&&!G)$(b(d.getCurrent()),d.getCurrent());else if(E==="auto"&&!G){const ne=U==="bedroom"&&p.some(Te=>Te.needs.energy<80);!M.chaseState&&!M.goalChain&&!ne&&j(d.getCurrent(),!1)}Ye(g,(ne,Te,Be)=>{const V=u.current;if(V==="rain"){ne.strokeStyle="rgba(205, 220, 235, 0.45)",ne.lineWidth=2;for(let ee=0;ee<42;ee++){const fe=(ee*83+Y*75)%Te,ae=(ee*97+Y*360)%Be;ne.beginPath(),ne.moveTo(fe,ae),ne.lineTo(fe-10,ae+26),ne.stroke()}}else if(V==="fog"){const ee=.14+Math.sin(Y*.4)*.04,fe=ne.createLinearGradient(0,0,0,Be);fe.addColorStop(0,`rgba(245, 239, 228, ${ee*.4})`),fe.addColorStop(.55,`rgba(245, 239, 228, ${ee})`),fe.addColorStop(1,`rgba(245, 239, 228, ${ee*1.25})`),ne.fillStyle=fe,ne.fillRect(0,0,Te,Be)}if(f.hasFireworks()){const ee=Y*.55%1,fe=Te*(.28+Math.floor(Y*.55)%3*.22),ae=Be*.24,Ee=["#f5d963","#e88b82","#9ac4df"];ne.strokeStyle=Ee[Math.floor(Y*.55)%Ee.length],ne.lineWidth=3,ne.globalAlpha=Math.max(0,1-ee);for(let Pe=0;Pe<10;Pe++){const De=Pe/10*Math.PI*2;ne.beginPath(),ne.moveTo(fe+Math.cos(De)*ee*18,ae+Math.sin(De)*ee*18),ne.lineTo(fe+Math.cos(De)*ee*64,ae+Math.sin(De)*ee*64),ne.stroke()}ne.globalAlpha=1}}),R&&R.update(x,Y,J),T||(M.update(x),p.forEach(ne=>ne.update(x,Y))),l.update(x,Y),Q.update(J)}),h.start(),window.__redPandaLife={bus:t,registry:i,seasonSystem:d,timeSystem:a,weatherSystem:u,calendarEvents:f,pandas:p,brain:M,memory:s,setRoomOverride:q}}Bp();
