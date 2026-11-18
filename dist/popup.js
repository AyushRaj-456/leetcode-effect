(()=>{var Ce=["cute-jp-girl","korean-idol","hindi-hype","kannada-hype","tamil-hype","hindi-calm-female","tsundere-jp-girl","energetic-jp-boy","grandma","sultry-male-deep","sultry-female-us"],pe={enabled:!0,muted:!1,volume:.8,reducedMotion:!1,durationScale:1,themeMode:"random",acceptedThemeId:"anime-studio",rejectedThemeId:"anime-studio",separateWinLossThemes:!1,verdictThemes:{},soundChoice:"theme",verdictSounds:{},voiceEnabled:!0,voiceMode:"random",voiceIds:["british-female-natural"],voiceLayering:"both",voiceVolume:1,voiceLocalOnly:!1,personaTuning:{},voiceOverrides:{},customThemes:[],customPersonas:[],customSounds:[],hideProblemName:!1,screenShake:!0,safeMode:!1,calmAnimations:!1,hasSeenAccessibilityNotice:!1,hasSeenHowItWorks:!1},rt=t=>new Promise(e=>{if(typeof chrome>"u"||!chrome.storage?.local){e(void 0);return}chrome.storage.local.get(t,n=>e(n?n[t]:void 0))}),ot=(t,e)=>new Promise(n=>{if(typeof chrome>"u"||!chrome.storage?.local){n();return}chrome.storage.local.set({[t]:e},n)});function Pe(t){if(!t||typeof t!="object")return{...pe};let e={...pe,...t};if(t.calmAnimations!==void 0){let i=!!t.calmAnimations;e.calmAnimations=i,e.safeMode=i,e.reducedMotion=i,e.screenShake=!i}else if(t.safeMode!==void 0||t.reducedMotion!==void 0||t.screenShake!==void 0){let i=!!(t.safeMode||t.reducedMotion||t.screenShake===!1);e.calmAnimations=i,e.safeMode=i,e.reducedMotion=i,e.screenShake=!i}else e.calmAnimations=!1,e.safeMode=!1,e.reducedMotion=!1,e.screenShake=!0;t.separateWinLossThemes!==void 0?e.separateWinLossThemes=!!t.separateWinLossThemes:e.separateWinLossThemes=!!(t.acceptedThemeId&&t.rejectedThemeId&&t.acceptedThemeId!==t.rejectedThemeId),e.soundChoice||(e.soundChoice="theme");let n=new Set(Ce);if(Array.isArray(e.voiceIds)?e.voiceIds=e.voiceIds.filter(i=>!n.has(i)):e.voiceIds=[],t.voiceMode==="fixed"&&e.voiceIds.length>1?(e.voiceIds=[e.voiceIds[0]],e.voiceMode="random"):e.voiceIds.length===0&&(e.voiceIds=[...pe.voiceIds],e.voiceMode="random"),e.voiceOverrides&&typeof e.voiceOverrides=="object"){let i={...e.voiceOverrides},s=!1;for(let[a,o]of Object.entries(i))n.has(o)&&(i[a]=null,s=!0);s&&(e.voiceOverrides=i)}if(e.personaTuning&&typeof e.personaTuning=="object"){let i={...e.personaTuning},s=!1;for(let a of Ce)a in i&&(delete i[a],s=!0);s&&(e.personaTuning=i)}return e.testerPersona&&n.has(e.testerPersona)&&(e.testerPersona="__active__"),(!e.themeMode||e.themeMode!=="random"&&e.themeMode!=="fixed")&&(e.themeMode="random"),e}async function J(){let t=await rt("settings");return Pe(t)}async function he(t){let n={...await J(),...t};"calmAnimations"in t&&(n.safeMode=!!t.calmAnimations,n.reducedMotion=!!t.calmAnimations,n.screenShake=!t.calmAnimations);let i=Pe(n);return await ot("settings",i),i}function $e(t){typeof chrome<"u"&&chrome.storage?.onChanged&&chrome.storage.onChanged.addListener((e,n)=>n==="local"&&t(e))}var Fe=new Set(["impact","brush","serif","mono","clean"]),_e=["builtin:","assets/","idb:","data:image/"],Be=["builtin:","assets/","idb:","data:audio/"],me=new Set(["rocket","thunderstorm","tornado","volcanic-eruption","earthquake","tsunami","blizzard","meteor-shower","sandstorm","aurora-night","lunar-landing","orbital-sunrise","ocean-sunset","mountain-sunrise","hyperspace-jump","deep-sea","neon-coast-sunset","palm-street-night","getaway-drive","beachfront-cruise","skyline-searchlights","none"]),ct=2*1024*1024,lt=5*1024*1024,dt=8*1024*1024;function O(t){return typeof t!="string"?!1:/<[a-z/!]|<!/i.test(t)||t.includes("<")||t.includes(">")}function W(t){if(typeof t!="string"||!t.trim()||t.length>60)return!1;let e=t.trim().toLowerCase();return e.includes("<")||e.includes(">")||e.includes("url")||e.includes("javascript")||e.includes("expression")||e.includes("(")&&!/^(rgb|rgba|hsl|hsla)\(/.test(e)?!1:typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("color",t):/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(e)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(e)||/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(e)?!0:new Set(["transparent","currentcolor","black","white","red","green","blue","yellow","orange","purple","gray","grey","cyan","magenta","silver","maroon","navy","teal","olive","lime","aqua","fuchsia","gold","indigo","pink","violet","crimson","coral","khaki","plum","salmon","tan","turquoise","lavender","beige","azure","ivory","wheat"]).has(e)}function Oe(t){if(typeof t!="string")return 0;let e=t.indexOf(",");if(e===-1)return 0;let n=t.slice(e+1).replace(/\s/g,""),i=n.endsWith("==")?2:n.endsWith("=")?1:0;return Math.max(0,Math.floor(n.length*3/4)-i)}function ge(t){if(typeof t!="string")return!0;let e=t.trim().toLowerCase();return e.startsWith("http:")||e.startsWith("https:")||e.startsWith("//")||e.startsWith("file:")||e.startsWith("javascript:")||e.startsWith("blob:")}function ze(t,e,n){if(t==null)return;if(typeof t=="string"){!me.has(t)&&!/^[a-z0-9-]{2,40}$/.test(t)&&n.push(`${e} must be a known scene engine or valid identifier`);return}if(typeof t!="object"||Array.isArray(t)){n.push(`${e} must be a string or object`);return}let i=t.engine||t.id;i!==void 0&&(typeof i!="string"||!me.has(i)&&!/^[a-z0-9-]{2,40}$/.test(i))&&n.push(`${e}.engine must be one of: ${[...me].join(", ")}`),t.intensity!==void 0&&(typeof t.intensity!="number"||t.intensity<0||t.intensity>1)&&n.push(`${e}.intensity must be a number between 0 and 1`);let s=(a,o)=>{if(!(!a||typeof a!="object"))for(let[r,l]of Object.entries(a))typeof l=="string"?(O(l)&&n.push(`${o}.${r} must not contain HTML markup or tags`),ge(l)&&n.push(`${o}.${r} contains disallowed URL scheme`)):typeof l=="object"&&l!==null&&s(l,`${o}.${r}`)};s(t,e)}function ut(t,e,n){if(t!=null){if(typeof t!="object"||Array.isArray(t)){n.push(`${e} must be an object`);return}t.particles!==void 0&&(typeof t.particles!="string"||O(t.particles))&&n.push(`${e}.particles must be a string without HTML markup`),t.density!==void 0&&(typeof t.density!="number"||t.density<0||t.density>5)&&n.push(`${e}.density must be a number between 0 and 5`)}}function ye(t){let e=[];if(!t||typeof t!="object"||Array.isArray(t))return{ok:!1,errors:["Theme is not an object"]};if(t.schema!==1&&t.schema!==1.1&&t.schema!=="1.1"&&e.push("schema must be 1 or 1.1"),(typeof t.id!="string"||!/^[a-z0-9-]{2,40}$/.test(t.id))&&e.push("id must be 2-40 chars: a-z, 0-9, -"),typeof t.name!="string"||!t.name.trim()?e.push("name is required"):t.name.length>40?e.push("name must not exceed 40 characters"):O(t.name)&&e.push("name must not contain HTML markup or tags"),t.description!==void 0&&(typeof t.description!="string"||!t.description.trim()?e.push("description must be a non-empty string"):t.description.length>200?e.push("description must not exceed 200 characters"):O(t.description)&&e.push("description must not contain HTML markup or tags")),t.author!==void 0&&(typeof t.author!="string"||!t.author.trim()?e.push("author must be a non-empty string"):t.author.length>40?e.push("author must not exceed 40 characters"):O(t.author)&&e.push("author must not contain HTML markup or tags")),t.version!==void 0&&(typeof t.version!="string"||t.version.length>20)&&e.push("version must be a string up to 20 characters"),t.tags!==void 0)if(!Array.isArray(t.tags)||t.tags.some(i=>typeof i!="string"))e.push("tags must be an array of strings");else if(t.tags.length>20)e.push("tags must not contain more than 20 items");else for(let i of t.tags)!i.trim()||i.length>30?e.push("each tag must be 1 to 30 characters"):O(i)&&e.push("tags must not contain HTML markup or tags");t.scene!==void 0&&ze(t.scene,"scene",e);let n=0;for(let i of["accepted","rejected"]){let s=t[i];if(!s||typeof s!="object"||Array.isArray(s)){e.push(`${i} section is missing or invalid`);continue}if(s.scene!==void 0&&ze(s.scene,`${i}.scene`,e),s.motion!==void 0&&ut(s.motion,`${i}.motion`,e),!s.strip||typeof s.strip!="object"||Array.isArray(s.strip)){e.push(`${i}.strip is required`);continue}if(!s.strip.text||typeof s.strip.text!="object"||Array.isArray(s.strip.text))e.push(`${i}.strip.text is required`);else{let a=s.strip.text;typeof a.main!="string"||!a.main.trim()?e.push(`${i}.strip.text.main is required`):a.main.length>60?e.push(`${i}.strip.text.main must not exceed 60 characters`):O(a.main)&&e.push(`${i}.strip.text.main must not contain HTML markup or tags`),a.sub!==void 0&&(typeof a.sub!="string"?e.push(`${i}.strip.text.sub must be a string`):a.sub.length>100?e.push(`${i}.strip.text.sub must not exceed 100 characters`):O(a.sub)&&e.push(`${i}.strip.text.sub must not contain HTML markup or tags`)),a.subFallback!==void 0&&(typeof a.subFallback!="string"?e.push(`${i}.strip.text.subFallback must be a string`):a.subFallback.length>60?e.push(`${i}.strip.text.subFallback must not exceed 60 characters`):O(a.subFallback)&&e.push(`${i}.strip.text.subFallback must not contain HTML markup or tags`)),a.font!==void 0&&!Fe.has(a.font)&&e.push(`${i}.strip.text.font must be one of: ${[...Fe].join(", ")}`),a.color!==void 0&&!W(a.color)&&e.push(`${i}.strip.text.color must be a valid, safe CSS color`)}if(s.strip.background!==void 0){let a=s.strip.background;if(!a||typeof a!="object"||Array.isArray(a))e.push(`${i}.strip.background must be an object`);else if(a.type==="gradient")if(a.angle!==void 0&&(typeof a.angle!="number"||a.angle<0||a.angle>360)&&e.push(`${i}.strip.background.angle must be between 0 and 360`),!Array.isArray(a.stops)||a.stops.length<2||a.stops.length>6)e.push(`${i}.strip.background.stops must be an array of 2 to 6 colors`);else for(let o of a.stops)W(o)||e.push(`${i}.strip.background stop '${o}' is not a valid CSS color`);else a.type==="solid"||a.value?(!a.value||!W(a.value))&&e.push(`${i}.strip.background.value must be a valid CSS color`):e.push(`${i}.strip.background.type must be 'solid' or 'gradient'`)}if(s.strip.accentColor!==void 0&&!W(s.strip.accentColor)&&e.push(`${i}.strip.accentColor must be a valid, safe CSS color`),s.strip.image!==void 0&&s.strip.image!==null){let a=s.strip.image;if(!a||typeof a!="object"||Array.isArray(a))e.push(`${i}.strip.image must be an object or null`);else if(a.position!==void 0&&a.position!=="left"&&a.position!=="right"&&e.push(`${i}.strip.image.position must be 'left' or 'right'`),typeof a.src!="string"||!a.src.trim())e.push(`${i}.strip.image.src is required`);else if(ge(a.src))e.push(`${i}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!_e.some(o=>a.src.startsWith(o)))e.push(`${i}.strip.image.src prefix must be one of: ${_e.join(", ")}`);else if(a.src.startsWith("data:image/")){let o=Oe(a.src);if(n+=o,o>ct&&e.push(`${i}.strip.image exceeds 2 MB limit (${Math.round(o/1024)} KB)`),a.src.startsWith("data:image/svg+xml"))try{let r=a.src.indexOf(","),l=atob(a.src.slice(r+1));/<script|onload|onerror|onclick|javascript:/i.test(l)&&e.push(`${i}.strip.image SVG contains executable scripts or event handlers`)}catch{e.push(`${i}.strip.image invalid base64 SVG data`)}}}if(s.overlay!==void 0&&(!s.overlay||typeof s.overlay!="object"||Array.isArray(s.overlay)?e.push(`${i}.overlay must be an object`):s.overlay.tint!==void 0&&!W(s.overlay.tint)&&e.push(`${i}.overlay.tint must be a valid CSS color`)),s.sound!==void 0){if(!s.sound||typeof s.sound!="object"||Array.isArray(s.sound))e.push(`${i}.sound must be an object`);else if(s.sound.volume!==void 0&&(typeof s.sound.volume!="number"||s.sound.volume<0||s.sound.volume>1)&&e.push(`${i}.sound.volume must be between 0 and 1`),s.sound.sources!==void 0)if(!Array.isArray(s.sound.sources))e.push(`${i}.sound.sources must be an array`);else if(s.sound.sources.length>10)e.push(`${i}.sound.sources cannot exceed 10 items`);else for(let a of s.sound.sources){let o=typeof a=="string"?a:a?.src;if(typeof o!="string"||!o.trim()){e.push(`${i}.sound.sources item requires a non-empty 'src'`);continue}if(o.startsWith("tts:"))e.push(`${i}.sound.sources cannot use 'tts:' source; theme sounds must not contain speech`);else if(ge(o))e.push(`${i}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Be.some(r=>o.startsWith(r)))e.push(`${i}.sound.sources item prefix must be one of: ${Be.join(", ")}`);else if(o.startsWith("data:audio/")){let r=Oe(o);n+=r,r>lt&&e.push(`${i}.sound.sources audio exceeds 5 MB limit (${Math.round(r/1024)} KB)`)}a&&typeof a=="object"?(a.start!==void 0&&(typeof a.start!="number"||a.start<0)&&e.push(`${i}.sound.sources start must be a non-negative number`),a.end!==void 0&&(typeof a.end!="number"||a.start!==void 0&&a.end<=a.start)&&e.push(`${i}.sound.sources end must be greater than start`),a.volume!==void 0&&(typeof a.volume!="number"||a.volume<0||a.volume>1)&&e.push(`${i}.sound.sources volume must be between 0 and 1`)):typeof a!="string"&&e.push(`${i}.sound.sources items must be strings or source objects`)}}}return n>dt&&e.push(`Total embedded media (${Math.round(n/(1024*1024))} MB) exceeds 8 MB cap`),{ok:e.length===0,errors:e}}var Z=null;async function ft(){if(Z)return Z;let t=await(await fetch(chrome.runtime.getURL("themes/index.json"))).json();return Z=(await Promise.all(t.themes.map(async n=>(await fetch(chrome.runtime.getURL(`themes/presets/${n}.json`))).json()))).filter(n=>ye(n).ok),Z}async function be(t={}){let e=await ft(),n=(t.customThemes||[]).filter(i=>ye(i).ok);return[...e,...n]}var pt=["accepted","accepted_first_try","accepted_hard","combo_5","combo_10","combo_20","level_up","rank_up","rejected","rejected_time_limit","rejected_memory_limit","rejected_runtime_error","rejected_compile_error","rejected_wrong_answer","rejected_output_limit","mercy"],ht=["builtin:","assets/","idb:","data:audio/"];function ee(t){return typeof t!="string"?!1:/<[a-z/!]|<!/i.test(t)||t.includes("<")||t.includes(">")}function mt(t){if(typeof t!="string")return 0;let e=t.indexOf(",");if(e===-1)return 0;let n=t.slice(e+1).replace(/\s/g,""),i=n.endsWith("==")?2:n.endsWith("=")?1:0;return Math.max(0,Math.floor(n.length*3/4)-i)}function gt(t){if(typeof t!="string"||!t.trim())return!1;let e=t.trim().toLowerCase();return e.startsWith("http:")||e.startsWith("https:")||e.startsWith("//")||e.startsWith("javascript:")||e.startsWith("file:")||e.startsWith("blob:")?!1:ht.some(n=>e.startsWith(n))}function xe(t){let e=[];if(!t||typeof t!="object")return{ok:!1,errors:["Persona is not an object"]};if(t.schema!==1&&e.push("schema must be 1"),(typeof t.id!="string"||!/^[a-z0-9-]{2,40}$/.test(t.id))&&e.push("id must be 2-40 chars: a-z, 0-9, -"),typeof t.name!="string"||!t.name.trim()?e.push("name is required"):t.name.length>60?e.push("name cannot exceed 60 characters"):ee(t.name)&&e.push("name cannot contain HTML markup"),t.description&&ee(t.description)&&e.push("description cannot contain HTML markup"),t.direction&&ee(t.direction)&&e.push("direction cannot contain HTML markup"),typeof t.featured<"u"&&typeof t.featured!="boolean"&&e.push("featured must be a boolean"),(!t.tts||typeof t.tts.lang!="string"||!t.tts.lang.trim())&&e.push("tts.lang is required"),!t.lines||typeof t.lines!="object")e.push("lines is required");else{for(let i of["accepted","rejected"])(!Array.isArray(t.lines[i])||!t.lines[i].length)&&e.push(`lines.${i} needs at least one line`);let n=0;for(let[i,s]of Object.entries(t.lines)){if(!pt.includes(i)){e.push(`unknown category: ${i}`);continue}if(!Array.isArray(s)){e.push(`lines.${i} must be an array`);continue}for(let a=0;a<s.length;a++){let o=s[a];if(!o||typeof o.text!="string"&&typeof o.src!="string"){e.push(`lines.${i}[${a}]: each line needs text or src`);continue}if(typeof o.text=="string"&&(o.text.length>120&&e.push(`lines.${i}[${a}]: text exceeds 120 characters`),ee(o.text)&&e.push(`lines.${i}[${a}]: text contains HTML markup`)),typeof o.src=="string"){if(!gt(o.src))e.push(`lines.${i}[${a}]: src format not allowed (remote URLs prohibited)`);else if(o.src.startsWith("data:audio/")){let r=mt(o.src);r>3145728&&e.push(`lines.${i}[${a}]: embedded audio exceeds 3 MB limit`),n+=r}}}}n>8388608&&e.push(`Total embedded audio (${(n/1024/1024).toFixed(1)} MB) exceeds 8 MB cap`)}return{ok:e.length===0,errors:e}}var te=null;async function ve(t={}){if(!te)try{let i=o=>typeof chrome<"u"&&chrome.runtime?.getURL?chrome.runtime.getURL(o):o,s=await(await fetch(i("voices/index.json"))).json();te=(await Promise.all(s.personas.map(async o=>(await fetch(i(`voices/personas/${o}.json`))).json()))).filter(o=>xe(o).ok)}catch(i){console.warn("[LeetCode Effects] Failed to load shipped personas:",i),te=[]}let e=Array.isArray(t?.customPersonas)?t.customPersonas.filter(i=>xe(i).ok):[];return[...te.filter(i=>!e.some(s=>s.id===i.id)),...e]}var yt="leetcode-effects",Te="assets";function bt(){return new Promise((t,e)=>{let n=indexedDB.open(yt,1);n.onupgradeneeded=()=>n.result.createObjectStore(Te),n.onsuccess=()=>t(n.result),n.onerror=()=>e(n.error)})}var we=new Map;async function R(t){if(!t||typeof t!="string")return null;if(we.has(t))return we.get(t);let e=null;try{if(t.startsWith("data:image/")||t.startsWith("data:audio/"))e=t;else if(t.startsWith("idb:")){let n=await bt(),i=await new Promise(s=>{let a=n.transaction(Te).objectStore(Te).get(t.slice(4));a.onsuccess=()=>s(a.result),a.onerror=()=>s(null)});i&&(e=URL.createObjectURL(i))}else t.startsWith("assets/")&&(e=chrome.runtime.getURL(t))}catch{return null}return e&&we.set(t,e),e}var xt=["samantha","victoria","karen","moira","tessa","fiona","kyoko","nanami","ayumi","haruka","sayaka","amelie","anna","milena","lekha","ava","allison","serena","susan","veena","heera","kalpana","yuna","sun-hi","zira","hazel","eva","katja","hortense","julie","hedda","elsa","helena","cosimo","chitra","libby","sonia","maisie","kate","stephanie","mia","alice","google uk english female","google us english","google \u65E5\u672C\u8A9E","google fran\xE7ais","google espa\xF1ol","google deutsch","google \u0939\u093F\u0928\u094D\u0926\u0940","google \uD55C\uAD6D\uC758","#female"],vt=["daniel","alex","fred","otoya","ichiro","keita","sinji","thomas","tarik","yuri","rishi","tom","oliver","david","mark","george","richard","james","ravi","hemant","stefan","paul","valluvar","madhur","seung","google uk english male","#male"];function Ie(t){let e=t.toLowerCase();return/\b(female|woman|girl)\b/.test(e)?!0:xt.some(n=>e.includes(n))}function wt(t){let e=t.toLowerCase();return Ie(t)?!1:/\b(male|man|boy)\b/.test(e)?!0:vt.some(n=>e.includes(n))}function ie(t){return String(t||"").toLowerCase().replace(/_/g,"-")}function Tt(t){if(!t)return!1;let e=String(t.name||"").toLowerCase();return e.includes("natural")||e.includes("neural")||e.includes("online")||e.includes("premium")||e.includes("enhanced")}var St=["sonia","libby","maisie","google uk english female","google english uk","serena","kate","samantha","allison","ava","stephanie","oliver"],kt=["espeak","festival","compact","desktop","klatt","mbrola"];function At(t,e={}){if(!t||!t.lang)return-1;let n=ie(e.lang||"en-GB"),i=n.split("-")[0],s=ie(t.lang),a=s.split("-")[0],o=String(t.name||"").toLowerCase();if(a!==i)return-1;let r=0;s===n?r+=50:r+=20,n==="en-gb"&&(o.includes("uk")||o.includes("united kingdom")||o.includes("great britain")||o.includes("british")||s==="en-gb")&&(r+=25);for(let d of e.hints||[]){let p=String(d||"").toLowerCase().trim();p&&o.includes(p)&&(r+=15)}let l=Ie(o),u=wt(o);return e.gender==="female"?l?r+=10:u&&(r-=10):e.gender==="male"&&(u?r+=10:l&&(r-=10)),Tt(t)&&(r+=30),St.some(d=>o.includes(d))&&(r+=15),kt.some(d=>o.includes(d))&&(r-=15),t.localService&&(r+=5),Math.max(1,r)}function Ve(t,e={}){if(!Array.isArray(t)||!t.length)return null;let i=ie(e.lang||"en-GB").split("-")[0],s=t.filter(r=>!r||!r.lang||e.localOnly&&r.localService===!1?!1:ie(r.lang).split("-")[0]===i);if(!s.length)return null;let a=null,o=-1;for(let r of s){let l=At(r,e);l>o&&(a=r,o=l)}return a}function qe(t,e=null,n=Math.random){if(!Array.isArray(t)||t.length===0)return null;if(t.length===1)return t[0];let i=l=>l&&typeof l=="object"?l.src:l,s=i(e),a=t.filter(l=>i(l)!==s),o=a.length>0?a:t,r=Math.floor(n()*o.length);return o[r]}var A=null,De=!1,P=null,k=null,N=new Set,z=new Set,se=new Set,We=null;function Re(t){De||(De=!0,console.debug("[LeetCode Effects] sound blocked or failed:",t))}function Mt(t){if(!P&&typeof t.createDynamicsCompressor=="function")try{P=t.createDynamicsCompressor(),P.threshold.setValueAtTime(-12,t.currentTime),P.knee.setValueAtTime(10,t.currentTime),P.ratio.setValueAtTime(12,t.currentTime),P.attack.setValueAtTime(.003,t.currentTime),P.release.setValueAtTime(.25,t.currentTime),P.connect(t.destination)}catch{P=null}if(!k&&typeof t.createGain=="function")try{k=t.createGain(),k.gain.setValueAtTime(1,t.currentTime),P?k.connect(P):k.connect(t.destination)}catch{k=null}}function Ne(){return!A&&typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)&&(A=new(window.AudioContext||window.webkitAudioContext)),A&&A.state==="suspended"&&A.resume().catch(t=>Re(t)),A&&Mt(A),A}function c(t,e,{f:n,t:i=0,d:s=.2,type:a="sine",g:o=.5,slideTo:r=null}){let l=t.createOscillator(),u=t.createGain();l.type=a,l.frequency.setValueAtTime(n,t.currentTime+i),r&&l.frequency.exponentialRampToValueAtTime(Math.max(1,r),t.currentTime+i+s),u.gain.setValueAtTime(1e-4,t.currentTime+i),u.gain.exponentialRampToValueAtTime(o,t.currentTime+i+.015),u.gain.exponentialRampToValueAtTime(1e-4,t.currentTime+i+s),l.connect(u).connect(e),l.start(t.currentTime+i),l.stop(t.currentTime+i+s+.05)}function h(t,e,{t:n=0,d:i=.2,g:s=.4,filterFreq:a=null,filterType:o="lowpass"}){let r=t.createBuffer(1,Math.floor(t.sampleRate*i),t.sampleRate),l=r.getChannelData(0);for(let p=0;p<l.length;p++)l[p]=(Math.random()*2-1)*(1-p/l.length);let u=t.createBufferSource(),d=t.createGain();if(u.buffer=r,d.gain.setValueAtTime(1e-4,t.currentTime+n),d.gain.exponentialRampToValueAtTime(s,t.currentTime+n+.01),d.gain.exponentialRampToValueAtTime(1e-4,t.currentTime+n+i),a){let p=t.createBiquadFilter();p.type=o,p.frequency.setValueAtTime(a,t.currentTime+n),u.connect(p).connect(d).connect(e)}else u.connect(d).connect(e);u.start(t.currentTime+n)}var Ue={"victory-rise":(t,e)=>[523,659,784,1047].forEach((n,i)=>c(t,e,{f:n,t:i*.09,d:.35,type:"square",g:.22})),"victory-chime":(t,e)=>[880,1320,1760].forEach((n,i)=>c(t,e,{f:n,t:i*.12,d:.7,type:"sine",g:.3})),"ko-hit":(t,e)=>{h(t,e,{d:.25,g:.6}),c(t,e,{f:140,d:.5,type:"sawtooth",g:.6,slideTo:40}),c(t,e,{f:880,t:.18,d:.5,type:"triangle",g:.3})},"level-up":(t,e)=>[392,523,659,784,1047,1319].forEach((n,i)=>c(t,e,{f:n,t:i*.07,d:.25,type:"triangle",g:.3})),"defeat-down":(t,e)=>[392,349,311,262].forEach((n,i)=>c(t,e,{f:n,t:i*.18,d:.4,type:"sawtooth",g:.22})),"defeat-buzz":(t,e)=>{c(t,e,{f:110,d:.5,type:"square",g:.3}),c(t,e,{f:104,d:.5,type:"square",g:.3})},glitch:(t,e)=>{for(let n=0;n<6;n++)h(t,e,{t:n*.05,d:.04,g:.25}),c(t,e,{f:200+Math.random()*1200,t:n*.05,d:.04,type:"square",g:.15})},fanfare:(t,e)=>{[{f:261.6,t:0,d:.18,type:"triangle",g:.3},{f:329.6,t:.09,d:.18,type:"triangle",g:.3},{f:392,t:.18,d:.18,type:"triangle",g:.3},{f:523.3,t:.28,d:.55,type:"sawtooth",g:.35},{f:659.3,t:.32,d:.5,type:"sawtooth",g:.25},{f:1046.5,t:.36,d:.7,type:"sine",g:.3}].forEach(i=>c(t,e,i))},"power-up":(t,e)=>{c(t,e,{f:220,slideTo:1320,t:0,d:.45,type:"sawtooth",g:.3}),c(t,e,{f:440,slideTo:1760,t:.05,d:.45,type:"sine",g:.25});for(let n=0;n<5;n++)c(t,e,{f:880+n*220,t:.15+n*.05,d:.1,type:"triangle",g:.2})},"katana-slash":(t,e)=>{h(t,e,{t:0,d:.18,g:.7,filterFreq:1800,filterType:"highpass"}),c(t,e,{f:2800,slideTo:600,t:.02,d:.16,type:"sawtooth",g:.45}),c(t,e,{f:1400,t:.08,d:.3,type:"sine",g:.25})},"coin-cascade":(t,e)=>{[{f1:987,f2:1318,t:0},{f1:1108,f2:1480,t:.1},{f1:1244,f2:1661,t:.2},{f1:1318,f2:2093,t:.3}].forEach(({f1:i,f2:s,t:a})=>{c(t,e,{f:i,t:a,d:.12,type:"sine",g:.25}),c(t,e,{f:s,t:a+.04,d:.25,type:"square",g:.2})})},"boss-ko":(t,e)=>{h(t,e,{t:0,d:.4,g:.75}),c(t,e,{f:110,slideTo:28,t:0,d:.7,type:"sawtooth",g:.7}),c(t,e,{f:60,slideTo:22,t:.05,d:1,type:"sine",g:.8}),c(t,e,{f:1760,slideTo:220,t:.12,d:.6,type:"triangle",g:.25})},"airhorn-burst":(t,e)=>{[0,.14,.28].forEach(i=>{c(t,e,{f:466.16,t:i,d:.11,type:"sawtooth",g:.35}),c(t,e,{f:587.33,t:i,d:.11,type:"square",g:.25}),c(t,e,{f:698.46,t:i,d:.11,type:"sawtooth",g:.25}),c(t,e,{f:932.33,t:i,d:.11,type:"sine",g:.2})})},"dramatic-sting":(t,e)=>{c(t,e,{f:130.81,t:0,d:.7,type:"sawtooth",g:.4}),c(t,e,{f:155.56,t:0,d:.7,type:"sawtooth",g:.4}),c(t,e,{f:185,t:0,d:.7,type:"sawtooth",g:.4}),c(t,e,{f:65.41,slideTo:30,t:0,d:.8,type:"sine",g:.6}),h(t,e,{t:0,d:.2,g:.3})},"sad-trombone":(t,e)=>{[{f:293.66,slideTo:277.18,t:0,d:.28},{f:277.18,slideTo:261.63,t:.32,d:.28},{f:261.63,slideTo:246.94,t:.64,d:.32},{f:246.94,slideTo:185,t:1,d:.65}].forEach(i=>c(t,e,{...i,type:"sawtooth",g:.28}))},"record-scratch":(t,e)=>{h(t,e,{t:0,d:.08,g:.6,filterFreq:1200,filterType:"bandpass"}),c(t,e,{f:900,slideTo:180,t:.02,d:.12,type:"sawtooth",g:.4}),h(t,e,{t:.12,d:.14,g:.7,filterFreq:700,filterType:"lowpass"}),c(t,e,{f:550,slideTo:90,t:.14,d:.15,type:"square",g:.35})},heartbeat:(t,e)=>{c(t,e,{f:65,slideTo:40,t:0,d:.16,type:"sine",g:.7}),c(t,e,{f:52,slideTo:34,t:.22,d:.18,type:"sine",g:.6})},thunder:(t,e)=>{h(t,e,{t:0,d:.18,g:.85}),h(t,e,{t:.08,d:1.1,g:.6,filterFreq:320,filterType:"lowpass"}),c(t,e,{f:75,slideTo:25,t:.04,d:.9,type:"triangle",g:.5})},"laser-blast":(t,e)=>{c(t,e,{f:2400,slideTo:120,t:0,d:.22,type:"sawtooth",g:.4}),c(t,e,{f:1800,slideTo:90,t:.03,d:.2,type:"sine",g:.3})},"pixel-jump":(t,e)=>{c(t,e,{f:160,slideTo:640,t:0,d:.15,type:"square",g:.3})},"retro-game-over":(t,e)=>{[{f:523.25,t:0,d:.18},{f:392,t:.18,d:.18},{f:311.13,t:.36,d:.22},{f:261.63,t:.58,d:.45}].forEach(i=>c(t,e,{...i,type:"square",g:.25}))},"magic-sparkle":(t,e)=>{[1046.5,1318.5,1567.98,2093,2637].forEach((n,i)=>{c(t,e,{f:n,t:i*.07,d:.35,type:"sine",g:.25})})},"sub-drop":(t,e)=>{c(t,e,{f:130,slideTo:32,t:0,d:.85,type:"sine",g:.8})},"zen-gong":(t,e)=>{[185,370,555,925].forEach((n,i)=>{c(t,e,{f:n,t:0,d:1.4-i*.2,type:"sine",g:.35/(i+1)})}),h(t,e,{t:0,d:.08,g:.3,filterFreq:600,filterType:"lowpass"})},"speed-whoosh":(t,e)=>{h(t,e,{t:0,d:.28,g:.5,filterFreq:1400,filterType:"bandpass"}),c(t,e,{f:280,slideTo:720,t:0,d:.15,type:"sine",g:.2}),c(t,e,{f:720,slideTo:180,t:.15,d:.15,type:"sine",g:.15})},"buzzer-deny":(t,e)=>{c(t,e,{f:115,t:0,d:.38,type:"sawtooth",g:.35}),c(t,e,{f:122,t:0,d:.38,type:"sawtooth",g:.35})},"applause-burst":(t,e)=>{h(t,e,{t:0,d:.85,g:.45,filterFreq:2200,filterType:"bandpass"});for(let n=0;n<6;n++)c(t,e,{f:600+Math.random()*400,t:.1+n*.1,d:.08,type:"triangle",g:.15})},"combo-ping":(t,e)=>{c(t,e,{f:1760,slideTo:1700,t:0,d:.22,type:"sine",g:.35}),c(t,e,{f:3520,t:0,d:.08,type:"triangle",g:.15})},"cyber-glitch":(t,e)=>{for(let n=0;n<7;n++){let i=180+n*230%1600;c(t,e,{f:i,t:n*.04,d:.035,type:n%2===0?"square":"sawtooth",g:.2}),h(t,e,{t:n*.04,d:.03,g:.18})}},"weather-thunder":(t,e)=>{h(t,e,{t:0,d:.15,g:.8}),h(t,e,{t:.05,d:1.4,g:.65,filterFreq:260,filterType:"lowpass"}),c(t,e,{f:80,slideTo:22,t:.04,d:1.2,type:"triangle",g:.55}),c(t,e,{f:45,slideTo:18,t:.2,d:1.5,type:"sine",g:.6})},"weather-rain":(t,e)=>{h(t,e,{t:0,d:1.2,g:.35,filterFreq:2400,filterType:"bandpass"});for(let n=0;n<6;n++)h(t,e,{t:n*.15,d:.08,g:.2,filterFreq:3200,filterType:"highpass"})},"weather-wind-howl":(t,e)=>{h(t,e,{t:0,d:1.5,g:.4,filterFreq:600,filterType:"bandpass"}),c(t,e,{f:380,slideTo:520,t:.1,d:.8,type:"sine",g:.2}),c(t,e,{f:520,slideTo:340,t:.8,d:.7,type:"sine",g:.2})},"weather-sandstorm":(t,e)=>{h(t,e,{t:0,d:1.4,g:.5,filterFreq:1800,filterType:"highpass"}),h(t,e,{t:.1,d:1.2,g:.35,filterFreq:450,filterType:"lowpass"})},"weather-blizzard":(t,e)=>{h(t,e,{t:0,d:1.6,g:.45,filterFreq:1200,filterType:"bandpass"}),c(t,e,{f:620,slideTo:780,t:.15,d:.7,type:"triangle",g:.18}),c(t,e,{f:780,slideTo:550,t:.85,d:.65,type:"sine",g:.15})},"weather-tornado":(t,e)=>{c(t,e,{f:55,slideTo:35,t:0,d:1.8,type:"sawtooth",g:.5}),h(t,e,{t:0,d:1.8,g:.5,filterFreq:500,filterType:"lowpass"}),c(t,e,{f:440,slideTo:480,t:.4,d:.8,type:"sine",g:.15})},"space-rocket-rumble":(t,e)=>{h(t,e,{t:0,d:.3,g:.7,filterFreq:800,filterType:"bandpass"}),h(t,e,{t:.15,d:1.6,g:.75,filterFreq:220,filterType:"lowpass"}),c(t,e,{f:60,slideTo:32,t:.1,d:1.5,type:"sawtooth",g:.6}),c(t,e,{f:38,slideTo:24,t:.2,d:1.6,type:"sine",g:.7})},"space-thruster":(t,e)=>{h(t,e,{t:0,d:.4,g:.65,filterFreq:1500,filterType:"highpass"}),c(t,e,{f:320,slideTo:80,t:.02,d:.35,type:"sine",g:.3})},"space-orbital-sunrise":(t,e)=>{[261.6,329.6,392,523.3,659.3].forEach((n,i)=>{c(t,e,{f:n,t:i*.12,d:1.2,type:"sine",g:.22/(i*.2+1)})})},"space-lunar-silence":(t,e)=>{c(t,e,{f:55,t:0,d:1.5,type:"sine",g:.4}),c(t,e,{f:1200,t:.3,d:.12,type:"sine",g:.15})},"space-hyperspace":(t,e)=>{c(t,e,{f:110,slideTo:1760,t:0,d:.9,type:"sawtooth",g:.35}),h(t,e,{t:.3,d:.7,g:.5,filterFreq:2200,filterType:"bandpass"}),c(t,e,{f:88,slideTo:30,t:.85,d:.5,type:"sine",g:.6})},"space-warp-hum":(t,e)=>{c(t,e,{f:90,slideTo:120,t:0,d:.7,type:"triangle",g:.35}),c(t,e,{f:120,slideTo:85,t:.7,d:.7,type:"triangle",g:.35})},"city-neon-sunset":(t,e)=>{[220,277.2,329.6,415.3,554.4].forEach((n,i)=>{c(t,e,{f:n,t:i*.08,d:1.1,type:"sawtooth",g:.22})}),c(t,e,{f:110,t:.1,d:1.2,type:"sine",g:.4})},"city-wet-asphalt":(t,e)=>{h(t,e,{t:0,d:1.2,g:.35,filterFreq:1800,filterType:"bandpass"}),h(t,e,{t:.2,d:.5,g:.35,filterFreq:800,filterType:"lowpass"})},"city-getaway-rev":(t,e)=>{c(t,e,{f:65,slideTo:190,t:0,d:.6,type:"sawtooth",g:.5}),h(t,e,{t:.35,d:.4,g:.45,filterFreq:2800,filterType:"bandpass"}),c(t,e,{f:190,slideTo:280,t:.6,d:.5,type:"sawtooth",g:.45})},"city-beachfront-cruise":(t,e)=>{h(t,e,{t:0,d:1.4,g:.3,filterFreq:900,filterType:"lowpass"}),[392,493.9,587.3,784].forEach((n,i)=>{c(t,e,{f:n,t:.15+i*.1,d:.8,type:"sine",g:.2})})},"city-skyline-searchlight":(t,e)=>{for(let n=0;n<6;n++)h(t,e,{t:n*.18,d:.09,g:.35,filterFreq:300,filterType:"lowpass"});c(t,e,{f:140,slideTo:180,t:.1,d:1,type:"sine",g:.3})},"ambience-aurora":(t,e)=>{[440,554.4,659.3,880,1108.7].forEach((n,i)=>{c(t,e,{f:n,t:i*.1,d:1.3,type:"sine",g:.2})})},"ambience-ocean-waves":(t,e)=>{h(t,e,{t:0,d:1.6,g:.4,filterFreq:750,filterType:"lowpass"}),h(t,e,{t:.5,d:1.1,g:.25,filterFreq:2200,filterType:"bandpass"})},"ambience-mountain-breeze":(t,e)=>{h(t,e,{t:0,d:1.4,g:.3,filterFreq:1100,filterType:"bandpass"}),c(t,e,{f:1760,t:.3,d:.08,type:"sine",g:.12}),c(t,e,{f:2349,t:.42,d:.1,type:"sine",g:.1})},"ambience-deep-sea":(t,e)=>{c(t,e,{f:42,t:0,d:1.6,type:"sine",g:.6}),c(t,e,{f:880,t:.4,d:.3,type:"sine",g:.25})},"impact-earthquake":(t,e)=>{h(t,e,{t:0,d:1.5,g:.7,filterFreq:180,filterType:"lowpass"}),c(t,e,{f:55,slideTo:22,t:0,d:1.6,type:"sawtooth",g:.65})},"impact-volcano":(t,e)=>{h(t,e,{t:0,d:.4,g:.85,filterFreq:600,filterType:"lowpass"}),h(t,e,{t:.2,d:1.3,g:.65,filterFreq:250,filterType:"lowpass"}),c(t,e,{f:85,slideTo:26,t:.05,d:1.2,type:"sawtooth",g:.6})},"impact-meteor":(t,e)=>{c(t,e,{f:1800,slideTo:140,t:0,d:.35,type:"sawtooth",g:.4}),h(t,e,{t:.25,d:1.2,g:.8,filterFreq:400,filterType:"lowpass"}),c(t,e,{f:70,slideTo:24,t:.25,d:1.3,type:"sine",g:.7})},"impact-tsunami":(t,e)=>{h(t,e,{t:0,d:1.7,g:.6,filterFreq:500,filterType:"lowpass"}),c(t,e,{f:60,slideTo:35,t:.2,d:1.5,type:"triangle",g:.55})},"zen-bell-wind":(t,e)=>{[261.6,523.3,1046.5].forEach((n,i)=>{c(t,e,{f:n,t:0,d:1.5-i*.3,type:"sine",g:.3/(i+1)})}),h(t,e,{t:.2,d:1,g:.2,filterFreq:900,filterType:"bandpass"})},"hacker-data-burst":(t,e)=>{for(let n=0;n<8;n++)c(t,e,{f:800+n*240%1200,t:n*.04,d:.03,type:"square",g:.15}),h(t,e,{t:n*.04,d:.02,g:.2})},"chiptune-arpeggio":(t,e)=>{[261.6,329.6,392,523.3,659.3,784,1046.5].forEach((n,i)=>{c(t,e,{f:n,t:i*.05,d:.1,type:"square",g:.2})})},"stadium-crowd-cheer":(t,e)=>{h(t,e,{t:0,d:1.4,g:.5,filterFreq:1800,filterType:"bandpass"}),c(t,e,{f:440,t:.1,d:.35,type:"sawtooth",g:.25}),c(t,e,{f:554.4,t:.15,d:.35,type:"sawtooth",g:.25})},"haunted-creak-drone":(t,e)=>{c(t,e,{f:180,slideTo:340,t:0,d:.7,type:"sawtooth",g:.25}),c(t,e,{f:65,t:.2,d:1.3,type:"sine",g:.4})},"fantasy-choir-chime":(t,e)=>{[880,1320,1760].forEach((n,i)=>{c(t,e,{f:n,t:i*.08,d:.6,type:"sine",g:.2})}),[330,392,493.9,659.3].forEach(n=>{c(t,e,{f:n,t:.25,d:1.2,type:"triangle",g:.2})})},"cyber-synth-sweep":(t,e)=>{c(t,e,{f:120,slideTo:40,t:0,d:.5,type:"sawtooth",g:.45}),c(t,e,{f:480,slideTo:140,t:.05,d:.4,type:"square",g:.25})},"vinyl-warm-spin":(t,e)=>{for(let n=0;n<7;n++)h(t,e,{t:n*.12,d:.03,g:.25,filterFreq:1500,filterType:"highpass"});[392,493.9,587.3].forEach(n=>{c(t,e,{f:n,t:.1,d:.9,type:"sine",g:.25})})},"samurai-blade-ring":(t,e)=>{h(t,e,{t:0,d:.12,g:.6,filterFreq:2400,filterType:"highpass"}),c(t,e,{f:2637,t:.02,d:1.2,type:"sine",g:.35}),c(t,e,{f:5274,t:.02,d:.6,type:"sine",g:.15})},"monsoon-thunder-shower":(t,e)=>{h(t,e,{t:0,d:1.5,g:.45,filterFreq:2e3,filterType:"bandpass"}),h(t,e,{t:.4,d:1.1,g:.4,filterFreq:240,filterType:"lowpass"}),c(t,e,{f:55,slideTo:25,t:.4,d:.9,type:"sine",g:.4})}},si=Object.keys(Ue),He=[{id:"victory-rise",label:"Victory Rise",category:"Victory"},{id:"victory-chime",label:"Victory Chime",category:"Victory"},{id:"fanfare",label:"Victory Fanfare",category:"Victory"},{id:"power-up",label:"Power Up",category:"Victory"},{id:"magic-sparkle",label:"Magic Sparkle",category:"Victory"},{id:"applause-burst",label:"Crowd Cheer",category:"Victory"},{id:"stadium-crowd-cheer",label:"Arena Swell",category:"Victory"},{id:"fantasy-choir-chime",label:"Mystic Chime",category:"Victory"},{id:"coin-cascade",label:"Coin Cascade",category:"Arcade"},{id:"pixel-jump",label:"8-Bit Jump",category:"Arcade"},{id:"retro-game-over",label:"8-Bit Game Over",category:"Arcade"},{id:"level-up",label:"Level Up",category:"Arcade"},{id:"chiptune-arpeggio",label:"Chiptune Run",category:"Arcade"},{id:"laser-blast",label:"Laser Blast",category:"Sci-Fi"},{id:"sub-drop",label:"Sub Bass Drop",category:"Sci-Fi"},{id:"glitch",label:"Digital Glitch",category:"Sci-Fi"},{id:"cyber-glitch",label:"Cyber Glitch Burst",category:"Sci-Fi"},{id:"cyber-synth-sweep",label:"Synth Sweep",category:"Sci-Fi"},{id:"hacker-data-burst",label:"Terminal Data",category:"Sci-Fi"},{id:"katana-slash",label:"Katana Slash",category:"Action"},{id:"boss-ko",label:"Boss K.O.",category:"Action"},{id:"ko-hit",label:"Impact Strike",category:"Action"},{id:"speed-whoosh",label:"Speed Whoosh",category:"Action"},{id:"samurai-blade-ring",label:"Blade Ring",category:"Action"},{id:"thunder",label:"Thunder Crash",category:"Dramatic"},{id:"dramatic-sting",label:"Dramatic Sting",category:"Dramatic"},{id:"heartbeat",label:"Heartbeat",category:"Dramatic"},{id:"haunted-creak-drone",label:"Crypt Creak",category:"Dramatic"},{id:"vinyl-warm-spin",label:"Vinyl Spin",category:"Dramatic"},{id:"zen-gong",label:"Zen Temple Gong",category:"Zen"},{id:"combo-ping",label:"Combo Ping",category:"Zen"},{id:"zen-bell-wind",label:"Singing Bowl",category:"Zen"},{id:"defeat-down",label:"Defeat Down",category:"Defeat"},{id:"defeat-buzz",label:"Defeat Buzz",category:"Defeat"},{id:"sad-trombone",label:"Sad Trombone",category:"Comedy"},{id:"record-scratch",label:"Record Scratch",category:"Comedy"},{id:"airhorn-burst",label:"Airhorn Staccato",category:"Comedy"},{id:"buzzer-deny",label:"Access Denied Buzzer",category:"Defeat"},{id:"weather-thunder",label:"Thunder Strike",category:"Weather"},{id:"weather-rain",label:"Rain Shower",category:"Weather"},{id:"weather-wind-howl",label:"Wind Gust",category:"Weather"},{id:"weather-sandstorm",label:"Desert Sandstorm",category:"Weather"},{id:"weather-blizzard",label:"Blizzard Howl",category:"Weather"},{id:"weather-tornado",label:"Tornado Vortex",category:"Weather"},{id:"monsoon-thunder-shower",label:"Monsoon Rain",category:"Weather"},{id:"space-rocket-rumble",label:"Rocket Launch",category:"Space"},{id:"space-thruster",label:"Thruster Burst",category:"Space"},{id:"space-orbital-sunrise",label:"Orbital Sunrise",category:"Space"},{id:"space-lunar-silence",label:"Lunar Horizon",category:"Space"},{id:"space-hyperspace",label:"Hyperspace Jump",category:"Space"},{id:"space-warp-hum",label:"Warp Core",category:"Space"},{id:"city-neon-sunset",label:"Neon Coast Sunset",category:"City"},{id:"city-wet-asphalt",label:"Palm Street Rain",category:"City"},{id:"city-getaway-rev",label:"Getaway Engine",category:"City"},{id:"city-beachfront-cruise",label:"Beachfront Breeze",category:"City"},{id:"city-skyline-searchlight",label:"Skyline Searchlights",category:"City"},{id:"ambience-aurora",label:"Aurora Shimmer",category:"Ambience"},{id:"ambience-ocean-waves",label:"Ocean Surf",category:"Ambience"},{id:"ambience-mountain-breeze",label:"Mountain Dawn",category:"Ambience"},{id:"ambience-deep-sea",label:"Abyssal Depth",category:"Ambience"},{id:"impact-earthquake",label:"Seismic Tremor",category:"Impacts"},{id:"impact-volcano",label:"Volcanic Blast",category:"Impacts"},{id:"impact-meteor",label:"Meteor Impact",category:"Impacts"},{id:"impact-tsunami",label:"Tsunami Surge",category:"Impacts"}],ne=null,ae=null;function Ae(){ne&&(clearInterval(ne),ne=null)}function Lt(t=10){if(!k||!A||A.state==="closed")return;let e=A.currentTime,n=Math.max(.05,Math.pow(10,-Math.abs(t)/20));try{k.gain.cancelScheduledValues(e),k.gain.setValueAtTime(Math.max(1e-4,k.gain.value),e),k.gain.linearRampToValueAtTime(n,e+.08)}catch{}}function jt(){if(!k||!A||A.state==="closed")return;let t=A.currentTime;try{k.gain.cancelScheduledValues(t),k.gain.setValueAtTime(k.gain.value,t),k.gain.linearRampToValueAtTime(1,t+.15)}catch{}}function Ge(t="rain",e={}){if(e.muted)return{stop:()=>{}};let n=Ne();if(!n||!k)return{stop:()=>{}};let i=Math.min(1,Math.max(0,(e.volume??.8)*.35));if(i<=0)return{stop:()=>{}};let s=n.createGain(),a=n.currentTime;s.gain.setValueAtTime(1e-4,a),s.gain.linearRampToValueAtTime(i,a+.35),s.connect(k);let o=[],r=String(t||"rain").toLowerCase();try{if(r.includes("rocket")||r.includes("space")||r.includes("launch")){let u=n.createOscillator(),d=n.createGain();u.type="sawtooth",u.frequency.setValueAtTime(45,a),d.gain.setValueAtTime(.35,a),u.connect(d).connect(s),u.start(a),o.push(u,d)}else if(r.includes("thunder")||r.includes("rain")||r.includes("blizzard")||r.includes("sandstorm")){let u=n.createBuffer(1,Math.floor(n.sampleRate*2),n.sampleRate),d=u.getChannelData(0);for(let m=0;m<d.length;m++)d[m]=(Math.random()*2-1)*.5;let p=n.createBufferSource();p.buffer=u,p.loop=!0;let f=n.createBiquadFilter();f.type=r.includes("sandstorm")?"bandpass":"lowpass",f.frequency.setValueAtTime(r.includes("blizzard")?950:650,a),p.connect(f).connect(s),p.start(a),o.push(p,f)}else if(r.includes("city")||r.includes("neon")||r.includes("getaway")||r.includes("drive")){let u=n.createOscillator(),d=n.createBiquadFilter();u.type="sawtooth",u.frequency.setValueAtTime(65,a),d.type="lowpass",d.frequency.setValueAtTime(220,a),u.connect(d).connect(s),u.start(a),o.push(u,d)}else{let u=n.createOscillator();u.type="sine",u.frequency.setValueAtTime(110,a),u.connect(s),u.start(a),o.push(u)}}catch{}let l={gainNode:s,stop:()=>{se.delete(l);try{let u=n.currentTime;s.gain.cancelScheduledValues(u),s.gain.setValueAtTime(Math.max(1e-4,s.gain.value),u),s.gain.linearRampToValueAtTime(1e-4,u+.15),setTimeout(()=>{for(let d of o){try{d.stop?.()}catch{}try{d.disconnect()}catch{}}try{s.disconnect()}catch{}},180)}catch{}}};return se.add(l),l}function Et(){for(let t of se)try{t.stop()}catch{}se.clear()}function Me(){if(Ae(),ae=null,Et(),A&&A.state!=="closed"){let t=A.currentTime;for(let e of N)try{e.gain.cancelScheduledValues(t),e.gain.setValueAtTime(Math.max(1e-4,e.gain.value),t),e.gain.exponentialRampToValueAtTime(1e-4,t+.06),setTimeout(()=>{try{e.disconnect()}catch{}N.delete(e)},80)}catch{N.delete(e)}}for(let t of z)try{t.pause(),t.currentTime=0}catch{}if(z.clear(),typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}}async function Xe(t,e={}){if(!t||e.muted||!t.sources?.length)return;let n=Math.min(1,Math.max(0,(e.volume??.8)*(t.volume??1)));if(n<=0)return;let i=qe(t.sources,We);if(!i)return;We=i;let s=typeof i=="object"?i.src:i;if(!s)return;let a=typeof i=="object"&&Number.isFinite(i.volume)?i.volume:1,o=Math.min(1,Math.max(0,n*a)),r=typeof i=="object"&&Number.isFinite(i.start)?Math.max(0,i.start):0,l=typeof i=="object"&&Number.isFinite(i.end)?i.end:null;try{if(s.startsWith("builtin:")){let u=s.slice(8),d=Ue[u];if(!d)return;let p=Ne();if(!p)return;let f=p.createGain();f.gain.setValueAtTime(o,p.currentTime),f.connect(P||p.destination),N.add(f),d(p,f),setTimeout(()=>{try{f.disconnect()}catch{}N.delete(f)},2500)}else{if(s.startsWith("tts:"))return;{let u=await R(s);if(!u)return;let d=new Audio(u);d.volume=o,z.add(d),d.addEventListener("ended",()=>z.delete(d),{once:!0});let p=()=>{l!=null&&d.currentTime>=l&&(d.pause(),z.delete(d),d.removeEventListener("timeupdate",p))};if(r>0||l!=null){d.addEventListener("timeupdate",p);let f=async()=>{r>0&&(d.currentTime=r),await d.play()};d.readyState>=1?await f():d.addEventListener("loadedmetadata",f,{once:!0})}else await d.play()}}}catch(u){Re(u)}}var Se=null;function Ct(){if(!("speechSynthesis"in window))return Promise.resolve([]);let t=speechSynthesis.getVoices();return t.length?Promise.resolve(t):(Se||=new Promise(e=>{let n=setTimeout(()=>{Se=null,e(speechSynthesis.getVoices())},1500);speechSynthesis.addEventListener("voiceschanged",()=>{clearTimeout(n),e(speechSynthesis.getVoices())},{once:!0})}),Se)}var U=(t,e,n)=>Math.min(n,Math.max(e,t));function Pt(t="",e=1){let n=String(t||"").trim().length,i=U(Number(e)||1,.5,2),s=n/(14*i)*2+2.5;return Math.min(20,Math.max(2.5,s))*1e3}function $t(t,e){if(!t||!e)return!1;let n=String(t).toLowerCase().replace(/_/g,"-").split("-")[0],i=String(e),s=/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(i),a=/[\uac00-\ud7af]/.test(i),o=/[\u0900-\u097f]/.test(i),r=/[\u0b80-\u0bff]/.test(i),l=/[\u0c80-\u0cff]/.test(i);if(n==="en"){if(s||a||o||r||l)return!0}else if(n==="ja"){if(!s&&/^[a-zA-Z0-9\s.,!?'"()\-:;]+$/.test(i.trim()))return!0}else if(n==="ko"&&!a&&/^[a-zA-Z0-9\s.,!?'"()\-:;]+$/.test(i.trim()))return!0;return!1}async function ke(t,e={},n=.8,i={}){if(typeof window>"u"||!("speechSynthesis"in window))return;let s=String(t||"").slice(0,160).trim();if(!s)return;Ae();try{speechSynthesis.cancel()}catch{}let a=e.lang||"en-GB",o=a.toLowerCase().replace(/_/g,"-").split("-")[0];if($t(o,s)){console.debug(`[LeetCode Effects] Script mismatch for persona language '${a}' (persona: ${e.personaId||"unknown"}). Speech silenced.`);return}let r=await Ct(),l=Ve(r,e);if(!l||!l.lang){console.debug(`[LeetCode Effects] No matching voice for language: ${a} (persona: ${e.personaId||"unknown"}). Speech silenced to prevent incorrect language playback.`);return}if(String(l.lang).toLowerCase().replace(/_/g,"-").split("-")[0]!==o){console.debug(`[LeetCode Effects] Voice language mismatch (wanted: ${a}, got: ${l.lang}). Speech silenced.`);return}console.debug("[LeetCode Effects] Spoken line:",{path:i.path||"real submission",side:i.side||(i.category?.startsWith("accepted")?"accepted":"rejected"),personaId:e.personaId||i.personaId||null,category:i.category||null,lineId:i.lineId||null,utteranceLang:l.lang,matchedVoiceName:l.name,matchedVoiceLang:l.lang});let d=new SpeechSynthesisUtterance(s);return d.voice=l,d.lang=l.lang||a,d.pitch=U(e.pitch??1,0,2),d.rate=U(e.rate??1,.5,2),d.volume=U(n,0,1),new Promise(p=>{let f=!1,m=null,b=null,v=()=>{f||(f=!0,Ae(),clearTimeout(m),clearTimeout(b),ae===d&&(ae=null),p())};d.onend=v,d.onerror=v;let T=Pt(s,d.rate);m=setTimeout(v,T),b=setTimeout(v,2e4),ne=setInterval(()=>{typeof speechSynthesis<"u"&&speechSynthesis.speaking&&(speechSynthesis.pause(),speechSynthesis.resume())},5e3),ae=d;try{speechSynthesis.speak(d)}catch{v()}})}var Ft=new Map;async function Ye(t,e={},n={}){if(!(!t||e.muted)){if(typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}Lt(10);try{let i=U((e.volume??.8)*(e.voiceVolume??1),0,1),{persona:s,line:a,category:o,key:r}=t,l=e.personaTuning?.[s?.id]||{},u={personaId:s?.id,...s?.tts||{},...a?.tts||{},lang:a?.tts?.lang||s?.tts?.lang||"en-GB",pitch:l.pitch??a?.tts?.pitch??s?.tts?.pitch??1,rate:l.rate??a?.tts?.rate??s?.tts?.rate??1,localOnly:e.voiceLocalOnly},d={path:n.path||"real submission",side:n.side||(o?.startsWith("accepted")?"accepted":"rejected"),personaId:s?.id,category:o,lineId:a?.id||r||null},p=s?.kind==="recorded";if(a?.src)try{let f=Ft.get(a.src),m=f?f.src:await R(a.src);if(m)return console.debug("[LeetCode Effects] Spoken line (audio clip):",{...d,src:a.src}),await new Promise(b=>{let v=!1,T=null,j=setTimeout(()=>y(),2e4),x=new Audio(m);x.volume=i,z.add(x);let y=()=>{v||(v=!0,clearTimeout(T),clearTimeout(j),z.delete(x),b())};x.addEventListener("ended",y,{once:!0}),x.addEventListener("error",()=>{y(),a.text&&!p&&ke(a.text,u,i,d)},{once:!0}),x.addEventListener("loadedmetadata",()=>{Number.isFinite(x.duration)&&x.duration>0&&(T=setTimeout(y,(x.duration+1.5)*1e3))},{once:!0}),x.play().catch(()=>{y(),a.text&&!p&&ke(a.text,u,i,d)})})}catch{}if(a?.text&&!p)return await ke(a.text,u,i,d)}finally{jt()}}}function _t(t,e=[]){if(!t||t==="theme")return"Theme's own sound";let n=String(t).replace(/^builtin:/,""),i=He.find(a=>a.id===n);if(i)return i.label;let s=e.find(a=>a.id===n);return s?s.name:n.split("-").map(a=>a.charAt(0).toUpperCase()+a.slice(1)).join(" ")}function re(t,e){return t&&t!=="theme"?{sources:[t.startsWith("builtin:")?t:`builtin:${t}`],volume:1}:e||{sources:["builtin:victory-rise"],volume:1}}function oe(t={},e=[],n=[]){let i=t.themeMode==="random",s=null;i&&e.length>0?s=e[Math.floor(Math.random()*e.length)]:s=e.find(g=>g.id===t.acceptedThemeId)||e[0]||null;let a=null;i&&e.length>0?a=e[Math.floor(Math.random()*e.length)]:t.separateWinLossThemes?a=e.find(g=>g.id===t.rejectedThemeId)||s:a=s;let o="Standard";i?o="Surprise me (a different theme each time)":t.separateWinLossThemes&&s&&a&&s.id!==a.id?o=`Wins: ${s.name}, Losses: ${a.name}`:s&&(o=s.name);let l=(Array.isArray(t.voiceIds)?t.voiceIds:[]).map(g=>n.find(w=>w.id===g)).filter(Boolean);if(l.length===0&&t.voiceEnabled!==!1){let g=n.find(w=>w.id==="british-female-natural");g&&(l=[g])}let u=new Set(l.map(g=>g.id)),d=t.voiceOverrides?.accepted,p=t.voiceOverrides?.rejected,f=d&&u.has(d)&&l.find(g=>g.id===d)||null,m=p&&u.has(p)&&l.find(g=>g.id===p)||null,b={};if(f&&(b.accepted=f.id),m&&(b.rejected=m.id),t.voiceOverrides&&typeof t.voiceOverrides=="object")for(let[g,w]of Object.entries(t.voiceOverrides))g!=="accepted"&&g!=="rejected"&&w&&u.has(w)&&(b[g]=w);let v;if(!t.voiceEnabled)v="Off";else if(l.length===0)v="None";else if(f&&m&&f.id!==m.id)v=`${f.name} (wins) and ${m.name} (losses)`;else if(f&&!m&&l.length>1){let g=l.find(w=>w.id!==f.id)||l[0];v=`${f.name} (wins) and ${g.name} (losses)`}else!f&&m&&l.length>1?v=`${(l.find(w=>w.id!==m.id)||l[0]).name} (wins) and ${m.name} (losses)`:f&&m&&f.id===m.id?v=f.name:l.length===1?v=l[0].name:v=`${l[0].name} and ${l.length-1} more (one is picked each time)`;let T=t.soundChoice||"theme",j="Theme's own sound";t.muted?j="Muted":T!=="theme"&&(j=_t(T,t.customSounds||[]));let x=re(T,s?.accepted?.sound),y=re(T,a?.rejected?.sound);return{themeMode:i?"random":"fixed",winTheme:s,lossTheme:a,themeDisplay:o,voices:l,voiceDisplay:v,winOverride:f,lossOverride:m,validOverrides:b,soundChoice:T,soundDisplay:j,winSound:x,lossSound:y,getSoundForVerdict(g,w="accepted"){return T&&T!=="theme"?re(T,null):w!=="accepted"&&g&&t.verdictSounds?.[g]?{sources:[t.verdictSounds[g]],volume:1}:(w==="accepted"?s:a)?.[w]?.sound||re("theme",null)}}}var Le={impact:"Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",brush:"'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",serif:"Georgia, 'Times New Roman', 'Noto Serif JP', serif",mono:"'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",clean:"system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif"};function V(t,e="#ffffff"){return typeof t!="string"||t.length>80?e:typeof CSS>"u"||CSS.supports("color",t)?t:e}function Qe(t){if(!t)return"#222222";if(t.type==="gradient"){let e=(Array.isArray(t.stops)?t.stops:[]).slice(0,6).map(i=>V(i,"#444444"));for(;e.length<2;)e.push(e[0]||"#444444");return`linear-gradient(${Number.isFinite(t.angle)?t.angle:90}deg, ${e.join(", ")})`}return V(t.value,"#222222")}var Bt=(t,e=60)=>String(t).slice(0,e);function ce(t,e){return Bt(String(t).replace(/\{(\w+)\}/g,(n,i)=>e[i]==null?"\u2014":String(e[i])))}var le=class{constructor({maxFlashesPerSecond:e=3,windowMs:n=1e3,safeMode:i=!1,reducedMotion:s=!1}={}){this.maxFlashes=Math.min(3,Math.max(0,e)),this.windowMs=n,this.safeMode=!!i,this.reducedMotion=!!s,this.flashTimestamps=[]}get isForbidden(){return this.safeMode||this.reducedMotion}canFlash(e=typeof performance<"u"?performance.now():Date.now()){return this.isForbidden?!1:(this._prune(e),this.flashTimestamps.length<this.maxFlashes)}requestFlash(e=typeof performance<"u"?performance.now():Date.now()){return this.canFlash(e)?(this.flashTimestamps.push(e),!0):!1}getSafeIntensity(e=.4){return this.isForbidden?0:Math.max(0,Math.min(.5,e))}reset(){this.flashTimestamps=[]}_prune(e){let n=e-this.windowMs;for(;this.flashTimestamps.length>0&&this.flashTimestamps[0]<=n;)this.flashTimestamps.shift()}};function Ot(t="rocket"){switch(t){case"rocket":return"linear-gradient(180deg, #0b132b 0%, #1c2541 45%, #e07a5f 80%, #f4f1de 100%)";case"thunderstorm":return"linear-gradient(180deg, #0d1b2a 0%, #1b263b 50%, #415a77 100%)";case"tornado":return"linear-gradient(180deg, #2b2d42 0%, #4a4e69 60%, #1a1a24 100%)";case"volcanic-eruption":return"linear-gradient(180deg, #1f0808 0%, #3d0c0c 40%, #9e2a2b 75%, #ff5400 100%)";case"earthquake":return"linear-gradient(180deg, #1b1a17 0%, #383329 55%, #605643 100%)";case"tsunami":return"linear-gradient(180deg, #03045e 0%, #0077b6 60%, #0096c7 100%)";case"blizzard":return"linear-gradient(180deg, #1a2238 0%, #495867 55%, #bdc7d0 100%)";case"meteor-shower":return"radial-gradient(ellipse at bottom, #10002b 0%, #0a0118 70%, #030008 100%)";case"sandstorm":return"linear-gradient(180deg, #4a3525 0%, #8c6239 50%, #c49a6c 100%)";case"aurora-night":return"linear-gradient(180deg, #051923 0%, #003554 40%, #006466 75%, #051923 100%)";case"lunar-landing":return"linear-gradient(180deg, #050508 0%, #141419 65%, #2a2a32 100%)";case"orbital-sunrise":return"linear-gradient(180deg, #02020a 0%, #0b1a3a 70%, #ff9e00 95%, #ffffff 100%)";case"ocean-sunset":return"linear-gradient(180deg, #3a0ca3 0%, #7209b7 35%, #f72585 65%, #ff9e00 100%)";case"mountain-sunrise":return"linear-gradient(180deg, #1d3557 0%, #457b9d 40%, #e76f51 85%, #f4a261 100%)";case"hyperspace-jump":return"radial-gradient(circle at center, #240046 0%, #10002b 50%, #030008 100%)";case"deep-sea":return"linear-gradient(180deg, #010b14 0%, #011627 50%, #002845 100%)";case"neon-coast-sunset":return"linear-gradient(180deg, #2b0938 0%, #6d1b7b 35%, #f25f5c 70%, #ffe066 100%)";case"palm-street-night":return"linear-gradient(180deg, #0a0e17 0%, #121c2d 50%, #1f1235 100%)";case"getaway-drive":return"linear-gradient(180deg, #1a0826 0%, #3e1259 45%, #c72c41 85%, #f56a79 100%)";case"beachfront-cruise":return"linear-gradient(180deg, #1b1947 0%, #4d2d7c 40%, #df658b 75%, #ffe194 100%)";case"skyline-searchlights":return"linear-gradient(180deg, #080d1a 0%, #121b2f 60%, #1a2744 100%)";default:return"linear-gradient(180deg, #111 0%, #222 100%)"}}var de=class{constructor({engine:e="rocket",side:n="accepted",settings:i={},container:s=null}={}){this.engine=e,this.side=n,this.settings=i,this.isWin=n==="accepted",this.container=s,this.reduced=!!(i.safeMode||i.reducedMotion),this.flashBudget=new le({safeMode:i.safeMode,reducedMotion:i.reducedMotion}),this.particles=[],this.phase="enter",this.startTime=0,this.phaseStartTime=0,this.animId=null,this.destroyed=!1,this.adaptiveQuality=1,this.consecutiveLagFrames=0,this.lastFrameTime=0,this.canvas=null,this.ctx=null,this.svgLayer=null,this.vignette=null,this.dpr=typeof window<"u"?Math.min(2,window.devicePixelRatio||1):1,this.width=1200,this.height=800,this._onResize=this._onResize.bind(this),this._onVisibilityChange=this._onVisibilityChange.bind(this),this._renderFrame=this._renderFrame.bind(this)}mount(e){e&&(this.container=document.createElement("div"),this.container.className="scene-layer",this.container.style.cssText=`
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
      background: ${Ot(this.engine)};
    `,this.svgLayer=document.createElement("div"),this.svgLayer.className="scene-svg",this.svgLayer.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",this._buildSvgDecorations(),this.container.appendChild(this.svgLayer),this.canvas=document.createElement("canvas"),this.canvas.className="scene-canvas",this.canvas.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",this.ctx=this.canvas.getContext("2d",{alpha:!0}),this.container.appendChild(this.canvas),this.vignette=document.createElement("div"),this.vignette.className="scene-vignette",this.vignette.style.cssText=`
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 100%);
      z-index: 1;
    `,this.container.appendChild(this.vignette),e.insertBefore(this.container,e.firstChild),this._onResize(),typeof window<"u"&&(window.addEventListener("resize",this._onResize,{passive:!0}),document.addEventListener("visibilitychange",this._onVisibilityChange,{passive:!0})),this._initParticles(),this.startTime=typeof performance<"u"?performance.now():Date.now(),this.phaseStartTime=this.startTime,this.lastFrameTime=this.startTime,this.reduced||(this.animId=requestAnimationFrame(this._renderFrame)))}setPhase(e){this.phase=e,this.phaseStartTime=typeof performance<"u"?performance.now():Date.now(),e==="exit"&&this.container&&(this.container.style.transition="opacity 0.4s ease-out",this.container.style.opacity="0")}destroy(){this.destroyed=!0,this.animId&&(cancelAnimationFrame(this.animId),this.animId=null),typeof window<"u"&&(window.removeEventListener("resize",this._onResize),document.removeEventListener("visibilitychange",this._onVisibilityChange)),this.particles=[],this.container&&this.container.parentNode&&this.container.parentNode.removeChild(this.container),this.container=null,this.canvas=null,this.ctx=null,this.svgLayer=null,this.vignette=null}_onResize(){if(!this.canvas||!this.container)return;let e=this.container.getBoundingClientRect();this.width=e.width||window.innerWidth||1200,this.height=e.height||window.innerHeight||800,this.canvas.width=Math.floor(this.width*this.dpr),this.canvas.height=Math.floor(this.height*this.dpr),this.ctx&&(this.ctx.setTransform(1,0,0,1,0,0),this.ctx.scale(this.dpr,this.dpr))}_onVisibilityChange(){document.hidden?this.animId&&(cancelAnimationFrame(this.animId),this.animId=null):!this.destroyed&&!this.reduced&&(this.lastFrameTime=performance.now(),this.animId=requestAnimationFrame(this._renderFrame))}_initParticles(){let e=this._getBaseParticleCount(),n=Math.floor(e*(this.reduced?.2:1)*this.adaptiveQuality);this.particles=[];for(let i=0;i<n;i++)this.particles.push(this._createParticle(!0))}_getBaseParticleCount(){switch(this.engine){case"thunderstorm":case"blizzard":case"sandstorm":return 90;case"rocket":case"volcanic-eruption":case"tornado":return 75;case"meteor-shower":case"hyperspace-jump":case"getaway-drive":return 65;default:return 40}}_createParticle(e=!1){let n=this.width,i=this.height;switch(this.engine){case"thunderstorm":return{x:Math.random()*n,y:e?Math.random()*i:-10,vx:-2-Math.random()*2,vy:16+Math.random()*12,len:15+Math.random()*20,alpha:.25+Math.random()*.45,color:"#a0c4ff"};case"rocket":return{x:n*.5+(Math.random()-.5)*40,y:this.isWin?e?Math.random()*i:i*.7:i*.8,vx:(Math.random()-.5)*6,vy:this.isWin?3+Math.random()*7:(Math.random()-.5)*4,r:8+Math.random()*18,maxR:45+Math.random()*50,life:0,maxLife:50+Math.random()*40,color:this.isWin?Math.random()>.4?"#ff9e00":"#ff4800":"#8d99ae"};case"volcanic-eruption":{let s=Math.random()>.35,a=-Math.PI/2+(Math.random()-.5)*.8,o=s?2+Math.random()*4:8+Math.random()*9;return{x:n*.5+(Math.random()-.5)*30,y:i*.75,vx:Math.cos(a)*o,vy:Math.sin(a)*o,r:s?2+Math.random()*3:4+Math.random()*5,color:s?"#343a40":Math.random()>.5?"#ff5400":"#ffea00",gravity:.18,isAsh:s}}case"blizzard":return{x:Math.random()*n,y:e?Math.random()*i:-10,vx:-5-Math.random()*8,vy:4+Math.random()*7,r:1.5+Math.random()*3.5,alpha:.3+Math.random()*.6,color:"#ffffff"};case"meteor-shower":return{x:Math.random()*n*1.2,y:e?Math.random()*i*.7:-20,vx:-10-Math.random()*12,vy:8+Math.random()*9,len:30+Math.random()*45,color:Math.random()>.3?"#70d6ff":"#ffd166",alpha:.6+Math.random()*.4};case"getaway-drive":{let s=Math.random()>.5;return{x:Math.random()*n,y:i*.6+Math.random()*(i*.4),vx:s?-16-Math.random()*10:16+Math.random()*10,vy:0,len:40+Math.random()*70,color:s?"#ff1654":"#fcf300",alpha:.5+Math.random()*.5}}default:return{x:Math.random()*n,y:Math.random()*i,vx:(Math.random()-.5)*.6,vy:-.2-Math.random()*.5,r:1+Math.random()*2.5,alpha:.2+Math.random()*.5,color:"#ffffff"}}}_buildSvgDecorations(){this.svgLayer&&(this.engine.includes("neon")||this.engine.includes("palm")||this.engine.includes("city")||this.engine.includes("cruise")?this.svgLayer.innerHTML=`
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
      `))}_renderFrame(e){if(this.destroyed)return;let n=e-this.lastFrameTime;this.lastFrameTime=e,n>28?(this.consecutiveLagFrames++,this.consecutiveLagFrames>6&&this.adaptiveQuality>.5&&(this.adaptiveQuality=.5,this._initParticles())):this.consecutiveLagFrames=Math.max(0,this.consecutiveLagFrames-1);let i=this.ctx;if(!i)return;i.clearRect(0,0,this.width,this.height);let s=e-this.startTime;this._drawScene(i,s,e),this.animId=requestAnimationFrame(this._renderFrame)}_drawScene(e,n,i){let s=this.width,a=this.height;if(this.engine==="thunderstorm"){if(this.phase==="enter"&&n<800&&this.flashBudget.requestFlash(i)){let o=this.flashBudget.getSafeIntensity(.35);e.fillStyle=`rgba(220, 235, 255, ${o})`,e.fillRect(0,0,s,a)}}else if(this.engine==="rocket"){if(this.isWin){let o=Math.max(a*.25,a*.7-n*.08),r=e.createRadialGradient(s*.5,o,10,s*.5,o,220);r.addColorStop(0,"rgba(255, 200, 80, 0.45)"),r.addColorStop(.5,"rgba(255, 100, 20, 0.2)"),r.addColorStop(1,"transparent"),e.fillStyle=r,e.fillRect(0,0,s,a),e.fillStyle="#ffffff",e.beginPath(),e.moveTo(s*.5,o-60),e.lineTo(s*.5+16,o),e.lineTo(s*.5-16,o),e.closePath(),e.fill()}}else if(this.engine==="skyline-searchlights"){let o=n*.001,r=s*.3+Math.sin(o)*(s*.25),l=s*.7+Math.cos(o*.8)*(s*.25),u=(d,p)=>{e.save();let f=e.createLinearGradient(d,a*.75,p,0);f.addColorStop(0,"rgba(180, 220, 255, 0.45)"),f.addColorStop(1,"rgba(180, 220, 255, 0.0)"),e.fillStyle=f,e.beginPath(),e.moveTo(d-6,a*.75),e.lineTo(d+6,a*.75),e.lineTo(p+40,0),e.lineTo(p-40,0),e.closePath(),e.fill(),e.restore()};u(s*.35,r),u(s*.65,l)}for(let o=0;o<this.particles.length;o++){let r=this.particles[o];if(this.engine==="thunderstorm")r.x+=r.vx,r.y+=r.vy,(r.y>a||r.x<0)&&(r.x=Math.random()*s+50,r.y=-15),e.strokeStyle=r.color,e.globalAlpha=r.alpha,e.lineWidth=1.2,e.beginPath(),e.moveTo(r.x,r.y),e.lineTo(r.x+r.vx*1.5,r.y+r.len),e.stroke();else if(this.engine==="rocket"){r.life++,r.y+=r.vy,r.x+=r.vx,r.r=Math.min(r.maxR,r.r+.6);let l=Math.max(0,1-r.life/r.maxLife)*.4;r.life>=r.maxLife&&Object.assign(r,this._createParticle(!1)),e.fillStyle=r.color,e.globalAlpha=l,e.beginPath(),e.arc(r.x,r.y,r.r,0,Math.PI*2),e.fill()}else this.engine==="volcanic-eruption"?(r.x+=r.vx,r.y+=r.vy,r.vy+=r.gravity||.15,r.y>a*.8&&Object.assign(r,this._createParticle(!1)),e.fillStyle=r.color,e.globalAlpha=r.isAsh?.35:.8,e.beginPath(),e.arc(r.x,r.y,r.r,0,Math.PI*2),e.fill()):this.engine==="getaway-drive"?(r.x+=r.vx,(r.x<-100||r.x>s+100)&&(r.x=r.vx<0?s+50:-50),e.strokeStyle=r.color,e.globalAlpha=r.alpha,e.lineWidth=2.5,e.beginPath(),e.moveTo(r.x,r.y),e.lineTo(r.x-r.vx*2.5,r.y),e.stroke()):(r.x+=r.vx,r.y+=r.vy,r.y<-10&&(r.y=a+10),r.y>a+10&&(r.y=-10),r.x<-10&&(r.x=s+10),r.x>s+10&&(r.x=-10),e.fillStyle=r.color,e.globalAlpha=r.alpha,e.beginPath(),e.arc(r.x,r.y,r.r,0,Math.PI*2),e.fill())}e.globalAlpha=1}};var zt=`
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
`,G=null,H=0;function It(){H++,Me(),G?.(),G=null}function Vt(t={}){if(t.safeMode||t.reducedMotion)return!0;if(typeof window<"u"&&typeof window.matchMedia=="function")try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}return!1}function qt(t={},e=!1){return Math.round(1800*(t.durationScale||1)*(e?.6:1))}function Dt(t,e={},n=[]){let i=[];t==="accepted"?(i.push(e.verdictLabel||"Accepted"),e.runtimePercentile!=null&&i.push(`Beats ${e.runtimePercentile} percent.`)):i.push(e.verdictLabel||"Submission failed.");for(let s of n)s.type==="mercy"&&s.line&&i.push(`${s.line}.`);return i.join(" ").replace(/\s+/g," ").trim()}async function Ke(t,e,n={},{settings:i={},effects:s=[],holdUntil:a=null,theme:o=null}={}){It();let r=H,l=Vt(i),u=qt(i,l),d=l?300:550,p=l?300:450,f=e.strip,m=typeof document<"u"?document.activeElement:null,b=document.createElement("div");b.setAttribute("data-leetcode-effects","");let v=b.attachShadow({mode:"closed"}),T=document.createElement("style");T.textContent=zt;let j=Dt(t,n,s),x=document.createElement("div");x.className="sr-only",x.setAttribute("role","status"),x.setAttribute("aria-live","polite"),x.setAttribute("aria-atomic","true"),x.textContent=j,b.setAttribute("aria-label",j);let y=document.createElement("div");y.className=`root${l?" reduced safe-mode":""}`,y.style.setProperty("--font",Le[f.text.font]||Le.impact),y.style.setProperty("--bg",Qe(f.background)),y.style.setProperty("--fg",V(f.text.color,"#fff")),y.style.setProperty("--accent",V(f.accentColor,"#fff")),y.style.setProperty("--tint",V(e.overlay?.tint,"rgba(0,0,0,.35)"));let g=document.createElement("div");g.className="stage";let w=e.scene?.engine||e.scene?.id||(typeof e.scene=="string"?e.scene:null)||o?.scene?.engine||o?.scene?.id||(typeof o?.scene=="string"?o?.scene:null),F=null;w&&w!=="none"&&(F=new de({engine:w,side:t,settings:i}),F.mount(g),Ge(w,i)),!l&&i.screenShake!==!1&&g.classList.add("shake"),n.verdict&&g.classList.add(`verdict-${n.verdict}`);let S=(C,_,M="div")=>{let L=document.createElement(M);return L.className=C,_?.appendChild(L),L};if(S("tint",g),!l&&f.speedLines!==!1&&S("lines",g),l||S("flash",g),!l&&t==="accepted"){let C=S("sparks",g),_=18;for(let M=0;M<_;M++){let L=S("spark",C),q=M/_*Math.PI*2+(M%2===0?.2:-.2),B=70+M*17%110,fe=Math.round(Math.cos(q)*B),D=Math.round(Math.sin(q)*B),at=30+M%5*10,st=45+M%3*5;L.style.setProperty("--x",`${at}%`),L.style.setProperty("--y",`${st}%`),L.style.setProperty("--dx",`${fe}px`),L.style.setProperty("--dy",`${D}px`),L.style.setProperty("--size",`${4+M%4*1.5}px`),L.style.setProperty("--delay",`${.14+M%6*.025}s`)}}let I=S("band",g);S("strip-shadow",I),S("stripe top",I),S("edge top",I);let Q=S("strip",I);S("halftone",Q);let it=S("watermark",Q);it.textContent=ce(f.text.main,n)||n.verdictLabel||"ACCEPTED",S("edge bottom",I),S("stripe bottom",I);let je=await R(f.image?.src);if(r!==H)return;if(je){let C=S(`art ${f.image.position==="left"?"left":"right"}`,Q,"img");C.src=je,C.alt=""}let K=S("text",Q),nt=/\{runtimePercentile\}/.test(f.text.sub||"")&&n.runtimePercentile==null,ue=S("main",K);ue.textContent=ce(f.text.main,n);let Ee=nt?f.text.subFallback||n.verdictLabel:f.text.sub;if(Ee&&(S("sub",K).textContent=ce(Ee,n)),typeof window<"u"&&K.scrollHeight>175){let C=parseFloat(window.getComputedStyle(ue).fontSize)||60;for(;K.scrollHeight>175&&C>22;)C-=4,ue.style.fontSize=`${C}px`}return y.appendChild(g),v.append(T,x,y),document.documentElement.appendChild(b),new Promise(C=>{let _=!1,M=null,L=()=>{if(!_){if(_=!0,clearTimeout(M),window.removeEventListener("keydown",q,!0),F?.destroy(),F=null,Me(),b.remove(),G===L&&(G=null),m&&typeof m.focus=="function"&&typeof document<"u"&&document.contains(m)&&document.activeElement!==m)try{m.focus()}catch{}C()}},q=B=>{B.key==="Escape"&&(B.preventDefault(),B.stopPropagation(),L())};y.addEventListener("click",L),window.addEventListener("keydown",q,!0),G=L,y.classList.add("phase-enter"),M=setTimeout(async()=>{if(_||r!==H)return;y.classList.remove("phase-enter"),y.classList.add("phase-hold"),F?.setPhase("hold");let B=new Promise(D=>{M=setTimeout(D,u)}),fe=new Promise(D=>setTimeout(D,2e4));a&&typeof a.then=="function"?await Promise.race([Promise.all([B,a.catch(()=>{})]),fe]):await B,!(_||r!==H)&&(y.classList.remove("phase-hold"),y.classList.add("phase-exit"),F?.setPhase("exit"),M=setTimeout(L,p))},d)})}function Wt(t,e={},n=[]){let i=a=>n.find(o=>o.type===a),s=[];return t==="accepted"?(e.attempt===1&&s.push("accepted_first_try"),e.difficulty==="Hard"&&s.push("accepted_hard"),s.push("accepted")):((i("mercy")||typeof e.failuresInARow=="number"&&e.failuresInARow>=5)&&s.push("mercy"),e.verdict&&s.push(`rejected_${e.verdict}`),s.push("rejected")),s}var Rt=(t,e)=>{let n=[...t];for(let i=n.length-1;i>0;i--){let s=Math.floor(e()*(i+1));[n[i],n[s]]=[n[s],n[i]]}return n};function Je({personas:t=[],selectedIds:e=[],mode:n="random",side:i,view:s={},effects:a=[],overrides:o={},lastKey:r=null,rng:l=Math.random}={}){let u=s?.verdict&&o?.[s.verdict]||i&&o?.[i],d=[];if(u){let m=t.find(b=>b.id===u);m&&(d=[m])}if(d.length||(d=e.map(m=>t.find(b=>b.id===m)).filter(Boolean)),!d.length)return null;let p=n==="fixed"||u?d[0]:Rt(d,l)[0];if(!p)return null;let f=Wt(i,s,a);for(let m of f){let b=p.lines?.[m];if(!b?.length)continue;let v=b.map((y,g)=>({line:y,key:`${p.id}:${m}:${g}`})),T=v.filter(y=>y.key!==r),j=T.length?T:v,x=j[Math.floor(l()*j.length)];return{persona:p,category:m,line:x.line,key:x.key}}return null}var Nt={problem:"Two Sum",difficulty:"Medium",verdict:"accepted",verdictLabel:"Accepted",runtime:"2 ms",runtimePercentile:98.7,memoryPercentile:85.2,attempt:1,failuresInARow:0},Ut={problem:"Two Sum",difficulty:"Medium",verdict:"wrong_answer",verdictLabel:"Wrong Answer",runtime:"\u2014",runtimePercentile:null,memoryPercentile:null,attempt:1,failuresInARow:1};async function Ze({side:t="accepted",verdict:e=null,view:n=null,settings:i={},themes:s=[],personas:a=[],effects:o=[],lastVoiceKey:r=null,player:l=Ke,path:u="real submission"}){let d=t==="accepted",p=e||(d?"accepted":"wrong_answer"),f=n||(d?Nt:Ut),m=oe(i,s,a),b=d?m.winTheme:m.lossTheme;if(!b)return null;let v=b[t]||b.accepted,T=m.getSoundForVerdict(p,t),j=!i.muted&&i.voiceEnabled&&i.voiceLayering!=="sfx-only";!i.muted&&(i.voiceLayering!=="voice-only"||!i.voiceEnabled)&&Xe(T,i);let x=null,y=r;if(j&&m.voices.length>0){let g=m.voices.map(F=>F.id),w=Je({personas:a,selectedIds:g,mode:g.length>1?"random":"fixed",side:t,view:f,effects:o,overrides:m.validOverrides||i.voiceOverrides,lastKey:r});if(w){y=w.key;let F=i.voiceLayering==="both"?350:0;x=new Promise(S=>{setTimeout(async()=>{try{await Ye(w,i,{path:u,side:t})}finally{S()}},F)})}}return typeof l=="function"&&await l(p,v,f,{settings:i,effects:o,holdUntil:x,theme:b}),{lastVoiceKey:y,selection:m,theme:b,view:f,voicePromise:x}}var $=t=>document.getElementById(t),E=null,X=[],Y=[];async function et(){E=await J(),X=await be(E),Y=await ve(E);let t=oe(E,X,Y);$("enabled")&&($("enabled").checked=E.enabled!==!1),$("muted")&&($("muted").checked=!!E.muted);let e=$("popupActiveTheme");e&&(e.textContent=t.themeDisplay);let n=$("popupActiveVoice");n&&(n.textContent=t.voiceDisplay);let i=$("popupActiveSound");i&&(i.textContent=t.soundDisplay)}async function tt(t){E||(E=await J()),X.length===0&&(X=await be(E)),Y.length===0&&(Y=await ve(E)),await Ze({side:t,verdict:t==="accepted"?"accepted":"wrong_answer",settings:E,themes:X,personas:Y})}(async()=>(await et(),$("enabled")?.addEventListener("change",async t=>{E=await he({enabled:t.target.checked})}),$("muted")?.addEventListener("change",async t=>{E=await he({muted:t.target.checked})}),$("btnPlayWin")?.addEventListener("click",()=>{tt("accepted")}),$("btnPlayLoss")?.addEventListener("click",()=>{tt("rejected")}),$("linkOpenSettings")?.addEventListener("click",()=>{chrome.runtime?.openOptionsPage?chrome.runtime.openOptionsPage():window.open(chrome.runtime?.getURL?chrome.runtime.getURL("options.html"):"options.html")}),$e(()=>{et()})))();})();
