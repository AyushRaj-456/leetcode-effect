(()=>{var Te={accepted:{label:"ACCEPTED",code:10},wrong_answer:{label:"WRONG ANSWER",code:11},memory_limit:{label:"MEMORY LIMIT EXCEEDED",code:12},output_limit:{label:"OUTPUT LIMIT EXCEEDED",code:13},time_limit:{label:"TIME LIMIT EXCEEDED",code:14},runtime_error:{label:"RUNTIME ERROR",code:15},compile_error:{label:"COMPILE ERROR",code:20}},ln=Object.fromEntries(Object.entries(Te).map(([t,e])=>[e.code,t]));var xt=["accepted","wrong_answer","memory_limit","output_limit","time_limit","runtime_error","compile_error"],Q={"victory-rise":"success","victory-chime":"success",fanfare:"success","power-up":"success","magic-sparkle":"success","applause-burst":"success","stadium-crowd-cheer":"success","fantasy-choir-chime":"success","level-up":"success","chiptune-arpeggio":"success","samurai-blade-ring":"success","boss-ko":"success","city-neon-sunset":"success","space-orbital-sunrise":"success","coin-cascade":"success","pixel-jump":"success","laser-blast":"success","katana-slash":"success","speed-whoosh":"success","combo-ping":"success","airhorn-burst":"success","defeat-down":"failure","defeat-buzz":"failure","buzzer-deny":"failure","sad-trombone":"failure","record-scratch":"failure","retro-game-over":"failure","dramatic-sting":"failure",glitch:"failure","cyber-glitch":"failure",heartbeat:"failure","sub-drop":"failure","weather-thunder":"neutral","weather-rain":"neutral","weather-wind-howl":"neutral","weather-sandstorm":"neutral","weather-blizzard":"neutral","weather-tornado":"neutral","monsoon-thunder-shower":"neutral","space-rocket-rumble":"neutral","space-thruster":"neutral","space-lunar-silence":"neutral","space-hyperspace":"neutral","space-warp-hum":"neutral","city-wet-asphalt":"neutral","city-getaway-rev":"neutral","city-beachfront-cruise":"neutral","city-skyline-searchlight":"neutral","ambience-aurora":"neutral","ambience-ocean-waves":"neutral","ambience-mountain-breeze":"neutral","ambience-deep-sea":"neutral","impact-earthquake":"neutral","impact-volcano":"neutral","impact-meteor":"neutral","impact-tsunami":"neutral","haunted-creak-drone":"neutral","vinyl-warm-spin":"neutral","zen-gong":"neutral","zen-bell-wind":"neutral","cyber-synth-sweep":"neutral","hacker-data-burst":"neutral","ko-hit":"neutral",thunder:"neutral"},We={accepted:"success",accepted_first_try:"success",accepted_hard:"success",rejected:"failure",rejected_wrong_answer:"failure",rejected_time_limit:"failure",rejected_memory_limit:"failure",rejected_output_limit:"failure",rejected_runtime_error:"failure",rejected_compile_error:"failure",mercy:"failure"};function Ne(t){if(!t||t==="unknown"||!xt.includes(t))return{verdict:"unknown",side:null,themeSide:null,soundPolarity:null,voicePolarity:null,allowSharePrompt:!1,play:!1,verdictLabel:"UNKNOWN"};let e=t==="accepted",i=e?"accepted":"rejected",n=Te[t]?.label||t.toUpperCase();return{verdict:t,side:i,themeSide:i,soundPolarity:e?"success":"failure",voicePolarity:e?"success":"failure",allowSharePrompt:e,play:!0,verdictLabel:n}}var qe=["cute-jp-girl","korean-idol","hindi-hype","kannada-hype","tamil-hype","hindi-calm-female","tsundere-jp-girl","energetic-jp-boy","grandma","sultry-male-deep","sultry-female-us"],Ue=2,F={settingsVersion:Ue,effectsOn:!0,soundMuted:!1,voiceMuted:!0,volume:.8,reducedMotion:!1,durationScale:1,themeMode:"random",acceptedThemeId:"anime-studio",rejectedThemeId:"anime-studio",separateWinLossThemes:!1,verdictThemes:{},soundChoice:"theme",soundChoiceWin:"theme",soundChoiceLoss:"theme",verdictSounds:{},voiceMode:"random",voiceIds:["british-female-natural"],voiceLayering:"both",voiceVolume:1,voiceLocalOnly:!1,personaTuning:{},voiceOverrides:{},customThemes:[],customPersonas:[],customSounds:[],hideProblemName:!1,screenShake:!0,safeMode:!1,calmAnimations:!1,hasSeenAccessibilityNotice:!1,hasSeenHowItWorks:!1,hasSeenVoiceMutedHint:!1,hasSeenWelcomePanel:!1};var wt=t=>new Promise(e=>{try{if(typeof chrome>"u"||!chrome.storage?.local){e(void 0);return}chrome.storage.local.get(t,i=>{chrome.runtime?.lastError?e(void 0):e(i?i[t]:void 0)})}catch{e(void 0)}}),vt=(t,e)=>new Promise(i=>{try{if(typeof chrome>"u"||!chrome.storage?.local){i();return}chrome.storage.local.set({[t]:e},()=>{chrome.runtime?.lastError,i()})}catch{i()}});function He(t){if(!t||typeof t!="object")return{...F};let e={...F,...t},i=!t||Object.keys(t).length===0,r=!(t.muted!==void 0||t.voiceEnabled!==void 0||t.enabled!==void 0)&&typeof t.settingsVersion=="number"&&t.settingsVersion>=2&&t.soundMuted!==void 0&&t.voiceMuted!==void 0;if(i?(e.effectsOn=F.effectsOn,e.soundMuted=F.soundMuted,e.voiceMuted=F.voiceMuted):r?(e.effectsOn=typeof t.effectsOn=="boolean"?t.effectsOn:F.effectsOn,e.soundMuted=typeof t.soundMuted=="boolean"?t.soundMuted:F.soundMuted,e.voiceMuted=typeof t.voiceMuted=="boolean"?t.voiceMuted:F.voiceMuted):(typeof t.effectsOn=="boolean"?e.effectsOn=t.effectsOn:t.enabled!==void 0?e.effectsOn=!!t.enabled:e.effectsOn=F.effectsOn,t.muted===!0?(e.soundMuted=!0,e.voiceMuted=!0):(e.soundMuted=t.soundMuted!==void 0?!!t.soundMuted:!1,t.voiceEnabled===!1?e.voiceMuted=!0:t.voiceEnabled===!0?e.voiceMuted=!1:t.voiceMuted!==void 0?e.voiceMuted=!!t.voiceMuted:e.voiceMuted=!1)),delete e.muted,delete e.voiceEnabled,delete e.enabled,e.settingsVersion=Ue,t.calmAnimations!==void 0){let o=!!t.calmAnimations;e.calmAnimations=o,e.safeMode=o,e.reducedMotion=o,e.screenShake=!o}else if(t.safeMode!==void 0||t.reducedMotion!==void 0||t.screenShake!==void 0){let o=!!(t.safeMode||t.reducedMotion||t.screenShake===!1);e.calmAnimations=o,e.safeMode=o,e.reducedMotion=o,e.screenShake=!o}else e.calmAnimations=!1,e.safeMode=!1,e.reducedMotion=!1,e.screenShake=!0;t.separateWinLossThemes!==void 0?e.separateWinLossThemes=!!t.separateWinLossThemes:e.separateWinLossThemes=!!(t.acceptedThemeId&&t.rejectedThemeId&&t.acceptedThemeId!==t.rejectedThemeId),e.soundChoice||(e.soundChoice="theme"),e.soundChoiceWin||(e.soundChoiceWin=e.soundChoice||"theme"),e.soundChoiceLoss||(e.soundChoice&&e.soundChoice!=="theme"?(Q[e.soundChoice]||"neutral")==="success"?e.soundChoiceLoss="theme":e.soundChoiceLoss=e.soundChoice:e.soundChoiceLoss="theme");let s=new Set(qe);if(Array.isArray(e.voiceIds)?e.voiceIds=e.voiceIds.filter(o=>!s.has(o)):e.voiceIds=[],t.voiceMode==="fixed"&&e.voiceIds.length>1?(e.voiceIds=[e.voiceIds[0]],e.voiceMode="random"):e.voiceIds.length===0&&(e.voiceIds=[...F.voiceIds],e.voiceMode="random"),e.voiceOverrides&&typeof e.voiceOverrides=="object"){let o={...e.voiceOverrides},a=!1;for(let[c,d]of Object.entries(o))s.has(d)&&(o[c]=null,a=!0);a&&(e.voiceOverrides=o)}if(e.personaTuning&&typeof e.personaTuning=="object"){let o={...e.personaTuning},a=!1;for(let c of qe)c in o&&(delete o[c],a=!0);a&&(e.personaTuning=o)}return e.testerPersona&&s.has(e.testerPersona)&&(e.testerPersona="__active__"),(!e.themeMode||e.themeMode!=="random"&&e.themeMode!=="fixed")&&(e.themeMode="random"),e}async function ae(){let t=await wt("settings");return He(t)}async function U(t){let i={...await ae(),...t};"calmAnimations"in t&&(i.safeMode=!!t.calmAnimations,i.reducedMotion=!!t.calmAnimations,i.screenShake=!t.calmAnimations);let n=He(i);return await vt("settings",n),n}function Ge(t){typeof chrome<"u"&&chrome.storage?.onChanged&&chrome.storage.onChanged.addListener((e,i)=>i==="local"&&t(e))}var Ye=new Set(["impact","brush","serif","mono","clean"]),Xe=["builtin:","assets/","idb:","data:image/"],Ke=["builtin:","assets/","idb:","data:audio/"],Se=new Set(["rocket","thunderstorm","tornado","volcanic-eruption","earthquake","tsunami","blizzard","meteor-shower","sandstorm","aurora-night","lunar-landing","orbital-sunrise","ocean-sunset","mountain-sunrise","hyperspace-jump","deep-sea","neon-coast-sunset","palm-street-night","getaway-drive","beachfront-cruise","skyline-searchlights","none"]),Tt=2*1024*1024,St=5*1024*1024,kt=8*1024*1024;function W(t){return typeof t!="string"?!1:/<[a-z/!]|<!/i.test(t)||t.includes("<")||t.includes(">")}function J(t){if(typeof t!="string"||!t.trim()||t.length>60)return!1;let e=t.trim().toLowerCase();return e.includes("<")||e.includes(">")||e.includes("url")||e.includes("javascript")||e.includes("expression")||e.includes("(")&&!/^(rgb|rgba|hsl|hsla)\(/.test(e)?!1:typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("color",t):/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(e)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(e)||/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(e)?!0:new Set(["transparent","currentcolor","black","white","red","green","blue","yellow","orange","purple","gray","grey","cyan","magenta","silver","maroon","navy","teal","olive","lime","aqua","fuchsia","gold","indigo","pink","violet","crimson","coral","khaki","plum","salmon","tan","turquoise","lavender","beige","azure","ivory","wheat"]).has(e)}function Qe(t){if(typeof t!="string")return 0;let e=t.indexOf(",");if(e===-1)return 0;let i=t.slice(e+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function ke(t){if(typeof t!="string")return!0;let e=t.trim().toLowerCase();return e.startsWith("http:")||e.startsWith("https:")||e.startsWith("//")||e.startsWith("file:")||e.startsWith("javascript:")||e.startsWith("blob:")}function Je(t,e,i){if(t==null)return;if(typeof t=="string"){!Se.has(t)&&!/^[a-z0-9-]{2,40}$/.test(t)&&i.push(`${e} must be a known scene engine or valid identifier`);return}if(typeof t!="object"||Array.isArray(t)){i.push(`${e} must be a string or object`);return}let n=t.engine||t.id;n!==void 0&&(typeof n!="string"||!Se.has(n)&&!/^[a-z0-9-]{2,40}$/.test(n))&&i.push(`${e}.engine must be one of: ${[...Se].join(", ")}`),t.intensity!==void 0&&(typeof t.intensity!="number"||t.intensity<0||t.intensity>1)&&i.push(`${e}.intensity must be a number between 0 and 1`);let r=(s,o)=>{if(!(!s||typeof s!="object"))for(let[a,c]of Object.entries(s))typeof c=="string"?(W(c)&&i.push(`${o}.${a} must not contain HTML markup or tags`),ke(c)&&i.push(`${o}.${a} contains disallowed URL scheme`)):typeof c=="object"&&c!==null&&r(c,`${o}.${a}`)};r(t,e)}function Mt(t,e,i){if(t!=null){if(typeof t!="object"||Array.isArray(t)){i.push(`${e} must be an object`);return}t.particles!==void 0&&(typeof t.particles!="string"||W(t.particles))&&i.push(`${e}.particles must be a string without HTML markup`),t.density!==void 0&&(typeof t.density!="number"||t.density<0||t.density>5)&&i.push(`${e}.density must be a number between 0 and 5`)}}function Me(t){let e=[];if(!t||typeof t!="object"||Array.isArray(t))return{ok:!1,errors:["Theme is not an object"]};if(t.schema!==1&&t.schema!==1.1&&t.schema!=="1.1"&&e.push("schema must be 1 or 1.1"),(typeof t.id!="string"||!/^[a-z0-9-]{2,40}$/.test(t.id))&&e.push("id must be 2-40 chars: a-z, 0-9, -"),typeof t.name!="string"||!t.name.trim()?e.push("name is required"):t.name.length>40?e.push("name must not exceed 40 characters"):W(t.name)&&e.push("name must not contain HTML markup or tags"),t.description!==void 0&&(typeof t.description!="string"||!t.description.trim()?e.push("description must be a non-empty string"):t.description.length>200?e.push("description must not exceed 200 characters"):W(t.description)&&e.push("description must not contain HTML markup or tags")),t.author!==void 0&&(typeof t.author!="string"||!t.author.trim()?e.push("author must be a non-empty string"):t.author.length>40?e.push("author must not exceed 40 characters"):W(t.author)&&e.push("author must not contain HTML markup or tags")),t.version!==void 0&&(typeof t.version!="string"||t.version.length>20)&&e.push("version must be a string up to 20 characters"),t.tags!==void 0)if(!Array.isArray(t.tags)||t.tags.some(n=>typeof n!="string"))e.push("tags must be an array of strings");else if(t.tags.length>20)e.push("tags must not contain more than 20 items");else for(let n of t.tags)!n.trim()||n.length>30?e.push("each tag must be 1 to 30 characters"):W(n)&&e.push("tags must not contain HTML markup or tags");t.scene!==void 0&&Je(t.scene,"scene",e);let i=0;for(let n of["accepted","rejected"]){let r=t[n];if(!r||typeof r!="object"||Array.isArray(r)){e.push(`${n} section is missing or invalid`);continue}if(r.scene!==void 0&&Je(r.scene,`${n}.scene`,e),r.motion!==void 0&&Mt(r.motion,`${n}.motion`,e),!r.strip||typeof r.strip!="object"||Array.isArray(r.strip)){e.push(`${n}.strip is required`);continue}if(!r.strip.text||typeof r.strip.text!="object"||Array.isArray(r.strip.text))e.push(`${n}.strip.text is required`);else{let s=r.strip.text;typeof s.main!="string"||!s.main.trim()?e.push(`${n}.strip.text.main is required`):s.main.length>60?e.push(`${n}.strip.text.main must not exceed 60 characters`):W(s.main)&&e.push(`${n}.strip.text.main must not contain HTML markup or tags`),s.sub!==void 0&&(typeof s.sub!="string"?e.push(`${n}.strip.text.sub must be a string`):s.sub.length>100?e.push(`${n}.strip.text.sub must not exceed 100 characters`):W(s.sub)&&e.push(`${n}.strip.text.sub must not contain HTML markup or tags`)),s.subFallback!==void 0&&(typeof s.subFallback!="string"?e.push(`${n}.strip.text.subFallback must be a string`):s.subFallback.length>60?e.push(`${n}.strip.text.subFallback must not exceed 60 characters`):W(s.subFallback)&&e.push(`${n}.strip.text.subFallback must not contain HTML markup or tags`)),s.font!==void 0&&!Ye.has(s.font)&&e.push(`${n}.strip.text.font must be one of: ${[...Ye].join(", ")}`),s.color!==void 0&&!J(s.color)&&e.push(`${n}.strip.text.color must be a valid, safe CSS color`)}if(r.strip.background!==void 0){let s=r.strip.background;if(!s||typeof s!="object"||Array.isArray(s))e.push(`${n}.strip.background must be an object`);else if(s.type==="gradient")if(s.angle!==void 0&&(typeof s.angle!="number"||s.angle<0||s.angle>360)&&e.push(`${n}.strip.background.angle must be between 0 and 360`),!Array.isArray(s.stops)||s.stops.length<2||s.stops.length>6)e.push(`${n}.strip.background.stops must be an array of 2 to 6 colors`);else for(let o of s.stops)J(o)||e.push(`${n}.strip.background stop '${o}' is not a valid CSS color`);else s.type==="solid"||s.value?(!s.value||!J(s.value))&&e.push(`${n}.strip.background.value must be a valid CSS color`):e.push(`${n}.strip.background.type must be 'solid' or 'gradient'`)}if(r.strip.accentColor!==void 0&&!J(r.strip.accentColor)&&e.push(`${n}.strip.accentColor must be a valid, safe CSS color`),r.strip.image!==void 0&&r.strip.image!==null){let s=r.strip.image;if(!s||typeof s!="object"||Array.isArray(s))e.push(`${n}.strip.image must be an object or null`);else if(s.position!==void 0&&s.position!=="left"&&s.position!=="right"&&e.push(`${n}.strip.image.position must be 'left' or 'right'`),typeof s.src!="string"||!s.src.trim())e.push(`${n}.strip.image.src is required`);else if(ke(s.src))e.push(`${n}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Xe.some(o=>s.src.startsWith(o)))e.push(`${n}.strip.image.src prefix must be one of: ${Xe.join(", ")}`);else if(s.src.startsWith("data:image/")){let o=Qe(s.src);if(i+=o,o>Tt&&e.push(`${n}.strip.image exceeds 2 MB limit (${Math.round(o/1024)} KB)`),s.src.startsWith("data:image/svg+xml"))try{let a=s.src.indexOf(","),c=atob(s.src.slice(a+1));/<script|onload|onerror|onclick|javascript:/i.test(c)&&e.push(`${n}.strip.image SVG contains executable scripts or event handlers`)}catch{e.push(`${n}.strip.image invalid base64 SVG data`)}}}if(r.overlay!==void 0&&(!r.overlay||typeof r.overlay!="object"||Array.isArray(r.overlay)?e.push(`${n}.overlay must be an object`):r.overlay.tint!==void 0&&!J(r.overlay.tint)&&e.push(`${n}.overlay.tint must be a valid CSS color`)),r.sound!==void 0){if(!r.sound||typeof r.sound!="object"||Array.isArray(r.sound))e.push(`${n}.sound must be an object`);else if(r.sound.volume!==void 0&&(typeof r.sound.volume!="number"||r.sound.volume<0||r.sound.volume>1)&&e.push(`${n}.sound.volume must be between 0 and 1`),r.sound.sources!==void 0)if(!Array.isArray(r.sound.sources))e.push(`${n}.sound.sources must be an array`);else if(r.sound.sources.length>10)e.push(`${n}.sound.sources cannot exceed 10 items`);else for(let s of r.sound.sources){let o=typeof s=="string"?s:s?.src;if(typeof o!="string"||!o.trim()){e.push(`${n}.sound.sources item requires a non-empty 'src'`);continue}if(o.startsWith("tts:"))e.push(`${n}.sound.sources cannot use 'tts:' source; theme sounds must not contain speech`);else if(ke(o))e.push(`${n}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Ke.some(a=>o.startsWith(a)))e.push(`${n}.sound.sources item prefix must be one of: ${Ke.join(", ")}`);else if(o.startsWith("data:audio/")){let a=Qe(o);i+=a,a>St&&e.push(`${n}.sound.sources audio exceeds 5 MB limit (${Math.round(a/1024)} KB)`)}s&&typeof s=="object"?(s.start!==void 0&&(typeof s.start!="number"||s.start<0)&&e.push(`${n}.sound.sources start must be a non-negative number`),s.end!==void 0&&(typeof s.end!="number"||s.start!==void 0&&s.end<=s.start)&&e.push(`${n}.sound.sources end must be greater than start`),s.volume!==void 0&&(typeof s.volume!="number"||s.volume<0||s.volume>1)&&e.push(`${n}.sound.sources volume must be between 0 and 1`)):typeof s!="string"&&e.push(`${n}.sound.sources items must be strings or source objects`)}}}return i>kt&&e.push(`Total embedded media (${Math.round(i/(1024*1024))} MB) exceeds 8 MB cap`),{ok:e.length===0,errors:e}}var oe=null;async function At(){if(oe)return oe;let t=await(await fetch(chrome.runtime.getURL("themes/index.json"))).json();return oe=(await Promise.all(t.themes.map(async i=>(await fetch(chrome.runtime.getURL(`themes/presets/${i}.json`))).json()))).filter(i=>Me(i).ok),oe}async function Ae(t={}){let e=await At(),i=(t.customThemes||[]).filter(n=>Me(n).ok);return[...e,...i]}var Lt=["accepted","accepted_first_try","accepted_hard","combo_5","combo_10","combo_20","level_up","rank_up","rejected","rejected_time_limit","rejected_memory_limit","rejected_runtime_error","rejected_compile_error","rejected_wrong_answer","rejected_output_limit","mercy"],Et=["builtin:","assets/","idb:","data:audio/"];function ce(t){return typeof t!="string"?!1:/<[a-z/!]|<!/i.test(t)||t.includes("<")||t.includes(">")}function Ct(t){if(typeof t!="string")return 0;let e=t.indexOf(",");if(e===-1)return 0;let i=t.slice(e+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function Pt(t){if(typeof t!="string"||!t.trim())return!1;let e=t.trim().toLowerCase();return e.startsWith("http:")||e.startsWith("https:")||e.startsWith("//")||e.startsWith("javascript:")||e.startsWith("file:")||e.startsWith("blob:")?!1:Et.some(i=>e.startsWith(i))}function Le(t){let e=[];if(!t||typeof t!="object")return{ok:!1,errors:["Persona is not an object"]};if(t.schema!==1&&e.push("schema must be 1"),(typeof t.id!="string"||!/^[a-z0-9-]{2,40}$/.test(t.id))&&e.push("id must be 2-40 chars: a-z, 0-9, -"),typeof t.name!="string"||!t.name.trim()?e.push("name is required"):t.name.length>60?e.push("name cannot exceed 60 characters"):ce(t.name)&&e.push("name cannot contain HTML markup"),t.description&&ce(t.description)&&e.push("description cannot contain HTML markup"),t.direction&&ce(t.direction)&&e.push("direction cannot contain HTML markup"),typeof t.featured<"u"&&typeof t.featured!="boolean"&&e.push("featured must be a boolean"),(!t.tts||typeof t.tts.lang!="string"||!t.tts.lang.trim())&&e.push("tts.lang is required"),!t.lines||typeof t.lines!="object")e.push("lines is required");else{for(let n of["accepted","rejected"])(!Array.isArray(t.lines[n])||!t.lines[n].length)&&e.push(`lines.${n} needs at least one line`);let i=0;for(let[n,r]of Object.entries(t.lines)){if(!Lt.includes(n)){e.push(`unknown category: ${n}`);continue}if(!Array.isArray(r)){e.push(`lines.${n} must be an array`);continue}for(let s=0;s<r.length;s++){let o=r[s];if(!o||typeof o.text!="string"&&typeof o.src!="string"){e.push(`lines.${n}[${s}]: each line needs text or src`);continue}if(typeof o.text=="string"&&(o.text.length>120&&e.push(`lines.${n}[${s}]: text exceeds 120 characters`),ce(o.text)&&e.push(`lines.${n}[${s}]: text contains HTML markup`)),typeof o.src=="string"){if(!Pt(o.src))e.push(`lines.${n}[${s}]: src format not allowed (remote URLs prohibited)`);else if(o.src.startsWith("data:audio/")){let a=Ct(o.src);a>3145728&&e.push(`lines.${n}[${s}]: embedded audio exceeds 3 MB limit`),i+=a}}}}i>8388608&&e.push(`Total embedded audio (${(i/1024/1024).toFixed(1)} MB) exceeds 8 MB cap`)}return{ok:e.length===0,errors:e}}var le=null;async function Ee(t={}){if(!le)try{let n=o=>typeof chrome<"u"&&chrome.runtime?.getURL?chrome.runtime.getURL(o):o,r=await(await fetch(n("voices/index.json"))).json();le=(await Promise.all(r.personas.map(async o=>(await fetch(n(`voices/personas/${o}.json`))).json()))).filter(o=>Le(o).ok)}catch(n){console.warn("[LeetCode Effects] Failed to load shipped personas:",n),le=[]}let e=Array.isArray(t?.customPersonas)?t.customPersonas.filter(n=>Le(n).ok):[];return[...le.filter(n=>!e.some(r=>r.id===n.id)),...e]}var _t="leetcode-effects",Pe="assets";function jt(){return new Promise((t,e)=>{let i=indexedDB.open(_t,1);i.onupgradeneeded=()=>i.result.createObjectStore(Pe),i.onsuccess=()=>t(i.result),i.onerror=()=>e(i.error)})}var Ce=new Map;async function H(t){if(!t||typeof t!="string")return null;if(Ce.has(t))return Ce.get(t);let e=null;try{if(t.startsWith("data:image/")||t.startsWith("data:audio/"))e=t;else if(t.startsWith("idb:")){let i=await jt(),n=await new Promise(r=>{let s=i.transaction(Pe).objectStore(Pe).get(t.slice(4));s.onsuccess=()=>r(s.result),s.onerror=()=>r(null)});n&&(e=URL.createObjectURL(n))}else t.startsWith("assets/")&&(e=chrome.runtime.getURL(t))}catch{return null}return e&&Ce.set(t,e),e}var Ot=["samantha","victoria","karen","moira","tessa","fiona","kyoko","nanami","ayumi","haruka","sayaka","amelie","anna","milena","lekha","ava","allison","serena","susan","veena","heera","kalpana","yuna","sun-hi","zira","hazel","eva","katja","hortense","julie","hedda","elsa","helena","cosimo","chitra","libby","sonia","maisie","kate","stephanie","mia","alice","google uk english female","google us english","google \u65E5\u672C\u8A9E","google fran\xE7ais","google espa\xF1ol","google deutsch","google \u0939\u093F\u0928\u094D\u0926\u0940","google \uD55C\uAD6D\uC758","#female"],$t=["daniel","alex","fred","otoya","ichiro","keita","sinji","thomas","tarik","yuri","rishi","tom","oliver","david","mark","george","richard","james","ravi","hemant","stefan","paul","valluvar","madhur","seung","google uk english male","#male"];function Ze(t){let e=t.toLowerCase();return/\b(female|woman|girl)\b/.test(e)?!0:Ot.some(i=>e.includes(i))}function It(t){let e=t.toLowerCase();return Ze(t)?!1:/\b(male|man|boy)\b/.test(e)?!0:$t.some(i=>e.includes(i))}function de(t){return String(t||"").toLowerCase().replace(/_/g,"-")}function Rt(t){if(!t)return!1;let e=String(t.name||"").toLowerCase();return e.includes("natural")||e.includes("neural")||e.includes("online")||e.includes("premium")||e.includes("enhanced")}var zt=["sonia","libby","maisie","google uk english female","google english uk","serena","kate","samantha","allison","ava","stephanie","oliver"],Ft=["espeak","festival","compact","desktop","klatt","mbrola"];function Bt(t,e={}){if(!t||!t.lang)return-1;let i=de(e.lang||"en-GB"),n=i.split("-")[0],r=de(t.lang),s=r.split("-")[0],o=String(t.name||"").toLowerCase();if(s!==n)return-1;let a=0;r===i?a+=50:a+=20,i==="en-gb"&&(o.includes("uk")||o.includes("united kingdom")||o.includes("great britain")||o.includes("british")||r==="en-gb")&&(a+=25);for(let u of e.hints||[]){let p=String(u||"").toLowerCase().trim();p&&o.includes(p)&&(a+=15)}let c=Ze(o),d=It(o);return e.gender==="female"?c?a+=10:d&&(a-=10):e.gender==="male"&&(d?a+=10:c&&(a-=10)),Rt(t)&&(a+=30),zt.some(u=>o.includes(u))&&(a+=15),Ft.some(u=>o.includes(u))&&(a-=15),t.localService&&(a+=5),Math.max(1,a)}function et(t,e={}){if(!Array.isArray(t)||!t.length)return null;let n=de(e.lang||"en-GB").split("-")[0],r=t.filter(a=>!a||!a.lang||e.localOnly&&a.localService===!1?!1:de(a.lang).split("-")[0]===n);if(!r.length)return null;let s=null,o=-1;for(let a of r){let c=Bt(a,e);c>o&&(s=a,o=c)}return s}function tt(t,e=null,i=Math.random){if(!Array.isArray(t)||t.length===0)return null;if(t.length===1)return t[0];let n=c=>c&&typeof c=="object"?c.src:c,r=n(e),s=t.filter(c=>n(c)!==r),o=s.length>0?s:t,a=Math.floor(i()*o.length);return o[a]}var nt={"victory-rise":2.331,"victory-chime":1.892,fanfare:2.049,"power-up":4.164,"magic-sparkle":2.203,"applause-burst":7.754,"stadium-crowd-cheer":3.412,"fantasy-choir-chime":2.239,"coin-cascade":2.145,"pixel-jump":5.309,"retro-game-over":2.982,"level-up":2.979,"chiptune-arpeggio":3.715,"laser-blast":2.884,"sub-drop":1.613,glitch:5.508,"cyber-glitch":5.957,"cyber-synth-sweep":2.928,"hacker-data-burst":6.479,"katana-slash":2.452,"boss-ko":1.36,"ko-hit":2.624,"speed-whoosh":8.472,"samurai-blade-ring":1.988,thunder:2.698,"dramatic-sting":1.884,heartbeat:6.245,"haunted-creak-drone":2.716,"vinyl-warm-spin":2.777,"zen-gong":2.71,"combo-ping":3.392,"zen-bell-wind":3.277,"defeat-down":4.704,"defeat-buzz":3.319,"sad-trombone":4.742,"record-scratch":3.304,"airhorn-burst":3.544,"buzzer-deny":5.774,"weather-thunder":1.82,"weather-rain":6.592,"weather-wind-howl":4.847,"weather-sandstorm":1.905,"weather-blizzard":5.95,"weather-tornado":2.955,"monsoon-thunder-shower":3.436,"space-rocket-rumble":1.805,"space-thruster":1.561,"space-orbital-sunrise":2.924,"space-lunar-silence":4.111,"space-hyperspace":3.02,"space-warp-hum":4.251,"city-neon-sunset":1.728,"city-wet-asphalt":7.088,"city-getaway-rev":3.065,"city-beachfront-cruise":2.698,"city-skyline-searchlight":3.593,"ambience-aurora":2.126,"ambience-ocean-waves":8.27,"ambience-mountain-breeze":9.441,"ambience-deep-sea":2.958,"impact-earthquake":2.396,"impact-volcano":2.48,"impact-meteor":1.549,"impact-tsunami":2.707};var A=null,it=!1,O=null,C=null,Z=new Set,N=new Set,pe=new Set,st=null;function $e(t){it||(it=!0,console.debug("[LeetCode Effects] sound blocked or failed:",t))}function rt(t){if(!O&&typeof t.createDynamicsCompressor=="function")try{if(O=t.createDynamicsCompressor(),O.threshold.setValueAtTime(-1,t.currentTime),O.knee.setValueAtTime(0,t.currentTime),O.ratio.setValueAtTime(20,t.currentTime),O.attack.setValueAtTime(.001,t.currentTime),O.release.setValueAtTime(.05,t.currentTime),typeof t.createWaveShaper=="function"){let e=t.createWaveShaper(),i=new Float32Array(65536),n=.89125;for(let r=0;r<65536;r++){let s=r/32768-1;i[r]=Math.max(-n,Math.min(n,s))}e.curve=i,O.connect(e),e.connect(t.destination)}else O.connect(t.destination)}catch{O=null}if(!C&&typeof t.createGain=="function")try{C=t.createGain(),C.gain.setValueAtTime(1,t.currentTime),O?C.connect(O):C.connect(t.destination)}catch{C=null}}function at(){return!A&&typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)&&(A=new(window.AudioContext||window.webkitAudioContext)),A&&A.state==="suspended"&&A.resume().catch(t=>$e(t)),A&&rt(A),A}async function Dt(t=null){let e=t||at();if(!e)return null;if(e.state==="suspended")try{await e.resume()}catch(i){$e(i)}return e}if(typeof window<"u"){let t=()=>{try{A&&A.state==="suspended"?A.resume().catch(()=>{}):!A&&(window.AudioContext||window.webkitAudioContext)&&(A=new(window.AudioContext||window.webkitAudioContext),rt(A))}catch{}window.removeEventListener("pointerdown",t),window.removeEventListener("keydown",t),window.removeEventListener("click",t)};window.addEventListener("pointerdown",t,{passive:!0}),window.addEventListener("keydown",t,{passive:!0}),window.addEventListener("click",t,{passive:!0})}function l(t,e,{f:i,t:n=0,d:r=.2,type:s="sine",g:o=.5,slideTo:a=null}){let c=t.createOscillator(),d=t.createGain();c.type=s,c.frequency.setValueAtTime(i,t.currentTime+n),a&&c.frequency.exponentialRampToValueAtTime(Math.max(1,a),t.currentTime+n+r),d.gain.setValueAtTime(1e-4,t.currentTime+n),d.gain.exponentialRampToValueAtTime(o,t.currentTime+n+.015),d.gain.exponentialRampToValueAtTime(1e-4,t.currentTime+n+r),c.connect(d).connect(e),c.start(t.currentTime+n),c.stop(t.currentTime+n+r+.05)}function m(t,e,{t:i=0,d:n=.2,g:r=.4,filterFreq:s=null,filterType:o="lowpass"}){let a=t.createBuffer(1,Math.floor(t.sampleRate*n),t.sampleRate),c=a.getChannelData(0);for(let p=0;p<c.length;p++)c[p]=(Math.random()*2-1)*(1-p/c.length);let d=t.createBufferSource(),u=t.createGain();if(d.buffer=a,u.gain.setValueAtTime(1e-4,t.currentTime+i),u.gain.exponentialRampToValueAtTime(r,t.currentTime+i+.01),u.gain.exponentialRampToValueAtTime(1e-4,t.currentTime+i+n),s){let p=t.createBiquadFilter();p.type=o,p.frequency.setValueAtTime(s,t.currentTime+i),d.connect(p).connect(u).connect(e)}else d.connect(u).connect(e);d.start(t.currentTime+i)}var ot={"victory-rise":(t,e)=>[523,659,784,1047].forEach((i,n)=>l(t,e,{f:i,t:n*.09,d:.35,type:"square",g:.22})),"victory-chime":(t,e)=>[880,1320,1760].forEach((i,n)=>l(t,e,{f:i,t:n*.12,d:.7,type:"sine",g:.3})),"ko-hit":(t,e)=>{m(t,e,{d:.25,g:.6}),l(t,e,{f:140,d:.5,type:"sawtooth",g:.6,slideTo:40}),l(t,e,{f:880,t:.18,d:.5,type:"triangle",g:.3})},"level-up":(t,e)=>[392,523,659,784,1047,1319].forEach((i,n)=>l(t,e,{f:i,t:n*.07,d:.25,type:"triangle",g:.3})),"defeat-down":(t,e)=>[392,349,311,262].forEach((i,n)=>l(t,e,{f:i,t:n*.18,d:.4,type:"sawtooth",g:.22})),"defeat-buzz":(t,e)=>{l(t,e,{f:110,d:.5,type:"square",g:.3}),l(t,e,{f:104,d:.5,type:"square",g:.3})},glitch:(t,e)=>{for(let i=0;i<6;i++)m(t,e,{t:i*.05,d:.04,g:.25}),l(t,e,{f:200+Math.random()*1200,t:i*.05,d:.04,type:"square",g:.15})},fanfare:(t,e)=>{[{f:261.6,t:0,d:.18,type:"triangle",g:.3},{f:329.6,t:.09,d:.18,type:"triangle",g:.3},{f:392,t:.18,d:.18,type:"triangle",g:.3},{f:523.3,t:.28,d:.55,type:"sawtooth",g:.35},{f:659.3,t:.32,d:.5,type:"sawtooth",g:.25},{f:1046.5,t:.36,d:.7,type:"sine",g:.3}].forEach(n=>l(t,e,n))},"power-up":(t,e)=>{l(t,e,{f:220,slideTo:1320,t:0,d:.45,type:"sawtooth",g:.3}),l(t,e,{f:440,slideTo:1760,t:.05,d:.45,type:"sine",g:.25});for(let i=0;i<5;i++)l(t,e,{f:880+i*220,t:.15+i*.05,d:.1,type:"triangle",g:.2})},"katana-slash":(t,e)=>{m(t,e,{t:0,d:.18,g:.7,filterFreq:1800,filterType:"highpass"}),l(t,e,{f:2800,slideTo:600,t:.02,d:.16,type:"sawtooth",g:.45}),l(t,e,{f:1400,t:.08,d:.3,type:"sine",g:.25})},"coin-cascade":(t,e)=>{[{f1:987,f2:1318,t:0},{f1:1108,f2:1480,t:.1},{f1:1244,f2:1661,t:.2},{f1:1318,f2:2093,t:.3}].forEach(({f1:n,f2:r,t:s})=>{l(t,e,{f:n,t:s,d:.12,type:"sine",g:.25}),l(t,e,{f:r,t:s+.04,d:.25,type:"square",g:.2})})},"boss-ko":(t,e)=>{m(t,e,{t:0,d:.4,g:.75}),l(t,e,{f:110,slideTo:28,t:0,d:.7,type:"sawtooth",g:.7}),l(t,e,{f:60,slideTo:22,t:.05,d:1,type:"sine",g:.8}),l(t,e,{f:1760,slideTo:220,t:.12,d:.6,type:"triangle",g:.25})},"airhorn-burst":(t,e)=>{[0,.14,.28].forEach(n=>{l(t,e,{f:466.16,t:n,d:.11,type:"sawtooth",g:.35}),l(t,e,{f:587.33,t:n,d:.11,type:"square",g:.25}),l(t,e,{f:698.46,t:n,d:.11,type:"sawtooth",g:.25}),l(t,e,{f:932.33,t:n,d:.11,type:"sine",g:.2})})},"dramatic-sting":(t,e)=>{l(t,e,{f:130.81,t:0,d:.7,type:"sawtooth",g:.4}),l(t,e,{f:155.56,t:0,d:.7,type:"sawtooth",g:.4}),l(t,e,{f:185,t:0,d:.7,type:"sawtooth",g:.4}),l(t,e,{f:65.41,slideTo:30,t:0,d:.8,type:"sine",g:.6}),m(t,e,{t:0,d:.2,g:.3})},"sad-trombone":(t,e)=>{[{f:293.66,slideTo:277.18,t:0,d:.28},{f:277.18,slideTo:261.63,t:.32,d:.28},{f:261.63,slideTo:246.94,t:.64,d:.32},{f:246.94,slideTo:185,t:1,d:.65}].forEach(n=>l(t,e,{...n,type:"sawtooth",g:.28}))},"record-scratch":(t,e)=>{m(t,e,{t:0,d:.08,g:.6,filterFreq:1200,filterType:"bandpass"}),l(t,e,{f:900,slideTo:180,t:.02,d:.12,type:"sawtooth",g:.4}),m(t,e,{t:.12,d:.14,g:.7,filterFreq:700,filterType:"lowpass"}),l(t,e,{f:550,slideTo:90,t:.14,d:.15,type:"square",g:.35})},heartbeat:(t,e)=>{l(t,e,{f:120,slideTo:48,t:0,d:.18,type:"sine",g:.55}),l(t,e,{f:68,slideTo:38,t:0,d:.22,type:"triangle",g:.6}),l(t,e,{f:105,slideTo:42,t:.22,d:.18,type:"sine",g:.5}),l(t,e,{f:55,slideTo:32,t:.22,d:.22,type:"triangle",g:.55}),l(t,e,{f:120,slideTo:48,t:.7,d:.18,type:"sine",g:.55}),l(t,e,{f:68,slideTo:38,t:.7,d:.22,type:"triangle",g:.6}),l(t,e,{f:105,slideTo:42,t:.92,d:.18,type:"sine",g:.5}),l(t,e,{f:55,slideTo:32,t:.92,d:.22,type:"triangle",g:.55})},thunder:(t,e)=>{m(t,e,{t:0,d:.18,g:.85}),m(t,e,{t:.08,d:1.1,g:.6,filterFreq:320,filterType:"lowpass"}),l(t,e,{f:75,slideTo:25,t:.04,d:.9,type:"triangle",g:.5})},"laser-blast":(t,e)=>{l(t,e,{f:2400,slideTo:120,t:0,d:.22,type:"sawtooth",g:.4}),l(t,e,{f:1800,slideTo:90,t:.03,d:.2,type:"sine",g:.3})},"pixel-jump":(t,e)=>{l(t,e,{f:160,slideTo:640,t:0,d:.15,type:"square",g:.3})},"retro-game-over":(t,e)=>{[{f:523.25,t:0,d:.18},{f:392,t:.18,d:.18},{f:311.13,t:.36,d:.22},{f:261.63,t:.58,d:.45}].forEach(n=>l(t,e,{...n,type:"square",g:.25}))},"magic-sparkle":(t,e)=>{[1046.5,1318.5,1567.98,2093,2637].forEach((i,n)=>{l(t,e,{f:i,t:n*.07,d:.35,type:"sine",g:.25})})},"sub-drop":(t,e)=>{l(t,e,{f:130,slideTo:32,t:0,d:.85,type:"sine",g:.8})},"zen-gong":(t,e)=>{[185,370,555,925].forEach((i,n)=>{l(t,e,{f:i,t:0,d:1.4-n*.2,type:"sine",g:.35/(n+1)})}),m(t,e,{t:0,d:.08,g:.3,filterFreq:600,filterType:"lowpass"})},"speed-whoosh":(t,e)=>{m(t,e,{t:0,d:.28,g:.5,filterFreq:1400,filterType:"bandpass"}),l(t,e,{f:280,slideTo:720,t:0,d:.15,type:"sine",g:.2}),l(t,e,{f:720,slideTo:180,t:.15,d:.15,type:"sine",g:.15})},"buzzer-deny":(t,e)=>{l(t,e,{f:115,t:0,d:.38,type:"sawtooth",g:.35}),l(t,e,{f:122,t:0,d:.38,type:"sawtooth",g:.35})},"applause-burst":(t,e)=>{m(t,e,{t:0,d:.85,g:.45,filterFreq:2200,filterType:"bandpass"});for(let i=0;i<6;i++)l(t,e,{f:600+Math.random()*400,t:.1+i*.1,d:.08,type:"triangle",g:.15})},"combo-ping":(t,e)=>{l(t,e,{f:1760,slideTo:1700,t:0,d:.22,type:"sine",g:.35}),l(t,e,{f:3520,t:0,d:.08,type:"triangle",g:.15})},"cyber-glitch":(t,e)=>{for(let i=0;i<7;i++){let n=180+i*230%1600;l(t,e,{f:n,t:i*.04,d:.035,type:i%2===0?"square":"sawtooth",g:.2}),m(t,e,{t:i*.04,d:.03,g:.18})}},"weather-thunder":(t,e)=>{m(t,e,{t:0,d:.15,g:.8}),m(t,e,{t:.05,d:1.4,g:.65,filterFreq:260,filterType:"lowpass"}),l(t,e,{f:80,slideTo:22,t:.04,d:1.2,type:"triangle",g:.55}),l(t,e,{f:45,slideTo:18,t:.2,d:1.5,type:"sine",g:.6})},"weather-rain":(t,e)=>{m(t,e,{t:0,d:1.2,g:.35,filterFreq:2400,filterType:"bandpass"});for(let i=0;i<6;i++)m(t,e,{t:i*.15,d:.08,g:.2,filterFreq:3200,filterType:"highpass"})},"weather-wind-howl":(t,e)=>{m(t,e,{t:0,d:1.5,g:.4,filterFreq:600,filterType:"bandpass"}),l(t,e,{f:380,slideTo:520,t:.1,d:.8,type:"sine",g:.2}),l(t,e,{f:520,slideTo:340,t:.8,d:.7,type:"sine",g:.2})},"weather-sandstorm":(t,e)=>{m(t,e,{t:0,d:1.4,g:.5,filterFreq:1800,filterType:"highpass"}),m(t,e,{t:.1,d:1.2,g:.35,filterFreq:450,filterType:"lowpass"})},"weather-blizzard":(t,e)=>{m(t,e,{t:0,d:1.6,g:.45,filterFreq:1200,filterType:"bandpass"}),l(t,e,{f:620,slideTo:780,t:.15,d:.7,type:"triangle",g:.18}),l(t,e,{f:780,slideTo:550,t:.85,d:.65,type:"sine",g:.15})},"weather-tornado":(t,e)=>{l(t,e,{f:55,slideTo:35,t:0,d:1.8,type:"sawtooth",g:.5}),m(t,e,{t:0,d:1.8,g:.5,filterFreq:500,filterType:"lowpass"}),l(t,e,{f:440,slideTo:480,t:.4,d:.8,type:"sine",g:.15})},"space-rocket-rumble":(t,e)=>{m(t,e,{t:0,d:.3,g:.7,filterFreq:800,filterType:"bandpass"}),m(t,e,{t:.15,d:1.6,g:.75,filterFreq:220,filterType:"lowpass"}),l(t,e,{f:60,slideTo:32,t:.1,d:1.5,type:"sawtooth",g:.6}),l(t,e,{f:38,slideTo:24,t:.2,d:1.6,type:"sine",g:.7})},"space-thruster":(t,e)=>{m(t,e,{t:0,d:.4,g:.65,filterFreq:1500,filterType:"highpass"}),l(t,e,{f:320,slideTo:80,t:.02,d:.35,type:"sine",g:.3})},"space-orbital-sunrise":(t,e)=>{[261.6,329.6,392,523.3,659.3].forEach((i,n)=>{l(t,e,{f:i,t:n*.12,d:1.2,type:"sine",g:.22/(n*.2+1)})})},"space-lunar-silence":(t,e)=>{l(t,e,{f:55,t:0,d:1.5,type:"sine",g:.4}),l(t,e,{f:1200,t:.3,d:.12,type:"sine",g:.15})},"space-hyperspace":(t,e)=>{l(t,e,{f:110,slideTo:1760,t:0,d:.9,type:"sawtooth",g:.35}),m(t,e,{t:.3,d:.7,g:.5,filterFreq:2200,filterType:"bandpass"}),l(t,e,{f:88,slideTo:30,t:.85,d:.5,type:"sine",g:.6})},"space-warp-hum":(t,e)=>{l(t,e,{f:90,slideTo:120,t:0,d:.7,type:"triangle",g:.35}),l(t,e,{f:120,slideTo:85,t:.7,d:.7,type:"triangle",g:.35})},"city-neon-sunset":(t,e)=>{[220,277.2,329.6,415.3,554.4].forEach((i,n)=>{l(t,e,{f:i,t:n*.08,d:1.1,type:"sawtooth",g:.22})}),l(t,e,{f:110,t:.1,d:1.2,type:"sine",g:.4})},"city-wet-asphalt":(t,e)=>{m(t,e,{t:0,d:1.2,g:.35,filterFreq:1800,filterType:"bandpass"}),m(t,e,{t:.2,d:.5,g:.35,filterFreq:800,filterType:"lowpass"})},"city-getaway-rev":(t,e)=>{l(t,e,{f:65,slideTo:190,t:0,d:.6,type:"sawtooth",g:.5}),m(t,e,{t:.35,d:.4,g:.45,filterFreq:2800,filterType:"bandpass"}),l(t,e,{f:190,slideTo:280,t:.6,d:.5,type:"sawtooth",g:.45})},"city-beachfront-cruise":(t,e)=>{m(t,e,{t:0,d:1.4,g:.3,filterFreq:900,filterType:"lowpass"}),[392,493.9,587.3,784].forEach((i,n)=>{l(t,e,{f:i,t:.15+n*.1,d:.8,type:"sine",g:.2})})},"city-skyline-searchlight":(t,e)=>{for(let i=0;i<6;i++)m(t,e,{t:i*.18,d:.09,g:.35,filterFreq:300,filterType:"lowpass"});l(t,e,{f:140,slideTo:180,t:.1,d:1,type:"sine",g:.3})},"ambience-aurora":(t,e)=>{[440,554.4,659.3,880,1108.7].forEach((i,n)=>{l(t,e,{f:i,t:n*.1,d:1.3,type:"sine",g:.2})})},"ambience-ocean-waves":(t,e)=>{m(t,e,{t:0,d:1.6,g:.4,filterFreq:750,filterType:"lowpass"}),m(t,e,{t:.5,d:1.1,g:.25,filterFreq:2200,filterType:"bandpass"})},"ambience-mountain-breeze":(t,e)=>{m(t,e,{t:0,d:1.4,g:.3,filterFreq:1100,filterType:"bandpass"}),l(t,e,{f:1760,t:.3,d:.08,type:"sine",g:.12}),l(t,e,{f:2349,t:.42,d:.1,type:"sine",g:.1})},"ambience-deep-sea":(t,e)=>{l(t,e,{f:42,t:0,d:1.6,type:"sine",g:.6}),l(t,e,{f:880,t:.4,d:.3,type:"sine",g:.25})},"impact-earthquake":(t,e)=>{m(t,e,{t:0,d:1.5,g:.7,filterFreq:180,filterType:"lowpass"}),l(t,e,{f:55,slideTo:22,t:0,d:1.6,type:"sawtooth",g:.65})},"impact-volcano":(t,e)=>{m(t,e,{t:0,d:.4,g:.85,filterFreq:600,filterType:"lowpass"}),m(t,e,{t:.2,d:1.3,g:.65,filterFreq:250,filterType:"lowpass"}),l(t,e,{f:85,slideTo:26,t:.05,d:1.2,type:"sawtooth",g:.6})},"impact-meteor":(t,e)=>{l(t,e,{f:1800,slideTo:140,t:0,d:.35,type:"sawtooth",g:.4}),m(t,e,{t:.25,d:1.2,g:.8,filterFreq:400,filterType:"lowpass"}),l(t,e,{f:70,slideTo:24,t:.25,d:1.3,type:"sine",g:.7})},"impact-tsunami":(t,e)=>{m(t,e,{t:0,d:1.7,g:.6,filterFreq:500,filterType:"lowpass"}),l(t,e,{f:60,slideTo:35,t:.2,d:1.5,type:"triangle",g:.55})},"zen-bell-wind":(t,e)=>{[261.6,523.3,1046.5].forEach((i,n)=>{l(t,e,{f:i,t:0,d:1.5-n*.3,type:"sine",g:.3/(n+1)})}),m(t,e,{t:.2,d:1,g:.2,filterFreq:900,filterType:"bandpass"})},"hacker-data-burst":(t,e)=>{for(let i=0;i<8;i++)l(t,e,{f:800+i*240%1200,t:i*.04,d:.03,type:"square",g:.15}),m(t,e,{t:i*.04,d:.02,g:.2})},"chiptune-arpeggio":(t,e)=>{[261.6,329.6,392,523.3,659.3,784,1046.5].forEach((i,n)=>{l(t,e,{f:i,t:n*.05,d:.1,type:"square",g:.2})})},"stadium-crowd-cheer":(t,e)=>{m(t,e,{t:0,d:1.4,g:.5,filterFreq:1800,filterType:"bandpass"}),l(t,e,{f:440,t:.1,d:.35,type:"sawtooth",g:.25}),l(t,e,{f:554.4,t:.15,d:.35,type:"sawtooth",g:.25})},"haunted-creak-drone":(t,e)=>{l(t,e,{f:180,slideTo:340,t:0,d:.7,type:"sawtooth",g:.25}),l(t,e,{f:65,t:.2,d:1.3,type:"sine",g:.4})},"fantasy-choir-chime":(t,e)=>{[880,1320,1760].forEach((i,n)=>{l(t,e,{f:i,t:n*.08,d:.6,type:"sine",g:.2})}),[330,392,493.9,659.3].forEach(i=>{l(t,e,{f:i,t:.25,d:1.2,type:"triangle",g:.2})})},"cyber-synth-sweep":(t,e)=>{l(t,e,{f:120,slideTo:40,t:0,d:.5,type:"sawtooth",g:.45}),l(t,e,{f:480,slideTo:140,t:.05,d:.4,type:"square",g:.25})},"vinyl-warm-spin":(t,e)=>{for(let i=0;i<7;i++)m(t,e,{t:i*.12,d:.03,g:.25,filterFreq:1500,filterType:"highpass"});[392,493.9,587.3].forEach(i=>{l(t,e,{f:i,t:.1,d:.9,type:"sine",g:.25})})},"samurai-blade-ring":(t,e)=>{m(t,e,{t:0,d:.12,g:.6,filterFreq:2400,filterType:"highpass"}),l(t,e,{f:2637,t:.02,d:1.2,type:"sine",g:.35}),l(t,e,{f:5274,t:.02,d:.6,type:"sine",g:.15})},"monsoon-thunder-shower":(t,e)=>{m(t,e,{t:0,d:1.5,g:.45,filterFreq:2e3,filterType:"bandpass"}),m(t,e,{t:.4,d:1.1,g:.4,filterFreq:240,filterType:"lowpass"}),l(t,e,{f:55,slideTo:25,t:.4,d:.9,type:"sine",g:.4})}},Pn=Object.keys(ot),Ie=[{id:"victory-rise",label:"Victory Rise",category:"Victory"},{id:"victory-chime",label:"Victory Chime",category:"Victory"},{id:"fanfare",label:"Victory Fanfare",category:"Victory"},{id:"power-up",label:"Power Up",category:"Victory"},{id:"magic-sparkle",label:"Magic Sparkle",category:"Victory"},{id:"applause-burst",label:"Crowd Cheer",category:"Victory"},{id:"stadium-crowd-cheer",label:"Arena Swell",category:"Victory"},{id:"fantasy-choir-chime",label:"Mystic Chime",category:"Victory"},{id:"coin-cascade",label:"Coin Cascade",category:"Arcade"},{id:"pixel-jump",label:"8-Bit Jump",category:"Arcade"},{id:"retro-game-over",label:"8-Bit Game Over",category:"Arcade"},{id:"level-up",label:"Level Up",category:"Arcade"},{id:"chiptune-arpeggio",label:"Chiptune Run",category:"Arcade"},{id:"laser-blast",label:"Laser Blast",category:"Sci-Fi"},{id:"sub-drop",label:"Sub Bass Drop",category:"Sci-Fi"},{id:"glitch",label:"Digital Glitch",category:"Sci-Fi"},{id:"cyber-glitch",label:"Cyber Glitch Burst",category:"Sci-Fi"},{id:"cyber-synth-sweep",label:"Synth Sweep",category:"Sci-Fi"},{id:"hacker-data-burst",label:"Terminal Data",category:"Sci-Fi"},{id:"katana-slash",label:"Katana Slash",category:"Action"},{id:"boss-ko",label:"Boss K.O.",category:"Action"},{id:"ko-hit",label:"Impact Strike",category:"Action"},{id:"speed-whoosh",label:"Speed Whoosh",category:"Action"},{id:"samurai-blade-ring",label:"Blade Ring",category:"Action"},{id:"thunder",label:"Thunder Crash",category:"Dramatic"},{id:"dramatic-sting",label:"Dramatic Sting",category:"Dramatic"},{id:"heartbeat",label:"Heartbeat",category:"Dramatic"},{id:"haunted-creak-drone",label:"Crypt Creak",category:"Dramatic"},{id:"vinyl-warm-spin",label:"Vinyl Spin",category:"Dramatic"},{id:"zen-gong",label:"Zen Temple Gong",category:"Zen"},{id:"combo-ping",label:"Combo Ping",category:"Zen"},{id:"zen-bell-wind",label:"Singing Bowl",category:"Zen"},{id:"defeat-down",label:"Defeat Down",category:"Defeat"},{id:"defeat-buzz",label:"Defeat Buzz",category:"Defeat"},{id:"sad-trombone",label:"Sad Trombone",category:"Comedy"},{id:"record-scratch",label:"Record Scratch",category:"Comedy"},{id:"airhorn-burst",label:"Airhorn Staccato",category:"Comedy"},{id:"buzzer-deny",label:"Access Denied Buzzer",category:"Defeat"},{id:"weather-thunder",label:"Thunder Strike",category:"Weather"},{id:"weather-rain",label:"Rain Shower",category:"Weather"},{id:"weather-wind-howl",label:"Wind Gust",category:"Weather"},{id:"weather-sandstorm",label:"Desert Sandstorm",category:"Weather"},{id:"weather-blizzard",label:"Blizzard Howl",category:"Weather"},{id:"weather-tornado",label:"Tornado Vortex",category:"Weather"},{id:"monsoon-thunder-shower",label:"Monsoon Rain",category:"Weather"},{id:"space-rocket-rumble",label:"Rocket Launch",category:"Space"},{id:"space-thruster",label:"Thruster Burst",category:"Space"},{id:"space-orbital-sunrise",label:"Orbital Sunrise",category:"Space"},{id:"space-lunar-silence",label:"Lunar Horizon",category:"Space"},{id:"space-hyperspace",label:"Hyperspace Jump",category:"Space"},{id:"space-warp-hum",label:"Warp Core",category:"Space"},{id:"city-neon-sunset",label:"Neon Coast Sunset",category:"City"},{id:"city-wet-asphalt",label:"Palm Street Rain",category:"City"},{id:"city-getaway-rev",label:"Getaway Engine",category:"City"},{id:"city-beachfront-cruise",label:"Beachfront Breeze",category:"City"},{id:"city-skyline-searchlight",label:"Skyline Searchlights",category:"City"},{id:"ambience-aurora",label:"Aurora Shimmer",category:"Ambience"},{id:"ambience-ocean-waves",label:"Ocean Surf",category:"Ambience"},{id:"ambience-mountain-breeze",label:"Mountain Dawn",category:"Ambience"},{id:"ambience-deep-sea",label:"Abyssal Depth",category:"Ambience"},{id:"impact-earthquake",label:"Seismic Tremor",category:"Impacts"},{id:"impact-volcano",label:"Volcanic Blast",category:"Impacts"},{id:"impact-meteor",label:"Meteor Impact",category:"Impacts"},{id:"impact-tsunami",label:"Tsunami Surge",category:"Impacts"}].map(t=>({...t,polarity:Q[t.id]||(t.category==="Victory"?"success":t.category==="Defeat"?"failure":"neutral")})),ue=null,fe=null;function Oe(){ue&&(clearInterval(ue),ue=null)}function Vt(t=10){if(!C||!A||A.state==="closed")return;let e=A.currentTime,i=Math.max(.05,Math.pow(10,-Math.abs(t)/20));try{C.gain.cancelScheduledValues(e),C.gain.setValueAtTime(Math.max(1e-4,C.gain.value),e),C.gain.linearRampToValueAtTime(i,e+.08)}catch{}}function Wt(){if(!C||!A||A.state==="closed")return;let t=A.currentTime;try{C.gain.cancelScheduledValues(t),C.gain.setValueAtTime(C.gain.value,t),C.gain.linearRampToValueAtTime(1,t+.15)}catch{}}function ct(t="rain",e={}){if(e.soundMuted||e.muted)return{stop:()=>{}};let i=at();if(!i||!C)return{stop:()=>{}};let n=Math.min(1,Math.max(0,(e.volume??.8)*.7));if(n<=0)return{stop:()=>{}};let r=i.createGain(),s=i.currentTime;r.gain.setValueAtTime(1e-4,s),r.gain.linearRampToValueAtTime(n,s+.35),r.connect(C);let o=[],a=String(t||"rain").toLowerCase();try{if(a.includes("rocket")||a.includes("space")||a.includes("launch")){let d=i.createOscillator(),u=i.createGain();d.type="sawtooth",d.frequency.setValueAtTime(45,s),u.gain.setValueAtTime(.35,s),d.connect(u).connect(r),d.start(s),o.push(d,u)}else if(a.includes("thunder")||a.includes("rain")||a.includes("blizzard")||a.includes("sandstorm")){let d=i.createBuffer(1,Math.floor(i.sampleRate*2),i.sampleRate),u=d.getChannelData(0);for(let h=0;h<u.length;h++)u[h]=(Math.random()*2-1)*.5;let p=i.createBufferSource();p.buffer=d,p.loop=!0;let f=i.createBiquadFilter();f.type=a.includes("sandstorm")?"bandpass":"lowpass",f.frequency.setValueAtTime(a.includes("blizzard")?950:650,s),p.connect(f).connect(r),p.start(s),o.push(p,f)}else if(a.includes("city")||a.includes("neon")||a.includes("getaway")||a.includes("drive")){let d=i.createOscillator(),u=i.createBiquadFilter();d.type="sawtooth",d.frequency.setValueAtTime(65,s),u.type="lowpass",u.frequency.setValueAtTime(220,s),d.connect(u).connect(r),d.start(s),o.push(d,u)}else{let d=i.createOscillator();d.type="sine",d.frequency.setValueAtTime(110,s),d.connect(r),d.start(s),o.push(d)}}catch{}let c={gainNode:r,stop:()=>{pe.delete(c);try{let d=i.currentTime;r.gain.cancelScheduledValues(d),r.gain.setValueAtTime(Math.max(1e-4,r.gain.value),d),r.gain.linearRampToValueAtTime(1e-4,d+.15),setTimeout(()=>{for(let u of o){try{u.stop?.()}catch{}try{u.disconnect()}catch{}}try{r.disconnect()}catch{}},180)}catch{}}};return pe.add(c),c}function Nt(){for(let t of pe)try{t.stop()}catch{}pe.clear()}function Re(){if(Oe(),fe=null,Nt(),A&&A.state!=="closed"){let t=A.currentTime;for(let e of Z)try{e.gain.cancelScheduledValues(t),e.gain.setValueAtTime(Math.max(1e-4,e.gain.value),t),e.gain.exponentialRampToValueAtTime(1e-4,t+.06),setTimeout(()=>{try{e.disconnect()}catch{}Z.delete(e)},80)}catch{Z.delete(e)}}for(let t of N)try{t.pause(),t.currentTime=0}catch{}if(N.clear(),typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}}async function lt(t,e={},i={}){if(!t||e.soundMuted||e.muted||!t.sources?.length)return;let{side:n=null,explicit:r=!1}=i;if(!r&&(!n||n!=="accepted"&&n!=="rejected")){console.debug("[LeetCode Effects Audio Guard] Refused sound: missing or unknown side",n);return}let s=Math.min(1,Math.max(0,(e.volume??.8)*(t.volume??1)));if(s<=0)return;let o=tt(t.sources,st);if(!o)return;st=o;let a=typeof o=="object"?o.src:o;if(!a)return;if(!r){let p=a.startsWith("builtin:")?a.slice(8):null,h=(p?Ie.find(x=>x.id===p):null)?.polarity||(p?Q[p]:t.polarity||"neutral");if(n==="accepted"&&h==="failure"){console.debug("[LeetCode Effects Audio Guard] Refused failure sound on Accepted result:",p);return}if(n==="rejected"&&h==="success"){console.debug("[LeetCode Effects Audio Guard] Refused success sound on Rejected result:",p);return}}let c=typeof o=="object"&&Number.isFinite(o.volume)?o.volume:1,d=typeof o=="object"&&Number.isFinite(o.start)?Math.max(0,o.start):0,u=typeof o=="object"&&Number.isFinite(o.end)?o.end:null;try{if(a.startsWith("builtin:")){let p=a.slice(8),f=ot[p];if(!f)return;let h=await Dt();if(!h)return;let x=nt[p]||1,g=Math.min(1,Math.max(0,s*c*x)),y=h.createGain(),v=h.currentTime;y.gain.setValueAtTime(1e-4,v),y.gain.exponentialRampToValueAtTime(Math.max(1e-4,g),v+.005),y.connect(O||h.destination),Z.add(y),f(h,y),setTimeout(()=>{try{y.disconnect()}catch{}Z.delete(y)},2500)}else{if(a.startsWith("tts:"))return;{let p=await H(a);if(!p)return;let f=new Audio(p),h=Math.min(1,Math.max(0,s*c));f.volume=h,N.add(f),f.addEventListener("ended",()=>N.delete(f),{once:!0});let x=()=>{u!=null&&f.currentTime>=u&&(f.pause(),N.delete(f),f.removeEventListener("timeupdate",x))};if(d>0||u!=null){f.addEventListener("timeupdate",x);let g=async()=>{d>0&&(f.currentTime=d),await f.play()};f.readyState>=1?await g():f.addEventListener("loadedmetadata",g,{once:!0})}else await f.play()}}}catch(p){$e(p)}}var _e=null;function qt(){if(!("speechSynthesis"in window))return Promise.resolve([]);let t=speechSynthesis.getVoices();return t.length?Promise.resolve(t):(_e||=new Promise(e=>{let i=setTimeout(()=>{_e=null,e(speechSynthesis.getVoices())},1500);speechSynthesis.addEventListener("voiceschanged",()=>{clearTimeout(i),e(speechSynthesis.getVoices())},{once:!0})}),_e)}var ee=(t,e,i)=>Math.min(i,Math.max(e,t));function Ut(t="",e=1){let i=String(t||"").trim().length,n=ee(Number(e)||1,.5,2),r=i/(14*n)*2+2.5;return Math.min(20,Math.max(2.5,r))*1e3}function Ht(t,e){if(!t||!e)return!1;let i=String(t).toLowerCase().replace(/_/g,"-").split("-")[0],n=String(e),r=/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(n),s=/[\uac00-\ud7af]/.test(n),o=/[\u0900-\u097f]/.test(n),a=/[\u0b80-\u0bff]/.test(n),c=/[\u0c80-\u0cff]/.test(n);if(i==="en"){if(r||s||o||a||c)return!0}else if(i==="ja"){if(!r&&/^[a-zA-Z0-9\s.,!?'"()\-:;]+$/.test(n.trim()))return!0}else if(i==="ko"&&!s&&/^[a-zA-Z0-9\s.,!?'"()\-:;]+$/.test(n.trim()))return!0;return!1}async function je(t,e={},i=.8,n={}){if(typeof window>"u"||!("speechSynthesis"in window))return;let r=String(t||"").slice(0,160).trim();if(!r)return;Oe();try{speechSynthesis.cancel()}catch{}let s=e.lang||"en-GB",o=s.toLowerCase().replace(/_/g,"-").split("-")[0];if(Ht(o,r)){console.debug(`[LeetCode Effects] Script mismatch for persona language '${s}' (persona: ${e.personaId||"unknown"}). Speech silenced.`);return}let a=await qt(),c=et(a,e);if(!c||!c.lang){console.debug(`[LeetCode Effects] No matching voice for language: ${s} (persona: ${e.personaId||"unknown"}). Speech silenced to prevent incorrect language playback.`);return}if(String(c.lang).toLowerCase().replace(/_/g,"-").split("-")[0]!==o){console.debug(`[LeetCode Effects] Voice language mismatch (wanted: ${s}, got: ${c.lang}). Speech silenced.`);return}console.debug("[LeetCode Effects] Spoken line:",{path:n.path||"real submission",side:n.side||(n.category?.startsWith("accepted")?"accepted":"rejected"),personaId:e.personaId||n.personaId||null,category:n.category||null,lineId:n.lineId||null,utteranceLang:c.lang,matchedVoiceName:c.name,matchedVoiceLang:c.lang});let u=new SpeechSynthesisUtterance(r);return u.voice=c,u.lang=c.lang||s,u.pitch=ee(e.pitch??1,0,2),u.rate=ee(e.rate??1,.5,2),u.volume=ee(i,0,1),new Promise(p=>{let f=!1,h=null,x=null,g=()=>{f||(f=!0,Oe(),clearTimeout(h),clearTimeout(x),fe===u&&(fe=null),p())};u.onend=g,u.onerror=g;let y=Ut(r,u.rate);h=setTimeout(g,y),x=setTimeout(g,2e4),ue=setInterval(()=>{typeof speechSynthesis<"u"&&speechSynthesis.speaking&&(speechSynthesis.pause(),speechSynthesis.resume())},5e3),fe=u;try{speechSynthesis.speak(u)}catch{g()}})}var Gt=new Map;async function dt(t,e={},i={}){if(!t)return;let{side:n=null,explicitPreview:r=!1,category:s=t?.category}=i;if(!r){if(!n||n!=="accepted"&&n!=="rejected"){console.debug("[LeetCode Effects Voice Guard] Refused voice line: missing or unknown side",n);return}let a=We[s]||(s?.startsWith?.("accepted")?"success":"failure");if(n==="accepted"&&a==="failure"){console.debug("[LeetCode Effects Voice Guard] Refused failure voice category on Accepted result:",s);return}if(n==="rejected"&&a==="success"){console.debug("[LeetCode Effects Voice Guard] Refused success voice category on Rejected result:",s);return}}if(!(e.voiceEnabled!==!0&&(e.voiceEnabled===!1||e.voiceMuted)&&!i.explicitPreview)&&!(e.muted&&!i.explicitPreview)){if(typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}Vt(10);try{let a=ee((e.volume??.8)*(e.voiceVolume??1),0,1),{persona:c,line:d,key:u}=t,p=e.personaTuning?.[c?.id]||{},f={personaId:c?.id,...c?.tts||{},...d?.tts||{},lang:d?.tts?.lang||c?.tts?.lang||"en-GB",pitch:p.pitch??d?.tts?.pitch??c?.tts?.pitch??1,rate:p.rate??d?.tts?.rate??c?.tts?.rate??1,localOnly:e.voiceLocalOnly},h={path:i.path||"real submission",side:i.side||(s?.startsWith("accepted")?"accepted":"rejected"),personaId:c?.id,category:s,lineId:d?.id||u||null},x=c?.kind==="recorded";if(d?.src)try{let y=Gt.get(d.src),v=y?y.src:await H(d.src);if(v)return console.debug("[LeetCode Effects] Spoken line (audio clip):",{...h,src:d.src}),await new Promise(k=>{let w=!1,E=null,z=setTimeout(()=>T(),2e4),M=new Audio(v);M.volume=a,N.add(M);let T=()=>{w||(w=!0,clearTimeout(E),clearTimeout(z),N.delete(M),k())};M.addEventListener("ended",T,{once:!0}),M.addEventListener("error",()=>{T(),d.text&&!x&&je(d.text,f,a,h)},{once:!0}),M.addEventListener("loadedmetadata",()=>{Number.isFinite(M.duration)&&M.duration>0&&(E=setTimeout(T,(M.duration+1.5)*1e3))},{once:!0}),M.play().catch(()=>{T(),d.text&&!x&&je(d.text,f,a,h)})})}catch{}let g=typeof d=="string"?d:d?.text;if(g&&!x)return await je(g,f,a,h)}finally{Wt()}}}function ze(t,e=[]){if(!t||t==="theme")return"Theme's own sound";let i=String(t).replace(/^builtin:/,""),n=Ie.find(s=>s.id===i);if(n)return n.label;let r=e.find(s=>s.id===i);return r?r.name:i.split("-").map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join(" ")}function G(t,e){return t&&t!=="theme"?{sources:[t.startsWith("builtin:")?t:`builtin:${t}`],volume:1}:e||{sources:["builtin:victory-rise"],volume:1}}function he(t={},e=[],i=[]){let n=t.themeMode==="random",r=null;n&&e.length>0?r=e[Math.floor(Math.random()*e.length)]:r=e.find(b=>b.id===t.acceptedThemeId)||e[0]||null;let s=null;n&&e.length>0?s=e[Math.floor(Math.random()*e.length)]:t.separateWinLossThemes?s=e.find(b=>b.id===t.rejectedThemeId)||r:s=r;let o="Standard";n?o="Surprise me (a different theme each time)":t.separateWinLossThemes&&r&&s&&r.id!==s.id?o=`Wins: ${r.name}, Losses: ${s.name}`:r&&(o=r.name);let c=(Array.isArray(t.voiceIds)?t.voiceIds:[]).map(b=>i.find(S=>S.id===b)).filter(Boolean);if(c.length===0&&t.voiceEnabled!==!1){let b=i.find(S=>S.id==="british-female-natural");b&&(c=[b])}let d=new Set(c.map(b=>b.id)),u=t.voiceOverrides?.accepted,p=t.voiceOverrides?.rejected,f=u&&d.has(u)&&c.find(b=>b.id===u)||null,h=p&&d.has(p)&&c.find(b=>b.id===p)||null,x={};if(f&&(x.accepted=f.id),h&&(x.rejected=h.id),t.voiceOverrides&&typeof t.voiceOverrides=="object")for(let[b,S]of Object.entries(t.voiceOverrides))b!=="accepted"&&b!=="rejected"&&S&&d.has(S)&&(x[b]=S);let g;t.voiceEnabled===!0?g=!1:t.voiceEnabled===!1?g=!0:t.voiceMuted!==void 0?g=!!t.voiceMuted:g=!1;let y;if(t.voiceEnabled===!1)y="Off";else if(c.length===0)y=g?"None (muted)":"None";else if(f&&h&&f.id!==h.id){let b=`${f.name} (wins) and ${h.name} (losses)`;y=g?`${b} (muted)`:b}else if(f&&!h&&c.length>1){let b=c.find(I=>I.id!==f.id)||c[0],S=`${f.name} (wins) and ${b.name} (losses)`;y=g?`${S} (muted)`:S}else if(!f&&h&&c.length>1){let S=`${(c.find(I=>I.id!==h.id)||c[0]).name} (wins) and ${h.name} (losses)`;y=g?`${S} (muted)`:S}else if(f&&h&&f.id===h.id)y=g?`${f.name} (muted)`:f.name;else if(c.length===1)y=g?`${c[0].name} (muted)`:c[0].name;else{let b=`${c[0].name} and ${c.length-1} more (one is picked each time)`;y=g?`${b} (muted)`:b}let v=t.soundChoiceWin&&t.soundChoiceWin!=="theme"?t.soundChoiceWin:t.soundChoice||"theme",k=t.soundChoiceLoss&&t.soundChoiceLoss!=="theme"?t.soundChoiceLoss:t.soundChoice||"theme",w;if(v==="theme"&&k==="theme")w="Theme's own sound";else if(v===k)w=ze(v,t.customSounds||[]);else{let b=v==="theme"?"theme's own":ze(v,t.customSounds||[]),S=k==="theme"?"theme's own":ze(k,t.customSounds||[]);w=`Sound on wins: ${b}, on losses: ${S}`}let E=!!(t.soundMuted||t.muted),z=E?`${w} (muted)`:w,M=t.effectsOn!==!1&&t.enabled!==!1,T=M?"On":"Off",$=G(v,r?.accepted?.sound),B=G(k,s?.rejected?.sound);return{themeMode:n?"random":"fixed",winTheme:r,lossTheme:s,themeDisplay:o,voices:c,voiceDisplay:y,voiceMuted:g,soundMuted:E,effectsOn:M,effectsDisplay:T,winOverride:f,lossOverride:h,validOverrides:x,soundChoice:v,soundChoiceWin:v,soundChoiceLoss:k,soundDisplay:z,winSound:$,lossSound:B,getSoundForVerdict(b,S="accepted"){return S==="accepted"?v&&v!=="theme"?G(v,null):r?.accepted?.sound||G("theme",null):b&&t.verdictSounds?.[b]?{sources:[t.verdictSounds[b]],volume:1}:k&&k!=="theme"?G(k,null):s?.rejected?.sound||G("theme",null)}}}var me={impact:"Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",brush:"'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",serif:"Georgia, 'Times New Roman', 'Noto Serif JP', serif",mono:"'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",clean:"system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif"};function q(t,e="#ffffff"){return typeof t!="string"||t.length>80?e:typeof CSS>"u"||CSS.supports("color",t)?t:e}function ut(t){if(!t)return"#222222";if(t.type==="gradient"){let e=(Array.isArray(t.stops)?t.stops:[]).slice(0,6).map(n=>q(n,"#444444"));for(;e.length<2;)e.push(e[0]||"#444444");return`linear-gradient(${Number.isFinite(t.angle)?t.angle:90}deg, ${e.join(", ")})`}return q(t.value,"#222222")}var Yt=(t,e=60)=>String(t).slice(0,e);function te(t,e){return Yt(String(t).replace(/\{(\w+)\}/g,(i,n)=>e[n]==null?"\u2014":String(e[n])))}var ge=class{constructor({maxFlashesPerSecond:e=3,windowMs:i=1e3,safeMode:n=!1,reducedMotion:r=!1}={}){this.maxFlashes=Math.min(3,Math.max(0,e)),this.windowMs=i,this.safeMode=!!n,this.reducedMotion=!!r,this.flashTimestamps=[]}get isForbidden(){return this.safeMode||this.reducedMotion}canFlash(e=typeof performance<"u"?performance.now():Date.now()){return this.isForbidden?!1:(this._prune(e),this.flashTimestamps.length<this.maxFlashes)}requestFlash(e=typeof performance<"u"?performance.now():Date.now()){return this.canFlash(e)?(this.flashTimestamps.push(e),!0):!1}getSafeIntensity(e=.4){return this.isForbidden?0:Math.max(0,Math.min(.5,e))}reset(){this.flashTimestamps=[]}_prune(e){let i=e-this.windowMs;for(;this.flashTimestamps.length>0&&this.flashTimestamps[0]<=i;)this.flashTimestamps.shift()}};function Xt(t="rocket"){switch(t){case"rocket":return"linear-gradient(180deg, #0b132b 0%, #1c2541 45%, #e07a5f 80%, #f4f1de 100%)";case"thunderstorm":return"linear-gradient(180deg, #0d1b2a 0%, #1b263b 50%, #415a77 100%)";case"tornado":return"linear-gradient(180deg, #2b2d42 0%, #4a4e69 60%, #1a1a24 100%)";case"volcanic-eruption":return"linear-gradient(180deg, #1f0808 0%, #3d0c0c 40%, #9e2a2b 75%, #ff5400 100%)";case"earthquake":return"linear-gradient(180deg, #1b1a17 0%, #383329 55%, #605643 100%)";case"tsunami":return"linear-gradient(180deg, #03045e 0%, #0077b6 60%, #0096c7 100%)";case"blizzard":return"linear-gradient(180deg, #1a2238 0%, #495867 55%, #bdc7d0 100%)";case"meteor-shower":return"radial-gradient(ellipse at bottom, #10002b 0%, #0a0118 70%, #030008 100%)";case"sandstorm":return"linear-gradient(180deg, #4a3525 0%, #8c6239 50%, #c49a6c 100%)";case"aurora-night":return"linear-gradient(180deg, #051923 0%, #003554 40%, #006466 75%, #051923 100%)";case"lunar-landing":return"linear-gradient(180deg, #050508 0%, #141419 65%, #2a2a32 100%)";case"orbital-sunrise":return"linear-gradient(180deg, #02020a 0%, #0b1a3a 70%, #ff9e00 95%, #ffffff 100%)";case"ocean-sunset":return"linear-gradient(180deg, #3a0ca3 0%, #7209b7 35%, #f72585 65%, #ff9e00 100%)";case"mountain-sunrise":return"linear-gradient(180deg, #1d3557 0%, #457b9d 40%, #e76f51 85%, #f4a261 100%)";case"hyperspace-jump":return"radial-gradient(circle at center, #240046 0%, #10002b 50%, #030008 100%)";case"deep-sea":return"linear-gradient(180deg, #010b14 0%, #011627 50%, #002845 100%)";case"neon-coast-sunset":return"linear-gradient(180deg, #2b0938 0%, #6d1b7b 35%, #f25f5c 70%, #ffe066 100%)";case"palm-street-night":return"linear-gradient(180deg, #0a0e17 0%, #121c2d 50%, #1f1235 100%)";case"getaway-drive":return"linear-gradient(180deg, #1a0826 0%, #3e1259 45%, #c72c41 85%, #f56a79 100%)";case"beachfront-cruise":return"linear-gradient(180deg, #1b1947 0%, #4d2d7c 40%, #df658b 75%, #ffe194 100%)";case"skyline-searchlights":return"linear-gradient(180deg, #080d1a 0%, #121b2f 60%, #1a2744 100%)";default:return"linear-gradient(180deg, #111 0%, #222 100%)"}}var ye=class{constructor({engine:e="rocket",side:i="accepted",settings:n={},container:r=null}={}){this.engine=e,this.side=i,this.settings=n,this.isWin=i==="accepted",this.container=r,this.reduced=!!(n.safeMode||n.reducedMotion),this.flashBudget=new ge({safeMode:n.safeMode,reducedMotion:n.reducedMotion}),this.particles=[],this.phase="enter",this.startTime=0,this.phaseStartTime=0,this.animId=null,this.destroyed=!1,this.adaptiveQuality=1,this.consecutiveLagFrames=0,this.lastFrameTime=0,this.canvas=null,this.ctx=null,this.svgLayer=null,this.vignette=null,this.dpr=typeof window<"u"?Math.min(2,window.devicePixelRatio||1):1,this.width=1200,this.height=800,this._onResize=this._onResize.bind(this),this._onVisibilityChange=this._onVisibilityChange.bind(this),this._renderFrame=this._renderFrame.bind(this)}mount(e){e&&(this.container=document.createElement("div"),this.container.className="scene-layer",this.container.style.cssText=`
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
      background: ${Xt(this.engine)};
    `,this.svgLayer=document.createElement("div"),this.svgLayer.className="scene-svg",this.svgLayer.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",this._buildSvgDecorations(),this.container.appendChild(this.svgLayer),this.canvas=document.createElement("canvas"),this.canvas.className="scene-canvas",this.canvas.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",this.ctx=this.canvas.getContext("2d",{alpha:!0}),this.container.appendChild(this.canvas),this.vignette=document.createElement("div"),this.vignette.className="scene-vignette",this.vignette.style.cssText=`
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 100%);
      z-index: 1;
    `,this.container.appendChild(this.vignette),e.insertBefore(this.container,e.firstChild),this._onResize(),typeof window<"u"&&(window.addEventListener("resize",this._onResize,{passive:!0}),document.addEventListener("visibilitychange",this._onVisibilityChange,{passive:!0})),this._initParticles(),this.startTime=typeof performance<"u"?performance.now():Date.now(),this.phaseStartTime=this.startTime,this.lastFrameTime=this.startTime,this.reduced||(this.animId=requestAnimationFrame(this._renderFrame)))}setPhase(e){this.phase=e,this.phaseStartTime=typeof performance<"u"?performance.now():Date.now(),e==="exit"&&this.container&&(this.container.style.transition="opacity 0.4s ease-out",this.container.style.opacity="0")}destroy(){this.destroyed=!0,this.animId&&(cancelAnimationFrame(this.animId),this.animId=null),typeof window<"u"&&(window.removeEventListener("resize",this._onResize),document.removeEventListener("visibilitychange",this._onVisibilityChange)),this.particles=[],this.container&&this.container.parentNode&&this.container.parentNode.removeChild(this.container),this.container=null,this.canvas=null,this.ctx=null,this.svgLayer=null,this.vignette=null}_onResize(){if(!this.canvas||!this.container)return;let e=this.container.getBoundingClientRect();this.width=e.width||window.innerWidth||1200,this.height=e.height||window.innerHeight||800,this.canvas.width=Math.floor(this.width*this.dpr),this.canvas.height=Math.floor(this.height*this.dpr),this.ctx&&(this.ctx.setTransform(1,0,0,1,0,0),this.ctx.scale(this.dpr,this.dpr))}_onVisibilityChange(){document.hidden?this.animId&&(cancelAnimationFrame(this.animId),this.animId=null):!this.destroyed&&!this.reduced&&(this.lastFrameTime=performance.now(),this.animId=requestAnimationFrame(this._renderFrame))}_initParticles(){let e=this._getBaseParticleCount(),i=Math.floor(e*(this.reduced?.2:1)*this.adaptiveQuality);this.particles=[];for(let n=0;n<i;n++)this.particles.push(this._createParticle(!0))}_getBaseParticleCount(){switch(this.engine){case"thunderstorm":case"blizzard":case"sandstorm":return 90;case"rocket":case"volcanic-eruption":case"tornado":return 75;case"meteor-shower":case"hyperspace-jump":case"getaway-drive":return 65;default:return 40}}_createParticle(e=!1){let i=this.width,n=this.height;switch(this.engine){case"thunderstorm":return{x:Math.random()*i,y:e?Math.random()*n:-10,vx:-2-Math.random()*2,vy:16+Math.random()*12,len:15+Math.random()*20,alpha:.25+Math.random()*.45,color:"#a0c4ff"};case"rocket":return{x:i*.5+(Math.random()-.5)*40,y:this.isWin?e?Math.random()*n:n*.7:n*.8,vx:(Math.random()-.5)*6,vy:this.isWin?3+Math.random()*7:(Math.random()-.5)*4,r:8+Math.random()*18,maxR:45+Math.random()*50,life:0,maxLife:50+Math.random()*40,color:this.isWin?Math.random()>.4?"#ff9e00":"#ff4800":"#8d99ae"};case"volcanic-eruption":{let r=Math.random()>.35,s=-Math.PI/2+(Math.random()-.5)*.8,o=r?2+Math.random()*4:8+Math.random()*9;return{x:i*.5+(Math.random()-.5)*30,y:n*.75,vx:Math.cos(s)*o,vy:Math.sin(s)*o,r:r?2+Math.random()*3:4+Math.random()*5,color:r?"#343a40":Math.random()>.5?"#ff5400":"#ffea00",gravity:.18,isAsh:r}}case"blizzard":return{x:Math.random()*i,y:e?Math.random()*n:-10,vx:-5-Math.random()*8,vy:4+Math.random()*7,r:1.5+Math.random()*3.5,alpha:.3+Math.random()*.6,color:"#ffffff"};case"meteor-shower":return{x:Math.random()*i*1.2,y:e?Math.random()*n*.7:-20,vx:-10-Math.random()*12,vy:8+Math.random()*9,len:30+Math.random()*45,color:Math.random()>.3?"#70d6ff":"#ffd166",alpha:.6+Math.random()*.4};case"getaway-drive":{let r=Math.random()>.5;return{x:Math.random()*i,y:n*.6+Math.random()*(n*.4),vx:r?-16-Math.random()*10:16+Math.random()*10,vy:0,len:40+Math.random()*70,color:r?"#ff1654":"#fcf300",alpha:.5+Math.random()*.5}}default:return{x:Math.random()*i,y:Math.random()*n,vx:(Math.random()-.5)*.6,vy:-.2-Math.random()*.5,r:1+Math.random()*2.5,alpha:.2+Math.random()*.5,color:"#ffffff"}}}_buildSvgDecorations(){this.svgLayer&&(this.engine.includes("neon")||this.engine.includes("palm")||this.engine.includes("city")||this.engine.includes("cruise")?this.svgLayer.innerHTML=`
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
      `))}_renderFrame(e){if(this.destroyed)return;let i=e-this.lastFrameTime;this.lastFrameTime=e,i>28?(this.consecutiveLagFrames++,this.consecutiveLagFrames>6&&this.adaptiveQuality>.5&&(this.adaptiveQuality=.5,this._initParticles())):this.consecutiveLagFrames=Math.max(0,this.consecutiveLagFrames-1);let n=this.ctx;if(!n)return;n.clearRect(0,0,this.width,this.height);let r=e-this.startTime;this._drawScene(n,r,e),this.animId=requestAnimationFrame(this._renderFrame)}_drawScene(e,i,n){let r=this.width,s=this.height;if(this.engine==="thunderstorm"){if(this.phase==="enter"&&i<800&&this.flashBudget.requestFlash(n)){let o=this.flashBudget.getSafeIntensity(.35);e.fillStyle=`rgba(220, 235, 255, ${o})`,e.fillRect(0,0,r,s)}}else if(this.engine==="rocket"){if(this.isWin){let o=Math.max(s*.25,s*.7-i*.08),a=e.createRadialGradient(r*.5,o,10,r*.5,o,220);a.addColorStop(0,"rgba(255, 200, 80, 0.45)"),a.addColorStop(.5,"rgba(255, 100, 20, 0.2)"),a.addColorStop(1,"transparent"),e.fillStyle=a,e.fillRect(0,0,r,s),e.fillStyle="#ffffff",e.beginPath(),e.moveTo(r*.5,o-60),e.lineTo(r*.5+16,o),e.lineTo(r*.5-16,o),e.closePath(),e.fill()}}else if(this.engine==="skyline-searchlights"){let o=i*.001,a=r*.3+Math.sin(o)*(r*.25),c=r*.7+Math.cos(o*.8)*(r*.25),d=(u,p)=>{e.save();let f=e.createLinearGradient(u,s*.75,p,0);f.addColorStop(0,"rgba(180, 220, 255, 0.45)"),f.addColorStop(1,"rgba(180, 220, 255, 0.0)"),e.fillStyle=f,e.beginPath(),e.moveTo(u-6,s*.75),e.lineTo(u+6,s*.75),e.lineTo(p+40,0),e.lineTo(p-40,0),e.closePath(),e.fill(),e.restore()};d(r*.35,a),d(r*.65,c)}for(let o=0;o<this.particles.length;o++){let a=this.particles[o];if(this.engine==="thunderstorm")a.x+=a.vx,a.y+=a.vy,(a.y>s||a.x<0)&&(a.x=Math.random()*r+50,a.y=-15),e.strokeStyle=a.color,e.globalAlpha=a.alpha,e.lineWidth=1.2,e.beginPath(),e.moveTo(a.x,a.y),e.lineTo(a.x+a.vx*1.5,a.y+a.len),e.stroke();else if(this.engine==="rocket"){a.life++,a.y+=a.vy,a.x+=a.vx,a.r=Math.min(a.maxR,a.r+.6);let c=Math.max(0,1-a.life/a.maxLife)*.4;a.life>=a.maxLife&&Object.assign(a,this._createParticle(!1)),e.fillStyle=a.color,e.globalAlpha=c,e.beginPath(),e.arc(a.x,a.y,a.r,0,Math.PI*2),e.fill()}else this.engine==="volcanic-eruption"?(a.x+=a.vx,a.y+=a.vy,a.vy+=a.gravity||.15,a.y>s*.8&&Object.assign(a,this._createParticle(!1)),e.fillStyle=a.color,e.globalAlpha=a.isAsh?.35:.8,e.beginPath(),e.arc(a.x,a.y,a.r,0,Math.PI*2),e.fill()):this.engine==="getaway-drive"?(a.x+=a.vx,(a.x<-100||a.x>r+100)&&(a.x=a.vx<0?r+50:-50),e.strokeStyle=a.color,e.globalAlpha=a.alpha,e.lineWidth=2.5,e.beginPath(),e.moveTo(a.x,a.y),e.lineTo(a.x-a.vx*2.5,a.y),e.stroke()):(a.x+=a.vx,a.y+=a.vy,a.y<-10&&(a.y=s+10),a.y>s+10&&(a.y=-10),a.x<-10&&(a.x=r+10),a.x>r+10&&(a.x=-10),e.fillStyle=a.color,e.globalAlpha=a.alpha,e.beginPath(),e.arc(a.x,a.y,a.r,0,Math.PI*2),e.fill())}e.globalAlpha=1}};var Fe=null,Be=null,Kt=null;function De(){if(Be&&(clearTimeout(Be),Be=null),Fe){try{Fe.remove()}catch{}Fe=null}Kt=null}var Qt=`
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
`,ie=null,ne=0;function Jt(){ne++,Re(),De(),ie?.(),ie=null}function Zt(t={}){if(t.safeMode||t.reducedMotion)return!0;if(typeof window<"u"&&typeof window.matchMedia=="function")try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}return!1}function en(t={},e=!1){return Math.round(1800*(t.durationScale||1)*(e?.6:1))}function tn(t,e={},i=[]){let n=[];t==="accepted"?(n.push(e.verdictLabel||"Accepted"),e.runtimePercentile!=null&&n.push(`Beats ${e.runtimePercentile} percent.`)):n.push(e.verdictLabel||"Submission failed.");for(let r of i)r.type==="mercy"&&r.line&&n.push(`${r.line}.`);return n.join(" ").replace(/\s+/g," ").trim()}async function ft(t,e,i={},{settings:n={},effects:r=[],holdUntil:s=null,theme:o=null}={}){Jt();let a=ne,c=Zt(n),d=en(n,c),u=c?300:550,p=c?300:450,f=e.strip,h=typeof document<"u"?document.activeElement:null,x=document.createElement("div");x.setAttribute("data-leetcode-effects","");let g=x.attachShadow({mode:"closed"}),y=document.createElement("style");y.textContent=Qt;let v=tn(t,i,r),k=document.createElement("div");k.className="sr-only",k.setAttribute("role","status"),k.setAttribute("aria-live","polite"),k.setAttribute("aria-atomic","true"),k.textContent=v,x.setAttribute("aria-label",v);let w=document.createElement("div");w.className=`root${c?" reduced safe-mode":""}`,w.style.setProperty("--font",me[f.text.font]||me.impact),w.style.setProperty("--bg",ut(f.background)),w.style.setProperty("--fg",q(f.text.color,"#fff")),w.style.setProperty("--accent",q(f.accentColor,"#fff")),w.style.setProperty("--tint",q(e.overlay?.tint,"rgba(0,0,0,.35)"));let E=document.createElement("div");E.className="stage";let z=e.scene?.engine||e.scene?.id||(typeof e.scene=="string"?e.scene:null)||o?.scene?.engine||o?.scene?.id||(typeof o?.scene=="string"?o?.scene:null),M=null;z&&z!=="none"&&(M=new ye({engine:z,side:t,settings:n}),M.mount(E),ct(z,n)),!c&&n.screenShake!==!1&&E.classList.add("shake"),i.verdict&&E.classList.add(`verdict-${i.verdict}`);let T=(R,D,P="div")=>{let _=document.createElement(P);return _.className=R,D?.appendChild(_),_};if(T("tint",E),!c&&f.speedLines!==!1&&T("lines",E),c||T("flash",E),!c&&t==="accepted"){let R=T("sparks",E),D=18;for(let P=0;P<D;P++){let _=T("spark",R),X=P/D*Math.PI*2+(P%2===0?.2:-.2),V=70+P*17%110,ve=Math.round(Math.cos(X)*V),K=Math.round(Math.sin(X)*V),yt=30+P%5*10,bt=45+P%3*5;_.style.setProperty("--x",`${yt}%`),_.style.setProperty("--y",`${bt}%`),_.style.setProperty("--dx",`${ve}px`),_.style.setProperty("--dy",`${K}px`),_.style.setProperty("--size",`${4+P%4*1.5}px`),_.style.setProperty("--delay",`${.14+P%6*.025}s`)}}let $=T("band",E);T("strip-shadow",$),T("stripe top",$),T("edge top",$);let B=T("strip",$);T("halftone",B);let b=T("watermark",B);b.textContent=te(f.text.main,i)||i.verdictLabel||"ACCEPTED",T("edge bottom",$),T("stripe bottom",$);let S=await H(f.image?.src);if(a!==ne)return;if(S){let R=T(`art ${f.image.position==="left"?"left":"right"}`,B,"img");R.src=S,R.alt=""}let I=T("text",B),xe=/\{runtimePercentile\}/.test(f.text.sub||"")&&i.runtimePercentile==null,we=T("main",I);we.textContent=te(f.text.main,i);let Ve=xe?f.text.subFallback||i.verdictLabel:f.text.sub;if(Ve&&(T("sub",I).textContent=te(Ve,i)),typeof window<"u"&&I.scrollHeight>175){let R=parseFloat(window.getComputedStyle(we).fontSize)||60;for(;I.scrollHeight>175&&R>22;)R-=4,we.style.fontSize=`${R}px`}return w.appendChild(E),g.append(y,k,w),document.documentElement.appendChild(x),new Promise(R=>{let D=!1,P=null,_=()=>{if(!D){if(D=!0,clearTimeout(P),window.removeEventListener("keydown",X,!0),M?.destroy(),M=null,Re(),x.remove(),ie===_&&(ie=null),h&&typeof h.focus=="function"&&typeof document<"u"&&document.contains(h)&&document.activeElement!==h)try{h.focus()}catch{}R()}},X=V=>{V.key==="Escape"&&(V.preventDefault(),V.stopPropagation(),_())};w.addEventListener("click",()=>{De(),_()}),window.addEventListener("keydown",X,!0),ie=_,w.classList.add("phase-enter"),P=setTimeout(async()=>{if(D||a!==ne)return;w.classList.remove("phase-enter"),w.classList.add("phase-hold"),M?.setPhase("hold");let V=new Promise(K=>{P=setTimeout(K,d)}),ve=new Promise(K=>setTimeout(K,2e4));s&&typeof s.then=="function"?await Promise.race([Promise.all([V,s.catch(()=>{})]),ve]):await V,!(D||a!==ne)&&(w.classList.remove("phase-hold"),w.classList.add("phase-exit"),M?.setPhase("exit"),P=setTimeout(_,p))},u)})}function nn(t,e={},i=[]){if(t!=="accepted"&&t!=="rejected")return[];let n=s=>i.find(o=>o.type===s),r=[];return t==="accepted"?(e.attempt===1&&r.push("accepted_first_try"),e.difficulty==="Hard"&&r.push("accepted_hard"),r.push("accepted")):t==="rejected"&&((n("mercy")||typeof e.failuresInARow=="number"&&e.failuresInARow>=5)&&r.push("mercy"),e.verdict&&r.push(`rejected_${e.verdict}`),r.push("rejected")),r}var sn=(t,e)=>{let i=[...t];for(let n=i.length-1;n>0;n--){let r=Math.floor(e()*(n+1));[i[n],i[r]]=[i[r],i[n]]}return i};function pt({personas:t=[],selectedIds:e=[],mode:i="random",side:n,view:r={},effects:s=[],overrides:o={},lastKey:a=null,rng:c=Math.random}={}){let d=r?.verdict&&o?.[r.verdict]||n&&o?.[n],u=[];if(d){let h=t.find(x=>x.id===d);h&&(u=[h])}if(u.length||(u=e.map(h=>t.find(x=>x.id===h)).filter(Boolean)),!u.length)return null;let p=i==="fixed"||d?u[0]:sn(u,c)[0];if(!p)return null;let f=nn(n,r,s);for(let h of f){let x=p.lines?.[h];if(!x?.length)continue;let g=x.map((w,E)=>({line:w,key:`${p.id}:${h}:${E}`})),y=g.filter(w=>w.key!==a),v=y.length?y:g,k=v[Math.floor(c()*v.length)];return{persona:p,category:h,line:k.line,key:k.key}}return null}var rn={S0:"Content script loaded",S1:"Page hook handshake",S2:"Submit action seen",S3:"Check poll seen",S4:"Message received by content script",S5:"Submission tracking decision",S6:"Strict verdict evaluation",S7:"Settings check",S8:"Outcome resolved",S9:"Theme and voice loaders",S10:"Polarity guard verification",S11:"Renderer overlay attached",S12:"Audio and voice played"},Y=[];typeof window<"u"&&(Array.isArray(window.__lcEffectsPipelineHistory)||(window.__lcEffectsPipelineHistory=Y));function be(t,e,i={}){let{reason:n="",submissionId:r=null,details:s=null}=i,o=Date.now(),a=new Date(o).toLocaleTimeString(),c={stage:t,stageName:rn[t]||t,status:e,reason:e==="dropped"?n:"",submissionId:r?String(r):null,details:s?typeof s=="object"?JSON.stringify(s):String(s):null,timestamp:o,timeStr:a};Y.push(c),Y.length>20&&Y.shift(),typeof window<"u"&&(window.__lcEffectsPipelineHistory=Y);let d=`[LeetCode Effects] [${t}]`,u=r?` [id: ${r}]`:"";if(e==="reached"){let p=n?`: ${n}`:"";console.log(`${d} reached${u}${p}`)}else console.warn(`${d} dropped because ${n}${u}`);if(typeof chrome<"u"&&chrome.storage?.local?.set)try{chrome.storage.local.set({recentPipelineEvents:Y.slice(-20)},()=>{chrome.runtime?.lastError})}catch{}return c}var an={problem:"Two Sum",difficulty:"Medium",verdict:"accepted",verdictLabel:"Accepted",runtime:"2 ms",runtimePercentile:98.7,memoryPercentile:85.2,attempt:1,failuresInARow:0},on={problem:"Two Sum",difficulty:"Medium",verdict:"wrong_answer",verdictLabel:"Wrong Answer",runtime:"\u2014",runtimePercentile:null,memoryPercentile:null,attempt:1,failuresInARow:1};async function ht({verdict:t=null,side:e=null,view:i=null,settings:n={},themes:r=[],personas:s=[],effects:o=[],lastVoiceKey:a=null,player:c=ft,path:d="real submission"}){let u=t||(e==="accepted"?"accepted":e==="rejected"?"wrong_answer":null);if(!u)throw new Error("[LeetCode Effects] playVerdictEffects requires an explicit verdict parameter");let p=Ne(u);if(!p.play||!p.side)return console.debug("[LeetCode Effects] playVerdictEffects skipped: unknown or invalid verdict",u),null;if(!(n.effectsOn!==!1&&n.enabled!==!1))return null;let h=p.side,x=h==="accepted",g=i||(x?an:{...on,verdict:u,verdictLabel:p.verdictLabel}),y=he(n,r,s),v=x?y.winTheme:y.lossTheme;if(!v)return null;let k=v[h]||v.accepted,w=y.getSoundForVerdict(u,h),E=y.soundMuted,z=y.voiceMuted,M=!E&&n.voiceLayering!=="voice-only",T=!z&&n.voiceLayering!=="sfx-only";be("S10","reached",{details:{side:h,soundPolarity:p.soundPolarity,voicePolarity:p.voicePolarity},submissionId:g?.submissionId}),M&&w&&lt(w,n,{side:h,explicit:d!=="real submission"});let $=null,B=a;if(T&&y.voices.length>0){let b=y.voices.map(I=>I.id),S=pt({personas:s,selectedIds:b,mode:b.length>1?"random":"fixed",side:h,view:g,effects:o,overrides:y.validOverrides||n.voiceOverrides,lastKey:a});if(S){B=S.key;let I=n.voiceLayering==="both"?350:0;$=new Promise(xe=>{setTimeout(async()=>{try{await dt(S,n,{path:d,side:h,category:S.category,explicitPreview:d!=="real submission"})}finally{xe()}},I)})}}return be("S12","reached",{details:{soundAllowed:M,voiceAllowed:T,soundSource:w?.sources?.[0]},submissionId:g?.submissionId}),typeof c=="function"&&(be("S11","reached",{details:{themeId:v.id,side:h},submissionId:g?.submissionId}),await c(u,k,g,{settings:n,effects:o,holdUntil:$,theme:v})),{lastVoiceKey:B,selection:y,theme:v,view:g,voicePromise:$,outcome:p}}var j=t=>document.getElementById(t),L=null,se=[],re=[];if(typeof chrome<"u"&&chrome.action?.setBadgeText)try{chrome.action.setBadgeText({text:""})}catch{}async function mt(){L=await ae(),se=await Ae(L),re=await Ee(L);let t=he(L,se,re),e=j("effectsOn");e&&(e.checked=L.effectsOn!==!1&&L.enabled!==!1);let i=j("soundMuted");i&&(i.checked=!!(L.soundMuted||L.muted));let n=j("voiceMuted");n&&(n.checked=!!(L.voiceMuted??L.voiceEnabled===!1));let r=j("voiceMutedHint");r&&(!!(L.voiceMuted??L.voiceEnabled===!1)&&!L.hasSeenVoiceMutedHint?r.style.display="block":r.style.display="none");let s=j("popupEffectsItem");s&&(s.style.display=t.effectsOn?"none":"flex");let o=j("popupActiveTheme");o&&(o.textContent=t.themeDisplay);let a=j("popupActiveVoice");a&&(a.textContent=t.voiceDisplay);let c=j("popupActiveSound");c&&(c.textContent=t.soundDisplay)}async function gt(t){L||(L=await ae()),se.length===0&&(se=await Ae(L)),re.length===0&&(re=await Ee(L)),await ht({side:t,verdict:t==="accepted"?"accepted":"wrong_answer",settings:L,themes:se,personas:re})}(async()=>(await mt(),j("effectsOn")?.addEventListener("change",async t=>{L=await U({effectsOn:t.target.checked})}),j("soundMuted")?.addEventListener("change",async t=>{L=await U({soundMuted:t.target.checked})}),j("voiceMuted")?.addEventListener("change",async t=>{L=await U({voiceMuted:t.target.checked,hasSeenVoiceMutedHint:!0})}),j("btnPlayWin")?.addEventListener("click",()=>{gt("accepted")}),j("btnPlayLoss")?.addEventListener("click",()=>{gt("rejected")}),j("linkOpenCustomization")?.addEventListener("click",async()=>{await U({hasSeenVoiceMutedHint:!0}),chrome.runtime?.openOptionsPage?chrome.runtime.openOptionsPage():window.open(chrome.runtime?.getURL?chrome.runtime.getURL("options.html"):"options.html")}),Ge(()=>{mt()}),cn()))();async function cn(){let t=j("popupTabStatus");if(t){if(typeof chrome>"u"||!chrome.tabs?.query){t.textContent="Active on this page";return}try{let[e]=await chrome.tabs.query({active:!0,currentWindow:!0});if(!e||!e.url){t.textContent="Open a LeetCode problem page to use effects";return}let i=e.url;if(!(i.includes("leetcode.com/problems/")||i.includes("leetcode.com/contest/"))){t.textContent="Open a LeetCode problem page to use effects";return}try{chrome.tabs.sendMessage(e.id,{type:"ping"},r=>{chrome.runtime?.lastError||!r?t.textContent="Refresh this page to turn effects on":t.textContent="Active on this page"})}catch{t.textContent="Refresh this page to turn effects on"}}catch{t.textContent="Active on this page"}}}})();
