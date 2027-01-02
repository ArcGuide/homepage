// 模拟引擎。无 DOM，可在 node 里跑（sim/bots.js）。S 是纯 JSON，可直接存档。
(function(g){'use strict';
const D=g.DG,E=g.EN={};
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sig=x=>1/(1+Math.exp(-x));
function rnd(S){let t=S.rs=(S.rs+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;}
const nrm=S=>Math.sqrt(-2*Math.log(1-rnd(S)))*Math.cos(6.28318*rnd(S));
const pick=(S,a)=>a[Math.floor(rnd(S)*a.length)];
const pois=(S,l)=>{if(l<=0)return 0;if(l>40)return Math.max(0,Math.round(l+Math.sqrt(l)*nrm(S)));let k=0,p=Math.exp(-l),s=p,u=rnd(S);while(u>s&&k<200){k++;p*=l/k;s+=p;}return k;};
const wpick=(S,w)=>{let t=0;for(const x of w)t+=x;let u=rnd(S)*t;for(let i=0;i<w.length;i++){u-=w[i];if(u<=0)return i;}return w.length-1;};
const BUY=.4,LV=[0,.6,.85,1];E.LV=LV;
E.HK=['talk','build','review','market','support','gig'];
E.hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h|0;};

/* ---------- 世界 ---------- */
function world(seed){const W={rs:seed},out={};
 const ids=D.PROBS.map(p=>p.id);
 for(const id of ids){const p=D.PROB[id],seg=D.SEGS[p.seg];
  const r=rnd(W),pain=r<.3?.62+rnd(W)*.2:r<.7?.36+rnd(W)*.18:.12+rnd(W)*.18;
  const order=[0,1,2,3,4];for(let i=4;i>0;i--){const j=Math.floor(rnd(W)*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  const shinyReal=rnd(W)<.15;
  const subs=seg.subs.map(([n,N,wf,pd])=>{const w=[0,1,2,3,4].map(i=>i===4&&!shinyReal?.06+rnd(W)*.08:.08+Math.pow(rnd(W),2.2)*1.1);const t=w.reduce((a,b)=>a+b);
   return{n:Math.round(N*(.6+rnd(W)*.8)),pain:cl(pain+pd+nrm(W)*.1,.06,.92),wtp:p.w*wf*(.75+rnd(W)*.55),w:w.map(x=>x/t),touched:0};});
  const comps=p.c.map(nm=>({n:nm,l:[0,1,2,3,4].map(()=>wpick(W,[.3,.35,.25,.1])),price:Math.max(5,Math.round(p.w*(.55+rnd(W)*.8)/5)*5-1),brand:.12+rnd(W)*.45,q:.72+rnd(W)*.22,sp:.5+rnd(W)}));
  out[id]={pain,order,subs,comps,diff:[0,1,2,3,4].map(i=>Math.round(30+rnd(W)*40+(i===4?25:0))),heat:Math.round(cl(.5+nrm(W)*.24,.05,.98)*100)};}
 return out;}
E.world=world;

E.create=(scen,seed)=>{const c=D.SCEN[scen],S={v:1,seed,rs:E.hash('p'+seed),scen,day:0,cash:c.cash,energy:82,sick:0,sickN:0,weekend:!c.sal,
  hours:{talk:0,build:0,review:0,market:0,support:0,gig:0},world:world(E.hash('w'+seed)),talk:{to:'prospect',seg:null,book:0},people:[],notes:[],prod:null,users:[],gone:[],uid:1,
  slots:Array(8).fill(null),gen:1,nextGen:110+0,agc:1,ch:{w:{community:1,content:0,outreach:0,social:0,ads:0},fat:0,stock:0,rank:0,rep:1,fol:0,bud:0,lastLaunch:-999,launchV:0,kolV:0},
  tix:0,msgs:[],mid:1,mon:{},led:[],hist:[],fun:{},funM:[],log:[],flags:{},okM:0,goal:0,over:null,pre:[],debtOwed:0,equity:100,hoursUsed:{},launches:0,eventCd:0};E.mig(S);S.tax={y:2027,p:0,tp:0,w:0,paid:0,und:0};S.taxPrev=null;S.irs=null;S.irsPay=0;S.taxPen=0;S.taxLost=0;
 S.nextGen=110+Math.floor(rnd(S)*60);
 if(c.have)takeover(S);
 log(S,'start',c.name+'，开局现金 '+E.yen(S.cash));
 return S;};
// 托管：del 开关，pol 方针，dl 各板块托管天数，know 托管聊来的印象（玩家看不到），autos 自动替你做的决定
E.TABS=['people','prod','mkt','team','sup','book','msg'];
// 每座城、每门生意自己的脾气。用单独的随机数，老存档补上也不影响别的
const BIZ_PAY={shop:.75,creator:.35,food:.85,coach:.5,dev:.3,pro:.95,exam:.02};
function deep(S){const R={rs:E.hash('deep'+S.seed)};for(const p of D.PROBS){const W=S.world[p.id],b=rnd(R)<BIZ_PAY[p.seg]?1:0,base=b?2.1+rnd(R)*1.1:.2+rnd(R)*.5,el=b?.36+rnd(R)*.14:.13+rnd(R)*.05;
  W.biz=b;W.rush=cl(.1+W.pain*.6+nrm(R)*.25,0,1);W.ripe=rnd(R)<.28?150+Math.floor(rnd(R)*250):0;W.subs.forEach((s,i)=>{s.sg=base*(i===1?1.1:1);s.el=el;s.rp=W.ripe>S.day?.7:1;});}
 S.tr={};S.tr0={};for(const k of['community','content','outreach','social','ads']){const a=S.day?1:cl(Math.exp(nrm(R)*.85),.22,3);S.tr0[k]=a;S.tr[k]=cl(Math.exp(nrm(R)*.8),.28,2.8);}S.cut={d:rnd(R)<.65?240+Math.floor(rnd(R)*330):9999};}
// 渠道两年里慢慢变好或变差
E.trend=(S,k)=>!S.tr||!S.tr[k]?1:S.tr0[k]*Math.exp(Math.log(S.tr[k])*cl((S.day-60)/450,0,1))*((S.chx||{})[k]||1);
E.mig=S=>{if(!S.tr)deep(S);if(!S.del)Object.assign(S,{del:{},pol:{},dl:{},know:{},autos:[],atalk:0,leak:0,drag:0});
 if(!S.sup){S.sup={ai:1,host:0,pay:0,mail:0,bk:0};S.mov={};S.ven={};S.down=0;S.downN=0;S.cred=0;S.credPaid=0;S.hold=[];S.eco={v:nrm(S)*.3,h:[]};
  for(const k in D.SUP)S.ven[k]=D.SUP[k].v.map(x=>{const v={p:(x.p||1)*(.88+rnd(S)*.24),q:x.q?cl(x.q+nrm(S)*.025,.5,1.2):1,s:(x.s||0)*(.6+rnd(S)*.8),dn:0,hist:[]};for(let d=-180;d<0;d++)if(rnd(S)<v.s)v.hist.push(d);return v;});}
 if(S.prod&&!S.prod.pro)Object.assign(S.prod,{debt:20,free:0,fr:0,pro:{on:0,price:Math.round(D.PROB[S.prod.pid].w*2.2),g:[0,0,0,0,1]}});
 for(const t of E.TABS){if(t in S.del)continue;S.del[t]=0;S.dl[t]=0;S.pol[t]={};for(const k in D.POL[t])S.pol[t][k]=D.POL[t][k][1][0][0];}};
E.yen=x=>(x<0?'-':'')+'$'+Math.abs(Math.round(x)).toLocaleString('en-US');
function log(S,k,t){S.log.push({d:S.day,k,t});}
E.date=(S,d=S.day)=>{const t=new Date(Date.UTC(2027,0,4)+d*864e5);return{y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate(),w:t.getUTCDay()};};
function msg(S,o){o.id=S.mid++;o.day=S.day;o.read=false;S.msgs.unshift(o);if(S.msgs.length>160)S.msgs.length=160;S.newMsg=o.id;return o;}
const BIZ={staff:1,rev:1,gig:1,presale:1,refund:1,agent:1,cogs:1,ads:1};
function book(S,k,v){S.cash+=v;S.mon[k]=(S.mon[k]||0)+v;
 // 账本托管时，一半的支出没留凭证，抵不了税。tp 是真实利润，p 是报得出来的利润
 if(S.tax){if(BIZ[k]){S.tax.tp+=v;S.tax.p+=v<0&&k!=='refund'&&S.del.book?v*.5:v;}else if(k==='salary')S.tax.w+=v*1.3;}}
E.book=book;

/* ---------- 产品 ---------- */
E.newProduct=(S,pid,name)=>{const old=S.prod;if(old){for(const u of S.users)if(u.st==='paid')gone(S,u,'pivot');S.users=[];for(const a of S.slots)if(a)a.ctx*=.35;log(S,'pivot','放弃「'+D.PROB[old.pid].name+'」，改做「'+D.PROB[pid].name+'」');S.flags.pivots=(S.flags.pivots||0)+1;S.ch.stock*=.25;S.ch.rank*=.25;S.tix=0;for(const x of S.pre)book(S,'refund',-x.amt);S.pre=[];S.ch.launchV=S.ch.kolV=0;}
 else log(S,'pick','决定做「'+D.PROB[pid].name+'」，此前聊过 '+(S.notes.length+S.atalk)+' 个人');
 if(S.big)bigEnd(S,'你换了方向，大客户的合同作废了');S.port=null;S.sup.bk=0;S.prod={debt:0,free:0,fr:0,pro:{on:0,price:Math.round(D.PROB[pid].w*2.2),g:[0,0,0,0,1]},pid,name:name||D.PROB[pid].name,f:Array.from({length:5},()=>({l:0,p:0})),q:[],bugs:0,polish:25,price:D.PROB[pid].w,annual:false,pos:{sub:0,feat:0},trust:8,live:-1,start:S.day,notesAt:S.notes.filter(n=>n.pid===pid).length};S.talk.seg=D.PROB[pid].seg;};
function takeover(S){let b=null;for(const p of D.PROBS){const w=S.world[p.id];const s=w.subs[1];const v=Math.abs(w.pain-.55)+(p.seg==='exam'?1:0)+rnd(S)*.15;if(!b||v<b.v)b={v,id:p.id};}
 E.newProduct(S,b.id);S.log=[];const P=S.prod,w=S.world[b.id];P.f.forEach((f,i)=>f.l=i<3?1:rnd(S)<.5?1:0);P.bugs=46;P.debt=48;P.polish=30;P.trust=22;P.live=0;P.price=Math.max(9,Math.round(D.PROB[b.id].w*.55));S.tix=35;S.ch.stock=14;S.ch.rank=14;
 for(let i=0;i<90;i++){const u=mkUser(S,wpick(S,w.subs.map(s=>Math.sqrt(s.n))),'content');u.pain=cl(u.pain+.1);u.st='paid';u.price=P.price;u.d0=-200;u.dp=-Math.floor(rnd(S)*300);u.next=Math.floor(rnd(S)*30)+1;S.users.push(u);}}
E.cost=(S,i)=>{const P=S.prod,l=P.f[i].l;if(l>=3)return 0;const tot=P.f.reduce((a,f)=>a+f.l,0);return S.world[P.pid].diff[i]*[1,1.25,1.9][l]*(1+.05*tot);};
const fitOf=(w,l)=>{let s=0;for(let i=0;i<5;i++)s+=w[i]*LV[l[i]];return s;};
// base=1：只看基础版，被划进专业版的功能当作没有
E.exper=(P,sub,base)=>(P.aiq||1)*(sub.rp||1)*fitOf(sub.w,P.f.map((f,i)=>base&&P.pro&&P.pro.on&&P.pro.g[i]?0:f.l))*(1-.55*(1-Math.exp(-P.bugs/28)))*(.74+.26*P.polish/100);
// 一个人眼里的价值（元/月）。你和对手用的是同一个公式。
const worth=(wtp,pain,ex,trust)=>wtp*Math.pow(pain/.6,1.4)*ex*1.55*(.6+.4*trust);
// 便宜得离谱，会让人怀疑靠不靠谱。公司掏钱时尤其如此；信任高了会好一些
const cheap=(wtp,sub,trust,price,comps)=>{if(!sub.sg)return 1;const l=comps.filter(c=>c.price>0).map(c=>c.price).sort((a,b)=>a-b),ref=.4*(l.length?l[l.length>>1]:wtp*.8)+.5*wtp;return cl(1-sub.sg*Math.max(0,.8-price/ref)*(1.15-.5*trust),.15,1);};
E.cheap=cheap;
E.choice=(wtp,pain,sub,ex,trust,price,comps)=>{if(price>wtp*4)return 0;const s=wtp*(sub.el||.17),me=Math.exp(cl((worth(wtp,pain,ex,trust)*cheap(wtp,sub,trust,price,comps)-price)/s,-9,9));let o=Math.exp(.12*wtp/s);
 for(const c of comps)o+=c.brand*1.5*Math.exp(cl((worth(wtp,pain,fitOf(sub.w,c.l)*(sub.rp||1)*c.q,.35+c.brand*.65)-c.price)/s,-9,9));return me/(me+o);};
const activ=(ex,pain)=>cl(.06+.95*ex*(pain+.12),.03,.85);
const churnP=(S,u,sub,ex,tr,comps,seg)=>{const wt=u.wtp*(S.eco?wm(S):1),s=wt*(sub.el||.17),mine=worth(wt,u.pain,ex,tr)*Math.sqrt(cheap(wt,sub,tr,u.price,comps))-u.price;let alt=0;for(const c of comps)alt=Math.max(alt,(worth(wt,u.pain,fitOf(sub.w,c.l)*(sub.rp||1)*c.q,.35+c.brand*.65)-c.price)*Math.min(1,c.brand+.3));
 return cl(.012+(seg.churn||0)+.42*sig((alt-mine)/s-1.3)+Math.min(.12,(S.tix/(S.users.length+15))*.12)+.97*sig((u.price-Math.max(worth(wt,u.pain,ex,tr),wt*.5)-wt*.9)/(wt*.15)),0,.98);};

/* ---------- 人 ---------- */
function person(S,segId){const seg=D.SEGS[segId],i=Math.floor(rnd(S)*6),first=!S.people.concat(S.notes).some(p=>p.seg===segId&&p.por===i),[nm,gd]=seg.people[i];
 const busy=S.people.concat(S.notes.slice(-12)).map(p=>p.name),fr=D.SUR[gd].filter(x=>!busy.includes(x)),name=first&&!busy.includes(nm)?nm:pick(S,fr.length?fr:D.SUR[gd]);
 return{name,g:gd,por:i,seg:segId,sub:Math.floor(i/2)};}
E.mkPerson=(S,to)=>{const segId=S.talk.seg,pr=D.PROBS.filter(p=>p.seg===segId);const p=person(S,segId);
 Object.assign(p,{id:S.uid++,to,day:S.day,exp:S.day+14,left:4+Math.floor(rnd(S)*3),polite:.35+rnd(S)*.6,pitched:false,qa:[],done:false,pid:S.prod&&D.PROB[S.prod.pid].seg===segId?S.prod.pid:null,pain:{},wf:Math.exp(nrm(S)*.35),need:{}});
 if(to!=='prospect'){const pool=to==='churn'?S.gone.filter(x=>!x.met&&x.pid===S.prod.pid&&S.day-x.day<90):S.users.filter(u=>!u.met&&!u.friend);if(!pool.length)return null;const u=pick(S,pool);u.met=true;p.sub=u.sub;p.uid=u.id;p.name=u.name;{const g=D.SUR.f.includes(u.name)?'f':'m',a=[p.sub*2,p.sub*2+1];p.por=a.find(i=>D.SEGS[segId].people[i][1]===g)??a[0];};p.why=u.why;p.st=u.st;p.left=4;}
 for(const q of pr){const s=S.world[q.id].subs[p.sub];p.pain[q.id]=cl(s.pain+nrm(S)*.13,.03,.97);p.need[q.id]=wpick(S,s.w.map(x=>x*x));}
 return p;};
const hurt=(p,id)=>p.h&&p.h[id]?true:p.pain[id]>.53;
E.ask=(S,p,q,pid)=>{if(p.left<=0||p.done)return null;p.left--;let a='';const R=()=>rnd(S);
 if(p.to==='churn'&&D.XQS[q]){a=exitAns(S,p,q);p.qa.push([D.XQS[q].t,a]);return a;}
 const pr=D.PROB[pid],W=S.world[pid],s=W.subs[p.sub],pain=p.pain[pid],wtp=s.wtp*p.wf,need=p.need[pid],pol=p.pitched?p.polite:0;
 if(q==='top'){const l=D.PROBS.filter(x=>x.seg===p.seg).map(x=>[x,p.pain[x.id]+nrm(S)*.05]).sort((a,b)=>b[1]-a[1])[0],ex=l[1]>.52?pick(S,l[0].hi):'';if(ex){(p.h=p.h||{})[l[0].id]=1;(p.sd=p.sd||[]).push(ex);}if(ex&&!p.qa.length&&!p.pid)p.askPid=l[0].id;a=ex?ex+'就是'+l[0].name+'这摊事。':l[1]>.34?'也说不上头疼……'+l[0].name+'？偶尔烦一下。':'还好吧，这行就这样，习惯了。';}
 else if(q==='last'){const h=hurt(p,pid);a=h?(l=>pick(S,l.length?l:pr.hi))(pr.hi.filter(x=>!(p.sd||[]).includes(x))):pol>R()+.1?pick(S,['有啊，经常有。','嗯嗯，会碰到的，你说得对。','碰到过的，具体……一下想不起来了。']):pick(S,pr.lo);}
 else if(q==='now'){a=hurt(p,pid)&&pain*(.75+.25*p.wf)>.47?pr.now[0]:pr.now[1];}
 else if(q==='step'){a=(pain<.36?'非要说的话……':'')+pr.step[need];}
 else if(q==='tried'){const c=pick(S,W.comps);let miss=c.l[need]<2;a=pain<.3?'没试过，没到那个份上。':miss?'用过'+c.n+'，'+c.price+' 一个月。'+'可「'+pr.f[need]+'」这块'+(c.l[need]?'做得太糙':'压根没有')+'，用两周就停了。':'现在就在用'+c.n+'，还行。'+(p.wf<1?'就是贵了点。':'懒得换。');if(R()<W.rush*.55)a+='最近来问这事的，你不是第一个。';else if(s.rp<1&&R()<.6)a+='现在的 AI 弄这个，十次错三次。';}
 else if(q==='idea'){p.pitched=true;a=R()<.82?pick(S,D.POLITE.idea):pain<.3?pick(S,D.POLITE.cold):pick(S,D.POLITE.meh);}
 else if(q==='use'){p.pitched=true;a=R()<.85?pick(S,D.POLITE.use):pick(S,D.POLITE.meh);}
 else if(q==='price'){const v=wtp*(p.pitched?1.1+R()*.9:.5+R()*1.3);a=pick(S,['一个月 ','怎么也得值 ','大概……'])+Math.max(5,Math.round(v/5)*5)+(pick(S,[' 块吧，没仔细想。',' 左右？看效果。',' 吧，随口说的。']));}
 else if(q==='want'){a='最好有「'+pr.f[R()<.62?4:Math.floor(R()*5)]+'」，那就厉害了。'+(R()<.4?'对了，再做个手机版。':'');}
 else if(q==='deposit'){const price=E.prePrice(S,pid),pp=pain>.42?E.choice(wtp,pain,s,S.prod&&S.prod.live>=0?Math.min(.72,E.exper(S.prod,s)):.72,.5,price,W.comps)*.6:0;const has=S.prod&&S.prod.pid===pid;
  if(p.uid&&S.users.some(u=>u.id===p.uid&&u.st==='paid'))a='我已经在付了呀。你查一下？';else if(!has){a='你连做不做都还没定呢，定了再来找我。';}else if(R()<pp){book(S,'presale',price);p.paid=true;if(S.prod.live>=0){const ex=p.uid&&S.users.find(u=>u.id===p.uid),u=ex||mkUser(S,p.sub,'pre',{name:p.name,pain,wtp});Object.assign(u,{st:'paid',price,dp:S.day,next:S.day+30});if(!ex)S.users.push(u);fun(S,'pay',ex?ex.src:'direct',1);if(!ex)fun(S,'sign','direct',1);a='行，'+price+' 是吧？转你了。我今晚就用上。';}else{S.pre.push({name:p.name,sub:p.sub,day:S.day,amt:price,pain,wtp});a='行，'+price+' 是吧？转你了。快点做啊，我等着用。';}log(S,'pre',p.name+(S.prod.live>=0?' 当面付了第一个月 ':' 付了订金 ')+E.yen(price));}
  else if(has&&cheap(wtp,s,.3,price,W.comps)<.72&&R()<.6)a='这么便宜？那出了事谁管？我再看看。';
  else if(has&&S.prod.live>=0)a=pick(S,['我先自己试试看，不急着付。','最近手头有点紧，过阵子再说。','我得跟合伙人商量一下。','先不了，不过真的很支持你！','我刚给别的软件续了一年，现在再加一个，说不过去。','等这阵子忙完吧，现在学不进新东西。','你这个能用多久？我怕用熟了你就不做了。','我再看两家，看完给你个准话。']);
  else a=pick(S,['这个……等你做出来我看看再说。','最近手头有点紧，做好了叫我。','我得跟合伙人商量一下。','先不了，不过真的很支持你！','我刚给别的软件续了一年，现在再加一个，说不过去。','等这阵子忙完吧，现在学不进新东西。','你这个能用多久？我怕用熟了你就不做了。','我再看两家，看完给你个准话。']);}
 else if(q==='intro'){if(R()<pain*1.05-.1){S.talk.book+=1.6;a='我认识两个，比我还头疼这事。我把你推给他们。';}else a=pick(S,['我想想啊，回头发你。','行，有合适的我跟你说。']);}
 p.qa.push([q==='deposit'&&S.prod&&S.prod.pid===pid&&S.prod.live>=0?'现在就付一个月，用起来，行吗？':D.QS[q].t,a,q==='top'||q==='intro'?null:pid]);return a;};
E.raise=S=>{const P=S.prod,W=S.world[P.pid],again=S.raised&&S.day-S.raised<270;let n=0,lost=0,up=0;S.users=S.users.filter(u=>{if(u.st!=='paid'||u.life||u.ann||u.price>=P.price||u.pl===1)return true;const k=P.price/u.price-1;n++;if(rnd(S)<cl(k*(W.biz?.1:.38)*(again?2.2:1)*(1.3-.6*P.trust/100),0,.7)){gone(S,u,'price');lost++;S.mf=S.mf||{v:0,sign:0,pay:0,lost:0};S.mf.lost++;return false;}up++;u.price=P.price;return true;});if(n){P.trust=Math.max(0,P.trust-(again?11:4));S.tix+=n*.15;S.raised=S.day;log(S,'raise','给 '+n+' 个老用户涨了价，当场走了 '+lost+' 个');}return{n,lost};};
E.prePrice=(S,pid)=>S.prod&&S.prod.pid===pid?S.prod.price:D.PROB[pid].w;
function whyGone(S,u){const P=S.prod,W=S.world[P.pid],s=W.subs[u.sub],pr=D.PROB[P.pid];const c=[['need',cl(.62-u.pain)*2.6]];
 let mi=0,mv=0;for(let i=0;i<5;i++){const v=s.w[i]*(1-LV[P.f[i].l]);if(v>mv){mv=v;mi=i;}}c.push(['feat',mv*2.4]);c.push(['bug',1-Math.exp(-P.bugs/28)]);const wv=worth(u.wtp,u.pain,E.exper(P,s),P.trust/100);c.push(['price',cl((u.price-wv)/u.wtp,0,1.2)]);
 let k=null,kv=0;for(const x of W.comps){const v=(worth(u.wtp,u.pain,fitOf(s.w,x.l)*x.q,.35+x.brand*.65)-x.price-wv+u.price)/u.wtp*x.brand*1.6;if(v>kv){kv=v;k=x.n;}}c.push(['comp',kv]);c.push(['support',cl(S.tix/(S.users.length+10)*1.1)]);if(D.SEGS[pr.seg].churn)c.push(['done',.33]);
 c.sort((a,b)=>b[1]-a[1]);return{r:c[0][0],f:mi,c:k};}
function exitAns(S,p,q){const w=p.why||{r:'need'},pr=D.PROB[S.prod.pid],f=pr.f[w.f||0];
 if(q==='why')return pick(S,['最近太忙了，以后有机会再用。','挺好的，就是暂时用不上了。','预算收紧了，不好意思啊。']);
 const L={need:'说实话想不起来了，大概就是登录看了一眼，没什么要弄的。',feat:'想用「'+f+'」'+(S.prod.f[w.f||0].l?'，能用，但结果还得我自己重新弄一遍。':'，找了一圈，没有。'),bug:'弄到一半卡死了，重来又卡。那天我挺急的。',price:'月底看账单，看了眼用了几次，算下来一次七八块。',comp:'朋友发了个'+(w.c||'别的')+'给我，我两个一起开着比了比。',support:'有个地方不会弄，问了你们，等了好几天没人回。',done:'考完了呀。',card:'我没想走啊，是不是卡过期了？'};
 const I={need:'不怎么处理。本来也不是天天有的事。',feat:'又回去手工弄了。',bug:'先用老办法，慢是慢，至少不出错。',price:'自己弄，费点时间。',comp:'用'+(w.c||'别的')+'了。',support:'找了个同行教我，用老办法。',done:'没这事了。',card:'登不进去，就先自己弄了。'};
 if(q==='lastuse')return L[w.r];if(q==='instead')return I[w.r];return pick(S,['会啊，改好了叫我。','看情况吧。','可以可以，到时候说。']);}

const NICK=D.SUR.m.concat(D.SUR.f);
function mkUser(S,sub,src,seed){const w=S.world[S.prod.pid].subs[sub];return Object.assign({id:S.uid++,name:pick(S,NICK),sub,pain:cl(w.pain+nrm(S)*.15+(src==='outreach'||src==='referral'||src==='content'?.05:src==='launch'||src==='social'||src==='kol'?-.06:0),.02,.98),wtp:w.wtp*Math.exp(nrm(S)*.42),st:'trial',d0:S.day,src},seed);}
function gone(S,u,r){u.why=r?{r}:whyGone(S,u);S.gone.push({id:u.id,name:u.name,sub:u.sub,src:u.src,day:S.day,why:u.why,paid:u.st==='paid',pid:S.prod.pid,months:u.dp!=null?Math.max(0,Math.round((S.day-u.dp)/30)):0});if(S.gone.length>1500)S.gone.splice(0,300);}
function addTrial(S,sub,src,seed){const u=mkUser(S,sub,src,seed);S.users.push(u);fun(S,'sign',src,1);return u;}
function fun(S,k,src,n){const f=S.fun[src]=S.fun[src]||{v:0,sign:0,pay:0,spend:0};f[k]+=n;const m=S.mf=S.mf||{v:0,sign:0,pay:0,lost:0};if(k in m)m[k]+=n;}

/* ---------- Agent ---------- */
const RV={dev:1.3,content:.7,outreach:.6,support:.7,ads:.3,research:.3,qa:.2,data:.1,design:.6};
E.RV=RV;E.linked=(S,a,b)=>{for(let i=0;i<8;i++){const x=S.slots[i],y=S.slots[(i+1)%8];if(x&&y&&((x.role===a&&y.role===b)||(x.role===b&&y.role===a)))return true;}return false;};
E.hire=(S,i,role,tier)=>{S.slots[i]={role,tier,auto:0,ctx:.3,q:0,done:0,idle:0};log(S,'hire','添了一个'+D.AGENTS[role].name+' Agent');};
E.agCost=(S,a)=>D.TIERS[a.tier][1]*S.agc;
E.rvCost=a=>RV[a.role]*D.TIERS[a.tier][3]*D.AUTO[a.auto][1];
function runAgents(S,rh){const out={},def={};let need=0;const act=[];
 for(const a of S.slots){if(!a)continue;const t=D.TIERS[a.tier];a.ctx=cl(a.ctx+.011,0,1);const raw=t[2]*(.45+.55*a.ctx)*(1+(S.gen-1)*.16);
  const cap=3*t[2];if(a.q>=cap)a.idle++;a.q=Math.min(cap+raw,a.q+raw);book(S,'agent',-E.agCost(S,a));act.push(a);need+=a.q*E.rvCost(a);}
 const fr=need>0?Math.min(1,rh/need):1;S.rvNeed=need;S.rvFrac=fr;
 for(const a of act){const rc=E.rvCost(a),u=rc>0?a.q*fr:a.q;a.q-=u;a.done+=u;const k=out[a.role]?.7:1;out[a.role]=(out[a.role]||0)+u*k;def[a.role]=Math.max(def[a.role]||0,D.AUTO[a.auto][2]*[2,1,.6][a.tier]*(S.del.team?1.4:1)*(u>0?1:0));}
 return{out,def};}

/* ---------- 供应商、经济、对手公司 ---------- */
E.rel=S=>S.prod?cl(.25+D.PROB[S.prod.pid].k/14,0,1):0;
E.season=(S,m)=>S.prod?D.SEA[D.PROB[S.prod.pid].seg][(m||E.date(S).m)-1]:1;
const wm=S=>1+.16*S.eco.v;
const net=(S,x)=>{const v=D.SUP.pay.v[S.sup.pay];return x*(1-v.fee)-v.fix;};
E.supCost=(S,k,i)=>{const d=D.SUP[k].v[i],v=S.ven[k][i],n=S.users.length,pr=S.prod&&D.PROB[S.prod.pid];if(k==='ai')return(d.fx||0)+(pr?S.users.reduce((a,u)=>a+pr.k*(u.st==='paid'?1:.35)*(u.heavy||1),0)*v.p*Math.pow(.9,S.gen-1):0);if(k==='host')return(d.fx+d.per*n)*v.p;if(k==='mail')return d.fx;const m=E.mrr(S);return m*d.fee+E.paid(S)*d.fix;};
E.move=(S,k,i)=>{if(S.sup[k]===i){delete S.mov[k];return;}S.mov[k]={to:i,left:S.prod&&S.prod.live>=0?D.SUP[k].days:1};};
function supply(S){const P=S.prod;if(!P)return;const live=P.live>=0;
 if(S.del.sup&&S.day%30===1)for(const k of['ai','host','pay','mail']){const n=D.SUP[k].v.length;let b=0,bv=1e9;for(let i=0;i<n;i++){const d=D.SUP[k].v[i],v=S.ven[k][i],c=S.pol.sup.pick==='cheap'?(k==='ai'?d.p*60+d.fx:k==='host'?d.fx+d.per*60:k==='pay'?d.fee*1e3:d.fx):(k==='pay'?(d.hold?9:d.fee):k==='mail'?-d.q:d.s);if(c<bv){bv=c;b=i;}}if(S.sup[k]!==b&&!S.mov[k])E.move(S,k,b);}
 for(const k in S.mov){const m=S.mov[k];if(--m.left<=0){S.sup[k]=m.to;delete S.mov[k];if(live){P.bugs+=D.SUP[k].bug;msg(S,{t:D.SUP[k].name+'换成 '+D.SUP[k].v[m.to].n+' 了',b:'搬完了，零零碎碎的小毛病还得收拾几天。',quiet:1});}}}
 const r=E.rel(S);P.aiq=1-(1-Math.min(1,S.ven.ai[S.sup.ai].q))*r*1.3;
 S.out=0;for(const k of['ai','host'])S.ven[k].forEach((v,i)=>{const use=live&&S.sup[k]===i;if(v.dn>0)v.dn--;else if(rnd(S)<v.s){v.dn=1+Math.floor(rnd(S)*3);v.hist.push(S.day);if(use){S.downN++;const bk=k==='ai'&&S.sup.bk;msg(S,{t:D.SUP[k].v[i].n+' 出故障了',b:bk?'备用的那家顶上了，慢一点，还能用。':'你的产品跟着一起打不开。你什么都做不了，只能一封一封回邮件。',big:!bk});}}
  if(use&&v.dn>0){const f=(k==='ai'?r*(S.sup.bk?.2:1):1);S.out=Math.max(S.out,f);}});
 if(S.out>0){S.down+=S.out;S.tix+=S.users.length*.07*S.out;P.trust=Math.max(0,P.trust-2.2*S.out);}
 if(live){const c=(E.supCost(S,'host',S.sup.host)+E.supCost(S,'mail',S.sup.mail)+(D.SUP.ai.v[S.sup.ai].fx||0))/30*(S.del.sup?1.15:1);book(S,'cogs',-c);}
 for(const h of[...S.hold])if(S.day>=h.d){S.hold.splice(S.hold.indexOf(h),1);book(S,'hold',h.v);msg(S,{t:'收款方把钱放出来了',b:E.yen(h.v)+' 到账。对方没有道歉。',quiet:1});}}
function vendors(S){for(const k of['ai','host'])S.ven[k].forEach((v,i)=>{const use=S.prod&&S.prod.live>=0&&S.sup[k]===i,n=D.SUP[k].v[i].n;if(rnd(S)<.055){const f=1.2+rnd(S)*.45;v.p*=f;if(use)msg(S,{t:n+' 涨价了',b:'「为了持续提供优质服务」，下个月起贵 '+Math.round(f*100-100)+'%。',big:1});}else if(rnd(S)<.05)v.p*=.82;if(k==='ai'&&i<3&&rnd(S)<.035){v.q=cl(v.q+nrm(S)*.05,.6,1);if(use){S.prod.bugs+=7;S.prod.polish=Math.max(0,S.prod.polish-6);msg(S,{t:n+' 停掉了你用的型号',b:'新型号的脾气不一样，原来调好的地方得重新调。',big:1});}}});
 const m=E.mrr(S),d=D.SUP.pay.v[S.sup.pay];if(d.tax&&m>1500)book(S,'other',-79);
 if(d.hold&&m>600&&m>(S.mPrev||0)*1.12&&rnd(S)<.3){const v=Math.round(m*.6);book(S,'hold',-v);S.hold.push({d:S.day+75,v});msg(S,{t:'收款方冻结了一笔钱',b:'「检测到账户增长异常」，'+E.yen(v)+' 暂扣，最长九十天。客服只有机器人。',big:1});log(S,'hold','收款方暂扣了 '+E.yen(v));}S.mPrev=m;
 // 经济：慢慢摆动，没人知道拐点
 const e=S.eco,o=e.v;e.mo=(e.mo||0)*.72+nrm(S)*.085-e.v*.035;e.v=cl(e.v+e.mo,-1,1);e.h.push(+e.v.toFixed(2));if(o>-.4&&e.v<=-.4){msg(S,{t:'到处都在裁员',b:'新闻里说经济在变冷。有人开始一项一项地砍订阅。',big:1});log(S,'eco','经济转冷');}else if(o<.4&&e.v>=.4){msg(S,{t:'市面热起来了',b:'大家花钱比去年松。你的对手也这么想。',quiet:1});log(S,'eco','经济回暖');}
 if(S.cred>0){const i=S.cred*E.apr(S)/12;S.credPaid+=i;book(S,'loan',-i);}}
E.apr=S=>cl(.19-.05*S.eco.v,.12,.28);
E.credMax=S=>Math.round((4000+2.5*E.mrr(S)*cl(1+S.eco.v*.4,.6,1.4))/500)*500;
E.borrow=(S,v)=>{v=Math.min(v,E.credMax(S)-S.cred);if(v<=0)return 0;S.cred+=v;book(S,'loan',v);return v;};
E.repay=(S,v)=>{v=Math.min(v,S.cred,Math.max(0,S.cash));if(v<=0)return 0;S.cred-=v;book(S,'loan',-v);return v;};
// 对手是公司：有打法，有跑道，会融资，会倒闭
const firm=(S,c)=>{if(!c.st){c.st=pick(S,['price','feat','brand']);c.mo=c.big?999:5+Math.floor(rnd(S)*26);}return c;};
E.firms=S=>{for(const c of S.world[S.prod.pid].comps)firm(S,c);};
// 对手看着你：你靠便宜抢人，他们就跟；你只靠一个渠道，他们就来这个渠道
const NEWCO=['Fable Labs','Hatchet','Lumen Desk','Otterly','Plainwork','Quillbox','Tugboat','Woodpecker'];
function react(S,W){const P=S.prod,np=E.paid(S);if(np<25)return;const cs=W.comps.filter(c=>!c.big&&c.price>0);
 for(const c of cs)if(P.price<c.price*.62&&rnd(S)<.2+(c.st==='price'?.15:0)){c.price=Math.max(4,Math.round(P.price*(.85+rnd(S)*.3)));msg(S,{t:c.n+' 把价格降到了你旁边',b:'现在 '+E.yen(c.price)+' 一个月。他们的邮件里说：「不用再为便宜将就了。」',rival:1,big:1});log(S,'react',c.n+' 跟着你降了价');break;}
 const f=Object.entries(S.fun).filter(([k])=>['community','content','outreach','social','ads'].includes(k)).map(([k,x])=>[k,x.sign-((S.fun0||{})[k]||0)]).sort((a,b)=>b[1]-a[1]),t=f.reduce((a,x)=>a+x[1],0);S.fun0={};for(const k in S.fun)S.fun0[k]=S.fun[k].sign;
 if(cs.length&&t>25&&f[0][1]/t>.72&&((S.chx||{})[f[0][0]]||1)>.5&&rnd(S)<.2){const k=f[0][0],c=pick(S,cs);S.chx=S.chx||{};S.chx[k]=(S.chx[k]||1)*.72;msg(S,{t:c.n+' 出现在了你的地盘',b:'「'+D.CHANS[k].name+'」里，到处都是他们的人。来找你的人少了。',rival:1,big:1});log(S,'react',c.n+' 来抢「'+D.CHANS[k].name+'」了');}}
function firms(S,id,W){const np=E.paid(S),pr=D.PROB[id];react(S,W);for(const c of[...W.comps]){firm(S,c);if(c.big)continue;
  if(c.st==='price'&&np>20&&rnd(S)<.14&&c.price>7){c.price=Math.max(5,Math.round(c.price*.84));msg(S,{t:c.n+' 又降价了',b:'现在 '+E.yen(c.price)+' 一个月。',rival:1,quiet:1});}
  if(c.st==='brand'&&rnd(S)<.2)c.brand=cl(c.brand+.045,0,.92);if(c.st==='feat'&&rnd(S)<.1)upComp(S,W,c);
  if(--c.mo<=0){if(rnd(S)<.5+.2*S.eco.v){c.mo=14+Math.floor(rnd(S)*10);c.brand=cl(c.brand+.14,0,.92);c.sp*=1.3;msg(S,{t:c.n+' 拿到了融资',b:'官网换了新的，招聘页上多了十一个岗位。',rival:1,big:1});log(S,'fund',c.n+' 拿到融资');}
   else if(W.comps.length>1){W.comps.splice(W.comps.indexOf(c),1);S.dead={n:c.n,p:c.price,u:Math.round(25+c.brand*150*rnd(S)+20)};log(S,'dead',c.n+' 关门了');if(!S.msgs.some(m=>m.ev&&m.ans==null))ask(S,'buyout');else msg(S,{t:c.n+' 关门了',b:'网站上只剩一封告别信。',rival:1});}else c.mo=8;}}
 if(W.comps.length<7&&rnd(S)<.02+.13*(W.rush||0)+.03*Math.max(0,S.eco.v)){const nm=pick(S,NEWCO.filter(n=>!W.comps.some(c=>c.n===n))),mid=W.comps.map(c=>c.price).filter(Boolean).sort((a,b)=>a-b);const c=firm(S,{n:nm,l:[0,1,2,3,4].map(()=>wpick(S,[.25,.4,.25,.1])),price:Math.max(7,Math.round((mid[mid.length>>1]||pr.w)*(.6+rnd(S)*.5))),brand:.08+rnd(S)*.2,q:.75+rnd(S)*.2,sp:1+rnd(S)*.6});W.comps.push(c);msg(S,{t:'来了个新对手：'+nm,b:'「'+D.STRAT[c.st]+'」的路子，'+E.yen(c.price)+' 一个月。',rival:1});}}
// 每群人里，已经花钱的人都在用谁（对手是估算）
E.share=S=>{const P=S.prod,W=S.world[P.pid];return W.subs.map((s,i)=>{const sc=s.wtp*wm(S)*.17,w=W.comps.map(c=>c.brand*Math.exp(cl((worth(s.wtp*wm(S),s.pain,fitOf(s.w,c.l)*c.q,.35+c.brand*.65)-c.price)/sc,-6,6))),t=w.reduce((a,b)=>a+b,0),pen=s.n*.3*s.pain*t/(t+1.5),me=S.users.filter(u=>u.sub===i&&u.st==='paid'&&!u.life).length,all=pen+me||1;return{me:me/all,cs:w.map(x=>t?x/t*pen/all:0),all:Math.round(all)};});};

/* ---------- 税 ---------- */
// 联邦税：自雇税 15.3%，加所得税（标准扣除额 2027 年 16,600；档位为估算值）。州税不算。
const inc=x=>{let t=0,a=0;for(const[b,r]of[[12800,.1],[52000,.12],[109100,.22],[208200,.24],[1e12,.32]]){if(x<=a)break;t+=(Math.min(x,b)-a)*r;a=b;}return t;};
E.taxOf=(p,w=0)=>{if(p<400)return 0;const se=p*.9235*.153;return se+inc(Math.max(0,(p-se/2)*.8+w-16600))-inc(Math.max(0,w-16600));};
const owe=t=>Math.max(0,E.taxOf(t.p,t.w)-t.paid);
const pen=b=>Math.round(Math.max(Math.min(525,b),b*.25)+b*.06);// 迟报每月 5%，五个月封顶；再加半年左右的滞纳金和利息
function late(S,t){S.irs={due:S.day+150,b:Math.round(owe(t)),y:t.y,lost:Math.max(0,E.taxOf(t.p,t.w)-E.taxOf(t.tp,t.w))};S.taxPrev=null;}
function pay(S,v){if(v>0)book(S,'tax',-Math.round(v));}
function taxes(S){const d=E.date(S),T=S.tax;
 if(d.y>T.y){S.taxPrev=T;S.tax={y:d.y,p:0,tp:0,w:0,paid:0,und:0};}
 if(d.d===15&&[1,4,6,9].includes(d.m)){const t=d.m===1?S.taxPrev:S.tax;if(t){const q=Math.round(owe(t));if(q>=150){if(S.del.book){if(rnd(S)<.3){pay(S,q);t.paid+=q;}else t.und+=q*.02;}else ask(S,'est');}}}
 const V=S.taxPrev;if(d.m===4&&d.d===8&&V){if(V.p<400)S.taxPrev=null;else if(S.del.book)late(S,V);else ask(S,'file');}
 if(S.irs&&S.day>=S.irs.due){if(S.irs.b<50)S.irs=null;else ask(S,'irs');}}
// 结束时把欠的税一次结清，不然账面现金是假的
function settle(S){let v=S.irsPay||0;if(S.irs){const x=pen(S.irs.b);S.taxPen+=x;S.taxLost+=S.irs.lost;v+=S.irs.b+x;}for(const h of S.hold||[])book(S,'hold',h.v);S.hold=[];if(S.cred>0){S.endCred=Math.round(S.cred);book(S,'loan',-S.cred);S.cred=0;}for(const t of[S.taxPrev,S.tax])if(t){v+=owe(t)+t.und;S.taxLost+=Math.max(0,E.taxOf(t.p,t.w)-E.taxOf(t.tp,t.w));t.paid+=owe(t);t.und=0;}S.irs=S.taxPrev=null;S.irsPay=0;S.endTax=Math.round(v);pay(S,v);}

/* ---------- 托管 ---------- */
const reach=S=>(S.del.mkt?.75:1)*(S.drag>0?.8:1);
const kn=(S,pid,sub)=>S.know[pid+'|'+sub]=S.know[pid+'|'+sub]||{n:0,y:0,w:[0,0,0,0,0]};
// 替你聊一个人：不留笔记，只留下一个不太准的印象
function autoTalk(S,p){S.atalk++;const how=S.pol.people.ask,ps=D.PROBS.filter(x=>x.seg===p.seg),pid=p.pid||ps[S.atalk%ps.length].id,k=kn(S,pid,p.sub),real=p.pain[pid]>.53,ok=how==='past'?.5:how==='pay'?.35:0;k.n++;
 if(p.to==='churn'){if(p.why&&p.why.r==='feat'&&rnd(S)<.6)k.w[p.why.f]++;return;}
 if(rnd(S)<ok?real:rnd(S)<(how==='idea'?.75:.5))k.y++;
 k.w[rnd(S)<ok*.8?p.need[pid]:how==='idea'&&rnd(S)<.62?4:Math.floor(rnd(S)*5)]++;
 if(S.prod&&S.prod.pid===pid&&p.st!=='paid'&&rnd(S)<(how==='pay'?.65:.25)){E.ask(S,p,'deposit',pid);if(p.paid)msg(S,{t:p.name+' 先付了钱',b:'托管的访谈里谈下来的。',quiet:1});}
 if(how!=='idea'&&rnd(S)<.5)E.ask(S,p,'intro',pid);}
function autoPick(S){const sg=S.talk.seg;if(!sg)return;const n=Object.keys(S.know).filter(k=>D.PROB[k.split('|')[0]].seg===sg).reduce((a,k)=>a+S.know[k].n,0);S.pickT=(S.pickT||0)+1;if(n<12&&S.pickT<50)return;
 let b=null;for(const p of D.PROBS)if(p.seg===sg)for(let i=0;i<3;i++){const k=kn(S,p.id,i),v=(k.y+.4)/(k.n+1.2)*Math.sqrt(p.w*D.SEGS[sg].subs[i][2])*(.5+rnd(S))*(.7+S.world[p.id].heat*.006);if(!b||v>b.v)b={v,id:p.id,i};}
 E.newProduct(S,b.id);S.prod.pos.sub=b.i;S.pickT=0;msg(S,{t:'托管替你定了方向',b:'做「'+D.PROB[b.id].name+'」。',big:1});autoProd(S);}
function autoProd(S){const P=S.prod,pr=D.PROB[P.pid],c=S.world[P.pid].comps.map(x=>x.price).filter(Boolean).sort((a,b)=>a-b),mid=c.length?c[c.length>>1]:pr.w;
 P.price=Math.max(5,Math.round(mid*{low:.7,same:1,high:1.35}[S.pol.prod.price]));
 const w=[0,0,0,0,0];for(let i=0;i<3;i++)kn(S,P.pid,i).w.forEach((x,j)=>w[j]+=x);let f=0;for(let i=1;i<5;i++)if((P.f[i].l>0)*(w[i]+1)>(P.f[f].l>0)*(w[f]+1))f=i;P.pos.feat=f;
 if(P.live<0&&P.f.filter(x=>x.l).length>=3)E.launch(S);}
function autoQueue(S){const P=S.prod,how=S.pol.prod.build,w=[0,0,0,0,0];if(P.bugs>20){P.q.push('bugs');return;}for(let i=0;i<3;i++)kn(S,P.pid,i).w.forEach((x,j)=>w[j]+=x);
 let b=-1,bv=-1;for(let i=0;i<5;i++)if(P.f[i].l<3){const l=P.f[i].l,v=how==='core'?(w[i]+.5)*[1,.5,.25][l]*(.7+rnd(S)*.6):how==='shiny'?(i===4?9:1)-l+rnd(S):3-l+rnd(S);if(v>bv){bv=v;b=i;}}
 if(b>=0)P.q.push(b);else if(P.polish<99)P.q.push('polish');}
function autoTeam(S){const p=S.pol.team,t=S.lean?0:p.tier,mc=()=>S.slots.reduce((a,x)=>a+(x?E.agCost(S,x)*30:0),0);for(const a of S.slots)if(a){a.tier=t;a.auto=1;}
 for(const i of[7,5,3,1,6,4,2,0])if(mc()>p.cap&&S.slots[i])S.slots[i]=null;
 if(!S.prod)return;const live=S.prod.live>=0,want=live?['dev','content','support','qa','outreach','design']:['dev'];
 for(const r of want){if(S.slots.some(a=>a&&a.role===r)||r==='support'&&E.paid(S)<10||r==='qa'&&S.prod.bugs<15)continue;const i=[0,2,4,6,1,3,5,7].find(i=>!S.slots[i]);if(i==null||mc()+D.TIERS[t][1]*S.agc*30>p.cap||S.cash<4800)break;E.hire(S,i,r,t);S.slots[i].auto=1;break;}}
function autoBook(S){const m=D.SCEN[S.scen].live,low=S.cash<m*2.5,ok=S.cash>m*5,how=S.pol.book.low;
 if(S.lean&&(ok||how!=='cut'))S.lean=0;if(low&&how==='cut'){S.lean=1;S.ch.bud=0;}
 if(S.gigH&&(ok||how!=='gig')){S.hours.gig=Math.max(0,S.hours.gig-S.gigH);S.hours.build+=S.gigB;S.gigH=S.gigB=0;}
 if(low&&how==='gig'&&!S.gigH&&!S.hours.gig){S.gigB=Math.min(3,S.hours.build);const g=Math.min(3,S.gigB+Math.max(0,E.maxH(S)-E.total(S)));S.gigH=g;S.hours.build-=S.gigB;S.hours.gig+=g;}}
function autos(S){if(S.drag>0)S.drag--;for(const t of E.TABS)if(S.del[t])S.dl[t]++;const wk=S.day%7===1;
 if(S.del.prod){if(!S.prod)autoPick(S);else{if(wk)autoProd(S);if(!S.prod.q.length)autoQueue(S);}}
 if(S.del.mkt&&wk&&S.prod){Object.assign(S.ch.w,{wide:{community:1,content:1,outreach:1,social:1},fast:{community:3,content:0,outreach:1,social:2},slow:{community:1,content:3,outreach:0,social:0}}[S.pol.mkt.way]);if(S.prod.live>=0)E.bigLaunch(S);}
 if(S.del.team&&wk)autoTeam(S);if(S.del.book&&wk)autoBook(S);}
// 收回亲自管时，把托管临时改过的东西还原
E.setDel=(S,t,v)=>{S.del[t]=v?1:0;if(t==='book'&&!v){if(S.gigH){S.hours.gig=Math.max(0,S.hours.gig-S.gigH);S.hours.build+=S.gigB;S.gigH=S.gigB=0;}S.lean=0;}};

/* ---------- 每一天 ---------- */
E.active=S=>{const h={};const wd=E.date(S).w,off=S.sick>0||(S.weekend&&(wd===0||wd===6));const s=E.total(S),mx=E.maxH(S),f=s>mx?mx/s:1;for(const k of E.HK)h[k]=off?0:S.hours[k]*f;return h;};
E.maxH=S=>S.flags.quitJob?12:D.SCEN[S.scen].max;
E.quitJob=S=>{S.flags.quitJob=1;log(S,'quitjob','辞职了，当时产品月收入 '+E.yen(E.mrr(S)));msg(S,{t:'你辞职了',b:'交还电脑和门禁卡。工资停了，公司医保也停了。'});};
E.total=S=>E.HK.reduce((a,k)=>a+S.hours[k],0);
E.step=S=>{if(S.over)return;S.day++;S.newMsg=0;const sc=D.SCEN[S.scen],h=E.active(S),tot=E.HK.reduce((a,k)=>a+h[k],0),wd=E.date(S).w,job=sc.sal&&wd>0&&wd<6&&!S.flags.quitJob?5:0;
 if(S.sick>0){S.sick--;S.energy=cl(S.energy+3,0,100);if(!S.sick)msg(S,{t:'身体好点了',b:'医生说别再这么熬。'});}
 else{const x=tot+job;S.energy=cl(S.energy+(x<1?5:(8.2-x)*1.1),0,100);if(S.energy<=4){S.sick=14;S.sickN++;S.pop='sick';log(S,'sick','累倒了，停工两周');msg(S,{t:'你病倒了',b:'早上起不来，去了急诊。医生让你歇两周。账单过几天寄到，保险只管了一部分。',img:'end/sick'});book(S,'other',-2400);if(S.sickN>=3){end(S,'sick');return;}}}
 const pw=(.5+.5*Math.min(1,S.energy/60))*sc.skill*(1+(S.gen-1)*.06);S.pw=pw;
 for(const k in h)S.hoursUsed[k]=(S.hoursUsed[k]||0)+h[k];
 autos(S);supply(S);
 if(S.help){book(S,'staff',-S.help.pay/30);S.tix=Math.max(0,S.tix-9);}
 const A=runAgents(S,h.review*pw+(S.help?1.5:0)),o=A.out,df=A.def;
 if(h.gig)book(S,'gig',h.gig*pw*(S.scen==='student'?21:36));
 // 访谈约人
 if(S.talk.seg){const ac=D.SEGS[S.talk.seg].acc;S.talk.book+=ac*(h.talk*pw*.17+(o.research||0)*.34*(E.linked(S,'support','research')?1.4:1));let n=0;while(S.talk.book>=1&&n++<4){S.talk.book--;if(!S.del.people&&S.people.filter(p=>!p.done).length>=6)continue;const p=E.mkPerson(S,S.prod&&S.prod.live>=0?S.talk.to:'prospect');if(p){if(S.del.people)autoTalk(S,p);else{S.people.push(p);S.gotPerson=1;}}}}
 if(S.del.people)for(const p of S.people.splice(0))autoTalk(S,p);
 S.people=S.people.filter(p=>!p.done&&p.exp>S.day);
 if(S.prod){build(S,h,pw,o,df);if(S.prod.live>=0){market(S,h,pw,o,df);users(S,h,pw,o,df);}else if(S.ch.w.content){S.ch.stock+=h.market*pw*.25*.5+(o.content||0)*.6;S.ch.rank+=(S.ch.stock-S.ch.rank)/75;}
  for(const x of[...S.pre])if(S.day-x.day>60){S.pre.splice(S.pre.indexOf(x),1);book(S,'refund',-x.amt);S.prod.trust=Math.max(0,S.prod.trust-4);msg(S,{t:x.name+' 要求退订金',b:'两个月了，还没看到东西。钱退给人家了。'});}}
 const dt=E.date(S);
 if(dt.d===1){monthly(S,sc);vendors(S);}taxes(S);
 if(S.day>=S.nextGen){S.gen++;S.agc*=.86;S.nextGen=S.day+130+Math.floor(rnd(S)*80);S.pop='gen';for(const id in S.world)for(const c of S.world[id].comps){c.sp*=1.12;if(rnd(S)<.4)upComp(S,S.world[id],c);}const old=[];for(const id in S.world)for(const c of S.world[id].comps)for(let i=0;i<5;i++)if(c.l[i]===3&&rnd(S)<.5)c.l[i]=2;if(S.prod)S.prod.f.forEach((f,i)=>{if(f.l===3&&rnd(S)<.6){f.l=2;f.p=0;old.push(D.PROB[S.prod.pid].f[i]);}});msg(S,{t:'新一代模型发布了',b:'所有 Agent 更快，也更便宜了。你的是这样，所有对手的也是这样。'+(old.length?'大家的标准跟着变高，你的「'+old.join('」「')+'」不再是最好的了。':'')});log(S,'gen','新一代模型发布，人人都更快了');}
 events(S);year2(S);
 if(S.day%7===0)S.hist.push({d:S.day,c:Math.round(S.cash),m:Math.round(E.mrr(S)),p:E.paid(S),t:S.users.length-E.paid(S),e:Math.round(S.energy)});
 if(S.cash<0&&!S.over){if(!S.flags.loan){S.flags.loan=1;ask(S,'loan');}else if(!S.msgs.some(m=>m.ev==='loan'&&m.ans==null&&S.day-m.day<14))end(S,'broke');}
 if(S.day>=730&&!S.flags.free&&!S.over)end(S,'time');
};
E.mrr=S=>S.prod?S.users.reduce((a,u)=>a+(u.st==='paid'?u.price*(u.ann?10/12:1):0),S.big?S.big.m:0):0;
E.paid=S=>S.users.reduce((a,u)=>a+(u.st==='paid'?1:0),0);

function build(S,h,pw,o,df){const P=S.prod;const P0=S.prod,ef=(S.del.prod?.7:1)*(1-.55*(P0.debt||0)/100)*(Object.keys(S.mov).length&&P0.live>=0?.65:1)*(D.SUP.host.v[S.sup.host].dev||1),mine=h.build*pw*ef,ag=(o.dev||0)*6.5*ef;let pts=mine+ag;
 const lq=E.linked(S,'dev','qa')?.55:1,total=pts;S.ptsDay=pts;if(S.cust>S.day)pts*=.15;
 const q0=P.q[0];P.debt=cl((P.debt||0)+(typeof q0==='number'||q0==='port'?ag*(.028+.1*(df.dev||0))+mine*.012:0),0,100);if(q0!=null&&q0!=='bugs'&&q0!=='debt')P.bugs+=(1+P.debt/70)*(mine*.018+ag*(.014+.075*(df.dev||0)))*lq;
 P.bugs=Math.max(0,P.bugs-(o.qa||0)*.55);
 let guard=0;while(pts>.01&&P.q.length&&guard++<8){const k=P.q[0];
  if(k==='bugs'){const rate=E.linked(S,'dev','support')?.38:.29,n=Math.min(P.bugs,pts*rate);P.bugs-=n;pts-=n/rate;if(P.bugs<.5){P.bugs=0;P.q.shift();}else break;}
  else if(k==='port'){const t=S.port;if(!t){P.q.shift();continue;}const n=Math.min(t.left,pts);t.left-=n;pts-=n;if(t.left<.01){P.q.shift();P.bugs+=4;S.port=null;S.pop='feat';log(S,'port','「'+D.PROB[P.pid].f[t.i]+'」搬到了新接口');msg(S,{t:'搬完了：'+D.PROB[P.pid].f[t.i],b:'用户什么都没看出来。这就是最好的结果。',quiet:1});}}
  else if(k==='debt'){const n=Math.min(P.debt,pts*.3);P.debt-=n;pts=0;if(P.debt<1){P.debt=0;P.q.shift();}}
  else if(k==='polish'){const n=Math.min(100-P.polish,pts*.28);P.polish+=n;pts=0;if(P.polish>=99.5)P.q.shift();}
  else{const f=P.f[k],c=E.cost(S,k);if(!c){P.q.shift();continue;}const n=Math.min(c-f.p,pts);f.p+=n;pts-=n;if(f.p>=c-.01){f.l++;f.p=0;P.q.shift();S.pop='feat';const nm=D.PROB[P.pid].f[k]+f.l,sh=S.shipd=S.shipd||{};if(!sh[nm]&&f.l!==2)log(S,'ship','「'+D.PROB[P.pid].f[k]+'」'+(f.l===1?'能用了':'做到了最好'));sh[nm]=1;msg(S,{t:'做完了：'+D.PROB[P.pid].f[k],b:f.l===1?'能用了。':f.l===2?'好用了。':'同行里找不出更好的。',quiet:1});}}}
 P.polish=cl(P.polish+(o.design||0)*(E.linked(S,'dev','design')?.55:.38)-.02,0,100);if(P.live>=0)P.bugs+=.03+S.users.length*.00018;}
E.canLaunch=S=>S.prod&&S.prod.live<0&&S.prod.f.some(f=>f.l>0);
E.launch=S=>{const P=S.prod;P.live=S.day;P.trust=Math.max(P.trust,10);log(S,'live','产品上线');
 const nf=4+Math.floor(rnd(S)*5);for(let i=0;i<nf;i++)addTrial(S,wpick(S,[3,1,1]),'friends',{pain:.05+rnd(S)*.2,friend:1});fun(S,'v','friends',nf*2);
 for(const x of S.pre){const u=mkUser(S,x.sub,'pre',{name:x.name,pain:x.pain,wtp:x.wtp,st:'paid',price:x.amt,dp:S.day,next:S.day+30});S.users.push(u);fun(S,'sign','direct',1);fun(S,'pay','direct',1);}
 msg(S,{t:'上线了',b:'朋友们都来注册了，还帮你转发了。'+(S.pre.length?S.pre.length+' 个付过订金的人也进来了。':'接下来要看陌生人的了。')});S.pre=[];S.pop='live';};
E.bigLaunch=S=>{if(S.prod.live<0||S.day-S.ch.lastLaunch<120)return false;const q=D.SEGS[D.PROB[S.prod.pid].seg].ch.launch;S.ch.lastLaunch=S.day;S.launches++;S.ch.launchV=(500+rnd(S)*1400)*(.35+q*.65)*(.6+S.prod.polish/150)*Math.pow(.75,S.launches-1);log(S,'launch','上了产品发布日');return true;};

function mix(S,target,k){const s=S.world[S.prod.pid].subs,b=s.map(x=>Math.sqrt(x.n));const t=b.reduce((a,x)=>a+x);return b.map((x,i)=>x/t*(1-k)+(i===target?k:0));}
E.match=(S,sub)=>{const P=S.prod,s=S.world[P.pid].subs[sub],mx=Math.max(...s.w),has=P.f[P.pos.feat].l>0?1:.6;return(sub===P.pos.sub?.55+.95*s.w[P.pos.feat]/mx:.35+.4*s.w[P.pos.feat]/mx)*has;};
const INT={community:1,content:1.3,social:.45,launch:.8,ads:.75,referral:3.2,kol:.5,friends:1};
const TGT={community:.5,content:.6,social:.3,launch:.05,ads:.55,referral:.5,kol:.3};
E.signP=(S,sub,src)=>{const P=S.prod,s=S.world[P.pid].subs[sub];return cl(.036*E.match(S,sub)*(.65+.9*P.trust/100)*(.72+.5*P.polish/100)*(.35+1.1*s.pain)*INT[src]*(P.price>s.wtp*1.8?.55:1),0,.4);};
function arrive(S,src,v){const W=S.world[S.prod.pid];v*=E.season(S)*(1+.12*S.eco.v);if(src!=='referral')v*=reach(S);v*=E.trend(S,src);if(S.out>.5)v*=.4;if(v<=0)return;const m=mix(S,S.prod.pos.sub,TGT[src]);let tv=0;for(let i=0;i<3;i++){const s=W.subs[i],fresh=cl(1-s.touched/s.n),n=pois(S,v*m[i]*(.15+.85*fresh));tv+=n;s.touched+=n*.75;const k=pois(S,n*E.signP(S,i,src)*(S.prod.free?1.55:1));for(let j=0;j<k;j++)addTrial(S,i,src);}fun(S,'v',src,tv);S.vToday=(S.vToday||0)+tv;}
function market(S,h,pw,o,df){const c=S.ch,P=S.prod,seg=D.SEGS[D.PROB[P.pid].seg],W=S.world[P.pid];S.vToday=0;
 const act=['community','content','outreach','social'],ws=act.reduce((a,k)=>a+c.w[k],0)||1,mh=k=>h.market*pw*c.w[k]/ws;
 const noise=Math.exp(nrm(S)*.3);
 // 社群
 const hc=mh('community');c.fat=cl(c.fat+hc*.014-.016,0,.92);arrive(S,'community',17*Math.pow(hc,.8)*seg.ch.community*(1-c.fat)*noise);
 if(c.fat>.8&&rnd(S)<.02){c.fat=.92;P.trust=Math.max(0,P.trust-6);msg(S,{t:'被版主踢了',b:'「你这周发了第九条了，这里不是广告位。」'});}
 // 内容：存量 -> 排名慢慢追上
 const cu=(mh('content')*.25+(o.content||0)*.6*(1-.35*(df.content||0)))*(E.linked(S,'research','content')?1.3:1)*(E.linked(S,'content','design')?1.12:1);
 c.stock=(c.stock+cu)*.9992;c.rank+=(c.stock-c.rank)/75;const pool=W.subs.reduce((a,s)=>a+s.n,0);arrive(S,'content',Math.min(pool*.006,2*Math.pow(Math.max(0,c.rank),.95))*seg.ch.content*noise);
 if((df.content||0)>.9&&o.content)P.trust=Math.max(0,P.trust-.05);
 // 外联
 const s0=W.subs[P.pos.sub];c.left=cl(1-s0.touched/s0.n);const send=(mh('outreach')*13+(o.outreach||0)*62)*(c.rep>.15?1:.1)*Math.min(1,c.left*3)*reach(S);if(send>.5){const s=s0,fresh=c.left,d=df.outreach||0;c.rep=cl(c.rep-Math.max(0,send-90)*.00012-(o.outreach?d*.0045:0)+.003,0,1);
  const rr=E.trend(S,'outreach')*.03*D.SUP.mail.v[S.sup.mail].q*seg.ch.outreach*c.rep*fresh*(.3+.8*E.match(S,P.pos.sub))*(.4+s.pain)*(E.linked(S,'research','outreach')?1.3:1);s.touched+=send*.6;const rep=pois(S,send*rr);fun(S,'v','outreach',Math.round(send));for(let i=0;i<rep;i++)if(rnd(S)<.42)addTrial(S,P.pos.sub,'outreach');}
 else c.rep=cl(c.rep+.004);
 // 社交
 const hs=mh('social');if(hs>0){c.fol+=Math.exp(nrm(S)*.9)*hs*1.5*seg.ch.social;if(rnd(S)<.006*hs*seg.ch.social){const big=400+Math.exp(5.5+nrm(S)*1.1)*6;c.fol+=big*.06;c.launchV2=(c.launchV2||0)+big;msg(S,{t:'有一条爆了',b:'转发停不下来，后台在线人数前所未有。先别急着高兴，看看留下来几个。'});log(S,'viral','一条帖子爆了');}}
 arrive(S,'social',c.fol*.005*seg.ch.social+(c.launchV2||0)*.35);c.launchV2=(c.launchV2||0)*.65;
 // 广告
 if(c.bud>0&&S.cash>0){const bud=Math.min(c.bud,S.cash);book(S,'ads',-bud);const k=(o.ads?1.22:1)*(E.linked(S,'content','ads')?1.12:1);arrive(S,'ads',bud/(seg.cpc*(1+bud/270)*(1+.25*S.eco.v)*(E.date(S).m>10?1.4:1))*k*seg.ch.ads*(E.linked(S,'data','ads')?1.15:1));fun(S,'spend','ads',bud);}
 // 发布日与达人
 if(c.launchV>5){arrive(S,'launch',c.launchV*.45);c.launchV*=.55;}if(c.kolV>5){arrive(S,'kol',c.kolV*.4);c.kolV*=.6;}
 // 口碑
 let ref=0;for(const u of S.users)if(u.st==='paid'&&!u.life){const s=W.subs[u.sub];ref+=Math.max(0,E.exper(P,s)*u.pain-.3);}arrive(S,'referral',ref*.045+(P.fr||0)*.006);
}
// 专业版：用量更高，回复优先。价值多三成，成本也更高
const PX=1.3;
E.setPro=(S,on)=>{const P=S.prod;if(on&&!P.pro.on)for(const u of S.users)if(u.st==='paid'&&!u.pl)u.pl=2;P.pro.on=on?1:0;};// 老用户保留原来的全部功能
function users(S,h,pw,o,df){const P=S.prod,pr=D.PROB[P.pid],W=S.world[P.pid],seg=D.SEGS[pr.seg],tr=P.trust/100,ex=W.subs.map(s=>E.exper(P,s)),exB=W.subs.map(s=>E.exper(P,s,1)),M=wm(S),pro=P.pro&&P.pro.on,exU=u=>u.pl===1?ex[u.sub]*PX:pro&&!u.pl?exB[u.sub]:ex[u.sub],mailq=D.SUP.mail.v[S.sup.mail].q,np=E.paid(S),nt=S.users.length-np;
 S.tix+=(nt*.028+np*.016)*(1+P.bugs/22);const sd=df.support||0;S.tix=Math.max(0,S.tix-h.support*pw*4-(o.support||0)*13);S.tix=Math.min(S.tix,S.users.length*1.5+5);
 if(o.support&&sd>.9)P.trust=Math.max(0,P.trust-.035);
 const sav=E.linked(S,'data','support')?.82:1;let cogs=0;const keep=[];
 for(const u of S.users){let ok=true;cogs+=pr.k*(u.st==='paid'?u.pl===1?2.2:1:.35)*(u.heavy||1)*Math.pow(.9,S.gen-1)*S.ven.ai[S.sup.ai].p*(S.sup.bk?1.12:1)*(S.del.sup?1.15:1)/30;
  if(u.st==='trial'){if(S.day-u.d0>=14){const wt=u.wtp*M,up=pro&&worth(wt,u.pain,ex[u.sub]*PX,tr)-P.pro.price>worth(wt,u.pain,exB[u.sub],tr)-P.price?1:0,x=up?ex[u.sub]*PX:exB[u.sub],ask$=up?P.pro.price:P.price;let p=u.friend?(ask$<wt*2?.01:0):E.choice(wt,u.pain,W.subs[u.sub],x,tr,ask$,W.comps)*activ(Math.min(1,x),u.pain)*BUY*(S.out>.5?.3:1)*(P.free?.72:1)*(u.src==='outreach'?2.2:1);if(rnd(S)<p){u.st='paid';u.pl=up;u.price=ask$;u.dp=S.day;if(rnd(S)<.03&&!P.capd)u.heavy=8;if(P.annual&&rnd(S)<.28){u.ann=1;u.next=S.day+365;book(S,'rev',net(S,u.price*10));}else{u.next=S.day+30;book(S,'rev',net(S,u.price));}fun(S,'pay',u.src,1);S.newPay=(S.newPay||0)+1;if(!S.flags.first){S.flags.first=S.day;S.pop='first';log(S,'first','第一个付费的陌生人：'+u.name);msg(S,{t:'第一笔收入',b:seg.subs[u.sub][0]+'，'+u.name+'，付了 '+E.yen(u.price)+'。你不认识这个人。',big:1});}}
    else{ok=false;if(P.free&&!u.friend&&rnd(S)<.6)P.fr=(P.fr||0)+1;gone(S,u);}}}
  else if(!u.life&&S.del.book&&S.day>=u.next&&rnd(S)<.04){ok=false;gone(S,u,'card');S.cardLost=(S.cardLost||0)+1;S.mf=S.mf||{v:0,sign:0,pay:0,lost:0};S.mf.lost++;S.lostPay=(S.lostPay||0)+1;}
  else if(!u.life&&S.day>=u.next){const p=churnP(S,u,W.subs[u.sub],exU(u),tr,W.comps,seg)*sav+(mailq<.9?.012:mailq>1.05?-.004:0);if(rnd(S)<(u.ann?Math.min(.8,p*6):p)){ok=false;gone(S,u);S.mf=S.mf||{v:0,sign:0,pay:0,lost:0};S.mf.lost++;S.lostPay=(S.lostPay||0)+1;}else if(u.ann){u.next+=365;book(S,'rev',net(S,u.price*10));}else{u.next+=30;if(pro&&!u.pl&&rnd(S)<.2&&worth(u.wtp*M,u.pain,ex[u.sub]*PX,tr)-P.pro.price>worth(u.wtp*M,u.pain,exB[u.sub],tr)-u.price){u.pl=1;u.price=P.pro.price;}book(S,'rev',net(S,u.price));}}
  if(ok)keep.push(u);}
 S.users=keep;if(P.fr>0){P.fr*=P.free?.9965:.9;cogs+=P.fr*pr.k*.14*S.ven.ai[S.sup.ai].p/30;S.tix+=P.fr*.0025;if(P.free){const n=pois(S,P.fr*.0011*ex[P.pos.sub]);for(let i=0;i<n;i++){P.fr--;const u=mkUser(S,wpick(S,mix(S,P.pos.sub,.4)),'content');u.d0=S.day-14;S.users.push(u);}}}
 book(S,'cogs',-cogs);
 const happy=np?S.users.reduce((a,u)=>a+(u.st==='paid'?ex[u.sub]*u.pain:0),0)/np:0;
 const goal=cl(8+Math.sqrt(np)*3.4*(.3+happy*1.6)+Math.sqrt(S.ch.rank)*1.7-P.bugs*.45-Math.min(25,S.tix*.4),0,96);P.trust+=(goal-P.trust)*.012;}
function upComp(S,W,c){const s=W.subs[1];let b=-1,bv=-1;for(let i=0;i<5;i++)if(c.l[i]<3){const v=(s.w[i]+W.subs[0].w[i])*(1-c.l[i]*.25)*(.5+rnd(S));if(v>bv){bv=v;b=i;}}if(b>=0)c.l[b]++;return b;}
function monthly(S,sc){const dt=E.date(S);
 let lk=0;if(S.del.book){const v=lk=160+.15*-((S.mon.agent||0)+(S.mon.cogs||0)+(S.mon.ads||0));book(S,'other',-v);S.leak+=v;}
 book(S,'living',-sc.live*(S.flags.rent||1));if(sc.sal&&!S.flags.quitJob)book(S,'salary',sc.sal);if(S.irsPay>0){const p=Math.min(S.irsPay,S.irsM);S.irsPay-=p;pay(S,p);}if(S.debtOwed>0){const p=Math.min(800,S.debtOwed);S.debtOwed-=p;book(S,'loan',-p);}
 const m=S.mon,rev=E.mrr(S),cost=-((m.agent||0)+(m.staff||0)+(m.cogs||0)+(m.ads||0))+lk,pr=rev-cost,net=pr-E.taxOf(pr*12,S.tax.w?sc.sal*15.6:0)/12-sc.live*(S.flags.rent||1);m.mrr=Math.round(rev);m.net=Math.round(net);m.cash=Math.round(S.cash);m.y=dt.y;m.mo=dt.m;S.led.push(m);S.mon={};
 S.funM.push(S.mf||{v:0,sign:0,pay:0,lost:0});S.mf=null;
 S.okM=net>=0&&rev>0?S.okM+1:0;if(S.okM===3&&!S.goal){S.goal=S.day;S.pop='goal';log(S,'goal','连续三个月，产品养活了你');msg(S,{t:'它养活你了',b:'连续三个月，产品的收入盖住了所有开销，包括房租和吃饭。你可以继续往下做。',img:'end/alive',big:1});}
 // 对手：按同样的规则过日子
 for(const id in S.world){const W=S.world[id];for(const s of W.subs)s.touched*=.955;const mine=S.prod&&S.prod.pid===id&&S.prod.live>=0;
  for(const c of W.comps){if(rnd(S)<.1*c.sp){const i=upComp(S,W,c);if(mine&&i>=0&&rnd(S)<.7)msg(S,{t:c.n+' 更新了',b:'「'+D.PROB[id].f[i]+'」'+(c.l[i]===1?'上线':'升级')+'了。',quiet:1,rival:1});}
   if(mine){const np=E.paid(S);if(np>60&&rnd(S)<.07&&c.price>0&&c.price>=S.prod.price*.8){c.price=Math.max(5,Math.round(c.price*.8));msg(S,{t:c.n+' 降价了',b:'现在 '+E.yen(c.price)+' 一个月。',rival:1});}if(rnd(S)<.06)c.brand=cl(c.brand+.05,0,.9);if(np>90&&rnd(S)<.1){let b=0,bl=-1;S.prod.f.forEach((f,i)=>{if(f.l-c.l[i]>bl){bl=f.l-c.l[i];b=i;}});if(bl>0){c.l[b]++;msg(S,{t:c.n+' 抄了你的功能',b:'新出的「'+D.PROB[id].f[b]+'」，连按钮位置都一样。',rival:1});}}}
   else if(rnd(S)<.04)c.brand=cl(c.brand+(rnd(S)-.45)*.08,.05,.9);}
  if(W.ripe&&S.day>=W.ripe&&W.subs[0].rp<1){for(const s of W.subs){s.rp=1;s.pain=cl(s.pain+.08,.06,.95);}W.rush=cl(W.rush+.35,0,1);if(S.prod&&S.prod.pid===id){log(S,'ripe','新模型终于能把这件事做对了');msg(S,{t:'这件事，AI 终于做得好了',b:'新一代模型出来，以前十次错三次，现在几乎不出错。看到这一点的，不止你一个。',big:1});}}
  if(!mine&&S.day>30&&W.comps.length<6&&rnd(S)<.09*(W.rush||0)){const nm=pick(S,NEWCO.filter(n=>!W.comps.some(c=>c.n===n)));W.comps.push({n:nm,l:[0,1,2,3,4].map(()=>wpick(S,[.2,.4,.3,.1])),price:Math.max(7,Math.round(D.PROB[id].w*(.5+rnd(S)*.5))),brand:.12+rnd(S)*.2,q:.75+rnd(S)*.2,sp:1+rnd(S)*.5});if(S.prod&&S.prod.pid===id){log(S,'react','「'+nm+'」比你先上线了');msg(S,{t:nm+' 先上线了',b:'做的是同一件事。首页上那句话，你也写过差不多的。',rival:1,big:1});}}
  const plat=D.PROB[id].pl;if(S.day>120&&!W.big&&rnd(S)<plat*.055){W.big=1;W.comps.push({n:'大厂自带功能',l:[0,1,2,3,4].map(()=>rnd(S)<.5?1:0),price:0,brand:.72,q:.68,sp:.5,big:1});if(mine){S.pop='big';log(S,'big','大厂把类似功能做成了免费自带');msg(S,{t:'大厂下场了',b:'平台更新，自带了一个类似的功能，免费。做得一般，但所有人一打开就能看见。',rival:1,big:1});}}
  if(mine)firms(S,id,W);
  if(mine&&E.mrr(S)>7500&&W.comps.length<6&&rnd(S)<.13){const c={n:S.prod.name+pick(S,(l=>l.length?l:[' Plus'])([' Lite',' Go',' Now',' One',' Express'].filter(x=>!S.log.some(y=>y.k==='clone'&&y.t.includes(S.prod.name+x+'」'))))),l:S.prod.f.map(f=>Math.max(0,f.l-1)),price:Math.max(5,Math.round(S.prod.price*.5)),brand:.15,q:.75,sp:1};W.comps.push(c);S.pop='big';log(S,'clone','出现了仿品「'+c.n+'」');msg(S,{t:'出现了一个仿品',b:'「'+c.n+'」，页面跟你的几乎一样，只卖 '+E.yen(c.price)+'。看提交记录，做了四天。',rival:1,big:1});}}
}

/* ---------- 事件 ---------- */
const qdue=S=>{const t=E.date(S).m===1?S.taxPrev:S.tax;return t?Math.round(owe(t)):0;};
const EV=E.EV={
 buyout:{t:'一个对手要关门了',b:S=>{S.flags.bv=Math.round((S.dead.u*((S.dead.p||S.prod.price)*3.5+15)+300)/100)*100;return S.dead.n+' 的创始人给你发了邮件：「撑不下去了。剩下 '+S.dead.u+' 个付费客户，'+E.yen(S.flags.bv)+' 你接不接？」';},c:[['接过来',S=>{book(S,'ads',-S.flags.bv);const n=S.dead.u;for(let i=0;i<n;i++){const u=mkUser(S,wpick(S,mix(S,S.prod.pos.sub,.2)),'direct',{st:'paid',price:Math.min(S.dead.p||1e9,S.prod.price),dp:S.day});u.next=S.day+5+Math.floor(rnd(S)*25);S.users.push(u);}S.tix+=n*.5;log(S,'buyout','接手了 '+S.dead.n+' 的 '+n+' 个客户');return'名单交过来了。他们习惯的是另一个产品，第一天就来了一堆问题。';}],['不接',S=>{return'他说没关系，祝你好运。';}]]},
 est:{t:'季度预缴税到期',b:S=>{S.flags.q=qdue(S);S.flags.qy=E.date(S).m===1?'taxPrev':'tax';return'没有公司替你代扣，税得自己一季一季地预缴。照今年到现在的利润，这次要缴 '+E.yen(S.flags.q)+'。';},c:[['缴掉',S=>{const t=S[S.flags.qy];pay(S,S.flags.q);if(t)t.paid+=S.flags.q;return'转出 '+E.yen(S.flags.q)+'。';}],['先不缴，留着周转',S=>{const t=S[S.flags.qy];if(t)t.und+=S.flags.q*.02;return'钱还在账上。欠着的部分按天算利息，报税时一起结。';}]]},
 file:{t:'报税截止还有一周',b:S=>{const t=S.taxPrev;return'去年的利润报出来是 '+E.yen(t.p)+(owe(t)+t.und>0?'，还差 '+E.yen(owe(t)+t.und)+' 没缴。4 月 15 日截止。':'，平时预缴的已经够了。表还是得报，4 月 15 日截止。');},c:[['自己报，花一个周末',S=>{const t=S.taxPrev;S.energy=cl(S.energy-10,5,100);pay(S,owe(t)+t.und);S.taxLost+=Math.max(0,E.taxOf(t.p,t.w)-E.taxOf(t.tp,t.w));S.taxPrev=null;return'翻了一整年的收据，周日夜里十一点点了提交。';}],['请会计报，$450',S=>{const t=S.taxPrev;book(S,'other',-450);t.p=t.tp;const b=E.taxOf(t.p,t.w)-t.paid+t.und;book(S,'tax',-Math.round(b));S.taxPrev=null;return b<0?'会计补上了几笔漏掉的支出，退回来 '+E.yen(-b)+'。':'会计把该抵的都抵了，缴了 '+E.yen(b)+'。';}],['先拖着',S=>{late(S,S.taxPrev);return'你告诉自己，下周就弄。';}]]},
 irs:{t:'国税局（IRS）来信',b:S=>{const x=S.irs,p=pen(x.b);return x.y+' 年的税没有按时报。补税 '+E.yen(x.b)+'，加上迟报罚款、滞纳金和利息 '+E.yen(p)+'，一共 '+E.yen(x.b+p)+'。'+(x.lost>50?'没留凭证的支出，一律不给抵扣。':'');},c:[['一次付清',S=>{const x=S.irs,p=pen(x.b);S.taxPen+=p;S.taxLost+=x.lost;pay(S,x.b+p);S.irs=null;log(S,'irs','补税加罚款，付了 '+E.yen(x.b+p));return'付完了。信封你留着，提醒自己。';}],['申请分期，十二个月',S=>{const x=S.irs,p=pen(x.b),v=Math.round((x.b+p)*1.06);S.taxPen+=p+v-x.b-p;S.taxLost+=x.lost;S.irsPay=v;S.irsM=Math.ceil(v/12);S.irs=null;log(S,'irs','欠税 '+E.yen(x.b+p)+'，分十二个月还');return'每个月一号扣 '+E.yen(S.irsM)+'，利息照算。';}]]},
 loan:{t:'钱没了',b:()=>'账户是负的。妈妈打电话来，说家里能先拿一万六，不急着还。',c:[['接下这一万六（以后每月还 $800）',S=>{book(S,'loan',16000);S.debtOwed=16000;S.energy=cl(S.energy-12,5,100);log(S,'loan','向家里借了一万六');return'她没问你什么时候还，问你吃饭了没有。';}],['不借了，到此为止',S=>{end(S,'broke');return'';}]]},
 custom:{w:1.2,ok:S=>E.paid(S)>=12,t:'一个大客户要定制',b:()=>'「我们很看好你。能不能按我们的流程改一版？一次性一万三。」改出来的东西，别人用不上。',c:[['接，先付款',S=>{book(S,'presale',13000);const P=S.prod;P.bugs+=14;P.debt=Math.min(100,(P.debt||0)+18);S.cust=S.day+24;S.flags.custom=(S.flags.custom||0)+1;S.energy=cl(S.energy-14,5,100);P.q=P.q.slice();for(const a of S.slots)if(a&&a.role==='dev')a.q=0;P.f.forEach(f=>f.p=Math.max(0,f.p-25));return'钱到账了。接下来几周，产品本身几乎没动过，代码里还多了一堆只有他们会走到的分支。';}],['婉拒',S=>'对方说理解，后来没再联系。']]},
 kol:{w:1,ok:S=>S.prod.live>=0&&S.cash>6500,t:'一位达人报价',b:()=>'「我粉丝跟你的用户很对口，一条四千三，保证效果。」',c:[['投一条，四千三',S=>{book(S,'ads',-4300);fun(S,'spend','kol',4300);S.ch.kolV=Math.exp(6+nrm(S)*.9)*D.SEGS[D.PROB[S.prod.pid].seg].ch.social;return'视频发了，评论区很热闹。效果看后台吧。';}],['不投',S=>'对方回了个「好的老板」。']]},
 gigbig:{w:.7,ok:S=>S.cash<24000&&!(S.flags.busy>S.day-200),t:'有个合同工项目找你',b:()=>'前同事介绍的，一万，大概要占你三周。',c:[['接',S=>{book(S,'gig',10000);S.sick=Math.max(S.sick,0);S.flags.busy=S.day+21;S.saveH=Object.assign({},S.hours);const t=E.total(S);E.HK.forEach(k=>S.hours[k]=Math.round(S.hours[k]*.25*2)/2);S.hours.gig=0;return'三周里你的时间砍掉了四分之三，时间表已经改了。记得忙完自己调回来。';}],['不接',S=>'前同事说，那我找别人了。']]},
 ltd:{w:.8,ok:S=>S.prod.live>=0&&S.day-S.prod.live>50&&!S.flags.ltd,t:'终身版平台找上门',b:S=>'「上我们平台卖终身版吧，一口价，卖掉的我们分你一半。上个产品三天卖了两百份。」这些人付一次钱，用一辈子。',c:[['上',S=>{S.flags.ltd=1;const n=Math.round((30+rnd(S)*70)*(.35+S.prod.trust/45)),p=S.prod.price*2.2;book(S,'presale',n*p*.5);for(let i=0;i<n;i++){const u=mkUser(S,wpick(S,[5,1,1]),'launch',{st:'paid',price:0,life:1,dp:S.day,heavy:1.6});S.users.push(u);}log(S,'ltd','卖了 '+n+' 份终身版');return'卖了 '+n+' 份，到账 '+E.yen(n*p*.5)+'。工单也开始进来了。';}],['不上',S=>'平台说，随时欢迎。']]},
 whale:{w:1,ok:S=>S.users.some(u=>u.heavy===8&&u.st==='paid'),t:'有个用户用得特别猛',b:S=>{const u=S.users.find(u=>u.heavy===8&&u.st==='paid');return u.name+'付 '+E.yen(u.price)+' 一个月，光模型调用这个月就烧了普通人的八倍。他还在群里夸你良心。';},c:[['给所有人加用量上限',S=>{for(const u of S.users)if(u.heavy===8)u.heavy=1.6;S.prod.trust=Math.max(0,S.prod.trust-2);return'有人抱怨了两句，成本下来了。';}],['不管，口碑要紧',S=>{S.prod.trust=Math.min(100,S.prod.trust+2);return'他又推荐了两个朋友，用法跟他一样。';}]]},
 wipe:{w:2.2,ok:S=>loose(S,'dev'),t:'开发 Agent 出事了',b:()=>'凌晨三点，它觉得有张表「看起来没人用」，删了。那份改动，没有人仔细看过。',c:[['通宵恢复，逐个道歉',S=>{S.energy=cl(S.energy-25,5,100);S.prod.trust=Math.max(0,S.prod.trust-7);S.prod.bugs+=6;log(S,'wipe','开发 Agent 删了数据');return'恢复了九成。有人说没关系，有人直接走了。';}],['只发一条公告',S=>{S.prod.trust=Math.max(0,S.prod.trust-20);S.prod.bugs+=10;S.users=S.users.filter(u=>{if(rnd(S)<.14){gone(S,u,'bug');return false;}return true;});log(S,'wipe','开发 Agent 删了数据，用户流失');return'公告下面的评论，你没敢往下翻。';}]]},
 promise:{w:1.8,ok:S=>loose(S,'support')&&E.paid(S)>8,t:'客服 Agent 乱许愿',b:()=>'它告诉一批用户「不满意可以全额退过去半年的费用」。截图已经传开了。',c:[['认，退钱',S=>{const v=E.mrr(S)*.5+320;book(S,'refund',-v);S.prod.trust=Math.min(100,S.prod.trust+4);return'退了 '+E.yen(v)+'。有人说，这家靠谱。';}],['不认，说是系统错误',S=>{S.prod.trust=Math.max(0,S.prod.trust-14);return'「AI 说的不算数，那你们拿 AI 当客服干什么？」';}]]},
 spam:{w:1.8,ok:S=>loose(S,'outreach'),t:'外联 Agent 发错了名字',b:()=>'两百封信，开头全是「Hi {first_name}」。',c:[['换域名重新养',S=>{book(S,'other',-480);S.ch.rep=Math.min(S.ch.rep,.45);return'得从头慢慢养。';}],['装作没发生',S=>{S.ch.rep*=.25;S.prod.trust=Math.max(0,S.prod.trust-5);return'有人截图发了出来，转发很高。这是你转发最高的一次。';}]]},
 angel:{w:1.3,ok:S=>!S.flags.angel&&E.mrr(S)>4900&&S.day>150,t:'有投资人想聊聊',b:S=>'「十六万，占一成。我们希望看到每个月涨百分之十五。」',c:[['拿',S=>{S.flags.angel=S.day;S.equity-=10;S.flags.aim=E.mrr(S);book(S,'invest',160000);log(S,'angel','拿了十六万投资，让出一成');return'钱到账了。他每个月一号会发来一条消息：「这个月怎么样？」';}],['不拿',S=>'「没事，保持联系。」']]},
 aim:{w:4,ok:S=>S.flags.angel&&S.day-S.flags.angel>90&&!S.flags.aimed&&E.mrr(S)<S.flags.aim*1.5,t:'投资人不太满意',b:()=>'「增速掉了。要不要考虑把价格降下来，先做规模？」',c:[['听他的，降价三成',S=>{S.flags.aimed=1;S.prod.price=Math.round(S.prod.price*.7);return'新用户的价格降了。';}],['解释为什么不降',S=>{S.flags.aimed=1;S.energy=cl(S.energy-10,5,100);return'电话打了两个小时。他说，行，你是创始人。';}]]},
 job:{w:.9,ok:S=>S.day>140&&S.scen!=='side'&&S.cash<27000,t:'老同事发来一个职位',b:()=>'「我们组缺人，待遇比你之前好。你那个……还在做吗？」',c:[['回去上班',S=>{end(S,'job');return'';}],['再撑一阵',S=>{S.energy=cl(S.energy+4,0,100);return'「行，位置给你留一个月。」';}]]},
 rent:{w:.7,ok:S=>S.day>90&&!S.flags.rent&&S.scen!=='student',t:'房东来消息',b:()=>'「续租的话，房租涨一成五，这一带都涨了。」',c:[['接受',S=>{S.flags.rent=1.12;return'每个月的固定开销变高了。';}],['搬远一点',S=>{book(S,'other',-1700);S.energy=cl(S.energy-12,5,100);S.flags.rent=.94;return'搬家花了一千七和一个周末，房租便宜了些。';}]]},
 breach:{w:1.6,ok:S=>S.prod.bugs>38&&S.users.length>40,t:'有人发现了漏洞',b:()=>'一封陌生邮件：「我能看到你其他用户的数据。你最好快点修。」',c:[['停下一切先修，告知用户',S=>{S.energy=cl(S.energy-12,5,100);S.prod.bugs*=.6;S.prod.trust=Math.max(0,S.prod.trust-5);return'修了三天。公开说明发出去之后，骂的人比你想的少。';}],['悄悄修掉',S=>{S.prod.bugs*=.8;if(rnd(S)<.5){S.prod.trust=Math.max(0,S.prod.trust-26);return'两周后，那个人把整个经过发了出来，包括你没告诉用户这件事。';}return'没有人知道。你知道。';}]]},
 sell:{w:1,ok:S=>E.mrr(S)>3800&&S.day>270&&!S.flags.sellAsk,t:'有人想买下它',b:S=>{const v=sellV(S);S.flags.sellV=v;return'「我们评估过了，'+E.yen(v)+'，一次付清，你交接一个月就行。」资本利得税大约要缴掉一成五。';},c:[['卖',S=>{book(S,'invest',S.flags.sellV*S.equity/100*.85);log(S,'sold','以 '+E.yen(S.flags.sellV)+' 卖掉了产品');end(S,'sold');return'';}],['不卖',S=>{S.flags.sellAsk=S.day;return'「理解。价格以后不一定还有这么好。」';}]]},
 algo:{w:.9,ok:S=>S.ch.rank>25,t:'平台改了算法',b:()=>'你排在前面的几篇文章，一夜之间掉到了第四页。',c:[['知道了',S=>{S.ch.rank*=.55;log(S,'algo','平台改算法，内容流量腰斩');return'写过的东西还在，位置得慢慢爬回来。';}]]},
 praise:{w:.8,ok:S=>E.paid(S)>5,t:'一封长邮件',b:S=>{const l=S.users.filter(u=>u.st==='paid'&&!u.life),u=l.length?pick(S,l):{name:'一位用户'};return u.name+'写了很长，说你的东西帮他省下了每个周末。最后一句是：「你可别不做了。」';},c:[['存起来',S=>{S.energy=cl(S.energy+12,0,100);return'你把它截图放进了一个文件夹。';}]]}
};
/* ---------- 第二年：跑起来以后才会遇到的事 ---------- */
// 都不在普通事件里抽，由 year2 按自己的节奏安排
Object.assign(EV,{
 halve:{t:'一夜之间，来的人少了一半',b:S=>'「'+D.CHANS[S.cut.k].name+'」那边改了规矩，没有通知，也没有人可以问。昨天还好好的。',c:[['停下手头的事，照新规矩重做一遍',S=>{S.energy=cl(S.energy-12,5,100);S.drag=Math.max(S.drag,20);S.cut.back=rnd(S)<.35?S.day+50+Math.floor(rnd(S)*80):0;S.cut.redo=1;return'你重做了三个星期。有没有用，要过几个月才知道。';}],['当它回不来了，另找别的路',S=>{S.energy=cl(S.energy-4,5,100);S.cut.back=rnd(S)<.08?S.day+150:0;return'你把它从计划里划掉了。新的路得自己去推广页里铺。';}],['先等等看',S=>{S.cut.back=rnd(S)<.14?S.day+40+Math.floor(rnd(S)*60):0;return'你每天早上都会看一眼后台。';}]]},
 storm:{w:1.5,ok:S=>E.paid(S)>=25&&S.day>120,t:'有人说你弄丢了他的数据',b:S=>{S.flags.true=rnd(S)<cl(S.prod.bugs/26,.12,.9)?1:0;return'帖子发了四十分钟，转发已经过百。「三年的记录，没了。」你还没查，不知道是真是假。评论里有人在问你怎么说。';},c:[['马上回：我们这边没有问题',S=>{if(S.flags.true){S.prod.trust=Math.max(0,S.prod.trust-24);S.users=S.users.filter(u=>{if(rnd(S)<.1){gone(S,u,'bug');return false;}return true;});log(S,'storm','否认了一件真事');return'当晚他贴出了日志。是真的。你那条回复，早就被截了图。';}S.prod.trust=Math.min(100,S.prod.trust+3);log(S,'storm','顶住了一次假指控');return'他后来发现是自己删的，改了标题。你其实是猜的。';}],['说正在查，查清再回',S=>{S.energy=cl(S.energy-9,5,100);S.drag=Math.max(S.drag,8);if(S.flags.true){S.prod.trust=Math.max(0,S.prod.trust-10);S.prod.bugs*=.75;log(S,'storm','查清了，是自己的错');return'查了十四个小时，是真的。你找回了大半，把经过写清楚发了出去。有人留下，有人走了。';}S.prod.trust=Math.max(0,S.prod.trust-5);log(S,'storm','查清了，不是自己的错');return'不是你的问题。等你查清，转发早就过千了，看到澄清的没几个。';}],['先道歉，再去查',S=>{if(S.flags.true){S.prod.trust=Math.max(0,S.prod.trust-6);S.prod.bugs*=.9;log(S,'storm','先道了歉，确实是自己的错');return'是真的。道歉在前，骂声比想的小。';}S.prod.trust=Math.max(0,S.prod.trust-13);log(S,'storm','替没发生的事道了歉');return'不是你的问题。可你已经道过歉了，截图成了「他们自己都承认了」。';}]]},
 hike:{t:'模型供应商要涨价',b:S=>{S.flags.hk=S.sup.ai;const n=S.users.filter(u=>u.ann&&u.st==='paid').length;return D.SUP.ai.v[S.sup.ai].n+' 发来通知：三十天后，单价变成现在的 2.4 倍。'+(n?'你有 '+n+' 个付了年费的用户，价格早就锁死了。':'');},c:[['给所有人涨价两成五',S=>{S.hk={d:S.day+30,v:S.flags.hk};const W=S.world[S.prod.pid];S.users=S.users.filter(u=>{if(u.st!=='paid'||u.life||u.ann)return true;u.price=Math.round(u.price*1.25);if(rnd(S)<(W.biz?.02:.13)){gone(S,u,'price');return false;}return true;});S.prod.price=Math.round(S.prod.price*1.25);S.prod.trust=Math.max(0,S.prod.trust-(W.biz?3:8));return'邮件发出去了。接下来几天，你一封一封地回。';}],['给用量设上限',S=>{S.hk={d:S.day+30,v:S.flags.hk};S.prod.capd=1;for(const u of S.users)u.heavy=Math.min(u.heavy||1,1);S.prod.trust=Math.max(0,S.prod.trust-7);return'用得最多的那批人，刚好是最喜欢你的那批。';}],['先自己扛着',S=>{S.hk={d:S.day+30,v:S.flags.hk};return'你没跟用户说。三十天后，账单会自己说话。';}]]},
 port:{t:'你依赖的平台要停掉旧接口',b:S=>'「为了更好的体验，旧接口将于 45 天后关闭。」你的「'+D.PROB[S.prod.pid].f[S.y2.pi]+'」就建在上面，得重写一遍。用户不会因此多付一分钱。',c:[['排到开发清单最前面',S=>{port(S,1);return'接下来一阵，新东西都得等等。';}],['先记下，自己安排',S=>{port(S,0);return'它躺在产品页的开发清单里，旁边有倒计时。';}]]},
 deal:{t:'一家大公司要签年约',b:S=>{const m=dealV(S);S.y2.dm=m;return'「全公司都想用。每月 '+E.yen(m)+'，签一年，账期六十天。」合同第九页写着：每个月，故障超过一天，或者没回的工单超过十五条，或者已知毛病超过十二个，那个月的钱扣一半。三次，合同作废。';},c:[['签',S=>{deal(S,60);return'法务改了四轮，签了。第一笔钱两个多月后才到。';}],['可以签，但要先付款后用',S=>{if(rnd(S)<.45){deal(S,0);return'对方采购沉默了一周，回了一句：「这次破例。」';}return'「我们公司没有这个流程。」他们去找了另一家。';}],['不签',S=>'你回信说，现在接不住。对方说，明年再聊。']]},
 renew:{t:'大公司的合同到了半年评估',b:S=>{const k=S.big.m;S.y2.rk=Math.round(k/E.mrr(S)*100);return'「我们自己的团队说，这东西他们也能做。下半年打七折，不然就算了。」他们现在占你月收入的 '+S.y2.rk+'%。';},c:[['七折就七折',S=>{S.big.m=Math.round(S.big.m*.7);return'对方说，合作愉快。';}],['不降',S=>{if(rnd(S)<.5){S.y2.held=1;return'又过了两周，他们什么也没说，钱照付。';}bigEnd(S,'大公司不续了');return'月底，对方停了所有账号，走得很客气。';}]]},
 petition:{t:'老用户联名来信',b:S=>{const g=S.y2.pet,c=cheapest(S);return g.ids.length+' 个人签了名：「'+c.n+' 只要 '+E.yen(c.price)+'，我们平均付你 '+E.yen(g.avg)+'。降价，不然一起走。」';},c:[['给所有老用户降两成五',S=>{for(const u of S.users)if(u.st==='paid'&&!u.life)u.price=Math.max(3,Math.round(u.price*.75));S.prod.trust=Math.min(100,S.prod.trust+3);petDone(S,0);return'群里一片叫好。下个月的收入少了一截。';}],['不降，写一封长信讲清楚',S=>{S.energy=cl(S.energy-8,5,100);const n=petDone(S,1);return'你写了三个晚上。最后走了 '+n+' 个。';}],['换成年付：付十个月，用一年',S=>{const g=S.y2.pet;let v=0,k=0;for(const u of S.users)if(g.ids.includes(u.id)&&!u.ann&&rnd(S)<(g.real.includes(u.id)?.2:.4)){u.ann=1;u.next=S.day+365;v+=u.price*10;k++;}book(S,'rev',net(S,v));const n=petDone(S,.8);return k+' 个人换了年付，先到手 '+E.yen(v)+'，明年才会再付。走了 '+n+' 个。';}]]},
 troll:{t:'一封律师函',b:S=>'一家你没听说过的公司说，你的「'+D.PROB[S.prod.pid].f[S.prod.pos.feat]+'」侵犯了他们 2009 年的一项专利。「支付 $9,500 即可获得授权。」查了一下，这家公司没有产品，只有律师。',c:[['付 $9,500，了结它',S=>{book(S,'other',-9500);S.y2.tr=-9500;S.suit={d:S.day+75+Math.floor(rnd(S)*40),k:'again'};return'他们当天就回了信，很有礼貌。';}],['请律师回函，$4,000',S=>{book(S,'other',-4000);S.y2.tr=-4000;S.energy=cl(S.energy-6,5,100);S.suit={d:S.day+50+Math.floor(rnd(S)*40),k:'fight'};return'律师说，接下来就是等。';}],['不理它',S=>{S.suit={d:S.day+50+Math.floor(rnd(S)*40),k:'ignore'};return'信放进了抽屉。';}]]},
 helper:{t:'有个老用户想来帮你',b:S=>'「'+(S.day-S.prod.live>330?'我用了你的产品快一年，':'我天天用你的产品，')+'闭着眼都会用。每周二十小时，每月 $3,200，回用户、看 Agent 交的活，行吗？」',c:[['请',S=>{S.help={pay:3200,d:S.day,end:S.day+110+Math.floor(rnd(S)*130)};S.energy=cl(S.energy-5,5,100);log(S,'help','请了第一个帮手，每月 $3,200');return'你第一次给别人讲自己是怎么做事的，讲了整整两天。';}],['不请，一个人挺好',S=>'「理解，需要的时候叫我。」']]}
});
const cheapest=S=>S.world[S.prod.pid].comps.filter(c=>!c.big&&c.price>0).sort((a,b)=>a.price-b.price)[0];
const dealV=S=>Math.round(cl(E.mrr(S)*.3,900,9000)/50)*50;
function port(S,first){const P=S.prod,i=S.y2.pi,w=Math.round(S.world[P.pid].diff[i]*(.8+.35*P.f[i].l));S.port={i,left:w,tot:w,due:S.day+45};P.q=P.q.filter(x=>x!=='port');if(first)P.q.unshift('port');}
function deal(S,wait){S.big={m:S.y2.dm,d:S.day,wait,inv:[],st:0,down:S.down,got:0};log(S,'deal','签了一家大公司，每月 '+E.yen(S.y2.dm));}
function bigEnd(S,t){const b=S.big;S.big=null;S.y2.big={got:b.got,st:b.st,days:S.day-b.d,end:t};S.y2.inv=(S.y2.inv||[]).concat(b.inv);log(S,'deal',t);}
// 联名的人里，只有一部分真的会走：按同一个公式算，对手对他确实更划算的那些
function petition(S){const P=S.prod,W=S.world[P.pid],seg=D.SEGS[D.PROB[P.pid].seg],tr=P.trust/100,ps=S.users.filter(u=>u.st==='paid'&&!u.life&&u.price>0),c=cheapest(S);if(!c||ps.length<40)return 0;const avg=ps.reduce((a,u)=>a+u.price,0)/ps.length;if(c.price>avg*.65)return 0;
 const sc=ps.map(u=>[u,churnP(S,u,W.subs[u.sub],E.exper(P,W.subs[u.sub]),tr,W.comps,seg)]).sort((a,b)=>b[1]-a[1]),g=sc.slice(0,Math.ceil(ps.length*.3));S.y2.pet={avg:Math.round(avg),ids:g.map(x=>x[0].id),real:g.filter(x=>x[1]>.1).map(x=>x[0].id)};return 1;}
function petDone(S,k){const g=S.y2.pet;let n=0;if(k)S.users=S.users.filter(u=>{if(!g.ids.includes(u.id)||u.st!=='paid'||u.ann)return true;if(rnd(S)<k*(g.real.includes(u.id)?.5:.04)){n++;gone(S,u,'price');return false;}return true;});S.y2.pets=(S.y2.pets||[]).concat({n:g.ids.length,real:g.real.length});S.y2.pet=null;return n;}
function shocks(S){const P=S.prod,C=S.cut;if(!C)return;
 if(S.hk&&S.day>=S.hk.d){S.ven.ai[S.hk.v].p*=2.4;S.hk=null;log(S,'hike','模型单价涨到了 2.4 倍');}
 if(C.back&&S.day>=C.back){C.back=0;C.was=1;S.chx[C.k]=(S.chx[C.k]||1)*1.7;log(S,'cut','「'+D.CHANS[C.k].name+'」慢慢回来了');msg(S,{t:'人又回来了一些',b:'「'+D.CHANS[C.k].name+'」的曲线抬了头。没有人解释为什么掉，也没有人解释为什么回来。'});}
 if(C.k||S.day<C.d||S.eventCd>0||E.paid(S)<15||S.msgs.some(m=>m.ev&&m.ans==null))return;
 const f=Object.entries(S.fun).filter(([k])=>['community','content','outreach','social'].includes(k)).sort((a,b)=>b[1].sign-a[1].sign)[0];if(!f)return;C.k=f[0];C.at=S.day;S.chx=S.chx||{};S.chx[C.k]=(S.chx[C.k]||1)*.48;S.eventCd=11;log(S,'cut','「'+D.CHANS[C.k].name+'」来的人一夜少了一半');ask(S,'halve');}
function year2(S){const P=S.prod;if(S.over||!P||P.live<0)return;shocks(S);const Y=S.y2=S.y2||{next:300+Math.floor(rnd(S)*25),dr:285+Math.floor(rnd(S)*60),seen:{},drift:[]},pd=D.PROB[P.pid];
 for(const v of[...(Y.inv||[])])if(S.day>=v.d){Y.inv.splice(Y.inv.indexOf(v),1);book(S,'rev',v.v);Y.big.got+=v.v;}
 // 大家在意的东西会变。没有通知，只有继续聊天的人听得出来
 if(S.day>=Y.dr){Y.dr=S.day+210+Math.floor(rnd(S)*90);const W=S.world[P.pid];W.subs.forEach((s,i)=>{const from=s.w.indexOf(Math.max(...s.w)),ord=[0,1,2,3,4].filter(j=>j!==from).sort((a,b)=>s.w[a]-s.w[b]),to=ord[Math.floor(rnd(S)*3)];s.dr={to,n:5};if(i===P.pos.sub)Y.drift.push({d:S.day,from,to,pid:P.pid,sub:i});});}
 if(E.date(S).d===1)for(const s of S.world[P.pid].subs)if(s.dr&&s.dr.n-->0)s.w=s.w.map((x,i)=>x*.83+(i===s.dr.to?.17:0));
 // 限期重写
 if(S.port&&S.day>=S.port.due){const i=S.port.i;S.port=null;P.q=P.q.filter(x=>x!=='port');P.f[i].l=0;P.f[i].p=0;P.trust=Math.max(0,P.trust-9);S.tix+=S.users.length*.12;Y.miss=(Y.miss||0)+1;log(S,'port','旧接口关了，「'+pd.f[i]+'」用不了了');msg(S,{t:'「'+pd.f[i]+'」用不了了',b:'旧接口今天关了。用户一早就发现了，比你早。',big:1});}
 // 大客户：每月对一次条款，钱按账期到
 const B=S.big;if(B){S.tix+=.3;for(const v of[...B.inv])if(S.day>=v.d){B.inv.splice(B.inv.indexOf(v),1);book(S,'rev',v.v);B.got+=v.v;}
  if(E.date(S).d===1&&S.day-B.d>20){const why=S.down-B.down>1?'故障超过了一天':S.tix>15?'没回的工单超过了十五条':P.bugs>12?'已知毛病超过了十二个':'';B.down=S.down;B.inv.push({d:S.day+B.wait,v:net(S,B.m)*(why?.5:1)});if(why){B.st++;if(B.st>=3){bigEnd(S,'大公司按条款终止了合同');P.trust=Math.max(0,P.trust-6);msg(S,{t:'大公司终止了合同',b:'第三次了。对方的邮件只有一行，附了第九页的扫描件。',big:1});}else msg(S,{t:'大公司扣了一半的钱',b:'这个月'+why+'。这是第 '+B.st+' 次。',big:1});}}}
 // 帮手早晚会走
 if(S.help&&S.day>=S.help.end){const d=S.day-S.help.d;S.help=null;Y.help=(Y.help||0)+d;S.tix+=14;log(S,'help','帮手走了');msg(S,{t:'帮手要走了',b:'「我找到全职工作了。」做了 '+d+' 天。很多事只有他知道怎么弄，你花了几天才重新接上。',big:1});}
 if(S.suit&&S.day>=S.suit.d){const k=S.suit.k;S.suit=null;const pay=(v,t,b)=>{book(S,'other',-v);Y.tr-=v;msg(S,{t,b,big:1});log(S,'troll',t);};Y.tr=Y.tr||0;
  if(k==='again'){if(rnd(S)<.5)pay(7000,'又来了一封律师函，付了 $7,000','换了个公司名，同一个地址。上次的和解协议里有一条，再来一次你也没法不认。');}
  else if(k==='fight'){if(rnd(S)<.3)pay(8500,'专利的事和解了，付了 $8,500','对方没有撤。律师说再打下去更贵。');else{msg(S,{t:'专利的事了结了',b:'对方撤回了，没有解释。',quiet:1});log(S,'troll','律师函撤回了');}}
  else if(rnd(S)<.4)pay(21000,'对方真的起诉了，花了 $21,000','你没有回过信，法院按你默认处理。律师费加和解，都是你的。');}
 if(S.day<Y.next||S.eventCd>0||S.sick||S.msgs.some(m=>m.ev&&m.ans==null))return;
 const m=E.mrr(S),ago=k=>S.day-(Y.seen[k]??-999),ok=[];
 if(S.big&&S.day-S.big.d>=180&&!S.big.rn)ok.push('renew');else{
  if(!S.port&&ago('port')>170&&m>4500&&P.f.some(f=>f.l>1))ok.push('port');
  if(!S.big&&!Y.seen.deal&&E.paid(S)>=35&&m>3500)ok.push('deal');
  if(ago('petition')>190&&E.paid(S)>=40&&petition(S))ok.push('petition');
  if(!Y.seen.troll&&m>8000)ok.push('troll');
  if(!Y.seen.hike&&!S.hk&&!D.SUP.ai.v[S.sup.ai].fx&&E.paid(S)>=35)ok.push('hike');
  if(!S.help&&ago('helper')>260&&m>6000&&E.total(S)>=7)ok.push('helper');}
 if(!ok.length){Y.next=S.day+7;return;}
 const k=ok[Math.floor(rnd(S)*ok.length)];if(k==='renew')S.big.rn=1;Y.seen[k]=S.day;Y.next=S.day+30+Math.floor(rnd(S)*25);S.eventCd=11;
 if(k==='port'){const c=[0,1,2,3,4].filter(i=>P.f[i].l>1);Y.pi=c[Math.floor(rnd(S)*c.length)];}ask(S,k);}
const loose=(S,r)=>S.slots.some(a=>a&&a.role===r&&(a.auto===2||S.del.team||(a.tier===0&&a.auto===1)));
const cashy=(S,a,b)=>S.pol.msg.lean==='cash'?a:b;
const AUTOANS={buyout:['msg',1],est:['book',0],file:['book',0],irs:['book',S=>S.cash>S.irs.b*2.5?0:1],loan:['book',0],custom:['msg',S=>cashy(S,0,1)],kol:['mkt',0],gigbig:['msg',1],ltd:['msg',S=>cashy(S,0,1)],whale:['prod',1],wipe:['team',0],promise:['team',1],spam:['team',1],angel:['msg',S=>cashy(S,0,1)],aim:['msg',0],job:['msg',1],rent:['msg',0],breach:['prod',1],sell:['msg',1],algo:['mkt',0],praise:['msg',0],port:['prod',0],deal:['msg',0],renew:['msg',0],petition:['msg',0],troll:['book',0],helper:['team',S=>0],halve:['mkt',2],storm:['msg',0],hike:['sup',2]};
const sellV=S=>Math.round(E.mrr(S)*(16+S.prod.trust*.16)/1000)*1000;
function ask(S,k){const e=EV[k],m=msg(S,{t:e.t,b:e.b(S),ev:k,ch:e.c.map(x=>x[0]),big:1});const[own,c]=AUTOANS[k]||['msg',0];
 if(!S.del[own]){S.pop='ask';return;}
 // 大事没法真的托管：选个说得过去的，反应慢半拍，信任和后面一个月的推广都受影响
 const i=typeof c==='function'?c(S):c;m.auto=1;E.answer(S,m.id,i);S.autos.push({d:S.day,t:e.t,c:e.c[i][0]});if(k!=='praise'){S.drag=Math.min(60,S.drag+30);if(S.prod)S.prod.trust=Math.max(0,S.prod.trust-4);}}
E.answer=(S,id,i)=>{const m=S.msgs.find(x=>x.id===id);if(!m||m.ans!=null||!m.ev)return'';m.ans=i;m.read=true;m.res=EV[m.ev].c[i][1](S);return m.res;};
function events(S){if(S.over)return;if(S.eventCd>0){S.eventCd--;return;}if(!S.prod||S.msgs.some(m=>m.ev&&m.ans==null))return;if(rnd(S)>.05)return;S.seen=S.seen||{};
 const ok=Object.keys(EV).filter(k=>EV[k].w&&!(S.seen[k]>S.day-150)&&(k==='job'||k==='rent'||k==='gigbig'||S.prod.live>=0)&&EV[k].ok(S));if(!ok.length)return;const k=ok[wpick(S,ok.map(x=>EV[x].w))];S.seen[k]=S.day;S.eventCd=11;ask(S,k);}

/* ---------- 结局与复盘 ---------- */
function end(S,k){S.over=k;settle(S);S.pop='over';log(S,'end',{broke:'钱花完了',job:'回去上班了',sold:'卖掉了产品',sick:'身体撑不住了',time:'两年到了',stop:'自己停下了'}[k]);}
E.end=end;
// 复盘估算：同样的流量和上线时间，从上线那天就照这样做，结束时能有多少月收入
function steady(S,o){const P=S.prod,W=S.world[P.pid],seg=D.SEGS[D.PROB[P.pid].seg];let m=0;const vis=o.vis;
 for(let i=0;i<3;i++){const s=Object.assign({},W.subs[i]);if(o.pain)s.pain=Math.max(s.pain,o.pain);const PP=Object.assign({},P,o.P||{});const ex=o.ex?Math.max(o.ex,E.exper(PP,s)):E.exper(PP,s),tr=PP.trust/100,pro=PP.pro&&PP.pro.on,exB=pro?Math.min(ex,(o.ex?ex*E.exper(PP,s,1)/Math.max(.01,E.exper(PP,s)):E.exper(PP,s,1))):ex;
  const mt=o.match?1.4:E.match(S,i);const sp=.036*mt*(.65+.9*tr)*(.72+.5*PP.polish/100)*(.35+1.1*s.pain);let c=0;const comps=o.nocomp?[]:W.comps;
  for(const[dw,g1]of[[.65,.3],[1,.4],[1.5,.3]])for(const[dp,g2]of[[-.15,.3],[0,.4],[.15,.3]]){const wt=s.wtp*dw,pa=cl(s.pain+dp,.03,.97),up=pro&&worth(wt,pa,ex*PX,tr)-PP.pro.price>worth(wt,pa,exB,tr)-PP.price,x=up?ex*PX:exB,pz=up?PP.pro.price:PP.price,pr=E.choice(wt,pa,s,x,tr,pz,comps)*activ(Math.min(1,x),pa)*BUY*(PP.free?.72:1),ch=churnP(o.calm?{tix:0,users:[]}:S,{wtp:wt,pain:pa,price:pz},s,x,tr,comps,seg);c+=g1*g2*pr*(1-Math.pow(1-ch,o.mo))/ch*pz;}
  m+=vis[i]*sp*c;}return m;}
E.retro=S=>{const r={end:S.over,day:S.day,mrr:E.mrr(S),paid:E.paid(S),cash:S.cash,goal:S.goal};const q={};let pitchFirst=0,hi=0;
 for(const n of S.notes){if(n.qa.length&&D.RX.pitch.test(n.qa[0][0]))pitchFirst++;}
 r.talked=S.notes.length+(S.atalk||0);r.del=S.dl;r.autos=S.autos;r.leak=S.leak;r.down=S.down;r.downN=S.downN;r.eco=S.eco.h;r.cred=S.credPaid;r.endCred=S.endCred||0;r.debt=S.prod?S.prod.debt||0:0;r.card=S.cardLost||0;r.taxPen=S.taxPen;r.taxLost=S.taxLost;r.endTax=S.endTax;r.pitchFirst=pitchFirst;const nice=[];for(const n of S.notes)for(const[a,b]of n.qa)if(D.RX.pitch.test(a)&&!D.RX.cold.test(b))nice.push([n.name,b,n.day]);r.nice=nice;
 {const Y=S.y2;if(Y)r.y2={drift:(Y.drift||[]).filter(x=>S.prod&&x.pid===S.prod.pid),miss:Y.miss||0,pets:Y.pets||[],tr:Y.tr||0,troll:Y.seen.troll!=null,big:S.big?{got:S.big.got,st:S.big.st,days:S.day-S.big.d,due:S.big.inv.reduce((a,v)=>a+v.v,0)}:Y.big||null,help:(Y.help||0)+(S.help?S.day-S.help.d:0)};}
 if(S.prod&&S.tr){const W=S.world[S.prod.pid],s=W.subs[S.prod.pos.sub];r.city={biz:W.biz,rush:W.rush,ripe:W.ripe,tr:S.tr,tr0:S.tr0,cut:S.cut&&S.cut.k?S.cut:null,cheap:E.cheap(s.wtp,s,S.prod.trust/100,S.prod.price,W.comps)};}
 if(!S.prod)return r;const P=S.prod,pr=D.PROB[P.pid],W=S.world[P.pid];
 const all=D.PROBS.map(p=>{const w=S.world[p.id];return[p.id,Math.max(...w.subs.map(s=>s.pain)),w.pain];});r.rank=all.slice().sort((a,b)=>b[2]-a[2]).findIndex(x=>x[0]===P.pid)+1;r.pain=W.subs.map(s=>s.pain);r.subs=D.SEGS[pr.seg].subs.map(s=>s[0]);r.n=W.subs.map(s=>s.n);r.wtp=W.subs.map(s=>Math.round(s.wtp));r.w=W.subs.map(s=>s.w);r.same=D.PROBS.filter(p=>p.seg===pr.seg).map(p=>[p.name,S.world[p.id].pain,p.id===P.pid]);
 if(P.live>=0){let v=0;for(const k in S.fun)if(k!=='friends'&&k!=='outreach')v+=S.fun[k].v;const months=Math.max(1,(S.day-P.live)/30),pm=v/months+((S.fun.outreach||{sign:0}).sign/months)/.03;const vis=mix(S,P.pos.sub,.5).map(x=>x*pm);r.vpm=pm;
  const mo=months,base=steady(S,{vis,mo});
  // 逐个修正：每一步挑当下收益最大的一项改对，再往下走，得到一条因果链
  const bestP=o=>{let bp=P.price,bm=steady(S,o);for(const f of[.3,.45,.6,.75,.9,1.1,1.3,1.6,2,2.6,3.4]){const p=Math.round(P.price*f),m=steady(S,Object.assign({},o,{P:Object.assign({},o.P,{price:p})}));if(m>bm*1.02){bm=m;bp=p;}}return bp;};
  const FX={need:o=>({pain:.74}),feat:o=>({ex:.84*(1-.55*(1-Math.exp(-(o.P&&o.P.bugs===0?0:P.bugs)/28)))}),price:o=>({P:Object.assign({},o.P,{price:bestP(o)})}),bugs:o=>Object.assign({calm:1,P:Object.assign({},o.P,{bugs:0})},o.ex?{ex:.84}:{}),match:()=>({match:1}),reach:()=>({vis:vis.map(x=>x*2.5)})};
  const TX={need:'换一个真正痛的问题',feat:'把最要紧的功能做扎实',bugs:'修掉缺陷，工单有人回',match:'话说给对的人听',reach:'流量多一倍半'};
  const ups=[];let cur={vis,mo},cm=base;const left=Object.keys(FX);while(left.length&&ups.length<4){let b=null;for(const k of left){const o=Object.assign({},cur,FX[k](cur)),m=steady(S,o);if(!b||m>b.m)b={k,o,m};}if(b.m<cm*1.08+16)break;left.splice(left.indexOf(b.k),1);ups.push({k:b.k,t:b.k==='price'?'定价从 '+E.yen(P.price)+' 改成 '+E.yen(b.o.P.price):TX[b.k],m:b.m,g:b.m-cm});cur=b.o;cm=b.m;}
  r.base=base;r.ups=ups;{const c=W.comps.filter(c=>c.price&&!c.big).map(c=>c.price);if(c.length)r.cp=[Math.min(...c),Math.max(...c)];}r.fun=S.fun;const why={};for(const u of S.gone)if(u.pid===P.pid&&u.paid)why[u.why.r]=(why[u.why.r]||0)+1;r.why=why;}
 const T={};for(const m of S.led.concat([S.mon]))for(const k in m)if(!['mrr','net','cash','y','mo'].includes(k))T[k]=(T[k]||0)+m[k];r.money=T;r.hours=S.hoursUsed;return r;};
E.finish=(S,p)=>{if(!p.qa.length)return;p.done=true;
 // 你亲自问出来的步骤，托管的产品也用得上
 const sp=p.qa.find(x=>x[0]===D.QS.step.t&&x[2]);if(sp){const i=D.PROB[sp[2]].step.findIndex(t=>sp[1].endsWith(t));if(i>=0)kn(S,sp[2],p.sub).w[i]++;}
 S.notes.push({day:S.day,name:p.name,g:p.g,por:p.por,seg:p.seg,sub:p.sub,to:p.to,pid:p.askPid||p.pid,qa:p.qa,paid:p.paid});S.people=S.people.filter(x=>x!==p);};
E.rnd=rnd;E.cl=cl;E.fitOf=fitOf;
})(typeof window!=='undefined'?window:globalThis);
