(()=>{var J={xp:{base:{Easy:10,Medium:25,Hard:60},firstTry:1.5,daily:2,contest:1.5,streakStep:.05,streakCap:.5,percentileBonusAt:90,percentileBonus:.2},comboTiers:[{at:2,label:"COMBO x{n}",tier:"subtle",name:"Subtle Surge"},{at:5,label:"UNSTOPPABLE",tier:"fire",name:"Fire Blast"},{at:10,label:"GODLIKE",tier:"lightning",name:"Lightning Fury"},{at:20,label:"LEGENDARY",tier:"legendary",name:"Legendary Cosmic"}],mercyAfter:5,ranks:[{id:"genin",name:"Genin",minLevel:1},{id:"chunin",name:"Chunin",minLevel:5},{id:"jonin",name:"Jonin",minLevel:10},{id:"anbu",name:"ANBU",minLevel:20},{id:"hokage",name:"Hokage",minLevel:30}],mercyLines:["Even Goku lost first.","Every bug is a lesson. Go again.","The comeback starts now.","Defeat is temporary. Giving up is permanent.","Edge cases build character.","You only truly fail when you close the tab.","Pain is fuel. Compile your anger.","A master has failed more times than a beginner has tried.","Clear your mind. Read the constraints one more time.","Dust yourself off. The next submission is the one.","Even the best algorithms need optimization.","Take a breath. Step away for sixty seconds, then conquer it.","Off by one? You are one step from glory.","Fall seven times, stand up eight.","Your logic is sound. Trace the pointer once more.","No problem on LeetCode was built to stay unsolved.","The hardest battles forge the greatest champions.","Refactor. Rethink. Reignite.","Every red verdict brings you closer to green.","Steel is tempered in fire. Try again."]};function ie(e){return Math.round(100*Math.pow(Math.max(e-1,0),1.5))}function Z(e){let t=1;for(;ie(t+1)<=e;)t++;return t}function z(e,t=J.ranks){let r=t[0];for(let n of t)e>=n.minLevel&&(r=n);return r}function be(e){let t=Z(e),r=ie(t),n=ie(t+1);return{level:t,current:e-r,needed:n-r,ratio:(e-r)/(n-r)}}var Q=2;function oe(){return{version:Q,schemaVersion:Q,xp:0,level:1,rankId:"genin",streak:0,bestStreak:0,solved:{},attempts:{},counters:{totalSolved:0,totalFailures:0,failuresInRow:0,byDifficulty:{Easy:0,Medium:0,Hard:0}},achievements:[],unlocked:{themes:[],sounds:[]},processedSubmissionIds:[],lastMercyLine:null}}function se(e){if(!e||typeof e!="object")return oe();let t=structuredClone(e);(!t.solved||typeof t.solved!="object")&&(t.solved={}),(!t.attempts||typeof t.attempts!="object")&&(t.attempts={}),(!t.counters||typeof t.counters!="object")&&(t.counters={}),Array.isArray(t.achievements)||(t.achievements=[]),(!t.unlocked||typeof t.unlocked!="object")&&(t.unlocked={themes:[],sounds:[]}),Array.isArray(t.unlocked.themes)||(t.unlocked.themes=[]),Array.isArray(t.unlocked.sounds)||(t.unlocked.sounds=[]),Array.isArray(t.processedSubmissionIds)||(t.processedSubmissionIds=[]);let r=Object.keys(t.solved).length;return t.counters.totalSolved=typeof t.counters.totalSolved=="number"?Math.max(t.counters.totalSolved,r):r,t.counters.totalFailures=typeof t.counters.totalFailures=="number"?t.counters.totalFailures:0,t.counters.failuresInRow=typeof t.counters.failuresInRow=="number"?t.counters.failuresInRow:0,!t.counters.byDifficulty||typeof t.counters.byDifficulty!="object"?t.counters.byDifficulty={Easy:0,Medium:0,Hard:0}:(t.counters.byDifficulty.Easy=t.counters.byDifficulty.Easy||0,t.counters.byDifficulty.Medium=t.counters.byDifficulty.Medium||0,t.counters.byDifficulty.Hard=t.counters.byDifficulty.Hard||0),t.xp=typeof t.xp=="number"&&Number.isFinite(t.xp)?Math.max(0,Math.round(t.xp)):0,t.streak=typeof t.streak=="number"?Math.max(0,t.streak):0,t.bestStreak=typeof t.bestStreak=="number"?Math.max(t.bestStreak,t.streak):t.streak,t.level=Z(t.xp),t.rankId=z(t.level,J.ranks).id,t.lastMercyLine===void 0&&(t.lastMercyLine=null),t.version=Q,t.schemaVersion=Q,t}var Ye={enabled:!0,muted:!1,volume:.8,reducedMotion:!1,durationScale:1,showBanners:!0,themeMode:"fixed",acceptedThemeId:"anime-studio",rejectedThemeId:"anime-studio",verdictThemes:{},verdictSounds:{},voiceEnabled:!0,voiceMode:"random",voiceIds:["deep-commander"],voiceLayering:"both",voiceVolume:1,voiceLocalOnly:!1,personaTuning:{},voiceOverrides:{},customThemes:[],customPersonas:[],customSounds:[],showHud:!1,hudPosition:null,hideProblemName:!1,syncProgress:!1,safeMode:!1,hasSeenAccessibilityNotice:!1},ae=e=>new Promise(t=>chrome.storage.local.get(e,r=>t(r?r[e]:void 0))),Ke=(e,t)=>new Promise(r=>chrome.storage.local.set({[e]:t},r));async function le(){return{...Ye,...await ae("settings")||{}}}async function W(e){let t={...await le(),...e};return await Ke("settings",t),t}async function ye(){let e=await ae("state");if(!e){let r=oe();return r._writeSeq=0,r._baseXp=0,r}let t=se(e);return t._writeSeq=typeof e._writeSeq=="number"?e._writeSeq:0,t._baseXp=t.xp,t}function xe(e){chrome.storage.onChanged.addListener((t,r)=>r==="local"&&e(t))}async function ke(){return await ae("lastWin")||null}var we=new Set(["impact","brush","serif","mono","clean"]),ve=["builtin:","tts:","assets/","idb:","data:image/"],Se=["builtin:","tts:","assets/","idb:","data:audio/"],Je=2*1024*1024,Ze=5*1024*1024,Qe=8*1024*1024;function U(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function X(e){if(typeof e!="string"||!e.trim()||e.length>60)return!1;let t=e.trim().toLowerCase();return t.includes("<")||t.includes(">")||t.includes("url")||t.includes("javascript")||t.includes("expression")||t.includes("(")&&!/^(rgb|rgba|hsl|hsla)\(/.test(t)?!1:typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("color",e):/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)||/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)?!0:new Set(["transparent","currentcolor","black","white","red","green","blue","yellow","orange","purple","gray","grey","cyan","magenta","silver","maroon","navy","teal","olive","lime","aqua","fuchsia","gold","indigo","pink","violet","crimson","coral","khaki","plum","salmon","tan","turquoise","lavender","beige","azure","ivory","wheat"]).has(t)}function Te(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let r=e.slice(t+1).replace(/\s/g,""),n=r.endsWith("==")?2:r.endsWith("=")?1:0;return Math.max(0,Math.floor(r.length*3/4)-n)}function Ae(e){if(typeof e!="string")return!0;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("file:")||t.startsWith("javascript:")||t.startsWith("blob:")}function ce(e){let t=[];if(!e||typeof e!="object"||Array.isArray(e))return{ok:!1,errors:["Theme is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>40?t.push("name must not exceed 40 characters"):U(e.name)&&t.push("name must not contain HTML markup or tags"),e.description!==void 0&&(typeof e.description!="string"||!e.description.trim()?t.push("description must be a non-empty string"):e.description.length>200?t.push("description must not exceed 200 characters"):U(e.description)&&t.push("description must not contain HTML markup or tags")),e.author!==void 0&&(typeof e.author!="string"||!e.author.trim()?t.push("author must be a non-empty string"):e.author.length>40?t.push("author must not exceed 40 characters"):U(e.author)&&t.push("author must not contain HTML markup or tags")),e.version!==void 0&&(typeof e.version!="string"||e.version.length>20)&&t.push("version must be a string up to 20 characters"),e.unlock!==void 0&&(typeof e.unlock!="string"||!/^[a-z0-9_]{2,40}$/.test(e.unlock))&&t.push("unlock must be a valid achievement id"),e.tags!==void 0)if(!Array.isArray(e.tags)||e.tags.some(n=>typeof n!="string"))t.push("tags must be an array of strings");else if(e.tags.length>20)t.push("tags must not contain more than 20 items");else for(let n of e.tags)!n.trim()||n.length>30?t.push("each tag must be 1 to 30 characters"):U(n)&&t.push("tags must not contain HTML markup or tags");let r=0;for(let n of["accepted","rejected"]){let i=e[n];if(!i||typeof i!="object"||Array.isArray(i)){t.push(`${n} section is missing or invalid`);continue}if(!i.strip||typeof i.strip!="object"||Array.isArray(i.strip)){t.push(`${n}.strip is required`);continue}if(!i.strip.text||typeof i.strip.text!="object"||Array.isArray(i.strip.text))t.push(`${n}.strip.text is required`);else{let o=i.strip.text;typeof o.main!="string"||!o.main.trim()?t.push(`${n}.strip.text.main is required`):o.main.length>60?t.push(`${n}.strip.text.main must not exceed 60 characters`):U(o.main)&&t.push(`${n}.strip.text.main must not contain HTML markup or tags`),o.sub!==void 0&&(typeof o.sub!="string"?t.push(`${n}.strip.text.sub must be a string`):o.sub.length>100?t.push(`${n}.strip.text.sub must not exceed 100 characters`):U(o.sub)&&t.push(`${n}.strip.text.sub must not contain HTML markup or tags`)),o.subFallback!==void 0&&(typeof o.subFallback!="string"?t.push(`${n}.strip.text.subFallback must be a string`):o.subFallback.length>60?t.push(`${n}.strip.text.subFallback must not exceed 60 characters`):U(o.subFallback)&&t.push(`${n}.strip.text.subFallback must not contain HTML markup or tags`)),o.font!==void 0&&!we.has(o.font)&&t.push(`${n}.strip.text.font must be one of: ${[...we].join(", ")}`),o.color!==void 0&&!X(o.color)&&t.push(`${n}.strip.text.color must be a valid, safe CSS color`)}if(i.strip.background!==void 0){let o=i.strip.background;if(!o||typeof o!="object"||Array.isArray(o))t.push(`${n}.strip.background must be an object`);else if(o.type==="gradient")if(o.angle!==void 0&&(typeof o.angle!="number"||o.angle<0||o.angle>360)&&t.push(`${n}.strip.background.angle must be between 0 and 360`),!Array.isArray(o.stops)||o.stops.length<2||o.stops.length>6)t.push(`${n}.strip.background.stops must be an array of 2 to 6 colors`);else for(let a of o.stops)X(a)||t.push(`${n}.strip.background stop '${a}' is not a valid CSS color`);else o.type==="solid"||o.value?(!o.value||!X(o.value))&&t.push(`${n}.strip.background.value must be a valid CSS color`):t.push(`${n}.strip.background.type must be 'solid' or 'gradient'`)}if(i.strip.accentColor!==void 0&&!X(i.strip.accentColor)&&t.push(`${n}.strip.accentColor must be a valid, safe CSS color`),i.strip.image!==void 0&&i.strip.image!==null){let o=i.strip.image;if(!o||typeof o!="object"||Array.isArray(o))t.push(`${n}.strip.image must be an object or null`);else if(o.position!==void 0&&o.position!=="left"&&o.position!=="right"&&t.push(`${n}.strip.image.position must be 'left' or 'right'`),typeof o.src!="string"||!o.src.trim())t.push(`${n}.strip.image.src is required`);else if(Ae(o.src))t.push(`${n}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!ve.some(a=>o.src.startsWith(a)))t.push(`${n}.strip.image.src prefix must be one of: ${ve.join(", ")}`);else if(o.src.startsWith("data:image/")){let a=Te(o.src);if(r+=a,a>Je&&t.push(`${n}.strip.image exceeds 2 MB limit (${Math.round(a/1024)} KB)`),o.src.startsWith("data:image/svg+xml"))try{let d=o.src.indexOf(","),s=atob(o.src.slice(d+1));/<script|onload|onerror|onclick|javascript:/i.test(s)&&t.push(`${n}.strip.image SVG contains executable scripts or event handlers`)}catch{t.push(`${n}.strip.image invalid base64 SVG data`)}}}if(i.overlay!==void 0&&(!i.overlay||typeof i.overlay!="object"||Array.isArray(i.overlay)?t.push(`${n}.overlay must be an object`):i.overlay.tint!==void 0&&!X(i.overlay.tint)&&t.push(`${n}.overlay.tint must be a valid CSS color`)),i.sound!==void 0){if(!i.sound||typeof i.sound!="object"||Array.isArray(i.sound))t.push(`${n}.sound must be an object`);else if(i.sound.volume!==void 0&&(typeof i.sound.volume!="number"||i.sound.volume<0||i.sound.volume>1)&&t.push(`${n}.sound.volume must be between 0 and 1`),i.sound.sources!==void 0)if(!Array.isArray(i.sound.sources))t.push(`${n}.sound.sources must be an array`);else if(i.sound.sources.length>10)t.push(`${n}.sound.sources cannot exceed 10 items`);else for(let o of i.sound.sources){let a=typeof o=="string"?o:o?.src;if(typeof a!="string"||!a.trim()){t.push(`${n}.sound.sources item requires a non-empty 'src'`);continue}if(Ae(a))t.push(`${n}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Se.some(d=>a.startsWith(d)))t.push(`${n}.sound.sources item prefix must be one of: ${Se.join(", ")}`);else if(a.startsWith("data:audio/")){let d=Te(a);r+=d,d>Ze&&t.push(`${n}.sound.sources audio exceeds 5 MB limit (${Math.round(d/1024)} KB)`)}o&&typeof o=="object"?(o.start!==void 0&&(typeof o.start!="number"||o.start<0)&&t.push(`${n}.sound.sources start must be a non-negative number`),o.end!==void 0&&(typeof o.end!="number"||o.start!==void 0&&o.end<=o.start)&&t.push(`${n}.sound.sources end must be greater than start`),o.volume!==void 0&&(typeof o.volume!="number"||o.volume<0||o.volume>1)&&t.push(`${n}.sound.sources volume must be between 0 and 1`)):typeof o!="string"&&t.push(`${n}.sound.sources items must be strings or source objects`)}}}return r>Qe&&t.push(`Total embedded media (${Math.round(r/(1024*1024))} MB) exceeds 8 MB cap`),{ok:t.length===0,errors:t}}var ee=null;async function et(){if(ee)return ee;let e=await(await fetch(chrome.runtime.getURL("themes/index.json"))).json();return ee=(await Promise.all(e.themes.map(async r=>(await fetch(chrome.runtime.getURL(`themes/presets/${r}.json`))).json()))).filter(r=>ce(r).ok),ee}function tt(e,t){return!e||!e.unlock?!0:t?!!((t.unlocked?.themes||[]).includes(e.id)||(t.achievements||[]).includes(e.unlock)):!1}async function Ce(e={},t=null){let r=await et(),n=(e.customThemes||[]).filter(o=>ce(o).ok);return[...r,...n].map(o=>({...o,locked:!tt(o,t)}))}var nt="leetcode-effects",ue="assets";function rt(){return new Promise((e,t)=>{let r=indexedDB.open(nt,1);r.onupgradeneeded=()=>r.result.createObjectStore(ue),r.onsuccess=()=>e(r.result),r.onerror=()=>t(r.error)})}var de=new Map;async function G(e){if(!e||typeof e!="string")return null;if(de.has(e))return de.get(e);let t=null;try{if(e.startsWith("data:image/")||e.startsWith("data:audio/"))t=e;else if(e.startsWith("idb:")){let r=await rt(),n=await new Promise(i=>{let o=r.transaction(ue).objectStore(ue).get(e.slice(4));o.onsuccess=()=>i(o.result),o.onerror=()=>i(null)});n&&(t=URL.createObjectURL(n))}else e.startsWith("assets/")&&(t=chrome.runtime.getURL(e))}catch{return null}return t&&de.set(e,t),t}var N={impact:"Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",brush:"'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",serif:"Georgia, 'Times New Roman', 'Noto Serif JP', serif",mono:"'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",clean:"system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif"};function L(e,t="#ffffff"){return typeof e!="string"||e.length>80?t:typeof CSS>"u"||CSS.supports("color",e)?e:t}function Ee(e){if(!e)return"#222222";if(e.type==="gradient"){let t=(Array.isArray(e.stops)?e.stops:[]).slice(0,6).map(n=>L(n,"#444444"));for(;t.length<2;)t.push(t[0]||"#444444");return`linear-gradient(${Number.isFinite(e.angle)?e.angle:90}deg, ${t.join(", ")})`}return L(e.value,"#222222")}var it=(e,t=60)=>String(e).slice(0,t);function V(e,t){return it(String(e).replace(/\{(\w+)\}/g,(r,n)=>t[n]==null?"\u2014":String(t[n])))}function Le(e={},t=[],r={}){let n=structuredClone(e||{});n.text||(n.text={});let i=t.find(l=>l.type==="rankUp"),o=t.find(l=>l.type==="achievement"),a=t.find(l=>l.type==="levelUp"),d=t.find(l=>l.type==="combo"),s=null,c=d?.count??r.streak??0;if(c>=20?s="legendary":c>=10?s="lightning":c>=5?s="fire":c>=2&&(s="subtle"),s==="subtle"?(n.accentColor=L(n.accentColor,"#40c4ff"),n.speedLines=!0):s==="fire"?(n.accentColor="#ff3d00",n.speedLines=!0):s==="lightning"?(n.accentColor="#00e5ff",n.speedLines=!0):s==="legendary"&&(n.accentColor="#ffd700",n.speedLines=!0),i){let l=(i.rank||r.rank||"CHAMPION").toUpperCase();return{dominantType:"rankUp",celebrationClass:"is-celebration is-rankup is-gold",comboTier:s,strip:{...n,background:{type:"gradient",angle:90,stops:["#996515","#ffd700","#fff4a3","#d4af37"]},accentColor:"#ffe066",speedLines:!0,text:{...n.text,main:`RANK UP: ${l}`,sub:`PROMOTED TO ${l} \xB7 LEVEL ${r.level||""}`.trim(),color:"#ffffff"}}}}if(o)return{dominantType:"achievement",celebrationClass:"is-celebration is-achievement",comboTier:s,strip:{...n,background:{type:"gradient",angle:90,stops:["#311b92","#7b1fa2","#ffb300"]},accentColor:"#ffb300",speedLines:!0,text:{...n.text,main:o.name||"ACHIEVEMENT UNLOCKED",sub:`ACHIEVEMENT UNLOCKED \xB7 +${o.xp||0} XP`,color:"#ffffff"}}};if(a){let l=(a.rank||r.rank||"").toUpperCase();return{dominantType:"levelUp",celebrationClass:"is-celebration is-levelup is-gold",comboTier:s,strip:{...n,background:{type:"gradient",angle:90,stops:["#784c0e","#d4af37","#ffd700","#aa7c11"]},accentColor:"#ffd700",speedLines:!0,text:{...n.text,main:"LEVEL UP!",sub:`LEVEL ${a.level} REACHED${l?` \xB7 ${l}`:""}`,color:"#ffffff"}}}}return d?{dominantType:"combo",celebrationClass:`is-combo ${s?`combo-${s}`:""}`.trim(),comboTier:s,strip:{...n,speedLines:!0}}:{dominantType:null,celebrationClass:s?`combo-${s}`:"",comboTier:s,strip:n}}var ot=["samantha","victoria","karen","moira","tessa","fiona","kyoko","nanami","ayumi","haruka","sayaka","amelie","anna","milena","lekha","ava","allison","serena","susan","veena","heera","kalpana","yuna","sun-hi","zira","hazel","eva","katja","hortense","julie","hedda","elsa","helena","cosimo","chitra","google uk english female","google us english","google \u65E5\u672C\u8A9E","google fran\xE7ais","google espa\xF1ol","google deutsch","google \u0939\u093F\u0928\u094D\u0926\u0940","google \uD55C\uAD6D\uC758","#female"],st=["daniel","alex","fred","otoya","ichiro","keita","sinji","thomas","tarik","yuri","rishi","tom","oliver","david","mark","george","richard","james","ravi","hemant","stefan","paul","valluvar","madhur","seung","google uk english male","#male"];function Pe(e){let t=e.toLowerCase();return/\b(female|woman|girl)\b/.test(t)?!0:ot.some(r=>t.includes(r))}function at(e){let t=e.toLowerCase();return Pe(e)?!1:/\b(male|man|boy)\b/.test(t)?!0:st.some(r=>t.includes(r))}function Me(e){return String(e||"").toLowerCase().replace(/_/g,"-")}function lt(e,t={}){let r=Me(t.lang||"en-US"),n=r.split("-")[0],i=Me(e.lang),o=i.split("-")[0],a=String(e.name||"").toLowerCase(),d=0;if(i===r)d+=15;else if(o===n)d+=10;else return-1;for(let l of t.hints||[]){let p=String(l||"").toLowerCase().trim();p&&a.includes(p)&&(d+=8)}let s=Pe(a),c=at(a);return t.gender==="female"?s?d+=6:c&&(d-=6):t.gender==="male"&&(c?d+=6:s&&(d-=6)),e.localService&&(d+=2),d}function $e(e,t={}){if(!Array.isArray(e)||!e.length)return null;let r=null,n=-1;for(let i of e){if(!i||t.localOnly&&i.localService===!1)continue;let o=lt(i,t);o>n&&(r=i,n=o)}return r}function Ie(e,t=null,r=Math.random){if(!Array.isArray(e)||e.length===0)return null;if(e.length===1)return e[0];let n=s=>s&&typeof s=="object"?s.src:s,i=n(t),o=e.filter(s=>n(s)!==i),a=o.length>0?o:e,d=Math.floor(r()*a.length);return a[d]}var j=null,De=!1,Y=new Set,K=new Set,Oe=null;function Re(e){De||(De=!0,console.debug("[LeetCode Effects] sound blocked or failed:",e))}function ct(){return!j&&typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)&&(j=new(window.AudioContext||window.webkitAudioContext)),j&&j.state==="suspended"&&j.resume().catch(e=>Re(e)),j}function u(e,t,{f:r,t:n=0,d:i=.2,type:o="sine",g:a=.5,slideTo:d=null}){let s=e.createOscillator(),c=e.createGain();s.type=o,s.frequency.setValueAtTime(r,e.currentTime+n),d&&s.frequency.exponentialRampToValueAtTime(Math.max(1,d),e.currentTime+n+i),c.gain.setValueAtTime(1e-4,e.currentTime+n),c.gain.exponentialRampToValueAtTime(a,e.currentTime+n+.015),c.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+n+i),s.connect(c).connect(t),s.start(e.currentTime+n),s.stop(e.currentTime+n+i+.05)}function M(e,t,{t:r=0,d:n=.2,g:i=.4,filterFreq:o=null,filterType:a="lowpass"}){let d=e.createBuffer(1,Math.floor(e.sampleRate*n),e.sampleRate),s=d.getChannelData(0);for(let p=0;p<s.length;p++)s[p]=(Math.random()*2-1)*(1-p/s.length);let c=e.createBufferSource(),l=e.createGain();if(c.buffer=d,l.gain.setValueAtTime(1e-4,e.currentTime+r),l.gain.exponentialRampToValueAtTime(i,e.currentTime+r+.01),l.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+r+n),o){let p=e.createBiquadFilter();p.type=a,p.frequency.setValueAtTime(o,e.currentTime+r),c.connect(p).connect(l).connect(t)}else c.connect(l).connect(t);c.start(e.currentTime+r)}var Be={"victory-rise":(e,t)=>[523,659,784,1047].forEach((r,n)=>u(e,t,{f:r,t:n*.09,d:.35,type:"square",g:.22})),"victory-chime":(e,t)=>[880,1320,1760].forEach((r,n)=>u(e,t,{f:r,t:n*.12,d:.7,type:"sine",g:.3})),"ko-hit":(e,t)=>{M(e,t,{d:.25,g:.6}),u(e,t,{f:140,d:.5,type:"sawtooth",g:.6,slideTo:40}),u(e,t,{f:880,t:.18,d:.5,type:"triangle",g:.3})},"level-up":(e,t)=>[392,523,659,784,1047,1319].forEach((r,n)=>u(e,t,{f:r,t:n*.07,d:.25,type:"triangle",g:.3})),"defeat-down":(e,t)=>[392,349,311,262].forEach((r,n)=>u(e,t,{f:r,t:n*.18,d:.4,type:"sawtooth",g:.22})),"defeat-buzz":(e,t)=>{u(e,t,{f:110,d:.5,type:"square",g:.3}),u(e,t,{f:104,d:.5,type:"square",g:.3})},glitch:(e,t)=>{for(let r=0;r<6;r++)M(e,t,{t:r*.05,d:.04,g:.25}),u(e,t,{f:200+Math.random()*1200,t:r*.05,d:.04,type:"square",g:.15})},fanfare:(e,t)=>{[{f:261.6,t:0,d:.18,type:"triangle",g:.3},{f:329.6,t:.09,d:.18,type:"triangle",g:.3},{f:392,t:.18,d:.18,type:"triangle",g:.3},{f:523.3,t:.28,d:.55,type:"sawtooth",g:.35},{f:659.3,t:.32,d:.5,type:"sawtooth",g:.25},{f:1046.5,t:.36,d:.7,type:"sine",g:.3}].forEach(n=>u(e,t,n))},"power-up":(e,t)=>{u(e,t,{f:220,slideTo:1320,t:0,d:.45,type:"sawtooth",g:.3}),u(e,t,{f:440,slideTo:1760,t:.05,d:.45,type:"sine",g:.25});for(let r=0;r<5;r++)u(e,t,{f:880+r*220,t:.15+r*.05,d:.1,type:"triangle",g:.2})},"katana-slash":(e,t)=>{M(e,t,{t:0,d:.18,g:.7,filterFreq:1800,filterType:"highpass"}),u(e,t,{f:2800,slideTo:600,t:.02,d:.16,type:"sawtooth",g:.45}),u(e,t,{f:1400,t:.08,d:.3,type:"sine",g:.25})},"coin-cascade":(e,t)=>{[{f1:987,f2:1318,t:0},{f1:1108,f2:1480,t:.1},{f1:1244,f2:1661,t:.2},{f1:1318,f2:2093,t:.3}].forEach(({f1:n,f2:i,t:o})=>{u(e,t,{f:n,t:o,d:.12,type:"sine",g:.25}),u(e,t,{f:i,t:o+.04,d:.25,type:"square",g:.2})})},"boss-ko":(e,t)=>{M(e,t,{t:0,d:.4,g:.75}),u(e,t,{f:110,slideTo:28,t:0,d:.7,type:"sawtooth",g:.7}),u(e,t,{f:60,slideTo:22,t:.05,d:1,type:"sine",g:.8}),u(e,t,{f:1760,slideTo:220,t:.12,d:.6,type:"triangle",g:.25})},"airhorn-burst":(e,t)=>{[0,.14,.28].forEach(n=>{u(e,t,{f:466.16,t:n,d:.11,type:"sawtooth",g:.35}),u(e,t,{f:587.33,t:n,d:.11,type:"square",g:.25}),u(e,t,{f:698.46,t:n,d:.11,type:"sawtooth",g:.25}),u(e,t,{f:932.33,t:n,d:.11,type:"sine",g:.2})})},"dramatic-sting":(e,t)=>{u(e,t,{f:130.81,t:0,d:.7,type:"sawtooth",g:.4}),u(e,t,{f:155.56,t:0,d:.7,type:"sawtooth",g:.4}),u(e,t,{f:185,t:0,d:.7,type:"sawtooth",g:.4}),u(e,t,{f:65.41,slideTo:30,t:0,d:.8,type:"sine",g:.6}),M(e,t,{t:0,d:.2,g:.3})},"sad-trombone":(e,t)=>{[{f:293.66,slideTo:277.18,t:0,d:.28},{f:277.18,slideTo:261.63,t:.32,d:.28},{f:261.63,slideTo:246.94,t:.64,d:.32},{f:246.94,slideTo:185,t:1,d:.65}].forEach(n=>u(e,t,{...n,type:"sawtooth",g:.28}))},"record-scratch":(e,t)=>{M(e,t,{t:0,d:.08,g:.6,filterFreq:1200,filterType:"bandpass"}),u(e,t,{f:900,slideTo:180,t:.02,d:.12,type:"sawtooth",g:.4}),M(e,t,{t:.12,d:.14,g:.7,filterFreq:700,filterType:"lowpass"}),u(e,t,{f:550,slideTo:90,t:.14,d:.15,type:"square",g:.35})},heartbeat:(e,t)=>{u(e,t,{f:65,slideTo:40,t:0,d:.16,type:"sine",g:.7}),u(e,t,{f:52,slideTo:34,t:.22,d:.18,type:"sine",g:.6})},thunder:(e,t)=>{M(e,t,{t:0,d:.18,g:.85}),M(e,t,{t:.08,d:1.1,g:.6,filterFreq:320,filterType:"lowpass"}),u(e,t,{f:75,slideTo:25,t:.04,d:.9,type:"triangle",g:.5})},"laser-blast":(e,t)=>{u(e,t,{f:2400,slideTo:120,t:0,d:.22,type:"sawtooth",g:.4}),u(e,t,{f:1800,slideTo:90,t:.03,d:.2,type:"sine",g:.3})},"pixel-jump":(e,t)=>{u(e,t,{f:160,slideTo:640,t:0,d:.15,type:"square",g:.3})},"retro-game-over":(e,t)=>{[{f:523.25,t:0,d:.18},{f:392,t:.18,d:.18},{f:311.13,t:.36,d:.22},{f:261.63,t:.58,d:.45}].forEach(n=>u(e,t,{...n,type:"square",g:.25}))},"magic-sparkle":(e,t)=>{[1046.5,1318.5,1567.98,2093,2637].forEach((r,n)=>{u(e,t,{f:r,t:n*.07,d:.35,type:"sine",g:.25})})},"sub-drop":(e,t)=>{u(e,t,{f:130,slideTo:32,t:0,d:.85,type:"sine",g:.8})},"zen-gong":(e,t)=>{[185,370,555,925].forEach((r,n)=>{u(e,t,{f:r,t:0,d:1.4-n*.2,type:"sine",g:.35/(n+1)})}),M(e,t,{t:0,d:.08,g:.3,filterFreq:600,filterType:"lowpass"})},"speed-whoosh":(e,t)=>{M(e,t,{t:0,d:.28,g:.5,filterFreq:1400,filterType:"bandpass"}),u(e,t,{f:280,slideTo:720,t:0,d:.15,type:"sine",g:.2}),u(e,t,{f:720,slideTo:180,t:.15,d:.15,type:"sine",g:.15})},"buzzer-deny":(e,t)=>{u(e,t,{f:115,t:0,d:.38,type:"sawtooth",g:.35}),u(e,t,{f:122,t:0,d:.38,type:"sawtooth",g:.35})},"applause-burst":(e,t)=>{M(e,t,{t:0,d:.85,g:.45,filterFreq:2200,filterType:"bandpass"});for(let r=0;r<6;r++)u(e,t,{f:600+Math.random()*400,t:.1+r*.1,d:.08,type:"triangle",g:.15})},"combo-ping":(e,t)=>{u(e,t,{f:1760,slideTo:1700,t:0,d:.22,type:"sine",g:.35}),u(e,t,{f:3520,t:0,d:.08,type:"triangle",g:.15})},"cyber-glitch":(e,t)=>{for(let r=0;r<7;r++){let n=180+r*230%1600;u(e,t,{f:n,t:r*.04,d:.035,type:r%2===0?"square":"sawtooth",g:.2}),M(e,t,{t:r*.04,d:.03,g:.18})}}},tn=Object.keys(Be);function me(){if(j&&j.state!=="closed"){let e=j.currentTime;for(let t of Y)try{t.gain.cancelScheduledValues(e),t.gain.setValueAtTime(Math.max(1e-4,t.gain.value),e),t.gain.exponentialRampToValueAtTime(1e-4,e+.06),setTimeout(()=>{try{t.disconnect()}catch{}Y.delete(t)},80)}catch{Y.delete(t)}}for(let e of K)try{e.pause(),e.currentTime=0}catch{}if(K.clear(),typeof speechSynthesis<"u"&&speechSynthesis.speaking)try{speechSynthesis.cancel()}catch{}}async function je(e,t={}){if(!e||t.muted||!e.sources?.length)return;let r=Math.min(1,Math.max(0,(t.volume??.8)*(e.volume??1)));if(r<=0)return;let n=Ie(e.sources,Oe);if(!n)return;Oe=n;let i=typeof n=="object"?n.src:n;if(!i)return;let o=typeof n=="object"&&Number.isFinite(n.volume)?n.volume:1,a=Math.min(1,Math.max(0,r*o)),d=typeof n=="object"&&Number.isFinite(n.start)?Math.max(0,n.start):0,s=typeof n=="object"&&Number.isFinite(n.end)?n.end:null;try{if(i.startsWith("builtin:")){let c=i.slice(8),l=Be[c];if(!l)return;let p=ct();if(!p)return;let f=p.createGain();f.gain.setValueAtTime(a,p.currentTime),f.connect(p.destination),Y.add(f),l(p,f),setTimeout(()=>{try{f.disconnect()}catch{}Y.delete(f)},2500)}else if(i.startsWith("tts:"))await ut(i.slice(4),{},a);else{let c=await G(i);if(!c)return;let l=new Audio(c);l.volume=a,K.add(l),l.addEventListener("ended",()=>K.delete(l),{once:!0});let p=()=>{s!=null&&l.currentTime>=s&&(l.pause(),K.delete(l),l.removeEventListener("timeupdate",p))};if(d>0||s!=null){l.addEventListener("timeupdate",p);let f=async()=>{d>0&&(l.currentTime=d),await l.play()};l.readyState>=1?await f():l.addEventListener("loadedmetadata",f,{once:!0})}else await l.play()}}catch(c){Re(c)}}var pe=null;function dt(){if(!("speechSynthesis"in window))return Promise.resolve([]);let e=speechSynthesis.getVoices();return e.length?Promise.resolve(e):(pe||=new Promise(t=>{let r=setTimeout(()=>{pe=null,t(speechSynthesis.getVoices())},1500);speechSynthesis.addEventListener("voiceschanged",()=>{clearTimeout(r),t(speechSynthesis.getVoices())},{once:!0})}),pe)}var fe=(e,t,r)=>Math.min(r,Math.max(t,e));async function ut(e,t={},r=.8){if(!("speechSynthesis"in window))return;let n=$e(await dt(),t),i=new SpeechSynthesisUtterance(String(e).slice(0,120));n?(i.voice=n,i.lang=n.lang):t.lang&&(i.lang=t.lang),i.pitch=fe(t.pitch??1,0,2),i.rate=fe(t.rate??1,.5,2),i.volume=fe(r,0,1),speechSynthesis.cancel(),speechSynthesis.speak(i)}var Ne={Easy:{dur:2e3,shake:0,flash:!1},Medium:{dur:2600,shake:1,flash:!1},Hard:{dur:3400,shake:2,flash:!0}},pt=`
:host { all: initial; }
.root {
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  overflow: hidden;
  cursor: pointer;
  font-family: var(--font);
  user-select: none;
}
.stage { position: absolute; inset: 0; width: 100%; height: 100%; }
.stage.shake-1 { animation: shake1 .45s linear 0.22s 2; }
.stage.shake-2 { animation: shake2 .5s linear 0.18s 3; }
.tint {
  position: absolute;
  inset: 0;
  background: var(--tint);
  animation: fade var(--dur) ease both;
}
.lines {
  position: absolute;
  inset: -60%;
  opacity: 0;
  background: repeating-conic-gradient(from 0deg, transparent 0 3deg, rgba(255,255,255,.28) 3deg 3.7deg);
  -webkit-mask-image: radial-gradient(circle, transparent 14%, #000 62%);
          mask-image: radial-gradient(circle, transparent 14%, #000 62%);
  animation: lines var(--dur) linear both;
}
.flash {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.08) 65%, transparent 100%);
  opacity: 0;
  animation: softPulse .55s ease-out 0.16s both;
  pointer-events: none;
  z-index: 10;
}
.sr-only {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}
.band {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 170vmax;
  height: 0;
  transform: translate(-50%, -50%) rotate(-16deg);
}
.strip-shadow {
  position: absolute;
  left: 0;
  top: -82px;
  width: 100%;
  height: 200px;
  background: rgba(0, 0, 0, 0.45);
  filter: blur(16px);
  transform: translateY(24px);
  animation: sweep var(--dur) both;
}
.edge {
  position: absolute;
  left: 0;
  width: 100%;
  height: 10px;
  background: var(--accent);
  animation: sweep var(--dur) both;
}
.edge.top { top: -115px; animation-delay: .03s; }
.edge.bottom { top: 105px; animation-delay: .06s; }
.stripe {
  position: absolute;
  left: 0;
  width: 100%;
  height: 3px;
  background: var(--accent);
  opacity: 0.65;
  animation: sweep var(--dur) both;
}
.stripe.top { top: -125px; animation-delay: .06s; }
.stripe.bottom { top: 120px; animation-delay: .09s; }
.strip {
  position: absolute;
  left: 0;
  top: -100px;
  width: 100%;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  box-shadow: 0 0 55px rgba(0,0,0,.65);
  animation: sweep var(--dur) both;
  overflow: visible;
}
.halftone {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle, rgba(0,0,0,0.18) 1.2px, transparent 1.3px);
  background-size: 7px 7px;
  opacity: 0.75;
  mix-blend-mode: overlay;
  pointer-events: none;
  z-index: 1;
}
.watermark {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: clamp(70px, 14vw, 190px);
  font-weight: 900;
  font-style: italic;
  color: #fff;
  opacity: 0.08;
  white-space: nowrap;
  pointer-events: none;
  z-index: 1;
  letter-spacing: 0.04em;
}
.art {
  position: absolute;
  z-index: 3;
  top: -75%;
  height: 250%;
  max-width: 38%;
  object-fit: contain;
  clip-path: polygon(10% 0%, 100% 0%, 90% 100%, 0% 100%);
  filter: drop-shadow(4px 4px 0 rgba(0,0,0,0.5)) drop-shadow(0 10px 20px rgba(0,0,0,0.6));
  animation: artSlide var(--dur) cubic-bezier(0.08, 0.9, 0.15, 1) both;
  animation-delay: 0.06s;
}
.art.right { right: 12%; }
.art.left { left: 12%; }
.text {
  position: relative;
  z-index: 2;
  text-align: center;
  color: var(--fg);
  animation: pop var(--dur) both;
  max-width: 82vw;
  max-height: 185px;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.main {
  font-size: clamp(34px, 7vw, 110px);
  line-height: 1.05;
  font-weight: 900;
  font-style: italic;
  letter-spacing: .02em;
  text-shadow: 4px 4px 0 var(--accent), 0 0 30px rgba(0,0,0,.35);
  text-wrap: balance;
  word-break: break-word;
  max-width: 100%;
}
.sub {
  margin-top: 8px;
  font-size: clamp(12px, 1.8vw, 24px);
  font-weight: 700;
  letter-spacing: .24em;
  text-shadow: 0 2px 8px rgba(0,0,0,.5);
  text-wrap: balance;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sparks {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 4;
}
.spark {
  position: absolute;
  left: var(--x, 50%);
  top: var(--y, 50%);
  width: var(--size, 6px);
  height: var(--size, 6px);
  background: var(--accent);
  border-radius: 50%;
  box-shadow: 0 0 6px var(--accent), 0 0 12px #fff;
  opacity: 0;
  animation: sparkFly calc(var(--dur) * 0.72) cubic-bezier(0.12, 0.85, 0.25, 1) both;
  animation-delay: var(--delay, 0.16s);
}
.banners {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 7vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.banner {
  padding: 10px 26px;
  background: #111;
  color: #fff;
  font-weight: 800;
  letter-spacing: .14em;
  font-size: clamp(14px, 1.8vw, 24px);
  border-left: 8px solid var(--accent);
  transform: skewX(-12deg);
  opacity: 0;
  animation: banner calc(var(--dur) - .5s) both;
  animation-delay: calc(.5s + var(--i) * .22s);
}
.banner span { display: inline-block; transform: skewX(12deg); }

/* Hard intensity special */
.is-hard .text { animation-name: popHard; }

/* Verdict personalities */
.verdict-wrong_answer .tint {
  backdrop-filter: grayscale(0.85) contrast(1.15);
  background: rgba(12, 12, 18, 0.65);
}
.verdict-wrong_answer .strip {
  animation-name: sweepSlam;
}
.verdict-time_limit .strip {
  animation: sweep var(--dur) both, timePulse 1.8s ease-in-out infinite;
}
.verdict-compile_error .text {
  animation: pop var(--dur) both, glitchText 1.6s ease-in-out infinite;
}
.verdict-runtime_error .stage::after {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(0deg, rgba(255, 20, 40, 0.08) 0px, rgba(255, 20, 40, 0.08) 2px, transparent 2px, transparent 4px);
  pointer-events: none;
  z-index: 5;
}

/* Gold Celebration Variant (Rank-Up & Level-Up) */
.is-gold .strip {
  box-shadow: 0 0 65px rgba(255, 215, 0, 0.4), 0 0 30px rgba(0, 0, 0, 0.8);
}
.is-gold .edge {
  background: linear-gradient(90deg, #ffd700, #fff4a3, #ffd700);
  box-shadow: 0 0 16px rgba(255, 215, 0, 0.8);
}
.is-gold .stripe {
  background: #fff4a3;
  opacity: 0.85;
}
.is-gold .main {
  text-shadow: 4px 4px 0 #784c0e, 0 0 35px rgba(255, 215, 0, 0.65);
}
.is-gold .spark {
  background: #ffd700;
  box-shadow: 0 0 10px #ffd700, 0 0 18px #fff;
}

/* Achievement Celebration */
.is-achievement .strip {
  box-shadow: 0 0 65px rgba(171, 71, 188, 0.5), 0 0 30px rgba(0, 0, 0, 0.8);
}
.is-achievement .edge {
  background: linear-gradient(90deg, #ab47bc, #ffb300, #ab47bc);
  box-shadow: 0 0 16px rgba(255, 179, 0, 0.8);
}
.is-achievement .main {
  text-shadow: 4px 4px 0 #4a0e4e, 0 0 30px rgba(255, 179, 0, 0.6);
}

/* Combo Escalation Tiers (Subtle x2, Fire x5, Lightning x10, Legendary x20) */
.combo-subtle .lines {
  background: repeating-conic-gradient(from 0deg, transparent 0 3deg, rgba(64, 196, 255, .32) 3deg 3.8deg);
  opacity: 0.65;
}
.combo-fire .lines {
  background: repeating-conic-gradient(from 0deg, transparent 0 2.5deg, rgba(255, 61, 0, .55) 2.5deg 3.5deg, rgba(255, 215, 0, .4) 3.5deg 4.2deg);
  opacity: 0.85;
}
.combo-fire .edge {
  box-shadow: 0 0 18px rgba(255, 61, 0, 0.85);
}
.combo-fire .spark {
  background: #ff3d00;
  box-shadow: 0 0 8px #ff3d00, 0 0 16px #ffeb3b;
}
.combo-lightning .lines {
  background: repeating-conic-gradient(from 0deg, transparent 0 2deg, rgba(0, 229, 255, .65) 2deg 2.8deg, rgba(255, 255, 255, .75) 2.8deg 3.4deg);
  opacity: 0.95;
}
.combo-lightning .strip {
  box-shadow: 0 0 60px rgba(0, 229, 255, 0.45), 0 0 20px rgba(255, 255, 255, 0.5);
}
.combo-lightning .edge {
  box-shadow: 0 0 20px rgba(0, 229, 255, 0.9);
}
.combo-lightning .spark {
  background: #00e5ff;
  box-shadow: 0 0 10px #00e5ff, 0 0 18px #fff;
}
.combo-legendary .lines {
  background: repeating-conic-gradient(from 0deg, rgba(255, 0, 128, .6) 0 1.8deg, rgba(255, 215, 0, .7) 1.8deg 3.6deg, rgba(0, 229, 255, .6) 3.6deg 5.4deg, transparent 5.4deg 7deg);
  opacity: 1;
}
.combo-legendary .strip {
  box-shadow: 0 0 75px rgba(255, 215, 0, 0.5), 0 0 35px rgba(255, 0, 128, 0.4);
}
.combo-legendary .edge {
  background: linear-gradient(90deg, #ff007f, #ffd700, #00e5ff, #ff007f);
  box-shadow: 0 0 24px rgba(255, 215, 0, 0.9);
}
.combo-legendary .spark {
  background: #ffd700;
  box-shadow: 0 0 12px #ff007f, 0 0 20px #00e5ff;
}

/* Reduced motion & Safe mode */
.reduced .band .strip,
.reduced .edge,
.reduced .stripe,
.reduced .strip-shadow,
.reduced .art,
.reduced .text,
.safe-mode .band .strip,
.safe-mode .edge,
.safe-mode .stripe,
.safe-mode .strip-shadow,
.safe-mode .art,
.safe-mode .text {
  animation: fadeStrip var(--dur) ease both !important;
}
.reduced .lines,
.reduced .flash,
.reduced .sparks,
.reduced .stage::after,
.safe-mode .lines,
.safe-mode .flash,
.safe-mode .sparks,
.safe-mode .stage::after {
  display: none !important;
}
.safe-mode .stage {
  animation: none !important;
}

/* Keyframes */
@keyframes sweep {
  0% { transform: translateX(-125%); animation-timing-function: cubic-bezier(0.12, 0.95, 0.2, 1); }
  13% { transform: translateX(2.5%); }
  18% { transform: translateX(0); }
  82% { transform: translateX(0); animation-timing-function: cubic-bezier(0.7, 0, 0.85, 0.25); }
  100% { transform: translateX(125%); }
}
@keyframes sweepSlam {
  0% { transform: translateX(-125%) translateY(-50px); animation-timing-function: cubic-bezier(0.12, 0.95, 0.2, 1); }
  13% { transform: translateX(0) translateY(10px); }
  18%, 82% { transform: translateX(0) translateY(0); }
  82% { animation-timing-function: cubic-bezier(0.7, 0, 0.85, 0.25); }
  100% { transform: translateX(125%); }
}
@keyframes pop {
  0%, 10% { transform: scale(2.6); opacity: 0; }
  16% { transform: scale(0.94); opacity: 1; }
  22%, 82% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.08); opacity: 0; }
}
@keyframes popHard {
  0%, 10% { transform: scale(3.0); opacity: 0; }
  16% { transform: scale(1.12); opacity: 1; filter: drop-shadow(0 0 25px var(--accent)); }
  24%, 80% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.1); opacity: 0; }
}
@keyframes artSlide {
  0% { transform: translateY(80px) scale(0.65); opacity: 0; }
  16% { transform: translateY(-8px) scale(1.05); opacity: 1; }
  24%, 82% { transform: translateY(0) scale(1); opacity: 1; }
  100% { transform: translateY(-40px) scale(0.85); opacity: 0; }
}
@keyframes sparkFly {
  0% { opacity: 0; transform: translate(0, 0) scale(0.6); }
  15% { opacity: 1; transform: translate(calc(var(--dx) * 0.4), calc(var(--dy) * 0.4)) scale(1.3); }
  70% { opacity: 0.85; transform: translate(var(--dx), var(--dy)) scale(0.8); }
  100% { opacity: 0; transform: translate(calc(var(--dx) * 1.3), calc(var(--dy) * 1.3)) scale(0); }
}
@keyframes timePulse {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.2) drop-shadow(0 0 16px rgba(255, 190, 0, 0.5)); }
}
@keyframes glitchText {
  0%, 88%, 100% { transform: scale(1) translate(0); text-shadow: 4px 4px 0 var(--accent); }
  90% { transform: scale(1.02) translate(-4px, 2px); text-shadow: -4px 0 #00ffff, 4px 0 #ff0055; }
  93% { transform: scale(0.98) translate(3px, -2px); text-shadow: 3px -1px #00ffff, -3px 1px #ff0055; }
}
@keyframes fade { 0% { opacity: 0; } 12%, 80% { opacity: 1; } 100% { opacity: 0; } }
@keyframes lines { 0% { opacity: 0; transform: rotate(0) scale(.8); } 14%, 80% { opacity: 1; } 100% { opacity: 0; transform: rotate(14deg) scale(1.15); } }
@keyframes softPulse { 0% { opacity: 0; } 35% { opacity: 0.35; } 100% { opacity: 0; } }
@keyframes banner { 0% { opacity: 0; transform: skewX(-12deg) translateX(-60px); } 12%, 85% { opacity: 1; transform: skewX(-12deg); } 100% { opacity: 0; transform: skewX(-12deg) translateX(60px); } }
@keyframes fadeStrip { 0%, 100% { opacity: 0; } 15%, 85% { opacity: 1; } }
@keyframes shake1 { 0%,100% { transform: translate(0,0); } 25% { transform: translate(-4px,3px); } 50% { transform: translate(4px,-3px); } 75% { transform: translate(-3px,-2px); } }
@keyframes shake2 { 0%,100% { transform: translate(0,0); } 20% { transform: translate(-9px,6px); } 40% { transform: translate(8px,-7px); } 60% { transform: translate(-7px,-5px); } 80% { transform: translate(6px,7px); } }
`,te=null,he=0;function ft(){he++,me(),te?.(),te=null}function mt(e={}){if(e.safeMode||e.reducedMotion)return!0;if(typeof window<"u"&&typeof window.matchMedia=="function")try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}return!1}function ht(e,t={},r=[]){let n=[];e==="accepted"?(n.push(t.verdictLabel||"Accepted"),t.runtimePercentile!=null&&n.push(`Beats ${t.runtimePercentile} percent.`)):n.push(t.verdictLabel||"Submission failed.");for(let i of r)if(i.type==="combo"&&i.label){let o=i.label.replace(/^COMBO\s*x?/i,"Combo times ");n.push(`${o}.`)}else i.type==="levelUp"&&i.level!=null?n.push(`Level up to level ${i.level}.`):i.type==="rankUp"&&i.rank?n.push(`Rank up to ${i.rank}.`):i.type==="achievement"&&i.name?n.push(`Achievement unlocked: ${i.name}.`):i.type==="streakBroken"&&i.previous!=null?n.push(`Streak of ${i.previous} broken.`):i.type==="mercy"&&i.line&&n.push(`${i.line}.`);return n.join(" ").replace(/\s+/g," ").trim()}function gt(e){switch(e.type){case"combo":return e.label;case"xp":return`+${e.amount} XP`;case"levelUp":return`LEVEL ${e.level}`;case"rankUp":return`RANK UP: ${e.rank.toUpperCase()}`;case"achievement":return`ACHIEVEMENT: ${e.name}`;case"streakBroken":return`STREAK LOST (${e.previous})`;case"mercy":return e.line.toUpperCase();default:return null}}async function Fe(e,t,r={},{settings:n={},effects:i=[]}={}){ft();let o=he,a=mt(n),d=Ne[r.difficulty]||Ne.Medium,s=Math.round(d.dur*(n.durationScale||1)*(a?.5:1)),c=e==="accepted"?Le(t.strip,i,r):{strip:t.strip,celebrationClass:"",dominantType:null},l=c.strip,p=typeof document<"u"?document.activeElement:null,f=document.createElement("div");f.setAttribute("data-leetcode-effects","");let D=f.attachShadow({mode:"closed"}),T=document.createElement("style");T.textContent=pt;let O=ht(e,r,i),A=document.createElement("div");A.className="sr-only",A.setAttribute("role","status"),A.setAttribute("aria-live","polite"),A.setAttribute("aria-atomic","true"),A.textContent=O,f.setAttribute("aria-label",O);let y=document.createElement("div");y.className=`root${a?" reduced safe-mode":""}`,!a&&r.difficulty==="Hard"&&y.classList.add("is-hard"),y.style.setProperty("--dur",`${s}ms`),y.style.setProperty("--font",N[l.text.font]||N.impact),y.style.setProperty("--bg",Ee(l.background)),y.style.setProperty("--fg",L(l.text.color,"#fff")),y.style.setProperty("--accent",L(l.accentColor,"#fff")),y.style.setProperty("--tint",L(t.overlay?.tint,"rgba(0,0,0,.35)"));let v=document.createElement("div");v.className="stage",!a&&d.shake&&v.classList.add(`shake-${d.shake}`),r.verdict&&v.classList.add(`verdict-${r.verdict}`),c.celebrationClass&&c.celebrationClass.split(" ").filter(Boolean).forEach(b=>v.classList.add(b));let m=(b,k,h="div")=>{let x=document.createElement(h);return x.className=b,k?.appendChild(x),x};if(m("tint",v),!a&&l.speedLines!==!1&&m("lines",v),!a&&d.flash&&m("flash",v),!a&&e==="accepted"){let b=m("sparks",v),k=18;for(let h=0;h<k;h++){let x=m("spark",b),g=h/k*Math.PI*2+(h%2===0?.2:-.2),B=70+h*17%110,ne=Math.round(Math.cos(g)*B),re=Math.round(Math.sin(g)*B),Ge=30+h%5*10,Xe=45+h%3*5;x.style.setProperty("--x",`${Ge}%`),x.style.setProperty("--y",`${Xe}%`),x.style.setProperty("--dx",`${ne}px`),x.style.setProperty("--dy",`${re}px`),x.style.setProperty("--size",`${4+h%4*1.5}px`),x.style.setProperty("--delay",`${.14+h%6*.025}s`)}}let C=m("band",v);m("strip-shadow",C),m("stripe top",C),m("edge top",C);let S=m("strip",C);m("halftone",S);let F=m("watermark",S);F.textContent=V(l.text.main,r)||r.verdictLabel||"ACCEPTED",m("edge bottom",C),m("stripe bottom",C);let $=await G(l.image?.src);if(o!==he)return;if($){let b=m(`art ${l.image.position==="left"?"left":"right"}`,S,"img");b.src=$,b.alt=""}let E=m("text",S),R=/\{runtimePercentile\}/.test(l.text.sub||"")&&r.runtimePercentile==null,q=m("main",E);q.textContent=V(l.text.main,r);let _=R?l.text.subFallback||r.verdictLabel:l.text.sub;if(_&&(m("sub",E).textContent=V(_,r)),typeof window<"u"&&E.scrollHeight>175){let b=parseFloat(window.getComputedStyle(q).fontSize)||60;for(;E.scrollHeight>175&&b>22;)b-=4,q.style.fontSize=`${b}px`}if(n.showBanners!==!1){let b=m("banners",v);i.map(gt).filter(Boolean).slice(0,5).forEach((k,h)=>{let x=m("banner",b);x.style.setProperty("--i",h),m("",x,"span").textContent=k})}return y.appendChild(v),D.append(T,A,y),document.documentElement.appendChild(f),new Promise(b=>{let k=()=>{if(clearTimeout(x),window.removeEventListener("keydown",h,!0),me(),f.remove(),te=null,p&&typeof p.focus=="function"&&typeof document<"u"&&document.contains(p)&&document.activeElement!==p)try{p.focus()}catch{}b()},h=g=>{g.key==="Escape"&&(g.preventDefault(),g.stopPropagation(),k())},x=setTimeout(k,s+150);y.addEventListener("click",k),window.addEventListener("keydown",h,!0),te=k})}function bt(e){switch(String(e||"").toLowerCase()){case"easy":return{color:"#00b8a3",bg:"rgba(0, 184, 163, 0.16)",border:"#00b8a3"};case"hard":return{color:"#ff375f",bg:"rgba(255, 55, 95, 0.16)",border:"#ff375f"};case"medium":default:return{color:"#ffc01e",bg:"rgba(255, 192, 30, 0.16)",border:"#ffc01e"}}}function yt(e){let t=String(e||"").length;return t<=8?64:t<=14?52:t<=22?40:32}function xt(e){let t=String(e||"").trim();if(!t)return{lines:["LeetCode Problem"],fontSize:40,lineHeight:48};if(t.length<=26)return{lines:[t],fontSize:40,lineHeight:48};let r=t.split(/\s+/);if(r.length>1){let d=Math.ceil(t.length/2),s="",c="";for(let f of r)!s||(s+" "+f).length<=d+4?s=s?`${s} ${f}`:f:c=c?`${c} ${f}`:f;let l=t.length>55?26:t.length>40?30:34,p=l+8;return{lines:[s,c].filter(Boolean),fontSize:l,lineHeight:p}}let n=Math.ceil(t.length/2),i=t.slice(0,n),o=t.slice(n,t.length>55?n+28:t.length),a=t.length>50?26:32;return{lines:[i,o+(t.length>55?"\u2026":"")],fontSize:a,lineHeight:a+8}}function _e(e={}){let t=e.width||1200,r=e.height||630,n=e.view||{},i=e.settings||{},o=e.theme||{},a=o.accepted?.strip||o.strip||{background:{type:"solid",value:"#14141a"},accentColor:"#1f4bff",text:{font:"impact",color:"#ffffff",main:"ACCEPTED",sub:"{runtime} \xB7 Beats {runtimePercentile}%"}},d=!!i.hideProblemName,s=d?"LeetCode Problem":n.problem||"LeetCode Problem",c=xt(s,780),l=n.difficulty||"Medium",p=bt(l),f=a.text?.main||"ACCEPTED",D=V(f,n)||"ACCEPTED",T=a.text?.font||"impact",O=yt(D),A=/\{runtimePercentile\}/.test(a.text?.sub||"")&&n.runtimePercentile==null?a.text?.subFallback||n.verdictLabel||"ACCEPTED":a.text?.sub||"ACCEPTED",y=V(A,n),v=n.runtime||"\u2014",m=n.runtimePercentile!=null?`Beats ${n.runtimePercentile}%`:"Runtime",C=n.memoryPercentile!=null?`Beats ${n.memoryPercentile}%`:"Optimal",S=n.streak!=null?Number(n.streak):0,F=`\u{1F525} ${S}`,$=S>=5?"On Fire!":"Win Streak",E=Number(n.level)||1,R=n.rank||z(E).name,q=`Lv ${E}`,_=[{label:"RUNTIME",value:v,sub:m},{label:"MEMORY",value:C,sub:"Percentile"},{label:"STREAK",value:F,sub:$},{label:"RANK",value:q,sub:R}],b=60,k=245,h=82,x=33,g=495,B=_.map((ne,re)=>({...ne,x:b+re*(k+x),y:g,width:k,height:h}));return{width:t,height:r,themeId:o.id||"custom",header:{branding:"LEETCODE EFFECTS",problem:{raw:s,hidden:d,lines:c.lines,fontSize:c.fontSize,lineHeight:c.lineHeight,x:60,y:80,maxWidth:780},difficulty:{label:l.toUpperCase(),...p,x:1010,y:62,width:130,height:38}},strip:{cx:t/2,cy:280,width:1500,height:135,angleDeg:-10,background:a.background||{type:"solid",value:"#14141a"},accentColor:L(a.accentColor,"#1f4bff"),textColor:L(a.text?.color,"#ffffff"),fontKey:T,fontStack:N[T]||N.impact,mainText:D,mainFontSize:O,subText:y,subFontSize:19,image:a.image||null,watermarkText:D},stats:B,footer:{note:"VERIFIED VERDICT \xB7 NO PERSONAL DATA OR CODE"}}}function ze(e,t,r=null){if(!t){if(typeof document>"u")return null;t=document.createElement("canvas")}t.width=e.width,t.height=e.height;let n=t.getContext("2d");if(!n)return t;n.fillStyle="#0f1015",n.fillRect(0,0,e.width,e.height);let i=n.createLinearGradient(0,0,e.width,e.height);i.addColorStop(0,"#151722"),i.addColorStop(1,"#090a0e"),n.fillStyle=i,n.fillRect(0,0,e.width,e.height),n.fillStyle="rgba(255, 255, 255, 0.035)";for(let s=12;s<e.width;s+=24)for(let c=12;c<e.height;c+=24)n.beginPath(),n.arc(s,c,1.5,0,Math.PI*2),n.fill();n.font="800 12px system-ui, -apple-system, sans-serif",n.fillStyle="#6f8dff",n.textAlign="left",n.textBaseline="top",n.fillText("\u26A1 LEETCODE EFFECTS \xB7 VICTORY CARD",e.header.problem.x,40),n.font=`900 ${e.header.problem.fontSize}px ${N.clean}`,n.fillStyle="#ffffff";let o=e.header.problem.y;for(let s of e.header.problem.lines)n.fillText(s,e.header.problem.x,o),o+=e.header.problem.lineHeight;let a=e.header.difficulty;n.save(),n.fillStyle=a.bg,n.strokeStyle=a.border,n.lineWidth=2,n.beginPath(),n.roundRect?n.roundRect(a.x,a.y,a.width,a.height,6):n.rect(a.x,a.y,a.width,a.height),n.fill(),n.stroke(),n.font="800 14px monospace",n.fillStyle=a.color,n.textAlign="center",n.textBaseline="middle",n.fillText(a.label,a.x+a.width/2,a.y+a.height/2),n.restore(),n.save(),n.translate(e.strip.cx,e.strip.cy),n.rotate(e.strip.angleDeg*Math.PI/180),n.fillStyle="rgba(0, 0, 0, 0.55)",n.fillRect(-e.strip.width/2,-e.strip.height/2+18,e.strip.width,e.strip.height),n.fillStyle=e.strip.accentColor,n.globalAlpha=.45,n.fillRect(-e.strip.width/2,-e.strip.height/2-14,e.strip.width,3),n.fillRect(-e.strip.width/2,e.strip.height/2+11,e.strip.width,3),n.globalAlpha=1,n.fillRect(-e.strip.width/2,-e.strip.height/2-8,e.strip.width,8),n.fillRect(-e.strip.width/2,e.strip.height/2,e.strip.width,8);let d=e.strip.background;if(d&&d.type==="gradient"&&Array.isArray(d.stops)&&d.stops.length>=2){let c=((Number.isFinite(d.angle)?d.angle:90)-90)*Math.PI/180,l=e.strip.width/2,p=-Math.cos(c)*l,f=-Math.sin(c)*(e.strip.height/2),D=Math.cos(c)*l,T=Math.sin(c)*(e.strip.height/2),O=n.createLinearGradient(p,f,D,T);d.stops.forEach((A,y)=>O.addColorStop(y/(d.stops.length-1),L(A,"#333"))),n.fillStyle=O}else n.fillStyle=L(d?.value||"#14141a");n.fillRect(-e.strip.width/2,-e.strip.height/2,e.strip.width,e.strip.height),n.fillStyle="rgba(255, 255, 255, 0.08)";for(let s=-e.strip.width/2;s<e.strip.width/2;s+=18)for(let c=-e.strip.height/2;c<e.strip.height/2;c+=18)n.beginPath(),n.arc(s,c,1.2,0,Math.PI*2),n.fill();n.strokeStyle="rgba(255, 255, 255, 0.12)",n.lineWidth=1.5;for(let s=-6;s<=6;s++){let c=s*90;n.beginPath(),n.moveTo(c-40,-e.strip.height/2),n.lineTo(c+40,e.strip.height/2),n.stroke()}if(n.font=`italic 900 ${e.strip.mainFontSize*1.5}px ${e.strip.fontStack}`,n.fillStyle="rgba(255, 255, 255, 0.06)",n.textAlign="center",n.textBaseline="middle",n.fillText(e.strip.watermarkText,0,-4),r)try{let c=e.strip.image?.position==="left"?-380:260;n.drawImage(r,c,-120/2,120,120)}catch{}n.font=`italic 900 ${e.strip.mainFontSize}px ${e.strip.fontStack}`,n.fillStyle=e.strip.textColor,n.textAlign="center",n.textBaseline="middle",n.fillText(e.strip.mainText,0,-10),n.font=`700 ${e.strip.subFontSize}px ${N.mono}`,n.fillStyle=e.strip.accentColor,n.fillText(e.strip.subText,0,36),n.restore();for(let s of e.stats)n.save(),n.fillStyle="#181a24",n.strokeStyle="#282b3c",n.lineWidth=2,n.beginPath(),n.roundRect?n.roundRect(s.x,s.y,s.width,s.height,4):n.rect(s.x,s.y,s.width,s.height),n.fill(),n.stroke(),n.font="800 11px system-ui, sans-serif",n.fillStyle="#83879a",n.textAlign="left",n.textBaseline="top",n.fillText(s.label,s.x+14,s.y+12),n.font="900 22px monospace",n.fillStyle="#f1efe8",n.fillText(s.value,s.x+14,s.y+28),n.font="700 11px system-ui, sans-serif",n.fillStyle="#6f8dff",n.fillText(s.sub,s.x+14,s.y+56),n.restore();return n.font="600 11px system-ui, -apple-system, sans-serif",n.fillStyle="#55586b",n.textAlign="center",n.textBaseline="bottom",n.fillText(e.footer.note,e.width/2,612),t}function Ue(e){return new Promise(t=>{if(!e||typeof e.toBlob!="function"){t(null);return}e.toBlob(r=>t(r),"image/png")})}function ge(e,t="leetcode-effects-win.png"){if(typeof window>"u"||!e)return;let r=URL.createObjectURL(e),n=document.createElement("a");n.href=r,n.download=t,document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(r),1500)}async function Ve(e,t="leetcode-effects-win.png"){if(typeof navigator<"u"&&navigator.clipboard?.write&&typeof ClipboardItem<"u")try{let r=new ClipboardItem({"image/png":e});return await navigator.clipboard.write([r]),{success:!0,method:"clipboard"}}catch(r){console.warn("[LeetCode Effects] Clipboard write failed, falling back to download:",r)}return ge(e,t),{success:!0,method:"download"}}async function kt(e){if(!e||typeof Image>"u")return null;let t=await G(e);return t?new Promise(r=>{let n=new Image;n.crossOrigin="anonymous",n.onload=()=>r(n),n.onerror=()=>r(null),n.src=t}):null}async function He(e={}){let{theme:t={},view:r={},settings:n={},container:i=document.body,onClose:o=()=>{}}=e,a={...n},d=await kt(t.accepted?.strip?.image?.src||t.strip?.image?.src),s=document.createElement("div");s.className="share-modal-overlay",s.style.cssText=`
    position: fixed; inset: 0; z-index: 2147483647;
    background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    padding: 16px; box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif;
  `;let c=document.createElement("div");c.className="share-modal-dialog",c.style.cssText=`
    background: #15161c; color: #f1efe8;
    border: 3px solid #f1efe8; box-shadow: 8px 8px 0 #000;
    width: 100%; max-width: 680px; max-height: 90vh;
    display: flex; flex-direction: column; overflow: hidden;
    border-radius: 4px; box-sizing: border-box;
  `;let l=document.createElement("div");l.style.cssText=`
    display: flex; justify-content: space-between; align-items: center;
    padding: 12px 18px; border-bottom: 2px solid #282a36; background: #1c1d26;
  `;let p=document.createElement("div"),f=document.createElement("h3");f.textContent="Share Victory Card",f.style.cssText="margin:0;font-size:18px;font-weight:900;letter-spacing:.02em;text-transform:uppercase;";let D=document.createElement("p");D.textContent="1200x630 PNG \xB7 No usernames or personal code",D.style.cssText="margin:2px 0 0;font-size:11px;color:#8f92a3;",p.append(f,D);let T=document.createElement("button");T.type="button",T.textContent="\u2715",T.setAttribute("aria-label","Close dialog"),T.style.cssText=`
    background: none; border: none; color: #f1efe8; font-size: 20px;
    font-weight: bold; cursor: pointer; padding: 4px 8px; line-height: 1;
  `,l.append(p,T);let O=document.createElement("div");O.style.cssText="padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;";let A=document.createElement("label");A.style.cssText=`
    display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700;
    cursor: pointer; user-select: none;
  `;let y=document.createElement("input");y.type="checkbox",y.checked=!!a.hideProblemName;let v=document.createElement("span");v.textContent="\u{1F512} Hide problem name (Privacy Mode)",A.append(y,v);let m=document.createElement("div");m.style.cssText=`
    background: #090a0f; border: 2px solid #282a36; border-radius: 4px;
    display: flex; justify-content: center; align-items: center; overflow: hidden;
    box-shadow: inset 0 2px 8px rgba(0,0,0,0.6);
  `;let C=document.createElement("img");C.alt="Share card preview",C.style.cssText="width: 100%; height: auto; display: block; border-radius: 2px;",m.appendChild(C);let S=document.createElement("div");S.style.cssText=`
    display: none; padding: 8px 12px; font-size: 12px; font-weight: 700;
    border-radius: 3px; text-align: center;
  `,O.append(A,m,S);let F=document.createElement("div");F.style.cssText=`
    display: flex; justify-content: flex-end; align-items: center; gap: 10px;
    padding: 12px 18px; border-top: 2px solid #282a36; background: #1c1d26;
  `;let $=document.createElement("button");$.type="button",$.textContent="\u{1F4CB} Copy Image",$.style.cssText=`
    background: #1f4bff; color: #fff; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `;let E=document.createElement("button");E.type="button",E.textContent="\u2B07\uFE0F Download PNG",E.style.cssText=`
    background: #2a2d3d; color: #f1efe8; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `,F.append(E,$),c.append(l,O,F),s.appendChild(c),i.appendChild(s);let R=null,_=`leetcode-${r.slug||"problem"}-win.png`;async function b(){let g=_e({theme:t,view:r,settings:a}),B=document.createElement("canvas");ze(g,B,d),R=await Ue(B),R&&(C.src=URL.createObjectURL(R))}await b();function k(g,B=!1){S.style.display="block",S.textContent=g,S.style.background=B?"#ff375f":"#00b8a3",S.style.color="#fff",setTimeout(()=>{S.style.display="none"},4e3)}y.addEventListener("change",async g=>{a.hideProblemName=g.target.checked;try{await W({hideProblemName:g.target.checked})}catch{}await b()}),$.addEventListener("click",async()=>{if(!R)return;$.disabled=!0;let g=await Ve(R,_);$.disabled=!1,g.method==="clipboard"?k("\u2705 Copied image to clipboard!"):k("\u2B07\uFE0F Saved PNG to downloads (clipboard unavailable)")}),E.addEventListener("click",()=>{R&&(ge(R,_),k("\u2B07\uFE0F Downloaded PNG!"))});function h(){window.removeEventListener("keydown",x),s.remove(),o()}function x(g){g.key==="Escape"&&(g.stopPropagation(),h())}return T.addEventListener("click",h),s.addEventListener("click",g=>{g.target===s&&h()}),window.addEventListener("keydown",x),{close:h}}var w=e=>document.getElementById(e),I=null,P=null,H=[],wt={problem:"Two Sum",difficulty:"Easy",verdict:"accepted",verdictLabel:"ACCEPTED",runtime:"2 ms",runtimePercentile:98.4,memoryPercentile:84.1,streak:3,level:1,attempt:1},vt=[{type:"xp",amount:16},{type:"combo",count:3,label:"COMBO x3"}];async function qe(){[I,P]=await Promise.all([ye(),le()]),H=await Ce(P,I);let e=be(I.xp),t=z(I.level);w("rank").textContent=t.name,w("level").textContent=`Lv ${I.level}`,w("fill").style.width=`${Math.min(100,Math.max(0,Math.round(e.ratio*100)))}%`,w("xp").textContent=`${e.current.toLocaleString()} / ${e.needed.toLocaleString()} XP to Level ${I.level+1}`;let r=w("emptyState");r&&(r.style.display=I.counters.totalSolved===0?"block":"none"),w("streak").textContent=I.streak,w("best").textContent=I.bestStreak,w("solved").textContent=I.counters.totalSolved,w("muted").checked=!!P.muted;let n=H.filter(i=>!i.locked);We(w("popupAcceptedTheme"),n,P.acceptedThemeId),We(w("popupRejectedTheme"),n,P.rejectedThemeId)}function We(e,t,r){if(e){e.replaceChildren();for(let n of t){let i=document.createElement("option");i.value=n.id,i.textContent=n.name,e.appendChild(i)}e.value=r}}(async()=>(await qe(),w("muted")?.addEventListener("change",async e=>{P=await W({muted:e.target.checked})}),w("popupAcceptedTheme")?.addEventListener("change",async e=>{P=await W({acceptedThemeId:e.target.value})}),w("popupRejectedTheme")?.addEventListener("change",async e=>{P=await W({rejectedThemeId:e.target.value})}),w("btnShareLastWin")?.addEventListener("click",async()=>{let e=await ke();if(!e){let r=w("popupNotice");r&&(r.textContent="\u{1F94B} No wins recorded yet! Solve a problem on LeetCode first.",r.style.display="block",setTimeout(()=>{r.style.display="none"},3500));return}let t=H.find(r=>r.id===e.themeId)||H.find(r=>r.id===P.acceptedThemeId)||H[0];He({theme:t,view:e,settings:P})}),w("btnPreview")?.addEventListener("click",async()=>{let e=H.find(t=>t.id===P.acceptedThemeId)||H[0];e?.accepted&&(je(e.accepted.sound,P),await Fe("accepted",e.accepted,{...wt,streak:I.streak,level:I.level},{settings:P,effects:vt}))}),w("settings")?.addEventListener("click",()=>{chrome.runtime.openOptionsPage()}),xe(()=>{qe()})))();})();
