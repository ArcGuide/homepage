'use strict';
(()=>{
const {FAC,ART,CARDS,ROSTER,ENEMIES,ACTS,EVENTS,JOIN}=SH;
const HEROES=Object.values(CARDS).filter(c=>c.id<=108),p3=n=>String(n).padStart(3,'0');
// 图片按编号取：挂载了本地图库且里面有同名图就用本地的，否则用自带的（jpg 没有再试 png，都没有就留空）
const LOCAL={};
const imgTag=(kind,id)=>{const l=LOCAL[kind+'/'+p3(id)];return l?`<img src="${l}">`:`<img src="${ART[kind]}${p3(id)}.jpg" onerror="if(!this.dataset.t){this.dataset.t=1;this.src=this.src.replace(/\\.jpg$/,'.png')}else this.style.display='none'">`;};
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal');
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],sleep=ms=>new Promise(r=>setTimeout(r,window.__fast?0:ms)),later=(f,ms)=>setTimeout(f,window.__fast?0:ms);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const KEY='shuihu_run_v6';
// 特效层（fx.js）。rc：元素在屏幕上的位置；artSrc：牌的立绘地址
const FX=globalThis.SHFX,rc=el=>{if(!el)return null;const r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2};};
const artSrc=id=>LOCAL['liangshan/'+p3(id)]||ART.liangshan+p3(id)+'.jpg',foeRc=e=>rc(app.querySelector(`[data-foe="${B.enemies.indexOf(e)}"] .pic`)),meRc=()=>rc(app.querySelector('[data-me]'))||{x:0,y:innerHeight*.8,w:200,h:80,cx:100,cy:innerHeight*.85};
const fxOn=()=>FX&&!window.__fast;
// 每一回的六步：头尾固定，中间每次随机，所以同一回每次走法也不一样
const stageNo=()=>R.steps.slice(0,R.step).filter(s=>s[0]==='stage').length,boon=()=>1+.05*((R&&R.boon)||0);
const genSteps=a=>a&&a.stages?a.stages.flatMap((s,i)=>i?[['rest','shop'],['stage']]:[['stage']]):[['battle'],shuffle(['battle','event','shop']).slice(0,2),['elite',pick(['shop','rest','event'])],['battle',pick(['event','elite'])],['rest','shop'],['boss']];
const NODE={battle:['战','遭遇战','打赢后可请一位好汉上山'],elite:['劲','劲敌','更难打，赏钱更多，还有一位好汉得到操练'],event:['奇','奇遇','路上总会碰到点什么'],rest:['义','聚义厅','歇息回血，或操练好汉，或请一位下山'],shop:['酒','朱贵酒店','花钱请好汉、操练、请人下山、吃包子'],boss:['首','','这一回的正主']};
const SNAME={vuln:'破绽',weak:'虚弱',poison:'蒙汗药',str:'蓄力'};
let R=null,B=null;
const COARSE=matchMedia('(pointer:coarse)').matches;
// 布局：牌和敌人的大小跟着屏幕走；立绘比例取各目录 001 号图的实际宽高比
const AR={liangshan:.8,enemy:.8};
function layout(){const W=innerWidth,H=innerHeight,port=W<760||W<H*.85,rs=document.documentElement.style;document.body.classList.toggle('port',port);
  const k=13/AR.liangshan+9.4;let em=(port?.36:.44)*H/k;em=Math.max(7.5,Math.min(em,port?W*.95/(13*3.4):(W-500)/(13*5.2),24));
  let fh=port?Math.min(H*.25,W*.3/AR.enemy):Math.min(H*.34,(W*.24)/AR.enemy);
  // 敌人区不能压到手牌上：扣掉顶栏、手牌（竖屏还有状态栏那一行）和敌人自己的名字血条后，剩多少用多少
  const room=H-46-em*k-(port?92:16)-134;fh=Math.max(60,Math.min(fh,room/1.16));
  rs.setProperty('--cem',em+'px');rs.setProperty('--fh',fh+'px');rs.setProperty('--ar-l',AR.liangshan);rs.setProperty('--ar-e',AR.enemy);}
function detectAR(){for(const kind of['liangshan','enemy']){const im=new Image();im.onload=()=>{const a=Math.max(.45,Math.min(1.7,im.naturalWidth/im.naturalHeight));if(Math.abs(a-AR[kind])>.01){AR[kind]=a;layout();if(B&&!B.busy)render();}};
  im.onerror=()=>{if(!im.dataset.t){im.dataset.t=1;im.src=ART[kind]+'001.png';}};im.src=LOCAL[kind+'/001']||ART[kind]+'001.jpg';}}
addEventListener('resize',()=>{layout();if(B&&!B.busy)render();});layout();detectAR();

// ---- 声音 ----
let AC=null;if(FX)FX.audio=()=>AC;function tone(f,d,type,v,slide,delay){if(!AC)return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02);}
const SFX={card:()=>tone(520,.07,'triangle',.05,200),hit:()=>tone(150,.12,'square',.05,-90),blk:()=>tone(300,.1,'sine',.05,-100),hurt:()=>tone(110,.2,'sawtooth',.07,-60),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.06,0,i*.1)),ui:()=>tone(660,.05,'sine',.04),lose:()=>tone(220,.8,'sawtooth',.06,-170),gold:()=>{tone(990,.07,'sine',.05);tone(1480,.1,'sine',.05,0,.06);}};
const sfx=n=>SFX[n]&&SFX[n]();

// ---- 存档 ----
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(R));}catch(e){}};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY));}catch(e){return null;}};
const clearSave=()=>{try{localStorage.removeItem(KEY);}catch(e){}};
function newRun(){R={hp:150,maxhp:150,gold:40,act:0,slot:0,step:0,seen:[],fights:0,deck:startDeck().map(id=>({id}))};showFork();}
// 开局 16 张：宋江、晁盖，天罡马军、天罡步军、天罡水军、地煞马军、地煞步军、地煞谋士各两位，再加两位随机地煞（至少四位能直接打人，免得开局没法打）
function startDeck(){const hits=id=>CARDS[id].fx.some(f=>f.t==='dmg'&&!passive(f)),ids=Object.keys(CARDS).map(Number),of=(tg,fac)=>shuffle(ids.filter(id=>id>1&&(tg?id<=36:id>36&&id<=108)&&CARDS[id].fac===fac)).slice(0,2);for(;;){const l=[...of(1,'ma'),...of(1,'bu'),...of(1,'shui'),...of(0,'ma'),...of(0,'bu'),...of(0,'mou')];l.push(...shuffle(ids.filter(id=>id>36&&id<=108&&!l.includes(id))).slice(0,2));if(l.filter(hits).length>=4)return[1,113,...l];}}

const def=c=>CARDS[c.id],fxOf=c=>c.up?def(c).up:def(c).fx;
function cardHTML(c,o){o=o||{};const d=def(c),cost=d.cost==='X'?'X':o.battle?costOf(c):Math.max(0,d.cost-(c.cut||0)),cheap=cost<d.cost,txt=c.up?d.descUp:d.desc,po=POSTS[POST[d.id]],tl=txt.length+(po?31:0),now=o.battle&&B&&!B.over?cardNow(c):null,hot=now&&now.hot&&!d.unplayable&&costOf(c)<=B.energy;
  return `<div class="card f-${d.fac} ${o.cls||''} ${hot?'hot':''} ${o.battle&&(c.eph||c.re)?'ghost':''} ${c.temp&&!c.wine&&!c.nuwa?'mist':''}" style="${o.style||''}" data-i="${o.i==null?'':o.i}" data-id="${c.id}"><div class="art">${imgTag('liangshan',c.id)}</div><div class="cost ${cheap?'cheap':''}" data-tip="${d.unplayable?'这张牌打不出去':cheap?'有减费生效（结义、驻场好汉或这张牌自己的条件）':'打出这张牌要花的义气'}">${d.unplayable?'✕':cost}</div><div class="fac" data-tip="阵营：${FAC[d.fac]}。有些好汉会因同阵营的人先出手而变强">${FAC[d.fac]}</div>${now&&now.dm?`<div class="now ${now.dm.cls}" data-tip="现在打出去：${now.dm.sum?"几下合计 ":now.dm.tms>1?now.dm.tms+" 下，每下 ":""}${now.dm.lo===now.dm.hi?now.dm.hi:now.dm.lo+" 到 "+now.dm.hi} 点${now.dm.lo===now.dm.hi?"":"（看打哪个敌人）"}。已算上蓄力、状态和敌人的破绽，护甲另算。">⚔ ${now.dm.txt}</div>`:""}<div class="no">${d.id<=108?p3(d.id):''}</div><div class="nm"><span class="nick">${d.nick}</span>${d.name}${c.up?'<b>＋</b>':''}</div><div class="ds ${tl>78?'xxl':tl>52?'xl':tl>36?'lg':''}">${po?`<div class="pl ${o.battle&&B&&B.postSeen&&B.postSeen[POST[d.id]]?'on':''}" data-tip="职务 · ${po.n}（${po.who.split(' ').length} 人：${po.who.replace(/ /g,'、')}）。${po.tip}"><b>${po.n}</b>${po.s}</div>`:''}${txt}</div>${d.bond.length?`<div class="bd ${cheap?'on':''}" data-tip="结义：同一回合里先打出过其中任何一位，这张牌少花 2 点义气">结义 ${d.bond.map(b=>CARDS[b].name).join('·')}</div>`:''}</div>`;}
function topBar(extra){const a=ACTS[R.act];return `<div class="top"><span class="ttl">${a.name}</span><span class="sp"></span>${extra||''}${R.boon?`<span class="gd" data-tip="第七回起每赢一场，众好汉的伤害 +5%">伤害 +${5*R.boon}%</span>`:''}<span class="hp">山寨 ${R.hp} / ${R.maxhp}</span><span class="gd">${R.gold} 文</span><button class="btn" data-act="deck">山寨名册（${R.deck.length}）</button><button class="btn" data-act="roster">图鉴</button><button class="btn" data-act="foes">敌人</button></div>`;}
function setBg(name){app.dataset.bg=name;app.style.backgroundImage=`url(${LOCAL['scene/'+name]||ART.scene+name+'.jpg'})`;}
const owned=()=>new Set(R.deck.map(c=>c.id));
// 来投的好汉：第一位尽量是山上某位好汉的结义兄弟（引荐），其余随机
function heroOffers(n){const o=owned(),bonds=new Set(),out=[];for(const c of R.deck)for(const b of def(c).bond)if(!o.has(b)&&b<=108)bonds.add(b);if(bonds.size)out.push(CARDS[pick([...bonds])]);for(const h of shuffle(HEROES.filter(h=>!o.has(h.id))))if(out.length<n&&!out.includes(h))out.push(h);return shuffle(out);}
function upgradeRandom(){const l=R.deck.filter(c=>!c.up&&!def(c).unplayable);if(!l.length)return null;const c=pick(l);c.up=1;return c;}

// ---- 名册 / 选牌 ----
function showDeck(title,filter,cb){const list=R.deck.map((c,i)=>({c,i})).filter(x=>!filter||filter(x.c));
  modal.innerHTML=`<h3>${title||'山寨名册'}</h3><div class="grid">${list.map(x=>cardHTML(x.c,{i:x.i})).join('')||'<p>没有合适的牌。</p>'}</div><button class="btn" data-act="close">${cb?'算了':'合上名册'}</button>`;
  modal.classList.remove('hide');modal.onclick=e=>{if(e.target.closest('[data-act=close]')){modal.classList.add('hide');return;}const el=e.target.closest('.card');if(el&&cb){modal.classList.add('hide');cb(+el.dataset.i);}};}

// ---- 一百单八将图鉴 ----
function showRoster(){const have=R?owned():new Set();
  modal.innerHTML=`<h3>一百单八将　已到 ${ROSTER.filter(r=>r.ready).length} 位</h3><div class="grid roster">${ROSTER.map(r=>`<div class="tile ${r.ready?'':'wait'} ${have.has(r.id)?'have':''}" data-id="${r.id}"><div class="pic">${r.ready?imgTag('liangshan',r.id):''}</div><div class="n">${p3(r.id)} ${r.star}</div><div class="nk">${r.nick}</div><div class="nm2">${r.name}</div></div>`).join('')}</div><div id="rosterCard"></div><button class="btn" data-act="close">合上</button>`;
  modal.classList.remove('hide');modal.onclick=e=>{if(e.target.closest('[data-act=close]')){modal.classList.add('hide');return;}const t=e.target.closest('.tile'),box=modal.querySelector('#rosterCard');if(t&&CARDS[+t.dataset.id]){box.innerHTML=cardHTML({id:+t.dataset.id},{cls:'big'});box.classList.add('on');}else if(box){box.classList.remove('on');box.innerHTML='';}};}

// ---- 敌人图鉴：按回目列出所有对手 ----
function foeCardHTML(e){const mv=m=>m.k==='atk'?`攻击 ${m.n}${m.times?' × '+m.times:''}`:m.k==='blk'?`防守，护甲 +${m.n}`:m.k==='buff'?`蓄力，之后每下多打 ${m.n}`:`${m.atk?'攻击 '+m.atk+'，并':''}让你${m.s==='vuln'?'露出破绽':m.s==='weak'?'虚弱':'中蒙汗药'} ${m.n} 回合`;
  const tr=[];if(e.tr.iron)tr.push(`<b>铁甲 ${e.tr.iron}</b>：每次受击少掉 ${e.tr.iron} 点。`);if(e.tr.silk)tr.push(`<b>金缕衣 ${e.tr.silk}</b>：开场带 ${e.tr.silk} 层，每层免掉一次伤害。`);for(const t of e.tips)tr.push(`<b>${t.c}</b> ${t.t}`);
  if(e.alts)tr.push('每次出场随机带下面一种：'+e.alts.map(a=>a.tips.map(t=>t.t).join('')).join(' ／ '));
  return `<div class="foeCard"><div class="pic">${imgTag('enemy',e.id)}</div><div class="tx"><h4>${e.name}<span>${e.boss?'首领':e.elite?'劲敌':'小兵'}　生命 ${e.hp[0]===e.hp[1]?e.hp[0]:e.hp[0]+'–'+e.hp[1]}</span></h4>${tr.length?'<p>'+tr.join('<br>')+'</p>':'<p>没有特别的本事。</p>'}<p class="mv"><b>招式</b>（${e.boss?'按顺序':'从随机一招开始'}轮着出）：<br>${e.moves.map(mv).join('　→　')}</p></div></div>`;}
function showFoes(){const done=new Set(),secs=[];for(const a of ACTS){const ids=[];const add=id=>{if(!ENEMIES[id]||done.has(id))return;done.add(id);ids.push(id);const t=ENEMIES[id].tr;if(t.call)add(t.call.id);if(t.revive)add(t.revive.id);};
    for(const g of [].concat(a.normal||[],a.elite||[],[a.boss||[]],(a.stages||[]).map(s=>s.foes)))g.forEach(add);if(ids.length)secs.push([a.name,ids]);}
  const rest=Object.keys(ENEMIES).map(Number).filter(id=>!done.has(id));if(rest.length)secs.push(['其他',rest]);
  modal.innerHTML=`<h3>敌人图鉴　共 ${Object.keys(ENEMIES).length} 个</h3><div class="dex">${secs.map(([n,ids])=>`<h4 class="dexh">${n}</h4><div class="grid roster">${ids.map(id=>{const e=ENEMIES[id];return `<div class="tile foe-t ${e.boss?'tb':e.elite?'te':''}" data-id="${id}"><div class="pic">${imgTag('enemy',id)}</div><div class="nk">${e.boss?'首领':e.elite?'劲敌':'小兵'}</div><div class="nm2">${e.name}</div></div>`;}).join('')}</div>`).join('')}</div><div id="rosterCard"></div><button class="btn" data-act="close">合上</button>`;
  modal.classList.remove('hide');modal.onclick=e=>{if(e.target.closest('[data-act=close]')){modal.classList.add('hide');return;}const t=e.target.closest('.tile'),box=modal.querySelector('#rosterCard');if(t&&ENEMIES[+t.dataset.id]){box.innerHTML=foeCardHTML(ENEMIES[+t.dataset.id]);box.classList.add('on');}else if(box){box.classList.remove('on');box.innerHTML='';}};}

// ---- 本地图库 ----
// 选一个文件夹，里面按 liangshan/001.png、enemy/001.png、scene/bg1.jpg、icon/atk.png 命名（文件夹名也可以写 梁山、敌人、场景、图标；
// 直接放在最外层的纯数字文件当作好汉）。同名的用本地图，缺的用自带图。支持的浏览器会记住文件夹，下次自动挂上。
const KIND={liangshan:'liangshan',梁山:'liangshan',好汉:'liangshan',enemy:'enemy',敌人:'enemy',scene:'scene',场景:'scene',icon:'icon',图标:'icon'},IMG_RE=/\.(png|jpe?g|webp|gif|avif)$/i;
let localInfo=null,savedDir=null;
function mountFiles(list,name){for(const k in LOCAL){URL.revokeObjectURL(LOCAL[k]);delete LOCAL[k];}const cnt={liangshan:0,enemy:0,scene:0,icon:0};
  for(const[path,file]of list){if(!IMG_RE.test(path))continue;const seg=path.split('/'),base=seg.pop().replace(IMG_RE,''),dir=seg.pop();const kind=dir===undefined?(/^\d+$/.test(base)?'liangshan':null):KIND[dir.toLowerCase()];if(!kind)continue;
    const key=kind+'/'+(/^\d+$/.test(base)?p3(+base):base.toLowerCase());if(LOCAL[key])continue;LOCAL[key]=URL.createObjectURL(file);cnt[kind]++;}
  localInfo={name,cnt,total:cnt.liangshan+cnt.enemy+cnt.scene+cnt.icon};refreshArt();return localInfo;}
function unmount(){for(const k in LOCAL){URL.revokeObjectURL(LOCAL[k]);delete LOCAL[k];}localInfo=null;savedDir=null;idb('del');refreshArt();}
function refreshArt(){detectAR();layout();if(app.dataset.bg)setBg(app.dataset.bg);if(B){if(!B.busy)render();}else if(app.querySelector('.title'))showTitle();}
async function mountHandle(h){const out=[];async function walk(d,pre,depth){for await(const[name,x]of d.entries()){if(x.kind==='directory'){if(depth<2)await walk(x,pre+name+'/',depth+1);}else if(IMG_RE.test(name))out.push([pre+name,await x.getFile()]);}}
  await walk(h,'',0);savedDir=h;return mountFiles(out,h.name);}
function idb(op,val){return new Promise(res=>{try{const rq=indexedDB.open('shuihu',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('kv');rq.onerror=()=>res(null);
  rq.onsuccess=()=>{try{const st=rq.result.transaction('kv',op==='get'?'readonly':'readwrite').objectStore('kv'),r=op==='get'?st.get('dir'):op==='set'?st.put(val,'dir'):st.delete('dir');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null);}catch(e){res(null);}};}catch(e){res(null);}});}
async function pickDir(){if(window.showDirectoryPicker){try{const h=await window.showDirectoryPicker({mode:'read'});await mountHandle(h);idb('set',h);return;}catch(e){if(e&&e.name==='AbortError')return;}}$('#dirInput').click();}
async function remount(){if(!savedDir)return;try{if(await savedDir.requestPermission({mode:'read'})==='granted')await mountHandle(savedDir);}catch(e){}}
$('#dirInput').addEventListener('change',e=>{const fs=[...e.target.files];if(!fs.length)return;const root=(fs[0].webkitRelativePath||'').split('/')[0]||'本地图库';mountFiles(fs.map(f=>[(f.webkitRelativePath||f.name).split('/').slice(1).join('/')||f.name,f]),root);e.target.value='';});
idb('get').then(async h=>{if(!h||!h.queryPermission)return;savedDir=h;try{if(await h.queryPermission({mode:'read'})==='granted')await mountHandle(h);else refreshArt();}catch(e){}});
function galleryHTML(){if(localInfo){const c=localInfo.cnt;return `<div class="gal">已挂载本地图库「${localInfo.name}」：好汉 ${c.liangshan} 张，敌人 ${c.enemy} 张，场景 ${c.scene} 张，图标 ${c.icon} 张；其余用自带的图。<br><button class="btn" data-act="mount">换一个文件夹</button> <button class="btn" data-act="unmount">卸载</button></div>`;}
  if(savedDir)return `<div class="gal">上次挂载过「${savedDir.name}」，浏览器需要你点一下重新授权。<br><button class="btn" data-act="remount">重新挂载</button> <button class="btn" data-act="unmount">不用了</button></div>`;
  return `<div class="gal"><button class="btn" data-act="mount">挂载本地图库</button><br>选一个文件夹，图片按 liangshan/001.png、enemy/001.png 这样命名。同名的用你的图，缺的用自带的图。</div>`;}

// ---- 标题 ----
function showTitle(){B=null;setBg('cover');const s=load();
  app.innerHTML=`<div class="title"><h1>梁山聚义</h1><div class="sub">一百单八将 · 替天行道</div><button class="btn big" data-act="new">上梁山</button>${s&&s.deck?'<button class="btn big" data-act="cont">接着打</button>':''}<button class="btn" data-act="roster">一百单八将图鉴</button><button class="btn" data-act="foes">敌人图鉴</button>${galleryHTML()}
  <div class="rules">每回合有 9 点义气，抽 3 张牌（开局 5 张）。<b>没打出的牌留在手里</b>，最多 10 张；打出或被弃掉的牌进弃牌堆。牌堆抽空后会抽到<b>女娲</b>：打出它，失去 10×回数 的生命，把弃牌洗回牌堆。<br>标着「驻场」的好汉打出后留在场上持续生效。打赢一场，五位好汉里请一位上山。<b>结义</b>：同一回合里先打出过结义兄弟，这张牌少花 2 点义气。<br><b>铁甲</b>：每次受击少掉这么多点，整场都在。<b>金缕衣</b>：铁甲和护甲都没挡住时，免掉这一次伤害，减一层。<b>烈火</b>：打中后，两边的敌人各受一半伤害。<b>净水</b>：出手前清掉所有敌人的护甲和蓄力。<b>紫光</b>：每打一下加一层，多打「层数×层数」点，回合结束清零。<b>牺牲</b>：扣自己的生命。<br>山寨生命归零，就退回这一回的开头重打：生命回满，钱和名册不变。</div></div></div>`;}

// ---- 路线 ----
function showMap(){B=null;const a=ACTS[R.act];setBg(a.bg);R.intro=R.intro||{};save();
  if(R.step===0&&!R.intro[R.act]&&a.intro){app.innerHTML=topBar()+`<div class="panel story"><h2>${a.name}</h2><p>${a.intro}</p><button class="btn big" data-act="go">出征</button></div>`;return;}
  const STEPS=R.steps,opts=STEPS[R.step],dots=`<div class="dots">${STEPS.map((s,i)=>`<i class="${i<R.step?'done':i===R.step?'cur':''} ${s[0]==='boss'||s[0]==='stage'?'boss':''}"></i>`).join('')}</div>`;
  if(opts[0]==='stage'){const n=stageNo(),st=a.stages[n];app.innerHTML=topBar()+`<div class="panel story"><h2>${a.name}</h2>${dots}<h3 class="stg">其${'一二三四五六七八九'[n]} · ${st.title}</h3><p>${st.pre}</p><button class="btn big" data-node="stage">迎战：${st.foes.map(id=>ENEMIES[id].name).join('、')}</button></div>`;return;}
  app.innerHTML=topBar()+`<div class="map"><h2>${a.name}</h2><div class="dots">${STEPS.map((s,i)=>`<i class="${i<R.step?'done':i===R.step?'cur':''} ${s[0]==='boss'?'boss':''}"></i>`).join('')}</div>
  <div class="opts">${opts.map(k=>{const n=NODE[k],nm=k==='boss'?ENEMIES[a.boss[0]].name:n[1];return `<div class="node ${k}" data-node="${k}"><div class="ic">${n[0]}</div><b>${nm}</b><span>${n[2]}</span></div>`;}).join('')}</div></div>`;}
function enterNode(k){sfx('ui');if(k==='battle'||k==='elite'||k==='boss')startBattle(k);else if(k==='stage')startBattle(k);else if(k==='rest')showRest();else if(k==='shop')showShop();else showEvent();}
function nextStep(){R.step++;if(R.step>=R.steps.length){R.step=0;R.slot++;showFork();return;}showMap();}
// 每一回开头随机定走哪一段故事（不让玩家选）
function showFork(){B=null;setBg('cover');R.fork=1;
  if(R.slot===3&&R.deck.some(c=>c.id===113)){R.deck=R.deck.filter(c=>c.id!==113);R.will=1;save();app.innerHTML=topBar()+`<div class="panel story"><h2>晁天王归天</h2><p>晁天王亲自领兵下山，面上中了一支药箭，抬回山寨，当夜便去了。<br>临终只留下一句话：「下一仗，谁亲手拿下敌酋，谁便是梁山泊主。」<br><br>晁盖从名册里去掉了。下一回亲手击倒首领的那位好汉，会得到操练，并且永久少花 1 点义气。</p><button class="btn big" data-act="fork">举哀，再议出兵</button></div>`;return;}
  const l=ACTS.map((a,i)=>i).filter(i=>ACTS[i].slot===R.slot);pickFork(l[Math.floor(Math.random()*l.length)]);}
function pickFork(i){sfx('ui');R.act=i;R.step=0;R.fork=0;R.eliteSeen=[];R.steps=genSteps(ACTS[i]);showMap();}

// ---- 战斗 ----
// 小兵成群：全是小兵的一仗凑到 3~5 人；有名有姓的不变多，只是身边的小兵多一倍（全场最多 5 人）
function crowd(g){const named=g.filter(id=>ENEMIES[id].boss||ENEMIES[id].elite),small=g.filter(id=>!ENEMIES[id].boss&&!ENEMIES[id].elite);if(!small.length)return g.slice();
  const out=g.slice(),n=named.length?Math.min(5,named.length+small.length*2):Math.max(g.length,3+rnd(3));while(out.length<n)out.push(pick(small));return named.length?out:shuffle(out);}
// ---- 职务（第七十一回分拨职事）：同一回合里按职务互相照应 ----
const POSTS={
 zj:{s:'下一张牌少花 2',n:'中军',who:'宋江 卢俊义 吴用 公孙胜 朱武',tip:'号令：打出后，本回合下一张牌少花 2 点义气'},
 ql:{s:'得 8 文',n:'钱粮',who:'柴进 李应',tip:'打出时得 8 文钱'},
 wh:{s:'之后伤害护甲 +50%',n:'五虎将',who:'关胜 林冲 秦明 呼延灼 董平',tip:'打出后，本回合之后打出的牌伤害和护甲 +50%（每多一位五虎将再 +50%）'},
 bp:{s:'每出过一位，泄劲 2',n:'八骠骑',who:'花荣 徐宁 杨志 索超 张清 朱仝 史进 穆弘',tip:'先锋接应：本回合每打出过一位别的八骠骑，这张牌打出时使一个敌人泄劲 2（本场每次攻击少打 2 点，可叠加）'},
 xb:{s:'每出过一位伤害+2；首位破绽',n:'小彪将',who:'黄信 孙立 宣赞 郝思文 韩滔 彭玘 单廷珪 魏定国 欧鹏 邓飞 燕顺 马麟 陈达 杨春 杨林 周通',tip:'出哨：本回合每打出过一位别的小彪将，这张牌每下伤害 +2；本回合第一位小彪将打出时，还使一个敌人露出破绽 1 回合'},
 bt:{s:'每出过一位，伤害 +3',n:'步军头领',who:'鲁智深 武松 刘唐 雷横 李逵 燕青 杨雄 石秀 解珍 解宝',tip:'本回合每打出过一位步军头领，之后的步军头领每下伤害 +3'},
 bx:{s:'得 3 护甲',n:'步军将校',who:'樊瑞 鲍旭 项充 李衮 薛永 施恩 穆春 李忠 郑天寿 宋万 杜迁 邹渊 邹润 龚旺 丁得孙 焦挺 石勇',tip:'结阵：打出时山寨得 3 点护甲'},
 sj:{s:'每出过一位，少花 1',n:'水军头领',who:'李俊 张横 张顺 阮小二 阮小五 阮小七 童威 童猛',tip:'本回合每打出过一位水军头领，之后的水军头领少花 1 点义气'},
 jd:{s:'首位：得 1 碗酒',n:'酒店',who:'孙新 顾大嫂 张青 孙二娘 朱贵 杜兴 李立 王定六',tip:'本回合第一位酒店头领打出时，得 1 碗酒'},
 zb:{s:'首位：抽 1 张',n:'走报',who:'戴宗 乐和 时迁 段景住 白胜',tip:'本回合第一位走报头领打出时，抽 1 张牌'},
 hw:{s:'下次受击伤害减半',n:'护卫',who:'吕方 郭盛 孔明 孔亮',tip:'守护中军：打出后，山寨本回合受到的下一次攻击伤害减半'},
 xx:{s:'斩杀不足两成血的敌人',n:'刽子',who:'蔡福 蔡庆',tip:'行刑：打出时，生命最少的敌人若不足两成生命，直接斩杀（首领除外）'},
 nt:{s:'敌人虚弱 1',n:'内探',who:'王英 扈三娘',tip:'打出时，使一个敌人虚弱 1 回合'},
 jz:{s:'首位：强化 1 张牌',n:'监造',who:'萧让 裴宣 蒋敬 孟康 金大坚 侯健 皇甫端 安道全 汤隆 凌振 李云 曹正 宋清 朱富 陶宗旺 郁保四',tip:'本回合第一位监造头领打出时，随机强化 1 张手牌（本场）'}};
const POST={};{const byName={};for(const id in CARDS)if(+id<=108)byName[CARDS[id].name]=+id;for(const k in POSTS)for(const nm of POSTS[k].who.split(' ')){if(!byName[nm])console.warn('职务名单里没有这位：'+nm);POST[byName[nm]]=k;}}
const postOf=c=>POST[c.id],others=(c,k)=>B&&B.postIds?[...B.postIds].filter(id=>id!==c.id&&POST[id]===k).length:0,tigerMul=()=>B?1+.5*(B.tig||0):1;
// 打出一张牌之前先办职务上的事（返回要不要重画）；计数放在牌的效果之后（postAfter）
function postBefore(c,tg){const k=postOf(c);if(!k)return;const first=!B.postSeen[k],ctx={card:c,target:tg,x:0},rndFoe=()=>tg&&!tg.dead?tg:pick(alive()),say=t=>fxAt('me',t,'g','spark');
  if(k==='ql')execFx({t:'gold',n:8},ctx);
  else if(k==='bp'){const n=B.postIds.has(c.id)?0:others(c,k);const t=rndFoe();if(t)execFx({t:'sap',n:2*n},{card:c,target:t,x:0});}
  else if(k==='xb'){if(first){const t=rndFoe();if(t)execFx({t:'apply',s:'vuln',n:1},{card:c,target:t,x:0});}}
  else if(k==='bx')execFx({t:'block',n:3,raw:1},ctx);
  else if(k==='jd'){if(first)execFx({t:'wine',n:1},ctx);}
  else if(k==='zb'){if(first){drawCards(1);say('走报：抽 1 张');}}
  else if(k==='hw'){B.guard=1;say('护卫中军');}
  else if(k==='xx'){const t=alive().filter(e=>!e.d.boss).sort((a,b)=>a.hp-b.hp)[0];if(t&&t.hp<t.maxhp*.2)execFx({t:'execute',n:1e9},{card:c,target:t,x:0});}
  else if(k==='nt'){const t=rndFoe();if(t)execFx({t:'apply',s:'weak',n:1},{card:c,target:t,x:0});}
  else if(k==='jz'){if(first)execFx({t:'forge',n:1},ctx);}}
function postAfter(c){const k=postOf(c);if(!k)return;B.postSeen[k]=1;B.postIds.add(c.id);if(k==='wh'){B.tig++;fxAt('me','五虎将：之后 +'+B.tig*50+'%','g','spark');}else if(k==='bt')B.btn++;else if(k==='sj')B.sjn++;else if(k==='zj'){B.cmd=1;fxAt('me','号令：下一张少花 2','g','spark');}}
const alive=()=>B.enemies.filter(e=>!e.dead);
// ---- 敌人特性 ----
const TR=e=>e.tr||e.d.tr||{},lowOn=(e,k)=>{let v=0;for(const l of TR(e).low||[])if(l.k===k&&e.hp<l.hp)v=Math.max(v,l.n||1);return v;};
const actsOf=e=>Math.max(TR(e).acts||1,lowOn(e,'acts'));
const cardLimit=()=>{let m=0;for(const e of alive()){const v=Math.max(TR(e).limit||0,lowOn(e,'limit'));if(v&&(!m||v<m))m=v;}return m;};
const costUp=()=>alive().reduce((a,e)=>a+lowOn(e,'cost'),0);
const IMMNO={unsilk:1,mark:1,pacify:1,strip:1,stun:1,sap:1,steal:1,turncoat:1,unbuff:1,release:1};
const pairSafe=e=>{const p=TR(e).pair;return !!p&&e.hp<p.hp&&alive().some(x=>x!==e&&x.id===p.id&&x.hp>p.hp);};
// 伤不伤得到它。kind：atk 你的攻击 / ally 它同伙的攻击 / other 毒、斩杀、削血。返回挡住的原因，空串表示伤得到
const shielded=(e,kind)=>pairSafe(e)?'互保':TR(e).allyOnly&&kind!=='ally'?'无效':e.immune>0?'免疫':'';
function die(e){const ei=B.enemies.indexOf(e);e.hp=0;e.dead=true;e.killer=B.cur;const r=e.freed?null:alive().find(x=>TR(x).revive&&TR(x).revive.id===e.id&&x.hp>TR(x).revive.hp);
  if(r){e.dead=false;e.hp=Math.ceil(e.maxhp/2);e.poison=0;e.stun=0;fxAt(ei,'被'+r.name+'救起','r','buff');}}
// 掉血（任何来源）：过血线给金缕衣 / 免疫，低血时的一次性金缕衣，死了看有没有人救
function lose(e,n){if(e.dead||n<=0)return;const before=e.hp,ei=B.enemies.indexOf(e);e.hp-=n;if(e.hp<=0){die(e);return;}
  const st=TR(e).step;if(st){const lv=Math.floor((e.maxhp-e.hp)/st.n),k=lv-(e.stepLv||0);if(k>0)e.stepLv=lv;if(k>0&&(!st.floor||e.hp>=st.floor)){if(st.silk){e.silk+=st.silk*k;fxAt(ei,'金缕衣 +'+st.silk*k,'r','buff');}if(st.immune){e.immune=2;e.stun=0;e.turncoat=0;e.pacify=0;fxAt(ei,'免疫一回合','r','buff');}}}
  {const cl=TR(e).call;if(cl&&!e.called&&e.hp<e.maxhp/2){e.called=1;let k=0;for(let i=0;i<cl.n&&alive().length<5;i++){B.enemies.push(mkFoe(cl.id));k++;}if(k)fxAt(ei,'援兵到！','r','buff');}}
  for(const l of TR(e).low||[])if(l.k==='silk'&&e.hp<l.hp&&!e.lowDone[l.hp]){e.lowDone[l.hp]=1;e.silk+=l.n;fxAt(ei,'金缕衣 +'+l.n,'r','buff');}else if(l.k==='immune'&&e.hp<l.hp&&!e.lowDone['i'+l.hp]){e.lowDone['i'+l.hp]=1;e.immune=2;e.stun=0;e.turncoat=0;e.pacify=0;fxAt(ei,'免疫一回合','r','buff');}}
const butN=f=>{const l=alive().filter(e=>!e.d.boss).map(e=>e.hp);return l.length?(f.mode==='max'?Math.max(...l):Math.min(...l)):0;};
function sacrifice(n){R.hp-=n;B.sac+=n;fxAt('me','牺牲 -'+n,'r','hurt');}
// 烈火 / 净水 / 紫光 / 铁甲 / 金缕衣 的小特效
const ELEM={fire:['火','#ff7a2e','red'],water:['水','#6fd3ff',''],purple:['紫','#c58bff',''],iron:['铁','#b9c4cc',''],silk:['缕','#ffe27a','gold']};
function elemFx(t,k){if(!fxOn())return;const at=B.clock||0;setTimeout(()=>{if(!B)return;const r=t==='me'?meRc():foeRc(t);if(!r)return;const E=ELEM[k];FX.glyphs(E[0],r.cx,r.y+r.h*.3,3,{col:E[1],s0:18,s1:34,rx:r.w*.4});FX.ring(r.cx,r.cy,E[1],r.w*1.2,380);if(E[2])FX.burst(E[2],r.cx,r.cy,10);},at);}
// 一次伤害带的属性：牌自己的，加上驻场好汉给的，加上结义兄弟借的紫光
function attrs(f,c){const o={fire:f.fire?1:0,water:f.water?1:0,purple:f.purple||0,breakIron:f.breakIron?1:0};for(const it of B.field)for(const g of it.fx)if(g.t==='aura'){if(g.k==='fire')o.fire=1;else if(g.k==='water')o.water=1;else if(g.k==='purple')o.purple=Math.max(o.purple,g.n);}if(B.bp&&B.bp[c.id])o.purple=Math.max(o.purple,B.bp[c.id]);return o;}
// 因效果弃牌：酒、女娲、打出的这张、标了「不可弃」的不会被弃。dd：每弃一张随机打敌人这么多点
const showCard=(d,tag,col)=>{if(!fxOn())return;const at=B.clock||0,id=d.id;setTimeout(()=>{if(B)FX.show(artSrc(id),CARDS[id].name,innerWidth/2,innerHeight*.58,{tag,col,ms:800});},at);};
function tossCards(n,ctx,dd){for(let k=0;k<n;k++){const l=B.hand.filter(h=>!h.wine&&!h.nuwa&&h!==ctx.card&&!fxOf(h).some(g=>g.t==='nodisc'));if(!l.length)break;const d=pick(l);B.hand.splice(B.hand.indexOf(d),1);d.eph=0;d.zero=0;if(!d.temp){B.disc.push(d);B.tossed.push(d);}showCard(d,'弃','#ff9a8a');fxAt('me','弃 '+def(d).name,'r');B.clock=(B.clock||0)+260;for(const g of fxOf(d))if(g.on==='disc'&&alive().length)execFx(g,{card:d,auto:true,x:0});if(dd&&alive().length)execFx({t:'dmg',n:dd,random:1},{card:ctx.card,auto:true,x:0});B.clock=(B.clock||0)+380;}}
const BOND_CUT=2,baseE=()=>R&&R.slot>=6?15:9;
const mkFoe=id=>{const d=ENEMIES[id],hp=d.hp[0]+rnd(d.hp[1]-d.hp[0]+1),alt=d.alts?pick(d.alts):null;return{id,d,tr:alt?Object.assign({},d.tr,alt.tr):d.tr,tips:alt?d.tips.concat(alt.tips):d.tips,name:d.name,hp,maxhp:hp,block:0,str:0,vuln:0,weak:0,poison:0,iron:((alt&&alt.tr.iron)||(d.tr||{}).iron)||0,silk:((alt&&alt.tr.silk)||(d.tr||{}).silk)||0,purple:0,immune:0,mark:0,pacify:0,took:0,lowDone:{},mi:d.boss?0:rnd(d.moves.length),dead:false,stun:0,cap:d.boss?24:d.elite?16:10,turncoat:0};};
// 同一回里的劲敌不重复：打过的先不出，全打过了再重来
function pickElite(a){let seen=R.eliteSeen||(R.eliteSeen=[]),l=a.elite.map((g,i)=>i).filter(i=>!seen.includes(i));if(!l.length){seen.length=0;l=a.elite.map((g,i)=>i);}const i=pick(l);seen.push(i);return a.elite[i];}
function startBattle(kind){if(FX)FX.reset();const a=ACTS[R.act],grp=kind==='stage'?a.stages[stageNo()].foes.slice():crowd(kind==='boss'?a.boss:kind==='elite'?pickElite(a):pick(a.normal));R.fights++;
  B={kind,stage:kind==='stage'?stageNo():0,enemies:grp.map(mkFoe),
    draw:shuffle(R.deck.map(c=>({id:c.id,up:c.up,cut:c.cut,src:c}))),hand:[],disc:[],field:[],traps:[],tstr:0,drunk:0,ward:0,wardUsed:0,bank:0,firstCut:0,hitsLast:0,hitsNow:0,cur:null,last:null,opt:null,energy:0,block:0,str:0,vuln:0,weak:0,iron:0,silk:0,purple:0,sac:0,tossed:[],turnDmg:0,hold:0,trapCut:0,freeMa:0,bp:{},cards:0,played:new Set(),count:0,nextEnergy:0,nextDraw:0,turn:0,sel:null,busy:false,fx:[],over:false};
  startTurn();}
// 手牌留在手里，最多 10 张（满了就不抽）。牌堆抽空时，抽到的是「女娲」：打出它才会把弃牌洗回牌堆
function drawCards(n){for(let i=0;i<n;i++){if(B.hand.filter(h=>!h.nuwa).length>=10)return;if(!B.draw.length){if(B.disc.length&&!B.hand.some(h=>h.nuwa)){B.hand.push({id:115,temp:1,nuwa:1});fxAt('me','牌堆见底：女娲上手','g','spark');}return;}B.hand.push(B.draw.pop());}}
// 驻场好汉的触发：turn 每回合开始 / end 回合结束 / play 每打出一张牌 / fac 每打出一位同阵营 / hit 每次被攻击
function fire(trig,ctx){ctx=ctx||{};for(const it of B.field.slice()){if(it.c===ctx.src)continue;if(trig==='fac'&&ctx.fac!==def(it.c).fac)continue;for(const f of it.fx)if(f.trig===trig&&alive().length){it.pop=1;if(trig!=='play'&&trig!=='fac')it.trg='发动';execFx(f,{card:it.c,auto:true,target:ctx.target,x:0});}}}
function startTurn(){B.tig=0;B.btn=0;B.sjn=0;B.cmd=0;B.guard=0;B.postSeen={};B.postIds=new Set();B.clock=0;B.hk=null;B.turn++;B.deal=true;B.block=0;B.energy=Math.max(0,baseE()+B.nextEnergy);B.nextEnergy=0;B.played.clear();B.count=0;B.tstr=0;B.drunk=0;B.firstCut=0;B.hitsLast=B.hitsNow;B.hitsNow=0;B.purple=0;B.turnDmg=0;B.hold=0;B.trapCut=0;B.bp={};B.cards=0;for(const e of B.enemies)e.took=0;drawCards((B.turn===1?5:3)+B.nextDraw);B.nextDraw=0;
  for(const it of B.field.slice())if(it.left){it.left--;it.pop=1;if(!it.left){B.field.splice(B.field.indexOf(it),1);if(fxOn()&&alive().length){const ts=alive().map(foeRc).filter(Boolean),fr=rc(app.querySelector('.foes'));if(fr&&ts.length){FX.show(artSrc(it.c.id),def(it.c).name,fr.cx,fr.y+fr.h*.55,{tag:'时辰到',col:'#ff8a3a',ms:900});if(it.dfx.some(f=>f.t==='dmg'))FX.E.boom({ts,me:meRc(),foes:fr});}}for(const f of it.dfx)if(alive().length)execFx(f,{card:it.c,auto:true,x:0});if(!it.c.temp)B.disc.push(it.c);}}
  fire('turn');B.busy=false;B.sel=null;B.opt=null;render();checkEnd();}
function costOf(c){const d=def(c);if(d.unplayable)return 99;if(c.zero)return 0;if(B&&B.freeMa&&d.fac==='ma')return 0;if(d.cost==='X')return B?Math.max(1,B.energy):0;let k=d.cost-(c.cut||0);if(B){k-=c.hcut||0;if(B.trapCut&&fxOf(c).some(f=>f.trap))k-=B.trapCut;if(d.bond.some(b=>B.played.has(b)))k-=BOND_CUT;k+=c.re||0;for(const f of fxOf(c))if(f.t==='cut')k-=f.n*cutN(f.k);if(B.count===0)k-=B.firstCut;for(const it of B.field)for(const f of it.fx)if(f.t==='facCut'&&it.c!==c&&def(it.c).fac===d.fac)k-=f.n;if(B.cmd)k-=2;if(POST[c.id]==='sj')k-=B.sjn||0;k=Math.max(0,k)+(c.nuwa||c.wine?0:costUp());}return Math.max(0,k);}
const cutN=k=>k==='hand'?B.hand.length:k==='first'?(B.count===0?1:0):k==='play'?B.count:k==='drink'?B.drunk:k==='foes'?alive().length:k==='lost'?Math.floor((R.maxhp-R.hp)/10):k==='hit'?B.hitsLast:0;
const passive=f=>f.trig||f.on||f.trap||f.delay;
const TARGETED={cutPct:1,unsilk:1,mark:1,pacify:1,execPct:1,detonate:1,strip:1,stun:1,sap:1,execute:1,steal:1,turncoat:1,release:1,unbuff:1},aimed=f=>!passive(f)&&!f.aoe&&((f.t==='dmg'&&!f.random&&!f.split)||f.t==='apply'||TARGETED[f.t]);
const activeFx=(c,opt)=>{const out=[];for(const f of fxOf(c)){if(f.t==='choose')out.push(...f.opts[opt||0]);else out.push(f);}return out;};
const needsTargetFx=l=>l.some(aimed)&&alive().length>1,needsTarget=c=>needsTargetFx(activeFx(c,B.opt));
const move=e=>e.d.moves[e.mi];
const intentAtk=e=>{if(e.stun)return false;const m=move(e);return m.k==='atk'||(m.k==='debuff'&&m.atk>0);};
const intentK=(e,k)=>!e.stun&&move(e).k===k,anyOr=(ctx,fn)=>ctx.target&&!ctx.target.dead?fn(ctx.target):alive().some(fn);
const nextHit=e=>{if(!intentAtk(e))return 0;const m=move(e);return enemyDmg(e,m.k==='atk'?m.n:m.atk)*(m.times||1);};
function koCheck(t){if(!t.dead&&!(t.immune>0)&&t.poison>=t.cap){t.stun=1;t.cap=Math.ceil(t.cap*1.5);fxAt(B.enemies.indexOf(t),'麻翻！','g','debuff');if(fxOn()){const r=foeRc(t);if(r){FX.banner('倒也！倒也！',r.cx,r.y+r.h*.3,{col:'#b6ff8a',size:Math.min(52,r.w*.24),ms:1000});FX.burst('mist',r.cx,r.cy,10);FX.glyphs('✦',r.cx,r.y,6,{col:'#ffe27a',rx:60,ry:10});FX.snd('chime');}}}}
const enemyDmg=(e,n)=>{let d=Math.max(0,n+e.str+alive().reduce((a,x)=>a+(x!==e&&TR(x).rally||0),0));if(e.weak>0)d=Math.floor(d*.75);if(B.vuln>0)d=Math.floor(d*1.5);return d;};
function fxAt(who,txt,cls,anim){B.fx.push({who,txt,cls,anim,at:B.clock||0,kind:B.hk,heavy:B.heavy});}
// 一下伤害落到敌人身上：免疫 / 闪避 → 铁甲（每下少掉这么多）→ 金缕衣（免掉一次，减一层）→ 护甲 → 掉血。o：ally 同伙打的，splash 烈火溅到的，fire 带烈火，breakIron 先破等量铁甲
function hitRaw(e,d,pierce,o){o=o||{};if(e.dead)return 0;const ei=B.enemies.indexOf(e),no=t=>{fxAt(ei,t,'g','guard');return 0;};
  const sh=shielded(e,o.ally?'ally':'atk');if(sh)return no(sh);if(!o.ally&&!o.splash&&TR(e).dodge&&rnd(100)<TR(e).dodge)return no('闪开');if(lowOn(e,'once')&&e.took)return no('不受');
  if(o.breakIron&&e.iron>0){const k=Math.min(e.iron,d);e.iron-=k;fxAt(ei,'铁甲 -'+k,'g','debuff');}
  if(e.iron>0){d-=e.iron;if(d<=0)return no('铁甲');}if(d<=0)return no('挡住');
  let dealt=d;if(!pierce){const ab=Math.min(e.block,d);e.block-=ab;dealt=d-ab;}
  if(dealt>0&&e.silk>0){e.silk--;elemFx(e,'silk');return no('金缕衣');}
  fxAt(ei,dealt?'-'+dealt:'挡住',dealt?'':'g',dealt?'slash':'guard');if(!dealt)return 0;e.took=1;
  if(!o.ally){B.turnDmg+=dealt;if(e.mark){const h=Math.min(dealt,R.maxhp-R.hp);R.hp+=h;if(h)fxAt('me','+'+h,'g','spark');}}lose(e,dealt);
  if(o.fire){const half=Math.floor(dealt/2);if(half>0)for(const dir of[-1,1])for(let j=ei+dir;j>=0&&j<B.enemies.length;j+=dir){const x=B.enemies[j];if(!x.dead){hitRaw(x,half,false,{splash:1});break;}}}
  return dealt;}
// 你的一次攻击：士气、紫光（先加层，再多打 层数×层数）、破绽、虚弱都算完，再落到敌人身上；连环马先平摊
function hitEnemy(e,n,pierce,o){o=o||{};if(e.dead)return 0;let d=Math.floor(Math.max(0,n+B.str+B.tstr)*boon());if(o.purple){e.purple+=o.purple;d+=e.purple*e.purple;}if(e.vuln>0)d=Math.floor(d*1.5);if(B.weak>0)d=Math.floor(d*.75);
  if(TR(e).share){const g=alive().filter(x=>x.id===e.id);if(g.length>1){const each=Math.floor(d/g.length);let t=0;for(const x of g)t+=hitRaw(x,each,pierce,o);return t;}}
  {const th=TR(e).thorn;if(th&&!o.splash&&!o.ally){const ab=Math.min(B.block,th),l=th-ab;B.block-=ab;if(l>0){R.hp-=l;fxAt('me','反击 -'+l,'r','hurt');}else fxAt('me','反击挡住','g','shield');}}
  return hitRaw(e,d,pierce,o);}
// 一条效果的「若…」条件现在成不成立。pre：这张牌还在手里（只用于显示）
function condMet(f,c,ctx,pre){const k=f.cond;if(!k)return true;if(k==='played')return B.played.has(f.who);
  if(k==='combo')return B.count>0;if(k==='low')return R.hp<R.maxhp/2;if(k==='eatk')return anyOr(ctx,intentAtk);if(k==='ebuff')return anyOr(ctx,e=>intentK(e,'buff'));if(k==='eblk')return anyOr(ctx,e=>intentK(e,'blk'));if(k==='ko')return anyOr(ctx,e=>e.stun>0);
  if(k==='full')return (c.kept||0)>=3;if(k==='re')return (c.re||0)>=2;if(k==='drunk')return B.drunk>=3;if(k==='alone')return B.hand.length<=(pre?1:0);return true;}
// 手牌上的实时预览：现在打出去每下多少点（按最吃亏的敌人算，护甲另算），以及有没有条件已经成立（hot，金边）。只读，不改任何状态
function cardNow(c){const d=def(c),en=alive(),ctx={card:c},x=d.cost==='X'?B.energy:1;let hot=false,chg=false,nodm=false,vb=B.block,vv=false,vw=B.weak>0;const parts=[],pv=POST[c.id]==='xb'&&!(B.postSeen||{}).xb;if(POST[c.id]==='bx')vb+=3;
  for(const f of fxOf(c)){if(f.t==='choose'||passive(f))continue;if(f.cond){if(!condMet(f,c,ctx,1))continue;if(f.t!=='execute')hot=true;}
    if(f.t==='execute'){if(en.some(e=>e.hp<=f.n))hot=true;continue;}if(f.t==='block')vb+=Math.floor(f.n*tigerMul());if(f.t==='apply'&&f.s==='vuln')vv=true;if(f.t==='cleanse')vw=false;if(f.t!=='dmg')continue;const kept=c.kept||0;
    let base=f.blockVal?vb:f.n*(f.perEnergy?x:1);if(f.grow)base+=c.grow||0;if(f.store)base+=f.store*kept;if(f.drunk)base+=f.drunk*B.drunk;if(f.wealth)base+=f.wealth*Math.min(6,Math.floor(R.gold/50));if(f.accum)base+=f.accum*(B.turnDmg||0);for(const it of B.field)for(const g of it.fx)if(g.t==='aura'&&g.k==='plus')base+=g.n;if(f.split)base=Math.floor(base/Math.max(1,en.length));
    if(f.lowHp&&R.hp<R.maxhp/2){base=f.lowHp;hot=true;}if(f.vanguard&&B.count===0){base+=f.vanguard;hot=true;}if(f.combo){base+=f.combo*B.count;if(B.count>0)hot=true;}if(f.perHand)base+=f.perHand*Math.max(0,B.hand.length-(B.hand.includes(c)?1:0));
    if(f.sameFac){const k=[...B.played].filter(id=>CARDS[id].fac===d.fac).length;base+=f.sameFac*k;if(k)hot=true;}
    if(!f.blockVal&&POST[c.id]==='bt'&&B.btn){base+=3*B.btn;hot=true;}if(!f.blockVal&&POST[c.id]==='xb'&&others(c,'xb')){base+=2*others(c,'xb');hot=true;}if(B.tig)hot=true;if((f.store||f.storeTimes)&&kept>=3)hot=true;if((f.drunk||f.drunkTimes)&&B.drunk>0)hot=true;
    let best=0,low=1e9,rep=1;for(const t of en){let v=base+(f.judo?Math.min(30,nextHit(t)):0);if(f.poisonX)v+=f.poisonX*t.poison;if(f.half&&t.hp<t.maxhp/2){v+=f.half;hot=true;}if(f.x2IfAtk&&intentAtk(t)){v*=2;hot=true;}if(f.stunMul&&t.stun){v*=f.stunMul;hot=true;}v=Math.floor(v*tigerMul());
      v=Math.floor(Math.max(0,v+B.str+B.tstr)*boon());if(t.vuln>0||vv||(pv&&(en.length===1||!(f.aoe||f.random))))v=Math.floor(v*1.5);if(vw)v=Math.floor(v*.75);if(f.repeatIfVuln&&(t.vuln>0||vv)){hot=true;rep=2;}if(v>best)best=v;if(v<low)low=v;}
    if(f.dice||!en.length){nodm=true;continue;}const t0=f.times||1,tms=(t0+(f.storeTimes?f.storeTimes*kept:0)+(f.drunkTimes?Math.floor(B.drunk/f.drunkTimes):0))*rep;
    if(best!==f.n||low!==f.n||tms!==t0||f.store||f.storeTimes)chg=true;parts.push({lo:low,hi:best,tms,was:f.n*t0});}
  let dm=null;if(chg&&!nodm&&parts.length){const one=parts.length===1,p=parts[0],lo=one?p.lo:parts.reduce((a,p)=>a+p.lo*p.tms,0),hi=one?p.hi:parts.reduce((a,p)=>a+p.hi*p.tms,0),tms=one?p.tms:1,was=parts.reduce((a,p)=>a+p.was,0);
    dm={lo,hi,tms,sum:!one,txt:(lo===hi?hi:lo+'~'+hi)+(tms>1?'×'+tms:''),cls:hi*tms>was?'up':hi*tms<was?'dn':''};}
  return {hot,dm};}
// 执行一条效果。ctx：card 这张牌，target 选中的敌人，x 耗尽的义气（X 费牌），auto 驻场触发（没有目标时随机打）
function execFx(f,ctx){const c=ctx.card,cd=def(c);B.hk=FX?FX.hitKind(c.id):null;
  if(!condMet(f,c,ctx))return;
  const T=()=>ctx.target&&!ctx.target.dead?ctx.target:(ctx.auto?pick(alive()):alive()[0]),n=f.n*(f.perEnergy?ctx.x:1);
  if(f.t==='dmg'){let base=f.blockVal?B.block:n;if(f.grow)base+=c.grow||0;if(f.store)base+=f.store*(c.kept||0);if(f.drunk)base+=f.drunk*B.drunk;if(f.wealth)base+=f.wealth*Math.min(6,Math.floor(R.gold/50));let diceR=0;if(f.dice){const r=1+rnd(f.dice);diceR=r;base*=r;fxAt('me','掷出 '+r+' 点','g','spark');}if(f.accum)base+=f.accum*(B.turnDmg||0);for(const it of B.field)for(const g of it.fx)if(g.t==='aura'&&g.k==='plus')base+=g.n;if(f.lowHp&&R.hp<R.maxhp/2)base=f.lowHp;if(f.vanguard&&B.count===0)base+=f.vanguard;if(f.combo)base+=f.combo*B.count;if(f.perHand)base+=f.perHand*B.hand.length;
    if(f.sameFac)base+=f.sameFac*[...B.played].filter(id=>CARDS[id].fac===cd.fac).length;const pm=ctx.auto?1:tigerMul();if(!ctx.auto&&!f.blockVal&&POST[c.id]==='bt')base+=3*(B.btn||0);if(!ctx.auto&&!f.blockVal&&POST[c.id]==='xb')base+=2*others(c,'xb');let total=0,killed=0;const at=attrs(f,c),fixed=f.random||f.aoe||f.split?null:T();
    const one=(t,bv)=>{if(!t||t.dead)return;const o=Object.assign({},at);let mp=0;if(f.mix){const r=rnd(4);if(r===0)o.water=1;else if(r===1)o.fire=1;else if(r===2)o.purple=Math.max(o.purple,1);else mp=f.mix;}
      if(o.water){let any=0;for(const x of alive()){if(x.immune>0)continue;if(x.block>0||x.str>0)any=1;x.block=0;if(x.str>0)x.str=0;}if(any)fxAt(B.enemies.indexOf(t),'净水','g','debuff');elemFx(t,'water');}if(o.fire)elemFx(t,'fire');if(o.purple)elemFx(t,'purple');
      let v=(bv==null?base:bv)+(f.judo?Math.min(30,nextHit(t)):0);if(f.poisonX)v+=f.poisonX*t.poison;if(f.half&&t.hp<t.maxhp/2)v+=f.half;if(f.x2IfAtk&&intentAtk(t))v*=2;if(f.stunMul&&t.stun)v*=f.stunMul;v=Math.floor(v*pm);const was=t.dead;total+=hitEnemy(t,v,f.pierce,o);if(f.repeatIfVuln&&t.vuln>0)total+=hitEnemy(t,v,f.pierce,o);
      if(!t.dead&&!(t.immune>0)){if(f.addWeak)t.weak+=f.addWeak;if(f.addVuln)t.vuln+=f.addVuln;if(mp){t.poison+=mp;fxAt(B.enemies.indexOf(t),'蒙汗药 +'+mp,'g','poison');koCheck(t);}}
      if(t.dead&&!was){killed++;if(f.killGold){R.gold+=f.killGold;fxAt('me','+'+f.killGold+' 文','g','spark');sfx('gold');}}};
    const tms=(f.times||1)+(f.storeTimes?f.storeTimes*(c.kept||0):0)+(f.drunkTimes?Math.floor(B.drunk/f.drunkTimes):0);const gap=FX&&FX.sig(c.id)&&FX.sig(c.id).own?230:tms<=3?110:tms<=5?90:70;for(let k=0;k<tms;k++){B.heavy=tms>=3&&k===tms-1?1:0;if(f.split){const en=alive(),each=Math.floor(base/Math.max(1,en.length));en.forEach(t=>one(t,each));}else if(f.random)one(pick(alive()));else if(f.aoe)alive().forEach(t=>one(t));else one(fixed&&!fixed.dead?fixed:(ctx.auto?null:alive()[0]));B.clock=(B.clock||0)+gap;}B.heavy=0;
    if(f.lifesteal&&total>0){R.hp=Math.min(R.maxhp,R.hp+total);fxAt('me','+'+total,'g','spark');}if(f.grow)c.grow=(c.grow||0)+f.grow;if(f.killBack&&killed)ctx.back=1;if(f.diceDisc&&diceR>1)tossCards(Math.floor(diceR/2),ctx);sfx('hit');}
  else if(f.t==='apply'){const ts=f.aoe?alive():[T()];for(const t of ts)if(t&&!t.dead){if(t.immune>0){fxAt(B.enemies.indexOf(t),'免疫','g','guard');continue;}t[f.s]+=n;fxAt(B.enemies.indexOf(t),SNAME[f.s]+' +'+n,'g',f.s==='poison'?'poison':'debuff');if(f.s==='poison')koCheck(t);}}
  else if(f.t==='block'){const nb=ctx.auto||f.raw?n:Math.floor(n*tigerMul());B.block+=nb;fxAt('me','+'+nb+' 护甲','g','shield');sfx('blk');}
  else if(f.t==='draw')drawCards(f.n);
  else if(f.t==='energy'){B.energy+=f.n;fxAt('me','+'+f.n+' 义气','g','spark');}
  else if(f.t==='nextEnergy')B.nextEnergy+=f.n;
  else if(f.t==='overload'){B.nextEnergy-=f.n;fxAt('me','下回合义气 -'+f.n,'r');}
  else if(f.t==='sac'||f.t==='selfdmg')sacrifice(f.n);
  else if(f.t==='butcher'){const v=butN(f);if(!v)fxAt('me','无人可斩','g');else{for(const t of alive().filter(e=>!e.d.boss&&e.hp<=v)){const ti=B.enemies.indexOf(t);if(shielded(t,'other')){fxAt(ti,'斩不动','r');continue;}die(t);fxAt(ti,'斩！','','slash');}sacrifice(f.half?Math.ceil(v/2):v);}}
  else if(f.t==='iron'){B.iron+=f.n;fxAt('me','铁甲 +'+f.n,'g','shield');elemFx('me','iron');sfx('blk');}
  else if(f.t==='silk'){B.silk+=f.n;fxAt('me','金缕衣 +'+f.n,'g','shield');elemFx('me','silk');sfx('blk');}
  else if(f.t==='healSac'){const h=Math.min(B.sac,R.maxhp-R.hp);R.hp+=h;B.sac=0;fxAt('me',h?'+'+h:'没有牺牲过','g','spark');}
  else if(f.t==='recall'){const l=shuffle([...new Set(B.tossed)].filter(d=>B.disc.includes(d))).slice(0,Math.min(f.n,Math.max(0,10-B.hand.length)));for(const d of l){B.disc.splice(B.disc.indexOf(d),1);B.hand.push(d);}fxAt('me',l.length?'拿回手里：'+l.map(d=>def(d).name).join('、'):'没有被弃的牌','g','spark');}
  else if(f.t==='replay'){const skip={replay:1,tutor:1,discover:1,rehand:1,follow:1,exhaust:1,nodisc:1,retain:1};for(const d of B.tossed.slice()){if(!alive().length)break;showCard(d,'重演','#8fe6a0');fxAt('me','重演 '+def(d).name,'g','spark');B.clock=(B.clock||0)+260;for(const g of activeFx(d,0))if(!passive(g)&&!skip[g.t]&&alive().length)execFx(g,{card:d,auto:true,x:def(d).cost==='X'?1:0});{const all=activeFx(d,0),tr=all.filter(g=>g.trig),tp=all.filter(g=>g.trap),dl=all.filter(g=>g.delay);const pile=[B.disc,B.draw,B.hand].find(z=>z.includes(d));if(tr.length||tp.length||dl.length){const q=pile?d:{id:d.id,up:d.up,temp:1};if(pile)pile.splice(pile.indexOf(d),1);if(tr.length){B.field.push({c:q,fx:tr,pop:1,trg:'驻场'});fxAt('me',def(d).name+' 驻场','g','spark');}else if(tp.length){if(B.traps.length>=3){const o=B.traps.shift();if(!o.c.temp)B.disc.push(o.c);}B.traps.push({c:q,fx:tp,kind:tp[0].trap,pop:1,trg:'埋伏'});fxAt('me',def(d).name+' 埋伏','g','spark');}else{B.field.push({c:q,fx:[],dfx:dl,left:dl[0].delay,pop:1,trg:'延时'});fxAt('me',def(d).name+' 上场','g','spark');}}}B.clock=(B.clock||0)+520;}if(!B.tossed.length)fxAt('me','还没有被弃的牌','g');}
  else if(f.t==='trapCut'){B.trapCut+=f.n;fxAt('me','埋伏牌少花 '+f.n,'g','spark');}
  else if(f.t==='maCut'){let k=0;for(const h of B.hand)if(def(h).fac==='ma'){h.hcut=(h.hcut||0)+f.n;k++;}fxAt('me',k?k+' 张马军少花 '+f.n:'手里没有马军','g','spark');}
  else if(f.t==='freeMa'){B.freeMa=1;fxAt('me','下一张马军免费','g','spark');}
  else if(f.t==='callBond'){const got=[];for(const id of shuffle(cd.bond.filter(b=>b<=108&&CARDS[b]))){if(got.length>=f.n||B.hand.length>=10)break;const h={id,temp:1};if(f.free)h.zero=1;B.hand.push(h);got.push(def(h).name);}fxAt('me',got.length?'请来 '+got.join('、'):'手牌满了','g','spark');}
  else if(f.t==='bondPurple'){for(const b of cd.bond)B.bp[b]=Math.max(B.bp[b]||0,f.n);fxAt('me','结义兄弟带紫光','g','spark');}
  else if(f.t==='drunkToStr'){const k=B.drunk*f.n;B.str+=k;B.tstr-=B.drunk;B.drunk=0;fxAt('me',k?'醉意化作士气 +'+k:'没有醉意','g','spark');}
  else if(f.t==='hold'){B.hold=1;fxAt('me','留客：本该消失的牌多留一回合','g','spark');}
  else if(f.t==='mulligan'){const l=B.hand.filter(h=>!h.wine&&!h.nuwa&&!h.temp);for(const h of l){B.hand.splice(B.hand.indexOf(h),1);h.eph=0;h.zero=0;B.draw.push(h);}B.draw=shuffle(B.draw);drawCards(l.length);fxAt('me','换牌 '+l.length+' 张','g','spark');}
  else if(f.t==='energyWine'){const k=B.energy;B.energy=0;if(k)execFx({t:'wine',n:k},ctx);}
  else if(f.t==='nuwa'){const k=10*(R.slot+1);R.hp-=k;fxAt('me','补天 -'+k,'r','hurt');B.draw=shuffle(B.disc);B.disc=[];if(fxOn()){FX.banner('炼石补天',innerWidth/2,innerHeight*.4,{col:'#c9f2ff',size:Math.min(110,innerWidth*.11),ms:1100});FX.fall('rain',60,900);FX.snd('chime');}}
  else if(f.t==='gold'){const g=f.n*(f.perPlayed?B.count:1);if(g){R.gold+=g;fxAt('me','+'+g+' 文','g','spark');sfx('gold');}}
  else if(f.t==='heal'){const h=Math.min(f.n,R.maxhp-R.hp);R.hp+=h;if(h)fxAt('me','+'+h,'g','spark');}
  else if(f.t==='pstr'){B.str+=f.n;fxAt('me','士气 +'+f.n,'g','spark');}
  else if(f.t==='nextDraw')B.nextDraw+=f.n;
  else if(f.t==='dblBlock'){B.block*=2;fxAt('me','护甲翻倍','g','shield');sfx('blk');}
  else if(f.t==='cleanse'){if(B.vuln||B.weak)fxAt('me','解除','g','spark');B.vuln=0;B.weak=0;}
  else if(f.t==='recruit'){for(let k=0;k<f.n;k++)if(B.hand.length<10)B.hand.push({id:109,temp:1});}
  else if(f.t==='clone'){if(!c.noclone){let k=0;for(let i=0;i<f.n&&B.hand.length<10;i++){B.hand.push({id:c.id,up:c.up,temp:1,zero:1,noclone:1});k++;}fxAt('me',k?'分身 '+k+' 张':'手牌满了','g','spark');}}
  else if(f.t==='copy'){if(B.last&&B.hand.length<10){B.hand.push({id:B.last.id,up:B.last.up,temp:1,zero:f.free?1:0});fxAt('me','复制 '+def(B.last).name,'g','spark');}}
  else if(f.t==='discard')tossCards(f.n,ctx,f.discDmg);
  else if(f.t==='wine'){const w=f.n*(f.perPlayed?B.count:1);let got=0;for(let k=0;k<w;k++)if(B.hand.length<10){B.hand.push({id:114,temp:1,wine:1});got++;}if(got)fxAt('me','上酒 '+got+' 碗','g','spark');}
  else if(f.t==='drink'){B.drunk++;B.tstr++;fxAt('me','醉意 '+B.drunk,'g','spark');fire('drink');}
  else if(f.t==='bank'){B.bank=1;fxAt('me','养精蓄锐','g','spark');}
  else if(f.t==='drawTo')drawCards(Math.max(0,f.n-B.hand.length));
  else if(f.t==='ward'){if(!B.wardUsed){B.ward=1;fxAt('me','丹书铁券','g','shield');}}
  else if(f.t==='firstCut')B.firstCut=Math.max(B.firstCut,f.n);
  else if(f.t==='spring'){for(const tr of B.traps)for(const g of tr.fx)if(alive().length)execFx(g,{card:tr.c,target:T(),auto:true,x:0});if(B.traps.length)fxAt('me','收网','g','spark');}
  else if(f.t==='turncoat'&&f.aoe){alive().forEach(t=>{if(t.immune>0){fxAt(B.enemies.indexOf(t),'免疫','g','guard');return;}t.turncoat=1;fxAt(B.enemies.indexOf(t),'反间','g','debuff');});}
  else if(f.t==='forge'){const l=shuffle(B.hand.filter(h=>!h.up&&!def(h).unplayable)).slice(0,f.n);for(const h of l)h.up=1;if(l.length)fxAt('me','强化 '+l.map(h=>def(h).name).join('、'),'g','spark');}
  else if(TARGETED[f.t]){const slay=(t,ti)=>{die(t);fxAt(ti,'斩！','','slash');if(fxOn()){const r=foeRc(t),at=B.clock||0;if(r)setTimeout(()=>{FX.banner('斩',r.cx,r.cy,{col:'#ff3b2e',size:Math.min(170,r.h*.8),ms:900});FX.line(r.x-30,r.y+r.h*.15,r.x+r.w+30,r.y+r.h*.85,'#ff3b2e',12,380);FX.burst('red',r.cx,r.cy,30);FX.shake(10,260);FX.snd('ring');setTimeout(()=>FX.snd('boom'),90);},at);}if(f.killSac)sacrifice(f.killSac);};
   for(let t of(f.aoe?alive():[T()]))if(t){if(ctx.auto&&!f.aoe&&f.t==='execute')t=alive().find(x=>x.hp<=f.n&&!shielded(x,'other'))||t;const ti=B.enemies.indexOf(t);if(t.immune>0&&IMMNO[f.t]){fxAt(ti,'免疫','g','guard');continue;}
    if(f.t==='cutPct'){const sh=shielded(t,'other'),d=Math.floor(t.hp*f.n/100);if(sh)fxAt(ti,sh,'g','guard');else if(d>0){fxAt(ti,'-'+d,'','slash');lose(t,d);}}
    else if(f.t==='unsilk'){const k=Math.min(t.silk,f.n);t.silk-=k;fxAt(ti,k?'金缕衣 -'+k:'没有金缕衣','g','debuff');}
    else if(f.t==='mark'){t.mark=1;fxAt(ti,'血印','g','debuff');}
    else if(f.t==='pacify'){t.pacify=1;fxAt(ti,'化攻为守','g','debuff');}
    else if(f.t==='execPct'){const thr=t.maxhp*(t.d.boss?(f.boss||0):f.n)/100;if(t.hp<=thr&&!shielded(t,'other'))slay(t,ti);else fxAt(ti,'斩不动','r');}else
    if(f.t==='detonate'){if(t.poison>0&&!shielded(t,'other')){const d=t.poison*f.n;fxAt(ti,'-'+d,'g','poison');lose(t,d);}}
    else if(f.t==='strip'){if(t.block>0)fxAt(ti,'破甲','g','debuff');t.block=0;}
    else if(f.t==='stun'){t.stun=1;fxAt(ti,'眩晕','g','debuff');}
    else if(f.t==='sap'){t.str-=f.n;fxAt(ti,'泄劲 -'+f.n,'g','debuff');}
    else if(f.t==='execute'){if(t.hp<=f.n&&!shielded(t,'other'))slay(t,ti);}
    else if(f.t==='steal'){if(t.block>0){B.block+=t.block;fxAt('me','偷来 '+t.block+' 护甲','g','shield');t.block=0;}else if(t.str>0){B.str+=t.str;fxAt('me','偷来士气 +'+t.str,'g','spark');t.str=0;}else{R.gold+=12;fxAt('me','+12 文','g','spark');sfx('gold');}}
    else if(f.t==='turncoat'){t.turncoat=1;fxAt(ti,'反间','g','debuff');}
    else if(f.t==='unbuff'){if(t.str>0){t.str=0;fxAt(ti,'蓄力清空','g','debuff');}}
    else if(f.t==='release'){if(!t.d.boss&&t.hp<t.maxhp/2){t.freed=1;die(t);fxAt(ti,'放它走了','g','debuff');drawCards(f.n);B.str+=1;fxAt('me','士气 +1','g','spark');}else fxAt(ti,'不肯走','r');}}}
}
// 出牌动画：打人的牌飞向目标（群体飞向战场中央），不打人的牌飞向自己
function flyCard(i,target,self,toField){const el=app.querySelector(`.hand .card[data-i="${i}"]`);if(!el||window.__fast)return Promise.resolve();
  const host=toField?(app.querySelector('.field')||app.querySelector('[data-me]')):self?app.querySelector('[data-me]'):target?app.querySelector(`[data-foe="${B.enemies.indexOf(target)}"] .pic`):app.querySelector('.foes');if(!host)return Promise.resolve();
  const r=el.getBoundingClientRect(),t=host.getBoundingClientRect(),gh=el.cloneNode(true);gh.classList.remove('sel','no');
  Object.assign(gh.style,{position:'fixed',left:r.left+'px',top:r.top+'px',margin:'0',zIndex:50,pointerEvents:'none',transition:'transform .27s cubic-bezier(.3,.7,.3,1),opacity .27s',animation:'none'});
  document.body.appendChild(gh);el.style.visibility='hidden';const pv=app.querySelector('.preview');if(pv)pv.remove();
  const dx=t.left+t.width/2-(r.left+r.width/2),dy=t.top+t.height/2-(r.top+r.height/2);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{gh.style.transform=`translate(${dx}px,${dy}px) scale(${self?.25:.5}) rotate(${self?0:dx>0?9:-9}deg)`;gh.style.opacity='.1';}));
  return new Promise(res=>setTimeout(()=>{gh.remove();res();},290));}
function discover(pool){const ok=h=>pool==='任意'||(pool==='天罡'?h.id<=36:pool==='地煞'?h.id>36:FAC[h.fac]===pool),three=shuffle(HEROES.filter(ok)).slice(0,3);
  const take=id=>{if(B&&B.hand.length<10)B.hand.push({id,temp:1});};if(window.__fast||!three.length){if(three.length)take(three[0].id);return Promise.resolve();}
  return new Promise(res=>{modal.innerHTML=`<h3>挑一位好汉加入手牌（临时牌，用完就消失）</h3><div class="grid">${three.map(h=>cardHTML({id:h.id})).join('')}</div>`;modal.classList.remove('hide');
    modal.onclick=e=>{const el=e.target.closest('.card');if(!el)return;modal.classList.add('hide');take(+el.dataset.id);sfx('win');res();};});}
function openChoice(i,ch){const c=B.hand[i];modal.innerHTML=`<h3>${def(c).name} · 抉择</h3><div class="choice">${ch.txt.map((t,k)=>`<button class="btn big" data-opt="${k}">${t}${ch.opts[k][0].t==='butcher'?'<br>现在：'+(butN(ch.opts[k][0])?'生命 '+butN(ch.opts[k][0])+'，牺牲 '+(ch.opts[k][0].half?Math.ceil(butN(ch.opts[k][0])/2):butN(ch.opts[k][0])):'无人可斩'):''}</button>`).join('')}</div><button class="btn" data-act="close">再想想</button>`;modal.classList.remove('hide');
  modal.onclick=e=>{if(e.target.closest('[data-act=close]')){modal.classList.add('hide');return;}const b=e.target.closest('[data-opt]');if(!b)return;modal.classList.add('hide');B.opt=+b.dataset.opt;
    if(needsTargetFx(activeFx(c,B.opt))){B.sel=i;render();}else play(i,null,B.opt);};}
async function play(i,target,opt,free){const c=B.hand[i];if(!c)return;const cd=def(c),cost=free?0:costOf(c),counts=!c.wine&&!c.nuwa,lim=cardLimit();if((B.busy&&!free)||B.over||cd.unplayable||cost>B.energy||(lim&&counts&&!free&&B.cards>=lim))return;B.busy=true;sfx('card');
  const all=activeFx(c,opt),fxs=all.filter(f=>!passive(f)),trigs=all.filter(f=>f.trig),traps=all.filter(f=>f.trap),delays=all.filter(f=>f.delay),tg=fxs.some(aimed)?(target&&!target.dead?target:alive()[0]):null;
  {const sig=fxOn()&&FX.sig(c.id),hits=fxs.filter(f=>f.t==='dmg'),wide=fxs.some(f=>(f.aoe||f.random||f.split)&&(f.t==='dmg'||f.t==='apply')),el=app.querySelector(`.hand .card[data-i="${i}"]`);let shown=false;
    if(sig&&sig.fx){const ts=(wide?alive():tg?[tg]:[]).map(foeRc).filter(Boolean),pv=app.querySelector('.preview');if(el)el.style.visibility='hidden';if(pv)pv.remove();
      shown=await FX.cast(c.id,{src:artSrc(c.id),nick:cd.nick,name:cd.name,ts,me:meRc(),foes:rc(app.querySelector('.foes')),kept:c.kept||0,drunk:B.drunk,re:c.re||0,x:cd.cost==='X'?B.energy:0,low:R.hp<R.maxhp/2});}
    if(!shown)await flyCard(i,tg,!fxs.some(f=>f.t==='dmg'||f.t==='apply'||TARGETED[f.t]),all.some(passive)&&!hits.length);
    if(fxOn()&&c.wine){const m=meRc();FX.glyphs('酒',m.cx,m.y,5,{col:'#ffd98a',s0:22,s1:38,rx:70});FX.burst('gold',m.cx,m.cy,10);FX.snd('splash');}}
  if(!B||B.over)return;B.clock=0;
  const x=B.energy;B.energy-=cost;B.hand.splice(B.hand.indexOf(c),1);c.hcut=0;c.zero=0;if(counts)B.cards++;if(!free&&cd.fac==='ma'&&B.freeMa)B.freeMa=0;B.sel=null;B.opt=null;B.cur=c;B.cmd=0;const ctx={card:c,target:tg,x:cd.cost==='X'?x:0};postBefore(c,tg);
  for(const f of fxs){if(f.t==='discover'){render();await discover(f.pool);if(!B)return;}else if(f.t==='tutor'){render();await tutor(f.pool,c);if(!B)return;}else execFx(f,ctx);}
  if(fxs.some(f=>f.t==='dmg'))B.jab={id:c.id};B.played.add(c.id);B.count++;postAfter(c);if(counts)B.last=c;c.kept=0;
  if(!counts){}else if(fxs.some(f=>f.t==='rehand')){c.re=(c.re||0)+1;c.eph=1;B.hand.push(c);}
  else if(ctx.back&&alive().length){c.eph=1;c.zero=1;B.hand.push(c);fxAt('me',cd.name+'杀红了眼：0 费回手','g','spark');}
  else if(trigs.length)B.field.push({c,fx:trigs,pop:1,trg:'驻场'});
  else if(traps.length){if(B.traps.length>=3){const o=B.traps.shift();if(!o.c.temp)B.disc.push(o.c);}B.traps.push({c,fx:traps,kind:traps[0].trap,pop:1,trg:'埋伏'});}
  else if(delays.length)B.field.push({c,fx:[],dfx:delays,left:delays[0].delay,pop:1,trg:'延时'});
  else if(!fxs.some(f=>f.t==='exhaust')&&!c.temp)B.disc.push(c);
  fire('play',{src:c});fire('fac',{src:c,fac:cd.fac});
  if(!free&&fxs.some(f=>f.t==='follow'))for(const b of cd.bond){const j=B.hand.findIndex(h=>h.id===b);if(j>=0&&alive().length&&!B.over){B.clock=0;render();if(fxOn()){FX.banner('结义！',innerWidth/2,innerHeight*.42,{col:'#ffe27a',size:Math.min(90,innerWidth*.09),ms:650});FX.snd('gong');const m=meRc();FX.burst('gold',m.cx,m.cy,16);}await sleep(380);await play(j,tg,null,true);if(!B)return;}}
  B.busy=false;render();B.clock=0;checkEnd();}
// 点将：从自己的牌堆里亮出三张符合条件的（不够三张就从弃牌堆补），挑一张到手牌
function tutor(pool,card){const ok=h=>{const d=def(h);if(d.unplayable||d.id>113)return false;return pool==='任意'||(pool==='结义'?def(card).bond.includes(h.id):pool==='天罡'?h.id<=36:pool==='地煞'?h.id>36&&h.id<=108:FAC[d.fac]===pool);};
  const three=shuffle(B.draw.filter(ok)).slice(0,3);if(three.length<3)three.push(...shuffle(B.disc.filter(ok)).slice(0,3-three.length));if(!three.length){drawCards(1);return Promise.resolve();}
  const take=h=>{const pile=B.draw.includes(h)?B.draw:B.disc;pile.splice(pile.indexOf(h),1);if(B.hand.length<10)B.hand.push(h);else B.disc.push(h);};if(window.__fast){take(three[0]);return Promise.resolve();}
  return new Promise(res=>{modal.innerHTML=`<h3>点将：请哪一位到手牌？</h3><div class="grid">${three.map((h,k)=>cardHTML(h,{i:k})).join('')}</div>`;modal.classList.remove('hide');
    modal.onclick=e=>{const el=e.target.closest('.card');if(!el)return;modal.classList.add('hide');take(three[+el.dataset.i]);sfx('win');res();};});}
function checkEnd(){if(B.over)return true;if(R.hp<=0){B.over=true;R.hp=0;later(showLose,900);return true;}if(!alive().length){B.over=true;const boss=B.enemies.some(e=>e.d.boss);if(fxOn()&&boss){FX.tint('radial-gradient(#5a3a00aa,#000a)',1500);FX.banner('大捷',innerWidth/2,innerHeight*.38,{col:'#ffe27a',size:Math.min(190,innerWidth*.2),ms:1500});FX.fall('rain',110,1100);FX.snd('gong');setTimeout(()=>FX.snd('chime'),300);}later(showReward,boss?1700:900);return true;}return false;}
// 敌人出一招。连动的敌人一回合会进来两次
function enemyAct(e,ei){let hurt=false;
  const strike=(n,times,raw)=>{if(e.turncoat){const oth=alive().filter(x=>x!==e);for(let k=0;k<(times||1)&&!e.dead;k++){let d=raw?n:Math.max(0,n+e.str);if(!raw&&e.weak>0)d=Math.floor(d*.75);const live=oth.filter(x=>!x.dead);if(!live.length||e.d.boss)d=Math.floor(d/2);hitRaw(live.length?pick(live):e,d,false,{ally:1});}sfx('hit');return;}
    for(let k=0;k<(times||1);k++){if(TR(e).water&&(B.block||B.str>0||B.drunk)){B.block=0;if(B.str>0)B.str=0;B.tstr=0;B.drunk=0;fxAt('me','净水：护甲士气清空','r');elemFx('me','water');}
      let d=raw?n:enemyDmg(e,n);if(TR(e).purple){B.purple+=TR(e).purple;d+=B.purple*B.purple;elemFx('me','purple');}if(B.guard){d=Math.ceil(d/2);B.guard=0;fxAt('me','护卫挡下一半','g','shield');}B.hitsNow++;
      if(B.iron>0){d-=B.iron;if(d<=0){fxAt('me','铁甲挡住','g','shield');continue;}}const ab=TR(e).pierce?0:Math.min(B.block,d),lost=d-ab;B.block-=ab;if(lost>0&&B.silk>0){B.silk--;fxAt('me','金缕衣挡住','g','shield');elemFx('me','silk');continue;}
      R.hp-=lost;if(lost>0)hurt=true;fxAt('me',lost?'-'+lost:'挡住',lost?'r':'g',lost?'hurt':'shield');
      if(lost&&TR(e).leech&&!e.dead){const h=Math.min(lost,e.maxhp-e.hp);e.hp+=h;if(h)fxAt(ei,'+'+h,'r','buff');}
      if(R.hp<=0&&B.ward){R.hp=1;B.ward=0;B.wardUsed=1;B.block+=20;fxAt('me','丹书铁券！','g','shield');}}sfx(R.hp>0?'hurt':'lose');fire('hit',{target:e});};
  e.act='pulse';const rg=TR(e).rage;
  if(rg&&!e.raged&&e.hp<rg&&e.hp>5){e.raged=1;const amt=e.hp-5;e.hp=5;fxAt(ei,'拼命！','r','buff');strike(amt,1,true);e.act='lunge';e.turncoat=0;return;}
  const m=move(e),isAtk=m.k==='atk'||(m.k==='debuff'&&m.atk>0);
  if(e.pacify){e.pacify=0;if(isAtk){const v=nextHit(e);e.block+=v;fxAt(ei,'化攻为守 +'+v,'g','guard');sfx('blk');e.mi=(e.mi+1)%e.d.moves.length;return;}}
  if(m.k==='atk'){strike(m.n,m.times);e.act='lunge';}else if(m.k==='blk'){e.block+=m.n;fxAt(ei,'护甲 +'+m.n,'g','guard');sfx('blk');}else if(m.k==='buff'){e.str+=m.n;fxAt(ei,'蓄力 +'+m.n,'r','buff');}
  else if(m.k==='debuff'){if(m.atk){strike(m.atk,1);e.act='lunge';}B[m.s]+=m.n;fxAt('me',SNAME[m.s]+' +'+m.n,'r');}
  if(isAtk&&hurt&&TR(e).rob&&R.gold>0){const k=Math.min(R.gold,TR(e).rob);R.gold-=k;fxAt('me','被劫 '+k+' 文','r');}
  if(isAtk&&hurt&&TR(e).toss&&R.hp>0&&!e.dead){fxAt(ei,'夺牌','r','buff');tossCards(1,{card:null});}
  if(isAtk){e.turncoat=0;const g=TR(e).gift;if(g&&!e.dead&&B.hand.length<10){B.hand.push({id:g,temp:1});fxAt('me','手里多了一张'+CARDS[g].name,'g','spark');}}
  if(!e.dead)e.mi=(e.mi+1)%e.d.moves.length;}
async function endTurn(){if(B.busy||B.over)return;B.busy=true;B.clock=0;B.hk=null;B.sel=null;B.opt=null;fire('end');if(B.bank){B.nextEnergy+=B.energy;B.bank=0;}
  // 没打出的牌留在手里；只有「杀回」来的 0 费牌在回合结束时消失（进弃牌堆），除非焦挺留客
  {const keep=[];for(const c of B.hand){c.re=0;if(c.eph&&!B.hold){c.eph=0;c.zero=0;if(!c.temp)B.disc.push(c);}else keep.push(c);}B.hand=keep;}
  for(const e of B.enemies){e.purple=0;e.mark=0;}render();if(checkEnd())return;
  for(const e of B.enemies){if(e.dead)continue;await sleep(480);if(!B)return;if(e.dead)continue;B.clock=0;B.hk=null;e.block=0;const ei=B.enemies.indexOf(e);
    if(e.poison>0){if(!shielded(e,'other')){fxAt(ei,'-'+e.poison,'g','poison');lose(e,e.poison);}e.poison--;if(e.dead){render();continue;}}
    {const rg=TR(e).regen;if(rg&&e.hp<e.maxhp&&!e.dead){const h=Math.min(rg,e.maxhp-e.hp);e.hp+=h;fxAt(ei,'愈合 +'+h,'r','buff');}const md=TR(e).mend,o=md&&alive().filter(x=>x!==e&&x.hp<x.maxhp).sort((a,b)=>(b.maxhp-b.hp)-(a.maxhp-a.hp))[0];if(o){const h=Math.min(md,o.maxhp-o.hp);o.hp+=h;fxAt(B.enemies.indexOf(o),'疗伤 +'+h,'r','buff');}}
    const na=actsOf(e);
    for(let a=0;a<na&&!e.dead&&R.hp>0;a++){if(a){render();e.act=0;await sleep(430);if(!B)return;B.clock=0;}
      if(!e.stun){const m0=move(e),kind=m0.k==='atk'||(m0.k==='debuff'&&m0.atk)?'atk':m0.k;for(const tr of B.traps.slice())if(tr.kind===kind&&!e.dead){B.traps.splice(B.traps.indexOf(tr),1);B.clock=0;fxAt(ei,'中了埋伏','g','debuff');if(fxOn()){const r=foeRc(e);if(r){FX.show(artSrc(tr.c.id),def(tr.c).name,r.x-10,r.y+r.h*.75,{tag:'埋伏',col:'#7dff8a',ms:900});FX.banner('有埋伏！',r.cx,r.y+r.h*.25,{col:'#9dff8a',size:Math.min(60,r.w*.3),ms:900});FX.burst('jade',r.cx,r.y+r.h*.8,22,1,{dir:-Math.PI/2,spread:.8});[0,70,140].forEach(t=>setTimeout(()=>FX.snd('drum'),t));}}for(const g of tr.fx)execFx(g,{card:tr.c,target:e,auto:true,x:0});if(!tr.c.temp)B.disc.push(tr.c);render();await sleep(380);if(!B)return;}if(e.dead)break;}
      if(e.stun){e.stun=0;e.turncoat=0;e.pacify=0;fxAt(ei,'眩晕中','g','debuff');e.act='pulse';break;}
      enemyAct(e,ei);}
    if(e.immune>0)e.immune--;e.pacify=0;if(e.dead){render();continue;}if(e.vuln>0)e.vuln--;if(e.weak>0)e.weak--;render();e.act=0;if(R.hp<=0)break;}
  await sleep(450);if(B.vuln>0)B.vuln--;if(B.weak>0)B.weak--;if(checkEnd())return;startTurn();}
const ICON=k=>`<img class="ic" src="${LOCAL['icon/'+k]||ART.icon+k+'.jpg'}" onerror="this.style.display='none'">`;
const SLBL={iron:'铁甲',silk:'金缕衣',purple:'紫光',block:'护甲',str:'蓄力（士气）',vuln:'破绽',weak:'虚弱',poison:'蒙汗药'};
const SDESC={iron:'每次被攻击都少掉这么多点伤害，整场都在，不会被打掉（徐宁能破）。',silk:'铁甲和护甲都没挡住时才生效：挡掉这一次伤害后减 1 层；多段攻击每一段都算一次（侯健能破）。',purple:'紫光层数。带紫光的攻击每打一下先加层，再多打「层数×层数」点。回合结束清零。',block:'抵消等量伤害，到自己下次行动时清零。',str:'每次攻击多打这么多点；负数则少打。',vuln:'受到的伤害 +50%，每回合减 1。',weak:'造成的伤害 -25%，每回合减 1。',poison:'每回合行动前先掉这么多生命，然后减 1 层。'};
const chip=(k,n)=>`<span class="st ${k}" data-tip="${SLBL[k]} ${n}。${SDESC[k]}">${ICON(k)}<b>${n}</b></span>`;
const xchip=(t,n,tip)=>`<span class="st x" data-tip="${tip}"><i>${t}</i><b>${n}</b></span>`;
const stHTML=o=>['block','iron','silk','str','vuln','weak','poison','purple'].filter(k=>k==='str'?o[k]:o[k]>0).map(k=>k==='poison'&&o.cap?`<span class="st poison" data-tip="蒙汗药 ${o.poison}。${SDESC.poison}叠到 ${o.cap} 层就被麻翻，跳过一次行动。">${ICON('poison')}<b>${o.poison}/${o.cap}</b></span>`:chip(k,o[k])).join('')
  +(o.turncoat?xchip('间','','中了反间计：它的下一次攻击会打在同伙身上。'):'')+(o.immune>0?xchip('免','','免疫：到它下次行动之后的那个回合结束为止，攻击、蒙汗药、眩晕、反间、泄劲等一概无效。'):'')+(o.mark?xchip('印','','血印：本回合打它的伤害都回复成山寨的生命。'):'')+(o.pacify?xchip('化','','它下次若要攻击，会改成给自己加等量护甲。'):'')+(o.d&&pairSafe(o)?xchip('护','','同伙还硬朗：现在它不受任何伤害。'):'')+(o.d&&(o.tips||o.d.tips)?(o.tips||o.d.tips).map(t=>xchip(t.c,'',t.t)).join(''):'')+(o===B&&B.drunk?xchip('醉',B.drunk,'醉意：本回合喝过的酒。每碗让你本回合每次攻击多打 1 点。'):'')+(o===B&&B.ward?xchip('券','','丹书铁券：受到致命伤害时留住 1 点生命并得 20 护甲。'):'')+(o===B&&B.bank?xchip('蓄','','没花完的义气会留到下回合。'):'');
function intentHTML(e){if(e.stun)return '<b class="buf" data-tip="眩晕中：这回合它什么也做不了。">晕</b>';const rg=TR(e).rage;if(rg&&!e.raged&&e.hp<rg&&e.hp>5)return `<b data-tip="${e.name}要拼命了：自己只留 5 点生命，打你 ${e.hp-5} 点。">${ICON('atk')}${e.hp-5}</b>`;
  let s='';for(let k=0;k<actsOf(e);k++)s+=intentOne(e,e.d.moves[(e.mi+k)%e.d.moves.length]);return s;}
function intentOne(e,m){const a=(n,t)=>`${ICON('atk')}${enemyDmg(e,n)}${t>1?'×'+t:''}`,note='数字已算上它的蓄力、虚弱和你的破绽；紫光另加；你的铁甲、金缕衣、护甲会先抵掉伤害。';
  if(m.k==='atk')return `<b data-tip="${e.name}准备攻击：打你 ${enemyDmg(e,m.n)} 点${m.times>1?'，连打 '+m.times+' 次':''}。${note}">${a(m.n,m.times)}</b>`;
  if(m.k==='blk')return `<b class="blk" data-tip="${e.name}准备防守：给自己加 ${m.n} 点护甲，这回合不打你。">${ICON('block')}${m.n}</b>`;
  if(m.k==='buff')return `<b class="buf" data-tip="${e.name}准备蓄力：之后它每次攻击多打 ${m.n} 点，这回合不打你。">${ICON('str')}+${m.n}</b>`;
  const eff=m.s==='vuln'?'露出破绽（受到的伤害 +50%）':'虚弱（造成的伤害 -25%）';
  return `<b data-tip="${e.name}准备${m.atk?'攻击：打你 '+enemyDmg(e,m.atk)+' 点，并':''}让你${eff} ${m.n} 回合。">${m.atk?a(m.atk,1):''}${ICON(m.s)}</b>`;}
function render(){if(!B)return;hideTip();const sel=B.sel!=null&&B.hand[B.sel],selC=sel?B.hand[B.sel]:null;
  const tip=sel?(needsTarget(selC)?'点一个敌人作为目标':(COARSE?'再点一次这张牌打出':'')):'';
  app.innerHTML=topBar(`<span>第 ${B.turn} 回合</span>`)+`<div class="battle">${tip?`<div class="tip">${tip}</div>`:''}
  <div class="foes" style="--n:${B.enemies.length}">${B.enemies.map((e,i)=>`<div class="foe ${e.dead?'dead':''} ${e.d.boss?'boss':''} ${e.immune>0?'imm':''} ${e.silk>0?'silked':''} ${sel&&!e.dead?'pick':''} ${e.act||''}" data-foe="${i}"><div class="intent">${e.dead?'':intentHTML(e)}</div><div class="pic">${imgTag('enemy',e.id)}</div><div class="nm">${e.name}</div><div class="bar"><i style="width:${e.hp/e.maxhp*100}%"></i><b>${e.hp} / ${e.maxhp}</b></div><div class="sts">${stHTML(e)}</div></div>`).join('')}</div>
  ${COARSE&&sel?`<div class="preview">${cardHTML(selC,{battle:1})}</div>`:''}
  <div class="me"><div class="left"><div class="field">${B.field.map(it=>`<span class="tok ${it.pop?'pop':''}" data-tip="${def(it.c).name}（${it.left?'还有 '+it.left+' 回合发动':'驻场'}）：${it.c.up?def(it.c).descUp:def(it.c).desc}">${imgTag('liangshan',it.c.id)}${it.left?`<b>${it.left}</b>`:''}</span>`).join('')}${B.traps.map(it=>`<span class="tok trap ${it.pop?'pop':''}" data-tip="${def(it.c).name}（埋伏中）：${it.c.up?def(it.c).descUp:def(it.c).desc}">${imgTag('liangshan',it.c.id)}<b>伏</b></span>`).join('')}</div>
   <div class="plate" data-me="1"><div class="emb">${ICON('emblem')}<div class="orb" data-tip="义气：出牌要花的点数，每回合回到 ${baseE()} 点。">${B.energy}</div></div>
    <div class="pinfo"><div class="pname">梁山泊<span>义气 ${B.energy} / ${baseE()}</span></div><div class="bar hpbar ${B.block>0?'blk':''}" data-tip="山寨生命：归零则这一趟到此为止。蓝边表示现在有护甲。"><i style="width:${Math.max(0,R.hp)/R.maxhp*100}%"></i><b>${Math.max(0,R.hp)} / ${R.maxhp}</b></div><div class="sts">${stHTML(B)}${B.tig?`<em class="pbuf" data-tip="本回合打出过 ${B.tig} 位五虎将：之后打出的牌伤害和护甲 +${B.tig*50}%">五虎 +${B.tig*50}%</em>`:''}${B.cmd?'<em class="pbuf" data-tip="中军号令：下一张牌少花 2 点义气">号令 −2</em>':''}${B.guard?'<em class="pbuf" data-tip="护卫中军：山寨受到的下一次攻击伤害减半">护卫</em>':''}${B.freeMa?'<em class="pbuf" data-tip="皇甫端相马：下一张马军不花义气">马军免费</em>':''}${B.hold?'<em class="pbuf" data-tip="焦挺留客：本回合结束时本该消失的牌多留一回合">留客</em>':''}${cardLimit()?`<em class="pbuf bad" data-tip="敌人把你困住了：每回合最多打出 ${cardLimit()} 张牌（酒不算）">出牌 ${B.cards}/${cardLimit()}</em>`:''}${costUp()?`<em class="pbuf bad" data-tip="敌人压阵：你的每张牌多花 ${costUp()} 点义气">费用 +${costUp()}</em>`:''}</div></div></div></div>
  <div class="hand ${B.deal?'deal':''}">${B.hand.map((c,i)=>cardHTML(c,{i,battle:1,style:'--i:'+i,cls:(costOf(c)>B.energy||(cardLimit()&&!c.wine&&!c.nuwa&&B.cards>=cardLimit())?'no ':'')+(B.sel===i?'sel':'')})).join('')}</div>
  <div class="endcol"><div class="lbl" data-tip="牌堆是还没抽到的牌；弃牌是打出过或被弃掉的牌。没打出的牌留在手里（最多 10 张，满了就不抽）。牌堆抽空后会抽到「女娲」：打出它，失去 10×回数 的生命，把弃牌洗回牌堆。">牌堆 ${B.draw.length}　弃牌 ${B.disc.length}</div><button class="btn red big" data-act="end" ${B.busy||B.over?'disabled':''}>收兵</button></div></div></div>`;
  B.deal=false;B.field.forEach(it=>it.pop=0);B.traps.forEach(it=>it.pop=0);let meHurt=false;
  const hitsBy={};
  for(const f of B.fx){const me=f.who==='me',host=me?app.querySelector('[data-me]'):app.querySelector(`[data-foe="${f.who}"]`);if(!host)continue;
    const n=host.querySelectorAll('.float').length,el=document.createElement('div'),at=(f.at||0)/1000;el.className='float '+(f.cls||'')+(f.heavy&&f.anim==='slash'?' heavy':'');el.textContent=f.txt;el.style.top=(me?-34:60)-(n%5)*30+'px';if(f.at&&!me)el.style.marginLeft=[-22,22,-40,40,0][n%5]+'px';el.style.animationDelay=(f.at?at:n*.09)+'s';host.appendChild(el);
    if(!f.anim)continue;if(me){if(f.anim==='hurt'){meHurt=true;host.classList.add('shake');}else host.classList.add('fx-'+f.anim);}
    else{const pic=host.querySelector('.pic'),v=document.createElement('div'),k=pic.querySelectorAll('.vfx').length;v.className='vfx '+f.anim+(f.anim==='slash'&&f.kind?' k-'+f.kind:'');v.style.setProperty('--r',[-38,32,-12,58,12][k%5]+'deg');v.style.animationDelay=(f.at?at:k*.09)+'s';pic.appendChild(v);
      if(f.anim==='slash'){const h=hitsBy[f.who]=hitsBy[f.who]||{host,t:[],sum:0};h.t.push(f.at||0);h.sum+=+(String(f.txt).replace('-',''))||0;if(f.heavy)h.heavy=f.at||0;}}}
  for(const w in hitsBy){const h=hitsBy[w],n=h.t.length;if(n<2||!B.jab){h.host.classList.add('hit');continue;}h.host.style.animation=`hit 110ms ${n}`;
    if(n>=3){const el=document.createElement('div');el.className='float sum';el.textContent='共 '+h.sum;el.style.top='96px';el.style.animationDelay=(h.t[n-1]+160)/1000+'s';h.host.appendChild(el);}
    if(fxOn()){const r=rc(h.host.querySelector('.pic'));if(r)FX.jab(artSrc(B.jab.id),r,h.t);h.t.slice(1).forEach(t=>setTimeout(()=>sfx('hit'),t));if(h.heavy)setTimeout(()=>FX.shake(6,160),h.heavy);}}
  B.jab=null;
  // 驻场 / 埋伏 / 延时牌：放下去和发动的时候把牌亮出来，让人看清是谁干的
  if(fxOn()){let k=0;[...B.field,...B.traps].forEach((it,j)=>{if(!it.trg)return;const el=app.querySelectorAll('.field .tok')[j],r=rc(el),tag=it.trg;it.trg=0;if(!r)return;const put=tag!=='发动';
    setTimeout(()=>{FX.show(artSrc(it.c.id),def(it.c).name,r.cx,r.y,{tag,col:tag==='埋伏'?'#7dff8a':tag==='延时'?'#ff8a3a':'#ffd34d',ms:put?950:700});FX.ring(r.cx,r.cy,'#ffd34d',r.w*2.4,420);if(put)FX.snd('gong');else FX.snd('chime');},k++*150);});}
  else [...B.field,...B.traps].forEach(it=>it.trg=0);
  if(meHurt){const fl=document.createElement('div');fl.className='hurtflash';app.appendChild(fl);}
  B.fx=[];const hd=app.querySelector('.hand'),n=B.hand.length;if(hd&&n){const cw=hd.querySelector('.card').offsetWidth,m=Math.min(6,(hd.clientWidth-n*cw-8)/(2*Math.max(1,n-1)));hd.querySelectorAll('.card').forEach((c,j)=>{c.style.marginLeft=(j?m:0)+'px';c.style.marginRight=(j<n-1?m:0)+'px';});}}
function clickCard(i){if(B.busy||B.over)return;const c=B.hand[i];if(!c)return;
  if(COARSE&&B.sel!==i){B.sel=i;B.opt=null;sfx('ui');render();return;}
  if(def(c).unplayable||costOf(c)>B.energy||(cardLimit()&&!c.wine&&!c.nuwa&&B.cards>=cardLimit())){sfx('blk');return;}
  const ch=fxOf(c).find(f=>f.t==='choose');if(ch&&(B.sel!==i||B.opt==null)){openChoice(i,ch);return;}
  if(needsTargetFx(activeFx(c,B.opt))){if(!COARSE){if(B.sel===i&&!ch){B.sel=null;B.opt=null;}else B.sel=i;render();}}else play(i,null,B.opt);}

// ---- 战后 ----
function showReward(){const st=B.kind==='stage'?ACTS[R.act].stages[B.stage]:null,boss=B.kind==='boss'||(st&&B.stage===ACTS[R.act].stages.length-1),elite=B.kind==='elite',g=boss||st?60+rnd(11):elite?35+rnd(11):15+rnd(11);R.gold+=g;sfx('win');let extra='';
  if(elite){const c=upgradeRandom();if(c)extra+=`${def(c).name}在恶战中得到了操练。`;}
  if(boss&&!ACTS.some(a=>a.slot===R.slot+1)){B=null;showWin();return;}
  if(st){R.maxhp+=10;R.hp=Math.min(R.maxhp,R.hp+30);R.boon=(R.boon||0)+1;if(st.post)extra+=`<span class="outro">${st.post}</span><br>`;if(st.revive&&!R.deck.some(c=>c.id===st.revive)){R.deck.push({id:st.revive});extra+=`<b>${CARDS[st.revive].name}</b>回到了名册里。<br>`;}extra+=`越战越勇：山寨生命上限 +10，回复 30 点生命，众好汉的伤害 +5%（累计 +${5*R.boon}%）。<br>`;}
  if(boss){if(R.will){const be=B.enemies.find(e=>e.d.boss),k=be&&be.killer&&be.killer.src;let src=k&&R.deck.includes(k)&&k.id<=108?k:null;if(!src){const l=R.deck.filter(c=>c.id<=108);src=l.length?pick(l):null;}if(src){src.up=1;src.cut=(src.cut||0)+1;extra+=`${def(src).name}亲手拿下了敌酋，应了晁天王的遗言：得到操练，从此少花 1 点义气。<br>`;}R.will=0;}const h=Math.round(R.maxhp*.3);R.hp=Math.min(R.maxhp,R.hp+h);extra+=`大胜之后杀牛宰马，山寨回复 ${h} 点生命。`;if(ACTS[R.act].outro)extra=`<span class="outro">${ACTS[R.act].outro}</span><br>`+extra;}
  for(const e of B.enemies)if(JOIN[e.id]&&!e.freed&&!owned().has(JOIN[e.id])){R.deck.push({id:JOIN[e.id]});extra+=`<br><b>${CARDS[JOIN[e.id]].name}</b>被打服了，归顺上山。`;}
  const offers=heroOffers(5);B=null;REW={left:Math.min(1,offers.length)};
  app.innerHTML=topBar()+`<div class="panel wide"><h2>得胜</h2><p>缴获 ${g} 文钱。${extra}${offers.length?`<br>有好汉闻名来投，五位里请一位上山：`:'<br>名册上的好汉都已到齐。'}</p><div class="row">${offers.map(h=>cardHTML({id:h.id},{cls:'offer'})).join('')}</div><button class="btn" data-act="skip">${offers.length?'不请了，继续赶路':'继续赶路'}</button></div>`;}
// 山寨失守：不散伙，退回这一回的开头，满血重打。第七、八回里这一回攒下的生命上限和伤害加成退回去；钱和名册不动
function showLose(){sfx('lose');const a=ACTS[R.act],n=a.stages?stageNo():0;B=null;if(n){R.maxhp-=10*n;R.boon=Math.max(0,(R.boon||0)-n);}R.hp=R.maxhp;R.step=0;R.eliteSeen=[];R.steps=genSteps(a);R.falls=(R.falls||0)+1;save();
  app.innerHTML=`<div class="panel"><h2>山寨失守</h2><p>${a.name}，梁山泊的杏黄旗倒了。<br>众好汉且战且退，回到这一回的开头，重整旗鼓。<br>山寨生命回满（${R.maxhp}）。${n?`这一回攒下的生命上限和伤害加成退了回去（现在伤害 +${5*(R.boon||0)}%）。`:''}钱和名册都还在。</p><button class="btn big" data-act="retry">再打这一回</button></div>`;}
function showWin(){sfx('win');clearSave();setBg('cover');const n=R.deck.filter(c=>def(c).fac!=='lou'&&def(c).fac!=='fei').length;
  const end=ACTS[R.act].ending;
  app.innerHTML=`<div class="panel ${end?'story':''}"><h2>${end?'天下为公':'替天行道'}</h2><p>${end?end+'<br><br>':(/征辽/.test(ACTS[R.act].name)?'大辽递了降表，一百单八人一个不少。':'方腊已平。')}聚义厅前，${n} 位好汉把酒言欢，杏黄旗在水泊上空猎猎作响。<br>打了 ${R.fights} 仗，山寨尚余 ${R.hp} 点生命。</p><div class="row">${R.deck.filter(c=>def(c).fac!=='lou'&&def(c).fac!=='fei').slice(0,8).map(c=>cardHTML(c)).join('')}</div><button class="btn big" data-act="title">再聚一回</button></div>`;}

// ---- 聚义厅 / 酒店 / 奇遇 ----
function showRest(){const h=Math.round(R.maxhp*.3);
  app.innerHTML=topBar()+`<div class="panel"><h2>聚义厅</h2><p>弟兄们难得喘口气。只能做一件事：</p><div class="opts">
  <div class="node rest" data-rest="heal"><div class="ic">歇</div><b>大碗喝酒</b><span>回复 ${h} 点生命</span></div>
  <div class="node rest" data-rest="up"><div class="ic">练</div><b>操练</b><span>挑一位好汉，强化他的牌</span></div>
  <div class="node rest" data-rest="rm"><div class="ic">散</div><b>下山</b><span>请一位好汉下山，从名册里去掉一张牌</span></div></div></div>`;}
function doRest(k){if(k==='heal'){R.hp=Math.min(R.maxhp,R.hp+Math.round(R.maxhp*.3));sfx('win');nextStep();}
  else if(k==='up')showDeck('操练哪一位？',c=>!c.up&&!def(c).unplayable,i=>{R.deck[i].up=1;sfx('win');nextStep();});
  else showDeck('请哪一位下山？',null,i=>{R.deck.splice(i,1);sfx('ui');nextStep();});}
let SHOP=null,REW={left:0};
function showShop(fresh){if(fresh!==false||!SHOP)SHOP={heroes:heroOffers(3).map(h=>({id:h.id,price:50+rnd(21)})),up:1,rm:1,bun:1};
  const it=(k,ic,nm,ds,price)=>`<div class="col ${SHOP[k]?'':'sold'}"><div class="node shop" data-shop="${k}" style="width:170px;padding:14px 10px"><div class="ic">${ic}</div><b>${nm}</b><span>${ds}</span></div><div class="price">${price} 文</div></div>`;
  app.innerHTML=topBar()+`<div class="panel"><h2>朱贵酒店</h2><p>「客官打哪儿来？小店有酒有肉，也有消息。」</p><div class="row">${SHOP.heroes.map((h,i)=>`<div class="col ${h.sold?'sold':''}">${cardHTML({id:h.id},{cls:'buy',i})}<div class="price">${h.price} 文</div></div>`).join('')}
  ${it('up','练','操练','强化一张牌',60)}${it('rm','散','下山','去掉任意一张牌',50)}${it('bun','包','肉包子','回复 15 点生命',25)}</div><button class="btn" data-act="leave">结账赶路</button></div>`;}
function pay(n){if(R.gold<n){sfx('blk');return false;}R.gold-=n;sfx('gold');return true;}
function doShop(k){if(!SHOP[k])return;if(k==='bun'){if(pay(25)){R.hp=Math.min(R.maxhp,R.hp+15);SHOP.bun=0;showShop(false);}}
  else if(k==='up'){if(R.gold<60){sfx('blk');return;}showDeck('操练哪一位？',c=>!c.up&&!def(c).unplayable,i=>{pay(60);R.deck[i].up=1;SHOP.up=0;showShop(false);});}
  else if(k==='rm'){if(R.gold<50){sfx('blk');return;}showDeck('请哪一位下山？',null,i=>{pay(50);R.deck.splice(i,1);SHOP.rm=0;showShop(false);});}}
let EV=null;
function showEvent(){const ok=e=>!R.seen.includes(e.id)&&R.slot>=(e.minAct||0);let pool=EVENTS.filter(ok);if(!pool.length)pool=EVENTS.filter(e=>e.id==='jing');EV=pick(pool);R.seen.push(EV.id);
  app.innerHTML=topBar()+`<div class="panel story"><h2>${EV.title}</h2><p>${EV.text}</p><div class="col">${EV.opts.map((o,i)=>`<button class="btn" data-ev="${i}" ${o.cost&&R.gold<o.cost?'disabled':''}>${o.t}</button>`).join('')}</div></div>`;}
function doEvent(i){const o=EV.opts[i],msg=[];if(o.cost){if(R.gold<o.cost)return;R.gold-=o.cost;msg.push(`花去 ${o.cost} 文。`);}sfx('ui');
  if(o.gold){R.gold+=o.gold;msg.push(`得 ${o.gold} 文钱。`);}if(o.maxhp){R.maxhp+=o.maxhp;R.hp+=o.maxhp;msg.push(`生命上限 +${o.maxhp}。`);}
  if(o.hp){const b=R.hp;R.hp=Math.max(1,Math.min(R.maxhp,R.hp+o.hp));msg.push(o.hp>0?`回复 ${R.hp-b} 点生命。`:`山寨失去 ${b-R.hp} 点生命。`);}if(o.heal){R.hp=R.maxhp;msg.push('生命回满。');}
  if(o.curse){for(let k=0;k<o.curse;k++)R.deck.push({id:o.curseId||111});msg.push(`牌组里多了 ${o.curse} 张「${CARDS[o.curseId||111].name}」。`);}
  if(o.upgrade){const ns=[];for(let k=0;k<o.upgrade;k++){const c=upgradeRandom();if(c)ns.push(def(c).name);}msg.push(ns.length?`${ns.join('、')}得到了操练。`:'已经没有可操练的牌了。');}
  if(o.addCard){if(owned().has(o.addCard)){R.gold+=50;msg.push(`${CARDS[o.addCard].name}早已在山上，改得 50 文。`);}else{R.deck.push({id:o.addCard});msg.push(`${CARDS[o.addCard].name}上了梁山。`);}}
  if(o.removeCard){showDeck('请哪一位下山？',null,j=>{R.deck.splice(j,1);nextStep();});return;}
  if(!msg.length){nextStep();return;}
  app.innerHTML=topBar()+`<div class="panel story"><h2>${EV.title}</h2><p>${msg.join('<br>')}</p><button class="btn" data-act="skip">继续赶路</button></div>`;}

// ---- 悬浮说明：带 data-tip 的元素，鼠标移上去立刻显示；手机上点一下显示 ----
const tipEl=$('#tip');let tipT=0;
function showTip(el){tipEl.textContent=el.dataset.tip;tipEl.classList.add('on');const r=el.getBoundingClientRect(),w=tipEl.offsetWidth,h=tipEl.offsetHeight;let x=r.left+r.width/2-w/2,y=r.top-h-9;if(y<4)y=r.bottom+9;tipEl.style.left=Math.max(6,Math.min(innerWidth-w-6,x))+'px';tipEl.style.top=y+'px';}
const hideTip=()=>tipEl.classList.remove('on');
document.addEventListener('mouseover',e=>{if(COARSE)return;const el=e.target.closest&&e.target.closest('[data-tip]');if(el)showTip(el);else hideTip();});
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(COARSE&&el){showTip(el);clearTimeout(tipT);tipT=setTimeout(hideTip,2800);}else hideTip();},true);

// ---- 输入 ----
app.addEventListener('click',e=>{if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(x){}}
  const t=e.target,a=t.closest('[data-act]');
  if(a){const k=a.dataset.act;if(k==='new')newRun();else if(k==='cont'){R=load();R.fork?showFork():showMap();}else if(k==='fork')showFork();else if(k==='deck')showDeck();else if(k==='roster')showRoster();else if(k==='foes')showFoes();else if(k==='retry'){sfx('ui');showMap();}else if(k==='go'){R.intro[R.act]=1;sfx('ui');showMap();}else if(k==='mount')pickDir();else if(k==='unmount')unmount();else if(k==='remount')remount();else if(k==='end')endTurn();else if(k==='skip'||k==='leave'){sfx('ui');nextStep();}else if(k==='title')showTitle();return;}
  const fk=t.closest('[data-fork]');if(fk){pickFork(+fk.dataset.fork);return;}
  const nd=t.closest('[data-node]');if(nd){enterNode(nd.dataset.node);return;}
  const rs=t.closest('[data-rest]');if(rs){doRest(rs.dataset.rest);return;}
  const sh=t.closest('[data-shop]');if(sh){doShop(sh.dataset.shop);return;}
  const ev=t.closest('[data-ev]');if(ev){doEvent(+ev.dataset.ev);return;}
  const cd=t.closest('.card');
  if(cd&&cd.classList.contains('offer')){R.deck.push({id:+cd.dataset.id});sfx('win');cd.classList.remove('offer');cd.classList.add('sold');if(--REW.left<=0)nextStep();else{const el=app.querySelector('#rewLeft');if(el)el.textContent=REW.left;}return;}
  if(cd&&cd.classList.contains('buy')){const h=SHOP.heroes[+cd.dataset.i];if(!h.sold&&pay(h.price)){R.deck.push({id:h.id});h.sold=1;showShop(false);}return;}
  if(B&&cd&&cd.parentElement.classList.contains('hand')){clickCard(+cd.dataset.i);return;}
  const fo=t.closest('[data-foe]');if(B&&fo&&B.sel!=null){const en=B.enemies[+fo.dataset.foe];if(!en.dead)play(B.sel,en,B.opt);return;}
});
addEventListener('keydown',e=>{if(!B||B.busy)return;if(e.key==='e'||e.key==='E'||e.key===' '){e.preventDefault();endTurn();}else if(e.key>='1'&&e.key<='9')clickCard(+e.key-1);else if(e.key==='0')clickCard(9);else if(e.key==='Escape'){B.sel=null;B.opt=null;render();}});
showTitle();
window.__sh={mountFiles,unmount,LOCAL,get R(){return R;},get B(){return B;},play,endTurn,startBattle,showMap,showShop,showRest,showEvent,nextStep,clickCard,render,cardNow};
})();
