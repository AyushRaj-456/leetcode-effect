(()=>{var De="leetcode-effects",K={accepted:{label:"ACCEPTED",code:10},wrong_answer:{label:"WRONG ANSWER",code:11},memory_limit:{label:"MEMORY LIMIT EXCEEDED",code:12},output_limit:{label:"OUTPUT LIMIT EXCEEDED",code:13},time_limit:{label:"TIME LIMIT EXCEEDED",code:14},runtime_error:{label:"RUNTIME ERROR",code:15},compile_error:{label:"COMPILE ERROR",code:20}},ye=Object.fromEntries(Object.entries(K).map(([e,t])=>[t.code,e]));var _t={accepted:"accepted","wrong answer":"wrong_answer","memory limit exceeded":"memory_limit","output limit exceeded":"output_limit","time limit exceeded":"time_limit","runtime error":"runtime_error","compile error":"compile_error"};function Z(e=typeof location<"u"?location.pathname:""){if(!e||typeof e!="string")return null;let t=/\/problems\/([^/?#]+)/i.exec(e);return t?t[1]:null}function be(e=typeof location<"u"?location.search:""){return e?(typeof e=="string"?new URLSearchParams(e):e).get("envType")==="daily-question":!1}function xe(e=typeof location<"u"?location.pathname:""){return typeof e=="string"&&e.startsWith("/contest/")}function Ie(e){return e?String(e).toLowerCase().startsWith("runcode"):!1}function Fe(e){return typeof e=="number"&&Number.isFinite(e)?Math.round(e*10)/10:null}function Ot(e){return typeof e=="string"&&e!=="N/A"&&e.trim().length>0?e.trim():null}function ve(e){if(e!=null&&ye[e]){let t=ye[e];return{verdict:t,verdictLabel:K[t]?.label??"RESULT"}}if(typeof e=="string"){let t=e.trim().toLowerCase(),i=_t[t];if(i&&K[i])return{verdict:i,verdictLabel:K[i].label}}return{verdict:"wrong_answer",verdictLabel:K.wrong_answer.label}}function ze(e,t={},{slug:i,difficulty:n,search:r="",pathname:s="",timestamp:a=Date.now()}={}){let{verdict:o,verdictLabel:c}=ve(t.status_code??t.status_msg),l=Ot(t.status_runtime),d=Fe(t.runtime_percentile),p=Fe(t.memory_percentile),f=be(r||(typeof location<"u"?location.search:"")),m=xe(s||(typeof location<"u"?location.pathname:""));return{submissionId:String(e),slug:i||Z(s)||"unknown-problem",difficulty:n||"Medium",verdict:o,verdictLabel:c,runtime:l,runtimePercentile:d,memoryPercentile:p,isDaily:f,isContest:m,timestamp:typeof a=="number"?a:Date.now()}}var Be=/^(Accepted|Wrong Answer|Time Limit Exceeded|Memory Limit Exceeded|Output Limit Exceeded|Runtime Error|Compile Error)$/i;function Dt(e=typeof document<"u"?document:null){if(!e)return null;let t=e.querySelector?.('[data-e2e-locator="submission-result"]');if(t){let n=t.textContent?.trim();if(n&&Be.test(n))return Ve(e,n)}let i=e.querySelectorAll?.("div, span, h4, p");if(i){for(let n of i)if(n.children.length===0){let r=n.textContent?.trim();if(r&&Be.test(r)&&!n.closest?.("button, nav, a, header"))return Ve(e,r)}}return null}function Ve(e,t){let{verdict:i,verdictLabel:n}=ve(t),r=null,s=null,a=null,o=e.querySelectorAll?.("div, span, p")||[];for(let c of o)if(c.children.length===0){let l=c.textContent?.trim()||"";if(!r){let d=/(\d+(?:\.\d+)?\s*(?:ms|s))\b/i.exec(l);d&&/runtime/i.test(c.parentElement?.textContent||"")&&(r=d[1])}if(s==null){let d=/(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(l);d&&!/memory/i.test(c.parentElement?.textContent||"")&&(s=Math.round(Number(d[1])*10)/10)}if(a==null){let d=/(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(l);d&&/memory/i.test(c.parentElement?.textContent||"")&&(a=Math.round(Number(d[1])*10)/10)}}return{verdict:i,verdictLabel:n,runtime:r,runtimePercentile:s,memoryPercentile:a}}function Ft(e){if(!e||typeof e.getAttribute!="function")return!1;if(e.getAttribute("data-e2e-locator")==="console-submit-button"||e.getAttribute("data-cy")==="submit-code-btn")return!0;let t=e.textContent?.trim()||"";return/^\s*Submit\s*$/i.test(t)&&!/Run/i.test(t)}function It(e){if(!e||typeof e.getAttribute!="function")return!1;if(e.getAttribute("data-e2e-locator")==="console-run-button"||e.getAttribute("data-cy")==="run-code-btn")return!0;let t=e.textContent?.trim()||"";return/^\s*Run(\s+Code)?\s*$/i.test(t)}function Ne({onEvent:e,fetchDifficulty:t,isHandled:i,markHandled:n}){if(typeof document>"u")return()=>{};let r=null,s=null,a=async()=>{if(!r||r.handled)return;let l=Date.now();if(l<r.armedAt)return;let d=Dt(document);if(!d)return;let p=`dom-${r.time}`;if(i(p)||i(r.time)){r.handled=!0;return}r.handled=!0,n(p),n(r.time),console.debug("[LeetCode Effects] DOM fallback triggered for submission",p,d.verdict);let f=Z(location.pathname);if(!f){console.debug("[LeetCode Effects] DOM fallback skipped: could not determine slug");return}let m=await t(f),h={submissionId:p,slug:f,difficulty:m,verdict:d.verdict,verdictLabel:d.verdictLabel,runtime:d.runtime,runtimePercentile:d.runtimePercentile,memoryPercentile:d.memoryPercentile,isDaily:be(location.search),isContest:xe(location.pathname),timestamp:l};e(h)},o=l=>{let d=l.target?.closest?.('button, [role="button"]');if(d){if(It(d)){console.debug("[LeetCode Effects] Run button clicked; ignoring");return}if(Ft(d)){console.debug("[LeetCode Effects] Submit button clicked. Arming DOM fallback (3s timeout)"),r?.timer&&clearTimeout(r.timer);let p=Date.now();r={time:p,armedAt:p+3e3,handled:!1,timer:null},r.timer=setTimeout(()=>{r&&!r.handled&&(console.debug("[LeetCode Effects] 3s elapsed without network event. Checking DOM fallback"),a())},3050)}}};document.addEventListener("click",o,!0),s=new MutationObserver(()=>{r&&!r.handled&&Date.now()>=r.armedAt&&a()});let c=document.body||document.documentElement;return c&&s.observe(c,{childList:!0,subtree:!0,characterData:!0}),()=>{document.removeEventListener("click",o,!0),r?.timer&&clearTimeout(r.timer),s&&s.disconnect()}}var ee=new Set,we=new Map,He=0;function qe(e){return!!(e!=null&&ee.has(String(e))||typeof e=="number"&&Math.abs(e-He)<2e3)}function We(e){if(e!=null&&ee.add(String(e)),He=Date.now(),ee.size>500){let t=ee.values().next().value;ee.delete(t)}}async function Ue(e){if(!e)return"Medium";if(we.has(e))return we.get(e);let t=null,i=new AbortController,n=setTimeout(()=>i.abort(),3e3);try{let r=typeof location<"u"&&(location.hostname==="localhost"||location.hostname==="127.0.0.1")?`${location.origin}/graphql`:"https://leetcode.com/graphql",s=await fetch(r,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({query:"query q($titleSlug: String!){ question(titleSlug:$titleSlug){ difficulty title } }",variables:{titleSlug:e}}),signal:i.signal});clearTimeout(n),s.ok&&(t=(await s.json())?.data?.question?.difficulty||null)}catch{clearTimeout(n),console.debug("[LeetCode Effects] GraphQL difficulty fetch failed or timed out; trying DOM")}if(!t&&typeof document<"u"){let r=document.querySelector?.("[data-difficulty], .text-difficulty-easy, .text-difficulty-medium, .text-difficulty-hard");if(r){let s=r.getAttribute?.("data-difficulty")||r.textContent?.trim(),a=/^(Easy|Medium|Hard)$/i.exec(s||"");a&&(t=a[1][0].toUpperCase()+a[1].slice(1).toLowerCase())}if(!t){let s=[...document.querySelectorAll?.("div,span,p")||[]].find(a=>/^(Easy|Medium|Hard)$/.test(a.textContent?.trim()||"")&&a.children.length===0);s&&(t=s.textContent?.trim()||null)}}return t||="Medium",we.set(e,t),console.debug(`[LeetCode Effects] Difficulty for '${e}':`,t),t}function Ge(e){let t=Ne({onEvent:e,fetchDifficulty:Ue,isHandled:qe,markHandled:We}),i=async n=>{if(n.source!==window||typeof location<"u"&&n.origin!==location.origin)return;let r=n.data;if(!r||r.source!==De||r.type!=="submission-result")return;let s=String(r.id);if(Ie(s)){console.debug("[LeetCode Effects] Run code event ignored:",s);return}if(qe(s)){console.debug("[LeetCode Effects] Submission already handled; ignoring duplicate:",s);return}We(s),console.debug("[LeetCode Effects] Network submission event received:",s);let a=Z(typeof location<"u"?location.pathname:"");if(!a){console.debug("[LeetCode Effects] Could not extract slug for submission:",s);return}let o=await Ue(a),c=ze(s,r.data,{slug:a,difficulty:o,search:typeof location<"u"?location.search:"",pathname:typeof location<"u"?location.pathname:""});e(c)};return window.addEventListener("message",i),()=>{window.removeEventListener("message",i),t()}}var Ye=["cute-jp-girl","korean-idol","hindi-hype","kannada-hype","tamil-hype","hindi-calm-female","tsundere-jp-girl","energetic-jp-boy","grandma","sultry-male-deep","sultry-female-us"];var N={settingsVersion:2,effectsOn:!0,soundMuted:!1,voiceMuted:!0,volume:.8,reducedMotion:!1,durationScale:1,themeMode:"random",acceptedThemeId:"anime-studio",rejectedThemeId:"anime-studio",separateWinLossThemes:!1,verdictThemes:{},soundChoice:"theme",verdictSounds:{},voiceMode:"random",voiceIds:["british-female-natural"],voiceLayering:"both",voiceVolume:1,voiceLocalOnly:!1,personaTuning:{},voiceOverrides:{},customThemes:[],customPersonas:[],customSounds:[],hideProblemName:!1,screenShake:!0,safeMode:!1,calmAnimations:!1,hasSeenAccessibilityNotice:!1,hasSeenHowItWorks:!1,hasSeenVoiceMutedHint:!1,hasSeenWelcomePanel:!1},zt=e=>new Promise(t=>{if(typeof chrome>"u"||!chrome.storage?.local){t(void 0);return}chrome.storage.local.get(e,i=>t(i?i[e]:void 0))}),Xe=(e,t)=>new Promise(i=>{if(typeof chrome>"u"||!chrome.storage?.local){i();return}chrome.storage.local.set({[e]:t},i)});function Ke(e){if(!e||typeof e!="object")return{...N};let t={...N,...e},i=!e||Object.keys(e).length===0,r=!(e.muted!==void 0||e.voiceEnabled!==void 0||e.enabled!==void 0)&&typeof e.settingsVersion=="number"&&e.settingsVersion>=2&&e.soundMuted!==void 0&&e.voiceMuted!==void 0;if(i?(t.effectsOn=N.effectsOn,t.soundMuted=N.soundMuted,t.voiceMuted=N.voiceMuted):r?(t.effectsOn=e.effectsOn!==void 0?!!e.effectsOn:N.effectsOn,t.soundMuted=e.soundMuted!==void 0?!!e.soundMuted:N.soundMuted,t.voiceMuted=!!e.voiceMuted):(e.effectsOn!==void 0?t.effectsOn=!!e.effectsOn:e.enabled!==void 0?t.effectsOn=!!e.enabled:t.effectsOn=!0,e.muted===!0?(t.soundMuted=!0,t.voiceMuted=!0):(t.soundMuted=e.soundMuted!==void 0?!!e.soundMuted:!1,e.voiceEnabled===!1?t.voiceMuted=!0:e.voiceEnabled===!0?t.voiceMuted=!1:e.voiceMuted!==void 0?t.voiceMuted=!!e.voiceMuted:t.voiceMuted=!1)),delete t.muted,delete t.voiceEnabled,delete t.enabled,t.settingsVersion=2,e.calmAnimations!==void 0){let a=!!e.calmAnimations;t.calmAnimations=a,t.safeMode=a,t.reducedMotion=a,t.screenShake=!a}else if(e.safeMode!==void 0||e.reducedMotion!==void 0||e.screenShake!==void 0){let a=!!(e.safeMode||e.reducedMotion||e.screenShake===!1);t.calmAnimations=a,t.safeMode=a,t.reducedMotion=a,t.screenShake=!a}else t.calmAnimations=!1,t.safeMode=!1,t.reducedMotion=!1,t.screenShake=!0;e.separateWinLossThemes!==void 0?t.separateWinLossThemes=!!e.separateWinLossThemes:t.separateWinLossThemes=!!(e.acceptedThemeId&&e.rejectedThemeId&&e.acceptedThemeId!==e.rejectedThemeId),t.soundChoice||(t.soundChoice="theme");let s=new Set(Ye);if(Array.isArray(t.voiceIds)?t.voiceIds=t.voiceIds.filter(a=>!s.has(a)):t.voiceIds=[],e.voiceMode==="fixed"&&t.voiceIds.length>1?(t.voiceIds=[t.voiceIds[0]],t.voiceMode="random"):t.voiceIds.length===0&&(t.voiceIds=[...N.voiceIds],t.voiceMode="random"),t.voiceOverrides&&typeof t.voiceOverrides=="object"){let a={...t.voiceOverrides},o=!1;for(let[c,l]of Object.entries(a))s.has(l)&&(a[c]=null,o=!0);o&&(t.voiceOverrides=a)}if(t.personaTuning&&typeof t.personaTuning=="object"){let a={...t.personaTuning},o=!1;for(let c of Ye)c in a&&(delete a[c],o=!0);o&&(t.personaTuning=a)}return t.testerPersona&&s.has(t.testerPersona)&&(t.testerPersona="__active__"),(!t.themeMode||t.themeMode!=="random"&&t.themeMode!=="fixed")&&(t.themeMode="random"),t}async function Te(){let e=await zt("settings");return Ke(e)}async function Qe(e){let i={...await Te(),...e};"calmAnimations"in e&&(i.safeMode=!!e.calmAnimations,i.reducedMotion=!!e.calmAnimations,i.screenShake=!e.calmAnimations);let n=Ke(i);return await Xe("settings",n),n}async function Je(e){await Xe("lastWin",e)}var Ze=new Set(["impact","brush","serif","mono","clean"]),et=["builtin:","assets/","idb:","data:image/"],tt=["builtin:","assets/","idb:","data:audio/"],Se=new Set(["rocket","thunderstorm","tornado","volcanic-eruption","earthquake","tsunami","blizzard","meteor-shower","sandstorm","aurora-night","lunar-landing","orbital-sunrise","ocean-sunset","mountain-sunrise","hyperspace-jump","deep-sea","neon-coast-sunset","palm-street-night","getaway-drive","beachfront-cruise","skyline-searchlights","none"]),Bt=2*1024*1024,Vt=5*1024*1024,Nt=8*1024*1024;function V(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function te(e){if(typeof e!="string"||!e.trim()||e.length>60)return!1;let t=e.trim().toLowerCase();return t.includes("<")||t.includes(">")||t.includes("url")||t.includes("javascript")||t.includes("expression")||t.includes("(")&&!/^(rgb|rgba|hsl|hsla)\(/.test(t)?!1:typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("color",e):/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)||/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)?!0:new Set(["transparent","currentcolor","black","white","red","green","blue","yellow","orange","purple","gray","grey","cyan","magenta","silver","maroon","navy","teal","olive","lime","aqua","fuchsia","gold","indigo","pink","violet","crimson","coral","khaki","plum","salmon","tan","turquoise","lavender","beige","azure","ivory","wheat"]).has(t)}function nt(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let i=e.slice(t+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function ke(e){if(typeof e!="string")return!0;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("file:")||t.startsWith("javascript:")||t.startsWith("blob:")}function it(e,t,i){if(e==null)return;if(typeof e=="string"){!Se.has(e)&&!/^[a-z0-9-]{2,40}$/.test(e)&&i.push(`${t} must be a known scene engine or valid identifier`);return}if(typeof e!="object"||Array.isArray(e)){i.push(`${t} must be a string or object`);return}let n=e.engine||e.id;n!==void 0&&(typeof n!="string"||!Se.has(n)&&!/^[a-z0-9-]{2,40}$/.test(n))&&i.push(`${t}.engine must be one of: ${[...Se].join(", ")}`),e.intensity!==void 0&&(typeof e.intensity!="number"||e.intensity<0||e.intensity>1)&&i.push(`${t}.intensity must be a number between 0 and 1`);let r=(s,a)=>{if(!(!s||typeof s!="object"))for(let[o,c]of Object.entries(s))typeof c=="string"?(V(c)&&i.push(`${a}.${o} must not contain HTML markup or tags`),ke(c)&&i.push(`${a}.${o} contains disallowed URL scheme`)):typeof c=="object"&&c!==null&&r(c,`${a}.${o}`)};r(e,t)}function qt(e,t,i){if(e!=null){if(typeof e!="object"||Array.isArray(e)){i.push(`${t} must be an object`);return}e.particles!==void 0&&(typeof e.particles!="string"||V(e.particles))&&i.push(`${t}.particles must be a string without HTML markup`),e.density!==void 0&&(typeof e.density!="number"||e.density<0||e.density>5)&&i.push(`${t}.density must be a number between 0 and 5`)}}function Me(e){let t=[];if(!e||typeof e!="object"||Array.isArray(e))return{ok:!1,errors:["Theme is not an object"]};if(e.schema!==1&&e.schema!==1.1&&e.schema!=="1.1"&&t.push("schema must be 1 or 1.1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>40?t.push("name must not exceed 40 characters"):V(e.name)&&t.push("name must not contain HTML markup or tags"),e.description!==void 0&&(typeof e.description!="string"||!e.description.trim()?t.push("description must be a non-empty string"):e.description.length>200?t.push("description must not exceed 200 characters"):V(e.description)&&t.push("description must not contain HTML markup or tags")),e.author!==void 0&&(typeof e.author!="string"||!e.author.trim()?t.push("author must be a non-empty string"):e.author.length>40?t.push("author must not exceed 40 characters"):V(e.author)&&t.push("author must not contain HTML markup or tags")),e.version!==void 0&&(typeof e.version!="string"||e.version.length>20)&&t.push("version must be a string up to 20 characters"),e.tags!==void 0)if(!Array.isArray(e.tags)||e.tags.some(n=>typeof n!="string"))t.push("tags must be an array of strings");else if(e.tags.length>20)t.push("tags must not contain more than 20 items");else for(let n of e.tags)!n.trim()||n.length>30?t.push("each tag must be 1 to 30 characters"):V(n)&&t.push("tags must not contain HTML markup or tags");e.scene!==void 0&&it(e.scene,"scene",t);let i=0;for(let n of["accepted","rejected"]){let r=e[n];if(!r||typeof r!="object"||Array.isArray(r)){t.push(`${n} section is missing or invalid`);continue}if(r.scene!==void 0&&it(r.scene,`${n}.scene`,t),r.motion!==void 0&&qt(r.motion,`${n}.motion`,t),!r.strip||typeof r.strip!="object"||Array.isArray(r.strip)){t.push(`${n}.strip is required`);continue}if(!r.strip.text||typeof r.strip.text!="object"||Array.isArray(r.strip.text))t.push(`${n}.strip.text is required`);else{let s=r.strip.text;typeof s.main!="string"||!s.main.trim()?t.push(`${n}.strip.text.main is required`):s.main.length>60?t.push(`${n}.strip.text.main must not exceed 60 characters`):V(s.main)&&t.push(`${n}.strip.text.main must not contain HTML markup or tags`),s.sub!==void 0&&(typeof s.sub!="string"?t.push(`${n}.strip.text.sub must be a string`):s.sub.length>100?t.push(`${n}.strip.text.sub must not exceed 100 characters`):V(s.sub)&&t.push(`${n}.strip.text.sub must not contain HTML markup or tags`)),s.subFallback!==void 0&&(typeof s.subFallback!="string"?t.push(`${n}.strip.text.subFallback must be a string`):s.subFallback.length>60?t.push(`${n}.strip.text.subFallback must not exceed 60 characters`):V(s.subFallback)&&t.push(`${n}.strip.text.subFallback must not contain HTML markup or tags`)),s.font!==void 0&&!Ze.has(s.font)&&t.push(`${n}.strip.text.font must be one of: ${[...Ze].join(", ")}`),s.color!==void 0&&!te(s.color)&&t.push(`${n}.strip.text.color must be a valid, safe CSS color`)}if(r.strip.background!==void 0){let s=r.strip.background;if(!s||typeof s!="object"||Array.isArray(s))t.push(`${n}.strip.background must be an object`);else if(s.type==="gradient")if(s.angle!==void 0&&(typeof s.angle!="number"||s.angle<0||s.angle>360)&&t.push(`${n}.strip.background.angle must be between 0 and 360`),!Array.isArray(s.stops)||s.stops.length<2||s.stops.length>6)t.push(`${n}.strip.background.stops must be an array of 2 to 6 colors`);else for(let a of s.stops)te(a)||t.push(`${n}.strip.background stop '${a}' is not a valid CSS color`);else s.type==="solid"||s.value?(!s.value||!te(s.value))&&t.push(`${n}.strip.background.value must be a valid CSS color`):t.push(`${n}.strip.background.type must be 'solid' or 'gradient'`)}if(r.strip.accentColor!==void 0&&!te(r.strip.accentColor)&&t.push(`${n}.strip.accentColor must be a valid, safe CSS color`),r.strip.image!==void 0&&r.strip.image!==null){let s=r.strip.image;if(!s||typeof s!="object"||Array.isArray(s))t.push(`${n}.strip.image must be an object or null`);else if(s.position!==void 0&&s.position!=="left"&&s.position!=="right"&&t.push(`${n}.strip.image.position must be 'left' or 'right'`),typeof s.src!="string"||!s.src.trim())t.push(`${n}.strip.image.src is required`);else if(ke(s.src))t.push(`${n}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!et.some(a=>s.src.startsWith(a)))t.push(`${n}.strip.image.src prefix must be one of: ${et.join(", ")}`);else if(s.src.startsWith("data:image/")){let a=nt(s.src);if(i+=a,a>Bt&&t.push(`${n}.strip.image exceeds 2 MB limit (${Math.round(a/1024)} KB)`),s.src.startsWith("data:image/svg+xml"))try{let o=s.src.indexOf(","),c=atob(s.src.slice(o+1));/<script|onload|onerror|onclick|javascript:/i.test(c)&&t.push(`${n}.strip.image SVG contains executable scripts or event handlers`)}catch{t.push(`${n}.strip.image invalid base64 SVG data`)}}}if(r.overlay!==void 0&&(!r.overlay||typeof r.overlay!="object"||Array.isArray(r.overlay)?t.push(`${n}.overlay must be an object`):r.overlay.tint!==void 0&&!te(r.overlay.tint)&&t.push(`${n}.overlay.tint must be a valid CSS color`)),r.sound!==void 0){if(!r.sound||typeof r.sound!="object"||Array.isArray(r.sound))t.push(`${n}.sound must be an object`);else if(r.sound.volume!==void 0&&(typeof r.sound.volume!="number"||r.sound.volume<0||r.sound.volume>1)&&t.push(`${n}.sound.volume must be between 0 and 1`),r.sound.sources!==void 0)if(!Array.isArray(r.sound.sources))t.push(`${n}.sound.sources must be an array`);else if(r.sound.sources.length>10)t.push(`${n}.sound.sources cannot exceed 10 items`);else for(let s of r.sound.sources){let a=typeof s=="string"?s:s?.src;if(typeof a!="string"||!a.trim()){t.push(`${n}.sound.sources item requires a non-empty 'src'`);continue}if(a.startsWith("tts:"))t.push(`${n}.sound.sources cannot use 'tts:' source; theme sounds must not contain speech`);else if(ke(a))t.push(`${n}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!tt.some(o=>a.startsWith(o)))t.push(`${n}.sound.sources item prefix must be one of: ${tt.join(", ")}`);else if(a.startsWith("data:audio/")){let o=nt(a);i+=o,o>Vt&&t.push(`${n}.sound.sources audio exceeds 5 MB limit (${Math.round(o/1024)} KB)`)}s&&typeof s=="object"?(s.start!==void 0&&(typeof s.start!="number"||s.start<0)&&t.push(`${n}.sound.sources start must be a non-negative number`),s.end!==void 0&&(typeof s.end!="number"||s.start!==void 0&&s.end<=s.start)&&t.push(`${n}.sound.sources end must be greater than start`),s.volume!==void 0&&(typeof s.volume!="number"||s.volume<0||s.volume>1)&&t.push(`${n}.sound.sources volume must be between 0 and 1`)):typeof s!="string"&&t.push(`${n}.sound.sources items must be strings or source objects`)}}}return i>Nt&&t.push(`Total embedded media (${Math.round(i/(1024*1024))} MB) exceeds 8 MB cap`),{ok:t.length===0,errors:t}}var ae=null;async function Wt(){if(ae)return ae;let e=await(await fetch(chrome.runtime.getURL("themes/index.json"))).json();return ae=(await Promise.all(e.themes.map(async i=>(await fetch(chrome.runtime.getURL(`themes/presets/${i}.json`))).json()))).filter(i=>Me(i).ok),ae}async function rt(e={}){let t=await Wt(),i=(e.customThemes||[]).filter(n=>Me(n).ok);return[...t,...i]}var Ut=["accepted","accepted_first_try","accepted_hard","combo_5","combo_10","combo_20","level_up","rank_up","rejected","rejected_time_limit","rejected_memory_limit","rejected_runtime_error","rejected_compile_error","rejected_wrong_answer","rejected_output_limit","mercy"],Ht=["builtin:","assets/","idb:","data:audio/"];function oe(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function Gt(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let i=e.slice(t+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function Yt(e){if(typeof e!="string"||!e.trim())return!1;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("javascript:")||t.startsWith("file:")||t.startsWith("blob:")?!1:Ht.some(i=>t.startsWith(i))}function Ae(e){let t=[];if(!e||typeof e!="object")return{ok:!1,errors:["Persona is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>60?t.push("name cannot exceed 60 characters"):oe(e.name)&&t.push("name cannot contain HTML markup"),e.description&&oe(e.description)&&t.push("description cannot contain HTML markup"),e.direction&&oe(e.direction)&&t.push("direction cannot contain HTML markup"),typeof e.featured<"u"&&typeof e.featured!="boolean"&&t.push("featured must be a boolean"),(!e.tts||typeof e.tts.lang!="string"||!e.tts.lang.trim())&&t.push("tts.lang is required"),!e.lines||typeof e.lines!="object")t.push("lines is required");else{for(let n of["accepted","rejected"])(!Array.isArray(e.lines[n])||!e.lines[n].length)&&t.push(`lines.${n} needs at least one line`);let i=0;for(let[n,r]of Object.entries(e.lines)){if(!Ut.includes(n)){t.push(`unknown category: ${n}`);continue}if(!Array.isArray(r)){t.push(`lines.${n} must be an array`);continue}for(let s=0;s<r.length;s++){let a=r[s];if(!a||typeof a.text!="string"&&typeof a.src!="string"){t.push(`lines.${n}[${s}]: each line needs text or src`);continue}if(typeof a.text=="string"&&(a.text.length>120&&t.push(`lines.${n}[${s}]: text exceeds 120 characters`),oe(a.text)&&t.push(`lines.${n}[${s}]: text contains HTML markup`)),typeof a.src=="string"){if(!Yt(a.src))t.push(`lines.${n}[${s}]: src format not allowed (remote URLs prohibited)`);else if(a.src.startsWith("data:audio/")){let o=Gt(a.src);o>3145728&&t.push(`lines.${n}[${s}]: embedded audio exceeds 3 MB limit`),i+=o}}}}i>8388608&&t.push(`Total embedded audio (${(i/1024/1024).toFixed(1)} MB) exceeds 8 MB cap`)}return{ok:t.length===0,errors:t}}var ce=null;async function st(e={}){if(!ce)try{let n=a=>typeof chrome<"u"&&chrome.runtime?.getURL?chrome.runtime.getURL(a):a,r=await(await fetch(n("voices/index.json"))).json();ce=(await Promise.all(r.personas.map(async a=>(await fetch(n(`voices/personas/${a}.json`))).json()))).filter(a=>Ae(a).ok)}catch(n){console.warn("[LeetCode Effects] Failed to load shipped personas:",n),ce=[]}let t=Array.isArray(e?.customPersonas)?e.customPersonas.filter(n=>Ae(n).ok):[];return[...ce.filter(n=>!t.some(r=>r.id===n.id)),...t]}var q={impact:"Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",brush:"'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",serif:"Georgia, 'Times New Roman', 'Noto Serif JP', serif",mono:"'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",clean:"system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif"};function F(e,t="#ffffff"){return typeof e!="string"||e.length>80?t:typeof CSS>"u"||CSS.supports("color",e)?e:t}function at(e){if(!e)return"#222222";if(e.type==="gradient"){let t=(Array.isArray(e.stops)?e.stops:[]).slice(0,6).map(n=>F(n,"#444444"));for(;t.length<2;)t.push(t[0]||"#444444");return`linear-gradient(${Number.isFinite(e.angle)?e.angle:90}deg, ${t.join(", ")})`}return F(e.value,"#222222")}var Xt=(e,t=60)=>String(e).slice(0,t);function H(e,t){return Xt(String(e).replace(/\{(\w+)\}/g,(i,n)=>t[n]==null?"\u2014":String(t[n])))}function Kt(e){switch(String(e||"").toLowerCase()){case"easy":return{color:"#00b8a3",bg:"rgba(0, 184, 163, 0.16)",border:"#00b8a3"};case"hard":return{color:"#ff375f",bg:"rgba(255, 55, 95, 0.16)",border:"#ff375f"};case"medium":default:return{color:"#ffc01e",bg:"rgba(255, 192, 30, 0.16)",border:"#ffc01e"}}}function Qt(e){let t=String(e||"").length;return t<=8?64:t<=14?52:t<=22?40:32}function Jt(e){let t=String(e||"").trim();if(!t)return{lines:["LeetCode Problem"],fontSize:40,lineHeight:48};if(t.length<=26)return{lines:[t],fontSize:40,lineHeight:48};let i=t.split(/\s+/);if(i.length>1){let o=Math.ceil(t.length/2),c="",l="";for(let f of i)!c||(c+" "+f).length<=o+4?c=c?`${c} ${f}`:f:l=l?`${l} ${f}`:f;let d=t.length>55?26:t.length>40?30:34,p=d+8;return{lines:[c,l].filter(Boolean),fontSize:d,lineHeight:p}}let n=Math.ceil(t.length/2),r=t.slice(0,n),s=t.slice(n,t.length>55?n+28:t.length),a=t.length>50?26:32;return{lines:[r,s+(t.length>55?"\u2026":"")],fontSize:a,lineHeight:a+8}}function ot(e={}){let t=e.width||1200,i=e.height||630,n=e.view||{},r=e.settings||{},s=e.theme||{},a=s.accepted?.strip||s.strip||{background:{type:"solid",value:"#14141a"},accentColor:"#1f4bff",text:{font:"impact",color:"#ffffff",main:"ACCEPTED",sub:"{runtime} \xB7 Beats {runtimePercentile}%"}},o=!!r.hideProblemName,c=o?"LeetCode Problem":n.problem||"LeetCode Problem",l=Jt(c,780),d=n.difficulty||"Medium",p=Kt(d),f=a.text?.main||"ACCEPTED",m=H(f,n)||"ACCEPTED",h=a.text?.font||"impact",b=Qt(m),S=/\{runtimePercentile\}/.test(a.text?.sub||"")&&n.runtimePercentile==null?a.text?.subFallback||n.verdictLabel||"ACCEPTED":a.text?.sub||"ACCEPTED",M=H(S,n),L=n.runtime||"\u2014",T=n.runtimePercentile!=null?`Beats ${n.runtimePercentile}%`:"Runtime",x=n.memoryPercentile!=null?`Beats ${n.memoryPercentile}%`:"Optimal",A=[{label:"RUNTIME",value:L,sub:T},{label:"MEMORY",value:x,sub:"Percentile"}],j=60,v=515,P=82,g=50,w=495,D=A.map((z,X)=>({...z,x:j+X*(v+g),y:w,width:v,height:P}));return{width:t,height:i,themeId:s.id||"custom",header:{branding:"LEETCODE EFFECTS",problem:{raw:c,hidden:o,lines:l.lines,fontSize:l.fontSize,lineHeight:l.lineHeight,x:60,y:80,maxWidth:780},difficulty:{label:d.toUpperCase(),...p,x:1010,y:62,width:130,height:38}},strip:{cx:t/2,cy:280,width:1500,height:135,angleDeg:-10,background:a.background||{type:"solid",value:"#14141a"},accentColor:F(a.accentColor,"#1f4bff"),textColor:F(a.text?.color,"#ffffff"),fontKey:h,fontStack:q[h]||q.impact,mainText:m,mainFontSize:b,subText:M,subFontSize:19,image:a.image||null,watermarkText:m},stats:D,footer:{note:"VERIFIED VERDICT \xB7 NO PERSONAL DATA OR CODE"}}}function ct(e,t,i=null){if(!t){if(typeof document>"u")return null;t=document.createElement("canvas")}t.width=e.width,t.height=e.height;let n=t.getContext("2d");if(!n)return t;n.fillStyle="#0f1015",n.fillRect(0,0,e.width,e.height);let r=n.createLinearGradient(0,0,e.width,e.height);r.addColorStop(0,"#151722"),r.addColorStop(1,"#090a0e"),n.fillStyle=r,n.fillRect(0,0,e.width,e.height),n.fillStyle="rgba(255, 255, 255, 0.035)";for(let c=12;c<e.width;c+=24)for(let l=12;l<e.height;l+=24)n.beginPath(),n.arc(c,l,1.5,0,Math.PI*2),n.fill();n.font="800 12px system-ui, -apple-system, sans-serif",n.fillStyle="#6f8dff",n.textAlign="left",n.textBaseline="top",n.fillText("LEETCODE EFFECTS \xB7 VICTORY CARD",e.header.problem.x,40),n.font=`900 ${e.header.problem.fontSize}px ${q.clean}`,n.fillStyle="#ffffff";let s=e.header.problem.y;for(let c of e.header.problem.lines)n.fillText(c,e.header.problem.x,s),s+=e.header.problem.lineHeight;let a=e.header.difficulty;n.save(),n.fillStyle=a.bg,n.strokeStyle=a.border,n.lineWidth=2,n.beginPath(),n.roundRect?n.roundRect(a.x,a.y,a.width,a.height,6):n.rect(a.x,a.y,a.width,a.height),n.fill(),n.stroke(),n.font="800 14px monospace",n.fillStyle=a.color,n.textAlign="center",n.textBaseline="middle",n.fillText(a.label,a.x+a.width/2,a.y+a.height/2),n.restore(),n.save(),n.translate(e.strip.cx,e.strip.cy),n.rotate(e.strip.angleDeg*Math.PI/180),n.fillStyle="rgba(0, 0, 0, 0.55)",n.fillRect(-e.strip.width/2,-e.strip.height/2+18,e.strip.width,e.strip.height),n.fillStyle=e.strip.accentColor,n.globalAlpha=.45,n.fillRect(-e.strip.width/2,-e.strip.height/2-14,e.strip.width,3),n.fillRect(-e.strip.width/2,e.strip.height/2+11,e.strip.width,3),n.globalAlpha=1,n.fillRect(-e.strip.width/2,-e.strip.height/2-8,e.strip.width,8),n.fillRect(-e.strip.width/2,e.strip.height/2,e.strip.width,8);let o=e.strip.background;if(o&&o.type==="gradient"&&Array.isArray(o.stops)&&o.stops.length>=2){let l=((Number.isFinite(o.angle)?o.angle:90)-90)*Math.PI/180,d=e.strip.width/2,p=-Math.cos(l)*d,f=-Math.sin(l)*(e.strip.height/2),m=Math.cos(l)*d,h=Math.sin(l)*(e.strip.height/2),b=n.createLinearGradient(p,f,m,h);o.stops.forEach((S,M)=>b.addColorStop(M/(o.stops.length-1),F(S,"#333"))),n.fillStyle=b}else n.fillStyle=F(o?.value||"#14141a");n.fillRect(-e.strip.width/2,-e.strip.height/2,e.strip.width,e.strip.height),n.fillStyle="rgba(255, 255, 255, 0.08)";for(let c=-e.strip.width/2;c<e.strip.width/2;c+=18)for(let l=-e.strip.height/2;l<e.strip.height/2;l+=18)n.beginPath(),n.arc(c,l,1.2,0,Math.PI*2),n.fill();n.strokeStyle="rgba(255, 255, 255, 0.12)",n.lineWidth=1.5;for(let c=-6;c<=6;c++){let l=c*90;n.beginPath(),n.moveTo(l-40,-e.strip.height/2),n.lineTo(l+40,e.strip.height/2),n.stroke()}if(n.font=`italic 900 ${e.strip.mainFontSize*1.5}px ${e.strip.fontStack}`,n.fillStyle="rgba(255, 255, 255, 0.06)",n.textAlign="center",n.textBaseline="middle",n.fillText(e.strip.watermarkText,0,-4),i)try{let l=e.strip.image?.position==="left"?-380:260;n.drawImage(i,l,-120/2,120,120)}catch{}n.font=`italic 900 ${e.strip.mainFontSize}px ${e.strip.fontStack}`,n.fillStyle=e.strip.textColor,n.textAlign="center",n.textBaseline="middle",n.fillText(e.strip.mainText,0,-10),n.font=`700 ${e.strip.subFontSize}px ${q.mono}`,n.fillStyle=e.strip.accentColor,n.fillText(e.strip.subText,0,36),n.restore();for(let c of e.stats)n.save(),n.fillStyle="#181a24",n.strokeStyle="#282b3c",n.lineWidth=2,n.beginPath(),n.roundRect?n.roundRect(c.x,c.y,c.width,c.height,4):n.rect(c.x,c.y,c.width,c.height),n.fill(),n.stroke(),n.font="800 11px system-ui, sans-serif",n.fillStyle="#83879a",n.textAlign="left",n.textBaseline="top",n.fillText(c.label,c.x+14,c.y+12),n.font="900 22px monospace",n.fillStyle="#f1efe8",n.fillText(c.value,c.x+14,c.y+28),n.font="700 11px system-ui, sans-serif",n.fillStyle="#6f8dff",n.fillText(c.sub,c.x+14,c.y+56),n.restore();return n.font="600 11px system-ui, -apple-system, sans-serif",n.fillStyle="#55586b",n.textAlign="center",n.textBaseline="bottom",n.fillText(e.footer.note,e.width/2,612),t}function lt(e){return new Promise(t=>{if(!e||typeof e.toBlob!="function"){t(null);return}e.toBlob(i=>t(i),"image/png")})}function Le(e,t="leetcode-effects-win.png"){if(typeof window>"u"||!e)return;let i=document.body||document.documentElement;if(!i)return;function n(s,a){let o=document.createElement("a");o.href=s,o.download=t,o.style.display="none",i.appendChild(o),o.click(),setTimeout(()=>{o.remove(),a&&a()},1500)}if(typeof FileReader<"u")try{let s=new FileReader;s.onload=()=>{n(s.result)},s.onerror=()=>{let a=URL.createObjectURL(e);n(a,()=>URL.revokeObjectURL(a))},s.readAsDataURL(e);return}catch{}let r=URL.createObjectURL(e);n(r,()=>URL.revokeObjectURL(r))}async function dt(e,t="leetcode-effects-win.png"){if(typeof navigator<"u"&&navigator.clipboard?.write&&typeof ClipboardItem<"u")try{let i=new ClipboardItem({"image/png":e});return await navigator.clipboard.write([i]),{success:!0,method:"clipboard"}}catch(i){console.warn("[LeetCode Effects] Clipboard write failed, falling back to download:",i)}return Le(e,t),{success:!0,method:"download"}}var Zt="leetcode-effects",Ce="assets";function en(){return new Promise((e,t)=>{let i=indexedDB.open(Zt,1);i.onupgradeneeded=()=>i.result.createObjectStore(Ce),i.onsuccess=()=>e(i.result),i.onerror=()=>t(i.error)})}var Ee=new Map;async function G(e){if(!e||typeof e!="string")return null;if(Ee.has(e))return Ee.get(e);let t=null;try{if(e.startsWith("data:image/")||e.startsWith("data:audio/"))t=e;else if(e.startsWith("idb:")){let i=await en(),n=await new Promise(r=>{let s=i.transaction(Ce).objectStore(Ce).get(e.slice(4));s.onsuccess=()=>r(s.result),s.onerror=()=>r(null)});n&&(t=URL.createObjectURL(n))}else e.startsWith("assets/")&&(t=chrome.runtime.getURL(e))}catch{return null}return t&&Ee.set(e,t),t}async function tn(e){if(!e||typeof Image>"u")return null;let t=await G(e);return t?new Promise(i=>{let n=new Image;n.crossOrigin="anonymous",n.onload=()=>i(n),n.onerror=()=>i(null),n.src=t}):null}async function ut(e={}){let{theme:t={},view:i={},settings:n={},container:r=document.body,onClose:s=()=>{}}=e,a={...n},o=await tn(t.accepted?.strip?.image?.src||t.strip?.image?.src),c=document.createElement("div");c.className="share-modal-overlay",c.style.cssText=`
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
  `;let p=document.createElement("div"),f=document.createElement("h3");f.textContent="Share Victory Card",f.style.cssText="margin:0;font-size:18px;font-weight:900;letter-spacing:.02em;text-transform:uppercase;";let m=document.createElement("p");m.textContent="1200x630 PNG \xB7 No usernames or personal code",m.style.cssText="margin:2px 0 0;font-size:11px;color:#8f92a3;",p.append(f,m);let h=document.createElement("button");h.type="button",h.textContent="\u2715",h.setAttribute("aria-label","Close dialog"),h.style.cssText=`
    background: none; border: none; color: #f1efe8; font-size: 20px;
    font-weight: bold; cursor: pointer; padding: 4px 8px; line-height: 1;
  `,d.append(p,h);let b=document.createElement("div");b.style.cssText="padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;";let S=document.createElement("label");S.style.cssText=`
    display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700;
    cursor: pointer; user-select: none;
  `;let M=document.createElement("input");M.type="checkbox",M.checked=!!a.hideProblemName;let L=document.createElement("span");L.textContent="Hide problem name (Privacy Mode)",S.append(M,L);let T=document.createElement("div");T.style.cssText=`
    background: #090a0f; border: 2px solid #282a36; border-radius: 4px;
    display: flex; justify-content: center; align-items: center; overflow: hidden;
    box-shadow: inset 0 2px 8px rgba(0,0,0,0.6);
  `;let x=document.createElement("img");x.alt="Share card preview",x.style.cssText="width: 100%; height: auto; display: block; border-radius: 2px;",T.appendChild(x);let A=document.createElement("div");A.style.cssText=`
    display: none; padding: 8px 12px; font-size: 12px; font-weight: 700;
    border-radius: 3px; text-align: center;
  `,b.append(S,T,A);let j=document.createElement("div");j.style.cssText=`
    display: flex; justify-content: flex-end; align-items: center; gap: 10px;
    padding: 12px 18px; border-top: 2px solid #282a36; background: #1c1d26;
  `;let v=document.createElement("button");v.type="button",v.textContent="Copy Image",v.style.cssText=`
    background: #1f4bff; color: #fff; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `;let P=document.createElement("button");P.type="button",P.textContent="Download PNG",P.style.cssText=`
    background: #2a2d3d; color: #f1efe8; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `,j.append(P,v),l.append(d,b,j),c.appendChild(l),r.appendChild(c);try{l.focus()}catch{}let g=null,w=null,z=`leetcode-${i.slug||"problem"}-win.png`;async function X(){let k=ot({theme:t,view:i,settings:a}),C=document.createElement("canvas");ct(k,C,o),g=await lt(C),g&&(w&&URL.revokeObjectURL(w),w=URL.createObjectURL(g),x.src=w)}await X();function W(k,C=!1){A.style.display="block",A.textContent=k,A.style.background=C?"#ff375f":"#00b8a3",A.style.color="#fff",setTimeout(()=>{A.style.display="none"},4e3)}M.addEventListener("change",async k=>{a.hideProblemName=k.target.checked;try{await Qe({hideProblemName:k.target.checked})}catch{}await X()}),v.addEventListener("click",async()=>{if(!g)return;v.disabled=!0;let k=await dt(g,z);v.disabled=!1,k.method==="clipboard"?W("Copied image to clipboard!"):W("Saved PNG to downloads (clipboard unavailable)")}),P.addEventListener("click",()=>{g&&(Le(g,z),W("Downloaded PNG!"))});function U(){window.removeEventListener("keydown",_,!0),w&&(URL.revokeObjectURL(w),w=null),c.remove(),s()}function _(k){k.key==="Escape"&&(k.preventDefault(),k.stopPropagation(),U())}return h.addEventListener("click",k=>{k.preventDefault(),k.stopPropagation(),U()}),c.addEventListener("click",k=>{k.target===c&&(k.preventDefault(),k.stopPropagation(),U())}),window.addEventListener("keydown",_,!0),{close:U}}var I=null,Pe=null;function ft(e,t,i){I&&(clearTimeout(Pe),I.remove(),I=null);let n=document.body||document.documentElement;if(!n)return;I=document.createElement("div"),I.id="leetcode-effects-share-host",I.style.cssText="position:fixed;bottom:24px;left:24px;z-index:2147483646;pointer-events:none;";let r=I.attachShadow({mode:"closed"}),s=document.createElement("style");s.textContent=`
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .share-pill {
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: #15161c;
      color: #f1efe8;
      border: 2px solid #f1efe8;
      border-radius: 999px;
      box-shadow: 3px 3px 0 #000;
      padding: 6px 14px;
      font: 800 13px system-ui, -apple-system, sans-serif;
      animation: popIn 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28) both;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .share-pill:hover {
      transform: translateY(-2px);
      box-shadow: 4px 4px 0 #000;
    }
    .pill-label {
      color: #f1efe8;
      font-size: 12px;
      letter-spacing: .02em;
    }
    .share-btn {
      background: #1f4bff;
      color: #ffffff;
      border: 1px solid #f1efe8;
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      transition: background 0.1s ease;
    }
    .share-btn:hover {
      background: #3861ff;
    }
    .dismiss-btn {
      background: none;
      border: none;
      color: #8f92a3;
      font-size: 14px;
      cursor: pointer;
      padding: 2px 4px;
      line-height: 1;
    }
    .dismiss-btn:hover {
      color: #ffffff;
    }
    @keyframes popIn {
      from { opacity: 0; transform: translateY(14px) scale(0.92); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  `;let a=document.createElement("div");a.className="share-pill",a.setAttribute("role","status");let o=document.createElement("span");o.className="pill-label",o.textContent="Solved!";let c=document.createElement("button");c.type="button",c.className="share-btn",c.textContent="Share Win";let l=document.createElement("button");l.type="button",l.className="dismiss-btn",l.textContent="\u2715",l.title="Dismiss",a.append(o,c,l),r.append(s,a),n.appendChild(I);function d(){clearTimeout(Pe),I&&(I.remove(),I=null)}l.addEventListener("click",d),c.addEventListener("click",()=>{d(),ut({theme:e,view:t,settings:i,container:document.body||document.documentElement,onClose:()=>{}})}),Pe=setTimeout(d,8e3)}function nn(){let e=new Map,t=0;return{recordSubmission(i,n){let r=i||"unknown",s=(e.get(r)||0)+1;return e.set(r,s),n==="accepted"?t=0:t+=1,{attempt:s,failuresInARow:t,isMercy:n!=="accepted"&&t>=5}},getAttemptCount(i){return e.get(i||"unknown")||0},getFailuresInARow(){return t},reset(){e.clear(),t=0}}}var pt=nn();var rn=["samantha","victoria","karen","moira","tessa","fiona","kyoko","nanami","ayumi","haruka","sayaka","amelie","anna","milena","lekha","ava","allison","serena","susan","veena","heera","kalpana","yuna","sun-hi","zira","hazel","eva","katja","hortense","julie","hedda","elsa","helena","cosimo","chitra","libby","sonia","maisie","kate","stephanie","mia","alice","google uk english female","google us english","google \u65E5\u672C\u8A9E","google fran\xE7ais","google espa\xF1ol","google deutsch","google \u0939\u093F\u0928\u094D\u0926\u0940","google \uD55C\uAD6D\uC758","#female"],sn=["daniel","alex","fred","otoya","ichiro","keita","sinji","thomas","tarik","yuri","rishi","tom","oliver","david","mark","george","richard","james","ravi","hemant","stefan","paul","valluvar","madhur","seung","google uk english male","#male"];function mt(e){let t=e.toLowerCase();return/\b(female|woman|girl)\b/.test(t)?!0:rn.some(i=>t.includes(i))}function an(e){let t=e.toLowerCase();return mt(e)?!1:/\b(male|man|boy)\b/.test(t)?!0:sn.some(i=>t.includes(i))}function le(e){return String(e||"").toLowerCase().replace(/_/g,"-")}function on(e){if(!e)return!1;let t=String(e.name||"").toLowerCase();return t.includes("natural")||t.includes("neural")||t.includes("online")||t.includes("premium")||t.includes("enhanced")}var cn=["sonia","libby","maisie","google uk english female","google english uk","serena","kate","samantha","allison","ava","stephanie","oliver"],ln=["espeak","festival","compact","desktop","klatt","mbrola"];function dn(e,t={}){if(!e||!e.lang)return-1;let i=le(t.lang||"en-GB"),n=i.split("-")[0],r=le(e.lang),s=r.split("-")[0],a=String(e.name||"").toLowerCase();if(s!==n)return-1;let o=0;r===i?o+=50:o+=20,i==="en-gb"&&(a.includes("uk")||a.includes("united kingdom")||a.includes("great britain")||a.includes("british")||r==="en-gb")&&(o+=25);for(let d of t.hints||[]){let p=String(d||"").toLowerCase().trim();p&&a.includes(p)&&(o+=15)}let c=mt(a),l=an(a);return t.gender==="female"?c?o+=10:l&&(o-=10):t.gender==="male"&&(l?o+=10:c&&(o-=10)),on(e)&&(o+=30),cn.some(d=>a.includes(d))&&(o+=15),ln.some(d=>a.includes(d))&&(o-=15),e.localService&&(o+=5),Math.max(1,o)}function ht(e,t={}){if(!Array.isArray(e)||!e.length)return null;let n=le(t.lang||"en-GB").split("-")[0],r=e.filter(o=>!o||!o.lang||t.localOnly&&o.localService===!1?!1:le(o.lang).split("-")[0]===n);if(!r.length)return null;let s=null,a=-1;for(let o of r){let c=dn(o,t);c>a&&(s=o,a=c)}return s}function gt(e,t=null,i=Math.random){if(!Array.isArray(e)||e.length===0)return null;if(e.length===1)return e[0];let n=c=>c&&typeof c=="object"?c.src:c,r=n(t),s=e.filter(c=>n(c)!==r),a=s.length>0?s:e,o=Math.floor(i()*a.length);return a[o]}var yt={"victory-rise":2.331,"victory-chime":1.892,fanfare:2.049,"power-up":4.164,"magic-sparkle":2.203,"applause-burst":7.754,"stadium-crowd-cheer":3.412,"fantasy-choir-chime":2.239,"coin-cascade":2.145,"pixel-jump":5.309,"retro-game-over":2.982,"level-up":2.979,"chiptune-arpeggio":3.715,"laser-blast":2.884,"sub-drop":1.613,glitch:5.508,"cyber-glitch":5.957,"cyber-synth-sweep":2.928,"hacker-data-burst":6.479,"katana-slash":2.452,"boss-ko":1.36,"ko-hit":2.624,"speed-whoosh":8.472,"samurai-blade-ring":1.988,thunder:2.698,"dramatic-sting":1.884,heartbeat:6.245,"haunted-creak-drone":2.716,"vinyl-warm-spin":2.777,"zen-gong":2.71,"combo-ping":3.392,"zen-bell-wind":3.277,"defeat-down":4.704,"defeat-buzz":3.319,"sad-trombone":4.742,"record-scratch":3.304,"airhorn-burst":3.544,"buzzer-deny":5.774,"weather-thunder":1.82,"weather-rain":6.592,"weather-wind-howl":4.847,"weather-sandstorm":1.905,"weather-blizzard":5.95,"weather-tornado":2.955,"monsoon-thunder-shower":3.436,"space-rocket-rumble":1.805,"space-thruster":1.561,"space-orbital-sunrise":2.924,"space-lunar-silence":4.111,"space-hyperspace":3.02,"space-warp-hum":4.251,"city-neon-sunset":1.728,"city-wet-asphalt":7.088,"city-getaway-rev":3.065,"city-beachfront-cruise":2.698,"city-skyline-searchlight":3.593,"ambience-aurora":2.126,"ambience-ocean-waves":8.27,"ambience-mountain-breeze":9.441,"ambience-deep-sea":2.958,"impact-earthquake":2.396,"impact-volcano":2.48,"impact-meteor":1.549,"impact-tsunami":2.707};var E=null,bt=!1,O=null,$=null,ne=new Set,Y=new Set,fe=new Set,xt=null;function _e(e){bt||(bt=!0,console.debug("[LeetCode Effects] sound blocked or failed:",e))}function vt(e){if(!O&&typeof e.createDynamicsCompressor=="function")try{if(O=e.createDynamicsCompressor(),O.threshold.setValueAtTime(-1,e.currentTime),O.knee.setValueAtTime(0,e.currentTime),O.ratio.setValueAtTime(20,e.currentTime),O.attack.setValueAtTime(.001,e.currentTime),O.release.setValueAtTime(.05,e.currentTime),typeof e.createWaveShaper=="function"){let t=e.createWaveShaper(),i=new Float32Array(65536),n=.89125;for(let r=0;r<65536;r++){let s=r/32768-1;i[r]=Math.max(-n,Math.min(n,s))}t.curve=i,O.connect(t),t.connect(e.destination)}else O.connect(e.destination)}catch{O=null}if(!$&&typeof e.createGain=="function")try{$=e.createGain(),$.gain.setValueAtTime(1,e.currentTime),O?$.connect(O):$.connect(e.destination)}catch{$=null}}function wt(){return!E&&typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)&&(E=new(window.AudioContext||window.webkitAudioContext)),E&&E.state==="suspended"&&E.resume().catch(e=>_e(e)),E&&vt(E),E}async function un(e=null){let t=e||wt();if(!t)return null;if(t.state==="suspended")try{await t.resume()}catch(i){_e(i)}return t}if(typeof window<"u"){let e=()=>{try{E&&E.state==="suspended"?E.resume().catch(()=>{}):!E&&(window.AudioContext||window.webkitAudioContext)&&(E=new(window.AudioContext||window.webkitAudioContext),vt(E))}catch{}window.removeEventListener("pointerdown",e),window.removeEventListener("keydown",e),window.removeEventListener("click",e)};window.addEventListener("pointerdown",e,{passive:!0}),window.addEventListener("keydown",e,{passive:!0}),window.addEventListener("click",e,{passive:!0})}function u(e,t,{f:i,t:n=0,d:r=.2,type:s="sine",g:a=.5,slideTo:o=null}){let c=e.createOscillator(),l=e.createGain();c.type=s,c.frequency.setValueAtTime(i,e.currentTime+n),o&&c.frequency.exponentialRampToValueAtTime(Math.max(1,o),e.currentTime+n+r),l.gain.setValueAtTime(1e-4,e.currentTime+n),l.gain.exponentialRampToValueAtTime(a,e.currentTime+n+.015),l.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+n+r),c.connect(l).connect(t),c.start(e.currentTime+n),c.stop(e.currentTime+n+r+.05)}function y(e,t,{t:i=0,d:n=.2,g:r=.4,filterFreq:s=null,filterType:a="lowpass"}){let o=e.createBuffer(1,Math.floor(e.sampleRate*n),e.sampleRate),c=o.getChannelData(0);for(let p=0;p<c.length;p++)c[p]=(Math.random()*2-1)*(1-p/c.length);let l=e.createBufferSource(),d=e.createGain();if(l.buffer=o,d.gain.setValueAtTime(1e-4,e.currentTime+i),d.gain.exponentialRampToValueAtTime(r,e.currentTime+i+.01),d.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+i+n),s){let p=e.createBiquadFilter();p.type=a,p.frequency.setValueAtTime(s,e.currentTime+i),l.connect(p).connect(d).connect(t)}else l.connect(d).connect(t);l.start(e.currentTime+i)}var Tt={"victory-rise":(e,t)=>[523,659,784,1047].forEach((i,n)=>u(e,t,{f:i,t:n*.09,d:.35,type:"square",g:.22})),"victory-chime":(e,t)=>[880,1320,1760].forEach((i,n)=>u(e,t,{f:i,t:n*.12,d:.7,type:"sine",g:.3})),"ko-hit":(e,t)=>{y(e,t,{d:.25,g:.6}),u(e,t,{f:140,d:.5,type:"sawtooth",g:.6,slideTo:40}),u(e,t,{f:880,t:.18,d:.5,type:"triangle",g:.3})},"level-up":(e,t)=>[392,523,659,784,1047,1319].forEach((i,n)=>u(e,t,{f:i,t:n*.07,d:.25,type:"triangle",g:.3})),"defeat-down":(e,t)=>[392,349,311,262].forEach((i,n)=>u(e,t,{f:i,t:n*.18,d:.4,type:"sawtooth",g:.22})),"defeat-buzz":(e,t)=>{u(e,t,{f:110,d:.5,type:"square",g:.3}),u(e,t,{f:104,d:.5,type:"square",g:.3})},glitch:(e,t)=>{for(let i=0;i<6;i++)y(e,t,{t:i*.05,d:.04,g:.25}),u(e,t,{f:200+Math.random()*1200,t:i*.05,d:.04,type:"square",g:.15})},fanfare:(e,t)=>{[{f:261.6,t:0,d:.18,type:"triangle",g:.3},{f:329.6,t:.09,d:.18,type:"triangle",g:.3},{f:392,t:.18,d:.18,type:"triangle",g:.3},{f:523.3,t:.28,d:.55,type:"sawtooth",g:.35},{f:659.3,t:.32,d:.5,type:"sawtooth",g:.25},{f:1046.5,t:.36,d:.7,type:"sine",g:.3}].forEach(n=>u(e,t,n))},"power-up":(e,t)=>{u(e,t,{f:220,slideTo:1320,t:0,d:.45,type:"sawtooth",g:.3}),u(e,t,{f:440,slideTo:1760,t:.05,d:.45,type:"sine",g:.25});for(let i=0;i<5;i++)u(e,t,{f:880+i*220,t:.15+i*.05,d:.1,type:"triangle",g:.2})},"katana-slash":(e,t)=>{y(e,t,{t:0,d:.18,g:.7,filterFreq:1800,filterType:"highpass"}),u(e,t,{f:2800,slideTo:600,t:.02,d:.16,type:"sawtooth",g:.45}),u(e,t,{f:1400,t:.08,d:.3,type:"sine",g:.25})},"coin-cascade":(e,t)=>{[{f1:987,f2:1318,t:0},{f1:1108,f2:1480,t:.1},{f1:1244,f2:1661,t:.2},{f1:1318,f2:2093,t:.3}].forEach(({f1:n,f2:r,t:s})=>{u(e,t,{f:n,t:s,d:.12,type:"sine",g:.25}),u(e,t,{f:r,t:s+.04,d:.25,type:"square",g:.2})})},"boss-ko":(e,t)=>{y(e,t,{t:0,d:.4,g:.75}),u(e,t,{f:110,slideTo:28,t:0,d:.7,type:"sawtooth",g:.7}),u(e,t,{f:60,slideTo:22,t:.05,d:1,type:"sine",g:.8}),u(e,t,{f:1760,slideTo:220,t:.12,d:.6,type:"triangle",g:.25})},"airhorn-burst":(e,t)=>{[0,.14,.28].forEach(n=>{u(e,t,{f:466.16,t:n,d:.11,type:"sawtooth",g:.35}),u(e,t,{f:587.33,t:n,d:.11,type:"square",g:.25}),u(e,t,{f:698.46,t:n,d:.11,type:"sawtooth",g:.25}),u(e,t,{f:932.33,t:n,d:.11,type:"sine",g:.2})})},"dramatic-sting":(e,t)=>{u(e,t,{f:130.81,t:0,d:.7,type:"sawtooth",g:.4}),u(e,t,{f:155.56,t:0,d:.7,type:"sawtooth",g:.4}),u(e,t,{f:185,t:0,d:.7,type:"sawtooth",g:.4}),u(e,t,{f:65.41,slideTo:30,t:0,d:.8,type:"sine",g:.6}),y(e,t,{t:0,d:.2,g:.3})},"sad-trombone":(e,t)=>{[{f:293.66,slideTo:277.18,t:0,d:.28},{f:277.18,slideTo:261.63,t:.32,d:.28},{f:261.63,slideTo:246.94,t:.64,d:.32},{f:246.94,slideTo:185,t:1,d:.65}].forEach(n=>u(e,t,{...n,type:"sawtooth",g:.28}))},"record-scratch":(e,t)=>{y(e,t,{t:0,d:.08,g:.6,filterFreq:1200,filterType:"bandpass"}),u(e,t,{f:900,slideTo:180,t:.02,d:.12,type:"sawtooth",g:.4}),y(e,t,{t:.12,d:.14,g:.7,filterFreq:700,filterType:"lowpass"}),u(e,t,{f:550,slideTo:90,t:.14,d:.15,type:"square",g:.35})},heartbeat:(e,t)=>{u(e,t,{f:120,slideTo:48,t:0,d:.18,type:"sine",g:.55}),u(e,t,{f:68,slideTo:38,t:0,d:.22,type:"triangle",g:.6}),u(e,t,{f:105,slideTo:42,t:.22,d:.18,type:"sine",g:.5}),u(e,t,{f:55,slideTo:32,t:.22,d:.22,type:"triangle",g:.55}),u(e,t,{f:120,slideTo:48,t:.7,d:.18,type:"sine",g:.55}),u(e,t,{f:68,slideTo:38,t:.7,d:.22,type:"triangle",g:.6}),u(e,t,{f:105,slideTo:42,t:.92,d:.18,type:"sine",g:.5}),u(e,t,{f:55,slideTo:32,t:.92,d:.22,type:"triangle",g:.55})},thunder:(e,t)=>{y(e,t,{t:0,d:.18,g:.85}),y(e,t,{t:.08,d:1.1,g:.6,filterFreq:320,filterType:"lowpass"}),u(e,t,{f:75,slideTo:25,t:.04,d:.9,type:"triangle",g:.5})},"laser-blast":(e,t)=>{u(e,t,{f:2400,slideTo:120,t:0,d:.22,type:"sawtooth",g:.4}),u(e,t,{f:1800,slideTo:90,t:.03,d:.2,type:"sine",g:.3})},"pixel-jump":(e,t)=>{u(e,t,{f:160,slideTo:640,t:0,d:.15,type:"square",g:.3})},"retro-game-over":(e,t)=>{[{f:523.25,t:0,d:.18},{f:392,t:.18,d:.18},{f:311.13,t:.36,d:.22},{f:261.63,t:.58,d:.45}].forEach(n=>u(e,t,{...n,type:"square",g:.25}))},"magic-sparkle":(e,t)=>{[1046.5,1318.5,1567.98,2093,2637].forEach((i,n)=>{u(e,t,{f:i,t:n*.07,d:.35,type:"sine",g:.25})})},"sub-drop":(e,t)=>{u(e,t,{f:130,slideTo:32,t:0,d:.85,type:"sine",g:.8})},"zen-gong":(e,t)=>{[185,370,555,925].forEach((i,n)=>{u(e,t,{f:i,t:0,d:1.4-n*.2,type:"sine",g:.35/(n+1)})}),y(e,t,{t:0,d:.08,g:.3,filterFreq:600,filterType:"lowpass"})},"speed-whoosh":(e,t)=>{y(e,t,{t:0,d:.28,g:.5,filterFreq:1400,filterType:"bandpass"}),u(e,t,{f:280,slideTo:720,t:0,d:.15,type:"sine",g:.2}),u(e,t,{f:720,slideTo:180,t:.15,d:.15,type:"sine",g:.15})},"buzzer-deny":(e,t)=>{u(e,t,{f:115,t:0,d:.38,type:"sawtooth",g:.35}),u(e,t,{f:122,t:0,d:.38,type:"sawtooth",g:.35})},"applause-burst":(e,t)=>{y(e,t,{t:0,d:.85,g:.45,filterFreq:2200,filterType:"bandpass"});for(let i=0;i<6;i++)u(e,t,{f:600+Math.random()*400,t:.1+i*.1,d:.08,type:"triangle",g:.15})},"combo-ping":(e,t)=>{u(e,t,{f:1760,slideTo:1700,t:0,d:.22,type:"sine",g:.35}),u(e,t,{f:3520,t:0,d:.08,type:"triangle",g:.15})},"cyber-glitch":(e,t)=>{for(let i=0;i<7;i++){let n=180+i*230%1600;u(e,t,{f:n,t:i*.04,d:.035,type:i%2===0?"square":"sawtooth",g:.2}),y(e,t,{t:i*.04,d:.03,g:.18})}},"weather-thunder":(e,t)=>{y(e,t,{t:0,d:.15,g:.8}),y(e,t,{t:.05,d:1.4,g:.65,filterFreq:260,filterType:"lowpass"}),u(e,t,{f:80,slideTo:22,t:.04,d:1.2,type:"triangle",g:.55}),u(e,t,{f:45,slideTo:18,t:.2,d:1.5,type:"sine",g:.6})},"weather-rain":(e,t)=>{y(e,t,{t:0,d:1.2,g:.35,filterFreq:2400,filterType:"bandpass"});for(let i=0;i<6;i++)y(e,t,{t:i*.15,d:.08,g:.2,filterFreq:3200,filterType:"highpass"})},"weather-wind-howl":(e,t)=>{y(e,t,{t:0,d:1.5,g:.4,filterFreq:600,filterType:"bandpass"}),u(e,t,{f:380,slideTo:520,t:.1,d:.8,type:"sine",g:.2}),u(e,t,{f:520,slideTo:340,t:.8,d:.7,type:"sine",g:.2})},"weather-sandstorm":(e,t)=>{y(e,t,{t:0,d:1.4,g:.5,filterFreq:1800,filterType:"highpass"}),y(e,t,{t:.1,d:1.2,g:.35,filterFreq:450,filterType:"lowpass"})},"weather-blizzard":(e,t)=>{y(e,t,{t:0,d:1.6,g:.45,filterFreq:1200,filterType:"bandpass"}),u(e,t,{f:620,slideTo:780,t:.15,d:.7,type:"triangle",g:.18}),u(e,t,{f:780,slideTo:550,t:.85,d:.65,type:"sine",g:.15})},"weather-tornado":(e,t)=>{u(e,t,{f:55,slideTo:35,t:0,d:1.8,type:"sawtooth",g:.5}),y(e,t,{t:0,d:1.8,g:.5,filterFreq:500,filterType:"lowpass"}),u(e,t,{f:440,slideTo:480,t:.4,d:.8,type:"sine",g:.15})},"space-rocket-rumble":(e,t)=>{y(e,t,{t:0,d:.3,g:.7,filterFreq:800,filterType:"bandpass"}),y(e,t,{t:.15,d:1.6,g:.75,filterFreq:220,filterType:"lowpass"}),u(e,t,{f:60,slideTo:32,t:.1,d:1.5,type:"sawtooth",g:.6}),u(e,t,{f:38,slideTo:24,t:.2,d:1.6,type:"sine",g:.7})},"space-thruster":(e,t)=>{y(e,t,{t:0,d:.4,g:.65,filterFreq:1500,filterType:"highpass"}),u(e,t,{f:320,slideTo:80,t:.02,d:.35,type:"sine",g:.3})},"space-orbital-sunrise":(e,t)=>{[261.6,329.6,392,523.3,659.3].forEach((i,n)=>{u(e,t,{f:i,t:n*.12,d:1.2,type:"sine",g:.22/(n*.2+1)})})},"space-lunar-silence":(e,t)=>{u(e,t,{f:55,t:0,d:1.5,type:"sine",g:.4}),u(e,t,{f:1200,t:.3,d:.12,type:"sine",g:.15})},"space-hyperspace":(e,t)=>{u(e,t,{f:110,slideTo:1760,t:0,d:.9,type:"sawtooth",g:.35}),y(e,t,{t:.3,d:.7,g:.5,filterFreq:2200,filterType:"bandpass"}),u(e,t,{f:88,slideTo:30,t:.85,d:.5,type:"sine",g:.6})},"space-warp-hum":(e,t)=>{u(e,t,{f:90,slideTo:120,t:0,d:.7,type:"triangle",g:.35}),u(e,t,{f:120,slideTo:85,t:.7,d:.7,type:"triangle",g:.35})},"city-neon-sunset":(e,t)=>{[220,277.2,329.6,415.3,554.4].forEach((i,n)=>{u(e,t,{f:i,t:n*.08,d:1.1,type:"sawtooth",g:.22})}),u(e,t,{f:110,t:.1,d:1.2,type:"sine",g:.4})},"city-wet-asphalt":(e,t)=>{y(e,t,{t:0,d:1.2,g:.35,filterFreq:1800,filterType:"bandpass"}),y(e,t,{t:.2,d:.5,g:.35,filterFreq:800,filterType:"lowpass"})},"city-getaway-rev":(e,t)=>{u(e,t,{f:65,slideTo:190,t:0,d:.6,type:"sawtooth",g:.5}),y(e,t,{t:.35,d:.4,g:.45,filterFreq:2800,filterType:"bandpass"}),u(e,t,{f:190,slideTo:280,t:.6,d:.5,type:"sawtooth",g:.45})},"city-beachfront-cruise":(e,t)=>{y(e,t,{t:0,d:1.4,g:.3,filterFreq:900,filterType:"lowpass"}),[392,493.9,587.3,784].forEach((i,n)=>{u(e,t,{f:i,t:.15+n*.1,d:.8,type:"sine",g:.2})})},"city-skyline-searchlight":(e,t)=>{for(let i=0;i<6;i++)y(e,t,{t:i*.18,d:.09,g:.35,filterFreq:300,filterType:"lowpass"});u(e,t,{f:140,slideTo:180,t:.1,d:1,type:"sine",g:.3})},"ambience-aurora":(e,t)=>{[440,554.4,659.3,880,1108.7].forEach((i,n)=>{u(e,t,{f:i,t:n*.1,d:1.3,type:"sine",g:.2})})},"ambience-ocean-waves":(e,t)=>{y(e,t,{t:0,d:1.6,g:.4,filterFreq:750,filterType:"lowpass"}),y(e,t,{t:.5,d:1.1,g:.25,filterFreq:2200,filterType:"bandpass"})},"ambience-mountain-breeze":(e,t)=>{y(e,t,{t:0,d:1.4,g:.3,filterFreq:1100,filterType:"bandpass"}),u(e,t,{f:1760,t:.3,d:.08,type:"sine",g:.12}),u(e,t,{f:2349,t:.42,d:.1,type:"sine",g:.1})},"ambience-deep-sea":(e,t)=>{u(e,t,{f:42,t:0,d:1.6,type:"sine",g:.6}),u(e,t,{f:880,t:.4,d:.3,type:"sine",g:.25})},"impact-earthquake":(e,t)=>{y(e,t,{t:0,d:1.5,g:.7,filterFreq:180,filterType:"lowpass"}),u(e,t,{f:55,slideTo:22,t:0,d:1.6,type:"sawtooth",g:.65})},"impact-volcano":(e,t)=>{y(e,t,{t:0,d:.4,g:.85,filterFreq:600,filterType:"lowpass"}),y(e,t,{t:.2,d:1.3,g:.65,filterFreq:250,filterType:"lowpass"}),u(e,t,{f:85,slideTo:26,t:.05,d:1.2,type:"sawtooth",g:.6})},"impact-meteor":(e,t)=>{u(e,t,{f:1800,slideTo:140,t:0,d:.35,type:"sawtooth",g:.4}),y(e,t,{t:.25,d:1.2,g:.8,filterFreq:400,filterType:"lowpass"}),u(e,t,{f:70,slideTo:24,t:.25,d:1.3,type:"sine",g:.7})},"impact-tsunami":(e,t)=>{y(e,t,{t:0,d:1.7,g:.6,filterFreq:500,filterType:"lowpass"}),u(e,t,{f:60,slideTo:35,t:.2,d:1.5,type:"triangle",g:.55})},"zen-bell-wind":(e,t)=>{[261.6,523.3,1046.5].forEach((i,n)=>{u(e,t,{f:i,t:0,d:1.5-n*.3,type:"sine",g:.3/(n+1)})}),y(e,t,{t:.2,d:1,g:.2,filterFreq:900,filterType:"bandpass"})},"hacker-data-burst":(e,t)=>{for(let i=0;i<8;i++)u(e,t,{f:800+i*240%1200,t:i*.04,d:.03,type:"square",g:.15}),y(e,t,{t:i*.04,d:.02,g:.2})},"chiptune-arpeggio":(e,t)=>{[261.6,329.6,392,523.3,659.3,784,1046.5].forEach((i,n)=>{u(e,t,{f:i,t:n*.05,d:.1,type:"square",g:.2})})},"stadium-crowd-cheer":(e,t)=>{y(e,t,{t:0,d:1.4,g:.5,filterFreq:1800,filterType:"bandpass"}),u(e,t,{f:440,t:.1,d:.35,type:"sawtooth",g:.25}),u(e,t,{f:554.4,t:.15,d:.35,type:"sawtooth",g:.25})},"haunted-creak-drone":(e,t)=>{u(e,t,{f:180,slideTo:340,t:0,d:.7,type:"sawtooth",g:.25}),u(e,t,{f:65,t:.2,d:1.3,type:"sine",g:.4})},"fantasy-choir-chime":(e,t)=>{[880,1320,1760].forEach((i,n)=>{u(e,t,{f:i,t:n*.08,d:.6,type:"sine",g:.2})}),[330,392,493.9,659.3].forEach(i=>{u(e,t,{f:i,t:.25,d:1.2,type:"triangle",g:.2})})},"cyber-synth-sweep":(e,t)=>{u(e,t,{f:120,slideTo:40,t:0,d:.5,type:"sawtooth",g:.45}),u(e,t,{f:480,slideTo:140,t:.05,d:.4,type:"square",g:.25})},"vinyl-warm-spin":(e,t)=>{for(let i=0;i<7;i++)y(e,t,{t:i*.12,d:.03,g:.25,filterFreq:1500,filterType:"highpass"});[392,493.9,587.3].forEach(i=>{u(e,t,{f:i,t:.1,d:.9,type:"sine",g:.25})})},"samurai-blade-ring":(e,t)=>{y(e,t,{t:0,d:.12,g:.6,filterFreq:2400,filterType:"highpass"}),u(e,t,{f:2637,t:.02,d:1.2,type:"sine",g:.35}),u(e,t,{f:5274,t:.02,d:.6,type:"sine",g:.15})},"monsoon-thunder-shower":(e,t)=>{y(e,t,{t:0,d:1.5,g:.45,filterFreq:2e3,filterType:"bandpass"}),y(e,t,{t:.4,d:1.1,g:.4,filterFreq:240,filterType:"lowpass"}),u(e,t,{f:55,slideTo:25,t:.4,d:.9,type:"sine",g:.4})}},fi=Object.keys(Tt),St=[{id:"victory-rise",label:"Victory Rise",category:"Victory"},{id:"victory-chime",label:"Victory Chime",category:"Victory"},{id:"fanfare",label:"Victory Fanfare",category:"Victory"},{id:"power-up",label:"Power Up",category:"Victory"},{id:"magic-sparkle",label:"Magic Sparkle",category:"Victory"},{id:"applause-burst",label:"Crowd Cheer",category:"Victory"},{id:"stadium-crowd-cheer",label:"Arena Swell",category:"Victory"},{id:"fantasy-choir-chime",label:"Mystic Chime",category:"Victory"},{id:"coin-cascade",label:"Coin Cascade",category:"Arcade"},{id:"pixel-jump",label:"8-Bit Jump",category:"Arcade"},{id:"retro-game-over",label:"8-Bit Game Over",category:"Arcade"},{id:"level-up",label:"Level Up",category:"Arcade"},{id:"chiptune-arpeggio",label:"Chiptune Run",category:"Arcade"},{id:"laser-blast",label:"Laser Blast",category:"Sci-Fi"},{id:"sub-drop",label:"Sub Bass Drop",category:"Sci-Fi"},{id:"glitch",label:"Digital Glitch",category:"Sci-Fi"},{id:"cyber-glitch",label:"Cyber Glitch Burst",category:"Sci-Fi"},{id:"cyber-synth-sweep",label:"Synth Sweep",category:"Sci-Fi"},{id:"hacker-data-burst",label:"Terminal Data",category:"Sci-Fi"},{id:"katana-slash",label:"Katana Slash",category:"Action"},{id:"boss-ko",label:"Boss K.O.",category:"Action"},{id:"ko-hit",label:"Impact Strike",category:"Action"},{id:"speed-whoosh",label:"Speed Whoosh",category:"Action"},{id:"samurai-blade-ring",label:"Blade Ring",category:"Action"},{id:"thunder",label:"Thunder Crash",category:"Dramatic"},{id:"dramatic-sting",label:"Dramatic Sting",category:"Dramatic"},{id:"heartbeat",label:"Heartbeat",category:"Dramatic"},{id:"haunted-creak-drone",label:"Crypt Creak",category:"Dramatic"},{id:"vinyl-warm-spin",label:"Vinyl Spin",category:"Dramatic"},{id:"zen-gong",label:"Zen Temple Gong",category:"Zen"},{id:"combo-ping",label:"Combo Ping",category:"Zen"},{id:"zen-bell-wind",label:"Singing Bowl",category:"Zen"},{id:"defeat-down",label:"Defeat Down",category:"Defeat"},{id:"defeat-buzz",label:"Defeat Buzz",category:"Defeat"},{id:"sad-trombone",label:"Sad Trombone",category:"Comedy"},{id:"record-scratch",label:"Record Scratch",category:"Comedy"},{id:"airhorn-burst",label:"Airhorn Staccato",category:"Comedy"},{id:"buzzer-deny",label:"Access Denied Buzzer",category:"Defeat"},{id:"weather-thunder",label:"Thunder Strike",category:"Weather"},{id:"weather-rain",label:"Rain Shower",category:"Weather"},{id:"weather-wind-howl",label:"Wind Gust",category:"Weather"},{id:"weather-sandstorm",label:"Desert Sandstorm",category:"Weather"},{id:"weather-blizzard",label:"Blizzard Howl",category:"Weather"},{id:"weather-tornado",label:"Tornado Vortex",category:"Weather"},{id:"monsoon-thunder-shower",label:"Monsoon Rain",category:"Weather"},{id:"space-rocket-rumble",label:"Rocket Launch",category:"Space"},{id:"space-thruster",label:"Thruster Burst",category:"Space"},{id:"space-orbital-sunrise",label:"Orbital Sunrise",category:"Space"},{id:"space-lunar-silence",label:"Lunar Horizon",category:"Space"},{id:"space-hyperspace",label:"Hyperspace Jump",category:"Space"},{id:"space-warp-hum",label:"Warp Core",category:"Space"},{id:"city-neon-sunset",label:"Neon Coast Sunset",category:"City"},{id:"city-wet-asphalt",label:"Palm Street Rain",category:"City"},{id:"city-getaway-rev",label:"Getaway Engine",category:"City"},{id:"city-beachfront-cruise",label:"Beachfront Breeze",category:"City"},{id:"city-skyline-searchlight",label:"Skyline Searchlights",category:"City"},{id:"ambience-aurora",label:"Aurora Shimmer",category:"Ambience"},{id:"ambience-ocean-waves",label:"Ocean Surf",category:"Ambience"},{id:"ambience-mountain-breeze",label:"Mountain Dawn",category:"Ambience"},{id:"ambience-deep-sea",label:"Abyssal Depth",category:"Ambience"},{id:"impact-earthquake",label:"Seismic Tremor",category:"Impacts"},{id:"impact-volcano",label:"Volcanic Blast",category:"Impacts"},{id:"impact-meteor",label:"Meteor Impact",category:"Impacts"},{id:"impact-tsunami",label:"Tsunami Surge",category:"Impacts"}],de=null,ue=null;function Re(){de&&(clearInterval(de),de=null)}function fn(e=10){if(!$||!E||E.state==="closed")return;let t=E.currentTime,i=Math.max(.05,Math.pow(10,-Math.abs(e)/20));try{$.gain.cancelScheduledValues(t),$.gain.setValueAtTime(Math.max(1e-4,$.gain.value),t),$.gain.linearRampToValueAtTime(i,t+.08)}catch{}}function pn(){if(!$||!E||E.state==="closed")return;let e=E.currentTime;try{$.gain.cancelScheduledValues(e),$.gain.setValueAtTime($.gain.value,e),$.gain.linearRampToValueAtTime(1,e+.15)}catch{}}function kt(e="rain",t={}){if(t.soundMuted||t.muted)return{stop:()=>{}};let i=wt();if(!i||!$)return{stop:()=>{}};let n=Math.min(1,Math.max(0,(t.volume??.8)*.7));if(n<=0)return{stop:()=>{}};let r=i.createGain(),s=i.currentTime;r.gain.setValueAtTime(1e-4,s),r.gain.linearRampToValueAtTime(n,s+.35),r.connect($);let a=[],o=String(e||"rain").toLowerCase();try{if(o.includes("rocket")||o.includes("space")||o.includes("launch")){let l=i.createOscillator(),d=i.createGain();l.type="sawtooth",l.frequency.setValueAtTime(45,s),d.gain.setValueAtTime(.35,s),l.connect(d).connect(r),l.start(s),a.push(l,d)}else if(o.includes("thunder")||o.includes("rain")||o.includes("blizzard")||o.includes("sandstorm")){let l=i.createBuffer(1,Math.floor(i.sampleRate*2),i.sampleRate),d=l.getChannelData(0);for(let m=0;m<d.length;m++)d[m]=(Math.random()*2-1)*.5;let p=i.createBufferSource();p.buffer=l,p.loop=!0;let f=i.createBiquadFilter();f.type=o.includes("sandstorm")?"bandpass":"lowpass",f.frequency.setValueAtTime(o.includes("blizzard")?950:650,s),p.connect(f).connect(r),p.start(s),a.push(p,f)}else if(o.includes("city")||o.includes("neon")||o.includes("getaway")||o.includes("drive")){let l=i.createOscillator(),d=i.createBiquadFilter();l.type="sawtooth",l.frequency.setValueAtTime(65,s),d.type="lowpass",d.frequency.setValueAtTime(220,s),l.connect(d).connect(r),l.start(s),a.push(l,d)}else{let l=i.createOscillator();l.type="sine",l.frequency.setValueAtTime(110,s),l.connect(r),l.start(s),a.push(l)}}catch{}let c={gainNode:r,stop:()=>{fe.delete(c);try{let l=i.currentTime;r.gain.cancelScheduledValues(l),r.gain.setValueAtTime(Math.max(1e-4,r.gain.value),l),r.gain.linearRampToValueAtTime(1e-4,l+.15),setTimeout(()=>{for(let d of a){try{d.stop?.()}catch{}try{d.disconnect()}catch{}}try{r.disconnect()}catch{}},180)}catch{}}};return fe.add(c),c}function mn(){for(let e of fe)try{e.stop()}catch{}fe.clear()}function Oe(){if(Re(),ue=null,mn(),E&&E.state!=="closed"){let e=E.currentTime;for(let t of ne)try{t.gain.cancelScheduledValues(e),t.gain.setValueAtTime(Math.max(1e-4,t.gain.value),e),t.gain.exponentialRampToValueAtTime(1e-4,e+.06),setTimeout(()=>{try{t.disconnect()}catch{}ne.delete(t)},80)}catch{ne.delete(t)}}for(let e of Y)try{e.pause(),e.currentTime=0}catch{}if(Y.clear(),typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}}async function Mt(e,t={}){if(!e||t.soundMuted||t.muted||!e.sources?.length)return;let i=Math.min(1,Math.max(0,(t.volume??.8)*(e.volume??1)));if(i<=0)return;let n=gt(e.sources,xt);if(!n)return;xt=n;let r=typeof n=="object"?n.src:n;if(!r)return;let s=typeof n=="object"&&Number.isFinite(n.volume)?n.volume:1,a=typeof n=="object"&&Number.isFinite(n.start)?Math.max(0,n.start):0,o=typeof n=="object"&&Number.isFinite(n.end)?n.end:null;try{if(r.startsWith("builtin:")){let c=r.slice(8),l=Tt[c];if(!l)return;let d=await un();if(!d)return;let p=yt[c]||1,f=Math.min(1,Math.max(0,i*s*p)),m=d.createGain(),h=d.currentTime;m.gain.setValueAtTime(1e-4,h),m.gain.exponentialRampToValueAtTime(Math.max(1e-4,f),h+.005),m.connect(O||d.destination),ne.add(m),l(d,m),setTimeout(()=>{try{m.disconnect()}catch{}ne.delete(m)},2500)}else{if(r.startsWith("tts:"))return;{let c=await G(r);if(!c)return;let l=new Audio(c),d=Math.min(1,Math.max(0,i*s));l.volume=d,Y.add(l),l.addEventListener("ended",()=>Y.delete(l),{once:!0});let p=()=>{o!=null&&l.currentTime>=o&&(l.pause(),Y.delete(l),l.removeEventListener("timeupdate",p))};if(a>0||o!=null){l.addEventListener("timeupdate",p);let f=async()=>{a>0&&(l.currentTime=a),await l.play()};l.readyState>=1?await f():l.addEventListener("loadedmetadata",f,{once:!0})}else await l.play()}}}catch(c){_e(c)}}var je=null;function hn(){if(!("speechSynthesis"in window))return Promise.resolve([]);let e=speechSynthesis.getVoices();return e.length?Promise.resolve(e):(je||=new Promise(t=>{let i=setTimeout(()=>{je=null,t(speechSynthesis.getVoices())},1500);speechSynthesis.addEventListener("voiceschanged",()=>{clearTimeout(i),t(speechSynthesis.getVoices())},{once:!0})}),je)}var ie=(e,t,i)=>Math.min(i,Math.max(t,e));function gn(e="",t=1){let i=String(e||"").trim().length,n=ie(Number(t)||1,.5,2),r=i/(14*n)*2+2.5;return Math.min(20,Math.max(2.5,r))*1e3}function yn(e,t){if(!e||!t)return!1;let i=String(e).toLowerCase().replace(/_/g,"-").split("-")[0],n=String(t),r=/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(n),s=/[\uac00-\ud7af]/.test(n),a=/[\u0900-\u097f]/.test(n),o=/[\u0b80-\u0bff]/.test(n),c=/[\u0c80-\u0cff]/.test(n);if(i==="en"){if(r||s||a||o||c)return!0}else if(i==="ja"){if(!r&&/^[a-zA-Z0-9\s.,!?'"()\-:;]+$/.test(n.trim()))return!0}else if(i==="ko"&&!s&&/^[a-zA-Z0-9\s.,!?'"()\-:;]+$/.test(n.trim()))return!0;return!1}async function $e(e,t={},i=.8,n={}){if(typeof window>"u"||!("speechSynthesis"in window))return;let r=String(e||"").slice(0,160).trim();if(!r)return;Re();try{speechSynthesis.cancel()}catch{}let s=t.lang||"en-GB",a=s.toLowerCase().replace(/_/g,"-").split("-")[0];if(yn(a,r)){console.debug(`[LeetCode Effects] Script mismatch for persona language '${s}' (persona: ${t.personaId||"unknown"}). Speech silenced.`);return}let o=await hn(),c=ht(o,t);if(!c||!c.lang){console.debug(`[LeetCode Effects] No matching voice for language: ${s} (persona: ${t.personaId||"unknown"}). Speech silenced to prevent incorrect language playback.`);return}if(String(c.lang).toLowerCase().replace(/_/g,"-").split("-")[0]!==a){console.debug(`[LeetCode Effects] Voice language mismatch (wanted: ${s}, got: ${c.lang}). Speech silenced.`);return}console.debug("[LeetCode Effects] Spoken line:",{path:n.path||"real submission",side:n.side||(n.category?.startsWith("accepted")?"accepted":"rejected"),personaId:t.personaId||n.personaId||null,category:n.category||null,lineId:n.lineId||null,utteranceLang:c.lang,matchedVoiceName:c.name,matchedVoiceLang:c.lang});let d=new SpeechSynthesisUtterance(r);return d.voice=c,d.lang=c.lang||s,d.pitch=ie(t.pitch??1,0,2),d.rate=ie(t.rate??1,.5,2),d.volume=ie(i,0,1),new Promise(p=>{let f=!1,m=null,h=null,b=()=>{f||(f=!0,Re(),clearTimeout(m),clearTimeout(h),ue===d&&(ue=null),p())};d.onend=b,d.onerror=b;let S=gn(r,d.rate);m=setTimeout(b,S),h=setTimeout(b,2e4),de=setInterval(()=>{typeof speechSynthesis<"u"&&speechSynthesis.speaking&&(speechSynthesis.pause(),speechSynthesis.resume())},5e3),ue=d;try{speechSynthesis.speak(d)}catch{b()}})}var bn=new Map;async function At(e,t={},i={}){if(!(!e||t.voiceEnabled!==!0&&(t.voiceEnabled===!1||t.voiceMuted)&&!i.explicitPreview)&&!(t.muted&&!i.explicitPreview)){if(typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}fn(10);try{let r=ie((t.volume??.8)*(t.voiceVolume??1),0,1),{persona:s,line:a,category:o,key:c}=e,l=t.personaTuning?.[s?.id]||{},d={personaId:s?.id,...s?.tts||{},...a?.tts||{},lang:a?.tts?.lang||s?.tts?.lang||"en-GB",pitch:l.pitch??a?.tts?.pitch??s?.tts?.pitch??1,rate:l.rate??a?.tts?.rate??s?.tts?.rate??1,localOnly:t.voiceLocalOnly},p={path:i.path||"real submission",side:i.side||(o?.startsWith("accepted")?"accepted":"rejected"),personaId:s?.id,category:o,lineId:a?.id||c||null},f=s?.kind==="recorded";if(a?.src)try{let h=bn.get(a.src),b=h?h.src:await G(a.src);if(b)return console.debug("[LeetCode Effects] Spoken line (audio clip):",{...p,src:a.src}),await new Promise(S=>{let M=!1,L=null,T=setTimeout(()=>A(),2e4),x=new Audio(b);x.volume=r,Y.add(x);let A=()=>{M||(M=!0,clearTimeout(L),clearTimeout(T),Y.delete(x),S())};x.addEventListener("ended",A,{once:!0}),x.addEventListener("error",()=>{A(),a.text&&!f&&$e(a.text,d,r,p)},{once:!0}),x.addEventListener("loadedmetadata",()=>{Number.isFinite(x.duration)&&x.duration>0&&(L=setTimeout(A,(x.duration+1.5)*1e3))},{once:!0}),x.play().catch(()=>{A(),a.text&&!f&&$e(a.text,d,r,p)})})}catch{}let m=typeof a=="string"?a:a?.text;if(m&&!f)return await $e(m,d,r,p)}finally{pn()}}}function xn(e,t=[]){if(!e||e==="theme")return"Theme's own sound";let i=String(e).replace(/^builtin:/,""),n=St.find(s=>s.id===i);if(n)return n.label;let r=t.find(s=>s.id===i);return r?r.name:i.split("-").map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join(" ")}function pe(e,t){return e&&e!=="theme"?{sources:[e.startsWith("builtin:")?e:`builtin:${e}`],volume:1}:t||{sources:["builtin:victory-rise"],volume:1}}function Lt(e={},t=[],i=[]){let n=e.themeMode==="random",r=null;n&&t.length>0?r=t[Math.floor(Math.random()*t.length)]:r=t.find(g=>g.id===e.acceptedThemeId)||t[0]||null;let s=null;n&&t.length>0?s=t[Math.floor(Math.random()*t.length)]:e.separateWinLossThemes?s=t.find(g=>g.id===e.rejectedThemeId)||r:s=r;let a="Standard";n?a="Surprise me (a different theme each time)":e.separateWinLossThemes&&r&&s&&r.id!==s.id?a=`Wins: ${r.name}, Losses: ${s.name}`:r&&(a=r.name);let c=(Array.isArray(e.voiceIds)?e.voiceIds:[]).map(g=>i.find(w=>w.id===g)).filter(Boolean);if(c.length===0&&e.voiceEnabled!==!1){let g=i.find(w=>w.id==="british-female-natural");g&&(c=[g])}let l=new Set(c.map(g=>g.id)),d=e.voiceOverrides?.accepted,p=e.voiceOverrides?.rejected,f=d&&l.has(d)&&c.find(g=>g.id===d)||null,m=p&&l.has(p)&&c.find(g=>g.id===p)||null,h={};if(f&&(h.accepted=f.id),m&&(h.rejected=m.id),e.voiceOverrides&&typeof e.voiceOverrides=="object")for(let[g,w]of Object.entries(e.voiceOverrides))g!=="accepted"&&g!=="rejected"&&w&&l.has(w)&&(h[g]=w);let b;e.voiceEnabled===!0?b=!1:e.voiceEnabled===!1?b=!0:e.voiceMuted!==void 0?b=!!e.voiceMuted:b=!1;let S;if(e.voiceEnabled===!1)S="Off";else if(c.length===0)S=b?"None (muted)":"None";else if(f&&m&&f.id!==m.id){let g=`${f.name} (wins) and ${m.name} (losses)`;S=b?`${g} (muted)`:g}else if(f&&!m&&c.length>1){let g=c.find(D=>D.id!==f.id)||c[0],w=`${f.name} (wins) and ${g.name} (losses)`;S=b?`${w} (muted)`:w}else if(!f&&m&&c.length>1){let w=`${(c.find(D=>D.id!==m.id)||c[0]).name} (wins) and ${m.name} (losses)`;S=b?`${w} (muted)`:w}else if(f&&m&&f.id===m.id)S=b?`${f.name} (muted)`:f.name;else if(c.length===1)S=b?`${c[0].name} (muted)`:c[0].name;else{let g=`${c[0].name} and ${c.length-1} more (one is picked each time)`;S=b?`${g} (muted)`:g}let M=e.soundChoice||"theme",L="Theme's own sound";M!=="theme"&&(L=xn(M,e.customSounds||[]));let T=!!(e.soundMuted||e.muted),x=T?`${L} (muted)`:L,A=e.effectsOn!==!1&&e.enabled!==!1,j=A?"On":"Off",v=pe(M,r?.accepted?.sound),P=pe(M,s?.rejected?.sound);return{themeMode:n?"random":"fixed",winTheme:r,lossTheme:s,themeDisplay:a,voices:c,voiceDisplay:S,voiceMuted:b,soundMuted:T,effectsOn:A,effectsDisplay:j,winOverride:f,lossOverride:m,validOverrides:h,soundChoice:M,soundDisplay:x,winSound:v,lossSound:P,getSoundForVerdict(g,w="accepted"){return M&&M!=="theme"?pe(M,null):w!=="accepted"&&g&&e.verdictSounds?.[g]?{sources:[e.verdictSounds[g]],volume:1}:(w==="accepted"?r:s)?.[w]?.sound||pe("theme",null)}}}var me=class{constructor({maxFlashesPerSecond:t=3,windowMs:i=1e3,safeMode:n=!1,reducedMotion:r=!1}={}){this.maxFlashes=Math.min(3,Math.max(0,t)),this.windowMs=i,this.safeMode=!!n,this.reducedMotion=!!r,this.flashTimestamps=[]}get isForbidden(){return this.safeMode||this.reducedMotion}canFlash(t=typeof performance<"u"?performance.now():Date.now()){return this.isForbidden?!1:(this._prune(t),this.flashTimestamps.length<this.maxFlashes)}requestFlash(t=typeof performance<"u"?performance.now():Date.now()){return this.canFlash(t)?(this.flashTimestamps.push(t),!0):!1}getSafeIntensity(t=.4){return this.isForbidden?0:Math.max(0,Math.min(.5,t))}reset(){this.flashTimestamps=[]}_prune(t){let i=t-this.windowMs;for(;this.flashTimestamps.length>0&&this.flashTimestamps[0]<=i;)this.flashTimestamps.shift()}};function vn(e="rocket"){switch(e){case"rocket":return"linear-gradient(180deg, #0b132b 0%, #1c2541 45%, #e07a5f 80%, #f4f1de 100%)";case"thunderstorm":return"linear-gradient(180deg, #0d1b2a 0%, #1b263b 50%, #415a77 100%)";case"tornado":return"linear-gradient(180deg, #2b2d42 0%, #4a4e69 60%, #1a1a24 100%)";case"volcanic-eruption":return"linear-gradient(180deg, #1f0808 0%, #3d0c0c 40%, #9e2a2b 75%, #ff5400 100%)";case"earthquake":return"linear-gradient(180deg, #1b1a17 0%, #383329 55%, #605643 100%)";case"tsunami":return"linear-gradient(180deg, #03045e 0%, #0077b6 60%, #0096c7 100%)";case"blizzard":return"linear-gradient(180deg, #1a2238 0%, #495867 55%, #bdc7d0 100%)";case"meteor-shower":return"radial-gradient(ellipse at bottom, #10002b 0%, #0a0118 70%, #030008 100%)";case"sandstorm":return"linear-gradient(180deg, #4a3525 0%, #8c6239 50%, #c49a6c 100%)";case"aurora-night":return"linear-gradient(180deg, #051923 0%, #003554 40%, #006466 75%, #051923 100%)";case"lunar-landing":return"linear-gradient(180deg, #050508 0%, #141419 65%, #2a2a32 100%)";case"orbital-sunrise":return"linear-gradient(180deg, #02020a 0%, #0b1a3a 70%, #ff9e00 95%, #ffffff 100%)";case"ocean-sunset":return"linear-gradient(180deg, #3a0ca3 0%, #7209b7 35%, #f72585 65%, #ff9e00 100%)";case"mountain-sunrise":return"linear-gradient(180deg, #1d3557 0%, #457b9d 40%, #e76f51 85%, #f4a261 100%)";case"hyperspace-jump":return"radial-gradient(circle at center, #240046 0%, #10002b 50%, #030008 100%)";case"deep-sea":return"linear-gradient(180deg, #010b14 0%, #011627 50%, #002845 100%)";case"neon-coast-sunset":return"linear-gradient(180deg, #2b0938 0%, #6d1b7b 35%, #f25f5c 70%, #ffe066 100%)";case"palm-street-night":return"linear-gradient(180deg, #0a0e17 0%, #121c2d 50%, #1f1235 100%)";case"getaway-drive":return"linear-gradient(180deg, #1a0826 0%, #3e1259 45%, #c72c41 85%, #f56a79 100%)";case"beachfront-cruise":return"linear-gradient(180deg, #1b1947 0%, #4d2d7c 40%, #df658b 75%, #ffe194 100%)";case"skyline-searchlights":return"linear-gradient(180deg, #080d1a 0%, #121b2f 60%, #1a2744 100%)";default:return"linear-gradient(180deg, #111 0%, #222 100%)"}}var he=class{constructor({engine:t="rocket",side:i="accepted",settings:n={},container:r=null}={}){this.engine=t,this.side=i,this.settings=n,this.isWin=i==="accepted",this.container=r,this.reduced=!!(n.safeMode||n.reducedMotion),this.flashBudget=new me({safeMode:n.safeMode,reducedMotion:n.reducedMotion}),this.particles=[],this.phase="enter",this.startTime=0,this.phaseStartTime=0,this.animId=null,this.destroyed=!1,this.adaptiveQuality=1,this.consecutiveLagFrames=0,this.lastFrameTime=0,this.canvas=null,this.ctx=null,this.svgLayer=null,this.vignette=null,this.dpr=typeof window<"u"?Math.min(2,window.devicePixelRatio||1):1,this.width=1200,this.height=800,this._onResize=this._onResize.bind(this),this._onVisibilityChange=this._onVisibilityChange.bind(this),this._renderFrame=this._renderFrame.bind(this)}mount(t){t&&(this.container=document.createElement("div"),this.container.className="scene-layer",this.container.style.cssText=`
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
      background: ${vn(this.engine)};
    `,this.svgLayer=document.createElement("div"),this.svgLayer.className="scene-svg",this.svgLayer.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",this._buildSvgDecorations(),this.container.appendChild(this.svgLayer),this.canvas=document.createElement("canvas"),this.canvas.className="scene-canvas",this.canvas.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",this.ctx=this.canvas.getContext("2d",{alpha:!0}),this.container.appendChild(this.canvas),this.vignette=document.createElement("div"),this.vignette.className="scene-vignette",this.vignette.style.cssText=`
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 100%);
      z-index: 1;
    `,this.container.appendChild(this.vignette),t.insertBefore(this.container,t.firstChild),this._onResize(),typeof window<"u"&&(window.addEventListener("resize",this._onResize,{passive:!0}),document.addEventListener("visibilitychange",this._onVisibilityChange,{passive:!0})),this._initParticles(),this.startTime=typeof performance<"u"?performance.now():Date.now(),this.phaseStartTime=this.startTime,this.lastFrameTime=this.startTime,this.reduced||(this.animId=requestAnimationFrame(this._renderFrame)))}setPhase(t){this.phase=t,this.phaseStartTime=typeof performance<"u"?performance.now():Date.now(),t==="exit"&&this.container&&(this.container.style.transition="opacity 0.4s ease-out",this.container.style.opacity="0")}destroy(){this.destroyed=!0,this.animId&&(cancelAnimationFrame(this.animId),this.animId=null),typeof window<"u"&&(window.removeEventListener("resize",this._onResize),document.removeEventListener("visibilitychange",this._onVisibilityChange)),this.particles=[],this.container&&this.container.parentNode&&this.container.parentNode.removeChild(this.container),this.container=null,this.canvas=null,this.ctx=null,this.svgLayer=null,this.vignette=null}_onResize(){if(!this.canvas||!this.container)return;let t=this.container.getBoundingClientRect();this.width=t.width||window.innerWidth||1200,this.height=t.height||window.innerHeight||800,this.canvas.width=Math.floor(this.width*this.dpr),this.canvas.height=Math.floor(this.height*this.dpr),this.ctx&&(this.ctx.setTransform(1,0,0,1,0,0),this.ctx.scale(this.dpr,this.dpr))}_onVisibilityChange(){document.hidden?this.animId&&(cancelAnimationFrame(this.animId),this.animId=null):!this.destroyed&&!this.reduced&&(this.lastFrameTime=performance.now(),this.animId=requestAnimationFrame(this._renderFrame))}_initParticles(){let t=this._getBaseParticleCount(),i=Math.floor(t*(this.reduced?.2:1)*this.adaptiveQuality);this.particles=[];for(let n=0;n<i;n++)this.particles.push(this._createParticle(!0))}_getBaseParticleCount(){switch(this.engine){case"thunderstorm":case"blizzard":case"sandstorm":return 90;case"rocket":case"volcanic-eruption":case"tornado":return 75;case"meteor-shower":case"hyperspace-jump":case"getaway-drive":return 65;default:return 40}}_createParticle(t=!1){let i=this.width,n=this.height;switch(this.engine){case"thunderstorm":return{x:Math.random()*i,y:t?Math.random()*n:-10,vx:-2-Math.random()*2,vy:16+Math.random()*12,len:15+Math.random()*20,alpha:.25+Math.random()*.45,color:"#a0c4ff"};case"rocket":return{x:i*.5+(Math.random()-.5)*40,y:this.isWin?t?Math.random()*n:n*.7:n*.8,vx:(Math.random()-.5)*6,vy:this.isWin?3+Math.random()*7:(Math.random()-.5)*4,r:8+Math.random()*18,maxR:45+Math.random()*50,life:0,maxLife:50+Math.random()*40,color:this.isWin?Math.random()>.4?"#ff9e00":"#ff4800":"#8d99ae"};case"volcanic-eruption":{let r=Math.random()>.35,s=-Math.PI/2+(Math.random()-.5)*.8,a=r?2+Math.random()*4:8+Math.random()*9;return{x:i*.5+(Math.random()-.5)*30,y:n*.75,vx:Math.cos(s)*a,vy:Math.sin(s)*a,r:r?2+Math.random()*3:4+Math.random()*5,color:r?"#343a40":Math.random()>.5?"#ff5400":"#ffea00",gravity:.18,isAsh:r}}case"blizzard":return{x:Math.random()*i,y:t?Math.random()*n:-10,vx:-5-Math.random()*8,vy:4+Math.random()*7,r:1.5+Math.random()*3.5,alpha:.3+Math.random()*.6,color:"#ffffff"};case"meteor-shower":return{x:Math.random()*i*1.2,y:t?Math.random()*n*.7:-20,vx:-10-Math.random()*12,vy:8+Math.random()*9,len:30+Math.random()*45,color:Math.random()>.3?"#70d6ff":"#ffd166",alpha:.6+Math.random()*.4};case"getaway-drive":{let r=Math.random()>.5;return{x:Math.random()*i,y:n*.6+Math.random()*(n*.4),vx:r?-16-Math.random()*10:16+Math.random()*10,vy:0,len:40+Math.random()*70,color:r?"#ff1654":"#fcf300",alpha:.5+Math.random()*.5}}default:return{x:Math.random()*i,y:Math.random()*n,vx:(Math.random()-.5)*.6,vy:-.2-Math.random()*.5,r:1+Math.random()*2.5,alpha:.2+Math.random()*.5,color:"#ffffff"}}}_buildSvgDecorations(){this.svgLayer&&(this.engine.includes("neon")||this.engine.includes("palm")||this.engine.includes("city")||this.engine.includes("cruise")?this.svgLayer.innerHTML=`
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
      `))}_renderFrame(t){if(this.destroyed)return;let i=t-this.lastFrameTime;this.lastFrameTime=t,i>28?(this.consecutiveLagFrames++,this.consecutiveLagFrames>6&&this.adaptiveQuality>.5&&(this.adaptiveQuality=.5,this._initParticles())):this.consecutiveLagFrames=Math.max(0,this.consecutiveLagFrames-1);let n=this.ctx;if(!n)return;n.clearRect(0,0,this.width,this.height);let r=t-this.startTime;this._drawScene(n,r,t),this.animId=requestAnimationFrame(this._renderFrame)}_drawScene(t,i,n){let r=this.width,s=this.height;if(this.engine==="thunderstorm"){if(this.phase==="enter"&&i<800&&this.flashBudget.requestFlash(n)){let a=this.flashBudget.getSafeIntensity(.35);t.fillStyle=`rgba(220, 235, 255, ${a})`,t.fillRect(0,0,r,s)}}else if(this.engine==="rocket"){if(this.isWin){let a=Math.max(s*.25,s*.7-i*.08),o=t.createRadialGradient(r*.5,a,10,r*.5,a,220);o.addColorStop(0,"rgba(255, 200, 80, 0.45)"),o.addColorStop(.5,"rgba(255, 100, 20, 0.2)"),o.addColorStop(1,"transparent"),t.fillStyle=o,t.fillRect(0,0,r,s),t.fillStyle="#ffffff",t.beginPath(),t.moveTo(r*.5,a-60),t.lineTo(r*.5+16,a),t.lineTo(r*.5-16,a),t.closePath(),t.fill()}}else if(this.engine==="skyline-searchlights"){let a=i*.001,o=r*.3+Math.sin(a)*(r*.25),c=r*.7+Math.cos(a*.8)*(r*.25),l=(d,p)=>{t.save();let f=t.createLinearGradient(d,s*.75,p,0);f.addColorStop(0,"rgba(180, 220, 255, 0.45)"),f.addColorStop(1,"rgba(180, 220, 255, 0.0)"),t.fillStyle=f,t.beginPath(),t.moveTo(d-6,s*.75),t.lineTo(d+6,s*.75),t.lineTo(p+40,0),t.lineTo(p-40,0),t.closePath(),t.fill(),t.restore()};l(r*.35,o),l(r*.65,c)}for(let a=0;a<this.particles.length;a++){let o=this.particles[a];if(this.engine==="thunderstorm")o.x+=o.vx,o.y+=o.vy,(o.y>s||o.x<0)&&(o.x=Math.random()*r+50,o.y=-15),t.strokeStyle=o.color,t.globalAlpha=o.alpha,t.lineWidth=1.2,t.beginPath(),t.moveTo(o.x,o.y),t.lineTo(o.x+o.vx*1.5,o.y+o.len),t.stroke();else if(this.engine==="rocket"){o.life++,o.y+=o.vy,o.x+=o.vx,o.r=Math.min(o.maxR,o.r+.6);let c=Math.max(0,1-o.life/o.maxLife)*.4;o.life>=o.maxLife&&Object.assign(o,this._createParticle(!1)),t.fillStyle=o.color,t.globalAlpha=c,t.beginPath(),t.arc(o.x,o.y,o.r,0,Math.PI*2),t.fill()}else this.engine==="volcanic-eruption"?(o.x+=o.vx,o.y+=o.vy,o.vy+=o.gravity||.15,o.y>s*.8&&Object.assign(o,this._createParticle(!1)),t.fillStyle=o.color,t.globalAlpha=o.isAsh?.35:.8,t.beginPath(),t.arc(o.x,o.y,o.r,0,Math.PI*2),t.fill()):this.engine==="getaway-drive"?(o.x+=o.vx,(o.x<-100||o.x>r+100)&&(o.x=o.vx<0?r+50:-50),t.strokeStyle=o.color,t.globalAlpha=o.alpha,t.lineWidth=2.5,t.beginPath(),t.moveTo(o.x,o.y),t.lineTo(o.x-o.vx*2.5,o.y),t.stroke()):(o.x+=o.vx,o.y+=o.vy,o.y<-10&&(o.y=s+10),o.y>s+10&&(o.y=-10),o.x<-10&&(o.x=r+10),o.x>r+10&&(o.x=-10),t.fillStyle=o.color,t.globalAlpha=o.alpha,t.beginPath(),t.arc(o.x,o.y,o.r,0,Math.PI*2),t.fill())}t.globalAlpha=1}};var wn=`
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
`,se=null,re=0;function Tn(){re++,Oe(),se?.(),se=null}function Sn(e={}){if(e.safeMode||e.reducedMotion)return!0;if(typeof window<"u"&&typeof window.matchMedia=="function")try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}return!1}function kn(e={},t=!1){return Math.round(1800*(e.durationScale||1)*(t?.6:1))}function Mn(e,t={},i=[]){let n=[];e==="accepted"?(n.push(t.verdictLabel||"Accepted"),t.runtimePercentile!=null&&n.push(`Beats ${t.runtimePercentile} percent.`)):n.push(t.verdictLabel||"Submission failed.");for(let r of i)r.type==="mercy"&&r.line&&n.push(`${r.line}.`);return n.join(" ").replace(/\s+/g," ").trim()}async function Et(e,t,i={},{settings:n={},effects:r=[],holdUntil:s=null,theme:a=null}={}){Tn();let o=re,c=Sn(n),l=kn(n,c),d=c?300:550,p=c?300:450,f=t.strip,m=typeof document<"u"?document.activeElement:null,h=document.createElement("div");h.setAttribute("data-leetcode-effects","");let b=h.attachShadow({mode:"closed"}),S=document.createElement("style");S.textContent=wn;let M=Mn(e,i,r),L=document.createElement("div");L.className="sr-only",L.setAttribute("role","status"),L.setAttribute("aria-live","polite"),L.setAttribute("aria-atomic","true"),L.textContent=M,h.setAttribute("aria-label",M);let T=document.createElement("div");T.className=`root${c?" reduced safe-mode":""}`,T.style.setProperty("--font",q[f.text.font]||q.impact),T.style.setProperty("--bg",at(f.background)),T.style.setProperty("--fg",F(f.text.color,"#fff")),T.style.setProperty("--accent",F(f.accentColor,"#fff")),T.style.setProperty("--tint",F(t.overlay?.tint,"rgba(0,0,0,.35)"));let x=document.createElement("div");x.className="stage";let A=t.scene?.engine||t.scene?.id||(typeof t.scene=="string"?t.scene:null)||a?.scene?.engine||a?.scene?.id||(typeof a?.scene=="string"?a?.scene:null),j=null;A&&A!=="none"&&(j=new he({engine:A,side:e,settings:n}),j.mount(x),kt(A,n)),!c&&n.screenShake!==!1&&x.classList.add("shake"),i.verdict&&x.classList.add(`verdict-${i.verdict}`);let v=(_,k,C="div")=>{let R=document.createElement(C);return R.className=_,k?.appendChild(R),R};if(v("tint",x),!c&&f.speedLines!==!1&&v("lines",x),c||v("flash",x),!c&&e==="accepted"){let _=v("sparks",x),k=18;for(let C=0;C<k;C++){let R=v("spark",_),Q=C/k*Math.PI*2+(C%2===0?.2:-.2),B=70+C*17%110,ge=Math.round(Math.cos(Q)*B),J=Math.round(Math.sin(Q)*B),$t=30+C%5*10,Rt=45+C%3*5;R.style.setProperty("--x",`${$t}%`),R.style.setProperty("--y",`${Rt}%`),R.style.setProperty("--dx",`${ge}px`),R.style.setProperty("--dy",`${J}px`),R.style.setProperty("--size",`${4+C%4*1.5}px`),R.style.setProperty("--delay",`${.14+C%6*.025}s`)}}let P=v("band",x);v("strip-shadow",P),v("stripe top",P),v("edge top",P);let g=v("strip",P);v("halftone",g);let w=v("watermark",g);w.textContent=H(f.text.main,i)||i.verdictLabel||"ACCEPTED",v("edge bottom",P),v("stripe bottom",P);let D=await G(f.image?.src);if(o!==re)return;if(D){let _=v(`art ${f.image.position==="left"?"left":"right"}`,g,"img");_.src=D,_.alt=""}let z=v("text",g),X=/\{runtimePercentile\}/.test(f.text.sub||"")&&i.runtimePercentile==null,W=v("main",z);W.textContent=H(f.text.main,i);let U=X?f.text.subFallback||i.verdictLabel:f.text.sub;if(U&&(v("sub",z).textContent=H(U,i)),typeof window<"u"&&z.scrollHeight>175){let _=parseFloat(window.getComputedStyle(W).fontSize)||60;for(;z.scrollHeight>175&&_>22;)_-=4,W.style.fontSize=`${_}px`}return T.appendChild(x),b.append(S,L,T),document.documentElement.appendChild(h),new Promise(_=>{let k=!1,C=null,R=()=>{if(!k){if(k=!0,clearTimeout(C),window.removeEventListener("keydown",Q,!0),j?.destroy(),j=null,Oe(),h.remove(),se===R&&(se=null),m&&typeof m.focus=="function"&&typeof document<"u"&&document.contains(m)&&document.activeElement!==m)try{m.focus()}catch{}_()}},Q=B=>{B.key==="Escape"&&(B.preventDefault(),B.stopPropagation(),R())};T.addEventListener("click",R),window.addEventListener("keydown",Q,!0),se=R,T.classList.add("phase-enter"),C=setTimeout(async()=>{if(k||o!==re)return;T.classList.remove("phase-enter"),T.classList.add("phase-hold"),j?.setPhase("hold");let B=new Promise(J=>{C=setTimeout(J,l)}),ge=new Promise(J=>setTimeout(J,2e4));s&&typeof s.then=="function"?await Promise.race([Promise.all([B,s.catch(()=>{})]),ge]):await B,!(k||o!==re)&&(T.classList.remove("phase-hold"),T.classList.add("phase-exit"),j?.setPhase("exit"),C=setTimeout(R,p))},d)})}function An(e,t={},i=[]){let n=s=>i.find(a=>a.type===s),r=[];return e==="accepted"?(t.attempt===1&&r.push("accepted_first_try"),t.difficulty==="Hard"&&r.push("accepted_hard"),r.push("accepted")):((n("mercy")||typeof t.failuresInARow=="number"&&t.failuresInARow>=5)&&r.push("mercy"),t.verdict&&r.push(`rejected_${t.verdict}`),r.push("rejected")),r}var Ln=(e,t)=>{let i=[...e];for(let n=i.length-1;n>0;n--){let r=Math.floor(t()*(n+1));[i[n],i[r]]=[i[r],i[n]]}return i};function Ct({personas:e=[],selectedIds:t=[],mode:i="random",side:n,view:r={},effects:s=[],overrides:a={},lastKey:o=null,rng:c=Math.random}={}){let l=r?.verdict&&a?.[r.verdict]||n&&a?.[n],d=[];if(l){let m=e.find(h=>h.id===l);m&&(d=[m])}if(d.length||(d=t.map(m=>e.find(h=>h.id===m)).filter(Boolean)),!d.length)return null;let p=i==="fixed"||l?d[0]:Ln(d,c)[0];if(!p)return null;let f=An(n,r,s);for(let m of f){let h=p.lines?.[m];if(!h?.length)continue;let b=h.map((T,x)=>({line:T,key:`${p.id}:${m}:${x}`})),S=b.filter(T=>T.key!==o),M=S.length?S:b,L=M[Math.floor(c()*M.length)];return{persona:p,category:m,line:L.line,key:L.key}}return null}var En={problem:"Two Sum",difficulty:"Medium",verdict:"accepted",verdictLabel:"Accepted",runtime:"2 ms",runtimePercentile:98.7,memoryPercentile:85.2,attempt:1,failuresInARow:0},Cn={problem:"Two Sum",difficulty:"Medium",verdict:"wrong_answer",verdictLabel:"Wrong Answer",runtime:"\u2014",runtimePercentile:null,memoryPercentile:null,attempt:1,failuresInARow:1};async function Pt({side:e="accepted",verdict:t=null,view:i=null,settings:n={},themes:r=[],personas:s=[],effects:a=[],lastVoiceKey:o=null,player:c=Et,path:l="real submission"}){if(!(n.effectsOn!==!1&&n.enabled!==!1))return null;let p=e==="accepted",f=t||(p?"accepted":"wrong_answer"),m=i||(p?En:Cn),h=Lt(n,r,s),b=p?h.winTheme:h.lossTheme;if(!b)return null;let S=b[e]||b.accepted,M=h.getSoundForVerdict(f,e),L=h.soundMuted,T=h.voiceMuted,x=!L&&n.voiceLayering!=="voice-only",A=!T&&n.voiceLayering!=="sfx-only";x&&Mt(M,n);let j=null,v=o;if(A&&h.voices.length>0){let P=h.voices.map(w=>w.id),g=Ct({personas:s,selectedIds:P,mode:P.length>1?"random":"fixed",side:e,view:m,effects:a,overrides:h.validOverrides||n.voiceOverrides,lastKey:o});if(g){v=g.key;let w=n.voiceLayering==="both"?350:0;j=new Promise(D=>{setTimeout(async()=>{try{await At(g,n,{path:l,side:e})}finally{D()}},w)})}}return typeof c=="function"&&await c(f,S,m,{settings:n,effects:a,holdUntil:j,theme:b}),{lastVoiceKey:v,selection:h,theme:b,view:m,voicePromise:j}}var jt=null,Pn=e=>e?String(e).split("-").filter(Boolean).map(t=>t[0].toUpperCase()+t.slice(1)).join(" "):"Unknown Problem";async function jn(e){let t=await Te();if(t.effectsOn===!1||t.enabled===!1)return;let i=e.verdict==="accepted"?"accepted":"rejected",n=pt.recordSubmission(e.slug,e.verdict),r=[];n.isMercy&&r.push({type:"mercy"});let s=await rt(t),a=await st(t),o={...e,problem:Pn(e.slug),attempt:n.attempt,failuresInARow:n.failuresInARow},c=await Pt({side:i,verdict:e.verdict,view:o,settings:t,themes:s,personas:a,effects:r,lastVoiceKey:jt});c&&(jt=c.lastVoiceKey,i==="accepted"&&(Je({problem:o.problem,slug:e.slug,difficulty:e.difficulty,runtime:e.runtime,runtimePercentile:e.runtimePercentile,memoryPercentile:e.memoryPercentile,themeId:c.theme?.id,timestamp:e.timestamp||Date.now()}).catch(()=>{}),ft(c.theme,o,t)))}Ge(e=>jn(e).catch(t=>console.debug("[LeetCode Effects] Error handling event:",t)));})();
