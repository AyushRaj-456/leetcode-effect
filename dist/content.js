(()=>{var Se="leetcode-effects",q={accepted:{label:"ACCEPTED",code:10},wrong_answer:{label:"WRONG ANSWER",code:11},memory_limit:{label:"MEMORY LIMIT EXCEEDED",code:12},output_limit:{label:"OUTPUT LIMIT EXCEEDED",code:13},time_limit:{label:"TIME LIMIT EXCEEDED",code:14},runtime_error:{label:"RUNTIME ERROR",code:15},compile_error:{label:"COMPILE ERROR",code:20}},ae=Object.fromEntries(Object.entries(q).map(([e,t])=>[t.code,e]));var gt={accepted:"accepted","wrong answer":"wrong_answer","memory limit exceeded":"memory_limit","output limit exceeded":"output_limit","time limit exceeded":"time_limit","runtime error":"runtime_error","compile error":"compile_error"};function X(e=typeof location<"u"?location.pathname:""){if(!e||typeof e!="string")return null;let t=/\/problems\/([^/?#]+)/i.exec(e);return t?t[1]:null}function ce(e=typeof location<"u"?location.search:""){return e?(typeof e=="string"?new URLSearchParams(e):e).get("envType")==="daily-question":!1}function le(e=typeof location<"u"?location.pathname:""){return typeof e=="string"&&e.startsWith("/contest/")}function ke(e){return e?String(e).toLowerCase().startsWith("runcode"):!1}function Te(e){return typeof e=="number"&&Number.isFinite(e)?Math.round(e*10)/10:null}function yt(e){return typeof e=="string"&&e!=="N/A"&&e.trim().length>0?e.trim():null}function de(e){if(e!=null&&ae[e]){let t=ae[e];return{verdict:t,verdictLabel:q[t]?.label??"RESULT"}}if(typeof e=="string"){let t=e.trim().toLowerCase(),i=gt[t];if(i&&q[i])return{verdict:i,verdictLabel:q[i].label}}return{verdict:"wrong_answer",verdictLabel:q.wrong_answer.label}}function Ae(e,t={},{slug:i,difficulty:n,search:r="",pathname:o="",timestamp:s=Date.now()}={}){let{verdict:c,verdictLabel:a}=de(t.status_code??t.status_msg),l=yt(t.status_runtime),d=Te(t.runtime_percentile),u=Te(t.memory_percentile),p=ce(r||(typeof location<"u"?location.search:"")),m=le(o||(typeof location<"u"?location.pathname:""));return{submissionId:String(e),slug:i||X(o)||"unknown-problem",difficulty:n||"Medium",verdict:c,verdictLabel:a,runtime:l,runtimePercentile:d,memoryPercentile:u,isDaily:p,isContest:m,timestamp:typeof s=="number"?s:Date.now()}}var Ce=/^(Accepted|Wrong Answer|Time Limit Exceeded|Memory Limit Exceeded|Output Limit Exceeded|Runtime Error|Compile Error)$/i;function bt(e=typeof document<"u"?document:null){if(!e)return null;let t=e.querySelector?.('[data-e2e-locator="submission-result"]');if(t){let n=t.textContent?.trim();if(n&&Ce.test(n))return Ee(e,n)}let i=e.querySelectorAll?.("div, span, h4, p");if(i){for(let n of i)if(n.children.length===0){let r=n.textContent?.trim();if(r&&Ce.test(r)&&!n.closest?.("button, nav, a, header"))return Ee(e,r)}}return null}function Ee(e,t){let{verdict:i,verdictLabel:n}=de(t),r=null,o=null,s=null,c=e.querySelectorAll?.("div, span, p")||[];for(let a of c)if(a.children.length===0){let l=a.textContent?.trim()||"";if(!r){let d=/(\d+(?:\.\d+)?\s*(?:ms|s))\b/i.exec(l);d&&/runtime/i.test(a.parentElement?.textContent||"")&&(r=d[1])}if(o==null){let d=/(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(l);d&&!/memory/i.test(a.parentElement?.textContent||"")&&(o=Math.round(Number(d[1])*10)/10)}if(s==null){let d=/(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(l);d&&/memory/i.test(a.parentElement?.textContent||"")&&(s=Math.round(Number(d[1])*10)/10)}}return{verdict:i,verdictLabel:n,runtime:r,runtimePercentile:o,memoryPercentile:s}}function xt(e){if(!e||typeof e.getAttribute!="function")return!1;if(e.getAttribute("data-e2e-locator")==="console-submit-button"||e.getAttribute("data-cy")==="submit-code-btn")return!0;let t=e.textContent?.trim()||"";return/^\s*Submit\s*$/i.test(t)&&!/Run/i.test(t)}function wt(e){if(!e||typeof e.getAttribute!="function")return!1;if(e.getAttribute("data-e2e-locator")==="console-run-button"||e.getAttribute("data-cy")==="run-code-btn")return!0;let t=e.textContent?.trim()||"";return/^\s*Run(\s+Code)?\s*$/i.test(t)}function Le({onEvent:e,fetchDifficulty:t,isHandled:i,markHandled:n}){if(typeof document>"u")return()=>{};let r=null,o=null,s=async()=>{if(!r||r.handled)return;let l=Date.now();if(l<r.armedAt)return;let d=bt(document);if(!d)return;let u=`dom-${r.time}`;if(i(u)||i(r.time)){r.handled=!0;return}r.handled=!0,n(u),n(r.time),console.debug("[LeetCode Effects] DOM fallback triggered for submission",u,d.verdict);let p=X(location.pathname);if(!p){console.debug("[LeetCode Effects] DOM fallback skipped: could not determine slug");return}let m=await t(p),g={submissionId:u,slug:p,difficulty:m,verdict:d.verdict,verdictLabel:d.verdictLabel,runtime:d.runtime,runtimePercentile:d.runtimePercentile,memoryPercentile:d.memoryPercentile,isDaily:ce(location.search),isContest:le(location.pathname),timestamp:l};e(g)},c=l=>{let d=l.target?.closest?.('button, [role="button"]');if(d){if(wt(d)){console.debug("[LeetCode Effects] Run button clicked; ignoring");return}if(xt(d)){console.debug("[LeetCode Effects] Submit button clicked. Arming DOM fallback (3s timeout)"),r?.timer&&clearTimeout(r.timer);let u=Date.now();r={time:u,armedAt:u+3e3,handled:!1,timer:null},r.timer=setTimeout(()=>{r&&!r.handled&&(console.debug("[LeetCode Effects] 3s elapsed without network event. Checking DOM fallback"),s())},3050)}}};document.addEventListener("click",c,!0),o=new MutationObserver(()=>{r&&!r.handled&&Date.now()>=r.armedAt&&s()});let a=document.body||document.documentElement;return a&&o.observe(a,{childList:!0,subtree:!0,characterData:!0}),()=>{document.removeEventListener("click",c,!0),r?.timer&&clearTimeout(r.timer),o&&o.disconnect()}}var Y=new Set,ue=new Map,$e=0;function Me(e){return!!(e!=null&&Y.has(String(e))||typeof e=="number"&&Math.abs(e-$e)<2e3)}function Pe(e){if(e!=null&&Y.add(String(e)),$e=Date.now(),Y.size>500){let t=Y.values().next().value;Y.delete(t)}}async function je(e){if(!e)return"Medium";if(ue.has(e))return ue.get(e);let t=null,i=new AbortController,n=setTimeout(()=>i.abort(),3e3);try{let r=typeof location<"u"&&(location.hostname==="localhost"||location.hostname==="127.0.0.1")?`${location.origin}/graphql`:"https://leetcode.com/graphql",o=await fetch(r,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({query:"query q($titleSlug: String!){ question(titleSlug:$titleSlug){ difficulty title } }",variables:{titleSlug:e}}),signal:i.signal});clearTimeout(n),o.ok&&(t=(await o.json())?.data?.question?.difficulty||null)}catch{clearTimeout(n),console.debug("[LeetCode Effects] GraphQL difficulty fetch failed or timed out; trying DOM")}if(!t&&typeof document<"u"){let r=document.querySelector?.("[data-difficulty], .text-difficulty-easy, .text-difficulty-medium, .text-difficulty-hard");if(r){let o=r.getAttribute?.("data-difficulty")||r.textContent?.trim(),s=/^(Easy|Medium|Hard)$/i.exec(o||"");s&&(t=s[1][0].toUpperCase()+s[1].slice(1).toLowerCase())}if(!t){let o=[...document.querySelectorAll?.("div,span,p")||[]].find(s=>/^(Easy|Medium|Hard)$/.test(s.textContent?.trim()||"")&&s.children.length===0);o&&(t=o.textContent?.trim()||null)}}return t||="Medium",ue.set(e,t),console.debug(`[LeetCode Effects] Difficulty for '${e}':`,t),t}function De(e){let t=Le({onEvent:e,fetchDifficulty:je,isHandled:Me,markHandled:Pe}),i=async n=>{if(n.source!==window||typeof location<"u"&&n.origin!==location.origin)return;let r=n.data;if(!r||r.source!==Se||r.type!=="submission-result")return;let o=String(r.id);if(ke(o)){console.debug("[LeetCode Effects] Run code event ignored:",o);return}if(Me(o)){console.debug("[LeetCode Effects] Submission already handled; ignoring duplicate:",o);return}Pe(o),console.debug("[LeetCode Effects] Network submission event received:",o);let s=X(typeof location<"u"?location.pathname:"");if(!s){console.debug("[LeetCode Effects] Could not extract slug for submission:",o);return}let c=await je(s),a=Ae(o,r.data,{slug:s,difficulty:c,search:typeof location<"u"?location.search:"",pathname:typeof location<"u"?location.pathname:""});e(a)};return window.addEventListener("message",i),()=>{window.removeEventListener("message",i),t()}}var Re={enabled:!0,muted:!1,volume:.8,reducedMotion:!1,durationScale:1,themeMode:"fixed",acceptedThemeId:"anime-studio",rejectedThemeId:"anime-studio",separateWinLossThemes:!1,verdictThemes:{},verdictSounds:{},voiceEnabled:!0,voiceMode:"random",voiceIds:["deep-commander"],voiceLayering:"both",voiceVolume:1,voiceLocalOnly:!1,personaTuning:{},voiceOverrides:{},customThemes:[],customPersonas:[],customSounds:[],hideProblemName:!1,screenShake:!0,safeMode:!1,calmAnimations:!1,hasSeenAccessibilityNotice:!1,hasSeenHowItWorks:!1},vt=e=>new Promise(t=>{if(typeof chrome>"u"||!chrome.storage?.local){t(void 0);return}chrome.storage.local.get(e,i=>t(i?i[e]:void 0))}),_e=(e,t)=>new Promise(i=>{if(typeof chrome>"u"||!chrome.storage?.local){i();return}chrome.storage.local.set({[e]:t},i)});function ze(e){if(!e||typeof e!="object")return{...Re};let t={...Re,...e};if(e.calmAnimations!==void 0){let i=!!e.calmAnimations;t.calmAnimations=i,t.safeMode=i,t.reducedMotion=i,t.screenShake=!i}else if(e.safeMode!==void 0||e.reducedMotion!==void 0||e.screenShake!==void 0){let i=!!(e.safeMode||e.reducedMotion||e.screenShake===!1);t.calmAnimations=i,t.safeMode=i,t.reducedMotion=i,t.screenShake=!i}else t.calmAnimations=!1,t.safeMode=!1,t.reducedMotion=!1,t.screenShake=!0;return e.separateWinLossThemes!==void 0?t.separateWinLossThemes=!!e.separateWinLossThemes:t.separateWinLossThemes=!!(e.acceptedThemeId&&e.rejectedThemeId&&e.acceptedThemeId!==e.rejectedThemeId),e.voiceMode==="fixed"&&Array.isArray(e.voiceIds)&&e.voiceIds.length>1?(t.voiceIds=[e.voiceIds[0]],t.voiceMode="random"):Array.isArray(e.voiceIds)&&e.voiceIds.length>0?t.voiceIds=[...e.voiceIds]:t.voiceIds=["deep-commander"],t}async function pe(){let e=await vt("settings");return ze(e)}async function Ie(e){let i={...await pe(),...e};"calmAnimations"in e&&(i.safeMode=!!e.calmAnimations,i.reducedMotion=!!e.calmAnimations,i.screenShake=!e.calmAnimations);let n=ze(i);return await _e("settings",n),n}async function Oe(e){await _e("lastWin",e)}var Be=new Set(["impact","brush","serif","mono","clean"]),Fe=["builtin:","tts:","assets/","idb:","data:image/"],Ne=["builtin:","tts:","assets/","idb:","data:audio/"],St=2*1024*1024,Tt=5*1024*1024,kt=8*1024*1024;function F(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function G(e){if(typeof e!="string"||!e.trim()||e.length>60)return!1;let t=e.trim().toLowerCase();return t.includes("<")||t.includes(">")||t.includes("url")||t.includes("javascript")||t.includes("expression")||t.includes("(")&&!/^(rgb|rgba|hsl|hsla)\(/.test(t)?!1:typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("color",e):/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)||/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)?!0:new Set(["transparent","currentcolor","black","white","red","green","blue","yellow","orange","purple","gray","grey","cyan","magenta","silver","maroon","navy","teal","olive","lime","aqua","fuchsia","gold","indigo","pink","violet","crimson","coral","khaki","plum","salmon","tan","turquoise","lavender","beige","azure","ivory","wheat"]).has(t)}function Ue(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let i=e.slice(t+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function We(e){if(typeof e!="string")return!0;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("file:")||t.startsWith("javascript:")||t.startsWith("blob:")}function fe(e){let t=[];if(!e||typeof e!="object"||Array.isArray(e))return{ok:!1,errors:["Theme is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>40?t.push("name must not exceed 40 characters"):F(e.name)&&t.push("name must not contain HTML markup or tags"),e.description!==void 0&&(typeof e.description!="string"||!e.description.trim()?t.push("description must be a non-empty string"):e.description.length>200?t.push("description must not exceed 200 characters"):F(e.description)&&t.push("description must not contain HTML markup or tags")),e.author!==void 0&&(typeof e.author!="string"||!e.author.trim()?t.push("author must be a non-empty string"):e.author.length>40?t.push("author must not exceed 40 characters"):F(e.author)&&t.push("author must not contain HTML markup or tags")),e.version!==void 0&&(typeof e.version!="string"||e.version.length>20)&&t.push("version must be a string up to 20 characters"),e.tags!==void 0)if(!Array.isArray(e.tags)||e.tags.some(n=>typeof n!="string"))t.push("tags must be an array of strings");else if(e.tags.length>20)t.push("tags must not contain more than 20 items");else for(let n of e.tags)!n.trim()||n.length>30?t.push("each tag must be 1 to 30 characters"):F(n)&&t.push("tags must not contain HTML markup or tags");let i=0;for(let n of["accepted","rejected"]){let r=e[n];if(!r||typeof r!="object"||Array.isArray(r)){t.push(`${n} section is missing or invalid`);continue}if(!r.strip||typeof r.strip!="object"||Array.isArray(r.strip)){t.push(`${n}.strip is required`);continue}if(!r.strip.text||typeof r.strip.text!="object"||Array.isArray(r.strip.text))t.push(`${n}.strip.text is required`);else{let o=r.strip.text;typeof o.main!="string"||!o.main.trim()?t.push(`${n}.strip.text.main is required`):o.main.length>60?t.push(`${n}.strip.text.main must not exceed 60 characters`):F(o.main)&&t.push(`${n}.strip.text.main must not contain HTML markup or tags`),o.sub!==void 0&&(typeof o.sub!="string"?t.push(`${n}.strip.text.sub must be a string`):o.sub.length>100?t.push(`${n}.strip.text.sub must not exceed 100 characters`):F(o.sub)&&t.push(`${n}.strip.text.sub must not contain HTML markup or tags`)),o.subFallback!==void 0&&(typeof o.subFallback!="string"?t.push(`${n}.strip.text.subFallback must be a string`):o.subFallback.length>60?t.push(`${n}.strip.text.subFallback must not exceed 60 characters`):F(o.subFallback)&&t.push(`${n}.strip.text.subFallback must not contain HTML markup or tags`)),o.font!==void 0&&!Be.has(o.font)&&t.push(`${n}.strip.text.font must be one of: ${[...Be].join(", ")}`),o.color!==void 0&&!G(o.color)&&t.push(`${n}.strip.text.color must be a valid, safe CSS color`)}if(r.strip.background!==void 0){let o=r.strip.background;if(!o||typeof o!="object"||Array.isArray(o))t.push(`${n}.strip.background must be an object`);else if(o.type==="gradient")if(o.angle!==void 0&&(typeof o.angle!="number"||o.angle<0||o.angle>360)&&t.push(`${n}.strip.background.angle must be between 0 and 360`),!Array.isArray(o.stops)||o.stops.length<2||o.stops.length>6)t.push(`${n}.strip.background.stops must be an array of 2 to 6 colors`);else for(let s of o.stops)G(s)||t.push(`${n}.strip.background stop '${s}' is not a valid CSS color`);else o.type==="solid"||o.value?(!o.value||!G(o.value))&&t.push(`${n}.strip.background.value must be a valid CSS color`):t.push(`${n}.strip.background.type must be 'solid' or 'gradient'`)}if(r.strip.accentColor!==void 0&&!G(r.strip.accentColor)&&t.push(`${n}.strip.accentColor must be a valid, safe CSS color`),r.strip.image!==void 0&&r.strip.image!==null){let o=r.strip.image;if(!o||typeof o!="object"||Array.isArray(o))t.push(`${n}.strip.image must be an object or null`);else if(o.position!==void 0&&o.position!=="left"&&o.position!=="right"&&t.push(`${n}.strip.image.position must be 'left' or 'right'`),typeof o.src!="string"||!o.src.trim())t.push(`${n}.strip.image.src is required`);else if(We(o.src))t.push(`${n}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Fe.some(s=>o.src.startsWith(s)))t.push(`${n}.strip.image.src prefix must be one of: ${Fe.join(", ")}`);else if(o.src.startsWith("data:image/")){let s=Ue(o.src);if(i+=s,s>St&&t.push(`${n}.strip.image exceeds 2 MB limit (${Math.round(s/1024)} KB)`),o.src.startsWith("data:image/svg+xml"))try{let c=o.src.indexOf(","),a=atob(o.src.slice(c+1));/<script|onload|onerror|onclick|javascript:/i.test(a)&&t.push(`${n}.strip.image SVG contains executable scripts or event handlers`)}catch{t.push(`${n}.strip.image invalid base64 SVG data`)}}}if(r.overlay!==void 0&&(!r.overlay||typeof r.overlay!="object"||Array.isArray(r.overlay)?t.push(`${n}.overlay must be an object`):r.overlay.tint!==void 0&&!G(r.overlay.tint)&&t.push(`${n}.overlay.tint must be a valid CSS color`)),r.sound!==void 0){if(!r.sound||typeof r.sound!="object"||Array.isArray(r.sound))t.push(`${n}.sound must be an object`);else if(r.sound.volume!==void 0&&(typeof r.sound.volume!="number"||r.sound.volume<0||r.sound.volume>1)&&t.push(`${n}.sound.volume must be between 0 and 1`),r.sound.sources!==void 0)if(!Array.isArray(r.sound.sources))t.push(`${n}.sound.sources must be an array`);else if(r.sound.sources.length>10)t.push(`${n}.sound.sources cannot exceed 10 items`);else for(let o of r.sound.sources){let s=typeof o=="string"?o:o?.src;if(typeof s!="string"||!s.trim()){t.push(`${n}.sound.sources item requires a non-empty 'src'`);continue}if(We(s))t.push(`${n}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!Ne.some(c=>s.startsWith(c)))t.push(`${n}.sound.sources item prefix must be one of: ${Ne.join(", ")}`);else if(s.startsWith("data:audio/")){let c=Ue(s);i+=c,c>Tt&&t.push(`${n}.sound.sources audio exceeds 5 MB limit (${Math.round(c/1024)} KB)`)}o&&typeof o=="object"?(o.start!==void 0&&(typeof o.start!="number"||o.start<0)&&t.push(`${n}.sound.sources start must be a non-negative number`),o.end!==void 0&&(typeof o.end!="number"||o.start!==void 0&&o.end<=o.start)&&t.push(`${n}.sound.sources end must be greater than start`),o.volume!==void 0&&(typeof o.volume!="number"||o.volume<0||o.volume>1)&&t.push(`${n}.sound.sources volume must be between 0 and 1`)):typeof o!="string"&&t.push(`${n}.sound.sources items must be strings or source objects`)}}}return i>kt&&t.push(`Total embedded media (${Math.round(i/(1024*1024))} MB) exceeds 8 MB cap`),{ok:t.length===0,errors:t}}var ee=null;async function At(){if(ee)return ee;let e=await(await fetch(chrome.runtime.getURL("themes/index.json"))).json();return ee=(await Promise.all(e.themes.map(async i=>(await fetch(chrome.runtime.getURL(`themes/presets/${i}.json`))).json()))).filter(i=>fe(i).ok),ee}async function Ve(e={}){let t=await At(),i=(e.customThemes||[]).filter(n=>fe(n).ok);return[...t,...i]}function qe(e,t={},i="accepted",n=null){if(!e.length)return null;if(t.themeMode==="random")return e[Math.floor(Math.random()*e.length)];let r;i==="accepted"?r=t.acceptedThemeId:r=n&&t.verdictThemes?.[n]||t.rejectedThemeId;let o=e.find(s=>s.id===r);if(o)return o;if(i!=="accepted"&&r!==t.rejectedThemeId){let s=e.find(c=>c.id===t.rejectedThemeId);if(s)return s}return e[0]}var Ct="leetcode-effects",he="assets";function Et(){return new Promise((e,t)=>{let i=indexedDB.open(Ct,1);i.onupgradeneeded=()=>i.result.createObjectStore(he),i.onsuccess=()=>e(i.result),i.onerror=()=>t(i.error)})}var me=new Map;async function N(e){if(!e||typeof e!="string")return null;if(me.has(e))return me.get(e);let t=null;try{if(e.startsWith("data:image/")||e.startsWith("data:audio/"))t=e;else if(e.startsWith("idb:")){let i=await Et(),n=await new Promise(r=>{let o=i.transaction(he).objectStore(he).get(e.slice(4));o.onsuccess=()=>r(o.result),o.onerror=()=>r(null)});n&&(t=URL.createObjectURL(n))}else e.startsWith("assets/")&&(t=chrome.runtime.getURL(e))}catch{return null}return t&&me.set(e,t),t}var O={impact:"Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",brush:"'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",serif:"Georgia, 'Times New Roman', 'Noto Serif JP', serif",mono:"'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",clean:"system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif"};function D(e,t="#ffffff"){return typeof e!="string"||e.length>80?t:typeof CSS>"u"||CSS.supports("color",e)?e:t}function He(e){if(!e)return"#222222";if(e.type==="gradient"){let t=(Array.isArray(e.stops)?e.stops:[]).slice(0,6).map(n=>D(n,"#444444"));for(;t.length<2;)t.push(t[0]||"#444444");return`linear-gradient(${Number.isFinite(e.angle)?e.angle:90}deg, ${t.join(", ")})`}return D(e.value,"#222222")}var Lt=(e,t=60)=>String(e).slice(0,t);function U(e,t){return Lt(String(e).replace(/\{(\w+)\}/g,(i,n)=>t[n]==null?"\u2014":String(t[n])))}var Mt=["samantha","victoria","karen","moira","tessa","fiona","kyoko","nanami","ayumi","haruka","sayaka","amelie","anna","milena","lekha","ava","allison","serena","susan","veena","heera","kalpana","yuna","sun-hi","zira","hazel","eva","katja","hortense","julie","hedda","elsa","helena","cosimo","chitra","libby","sonia","maisie","kate","stephanie","mia","alice","google uk english female","google us english","google \u65E5\u672C\u8A9E","google fran\xE7ais","google espa\xF1ol","google deutsch","google \u0939\u093F\u0928\u094D\u0926\u0940","google \uD55C\uAD6D\uC758","#female"],Pt=["daniel","alex","fred","otoya","ichiro","keita","sinji","thomas","tarik","yuri","rishi","tom","oliver","david","mark","george","richard","james","ravi","hemant","stefan","paul","valluvar","madhur","seung","google uk english male","#male"];function Ye(e){let t=e.toLowerCase();return/\b(female|woman|girl)\b/.test(t)?!0:Mt.some(i=>t.includes(i))}function jt(e){let t=e.toLowerCase();return Ye(e)?!1:/\b(male|man|boy)\b/.test(t)?!0:Pt.some(i=>t.includes(i))}function Xe(e){return String(e||"").toLowerCase().replace(/_/g,"-")}function $t(e,t={}){let i=Xe(t.lang||"en-US"),n=i.split("-")[0],r=Xe(e.lang),o=r.split("-")[0],s=String(e.name||"").toLowerCase(),c=0;if(r===i)c+=15;else if(o===n)c+=10;else return-1;for(let d of t.hints||[]){let u=String(d||"").toLowerCase().trim();u&&s.includes(u)&&(c+=8)}let a=Ye(s),l=jt(s);return t.gender==="female"?a?c+=6:l&&(c-=6):t.gender==="male"&&(l?c+=6:a&&(c-=6)),(s.includes("natural")||s.includes("online (natural)"))&&(c+=4),i==="en-gb"&&t.gender==="female"&&(s.includes("uk")||s.includes("united kingdom")||s.includes("great britain")||s.includes("british"))&&(c+=3),e.localService&&(c+=2),c}function Ge(e,t={}){if(!Array.isArray(e)||!e.length)return null;let i=null,n=-1;for(let r of e){if(!r||t.localOnly&&r.localService===!1)continue;let o=$t(r,t);o>n&&(i=r,n=o)}return i}function Ke(e,t=null,i=Math.random){if(!Array.isArray(e)||e.length===0)return null;if(e.length===1)return e[0];let n=a=>a&&typeof a=="object"?a.src:a,r=n(t),o=e.filter(a=>n(a)!==r),s=o.length>0?o:e,c=Math.floor(i()*s.length);return s[c]}var I=null,Je=!1,K=new Set,W=new Set,Ze=null;function Qe(e){Je||(Je=!0,console.debug("[LeetCode Effects] sound blocked or failed:",e))}function Dt(){return!I&&typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)&&(I=new(window.AudioContext||window.webkitAudioContext)),I&&I.state==="suspended"&&I.resume().catch(e=>Qe(e)),I}function f(e,t,{f:i,t:n=0,d:r=.2,type:o="sine",g:s=.5,slideTo:c=null}){let a=e.createOscillator(),l=e.createGain();a.type=o,a.frequency.setValueAtTime(i,e.currentTime+n),c&&a.frequency.exponentialRampToValueAtTime(Math.max(1,c),e.currentTime+n+r),l.gain.setValueAtTime(1e-4,e.currentTime+n),l.gain.exponentialRampToValueAtTime(s,e.currentTime+n+.015),l.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+n+r),a.connect(l).connect(t),a.start(e.currentTime+n),a.stop(e.currentTime+n+r+.05)}function P(e,t,{t:i=0,d:n=.2,g:r=.4,filterFreq:o=null,filterType:s="lowpass"}){let c=e.createBuffer(1,Math.floor(e.sampleRate*n),e.sampleRate),a=c.getChannelData(0);for(let u=0;u<a.length;u++)a[u]=(Math.random()*2-1)*(1-u/a.length);let l=e.createBufferSource(),d=e.createGain();if(l.buffer=c,d.gain.setValueAtTime(1e-4,e.currentTime+i),d.gain.exponentialRampToValueAtTime(r,e.currentTime+i+.01),d.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+i+n),o){let u=e.createBiquadFilter();u.type=s,u.frequency.setValueAtTime(o,e.currentTime+i),l.connect(u).connect(d).connect(t)}else l.connect(d).connect(t);l.start(e.currentTime+i)}var et={"victory-rise":(e,t)=>[523,659,784,1047].forEach((i,n)=>f(e,t,{f:i,t:n*.09,d:.35,type:"square",g:.22})),"victory-chime":(e,t)=>[880,1320,1760].forEach((i,n)=>f(e,t,{f:i,t:n*.12,d:.7,type:"sine",g:.3})),"ko-hit":(e,t)=>{P(e,t,{d:.25,g:.6}),f(e,t,{f:140,d:.5,type:"sawtooth",g:.6,slideTo:40}),f(e,t,{f:880,t:.18,d:.5,type:"triangle",g:.3})},"level-up":(e,t)=>[392,523,659,784,1047,1319].forEach((i,n)=>f(e,t,{f:i,t:n*.07,d:.25,type:"triangle",g:.3})),"defeat-down":(e,t)=>[392,349,311,262].forEach((i,n)=>f(e,t,{f:i,t:n*.18,d:.4,type:"sawtooth",g:.22})),"defeat-buzz":(e,t)=>{f(e,t,{f:110,d:.5,type:"square",g:.3}),f(e,t,{f:104,d:.5,type:"square",g:.3})},glitch:(e,t)=>{for(let i=0;i<6;i++)P(e,t,{t:i*.05,d:.04,g:.25}),f(e,t,{f:200+Math.random()*1200,t:i*.05,d:.04,type:"square",g:.15})},fanfare:(e,t)=>{[{f:261.6,t:0,d:.18,type:"triangle",g:.3},{f:329.6,t:.09,d:.18,type:"triangle",g:.3},{f:392,t:.18,d:.18,type:"triangle",g:.3},{f:523.3,t:.28,d:.55,type:"sawtooth",g:.35},{f:659.3,t:.32,d:.5,type:"sawtooth",g:.25},{f:1046.5,t:.36,d:.7,type:"sine",g:.3}].forEach(n=>f(e,t,n))},"power-up":(e,t)=>{f(e,t,{f:220,slideTo:1320,t:0,d:.45,type:"sawtooth",g:.3}),f(e,t,{f:440,slideTo:1760,t:.05,d:.45,type:"sine",g:.25});for(let i=0;i<5;i++)f(e,t,{f:880+i*220,t:.15+i*.05,d:.1,type:"triangle",g:.2})},"katana-slash":(e,t)=>{P(e,t,{t:0,d:.18,g:.7,filterFreq:1800,filterType:"highpass"}),f(e,t,{f:2800,slideTo:600,t:.02,d:.16,type:"sawtooth",g:.45}),f(e,t,{f:1400,t:.08,d:.3,type:"sine",g:.25})},"coin-cascade":(e,t)=>{[{f1:987,f2:1318,t:0},{f1:1108,f2:1480,t:.1},{f1:1244,f2:1661,t:.2},{f1:1318,f2:2093,t:.3}].forEach(({f1:n,f2:r,t:o})=>{f(e,t,{f:n,t:o,d:.12,type:"sine",g:.25}),f(e,t,{f:r,t:o+.04,d:.25,type:"square",g:.2})})},"boss-ko":(e,t)=>{P(e,t,{t:0,d:.4,g:.75}),f(e,t,{f:110,slideTo:28,t:0,d:.7,type:"sawtooth",g:.7}),f(e,t,{f:60,slideTo:22,t:.05,d:1,type:"sine",g:.8}),f(e,t,{f:1760,slideTo:220,t:.12,d:.6,type:"triangle",g:.25})},"airhorn-burst":(e,t)=>{[0,.14,.28].forEach(n=>{f(e,t,{f:466.16,t:n,d:.11,type:"sawtooth",g:.35}),f(e,t,{f:587.33,t:n,d:.11,type:"square",g:.25}),f(e,t,{f:698.46,t:n,d:.11,type:"sawtooth",g:.25}),f(e,t,{f:932.33,t:n,d:.11,type:"sine",g:.2})})},"dramatic-sting":(e,t)=>{f(e,t,{f:130.81,t:0,d:.7,type:"sawtooth",g:.4}),f(e,t,{f:155.56,t:0,d:.7,type:"sawtooth",g:.4}),f(e,t,{f:185,t:0,d:.7,type:"sawtooth",g:.4}),f(e,t,{f:65.41,slideTo:30,t:0,d:.8,type:"sine",g:.6}),P(e,t,{t:0,d:.2,g:.3})},"sad-trombone":(e,t)=>{[{f:293.66,slideTo:277.18,t:0,d:.28},{f:277.18,slideTo:261.63,t:.32,d:.28},{f:261.63,slideTo:246.94,t:.64,d:.32},{f:246.94,slideTo:185,t:1,d:.65}].forEach(n=>f(e,t,{...n,type:"sawtooth",g:.28}))},"record-scratch":(e,t)=>{P(e,t,{t:0,d:.08,g:.6,filterFreq:1200,filterType:"bandpass"}),f(e,t,{f:900,slideTo:180,t:.02,d:.12,type:"sawtooth",g:.4}),P(e,t,{t:.12,d:.14,g:.7,filterFreq:700,filterType:"lowpass"}),f(e,t,{f:550,slideTo:90,t:.14,d:.15,type:"square",g:.35})},heartbeat:(e,t)=>{f(e,t,{f:65,slideTo:40,t:0,d:.16,type:"sine",g:.7}),f(e,t,{f:52,slideTo:34,t:.22,d:.18,type:"sine",g:.6})},thunder:(e,t)=>{P(e,t,{t:0,d:.18,g:.85}),P(e,t,{t:.08,d:1.1,g:.6,filterFreq:320,filterType:"lowpass"}),f(e,t,{f:75,slideTo:25,t:.04,d:.9,type:"triangle",g:.5})},"laser-blast":(e,t)=>{f(e,t,{f:2400,slideTo:120,t:0,d:.22,type:"sawtooth",g:.4}),f(e,t,{f:1800,slideTo:90,t:.03,d:.2,type:"sine",g:.3})},"pixel-jump":(e,t)=>{f(e,t,{f:160,slideTo:640,t:0,d:.15,type:"square",g:.3})},"retro-game-over":(e,t)=>{[{f:523.25,t:0,d:.18},{f:392,t:.18,d:.18},{f:311.13,t:.36,d:.22},{f:261.63,t:.58,d:.45}].forEach(n=>f(e,t,{...n,type:"square",g:.25}))},"magic-sparkle":(e,t)=>{[1046.5,1318.5,1567.98,2093,2637].forEach((i,n)=>{f(e,t,{f:i,t:n*.07,d:.35,type:"sine",g:.25})})},"sub-drop":(e,t)=>{f(e,t,{f:130,slideTo:32,t:0,d:.85,type:"sine",g:.8})},"zen-gong":(e,t)=>{[185,370,555,925].forEach((i,n)=>{f(e,t,{f:i,t:0,d:1.4-n*.2,type:"sine",g:.35/(n+1)})}),P(e,t,{t:0,d:.08,g:.3,filterFreq:600,filterType:"lowpass"})},"speed-whoosh":(e,t)=>{P(e,t,{t:0,d:.28,g:.5,filterFreq:1400,filterType:"bandpass"}),f(e,t,{f:280,slideTo:720,t:0,d:.15,type:"sine",g:.2}),f(e,t,{f:720,slideTo:180,t:.15,d:.15,type:"sine",g:.15})},"buzzer-deny":(e,t)=>{f(e,t,{f:115,t:0,d:.38,type:"sawtooth",g:.35}),f(e,t,{f:122,t:0,d:.38,type:"sawtooth",g:.35})},"applause-burst":(e,t)=>{P(e,t,{t:0,d:.85,g:.45,filterFreq:2200,filterType:"bandpass"});for(let i=0;i<6;i++)f(e,t,{f:600+Math.random()*400,t:.1+i*.1,d:.08,type:"triangle",g:.15})},"combo-ping":(e,t)=>{f(e,t,{f:1760,slideTo:1700,t:0,d:.22,type:"sine",g:.35}),f(e,t,{f:3520,t:0,d:.08,type:"triangle",g:.15})},"cyber-glitch":(e,t)=>{for(let i=0;i<7;i++){let n=180+i*230%1600;f(e,t,{f:n,t:i*.04,d:.035,type:i%2===0?"square":"sawtooth",g:.2}),P(e,t,{t:i*.04,d:.03,g:.18})}}},Sn=Object.keys(et);var te=null,ne=null;function ye(){te&&(clearInterval(te),te=null)}function be(){if(ye(),ne=null,I&&I.state!=="closed"){let e=I.currentTime;for(let t of K)try{t.gain.cancelScheduledValues(e),t.gain.setValueAtTime(Math.max(1e-4,t.gain.value),e),t.gain.exponentialRampToValueAtTime(1e-4,e+.06),setTimeout(()=>{try{t.disconnect()}catch{}K.delete(t)},80)}catch{K.delete(t)}}for(let e of W)try{e.pause(),e.currentTime=0}catch{}if(W.clear(),typeof speechSynthesis<"u")try{speechSynthesis.cancel()}catch{}}async function tt(e,t={}){if(!e||t.muted||!e.sources?.length)return;let i=Math.min(1,Math.max(0,(t.volume??.8)*(e.volume??1)));if(i<=0)return;let n=Ke(e.sources,Ze);if(!n)return;Ze=n;let r=typeof n=="object"?n.src:n;if(!r)return;let o=typeof n=="object"&&Number.isFinite(n.volume)?n.volume:1,s=Math.min(1,Math.max(0,i*o)),c=typeof n=="object"&&Number.isFinite(n.start)?Math.max(0,n.start):0,a=typeof n=="object"&&Number.isFinite(n.end)?n.end:null;try{if(r.startsWith("builtin:")){let l=r.slice(8),d=et[l];if(!d)return;let u=Dt();if(!u)return;let p=u.createGain();p.gain.setValueAtTime(s,u.currentTime),p.connect(u.destination),K.add(p),d(u,p),setTimeout(()=>{try{p.disconnect()}catch{}K.delete(p)},2500)}else if(r.startsWith("tts:"))await ie(r.slice(4),{},s);else{let l=await N(r);if(!l)return;let d=new Audio(l);d.volume=s,W.add(d),d.addEventListener("ended",()=>W.delete(d),{once:!0});let u=()=>{a!=null&&d.currentTime>=a&&(d.pause(),W.delete(d),d.removeEventListener("timeupdate",u))};if(c>0||a!=null){d.addEventListener("timeupdate",u);let p=async()=>{c>0&&(d.currentTime=c),await d.play()};d.readyState>=1?await p():d.addEventListener("loadedmetadata",p,{once:!0})}else await d.play()}}catch(l){Qe(l)}}var ge=null;function Rt(){if(!("speechSynthesis"in window))return Promise.resolve([]);let e=speechSynthesis.getVoices();return e.length?Promise.resolve(e):(ge||=new Promise(t=>{let i=setTimeout(()=>{ge=null,t(speechSynthesis.getVoices())},1500);speechSynthesis.addEventListener("voiceschanged",()=>{clearTimeout(i),t(speechSynthesis.getVoices())},{once:!0})}),ge)}var J=(e,t,i)=>Math.min(i,Math.max(t,e));function _t(e="",t=1){let i=String(e||"").trim().length,n=J(Number(t)||1,.5,2),r=i/(14*n)*2+2.5;return Math.min(20,Math.max(2.5,r))*1e3}async function ie(e,t={},i=.8){if(typeof window>"u"||!("speechSynthesis"in window))return;let n=String(e||"").slice(0,160).trim();if(!n)return;let r=await Rt(),o=Ge(r,t),s=new SpeechSynthesisUtterance(n);o?(s.voice=o,s.lang=o.lang):t.lang&&(s.lang=t.lang),s.pitch=J(t.pitch??1,0,2),s.rate=J(t.rate??1,.5,2),s.volume=J(i,0,1),ye();try{speechSynthesis.cancel()}catch{}return new Promise(c=>{let a=!1,l=null,d=null,u=()=>{a||(a=!0,ye(),clearTimeout(l),clearTimeout(d),ne===s&&(ne=null),c())};s.onend=u,s.onerror=u;let p=_t(n,s.rate);l=setTimeout(u,p),d=setTimeout(u,2e4),te=setInterval(()=>{typeof speechSynthesis<"u"&&speechSynthesis.speaking&&(speechSynthesis.pause(),speechSynthesis.resume())},5e3),ne=s;try{speechSynthesis.speak(s)}catch{u()}})}var zt=new Map;async function nt(e,t={}){if(!e||t.muted)return;let i=J((t.volume??.8)*(t.voiceVolume??1),0,1),{persona:n,line:r}=e,o=t.personaTuning?.[n?.id]||{},s={...n?.tts||{},...r?.tts||{},pitch:o.pitch??r?.tts?.pitch??n?.tts?.pitch??1,rate:o.rate??r?.tts?.rate??n?.tts?.rate??1,localOnly:t.voiceLocalOnly};if(r?.src)try{let c=zt.get(r.src),a=c?c.src:await N(r.src);if(a)return new Promise(l=>{let d=!1,u=null,p=setTimeout(()=>g(),2e4),m=new Audio(a);m.volume=i,W.add(m);let g=()=>{d||(d=!0,clearTimeout(u),clearTimeout(p),W.delete(m),l())};m.addEventListener("ended",g,{once:!0}),m.addEventListener("error",()=>{g(),r.text&&ie(r.text,s,i)},{once:!0}),m.addEventListener("loadedmetadata",()=>{Number.isFinite(m.duration)&&m.duration>0&&(u=setTimeout(g,(m.duration+1.5)*1e3))},{once:!0}),m.play().catch(()=>{g(),r.text&&ie(r.text,s,i)})})}catch{}if(r?.text)return ie(r.text,s,i)}var It=`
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
`,Q=null,Z=0;function Ot(){Z++,be(),Q?.(),Q=null}function Bt(e={}){if(e.safeMode||e.reducedMotion)return!0;if(typeof window<"u"&&typeof window.matchMedia=="function")try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}return!1}function Ft(e={},t=!1){return Math.round(1800*(e.durationScale||1)*(t?.6:1))}function Nt(e,t={},i=[]){let n=[];e==="accepted"?(n.push(t.verdictLabel||"Accepted"),t.runtimePercentile!=null&&n.push(`Beats ${t.runtimePercentile} percent.`)):n.push(t.verdictLabel||"Submission failed.");for(let r of i)r.type==="mercy"&&r.line&&n.push(`${r.line}.`);return n.join(" ").replace(/\s+/g," ").trim()}async function it(e,t,i={},{settings:n={},effects:r=[],holdUntil:o=null}={}){Ot();let s=Z,c=Bt(n),a=Ft(n,c),l=c?300:550,d=c?300:450,u=t.strip,p=typeof document<"u"?document.activeElement:null,m=document.createElement("div");m.setAttribute("data-leetcode-effects","");let g=m.attachShadow({mode:"closed"}),k=document.createElement("style");k.textContent=It;let L=Nt(e,i,r),S=document.createElement("div");S.className="sr-only",S.setAttribute("role","status"),S.setAttribute("aria-live","polite"),S.setAttribute("aria-atomic","true"),S.textContent=L,m.setAttribute("aria-label",L);let b=document.createElement("div");b.className=`root${c?" reduced safe-mode":""}`,b.style.setProperty("--font",O[u.text.font]||O.impact),b.style.setProperty("--bg",He(u.background)),b.style.setProperty("--fg",D(u.text.color,"#fff")),b.style.setProperty("--accent",D(u.accentColor,"#fff")),b.style.setProperty("--tint",D(t.overlay?.tint,"rgba(0,0,0,.35)"));let w=document.createElement("div");w.className="stage",!c&&n.screenShake!==!1&&w.classList.add("shake"),i.verdict&&w.classList.add(`verdict-${i.verdict}`);let h=(T,M,x="div")=>{let v=document.createElement(x);return v.className=T,M?.appendChild(v),v};if(h("tint",w),!c&&u.speedLines!==!1&&h("lines",w),c||h("flash",w),!c&&e==="accepted"){let T=h("sparks",w),M=18;for(let x=0;x<M;x++){let v=h("spark",T),y=x/M*Math.PI*2+(x%2===0?.2:-.2),E=70+x*17%110,se=Math.round(Math.cos(y)*E),H=Math.round(Math.sin(y)*E),mt=30+x%5*10,ht=45+x%3*5;v.style.setProperty("--x",`${mt}%`),v.style.setProperty("--y",`${ht}%`),v.style.setProperty("--dx",`${se}px`),v.style.setProperty("--dy",`${H}px`),v.style.setProperty("--size",`${4+x%4*1.5}px`),v.style.setProperty("--delay",`${.14+x%6*.025}s`)}}let A=h("band",w);h("strip-shadow",A),h("stripe top",A),h("edge top",A);let _=h("strip",A);h("halftone",_);let j=h("watermark",_);j.textContent=U(u.text.main,i)||i.verdictLabel||"ACCEPTED",h("edge bottom",A),h("stripe bottom",A);let z=await N(u.image?.src);if(s!==Z)return;if(z){let T=h(`art ${u.image.position==="left"?"left":"right"}`,_,"img");T.src=z,T.alt=""}let C=h("text",_),$=/\{runtimePercentile\}/.test(u.text.sub||"")&&i.runtimePercentile==null,V=h("main",C);V.textContent=U(u.text.main,i);let B=$?u.text.subFallback||i.verdictLabel:u.text.sub;if(B&&(h("sub",C).textContent=U(B,i)),typeof window<"u"&&C.scrollHeight>175){let T=parseFloat(window.getComputedStyle(V).fontSize)||60;for(;C.scrollHeight>175&&T>22;)T-=4,V.style.fontSize=`${T}px`}return b.appendChild(w),g.append(k,S,b),document.documentElement.appendChild(m),new Promise(T=>{let M=!1,x=null,v=()=>{if(!M){if(M=!0,clearTimeout(x),window.removeEventListener("keydown",y,!0),be(),m.remove(),Q===v&&(Q=null),p&&typeof p.focus=="function"&&typeof document<"u"&&document.contains(p)&&document.activeElement!==p)try{p.focus()}catch{}T()}},y=E=>{E.key==="Escape"&&(E.preventDefault(),E.stopPropagation(),v())};b.addEventListener("click",v),window.addEventListener("keydown",y,!0),Q=v,b.classList.add("phase-enter"),x=setTimeout(async()=>{if(M||s!==Z)return;b.classList.remove("phase-enter"),b.classList.add("phase-hold");let E=new Promise(H=>{x=setTimeout(H,a)}),se=new Promise(H=>setTimeout(H,2e4));o&&typeof o.then=="function"?await Promise.race([Promise.all([E,o.catch(()=>{})]),se]):await E,!(M||s!==Z)&&(b.classList.remove("phase-hold"),b.classList.add("phase-exit"),x=setTimeout(v,d))},l)})}var Ut=["accepted","accepted_first_try","accepted_hard","combo_5","combo_10","combo_20","level_up","rank_up","rejected","rejected_time_limit","rejected_memory_limit","rejected_runtime_error","rejected_compile_error","rejected_wrong_answer","rejected_output_limit","mercy"],Wt=["builtin:","assets/","idb:","data:audio/"];function re(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function Vt(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let i=e.slice(t+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function qt(e){if(typeof e!="string"||!e.trim())return!1;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("javascript:")||t.startsWith("file:")||t.startsWith("blob:")?!1:Wt.some(i=>t.startsWith(i))}function xe(e){let t=[];if(!e||typeof e!="object")return{ok:!1,errors:["Persona is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>60?t.push("name cannot exceed 60 characters"):re(e.name)&&t.push("name cannot contain HTML markup"),e.description&&re(e.description)&&t.push("description cannot contain HTML markup"),e.direction&&re(e.direction)&&t.push("direction cannot contain HTML markup"),typeof e.featured<"u"&&typeof e.featured!="boolean"&&t.push("featured must be a boolean"),(!e.tts||typeof e.tts.lang!="string"||!e.tts.lang.trim())&&t.push("tts.lang is required"),!e.lines||typeof e.lines!="object")t.push("lines is required");else{for(let n of["accepted","rejected"])(!Array.isArray(e.lines[n])||!e.lines[n].length)&&t.push(`lines.${n} needs at least one line`);let i=0;for(let[n,r]of Object.entries(e.lines)){if(!Ut.includes(n)){t.push(`unknown category: ${n}`);continue}if(!Array.isArray(r)){t.push(`lines.${n} must be an array`);continue}for(let o=0;o<r.length;o++){let s=r[o];if(!s||typeof s.text!="string"&&typeof s.src!="string"){t.push(`lines.${n}[${o}]: each line needs text or src`);continue}if(typeof s.text=="string"&&(s.text.length>120&&t.push(`lines.${n}[${o}]: text exceeds 120 characters`),re(s.text)&&t.push(`lines.${n}[${o}]: text contains HTML markup`)),typeof s.src=="string"){if(!qt(s.src))t.push(`lines.${n}[${o}]: src format not allowed (remote URLs prohibited)`);else if(s.src.startsWith("data:audio/")){let c=Vt(s.src);c>3145728&&t.push(`lines.${n}[${o}]: embedded audio exceeds 3 MB limit`),i+=c}}}}i>8388608&&t.push(`Total embedded audio (${(i/1024/1024).toFixed(1)} MB) exceeds 8 MB cap`)}return{ok:t.length===0,errors:t}}var oe=null;async function rt(e={}){if(!oe)try{let n=s=>typeof chrome<"u"&&chrome.runtime?.getURL?chrome.runtime.getURL(s):s,r=await(await fetch(n("voices/index.json"))).json();oe=(await Promise.all(r.personas.map(async s=>(await fetch(n(`voices/personas/${s}.json`))).json()))).filter(s=>xe(s).ok)}catch(n){console.warn("[LeetCode Effects] Failed to load shipped personas:",n),oe=[]}let t=Array.isArray(e?.customPersonas)?e.customPersonas.filter(n=>xe(n).ok):[];return[...oe.filter(n=>!t.some(r=>r.id===n.id)),...t]}function Ht(e,t={},i=[]){let n=o=>i.find(s=>s.type===o),r=[];return e==="accepted"?(t.attempt===1&&r.push("accepted_first_try"),t.difficulty==="Hard"&&r.push("accepted_hard"),r.push("accepted")):((n("mercy")||typeof t.failuresInARow=="number"&&t.failuresInARow>=5)&&r.push("mercy"),t.verdict&&r.push(`rejected_${t.verdict}`),r.push("rejected")),r}var Xt=(e,t)=>{let i=[...e];for(let n=i.length-1;n>0;n--){let r=Math.floor(t()*(n+1));[i[n],i[r]]=[i[r],i[n]]}return i};function ot({personas:e=[],selectedIds:t=[],mode:i="random",side:n,view:r={},effects:o=[],overrides:s={},lastKey:c=null,rng:a=Math.random}={}){let l=r?.verdict&&s?.[r.verdict]||n&&s?.[n],d=[];if(l){let p=e.find(m=>m.id===l);p&&(d=[p])}if(d.length||(d=t.map(p=>e.find(m=>m.id===p)).filter(Boolean)),!d.length)return null;d=i==="fixed"||l?[d[0]]:Xt(d,a);let u=Ht(n,r,o);for(let p of d)for(let m of u){let g=p.lines?.[m];if(!g?.length)continue;let k=g.map((w,h)=>({line:w,key:`${p.id}:${m}:${h}`})),L=k.filter(w=>w.key!==c),S=L.length?L:k,b=S[Math.floor(a()*S.length)];return{persona:p,category:m,line:b.line,key:b.key}}return null}function Yt(e){switch(String(e||"").toLowerCase()){case"easy":return{color:"#00b8a3",bg:"rgba(0, 184, 163, 0.16)",border:"#00b8a3"};case"hard":return{color:"#ff375f",bg:"rgba(255, 55, 95, 0.16)",border:"#ff375f"};case"medium":default:return{color:"#ffc01e",bg:"rgba(255, 192, 30, 0.16)",border:"#ffc01e"}}}function Gt(e){let t=String(e||"").length;return t<=8?64:t<=14?52:t<=22?40:32}function Kt(e){let t=String(e||"").trim();if(!t)return{lines:["LeetCode Problem"],fontSize:40,lineHeight:48};if(t.length<=26)return{lines:[t],fontSize:40,lineHeight:48};let i=t.split(/\s+/);if(i.length>1){let c=Math.ceil(t.length/2),a="",l="";for(let p of i)!a||(a+" "+p).length<=c+4?a=a?`${a} ${p}`:p:l=l?`${l} ${p}`:p;let d=t.length>55?26:t.length>40?30:34,u=d+8;return{lines:[a,l].filter(Boolean),fontSize:d,lineHeight:u}}let n=Math.ceil(t.length/2),r=t.slice(0,n),o=t.slice(n,t.length>55?n+28:t.length),s=t.length>50?26:32;return{lines:[r,o+(t.length>55?"\u2026":"")],fontSize:s,lineHeight:s+8}}function st(e={}){let t=e.width||1200,i=e.height||630,n=e.view||{},r=e.settings||{},o=e.theme||{},s=o.accepted?.strip||o.strip||{background:{type:"solid",value:"#14141a"},accentColor:"#1f4bff",text:{font:"impact",color:"#ffffff",main:"ACCEPTED",sub:"{runtime} \xB7 Beats {runtimePercentile}%"}},c=!!r.hideProblemName,a=c?"LeetCode Problem":n.problem||"LeetCode Problem",l=Kt(a,780),d=n.difficulty||"Medium",u=Yt(d),p=s.text?.main||"ACCEPTED",m=U(p,n)||"ACCEPTED",g=s.text?.font||"impact",k=Gt(m),L=/\{runtimePercentile\}/.test(s.text?.sub||"")&&n.runtimePercentile==null?s.text?.subFallback||n.verdictLabel||"ACCEPTED":s.text?.sub||"ACCEPTED",S=U(L,n),b=n.runtime||"\u2014",w=n.runtimePercentile!=null?`Beats ${n.runtimePercentile}%`:"Runtime",h=n.memoryPercentile!=null?`Beats ${n.memoryPercentile}%`:"Optimal",A=[{label:"RUNTIME",value:b,sub:w},{label:"MEMORY",value:h,sub:"Percentile"}],_=60,j=515,z=82,C=50,$=495,V=A.map((B,T)=>({...B,x:_+T*(j+C),y:$,width:j,height:z}));return{width:t,height:i,themeId:o.id||"custom",header:{branding:"LEETCODE EFFECTS",problem:{raw:a,hidden:c,lines:l.lines,fontSize:l.fontSize,lineHeight:l.lineHeight,x:60,y:80,maxWidth:780},difficulty:{label:d.toUpperCase(),...u,x:1010,y:62,width:130,height:38}},strip:{cx:t/2,cy:280,width:1500,height:135,angleDeg:-10,background:s.background||{type:"solid",value:"#14141a"},accentColor:D(s.accentColor,"#1f4bff"),textColor:D(s.text?.color,"#ffffff"),fontKey:g,fontStack:O[g]||O.impact,mainText:m,mainFontSize:k,subText:S,subFontSize:19,image:s.image||null,watermarkText:m},stats:V,footer:{note:"VERIFIED VERDICT \xB7 NO PERSONAL DATA OR CODE"}}}function at(e,t,i=null){if(!t){if(typeof document>"u")return null;t=document.createElement("canvas")}t.width=e.width,t.height=e.height;let n=t.getContext("2d");if(!n)return t;n.fillStyle="#0f1015",n.fillRect(0,0,e.width,e.height);let r=n.createLinearGradient(0,0,e.width,e.height);r.addColorStop(0,"#151722"),r.addColorStop(1,"#090a0e"),n.fillStyle=r,n.fillRect(0,0,e.width,e.height),n.fillStyle="rgba(255, 255, 255, 0.035)";for(let a=12;a<e.width;a+=24)for(let l=12;l<e.height;l+=24)n.beginPath(),n.arc(a,l,1.5,0,Math.PI*2),n.fill();n.font="800 12px system-ui, -apple-system, sans-serif",n.fillStyle="#6f8dff",n.textAlign="left",n.textBaseline="top",n.fillText("LEETCODE EFFECTS \xB7 VICTORY CARD",e.header.problem.x,40),n.font=`900 ${e.header.problem.fontSize}px ${O.clean}`,n.fillStyle="#ffffff";let o=e.header.problem.y;for(let a of e.header.problem.lines)n.fillText(a,e.header.problem.x,o),o+=e.header.problem.lineHeight;let s=e.header.difficulty;n.save(),n.fillStyle=s.bg,n.strokeStyle=s.border,n.lineWidth=2,n.beginPath(),n.roundRect?n.roundRect(s.x,s.y,s.width,s.height,6):n.rect(s.x,s.y,s.width,s.height),n.fill(),n.stroke(),n.font="800 14px monospace",n.fillStyle=s.color,n.textAlign="center",n.textBaseline="middle",n.fillText(s.label,s.x+s.width/2,s.y+s.height/2),n.restore(),n.save(),n.translate(e.strip.cx,e.strip.cy),n.rotate(e.strip.angleDeg*Math.PI/180),n.fillStyle="rgba(0, 0, 0, 0.55)",n.fillRect(-e.strip.width/2,-e.strip.height/2+18,e.strip.width,e.strip.height),n.fillStyle=e.strip.accentColor,n.globalAlpha=.45,n.fillRect(-e.strip.width/2,-e.strip.height/2-14,e.strip.width,3),n.fillRect(-e.strip.width/2,e.strip.height/2+11,e.strip.width,3),n.globalAlpha=1,n.fillRect(-e.strip.width/2,-e.strip.height/2-8,e.strip.width,8),n.fillRect(-e.strip.width/2,e.strip.height/2,e.strip.width,8);let c=e.strip.background;if(c&&c.type==="gradient"&&Array.isArray(c.stops)&&c.stops.length>=2){let l=((Number.isFinite(c.angle)?c.angle:90)-90)*Math.PI/180,d=e.strip.width/2,u=-Math.cos(l)*d,p=-Math.sin(l)*(e.strip.height/2),m=Math.cos(l)*d,g=Math.sin(l)*(e.strip.height/2),k=n.createLinearGradient(u,p,m,g);c.stops.forEach((L,S)=>k.addColorStop(S/(c.stops.length-1),D(L,"#333"))),n.fillStyle=k}else n.fillStyle=D(c?.value||"#14141a");n.fillRect(-e.strip.width/2,-e.strip.height/2,e.strip.width,e.strip.height),n.fillStyle="rgba(255, 255, 255, 0.08)";for(let a=-e.strip.width/2;a<e.strip.width/2;a+=18)for(let l=-e.strip.height/2;l<e.strip.height/2;l+=18)n.beginPath(),n.arc(a,l,1.2,0,Math.PI*2),n.fill();n.strokeStyle="rgba(255, 255, 255, 0.12)",n.lineWidth=1.5;for(let a=-6;a<=6;a++){let l=a*90;n.beginPath(),n.moveTo(l-40,-e.strip.height/2),n.lineTo(l+40,e.strip.height/2),n.stroke()}if(n.font=`italic 900 ${e.strip.mainFontSize*1.5}px ${e.strip.fontStack}`,n.fillStyle="rgba(255, 255, 255, 0.06)",n.textAlign="center",n.textBaseline="middle",n.fillText(e.strip.watermarkText,0,-4),i)try{let l=e.strip.image?.position==="left"?-380:260;n.drawImage(i,l,-120/2,120,120)}catch{}n.font=`italic 900 ${e.strip.mainFontSize}px ${e.strip.fontStack}`,n.fillStyle=e.strip.textColor,n.textAlign="center",n.textBaseline="middle",n.fillText(e.strip.mainText,0,-10),n.font=`700 ${e.strip.subFontSize}px ${O.mono}`,n.fillStyle=e.strip.accentColor,n.fillText(e.strip.subText,0,36),n.restore();for(let a of e.stats)n.save(),n.fillStyle="#181a24",n.strokeStyle="#282b3c",n.lineWidth=2,n.beginPath(),n.roundRect?n.roundRect(a.x,a.y,a.width,a.height,4):n.rect(a.x,a.y,a.width,a.height),n.fill(),n.stroke(),n.font="800 11px system-ui, sans-serif",n.fillStyle="#83879a",n.textAlign="left",n.textBaseline="top",n.fillText(a.label,a.x+14,a.y+12),n.font="900 22px monospace",n.fillStyle="#f1efe8",n.fillText(a.value,a.x+14,a.y+28),n.font="700 11px system-ui, sans-serif",n.fillStyle="#6f8dff",n.fillText(a.sub,a.x+14,a.y+56),n.restore();return n.font="600 11px system-ui, -apple-system, sans-serif",n.fillStyle="#55586b",n.textAlign="center",n.textBaseline="bottom",n.fillText(e.footer.note,e.width/2,612),t}function ct(e){return new Promise(t=>{if(!e||typeof e.toBlob!="function"){t(null);return}e.toBlob(i=>t(i),"image/png")})}function we(e,t="leetcode-effects-win.png"){if(typeof window>"u"||!e)return;let i=document.body||document.documentElement;if(!i)return;function n(o,s){let c=document.createElement("a");c.href=o,c.download=t,c.style.display="none",i.appendChild(c),c.click(),setTimeout(()=>{c.remove(),s&&s()},1500)}if(typeof FileReader<"u")try{let o=new FileReader;o.onload=()=>{n(o.result)},o.onerror=()=>{let s=URL.createObjectURL(e);n(s,()=>URL.revokeObjectURL(s))},o.readAsDataURL(e);return}catch{}let r=URL.createObjectURL(e);n(r,()=>URL.revokeObjectURL(r))}async function lt(e,t="leetcode-effects-win.png"){if(typeof navigator<"u"&&navigator.clipboard?.write&&typeof ClipboardItem<"u")try{let i=new ClipboardItem({"image/png":e});return await navigator.clipboard.write([i]),{success:!0,method:"clipboard"}}catch(i){console.warn("[LeetCode Effects] Clipboard write failed, falling back to download:",i)}return we(e,t),{success:!0,method:"download"}}async function Jt(e){if(!e||typeof Image>"u")return null;let t=await N(e);return t?new Promise(i=>{let n=new Image;n.crossOrigin="anonymous",n.onload=()=>i(n),n.onerror=()=>i(null),n.src=t}):null}async function dt(e={}){let{theme:t={},view:i={},settings:n={},container:r=document.body,onClose:o=()=>{}}=e,s={...n},c=await Jt(t.accepted?.strip?.image?.src||t.strip?.image?.src),a=document.createElement("div");a.className="share-modal-overlay",a.style.cssText=`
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
  `;let u=document.createElement("div"),p=document.createElement("h3");p.textContent="Share Victory Card",p.style.cssText="margin:0;font-size:18px;font-weight:900;letter-spacing:.02em;text-transform:uppercase;";let m=document.createElement("p");m.textContent="1200x630 PNG \xB7 No usernames or personal code",m.style.cssText="margin:2px 0 0;font-size:11px;color:#8f92a3;",u.append(p,m);let g=document.createElement("button");g.type="button",g.textContent="\u2715",g.setAttribute("aria-label","Close dialog"),g.style.cssText=`
    background: none; border: none; color: #f1efe8; font-size: 20px;
    font-weight: bold; cursor: pointer; padding: 4px 8px; line-height: 1;
  `,d.append(u,g);let k=document.createElement("div");k.style.cssText="padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;";let L=document.createElement("label");L.style.cssText=`
    display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700;
    cursor: pointer; user-select: none;
  `;let S=document.createElement("input");S.type="checkbox",S.checked=!!s.hideProblemName;let b=document.createElement("span");b.textContent="Hide problem name (Privacy Mode)",L.append(S,b);let w=document.createElement("div");w.style.cssText=`
    background: #090a0f; border: 2px solid #282a36; border-radius: 4px;
    display: flex; justify-content: center; align-items: center; overflow: hidden;
    box-shadow: inset 0 2px 8px rgba(0,0,0,0.6);
  `;let h=document.createElement("img");h.alt="Share card preview",h.style.cssText="width: 100%; height: auto; display: block; border-radius: 2px;",w.appendChild(h);let A=document.createElement("div");A.style.cssText=`
    display: none; padding: 8px 12px; font-size: 12px; font-weight: 700;
    border-radius: 3px; text-align: center;
  `,k.append(L,w,A);let _=document.createElement("div");_.style.cssText=`
    display: flex; justify-content: flex-end; align-items: center; gap: 10px;
    padding: 12px 18px; border-top: 2px solid #282a36; background: #1c1d26;
  `;let j=document.createElement("button");j.type="button",j.textContent="Copy Image",j.style.cssText=`
    background: #1f4bff; color: #fff; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `;let z=document.createElement("button");z.type="button",z.textContent="Download PNG",z.style.cssText=`
    background: #2a2d3d; color: #f1efe8; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `,_.append(z,j),l.append(d,k,_),a.appendChild(l),r.appendChild(a);try{l.focus()}catch{}let C=null,$=null,B=`leetcode-${i.slug||"problem"}-win.png`;async function T(){let y=st({theme:t,view:i,settings:s}),E=document.createElement("canvas");at(y,E,c),C=await ct(E),C&&($&&URL.revokeObjectURL($),$=URL.createObjectURL(C),h.src=$)}await T();function M(y,E=!1){A.style.display="block",A.textContent=y,A.style.background=E?"#ff375f":"#00b8a3",A.style.color="#fff",setTimeout(()=>{A.style.display="none"},4e3)}S.addEventListener("change",async y=>{s.hideProblemName=y.target.checked;try{await Ie({hideProblemName:y.target.checked})}catch{}await T()}),j.addEventListener("click",async()=>{if(!C)return;j.disabled=!0;let y=await lt(C,B);j.disabled=!1,y.method==="clipboard"?M("Copied image to clipboard!"):M("Saved PNG to downloads (clipboard unavailable)")}),z.addEventListener("click",()=>{C&&(we(C,B),M("Downloaded PNG!"))});function x(){window.removeEventListener("keydown",v,!0),$&&(URL.revokeObjectURL($),$=null),a.remove(),o()}function v(y){y.key==="Escape"&&(y.preventDefault(),y.stopPropagation(),x())}return g.addEventListener("click",y=>{y.preventDefault(),y.stopPropagation(),x()}),a.addEventListener("click",y=>{y.target===a&&(y.preventDefault(),y.stopPropagation(),x())}),window.addEventListener("keydown",v,!0),{close:x}}var R=null,ve=null;function ut(e,t,i){R&&(clearTimeout(ve),R.remove(),R=null);let n=document.body||document.documentElement;if(!n)return;R=document.createElement("div"),R.id="leetcode-effects-share-host",R.style.cssText="position:fixed;bottom:24px;left:24px;z-index:2147483646;pointer-events:none;";let r=R.attachShadow({mode:"closed"}),o=document.createElement("style");o.textContent=`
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
  `;let s=document.createElement("div");s.className="share-pill",s.setAttribute("role","status");let c=document.createElement("span");c.className="pill-label",c.textContent="Solved!";let a=document.createElement("button");a.type="button",a.className="share-btn",a.textContent="Share Win";let l=document.createElement("button");l.type="button",l.className="dismiss-btn",l.textContent="\u2715",l.title="Dismiss",s.append(c,a,l),r.append(o,s),n.appendChild(R);function d(){clearTimeout(ve),R&&(R.remove(),R=null)}l.addEventListener("click",d),a.addEventListener("click",()=>{d(),dt({theme:e,view:t,settings:i,container:document.body||document.documentElement,onClose:()=>{}})}),ve=setTimeout(d,8e3)}function Zt(){let e=new Map,t=0;return{recordSubmission(i,n){let r=i||"unknown",o=(e.get(r)||0)+1;return e.set(r,o),n==="accepted"?t=0:t+=1,{attempt:o,failuresInARow:t,isMercy:n!=="accepted"&&t>=5}},getAttemptCount(i){return e.get(i||"unknown")||0},getFailuresInARow(){return t},reset(){e.clear(),t=0}}}var pt=Zt();var ft=null,Qt=e=>e?String(e).split("-").filter(Boolean).map(t=>t[0].toUpperCase()+t.slice(1)).join(" "):"Unknown Problem";async function en(e){let t=await pe();if(!t.enabled)return;let i=e.verdict==="accepted"?"accepted":"rejected",n=pt.recordSubmission(e.slug,e.verdict),r=[];n.isMercy&&r.push({type:"mercy"});let o=await Ve(t),s=qe(o,t,i,e.verdict);if(!s)return;let c={...e,problem:Qt(e.slug),attempt:n.attempt,failuresInARow:n.failuresInARow},a=i!=="accepted"&&e.verdict&&t.verdictSounds?.[e.verdict],l=a?{sources:[a],volume:1}:s[i].sound;i==="accepted"&&Oe({problem:c.problem,slug:e.slug,difficulty:e.difficulty,runtime:e.runtime,runtimePercentile:e.runtimePercentile,memoryPercentile:e.memoryPercentile,themeId:s.id,timestamp:e.timestamp||Date.now()}).catch(()=>{});let d=t.voiceEnabled&&t.voiceLayering!=="sfx-only";(t.voiceLayering!=="voice-only"||!t.voiceEnabled)&&tt(l,t);let u=null;if(d){let p=await rt(t),m=ot({personas:p,selectedIds:t.voiceIds,mode:t.voiceMode,side:i,view:c,effects:r,overrides:t.voiceOverrides,lastKey:ft});if(m){ft=m.key;let g=t.voiceLayering==="both"?350:0;u=new Promise(k=>{setTimeout(async()=>{try{await nt(m,t)}finally{k()}},g)})}}await it(i,s[i],c,{settings:t,effects:r,holdUntil:u}),i==="accepted"&&ut(s,c,t)}De(e=>en(e).catch(t=>console.debug("[LeetCode Effects] Error handling event:",t)));})();
