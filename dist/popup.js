(()=>{var Me={enabled:!0,muted:!1,volume:.8,reducedMotion:!1,durationScale:1,themeMode:"fixed",acceptedThemeId:"anime-studio",rejectedThemeId:"anime-studio",separateWinLossThemes:!1,verdictThemes:{},verdictSounds:{},voiceEnabled:!0,voiceMode:"random",voiceIds:["deep-commander"],voiceLayering:"both",voiceVolume:1,voiceLocalOnly:!1,personaTuning:{},voiceOverrides:{},customThemes:[],customPersonas:[],customSounds:[],hideProblemName:!1,screenShake:!0,safeMode:!1,calmAnimations:!1,hasSeenAccessibilityNotice:!1,hasSeenHowItWorks:!1},tt=t=>new Promise(e=>{if(typeof chrome>"u"||!chrome.storage?.local){e(void 0);return}chrome.storage.local.get(t,i=>e(i?i[t]:void 0))}),it=(t,e)=>new Promise(i=>{if(typeof chrome>"u"||!chrome.storage?.local){i();return}chrome.storage.local.set({[t]:e},i)});function Le(t){if(!t||typeof t!="object")return{...Me};let e={...Me,...t};if(t.calmAnimations!==void 0){let i=!!t.calmAnimations;e.calmAnimations=i,e.safeMode=i,e.reducedMotion=i,e.screenShake=!i}else if(t.safeMode!==void 0||t.reducedMotion!==void 0||t.screenShake!==void 0){let i=!!(t.safeMode||t.reducedMotion||t.screenShake===!1);e.calmAnimations=i,e.safeMode=i,e.reducedMotion=i,e.screenShake=!i}else e.calmAnimations=!1,e.safeMode=!1,e.reducedMotion=!1,e.screenShake=!0;return t.separateWinLossThemes!==void 0?e.separateWinLossThemes=!!t.separateWinLossThemes:e.separateWinLossThemes=!!(t.acceptedThemeId&&t.rejectedThemeId&&t.acceptedThemeId!==t.rejectedThemeId),t.voiceMode==="fixed"&&Array.isArray(t.voiceIds)&&t.voiceIds.length>1?(e.voiceIds=[t.voiceIds[0]],e.voiceMode="random"):Array.isArray(t.voiceIds)&&t.voiceIds.length>0?e.voiceIds=[...t.voiceIds]:e.voiceIds=["deep-commander"],e}async function J(){let t=await tt("settings");return Le(t)}async function ue(t){let i={...await J(),...t};"calmAnimations"in t&&(i.safeMode=!!t.calmAnimations,i.reducedMotion=!!t.calmAnimations,i.screenShake=!t.calmAnimations);let n=Le(i);return await it("settings",n),n}function je(t){typeof chrome<"u"&&chrome.storage?.onChanged&&chrome.storage.onChanged.addListener((e,i)=>i==="local"&&t(e))}var Pe=new Set(["impact","brush","serif","mono","clean"]),Ce=["builtin:","tts:","assets/","idb:","data:image/"],Ee=["builtin:","tts:","assets/","idb:","data:audio/"],pe=new Set(["rocket","thunderstorm","tornado","volcanic-eruption","earthquake","tsunami","blizzard","meteor-shower","sandstorm","aurora-night","lunar-landing","orbital-sunrise","ocean-sunset","mountain-sunrise","hyperspace-jump","deep-sea","neon-coast-sunset","palm-street-night","getaway-drive","beachfront-cruise","skyline-searchlights","none"]),nt=2*1024*1024,at=5*1024*1024,st=8*1024*1024;function E(t){return typeof t!="string"?!1:/<[a-z/!]|<!/i.test(t)||t.includes("<")||t.includes(">")}function R(t){if(typeof t!="string"||!t.trim()||t.length>60)return!1;let e=t.trim().toLowerCase();return e.includes("<")||e.includes(">")||e.includes("url")||e.includes("javascript")||e.includes("expression")||e.includes("(")&&!/^(rgb|rgba|hsl|hsla)\(/.test(e)?!1:typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("color",t):/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(e)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(e)||/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(e)?!0:new Set(["transparent","currentcolor","black","white","red","green","blue","yellow","orange","purple","gray","grey","cyan","magenta","silver","maroon","navy","teal","olive","lime","aqua","fuchsia","gold","indigo","pink","violet","crimson","coral","khaki","plum","salmon","tan","turquoise","lavender","beige","azure","ivory","wheat"]).has(e)}function Fe(t){if(typeof t!="string")return 0;let e=t.indexOf(",");if(e===-1)return 0;let i=t.slice(e+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function fe(t){if(typeof t!="string")return!0;let e=t.trim().toLowerCase();return e.startsWith("http:")||e.startsWith("https:")||e.startsWith("//")||e.startsWith("file:")||e.startsWith("javascript:")||e.startsWith("blob:")}function $e(t,e,i){if(t==null)return;if(typeof t=="string"){!pe.has(t)&&!/^[a-z0-9-]{2,40}$/.test(t)&&i.push(`${e} must be a known scene engine or valid identifier`);return}if(typeof t!="object"||Array.isArray(t)){i.push(`${e} must be a string or object`);return}let n=t.engine||t.id;n!==void 0&&(typeof n!="string"||!pe.has(n)&&!/^[a-z0-9-]{2,40}$/.test(n))&&i.push(`${e}.engine must be one of: ${[...pe].join(", ")}`),t.intensity!==void 0&&(typeof t.intensity!="number"||t.intensity<0||t.intensity>1)&&i.push(`${e}.intensity must be a number between 0 and 1`);let a=(s,o)=>{if(!(!s||typeof s!="object"))for(let[r,d]of Object.entries(s))typeof d=="string"?(E(d)&&i.push(`${o}.${r} must not contain HTML markup or tags`),fe(d)&&i.push(`${o}.${r} contains disallowed URL scheme`)):typeof d=="object"&&d!==null&&a(d,`${o}.${r}`)};a(t,e)}function rt(t,e,i){if(t!=null){if(typeof t!="object"||Array.isArray(t)){i.push(`${e} must be an object`);return}t.particles!==void 0&&(typeof t.particles!="string"||E(t.particles))&&i.push(`${e}.particles must be a string without HTML markup`),t.density!==void 0&&(typeof t.density!="number"||t.density<0||t.density>5)&&i.push(`${e}.density must be a number between 0 and 5`)}}function he(t){let e=[];if(!t||typeof t!="object"||Array.isArray(t))return{ok:!1,errors:["Theme is not an object"]};if(t.schema!==1&&t.schema!==1.1&&t.schema!=="1.1"&&e.push("schema must be 1 or 1.1"),(typeof t.id!="string"||!/^[a-z0-9-]{2,40}$/.test(t.id))&&e.push("id must be 2-40 chars: a-z, 0-9, -"),typeof t.name!="string"||!t.name.trim()?e.push("name is required"):t.name.length>40?e.push("name must not exceed 40 characters"):E(t.name)&&e.push("name must not contain HTML markup or tags"),t.description!==void 0&&(typeof t.description!="string"||!t.description.trim()?e.push("description must be a non-empty string"):t.description.length>200?e.push("description must not exceed 200 characters"):E(t.description)&&e.push("description must not contain HTML markup or tags")),t.author!==void 0&&(typeof t.author!="string"||!t.author.trim()?e.push("author must be a non-empty string"):t.author.length>40?e.push("author must not exceed 40 characters"):E(t.author)&&e.push("author must not contain HTML markup or tags")),t.version!==void 0&&(typeof t.version!="string"||t.version.length>20)&&e.push("version must be a string up to 20 characters"),t.tags!==void 0)if(!Array.isArray(t.tags)||t.tags.some(n=>typeof n!="string"))e.push("tags must be an array of strings");else if(t.tags.length>20)e.push("tags must not contain more than 20 items");else for(let n of t.tags)!n.trim()||n.length>30?e.push("each tag must be 1 to 30 characters"):E(n)&&e.push("tags must not contain HTML markup or tags");t.scene!==void 0&&$e(t.scene,"scene",e);let i=0;for(let n of["accepted","rejected"]){let a=t[n];if(!a||typeof a!="object"||Array.isArray(a)){e.push(`${n} section is missing or invalid`);continue}if(a.scene!==void 0&&$e(a.scene,`${n}.scene`,e),a.motion!==void 0&&rt(a.motion,`${n}.motion`,e),!a.strip||typeof a.strip!="object"||Array.isArray(a.strip)){e.push(`${n}.strip is required`);continue}if(!a.strip.text||typeof a.strip.text!="object"||Array.isArray(a.strip.text))e.push(`${n}.strip.text is required`);else{let s=a.strip.text;typeof s.main!="string"||!s.main.trim()?e.push(`${n}.strip.text.main is required`):s.main.length>60?e.push(`${n}.strip.text.main must not exceed 60 characters`):E(s.main)&&e.push(`${n}.strip.text.main must not contain HTML markup or tags`),s.sub!==void 0&&(typeof s.sub!="string"?e.push(`${n}.strip.text.sub must be a string`):s.sub.length>100?e.push(`${n}.strip.text.sub must not exceed 100 characters`):E(s.sub)&&e.push(`${n}.strip.text.sub must not contain HTML markup or tags`)),s.subFallback!==void 0&&(typeof s.subFallback!="string"?e.push(`${n}.strip.text.subFallback must be a string`):s.subFallback.length>60?e.push(`${n}.strip.text.subFallback must not exceed 60 characters`):E(s.subFallback)&&e.push(`${n}.strip.text.subFallback must not contain HTML markup or tags`)),s.font!==void 0&&!Pe.has(s.font)&&e.push(`${n}.strip.text.font must be one of: ${[...Pe].join(", ")}`),s.color!==void 0&&!R(s.color)&&e.push(`${n}.strip.text.color must be a valid, safe CSS color`)}if(a.strip.background!==void 0){let s=a.strip.background;if(!s||typeof s!="object"||Array.isArray(s))e.push(`${n}.strip.background must be an object`);else if(s.type==="gradient")if(s.angle!==void 0&&(typeof s.angle!="number"||s.angle<0||s.angle>360)&&e.push(`${n}.strip.background.angle must be between 0 and 360`),!Array.isArray(s.stops)||s.stops.length<2||s.stops.length>6)e.push(`${n}.strip.background.stops must be an array of 2 to 6 colors`);else for(let o of s.stops)R(o)||e.push(`${n}.strip.background stop '${o}' is not a valid CSS color`);else s.type==="solid"||s.value?(!s.value||!R(s.value))&&e.push(`${n}.strip.background.value must be a valid CSS color`):e.push(`${n}.strip.background.type must be 'solid' or 'gradient'`)}if(a.strip.accentColor!==void 0&&!R(a.strip.accentColor)&&e.push(`${n}.strip.accentColor must be a valid, safe CSS color`),a.strip.image!==void 0&&a.strip.image!==null){let s=a.strip.image;if(!s||typeof s!="object"||Array.isArray(s))e.push(`${n}.strip.image must be an object or null`);else if(s.position!==void 0&&s.position!=="left"&&s.position!=="right"&&e.push(`${n}.strip.image.position must be 'left' or 'right'`),typeof s.src!="string"||!s.src.trim())e.push(`${n}.strip.image.src is required`);else if(fe(s.src))e.push(`${n}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Ce.some(o=>s.src.startsWith(o)))e.push(`${n}.strip.image.src prefix must be one of: ${Ce.join(", ")}`);else if(s.src.startsWith("data:image/")){let o=Fe(s.src);if(i+=o,o>nt&&e.push(`${n}.strip.image exceeds 2 MB limit (${Math.round(o/1024)} KB)`),s.src.startsWith("data:image/svg+xml"))try{let r=s.src.indexOf(","),d=atob(s.src.slice(r+1));/<script|onload|onerror|onclick|javascript:/i.test(d)&&e.push(`${n}.strip.image SVG contains executable scripts or event handlers`)}catch{e.push(`${n}.strip.image invalid base64 SVG data`)}}}if(a.overlay!==void 0&&(!a.overlay||typeof a.overlay!="object"||Array.isArray(a.overlay)?e.push(`${n}.overlay must be an object`):a.overlay.tint!==void 0&&!R(a.overlay.tint)&&e.push(`${n}.overlay.tint must be a valid CSS color`)),a.sound!==void 0){if(!a.sound||typeof a.sound!="object"||Array.isArray(a.sound))e.push(`${n}.sound must be an object`);else if(a.sound.volume!==void 0&&(typeof a.sound.volume!="number"||a.sound.volume<0||a.sound.volume>1)&&e.push(`${n}.sound.volume must be between 0 and 1`),a.sound.sources!==void 0)if(!Array.isArray(a.sound.sources))e.push(`${n}.sound.sources must be an array`);else if(a.sound.sources.length>10)e.push(`${n}.sound.sources cannot exceed 10 items`);else for(let s of a.sound.sources){let o=typeof s=="string"?s:s?.src;if(typeof o!="string"||!o.trim()){e.push(`${n}.sound.sources item requires a non-empty 'src'`);continue}if(fe(o))e.push(`${n}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Ee.some(r=>o.startsWith(r)))e.push(`${n}.sound.sources item prefix must be one of: ${Ee.join(", ")}`);else if(o.startsWith("data:audio/")){let r=Fe(o);i+=r,r>at&&e.push(`${n}.sound.sources audio exceeds 5 MB limit (${Math.round(r/1024)} KB)`)}s&&typeof s=="object"?(s.start!==void 0&&(typeof s.start!="number"||s.start<0)&&e.push(`${n}.sound.sources start must be a non-negative number`),s.end!==void 0&&(typeof s.end!="number"||s.start!==void 0&&s.end<=s.start)&&e.push(`${n}.sound.sources end must be greater than start`),s.volume!==void 0&&(typeof s.volume!="number"||s.volume<0||s.volume>1)&&e.push(`${n}.sound.sources volume must be between 0 and 1`)):typeof s!="string"&&e.push(`${n}.sound.sources items must be strings or source objects`)}}}return i>st&&e.push(`Total embedded media (${Math.round(i/(1024*1024))} MB) exceeds 8 MB cap`),{ok:e.length===0,errors:e}}var Z=null;async function ot(){if(Z)return Z;let t=await(await fetch(chrome.runtime.getURL("themes/index.json"))).json();return Z=(await Promise.all(t.themes.map(async i=>(await fetch(chrome.runtime.getURL(`themes/presets/${i}.json`))).json()))).filter(i=>he(i).ok),Z}async function me(t={}){let e=await ot(),i=(t.customThemes||[]).filter(n=>he(n).ok);return[...e,...i]}var ct="leetcode-effects",ye="assets";function lt(){return new Promise((t,e)=>{let i=indexedDB.open(ct,1);i.onupgradeneeded=()=>i.result.createObjectStore(ye),i.onsuccess=()=>t(i.result),i.onerror=()=>e(i.error)})}var ge=new Map;async function W(t){if(!t||typeof t!="string")return null;if(ge.has(t))return ge.get(t);let e=null;try{if(t.startsWith("data:image/")||t.startsWith("data:audio/"))e=t;else if(t.startsWith("idb:")){let i=await lt(),n=await new Promise(a=>{let s=i.transaction(ye).objectStore(ye).get(t.slice(4));s.onsuccess=()=>a(s.result),s.onerror=()=>a(null)});n&&(e=URL.createObjectURL(n))}else t.startsWith("assets/")&&(e=chrome.runtime.getURL(t))}catch{return null}return e&&ge.set(t,e),e}var be={impact:"Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",brush:"'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",serif:"Georgia, 'Times New Roman', 'Noto Serif JP', serif",mono:"'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",clean:"system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif"};function B(t,e="#ffffff"){return typeof t!="string"||t.length>80?e:typeof CSS>"u"||CSS.supports("color",t)?t:e}function _e(t){if(!t)return"#222222";if(t.type==="gradient"){let e=(Array.isArray(t.stops)?t.stops:[]).slice(0,6).map(n=>B(n,"#444444"));for(;e.length<2;)e.push(e[0]||"#444444");return`linear-gradient(${Number.isFinite(t.angle)?t.angle:90}deg, ${e.join(", ")})`}return B(t.value,"#222222")}var dt=(t,e=60)=>String(t).slice(0,e);function ee(t,e){return dt(String(t).replace(/\{(\w+)\}/g,(i,n)=>e[n]==null?"\u2014":String(e[n])))}var ut=["samantha","victoria","karen","moira","tessa","fiona","kyoko","nanami","ayumi","haruka","sayaka","amelie","anna","milena","lekha","ava","allison","serena","susan","veena","heera","kalpana","yuna","sun-hi","zira","hazel","eva","katja","hortense","julie","hedda","elsa","helena","cosimo","chitra","libby","sonia","maisie","kate","stephanie","mia","alice","google uk english female","google us english","google \u65E5\u672C\u8A9E","google fran\xE7ais","google espa\xF1ol","google deutsch","google \u0939\u093F\u0928\u094D\u0926\u0940","google \uD55C\uAD6D\uC758","#female"],pt=["daniel","alex","fred","otoya","ichiro","keita","sinji","thomas","tarik","yuri","rishi","tom","oliver","david","mark","george","richard","james","ravi","hemant","stefan","paul","valluvar","madhur","seung","google uk english male","#male"];function Be(t){let e=t.toLowerCase();return/\b(female|woman|girl)\b/.test(e)?!0:ut.some(i=>e.includes(i))}function ft(t){let e=t.toLowerCase();return Be(t)?!1:/\b(male|man|boy)\b/.test(e)?!0:pt.some(i=>e.includes(i))}function ze(t){return String(t||"").toLowerCase().replace(/_/g,"-")}function ht(t,e={}){let i=ze(e.lang||"en-US"),n=i.split("-")[0],a=ze(t.lang),s=a.split("-")[0],o=String(t.name||"").toLowerCase(),r=0;if(a===i)r+=15;else if(s===n)r+=10;else return-1;for(let l of e.hints||[]){let h=String(l||"").toLowerCase().trim();h&&o.includes(h)&&(r+=8)}let d=Be(o),u=ft(o);return e.gender==="female"?d?r+=6:u&&(r-=6):e.gender==="male"&&(u?r+=6:d&&(r-=6)),(o.includes("natural")||o.includes("online (natural)"))&&(r+=4),i==="en-gb"&&e.gender==="female"&&(o.includes("uk")||o.includes("united kingdom")||o.includes("great britain")||o.includes("british"))&&(r+=3),t.localService&&(r+=2),r}function Ie(t,e={}){if(!Array.isArray(t)||!t.length)return null;let i=null,n=-1;for(let a of t){if(!a||e.localOnly&&a.localService===!1)continue;let s=ht(a,e);s>n&&(i=a,n=s)}return i}function qe(t,e=null,i=Math.random){if(!Array.isArray(t)||t.length===0)return null;if(t.length===1)return t[0];let n=d=>d&&typeof d=="object"?d.src:d,a=n(e),s=t.filter(d=>n(d)!==a),o=s.length>0?s:t,r=Math.floor(i()*o.length);return o[r]}var v=null,Ve=!1,M=null,x=null,N=new Set,F=new Set,ae=new Set,Oe=null;function Re(t){Ve||(Ve=!0,console.debug("[LeetCode Effects] sound blocked or failed:",t))}function mt(t){if(!M&&typeof t.createDynamicsCompressor=="function")try{M=t.createDynamicsCompressor(),M.threshold.setValueAtTime(-12,t.currentTime),M.knee.setValueAtTime(10,t.currentTime),M.ratio.setValueAtTime(12,t.currentTime),M.attack.setValueAtTime(.003,t.currentTime),M.release.setValueAtTime(.25,t.currentTime),M.connect(t.destination)}catch{M=null}if(!x&&typeof t.createGain=="function")try{x=t.createGain(),x.gain.setValueAtTime(1,t.currentTime),M?x.connect(M):x.connect(t.destination)}catch{x=null}}function We(){return!v&&typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)&&(v=new(window.AudioContext||window.webkitAudioContext)),v&&v.state==="suspended"&&v.resume().catch(t=>Re(t)),v&&mt(v),v}function c(t,e,{f:i,t:n=0,d:a=.2,type:s="sine",g:o=.5,slideTo:r=null}){let d=t.createOscillator(),u=t.createGain();d.type=s,d.frequency.setValueAtTime(i,t.currentTime+n),r&&d.frequency.exponentialRampToValueAtTime(Math.max(1,r),t.currentTime+n+a),u.gain.setValueAtTime(1e-4,t.currentTime+n),u.gain.exponentialRampToValueAtTime(o,t.currentTime+n+.015),u.gain.exponentialRampToValueAtTime(1e-4,t.currentTime+n+a),d.connect(u).connect(e),d.start(t.currentTime+n),d.stop(t.currentTime+n+a+.05)}function p(t,e,{t:i=0,d:n=.2,g:a=.4,filterFreq:s=null,filterType:o="lowpass"}){let r=t.createBuffer(1,Math.floor(t.sampleRate*n),t.sampleRate),d=r.getChannelData(0);for(let h=0;h<d.length;h++)d[h]=(Math.random()*2-1)*(1-h/d.length);let u=t.createBufferSource(),l=t.createGain();if(u.buffer=r,l.gain.setValueAtTime(1e-4,t.currentTime+i),l.gain.exponentialRampToValueAtTime(a,t.currentTime+i+.01),l.gain.exponentialRampToValueAtTime(1e-4,t.currentTime+i+n),s){let h=t.createBiquadFilter();h.type=o,h.frequency.setValueAtTime(s,t.currentTime+i),u.connect(h).connect(l).connect(e)}else u.connect(l).connect(e);u.start(t.currentTime+i)}var Ne={"victory-rise":(t,e)=>[523,659,784,1047].forEach((i,n)=>c(t,e,{f:i,t:n*.09,d:.35,type:"square",g:.22})),"victory-chime":(t,e)=>[880,1320,1760].forEach((i,n)=>c(t,e,{f:i,t:n*.12,d:.7,type:"sine",g:.3})),"ko-hit":(t,e)=>{p(t,e,{d:.25,g:.6}),c(t,e,{f:140,d:.5,type:"sawtooth",g:.6,slideTo:40}),c(t,e,{f:880,t:.18,d:.5,type:"triangle",g:.3})},"level-up":(t,e)=>[392,523,659,784,1047,1319].forEach((i,n)=>c(t,e,{f:i,t:n*.07,d:.25,type:"triangle",g:.3})),"defeat-down":(t,e)=>[392,349,311,262].forEach((i,n)=>c(t,e,{f:i,t:n*.18,d:.4,type:"sawtooth",g:.22})),"defeat-buzz":(t,e)=>{c(t,e,{f:110,d:.5,type:"square",g:.3}),c(t,e,{f:104,d:.5,type:"square",g:.3})},glitch:(t,e)=>{for(let i=0;i<6;i++)p(t,e,{t:i*.05,d:.04,g:.25}),c(t,e,{f:200+Math.random()*1200,t:i*.05,d:.04,type:"square",g:.15})},fanfare:(t,e)=>{[{f:261.6,t:0,d:.18,type:"triangle",g:.3},{f:329.6,t:.09,d:.18,type:"triangle",g:.3},{f:392,t:.18,d:.18,type:"triangle",g:.3},{f:523.3,t:.28,d:.55,type:"sawtooth",g:.35},{f:659.3,t:.32,d:.5,type:"sawtooth",g:.25},{f:1046.5,t:.36,d:.7,type:"sine",g:.3}].forEach(n=>c(t,e,n))},"power-up":(t,e)=>{c(t,e,{f:220,slideTo:1320,t:0,d:.45,type:"sawtooth",g:.3}),c(t,e,{f:440,slideTo:1760,t:.05,d:.45,type:"sine",g:.25});for(let i=0;i<5;i++)c(t,e,{f:880+i*220,t:.15+i*.05,d:.1,type:"triangle",g:.2})},"katana-slash":(t,e)=>{p(t,e,{t:0,d:.18,g:.7,filterFreq:1800,filterType:"highpass"}),c(t,e,{f:2800,slideTo:600,t:.02,d:.16,type:"sawtooth",g:.45}),c(t,e,{f:1400,t:.08,d:.3,type:"sine",g:.25})},"coin-cascade":(t,e)=>{[{f1:987,f2:1318,t:0},{f1:1108,f2:1480,t:.1},{f1:1244,f2:1661,t:.2},{f1:1318,f2:2093,t:.3}].forEach(({f1:n,f2:a,t:s})=>{c(t,e,{f:n,t:s,d:.12,type:"sine",g:.25}),c(t,e,{f:a,t:s+.04,d:.25,type:"square",g:.2})})},"boss-ko":(t,e)=>{p(t,e,{t:0,d:.4,g:.75}),c(t,e,{f:110,slideTo:28,t:0,d:.7,type:"sawtooth",g:.7}),c(t,e,{f:60,slideTo:22,t:.05,d:1,type:"sine",g:.8}),c(t,e,{f:1760,slideTo:220,t:.12,d:.6,type:"triangle",g:.25})},"airhorn-burst":(t,e)=>{[0,.14,.28].forEach(n=>{c(t,e,{f:466.16,t:n,d:.11,type:"sawtooth",g:.35}),c(t,e,{f:587.33,t:n,d:.11,type:"square",g:.25}),c(t,e,{f:698.46,t:n,d:.11,type:"sawtooth",g:.25}),c(t,e,{f:932.33,t:n,d:.11,type:"sine",g:.2})})},"dramatic-sting":(t,e)=>{c(t,e,{f:130.81,t:0,d:.7,type:"sawtooth",g:.4}),c(t,e,{f:155.56,t:0,d:.7,type:"sawtooth",g:.4}),c(t,e,{f:185,t:0,d:.7,type:"sawtooth",g:.4}),c(t,e,{f:65.41,slideTo:30,t:0,d:.8,type:"sine",g:.6}),p(t,e,{t:0,d:.2,g:.3})},"sad-trombone":(t,e)=>{[{f:293.66,slideTo:277.18,t:0,d:.28},{f:277.18,slideTo:261.63,t:.32,d:.28},{f:261.63,slideTo:246.94,t:.64,d:.32},{f:246.94,slideTo:185,t:1,d:.65}].forEach(n=>c(t,e,{...n,type:"sawtooth",g:.28}))},"record-scratch":(t,e)=>{p(t,e,{t:0,d:.08,g:.6,filterFreq:1200,filterType:"bandpass"}),c(t,e,{f:900,slideTo:180,t:.02,d:.12,type:"sawtooth",g:.4}),p(t,e,{t:.12,d:.14,g:.7,filterFreq:700,filterType:"lowpass"}),c(t,e,{f:550,slideTo:90,t:.14,d:.15,type:"square",g:.35})},heartbeat:(t,e)=>{c(t,e,{f:65,slideTo:40,t:0,d:.16,type:"sine",g:.7}),c(t,e,{f:52,slideTo:34,t:.22,d:.18,type:"sine",g:.6})},thunder:(t,e)=>{p(t,e,{t:0,d:.18,g:.85}),p(t,e,{t:.08,d:1.1,g:.6,filterFreq:320,filterType:"lowpass"}),c(t,e,{f:75,slideTo:25,t:.04,d:.9,type:"triangle",g:.5})},"laser-blast":(t,e)=>{c(t,e,{f:2400,slideTo:120,t:0,d:.22,type:"sawtooth",g:.4}),c(t,e,{f:1800,slideTo:90,t:.03,d:.2,type:"sine",g:.3})},"pixel-jump":(t,e)=>{c(t,e,{f:160,slideTo:640,t:0,d:.15,type:"square",g:.3})},"retro-game-over":(t,e)=>{[{f:523.25,t:0,d:.18},{f:392,t:.18,d:.18},{f:311.13,t:.36,d:.22},{f:261.63,t:.58,d:.45}].forEach(n=>c(t,e,{...n,type:"square",g:.25}))},"magic-sparkle":(t,e)=>{[1046.5,1318.5,1567.98,2093,2637].forEach((i,n)=>{c(t,e,{f:i,t:n*.07,d:.35,type:"sine",g:.25})})},"sub-drop":(t,e)=>{c(t,e,{f:130,slideTo:32,t:0,d:.85,type:"sine",g:.8})},"zen-gong":(t,e)=>{[185,370,555,925].forEach((i,n)=>{c(t,e,{f:i,t:0,d:1.4-n*.2,type:"sine",g:.35/(n+1)})}),p(t,e,{t:0,d:.08,g:.3,filterFreq:600,filterType:"lowpass"})},"speed-whoosh":(t,e)=>{p(t,e,{t:0,d:.28,g:.5,filterFreq:1400,filterType:"bandpass"}),c(t,e,{f:280,slideTo:720,t:0,d:.15,type:"sine",g:.2}),c(t,e,{f:720,slideTo:180,t:.15,d:.15,type:"sine",g:.15})},"buzzer-deny":(t,e)=>{c(t,e,{f:115,t:0,d:.38,type:"sawtooth",g:.35}),c(t,e,{f:122,t:0,d:.38,type:"sawtooth",g:.35})},"applause-burst":(t,e)=>{p(t,e,{t:0,d:.85,g:.45,filterFreq:2200,filterType:"bandpass"});for(let i=0;i<6;i++)c(t,e,{f:600+Math.random()*400,t:.1+i*.1,d:.08,type:"triangle",g:.15})},"combo-ping":(t,e)=>{c(t,e,{f:1760,slideTo:1700,t:0,d:.22,type:"sine",g:.35}),c(t,e,{f:3520,t:0,d:.08,type:"triangle",g:.15})},"cyber-glitch":(t,e)=>{for(let i=0;i<7;i++){let n=180+i*230%1600;c(t,e,{f:n,t:i*.04,d:.035,type:i%2===0?"square":"sawtooth",g:.2}),p(t,e,{t:i*.04,d:.03,g:.18})}},"weather-thunder":(t,e)=>{p(t,e,{t:0,d:.15,g:.8}),p(t,e,{t:.05,d:1.4,g:.65,filterFreq:260,filterType:"lowpass"}),c(t,e,{f:80,slideTo:22,t:.04,d:1.2,type:"triangle",g:.55}),c(t,e,{f:45,slideTo:18,t:.2,d:1.5,type:"sine",g:.6})},"weather-rain":(t,e)=>{p(t,e,{t:0,d:1.2,g:.35,filterFreq:2400,filterType:"bandpass"});for(let i=0;i<6;i++)p(t,e,{t:i*.15,d:.08,g:.2,filterFreq:3200,filterType:"highpass"})},"weather-wind-howl":(t,e)=>{p(t,e,{t:0,d:1.5,g:.4,filterFreq:600,filterType:"bandpass"}),c(t,e,{f:380,slideTo:520,t:.1,d:.8,type:"sine",g:.2}),c(t,e,{f:520,slideTo:340,t:.8,d:.7,type:"sine",g:.2})},"weather-sandstorm":(t,e)=>{p(t,e,{t:0,d:1.4,g:.5,filterFreq:1800,filterType:"highpass"}),p(t,e,{t:.1,d:1.2,g:.35,filterFreq:450,filterType:"lowpass"})},"weather-blizzard":(t,e)=>{p(t,e,{t:0,d:1.6,g:.45,filterFreq:1200,filterType:"bandpass"}),c(t,e,{f:620,slideTo:780,t:.15,d:.7,type:"triangle",g:.18}),c(t,e,{f:780,slideTo:550,t:.85,d:.65,type:"sine",g:.15})},"weather-tornado":(t,e)=>{c(t,e,{f:55,slideTo:35,t:0,d:1.8,type:"sawtooth",g:.5}),p(t,e,{t:0,d:1.8,g:.5,filterFreq:500,filterType:"lowpass"}),c(t,e,{f:440,slideTo:480,t:.4,d:.8,type:"sine",g:.15})},"space-rocket-rumble":(t,e)=>{p(t,e,{t:0,d:.3,g:.7,filterFreq:800,filterType:"bandpass"}),p(t,e,{t:.15,d:1.6,g:.75,filterFreq:220,filterType:"lowpass"}),c(t,e,{f:60,slideTo:32,t:.1,d:1.5,type:"sawtooth",g:.6}),c(t,e,{f:38,slideTo:24,t:.2,d:1.6,type:"sine",g:.7})},"space-thruster":(t,e)=>{p(t,e,{t:0,d:.4,g:.65,filterFreq:1500,filterType:"highpass"}),c(t,e,{f:320,slideTo:80,t:.02,d:.35,type:"sine",g:.3})},"space-orbital-sunrise":(t,e)=>{[261.6,329.6,392,523.3,659.3].forEach((i,n)=>{c(t,e,{f:i,t:n*.12,d:1.2,type:"sine",g:.22/(n*.2+1)})})},"space-lunar-silence":(t,e)=>{c(t,e,{f:55,t:0,d:1.5,type:"sine",g:.4}),c(t,e,{f:1200,t:.3,d:.12,type:"sine",g:.15})},"space-hyperspace":(t,e)=>{c(t,e,{f:110,slideTo:1760,t:0,d:.9,type:"sawtooth",g:.35}),p(t,e,{t:.3,d:.7,g:.5,filterFreq:2200,filterType:"bandpass"}),c(t,e,{f:88,slideTo:30,t:.85,d:.5,type:"sine",g:.6})},"space-warp-hum":(t,e)=>{c(t,e,{f:90,slideTo:120,t:0,d:.7,type:"triangle",g:.35}),c(t,e,{f:120,slideTo:85,t:.7,d:.7,type:"triangle",g:.35})},"city-neon-sunset":(t,e)=>{[220,277.2,329.6,415.3,554.4].forEach((i,n)=>{c(t,e,{f:i,t:n*.08,d:1.1,type:"sawtooth",g:.22})}),c(t,e,{f:110,t:.1,d:1.2,type:"sine",g:.4})},"city-wet-asphalt":(t,e)=>{p(t,e,{t:0,d:1.2,g:.35,filterFreq:1800,filterType:"bandpass"}),p(t,e,{t:.2,d:.5,g:.35,filterFreq:800,filterType:"lowpass"})},"city-getaway-rev":(t,e)=>{c(t,e,{f:65,slideTo:190,t:0,d:.6,type:"sawtooth",g:.5}),p(t,e,{t:.35,d:.4,g:.45,filterFreq:2800,filterType:"bandpass"}),c(t,e,{f:190,slideTo:280,t:.6,d:.5,type:"sawtooth",g:.45})},"city-beachfront-cruise":(t,e)=>{p(t,e,{t:0,d:1.4,g:.3,filterFreq:900,filterType:"lowpass"}),[392,493.9,587.3,784].forEach((i,n)=>{c(t,e,{f:i,t:.15+n*.1,d:.8,type:"sine",g:.2})})},"city-skyline-searchlight":(t,e)=>{for(let i=0;i<6;i++)p(t,e,{t:i*.18,d:.09,g:.35,filterFreq:300,filterType:"lowpass"});c(t,e,{f:140,slideTo:180,t:.1,d:1,type:"sine",g:.3})},"ambience-aurora":(t,e)=>{[440,554.4,659.3,880,1108.7].forEach((i,n)=>{c(t,e,{f:i,t:n*.1,d:1.3,type:"sine",g:.2})})},"ambience-ocean-waves":(t,e)=>{p(t,e,{t:0,d:1.6,g:.4,filterFreq:750,filterType:"lowpass"}),p(t,e,{t:.5,d:1.1,g:.25,filterFreq:2200,filterType:"bandpass"})},"ambience-mountain-breeze":(t,e)=>{p(t,e,{t:0,d:1.4,g:.3,filterFreq:1100,filterType:"bandpass"}),c(t,e,{f:1760,t:.3,d:.08,type:"sine",g:.12}),c(t,e,{f:2349,t:.42,d:.1,type:"sine",g:.1})},"ambience-deep-sea":(t,e)=>{c(t,e,{f:42,t:0,d:1.6,type:"sine",g:.6}),c(t,e,{f:880,t:.4,d:.3,type:"sine",g:.25})},"impact-earthquake":(t,e)=>{p(t,e,{t:0,d:1.5,g:.7,filterFreq:180,filterType:"lowpass"}),c(t,e,{f:55,slideTo:22,t:0,d:1.6,type:"sawtooth",g:.65})},"impact-volcano":(t,e)=>{p(t,e,{t:0,d:.4,g:.85,filterFreq:600,filterType:"lowpass"}),p(t,e,{t:.2,d:1.3,g:.65,filterFreq:250,filterType:"lowpass"}),c(t,e,{f:85,slideTo:26,t:.05,d:1.2,type:"sawtooth",g:.6})},"impact-meteor":(t,e)=>{c(t,e,{f:1800,slideTo:140,t:0,d:.35,type:"sawtooth",g:.4}),p(t,e,{t:.25,d:1.2,g:.8,filterFreq:400,filterType:"lowpass"}),c(t,e,{f:70,slideTo:24,t:.25,d:1.3,type:"sine",g:.7})},"impact-tsunami":(t,e)=>{p(t,e,{t:0,d:1.7,g:.6,filterFreq:500,filterType:"lowpass"}),c(t,e,{f:60,slideTo:35,t:.2,d:1.5,type:"triangle",g:.55})},"zen-bell-wind":(t,e)=>{[261.6,523.3,1046.5].forEach((i,n)=>{c(t,e,{f:i,t:0,d:1.5-n*.3,type:"sine",g:.3/(n+1)})}),p(t,e,{t:.2,d:1,g:.2,filterFreq:900,filterType:"bandpass"})},"hacker-data-burst":(t,e)=>{for(let i=0;i<8;i++)c(t,e,{f:800+i*240%1200,t:i*.04,d:.03,type:"square",g:.15}),p(t,e,{t:i*.04,d:.02,g:.2})},"chiptune-arpeggio":(t,e)=>{[261.6,329.6,392,523.3,659.3,784,1046.5].forEach((i,n)=>{c(t,e,{f:i,t:n*.05,d:.1,type:"square",g:.2})})},"stadium-crowd-cheer":(t,e)=>{p(t,e,{t:0,d:1.4,g:.5,filterFreq:1800,filterType:"bandpass"}),c(t,e,{f:440,t:.1,d:.35,type:"sawtooth",g:.25}),c(t,e,{f:554.4,t:.15,d:.35,type:"sawtooth",g:.25})},"haunted-creak-drone":(t,e)=>{c(t,e,{f:180,slideTo:340,t:0,d:.7,type:"sawtooth",g:.25}),c(t,e,{f:65,t:.2,d:1.3,type:"sine",g:.4})},"fantasy-choir-chime":(t,e)=>{[880,1320,1760].forEach((i,n)=>{c(t,e,{f:i,t:n*.08,d:.6,type:"sine",g:.2})}),[330,392,493.9,659.3].forEach(i=>{c(t,e,{f:i,t:.25,d:1.2,type:"triangle",g:.2})})},"cyber-synth-sweep":(t,e)=>{c(t,e,{f:120,slideTo:40,t:0,d:.5,type:"sawtooth",g:.45}),c(t,e,{f:480,slideTo:140,t:.05,d:.4,type:"square",g:.25})},"vinyl-warm-spin":(t,e)=>{for(let i=0;i<7;i++)p(t,e,{t:i*.12,d:.03,g:.25,filterFreq:1500,filterType:"highpass"});[392,493.9,587.3].forEach(i=>{c(t,e,{f:i,t:.1,d:.9,type:"sine",g:.25})})},"samurai-blade-ring":(t,e)=>{p(t,e,{t:0,d:.12,g:.6,filterFreq:2400,filterType:"highpass"}),c(t,e,{f:2637,t:.02,d:1.2,type:"sine",g:.35}),c(t,e,{f:5274,t:.02,d:.6,type:"sine",g:.15})},"monsoon-thunder-shower":(t,e)=>{p(t,e,{t:0,d:1.5,g:.45,filterFreq:2e3,filterType:"bandpass"}),p(t,e,{t:.4,d:1.1,g:.4,filterFreq:240,filterType:"lowpass"}),c(t,e,{f:55,slideTo:25,t:.4,d:.9,type:"sine",g:.4})}},Gt=Object.keys(Ne);var te=null,ie=null;function ve(){te&&(clearInterval(te),te=null)}function gt(t=10){if(!x||!v||v.state==="closed")return;let e=v.currentTime,i=Math.max(.05,Math.pow(10,-Math.abs(t)/20));try{x.gain.cancelScheduledValues(e),x.gain.setValueAtTime(Math.max(1e-4,x.gain.value),e),x.gain.linearRampToValueAtTime(i,e+.08)}catch{}}function yt(){if(!x||!v||v.state==="closed")return;let t=v.currentTime;try{x.gain.cancelScheduledValues(t),x.gain.setValueAtTime(x.gain.value,t),x.gain.linearRampToValueAtTime(1,t+.15)}catch{}}function De(t="rain",e={}){if(e.muted)return{stop:()=>{}};let i=We();if(!i||!x)return{stop:()=>{}};let n=Math.min(1,Math.max(0,(e.volume??.8)*.35));if(n<=0)return{stop:()=>{}};let a=i.createGain(),s=i.currentTime;a.gain.setValueAtTime(1e-4,s),a.gain.linearRampToValueAtTime(n,s+.35),a.connect(x);let o=[],r=String(t||"rain").toLowerCase();try{if(r.includes("rocket")||r.includes("space")||r.includes("launch")){let u=i.createOscillator(),l=i.createGain();u.type="sawtooth",u.frequency.setValueAtTime(45,s),l.gain.setValueAtTime(.35,s),u.connect(l).connect(a),u.start(s),o.push(u,l)}else if(r.includes("thunder")||r.includes("rain")||r.includes("blizzard")||r.includes("sandstorm")){let u=i.createBuffer(1,Math.floor(i.sampleRate*2),i.sampleRate),l=u.getChannelData(0);for(let g=0;g<l.length;g++)l[g]=(Math.random()*2-1)*.5;let h=i.createBufferSource();h.buffer=u,h.loop=!0;let f=i.createBiquadFilter();f.type=r.includes("sandstorm")?"bandpass":"lowpass",f.frequency.setValueAtTime(r.includes("blizzard")?950:650,s),h.connect(f).connect(a),h.start(s),o.push(h,f)}else if(r.includes("city")||r.includes("neon")||r.includes("getaway")||r.includes("drive")){let u=i.createOscillator(),l=i.createBiquadFilter();u.type="sawtooth",u.frequency.setValueAtTime(65,s),l.type="lowpass",l.frequency.setValueAtTime(220,s),u.connect(l).connect(a),u.start(s),o.push(u,l)}else{let u=i.createOscillator();u.type="sine",u.frequency.setValueAtTime(110,s),u.connect(a),u.start(s),o.push(u)}}catch{}let d={gainNode:a,stop:()=>{ae.delete(d);try{let u=i.currentTime;a.gain.cancelScheduledValues(u),a.gain.setValueAtTime(Math.max(1e-4,a.gain.value),u),a.gain.linearRampToValueAtTime(1e-4,u+.15),setTimeout(()=>{for(let l of o){try{l.stop?.()}catch{}try{l.disconnect()}catch{}}try{a.disconnect()}catch{}},180)}catch{}}};return ae.add(d),d}function bt(){for(let t of ae)try{t.stop()}catch{}ae.clear()}function we(){if(ve(),ie=null,bt(),v&&v.state!=="closed"){let t=v.currentTime;for(let e of N)try{e.gain.cancelScheduledValues(t),e.gain.setValueAtTime(Math.max(1e-4,e.gain.value),t),e.gain.exponentialRampToValueAtTime(1e-4,t+.06),setTimeout(()=>{try{e.disconnect()}catch{}N.delete(e)},80)}catch{N.delete(e)}}for(let t of F)try{t.pause(),t.currentTime=0}catch{}if(F.clear(),typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}}async function Ue(t,e={}){if(!t||e.muted||!t.sources?.length)return;let i=Math.min(1,Math.max(0,(e.volume??.8)*(t.volume??1)));if(i<=0)return;let n=qe(t.sources,Oe);if(!n)return;Oe=n;let a=typeof n=="object"?n.src:n;if(!a)return;let s=typeof n=="object"&&Number.isFinite(n.volume)?n.volume:1,o=Math.min(1,Math.max(0,i*s)),r=typeof n=="object"&&Number.isFinite(n.start)?Math.max(0,n.start):0,d=typeof n=="object"&&Number.isFinite(n.end)?n.end:null;try{if(a.startsWith("builtin:")){let u=a.slice(8),l=Ne[u];if(!l)return;let h=We();if(!h)return;let f=h.createGain();f.gain.setValueAtTime(o,h.currentTime),f.connect(M||h.destination),N.add(f),l(h,f),setTimeout(()=>{try{f.disconnect()}catch{}N.delete(f)},2500)}else if(a.startsWith("tts:"))await ne(a.slice(4),{},o);else{let u=await W(a);if(!u)return;let l=new Audio(u);l.volume=o,F.add(l),l.addEventListener("ended",()=>F.delete(l),{once:!0});let h=()=>{d!=null&&l.currentTime>=d&&(l.pause(),F.delete(l),l.removeEventListener("timeupdate",h))};if(r>0||d!=null){l.addEventListener("timeupdate",h);let f=async()=>{r>0&&(l.currentTime=r),await l.play()};l.readyState>=1?await f():l.addEventListener("loadedmetadata",f,{once:!0})}else await l.play()}}catch(u){Re(u)}}var xe=null;function xt(){if(!("speechSynthesis"in window))return Promise.resolve([]);let t=speechSynthesis.getVoices();return t.length?Promise.resolve(t):(xe||=new Promise(e=>{let i=setTimeout(()=>{xe=null,e(speechSynthesis.getVoices())},1500);speechSynthesis.addEventListener("voiceschanged",()=>{clearTimeout(i),e(speechSynthesis.getVoices())},{once:!0})}),xe)}var D=(t,e,i)=>Math.min(i,Math.max(e,t));function vt(t="",e=1){let i=String(t||"").trim().length,n=D(Number(e)||1,.5,2),a=i/(14*n)*2+2.5;return Math.min(20,Math.max(2.5,a))*1e3}async function ne(t,e={},i=.8){if(typeof window>"u"||!("speechSynthesis"in window))return;let n=String(t||"").slice(0,160).trim();if(!n)return;let a=await xt(),s=Ie(a,e),o=new SpeechSynthesisUtterance(n);s?(o.voice=s,o.lang=s.lang):e.lang&&(o.lang=e.lang),o.pitch=D(e.pitch??1,0,2),o.rate=D(e.rate??1,.5,2),o.volume=D(i,0,1),ve();try{speechSynthesis.cancel()}catch{}return new Promise(r=>{let d=!1,u=null,l=null,h=()=>{d||(d=!0,ve(),clearTimeout(u),clearTimeout(l),ie===o&&(ie=null),r())};o.onend=h,o.onerror=h;let f=vt(n,o.rate);u=setTimeout(h,f),l=setTimeout(h,2e4),te=setInterval(()=>{typeof speechSynthesis<"u"&&speechSynthesis.speaking&&(speechSynthesis.pause(),speechSynthesis.resume())},5e3),ie=o;try{speechSynthesis.speak(o)}catch{h()}})}var wt=new Map;async function He(t,e={}){if(!(!t||e.muted)){gt(10);try{let i=D((e.volume??.8)*(e.voiceVolume??1),0,1),{persona:n,line:a}=t,s=e.personaTuning?.[n?.id]||{},o={...n?.tts||{},...a?.tts||{},pitch:s.pitch??a?.tts?.pitch??n?.tts?.pitch??1,rate:s.rate??a?.tts?.rate??n?.tts?.rate??1,localOnly:e.voiceLocalOnly};if(a?.src)try{let r=wt.get(a.src),d=r?r.src:await W(a.src);if(d)return await new Promise(u=>{let l=!1,h=null,f=setTimeout(()=>S(),2e4),g=new Audio(d);g.volume=i,F.add(g);let S=()=>{l||(l=!0,clearTimeout(h),clearTimeout(f),F.delete(g),u())};g.addEventListener("ended",S,{once:!0}),g.addEventListener("error",()=>{S(),a.text&&ne(a.text,o,i)},{once:!0}),g.addEventListener("loadedmetadata",()=>{Number.isFinite(g.duration)&&g.duration>0&&(h=setTimeout(S,(g.duration+1.5)*1e3))},{once:!0}),g.play().catch(()=>{S(),a.text&&ne(a.text,o,i)})})}catch{}if(a?.text)return await ne(a.text,o,i)}finally{yt()}}}var se=class{constructor({maxFlashesPerSecond:e=3,windowMs:i=1e3,safeMode:n=!1,reducedMotion:a=!1}={}){this.maxFlashes=Math.min(3,Math.max(0,e)),this.windowMs=i,this.safeMode=!!n,this.reducedMotion=!!a,this.flashTimestamps=[]}get isForbidden(){return this.safeMode||this.reducedMotion}canFlash(e=typeof performance<"u"?performance.now():Date.now()){return this.isForbidden?!1:(this._prune(e),this.flashTimestamps.length<this.maxFlashes)}requestFlash(e=typeof performance<"u"?performance.now():Date.now()){return this.canFlash(e)?(this.flashTimestamps.push(e),!0):!1}getSafeIntensity(e=.4){return this.isForbidden?0:Math.max(0,Math.min(.5,e))}reset(){this.flashTimestamps=[]}_prune(e){let i=e-this.windowMs;for(;this.flashTimestamps.length>0&&this.flashTimestamps[0]<=i;)this.flashTimestamps.shift()}};function Tt(t="rocket"){switch(t){case"rocket":return"linear-gradient(180deg, #0b132b 0%, #1c2541 45%, #e07a5f 80%, #f4f1de 100%)";case"thunderstorm":return"linear-gradient(180deg, #0d1b2a 0%, #1b263b 50%, #415a77 100%)";case"tornado":return"linear-gradient(180deg, #2b2d42 0%, #4a4e69 60%, #1a1a24 100%)";case"volcanic-eruption":return"linear-gradient(180deg, #1f0808 0%, #3d0c0c 40%, #9e2a2b 75%, #ff5400 100%)";case"earthquake":return"linear-gradient(180deg, #1b1a17 0%, #383329 55%, #605643 100%)";case"tsunami":return"linear-gradient(180deg, #03045e 0%, #0077b6 60%, #0096c7 100%)";case"blizzard":return"linear-gradient(180deg, #1a2238 0%, #495867 55%, #bdc7d0 100%)";case"meteor-shower":return"radial-gradient(ellipse at bottom, #10002b 0%, #0a0118 70%, #030008 100%)";case"sandstorm":return"linear-gradient(180deg, #4a3525 0%, #8c6239 50%, #c49a6c 100%)";case"aurora-night":return"linear-gradient(180deg, #051923 0%, #003554 40%, #006466 75%, #051923 100%)";case"lunar-landing":return"linear-gradient(180deg, #050508 0%, #141419 65%, #2a2a32 100%)";case"orbital-sunrise":return"linear-gradient(180deg, #02020a 0%, #0b1a3a 70%, #ff9e00 95%, #ffffff 100%)";case"ocean-sunset":return"linear-gradient(180deg, #3a0ca3 0%, #7209b7 35%, #f72585 65%, #ff9e00 100%)";case"mountain-sunrise":return"linear-gradient(180deg, #1d3557 0%, #457b9d 40%, #e76f51 85%, #f4a261 100%)";case"hyperspace-jump":return"radial-gradient(circle at center, #240046 0%, #10002b 50%, #030008 100%)";case"deep-sea":return"linear-gradient(180deg, #010b14 0%, #011627 50%, #002845 100%)";case"neon-coast-sunset":return"linear-gradient(180deg, #2b0938 0%, #6d1b7b 35%, #f25f5c 70%, #ffe066 100%)";case"palm-street-night":return"linear-gradient(180deg, #0a0e17 0%, #121c2d 50%, #1f1235 100%)";case"getaway-drive":return"linear-gradient(180deg, #1a0826 0%, #3e1259 45%, #c72c41 85%, #f56a79 100%)";case"beachfront-cruise":return"linear-gradient(180deg, #1b1947 0%, #4d2d7c 40%, #df658b 75%, #ffe194 100%)";case"skyline-searchlights":return"linear-gradient(180deg, #080d1a 0%, #121b2f 60%, #1a2744 100%)";default:return"linear-gradient(180deg, #111 0%, #222 100%)"}}var re=class{constructor({engine:e="rocket",side:i="accepted",settings:n={},container:a=null}={}){this.engine=e,this.side=i,this.settings=n,this.isWin=i==="accepted",this.container=a,this.reduced=!!(n.safeMode||n.reducedMotion),this.flashBudget=new se({safeMode:n.safeMode,reducedMotion:n.reducedMotion}),this.particles=[],this.phase="enter",this.startTime=0,this.phaseStartTime=0,this.animId=null,this.destroyed=!1,this.adaptiveQuality=1,this.consecutiveLagFrames=0,this.lastFrameTime=0,this.canvas=null,this.ctx=null,this.svgLayer=null,this.vignette=null,this.dpr=typeof window<"u"?Math.min(2,window.devicePixelRatio||1):1,this.width=1200,this.height=800,this._onResize=this._onResize.bind(this),this._onVisibilityChange=this._onVisibilityChange.bind(this),this._renderFrame=this._renderFrame.bind(this)}mount(e){e&&(this.container=document.createElement("div"),this.container.className="scene-layer",this.container.style.cssText=`
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
      background: ${Tt(this.engine)};
    `,this.svgLayer=document.createElement("div"),this.svgLayer.className="scene-svg",this.svgLayer.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",this._buildSvgDecorations(),this.container.appendChild(this.svgLayer),this.canvas=document.createElement("canvas"),this.canvas.className="scene-canvas",this.canvas.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",this.ctx=this.canvas.getContext("2d",{alpha:!0}),this.container.appendChild(this.canvas),this.vignette=document.createElement("div"),this.vignette.className="scene-vignette",this.vignette.style.cssText=`
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 100%);
      z-index: 1;
    `,this.container.appendChild(this.vignette),e.insertBefore(this.container,e.firstChild),this._onResize(),typeof window<"u"&&(window.addEventListener("resize",this._onResize,{passive:!0}),document.addEventListener("visibilitychange",this._onVisibilityChange,{passive:!0})),this._initParticles(),this.startTime=typeof performance<"u"?performance.now():Date.now(),this.phaseStartTime=this.startTime,this.lastFrameTime=this.startTime,this.reduced||(this.animId=requestAnimationFrame(this._renderFrame)))}setPhase(e){this.phase=e,this.phaseStartTime=typeof performance<"u"?performance.now():Date.now(),e==="exit"&&this.container&&(this.container.style.transition="opacity 0.4s ease-out",this.container.style.opacity="0")}destroy(){this.destroyed=!0,this.animId&&(cancelAnimationFrame(this.animId),this.animId=null),typeof window<"u"&&(window.removeEventListener("resize",this._onResize),document.removeEventListener("visibilitychange",this._onVisibilityChange)),this.particles=[],this.container&&this.container.parentNode&&this.container.parentNode.removeChild(this.container),this.container=null,this.canvas=null,this.ctx=null,this.svgLayer=null,this.vignette=null}_onResize(){if(!this.canvas||!this.container)return;let e=this.container.getBoundingClientRect();this.width=e.width||window.innerWidth||1200,this.height=e.height||window.innerHeight||800,this.canvas.width=Math.floor(this.width*this.dpr),this.canvas.height=Math.floor(this.height*this.dpr),this.ctx&&(this.ctx.setTransform(1,0,0,1,0,0),this.ctx.scale(this.dpr,this.dpr))}_onVisibilityChange(){document.hidden?this.animId&&(cancelAnimationFrame(this.animId),this.animId=null):!this.destroyed&&!this.reduced&&(this.lastFrameTime=performance.now(),this.animId=requestAnimationFrame(this._renderFrame))}_initParticles(){let e=this._getBaseParticleCount(),i=Math.floor(e*(this.reduced?.2:1)*this.adaptiveQuality);this.particles=[];for(let n=0;n<i;n++)this.particles.push(this._createParticle(!0))}_getBaseParticleCount(){switch(this.engine){case"thunderstorm":case"blizzard":case"sandstorm":return 90;case"rocket":case"volcanic-eruption":case"tornado":return 75;case"meteor-shower":case"hyperspace-jump":case"getaway-drive":return 65;default:return 40}}_createParticle(e=!1){let i=this.width,n=this.height;switch(this.engine){case"thunderstorm":return{x:Math.random()*i,y:e?Math.random()*n:-10,vx:-2-Math.random()*2,vy:16+Math.random()*12,len:15+Math.random()*20,alpha:.25+Math.random()*.45,color:"#a0c4ff"};case"rocket":return{x:i*.5+(Math.random()-.5)*40,y:this.isWin?e?Math.random()*n:n*.7:n*.8,vx:(Math.random()-.5)*6,vy:this.isWin?3+Math.random()*7:(Math.random()-.5)*4,r:8+Math.random()*18,maxR:45+Math.random()*50,life:0,maxLife:50+Math.random()*40,color:this.isWin?Math.random()>.4?"#ff9e00":"#ff4800":"#8d99ae"};case"volcanic-eruption":{let a=Math.random()>.35,s=-Math.PI/2+(Math.random()-.5)*.8,o=a?2+Math.random()*4:8+Math.random()*9;return{x:i*.5+(Math.random()-.5)*30,y:n*.75,vx:Math.cos(s)*o,vy:Math.sin(s)*o,r:a?2+Math.random()*3:4+Math.random()*5,color:a?"#343a40":Math.random()>.5?"#ff5400":"#ffea00",gravity:.18,isAsh:a}}case"blizzard":return{x:Math.random()*i,y:e?Math.random()*n:-10,vx:-5-Math.random()*8,vy:4+Math.random()*7,r:1.5+Math.random()*3.5,alpha:.3+Math.random()*.6,color:"#ffffff"};case"meteor-shower":return{x:Math.random()*i*1.2,y:e?Math.random()*n*.7:-20,vx:-10-Math.random()*12,vy:8+Math.random()*9,len:30+Math.random()*45,color:Math.random()>.3?"#70d6ff":"#ffd166",alpha:.6+Math.random()*.4};case"getaway-drive":{let a=Math.random()>.5;return{x:Math.random()*i,y:n*.6+Math.random()*(n*.4),vx:a?-16-Math.random()*10:16+Math.random()*10,vy:0,len:40+Math.random()*70,color:a?"#ff1654":"#fcf300",alpha:.5+Math.random()*.5}}default:return{x:Math.random()*i,y:Math.random()*n,vx:(Math.random()-.5)*.6,vy:-.2-Math.random()*.5,r:1+Math.random()*2.5,alpha:.2+Math.random()*.5,color:"#ffffff"}}}_buildSvgDecorations(){this.svgLayer&&(this.engine.includes("neon")||this.engine.includes("palm")||this.engine.includes("city")||this.engine.includes("cruise")?this.svgLayer.innerHTML=`
        <svg viewBox="0 0 1200 800" preserveAspectRatio="none" style="width:100%;height:100%;opacity:0.9;">
          <!-- Distant city skyline silhouette -->
          <path d="M 0 560 L 120 560 L 120 510 L 170 510 L 170 480 L 210 480 L 210 560 L 320 560 L 320 440 L 360 440 L 360 560 L 520 560 L 520 490 L 580 490 L 580 560 L 780 560 L 780 470 L 830 470 L 830 560 L 980 560 L 980 520 L 1040 520 L 1040 560 L 1200 560 L 1200 800 L 0 800 Z" fill="#0c0714"/>
          <!-- Horizon glow bar -->
          <rect x="0" y="555" width="1200" height="4" fill="#ff70a6" opacity="0.6"/>
          <!-- Ground road -->
          <rect x="0" y="560" width="1200" height="240" fill="#08040d"/>
          <!-- Silhouette Palm Tree left -->
          <path d="M 80 800 Q 110 580 140 430 Q 150 435 142 800 Z" fill="#07030a"/>
          <path d="M 140 430 Q 80 400 40 420 Q 80 435 140 430 Q 180 390 240 400 Q 185 425 140 430 Q 100 350 70 330 Q 110 380 140 430 Q 160 340 210 330 Q 165 380 140 430 Z" fill="#07030a"/>
          <!-- Silhouette Palm Tree right -->
          <path d="M 1120 800 Q 1100 560 1080 390 Q 1070 395 1078 800 Z" fill="#07030a"/>
          <path d="M 1080 390 Q 1020 360 970 380 Q 1020 395 1080 390 Q 1130 350 1180 360 Q 1125 385 1080 390 Q 1040 310 1010 290 Q 1050 340 1080 390 Q 1100 300 1150 290 Q 1105 340 1080 390 Z" fill="#07030a"/>
        </svg>
      `:this.engine==="rocket"?this.svgLayer.innerHTML=`
        <svg viewBox="0 0 1200 800" preserveAspectRatio="none" style="width:100%;height:100%;opacity:0.85;">
          <!-- Launch Pad Base -->
          <rect x="520" y="660" width="160" height="140" fill="#1b1c24"/>
          <!-- Gantry Tower -->
          <rect x="440" y="280" width="45" height="420" fill="#111218"/>
          <line x1="440" y1="280" x2="485" y2="340" stroke="#ff4800" stroke-width="2" opacity="0.4"/>
          <line x1="440" y1="340" x2="485" y2="400" stroke="#ff4800" stroke-width="2" opacity="0.4"/>
          <line x1="440" y1="400" x2="485" y2="460" stroke="#ff4800" stroke-width="2" opacity="0.4"/>
          <line x1="440" y1="460" x2="485" y2="520" stroke="#ff4800" stroke-width="2" opacity="0.4"/>
          <!-- Service Arm -->
          <rect x="485" y="360" width="75" height="14" fill="#20222e"/>
        </svg>
      `:(this.engine.includes("mountain")||this.engine.includes("aurora"))&&(this.svgLayer.innerHTML=`
        <svg viewBox="0 0 1200 800" preserveAspectRatio="none" style="width:100%;height:100%;opacity:0.8;">
          <polygon points="0,580 280,360 480,480 720,290 980,460 1200,340 1200,800 0,800" fill="#0d1b2a"/>
          <polygon points="0,640 180,500 420,590 680,420 890,540 1120,440 1200,500 1200,800 0,800" fill="#060c14"/>
        </svg>
      `))}_renderFrame(e){if(this.destroyed)return;let i=e-this.lastFrameTime;this.lastFrameTime=e,i>28?(this.consecutiveLagFrames++,this.consecutiveLagFrames>6&&this.adaptiveQuality>.5&&(this.adaptiveQuality=.5,this._initParticles())):this.consecutiveLagFrames=Math.max(0,this.consecutiveLagFrames-1);let n=this.ctx;if(!n)return;n.clearRect(0,0,this.width,this.height);let a=e-this.startTime;this._drawScene(n,a,e),this.animId=requestAnimationFrame(this._renderFrame)}_drawScene(e,i,n){let a=this.width,s=this.height;if(this.engine==="thunderstorm"){if(this.phase==="enter"&&i<800&&this.flashBudget.requestFlash(n)){let o=this.flashBudget.getSafeIntensity(.35);e.fillStyle=`rgba(220, 235, 255, ${o})`,e.fillRect(0,0,a,s)}}else if(this.engine==="rocket"){if(this.isWin){let o=Math.max(s*.25,s*.7-i*.08),r=e.createRadialGradient(a*.5,o,10,a*.5,o,220);r.addColorStop(0,"rgba(255, 200, 80, 0.45)"),r.addColorStop(.5,"rgba(255, 100, 20, 0.2)"),r.addColorStop(1,"transparent"),e.fillStyle=r,e.fillRect(0,0,a,s),e.fillStyle="#ffffff",e.beginPath(),e.moveTo(a*.5,o-60),e.lineTo(a*.5+16,o),e.lineTo(a*.5-16,o),e.closePath(),e.fill()}}else if(this.engine==="skyline-searchlights"){let o=i*.001,r=a*.3+Math.sin(o)*(a*.25),d=a*.7+Math.cos(o*.8)*(a*.25),u=(l,h)=>{e.save();let f=e.createLinearGradient(l,s*.75,h,0);f.addColorStop(0,"rgba(180, 220, 255, 0.45)"),f.addColorStop(1,"rgba(180, 220, 255, 0.0)"),e.fillStyle=f,e.beginPath(),e.moveTo(l-6,s*.75),e.lineTo(l+6,s*.75),e.lineTo(h+40,0),e.lineTo(h-40,0),e.closePath(),e.fill(),e.restore()};u(a*.35,r),u(a*.65,d)}for(let o=0;o<this.particles.length;o++){let r=this.particles[o];if(this.engine==="thunderstorm")r.x+=r.vx,r.y+=r.vy,(r.y>s||r.x<0)&&(r.x=Math.random()*a+50,r.y=-15),e.strokeStyle=r.color,e.globalAlpha=r.alpha,e.lineWidth=1.2,e.beginPath(),e.moveTo(r.x,r.y),e.lineTo(r.x+r.vx*1.5,r.y+r.len),e.stroke();else if(this.engine==="rocket"){r.life++,r.y+=r.vy,r.x+=r.vx,r.r=Math.min(r.maxR,r.r+.6);let d=Math.max(0,1-r.life/r.maxLife)*.4;r.life>=r.maxLife&&Object.assign(r,this._createParticle(!1)),e.fillStyle=r.color,e.globalAlpha=d,e.beginPath(),e.arc(r.x,r.y,r.r,0,Math.PI*2),e.fill()}else this.engine==="volcanic-eruption"?(r.x+=r.vx,r.y+=r.vy,r.vy+=r.gravity||.15,r.y>s*.8&&Object.assign(r,this._createParticle(!1)),e.fillStyle=r.color,e.globalAlpha=r.isAsh?.35:.8,e.beginPath(),e.arc(r.x,r.y,r.r,0,Math.PI*2),e.fill()):this.engine==="getaway-drive"?(r.x+=r.vx,(r.x<-100||r.x>a+100)&&(r.x=r.vx<0?a+50:-50),e.strokeStyle=r.color,e.globalAlpha=r.alpha,e.lineWidth=2.5,e.beginPath(),e.moveTo(r.x,r.y),e.lineTo(r.x-r.vx*2.5,r.y),e.stroke()):(r.x+=r.vx,r.y+=r.vy,r.y<-10&&(r.y=s+10),r.y>s+10&&(r.y=-10),r.x<-10&&(r.x=a+10),r.x>a+10&&(r.x=-10),e.fillStyle=r.color,e.globalAlpha=r.alpha,e.beginPath(),e.arc(r.x,r.y,r.r,0,Math.PI*2),e.fill())}e.globalAlpha=1}};var St=`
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
`,H=null,U=0;function kt(){U++,we(),H?.(),H=null}function At(t={}){if(t.safeMode||t.reducedMotion)return!0;if(typeof window<"u"&&typeof window.matchMedia=="function")try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}return!1}function Mt(t={},e=!1){return Math.round(1800*(t.durationScale||1)*(e?.6:1))}function Lt(t,e={},i=[]){let n=[];t==="accepted"?(n.push(e.verdictLabel||"Accepted"),e.runtimePercentile!=null&&n.push(`Beats ${e.runtimePercentile} percent.`)):n.push(e.verdictLabel||"Submission failed.");for(let a of i)a.type==="mercy"&&a.line&&n.push(`${a.line}.`);return n.join(" ").replace(/\s+/g," ").trim()}async function Ge(t,e,i={},{settings:n={},effects:a=[],holdUntil:s=null,theme:o=null}={}){kt();let r=U,d=At(n),u=Mt(n,d),l=d?300:550,h=d?300:450,f=e.strip,g=typeof document<"u"?document.activeElement:null,S=document.createElement("div");S.setAttribute("data-leetcode-effects","");let X=S.attachShadow({mode:"closed"}),I=document.createElement("style");I.textContent=St;let q=Lt(t,i,a),j=document.createElement("div");j.className="sr-only",j.setAttribute("role","status"),j.setAttribute("aria-live","polite"),j.setAttribute("aria-atomic","true"),j.textContent=q,S.setAttribute("aria-label",q);let y=document.createElement("div");y.className=`root${d?" reduced safe-mode":""}`,y.style.setProperty("--font",be[f.text.font]||be.impact),y.style.setProperty("--bg",_e(f.background)),y.style.setProperty("--fg",B(f.text.color,"#fff")),y.style.setProperty("--accent",B(f.accentColor,"#fff")),y.style.setProperty("--tint",B(e.overlay?.tint,"rgba(0,0,0,.35)"));let k=document.createElement("div");k.className="stage";let Y=e.scene?.engine||e.scene?.id||(typeof e.scene=="string"?e.scene:null)||o?.scene?.engine||o?.scene?.id||(typeof o?.scene=="string"?o?.scene:null),_=null;Y&&Y!=="none"&&(_=new re({engine:Y,side:t,settings:n}),_.mount(k),De(Y,n)),!d&&n.screenShake!==!1&&k.classList.add("shake"),i.verdict&&k.classList.add(`verdict-${i.verdict}`);let b=(A,P,w="div")=>{let T=document.createElement(w);return T.className=A,P?.appendChild(T),T};if(b("tint",k),!d&&f.speedLines!==!1&&b("lines",k),d||b("flash",k),!d&&t==="accepted"){let A=b("sparks",k),P=18;for(let w=0;w<P;w++){let T=b("spark",A),V=w/P*Math.PI*2+(w%2===0?.2:-.2),C=70+w*17%110,de=Math.round(Math.cos(V)*C),O=Math.round(Math.sin(V)*C),Ze=30+w%5*10,et=45+w%3*5;T.style.setProperty("--x",`${Ze}%`),T.style.setProperty("--y",`${et}%`),T.style.setProperty("--dx",`${de}px`),T.style.setProperty("--dy",`${O}px`),T.style.setProperty("--size",`${4+w%4*1.5}px`),T.style.setProperty("--delay",`${.14+w%6*.025}s`)}}let z=b("band",k);b("strip-shadow",z),b("stripe top",z),b("edge top",z);let Q=b("strip",z);b("halftone",Q);let Ke=b("watermark",Q);Ke.textContent=ee(f.text.main,i)||i.verdictLabel||"ACCEPTED",b("edge bottom",z),b("stripe bottom",z);let ke=await W(f.image?.src);if(r!==U)return;if(ke){let A=b(`art ${f.image.position==="left"?"left":"right"}`,Q,"img");A.src=ke,A.alt=""}let K=b("text",Q),Je=/\{runtimePercentile\}/.test(f.text.sub||"")&&i.runtimePercentile==null,le=b("main",K);le.textContent=ee(f.text.main,i);let Ae=Je?f.text.subFallback||i.verdictLabel:f.text.sub;if(Ae&&(b("sub",K).textContent=ee(Ae,i)),typeof window<"u"&&K.scrollHeight>175){let A=parseFloat(window.getComputedStyle(le).fontSize)||60;for(;K.scrollHeight>175&&A>22;)A-=4,le.style.fontSize=`${A}px`}return y.appendChild(k),X.append(I,j,y),document.documentElement.appendChild(S),new Promise(A=>{let P=!1,w=null,T=()=>{if(!P){if(P=!0,clearTimeout(w),window.removeEventListener("keydown",V,!0),_?.destroy(),_=null,we(),S.remove(),H===T&&(H=null),g&&typeof g.focus=="function"&&typeof document<"u"&&document.contains(g)&&document.activeElement!==g)try{g.focus()}catch{}A()}},V=C=>{C.key==="Escape"&&(C.preventDefault(),C.stopPropagation(),T())};y.addEventListener("click",T),window.addEventListener("keydown",V,!0),H=T,y.classList.add("phase-enter"),w=setTimeout(async()=>{if(P||r!==U)return;y.classList.remove("phase-enter"),y.classList.add("phase-hold"),_?.setPhase("hold");let C=new Promise(O=>{w=setTimeout(O,u)}),de=new Promise(O=>setTimeout(O,2e4));s&&typeof s.then=="function"?await Promise.race([Promise.all([C,s.catch(()=>{})]),de]):await C,!(P||r!==U)&&(y.classList.remove("phase-hold"),y.classList.add("phase-exit"),_?.setPhase("exit"),w=setTimeout(T,h))},l)})}var jt=["accepted","accepted_first_try","accepted_hard","combo_5","combo_10","combo_20","level_up","rank_up","rejected","rejected_time_limit","rejected_memory_limit","rejected_runtime_error","rejected_compile_error","rejected_wrong_answer","rejected_output_limit","mercy"],Pt=["builtin:","assets/","idb:","data:audio/"];function oe(t){return typeof t!="string"?!1:/<[a-z/!]|<!/i.test(t)||t.includes("<")||t.includes(">")}function Ct(t){if(typeof t!="string")return 0;let e=t.indexOf(",");if(e===-1)return 0;let i=t.slice(e+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function Et(t){if(typeof t!="string"||!t.trim())return!1;let e=t.trim().toLowerCase();return e.startsWith("http:")||e.startsWith("https:")||e.startsWith("//")||e.startsWith("javascript:")||e.startsWith("file:")||e.startsWith("blob:")?!1:Pt.some(i=>e.startsWith(i))}function Te(t){let e=[];if(!t||typeof t!="object")return{ok:!1,errors:["Persona is not an object"]};if(t.schema!==1&&e.push("schema must be 1"),(typeof t.id!="string"||!/^[a-z0-9-]{2,40}$/.test(t.id))&&e.push("id must be 2-40 chars: a-z, 0-9, -"),typeof t.name!="string"||!t.name.trim()?e.push("name is required"):t.name.length>60?e.push("name cannot exceed 60 characters"):oe(t.name)&&e.push("name cannot contain HTML markup"),t.description&&oe(t.description)&&e.push("description cannot contain HTML markup"),t.direction&&oe(t.direction)&&e.push("direction cannot contain HTML markup"),typeof t.featured<"u"&&typeof t.featured!="boolean"&&e.push("featured must be a boolean"),(!t.tts||typeof t.tts.lang!="string"||!t.tts.lang.trim())&&e.push("tts.lang is required"),!t.lines||typeof t.lines!="object")e.push("lines is required");else{for(let n of["accepted","rejected"])(!Array.isArray(t.lines[n])||!t.lines[n].length)&&e.push(`lines.${n} needs at least one line`);let i=0;for(let[n,a]of Object.entries(t.lines)){if(!jt.includes(n)){e.push(`unknown category: ${n}`);continue}if(!Array.isArray(a)){e.push(`lines.${n} must be an array`);continue}for(let s=0;s<a.length;s++){let o=a[s];if(!o||typeof o.text!="string"&&typeof o.src!="string"){e.push(`lines.${n}[${s}]: each line needs text or src`);continue}if(typeof o.text=="string"&&(o.text.length>120&&e.push(`lines.${n}[${s}]: text exceeds 120 characters`),oe(o.text)&&e.push(`lines.${n}[${s}]: text contains HTML markup`)),typeof o.src=="string"){if(!Et(o.src))e.push(`lines.${n}[${s}]: src format not allowed (remote URLs prohibited)`);else if(o.src.startsWith("data:audio/")){let r=Ct(o.src);r>3145728&&e.push(`lines.${n}[${s}]: embedded audio exceeds 3 MB limit`),i+=r}}}}i>8388608&&e.push(`Total embedded audio (${(i/1024/1024).toFixed(1)} MB) exceeds 8 MB cap`)}return{ok:e.length===0,errors:e}}var ce=null;async function Se(t={}){if(!ce)try{let n=o=>typeof chrome<"u"&&chrome.runtime?.getURL?chrome.runtime.getURL(o):o,a=await(await fetch(n("voices/index.json"))).json();ce=(await Promise.all(a.personas.map(async o=>(await fetch(n(`voices/personas/${o}.json`))).json()))).filter(o=>Te(o).ok)}catch(n){console.warn("[LeetCode Effects] Failed to load shipped personas:",n),ce=[]}let e=Array.isArray(t?.customPersonas)?t.customPersonas.filter(n=>Te(n).ok):[];return[...ce.filter(n=>!e.some(a=>a.id===n.id)),...e]}function Ft(t,e={},i=[]){let n=s=>i.find(o=>o.type===s),a=[];return t==="accepted"?(e.attempt===1&&a.push("accepted_first_try"),e.difficulty==="Hard"&&a.push("accepted_hard"),a.push("accepted")):((n("mercy")||typeof e.failuresInARow=="number"&&e.failuresInARow>=5)&&a.push("mercy"),e.verdict&&a.push(`rejected_${e.verdict}`),a.push("rejected")),a}var $t=(t,e)=>{let i=[...t];for(let n=i.length-1;n>0;n--){let a=Math.floor(e()*(n+1));[i[n],i[a]]=[i[a],i[n]]}return i};function Xe({personas:t=[],selectedIds:e=[],mode:i="random",side:n,view:a={},effects:s=[],overrides:o={},lastKey:r=null,rng:d=Math.random}={}){let u=a?.verdict&&o?.[a.verdict]||n&&o?.[n],l=[];if(u){let f=t.find(g=>g.id===u);f&&(l=[f])}if(l.length||(l=e.map(f=>t.find(g=>g.id===f)).filter(Boolean)),!l.length)return null;l=i==="fixed"||u?[l[0]]:$t(l,d);let h=Ft(n,a,s);for(let f of l)for(let g of h){let S=f.lines?.[g];if(!S?.length)continue;let X=S.map((y,k)=>({line:y,key:`${f.id}:${g}:${k}`})),I=X.filter(y=>y.key!==r),q=I.length?I:X,j=q[Math.floor(d()*q.length)];return{persona:f,category:g,line:j.line,key:j.key}}return null}var L=t=>document.getElementById(t),m=null,$=[],G=[],_t={problem:"Two Sum",difficulty:"Easy",verdict:"accepted",verdictLabel:"Accepted",runtime:"2 ms",runtimePercentile:98.4,memoryPercentile:84.1,attempt:1},zt={problem:"Two Sum",difficulty:"Easy",verdict:"wrong_answer",verdictLabel:"Wrong Answer",runtime:"\u2014",runtimePercentile:null,memoryPercentile:null,attempt:1};async function Ye(){m=await J(),$=await me(m),G=await Se(m),L("enabled")&&(L("enabled").checked=m.enabled!==!1),L("muted")&&(L("muted").checked=!!m.muted);let t=L("popupActiveTheme");if(t)if(m.themeMode==="random")t.textContent="Surprise me";else{let i=$.find(n=>n.id===m.acceptedThemeId)||$[0];t.textContent=i?i.name:"Standard"}let e=L("popupActiveVoice");if(e)if(!m.voiceEnabled)e.textContent="Off";else if(m.voiceIds&&m.voiceIds.length>0)if(m.voiceIds.length===1){let i=G.find(n=>n.id===m.voiceIds[0]);e.textContent=i?i.name:m.voiceIds[0]}else e.textContent=`Random (${m.voiceIds.length} voices)`;else e.textContent="None"}async function Qe(t){m||(m=await J()),$.length===0&&($=await me(m));let e=t==="accepted",i=e?m.acceptedThemeId:m.rejectedThemeId,n=$.find(o=>o.id===i)||$[0],a=e?n?.accepted:n?.rejected,s=e?_t:zt;if(a){let o=!m.muted&&m.voiceEnabled&&m.voiceLayering!=="sfx-only";!m.muted&&(m.voiceLayering!=="voice-only"||!m.voiceEnabled)&&Ue(a.sound,m);let r=null;if(o){G.length===0&&(G=await Se(m));let d=Xe({personas:G,selectedIds:m.voiceIds,mode:m.voiceIds?.length>1?"random":"fixed",side:e?"accepted":"rejected",view:s,effects:[],overrides:m.voiceOverrides});if(d){let u=m.voiceLayering==="both"?350:0;r=new Promise(l=>{setTimeout(async()=>{try{await He(d,m)}finally{l()}},u)})}}await Ge(e?"accepted":"wrong_answer",a,s,{settings:m,effects:[],holdUntil:r})}}(async()=>(await Ye(),L("enabled")?.addEventListener("change",async t=>{m=await ue({enabled:t.target.checked})}),L("muted")?.addEventListener("change",async t=>{m=await ue({muted:t.target.checked})}),L("btnPlayWin")?.addEventListener("click",()=>{Qe("accepted")}),L("btnPlayLoss")?.addEventListener("click",()=>{Qe("rejected")}),L("linkOpenSettings")?.addEventListener("click",()=>{chrome.runtime?.openOptionsPage?chrome.runtime.openOptionsPage():window.open(chrome.runtime?.getURL?chrome.runtime.getURL("options.html"):"options.html")}),je(()=>{Ye()})))();})();
