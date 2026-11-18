(()=>{var ge={enabled:!0,muted:!1,volume:.8,reducedMotion:!1,durationScale:1,themeMode:"fixed",acceptedThemeId:"anime-studio",rejectedThemeId:"anime-studio",separateWinLossThemes:!1,verdictThemes:{},verdictSounds:{},voiceEnabled:!0,voiceMode:"random",voiceIds:["deep-commander"],voiceLayering:"both",voiceVolume:1,voiceLocalOnly:!1,personaTuning:{},voiceOverrides:{},customThemes:[],customPersonas:[],customSounds:[],hideProblemName:!1,screenShake:!0,safeMode:!1,calmAnimations:!1,hasSeenAccessibilityNotice:!1,hasSeenHowItWorks:!1},Re=e=>new Promise(t=>{if(typeof chrome>"u"||!chrome.storage?.local){t(void 0);return}chrome.storage.local.get(e,s=>t(s?s[e]:void 0))}),Ue=(e,t)=>new Promise(s=>{if(typeof chrome>"u"||!chrome.storage?.local){s();return}chrome.storage.local.set({[e]:t},s)});function ye(e){if(!e||typeof e!="object")return{...ge};let t={...ge,...e};if(e.calmAnimations!==void 0){let s=!!e.calmAnimations;t.calmAnimations=s,t.safeMode=s,t.reducedMotion=s,t.screenShake=!s}else if(e.safeMode!==void 0||e.reducedMotion!==void 0||e.screenShake!==void 0){let s=!!(e.safeMode||e.reducedMotion||e.screenShake===!1);t.calmAnimations=s,t.safeMode=s,t.reducedMotion=s,t.screenShake=!s}else t.calmAnimations=!1,t.safeMode=!1,t.reducedMotion=!1,t.screenShake=!0;return e.separateWinLossThemes!==void 0?t.separateWinLossThemes=!!e.separateWinLossThemes:t.separateWinLossThemes=!!(e.acceptedThemeId&&e.rejectedThemeId&&e.acceptedThemeId!==e.rejectedThemeId),e.voiceMode==="fixed"&&Array.isArray(e.voiceIds)&&e.voiceIds.length>1?(t.voiceIds=[e.voiceIds[0]],t.voiceMode="random"):Array.isArray(e.voiceIds)&&e.voiceIds.length>0?t.voiceIds=[...e.voiceIds]:t.voiceIds=["deep-commander"],t}async function X(){let e=await Re("settings");return ye(e)}async function se(e){let s={...await X(),...e};"calmAnimations"in e&&(s.safeMode=!!e.calmAnimations,s.reducedMotion=!!e.calmAnimations,s.screenShake=!e.calmAnimations);let n=ye(s);return await Ue("settings",n),n}function be(e){typeof chrome<"u"&&chrome.storage?.onChanged&&chrome.storage.onChanged.addListener((t,s)=>s==="local"&&e(t))}var xe=new Set(["impact","brush","serif","mono","clean"]),ve=["builtin:","tts:","assets/","idb:","data:image/"],Se=["builtin:","tts:","assets/","idb:","data:audio/"],qe=2*1024*1024,He=5*1024*1024,Xe=8*1024*1024;function P(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function z(e){if(typeof e!="string"||!e.trim()||e.length>60)return!1;let t=e.trim().toLowerCase();return t.includes("<")||t.includes(">")||t.includes("url")||t.includes("javascript")||t.includes("expression")||t.includes("(")&&!/^(rgb|rgba|hsl|hsla)\(/.test(t)?!1:typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("color",e):/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)||/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)?!0:new Set(["transparent","currentcolor","black","white","red","green","blue","yellow","orange","purple","gray","grey","cyan","magenta","silver","maroon","navy","teal","olive","lime","aqua","fuchsia","gold","indigo","pink","violet","crimson","coral","khaki","plum","salmon","tan","turquoise","lavender","beige","azure","ivory","wheat"]).has(t)}function ke(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let s=e.slice(t+1).replace(/\s/g,""),n=s.endsWith("==")?2:s.endsWith("=")?1:0;return Math.max(0,Math.floor(s.length*3/4)-n)}function we(e){if(typeof e!="string")return!0;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("file:")||t.startsWith("javascript:")||t.startsWith("blob:")}function ie(e){let t=[];if(!e||typeof e!="object"||Array.isArray(e))return{ok:!1,errors:["Theme is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>40?t.push("name must not exceed 40 characters"):P(e.name)&&t.push("name must not contain HTML markup or tags"),e.description!==void 0&&(typeof e.description!="string"||!e.description.trim()?t.push("description must be a non-empty string"):e.description.length>200?t.push("description must not exceed 200 characters"):P(e.description)&&t.push("description must not contain HTML markup or tags")),e.author!==void 0&&(typeof e.author!="string"||!e.author.trim()?t.push("author must be a non-empty string"):e.author.length>40?t.push("author must not exceed 40 characters"):P(e.author)&&t.push("author must not contain HTML markup or tags")),e.version!==void 0&&(typeof e.version!="string"||e.version.length>20)&&t.push("version must be a string up to 20 characters"),e.tags!==void 0)if(!Array.isArray(e.tags)||e.tags.some(n=>typeof n!="string"))t.push("tags must be an array of strings");else if(e.tags.length>20)t.push("tags must not contain more than 20 items");else for(let n of e.tags)!n.trim()||n.length>30?t.push("each tag must be 1 to 30 characters"):P(n)&&t.push("tags must not contain HTML markup or tags");let s=0;for(let n of["accepted","rejected"]){let r=e[n];if(!r||typeof r!="object"||Array.isArray(r)){t.push(`${n} section is missing or invalid`);continue}if(!r.strip||typeof r.strip!="object"||Array.isArray(r.strip)){t.push(`${n}.strip is required`);continue}if(!r.strip.text||typeof r.strip.text!="object"||Array.isArray(r.strip.text))t.push(`${n}.strip.text is required`);else{let i=r.strip.text;typeof i.main!="string"||!i.main.trim()?t.push(`${n}.strip.text.main is required`):i.main.length>60?t.push(`${n}.strip.text.main must not exceed 60 characters`):P(i.main)&&t.push(`${n}.strip.text.main must not contain HTML markup or tags`),i.sub!==void 0&&(typeof i.sub!="string"?t.push(`${n}.strip.text.sub must be a string`):i.sub.length>100?t.push(`${n}.strip.text.sub must not exceed 100 characters`):P(i.sub)&&t.push(`${n}.strip.text.sub must not contain HTML markup or tags`)),i.subFallback!==void 0&&(typeof i.subFallback!="string"?t.push(`${n}.strip.text.subFallback must be a string`):i.subFallback.length>60?t.push(`${n}.strip.text.subFallback must not exceed 60 characters`):P(i.subFallback)&&t.push(`${n}.strip.text.subFallback must not contain HTML markup or tags`)),i.font!==void 0&&!xe.has(i.font)&&t.push(`${n}.strip.text.font must be one of: ${[...xe].join(", ")}`),i.color!==void 0&&!z(i.color)&&t.push(`${n}.strip.text.color must be a valid, safe CSS color`)}if(r.strip.background!==void 0){let i=r.strip.background;if(!i||typeof i!="object"||Array.isArray(i))t.push(`${n}.strip.background must be an object`);else if(i.type==="gradient")if(i.angle!==void 0&&(typeof i.angle!="number"||i.angle<0||i.angle>360)&&t.push(`${n}.strip.background.angle must be between 0 and 360`),!Array.isArray(i.stops)||i.stops.length<2||i.stops.length>6)t.push(`${n}.strip.background.stops must be an array of 2 to 6 colors`);else for(let a of i.stops)z(a)||t.push(`${n}.strip.background stop '${a}' is not a valid CSS color`);else i.type==="solid"||i.value?(!i.value||!z(i.value))&&t.push(`${n}.strip.background.value must be a valid CSS color`):t.push(`${n}.strip.background.type must be 'solid' or 'gradient'`)}if(r.strip.accentColor!==void 0&&!z(r.strip.accentColor)&&t.push(`${n}.strip.accentColor must be a valid, safe CSS color`),r.strip.image!==void 0&&r.strip.image!==null){let i=r.strip.image;if(!i||typeof i!="object"||Array.isArray(i))t.push(`${n}.strip.image must be an object or null`);else if(i.position!==void 0&&i.position!=="left"&&i.position!=="right"&&t.push(`${n}.strip.image.position must be 'left' or 'right'`),typeof i.src!="string"||!i.src.trim())t.push(`${n}.strip.image.src is required`);else if(we(i.src))t.push(`${n}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!ve.some(a=>i.src.startsWith(a)))t.push(`${n}.strip.image.src prefix must be one of: ${ve.join(", ")}`);else if(i.src.startsWith("data:image/")){let a=ke(i.src);if(s+=a,a>qe&&t.push(`${n}.strip.image exceeds 2 MB limit (${Math.round(a/1024)} KB)`),i.src.startsWith("data:image/svg+xml"))try{let o=i.src.indexOf(","),u=atob(i.src.slice(o+1));/<script|onload|onerror|onclick|javascript:/i.test(u)&&t.push(`${n}.strip.image SVG contains executable scripts or event handlers`)}catch{t.push(`${n}.strip.image invalid base64 SVG data`)}}}if(r.overlay!==void 0&&(!r.overlay||typeof r.overlay!="object"||Array.isArray(r.overlay)?t.push(`${n}.overlay must be an object`):r.overlay.tint!==void 0&&!z(r.overlay.tint)&&t.push(`${n}.overlay.tint must be a valid CSS color`)),r.sound!==void 0){if(!r.sound||typeof r.sound!="object"||Array.isArray(r.sound))t.push(`${n}.sound must be an object`);else if(r.sound.volume!==void 0&&(typeof r.sound.volume!="number"||r.sound.volume<0||r.sound.volume>1)&&t.push(`${n}.sound.volume must be between 0 and 1`),r.sound.sources!==void 0)if(!Array.isArray(r.sound.sources))t.push(`${n}.sound.sources must be an array`);else if(r.sound.sources.length>10)t.push(`${n}.sound.sources cannot exceed 10 items`);else for(let i of r.sound.sources){let a=typeof i=="string"?i:i?.src;if(typeof a!="string"||!a.trim()){t.push(`${n}.sound.sources item requires a non-empty 'src'`);continue}if(we(a))t.push(`${n}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Se.some(o=>a.startsWith(o)))t.push(`${n}.sound.sources item prefix must be one of: ${Se.join(", ")}`);else if(a.startsWith("data:audio/")){let o=ke(a);s+=o,o>He&&t.push(`${n}.sound.sources audio exceeds 5 MB limit (${Math.round(o/1024)} KB)`)}i&&typeof i=="object"?(i.start!==void 0&&(typeof i.start!="number"||i.start<0)&&t.push(`${n}.sound.sources start must be a non-negative number`),i.end!==void 0&&(typeof i.end!="number"||i.start!==void 0&&i.end<=i.start)&&t.push(`${n}.sound.sources end must be greater than start`),i.volume!==void 0&&(typeof i.volume!="number"||i.volume<0||i.volume>1)&&t.push(`${n}.sound.sources volume must be between 0 and 1`)):typeof i!="string"&&t.push(`${n}.sound.sources items must be strings or source objects`)}}}return s>Xe&&t.push(`Total embedded media (${Math.round(s/(1024*1024))} MB) exceeds 8 MB cap`),{ok:t.length===0,errors:t}}var Y=null;async function Ye(){if(Y)return Y;let e=await(await fetch(chrome.runtime.getURL("themes/index.json"))).json();return Y=(await Promise.all(e.themes.map(async s=>(await fetch(chrome.runtime.getURL(`themes/presets/${s}.json`))).json()))).filter(s=>ie(s).ok),Y}async function re(e={}){let t=await Ye(),s=(e.customThemes||[]).filter(n=>ie(n).ok);return[...t,...s]}var Ge="leetcode-effects",oe="assets";function Ke(){return new Promise((e,t)=>{let s=indexedDB.open(Ge,1);s.onupgradeneeded=()=>s.result.createObjectStore(oe),s.onsuccess=()=>e(s.result),s.onerror=()=>t(s.error)})}var ae=new Map;async function W(e){if(!e||typeof e!="string")return null;if(ae.has(e))return ae.get(e);let t=null;try{if(e.startsWith("data:image/")||e.startsWith("data:audio/"))t=e;else if(e.startsWith("idb:")){let s=await Ke(),n=await new Promise(r=>{let i=s.transaction(oe).objectStore(oe).get(e.slice(4));i.onsuccess=()=>r(i.result),i.onerror=()=>r(null)});n&&(t=URL.createObjectURL(n))}else e.startsWith("assets/")&&(t=chrome.runtime.getURL(e))}catch{return null}return t&&ae.set(e,t),t}var ce={impact:"Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",brush:"'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",serif:"Georgia, 'Times New Roman', 'Noto Serif JP', serif",mono:"'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",clean:"system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif"};function _(e,t="#ffffff"){return typeof e!="string"||e.length>80?t:typeof CSS>"u"||CSS.supports("color",e)?e:t}function Te(e){if(!e)return"#222222";if(e.type==="gradient"){let t=(Array.isArray(e.stops)?e.stops:[]).slice(0,6).map(n=>_(n,"#444444"));for(;t.length<2;)t.push(t[0]||"#444444");return`linear-gradient(${Number.isFinite(e.angle)?e.angle:90}deg, ${t.join(", ")})`}return _(e.value,"#222222")}var Je=(e,t=60)=>String(e).slice(0,t);function G(e,t){return Je(String(e).replace(/\{(\w+)\}/g,(s,n)=>t[n]==null?"\u2014":String(t[n])))}var Ze=["samantha","victoria","karen","moira","tessa","fiona","kyoko","nanami","ayumi","haruka","sayaka","amelie","anna","milena","lekha","ava","allison","serena","susan","veena","heera","kalpana","yuna","sun-hi","zira","hazel","eva","katja","hortense","julie","hedda","elsa","helena","cosimo","chitra","libby","sonia","maisie","kate","stephanie","mia","alice","google uk english female","google us english","google \u65E5\u672C\u8A9E","google fran\xE7ais","google espa\xF1ol","google deutsch","google \u0939\u093F\u0928\u094D\u0926\u0940","google \uD55C\uAD6D\uC758","#female"],Qe=["daniel","alex","fred","otoya","ichiro","keita","sinji","thomas","tarik","yuri","rishi","tom","oliver","david","mark","george","richard","james","ravi","hemant","stefan","paul","valluvar","madhur","seung","google uk english male","#male"];function Le(e){let t=e.toLowerCase();return/\b(female|woman|girl)\b/.test(t)?!0:Ze.some(s=>t.includes(s))}function et(e){let t=e.toLowerCase();return Le(e)?!1:/\b(male|man|boy)\b/.test(t)?!0:Qe.some(s=>t.includes(s))}function Ae(e){return String(e||"").toLowerCase().replace(/_/g,"-")}function tt(e,t={}){let s=Ae(t.lang||"en-US"),n=s.split("-")[0],r=Ae(e.lang),i=r.split("-")[0],a=String(e.name||"").toLowerCase(),o=0;if(r===s)o+=15;else if(i===n)o+=10;else return-1;for(let l of t.hints||[]){let d=String(l||"").toLowerCase().trim();d&&a.includes(d)&&(o+=8)}let u=Le(a),f=et(a);return t.gender==="female"?u?o+=6:f&&(o-=6):t.gender==="male"&&(f?o+=6:u&&(o-=6)),(a.includes("natural")||a.includes("online (natural)"))&&(o+=4),s==="en-gb"&&t.gender==="female"&&(a.includes("uk")||a.includes("united kingdom")||a.includes("great britain")||a.includes("british"))&&(o+=3),e.localService&&(o+=2),o}function Me(e,t={}){if(!Array.isArray(e)||!e.length)return null;let s=null,n=-1;for(let r of e){if(!r||t.localOnly&&r.localService===!1)continue;let i=tt(r,t);i>n&&(s=r,n=i)}return s}function je(e,t=null,s=Math.random){if(!Array.isArray(e)||e.length===0)return null;if(e.length===1)return e[0];let n=u=>u&&typeof u=="object"?u.src:u,r=n(t),i=e.filter(u=>n(u)!==r),a=i.length>0?i:e,o=Math.floor(s()*a.length);return a[o]}var j=null,Pe=!1,N=new Set,E=new Set,Ee=null;function $e(e){Pe||(Pe=!0,console.debug("[LeetCode Effects] sound blocked or failed:",e))}function nt(){return!j&&typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)&&(j=new(window.AudioContext||window.webkitAudioContext)),j&&j.state==="suspended"&&j.resume().catch(e=>$e(e)),j}function c(e,t,{f:s,t:n=0,d:r=.2,type:i="sine",g:a=.5,slideTo:o=null}){let u=e.createOscillator(),f=e.createGain();u.type=i,u.frequency.setValueAtTime(s,e.currentTime+n),o&&u.frequency.exponentialRampToValueAtTime(Math.max(1,o),e.currentTime+n+r),f.gain.setValueAtTime(1e-4,e.currentTime+n),f.gain.exponentialRampToValueAtTime(a,e.currentTime+n+.015),f.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+n+r),u.connect(f).connect(t),u.start(e.currentTime+n),u.stop(e.currentTime+n+r+.05)}function S(e,t,{t:s=0,d:n=.2,g:r=.4,filterFreq:i=null,filterType:a="lowpass"}){let o=e.createBuffer(1,Math.floor(e.sampleRate*n),e.sampleRate),u=o.getChannelData(0);for(let d=0;d<u.length;d++)u[d]=(Math.random()*2-1)*(1-d/u.length);let f=e.createBufferSource(),l=e.createGain();if(f.buffer=o,l.gain.setValueAtTime(1e-4,e.currentTime+s),l.gain.exponentialRampToValueAtTime(r,e.currentTime+s+.01),l.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+s+n),i){let d=e.createBiquadFilter();d.type=a,d.frequency.setValueAtTime(i,e.currentTime+s),f.connect(d).connect(l).connect(t)}else f.connect(l).connect(t);f.start(e.currentTime+s)}var Ce={"victory-rise":(e,t)=>[523,659,784,1047].forEach((s,n)=>c(e,t,{f:s,t:n*.09,d:.35,type:"square",g:.22})),"victory-chime":(e,t)=>[880,1320,1760].forEach((s,n)=>c(e,t,{f:s,t:n*.12,d:.7,type:"sine",g:.3})),"ko-hit":(e,t)=>{S(e,t,{d:.25,g:.6}),c(e,t,{f:140,d:.5,type:"sawtooth",g:.6,slideTo:40}),c(e,t,{f:880,t:.18,d:.5,type:"triangle",g:.3})},"level-up":(e,t)=>[392,523,659,784,1047,1319].forEach((s,n)=>c(e,t,{f:s,t:n*.07,d:.25,type:"triangle",g:.3})),"defeat-down":(e,t)=>[392,349,311,262].forEach((s,n)=>c(e,t,{f:s,t:n*.18,d:.4,type:"sawtooth",g:.22})),"defeat-buzz":(e,t)=>{c(e,t,{f:110,d:.5,type:"square",g:.3}),c(e,t,{f:104,d:.5,type:"square",g:.3})},glitch:(e,t)=>{for(let s=0;s<6;s++)S(e,t,{t:s*.05,d:.04,g:.25}),c(e,t,{f:200+Math.random()*1200,t:s*.05,d:.04,type:"square",g:.15})},fanfare:(e,t)=>{[{f:261.6,t:0,d:.18,type:"triangle",g:.3},{f:329.6,t:.09,d:.18,type:"triangle",g:.3},{f:392,t:.18,d:.18,type:"triangle",g:.3},{f:523.3,t:.28,d:.55,type:"sawtooth",g:.35},{f:659.3,t:.32,d:.5,type:"sawtooth",g:.25},{f:1046.5,t:.36,d:.7,type:"sine",g:.3}].forEach(n=>c(e,t,n))},"power-up":(e,t)=>{c(e,t,{f:220,slideTo:1320,t:0,d:.45,type:"sawtooth",g:.3}),c(e,t,{f:440,slideTo:1760,t:.05,d:.45,type:"sine",g:.25});for(let s=0;s<5;s++)c(e,t,{f:880+s*220,t:.15+s*.05,d:.1,type:"triangle",g:.2})},"katana-slash":(e,t)=>{S(e,t,{t:0,d:.18,g:.7,filterFreq:1800,filterType:"highpass"}),c(e,t,{f:2800,slideTo:600,t:.02,d:.16,type:"sawtooth",g:.45}),c(e,t,{f:1400,t:.08,d:.3,type:"sine",g:.25})},"coin-cascade":(e,t)=>{[{f1:987,f2:1318,t:0},{f1:1108,f2:1480,t:.1},{f1:1244,f2:1661,t:.2},{f1:1318,f2:2093,t:.3}].forEach(({f1:n,f2:r,t:i})=>{c(e,t,{f:n,t:i,d:.12,type:"sine",g:.25}),c(e,t,{f:r,t:i+.04,d:.25,type:"square",g:.2})})},"boss-ko":(e,t)=>{S(e,t,{t:0,d:.4,g:.75}),c(e,t,{f:110,slideTo:28,t:0,d:.7,type:"sawtooth",g:.7}),c(e,t,{f:60,slideTo:22,t:.05,d:1,type:"sine",g:.8}),c(e,t,{f:1760,slideTo:220,t:.12,d:.6,type:"triangle",g:.25})},"airhorn-burst":(e,t)=>{[0,.14,.28].forEach(n=>{c(e,t,{f:466.16,t:n,d:.11,type:"sawtooth",g:.35}),c(e,t,{f:587.33,t:n,d:.11,type:"square",g:.25}),c(e,t,{f:698.46,t:n,d:.11,type:"sawtooth",g:.25}),c(e,t,{f:932.33,t:n,d:.11,type:"sine",g:.2})})},"dramatic-sting":(e,t)=>{c(e,t,{f:130.81,t:0,d:.7,type:"sawtooth",g:.4}),c(e,t,{f:155.56,t:0,d:.7,type:"sawtooth",g:.4}),c(e,t,{f:185,t:0,d:.7,type:"sawtooth",g:.4}),c(e,t,{f:65.41,slideTo:30,t:0,d:.8,type:"sine",g:.6}),S(e,t,{t:0,d:.2,g:.3})},"sad-trombone":(e,t)=>{[{f:293.66,slideTo:277.18,t:0,d:.28},{f:277.18,slideTo:261.63,t:.32,d:.28},{f:261.63,slideTo:246.94,t:.64,d:.32},{f:246.94,slideTo:185,t:1,d:.65}].forEach(n=>c(e,t,{...n,type:"sawtooth",g:.28}))},"record-scratch":(e,t)=>{S(e,t,{t:0,d:.08,g:.6,filterFreq:1200,filterType:"bandpass"}),c(e,t,{f:900,slideTo:180,t:.02,d:.12,type:"sawtooth",g:.4}),S(e,t,{t:.12,d:.14,g:.7,filterFreq:700,filterType:"lowpass"}),c(e,t,{f:550,slideTo:90,t:.14,d:.15,type:"square",g:.35})},heartbeat:(e,t)=>{c(e,t,{f:65,slideTo:40,t:0,d:.16,type:"sine",g:.7}),c(e,t,{f:52,slideTo:34,t:.22,d:.18,type:"sine",g:.6})},thunder:(e,t)=>{S(e,t,{t:0,d:.18,g:.85}),S(e,t,{t:.08,d:1.1,g:.6,filterFreq:320,filterType:"lowpass"}),c(e,t,{f:75,slideTo:25,t:.04,d:.9,type:"triangle",g:.5})},"laser-blast":(e,t)=>{c(e,t,{f:2400,slideTo:120,t:0,d:.22,type:"sawtooth",g:.4}),c(e,t,{f:1800,slideTo:90,t:.03,d:.2,type:"sine",g:.3})},"pixel-jump":(e,t)=>{c(e,t,{f:160,slideTo:640,t:0,d:.15,type:"square",g:.3})},"retro-game-over":(e,t)=>{[{f:523.25,t:0,d:.18},{f:392,t:.18,d:.18},{f:311.13,t:.36,d:.22},{f:261.63,t:.58,d:.45}].forEach(n=>c(e,t,{...n,type:"square",g:.25}))},"magic-sparkle":(e,t)=>{[1046.5,1318.5,1567.98,2093,2637].forEach((s,n)=>{c(e,t,{f:s,t:n*.07,d:.35,type:"sine",g:.25})})},"sub-drop":(e,t)=>{c(e,t,{f:130,slideTo:32,t:0,d:.85,type:"sine",g:.8})},"zen-gong":(e,t)=>{[185,370,555,925].forEach((s,n)=>{c(e,t,{f:s,t:0,d:1.4-n*.2,type:"sine",g:.35/(n+1)})}),S(e,t,{t:0,d:.08,g:.3,filterFreq:600,filterType:"lowpass"})},"speed-whoosh":(e,t)=>{S(e,t,{t:0,d:.28,g:.5,filterFreq:1400,filterType:"bandpass"}),c(e,t,{f:280,slideTo:720,t:0,d:.15,type:"sine",g:.2}),c(e,t,{f:720,slideTo:180,t:.15,d:.15,type:"sine",g:.15})},"buzzer-deny":(e,t)=>{c(e,t,{f:115,t:0,d:.38,type:"sawtooth",g:.35}),c(e,t,{f:122,t:0,d:.38,type:"sawtooth",g:.35})},"applause-burst":(e,t)=>{S(e,t,{t:0,d:.85,g:.45,filterFreq:2200,filterType:"bandpass"});for(let s=0;s<6;s++)c(e,t,{f:600+Math.random()*400,t:.1+s*.1,d:.08,type:"triangle",g:.15})},"combo-ping":(e,t)=>{c(e,t,{f:1760,slideTo:1700,t:0,d:.22,type:"sine",g:.35}),c(e,t,{f:3520,t:0,d:.08,type:"triangle",g:.15})},"cyber-glitch":(e,t)=>{for(let s=0;s<7;s++){let n=180+s*230%1600;c(e,t,{f:n,t:s*.04,d:.035,type:s%2===0?"square":"sawtooth",g:.2}),S(e,t,{t:s*.04,d:.03,g:.18})}}},Et=Object.keys(Ce);var K=null,J=null;function de(){K&&(clearInterval(K),K=null)}function ue(){if(de(),J=null,j&&j.state!=="closed"){let e=j.currentTime;for(let t of N)try{t.gain.cancelScheduledValues(e),t.gain.setValueAtTime(Math.max(1e-4,t.gain.value),e),t.gain.exponentialRampToValueAtTime(1e-4,e+.06),setTimeout(()=>{try{t.disconnect()}catch{}N.delete(t)},80)}catch{N.delete(t)}}for(let e of E)try{e.pause(),e.currentTime=0}catch{}if(E.clear(),typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}}async function _e(e,t={}){if(!e||t.muted||!e.sources?.length)return;let s=Math.min(1,Math.max(0,(t.volume??.8)*(e.volume??1)));if(s<=0)return;let n=je(e.sources,Ee);if(!n)return;Ee=n;let r=typeof n=="object"?n.src:n;if(!r)return;let i=typeof n=="object"&&Number.isFinite(n.volume)?n.volume:1,a=Math.min(1,Math.max(0,s*i)),o=typeof n=="object"&&Number.isFinite(n.start)?Math.max(0,n.start):0,u=typeof n=="object"&&Number.isFinite(n.end)?n.end:null;try{if(r.startsWith("builtin:")){let f=r.slice(8),l=Ce[f];if(!l)return;let d=nt();if(!d)return;let m=d.createGain();m.gain.setValueAtTime(a,d.currentTime),m.connect(d.destination),N.add(m),l(d,m),setTimeout(()=>{try{m.disconnect()}catch{}N.delete(m)},2500)}else if(r.startsWith("tts:"))await Z(r.slice(4),{},a);else{let f=await W(r);if(!f)return;let l=new Audio(f);l.volume=a,E.add(l),l.addEventListener("ended",()=>E.delete(l),{once:!0});let d=()=>{u!=null&&l.currentTime>=u&&(l.pause(),E.delete(l),l.removeEventListener("timeupdate",d))};if(o>0||u!=null){l.addEventListener("timeupdate",d);let m=async()=>{o>0&&(l.currentTime=o),await l.play()};l.readyState>=1?await m():l.addEventListener("loadedmetadata",m,{once:!0})}else await l.play()}}catch(f){$e(f)}}var le=null;function st(){if(!("speechSynthesis"in window))return Promise.resolve([]);let e=speechSynthesis.getVoices();return e.length?Promise.resolve(e):(le||=new Promise(t=>{let s=setTimeout(()=>{le=null,t(speechSynthesis.getVoices())},1500);speechSynthesis.addEventListener("voiceschanged",()=>{clearTimeout(s),t(speechSynthesis.getVoices())},{once:!0})}),le)}var D=(e,t,s)=>Math.min(s,Math.max(t,e));function it(e="",t=1){let s=String(e||"").trim().length,n=D(Number(t)||1,.5,2),r=s/(14*n)*2+2.5;return Math.min(20,Math.max(2.5,r))*1e3}async function Z(e,t={},s=.8){if(typeof window>"u"||!("speechSynthesis"in window))return;let n=String(e||"").slice(0,160).trim();if(!n)return;let r=await st(),i=Me(r,t),a=new SpeechSynthesisUtterance(n);i?(a.voice=i,a.lang=i.lang):t.lang&&(a.lang=t.lang),a.pitch=D(t.pitch??1,0,2),a.rate=D(t.rate??1,.5,2),a.volume=D(s,0,1),de();try{speechSynthesis.cancel()}catch{}return new Promise(o=>{let u=!1,f=null,l=null,d=()=>{u||(u=!0,de(),clearTimeout(f),clearTimeout(l),J===a&&(J=null),o())};a.onend=d,a.onerror=d;let m=it(n,a.rate);f=setTimeout(d,m),l=setTimeout(d,2e4),K=setInterval(()=>{typeof speechSynthesis<"u"&&speechSynthesis.speaking&&(speechSynthesis.pause(),speechSynthesis.resume())},5e3),J=a;try{speechSynthesis.speak(a)}catch{d()}})}var rt=new Map;async function Be(e,t={}){if(!e||t.muted)return;let s=D((t.volume??.8)*(t.voiceVolume??1),0,1),{persona:n,line:r}=e,i=t.personaTuning?.[n?.id]||{},a={...n?.tts||{},...r?.tts||{},pitch:i.pitch??r?.tts?.pitch??n?.tts?.pitch??1,rate:i.rate??r?.tts?.rate??n?.tts?.rate??1,localOnly:t.voiceLocalOnly};if(r?.src)try{let o=rt.get(r.src),u=o?o.src:await W(r.src);if(u)return new Promise(f=>{let l=!1,d=null,m=setTimeout(()=>T(),2e4),h=new Audio(u);h.volume=s,E.add(h);let T=()=>{l||(l=!0,clearTimeout(d),clearTimeout(m),E.delete(h),f())};h.addEventListener("ended",T,{once:!0}),h.addEventListener("error",()=>{T(),r.text&&Z(r.text,a,s)},{once:!0}),h.addEventListener("loadedmetadata",()=>{Number.isFinite(h.duration)&&h.duration>0&&(d=setTimeout(T,(h.duration+1.5)*1e3))},{once:!0}),h.play().catch(()=>{T(),r.text&&Z(r.text,a,s)})})}catch{}if(r?.text)return Z(r.text,a,s)}var at=`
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
.stage.shake { animation: energeticShake .55s cubic-bezier(0.36, 0.07, 0.19, 0.97) 0.12s both; }

.tint {
  position: absolute;
  inset: 0;
  background: var(--tint);
  opacity: 0;
}
.phase-enter .tint { animation: enterFade .55s ease forwards; }
.phase-hold .tint { opacity: 1; }
.phase-exit .tint { animation: exitFade .45s ease forwards; }

.lines {
  position: absolute;
  inset: -60%;
  opacity: 0;
  background: repeating-conic-gradient(from 0deg, transparent 0 3deg, rgba(255,255,255,.28) 3deg 3.7deg);
  -webkit-mask-image: radial-gradient(circle, transparent 14%, #000 62%);
          mask-image: radial-gradient(circle, transparent 14%, #000 62%);
}
.phase-enter .lines { animation: enterLines .55s linear forwards; }
.phase-hold .lines { opacity: 1; animation: linesRotate 12s linear infinite; }
.phase-exit .lines { animation: exitFade .45s ease forwards; }

.flash {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.1) 65%, transparent 100%);
  opacity: 0;
  pointer-events: none;
  z-index: 10;
}
.phase-enter .flash { animation: softPulse .55s ease-out 0.12s forwards; }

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
  transform: translateY(24px) translateX(-125%);
}
.edge {
  position: absolute;
  left: 0;
  width: 100%;
  height: 10px;
  background: var(--accent);
  transform: translateX(-125%);
}
.edge.top { top: -115px; }
.edge.bottom { top: 105px; }
.stripe {
  position: absolute;
  left: 0;
  width: 100%;
  height: 3px;
  background: var(--accent);
  opacity: 0.65;
  transform: translateX(-125%);
}
.stripe.top { top: -125px; }
.stripe.bottom { top: 120px; }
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
  transform: translateX(-125%);
  overflow: visible;
}

/* Phase animations for strip, edges, shadow */
.phase-enter .strip,
.phase-enter .strip-shadow,
.phase-enter .edge,
.phase-enter .stripe {
  animation: enterSweep .55s cubic-bezier(0.12, 0.95, 0.2, 1) forwards;
}
.phase-enter .edge.top { animation-delay: .02s; }
.phase-enter .edge.bottom { animation-delay: .04s; }
.phase-enter .stripe.top { animation-delay: .04s; }
.phase-enter .stripe.bottom { animation-delay: .06s; }

.phase-hold .strip,
.phase-hold .strip-shadow,
.phase-hold .edge,
.phase-hold .stripe {
  transform: translateX(0);
}
.phase-hold .strip-shadow {
  transform: translateY(24px) translateX(0);
}

.phase-exit .strip,
.phase-exit .strip-shadow,
.phase-exit .edge,
.phase-exit .stripe {
  animation: exitSweep .45s cubic-bezier(0.7, 0, 0.85, 0.25) forwards;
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
  opacity: 0;
}
.art.right { right: 12%; }
.art.left { left: 12%; }

.phase-enter .art { animation: enterArtSlide .55s cubic-bezier(0.08, 0.9, 0.15, 1) 0.06s forwards; }
.phase-hold .art { transform: translateY(0) scale(1); opacity: 1; }
.phase-exit .art { animation: exitArtSlide .45s ease forwards; }

.text {
  position: relative;
  z-index: 2;
  text-align: center;
  color: var(--fg);
  max-width: 82vw;
  max-height: 185px;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
}

.phase-enter .text { animation: enterPop .55s cubic-bezier(0.12, 0.95, 0.2, 1) forwards; }
.phase-hold .text { transform: scale(1); opacity: 1; }
.phase-exit .text { animation: exitPop .45s ease forwards; }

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
}
.phase-enter .spark {
  animation: sparkFly .55s cubic-bezier(0.12, 0.85, 0.25, 1) both;
  animation-delay: var(--delay, 0.14s);
}

/* Hard intensity / personality special compatibility hooks */
.is-hard .text { animation-name: enterPop; }

/* Verdict personalities */
.verdict-wrong_answer .tint {
  backdrop-filter: grayscale(0.85) contrast(1.15);
  background: rgba(12, 12, 18, 0.65);
}
.verdict-wrong_answer.phase-enter .strip {
  animation-name: sweepSlam;
}
.verdict-time_limit.phase-hold .strip {
  animation: timePulse 1.8s ease-in-out infinite;
}
.verdict-compile_error.phase-hold .text {
  animation: glitchText 1.6s ease-in-out infinite;
}
.verdict-runtime_error .stage::after {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(0deg, rgba(255, 20, 40, 0.08) 0px, rgba(255, 20, 40, 0.08) 2px, transparent 2px, transparent 4px);
  pointer-events: none;
  z-index: 5;
}

/* Reduced motion & Safe mode */
.reduced .phase-enter .strip,
.reduced .phase-enter .edge,
.reduced .phase-enter .stripe,
.reduced .phase-enter .strip-shadow,
.reduced .phase-enter .art,
.reduced .phase-enter .text,
.reduced .phase-enter .tint,
.safe-mode .phase-enter .strip,
.safe-mode .phase-enter .edge,
.safe-mode .phase-enter .stripe,
.safe-mode .phase-enter .strip-shadow,
.safe-mode .phase-enter .art,
.safe-mode .phase-enter .text,
.safe-mode .phase-enter .tint {
  animation: simpleFadeIn .3s ease forwards !important;
}
.reduced .phase-exit .strip,
.reduced .phase-exit .edge,
.reduced .phase-exit .stripe,
.reduced .phase-exit .strip-shadow,
.reduced .phase-exit .art,
.reduced .phase-exit .text,
.reduced .phase-exit .tint,
.safe-mode .phase-exit .strip,
.safe-mode .phase-exit .edge,
.safe-mode .phase-exit .stripe,
.safe-mode .phase-exit .strip-shadow,
.safe-mode .phase-exit .art,
.safe-mode .phase-exit .text,
.safe-mode .phase-exit .tint {
  animation: simpleFadeOut .3s ease forwards !important;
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
.safe-mode .stage,
.reduced .stage {
  animation: none !important;
}

/* Keyframes */
@keyframes energeticShake {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  10% { transform: translate(-14px, 8px) rotate(-0.8deg); }
  20% { transform: translate(12px, -10px) rotate(0.9deg); }
  30% { transform: translate(-11px, -7px) rotate(-0.6deg); }
  40% { transform: translate(10px, 9px) rotate(0.7deg); }
  50% { transform: translate(-8px, 6px) rotate(-0.4deg); }
  60% { transform: translate(7px, -5px) rotate(0.5deg); }
  70% { transform: translate(-5px, -4px) rotate(-0.3deg); }
  80% { transform: translate(4px, 3px) rotate(0.2deg); }
  90% { transform: translate(-2px, 1px) rotate(-0.1deg); }
}

@keyframes enterSweep {
  0% { transform: translateX(-125%); }
  70% { transform: translateX(2.5%); }
  100% { transform: translateX(0); }
}
@keyframes sweep {
  0% { transform: translateX(-125%); }
  70% { transform: translateX(2.5%); }
  100% { transform: translateX(0); }
}
@keyframes sweepSlam {
  0% { transform: translateX(-125%) translateY(-50px); }
  70% { transform: translateX(0) translateY(10px); }
  100% { transform: translateX(0) translateY(0); }
}
@keyframes exitSweep {
  0% { transform: translateX(0); }
  100% { transform: translateX(125%); }
}

@keyframes enterPop {
  0% { transform: scale(3.0); opacity: 0; }
  60% { transform: scale(1.12); opacity: 1; filter: drop-shadow(0 0 25px var(--accent)); }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes pop {
  0% { transform: scale(3.0); opacity: 0; }
  60% { transform: scale(1.12); opacity: 1; filter: drop-shadow(0 0 25px var(--accent)); }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes popHard {
  0% { transform: scale(3.0); opacity: 0; }
  60% { transform: scale(1.12); opacity: 1; filter: drop-shadow(0 0 25px var(--accent)); }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes exitPop {
  0% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.1); opacity: 0; }
}

@keyframes enterArtSlide {
  0% { transform: translateY(80px) scale(0.65); opacity: 0; }
  60% { transform: translateY(-8px) scale(1.05); opacity: 1; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes artSlide {
  0% { transform: translateY(80px) scale(0.65); opacity: 0; }
  60% { transform: translateY(-8px) scale(1.05); opacity: 1; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes exitArtSlide {
  0% { transform: translateY(0) scale(1); opacity: 1; }
  100% { transform: translateY(-40px) scale(0.85); opacity: 0; }
}

@keyframes enterFade {
  0% { opacity: 0; }
  100% { opacity: 1; }
}
@keyframes exitFade {
  0% { opacity: 1; }
  100% { opacity: 0; }
}
@keyframes enterLines {
  0% { opacity: 0; transform: rotate(0) scale(.8); }
  100% { opacity: 1; transform: rotate(14deg) scale(1.15); }
}
@keyframes linesRotate {
  0% { transform: rotate(14deg) scale(1.15); }
  100% { transform: rotate(374deg) scale(1.15); }
}
@keyframes softPulse {
  0% { opacity: 0; }
  35% { opacity: 0.4; }
  100% { opacity: 0; }
}
@keyframes sparkFly {
  0% { opacity: 0; transform: translate(0, 0) scale(0.6); }
  25% { opacity: 1; transform: translate(calc(var(--dx) * 0.4), calc(var(--dy) * 0.4)) scale(1.3); }
  75% { opacity: 0.85; transform: translate(var(--dx), var(--dy)) scale(0.8); }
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
@keyframes simpleFadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}
@keyframes simpleFadeOut {
  0% { opacity: 1; }
  100% { opacity: 0; }
}
`,R=null,V=0;function ot(){V++,ue(),R?.(),R=null}function ct(e={}){if(e.safeMode||e.reducedMotion)return!0;if(typeof window<"u"&&typeof window.matchMedia=="function")try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}return!1}function lt(e={},t=!1){return Math.round(1800*(e.durationScale||1)*(t?.6:1))}function dt(e,t={},s=[]){let n=[];e==="accepted"?(n.push(t.verdictLabel||"Accepted"),t.runtimePercentile!=null&&n.push(`Beats ${t.runtimePercentile} percent.`)):n.push(t.verdictLabel||"Submission failed.");for(let r of s)r.type==="mercy"&&r.line&&n.push(`${r.line}.`);return n.join(" ").replace(/\s+/g," ").trim()}async function Ie(e,t,s={},{settings:n={},effects:r=[],holdUntil:i=null}={}){ot();let a=V,o=ct(n),u=lt(n,o),f=o?300:550,l=o?300:450,d=t.strip,m=typeof document<"u"?document.activeElement:null,h=document.createElement("div");h.setAttribute("data-leetcode-effects","");let T=h.attachShadow({mode:"closed"}),B=document.createElement("style");B.textContent=at;let I=dt(e,s,r),A=document.createElement("div");A.className="sr-only",A.setAttribute("role","status"),A.setAttribute("aria-live","polite"),A.setAttribute("aria-atomic","true"),A.textContent=I,h.setAttribute("aria-label",I);let y=document.createElement("div");y.className=`root${o?" reduced safe-mode":""}`,y.style.setProperty("--font",ce[d.text.font]||ce.impact),y.style.setProperty("--bg",Te(d.background)),y.style.setProperty("--fg",_(d.text.color,"#fff")),y.style.setProperty("--accent",_(d.accentColor,"#fff")),y.style.setProperty("--tint",_(t.overlay?.tint,"rgba(0,0,0,.35)"));let v=document.createElement("div");v.className="stage",!o&&n.screenShake!==!1&&v.classList.add("shake"),s.verdict&&v.classList.add(`verdict-${s.verdict}`);let g=(k,L,b="div")=>{let x=document.createElement(b);return x.className=k,L?.appendChild(x),x};if(g("tint",v),!o&&d.speedLines!==!1&&g("lines",v),o||g("flash",v),!o&&e==="accepted"){let k=g("sparks",v),L=18;for(let b=0;b<L;b++){let x=g("spark",k),O=b/L*Math.PI*2+(b%2===0?.2:-.2),M=70+b*17%110,ne=Math.round(Math.cos(O)*M),F=Math.round(Math.sin(O)*M),De=30+b%5*10,Ve=45+b%3*5;x.style.setProperty("--x",`${De}%`),x.style.setProperty("--y",`${Ve}%`),x.style.setProperty("--dx",`${ne}px`),x.style.setProperty("--dy",`${F}px`),x.style.setProperty("--size",`${4+b%4*1.5}px`),x.style.setProperty("--delay",`${.14+b%6*.025}s`)}}let C=g("band",v);g("strip-shadow",C),g("stripe top",C),g("edge top",C);let q=g("strip",C);g("halftone",q);let We=g("watermark",q);We.textContent=G(d.text.main,s)||s.verdictLabel||"ACCEPTED",g("edge bottom",C),g("stripe bottom",C);let me=await W(d.image?.src);if(a!==V)return;if(me){let k=g(`art ${d.image.position==="left"?"left":"right"}`,q,"img");k.src=me,k.alt=""}let H=g("text",q),Ne=/\{runtimePercentile\}/.test(d.text.sub||"")&&s.runtimePercentile==null,te=g("main",H);te.textContent=G(d.text.main,s);let he=Ne?d.text.subFallback||s.verdictLabel:d.text.sub;if(he&&(g("sub",H).textContent=G(he,s)),typeof window<"u"&&H.scrollHeight>175){let k=parseFloat(window.getComputedStyle(te).fontSize)||60;for(;H.scrollHeight>175&&k>22;)k-=4,te.style.fontSize=`${k}px`}return y.appendChild(v),T.append(B,A,y),document.documentElement.appendChild(h),new Promise(k=>{let L=!1,b=null,x=()=>{if(!L){if(L=!0,clearTimeout(b),window.removeEventListener("keydown",O,!0),ue(),h.remove(),R===x&&(R=null),m&&typeof m.focus=="function"&&typeof document<"u"&&document.contains(m)&&document.activeElement!==m)try{m.focus()}catch{}k()}},O=M=>{M.key==="Escape"&&(M.preventDefault(),M.stopPropagation(),x())};y.addEventListener("click",x),window.addEventListener("keydown",O,!0),R=x,y.classList.add("phase-enter"),b=setTimeout(async()=>{if(L||a!==V)return;y.classList.remove("phase-enter"),y.classList.add("phase-hold");let M=new Promise(F=>{b=setTimeout(F,u)}),ne=new Promise(F=>setTimeout(F,2e4));i&&typeof i.then=="function"?await Promise.race([Promise.all([M,i.catch(()=>{})]),ne]):await M,!(L||a!==V)&&(y.classList.remove("phase-hold"),y.classList.add("phase-exit"),b=setTimeout(x,l))},f)})}var ut=["accepted","accepted_first_try","accepted_hard","combo_5","combo_10","combo_20","level_up","rank_up","rejected","rejected_time_limit","rejected_memory_limit","rejected_runtime_error","rejected_compile_error","rejected_wrong_answer","rejected_output_limit","mercy"],pt=["builtin:","assets/","idb:","data:audio/"];function Q(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function ft(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let s=e.slice(t+1).replace(/\s/g,""),n=s.endsWith("==")?2:s.endsWith("=")?1:0;return Math.max(0,Math.floor(s.length*3/4)-n)}function mt(e){if(typeof e!="string"||!e.trim())return!1;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("javascript:")||t.startsWith("file:")||t.startsWith("blob:")?!1:pt.some(s=>t.startsWith(s))}function pe(e){let t=[];if(!e||typeof e!="object")return{ok:!1,errors:["Persona is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>60?t.push("name cannot exceed 60 characters"):Q(e.name)&&t.push("name cannot contain HTML markup"),e.description&&Q(e.description)&&t.push("description cannot contain HTML markup"),e.direction&&Q(e.direction)&&t.push("direction cannot contain HTML markup"),typeof e.featured<"u"&&typeof e.featured!="boolean"&&t.push("featured must be a boolean"),(!e.tts||typeof e.tts.lang!="string"||!e.tts.lang.trim())&&t.push("tts.lang is required"),!e.lines||typeof e.lines!="object")t.push("lines is required");else{for(let n of["accepted","rejected"])(!Array.isArray(e.lines[n])||!e.lines[n].length)&&t.push(`lines.${n} needs at least one line`);let s=0;for(let[n,r]of Object.entries(e.lines)){if(!ut.includes(n)){t.push(`unknown category: ${n}`);continue}if(!Array.isArray(r)){t.push(`lines.${n} must be an array`);continue}for(let i=0;i<r.length;i++){let a=r[i];if(!a||typeof a.text!="string"&&typeof a.src!="string"){t.push(`lines.${n}[${i}]: each line needs text or src`);continue}if(typeof a.text=="string"&&(a.text.length>120&&t.push(`lines.${n}[${i}]: text exceeds 120 characters`),Q(a.text)&&t.push(`lines.${n}[${i}]: text contains HTML markup`)),typeof a.src=="string"){if(!mt(a.src))t.push(`lines.${n}[${i}]: src format not allowed (remote URLs prohibited)`);else if(a.src.startsWith("data:audio/")){let o=ft(a.src);o>3145728&&t.push(`lines.${n}[${i}]: embedded audio exceeds 3 MB limit`),s+=o}}}}s>8388608&&t.push(`Total embedded audio (${(s/1024/1024).toFixed(1)} MB) exceeds 8 MB cap`)}return{ok:t.length===0,errors:t}}var ee=null;async function fe(e={}){if(!ee)try{let n=a=>typeof chrome<"u"&&chrome.runtime?.getURL?chrome.runtime.getURL(a):a,r=await(await fetch(n("voices/index.json"))).json();ee=(await Promise.all(r.personas.map(async a=>(await fetch(n(`voices/personas/${a}.json`))).json()))).filter(a=>pe(a).ok)}catch(n){console.warn("[LeetCode Effects] Failed to load shipped personas:",n),ee=[]}let t=Array.isArray(e?.customPersonas)?e.customPersonas.filter(n=>pe(n).ok):[];return[...ee.filter(n=>!t.some(r=>r.id===n.id)),...t]}function ht(e,t={},s=[]){let n=i=>s.find(a=>a.type===i),r=[];return e==="accepted"?(t.attempt===1&&r.push("accepted_first_try"),t.difficulty==="Hard"&&r.push("accepted_hard"),r.push("accepted")):((n("mercy")||typeof t.failuresInARow=="number"&&t.failuresInARow>=5)&&r.push("mercy"),t.verdict&&r.push(`rejected_${t.verdict}`),r.push("rejected")),r}var gt=(e,t)=>{let s=[...e];for(let n=s.length-1;n>0;n--){let r=Math.floor(t()*(n+1));[s[n],s[r]]=[s[r],s[n]]}return s};function Oe({personas:e=[],selectedIds:t=[],mode:s="random",side:n,view:r={},effects:i=[],overrides:a={},lastKey:o=null,rng:u=Math.random}={}){let f=r?.verdict&&a?.[r.verdict]||n&&a?.[n],l=[];if(f){let m=e.find(h=>h.id===f);m&&(l=[m])}if(l.length||(l=t.map(m=>e.find(h=>h.id===m)).filter(Boolean)),!l.length)return null;l=s==="fixed"||f?[l[0]]:gt(l,u);let d=ht(n,r,i);for(let m of l)for(let h of d){let T=m.lines?.[h];if(!T?.length)continue;let B=T.map((v,g)=>({line:v,key:`${m.id}:${h}:${g}`})),I=B.filter(v=>v.key!==o),A=I.length?I:B,y=A[Math.floor(u()*A.length)];return{persona:m,category:h,line:y.line,key:y.key}}return null}var w=e=>document.getElementById(e),p=null,$=[],U=[],yt={problem:"Two Sum",difficulty:"Easy",verdict:"accepted",verdictLabel:"Accepted",runtime:"2 ms",runtimePercentile:98.4,memoryPercentile:84.1,attempt:1},bt={problem:"Two Sum",difficulty:"Easy",verdict:"wrong_answer",verdictLabel:"Wrong Answer",runtime:"\u2014",runtimePercentile:null,memoryPercentile:null,attempt:1};async function Fe(){p=await X(),$=await re(p),U=await fe(p),w("enabled")&&(w("enabled").checked=p.enabled!==!1),w("muted")&&(w("muted").checked=!!p.muted);let e=w("popupActiveTheme");if(e)if(p.themeMode==="random")e.textContent="Surprise me";else{let s=$.find(n=>n.id===p.acceptedThemeId)||$[0];e.textContent=s?s.name:"Standard"}let t=w("popupActiveVoice");if(t)if(!p.voiceEnabled)t.textContent="Off";else if(p.voiceIds&&p.voiceIds.length>0)if(p.voiceIds.length===1){let s=U.find(n=>n.id===p.voiceIds[0]);t.textContent=s?s.name:p.voiceIds[0]}else t.textContent=`Random (${p.voiceIds.length} voices)`;else t.textContent="None"}async function ze(e){p||(p=await X()),$.length===0&&($=await re(p));let t=e==="accepted",s=t?p.acceptedThemeId:p.rejectedThemeId,n=$.find(a=>a.id===s)||$[0],r=t?n?.accepted:n?.rejected,i=t?yt:bt;if(r){let a=!p.muted&&p.voiceEnabled&&p.voiceLayering!=="sfx-only";!p.muted&&(p.voiceLayering!=="voice-only"||!p.voiceEnabled)&&_e(r.sound,p);let o=null;if(a){U.length===0&&(U=await fe(p));let u=Oe({personas:U,selectedIds:p.voiceIds,mode:p.voiceIds?.length>1?"random":"fixed",side:t?"accepted":"rejected",view:i,effects:[],overrides:p.voiceOverrides});if(u){let f=p.voiceLayering==="both"?350:0;o=new Promise(l=>{setTimeout(async()=>{try{await Be(u,p)}finally{l()}},f)})}}await Ie(t?"accepted":"wrong_answer",r,i,{settings:p,effects:[],holdUntil:o})}}(async()=>(await Fe(),w("enabled")?.addEventListener("change",async e=>{p=await se({enabled:e.target.checked})}),w("muted")?.addEventListener("change",async e=>{p=await se({muted:e.target.checked})}),w("btnPlayWin")?.addEventListener("click",()=>{ze("accepted")}),w("btnPlayLoss")?.addEventListener("click",()=>{ze("rejected")}),w("linkOpenSettings")?.addEventListener("click",()=>{chrome.runtime?.openOptionsPage?chrome.runtime.openOptionsPage():window.open(chrome.runtime?.getURL?chrome.runtime.getURL("options.html"):"options.html")}),be(()=>{Fe()})))();})();
