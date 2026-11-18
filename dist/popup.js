(()=>{var Ye={enabled:!0,muted:!1,volume:.8,reducedMotion:!1,durationScale:1,themeMode:"fixed",acceptedThemeId:"anime-studio",rejectedThemeId:"anime-studio",verdictThemes:{},verdictSounds:{},voiceEnabled:!0,voiceMode:"random",voiceIds:["deep-commander"],voiceLayering:"both",voiceVolume:1,voiceLocalOnly:!1,personaTuning:{},voiceOverrides:{},customThemes:[],customPersonas:[],customSounds:[],hideProblemName:!1,screenShake:!0,safeMode:!1,hasSeenAccessibilityNotice:!1},ge=e=>new Promise(t=>{if(typeof chrome>"u"||!chrome.storage?.local){t(void 0);return}chrome.storage.local.get(e,i=>t(i?i[e]:void 0))}),Ke=(e,t)=>new Promise(i=>{if(typeof chrome>"u"||!chrome.storage?.local){i();return}chrome.storage.local.set({[e]:t},i)});async function ae(){return{...Ye,...await ge("settings")||{}}}async function U(e){let t={...await ae(),...e};return await Ke("settings",t),t}function ye(e){typeof chrome<"u"&&chrome.storage?.onChanged&&chrome.storage.onChanged.addListener((t,i)=>i==="local"&&e(t))}async function be(){return await ge("lastWin")||null}var xe=new Set(["impact","brush","serif","mono","clean"]),we=["builtin:","tts:","assets/","idb:","data:image/"],ve=["builtin:","tts:","assets/","idb:","data:audio/"],Je=2*1024*1024,Ze=5*1024*1024,Qe=8*1024*1024;function W(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function Y(e){if(typeof e!="string"||!e.trim()||e.length>60)return!1;let t=e.trim().toLowerCase();return t.includes("<")||t.includes(">")||t.includes("url")||t.includes("javascript")||t.includes("expression")||t.includes("(")&&!/^(rgb|rgba|hsl|hsla)\(/.test(t)?!1:typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("color",e):/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)||/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)?!0:new Set(["transparent","currentcolor","black","white","red","green","blue","yellow","orange","purple","gray","grey","cyan","magenta","silver","maroon","navy","teal","olive","lime","aqua","fuchsia","gold","indigo","pink","violet","crimson","coral","khaki","plum","salmon","tan","turquoise","lavender","beige","azure","ivory","wheat"]).has(t)}function Se(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let i=e.slice(t+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function Te(e){if(typeof e!="string")return!0;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("file:")||t.startsWith("javascript:")||t.startsWith("blob:")}function ce(e){let t=[];if(!e||typeof e!="object"||Array.isArray(e))return{ok:!1,errors:["Theme is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>40?t.push("name must not exceed 40 characters"):W(e.name)&&t.push("name must not contain HTML markup or tags"),e.description!==void 0&&(typeof e.description!="string"||!e.description.trim()?t.push("description must be a non-empty string"):e.description.length>200?t.push("description must not exceed 200 characters"):W(e.description)&&t.push("description must not contain HTML markup or tags")),e.author!==void 0&&(typeof e.author!="string"||!e.author.trim()?t.push("author must be a non-empty string"):e.author.length>40?t.push("author must not exceed 40 characters"):W(e.author)&&t.push("author must not contain HTML markup or tags")),e.version!==void 0&&(typeof e.version!="string"||e.version.length>20)&&t.push("version must be a string up to 20 characters"),e.tags!==void 0)if(!Array.isArray(e.tags)||e.tags.some(n=>typeof n!="string"))t.push("tags must be an array of strings");else if(e.tags.length>20)t.push("tags must not contain more than 20 items");else for(let n of e.tags)!n.trim()||n.length>30?t.push("each tag must be 1 to 30 characters"):W(n)&&t.push("tags must not contain HTML markup or tags");let i=0;for(let n of["accepted","rejected"]){let r=e[n];if(!r||typeof r!="object"||Array.isArray(r)){t.push(`${n} section is missing or invalid`);continue}if(!r.strip||typeof r.strip!="object"||Array.isArray(r.strip)){t.push(`${n}.strip is required`);continue}if(!r.strip.text||typeof r.strip.text!="object"||Array.isArray(r.strip.text))t.push(`${n}.strip.text is required`);else{let s=r.strip.text;typeof s.main!="string"||!s.main.trim()?t.push(`${n}.strip.text.main is required`):s.main.length>60?t.push(`${n}.strip.text.main must not exceed 60 characters`):W(s.main)&&t.push(`${n}.strip.text.main must not contain HTML markup or tags`),s.sub!==void 0&&(typeof s.sub!="string"?t.push(`${n}.strip.text.sub must be a string`):s.sub.length>100?t.push(`${n}.strip.text.sub must not exceed 100 characters`):W(s.sub)&&t.push(`${n}.strip.text.sub must not contain HTML markup or tags`)),s.subFallback!==void 0&&(typeof s.subFallback!="string"?t.push(`${n}.strip.text.subFallback must be a string`):s.subFallback.length>60?t.push(`${n}.strip.text.subFallback must not exceed 60 characters`):W(s.subFallback)&&t.push(`${n}.strip.text.subFallback must not contain HTML markup or tags`)),s.font!==void 0&&!xe.has(s.font)&&t.push(`${n}.strip.text.font must be one of: ${[...xe].join(", ")}`),s.color!==void 0&&!Y(s.color)&&t.push(`${n}.strip.text.color must be a valid, safe CSS color`)}if(r.strip.background!==void 0){let s=r.strip.background;if(!s||typeof s!="object"||Array.isArray(s))t.push(`${n}.strip.background must be an object`);else if(s.type==="gradient")if(s.angle!==void 0&&(typeof s.angle!="number"||s.angle<0||s.angle>360)&&t.push(`${n}.strip.background.angle must be between 0 and 360`),!Array.isArray(s.stops)||s.stops.length<2||s.stops.length>6)t.push(`${n}.strip.background.stops must be an array of 2 to 6 colors`);else for(let o of s.stops)Y(o)||t.push(`${n}.strip.background stop '${o}' is not a valid CSS color`);else s.type==="solid"||s.value?(!s.value||!Y(s.value))&&t.push(`${n}.strip.background.value must be a valid CSS color`):t.push(`${n}.strip.background.type must be 'solid' or 'gradient'`)}if(r.strip.accentColor!==void 0&&!Y(r.strip.accentColor)&&t.push(`${n}.strip.accentColor must be a valid, safe CSS color`),r.strip.image!==void 0&&r.strip.image!==null){let s=r.strip.image;if(!s||typeof s!="object"||Array.isArray(s))t.push(`${n}.strip.image must be an object or null`);else if(s.position!==void 0&&s.position!=="left"&&s.position!=="right"&&t.push(`${n}.strip.image.position must be 'left' or 'right'`),typeof s.src!="string"||!s.src.trim())t.push(`${n}.strip.image.src is required`);else if(Te(s.src))t.push(`${n}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!we.some(o=>s.src.startsWith(o)))t.push(`${n}.strip.image.src prefix must be one of: ${we.join(", ")}`);else if(s.src.startsWith("data:image/")){let o=Se(s.src);if(i+=o,o>Je&&t.push(`${n}.strip.image exceeds 2 MB limit (${Math.round(o/1024)} KB)`),s.src.startsWith("data:image/svg+xml"))try{let c=s.src.indexOf(","),a=atob(s.src.slice(c+1));/<script|onload|onerror|onclick|javascript:/i.test(a)&&t.push(`${n}.strip.image SVG contains executable scripts or event handlers`)}catch{t.push(`${n}.strip.image invalid base64 SVG data`)}}}if(r.overlay!==void 0&&(!r.overlay||typeof r.overlay!="object"||Array.isArray(r.overlay)?t.push(`${n}.overlay must be an object`):r.overlay.tint!==void 0&&!Y(r.overlay.tint)&&t.push(`${n}.overlay.tint must be a valid CSS color`)),r.sound!==void 0){if(!r.sound||typeof r.sound!="object"||Array.isArray(r.sound))t.push(`${n}.sound must be an object`);else if(r.sound.volume!==void 0&&(typeof r.sound.volume!="number"||r.sound.volume<0||r.sound.volume>1)&&t.push(`${n}.sound.volume must be between 0 and 1`),r.sound.sources!==void 0)if(!Array.isArray(r.sound.sources))t.push(`${n}.sound.sources must be an array`);else if(r.sound.sources.length>10)t.push(`${n}.sound.sources cannot exceed 10 items`);else for(let s of r.sound.sources){let o=typeof s=="string"?s:s?.src;if(typeof o!="string"||!o.trim()){t.push(`${n}.sound.sources item requires a non-empty 'src'`);continue}if(Te(o))t.push(`${n}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!ve.some(c=>o.startsWith(c)))t.push(`${n}.sound.sources item prefix must be one of: ${ve.join(", ")}`);else if(o.startsWith("data:audio/")){let c=Se(o);i+=c,c>Ze&&t.push(`${n}.sound.sources audio exceeds 5 MB limit (${Math.round(c/1024)} KB)`)}s&&typeof s=="object"?(s.start!==void 0&&(typeof s.start!="number"||s.start<0)&&t.push(`${n}.sound.sources start must be a non-negative number`),s.end!==void 0&&(typeof s.end!="number"||s.start!==void 0&&s.end<=s.start)&&t.push(`${n}.sound.sources end must be greater than start`),s.volume!==void 0&&(typeof s.volume!="number"||s.volume<0||s.volume>1)&&t.push(`${n}.sound.sources volume must be between 0 and 1`)):typeof s!="string"&&t.push(`${n}.sound.sources items must be strings or source objects`)}}}return i>Qe&&t.push(`Total embedded media (${Math.round(i/(1024*1024))} MB) exceeds 8 MB cap`),{ok:t.length===0,errors:t}}var ee=null;async function et(){if(ee)return ee;let e=await(await fetch(chrome.runtime.getURL("themes/index.json"))).json();return ee=(await Promise.all(e.themes.map(async i=>(await fetch(chrome.runtime.getURL(`themes/presets/${i}.json`))).json()))).filter(i=>ce(i).ok),ee}async function ke(e={}){let t=await et(),i=(e.customThemes||[]).filter(n=>ce(n).ok);return[...t,...i]}var tt="leetcode-effects",de="assets";function nt(){return new Promise((e,t)=>{let i=indexedDB.open(tt,1);i.onupgradeneeded=()=>i.result.createObjectStore(de),i.onsuccess=()=>e(i.result),i.onerror=()=>t(i.error)})}var le=new Map;async function V(e){if(!e||typeof e!="string")return null;if(le.has(e))return le.get(e);let t=null;try{if(e.startsWith("data:image/")||e.startsWith("data:audio/"))t=e;else if(e.startsWith("idb:")){let i=await nt(),n=await new Promise(r=>{let s=i.transaction(de).objectStore(de).get(e.slice(4));s.onsuccess=()=>r(s.result),s.onerror=()=>r(null)});n&&(t=URL.createObjectURL(n))}else e.startsWith("assets/")&&(t=chrome.runtime.getURL(e))}catch{return null}return t&&le.set(e,t),t}var _={impact:"Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",brush:"'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",serif:"Georgia, 'Times New Roman', 'Noto Serif JP', serif",mono:"'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",clean:"system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif"};function R(e,t="#ffffff"){return typeof e!="string"||e.length>80?t:typeof CSS>"u"||CSS.supports("color",e)?e:t}function Ae(e){if(!e)return"#222222";if(e.type==="gradient"){let t=(Array.isArray(e.stops)?e.stops:[]).slice(0,6).map(n=>R(n,"#444444"));for(;t.length<2;)t.push(t[0]||"#444444");return`linear-gradient(${Number.isFinite(e.angle)?e.angle:90}deg, ${t.join(", ")})`}return R(e.value,"#222222")}var it=(e,t=60)=>String(e).slice(0,t);function H(e,t){return it(String(e).replace(/\{(\w+)\}/g,(i,n)=>t[n]==null?"\u2014":String(t[n])))}var rt=["samantha","victoria","karen","moira","tessa","fiona","kyoko","nanami","ayumi","haruka","sayaka","amelie","anna","milena","lekha","ava","allison","serena","susan","veena","heera","kalpana","yuna","sun-hi","zira","hazel","eva","katja","hortense","julie","hedda","elsa","helena","cosimo","chitra","libby","sonia","maisie","kate","stephanie","mia","alice","google uk english female","google us english","google \u65E5\u672C\u8A9E","google fran\xE7ais","google espa\xF1ol","google deutsch","google \u0939\u093F\u0928\u094D\u0926\u0940","google \uD55C\uAD6D\uC758","#female"],st=["daniel","alex","fred","otoya","ichiro","keita","sinji","thomas","tarik","yuri","rishi","tom","oliver","david","mark","george","richard","james","ravi","hemant","stefan","paul","valluvar","madhur","seung","google uk english male","#male"];function Ce(e){let t=e.toLowerCase();return/\b(female|woman|girl)\b/.test(t)?!0:rt.some(i=>t.includes(i))}function ot(e){let t=e.toLowerCase();return Ce(e)?!1:/\b(male|man|boy)\b/.test(t)?!0:st.some(i=>t.includes(i))}function Le(e){return String(e||"").toLowerCase().replace(/_/g,"-")}function at(e,t={}){let i=Le(t.lang||"en-US"),n=i.split("-")[0],r=Le(e.lang),s=r.split("-")[0],o=String(e.name||"").toLowerCase(),c=0;if(r===i)c+=15;else if(s===n)c+=10;else return-1;for(let d of t.hints||[]){let p=String(d||"").toLowerCase().trim();p&&o.includes(p)&&(c+=8)}let a=Ce(o),l=ot(o);return t.gender==="female"?a?c+=6:l&&(c-=6):t.gender==="male"&&(l?c+=6:a&&(c-=6)),(o.includes("natural")||o.includes("online (natural)"))&&(c+=4),i==="en-gb"&&t.gender==="female"&&(o.includes("uk")||o.includes("united kingdom")||o.includes("great britain")||o.includes("british"))&&(c+=3),e.localService&&(c+=2),c}function Ee(e,t={}){if(!Array.isArray(e)||!e.length)return null;let i=null,n=-1;for(let r of e){if(!r||t.localOnly&&r.localService===!1)continue;let s=at(r,t);s>n&&(i=r,n=s)}return i}function Pe(e,t=null,i=Math.random){if(!Array.isArray(e)||e.length===0)return null;if(e.length===1)return e[0];let n=a=>a&&typeof a=="object"?a.src:a,r=n(t),s=e.filter(a=>n(a)!==r),o=s.length>0?s:e,c=Math.floor(i()*o.length);return o[c]}var D=null,Me=!1,K=new Set,q=new Set,je=null;function $e(e){Me||(Me=!0,console.debug("[LeetCode Effects] sound blocked or failed:",e))}function ct(){return!D&&typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)&&(D=new(window.AudioContext||window.webkitAudioContext)),D&&D.state==="suspended"&&D.resume().catch(e=>$e(e)),D}function f(e,t,{f:i,t:n=0,d:r=.2,type:s="sine",g:o=.5,slideTo:c=null}){let a=e.createOscillator(),l=e.createGain();a.type=s,a.frequency.setValueAtTime(i,e.currentTime+n),c&&a.frequency.exponentialRampToValueAtTime(Math.max(1,c),e.currentTime+n+r),l.gain.setValueAtTime(1e-4,e.currentTime+n),l.gain.exponentialRampToValueAtTime(o,e.currentTime+n+.015),l.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+n+r),a.connect(l).connect(t),a.start(e.currentTime+n),a.stop(e.currentTime+n+r+.05)}function $(e,t,{t:i=0,d:n=.2,g:r=.4,filterFreq:s=null,filterType:o="lowpass"}){let c=e.createBuffer(1,Math.floor(e.sampleRate*n),e.sampleRate),a=c.getChannelData(0);for(let p=0;p<a.length;p++)a[p]=(Math.random()*2-1)*(1-p/a.length);let l=e.createBufferSource(),d=e.createGain();if(l.buffer=c,d.gain.setValueAtTime(1e-4,e.currentTime+i),d.gain.exponentialRampToValueAtTime(r,e.currentTime+i+.01),d.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+i+n),s){let p=e.createBiquadFilter();p.type=o,p.frequency.setValueAtTime(s,e.currentTime+i),l.connect(p).connect(d).connect(t)}else l.connect(d).connect(t);l.start(e.currentTime+i)}var ze={"victory-rise":(e,t)=>[523,659,784,1047].forEach((i,n)=>f(e,t,{f:i,t:n*.09,d:.35,type:"square",g:.22})),"victory-chime":(e,t)=>[880,1320,1760].forEach((i,n)=>f(e,t,{f:i,t:n*.12,d:.7,type:"sine",g:.3})),"ko-hit":(e,t)=>{$(e,t,{d:.25,g:.6}),f(e,t,{f:140,d:.5,type:"sawtooth",g:.6,slideTo:40}),f(e,t,{f:880,t:.18,d:.5,type:"triangle",g:.3})},"level-up":(e,t)=>[392,523,659,784,1047,1319].forEach((i,n)=>f(e,t,{f:i,t:n*.07,d:.25,type:"triangle",g:.3})),"defeat-down":(e,t)=>[392,349,311,262].forEach((i,n)=>f(e,t,{f:i,t:n*.18,d:.4,type:"sawtooth",g:.22})),"defeat-buzz":(e,t)=>{f(e,t,{f:110,d:.5,type:"square",g:.3}),f(e,t,{f:104,d:.5,type:"square",g:.3})},glitch:(e,t)=>{for(let i=0;i<6;i++)$(e,t,{t:i*.05,d:.04,g:.25}),f(e,t,{f:200+Math.random()*1200,t:i*.05,d:.04,type:"square",g:.15})},fanfare:(e,t)=>{[{f:261.6,t:0,d:.18,type:"triangle",g:.3},{f:329.6,t:.09,d:.18,type:"triangle",g:.3},{f:392,t:.18,d:.18,type:"triangle",g:.3},{f:523.3,t:.28,d:.55,type:"sawtooth",g:.35},{f:659.3,t:.32,d:.5,type:"sawtooth",g:.25},{f:1046.5,t:.36,d:.7,type:"sine",g:.3}].forEach(n=>f(e,t,n))},"power-up":(e,t)=>{f(e,t,{f:220,slideTo:1320,t:0,d:.45,type:"sawtooth",g:.3}),f(e,t,{f:440,slideTo:1760,t:.05,d:.45,type:"sine",g:.25});for(let i=0;i<5;i++)f(e,t,{f:880+i*220,t:.15+i*.05,d:.1,type:"triangle",g:.2})},"katana-slash":(e,t)=>{$(e,t,{t:0,d:.18,g:.7,filterFreq:1800,filterType:"highpass"}),f(e,t,{f:2800,slideTo:600,t:.02,d:.16,type:"sawtooth",g:.45}),f(e,t,{f:1400,t:.08,d:.3,type:"sine",g:.25})},"coin-cascade":(e,t)=>{[{f1:987,f2:1318,t:0},{f1:1108,f2:1480,t:.1},{f1:1244,f2:1661,t:.2},{f1:1318,f2:2093,t:.3}].forEach(({f1:n,f2:r,t:s})=>{f(e,t,{f:n,t:s,d:.12,type:"sine",g:.25}),f(e,t,{f:r,t:s+.04,d:.25,type:"square",g:.2})})},"boss-ko":(e,t)=>{$(e,t,{t:0,d:.4,g:.75}),f(e,t,{f:110,slideTo:28,t:0,d:.7,type:"sawtooth",g:.7}),f(e,t,{f:60,slideTo:22,t:.05,d:1,type:"sine",g:.8}),f(e,t,{f:1760,slideTo:220,t:.12,d:.6,type:"triangle",g:.25})},"airhorn-burst":(e,t)=>{[0,.14,.28].forEach(n=>{f(e,t,{f:466.16,t:n,d:.11,type:"sawtooth",g:.35}),f(e,t,{f:587.33,t:n,d:.11,type:"square",g:.25}),f(e,t,{f:698.46,t:n,d:.11,type:"sawtooth",g:.25}),f(e,t,{f:932.33,t:n,d:.11,type:"sine",g:.2})})},"dramatic-sting":(e,t)=>{f(e,t,{f:130.81,t:0,d:.7,type:"sawtooth",g:.4}),f(e,t,{f:155.56,t:0,d:.7,type:"sawtooth",g:.4}),f(e,t,{f:185,t:0,d:.7,type:"sawtooth",g:.4}),f(e,t,{f:65.41,slideTo:30,t:0,d:.8,type:"sine",g:.6}),$(e,t,{t:0,d:.2,g:.3})},"sad-trombone":(e,t)=>{[{f:293.66,slideTo:277.18,t:0,d:.28},{f:277.18,slideTo:261.63,t:.32,d:.28},{f:261.63,slideTo:246.94,t:.64,d:.32},{f:246.94,slideTo:185,t:1,d:.65}].forEach(n=>f(e,t,{...n,type:"sawtooth",g:.28}))},"record-scratch":(e,t)=>{$(e,t,{t:0,d:.08,g:.6,filterFreq:1200,filterType:"bandpass"}),f(e,t,{f:900,slideTo:180,t:.02,d:.12,type:"sawtooth",g:.4}),$(e,t,{t:.12,d:.14,g:.7,filterFreq:700,filterType:"lowpass"}),f(e,t,{f:550,slideTo:90,t:.14,d:.15,type:"square",g:.35})},heartbeat:(e,t)=>{f(e,t,{f:65,slideTo:40,t:0,d:.16,type:"sine",g:.7}),f(e,t,{f:52,slideTo:34,t:.22,d:.18,type:"sine",g:.6})},thunder:(e,t)=>{$(e,t,{t:0,d:.18,g:.85}),$(e,t,{t:.08,d:1.1,g:.6,filterFreq:320,filterType:"lowpass"}),f(e,t,{f:75,slideTo:25,t:.04,d:.9,type:"triangle",g:.5})},"laser-blast":(e,t)=>{f(e,t,{f:2400,slideTo:120,t:0,d:.22,type:"sawtooth",g:.4}),f(e,t,{f:1800,slideTo:90,t:.03,d:.2,type:"sine",g:.3})},"pixel-jump":(e,t)=>{f(e,t,{f:160,slideTo:640,t:0,d:.15,type:"square",g:.3})},"retro-game-over":(e,t)=>{[{f:523.25,t:0,d:.18},{f:392,t:.18,d:.18},{f:311.13,t:.36,d:.22},{f:261.63,t:.58,d:.45}].forEach(n=>f(e,t,{...n,type:"square",g:.25}))},"magic-sparkle":(e,t)=>{[1046.5,1318.5,1567.98,2093,2637].forEach((i,n)=>{f(e,t,{f:i,t:n*.07,d:.35,type:"sine",g:.25})})},"sub-drop":(e,t)=>{f(e,t,{f:130,slideTo:32,t:0,d:.85,type:"sine",g:.8})},"zen-gong":(e,t)=>{[185,370,555,925].forEach((i,n)=>{f(e,t,{f:i,t:0,d:1.4-n*.2,type:"sine",g:.35/(n+1)})}),$(e,t,{t:0,d:.08,g:.3,filterFreq:600,filterType:"lowpass"})},"speed-whoosh":(e,t)=>{$(e,t,{t:0,d:.28,g:.5,filterFreq:1400,filterType:"bandpass"}),f(e,t,{f:280,slideTo:720,t:0,d:.15,type:"sine",g:.2}),f(e,t,{f:720,slideTo:180,t:.15,d:.15,type:"sine",g:.15})},"buzzer-deny":(e,t)=>{f(e,t,{f:115,t:0,d:.38,type:"sawtooth",g:.35}),f(e,t,{f:122,t:0,d:.38,type:"sawtooth",g:.35})},"applause-burst":(e,t)=>{$(e,t,{t:0,d:.85,g:.45,filterFreq:2200,filterType:"bandpass"});for(let i=0;i<6;i++)f(e,t,{f:600+Math.random()*400,t:.1+i*.1,d:.08,type:"triangle",g:.15})},"combo-ping":(e,t)=>{f(e,t,{f:1760,slideTo:1700,t:0,d:.22,type:"sine",g:.35}),f(e,t,{f:3520,t:0,d:.08,type:"triangle",g:.15})},"cyber-glitch":(e,t)=>{for(let i=0;i<7;i++){let n=180+i*230%1600;f(e,t,{f:n,t:i*.04,d:.035,type:i%2===0?"square":"sawtooth",g:.2}),$(e,t,{t:i*.04,d:.03,g:.18})}}},Dt=Object.keys(ze);var te=null,ne=null;function fe(){te&&(clearInterval(te),te=null)}function ue(){if(fe(),ne=null,D&&D.state!=="closed"){let e=D.currentTime;for(let t of K)try{t.gain.cancelScheduledValues(e),t.gain.setValueAtTime(Math.max(1e-4,t.gain.value),e),t.gain.exponentialRampToValueAtTime(1e-4,e+.06),setTimeout(()=>{try{t.disconnect()}catch{}K.delete(t)},80)}catch{K.delete(t)}}for(let e of q)try{e.pause(),e.currentTime=0}catch{}if(q.clear(),typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}}async function Be(e,t={}){if(!e||t.muted||!e.sources?.length)return;let i=Math.min(1,Math.max(0,(t.volume??.8)*(e.volume??1)));if(i<=0)return;let n=Pe(e.sources,je);if(!n)return;je=n;let r=typeof n=="object"?n.src:n;if(!r)return;let s=typeof n=="object"&&Number.isFinite(n.volume)?n.volume:1,o=Math.min(1,Math.max(0,i*s)),c=typeof n=="object"&&Number.isFinite(n.start)?Math.max(0,n.start):0,a=typeof n=="object"&&Number.isFinite(n.end)?n.end:null;try{if(r.startsWith("builtin:")){let l=r.slice(8),d=ze[l];if(!d)return;let p=ct();if(!p)return;let u=p.createGain();u.gain.setValueAtTime(o,p.currentTime),u.connect(p.destination),K.add(u),d(p,u),setTimeout(()=>{try{u.disconnect()}catch{}K.delete(u)},2500)}else if(r.startsWith("tts:"))await ie(r.slice(4),{},o);else{let l=await V(r);if(!l)return;let d=new Audio(l);d.volume=o,q.add(d),d.addEventListener("ended",()=>q.delete(d),{once:!0});let p=()=>{a!=null&&d.currentTime>=a&&(d.pause(),q.delete(d),d.removeEventListener("timeupdate",p))};if(c>0||a!=null){d.addEventListener("timeupdate",p);let u=async()=>{c>0&&(d.currentTime=c),await d.play()};d.readyState>=1?await u():d.addEventListener("loadedmetadata",u,{once:!0})}else await d.play()}}catch(l){$e(l)}}var pe=null;function lt(){if(!("speechSynthesis"in window))return Promise.resolve([]);let e=speechSynthesis.getVoices();return e.length?Promise.resolve(e):(pe||=new Promise(t=>{let i=setTimeout(()=>{pe=null,t(speechSynthesis.getVoices())},1500);speechSynthesis.addEventListener("voiceschanged",()=>{clearTimeout(i),t(speechSynthesis.getVoices())},{once:!0})}),pe)}var J=(e,t,i)=>Math.min(i,Math.max(t,e));function dt(e="",t=1){let i=String(e||"").trim().length,n=J(Number(t)||1,.5,2),r=i/(14*n)*2+2.5;return Math.min(20,Math.max(2.5,r))*1e3}async function ie(e,t={},i=.8){if(typeof window>"u"||!("speechSynthesis"in window))return;let n=String(e||"").slice(0,160).trim();if(!n)return;let r=await lt(),s=Ee(r,t),o=new SpeechSynthesisUtterance(n);s?(o.voice=s,o.lang=s.lang):t.lang&&(o.lang=t.lang),o.pitch=J(t.pitch??1,0,2),o.rate=J(t.rate??1,.5,2),o.volume=J(i,0,1),fe();try{speechSynthesis.cancel()}catch{}return new Promise(c=>{let a=!1,l=null,d=null,p=()=>{a||(a=!0,fe(),clearTimeout(l),clearTimeout(d),ne===o&&(ne=null),c())};o.onend=p,o.onerror=p;let u=dt(n,o.rate);l=setTimeout(p,u),d=setTimeout(p,2e4),te=setInterval(()=>{typeof speechSynthesis<"u"&&speechSynthesis.speaking&&(speechSynthesis.pause(),speechSynthesis.resume())},5e3),ne=o;try{speechSynthesis.speak(o)}catch{p()}})}var pt=new Map;async function Re(e,t={}){if(!e||t.muted)return;let i=J((t.volume??.8)*(t.voiceVolume??1),0,1),{persona:n,line:r}=e,s=t.personaTuning?.[n?.id]||{},o={...n?.tts||{},...r?.tts||{},pitch:s.pitch??r?.tts?.pitch??n?.tts?.pitch??1,rate:s.rate??r?.tts?.rate??n?.tts?.rate??1,localOnly:t.voiceLocalOnly};if(r?.src)try{let c=pt.get(r.src),a=c?c.src:await V(r.src);if(a)return new Promise(l=>{let d=!1,p=null,u=setTimeout(()=>b(),2e4),m=new Audio(a);m.volume=i,q.add(m);let b=()=>{d||(d=!0,clearTimeout(p),clearTimeout(u),q.delete(m),l())};m.addEventListener("ended",b,{once:!0}),m.addEventListener("error",()=>{b(),r.text&&ie(r.text,o,i)},{once:!0}),m.addEventListener("loadedmetadata",()=>{Number.isFinite(m.duration)&&m.duration>0&&(p=setTimeout(b,(m.duration+1.5)*1e3))},{once:!0}),m.play().catch(()=>{b(),r.text&&ie(r.text,o,i)})})}catch{}if(r?.text)return ie(r.text,o,i)}var ft=`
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
`,Q=null,Z=0;function ut(){Z++,ue(),Q?.(),Q=null}function mt(e={}){if(e.safeMode||e.reducedMotion)return!0;if(typeof window<"u"&&typeof window.matchMedia=="function")try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}return!1}function ht(e={},t=!1){return Math.round(1800*(e.durationScale||1)*(t?.6:1))}function gt(e,t={},i=[]){let n=[];e==="accepted"?(n.push(t.verdictLabel||"Accepted"),t.runtimePercentile!=null&&n.push(`Beats ${t.runtimePercentile} percent.`)):n.push(t.verdictLabel||"Submission failed.");for(let r of i)r.type==="mercy"&&r.line&&n.push(`${r.line}.`);return n.join(" ").replace(/\s+/g," ").trim()}async function Oe(e,t,i={},{settings:n={},effects:r=[],holdUntil:s=null}={}){ut();let o=Z,c=mt(n),a=ht(n,c),l=c?300:550,d=c?300:450,p=t.strip,u=typeof document<"u"?document.activeElement:null,m=document.createElement("div");m.setAttribute("data-leetcode-effects","");let b=m.attachShadow({mode:"closed"}),C=document.createElement("style");C.textContent=ft;let M=gt(e,i,r),T=document.createElement("div");T.className="sr-only",T.setAttribute("role","status"),T.setAttribute("aria-live","polite"),T.setAttribute("aria-atomic","true"),T.textContent=M,m.setAttribute("aria-label",M);let x=document.createElement("div");x.className=`root${c?" reduced safe-mode":""}`,x.style.setProperty("--font",_[p.text.font]||_.impact),x.style.setProperty("--bg",Ae(p.background)),x.style.setProperty("--fg",R(p.text.color,"#fff")),x.style.setProperty("--accent",R(p.accentColor,"#fff")),x.style.setProperty("--tint",R(t.overlay?.tint,"rgba(0,0,0,.35)"));let v=document.createElement("div");v.className="stage",!c&&n.screenShake!==!1&&v.classList.add("shake"),i.verdict&&v.classList.add(`verdict-${i.verdict}`);let h=(A,j,w="div")=>{let S=document.createElement(w);return S.className=A,j?.appendChild(S),S};if(h("tint",v),!c&&p.speedLines!==!1&&h("lines",v),c||h("flash",v),!c&&e==="accepted"){let A=h("sparks",v),j=18;for(let w=0;w<j;w++){let S=h("spark",A),g=w/j*Math.PI*2+(w%2===0?.2:-.2),P=70+w*17%110,oe=Math.round(Math.cos(g)*P),X=Math.round(Math.sin(g)*P),Ge=30+w%5*10,Xe=45+w%3*5;S.style.setProperty("--x",`${Ge}%`),S.style.setProperty("--y",`${Xe}%`),S.style.setProperty("--dx",`${oe}px`),S.style.setProperty("--dy",`${X}px`),S.style.setProperty("--size",`${4+w%4*1.5}px`),S.style.setProperty("--delay",`${.14+w%6*.025}s`)}}let L=h("band",v);h("strip-shadow",L),h("stripe top",L),h("edge top",L);let O=h("strip",L);h("halftone",O);let z=h("watermark",O);z.textContent=H(p.text.main,i)||i.verdictLabel||"ACCEPTED",h("edge bottom",L),h("stripe bottom",L);let F=await V(p.image?.src);if(o!==Z)return;if(F){let A=h(`art ${p.image.position==="left"?"left":"right"}`,O,"img");A.src=F,A.alt=""}let E=h("text",O),B=/\{runtimePercentile\}/.test(p.text.sub||"")&&i.runtimePercentile==null,G=h("main",E);G.textContent=H(p.text.main,i);let I=B?p.text.subFallback||i.verdictLabel:p.text.sub;if(I&&(h("sub",E).textContent=H(I,i)),typeof window<"u"&&E.scrollHeight>175){let A=parseFloat(window.getComputedStyle(G).fontSize)||60;for(;E.scrollHeight>175&&A>22;)A-=4,G.style.fontSize=`${A}px`}return x.appendChild(v),b.append(C,T,x),document.documentElement.appendChild(m),new Promise(A=>{let j=!1,w=null,S=()=>{if(!j){if(j=!0,clearTimeout(w),window.removeEventListener("keydown",g,!0),ue(),m.remove(),Q===S&&(Q=null),u&&typeof u.focus=="function"&&typeof document<"u"&&document.contains(u)&&document.activeElement!==u)try{u.focus()}catch{}A()}},g=P=>{P.key==="Escape"&&(P.preventDefault(),P.stopPropagation(),S())};x.addEventListener("click",S),window.addEventListener("keydown",g,!0),Q=S,x.classList.add("phase-enter"),w=setTimeout(async()=>{if(j||o!==Z)return;x.classList.remove("phase-enter"),x.classList.add("phase-hold");let P=new Promise(X=>{w=setTimeout(X,a)}),oe=new Promise(X=>setTimeout(X,2e4));s&&typeof s.then=="function"?await Promise.race([Promise.all([P,s.catch(()=>{})]),oe]):await P,!(j||o!==Z)&&(x.classList.remove("phase-hold"),x.classList.add("phase-exit"),w=setTimeout(S,d))},l)})}var yt=["accepted","accepted_first_try","accepted_hard","combo_5","combo_10","combo_20","level_up","rank_up","rejected","rejected_time_limit","rejected_memory_limit","rejected_runtime_error","rejected_compile_error","rejected_wrong_answer","rejected_output_limit","mercy"],bt=["builtin:","assets/","idb:","data:audio/"];function re(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function xt(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let i=e.slice(t+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function wt(e){if(typeof e!="string"||!e.trim())return!1;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("javascript:")||t.startsWith("file:")||t.startsWith("blob:")?!1:bt.some(i=>t.startsWith(i))}function me(e){let t=[];if(!e||typeof e!="object")return{ok:!1,errors:["Persona is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>60?t.push("name cannot exceed 60 characters"):re(e.name)&&t.push("name cannot contain HTML markup"),e.description&&re(e.description)&&t.push("description cannot contain HTML markup"),e.direction&&re(e.direction)&&t.push("direction cannot contain HTML markup"),typeof e.featured<"u"&&typeof e.featured!="boolean"&&t.push("featured must be a boolean"),(!e.tts||typeof e.tts.lang!="string"||!e.tts.lang.trim())&&t.push("tts.lang is required"),!e.lines||typeof e.lines!="object")t.push("lines is required");else{for(let n of["accepted","rejected"])(!Array.isArray(e.lines[n])||!e.lines[n].length)&&t.push(`lines.${n} needs at least one line`);let i=0;for(let[n,r]of Object.entries(e.lines)){if(!yt.includes(n)){t.push(`unknown category: ${n}`);continue}if(!Array.isArray(r)){t.push(`lines.${n} must be an array`);continue}for(let s=0;s<r.length;s++){let o=r[s];if(!o||typeof o.text!="string"&&typeof o.src!="string"){t.push(`lines.${n}[${s}]: each line needs text or src`);continue}if(typeof o.text=="string"&&(o.text.length>120&&t.push(`lines.${n}[${s}]: text exceeds 120 characters`),re(o.text)&&t.push(`lines.${n}[${s}]: text contains HTML markup`)),typeof o.src=="string"){if(!wt(o.src))t.push(`lines.${n}[${s}]: src format not allowed (remote URLs prohibited)`);else if(o.src.startsWith("data:audio/")){let c=xt(o.src);c>3145728&&t.push(`lines.${n}[${s}]: embedded audio exceeds 3 MB limit`),i+=c}}}}i>8388608&&t.push(`Total embedded audio (${(i/1024/1024).toFixed(1)} MB) exceeds 8 MB cap`)}return{ok:t.length===0,errors:t}}var se=null;async function Fe(e={}){if(!se)try{let n=o=>typeof chrome<"u"&&chrome.runtime?.getURL?chrome.runtime.getURL(o):o,r=await(await fetch(n("voices/index.json"))).json();se=(await Promise.all(r.personas.map(async o=>(await fetch(n(`voices/personas/${o}.json`))).json()))).filter(o=>me(o).ok)}catch(n){console.warn("[LeetCode Effects] Failed to load shipped personas:",n),se=[]}let t=Array.isArray(e?.customPersonas)?e.customPersonas.filter(n=>me(n).ok):[];return[...se.filter(n=>!t.some(r=>r.id===n.id)),...t]}function vt(e,t={},i=[]){let n=s=>i.find(o=>o.type===s),r=[];return e==="accepted"?(t.attempt===1&&r.push("accepted_first_try"),t.difficulty==="Hard"&&r.push("accepted_hard"),r.push("accepted")):((n("mercy")||typeof t.failuresInARow=="number"&&t.failuresInARow>=5)&&r.push("mercy"),t.verdict&&r.push(`rejected_${t.verdict}`),r.push("rejected")),r}var St=(e,t)=>{let i=[...e];for(let n=i.length-1;n>0;n--){let r=Math.floor(t()*(n+1));[i[n],i[r]]=[i[r],i[n]]}return i};function De({personas:e=[],selectedIds:t=[],mode:i="random",side:n,view:r={},effects:s=[],overrides:o={},lastKey:c=null,rng:a=Math.random}={}){let l=r?.verdict&&o?.[r.verdict]||n&&o?.[n],d=[];if(l){let u=e.find(m=>m.id===l);u&&(d=[u])}if(d.length||(d=t.map(u=>e.find(m=>m.id===u)).filter(Boolean)),!d.length)return null;d=i==="fixed"||l?[d[0]]:St(d,a);let p=vt(n,r,s);for(let u of d)for(let m of p){let b=u.lines?.[m];if(!b?.length)continue;let C=b.map((v,h)=>({line:v,key:`${u.id}:${m}:${h}`})),M=C.filter(v=>v.key!==c),T=M.length?M:C,x=T[Math.floor(a()*T.length)];return{persona:u,category:m,line:x.line,key:x.key}}return null}function Tt(e){switch(String(e||"").toLowerCase()){case"easy":return{color:"#00b8a3",bg:"rgba(0, 184, 163, 0.16)",border:"#00b8a3"};case"hard":return{color:"#ff375f",bg:"rgba(255, 55, 95, 0.16)",border:"#ff375f"};case"medium":default:return{color:"#ffc01e",bg:"rgba(255, 192, 30, 0.16)",border:"#ffc01e"}}}function kt(e){let t=String(e||"").length;return t<=8?64:t<=14?52:t<=22?40:32}function At(e){let t=String(e||"").trim();if(!t)return{lines:["LeetCode Problem"],fontSize:40,lineHeight:48};if(t.length<=26)return{lines:[t],fontSize:40,lineHeight:48};let i=t.split(/\s+/);if(i.length>1){let c=Math.ceil(t.length/2),a="",l="";for(let u of i)!a||(a+" "+u).length<=c+4?a=a?`${a} ${u}`:u:l=l?`${l} ${u}`:u;let d=t.length>55?26:t.length>40?30:34,p=d+8;return{lines:[a,l].filter(Boolean),fontSize:d,lineHeight:p}}let n=Math.ceil(t.length/2),r=t.slice(0,n),s=t.slice(n,t.length>55?n+28:t.length),o=t.length>50?26:32;return{lines:[r,s+(t.length>55?"\u2026":"")],fontSize:o,lineHeight:o+8}}function _e(e={}){let t=e.width||1200,i=e.height||630,n=e.view||{},r=e.settings||{},s=e.theme||{},o=s.accepted?.strip||s.strip||{background:{type:"solid",value:"#14141a"},accentColor:"#1f4bff",text:{font:"impact",color:"#ffffff",main:"ACCEPTED",sub:"{runtime} \xB7 Beats {runtimePercentile}%"}},c=!!r.hideProblemName,a=c?"LeetCode Problem":n.problem||"LeetCode Problem",l=At(a,780),d=n.difficulty||"Medium",p=Tt(d),u=o.text?.main||"ACCEPTED",m=H(u,n)||"ACCEPTED",b=o.text?.font||"impact",C=kt(m),M=/\{runtimePercentile\}/.test(o.text?.sub||"")&&n.runtimePercentile==null?o.text?.subFallback||n.verdictLabel||"ACCEPTED":o.text?.sub||"ACCEPTED",T=H(M,n),x=n.runtime||"\u2014",v=n.runtimePercentile!=null?`Beats ${n.runtimePercentile}%`:"Runtime",h=n.memoryPercentile!=null?`Beats ${n.memoryPercentile}%`:"Optimal",L=[{label:"RUNTIME",value:x,sub:v},{label:"MEMORY",value:h,sub:"Percentile"}],O=60,z=515,F=82,E=50,B=495,G=L.map((I,A)=>({...I,x:O+A*(z+E),y:B,width:z,height:F}));return{width:t,height:i,themeId:s.id||"custom",header:{branding:"LEETCODE EFFECTS",problem:{raw:a,hidden:c,lines:l.lines,fontSize:l.fontSize,lineHeight:l.lineHeight,x:60,y:80,maxWidth:780},difficulty:{label:d.toUpperCase(),...p,x:1010,y:62,width:130,height:38}},strip:{cx:t/2,cy:280,width:1500,height:135,angleDeg:-10,background:o.background||{type:"solid",value:"#14141a"},accentColor:R(o.accentColor,"#1f4bff"),textColor:R(o.text?.color,"#ffffff"),fontKey:b,fontStack:_[b]||_.impact,mainText:m,mainFontSize:C,subText:T,subFontSize:19,image:o.image||null,watermarkText:m},stats:G,footer:{note:"VERIFIED VERDICT \xB7 NO PERSONAL DATA OR CODE"}}}function Ne(e,t,i=null){if(!t){if(typeof document>"u")return null;t=document.createElement("canvas")}t.width=e.width,t.height=e.height;let n=t.getContext("2d");if(!n)return t;n.fillStyle="#0f1015",n.fillRect(0,0,e.width,e.height);let r=n.createLinearGradient(0,0,e.width,e.height);r.addColorStop(0,"#151722"),r.addColorStop(1,"#090a0e"),n.fillStyle=r,n.fillRect(0,0,e.width,e.height),n.fillStyle="rgba(255, 255, 255, 0.035)";for(let a=12;a<e.width;a+=24)for(let l=12;l<e.height;l+=24)n.beginPath(),n.arc(a,l,1.5,0,Math.PI*2),n.fill();n.font="800 12px system-ui, -apple-system, sans-serif",n.fillStyle="#6f8dff",n.textAlign="left",n.textBaseline="top",n.fillText("LEETCODE EFFECTS \xB7 VICTORY CARD",e.header.problem.x,40),n.font=`900 ${e.header.problem.fontSize}px ${_.clean}`,n.fillStyle="#ffffff";let s=e.header.problem.y;for(let a of e.header.problem.lines)n.fillText(a,e.header.problem.x,s),s+=e.header.problem.lineHeight;let o=e.header.difficulty;n.save(),n.fillStyle=o.bg,n.strokeStyle=o.border,n.lineWidth=2,n.beginPath(),n.roundRect?n.roundRect(o.x,o.y,o.width,o.height,6):n.rect(o.x,o.y,o.width,o.height),n.fill(),n.stroke(),n.font="800 14px monospace",n.fillStyle=o.color,n.textAlign="center",n.textBaseline="middle",n.fillText(o.label,o.x+o.width/2,o.y+o.height/2),n.restore(),n.save(),n.translate(e.strip.cx,e.strip.cy),n.rotate(e.strip.angleDeg*Math.PI/180),n.fillStyle="rgba(0, 0, 0, 0.55)",n.fillRect(-e.strip.width/2,-e.strip.height/2+18,e.strip.width,e.strip.height),n.fillStyle=e.strip.accentColor,n.globalAlpha=.45,n.fillRect(-e.strip.width/2,-e.strip.height/2-14,e.strip.width,3),n.fillRect(-e.strip.width/2,e.strip.height/2+11,e.strip.width,3),n.globalAlpha=1,n.fillRect(-e.strip.width/2,-e.strip.height/2-8,e.strip.width,8),n.fillRect(-e.strip.width/2,e.strip.height/2,e.strip.width,8);let c=e.strip.background;if(c&&c.type==="gradient"&&Array.isArray(c.stops)&&c.stops.length>=2){let l=((Number.isFinite(c.angle)?c.angle:90)-90)*Math.PI/180,d=e.strip.width/2,p=-Math.cos(l)*d,u=-Math.sin(l)*(e.strip.height/2),m=Math.cos(l)*d,b=Math.sin(l)*(e.strip.height/2),C=n.createLinearGradient(p,u,m,b);c.stops.forEach((M,T)=>C.addColorStop(T/(c.stops.length-1),R(M,"#333"))),n.fillStyle=C}else n.fillStyle=R(c?.value||"#14141a");n.fillRect(-e.strip.width/2,-e.strip.height/2,e.strip.width,e.strip.height),n.fillStyle="rgba(255, 255, 255, 0.08)";for(let a=-e.strip.width/2;a<e.strip.width/2;a+=18)for(let l=-e.strip.height/2;l<e.strip.height/2;l+=18)n.beginPath(),n.arc(a,l,1.2,0,Math.PI*2),n.fill();n.strokeStyle="rgba(255, 255, 255, 0.12)",n.lineWidth=1.5;for(let a=-6;a<=6;a++){let l=a*90;n.beginPath(),n.moveTo(l-40,-e.strip.height/2),n.lineTo(l+40,e.strip.height/2),n.stroke()}if(n.font=`italic 900 ${e.strip.mainFontSize*1.5}px ${e.strip.fontStack}`,n.fillStyle="rgba(255, 255, 255, 0.06)",n.textAlign="center",n.textBaseline="middle",n.fillText(e.strip.watermarkText,0,-4),i)try{let l=e.strip.image?.position==="left"?-380:260;n.drawImage(i,l,-120/2,120,120)}catch{}n.font=`italic 900 ${e.strip.mainFontSize}px ${e.strip.fontStack}`,n.fillStyle=e.strip.textColor,n.textAlign="center",n.textBaseline="middle",n.fillText(e.strip.mainText,0,-10),n.font=`700 ${e.strip.subFontSize}px ${_.mono}`,n.fillStyle=e.strip.accentColor,n.fillText(e.strip.subText,0,36),n.restore();for(let a of e.stats)n.save(),n.fillStyle="#181a24",n.strokeStyle="#282b3c",n.lineWidth=2,n.beginPath(),n.roundRect?n.roundRect(a.x,a.y,a.width,a.height,4):n.rect(a.x,a.y,a.width,a.height),n.fill(),n.stroke(),n.font="800 11px system-ui, sans-serif",n.fillStyle="#83879a",n.textAlign="left",n.textBaseline="top",n.fillText(a.label,a.x+14,a.y+12),n.font="900 22px monospace",n.fillStyle="#f1efe8",n.fillText(a.value,a.x+14,a.y+28),n.font="700 11px system-ui, sans-serif",n.fillStyle="#6f8dff",n.fillText(a.sub,a.x+14,a.y+56),n.restore();return n.font="600 11px system-ui, -apple-system, sans-serif",n.fillStyle="#55586b",n.textAlign="center",n.textBaseline="bottom",n.fillText(e.footer.note,e.width/2,612),t}function Ie(e){return new Promise(t=>{if(!e||typeof e.toBlob!="function"){t(null);return}e.toBlob(i=>t(i),"image/png")})}function he(e,t="leetcode-effects-win.png"){if(typeof window>"u"||!e)return;let i=document.body||document.documentElement;if(!i)return;function n(s,o){let c=document.createElement("a");c.href=s,c.download=t,c.style.display="none",i.appendChild(c),c.click(),setTimeout(()=>{c.remove(),o&&o()},1500)}if(typeof FileReader<"u")try{let s=new FileReader;s.onload=()=>{n(s.result)},s.onerror=()=>{let o=URL.createObjectURL(e);n(o,()=>URL.revokeObjectURL(o))},s.readAsDataURL(e);return}catch{}let r=URL.createObjectURL(e);n(r,()=>URL.revokeObjectURL(r))}async function Ue(e,t="leetcode-effects-win.png"){if(typeof navigator<"u"&&navigator.clipboard?.write&&typeof ClipboardItem<"u")try{let i=new ClipboardItem({"image/png":e});return await navigator.clipboard.write([i]),{success:!0,method:"clipboard"}}catch(i){console.warn("[LeetCode Effects] Clipboard write failed, falling back to download:",i)}return he(e,t),{success:!0,method:"download"}}async function Lt(e){if(!e||typeof Image>"u")return null;let t=await V(e);return t?new Promise(i=>{let n=new Image;n.crossOrigin="anonymous",n.onload=()=>i(n),n.onerror=()=>i(null),n.src=t}):null}async function We(e={}){let{theme:t={},view:i={},settings:n={},container:r=document.body,onClose:s=()=>{}}=e,o={...n},c=await Lt(t.accepted?.strip?.image?.src||t.strip?.image?.src),a=document.createElement("div");a.className="share-modal-overlay",a.style.cssText=`
    position: fixed; inset: 0; z-index: 2147483647;
    background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    padding: 16px; box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif;
    pointer-events: auto !important;
  `;let l=document.createElement("div");l.className="share-modal-dialog",l.setAttribute("tabindex","-1"),l.style.cssText=`
    background: #15161c; color: #f1efe8;
    border: 3px solid #f1efe8; box-shadow: 8px 8px 0 #000;
    width: 100%; max-width: 680px; max-height: 90vh;
    display: flex; flex-direction: column; overflow: hidden;
    border-radius: 4px; box-sizing: border-box;
    pointer-events: auto !important; outline: none;
  `;let d=document.createElement("div");d.style.cssText=`
    display: flex; justify-content: space-between; align-items: center;
    padding: 12px 18px; border-bottom: 2px solid #282a36; background: #1c1d26;
  `;let p=document.createElement("div"),u=document.createElement("h3");u.textContent="Share Victory Card",u.style.cssText="margin:0;font-size:18px;font-weight:900;letter-spacing:.02em;text-transform:uppercase;";let m=document.createElement("p");m.textContent="1200x630 PNG \xB7 No usernames or personal code",m.style.cssText="margin:2px 0 0;font-size:11px;color:#8f92a3;",p.append(u,m);let b=document.createElement("button");b.type="button",b.textContent="\u2715",b.setAttribute("aria-label","Close dialog"),b.style.cssText=`
    background: none; border: none; color: #f1efe8; font-size: 20px;
    font-weight: bold; cursor: pointer; padding: 4px 8px; line-height: 1;
  `,d.append(p,b);let C=document.createElement("div");C.style.cssText="padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;";let M=document.createElement("label");M.style.cssText=`
    display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700;
    cursor: pointer; user-select: none;
  `;let T=document.createElement("input");T.type="checkbox",T.checked=!!o.hideProblemName;let x=document.createElement("span");x.textContent="Hide problem name (Privacy Mode)",M.append(T,x);let v=document.createElement("div");v.style.cssText=`
    background: #090a0f; border: 2px solid #282a36; border-radius: 4px;
    display: flex; justify-content: center; align-items: center; overflow: hidden;
    box-shadow: inset 0 2px 8px rgba(0,0,0,0.6);
  `;let h=document.createElement("img");h.alt="Share card preview",h.style.cssText="width: 100%; height: auto; display: block; border-radius: 2px;",v.appendChild(h);let L=document.createElement("div");L.style.cssText=`
    display: none; padding: 8px 12px; font-size: 12px; font-weight: 700;
    border-radius: 3px; text-align: center;
  `,C.append(M,v,L);let O=document.createElement("div");O.style.cssText=`
    display: flex; justify-content: flex-end; align-items: center; gap: 10px;
    padding: 12px 18px; border-top: 2px solid #282a36; background: #1c1d26;
  `;let z=document.createElement("button");z.type="button",z.textContent="Copy Image",z.style.cssText=`
    background: #1f4bff; color: #fff; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `;let F=document.createElement("button");F.type="button",F.textContent="Download PNG",F.style.cssText=`
    background: #2a2d3d; color: #f1efe8; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `,O.append(F,z),l.append(d,C,O),a.appendChild(l),r.appendChild(a);try{l.focus()}catch{}let E=null,B=null,I=`leetcode-${i.slug||"problem"}-win.png`;async function A(){let g=_e({theme:t,view:i,settings:o}),P=document.createElement("canvas");Ne(g,P,c),E=await Ie(P),E&&(B&&URL.revokeObjectURL(B),B=URL.createObjectURL(E),h.src=B)}await A();function j(g,P=!1){L.style.display="block",L.textContent=g,L.style.background=P?"#ff375f":"#00b8a3",L.style.color="#fff",setTimeout(()=>{L.style.display="none"},4e3)}T.addEventListener("change",async g=>{o.hideProblemName=g.target.checked;try{await U({hideProblemName:g.target.checked})}catch{}await A()}),z.addEventListener("click",async()=>{if(!E)return;z.disabled=!0;let g=await Ue(E,I);z.disabled=!1,g.method==="clipboard"?j("Copied image to clipboard!"):j("Saved PNG to downloads (clipboard unavailable)")}),F.addEventListener("click",()=>{E&&(he(E,I),j("Downloaded PNG!"))});function w(){window.removeEventListener("keydown",S,!0),B&&(URL.revokeObjectURL(B),B=null),a.remove(),s()}function S(g){g.key==="Escape"&&(g.preventDefault(),g.stopPropagation(),w())}return b.addEventListener("click",g=>{g.preventDefault(),g.stopPropagation(),w()}),a.addEventListener("click",g=>{g.target===a&&(g.preventDefault(),g.stopPropagation(),w())}),window.addEventListener("keydown",S,!0),{close:w}}var k=e=>document.getElementById(e),y=null,N=[],Ve={problem:"Two Sum",difficulty:"Easy",verdict:"accepted",verdictLabel:"Accepted",runtime:"2 ms",runtimePercentile:98.4,memoryPercentile:84.1,attempt:1};async function He(){y=await ae(),N=await ke(y),k("muted")&&(k("muted").checked=!!y.muted),k("voiceEnabled")&&(k("voiceEnabled").checked=!!y.voiceEnabled),qe(k("popupAcceptedTheme"),N,y.acceptedThemeId),qe(k("popupRejectedTheme"),N,y.rejectedThemeId)}function qe(e,t,i){if(e){e.replaceChildren();for(let n of t){let r=document.createElement("option");r.value=n.id,r.textContent=n.name,e.appendChild(r)}e.value=i}}(async()=>{await He(),k("muted")?.addEventListener("change",async r=>{y=await U({muted:r.target.checked})}),k("voiceEnabled")?.addEventListener("change",async r=>{y=await U({voiceEnabled:r.target.checked})}),k("popupAcceptedTheme")?.addEventListener("change",async r=>{y=await U({acceptedThemeId:r.target.value})}),k("popupRejectedTheme")?.addEventListener("change",async r=>{y=await U({rejectedThemeId:r.target.value})}),k("btnShareLastWin")?.addEventListener("click",async()=>{let r=await be();if(!r){let o=k("popupNotice");o&&(o.textContent="No wins recorded yet! Solve a problem on LeetCode first.",o.style.display="block",setTimeout(()=>{o.style.display="none"},3500));return}let s=N.find(o=>o.id===r.themeId)||N.find(o=>o.id===y.acceptedThemeId)||N[0];We({theme:s,view:r,settings:y})}),k("btnPreview")?.addEventListener("click",async()=>{let r=N.find(s=>s.id===y.acceptedThemeId)||N[0];if(r?.accepted){let s=y.voiceEnabled&&y.voiceLayering!=="sfx-only";(y.voiceLayering!=="voice-only"||!y.voiceEnabled)&&Be(r.accepted.sound,y);let o=null;if(s){let c=await Fe(y),a=De({personas:c,selectedIds:y.voiceIds,mode:y.voiceMode,side:"accepted",view:Ve,effects:[],overrides:y.voiceOverrides});if(a){let l=y.voiceLayering==="both"?350:0;o=new Promise(d=>{setTimeout(async()=>{try{await Re(a,y)}finally{d()}},l)})}}await Oe("accepted",r.accepted,Ve,{settings:y,effects:[],holdUntil:o})}});let e=k("btnToggleThemes"),t=k("themeSelectGroup"),i=k("themeToggleState");e?.addEventListener("click",()=>{let s=!(e.getAttribute("aria-expanded")==="true");e.setAttribute("aria-expanded",String(s)),t&&(t.hidden=!s),i&&(i.textContent=s?"Hide \u25B2":"Show \u25BC")});let n=(r="")=>{let s=r?`options.html#${r}`:"options.html",o=chrome.runtime?.getURL?chrome.runtime.getURL(s):s;chrome.tabs&&chrome.tabs.create?chrome.tabs.create({url:o}):chrome.runtime?.openOptionsPage?chrome.runtime.openOptionsPage():window.open(o)};k("btnCustomize")?.addEventListener("click",()=>n("studio")),k("settings")?.addEventListener("click",()=>n()),ye(()=>{He()})})();})();
