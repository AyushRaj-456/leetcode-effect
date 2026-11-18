(()=>{var _e="leetcode-effects",X={accepted:{label:"ACCEPTED",code:10},wrong_answer:{label:"WRONG ANSWER",code:11},memory_limit:{label:"MEMORY LIMIT EXCEEDED",code:12},output_limit:{label:"OUTPUT LIMIT EXCEEDED",code:13},time_limit:{label:"TIME LIMIT EXCEEDED",code:14},runtime_error:{label:"RUNTIME ERROR",code:15},compile_error:{label:"COMPILE ERROR",code:20}},ge=Object.fromEntries(Object.entries(X).map(([e,t])=>[t.code,e]));var Rt={accepted:"accepted","wrong answer":"wrong_answer","memory limit exceeded":"memory_limit","output limit exceeded":"output_limit","time limit exceeded":"time_limit","runtime error":"runtime_error","compile error":"compile_error"};function J(e=typeof location<"u"?location.pathname:""){if(!e||typeof e!="string")return null;let t=/\/problems\/([^/?#]+)/i.exec(e);return t?t[1]:null}function ye(e=typeof location<"u"?location.search:""){return e?(typeof e=="string"?new URLSearchParams(e):e).get("envType")==="daily-question":!1}function be(e=typeof location<"u"?location.pathname:""){return typeof e=="string"&&e.startsWith("/contest/")}function $e(e){return e?String(e).toLowerCase().startsWith("runcode"):!1}function Fe(e){return typeof e=="number"&&Number.isFinite(e)?Math.round(e*10)/10:null}function _t(e){return typeof e=="string"&&e!=="N/A"&&e.trim().length>0?e.trim():null}function xe(e){if(e!=null&&ge[e]){let t=ge[e];return{verdict:t,verdictLabel:X[t]?.label??"RESULT"}}if(typeof e=="string"){let t=e.trim().toLowerCase(),n=Rt[t];if(n&&X[n])return{verdict:n,verdictLabel:X[n].label}}return{verdict:"wrong_answer",verdictLabel:X.wrong_answer.label}}function De(e,t={},{slug:n,difficulty:i,search:r="",pathname:s="",timestamp:o=Date.now()}={}){let{verdict:a,verdictLabel:c}=xe(t.status_code??t.status_msg),l=_t(t.status_runtime),d=Fe(t.runtime_percentile),p=Fe(t.memory_percentile),f=ye(r||(typeof location<"u"?location.search:"")),m=be(s||(typeof location<"u"?location.pathname:""));return{submissionId:String(e),slug:n||J(s)||"unknown-problem",difficulty:i||"Medium",verdict:a,verdictLabel:c,runtime:l,runtimePercentile:d,memoryPercentile:p,isDaily:f,isContest:m,timestamp:typeof o=="number"?o:Date.now()}}var Ie=/^(Accepted|Wrong Answer|Time Limit Exceeded|Memory Limit Exceeded|Output Limit Exceeded|Runtime Error|Compile Error)$/i;function Ft(e=typeof document<"u"?document:null){if(!e)return null;let t=e.querySelector?.('[data-e2e-locator="submission-result"]');if(t){let i=t.textContent?.trim();if(i&&Ie.test(i))return ze(e,i)}let n=e.querySelectorAll?.("div, span, h4, p");if(n){for(let i of n)if(i.children.length===0){let r=i.textContent?.trim();if(r&&Ie.test(r)&&!i.closest?.("button, nav, a, header"))return ze(e,r)}}return null}function ze(e,t){let{verdict:n,verdictLabel:i}=xe(t),r=null,s=null,o=null,a=e.querySelectorAll?.("div, span, p")||[];for(let c of a)if(c.children.length===0){let l=c.textContent?.trim()||"";if(!r){let d=/(\d+(?:\.\d+)?\s*(?:ms|s))\b/i.exec(l);d&&/runtime/i.test(c.parentElement?.textContent||"")&&(r=d[1])}if(s==null){let d=/(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(l);d&&!/memory/i.test(c.parentElement?.textContent||"")&&(s=Math.round(Number(d[1])*10)/10)}if(o==null){let d=/(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(l);d&&/memory/i.test(c.parentElement?.textContent||"")&&(o=Math.round(Number(d[1])*10)/10)}}return{verdict:n,verdictLabel:i,runtime:r,runtimePercentile:s,memoryPercentile:o}}function $t(e){if(!e||typeof e.getAttribute!="function")return!1;if(e.getAttribute("data-e2e-locator")==="console-submit-button"||e.getAttribute("data-cy")==="submit-code-btn")return!0;let t=e.textContent?.trim()||"";return/^\s*Submit\s*$/i.test(t)&&!/Run/i.test(t)}function Dt(e){if(!e||typeof e.getAttribute!="function")return!1;if(e.getAttribute("data-e2e-locator")==="console-run-button"||e.getAttribute("data-cy")==="run-code-btn")return!0;let t=e.textContent?.trim()||"";return/^\s*Run(\s+Code)?\s*$/i.test(t)}function Be({onEvent:e,fetchDifficulty:t,isHandled:n,markHandled:i}){if(typeof document>"u")return()=>{};let r=null,s=null,o=async()=>{if(!r||r.handled)return;let l=Date.now();if(l<r.armedAt)return;let d=Ft(document);if(!d)return;let p=`dom-${r.time}`;if(n(p)||n(r.time)){r.handled=!0;return}r.handled=!0,i(p),i(r.time),console.debug("[LeetCode Effects] DOM fallback triggered for submission",p,d.verdict);let f=J(location.pathname);if(!f){console.debug("[LeetCode Effects] DOM fallback skipped: could not determine slug");return}let m=await t(f),g={submissionId:p,slug:f,difficulty:m,verdict:d.verdict,verdictLabel:d.verdictLabel,runtime:d.runtime,runtimePercentile:d.runtimePercentile,memoryPercentile:d.memoryPercentile,isDaily:ye(location.search),isContest:be(location.pathname),timestamp:l};e(g)},a=l=>{let d=l.target?.closest?.('button, [role="button"]');if(d){if(Dt(d)){console.debug("[LeetCode Effects] Run button clicked; ignoring");return}if($t(d)){console.debug("[LeetCode Effects] Submit button clicked. Arming DOM fallback (3s timeout)"),r?.timer&&clearTimeout(r.timer);let p=Date.now();r={time:p,armedAt:p+3e3,handled:!1,timer:null},r.timer=setTimeout(()=>{r&&!r.handled&&(console.debug("[LeetCode Effects] 3s elapsed without network event. Checking DOM fallback"),o())},3050)}}};document.addEventListener("click",a,!0),s=new MutationObserver(()=>{r&&!r.handled&&Date.now()>=r.armedAt&&o()});let c=document.body||document.documentElement;return c&&s.observe(c,{childList:!0,subtree:!0,characterData:!0}),()=>{document.removeEventListener("click",a,!0),r?.timer&&clearTimeout(r.timer),s&&s.disconnect()}}var Z=new Set,we=new Map,qe=0;function Oe(e){return!!(e!=null&&Z.has(String(e))||typeof e=="number"&&Math.abs(e-qe)<2e3)}function Ve(e){if(e!=null&&Z.add(String(e)),qe=Date.now(),Z.size>500){let t=Z.values().next().value;Z.delete(t)}}async function Ne(e){if(!e)return"Medium";if(we.has(e))return we.get(e);let t=null,n=new AbortController,i=setTimeout(()=>n.abort(),3e3);try{let r=typeof location<"u"&&(location.hostname==="localhost"||location.hostname==="127.0.0.1")?`${location.origin}/graphql`:"https://leetcode.com/graphql",s=await fetch(r,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({query:"query q($titleSlug: String!){ question(titleSlug:$titleSlug){ difficulty title } }",variables:{titleSlug:e}}),signal:n.signal});clearTimeout(i),s.ok&&(t=(await s.json())?.data?.question?.difficulty||null)}catch{clearTimeout(i),console.debug("[LeetCode Effects] GraphQL difficulty fetch failed or timed out; trying DOM")}if(!t&&typeof document<"u"){let r=document.querySelector?.("[data-difficulty], .text-difficulty-easy, .text-difficulty-medium, .text-difficulty-hard");if(r){let s=r.getAttribute?.("data-difficulty")||r.textContent?.trim(),o=/^(Easy|Medium|Hard)$/i.exec(s||"");o&&(t=o[1][0].toUpperCase()+o[1].slice(1).toLowerCase())}if(!t){let s=[...document.querySelectorAll?.("div,span,p")||[]].find(o=>/^(Easy|Medium|Hard)$/.test(o.textContent?.trim()||"")&&o.children.length===0);s&&(t=s.textContent?.trim()||null)}}return t||="Medium",we.set(e,t),console.debug(`[LeetCode Effects] Difficulty for '${e}':`,t),t}function We(e){let t=Be({onEvent:e,fetchDifficulty:Ne,isHandled:Oe,markHandled:Ve}),n=async i=>{if(i.source!==window||typeof location<"u"&&i.origin!==location.origin)return;let r=i.data;if(!r||r.source!==_e||r.type!=="submission-result")return;let s=String(r.id);if($e(s)){console.debug("[LeetCode Effects] Run code event ignored:",s);return}if(Oe(s)){console.debug("[LeetCode Effects] Submission already handled; ignoring duplicate:",s);return}Ve(s),console.debug("[LeetCode Effects] Network submission event received:",s);let o=J(typeof location<"u"?location.pathname:"");if(!o){console.debug("[LeetCode Effects] Could not extract slug for submission:",s);return}let a=await Ne(o),c=De(s,r.data,{slug:o,difficulty:a,search:typeof location<"u"?location.search:"",pathname:typeof location<"u"?location.pathname:""});e(c)};return window.addEventListener("message",n),()=>{window.removeEventListener("message",n),t()}}var Ue=["cute-jp-girl","korean-idol","hindi-hype","kannada-hype","tamil-hype","hindi-calm-female","tsundere-jp-girl","energetic-jp-boy"],He={enabled:!0,muted:!1,volume:.8,reducedMotion:!1,durationScale:1,themeMode:"fixed",acceptedThemeId:"anime-studio",rejectedThemeId:"anime-studio",separateWinLossThemes:!1,verdictThemes:{},soundChoice:"theme",verdictSounds:{},voiceEnabled:!0,voiceMode:"random",voiceIds:["british-female-natural"],voiceLayering:"both",voiceVolume:1,voiceLocalOnly:!1,personaTuning:{},voiceOverrides:{},customThemes:[],customPersonas:[],customSounds:[],hideProblemName:!1,screenShake:!0,safeMode:!1,calmAnimations:!1,hasSeenAccessibilityNotice:!1,hasSeenHowItWorks:!1},It=e=>new Promise(t=>{if(typeof chrome>"u"||!chrome.storage?.local){t(void 0);return}chrome.storage.local.get(e,n=>t(n?n[e]:void 0))}),Ge=(e,t)=>new Promise(n=>{if(typeof chrome>"u"||!chrome.storage?.local){n();return}chrome.storage.local.set({[e]:t},n)});function Xe(e){if(!e||typeof e!="object")return{...He};let t={...He,...e};if(e.calmAnimations!==void 0){let i=!!e.calmAnimations;t.calmAnimations=i,t.safeMode=i,t.reducedMotion=i,t.screenShake=!i}else if(e.safeMode!==void 0||e.reducedMotion!==void 0||e.screenShake!==void 0){let i=!!(e.safeMode||e.reducedMotion||e.screenShake===!1);t.calmAnimations=i,t.safeMode=i,t.reducedMotion=i,t.screenShake=!i}else t.calmAnimations=!1,t.safeMode=!1,t.reducedMotion=!1,t.screenShake=!0;e.separateWinLossThemes!==void 0?t.separateWinLossThemes=!!e.separateWinLossThemes:t.separateWinLossThemes=!!(e.acceptedThemeId&&e.rejectedThemeId&&e.acceptedThemeId!==e.rejectedThemeId),t.soundChoice||(t.soundChoice="theme");let n=new Set(Ue);if(Array.isArray(t.voiceIds)?t.voiceIds=t.voiceIds.filter(i=>!n.has(i)):t.voiceIds=[],e.voiceMode==="fixed"&&t.voiceIds.length>1?(t.voiceIds=[t.voiceIds[0]],t.voiceMode="random"):t.voiceIds.length===0&&(t.voiceIds=["british-female-natural"],t.voiceMode="random"),t.voiceOverrides&&typeof t.voiceOverrides=="object"){let i={...t.voiceOverrides},r=!1;for(let[s,o]of Object.entries(i))n.has(o)&&(i[s]=null,r=!0);r&&(t.voiceOverrides=i)}if(t.personaTuning&&typeof t.personaTuning=="object"){let i={...t.personaTuning},r=!1;for(let s of Ue)s in i&&(delete i[s],r=!0);r&&(t.personaTuning=i)}return t.testerPersona&&n.has(t.testerPersona)&&(t.testerPersona="__active__"),t}async function ve(){let e=await It("settings");return Xe(e)}async function Ye(e){let n={...await ve(),...e};"calmAnimations"in e&&(n.safeMode=!!e.calmAnimations,n.reducedMotion=!!e.calmAnimations,n.screenShake=!e.calmAnimations);let i=Xe(n);return await Ge("settings",i),i}async function Qe(e){await Ge("lastWin",e)}var Ke=new Set(["impact","brush","serif","mono","clean"]),Je=["builtin:","tts:","assets/","idb:","data:image/"],Ze=["builtin:","tts:","assets/","idb:","data:audio/"],Te=new Set(["rocket","thunderstorm","tornado","volcanic-eruption","earthquake","tsunami","blizzard","meteor-shower","sandstorm","aurora-night","lunar-landing","orbital-sunrise","ocean-sunset","mountain-sunrise","hyperspace-jump","deep-sea","neon-coast-sunset","palm-street-night","getaway-drive","beachfront-cruise","skyline-searchlights","none"]),zt=2*1024*1024,Bt=5*1024*1024,Ot=8*1024*1024;function O(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function ee(e){if(typeof e!="string"||!e.trim()||e.length>60)return!1;let t=e.trim().toLowerCase();return t.includes("<")||t.includes(">")||t.includes("url")||t.includes("javascript")||t.includes("expression")||t.includes("(")&&!/^(rgb|rgba|hsl|hsla)\(/.test(t)?!1:typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("color",e):/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)||/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)?!0:new Set(["transparent","currentcolor","black","white","red","green","blue","yellow","orange","purple","gray","grey","cyan","magenta","silver","maroon","navy","teal","olive","lime","aqua","fuchsia","gold","indigo","pink","violet","crimson","coral","khaki","plum","salmon","tan","turquoise","lavender","beige","azure","ivory","wheat"]).has(t)}function et(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let n=e.slice(t+1).replace(/\s/g,""),i=n.endsWith("==")?2:n.endsWith("=")?1:0;return Math.max(0,Math.floor(n.length*3/4)-i)}function Se(e){if(typeof e!="string")return!0;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("file:")||t.startsWith("javascript:")||t.startsWith("blob:")}function tt(e,t,n){if(e==null)return;if(typeof e=="string"){!Te.has(e)&&!/^[a-z0-9-]{2,40}$/.test(e)&&n.push(`${t} must be a known scene engine or valid identifier`);return}if(typeof e!="object"||Array.isArray(e)){n.push(`${t} must be a string or object`);return}let i=e.engine||e.id;i!==void 0&&(typeof i!="string"||!Te.has(i)&&!/^[a-z0-9-]{2,40}$/.test(i))&&n.push(`${t}.engine must be one of: ${[...Te].join(", ")}`),e.intensity!==void 0&&(typeof e.intensity!="number"||e.intensity<0||e.intensity>1)&&n.push(`${t}.intensity must be a number between 0 and 1`);let r=(s,o)=>{if(!(!s||typeof s!="object"))for(let[a,c]of Object.entries(s))typeof c=="string"?(O(c)&&n.push(`${o}.${a} must not contain HTML markup or tags`),Se(c)&&n.push(`${o}.${a} contains disallowed URL scheme`)):typeof c=="object"&&c!==null&&r(c,`${o}.${a}`)};r(e,t)}function Vt(e,t,n){if(e!=null){if(typeof e!="object"||Array.isArray(e)){n.push(`${t} must be an object`);return}e.particles!==void 0&&(typeof e.particles!="string"||O(e.particles))&&n.push(`${t}.particles must be a string without HTML markup`),e.density!==void 0&&(typeof e.density!="number"||e.density<0||e.density>5)&&n.push(`${t}.density must be a number between 0 and 5`)}}function ke(e){let t=[];if(!e||typeof e!="object"||Array.isArray(e))return{ok:!1,errors:["Theme is not an object"]};if(e.schema!==1&&e.schema!==1.1&&e.schema!=="1.1"&&t.push("schema must be 1 or 1.1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>40?t.push("name must not exceed 40 characters"):O(e.name)&&t.push("name must not contain HTML markup or tags"),e.description!==void 0&&(typeof e.description!="string"||!e.description.trim()?t.push("description must be a non-empty string"):e.description.length>200?t.push("description must not exceed 200 characters"):O(e.description)&&t.push("description must not contain HTML markup or tags")),e.author!==void 0&&(typeof e.author!="string"||!e.author.trim()?t.push("author must be a non-empty string"):e.author.length>40?t.push("author must not exceed 40 characters"):O(e.author)&&t.push("author must not contain HTML markup or tags")),e.version!==void 0&&(typeof e.version!="string"||e.version.length>20)&&t.push("version must be a string up to 20 characters"),e.tags!==void 0)if(!Array.isArray(e.tags)||e.tags.some(i=>typeof i!="string"))t.push("tags must be an array of strings");else if(e.tags.length>20)t.push("tags must not contain more than 20 items");else for(let i of e.tags)!i.trim()||i.length>30?t.push("each tag must be 1 to 30 characters"):O(i)&&t.push("tags must not contain HTML markup or tags");e.scene!==void 0&&tt(e.scene,"scene",t);let n=0;for(let i of["accepted","rejected"]){let r=e[i];if(!r||typeof r!="object"||Array.isArray(r)){t.push(`${i} section is missing or invalid`);continue}if(r.scene!==void 0&&tt(r.scene,`${i}.scene`,t),r.motion!==void 0&&Vt(r.motion,`${i}.motion`,t),!r.strip||typeof r.strip!="object"||Array.isArray(r.strip)){t.push(`${i}.strip is required`);continue}if(!r.strip.text||typeof r.strip.text!="object"||Array.isArray(r.strip.text))t.push(`${i}.strip.text is required`);else{let s=r.strip.text;typeof s.main!="string"||!s.main.trim()?t.push(`${i}.strip.text.main is required`):s.main.length>60?t.push(`${i}.strip.text.main must not exceed 60 characters`):O(s.main)&&t.push(`${i}.strip.text.main must not contain HTML markup or tags`),s.sub!==void 0&&(typeof s.sub!="string"?t.push(`${i}.strip.text.sub must be a string`):s.sub.length>100?t.push(`${i}.strip.text.sub must not exceed 100 characters`):O(s.sub)&&t.push(`${i}.strip.text.sub must not contain HTML markup or tags`)),s.subFallback!==void 0&&(typeof s.subFallback!="string"?t.push(`${i}.strip.text.subFallback must be a string`):s.subFallback.length>60?t.push(`${i}.strip.text.subFallback must not exceed 60 characters`):O(s.subFallback)&&t.push(`${i}.strip.text.subFallback must not contain HTML markup or tags`)),s.font!==void 0&&!Ke.has(s.font)&&t.push(`${i}.strip.text.font must be one of: ${[...Ke].join(", ")}`),s.color!==void 0&&!ee(s.color)&&t.push(`${i}.strip.text.color must be a valid, safe CSS color`)}if(r.strip.background!==void 0){let s=r.strip.background;if(!s||typeof s!="object"||Array.isArray(s))t.push(`${i}.strip.background must be an object`);else if(s.type==="gradient")if(s.angle!==void 0&&(typeof s.angle!="number"||s.angle<0||s.angle>360)&&t.push(`${i}.strip.background.angle must be between 0 and 360`),!Array.isArray(s.stops)||s.stops.length<2||s.stops.length>6)t.push(`${i}.strip.background.stops must be an array of 2 to 6 colors`);else for(let o of s.stops)ee(o)||t.push(`${i}.strip.background stop '${o}' is not a valid CSS color`);else s.type==="solid"||s.value?(!s.value||!ee(s.value))&&t.push(`${i}.strip.background.value must be a valid CSS color`):t.push(`${i}.strip.background.type must be 'solid' or 'gradient'`)}if(r.strip.accentColor!==void 0&&!ee(r.strip.accentColor)&&t.push(`${i}.strip.accentColor must be a valid, safe CSS color`),r.strip.image!==void 0&&r.strip.image!==null){let s=r.strip.image;if(!s||typeof s!="object"||Array.isArray(s))t.push(`${i}.strip.image must be an object or null`);else if(s.position!==void 0&&s.position!=="left"&&s.position!=="right"&&t.push(`${i}.strip.image.position must be 'left' or 'right'`),typeof s.src!="string"||!s.src.trim())t.push(`${i}.strip.image.src is required`);else if(Se(s.src))t.push(`${i}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Je.some(o=>s.src.startsWith(o)))t.push(`${i}.strip.image.src prefix must be one of: ${Je.join(", ")}`);else if(s.src.startsWith("data:image/")){let o=et(s.src);if(n+=o,o>zt&&t.push(`${i}.strip.image exceeds 2 MB limit (${Math.round(o/1024)} KB)`),s.src.startsWith("data:image/svg+xml"))try{let a=s.src.indexOf(","),c=atob(s.src.slice(a+1));/<script|onload|onerror|onclick|javascript:/i.test(c)&&t.push(`${i}.strip.image SVG contains executable scripts or event handlers`)}catch{t.push(`${i}.strip.image invalid base64 SVG data`)}}}if(r.overlay!==void 0&&(!r.overlay||typeof r.overlay!="object"||Array.isArray(r.overlay)?t.push(`${i}.overlay must be an object`):r.overlay.tint!==void 0&&!ee(r.overlay.tint)&&t.push(`${i}.overlay.tint must be a valid CSS color`)),r.sound!==void 0){if(!r.sound||typeof r.sound!="object"||Array.isArray(r.sound))t.push(`${i}.sound must be an object`);else if(r.sound.volume!==void 0&&(typeof r.sound.volume!="number"||r.sound.volume<0||r.sound.volume>1)&&t.push(`${i}.sound.volume must be between 0 and 1`),r.sound.sources!==void 0)if(!Array.isArray(r.sound.sources))t.push(`${i}.sound.sources must be an array`);else if(r.sound.sources.length>10)t.push(`${i}.sound.sources cannot exceed 10 items`);else for(let s of r.sound.sources){let o=typeof s=="string"?s:s?.src;if(typeof o!="string"||!o.trim()){t.push(`${i}.sound.sources item requires a non-empty 'src'`);continue}if(Se(o))t.push(`${i}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Ze.some(a=>o.startsWith(a)))t.push(`${i}.sound.sources item prefix must be one of: ${Ze.join(", ")}`);else if(o.startsWith("data:audio/")){let a=et(o);n+=a,a>Bt&&t.push(`${i}.sound.sources audio exceeds 5 MB limit (${Math.round(a/1024)} KB)`)}s&&typeof s=="object"?(s.start!==void 0&&(typeof s.start!="number"||s.start<0)&&t.push(`${i}.sound.sources start must be a non-negative number`),s.end!==void 0&&(typeof s.end!="number"||s.start!==void 0&&s.end<=s.start)&&t.push(`${i}.sound.sources end must be greater than start`),s.volume!==void 0&&(typeof s.volume!="number"||s.volume<0||s.volume>1)&&t.push(`${i}.sound.sources volume must be between 0 and 1`)):typeof s!="string"&&t.push(`${i}.sound.sources items must be strings or source objects`)}}}return n>Ot&&t.push(`Total embedded media (${Math.round(n/(1024*1024))} MB) exceeds 8 MB cap`),{ok:t.length===0,errors:t}}var se=null;async function Nt(){if(se)return se;let e=await(await fetch(chrome.runtime.getURL("themes/index.json"))).json();return se=(await Promise.all(e.themes.map(async n=>(await fetch(chrome.runtime.getURL(`themes/presets/${n}.json`))).json()))).filter(n=>ke(n).ok),se}async function it(e={}){let t=await Nt(),n=(e.customThemes||[]).filter(i=>ke(i).ok);return[...t,...n]}var qt=["accepted","accepted_first_try","accepted_hard","combo_5","combo_10","combo_20","level_up","rank_up","rejected","rejected_time_limit","rejected_memory_limit","rejected_runtime_error","rejected_compile_error","rejected_wrong_answer","rejected_output_limit","mercy"],Wt=["builtin:","assets/","idb:","data:audio/"];function ae(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function Ut(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let n=e.slice(t+1).replace(/\s/g,""),i=n.endsWith("==")?2:n.endsWith("=")?1:0;return Math.max(0,Math.floor(n.length*3/4)-i)}function Ht(e){if(typeof e!="string"||!e.trim())return!1;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("javascript:")||t.startsWith("file:")||t.startsWith("blob:")?!1:Wt.some(n=>t.startsWith(n))}function Ae(e){let t=[];if(!e||typeof e!="object")return{ok:!1,errors:["Persona is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>60?t.push("name cannot exceed 60 characters"):ae(e.name)&&t.push("name cannot contain HTML markup"),e.description&&ae(e.description)&&t.push("description cannot contain HTML markup"),e.direction&&ae(e.direction)&&t.push("direction cannot contain HTML markup"),typeof e.featured<"u"&&typeof e.featured!="boolean"&&t.push("featured must be a boolean"),(!e.tts||typeof e.tts.lang!="string"||!e.tts.lang.trim())&&t.push("tts.lang is required"),!e.lines||typeof e.lines!="object")t.push("lines is required");else{for(let i of["accepted","rejected"])(!Array.isArray(e.lines[i])||!e.lines[i].length)&&t.push(`lines.${i} needs at least one line`);let n=0;for(let[i,r]of Object.entries(e.lines)){if(!qt.includes(i)){t.push(`unknown category: ${i}`);continue}if(!Array.isArray(r)){t.push(`lines.${i} must be an array`);continue}for(let s=0;s<r.length;s++){let o=r[s];if(!o||typeof o.text!="string"&&typeof o.src!="string"){t.push(`lines.${i}[${s}]: each line needs text or src`);continue}if(typeof o.text=="string"&&(o.text.length>120&&t.push(`lines.${i}[${s}]: text exceeds 120 characters`),ae(o.text)&&t.push(`lines.${i}[${s}]: text contains HTML markup`)),typeof o.src=="string"){if(!Ht(o.src))t.push(`lines.${i}[${s}]: src format not allowed (remote URLs prohibited)`);else if(o.src.startsWith("data:audio/")){let a=Ut(o.src);a>3145728&&t.push(`lines.${i}[${s}]: embedded audio exceeds 3 MB limit`),n+=a}}}}n>8388608&&t.push(`Total embedded audio (${(n/1024/1024).toFixed(1)} MB) exceeds 8 MB cap`)}return{ok:t.length===0,errors:t}}var oe=null;async function nt(e={}){if(!oe)try{let i=o=>typeof chrome<"u"&&chrome.runtime?.getURL?chrome.runtime.getURL(o):o,r=await(await fetch(i("voices/index.json"))).json();oe=(await Promise.all(r.personas.map(async o=>(await fetch(i(`voices/personas/${o}.json`))).json()))).filter(o=>Ae(o).ok)}catch(i){console.warn("[LeetCode Effects] Failed to load shipped personas:",i),oe=[]}let t=Array.isArray(e?.customPersonas)?e.customPersonas.filter(i=>Ae(i).ok):[];return[...oe.filter(i=>!t.some(r=>r.id===i.id)),...t]}var V={impact:"Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",brush:"'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",serif:"Georgia, 'Times New Roman', 'Noto Serif JP', serif",mono:"'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",clean:"system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif"};function D(e,t="#ffffff"){return typeof e!="string"||e.length>80?t:typeof CSS>"u"||CSS.supports("color",e)?e:t}function rt(e){if(!e)return"#222222";if(e.type==="gradient"){let t=(Array.isArray(e.stops)?e.stops:[]).slice(0,6).map(i=>D(i,"#444444"));for(;t.length<2;)t.push(t[0]||"#444444");return`linear-gradient(${Number.isFinite(e.angle)?e.angle:90}deg, ${t.join(", ")})`}return D(e.value,"#222222")}var Gt=(e,t=60)=>String(e).slice(0,t);function W(e,t){return Gt(String(e).replace(/\{(\w+)\}/g,(n,i)=>t[i]==null?"\u2014":String(t[i])))}function Xt(e){switch(String(e||"").toLowerCase()){case"easy":return{color:"#00b8a3",bg:"rgba(0, 184, 163, 0.16)",border:"#00b8a3"};case"hard":return{color:"#ff375f",bg:"rgba(255, 55, 95, 0.16)",border:"#ff375f"};case"medium":default:return{color:"#ffc01e",bg:"rgba(255, 192, 30, 0.16)",border:"#ffc01e"}}}function Yt(e){let t=String(e||"").length;return t<=8?64:t<=14?52:t<=22?40:32}function Qt(e){let t=String(e||"").trim();if(!t)return{lines:["LeetCode Problem"],fontSize:40,lineHeight:48};if(t.length<=26)return{lines:[t],fontSize:40,lineHeight:48};let n=t.split(/\s+/);if(n.length>1){let a=Math.ceil(t.length/2),c="",l="";for(let f of n)!c||(c+" "+f).length<=a+4?c=c?`${c} ${f}`:f:l=l?`${l} ${f}`:f;let d=t.length>55?26:t.length>40?30:34,p=d+8;return{lines:[c,l].filter(Boolean),fontSize:d,lineHeight:p}}let i=Math.ceil(t.length/2),r=t.slice(0,i),s=t.slice(i,t.length>55?i+28:t.length),o=t.length>50?26:32;return{lines:[r,s+(t.length>55?"\u2026":"")],fontSize:o,lineHeight:o+8}}function st(e={}){let t=e.width||1200,n=e.height||630,i=e.view||{},r=e.settings||{},s=e.theme||{},o=s.accepted?.strip||s.strip||{background:{type:"solid",value:"#14141a"},accentColor:"#1f4bff",text:{font:"impact",color:"#ffffff",main:"ACCEPTED",sub:"{runtime} \xB7 Beats {runtimePercentile}%"}},a=!!r.hideProblemName,c=a?"LeetCode Problem":i.problem||"LeetCode Problem",l=Qt(c,780),d=i.difficulty||"Medium",p=Xt(d),f=o.text?.main||"ACCEPTED",m=W(f,i)||"ACCEPTED",g=o.text?.font||"impact",w=Yt(m),L=/\{runtimePercentile\}/.test(o.text?.sub||"")&&i.runtimePercentile==null?o.text?.subFallback||i.verdictLabel||"ACCEPTED":o.text?.sub||"ACCEPTED",k=W(L,i),A=i.runtime||"\u2014",x=i.runtimePercentile!=null?`Beats ${i.runtimePercentile}%`:"Runtime",v=i.memoryPercentile!=null?`Beats ${i.memoryPercentile}%`:"Optimal",C=[{label:"RUNTIME",value:A,sub:x},{label:"MEMORY",value:v,sub:"Percentile"}],_=60,y=515,j=82,R=50,$=495,Y=C.map((z,G)=>({...z,x:_+G*(y+R),y:$,width:y,height:j}));return{width:t,height:n,themeId:s.id||"custom",header:{branding:"LEETCODE EFFECTS",problem:{raw:c,hidden:a,lines:l.lines,fontSize:l.fontSize,lineHeight:l.lineHeight,x:60,y:80,maxWidth:780},difficulty:{label:d.toUpperCase(),...p,x:1010,y:62,width:130,height:38}},strip:{cx:t/2,cy:280,width:1500,height:135,angleDeg:-10,background:o.background||{type:"solid",value:"#14141a"},accentColor:D(o.accentColor,"#1f4bff"),textColor:D(o.text?.color,"#ffffff"),fontKey:g,fontStack:V[g]||V.impact,mainText:m,mainFontSize:w,subText:k,subFontSize:19,image:o.image||null,watermarkText:m},stats:Y,footer:{note:"VERIFIED VERDICT \xB7 NO PERSONAL DATA OR CODE"}}}function at(e,t,n=null){if(!t){if(typeof document>"u")return null;t=document.createElement("canvas")}t.width=e.width,t.height=e.height;let i=t.getContext("2d");if(!i)return t;i.fillStyle="#0f1015",i.fillRect(0,0,e.width,e.height);let r=i.createLinearGradient(0,0,e.width,e.height);r.addColorStop(0,"#151722"),r.addColorStop(1,"#090a0e"),i.fillStyle=r,i.fillRect(0,0,e.width,e.height),i.fillStyle="rgba(255, 255, 255, 0.035)";for(let c=12;c<e.width;c+=24)for(let l=12;l<e.height;l+=24)i.beginPath(),i.arc(c,l,1.5,0,Math.PI*2),i.fill();i.font="800 12px system-ui, -apple-system, sans-serif",i.fillStyle="#6f8dff",i.textAlign="left",i.textBaseline="top",i.fillText("LEETCODE EFFECTS \xB7 VICTORY CARD",e.header.problem.x,40),i.font=`900 ${e.header.problem.fontSize}px ${V.clean}`,i.fillStyle="#ffffff";let s=e.header.problem.y;for(let c of e.header.problem.lines)i.fillText(c,e.header.problem.x,s),s+=e.header.problem.lineHeight;let o=e.header.difficulty;i.save(),i.fillStyle=o.bg,i.strokeStyle=o.border,i.lineWidth=2,i.beginPath(),i.roundRect?i.roundRect(o.x,o.y,o.width,o.height,6):i.rect(o.x,o.y,o.width,o.height),i.fill(),i.stroke(),i.font="800 14px monospace",i.fillStyle=o.color,i.textAlign="center",i.textBaseline="middle",i.fillText(o.label,o.x+o.width/2,o.y+o.height/2),i.restore(),i.save(),i.translate(e.strip.cx,e.strip.cy),i.rotate(e.strip.angleDeg*Math.PI/180),i.fillStyle="rgba(0, 0, 0, 0.55)",i.fillRect(-e.strip.width/2,-e.strip.height/2+18,e.strip.width,e.strip.height),i.fillStyle=e.strip.accentColor,i.globalAlpha=.45,i.fillRect(-e.strip.width/2,-e.strip.height/2-14,e.strip.width,3),i.fillRect(-e.strip.width/2,e.strip.height/2+11,e.strip.width,3),i.globalAlpha=1,i.fillRect(-e.strip.width/2,-e.strip.height/2-8,e.strip.width,8),i.fillRect(-e.strip.width/2,e.strip.height/2,e.strip.width,8);let a=e.strip.background;if(a&&a.type==="gradient"&&Array.isArray(a.stops)&&a.stops.length>=2){let l=((Number.isFinite(a.angle)?a.angle:90)-90)*Math.PI/180,d=e.strip.width/2,p=-Math.cos(l)*d,f=-Math.sin(l)*(e.strip.height/2),m=Math.cos(l)*d,g=Math.sin(l)*(e.strip.height/2),w=i.createLinearGradient(p,f,m,g);a.stops.forEach((L,k)=>w.addColorStop(k/(a.stops.length-1),D(L,"#333"))),i.fillStyle=w}else i.fillStyle=D(a?.value||"#14141a");i.fillRect(-e.strip.width/2,-e.strip.height/2,e.strip.width,e.strip.height),i.fillStyle="rgba(255, 255, 255, 0.08)";for(let c=-e.strip.width/2;c<e.strip.width/2;c+=18)for(let l=-e.strip.height/2;l<e.strip.height/2;l+=18)i.beginPath(),i.arc(c,l,1.2,0,Math.PI*2),i.fill();i.strokeStyle="rgba(255, 255, 255, 0.12)",i.lineWidth=1.5;for(let c=-6;c<=6;c++){let l=c*90;i.beginPath(),i.moveTo(l-40,-e.strip.height/2),i.lineTo(l+40,e.strip.height/2),i.stroke()}if(i.font=`italic 900 ${e.strip.mainFontSize*1.5}px ${e.strip.fontStack}`,i.fillStyle="rgba(255, 255, 255, 0.06)",i.textAlign="center",i.textBaseline="middle",i.fillText(e.strip.watermarkText,0,-4),n)try{let l=e.strip.image?.position==="left"?-380:260;i.drawImage(n,l,-120/2,120,120)}catch{}i.font=`italic 900 ${e.strip.mainFontSize}px ${e.strip.fontStack}`,i.fillStyle=e.strip.textColor,i.textAlign="center",i.textBaseline="middle",i.fillText(e.strip.mainText,0,-10),i.font=`700 ${e.strip.subFontSize}px ${V.mono}`,i.fillStyle=e.strip.accentColor,i.fillText(e.strip.subText,0,36),i.restore();for(let c of e.stats)i.save(),i.fillStyle="#181a24",i.strokeStyle="#282b3c",i.lineWidth=2,i.beginPath(),i.roundRect?i.roundRect(c.x,c.y,c.width,c.height,4):i.rect(c.x,c.y,c.width,c.height),i.fill(),i.stroke(),i.font="800 11px system-ui, sans-serif",i.fillStyle="#83879a",i.textAlign="left",i.textBaseline="top",i.fillText(c.label,c.x+14,c.y+12),i.font="900 22px monospace",i.fillStyle="#f1efe8",i.fillText(c.value,c.x+14,c.y+28),i.font="700 11px system-ui, sans-serif",i.fillStyle="#6f8dff",i.fillText(c.sub,c.x+14,c.y+56),i.restore();return i.font="600 11px system-ui, -apple-system, sans-serif",i.fillStyle="#55586b",i.textAlign="center",i.textBaseline="bottom",i.fillText(e.footer.note,e.width/2,612),t}function ot(e){return new Promise(t=>{if(!e||typeof e.toBlob!="function"){t(null);return}e.toBlob(n=>t(n),"image/png")})}function Me(e,t="leetcode-effects-win.png"){if(typeof window>"u"||!e)return;let n=document.body||document.documentElement;if(!n)return;function i(s,o){let a=document.createElement("a");a.href=s,a.download=t,a.style.display="none",n.appendChild(a),a.click(),setTimeout(()=>{a.remove(),o&&o()},1500)}if(typeof FileReader<"u")try{let s=new FileReader;s.onload=()=>{i(s.result)},s.onerror=()=>{let o=URL.createObjectURL(e);i(o,()=>URL.revokeObjectURL(o))},s.readAsDataURL(e);return}catch{}let r=URL.createObjectURL(e);i(r,()=>URL.revokeObjectURL(r))}async function ct(e,t="leetcode-effects-win.png"){if(typeof navigator<"u"&&navigator.clipboard?.write&&typeof ClipboardItem<"u")try{let n=new ClipboardItem({"image/png":e});return await navigator.clipboard.write([n]),{success:!0,method:"clipboard"}}catch(n){console.warn("[LeetCode Effects] Clipboard write failed, falling back to download:",n)}return Me(e,t),{success:!0,method:"download"}}var Kt="leetcode-effects",Ce="assets";function Jt(){return new Promise((e,t)=>{let n=indexedDB.open(Kt,1);n.onupgradeneeded=()=>n.result.createObjectStore(Ce),n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error)})}var Le=new Map;async function U(e){if(!e||typeof e!="string")return null;if(Le.has(e))return Le.get(e);let t=null;try{if(e.startsWith("data:image/")||e.startsWith("data:audio/"))t=e;else if(e.startsWith("idb:")){let n=await Jt(),i=await new Promise(r=>{let s=n.transaction(Ce).objectStore(Ce).get(e.slice(4));s.onsuccess=()=>r(s.result),s.onerror=()=>r(null)});i&&(t=URL.createObjectURL(i))}else e.startsWith("assets/")&&(t=chrome.runtime.getURL(e))}catch{return null}return t&&Le.set(e,t),t}async function Zt(e){if(!e||typeof Image>"u")return null;let t=await U(e);return t?new Promise(n=>{let i=new Image;i.crossOrigin="anonymous",i.onload=()=>n(i),i.onerror=()=>n(null),i.src=t}):null}async function lt(e={}){let{theme:t={},view:n={},settings:i={},container:r=document.body,onClose:s=()=>{}}=e,o={...i},a=await Zt(t.accepted?.strip?.image?.src||t.strip?.image?.src),c=document.createElement("div");c.className="share-modal-overlay",c.style.cssText=`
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
  `;let p=document.createElement("div"),f=document.createElement("h3");f.textContent="Share Victory Card",f.style.cssText="margin:0;font-size:18px;font-weight:900;letter-spacing:.02em;text-transform:uppercase;";let m=document.createElement("p");m.textContent="1200x630 PNG \xB7 No usernames or personal code",m.style.cssText="margin:2px 0 0;font-size:11px;color:#8f92a3;",p.append(f,m);let g=document.createElement("button");g.type="button",g.textContent="\u2715",g.setAttribute("aria-label","Close dialog"),g.style.cssText=`
    background: none; border: none; color: #f1efe8; font-size: 20px;
    font-weight: bold; cursor: pointer; padding: 4px 8px; line-height: 1;
  `,d.append(p,g);let w=document.createElement("div");w.style.cssText="padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;";let L=document.createElement("label");L.style.cssText=`
    display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700;
    cursor: pointer; user-select: none;
  `;let k=document.createElement("input");k.type="checkbox",k.checked=!!o.hideProblemName;let A=document.createElement("span");A.textContent="Hide problem name (Privacy Mode)",L.append(k,A);let x=document.createElement("div");x.style.cssText=`
    background: #090a0f; border: 2px solid #282a36; border-radius: 4px;
    display: flex; justify-content: center; align-items: center; overflow: hidden;
    box-shadow: inset 0 2px 8px rgba(0,0,0,0.6);
  `;let v=document.createElement("img");v.alt="Share card preview",v.style.cssText="width: 100%; height: auto; display: block; border-radius: 2px;",x.appendChild(v);let C=document.createElement("div");C.style.cssText=`
    display: none; padding: 8px 12px; font-size: 12px; font-weight: 700;
    border-radius: 3px; text-align: center;
  `,w.append(L,x,C);let _=document.createElement("div");_.style.cssText=`
    display: flex; justify-content: flex-end; align-items: center; gap: 10px;
    padding: 12px 18px; border-top: 2px solid #282a36; background: #1c1d26;
  `;let y=document.createElement("button");y.type="button",y.textContent="Copy Image",y.style.cssText=`
    background: #1f4bff; color: #fff; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `;let j=document.createElement("button");j.type="button",j.textContent="Download PNG",j.style.cssText=`
    background: #2a2d3d; color: #f1efe8; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `,_.append(j,y),l.append(d,w,_),c.appendChild(l),r.appendChild(c);try{l.focus()}catch{}let R=null,$=null,z=`leetcode-${n.slug||"problem"}-win.png`;async function G(){let b=st({theme:t,view:n,settings:o}),T=document.createElement("canvas");at(b,T,a),R=await ot(T),R&&($&&URL.revokeObjectURL($),$=URL.createObjectURL(R),v.src=$)}await G();function N(b,T=!1){C.style.display="block",C.textContent=b,C.style.background=T?"#ff375f":"#00b8a3",C.style.color="#fff",setTimeout(()=>{C.style.display="none"},4e3)}k.addEventListener("change",async b=>{o.hideProblemName=b.target.checked;try{await Ye({hideProblemName:b.target.checked})}catch{}await G()}),y.addEventListener("click",async()=>{if(!R)return;y.disabled=!0;let b=await ct(R,z);y.disabled=!1,b.method==="clipboard"?N("Copied image to clipboard!"):N("Saved PNG to downloads (clipboard unavailable)")}),j.addEventListener("click",()=>{R&&(Me(R,z),N("Downloaded PNG!"))});function q(){window.removeEventListener("keydown",P,!0),$&&(URL.revokeObjectURL($),$=null),c.remove(),s()}function P(b){b.key==="Escape"&&(b.preventDefault(),b.stopPropagation(),q())}return g.addEventListener("click",b=>{b.preventDefault(),b.stopPropagation(),q()}),c.addEventListener("click",b=>{b.target===c&&(b.preventDefault(),b.stopPropagation(),q())}),window.addEventListener("keydown",P,!0),{close:q}}var I=null,Ee=null;function dt(e,t,n){I&&(clearTimeout(Ee),I.remove(),I=null);let i=document.body||document.documentElement;if(!i)return;I=document.createElement("div"),I.id="leetcode-effects-share-host",I.style.cssText="position:fixed;bottom:24px;left:24px;z-index:2147483646;pointer-events:none;";let r=I.attachShadow({mode:"closed"}),s=document.createElement("style");s.textContent=`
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
  `;let o=document.createElement("div");o.className="share-pill",o.setAttribute("role","status");let a=document.createElement("span");a.className="pill-label",a.textContent="Solved!";let c=document.createElement("button");c.type="button",c.className="share-btn",c.textContent="Share Win";let l=document.createElement("button");l.type="button",l.className="dismiss-btn",l.textContent="\u2715",l.title="Dismiss",o.append(a,c,l),r.append(s,o),i.appendChild(I);function d(){clearTimeout(Ee),I&&(I.remove(),I=null)}l.addEventListener("click",d),c.addEventListener("click",()=>{d(),lt({theme:e,view:t,settings:n,container:document.body||document.documentElement,onClose:()=>{}})}),Ee=setTimeout(d,8e3)}function ei(){let e=new Map,t=0;return{recordSubmission(n,i){let r=n||"unknown",s=(e.get(r)||0)+1;return e.set(r,s),i==="accepted"?t=0:t+=1,{attempt:s,failuresInARow:t,isMercy:i!=="accepted"&&t>=5}},getAttemptCount(n){return e.get(n||"unknown")||0},getFailuresInARow(){return t},reset(){e.clear(),t=0}}}var ut=ei();var ti=["samantha","victoria","karen","moira","tessa","fiona","kyoko","nanami","ayumi","haruka","sayaka","amelie","anna","milena","lekha","ava","allison","serena","susan","veena","heera","kalpana","yuna","sun-hi","zira","hazel","eva","katja","hortense","julie","hedda","elsa","helena","cosimo","chitra","libby","sonia","maisie","kate","stephanie","mia","alice","google uk english female","google us english","google \u65E5\u672C\u8A9E","google fran\xE7ais","google espa\xF1ol","google deutsch","google \u0939\u093F\u0928\u094D\u0926\u0940","google \uD55C\uAD6D\uC758","#female"],ii=["daniel","alex","fred","otoya","ichiro","keita","sinji","thomas","tarik","yuri","rishi","tom","oliver","david","mark","george","richard","james","ravi","hemant","stefan","paul","valluvar","madhur","seung","google uk english male","#male"];function pt(e){let t=e.toLowerCase();return/\b(female|woman|girl)\b/.test(t)?!0:ti.some(n=>t.includes(n))}function ni(e){let t=e.toLowerCase();return pt(e)?!1:/\b(male|man|boy)\b/.test(t)?!0:ii.some(n=>t.includes(n))}function ft(e){return String(e||"").toLowerCase().replace(/_/g,"-")}function ri(e){if(!e)return!1;let t=String(e.name||"").toLowerCase();return t.includes("natural")||t.includes("neural")||t.includes("online")||t.includes("premium")||t.includes("enhanced")}var si=["sonia","libby","maisie","google uk english female","google english uk","serena","kate","samantha","allison","ava","stephanie","oliver"],ai=["espeak","festival","compact","desktop","klatt","mbrola"];function oi(e,t={}){let n=ft(t.lang||"en-US"),i=n.split("-")[0],r=ft(e.lang),s=r.split("-")[0],o=String(e.name||"").toLowerCase(),a=0;if(r===n)a+=20;else if(s===i)a+=10;else return-1;for(let d of t.hints||[]){let p=String(d||"").toLowerCase().trim();p&&o.includes(p)&&(a+=8)}let c=pt(o),l=ni(o);return t.gender==="female"?c?a+=6:l&&(a-=6):t.gender==="male"&&(l?a+=6:c&&(a-=6)),ri(e)&&(a+=14),si.some(d=>o.includes(d))&&(a+=6),ai.some(d=>o.includes(d))&&(a-=15),n==="en-gb"&&(o.includes("uk")||o.includes("united kingdom")||o.includes("great britain")||o.includes("british"))&&(a+=4),e.localService&&(a+=2),a}function mt(e,t={}){if(!Array.isArray(e)||!e.length)return null;let n=null,i=-1;for(let r of e){if(!r||t.localOnly&&r.localService===!1)continue;let s=oi(r,t);s>i&&(n=r,i=s)}return n}function ht(e,t=null,n=Math.random){if(!Array.isArray(e)||e.length===0)return null;if(e.length===1)return e[0];let i=c=>c&&typeof c=="object"?c.src:c,r=i(t),s=e.filter(c=>i(c)!==r),o=s.length>0?s:e,a=Math.floor(n()*o.length);return o[a]}var M=null,gt=!1,F=null,S=null,te=new Set,H=new Set,ue=new Set,yt=null;function bt(e){gt||(gt=!0,console.debug("[LeetCode Effects] sound blocked or failed:",e))}function ci(e){if(!F&&typeof e.createDynamicsCompressor=="function")try{F=e.createDynamicsCompressor(),F.threshold.setValueAtTime(-12,e.currentTime),F.knee.setValueAtTime(10,e.currentTime),F.ratio.setValueAtTime(12,e.currentTime),F.attack.setValueAtTime(.003,e.currentTime),F.release.setValueAtTime(.25,e.currentTime),F.connect(e.destination)}catch{F=null}if(!S&&typeof e.createGain=="function")try{S=e.createGain(),S.gain.setValueAtTime(1,e.currentTime),F?S.connect(F):S.connect(e.destination)}catch{S=null}}function xt(){return!M&&typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)&&(M=new(window.AudioContext||window.webkitAudioContext)),M&&M.state==="suspended"&&M.resume().catch(e=>bt(e)),M&&ci(M),M}function u(e,t,{f:n,t:i=0,d:r=.2,type:s="sine",g:o=.5,slideTo:a=null}){let c=e.createOscillator(),l=e.createGain();c.type=s,c.frequency.setValueAtTime(n,e.currentTime+i),a&&c.frequency.exponentialRampToValueAtTime(Math.max(1,a),e.currentTime+i+r),l.gain.setValueAtTime(1e-4,e.currentTime+i),l.gain.exponentialRampToValueAtTime(o,e.currentTime+i+.015),l.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+i+r),c.connect(l).connect(t),c.start(e.currentTime+i),c.stop(e.currentTime+i+r+.05)}function h(e,t,{t:n=0,d:i=.2,g:r=.4,filterFreq:s=null,filterType:o="lowpass"}){let a=e.createBuffer(1,Math.floor(e.sampleRate*i),e.sampleRate),c=a.getChannelData(0);for(let p=0;p<c.length;p++)c[p]=(Math.random()*2-1)*(1-p/c.length);let l=e.createBufferSource(),d=e.createGain();if(l.buffer=a,d.gain.setValueAtTime(1e-4,e.currentTime+n),d.gain.exponentialRampToValueAtTime(r,e.currentTime+n+.01),d.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+n+i),s){let p=e.createBiquadFilter();p.type=o,p.frequency.setValueAtTime(s,e.currentTime+n),l.connect(p).connect(d).connect(t)}else l.connect(d).connect(t);l.start(e.currentTime+n)}var wt={"victory-rise":(e,t)=>[523,659,784,1047].forEach((n,i)=>u(e,t,{f:n,t:i*.09,d:.35,type:"square",g:.22})),"victory-chime":(e,t)=>[880,1320,1760].forEach((n,i)=>u(e,t,{f:n,t:i*.12,d:.7,type:"sine",g:.3})),"ko-hit":(e,t)=>{h(e,t,{d:.25,g:.6}),u(e,t,{f:140,d:.5,type:"sawtooth",g:.6,slideTo:40}),u(e,t,{f:880,t:.18,d:.5,type:"triangle",g:.3})},"level-up":(e,t)=>[392,523,659,784,1047,1319].forEach((n,i)=>u(e,t,{f:n,t:i*.07,d:.25,type:"triangle",g:.3})),"defeat-down":(e,t)=>[392,349,311,262].forEach((n,i)=>u(e,t,{f:n,t:i*.18,d:.4,type:"sawtooth",g:.22})),"defeat-buzz":(e,t)=>{u(e,t,{f:110,d:.5,type:"square",g:.3}),u(e,t,{f:104,d:.5,type:"square",g:.3})},glitch:(e,t)=>{for(let n=0;n<6;n++)h(e,t,{t:n*.05,d:.04,g:.25}),u(e,t,{f:200+Math.random()*1200,t:n*.05,d:.04,type:"square",g:.15})},fanfare:(e,t)=>{[{f:261.6,t:0,d:.18,type:"triangle",g:.3},{f:329.6,t:.09,d:.18,type:"triangle",g:.3},{f:392,t:.18,d:.18,type:"triangle",g:.3},{f:523.3,t:.28,d:.55,type:"sawtooth",g:.35},{f:659.3,t:.32,d:.5,type:"sawtooth",g:.25},{f:1046.5,t:.36,d:.7,type:"sine",g:.3}].forEach(i=>u(e,t,i))},"power-up":(e,t)=>{u(e,t,{f:220,slideTo:1320,t:0,d:.45,type:"sawtooth",g:.3}),u(e,t,{f:440,slideTo:1760,t:.05,d:.45,type:"sine",g:.25});for(let n=0;n<5;n++)u(e,t,{f:880+n*220,t:.15+n*.05,d:.1,type:"triangle",g:.2})},"katana-slash":(e,t)=>{h(e,t,{t:0,d:.18,g:.7,filterFreq:1800,filterType:"highpass"}),u(e,t,{f:2800,slideTo:600,t:.02,d:.16,type:"sawtooth",g:.45}),u(e,t,{f:1400,t:.08,d:.3,type:"sine",g:.25})},"coin-cascade":(e,t)=>{[{f1:987,f2:1318,t:0},{f1:1108,f2:1480,t:.1},{f1:1244,f2:1661,t:.2},{f1:1318,f2:2093,t:.3}].forEach(({f1:i,f2:r,t:s})=>{u(e,t,{f:i,t:s,d:.12,type:"sine",g:.25}),u(e,t,{f:r,t:s+.04,d:.25,type:"square",g:.2})})},"boss-ko":(e,t)=>{h(e,t,{t:0,d:.4,g:.75}),u(e,t,{f:110,slideTo:28,t:0,d:.7,type:"sawtooth",g:.7}),u(e,t,{f:60,slideTo:22,t:.05,d:1,type:"sine",g:.8}),u(e,t,{f:1760,slideTo:220,t:.12,d:.6,type:"triangle",g:.25})},"airhorn-burst":(e,t)=>{[0,.14,.28].forEach(i=>{u(e,t,{f:466.16,t:i,d:.11,type:"sawtooth",g:.35}),u(e,t,{f:587.33,t:i,d:.11,type:"square",g:.25}),u(e,t,{f:698.46,t:i,d:.11,type:"sawtooth",g:.25}),u(e,t,{f:932.33,t:i,d:.11,type:"sine",g:.2})})},"dramatic-sting":(e,t)=>{u(e,t,{f:130.81,t:0,d:.7,type:"sawtooth",g:.4}),u(e,t,{f:155.56,t:0,d:.7,type:"sawtooth",g:.4}),u(e,t,{f:185,t:0,d:.7,type:"sawtooth",g:.4}),u(e,t,{f:65.41,slideTo:30,t:0,d:.8,type:"sine",g:.6}),h(e,t,{t:0,d:.2,g:.3})},"sad-trombone":(e,t)=>{[{f:293.66,slideTo:277.18,t:0,d:.28},{f:277.18,slideTo:261.63,t:.32,d:.28},{f:261.63,slideTo:246.94,t:.64,d:.32},{f:246.94,slideTo:185,t:1,d:.65}].forEach(i=>u(e,t,{...i,type:"sawtooth",g:.28}))},"record-scratch":(e,t)=>{h(e,t,{t:0,d:.08,g:.6,filterFreq:1200,filterType:"bandpass"}),u(e,t,{f:900,slideTo:180,t:.02,d:.12,type:"sawtooth",g:.4}),h(e,t,{t:.12,d:.14,g:.7,filterFreq:700,filterType:"lowpass"}),u(e,t,{f:550,slideTo:90,t:.14,d:.15,type:"square",g:.35})},heartbeat:(e,t)=>{u(e,t,{f:65,slideTo:40,t:0,d:.16,type:"sine",g:.7}),u(e,t,{f:52,slideTo:34,t:.22,d:.18,type:"sine",g:.6})},thunder:(e,t)=>{h(e,t,{t:0,d:.18,g:.85}),h(e,t,{t:.08,d:1.1,g:.6,filterFreq:320,filterType:"lowpass"}),u(e,t,{f:75,slideTo:25,t:.04,d:.9,type:"triangle",g:.5})},"laser-blast":(e,t)=>{u(e,t,{f:2400,slideTo:120,t:0,d:.22,type:"sawtooth",g:.4}),u(e,t,{f:1800,slideTo:90,t:.03,d:.2,type:"sine",g:.3})},"pixel-jump":(e,t)=>{u(e,t,{f:160,slideTo:640,t:0,d:.15,type:"square",g:.3})},"retro-game-over":(e,t)=>{[{f:523.25,t:0,d:.18},{f:392,t:.18,d:.18},{f:311.13,t:.36,d:.22},{f:261.63,t:.58,d:.45}].forEach(i=>u(e,t,{...i,type:"square",g:.25}))},"magic-sparkle":(e,t)=>{[1046.5,1318.5,1567.98,2093,2637].forEach((n,i)=>{u(e,t,{f:n,t:i*.07,d:.35,type:"sine",g:.25})})},"sub-drop":(e,t)=>{u(e,t,{f:130,slideTo:32,t:0,d:.85,type:"sine",g:.8})},"zen-gong":(e,t)=>{[185,370,555,925].forEach((n,i)=>{u(e,t,{f:n,t:0,d:1.4-i*.2,type:"sine",g:.35/(i+1)})}),h(e,t,{t:0,d:.08,g:.3,filterFreq:600,filterType:"lowpass"})},"speed-whoosh":(e,t)=>{h(e,t,{t:0,d:.28,g:.5,filterFreq:1400,filterType:"bandpass"}),u(e,t,{f:280,slideTo:720,t:0,d:.15,type:"sine",g:.2}),u(e,t,{f:720,slideTo:180,t:.15,d:.15,type:"sine",g:.15})},"buzzer-deny":(e,t)=>{u(e,t,{f:115,t:0,d:.38,type:"sawtooth",g:.35}),u(e,t,{f:122,t:0,d:.38,type:"sawtooth",g:.35})},"applause-burst":(e,t)=>{h(e,t,{t:0,d:.85,g:.45,filterFreq:2200,filterType:"bandpass"});for(let n=0;n<6;n++)u(e,t,{f:600+Math.random()*400,t:.1+n*.1,d:.08,type:"triangle",g:.15})},"combo-ping":(e,t)=>{u(e,t,{f:1760,slideTo:1700,t:0,d:.22,type:"sine",g:.35}),u(e,t,{f:3520,t:0,d:.08,type:"triangle",g:.15})},"cyber-glitch":(e,t)=>{for(let n=0;n<7;n++){let i=180+n*230%1600;u(e,t,{f:i,t:n*.04,d:.035,type:n%2===0?"square":"sawtooth",g:.2}),h(e,t,{t:n*.04,d:.03,g:.18})}},"weather-thunder":(e,t)=>{h(e,t,{t:0,d:.15,g:.8}),h(e,t,{t:.05,d:1.4,g:.65,filterFreq:260,filterType:"lowpass"}),u(e,t,{f:80,slideTo:22,t:.04,d:1.2,type:"triangle",g:.55}),u(e,t,{f:45,slideTo:18,t:.2,d:1.5,type:"sine",g:.6})},"weather-rain":(e,t)=>{h(e,t,{t:0,d:1.2,g:.35,filterFreq:2400,filterType:"bandpass"});for(let n=0;n<6;n++)h(e,t,{t:n*.15,d:.08,g:.2,filterFreq:3200,filterType:"highpass"})},"weather-wind-howl":(e,t)=>{h(e,t,{t:0,d:1.5,g:.4,filterFreq:600,filterType:"bandpass"}),u(e,t,{f:380,slideTo:520,t:.1,d:.8,type:"sine",g:.2}),u(e,t,{f:520,slideTo:340,t:.8,d:.7,type:"sine",g:.2})},"weather-sandstorm":(e,t)=>{h(e,t,{t:0,d:1.4,g:.5,filterFreq:1800,filterType:"highpass"}),h(e,t,{t:.1,d:1.2,g:.35,filterFreq:450,filterType:"lowpass"})},"weather-blizzard":(e,t)=>{h(e,t,{t:0,d:1.6,g:.45,filterFreq:1200,filterType:"bandpass"}),u(e,t,{f:620,slideTo:780,t:.15,d:.7,type:"triangle",g:.18}),u(e,t,{f:780,slideTo:550,t:.85,d:.65,type:"sine",g:.15})},"weather-tornado":(e,t)=>{u(e,t,{f:55,slideTo:35,t:0,d:1.8,type:"sawtooth",g:.5}),h(e,t,{t:0,d:1.8,g:.5,filterFreq:500,filterType:"lowpass"}),u(e,t,{f:440,slideTo:480,t:.4,d:.8,type:"sine",g:.15})},"space-rocket-rumble":(e,t)=>{h(e,t,{t:0,d:.3,g:.7,filterFreq:800,filterType:"bandpass"}),h(e,t,{t:.15,d:1.6,g:.75,filterFreq:220,filterType:"lowpass"}),u(e,t,{f:60,slideTo:32,t:.1,d:1.5,type:"sawtooth",g:.6}),u(e,t,{f:38,slideTo:24,t:.2,d:1.6,type:"sine",g:.7})},"space-thruster":(e,t)=>{h(e,t,{t:0,d:.4,g:.65,filterFreq:1500,filterType:"highpass"}),u(e,t,{f:320,slideTo:80,t:.02,d:.35,type:"sine",g:.3})},"space-orbital-sunrise":(e,t)=>{[261.6,329.6,392,523.3,659.3].forEach((n,i)=>{u(e,t,{f:n,t:i*.12,d:1.2,type:"sine",g:.22/(i*.2+1)})})},"space-lunar-silence":(e,t)=>{u(e,t,{f:55,t:0,d:1.5,type:"sine",g:.4}),u(e,t,{f:1200,t:.3,d:.12,type:"sine",g:.15})},"space-hyperspace":(e,t)=>{u(e,t,{f:110,slideTo:1760,t:0,d:.9,type:"sawtooth",g:.35}),h(e,t,{t:.3,d:.7,g:.5,filterFreq:2200,filterType:"bandpass"}),u(e,t,{f:88,slideTo:30,t:.85,d:.5,type:"sine",g:.6})},"space-warp-hum":(e,t)=>{u(e,t,{f:90,slideTo:120,t:0,d:.7,type:"triangle",g:.35}),u(e,t,{f:120,slideTo:85,t:.7,d:.7,type:"triangle",g:.35})},"city-neon-sunset":(e,t)=>{[220,277.2,329.6,415.3,554.4].forEach((n,i)=>{u(e,t,{f:n,t:i*.08,d:1.1,type:"sawtooth",g:.22})}),u(e,t,{f:110,t:.1,d:1.2,type:"sine",g:.4})},"city-wet-asphalt":(e,t)=>{h(e,t,{t:0,d:1.2,g:.35,filterFreq:1800,filterType:"bandpass"}),h(e,t,{t:.2,d:.5,g:.35,filterFreq:800,filterType:"lowpass"})},"city-getaway-rev":(e,t)=>{u(e,t,{f:65,slideTo:190,t:0,d:.6,type:"sawtooth",g:.5}),h(e,t,{t:.35,d:.4,g:.45,filterFreq:2800,filterType:"bandpass"}),u(e,t,{f:190,slideTo:280,t:.6,d:.5,type:"sawtooth",g:.45})},"city-beachfront-cruise":(e,t)=>{h(e,t,{t:0,d:1.4,g:.3,filterFreq:900,filterType:"lowpass"}),[392,493.9,587.3,784].forEach((n,i)=>{u(e,t,{f:n,t:.15+i*.1,d:.8,type:"sine",g:.2})})},"city-skyline-searchlight":(e,t)=>{for(let n=0;n<6;n++)h(e,t,{t:n*.18,d:.09,g:.35,filterFreq:300,filterType:"lowpass"});u(e,t,{f:140,slideTo:180,t:.1,d:1,type:"sine",g:.3})},"ambience-aurora":(e,t)=>{[440,554.4,659.3,880,1108.7].forEach((n,i)=>{u(e,t,{f:n,t:i*.1,d:1.3,type:"sine",g:.2})})},"ambience-ocean-waves":(e,t)=>{h(e,t,{t:0,d:1.6,g:.4,filterFreq:750,filterType:"lowpass"}),h(e,t,{t:.5,d:1.1,g:.25,filterFreq:2200,filterType:"bandpass"})},"ambience-mountain-breeze":(e,t)=>{h(e,t,{t:0,d:1.4,g:.3,filterFreq:1100,filterType:"bandpass"}),u(e,t,{f:1760,t:.3,d:.08,type:"sine",g:.12}),u(e,t,{f:2349,t:.42,d:.1,type:"sine",g:.1})},"ambience-deep-sea":(e,t)=>{u(e,t,{f:42,t:0,d:1.6,type:"sine",g:.6}),u(e,t,{f:880,t:.4,d:.3,type:"sine",g:.25})},"impact-earthquake":(e,t)=>{h(e,t,{t:0,d:1.5,g:.7,filterFreq:180,filterType:"lowpass"}),u(e,t,{f:55,slideTo:22,t:0,d:1.6,type:"sawtooth",g:.65})},"impact-volcano":(e,t)=>{h(e,t,{t:0,d:.4,g:.85,filterFreq:600,filterType:"lowpass"}),h(e,t,{t:.2,d:1.3,g:.65,filterFreq:250,filterType:"lowpass"}),u(e,t,{f:85,slideTo:26,t:.05,d:1.2,type:"sawtooth",g:.6})},"impact-meteor":(e,t)=>{u(e,t,{f:1800,slideTo:140,t:0,d:.35,type:"sawtooth",g:.4}),h(e,t,{t:.25,d:1.2,g:.8,filterFreq:400,filterType:"lowpass"}),u(e,t,{f:70,slideTo:24,t:.25,d:1.3,type:"sine",g:.7})},"impact-tsunami":(e,t)=>{h(e,t,{t:0,d:1.7,g:.6,filterFreq:500,filterType:"lowpass"}),u(e,t,{f:60,slideTo:35,t:.2,d:1.5,type:"triangle",g:.55})},"zen-bell-wind":(e,t)=>{[261.6,523.3,1046.5].forEach((n,i)=>{u(e,t,{f:n,t:0,d:1.5-i*.3,type:"sine",g:.3/(i+1)})}),h(e,t,{t:.2,d:1,g:.2,filterFreq:900,filterType:"bandpass"})},"hacker-data-burst":(e,t)=>{for(let n=0;n<8;n++)u(e,t,{f:800+n*240%1200,t:n*.04,d:.03,type:"square",g:.15}),h(e,t,{t:n*.04,d:.02,g:.2})},"chiptune-arpeggio":(e,t)=>{[261.6,329.6,392,523.3,659.3,784,1046.5].forEach((n,i)=>{u(e,t,{f:n,t:i*.05,d:.1,type:"square",g:.2})})},"stadium-crowd-cheer":(e,t)=>{h(e,t,{t:0,d:1.4,g:.5,filterFreq:1800,filterType:"bandpass"}),u(e,t,{f:440,t:.1,d:.35,type:"sawtooth",g:.25}),u(e,t,{f:554.4,t:.15,d:.35,type:"sawtooth",g:.25})},"haunted-creak-drone":(e,t)=>{u(e,t,{f:180,slideTo:340,t:0,d:.7,type:"sawtooth",g:.25}),u(e,t,{f:65,t:.2,d:1.3,type:"sine",g:.4})},"fantasy-choir-chime":(e,t)=>{[880,1320,1760].forEach((n,i)=>{u(e,t,{f:n,t:i*.08,d:.6,type:"sine",g:.2})}),[330,392,493.9,659.3].forEach(n=>{u(e,t,{f:n,t:.25,d:1.2,type:"triangle",g:.2})})},"cyber-synth-sweep":(e,t)=>{u(e,t,{f:120,slideTo:40,t:0,d:.5,type:"sawtooth",g:.45}),u(e,t,{f:480,slideTo:140,t:.05,d:.4,type:"square",g:.25})},"vinyl-warm-spin":(e,t)=>{for(let n=0;n<7;n++)h(e,t,{t:n*.12,d:.03,g:.25,filterFreq:1500,filterType:"highpass"});[392,493.9,587.3].forEach(n=>{u(e,t,{f:n,t:.1,d:.9,type:"sine",g:.25})})},"samurai-blade-ring":(e,t)=>{h(e,t,{t:0,d:.12,g:.6,filterFreq:2400,filterType:"highpass"}),u(e,t,{f:2637,t:.02,d:1.2,type:"sine",g:.35}),u(e,t,{f:5274,t:.02,d:.6,type:"sine",g:.15})},"monsoon-thunder-shower":(e,t)=>{h(e,t,{t:0,d:1.5,g:.45,filterFreq:2e3,filterType:"bandpass"}),h(e,t,{t:.4,d:1.1,g:.4,filterFreq:240,filterType:"lowpass"}),u(e,t,{f:55,slideTo:25,t:.4,d:.9,type:"sine",g:.4})}},on=Object.keys(wt),vt=[{id:"victory-rise",label:"Victory Rise",category:"Victory"},{id:"victory-chime",label:"Victory Chime",category:"Victory"},{id:"fanfare",label:"Victory Fanfare",category:"Victory"},{id:"power-up",label:"Power Up",category:"Victory"},{id:"magic-sparkle",label:"Magic Sparkle",category:"Victory"},{id:"applause-burst",label:"Crowd Cheer",category:"Victory"},{id:"stadium-crowd-cheer",label:"Arena Swell",category:"Victory"},{id:"fantasy-choir-chime",label:"Mystic Chime",category:"Victory"},{id:"coin-cascade",label:"Coin Cascade",category:"Arcade"},{id:"pixel-jump",label:"8-Bit Jump",category:"Arcade"},{id:"retro-game-over",label:"8-Bit Game Over",category:"Arcade"},{id:"level-up",label:"Level Up",category:"Arcade"},{id:"chiptune-arpeggio",label:"Chiptune Run",category:"Arcade"},{id:"laser-blast",label:"Laser Blast",category:"Sci-Fi"},{id:"sub-drop",label:"Sub Bass Drop",category:"Sci-Fi"},{id:"glitch",label:"Digital Glitch",category:"Sci-Fi"},{id:"cyber-glitch",label:"Cyber Glitch Burst",category:"Sci-Fi"},{id:"cyber-synth-sweep",label:"Synth Sweep",category:"Sci-Fi"},{id:"hacker-data-burst",label:"Terminal Data",category:"Sci-Fi"},{id:"katana-slash",label:"Katana Slash",category:"Action"},{id:"boss-ko",label:"Boss K.O.",category:"Action"},{id:"ko-hit",label:"Impact Strike",category:"Action"},{id:"speed-whoosh",label:"Speed Whoosh",category:"Action"},{id:"samurai-blade-ring",label:"Blade Ring",category:"Action"},{id:"thunder",label:"Thunder Crash",category:"Dramatic"},{id:"dramatic-sting",label:"Dramatic Sting",category:"Dramatic"},{id:"heartbeat",label:"Heartbeat",category:"Dramatic"},{id:"haunted-creak-drone",label:"Crypt Creak",category:"Dramatic"},{id:"vinyl-warm-spin",label:"Vinyl Spin",category:"Dramatic"},{id:"zen-gong",label:"Zen Temple Gong",category:"Zen"},{id:"combo-ping",label:"Combo Ping",category:"Zen"},{id:"zen-bell-wind",label:"Singing Bowl",category:"Zen"},{id:"defeat-down",label:"Defeat Down",category:"Defeat"},{id:"defeat-buzz",label:"Defeat Buzz",category:"Defeat"},{id:"sad-trombone",label:"Sad Trombone",category:"Comedy"},{id:"record-scratch",label:"Record Scratch",category:"Comedy"},{id:"airhorn-burst",label:"Airhorn Staccato",category:"Comedy"},{id:"buzzer-deny",label:"Access Denied Buzzer",category:"Defeat"},{id:"weather-thunder",label:"Thunder Strike",category:"Weather"},{id:"weather-rain",label:"Rain Shower",category:"Weather"},{id:"weather-wind-howl",label:"Wind Gust",category:"Weather"},{id:"weather-sandstorm",label:"Desert Sandstorm",category:"Weather"},{id:"weather-blizzard",label:"Blizzard Howl",category:"Weather"},{id:"weather-tornado",label:"Tornado Vortex",category:"Weather"},{id:"monsoon-thunder-shower",label:"Monsoon Rain",category:"Weather"},{id:"space-rocket-rumble",label:"Rocket Launch",category:"Space"},{id:"space-thruster",label:"Thruster Burst",category:"Space"},{id:"space-orbital-sunrise",label:"Orbital Sunrise",category:"Space"},{id:"space-lunar-silence",label:"Lunar Horizon",category:"Space"},{id:"space-hyperspace",label:"Hyperspace Jump",category:"Space"},{id:"space-warp-hum",label:"Warp Core",category:"Space"},{id:"city-neon-sunset",label:"Neon Coast Sunset",category:"City"},{id:"city-wet-asphalt",label:"Palm Street Rain",category:"City"},{id:"city-getaway-rev",label:"Getaway Engine",category:"City"},{id:"city-beachfront-cruise",label:"Beachfront Breeze",category:"City"},{id:"city-skyline-searchlight",label:"Skyline Searchlights",category:"City"},{id:"ambience-aurora",label:"Aurora Shimmer",category:"Ambience"},{id:"ambience-ocean-waves",label:"Ocean Surf",category:"Ambience"},{id:"ambience-mountain-breeze",label:"Mountain Dawn",category:"Ambience"},{id:"ambience-deep-sea",label:"Abyssal Depth",category:"Ambience"},{id:"impact-earthquake",label:"Seismic Tremor",category:"Impacts"},{id:"impact-volcano",label:"Volcanic Blast",category:"Impacts"},{id:"impact-meteor",label:"Meteor Impact",category:"Impacts"},{id:"impact-tsunami",label:"Tsunami Surge",category:"Impacts"}],ce=null,le=null;function je(){ce&&(clearInterval(ce),ce=null)}function li(e=10){if(!S||!M||M.state==="closed")return;let t=M.currentTime,n=Math.max(.05,Math.pow(10,-Math.abs(e)/20));try{S.gain.cancelScheduledValues(t),S.gain.setValueAtTime(Math.max(1e-4,S.gain.value),t),S.gain.linearRampToValueAtTime(n,t+.08)}catch{}}function di(){if(!S||!M||M.state==="closed")return;let e=M.currentTime;try{S.gain.cancelScheduledValues(e),S.gain.setValueAtTime(S.gain.value,e),S.gain.linearRampToValueAtTime(1,e+.15)}catch{}}function Tt(e="rain",t={}){if(t.muted)return{stop:()=>{}};let n=xt();if(!n||!S)return{stop:()=>{}};let i=Math.min(1,Math.max(0,(t.volume??.8)*.35));if(i<=0)return{stop:()=>{}};let r=n.createGain(),s=n.currentTime;r.gain.setValueAtTime(1e-4,s),r.gain.linearRampToValueAtTime(i,s+.35),r.connect(S);let o=[],a=String(e||"rain").toLowerCase();try{if(a.includes("rocket")||a.includes("space")||a.includes("launch")){let l=n.createOscillator(),d=n.createGain();l.type="sawtooth",l.frequency.setValueAtTime(45,s),d.gain.setValueAtTime(.35,s),l.connect(d).connect(r),l.start(s),o.push(l,d)}else if(a.includes("thunder")||a.includes("rain")||a.includes("blizzard")||a.includes("sandstorm")){let l=n.createBuffer(1,Math.floor(n.sampleRate*2),n.sampleRate),d=l.getChannelData(0);for(let m=0;m<d.length;m++)d[m]=(Math.random()*2-1)*.5;let p=n.createBufferSource();p.buffer=l,p.loop=!0;let f=n.createBiquadFilter();f.type=a.includes("sandstorm")?"bandpass":"lowpass",f.frequency.setValueAtTime(a.includes("blizzard")?950:650,s),p.connect(f).connect(r),p.start(s),o.push(p,f)}else if(a.includes("city")||a.includes("neon")||a.includes("getaway")||a.includes("drive")){let l=n.createOscillator(),d=n.createBiquadFilter();l.type="sawtooth",l.frequency.setValueAtTime(65,s),d.type="lowpass",d.frequency.setValueAtTime(220,s),l.connect(d).connect(r),l.start(s),o.push(l,d)}else{let l=n.createOscillator();l.type="sine",l.frequency.setValueAtTime(110,s),l.connect(r),l.start(s),o.push(l)}}catch{}let c={gainNode:r,stop:()=>{ue.delete(c);try{let l=n.currentTime;r.gain.cancelScheduledValues(l),r.gain.setValueAtTime(Math.max(1e-4,r.gain.value),l),r.gain.linearRampToValueAtTime(1e-4,l+.15),setTimeout(()=>{for(let d of o){try{d.stop?.()}catch{}try{d.disconnect()}catch{}}try{r.disconnect()}catch{}},180)}catch{}}};return ue.add(c),c}function ui(){for(let e of ue)try{e.stop()}catch{}ue.clear()}function Re(){if(je(),le=null,ui(),M&&M.state!=="closed"){let e=M.currentTime;for(let t of te)try{t.gain.cancelScheduledValues(e),t.gain.setValueAtTime(Math.max(1e-4,t.gain.value),e),t.gain.exponentialRampToValueAtTime(1e-4,e+.06),setTimeout(()=>{try{t.disconnect()}catch{}te.delete(t)},80)}catch{te.delete(t)}}for(let e of H)try{e.pause(),e.currentTime=0}catch{}if(H.clear(),typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}}async function St(e,t={}){if(!e||t.muted||!e.sources?.length)return;let n=Math.min(1,Math.max(0,(t.volume??.8)*(e.volume??1)));if(n<=0)return;let i=ht(e.sources,yt);if(!i)return;yt=i;let r=typeof i=="object"?i.src:i;if(!r)return;let s=typeof i=="object"&&Number.isFinite(i.volume)?i.volume:1,o=Math.min(1,Math.max(0,n*s)),a=typeof i=="object"&&Number.isFinite(i.start)?Math.max(0,i.start):0,c=typeof i=="object"&&Number.isFinite(i.end)?i.end:null;try{if(r.startsWith("builtin:")){let l=r.slice(8),d=wt[l];if(!d)return;let p=xt();if(!p)return;let f=p.createGain();f.gain.setValueAtTime(o,p.currentTime),f.connect(F||p.destination),te.add(f),d(p,f),setTimeout(()=>{try{f.disconnect()}catch{}te.delete(f)},2500)}else if(r.startsWith("tts:"))await de(r.slice(4),{},o);else{let l=await U(r);if(!l)return;let d=new Audio(l);d.volume=o,H.add(d),d.addEventListener("ended",()=>H.delete(d),{once:!0});let p=()=>{c!=null&&d.currentTime>=c&&(d.pause(),H.delete(d),d.removeEventListener("timeupdate",p))};if(a>0||c!=null){d.addEventListener("timeupdate",p);let f=async()=>{a>0&&(d.currentTime=a),await d.play()};d.readyState>=1?await f():d.addEventListener("loadedmetadata",f,{once:!0})}else await d.play()}}catch(l){bt(l)}}var Pe=null;function fi(){if(!("speechSynthesis"in window))return Promise.resolve([]);let e=speechSynthesis.getVoices();return e.length?Promise.resolve(e):(Pe||=new Promise(t=>{let n=setTimeout(()=>{Pe=null,t(speechSynthesis.getVoices())},1500);speechSynthesis.addEventListener("voiceschanged",()=>{clearTimeout(n),t(speechSynthesis.getVoices())},{once:!0})}),Pe)}var ie=(e,t,n)=>Math.min(n,Math.max(t,e));function pi(e="",t=1){let n=String(e||"").trim().length,i=ie(Number(t)||1,.5,2),r=n/(14*i)*2+2.5;return Math.min(20,Math.max(2.5,r))*1e3}async function de(e,t={},n=.8){if(typeof window>"u"||!("speechSynthesis"in window))return;let i=String(e||"").slice(0,160).trim();if(!i)return;let r=await fi(),s=mt(r,t),o=new SpeechSynthesisUtterance(i);s?(o.voice=s,o.lang=s.lang):t.lang&&(o.lang=t.lang),o.pitch=ie(t.pitch??1,0,2),o.rate=ie(t.rate??1,.5,2),o.volume=ie(n,0,1),je();try{speechSynthesis.cancel()}catch{}return new Promise(a=>{let c=!1,l=null,d=null,p=()=>{c||(c=!0,je(),clearTimeout(l),clearTimeout(d),le===o&&(le=null),a())};o.onend=p,o.onerror=p;let f=pi(i,o.rate);l=setTimeout(p,f),d=setTimeout(p,2e4),ce=setInterval(()=>{typeof speechSynthesis<"u"&&speechSynthesis.speaking&&(speechSynthesis.pause(),speechSynthesis.resume())},5e3),le=o;try{speechSynthesis.speak(o)}catch{p()}})}var mi=new Map;async function kt(e,t={}){if(!(!e||t.muted)){li(10);try{let n=ie((t.volume??.8)*(t.voiceVolume??1),0,1),{persona:i,line:r}=e,s=t.personaTuning?.[i?.id]||{},o={...i?.tts||{},...r?.tts||{},pitch:s.pitch??r?.tts?.pitch??i?.tts?.pitch??1,rate:s.rate??r?.tts?.rate??i?.tts?.rate??1,localOnly:t.voiceLocalOnly};if(r?.src)try{let a=mi.get(r.src),c=a?a.src:await U(r.src);if(c)return await new Promise(l=>{let d=!1,p=null,f=setTimeout(()=>g(),2e4),m=new Audio(c);m.volume=n,H.add(m);let g=()=>{d||(d=!0,clearTimeout(p),clearTimeout(f),H.delete(m),l())};m.addEventListener("ended",g,{once:!0}),m.addEventListener("error",()=>{g(),r.text&&de(r.text,o,n)},{once:!0}),m.addEventListener("loadedmetadata",()=>{Number.isFinite(m.duration)&&m.duration>0&&(p=setTimeout(g,(m.duration+1.5)*1e3))},{once:!0}),m.play().catch(()=>{g(),r.text&&de(r.text,o,n)})})}catch{}if(r?.text)return await de(r.text,o,n)}finally{di()}}}function hi(e,t=[]){if(!e||e==="theme")return"Theme's own sound";let n=String(e).replace(/^builtin:/,""),i=vt.find(s=>s.id===n);if(i)return i.label;let r=t.find(s=>s.id===n);return r?r.name:n.split("-").map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join(" ")}function fe(e,t){return e&&e!=="theme"?{sources:[e.startsWith("builtin:")?e:`builtin:${e}`],volume:1}:t||{sources:["builtin:victory-rise"],volume:1}}function At(e={},t=[],n=[]){let i=e.themeMode==="random",r=null;i&&t.length>0?r=t[Math.floor(Math.random()*t.length)]:r=t.find(g=>g.id===e.acceptedThemeId)||t[0]||null;let s=null;i&&t.length>0?s=t[Math.floor(Math.random()*t.length)]:e.separateWinLossThemes?s=t.find(g=>g.id===e.rejectedThemeId)||r:s=r;let o="Standard";i?o="Surprise me (a different theme each time)":e.separateWinLossThemes&&r&&s&&r.id!==s.id?o=`Wins: ${r.name}, Losses: ${s.name}`:r&&(o=r.name);let c=(Array.isArray(e.voiceIds)?e.voiceIds:[]).map(g=>n.find(w=>w.id===g)).filter(Boolean),l;e.voiceEnabled?c.length===0?l="None":c.length===1?l=c[0].name:l=`${c[0].name} and ${c.length-1} more (one is picked each time)`:l="Off";let d=e.soundChoice||"theme",p="Theme's own sound";e.muted?p="Muted":d!=="theme"&&(p=hi(d,e.customSounds||[]));let f=fe(d,r?.accepted?.sound),m=fe(d,s?.rejected?.sound);return{themeMode:i?"random":"fixed",winTheme:r,lossTheme:s,themeDisplay:o,voices:c,voiceDisplay:l,soundChoice:d,soundDisplay:p,winSound:f,lossSound:m,getSoundForVerdict(g,w="accepted"){return d&&d!=="theme"?fe(d,null):w!=="accepted"&&g&&e.verdictSounds?.[g]?{sources:[e.verdictSounds[g]],volume:1}:(w==="accepted"?r:s)?.[w]?.sound||fe("theme",null)}}}var pe=class{constructor({maxFlashesPerSecond:t=3,windowMs:n=1e3,safeMode:i=!1,reducedMotion:r=!1}={}){this.maxFlashes=Math.min(3,Math.max(0,t)),this.windowMs=n,this.safeMode=!!i,this.reducedMotion=!!r,this.flashTimestamps=[]}get isForbidden(){return this.safeMode||this.reducedMotion}canFlash(t=typeof performance<"u"?performance.now():Date.now()){return this.isForbidden?!1:(this._prune(t),this.flashTimestamps.length<this.maxFlashes)}requestFlash(t=typeof performance<"u"?performance.now():Date.now()){return this.canFlash(t)?(this.flashTimestamps.push(t),!0):!1}getSafeIntensity(t=.4){return this.isForbidden?0:Math.max(0,Math.min(.5,t))}reset(){this.flashTimestamps=[]}_prune(t){let n=t-this.windowMs;for(;this.flashTimestamps.length>0&&this.flashTimestamps[0]<=n;)this.flashTimestamps.shift()}};function gi(e="rocket"){switch(e){case"rocket":return"linear-gradient(180deg, #0b132b 0%, #1c2541 45%, #e07a5f 80%, #f4f1de 100%)";case"thunderstorm":return"linear-gradient(180deg, #0d1b2a 0%, #1b263b 50%, #415a77 100%)";case"tornado":return"linear-gradient(180deg, #2b2d42 0%, #4a4e69 60%, #1a1a24 100%)";case"volcanic-eruption":return"linear-gradient(180deg, #1f0808 0%, #3d0c0c 40%, #9e2a2b 75%, #ff5400 100%)";case"earthquake":return"linear-gradient(180deg, #1b1a17 0%, #383329 55%, #605643 100%)";case"tsunami":return"linear-gradient(180deg, #03045e 0%, #0077b6 60%, #0096c7 100%)";case"blizzard":return"linear-gradient(180deg, #1a2238 0%, #495867 55%, #bdc7d0 100%)";case"meteor-shower":return"radial-gradient(ellipse at bottom, #10002b 0%, #0a0118 70%, #030008 100%)";case"sandstorm":return"linear-gradient(180deg, #4a3525 0%, #8c6239 50%, #c49a6c 100%)";case"aurora-night":return"linear-gradient(180deg, #051923 0%, #003554 40%, #006466 75%, #051923 100%)";case"lunar-landing":return"linear-gradient(180deg, #050508 0%, #141419 65%, #2a2a32 100%)";case"orbital-sunrise":return"linear-gradient(180deg, #02020a 0%, #0b1a3a 70%, #ff9e00 95%, #ffffff 100%)";case"ocean-sunset":return"linear-gradient(180deg, #3a0ca3 0%, #7209b7 35%, #f72585 65%, #ff9e00 100%)";case"mountain-sunrise":return"linear-gradient(180deg, #1d3557 0%, #457b9d 40%, #e76f51 85%, #f4a261 100%)";case"hyperspace-jump":return"radial-gradient(circle at center, #240046 0%, #10002b 50%, #030008 100%)";case"deep-sea":return"linear-gradient(180deg, #010b14 0%, #011627 50%, #002845 100%)";case"neon-coast-sunset":return"linear-gradient(180deg, #2b0938 0%, #6d1b7b 35%, #f25f5c 70%, #ffe066 100%)";case"palm-street-night":return"linear-gradient(180deg, #0a0e17 0%, #121c2d 50%, #1f1235 100%)";case"getaway-drive":return"linear-gradient(180deg, #1a0826 0%, #3e1259 45%, #c72c41 85%, #f56a79 100%)";case"beachfront-cruise":return"linear-gradient(180deg, #1b1947 0%, #4d2d7c 40%, #df658b 75%, #ffe194 100%)";case"skyline-searchlights":return"linear-gradient(180deg, #080d1a 0%, #121b2f 60%, #1a2744 100%)";default:return"linear-gradient(180deg, #111 0%, #222 100%)"}}var me=class{constructor({engine:t="rocket",side:n="accepted",settings:i={},container:r=null}={}){this.engine=t,this.side=n,this.settings=i,this.isWin=n==="accepted",this.container=r,this.reduced=!!(i.safeMode||i.reducedMotion),this.flashBudget=new pe({safeMode:i.safeMode,reducedMotion:i.reducedMotion}),this.particles=[],this.phase="enter",this.startTime=0,this.phaseStartTime=0,this.animId=null,this.destroyed=!1,this.adaptiveQuality=1,this.consecutiveLagFrames=0,this.lastFrameTime=0,this.canvas=null,this.ctx=null,this.svgLayer=null,this.vignette=null,this.dpr=typeof window<"u"?Math.min(2,window.devicePixelRatio||1):1,this.width=1200,this.height=800,this._onResize=this._onResize.bind(this),this._onVisibilityChange=this._onVisibilityChange.bind(this),this._renderFrame=this._renderFrame.bind(this)}mount(t){t&&(this.container=document.createElement("div"),this.container.className="scene-layer",this.container.style.cssText=`
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
      background: ${gi(this.engine)};
    `,this.svgLayer=document.createElement("div"),this.svgLayer.className="scene-svg",this.svgLayer.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",this._buildSvgDecorations(),this.container.appendChild(this.svgLayer),this.canvas=document.createElement("canvas"),this.canvas.className="scene-canvas",this.canvas.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;",this.ctx=this.canvas.getContext("2d",{alpha:!0}),this.container.appendChild(this.canvas),this.vignette=document.createElement("div"),this.vignette.className="scene-vignette",this.vignette.style.cssText=`
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(ellipse at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 100%);
      z-index: 1;
    `,this.container.appendChild(this.vignette),t.insertBefore(this.container,t.firstChild),this._onResize(),typeof window<"u"&&(window.addEventListener("resize",this._onResize,{passive:!0}),document.addEventListener("visibilitychange",this._onVisibilityChange,{passive:!0})),this._initParticles(),this.startTime=typeof performance<"u"?performance.now():Date.now(),this.phaseStartTime=this.startTime,this.lastFrameTime=this.startTime,this.reduced||(this.animId=requestAnimationFrame(this._renderFrame)))}setPhase(t){this.phase=t,this.phaseStartTime=typeof performance<"u"?performance.now():Date.now(),t==="exit"&&this.container&&(this.container.style.transition="opacity 0.4s ease-out",this.container.style.opacity="0")}destroy(){this.destroyed=!0,this.animId&&(cancelAnimationFrame(this.animId),this.animId=null),typeof window<"u"&&(window.removeEventListener("resize",this._onResize),document.removeEventListener("visibilitychange",this._onVisibilityChange)),this.particles=[],this.container&&this.container.parentNode&&this.container.parentNode.removeChild(this.container),this.container=null,this.canvas=null,this.ctx=null,this.svgLayer=null,this.vignette=null}_onResize(){if(!this.canvas||!this.container)return;let t=this.container.getBoundingClientRect();this.width=t.width||window.innerWidth||1200,this.height=t.height||window.innerHeight||800,this.canvas.width=Math.floor(this.width*this.dpr),this.canvas.height=Math.floor(this.height*this.dpr),this.ctx&&(this.ctx.setTransform(1,0,0,1,0,0),this.ctx.scale(this.dpr,this.dpr))}_onVisibilityChange(){document.hidden?this.animId&&(cancelAnimationFrame(this.animId),this.animId=null):!this.destroyed&&!this.reduced&&(this.lastFrameTime=performance.now(),this.animId=requestAnimationFrame(this._renderFrame))}_initParticles(){let t=this._getBaseParticleCount(),n=Math.floor(t*(this.reduced?.2:1)*this.adaptiveQuality);this.particles=[];for(let i=0;i<n;i++)this.particles.push(this._createParticle(!0))}_getBaseParticleCount(){switch(this.engine){case"thunderstorm":case"blizzard":case"sandstorm":return 90;case"rocket":case"volcanic-eruption":case"tornado":return 75;case"meteor-shower":case"hyperspace-jump":case"getaway-drive":return 65;default:return 40}}_createParticle(t=!1){let n=this.width,i=this.height;switch(this.engine){case"thunderstorm":return{x:Math.random()*n,y:t?Math.random()*i:-10,vx:-2-Math.random()*2,vy:16+Math.random()*12,len:15+Math.random()*20,alpha:.25+Math.random()*.45,color:"#a0c4ff"};case"rocket":return{x:n*.5+(Math.random()-.5)*40,y:this.isWin?t?Math.random()*i:i*.7:i*.8,vx:(Math.random()-.5)*6,vy:this.isWin?3+Math.random()*7:(Math.random()-.5)*4,r:8+Math.random()*18,maxR:45+Math.random()*50,life:0,maxLife:50+Math.random()*40,color:this.isWin?Math.random()>.4?"#ff9e00":"#ff4800":"#8d99ae"};case"volcanic-eruption":{let r=Math.random()>.35,s=-Math.PI/2+(Math.random()-.5)*.8,o=r?2+Math.random()*4:8+Math.random()*9;return{x:n*.5+(Math.random()-.5)*30,y:i*.75,vx:Math.cos(s)*o,vy:Math.sin(s)*o,r:r?2+Math.random()*3:4+Math.random()*5,color:r?"#343a40":Math.random()>.5?"#ff5400":"#ffea00",gravity:.18,isAsh:r}}case"blizzard":return{x:Math.random()*n,y:t?Math.random()*i:-10,vx:-5-Math.random()*8,vy:4+Math.random()*7,r:1.5+Math.random()*3.5,alpha:.3+Math.random()*.6,color:"#ffffff"};case"meteor-shower":return{x:Math.random()*n*1.2,y:t?Math.random()*i*.7:-20,vx:-10-Math.random()*12,vy:8+Math.random()*9,len:30+Math.random()*45,color:Math.random()>.3?"#70d6ff":"#ffd166",alpha:.6+Math.random()*.4};case"getaway-drive":{let r=Math.random()>.5;return{x:Math.random()*n,y:i*.6+Math.random()*(i*.4),vx:r?-16-Math.random()*10:16+Math.random()*10,vy:0,len:40+Math.random()*70,color:r?"#ff1654":"#fcf300",alpha:.5+Math.random()*.5}}default:return{x:Math.random()*n,y:Math.random()*i,vx:(Math.random()-.5)*.6,vy:-.2-Math.random()*.5,r:1+Math.random()*2.5,alpha:.2+Math.random()*.5,color:"#ffffff"}}}_buildSvgDecorations(){this.svgLayer&&(this.engine.includes("neon")||this.engine.includes("palm")||this.engine.includes("city")||this.engine.includes("cruise")?this.svgLayer.innerHTML=`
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
      `))}_renderFrame(t){if(this.destroyed)return;let n=t-this.lastFrameTime;this.lastFrameTime=t,n>28?(this.consecutiveLagFrames++,this.consecutiveLagFrames>6&&this.adaptiveQuality>.5&&(this.adaptiveQuality=.5,this._initParticles())):this.consecutiveLagFrames=Math.max(0,this.consecutiveLagFrames-1);let i=this.ctx;if(!i)return;i.clearRect(0,0,this.width,this.height);let r=t-this.startTime;this._drawScene(i,r,t),this.animId=requestAnimationFrame(this._renderFrame)}_drawScene(t,n,i){let r=this.width,s=this.height;if(this.engine==="thunderstorm"){if(this.phase==="enter"&&n<800&&this.flashBudget.requestFlash(i)){let o=this.flashBudget.getSafeIntensity(.35);t.fillStyle=`rgba(220, 235, 255, ${o})`,t.fillRect(0,0,r,s)}}else if(this.engine==="rocket"){if(this.isWin){let o=Math.max(s*.25,s*.7-n*.08),a=t.createRadialGradient(r*.5,o,10,r*.5,o,220);a.addColorStop(0,"rgba(255, 200, 80, 0.45)"),a.addColorStop(.5,"rgba(255, 100, 20, 0.2)"),a.addColorStop(1,"transparent"),t.fillStyle=a,t.fillRect(0,0,r,s),t.fillStyle="#ffffff",t.beginPath(),t.moveTo(r*.5,o-60),t.lineTo(r*.5+16,o),t.lineTo(r*.5-16,o),t.closePath(),t.fill()}}else if(this.engine==="skyline-searchlights"){let o=n*.001,a=r*.3+Math.sin(o)*(r*.25),c=r*.7+Math.cos(o*.8)*(r*.25),l=(d,p)=>{t.save();let f=t.createLinearGradient(d,s*.75,p,0);f.addColorStop(0,"rgba(180, 220, 255, 0.45)"),f.addColorStop(1,"rgba(180, 220, 255, 0.0)"),t.fillStyle=f,t.beginPath(),t.moveTo(d-6,s*.75),t.lineTo(d+6,s*.75),t.lineTo(p+40,0),t.lineTo(p-40,0),t.closePath(),t.fill(),t.restore()};l(r*.35,a),l(r*.65,c)}for(let o=0;o<this.particles.length;o++){let a=this.particles[o];if(this.engine==="thunderstorm")a.x+=a.vx,a.y+=a.vy,(a.y>s||a.x<0)&&(a.x=Math.random()*r+50,a.y=-15),t.strokeStyle=a.color,t.globalAlpha=a.alpha,t.lineWidth=1.2,t.beginPath(),t.moveTo(a.x,a.y),t.lineTo(a.x+a.vx*1.5,a.y+a.len),t.stroke();else if(this.engine==="rocket"){a.life++,a.y+=a.vy,a.x+=a.vx,a.r=Math.min(a.maxR,a.r+.6);let c=Math.max(0,1-a.life/a.maxLife)*.4;a.life>=a.maxLife&&Object.assign(a,this._createParticle(!1)),t.fillStyle=a.color,t.globalAlpha=c,t.beginPath(),t.arc(a.x,a.y,a.r,0,Math.PI*2),t.fill()}else this.engine==="volcanic-eruption"?(a.x+=a.vx,a.y+=a.vy,a.vy+=a.gravity||.15,a.y>s*.8&&Object.assign(a,this._createParticle(!1)),t.fillStyle=a.color,t.globalAlpha=a.isAsh?.35:.8,t.beginPath(),t.arc(a.x,a.y,a.r,0,Math.PI*2),t.fill()):this.engine==="getaway-drive"?(a.x+=a.vx,(a.x<-100||a.x>r+100)&&(a.x=a.vx<0?r+50:-50),t.strokeStyle=a.color,t.globalAlpha=a.alpha,t.lineWidth=2.5,t.beginPath(),t.moveTo(a.x,a.y),t.lineTo(a.x-a.vx*2.5,a.y),t.stroke()):(a.x+=a.vx,a.y+=a.vy,a.y<-10&&(a.y=s+10),a.y>s+10&&(a.y=-10),a.x<-10&&(a.x=r+10),a.x>r+10&&(a.x=-10),t.fillStyle=a.color,t.globalAlpha=a.alpha,t.beginPath(),t.arc(a.x,a.y,a.r,0,Math.PI*2),t.fill())}t.globalAlpha=1}};var yi=`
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
`,re=null,ne=0;function bi(){ne++,Re(),re?.(),re=null}function xi(e={}){if(e.safeMode||e.reducedMotion)return!0;if(typeof window<"u"&&typeof window.matchMedia=="function")try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}return!1}function wi(e={},t=!1){return Math.round(1800*(e.durationScale||1)*(t?.6:1))}function vi(e,t={},n=[]){let i=[];e==="accepted"?(i.push(t.verdictLabel||"Accepted"),t.runtimePercentile!=null&&i.push(`Beats ${t.runtimePercentile} percent.`)):i.push(t.verdictLabel||"Submission failed.");for(let r of n)r.type==="mercy"&&r.line&&i.push(`${r.line}.`);return i.join(" ").replace(/\s+/g," ").trim()}async function Mt(e,t,n={},{settings:i={},effects:r=[],holdUntil:s=null,theme:o=null}={}){bi();let a=ne,c=xi(i),l=wi(i,c),d=c?300:550,p=c?300:450,f=t.strip,m=typeof document<"u"?document.activeElement:null,g=document.createElement("div");g.setAttribute("data-leetcode-effects","");let w=g.attachShadow({mode:"closed"}),L=document.createElement("style");L.textContent=yi;let k=vi(e,n,r),A=document.createElement("div");A.className="sr-only",A.setAttribute("role","status"),A.setAttribute("aria-live","polite"),A.setAttribute("aria-atomic","true"),A.textContent=k,g.setAttribute("aria-label",k);let x=document.createElement("div");x.className=`root${c?" reduced safe-mode":""}`,x.style.setProperty("--font",V[f.text.font]||V.impact),x.style.setProperty("--bg",rt(f.background)),x.style.setProperty("--fg",D(f.text.color,"#fff")),x.style.setProperty("--accent",D(f.accentColor,"#fff")),x.style.setProperty("--tint",D(t.overlay?.tint,"rgba(0,0,0,.35)"));let v=document.createElement("div");v.className="stage";let C=t.scene?.engine||t.scene?.id||(typeof t.scene=="string"?t.scene:null)||o?.scene?.engine||o?.scene?.id||(typeof o?.scene=="string"?o?.scene:null),_=null;C&&C!=="none"&&(_=new me({engine:C,side:e,settings:i}),_.mount(v),Tt(C,i)),!c&&i.screenShake!==!1&&v.classList.add("shake"),n.verdict&&v.classList.add(`verdict-${n.verdict}`);let y=(P,b,T="div")=>{let E=document.createElement(T);return E.className=P,b?.appendChild(E),E};if(y("tint",v),!c&&f.speedLines!==!1&&y("lines",v),c||y("flash",v),!c&&e==="accepted"){let P=y("sparks",v),b=18;for(let T=0;T<b;T++){let E=y("spark",P),Q=T/b*Math.PI*2+(T%2===0?.2:-.2),B=70+T*17%110,he=Math.round(Math.cos(Q)*B),K=Math.round(Math.sin(Q)*B),Pt=30+T%5*10,jt=45+T%3*5;E.style.setProperty("--x",`${Pt}%`),E.style.setProperty("--y",`${jt}%`),E.style.setProperty("--dx",`${he}px`),E.style.setProperty("--dy",`${K}px`),E.style.setProperty("--size",`${4+T%4*1.5}px`),E.style.setProperty("--delay",`${.14+T%6*.025}s`)}}let j=y("band",v);y("strip-shadow",j),y("stripe top",j),y("edge top",j);let R=y("strip",j);y("halftone",R);let $=y("watermark",R);$.textContent=W(f.text.main,n)||n.verdictLabel||"ACCEPTED",y("edge bottom",j),y("stripe bottom",j);let Y=await U(f.image?.src);if(a!==ne)return;if(Y){let P=y(`art ${f.image.position==="left"?"left":"right"}`,R,"img");P.src=Y,P.alt=""}let z=y("text",R),G=/\{runtimePercentile\}/.test(f.text.sub||"")&&n.runtimePercentile==null,N=y("main",z);N.textContent=W(f.text.main,n);let q=G?f.text.subFallback||n.verdictLabel:f.text.sub;if(q&&(y("sub",z).textContent=W(q,n)),typeof window<"u"&&z.scrollHeight>175){let P=parseFloat(window.getComputedStyle(N).fontSize)||60;for(;z.scrollHeight>175&&P>22;)P-=4,N.style.fontSize=`${P}px`}return x.appendChild(v),w.append(L,A,x),document.documentElement.appendChild(g),new Promise(P=>{let b=!1,T=null,E=()=>{if(!b){if(b=!0,clearTimeout(T),window.removeEventListener("keydown",Q,!0),_?.destroy(),_=null,Re(),g.remove(),re===E&&(re=null),m&&typeof m.focus=="function"&&typeof document<"u"&&document.contains(m)&&document.activeElement!==m)try{m.focus()}catch{}P()}},Q=B=>{B.key==="Escape"&&(B.preventDefault(),B.stopPropagation(),E())};x.addEventListener("click",E),window.addEventListener("keydown",Q,!0),re=E,x.classList.add("phase-enter"),T=setTimeout(async()=>{if(b||a!==ne)return;x.classList.remove("phase-enter"),x.classList.add("phase-hold"),_?.setPhase("hold");let B=new Promise(K=>{T=setTimeout(K,l)}),he=new Promise(K=>setTimeout(K,2e4));s&&typeof s.then=="function"?await Promise.race([Promise.all([B,s.catch(()=>{})]),he]):await B,!(b||a!==ne)&&(x.classList.remove("phase-hold"),x.classList.add("phase-exit"),_?.setPhase("exit"),T=setTimeout(E,p))},d)})}function Ti(e,t={},n=[]){let i=s=>n.find(o=>o.type===s),r=[];return e==="accepted"?(t.attempt===1&&r.push("accepted_first_try"),t.difficulty==="Hard"&&r.push("accepted_hard"),r.push("accepted")):((i("mercy")||typeof t.failuresInARow=="number"&&t.failuresInARow>=5)&&r.push("mercy"),t.verdict&&r.push(`rejected_${t.verdict}`),r.push("rejected")),r}var Si=(e,t)=>{let n=[...e];for(let i=n.length-1;i>0;i--){let r=Math.floor(t()*(i+1));[n[i],n[r]]=[n[r],n[i]]}return n};function Lt({personas:e=[],selectedIds:t=[],mode:n="random",side:i,view:r={},effects:s=[],overrides:o={},lastKey:a=null,rng:c=Math.random}={}){let l=r?.verdict&&o?.[r.verdict]||i&&o?.[i],d=[];if(l){let f=e.find(m=>m.id===l);f&&(d=[f])}if(d.length||(d=t.map(f=>e.find(m=>m.id===f)).filter(Boolean)),!d.length)return null;d=n==="fixed"||l?[d[0]]:Si(d,c);let p=Ti(i,r,s);for(let f of d)for(let m of p){let g=f.lines?.[m];if(!g?.length)continue;let w=g.map((x,v)=>({line:x,key:`${f.id}:${m}:${v}`})),L=w.filter(x=>x.key!==a),k=L.length?L:w,A=k[Math.floor(c()*k.length)];return{persona:f,category:m,line:A.line,key:A.key}}return null}var ki={problem:"Two Sum",difficulty:"Medium",verdict:"accepted",verdictLabel:"Accepted",runtime:"2 ms",runtimePercentile:98.7,memoryPercentile:85.2,attempt:1,failuresInARow:0},Ai={problem:"Two Sum",difficulty:"Medium",verdict:"wrong_answer",verdictLabel:"Wrong Answer",runtime:"\u2014",runtimePercentile:null,memoryPercentile:null,attempt:1,failuresInARow:1};async function Ct({side:e="accepted",verdict:t=null,view:n=null,settings:i={},themes:r=[],personas:s=[],effects:o=[],lastVoiceKey:a=null,player:c=Mt}){let l=e==="accepted",d=t||(l?"accepted":"wrong_answer"),p=n||(l?ki:Ai),f=At(i,r,s),m=l?f.winTheme:f.lossTheme;if(!m)return null;let g=m[e]||m.accepted,w=f.getSoundForVerdict(d,e),L=!i.muted&&i.voiceEnabled&&i.voiceLayering!=="sfx-only";!i.muted&&(i.voiceLayering!=="voice-only"||!i.voiceEnabled)&&St(w,i);let k=null,A=a;if(L&&f.voices.length>0){let x=Lt({personas:s,selectedIds:i.voiceIds,mode:i.voiceIds?.length>1?"random":"fixed",side:e,view:p,effects:o,overrides:i.voiceOverrides,lastKey:a});if(x){A=x.key;let v=i.voiceLayering==="both"?350:0;k=new Promise(C=>{setTimeout(async()=>{try{await kt(x,i)}finally{C()}},v)})}}return typeof c=="function"&&await c(d,g,p,{settings:i,effects:o,holdUntil:k,theme:m}),{lastVoiceKey:A,selection:f,theme:m,view:p}}var Et=null,Mi=e=>e?String(e).split("-").filter(Boolean).map(t=>t[0].toUpperCase()+t.slice(1)).join(" "):"Unknown Problem";async function Li(e){let t=await ve();if(!t.enabled)return;let n=e.verdict==="accepted"?"accepted":"rejected",i=ut.recordSubmission(e.slug,e.verdict),r=[];i.isMercy&&r.push({type:"mercy"});let s=await it(t),o=await nt(t),a={...e,problem:Mi(e.slug),attempt:i.attempt,failuresInARow:i.failuresInARow},c=await Ct({side:n,verdict:e.verdict,view:a,settings:t,themes:s,personas:o,effects:r,lastVoiceKey:Et});c&&(Et=c.lastVoiceKey,n==="accepted"&&(Qe({problem:a.problem,slug:e.slug,difficulty:e.difficulty,runtime:e.runtime,runtimePercentile:e.runtimePercentile,memoryPercentile:e.memoryPercentile,themeId:c.theme?.id,timestamp:e.timestamp||Date.now()}).catch(()=>{}),dt(c.theme,a,t)))}We(e=>Li(e).catch(t=>console.debug("[LeetCode Effects] Error handling event:",t)));})();
