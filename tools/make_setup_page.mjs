// Makes firebase/setup.html: the setup steps with Copy buttons for the rules, in short parts that fit a phone's clipboard.
//   node tools/make_rules.mjs && node tools/make_setup_page.mjs
import fs from 'fs';
const at = (p) => new URL('../' + p, import.meta.url), lines = fs.readFileSync(at('firebase/firestore.short.rules'), 'utf8').trimEnd().split('\n'), EACH = 2600;
const parts = []; let cur = []; for (const l of lines) { if (cur.length && cur.join('\n').length + l.length > EACH) { parts.push(cur); cur = []; } cur.push(l); } if (cur.length) parts.push(cur);
const data = JSON.stringify(parts.map((p) => ({ n: p.length, first: p[0].slice(0, 46), t: p.join('\n') + '\n' }))).replace(/</g, '\\u003c');
const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, C = 'https://console.firebase.google.com/';
const steps = [
  ['Make the project', `Open ${A(C, 'Firebase')} and tap <b>Create a project</b>. Name it <b>Crawler World</b>. Turn Google Analytics off, the game doesn't use it.`],
  ['Turn on the database', `Open <b>Firestore Database</b> and tap <b>Create database</b>. Keep the suggested settings, pick a US location, and choose <b>production mode</b>.`],
  ['Turn on the three ways to sign in', `Open <b>Authentication</b>, then <b>Sign-in method</b>. Turn on <b>Google</b> (pick your email as the support email), <b>Email/Password</b> (only the first switch) and <b>Anonymous</b>, which is "Play as guest".`],
  ['Allow the game\'s address', `In <b>Authentication</b>, open <b>Settings</b>, then <b>Authorized domains</b>. Add <code>cloakandkill.github.io</code>.`],
  ['Connect the game', `Open ${A(C + 'project/_/settings/general', 'Project settings')} and scroll to <b>Your apps</b> (no app yet? tap the <code>&lt;/&gt;</code> button, any name, Hosting off). Pick <b>Config</b> and copy the whole block that starts with <code>const firebaseConfig</code>. Open ${A('https://github.com/cloakandkill/crawler-world/edit/main/firebase-config.js', 'firebase-config.js on GitHub')}, replace everything in it with what you copied, then tap <b>Commit changes</b>. These values are fine in a public file. The rules in the next step are what protect everyone.`],
];
fs.writeFileSync(at('firebase/setup.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Crawler World Firebase setup</title>
<meta name="claude:search" content="Steps to set up the Firebase project for the game Crawler World, with Copy buttons for its security rules in ${parts.length} short parts and a line count to check the result. Black page with amber buttons.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@500;700&family=Protest+Strike&display=swap">
<style>
:root{color-scheme:dark;--paper:#0c080d;--bone:#fff2d2;--ash:#a99cb1;--loud:#ffb71a;--pink:#ff2b84;--plum:#2f1f3a;--green:#35ff72}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--paper);color:var(--bone);font:500 17px/1.5 Barlow,system-ui,sans-serif;overflow-x:clip}
header{background:var(--loud);color:var(--paper);padding:34px 20px 28px}
header>*,main{max-width:640px;margin-inline:auto}
h1,h2,button{font-family:'Protest Strike',Impact,sans-serif;font-weight:400}
h1{font-size:46px;line-height:.98;margin:0 0 12px}header p{margin:0;font-weight:700}
main{padding:12px 20px 60px}h2{font-size:27px;line-height:1.1;margin:38px 0 8px;color:var(--loud)}
ol{margin:0;padding:0;list-style:none;counter-reset:s}
.steps li{counter-increment:s;padding:16px 0 16px 50px;position:relative;border-bottom:1px solid var(--plum)}
.steps li::before{content:counter(s);position:absolute;left:0;top:11px;font:400 34px/1 'Protest Strike',Impact,sans-serif;color:var(--pink)}
.steps b.t{display:block;font:400 20px/1.2 'Protest Strike',Impact,sans-serif;margin-bottom:4px}
a{color:var(--loud);font-weight:700}code{background:var(--plum);padding:1px 5px;font-size:15px;overflow-wrap:anywhere}
#parts{display:grid;gap:14px;margin-top:16px}
button{width:100%;min-height:58px;font-size:20px;border:3px solid var(--paper);box-shadow:0 0 0 1px var(--ash);border-radius:5px;background:var(--plum);color:var(--bone);cursor:pointer}
button.next{background:var(--loud);color:var(--paper)}button.done{background:var(--green);color:var(--paper)}
button:focus-visible{outline:3px solid #23e5e8;outline-offset:3px}
small{display:block;margin-top:5px;font-size:14px;color:var(--ash);overflow-wrap:anywhere}
textarea{width:100%;height:160px;margin-top:10px;font:14px/1.4 monospace;background:var(--plum);color:var(--bone);border:0}
</style></head><body>
<header><h1>Crawler World<br>Firebase setup</h1><p>All of this was done on December 25. When an update brings new rules, only the last step is needed: put in the rules and publish. The rest is here for a fresh start.</p></header>
<main><ol class="steps">${steps.map(([t, b]) => `<li><b class="t">${t}</b>${b}</li>`).join('')}<li><b class="t">Put in the rules</b>Open the ${A(C + 'project/_/firestore/rules', 'Firestore Rules editor')} and pick Crawler World, not EPIC. Clear the editor. Then copy part 1 below and paste it there, and do the same with each next part, always at the very end.</li></ol>
<h2>The rules, in ${parts.length} parts</h2><div id="parts"></div>
<h2>Check, then publish</h2><p>The editor should show <b>${lines.length} lines</b>, give or take an empty one at the end. The first is <code>rules_version = '2';</code> and the last is a single <code>}</code>. Then tap <b>Publish</b>.</p>
<h2>If your phone can paste it all at once</h2><button id="all">Copy everything</button>
</main><script>
{
const P=${data},box=document.getElementById('parts');
async function copy(text,btn,label,host){
  let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch(e){
    const t=document.createElement('textarea');t.value=text;host.append(t);t.select();
    try{ok=document.execCommand('copy')}catch(e2){}
    if(ok)t.remove();else{t.readOnly=true;btn.textContent='Copy it from the box below';return}
  }
  btn.textContent=label+' copied';btn.className='done';const n=btn.parentNode.nextElementSibling?.querySelector?.('button');if(n&&n.className!=='done')n.className='next';
}
P.forEach((p,i)=>{
  const d=document.createElement('div'),b=document.createElement('button'),s=document.createElement('small');
  b.id='part'+(i+1);b.textContent='Copy part '+(i+1);if(!i)b.className='next';s.textContent=p.n+' lines, starting with: '+p.first;
  b.onclick=()=>copy(p.t,b,'Part '+(i+1),d);d.append(b,s);box.append(d);
});
const a=document.getElementById('all');a.onclick=()=>copy(P.map(p=>p.t).join(''),a,'Everything',a.parentNode);
}
</script></body></html>
`);
console.log(`firebase/setup.html: ${parts.length} parts, ${lines.length} lines in all.`);
