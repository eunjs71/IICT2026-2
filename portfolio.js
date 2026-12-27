// 개인 과제 페이지. 주소: #hw-site (포트폴리오 사이트) · #hw-1 … #hw-6, #hw-llm (과제별) · #p-<github> (학생별)
{
const $=i=>document.getElementById(i),root=document.documentElement;
const KINDS=[['site','포트폴리오'],['1','사진'],['2','랜덤'],['3','버튼'],['4','아이디어 마켓'],['5','시각화'],['6','만약 존재한다면'],['llm','LLM 활용']];
const label=k=>{const i=KINDS.find(x=>x[0]===k);return k>='1'&&k<='6'?`과제 ${k}, ${i[1]}`:i[1]};
let people=null,failed=false,placed=false;
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const k in props)if(k in e&&k!=='style')e[k]=props[k];else e.setAttribute(k,props[k]);e.append(...kids.filter(Boolean));return e};
const ext=(href,text,name)=>el('a',{href,target:'_blank',rel:'noopener',textContent:text,...(name&&{'aria-label':name})});

function card(p,w,byStudent){
 const pic=el('span',{className:w.i?'pic':'pic none'},w.i?el('img',{src:w.i,alt:'',loading:'lazy',style:`aspect-ratio:${w.w}/${w.h};width:min(100%,${Math.round(280*w.w/w.h)}px)`}):el('b',{textContent:w.t}));
 const art=w.u?el('a',{className:'art',href:w.u,target:'_blank',rel:'noopener'}):el('div',{className:'art'});
 art.append(pic,el('h3',{textContent:w.t}));
 const by=el('div',{className:'by'});
 if(byStudent)by.append(el('a',{href:'#hw-'+w.k,textContent:label(w.k)}));
 else by.append(el('a',{href:'#p-'+p.id,textContent:p.n,'aria-label':p.n+' 작품 모두 보기'}),ext(p.p,'포트폴리오',p.n+' 포트폴리오 열기'));
 return el('li',{},art,el('div',{className:'txt'},w.d&&el('p',{textContent:w.d}),!w.u&&el('p',{textContent:'작품 링크 없음'}),by));
}
function siteCard(p){
 const pic=el('span',{className:'pic site'},p.s?el('img',{src:p.s,alt:'',loading:'lazy',width:720,height:450}):el('b',{textContent:p.n}));
 return el('li',{},el('a',{className:'art',href:p.p,target:'_blank',rel:'noopener','aria-label':p.n+' 포트폴리오 열기'},pic,el('h3',{textContent:p.n})),
  el('div',{className:'by'},el('a',{href:'#p-'+p.id,textContent:'작품 모두 보기','aria-label':p.n+' 작품 모두 보기'}),p.g&&ext(p.g,'GitHub',p.n+' GitHub')));
}
const count=(d,k)=>k==='site'?d.length:d.reduce((n,p)=>n+p.w.filter(w=>w.k===k).length,0);
function draw(hash){
 if(!people){$('list').replaceChildren(el('p',{textContent:failed?'작품 목록을 불러오지 못했습니다. 새로고침해 주세요.':'불러오는 중'}));return}
 const p=hash.startsWith('#p-')&&people.find(x=>'#p-'+x.id===hash);
 const kind=!p&&(KINDS.find(k=>'#hw-'+k[0]===hash)||KINDS[0]);
 $('boxes').querySelectorAll('a').forEach(a=>a.toggleAttribute('aria-current',!!p&&a.hash===hash));
 $('pick').querySelectorAll('a').forEach(a=>{const on=!!kind&&a.hash==='#hw-'+kind[0];a.toggleAttribute('aria-current',on);if(on){const b=a.parentNode;b.scrollLeft=a.offsetLeft-b.offsetLeft-(b.clientWidth-a.offsetWidth)/2}});
 document.querySelectorAll('#port [aria-current]').forEach(a=>a.setAttribute('aria-current','true'));
 const head=el('header'),cards=el('ul',{id:'cards'});
 if(p){
  head.append(el('div',{},el('h2',{textContent:p.n}),el('p',{textContent:`작품 ${p.w.length}개`})),el('div',{className:'links'},ext(p.p,'포트폴리오 열기'),p.g&&ext(p.g,'GitHub')));
  cards.append(...p.w.map(w=>card(p,w,true)));
 }else{
  head.append(el('div',{},el('h2',{textContent:label(kind[0])})));
  if(kind[0]==='site'){cards.className='sites';cards.append(...people.map(siteCard))}
  else cards.append(...people.flatMap(q=>q.w.filter(w=>w.k===kind[0]).map(w=>card(q,w,false))));
 }
 $('list').replaceChildren(head,cards);
}
function route(){
 const h=location.hash,on=/^#(portfolio$|hw-|p-)/.test(h),was=root.classList.contains('in-port')&&placed;
 root.classList.toggle('in-port',on);
 if(!on){placed=false;if(was)dispatchEvent(new Event('resize'));return}
 draw(h);
 if(h==='#portfolio')$('port').scrollTop=0;
 else if(people){const y=$('pick').offsetTop-56;if(!was||$('port').scrollTop>y||h.startsWith('#p-'))$('port').scrollTo({top:y,behavior:was&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'})}
 if(people)placed=true;
}
addEventListener('hashchange',route);
$('pick').firstElementChild.append(...KINDS.map(k=>el('a',{href:'#hw-'+k[0]},k[0]>='1'&&k[0]<='6'?`${k[0]}. ${k[1]}`:k[1],el('small'))));
route();
fetch('portfolio.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
 people=d;
 $('boxes').append(...d.map(p=>el('li',{},el('a',{href:'#p-'+p.id},el('span',{textContent:p.n})))));
 $('pick').querySelectorAll('a').forEach(a=>{a.lastChild.textContent=`(${count(d,a.hash.slice(4))})`});
 route();
}).catch(()=>{failed=true;route()});
}
