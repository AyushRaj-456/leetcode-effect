(()=>{var Ne="leetcode-effects",K={accepted:{label:"ACCEPTED",code:10},wrong_answer:{label:"WRONG ANSWER",code:11},memory_limit:{label:"MEMORY LIMIT EXCEEDED",code:12},output_limit:{label:"OUTPUT LIMIT EXCEEDED",code:13},time_limit:{label:"TIME LIMIT EXCEEDED",code:14},runtime_error:{label:"RUNTIME ERROR",code:15},compile_error:{label:"COMPILE ERROR",code:20}},we=Object.fromEntries(Object.entries(K).map(([e,t])=>[t.code,e]));var jt={accepted:"accepted","wrong answer":"wrong_answer","memory limit exceeded":"memory_limit","output limit exceeded":"output_limit","time limit exceeded":"time_limit","runtime error":"runtime_error","compile error":"compile_error"};function ee(e=typeof location<"u"?location.pathname:""){if(!e||typeof e!="string")return null;let t=/\/problems\/([^/?#]+)/i.exec(e);return t?t[1]:null}function ve(e=typeof location<"u"?location.search:""){return e?(typeof e=="string"?new URLSearchParams(e):e).get("envType")==="daily-question":!1}function ke(e=typeof location<"u"?location.pathname:""){return typeof e=="string"&&e.startsWith("/contest/")}function ze(e){return e?String(e).toLowerCase().startsWith("runcode"):!1}function Fe(e){return typeof e=="number"&&Number.isFinite(e)?Math.round(e*10)/10:null}function Bt(e){return typeof e=="string"&&e!=="N/A"&&e.trim().length>0?e.trim():null}function Se(e){if(e!=null&&we[e]){let t=we[e];return{verdict:t,verdictLabel:K[t]?.label??"RESULT"}}if(typeof e=="string"){let t=e.trim().toLowerCase(),i=jt[t];if(i&&K[i])return{verdict:i,verdictLabel:K[i].label}}return{verdict:"wrong_answer",verdictLabel:K.wrong_answer.label}}function Ue(e,t={},{slug:i,difficulty:n,search:r="",pathname:o="",timestamp:s=Date.now()}={}){let{verdict:c,verdictLabel:a}=Se(t.status_code??t.status_msg),d=Bt(t.status_runtime),l=Fe(t.runtime_percentile),u=Fe(t.memory_percentile),f=ve(r||(typeof location<"u"?location.search:"")),m=ke(o||(typeof location<"u"?location.pathname:""));return{submissionId:String(e),slug:i||ee(o)||"unknown-problem",difficulty:n||"Medium",verdict:c,verdictLabel:a,runtime:d,runtimePercentile:l,memoryPercentile:u,isDaily:f,isContest:m,timestamp:typeof s=="number"?s:Date.now()}}var He=/^(Accepted|Wrong Answer|Time Limit Exceeded|Memory Limit Exceeded|Output Limit Exceeded|Runtime Error|Compile Error)$/i;function Nt(e=typeof document<"u"?document:null){if(!e)return null;let t=e.querySelector?.('[data-e2e-locator="submission-result"]');if(t){let n=t.textContent?.trim();if(n&&He.test(n))return Ve(e,n)}let i=e.querySelectorAll?.("div, span, h4, p");if(i){for(let n of i)if(n.children.length===0){let r=n.textContent?.trim();if(r&&He.test(r)&&!n.closest?.("button, nav, a, header"))return Ve(e,r)}}return null}function Ve(e,t){let{verdict:i,verdictLabel:n}=Se(t),r=null,o=null,s=null,c=e.querySelectorAll?.("div, span, p")||[];for(let a of c)if(a.children.length===0){let d=a.textContent?.trim()||"";if(!r){let l=/(\d+(?:\.\d+)?\s*(?:ms|s))\b/i.exec(d);l&&/runtime/i.test(a.parentElement?.textContent||"")&&(r=l[1])}if(o==null){let l=/(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(d);l&&!/memory/i.test(a.parentElement?.textContent||"")&&(o=Math.round(Number(l[1])*10)/10)}if(s==null){let l=/(?:beats|top)\s+(\d+(?:\.\d+)?)\s*%/i.exec(d);l&&/memory/i.test(a.parentElement?.textContent||"")&&(s=Math.round(Number(l[1])*10)/10)}}return{verdict:i,verdictLabel:n,runtime:r,runtimePercentile:o,memoryPercentile:s}}function Ft(e){if(!e||typeof e.getAttribute!="function")return!1;if(e.getAttribute("data-e2e-locator")==="console-submit-button"||e.getAttribute("data-cy")==="submit-code-btn")return!0;let t=e.textContent?.trim()||"";return/^\s*Submit\s*$/i.test(t)&&!/Run/i.test(t)}function zt(e){if(!e||typeof e.getAttribute!="function")return!1;if(e.getAttribute("data-e2e-locator")==="console-run-button"||e.getAttribute("data-cy")==="run-code-btn")return!0;let t=e.textContent?.trim()||"";return/^\s*Run(\s+Code)?\s*$/i.test(t)}function qe({onEvent:e,fetchDifficulty:t,isHandled:i,markHandled:n}){if(typeof document>"u")return()=>{};let r=null,o=null,s=async()=>{if(!r||r.handled)return;let d=Date.now();if(d<r.armedAt)return;let l=Nt(document);if(!l)return;let u=`dom-${r.time}`;if(i(u)||i(r.time)){r.handled=!0;return}r.handled=!0,n(u),n(r.time),console.debug("[LeetCode Effects] DOM fallback triggered for submission",u,l.verdict);let f=ee(location.pathname);if(!f){console.debug("[LeetCode Effects] DOM fallback skipped: could not determine slug");return}let m=await t(f),b={submissionId:u,slug:f,difficulty:m,verdict:l.verdict,verdictLabel:l.verdictLabel,runtime:l.runtime,runtimePercentile:l.runtimePercentile,memoryPercentile:l.memoryPercentile,isDaily:ve(location.search),isContest:ke(location.pathname),timestamp:d};e(b)},c=d=>{let l=d.target?.closest?.('button, [role="button"]');if(l){if(zt(l)){console.debug("[LeetCode Effects] Run button clicked; ignoring");return}if(Ft(l)){console.debug("[LeetCode Effects] Submit button clicked. Arming DOM fallback (3s timeout)"),r?.timer&&clearTimeout(r.timer);let u=Date.now();r={time:u,armedAt:u+3e3,handled:!1,timer:null},r.timer=setTimeout(()=>{r&&!r.handled&&(console.debug("[LeetCode Effects] 3s elapsed without network event. Checking DOM fallback"),s())},3050)}}};document.addEventListener("click",c,!0),o=new MutationObserver(()=>{r&&!r.handled&&Date.now()>=r.armedAt&&s()});let a=document.body||document.documentElement;return a&&o.observe(a,{childList:!0,subtree:!0,characterData:!0}),()=>{document.removeEventListener("click",c,!0),r?.timer&&clearTimeout(r.timer),o&&o.disconnect()}}var te=new Set,Te=new Map,Ye=0;function We(e){return!!(e!=null&&te.has(String(e))||typeof e=="number"&&Math.abs(e-Ye)<2e3)}function Xe(e){if(e!=null&&te.add(String(e)),Ye=Date.now(),te.size>500){let t=te.values().next().value;te.delete(t)}}async function Ge(e){if(!e)return"Medium";if(Te.has(e))return Te.get(e);let t=null,i=new AbortController,n=setTimeout(()=>i.abort(),3e3);try{let r=typeof location<"u"&&(location.hostname==="localhost"||location.hostname==="127.0.0.1")?`${location.origin}/graphql`:"https://leetcode.com/graphql",o=await fetch(r,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({query:"query q($titleSlug: String!){ question(titleSlug:$titleSlug){ difficulty title } }",variables:{titleSlug:e}}),signal:i.signal});clearTimeout(n),o.ok&&(t=(await o.json())?.data?.question?.difficulty||null)}catch{clearTimeout(n),console.debug("[LeetCode Effects] GraphQL difficulty fetch failed or timed out; trying DOM")}if(!t&&typeof document<"u"){let r=document.querySelector?.("[data-difficulty], .text-difficulty-easy, .text-difficulty-medium, .text-difficulty-hard");if(r){let o=r.getAttribute?.("data-difficulty")||r.textContent?.trim(),s=/^(Easy|Medium|Hard)$/i.exec(o||"");s&&(t=s[1][0].toUpperCase()+s[1].slice(1).toLowerCase())}if(!t){let o=[...document.querySelectorAll?.("div,span,p")||[]].find(s=>/^(Easy|Medium|Hard)$/.test(s.textContent?.trim()||"")&&s.children.length===0);o&&(t=o.textContent?.trim()||null)}}return t||="Medium",Te.set(e,t),console.debug(`[LeetCode Effects] Difficulty for '${e}':`,t),t}function Ke(e){let t=qe({onEvent:e,fetchDifficulty:Ge,isHandled:We,markHandled:Xe}),i=async n=>{if(n.source!==window||typeof location<"u"&&n.origin!==location.origin)return;let r=n.data;if(!r||r.source!==Ne||r.type!=="submission-result")return;let o=String(r.id);if(ze(o)){console.debug("[LeetCode Effects] Run code event ignored:",o);return}if(We(o)){console.debug("[LeetCode Effects] Submission already handled; ignoring duplicate:",o);return}Xe(o),console.debug("[LeetCode Effects] Network submission event received:",o);let s=ee(typeof location<"u"?location.pathname:"");if(!s){console.debug("[LeetCode Effects] Could not extract slug for submission:",o);return}let c=await Ge(s),a=Ue(o,r.data,{slug:s,difficulty:c,search:typeof location<"u"?location.search:"",pathname:typeof location<"u"?location.pathname:""});e(a)};return window.addEventListener("message",i),()=>{window.removeEventListener("message",i),t()}}var J={xp:{base:{Easy:10,Medium:25,Hard:60},firstTry:1.5,daily:2,contest:1.5,streakStep:.05,streakCap:.5,percentileBonusAt:90,percentileBonus:.2},comboTiers:[{at:2,label:"COMBO x{n}",tier:"subtle",name:"Subtle Surge"},{at:5,label:"UNSTOPPABLE",tier:"fire",name:"Fire Blast"},{at:10,label:"GODLIKE",tier:"lightning",name:"Lightning Fury"},{at:20,label:"LEGENDARY",tier:"legendary",name:"Legendary Cosmic"}],mercyAfter:5,ranks:[{id:"genin",name:"Genin",minLevel:1},{id:"chunin",name:"Chunin",minLevel:5},{id:"jonin",name:"Jonin",minLevel:10},{id:"anbu",name:"ANBU",minLevel:20},{id:"hokage",name:"Hokage",minLevel:30}],mercyLines:["Even Goku lost first.","Every bug is a lesson. Go again.","The comeback starts now.","Defeat is temporary. Giving up is permanent.","Edge cases build character.","You only truly fail when you close the tab.","Pain is fuel. Compile your anger.","A master has failed more times than a beginner has tried.","Clear your mind. Read the constraints one more time.","Dust yourself off. The next submission is the one.","Even the best algorithms need optimization.","Take a breath. Step away for sixty seconds, then conquer it.","Off by one? You are one step from glory.","Fall seven times, stand up eight.","Your logic is sound. Trace the pointer once more.","No problem on LeetCode was built to stay unsolved.","The hardest battles forge the greatest champions.","Refactor. Rethink. Reignite.","Every red verdict brings you closer to green.","Steel is tempered in fire. Try again."]};var Je=[{id:"first_blood",name:"FIRST BLOOD",condition:{totalSolvedAtLeast:1},reward:{xp:25}},{id:"solved_10",name:"10 DOWN",condition:{totalSolvedAtLeast:10},reward:{xp:50}},{id:"solved_50",name:"50 DOWN",condition:{totalSolvedAtLeast:50},reward:{xp:150}},{id:"solved_100",name:"CENTURION",condition:{totalSolvedAtLeast:100},reward:{xp:400}},{id:"first_hard",name:"BOSS SLAYER",condition:{solvedByDifficultyAtLeast:{Hard:1}},reward:{xp:100}},{id:"hards_5",name:"HARDCORE",condition:{solvedByDifficultyAtLeast:{Hard:5}},reward:{xp:180}},{id:"hards_10",name:"TITAN CRUSHER",condition:{solvedByDifficultyAtLeast:{Hard:10}},reward:{xp:350}},{id:"mediums_10",name:"RISING FORCE",condition:{solvedByDifficultyAtLeast:{Medium:10}},reward:{xp:75}},{id:"mediums_25",name:"MID-GAME MASTER",condition:{solvedByDifficultyAtLeast:{Medium:25}},reward:{xp:175}},{id:"easies_25",name:"WARM UP",condition:{solvedByDifficultyAtLeast:{Easy:25}},reward:{xp:60}},{id:"all_difficulties",name:"TRIFECTA",condition:{solvedAllDifficulties:!0},reward:{xp:80}},{id:"one_shot_hard",name:"ONE SHOT",condition:{difficulty:"Hard",attempt:1},reward:{xp:200,unlock:{themes:["boss-fight"]}}},{id:"one_shot_medium",name:"SHARPSHOOTER",condition:{difficulty:"Medium",attempt:1},reward:{xp:70}},{id:"speed_demon",name:"SPEED DEMON",condition:{runtimePercentileAtLeast:99},reward:{xp:80}},{id:"perfect_runtime",name:"PERFECTIONIST",condition:{runtimePercentileAtLeast:100},reward:{xp:120}},{id:"streak_3",name:"TRIPLE THREAT",condition:{streakAtLeast:3},reward:{xp:30}},{id:"combo_5",name:"ON FIRE",condition:{streakAtLeast:5},reward:{xp:50}},{id:"combo_10",name:"UNTOUCHABLE",condition:{streakAtLeast:10},reward:{xp:120}},{id:"combo_20",name:"LIVING LEGEND",condition:{streakAtLeast:20},reward:{xp:300}},{id:"comeback",name:"COMEBACK",condition:{failuresBeforeAtLeast:5},reward:{xp:60}},{id:"comeback_10",name:"NEVER SAY DIE",condition:{failuresBeforeAtLeast:10},reward:{xp:150}},{id:"night_owl",name:"NIGHT OWL",condition:{hourFrom:2,hourTo:5},reward:{xp:30}},{id:"midnight_solver",name:"MIDNIGHT HACKER",condition:{hourFrom:0,hourTo:1},reward:{xp:40}},{id:"early_bird",name:"DAWN PATROL",condition:{hourFrom:5,hourTo:7},reward:{xp:40}},{id:"daily_challenge",name:"DAILY DEVOTION",condition:{isDaily:!0},reward:{xp:50}},{id:"contest_warrior",name:"ARENA WARRIOR",condition:{isContest:!0},reward:{xp:75}}];function Ze(e,t){let{event:i,attempt:n,streak:r,totalSolved:o,byDifficulty:s,failuresBefore:c}=t;if(e.difficulty&&e.difficulty!==i.difficulty||e.attempt!=null&&e.attempt!==n||e.attemptAtLeast!=null&&n<e.attemptAtLeast||e.streakAtLeast!=null&&r<e.streakAtLeast||e.totalSolvedAtLeast!=null&&o<e.totalSolvedAtLeast||e.failuresBeforeAtLeast!=null&&c<e.failuresBeforeAtLeast||e.runtimePercentileAtLeast!=null&&!(i.runtimePercentile>=e.runtimePercentileAtLeast)||e.isDaily!=null&&!!i.isDaily!=!!e.isDaily||e.isContest!=null&&!!i.isContest!=!!e.isContest||e.solvedAllDifficulties&&(!s||(s.Easy||0)<1||(s.Medium||0)<1||(s.Hard||0)<1))return!1;if(e.solvedByDifficultyAtLeast){for(let[a,d]of Object.entries(e.solvedByDifficultyAtLeast))if((s[a]||0)<d)return!1}if(e.hourFrom!=null&&e.hourTo!=null){let a=new Date(i.timestamp).getHours();if(!(e.hourFrom<=e.hourTo?a>=e.hourFrom&&a<e.hourTo:a>=e.hourFrom||a<e.hourTo))return!1}return!0}function Ut(e){return Math.round(100*Math.pow(Math.max(e-1,0),1.5))}function ne(e){let t=1;for(;Ut(t+1)<=e;)t++;return t}function I(e,t=J.ranks){let i=t[0];for(let n of t)e>=n.minLevel&&(i=n);return i}function Qe(e,{attempt:t,streakAfter:i},n=J){let r=n.xp,o=r.base[e.difficulty]??r.base.Medium,s=1;t===1&&(s*=r.firstTry),e.isDaily&&(s*=r.daily),e.isContest&&(s*=r.contest);let c=Math.min(r.streakCap,i*r.streakStep),a=o*s*(1+c);return e.runtimePercentile>=r.percentileBonusAt&&(a+=o*r.percentileBonus),Math.round(a)}var se=2,Ht=new Set(["wrong_answer","time_limit","memory_limit","output_limit","runtime_error","compile_error"]);function ae(){return{version:se,schemaVersion:se,xp:0,level:1,rankId:"genin",streak:0,bestStreak:0,solved:{},attempts:{},counters:{totalSolved:0,totalFailures:0,failuresInRow:0,byDifficulty:{Easy:0,Medium:0,Hard:0}},achievements:[],unlocked:{themes:[],sounds:[]},processedSubmissionIds:[],lastMercyLine:null}}function V(e){if(!e||typeof e!="object")return ae();let t=structuredClone(e);(!t.solved||typeof t.solved!="object")&&(t.solved={}),(!t.attempts||typeof t.attempts!="object")&&(t.attempts={}),(!t.counters||typeof t.counters!="object")&&(t.counters={}),Array.isArray(t.achievements)||(t.achievements=[]),(!t.unlocked||typeof t.unlocked!="object")&&(t.unlocked={themes:[],sounds:[]}),Array.isArray(t.unlocked.themes)||(t.unlocked.themes=[]),Array.isArray(t.unlocked.sounds)||(t.unlocked.sounds=[]),Array.isArray(t.processedSubmissionIds)||(t.processedSubmissionIds=[]);let i=Object.keys(t.solved).length;return t.counters.totalSolved=typeof t.counters.totalSolved=="number"?Math.max(t.counters.totalSolved,i):i,t.counters.totalFailures=typeof t.counters.totalFailures=="number"?t.counters.totalFailures:0,t.counters.failuresInRow=typeof t.counters.failuresInRow=="number"?t.counters.failuresInRow:0,!t.counters.byDifficulty||typeof t.counters.byDifficulty!="object"?t.counters.byDifficulty={Easy:0,Medium:0,Hard:0}:(t.counters.byDifficulty.Easy=t.counters.byDifficulty.Easy||0,t.counters.byDifficulty.Medium=t.counters.byDifficulty.Medium||0,t.counters.byDifficulty.Hard=t.counters.byDifficulty.Hard||0),t.xp=typeof t.xp=="number"&&Number.isFinite(t.xp)?Math.max(0,Math.round(t.xp)):0,t.streak=typeof t.streak=="number"?Math.max(0,t.streak):0,t.bestStreak=typeof t.bestStreak=="number"?Math.max(t.bestStreak,t.streak):t.streak,t.level=ne(t.xp),t.rankId=I(t.level,J.ranks).id,t.lastMercyLine===void 0&&(t.lastMercyLine=null),t.version=se,t.schemaVersion=se,t}function et(e,t,i=J){let n=V(e);if(t.submissionId&&n.processedSubmissionIds.includes(t.submissionId))return{state:n,effects:[],duplicate:!0};let r=[];t.submissionId&&(n.processedSubmissionIds.push(t.submissionId),n.processedSubmissionIds.length>200&&n.processedSubmissionIds.shift());let o=t.slug;n.attempts[o]=(n.attempts[o]||0)+1;let s=n.attempts[o];if(t.verdict==="accepted"){if(n.solved[o])return r.push({type:"resolve"}),{state:n,effects:r,duplicate:!1};let c=n.counters.failuresInRow;n.counters.failuresInRow=0,n.counters.totalSolved++,n.counters.byDifficulty[t.difficulty]=(n.counters.byDifficulty[t.difficulty]||0)+1,n.solved[o]={at:t.timestamp,attempts:s,difficulty:t.difficulty},n.streak++,n.bestStreak=Math.max(n.bestStreak,n.streak);let a=n.level,d=I(a,i.ranks),l=Qe(t,{attempt:s,streakAfter:n.streak},i);if(n.xp+=l,r.push({type:"xp",amount:l}),n.streak>=2){let m=[...i.comboTiers].reverse().find(b=>n.streak>=b.at);r.push({type:"combo",count:n.streak,tier:m?.tier||"subtle",label:(m?.label??"COMBO x{n}").replace("{n}",n.streak)})}let u={event:t,attempt:s,streak:n.streak,failuresBefore:c,totalSolved:n.counters.totalSolved,byDifficulty:n.counters.byDifficulty};for(let m of Je){if(n.achievements.includes(m.id)||!Ze(m.condition,u))continue;n.achievements.push(m.id);let b=m.reward?.xp||0;n.xp+=b;for(let v of m.reward?.unlock?.themes||[])n.unlocked.themes.includes(v)||n.unlocked.themes.push(v);for(let v of m.reward?.unlock?.sounds||[])n.unlocked.sounds.includes(v)||n.unlocked.sounds.push(v);r.push({type:"achievement",id:m.id,name:m.name,xp:b,unlock:m.reward?.unlock||null})}n.level=ne(n.xp);let f=I(n.level,i.ranks);n.rankId=f.id,n.level>a&&r.push({type:"levelUp",level:n.level,rank:f.name}),f.id!==d.id&&r.push({type:"rankUp",rank:f.name})}else if(Ht.has(t.verdict)&&(n.counters.totalFailures++,n.counters.failuresInRow++,n.streak>0&&r.push({type:"streakBroken",previous:n.streak}),n.streak=0,n.counters.failuresInRow>0&&n.counters.failuresInRow%i.mercyAfter===0)){let c=i.mercyLines||[],a=c.length>1&&n.lastMercyLine?c.filter(u=>u!==n.lastMercyLine):c,d=typeof i.rng=="function"?i.rng:Math.random,l=a[Math.floor(d()*a.length)]||c[0];n.lastMercyLine=l,r.push({type:"mercy",line:l})}return{state:n,effects:r,duplicate:!1}}function Ee(e,t){if(!e)return structuredClone(t);if(!t)return structuredClone(e);let i=structuredClone(e),n=new Set([...Array.isArray(e.processedSubmissionIds)?e.processedSubmissionIds:[],...Array.isArray(t.processedSubmissionIds)?t.processedSubmissionIds:[]]);i.processedSubmissionIds=Array.from(n),i.solved={...e.solved||{}};for(let[c,a]of Object.entries(t.solved||{}))i.solved[c]?i.solved[c]={at:Math.min(i.solved[c].at||1/0,a.at||1/0),attempts:Math.max(i.solved[c].attempts||1,a.attempts||1),difficulty:i.solved[c].difficulty||a.difficulty||"Medium"}:i.solved[c]=a;i.attempts={...e.attempts||{}};for(let[c,a]of Object.entries(t.attempts||{}))i.attempts[c]=Math.max(i.attempts[c]||0,a||0);let r=t._baseXp!=null?t._baseXp:Math.min(e.xp,t.xp),o=Math.max(0,(t.xp||0)-r);i.xp=Math.max((e.xp||0)+o,t.xp||0),i.level=ne(i.xp).level,i.rankId=I(i.level).id,i.bestStreak=Math.max(e.bestStreak||0,t.bestStreak||0,e.streak||0,t.streak||0),i.streak=t.streak!=null?t.streak:e.streak,i.counters={totalSolved:Object.keys(i.solved).length,totalFailures:Math.max(e.counters?.totalFailures||0,t.counters?.totalFailures||0),failuresInRow:t.counters?.failuresInRow!=null?t.counters.failuresInRow:e.counters?.failuresInRow||0,byDifficulty:{Easy:0,Medium:0,Hard:0}};for(let c of Object.values(i.solved)){let a=c.difficulty||"Medium";i.counters.byDifficulty[a]!=null&&i.counters.byDifficulty[a]++}let s=new Set([...Array.isArray(e.achievements)?e.achievements:[],...Array.isArray(t.achievements)?t.achievements:[]]);return i.achievements=Array.from(s),i.unlocked={themes:Array.from(new Set([...e.unlocked?.themes||[],...t.unlocked?.themes||[]])),sounds:Array.from(new Set([...e.unlocked?.sounds||[],...t.unlocked?.sounds||[]]))},i.lastMercyLine=t.lastMercyLine||e.lastMercyLine||null,i}function tt(e){return{schemaVersion:2,xp:e.xp||0,level:e.level||1,streak:e.streak||0,bestStreak:e.bestStreak||0,solvedSlugs:Object.keys(e.solved||{}).sort(),updatedAt:Date.now()}}var Vt={enabled:!0,muted:!1,volume:.8,reducedMotion:!1,durationScale:1,showBanners:!0,themeMode:"fixed",acceptedThemeId:"anime-studio",rejectedThemeId:"anime-studio",verdictThemes:{},verdictSounds:{},voiceEnabled:!0,voiceMode:"random",voiceIds:["deep-commander"],voiceLayering:"both",voiceVolume:1,voiceLocalOnly:!1,personaTuning:{},voiceOverrides:{},customThemes:[],customPersonas:[],customSounds:[],showHud:!1,hudPosition:null,hideProblemName:!1,syncProgress:!1,safeMode:!1,hasSeenAccessibilityNotice:!1},le=e=>new Promise(t=>chrome.storage.local.get(e,i=>t(i?i[e]:void 0))),ie=(e,t)=>new Promise(i=>chrome.storage.local.set({[e]:t},i));var qt=(e,t)=>new Promise(i=>{if(typeof chrome>"u"||!chrome.storage?.sync){i();return}chrome.storage.sync.set({[e]:t},i)});async function Z(){return{...Vt,...await le("settings")||{}}}async function ce(e){let t={...await Z(),...e};return await ie("settings",t),t}async function de(){let e=await le("state");if(!e){let i=ae();return i._writeSeq=0,i._baseXp=0,i}let t=V(e);return t._writeSeq=typeof e._writeSeq=="number"?e._writeSeq:0,t._baseXp=t.xp,t}async function nt(e,t=5){let n=V(e);for(let s=0;s<t;s++){let c=await le("state");if(!c)return n._writeSeq=1,await ie("state",n),await Ae(n),n;let a=typeof c._writeSeq=="number"?c._writeSeq:0,d=typeof n._writeSeq=="number"?n._writeSeq:0;if(a!==d){let l=V(c);n=Ee(l,n),n._writeSeq=a;continue}return n._writeSeq=a+1,await ie("state",n),await Ae(n),n}let r=await le("state"),o=Ee(r?V(r):ae(),n);return o._writeSeq=(r?._writeSeq||0)+1,await ie("state",o),await Ae(o),o}async function Ae(e){try{if(!(await Z()).syncProgress)return;let i=tt(e);await qt("compactSync",i)}catch(t){console.debug("[LeetCode Effects] Sync error:",t)}}function it(e){chrome.storage.onChanged.addListener((t,i)=>i==="local"&&e(t))}async function rt(e){await ie("lastWin",e)}var ot=new Set(["impact","brush","serif","mono","clean"]),st=["builtin:","tts:","assets/","idb:","data:image/"],at=["builtin:","tts:","assets/","idb:","data:audio/"],Wt=2*1024*1024,Xt=5*1024*1024,Gt=8*1024*1024;function q(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function re(e){if(typeof e!="string"||!e.trim()||e.length>60)return!1;let t=e.trim().toLowerCase();return t.includes("<")||t.includes(">")||t.includes("url")||t.includes("javascript")||t.includes("expression")||t.includes("(")&&!/^(rgb|rgba|hsl|hsla)\(/.test(t)?!1:typeof CSS<"u"&&typeof CSS.supports=="function"?CSS.supports("color",e):/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t)||/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)||/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0?\.\d+))?\s*\)$/i.test(t)?!0:new Set(["transparent","currentcolor","black","white","red","green","blue","yellow","orange","purple","gray","grey","cyan","magenta","silver","maroon","navy","teal","olive","lime","aqua","fuchsia","gold","indigo","pink","violet","crimson","coral","khaki","plum","salmon","tan","turquoise","lavender","beige","azure","ivory","wheat"]).has(t)}function lt(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let i=e.slice(t+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function ct(e){if(typeof e!="string")return!0;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("file:")||t.startsWith("javascript:")||t.startsWith("blob:")}function Ce(e){let t=[];if(!e||typeof e!="object"||Array.isArray(e))return{ok:!1,errors:["Theme is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>40?t.push("name must not exceed 40 characters"):q(e.name)&&t.push("name must not contain HTML markup or tags"),e.description!==void 0&&(typeof e.description!="string"||!e.description.trim()?t.push("description must be a non-empty string"):e.description.length>200?t.push("description must not exceed 200 characters"):q(e.description)&&t.push("description must not contain HTML markup or tags")),e.author!==void 0&&(typeof e.author!="string"||!e.author.trim()?t.push("author must be a non-empty string"):e.author.length>40?t.push("author must not exceed 40 characters"):q(e.author)&&t.push("author must not contain HTML markup or tags")),e.version!==void 0&&(typeof e.version!="string"||e.version.length>20)&&t.push("version must be a string up to 20 characters"),e.unlock!==void 0&&(typeof e.unlock!="string"||!/^[a-z0-9_]{2,40}$/.test(e.unlock))&&t.push("unlock must be a valid achievement id"),e.tags!==void 0)if(!Array.isArray(e.tags)||e.tags.some(n=>typeof n!="string"))t.push("tags must be an array of strings");else if(e.tags.length>20)t.push("tags must not contain more than 20 items");else for(let n of e.tags)!n.trim()||n.length>30?t.push("each tag must be 1 to 30 characters"):q(n)&&t.push("tags must not contain HTML markup or tags");let i=0;for(let n of["accepted","rejected"]){let r=e[n];if(!r||typeof r!="object"||Array.isArray(r)){t.push(`${n} section is missing or invalid`);continue}if(!r.strip||typeof r.strip!="object"||Array.isArray(r.strip)){t.push(`${n}.strip is required`);continue}if(!r.strip.text||typeof r.strip.text!="object"||Array.isArray(r.strip.text))t.push(`${n}.strip.text is required`);else{let o=r.strip.text;typeof o.main!="string"||!o.main.trim()?t.push(`${n}.strip.text.main is required`):o.main.length>60?t.push(`${n}.strip.text.main must not exceed 60 characters`):q(o.main)&&t.push(`${n}.strip.text.main must not contain HTML markup or tags`),o.sub!==void 0&&(typeof o.sub!="string"?t.push(`${n}.strip.text.sub must be a string`):o.sub.length>100?t.push(`${n}.strip.text.sub must not exceed 100 characters`):q(o.sub)&&t.push(`${n}.strip.text.sub must not contain HTML markup or tags`)),o.subFallback!==void 0&&(typeof o.subFallback!="string"?t.push(`${n}.strip.text.subFallback must be a string`):o.subFallback.length>60?t.push(`${n}.strip.text.subFallback must not exceed 60 characters`):q(o.subFallback)&&t.push(`${n}.strip.text.subFallback must not contain HTML markup or tags`)),o.font!==void 0&&!ot.has(o.font)&&t.push(`${n}.strip.text.font must be one of: ${[...ot].join(", ")}`),o.color!==void 0&&!re(o.color)&&t.push(`${n}.strip.text.color must be a valid, safe CSS color`)}if(r.strip.background!==void 0){let o=r.strip.background;if(!o||typeof o!="object"||Array.isArray(o))t.push(`${n}.strip.background must be an object`);else if(o.type==="gradient")if(o.angle!==void 0&&(typeof o.angle!="number"||o.angle<0||o.angle>360)&&t.push(`${n}.strip.background.angle must be between 0 and 360`),!Array.isArray(o.stops)||o.stops.length<2||o.stops.length>6)t.push(`${n}.strip.background.stops must be an array of 2 to 6 colors`);else for(let s of o.stops)re(s)||t.push(`${n}.strip.background stop '${s}' is not a valid CSS color`);else o.type==="solid"||o.value?(!o.value||!re(o.value))&&t.push(`${n}.strip.background.value must be a valid CSS color`):t.push(`${n}.strip.background.type must be 'solid' or 'gradient'`)}if(r.strip.accentColor!==void 0&&!re(r.strip.accentColor)&&t.push(`${n}.strip.accentColor must be a valid, safe CSS color`),r.strip.image!==void 0&&r.strip.image!==null){let o=r.strip.image;if(!o||typeof o!="object"||Array.isArray(o))t.push(`${n}.strip.image must be an object or null`);else if(o.position!==void 0&&o.position!=="left"&&o.position!=="right"&&t.push(`${n}.strip.image.position must be 'left' or 'right'`),typeof o.src!="string"||!o.src.trim())t.push(`${n}.strip.image.src is required`);else if(ct(o.src))t.push(`${n}.strip.image.src contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!st.some(s=>o.src.startsWith(s)))t.push(`${n}.strip.image.src prefix must be one of: ${st.join(", ")}`);else if(o.src.startsWith("data:image/")){let s=lt(o.src);if(i+=s,s>Wt&&t.push(`${n}.strip.image exceeds 2 MB limit (${Math.round(s/1024)} KB)`),o.src.startsWith("data:image/svg+xml"))try{let c=o.src.indexOf(","),a=atob(o.src.slice(c+1));/<script|onload|onerror|onclick|javascript:/i.test(a)&&t.push(`${n}.strip.image SVG contains executable scripts or event handlers`)}catch{t.push(`${n}.strip.image invalid base64 SVG data`)}}}if(r.overlay!==void 0&&(!r.overlay||typeof r.overlay!="object"||Array.isArray(r.overlay)?t.push(`${n}.overlay must be an object`):r.overlay.tint!==void 0&&!re(r.overlay.tint)&&t.push(`${n}.overlay.tint must be a valid CSS color`)),r.sound!==void 0){if(!r.sound||typeof r.sound!="object"||Array.isArray(r.sound))t.push(`${n}.sound must be an object`);else if(r.sound.volume!==void 0&&(typeof r.sound.volume!="number"||r.sound.volume<0||r.sound.volume>1)&&t.push(`${n}.sound.volume must be between 0 and 1`),r.sound.sources!==void 0)if(!Array.isArray(r.sound.sources))t.push(`${n}.sound.sources must be an array`);else if(r.sound.sources.length>10)t.push(`${n}.sound.sources cannot exceed 10 items`);else for(let o of r.sound.sources){let s=typeof o=="string"?o:o?.src;if(typeof s!="string"||!s.trim()){t.push(`${n}.sound.sources item requires a non-empty 'src'`);continue}if(ct(s))t.push(`${n}.sound.sources item contains disallowed URL scheme (remote HTTP/HTTPS or script URLs not allowed)`);else if(!at.some(c=>s.startsWith(c)))t.push(`${n}.sound.sources item prefix must be one of: ${at.join(", ")}`);else if(s.startsWith("data:audio/")){let c=lt(s);i+=c,c>Xt&&t.push(`${n}.sound.sources audio exceeds 5 MB limit (${Math.round(c/1024)} KB)`)}o&&typeof o=="object"?(o.start!==void 0&&(typeof o.start!="number"||o.start<0)&&t.push(`${n}.sound.sources start must be a non-negative number`),o.end!==void 0&&(typeof o.end!="number"||o.start!==void 0&&o.end<=o.start)&&t.push(`${n}.sound.sources end must be greater than start`),o.volume!==void 0&&(typeof o.volume!="number"||o.volume<0||o.volume>1)&&t.push(`${n}.sound.sources volume must be between 0 and 1`)):typeof o!="string"&&t.push(`${n}.sound.sources items must be strings or source objects`)}}}return i>Gt&&t.push(`Total embedded media (${Math.round(i/(1024*1024))} MB) exceeds 8 MB cap`),{ok:t.length===0,errors:t}}var ue=null;async function Yt(){if(ue)return ue;let e=await(await fetch(chrome.runtime.getURL("themes/index.json"))).json();return ue=(await Promise.all(e.themes.map(async i=>(await fetch(chrome.runtime.getURL(`themes/presets/${i}.json`))).json()))).filter(i=>Ce(i).ok),ue}function Kt(e,t){return!e||!e.unlock?!0:t?!!((t.unlocked?.themes||[]).includes(e.id)||(t.achievements||[]).includes(e.unlock)):!1}async function dt(e={},t=null){let i=await Yt(),n=(e.customThemes||[]).filter(o=>Ce(o).ok);return[...i,...n].map(o=>({...o,locked:!Kt(o,t)}))}function ut(e,t={},i="accepted",n=null){if(!e.length)return null;if(t.themeMode==="random"){let s=e.filter(a=>!a.locked),c=s.length?s:e;return c[Math.floor(Math.random()*c.length)]}let r;i==="accepted"?r=t.acceptedThemeId:r=n&&t.verdictThemes?.[n]||t.rejectedThemeId;let o=e.find(s=>s.id===r);if(o&&!o.locked)return o;if(i!=="accepted"&&r!==t.rejectedThemeId){let s=e.find(c=>c.id===t.rejectedThemeId);if(s&&!s.locked)return s}return e.find(s=>!s.locked)||e[0]}var Jt="leetcode-effects",Me="assets";function Zt(){return new Promise((e,t)=>{let i=indexedDB.open(Jt,1);i.onupgradeneeded=()=>i.result.createObjectStore(Me),i.onsuccess=()=>e(i.result),i.onerror=()=>t(i.error)})}var Le=new Map;async function W(e){if(!e||typeof e!="string")return null;if(Le.has(e))return Le.get(e);let t=null;try{if(e.startsWith("data:image/")||e.startsWith("data:audio/"))t=e;else if(e.startsWith("idb:")){let i=await Zt(),n=await new Promise(r=>{let o=i.transaction(Me).objectStore(Me).get(e.slice(4));o.onsuccess=()=>r(o.result),o.onerror=()=>r(null)});n&&(t=URL.createObjectURL(n))}else e.startsWith("assets/")&&(t=chrome.runtime.getURL(e))}catch{return null}return t&&Le.set(e,t),t}var U={impact:"Impact, 'Haettenschweiler', 'Arial Narrow Bold', 'Noto Sans JP', 'Yu Gothic', sans-serif",brush:"'Yuji Boku', 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', Georgia, serif",serif:"Georgia, 'Times New Roman', 'Noto Serif JP', serif",mono:"'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",clean:"system-ui, -apple-system, 'Segoe UI', 'Noto Sans JP', 'Yu Gothic', sans-serif"};function R(e,t="#ffffff"){return typeof e!="string"||e.length>80?t:typeof CSS>"u"||CSS.supports("color",e)?e:t}function ft(e){if(!e)return"#222222";if(e.type==="gradient"){let t=(Array.isArray(e.stops)?e.stops:[]).slice(0,6).map(n=>R(n,"#444444"));for(;t.length<2;)t.push(t[0]||"#444444");return`linear-gradient(${Number.isFinite(e.angle)?e.angle:90}deg, ${t.join(", ")})`}return R(e.value,"#222222")}var Qt=(e,t=60)=>String(e).slice(0,t);function X(e,t){return Qt(String(e).replace(/\{(\w+)\}/g,(i,n)=>t[n]==null?"\u2014":String(t[n])))}function pt(e={},t=[],i={}){let n=structuredClone(e||{});n.text||(n.text={});let r=t.find(l=>l.type==="rankUp"),o=t.find(l=>l.type==="achievement"),s=t.find(l=>l.type==="levelUp"),c=t.find(l=>l.type==="combo"),a=null,d=c?.count??i.streak??0;if(d>=20?a="legendary":d>=10?a="lightning":d>=5?a="fire":d>=2&&(a="subtle"),a==="subtle"?(n.accentColor=R(n.accentColor,"#40c4ff"),n.speedLines=!0):a==="fire"?(n.accentColor="#ff3d00",n.speedLines=!0):a==="lightning"?(n.accentColor="#00e5ff",n.speedLines=!0):a==="legendary"&&(n.accentColor="#ffd700",n.speedLines=!0),r){let l=(r.rank||i.rank||"CHAMPION").toUpperCase();return{dominantType:"rankUp",celebrationClass:"is-celebration is-rankup is-gold",comboTier:a,strip:{...n,background:{type:"gradient",angle:90,stops:["#996515","#ffd700","#fff4a3","#d4af37"]},accentColor:"#ffe066",speedLines:!0,text:{...n.text,main:`RANK UP: ${l}`,sub:`PROMOTED TO ${l} \xB7 LEVEL ${i.level||""}`.trim(),color:"#ffffff"}}}}if(o)return{dominantType:"achievement",celebrationClass:"is-celebration is-achievement",comboTier:a,strip:{...n,background:{type:"gradient",angle:90,stops:["#311b92","#7b1fa2","#ffb300"]},accentColor:"#ffb300",speedLines:!0,text:{...n.text,main:o.name||"ACHIEVEMENT UNLOCKED",sub:`ACHIEVEMENT UNLOCKED \xB7 +${o.xp||0} XP`,color:"#ffffff"}}};if(s){let l=(s.rank||i.rank||"").toUpperCase();return{dominantType:"levelUp",celebrationClass:"is-celebration is-levelup is-gold",comboTier:a,strip:{...n,background:{type:"gradient",angle:90,stops:["#784c0e","#d4af37","#ffd700","#aa7c11"]},accentColor:"#ffd700",speedLines:!0,text:{...n.text,main:"LEVEL UP!",sub:`LEVEL ${s.level} REACHED${l?` \xB7 ${l}`:""}`,color:"#ffffff"}}}}return c?{dominantType:"combo",celebrationClass:`is-combo ${a?`combo-${a}`:""}`.trim(),comboTier:a,strip:{...n,speedLines:!0}}:{dominantType:null,celebrationClass:a?`combo-${a}`:"",comboTier:a,strip:n}}var en=["samantha","victoria","karen","moira","tessa","fiona","kyoko","nanami","ayumi","haruka","sayaka","amelie","anna","milena","lekha","ava","allison","serena","susan","veena","heera","kalpana","yuna","sun-hi","zira","hazel","eva","katja","hortense","julie","hedda","elsa","helena","cosimo","chitra","google uk english female","google us english","google \u65E5\u672C\u8A9E","google fran\xE7ais","google espa\xF1ol","google deutsch","google \u0939\u093F\u0928\u094D\u0926\u0940","google \uD55C\uAD6D\uC758","#female"],tn=["daniel","alex","fred","otoya","ichiro","keita","sinji","thomas","tarik","yuri","rishi","tom","oliver","david","mark","george","richard","james","ravi","hemant","stefan","paul","valluvar","madhur","seung","google uk english male","#male"];function ht(e){let t=e.toLowerCase();return/\b(female|woman|girl)\b/.test(t)?!0:en.some(i=>t.includes(i))}function nn(e){let t=e.toLowerCase();return ht(e)?!1:/\b(male|man|boy)\b/.test(t)?!0:tn.some(i=>t.includes(i))}function mt(e){return String(e||"").toLowerCase().replace(/_/g,"-")}function rn(e,t={}){let i=mt(t.lang||"en-US"),n=i.split("-")[0],r=mt(e.lang),o=r.split("-")[0],s=String(e.name||"").toLowerCase(),c=0;if(r===i)c+=15;else if(o===n)c+=10;else return-1;for(let l of t.hints||[]){let u=String(l||"").toLowerCase().trim();u&&s.includes(u)&&(c+=8)}let a=ht(s),d=nn(s);return t.gender==="female"?a?c+=6:d&&(c-=6):t.gender==="male"&&(d?c+=6:a&&(c-=6)),e.localService&&(c+=2),c}function gt(e,t={}){if(!Array.isArray(e)||!e.length)return null;let i=null,n=-1;for(let r of e){if(!r||t.localOnly&&r.localService===!1)continue;let o=rn(r,t);o>n&&(i=r,n=o)}return i}function bt(e,t=null,i=Math.random){if(!Array.isArray(e)||e.length===0)return null;if(e.length===1)return e[0];let n=a=>a&&typeof a=="object"?a.src:a,r=n(t),o=e.filter(a=>n(a)!==r),s=o.length>0?o:e,c=Math.floor(i()*s.length);return s[c]}var N=null,yt=!1,oe=new Set,F=new Set,xt=null;function wt(e){yt||(yt=!0,console.debug("[LeetCode Effects] sound blocked or failed:",e))}function on(){return!N&&typeof window<"u"&&(window.AudioContext||window.webkitAudioContext)&&(N=new(window.AudioContext||window.webkitAudioContext)),N&&N.state==="suspended"&&N.resume().catch(e=>wt(e)),N}function p(e,t,{f:i,t:n=0,d:r=.2,type:o="sine",g:s=.5,slideTo:c=null}){let a=e.createOscillator(),d=e.createGain();a.type=o,a.frequency.setValueAtTime(i,e.currentTime+n),c&&a.frequency.exponentialRampToValueAtTime(Math.max(1,c),e.currentTime+n+r),d.gain.setValueAtTime(1e-4,e.currentTime+n),d.gain.exponentialRampToValueAtTime(s,e.currentTime+n+.015),d.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+n+r),a.connect(d).connect(t),a.start(e.currentTime+n),a.stop(e.currentTime+n+r+.05)}function _(e,t,{t:i=0,d:n=.2,g:r=.4,filterFreq:o=null,filterType:s="lowpass"}){let c=e.createBuffer(1,Math.floor(e.sampleRate*n),e.sampleRate),a=c.getChannelData(0);for(let u=0;u<a.length;u++)a[u]=(Math.random()*2-1)*(1-u/a.length);let d=e.createBufferSource(),l=e.createGain();if(d.buffer=c,l.gain.setValueAtTime(1e-4,e.currentTime+i),l.gain.exponentialRampToValueAtTime(r,e.currentTime+i+.01),l.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+i+n),o){let u=e.createBiquadFilter();u.type=s,u.frequency.setValueAtTime(o,e.currentTime+i),d.connect(u).connect(l).connect(t)}else d.connect(l).connect(t);d.start(e.currentTime+i)}var vt={"victory-rise":(e,t)=>[523,659,784,1047].forEach((i,n)=>p(e,t,{f:i,t:n*.09,d:.35,type:"square",g:.22})),"victory-chime":(e,t)=>[880,1320,1760].forEach((i,n)=>p(e,t,{f:i,t:n*.12,d:.7,type:"sine",g:.3})),"ko-hit":(e,t)=>{_(e,t,{d:.25,g:.6}),p(e,t,{f:140,d:.5,type:"sawtooth",g:.6,slideTo:40}),p(e,t,{f:880,t:.18,d:.5,type:"triangle",g:.3})},"level-up":(e,t)=>[392,523,659,784,1047,1319].forEach((i,n)=>p(e,t,{f:i,t:n*.07,d:.25,type:"triangle",g:.3})),"defeat-down":(e,t)=>[392,349,311,262].forEach((i,n)=>p(e,t,{f:i,t:n*.18,d:.4,type:"sawtooth",g:.22})),"defeat-buzz":(e,t)=>{p(e,t,{f:110,d:.5,type:"square",g:.3}),p(e,t,{f:104,d:.5,type:"square",g:.3})},glitch:(e,t)=>{for(let i=0;i<6;i++)_(e,t,{t:i*.05,d:.04,g:.25}),p(e,t,{f:200+Math.random()*1200,t:i*.05,d:.04,type:"square",g:.15})},fanfare:(e,t)=>{[{f:261.6,t:0,d:.18,type:"triangle",g:.3},{f:329.6,t:.09,d:.18,type:"triangle",g:.3},{f:392,t:.18,d:.18,type:"triangle",g:.3},{f:523.3,t:.28,d:.55,type:"sawtooth",g:.35},{f:659.3,t:.32,d:.5,type:"sawtooth",g:.25},{f:1046.5,t:.36,d:.7,type:"sine",g:.3}].forEach(n=>p(e,t,n))},"power-up":(e,t)=>{p(e,t,{f:220,slideTo:1320,t:0,d:.45,type:"sawtooth",g:.3}),p(e,t,{f:440,slideTo:1760,t:.05,d:.45,type:"sine",g:.25});for(let i=0;i<5;i++)p(e,t,{f:880+i*220,t:.15+i*.05,d:.1,type:"triangle",g:.2})},"katana-slash":(e,t)=>{_(e,t,{t:0,d:.18,g:.7,filterFreq:1800,filterType:"highpass"}),p(e,t,{f:2800,slideTo:600,t:.02,d:.16,type:"sawtooth",g:.45}),p(e,t,{f:1400,t:.08,d:.3,type:"sine",g:.25})},"coin-cascade":(e,t)=>{[{f1:987,f2:1318,t:0},{f1:1108,f2:1480,t:.1},{f1:1244,f2:1661,t:.2},{f1:1318,f2:2093,t:.3}].forEach(({f1:n,f2:r,t:o})=>{p(e,t,{f:n,t:o,d:.12,type:"sine",g:.25}),p(e,t,{f:r,t:o+.04,d:.25,type:"square",g:.2})})},"boss-ko":(e,t)=>{_(e,t,{t:0,d:.4,g:.75}),p(e,t,{f:110,slideTo:28,t:0,d:.7,type:"sawtooth",g:.7}),p(e,t,{f:60,slideTo:22,t:.05,d:1,type:"sine",g:.8}),p(e,t,{f:1760,slideTo:220,t:.12,d:.6,type:"triangle",g:.25})},"airhorn-burst":(e,t)=>{[0,.14,.28].forEach(n=>{p(e,t,{f:466.16,t:n,d:.11,type:"sawtooth",g:.35}),p(e,t,{f:587.33,t:n,d:.11,type:"square",g:.25}),p(e,t,{f:698.46,t:n,d:.11,type:"sawtooth",g:.25}),p(e,t,{f:932.33,t:n,d:.11,type:"sine",g:.2})})},"dramatic-sting":(e,t)=>{p(e,t,{f:130.81,t:0,d:.7,type:"sawtooth",g:.4}),p(e,t,{f:155.56,t:0,d:.7,type:"sawtooth",g:.4}),p(e,t,{f:185,t:0,d:.7,type:"sawtooth",g:.4}),p(e,t,{f:65.41,slideTo:30,t:0,d:.8,type:"sine",g:.6}),_(e,t,{t:0,d:.2,g:.3})},"sad-trombone":(e,t)=>{[{f:293.66,slideTo:277.18,t:0,d:.28},{f:277.18,slideTo:261.63,t:.32,d:.28},{f:261.63,slideTo:246.94,t:.64,d:.32},{f:246.94,slideTo:185,t:1,d:.65}].forEach(n=>p(e,t,{...n,type:"sawtooth",g:.28}))},"record-scratch":(e,t)=>{_(e,t,{t:0,d:.08,g:.6,filterFreq:1200,filterType:"bandpass"}),p(e,t,{f:900,slideTo:180,t:.02,d:.12,type:"sawtooth",g:.4}),_(e,t,{t:.12,d:.14,g:.7,filterFreq:700,filterType:"lowpass"}),p(e,t,{f:550,slideTo:90,t:.14,d:.15,type:"square",g:.35})},heartbeat:(e,t)=>{p(e,t,{f:65,slideTo:40,t:0,d:.16,type:"sine",g:.7}),p(e,t,{f:52,slideTo:34,t:.22,d:.18,type:"sine",g:.6})},thunder:(e,t)=>{_(e,t,{t:0,d:.18,g:.85}),_(e,t,{t:.08,d:1.1,g:.6,filterFreq:320,filterType:"lowpass"}),p(e,t,{f:75,slideTo:25,t:.04,d:.9,type:"triangle",g:.5})},"laser-blast":(e,t)=>{p(e,t,{f:2400,slideTo:120,t:0,d:.22,type:"sawtooth",g:.4}),p(e,t,{f:1800,slideTo:90,t:.03,d:.2,type:"sine",g:.3})},"pixel-jump":(e,t)=>{p(e,t,{f:160,slideTo:640,t:0,d:.15,type:"square",g:.3})},"retro-game-over":(e,t)=>{[{f:523.25,t:0,d:.18},{f:392,t:.18,d:.18},{f:311.13,t:.36,d:.22},{f:261.63,t:.58,d:.45}].forEach(n=>p(e,t,{...n,type:"square",g:.25}))},"magic-sparkle":(e,t)=>{[1046.5,1318.5,1567.98,2093,2637].forEach((i,n)=>{p(e,t,{f:i,t:n*.07,d:.35,type:"sine",g:.25})})},"sub-drop":(e,t)=>{p(e,t,{f:130,slideTo:32,t:0,d:.85,type:"sine",g:.8})},"zen-gong":(e,t)=>{[185,370,555,925].forEach((i,n)=>{p(e,t,{f:i,t:0,d:1.4-n*.2,type:"sine",g:.35/(n+1)})}),_(e,t,{t:0,d:.08,g:.3,filterFreq:600,filterType:"lowpass"})},"speed-whoosh":(e,t)=>{_(e,t,{t:0,d:.28,g:.5,filterFreq:1400,filterType:"bandpass"}),p(e,t,{f:280,slideTo:720,t:0,d:.15,type:"sine",g:.2}),p(e,t,{f:720,slideTo:180,t:.15,d:.15,type:"sine",g:.15})},"buzzer-deny":(e,t)=>{p(e,t,{f:115,t:0,d:.38,type:"sawtooth",g:.35}),p(e,t,{f:122,t:0,d:.38,type:"sawtooth",g:.35})},"applause-burst":(e,t)=>{_(e,t,{t:0,d:.85,g:.45,filterFreq:2200,filterType:"bandpass"});for(let i=0;i<6;i++)p(e,t,{f:600+Math.random()*400,t:.1+i*.1,d:.08,type:"triangle",g:.15})},"combo-ping":(e,t)=>{p(e,t,{f:1760,slideTo:1700,t:0,d:.22,type:"sine",g:.35}),p(e,t,{f:3520,t:0,d:.08,type:"triangle",g:.15})},"cyber-glitch":(e,t)=>{for(let i=0;i<7;i++){let n=180+i*230%1600;p(e,t,{f:n,t:i*.04,d:.035,type:i%2===0?"square":"sawtooth",g:.2}),_(e,t,{t:i*.04,d:.03,g:.18})}}},ai=Object.keys(vt);function De(){if(N&&N.state!=="closed"){let e=N.currentTime;for(let t of oe)try{t.gain.cancelScheduledValues(e),t.gain.setValueAtTime(Math.max(1e-4,t.gain.value),e),t.gain.exponentialRampToValueAtTime(1e-4,e+.06),setTimeout(()=>{try{t.disconnect()}catch{}oe.delete(t)},80)}catch{oe.delete(t)}}for(let e of F)try{e.pause(),e.currentTime=0}catch{}if(F.clear(),typeof speechSynthesis<"u"&&speechSynthesis.speaking)try{speechSynthesis.cancel()}catch{}}async function kt(e,t={}){if(!e||t.muted||!e.sources?.length)return;let i=Math.min(1,Math.max(0,(t.volume??.8)*(e.volume??1)));if(i<=0)return;let n=bt(e.sources,xt);if(!n)return;xt=n;let r=typeof n=="object"?n.src:n;if(!r)return;let o=typeof n=="object"&&Number.isFinite(n.volume)?n.volume:1,s=Math.min(1,Math.max(0,i*o)),c=typeof n=="object"&&Number.isFinite(n.start)?Math.max(0,n.start):0,a=typeof n=="object"&&Number.isFinite(n.end)?n.end:null;try{if(r.startsWith("builtin:")){let d=r.slice(8),l=vt[d];if(!l)return;let u=on();if(!u)return;let f=u.createGain();f.gain.setValueAtTime(s,u.currentTime),f.connect(u.destination),oe.add(f),l(u,f),setTimeout(()=>{try{f.disconnect()}catch{}oe.delete(f)},2500)}else if(r.startsWith("tts:"))await pe(r.slice(4),{},s);else{let d=await W(r);if(!d)return;let l=new Audio(d);l.volume=s,F.add(l),l.addEventListener("ended",()=>F.delete(l),{once:!0});let u=()=>{a!=null&&l.currentTime>=a&&(l.pause(),F.delete(l),l.removeEventListener("timeupdate",u))};if(c>0||a!=null){l.addEventListener("timeupdate",u);let f=async()=>{c>0&&(l.currentTime=c),await l.play()};l.readyState>=1?await f():l.addEventListener("loadedmetadata",f,{once:!0})}else await l.play()}}catch(d){wt(d)}}var Pe=null;function sn(){if(!("speechSynthesis"in window))return Promise.resolve([]);let e=speechSynthesis.getVoices();return e.length?Promise.resolve(e):(Pe||=new Promise(t=>{let i=setTimeout(()=>{Pe=null,t(speechSynthesis.getVoices())},1500);speechSynthesis.addEventListener("voiceschanged",()=>{clearTimeout(i),t(speechSynthesis.getVoices())},{once:!0})}),Pe)}var fe=(e,t,i)=>Math.min(i,Math.max(t,e));async function pe(e,t={},i=.8){if(!("speechSynthesis"in window))return;let n=gt(await sn(),t),r=new SpeechSynthesisUtterance(String(e).slice(0,120));n?(r.voice=n,r.lang=n.lang):t.lang&&(r.lang=t.lang),r.pitch=fe(t.pitch??1,0,2),r.rate=fe(t.rate??1,.5,2),r.volume=fe(i,0,1),speechSynthesis.cancel(),speechSynthesis.speak(r)}var an=new Map;async function St(e,t={}){if(!e||t.muted)return;let i=fe((t.volume??.8)*(t.voiceVolume??1),0,1),{persona:n,line:r}=e,o=t.personaTuning?.[n?.id]||{},s={...n?.tts||{},...r?.tts||{},pitch:o.pitch??r?.tts?.pitch??n?.tts?.pitch??1,rate:o.rate??r?.tts?.rate??n?.tts?.rate??1,localOnly:t.voiceLocalOnly};if(r?.src)try{let c=an.get(r.src),a=c?c.src:await W(r.src);if(a){let d=new Audio(a);d.volume=i,F.add(d),d.addEventListener("ended",()=>F.delete(d),{once:!0}),d.addEventListener("error",()=>{F.delete(d),r.text&&pe(r.text,s,i)},{once:!0}),await d.play().catch(()=>{F.delete(d),r.text&&pe(r.text,s,i)});return}}catch{}if(r?.text)return pe(r.text,s,i)}var Tt={Easy:{dur:2e3,shake:0,flash:!1},Medium:{dur:2600,shake:1,flash:!1},Hard:{dur:3400,shake:2,flash:!0}},ln=`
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
`,me=null,$e=0;function cn(){$e++,De(),me?.(),me=null}function dn(e={}){if(e.safeMode||e.reducedMotion)return!0;if(typeof window<"u"&&typeof window.matchMedia=="function")try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch{return!1}return!1}function un(e,t={},i=[]){let n=[];e==="accepted"?(n.push(t.verdictLabel||"Accepted"),t.runtimePercentile!=null&&n.push(`Beats ${t.runtimePercentile} percent.`)):n.push(t.verdictLabel||"Submission failed.");for(let r of i)if(r.type==="combo"&&r.label){let o=r.label.replace(/^COMBO\s*x?/i,"Combo times ");n.push(`${o}.`)}else r.type==="levelUp"&&r.level!=null?n.push(`Level up to level ${r.level}.`):r.type==="rankUp"&&r.rank?n.push(`Rank up to ${r.rank}.`):r.type==="achievement"&&r.name?n.push(`Achievement unlocked: ${r.name}.`):r.type==="streakBroken"&&r.previous!=null?n.push(`Streak of ${r.previous} broken.`):r.type==="mercy"&&r.line&&n.push(`${r.line}.`);return n.join(" ").replace(/\s+/g," ").trim()}function fn(e){switch(e.type){case"combo":return e.label;case"xp":return`+${e.amount} XP`;case"levelUp":return`LEVEL ${e.level}`;case"rankUp":return`RANK UP: ${e.rank.toUpperCase()}`;case"achievement":return`ACHIEVEMENT: ${e.name}`;case"streakBroken":return`STREAK LOST (${e.previous})`;case"mercy":return e.line.toUpperCase();default:return null}}async function Et(e,t,i={},{settings:n={},effects:r=[]}={}){cn();let o=$e,s=dn(n),c=Tt[i.difficulty]||Tt.Medium,a=Math.round(c.dur*(n.durationScale||1)*(s?.5:1)),d=e==="accepted"?pt(t.strip,r,i):{strip:t.strip,celebrationClass:"",dominantType:null},l=d.strip,u=typeof document<"u"?document.activeElement:null,f=document.createElement("div");f.setAttribute("data-leetcode-effects","");let m=f.attachShadow({mode:"closed"}),b=document.createElement("style");b.textContent=ln;let v=un(e,i,r),A=document.createElement("div");A.className="sr-only",A.setAttribute("role","status"),A.setAttribute("aria-live","polite"),A.setAttribute("aria-atomic","true"),A.textContent=v,f.setAttribute("aria-label",v);let x=document.createElement("div");x.className=`root${s?" reduced safe-mode":""}`,!s&&i.difficulty==="Hard"&&x.classList.add("is-hard"),x.style.setProperty("--dur",`${a}ms`),x.style.setProperty("--font",U[l.text.font]||U.impact),x.style.setProperty("--bg",ft(l.background)),x.style.setProperty("--fg",R(l.text.color,"#fff")),x.style.setProperty("--accent",R(l.accentColor,"#fff")),x.style.setProperty("--tint",R(t.overlay?.tint,"rgba(0,0,0,.35)"));let S=document.createElement("div");S.className="stage",!s&&c.shake&&S.classList.add(`shake-${c.shake}`),i.verdict&&S.classList.add(`verdict-${i.verdict}`),d.celebrationClass&&d.celebrationClass.split(" ").filter(Boolean).forEach(E=>S.classList.add(E));let g=(E,P,k="div")=>{let L=document.createElement(k);return L.className=E,P?.appendChild(L),L};if(g("tint",S),!s&&l.speedLines!==!1&&g("lines",S),!s&&c.flash&&g("flash",S),!s&&e==="accepted"){let E=g("sparks",S),P=18;for(let k=0;k<P;k++){let L=g("spark",E),T=k/P*Math.PI*2+(k%2===0?.2:-.2),B=70+k*17%110,ye=Math.round(Math.cos(T)*B),xe=Math.round(Math.sin(T)*B),It=30+k%5*10,Ot=45+k%3*5;L.style.setProperty("--x",`${It}%`),L.style.setProperty("--y",`${Ot}%`),L.style.setProperty("--dx",`${ye}px`),L.style.setProperty("--dy",`${xe}px`),L.style.setProperty("--size",`${4+k%4*1.5}px`),L.style.setProperty("--delay",`${.14+k%6*.025}s`)}}let M=g("band",S);g("strip-shadow",M),g("stripe top",M),g("edge top",M);let C=g("strip",M);g("halftone",C);let y=g("watermark",C);y.textContent=X(l.text.main,i)||i.verdictLabel||"ACCEPTED",g("edge bottom",M),g("stripe bottom",M);let w=await W(l.image?.src);if(o!==$e)return;if(w){let E=g(`art ${l.image.position==="left"?"left":"right"}`,C,"img");E.src=w,E.alt=""}let D=g("text",C),$=/\{runtimePercentile\}/.test(l.text.sub||"")&&i.runtimePercentile==null,j=g("main",D);j.textContent=X(l.text.main,i);let H=$?l.text.subFallback||i.verdictLabel:l.text.sub;if(H&&(g("sub",D).textContent=X(H,i)),typeof window<"u"&&D.scrollHeight>175){let E=parseFloat(window.getComputedStyle(j).fontSize)||60;for(;D.scrollHeight>175&&E>22;)E-=4,j.style.fontSize=`${E}px`}if(n.showBanners!==!1){let E=g("banners",S);r.map(fn).filter(Boolean).slice(0,5).forEach((P,k)=>{let L=g("banner",E);L.style.setProperty("--i",k),g("",L,"span").textContent=P})}return x.appendChild(S),m.append(b,A,x),document.documentElement.appendChild(f),new Promise(E=>{let P=()=>{if(clearTimeout(L),window.removeEventListener("keydown",k,!0),De(),f.remove(),me=null,u&&typeof u.focus=="function"&&typeof document<"u"&&document.contains(u)&&document.activeElement!==u)try{u.focus()}catch{}E()},k=T=>{T.key==="Escape"&&(T.preventDefault(),T.stopPropagation(),P())},L=setTimeout(P,a+150);x.addEventListener("click",P),window.addEventListener("keydown",k,!0),me=P})}var pn=["accepted","accepted_first_try","accepted_hard","combo_5","combo_10","combo_20","level_up","rank_up","rejected","rejected_time_limit","rejected_memory_limit","rejected_runtime_error","rejected_compile_error","rejected_wrong_answer","rejected_output_limit","mercy"],mn=["builtin:","assets/","idb:","data:audio/"];function Re(e){return typeof e!="string"?!1:/<[a-z/!]|<!/i.test(e)||e.includes("<")||e.includes(">")}function hn(e){if(typeof e!="string")return 0;let t=e.indexOf(",");if(t===-1)return 0;let i=e.slice(t+1).replace(/\s/g,""),n=i.endsWith("==")?2:i.endsWith("=")?1:0;return Math.max(0,Math.floor(i.length*3/4)-n)}function gn(e){if(typeof e!="string"||!e.trim())return!1;let t=e.trim().toLowerCase();return t.startsWith("http:")||t.startsWith("https:")||t.startsWith("//")||t.startsWith("javascript:")||t.startsWith("file:")||t.startsWith("blob:")?!1:mn.some(i=>t.startsWith(i))}function _e(e){let t=[];if(!e||typeof e!="object")return{ok:!1,errors:["Persona is not an object"]};if(e.schema!==1&&t.push("schema must be 1"),(typeof e.id!="string"||!/^[a-z0-9-]{2,40}$/.test(e.id))&&t.push("id must be 2-40 chars: a-z, 0-9, -"),typeof e.name!="string"||!e.name.trim()?t.push("name is required"):e.name.length>60?t.push("name cannot exceed 60 characters"):Re(e.name)&&t.push("name cannot contain HTML markup"),e.description&&Re(e.description)&&t.push("description cannot contain HTML markup"),(!e.tts||typeof e.tts.lang!="string"||!e.tts.lang.trim())&&t.push("tts.lang is required"),!e.lines||typeof e.lines!="object")t.push("lines is required");else{for(let n of["accepted","rejected"])(!Array.isArray(e.lines[n])||!e.lines[n].length)&&t.push(`lines.${n} needs at least one line`);let i=0;for(let[n,r]of Object.entries(e.lines)){if(!pn.includes(n)){t.push(`unknown category: ${n}`);continue}if(!Array.isArray(r)){t.push(`lines.${n} must be an array`);continue}for(let o=0;o<r.length;o++){let s=r[o];if(!s||typeof s.text!="string"&&typeof s.src!="string"){t.push(`lines.${n}[${o}]: each line needs text or src`);continue}if(typeof s.text=="string"&&(s.text.length>120&&t.push(`lines.${n}[${o}]: text exceeds 120 characters`),Re(s.text)&&t.push(`lines.${n}[${o}]: text contains HTML markup`)),typeof s.src=="string"){if(!gn(s.src))t.push(`lines.${n}[${o}]: src format not allowed (remote URLs prohibited)`);else if(s.src.startsWith("data:audio/")){let c=hn(s.src);c>3145728&&t.push(`lines.${n}[${o}]: embedded audio exceeds 3 MB limit`),i+=c}}}}i>8388608&&t.push(`Total embedded audio (${(i/1024/1024).toFixed(1)} MB) exceeds 8 MB cap`)}return{ok:t.length===0,errors:t}}var he=null;async function At(e={}){if(!he)try{let n=s=>typeof chrome<"u"&&chrome.runtime?.getURL?chrome.runtime.getURL(s):s,r=await(await fetch(n("voices/index.json"))).json();he=(await Promise.all(r.personas.map(async s=>(await fetch(n(`voices/personas/${s}.json`))).json()))).filter(s=>_e(s).ok)}catch(n){console.warn("[LeetCode Effects] Failed to load shipped personas:",n),he=[]}let t=Array.isArray(e?.customPersonas)?e.customPersonas.filter(n=>_e(n).ok):[];return[...he.filter(n=>!t.some(r=>r.id===n.id)),...t]}function bn(e,t={},i=[]){let n=o=>i.find(s=>s.type===o),r=[];if(e==="accepted"){n("rankUp")&&r.push("rank_up");let o=n("combo");o&&(o.count>=20&&r.push("combo_20"),o.count>=10&&r.push("combo_10"),o.count>=5&&r.push("combo_5")),n("levelUp")&&r.push("level_up"),t.attempt===1&&n("xp")&&r.push("accepted_first_try"),t.difficulty==="Hard"&&r.push("accepted_hard"),r.push("accepted")}else n("mercy")&&r.push("mercy"),t.verdict&&r.push(`rejected_${t.verdict}`),r.push("rejected");return r}var yn=(e,t)=>{let i=[...e];for(let n=i.length-1;n>0;n--){let r=Math.floor(t()*(n+1));[i[n],i[r]]=[i[r],i[n]]}return i};function Ct({personas:e=[],selectedIds:t=[],mode:i="random",side:n,view:r={},effects:o=[],overrides:s={},lastKey:c=null,rng:a=Math.random}={}){let d=r?.verdict&&s?.[r.verdict]||n&&s?.[n],l=[];if(d){let f=e.find(m=>m.id===d);f&&(l=[f])}if(l.length||(l=t.map(f=>e.find(m=>m.id===f)).filter(Boolean)),!l.length)return null;l=i==="fixed"||d?[l[0]]:yn(l,a);let u=bn(n,r,o);for(let f of l)for(let m of u){let b=f.lines?.[m];if(!b?.length)continue;let v=b.map((g,M)=>({line:g,key:`${f.id}:${m}:${M}`})),A=v.filter(g=>g.key!==c),x=A.length?A:v,S=x[Math.floor(a()*x.length)];return{persona:f,category:m,line:S.line,key:S.key}}return null}var z=null,h=null,Q=null,G=null,Y=null;function ge(e,t,i=150,n=34,r=1024,o=768){let s=Math.max(0,r-i-8),c=Math.max(0,o-n-8);return{x:Math.max(8,Math.min(s,Math.round(e))),y:Math.max(8,Math.min(c,Math.round(t)))}}function Ie(e,t){if(!e?.showHud)return je(),null;let i=t?.streak||0,n=t?.level||1,r=I(n);if(z&&h)return Oe(t),h;let o=document.body||document.documentElement;if(!o)return null;z=document.createElement("div"),z.id="leetcode-effects-hud-host",z.style.cssText="position:fixed;top:0;left:0;width:0;height:0;overflow:visible;pointer-events:none;z-index:2147483640;";let s=z.attachShadow({mode:"closed"}),c=document.createElement("style");c.textContent=`
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .hud-pill {
      position: fixed;
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      background: #f6f4ee;
      color: #14141a;
      border: 2px solid #14141a;
      border-radius: 999px;
      box-shadow: 2px 2px 0 #14141a;
      font: 800 12px/1.2 system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      user-select: none;
      -webkit-user-select: none;
      cursor: grab;
      touch-action: none;
      z-index: 2147483640;
      transition: transform 0.1s ease, box-shadow 0.1s ease;
    }
    .hud-pill:hover {
      transform: translateY(-1px);
      box-shadow: 3px 3px 0 #14141a;
    }
    .hud-pill.is-dragging {
      cursor: grabbing;
      transform: scale(1.03);
      box-shadow: 4px 4px 0 #14141a;
      transition: none;
    }
    @media (prefers-color-scheme: dark) {
      .hud-pill {
        background: #1c1d24;
        color: #f1efe8;
        border-color: #f1efe8;
        box-shadow: 2px 2px 0 #f1efe8;
      }
      .hud-pill:hover {
        box-shadow: 3px 3px 0 #f1efe8;
      }
      .hud-pill.is-dragging {
        box-shadow: 4px 4px 0 #f1efe8;
      }
    }
    .hud-streak {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: #ff5722;
      font-weight: 900;
    }
    .hud-dot {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.35;
    }
    .hud-level-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .hud-rank-name {
      font-weight: 700;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      font-size: 11px;
    }
    .hud-badge {
      background: #1f4bff;
      color: #ffffff;
      padding: 1px 6px;
      border-radius: 10px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.03em;
    }
  `,h=document.createElement("div"),h.className="hud-pill",h.setAttribute("role","status"),h.setAttribute("aria-label",`Streak: ${i}, Level ${n} ${r.name}`),h.title="LeetCode Effects HUD (Drag to reposition)";let a=document.createElement("span");a.className="hud-streak";let d=document.createElement("span");d.textContent="\u{1F525}",Q=document.createElement("span"),Q.textContent=String(i),a.append(d,Q);let l=document.createElement("span");l.className="hud-dot";let u=document.createElement("span");u.className="hud-level-wrap",G=document.createElement("span"),G.className="hud-badge",G.textContent=`Lv ${n}`,Y=document.createElement("span"),Y.className="hud-rank-name",Y.textContent=r.name,u.append(G,Y),h.append(a,l,u);let f=window.innerWidth||1024,m=window.innerHeight||768;if(e.hudPosition?.x!=null&&e.hudPosition?.y!=null){let y=ge(e.hudPosition.x,e.hudPosition.y,160,36,f,m);h.style.left=`${y.x}px`,h.style.top=`${y.y}px`}else h.style.right="24px",h.style.bottom="24px";let b=!1,v=0,A=0,x=0,S=0;function g(y){if(y.button!==0)return;b=!0,h.classList.add("is-dragging");let w=h.getBoundingClientRect();v=y.clientX,A=y.clientY,x=w.left,S=w.top;try{h.setPointerCapture(y.pointerId)}catch{}window.addEventListener("pointermove",M,{passive:!1}),window.addEventListener("pointerup",C),window.addEventListener("pointercancel",C),y.preventDefault()}function M(y){if(!b)return;y.preventDefault();let w=y.clientX-v,D=y.clientY-A,$=h.getBoundingClientRect(),j=ge(x+w,S+D,$.width||150,$.height||34,window.innerWidth,window.innerHeight);h.style.left=`${j.x}px`,h.style.top=`${j.y}px`,h.style.right="auto",h.style.bottom="auto"}async function C(y){if(!b)return;b=!1,h.classList.remove("is-dragging");try{h.hasPointerCapture(y.pointerId)&&h.releasePointerCapture(y.pointerId)}catch{}window.removeEventListener("pointermove",M),window.removeEventListener("pointerup",C),window.removeEventListener("pointercancel",C);let w=h.getBoundingClientRect(),D=ge(w.left,w.top,w.width||150,w.height||34,window.innerWidth,window.innerHeight);try{await ce({hudPosition:D})}catch{}}return h.addEventListener("pointerdown",g),s.append(c,h),o.appendChild(z),window.addEventListener("resize",()=>{if(!h||h.style.left==="")return;let y=h.getBoundingClientRect(),w=ge(y.left,y.top,y.width||150,y.height||34,window.innerWidth,window.innerHeight);h.style.left=`${w.x}px`,h.style.top=`${w.y}px`}),h}function Oe(e){if(!h||!Q||!G||!Y)return;let t=e?.streak||0,i=e?.level||1,n=I(i);Q.textContent=String(t),G.textContent=`Lv ${i}`,Y.textContent=n.name,h.setAttribute("aria-label",`Streak: ${t}, Level ${i} ${n.name}`)}function je(){z&&(z.remove(),z=null,h=null,Q=null,G=null,Y=null)}function xn(e){switch(String(e||"").toLowerCase()){case"easy":return{color:"#00b8a3",bg:"rgba(0, 184, 163, 0.16)",border:"#00b8a3"};case"hard":return{color:"#ff375f",bg:"rgba(255, 55, 95, 0.16)",border:"#ff375f"};case"medium":default:return{color:"#ffc01e",bg:"rgba(255, 192, 30, 0.16)",border:"#ffc01e"}}}function wn(e){let t=String(e||"").length;return t<=8?64:t<=14?52:t<=22?40:32}function vn(e){let t=String(e||"").trim();if(!t)return{lines:["LeetCode Problem"],fontSize:40,lineHeight:48};if(t.length<=26)return{lines:[t],fontSize:40,lineHeight:48};let i=t.split(/\s+/);if(i.length>1){let c=Math.ceil(t.length/2),a="",d="";for(let f of i)!a||(a+" "+f).length<=c+4?a=a?`${a} ${f}`:f:d=d?`${d} ${f}`:f;let l=t.length>55?26:t.length>40?30:34,u=l+8;return{lines:[a,d].filter(Boolean),fontSize:l,lineHeight:u}}let n=Math.ceil(t.length/2),r=t.slice(0,n),o=t.slice(n,t.length>55?n+28:t.length),s=t.length>50?26:32;return{lines:[r,o+(t.length>55?"\u2026":"")],fontSize:s,lineHeight:s+8}}function Lt(e={}){let t=e.width||1200,i=e.height||630,n=e.view||{},r=e.settings||{},o=e.theme||{},s=o.accepted?.strip||o.strip||{background:{type:"solid",value:"#14141a"},accentColor:"#1f4bff",text:{font:"impact",color:"#ffffff",main:"ACCEPTED",sub:"{runtime} \xB7 Beats {runtimePercentile}%"}},c=!!r.hideProblemName,a=c?"LeetCode Problem":n.problem||"LeetCode Problem",d=vn(a,780),l=n.difficulty||"Medium",u=xn(l),f=s.text?.main||"ACCEPTED",m=X(f,n)||"ACCEPTED",b=s.text?.font||"impact",v=wn(m),A=/\{runtimePercentile\}/.test(s.text?.sub||"")&&n.runtimePercentile==null?s.text?.subFallback||n.verdictLabel||"ACCEPTED":s.text?.sub||"ACCEPTED",x=X(A,n),S=n.runtime||"\u2014",g=n.runtimePercentile!=null?`Beats ${n.runtimePercentile}%`:"Runtime",M=n.memoryPercentile!=null?`Beats ${n.memoryPercentile}%`:"Optimal",C=n.streak!=null?Number(n.streak):0,y=`\u{1F525} ${C}`,w=C>=5?"On Fire!":"Win Streak",D=Number(n.level)||1,$=n.rank||I(D).name,j=`Lv ${D}`,H=[{label:"RUNTIME",value:S,sub:g},{label:"MEMORY",value:M,sub:"Percentile"},{label:"STREAK",value:y,sub:w},{label:"RANK",value:j,sub:$}],E=60,P=245,k=82,L=33,T=495,B=H.map((ye,xe)=>({...ye,x:E+xe*(P+L),y:T,width:P,height:k}));return{width:t,height:i,themeId:o.id||"custom",header:{branding:"LEETCODE EFFECTS",problem:{raw:a,hidden:c,lines:d.lines,fontSize:d.fontSize,lineHeight:d.lineHeight,x:60,y:80,maxWidth:780},difficulty:{label:l.toUpperCase(),...u,x:1010,y:62,width:130,height:38}},strip:{cx:t/2,cy:280,width:1500,height:135,angleDeg:-10,background:s.background||{type:"solid",value:"#14141a"},accentColor:R(s.accentColor,"#1f4bff"),textColor:R(s.text?.color,"#ffffff"),fontKey:b,fontStack:U[b]||U.impact,mainText:m,mainFontSize:v,subText:x,subFontSize:19,image:s.image||null,watermarkText:m},stats:B,footer:{note:"VERIFIED VERDICT \xB7 NO PERSONAL DATA OR CODE"}}}function Mt(e,t,i=null){if(!t){if(typeof document>"u")return null;t=document.createElement("canvas")}t.width=e.width,t.height=e.height;let n=t.getContext("2d");if(!n)return t;n.fillStyle="#0f1015",n.fillRect(0,0,e.width,e.height);let r=n.createLinearGradient(0,0,e.width,e.height);r.addColorStop(0,"#151722"),r.addColorStop(1,"#090a0e"),n.fillStyle=r,n.fillRect(0,0,e.width,e.height),n.fillStyle="rgba(255, 255, 255, 0.035)";for(let a=12;a<e.width;a+=24)for(let d=12;d<e.height;d+=24)n.beginPath(),n.arc(a,d,1.5,0,Math.PI*2),n.fill();n.font="800 12px system-ui, -apple-system, sans-serif",n.fillStyle="#6f8dff",n.textAlign="left",n.textBaseline="top",n.fillText("\u26A1 LEETCODE EFFECTS \xB7 VICTORY CARD",e.header.problem.x,40),n.font=`900 ${e.header.problem.fontSize}px ${U.clean}`,n.fillStyle="#ffffff";let o=e.header.problem.y;for(let a of e.header.problem.lines)n.fillText(a,e.header.problem.x,o),o+=e.header.problem.lineHeight;let s=e.header.difficulty;n.save(),n.fillStyle=s.bg,n.strokeStyle=s.border,n.lineWidth=2,n.beginPath(),n.roundRect?n.roundRect(s.x,s.y,s.width,s.height,6):n.rect(s.x,s.y,s.width,s.height),n.fill(),n.stroke(),n.font="800 14px monospace",n.fillStyle=s.color,n.textAlign="center",n.textBaseline="middle",n.fillText(s.label,s.x+s.width/2,s.y+s.height/2),n.restore(),n.save(),n.translate(e.strip.cx,e.strip.cy),n.rotate(e.strip.angleDeg*Math.PI/180),n.fillStyle="rgba(0, 0, 0, 0.55)",n.fillRect(-e.strip.width/2,-e.strip.height/2+18,e.strip.width,e.strip.height),n.fillStyle=e.strip.accentColor,n.globalAlpha=.45,n.fillRect(-e.strip.width/2,-e.strip.height/2-14,e.strip.width,3),n.fillRect(-e.strip.width/2,e.strip.height/2+11,e.strip.width,3),n.globalAlpha=1,n.fillRect(-e.strip.width/2,-e.strip.height/2-8,e.strip.width,8),n.fillRect(-e.strip.width/2,e.strip.height/2,e.strip.width,8);let c=e.strip.background;if(c&&c.type==="gradient"&&Array.isArray(c.stops)&&c.stops.length>=2){let d=((Number.isFinite(c.angle)?c.angle:90)-90)*Math.PI/180,l=e.strip.width/2,u=-Math.cos(d)*l,f=-Math.sin(d)*(e.strip.height/2),m=Math.cos(d)*l,b=Math.sin(d)*(e.strip.height/2),v=n.createLinearGradient(u,f,m,b);c.stops.forEach((A,x)=>v.addColorStop(x/(c.stops.length-1),R(A,"#333"))),n.fillStyle=v}else n.fillStyle=R(c?.value||"#14141a");n.fillRect(-e.strip.width/2,-e.strip.height/2,e.strip.width,e.strip.height),n.fillStyle="rgba(255, 255, 255, 0.08)";for(let a=-e.strip.width/2;a<e.strip.width/2;a+=18)for(let d=-e.strip.height/2;d<e.strip.height/2;d+=18)n.beginPath(),n.arc(a,d,1.2,0,Math.PI*2),n.fill();n.strokeStyle="rgba(255, 255, 255, 0.12)",n.lineWidth=1.5;for(let a=-6;a<=6;a++){let d=a*90;n.beginPath(),n.moveTo(d-40,-e.strip.height/2),n.lineTo(d+40,e.strip.height/2),n.stroke()}if(n.font=`italic 900 ${e.strip.mainFontSize*1.5}px ${e.strip.fontStack}`,n.fillStyle="rgba(255, 255, 255, 0.06)",n.textAlign="center",n.textBaseline="middle",n.fillText(e.strip.watermarkText,0,-4),i)try{let d=e.strip.image?.position==="left"?-380:260;n.drawImage(i,d,-120/2,120,120)}catch{}n.font=`italic 900 ${e.strip.mainFontSize}px ${e.strip.fontStack}`,n.fillStyle=e.strip.textColor,n.textAlign="center",n.textBaseline="middle",n.fillText(e.strip.mainText,0,-10),n.font=`700 ${e.strip.subFontSize}px ${U.mono}`,n.fillStyle=e.strip.accentColor,n.fillText(e.strip.subText,0,36),n.restore();for(let a of e.stats)n.save(),n.fillStyle="#181a24",n.strokeStyle="#282b3c",n.lineWidth=2,n.beginPath(),n.roundRect?n.roundRect(a.x,a.y,a.width,a.height,4):n.rect(a.x,a.y,a.width,a.height),n.fill(),n.stroke(),n.font="800 11px system-ui, sans-serif",n.fillStyle="#83879a",n.textAlign="left",n.textBaseline="top",n.fillText(a.label,a.x+14,a.y+12),n.font="900 22px monospace",n.fillStyle="#f1efe8",n.fillText(a.value,a.x+14,a.y+28),n.font="700 11px system-ui, sans-serif",n.fillStyle="#6f8dff",n.fillText(a.sub,a.x+14,a.y+56),n.restore();return n.font="600 11px system-ui, -apple-system, sans-serif",n.fillStyle="#55586b",n.textAlign="center",n.textBaseline="bottom",n.fillText(e.footer.note,e.width/2,612),t}function Pt(e){return new Promise(t=>{if(!e||typeof e.toBlob!="function"){t(null);return}e.toBlob(i=>t(i),"image/png")})}function Be(e,t="leetcode-effects-win.png"){if(typeof window>"u"||!e)return;let i=URL.createObjectURL(e),n=document.createElement("a");n.href=i,n.download=t,document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(i),1500)}async function Dt(e,t="leetcode-effects-win.png"){if(typeof navigator<"u"&&navigator.clipboard?.write&&typeof ClipboardItem<"u")try{let i=new ClipboardItem({"image/png":e});return await navigator.clipboard.write([i]),{success:!0,method:"clipboard"}}catch(i){console.warn("[LeetCode Effects] Clipboard write failed, falling back to download:",i)}return Be(e,t),{success:!0,method:"download"}}async function kn(e){if(!e||typeof Image>"u")return null;let t=await W(e);return t?new Promise(i=>{let n=new Image;n.crossOrigin="anonymous",n.onload=()=>i(n),n.onerror=()=>i(null),n.src=t}):null}async function $t(e={}){let{theme:t={},view:i={},settings:n={},container:r=document.body,onClose:o=()=>{}}=e,s={...n},c=await kn(t.accepted?.strip?.image?.src||t.strip?.image?.src),a=document.createElement("div");a.className="share-modal-overlay",a.style.cssText=`
    position: fixed; inset: 0; z-index: 2147483647;
    background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    padding: 16px; box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif;
  `;let d=document.createElement("div");d.className="share-modal-dialog",d.style.cssText=`
    background: #15161c; color: #f1efe8;
    border: 3px solid #f1efe8; box-shadow: 8px 8px 0 #000;
    width: 100%; max-width: 680px; max-height: 90vh;
    display: flex; flex-direction: column; overflow: hidden;
    border-radius: 4px; box-sizing: border-box;
  `;let l=document.createElement("div");l.style.cssText=`
    display: flex; justify-content: space-between; align-items: center;
    padding: 12px 18px; border-bottom: 2px solid #282a36; background: #1c1d26;
  `;let u=document.createElement("div"),f=document.createElement("h3");f.textContent="Share Victory Card",f.style.cssText="margin:0;font-size:18px;font-weight:900;letter-spacing:.02em;text-transform:uppercase;";let m=document.createElement("p");m.textContent="1200x630 PNG \xB7 No usernames or personal code",m.style.cssText="margin:2px 0 0;font-size:11px;color:#8f92a3;",u.append(f,m);let b=document.createElement("button");b.type="button",b.textContent="\u2715",b.setAttribute("aria-label","Close dialog"),b.style.cssText=`
    background: none; border: none; color: #f1efe8; font-size: 20px;
    font-weight: bold; cursor: pointer; padding: 4px 8px; line-height: 1;
  `,l.append(u,b);let v=document.createElement("div");v.style.cssText="padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;";let A=document.createElement("label");A.style.cssText=`
    display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700;
    cursor: pointer; user-select: none;
  `;let x=document.createElement("input");x.type="checkbox",x.checked=!!s.hideProblemName;let S=document.createElement("span");S.textContent="\u{1F512} Hide problem name (Privacy Mode)",A.append(x,S);let g=document.createElement("div");g.style.cssText=`
    background: #090a0f; border: 2px solid #282a36; border-radius: 4px;
    display: flex; justify-content: center; align-items: center; overflow: hidden;
    box-shadow: inset 0 2px 8px rgba(0,0,0,0.6);
  `;let M=document.createElement("img");M.alt="Share card preview",M.style.cssText="width: 100%; height: auto; display: block; border-radius: 2px;",g.appendChild(M);let C=document.createElement("div");C.style.cssText=`
    display: none; padding: 8px 12px; font-size: 12px; font-weight: 700;
    border-radius: 3px; text-align: center;
  `,v.append(A,g,C);let y=document.createElement("div");y.style.cssText=`
    display: flex; justify-content: flex-end; align-items: center; gap: 10px;
    padding: 12px 18px; border-top: 2px solid #282a36; background: #1c1d26;
  `;let w=document.createElement("button");w.type="button",w.textContent="\u{1F4CB} Copy Image",w.style.cssText=`
    background: #1f4bff; color: #fff; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `;let D=document.createElement("button");D.type="button",D.textContent="\u2B07\uFE0F Download PNG",D.style.cssText=`
    background: #2a2d3d; color: #f1efe8; border: 2px solid #f1efe8;
    padding: 8px 16px; font-size: 13px; font-weight: 800; cursor: pointer;
    box-shadow: 2px 2px 0 #000; border-radius: 2px;
  `,y.append(D,w),d.append(l,v,y),a.appendChild(d),r.appendChild(a);let $=null,H=`leetcode-${i.slug||"problem"}-win.png`;async function E(){let T=Lt({theme:t,view:i,settings:s}),B=document.createElement("canvas");Mt(T,B,c),$=await Pt(B),$&&(M.src=URL.createObjectURL($))}await E();function P(T,B=!1){C.style.display="block",C.textContent=T,C.style.background=B?"#ff375f":"#00b8a3",C.style.color="#fff",setTimeout(()=>{C.style.display="none"},4e3)}x.addEventListener("change",async T=>{s.hideProblemName=T.target.checked;try{await ce({hideProblemName:T.target.checked})}catch{}await E()}),w.addEventListener("click",async()=>{if(!$)return;w.disabled=!0;let T=await Dt($,H);w.disabled=!1,T.method==="clipboard"?P("\u2705 Copied image to clipboard!"):P("\u2B07\uFE0F Saved PNG to downloads (clipboard unavailable)")}),D.addEventListener("click",()=>{$&&(Be($,H),P("\u2B07\uFE0F Downloaded PNG!"))});function k(){window.removeEventListener("keydown",L),a.remove(),o()}function L(T){T.key==="Escape"&&(T.stopPropagation(),k())}return b.addEventListener("click",k),a.addEventListener("click",T=>{T.target===a&&k()}),window.addEventListener("keydown",L),{close:k}}var O=null,be=null;function Rt(e,t,i){O&&(clearTimeout(be),O.remove(),O=null);let n=document.body||document.documentElement;if(!n)return;O=document.createElement("div"),O.id="leetcode-effects-share-host",O.style.cssText="position:fixed;bottom:24px;left:24px;z-index:2147483646;pointer-events:none;";let r=O.attachShadow({mode:"closed"}),o=document.createElement("style");o.textContent=`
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
  `;let s=document.createElement("div");s.className="share-pill",s.setAttribute("role","status");let c=document.createElement("span");c.className="pill-label",c.textContent="\u{1F389} Solved!";let a=document.createElement("button");a.type="button",a.className="share-btn",a.textContent="\u{1F4F8} Share Win";let d=document.createElement("button");d.type="button",d.className="dismiss-btn",d.textContent="\u2715",d.title="Dismiss",s.append(c,a,d),r.append(o,s),n.appendChild(O);function l(){clearTimeout(be),O&&(O.remove(),O=null)}d.addEventListener("click",l),a.addEventListener("click",()=>{clearTimeout(be),s.style.display="none",$t({theme:e,view:t,settings:i,container:r,onClose:l})}),be=setTimeout(l,8e3)}var _t=null,Sn=e=>e?String(e).split("-").filter(Boolean).map(t=>t[0].toUpperCase()+t.slice(1)).join(" "):"Unknown Problem";(async()=>{try{let[e,t]=await Promise.all([Z(),de()]);e.showHud&&Ie(e,t)}catch(e){console.debug("[LeetCode Effects] Error initializing HUD:",e)}})();it(async()=>{try{let[e,t]=await Promise.all([Z(),de()]);e.showHud?Ie(e,t):je()}catch(e){console.debug("[LeetCode Effects] Error syncing HUD on storage change:",e)}});async function Tn(e){let t=await Z();if(!t.enabled)return;let i=et(await de(),e);if(i.duplicate)return;await nt(i.state),Oe(i.state);let n=e.verdict==="accepted"?"accepted":"rejected",r=ut(await dt(t,i.state),t,n,e.verdict);if(!r)return;let o={...e,problem:Sn(e.slug),streak:i.state.streak,level:i.state.level,attempt:i.state.attempts[e.slug]},s=n!=="accepted"&&e.verdict&&t.verdictSounds?.[e.verdict],c=s?{sources:[s],volume:1}:r[n].sound;n==="accepted"&&rt({problem:o.problem,slug:e.slug,difficulty:e.difficulty,runtime:e.runtime,runtimePercentile:e.runtimePercentile,memoryPercentile:e.memoryPercentile,streak:i.state.streak,level:i.state.level,themeId:r.id,timestamp:e.timestamp||Date.now()}).catch(()=>{});let a=t.voiceEnabled&&t.voiceLayering!=="sfx-only";if((t.voiceLayering!=="voice-only"||!t.voiceEnabled)&&kt(c,t),a){let d=await At(t),l=Ct({personas:d,selectedIds:t.voiceIds,mode:t.voiceMode,side:n,view:o,effects:i.effects,overrides:t.voiceOverrides,lastKey:_t});l&&(_t=l.key,setTimeout(()=>St(l,t),t.voiceLayering==="both"?350:0))}await Et(n,r[n],o,{settings:t,effects:i.effects}),n==="accepted"&&Rt(r,o,t)}Ke(e=>Tn(e).catch(t=>console.debug("[LeetCode Effects] Error handling event:",t)));})();
