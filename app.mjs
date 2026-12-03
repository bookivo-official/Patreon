import {creators,pages,menus,company,extras,faqs,slug} from './data.mjs';
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
// Resolve everything from the deployed project folder, not the account's domain root.
const bootstrap = document.currentScript || $('script[data-site-bootstrap]');
const siteRoot = new URL('.', bootstrap.src);
const pathMode = bootstrap.dataset.routing === 'path' && location.protocol !== 'file:';
const here = new URL(location.href);
const params = new URLSearchParams(here.search);
const fromPath = here.pathname.startsWith(siteRoot.pathname) ? here.pathname.slice(siteRoot.pathname.length) : '';
const normalized = value => '/' + String(value || '').replace(/^\/+|\/+$/g, '').replace(/(?:^|\/)index\.html$/i, '').replace(/\/$/, '');
const state={path:normalized(pathMode?fromPath:params.get('_page')),query:params,slide:0,filter:'',area:'Creator topics'};
params.delete('_page');
const publicPreview = location.hostname.endsWith('.github.io');
function routeURL(route){
  const target = new URL(route, 'https://route.invalid/');
  const u = new URL(pathMode?target.pathname.slice(1):'./',siteRoot);
  if(!pathMode && location.protocol==='file:')u.pathname += 'index.html';
  if(pathMode && u.pathname!=='/' && !u.pathname.endsWith('/'))u.pathname += '/';
  if(!pathMode && target.pathname!=='/')u.searchParams.set('_page',target.pathname);
  for(const [k,v] of target.searchParams)u.searchParams.append(k,v);
  u.hash=target.hash;
  return u.href;
}
function rebaseMarkup(markup){
  return markup.replace(/\b(href|action|src|poster|data-src)="(\/(?!\/)[^"]*)"/g,
    (_,attribute,original)=>{
      const path=original.replace(/&amp;/g,'&');
      const url=/^(?:src|poster|data-src)$/.test(attribute)?new URL(path.slice(1),siteRoot).href:routeURL(path);
      return attribute+'="'+esc(url)+'"';
    });
}
function setMarkup(node,markup){node.innerHTML=rebaseMarkup(markup);}
function replaceRoute(route){
  try{history.replaceState(null,'',routeURL(route));}catch{} // Local-file browsers can restrict history writes.
}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lines=s=>esc(s).split('\n').map((x,i)=>'<span class="hero-line" style="--line:'+i+'"><i>'+x+'</i></span>').join('');
const link=(t,h,cl='')=>'<a class="'+cl+'" href="'+h+'">'+esc(t)+'</a>';
const mark=(cls='')=>'<img class="wordmark '+cls+'" src="/assets/patreon-wordmark.png" alt="Patreon">';
const brandSymbol=()=>'<img class="brand-symbol" src="/assets/patreon-symbol.png" alt="" width="27" height="30">';
const icon=(name,size=20)=>{
 const paths={pause:'<path d="M9 5v14m6-14v14"/>',play:'<path d="m8 5 12 7-12 7Z"/>',search:'<circle cx="10.8" cy="10.8" r="6.4"/><path d="m16 16 5 5"/>',right:'<path d="m9 4 8 8-8 8"/>',left:'<path d="m15 4-8 8 8 8"/>',down:'<path d="M12 3v17m-9-8 9 9 9-9"/>',x:'<path d="m5 5 14 14M19 5 5 19"/>',menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>'};
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
};
const searchBox=()=>'<div class="search-shell"><form action="/search" class="search-form" role="search">'+icon('search',17)+'<input name="q" type="search" aria-label="Find a Creator" placeholder="Find a Creator" autocomplete="off" maxlength="100"><button hidden type="button" data-search-close aria-label="Close search">'+icon('x',19)+'</button></form><div class="suggestions" aria-live="polite" hidden></div></div>';
function navContents(key,foot=false){
 return menus[key].map(([label,path,children])=>'<div class="nav-col">'+link(label+(foot?'':' →'),path,'nav-title')+(foot?'':'<div class="nav-sub">'+children.map(x=>Array.isArray(x)?link(...x):link(x,path+'#'+slug(x))).join('')+(key==='Creators'?link('Other '+label.toLowerCase()+' on Patreon',path+'#creator-examples'):'')+'</div>')+'</div>').join('');
}
function header(){
 return '<header class="site-header"><div class="nav-row"><button class="mobile-trigger icon-button" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav">'+icon('menu')+'</button><nav class="nav-main" aria-label="Main navigation">'+Object.keys(menus).map(k=>'<button data-menu="'+k+'" aria-expanded="false" aria-controls="desktop-menu">'+k+'</button>').join('')+link('Updates','/collection/700928?view=condensed','pill outline')+'</nav><a class="brand" href="/" aria-label="Patreon home">'+mark()+brandSymbol()+'</a><div class="nav-actions">'+searchBox()+link('Log in','/login','pill outline login')+link('Get Started','/create','pill solid')+'</div></div><div id="desktop-menu" class="mega" hidden></div><nav id="mobile-nav" class="mobile-nav" aria-label="Mobile navigation" hidden><div class="mobile-caption">Explore Patreon</div>'+Object.keys(menus).map(k=>'<details><summary>'+k+'<span>+</span></summary><div>'+navContents(k)+'</div></details>').join('')+link('Updates','/collection/700928?view=condensed','mobile-link')+link('Log in','/login','mobile-link')+link('Get Started','/create','pill dark')+'</nav></header>';
}
const video=(k,extra='')=>'<video class="cover-video '+extra+'" muted playsinline loop preload="none" disablepictureinpicture poster="/assets/'+k+'.webp" data-src="/assets/'+k+'.mp4" aria-hidden="true"></video>';
const screen=(k,alt='',cls='')=>'<img loading="lazy" class="'+cls+'" src="/assets/'+k+'.webp" alt="'+esc(alt)+'">';
const makeCTA=()=>'<section class="closing"><div class="closing-bg">'+video('red')+'</div><div class="cta-card"><img src="/assets/patreon-symbol.png" width="34" height="36" alt=""><h2>Your world to create</h2>'+link('Get started','/create','pill dark')+'<p>Already have an account? '+link('Log in','/login')+'</p><div class="app-badges">'+link('Google Play','/mobile','store')+link('App Store','/mobile','store')+'</div></div></section>';
const footer=()=>'<footer class="site-footer"><div class="footer-grid">'+Object.keys(menus).map(k=>'<section><h2>'+k+'</h2>'+navContents(k,true)+'</section>').join('')+'<section><h2>Company</h2>'+company.map(x=>link(...x)).join('')+'</section></div><div class="app-badges">'+link('Google Play','/mobile','store')+link('App Store','/mobile','store')+'</div><div class="footer-base"><div class="settings"><button data-pref="language">◉ English (US)</button><button data-pref="region">⚑ United States</button><button data-pref="currency">＄ USD</button></div><div class="social">'+[['X','https://x.com/patreon'],['Instagram','https://www.instagram.com/patreon/'],['YouTube','https://www.youtube.com/c/Patreon'],['LinkedIn','https://www.linkedin.com/company/patreon']].map(x=>link(...x)).join('')+'</div><small>Patreon reference prototype · Not the live service</small></div></footer>';
const prefDialog=()=>'<dialog id="prefs"><button class="circle dialog-x" aria-label="Close dialog" data-dialog-close>'+icon('x')+'</button><h2></h2><label for="preflist"></label><select id="preflist"></select><div class="dialog-actions"><button class="pill dark" data-save>Save &amp; Update</button><button class="pill border" data-dialog-close>Cancel</button></div></dialog>';
const slides=[
 ['Where podcasts\ngrow','red','The stories that stay with you','/creators/podcasts','podcast'],
 ['Your wildest\ncreative reality','dreamy','Make space for the work you want to make','/product/create','dream'],
 ['Your\nnewsletter\nYour rules','portraits','Find a direct line to your readers','/product/newsletter','newsletter'],
 ['From you\nto your crew','studio','Make your art part of a community','/creators/visualartists','studio']
];
function hero(rows=slides){
 const homepage=rows===slides;
 return '<section class="hero '+(homepage?'home-hero':'')+'" aria-roledescription="carousel" aria-label="Featured creator stories">'+rows.map(([title,clip,caption,path,flavor],i)=>'<div class="slide '+(!i?'active':'')+'" data-slide="'+i+'" data-look="'+(flavor||'feature')+'" aria-hidden="'+Boolean(i)+'">'+video(clip)+'<div class="scrim"></div><h1>'+lines(title)+'</h1><a class="hero-note" href="'+path+'">'+(homepage?screen(clip,'','hero-note-avatar'):'')+'<span>'+esc(caption)+' '+icon('arrow',13)+'</span></a></div>').join('')+(rows.length>1?'<button class="hero-prev" data-slide-step="-1" aria-label="Previous story">'+icon('left',39)+'</button><button class="hero-next" data-slide-step="1" aria-label="Next story">'+icon('right',39)+'</button><button class="motion-switch" type="button" aria-label="Pause hero motion"></button>':'')+'<button class="hero-down" data-scroll aria-label="Scroll down to next section">'+icon('down',50)+'</button></section>';
}
const imgLink=(c,cl='')=>'<a href="/cw/'+c[0]+'" class="portrait '+cl+'">'+screen(c[3],'')+'<span>'+esc(c[1])+' →</span></a>';
const gallery = [creators[5],creators[6],creators[0],creators[1],creators[2],creators[3],creators[4]];
const galleryCards = gallery.map((c,i)=>imgLink(c,'float-'+i)).join('');
const galleryClones = gallery.map((c,i)=>'<div class="portrait float-'+i+'">'+screen(c[3],'')+'<span>'+esc(c[1])+' →</span></div>').join('');
const featureSamples = [
 ['studio-editorial','VIDEO','Studio process: how a sketch becomes a finished piece','Creator studio · 3 days ago','An editorial preview of the materials and decisions behind a new piece.'],
 ['dreamy','AUDIO','The stories that stay with you','Podcast preview · 2 days ago','A short preview from a sample audio series.'],
 ['red','COLLECTION','Notes from an independent creative practice','Creator notes · 5 days ago','A place to collect updates, drafts, and bonus work.'],
 ['portraits','DIGITAL SHOP','Inside a small creative studio','Sample download','An example product card for independent work.']
];
function mediaCard([clip,tag,title,meta,ex],i){
 return '<article class="media-float media-float-'+i+'" data-depth="'+[-.52,.42,-.65,.62][i]+'"><div class="media-photo">'+screen(clip,'')+'<span class="media-tag">'+tag+'</span>'+(i<2?'<span class="media-play">▶</span>':'')+'</div><div class="media-copy"><h3>'+esc(title)+'</h3><small>'+esc(meta)+'</small><p>'+esc(ex)+'</p></div></article>';
}
const chatRows = [
 ['studio','Studio chat','so glad everyone is here','Alex · 3m'],
 ['red','After the episode','has anyone seen the latest one?','Avery · 3h'],
 ['portraits','Book recommendations','can you share your favorites?','Jamie · 5h'],
 ['dreamy','Creative lab','what are you all working on?','Sam · 8h']
];
const phone = '<figure class="community-phone" data-depth=".36" aria-label="Illustration of an example creator chat"><div class="phone-head"><strong>Community</strong><span aria-hidden="true">▣　+</span></div><div class="phone-threads">'+chatRows.map(([asset,name,preview,meta],i)=>'<div class="phone-row" style="--row:'+i+'">'+screen(asset,'')+'<div><b>'+name+'</b><span>'+preview+'</span><small>'+meta+'</small></div>'+(i===0?'<i>1</i>':'')+'</div>').join('')+'</div><div class="phone-bottom" aria-hidden="true"><span>⌂</span><span>◆</span><span>▶</span><span>◉</span><span>●</span></div></figure>';
const chart = '<figure class="insights-phone" data-depth=".2" aria-label="Illustration of an earnings chart with sample data"><div class="insight-head"><span aria-hidden="true">☰</span><strong>Insights</strong></div><div class="insight-tabs"><span>Membership</span><span>Shop</span><span>Earnings</span><span>Posts</span></div><div class="insight-filter">Past year</div><div class="insight-filter">All earnings</div><p>Illustrative earnings</p><b>$16,414.27</b><svg viewBox="0 0 260 130" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="plotFill" x2="0" y2="1"><stop stop-color="#d9b855" stop-opacity=".42"/><stop offset="1" stop-color="#d9b855" stop-opacity="0"/></linearGradient></defs><path class="plot-fill" d="M0 100L46 67L94 72L135 79L188 64L212 47L260 39V130H0Z" fill="url(#plotFill)"/><path class="plot-line" pathLength="1" fill="none" stroke="#e7cc74" stroke-width="1.5" d="M0 100L46 67L94 72L135 79L188 64L212 47L260 39"/></svg><figcaption>Sample data · Not a real balance</figcaption></figure>';
function home(){
 return hero()+
 '<section id="next-section" class="fandom editorial-scene"><h2><span>Creativity<br>powered</span><span>by<br>fandom</span></h2><div class="fandom-viewport"><div class="fandom-belt"><div class="fandom-grid">'+galleryCards+'</div><div class="fandom-grid gallery-clones" aria-hidden="true" inert>'+galleryClones+'</div></div></div><p>Build community with your biggest fans, share work they come back for, and turn creative work into a lasting business.</p></section>'+
 '<section class="quote editorial-scene"><div class="quote-media" data-depth=".19">'+screen('studio-quote','Illustration of a musician recording in a studio')+'</div><blockquote>A direct relationship with the people who believe in your work changes what you can make.<cite>Creator spotlight illustration</cite></blockquote></section>'+
 '<section class="feature-wall editorial-scene"><h2>Complete<br>creative<br>control</h2><div class="feature-orbit">'+featureSamples.map(mediaCard).join('')+'</div><div class="feature-copy"><p>Give videos, podcasts, writing, art and music their own home. Share new experiments or your most polished work with the people who want to see it.</p>'+link('Create on your terms','/product/create','pill dark')+'</div></section>'+
 '<section class="community editorial-scene"><h2>Creators. Fans.<br>Nothing in<br>between.</h2>'+phone+'<div class="section-copy"><p>Connect directly with your fans, with no ads in the way.</p><p>Share work, chat in real time, and bring the conversation together with comments, messages and email.</p>'+link('Build real community','/product/online-community','pill dark')+'</div></section>'+
 '<section class="business editorial-scene"><h2><span>Turning passions into</span><span>businesses</span></h2><div class="business-grid">'+chart+'<div class="earn-copy"><h3>More ways to earn</h3><p>Offer a membership for recurring support, or give individual work its own shop listing.</p>'+link('Set up shop','/product/digital-products','pill dark')+'</div><div class="growth-copy"><h3>Unlock growth</h3><p>Learn what supporters come back for, where they discover you, and which offers they find most useful.</p></div></div></section>'+makeCTA();
}
const articleGrid=(rows)=>'<div class="article-grid">'+rows.map(([title,desc])=>'<article id="'+slug(title)+'"><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p></article>').join('')+'</div>';
const suggest=(c)=>'<a href="/cw/'+c[0]+'"><span>'+screen(c[3],'')+'</span><div><strong>'+esc(c[1])+'</strong><small>'+esc(c[2])+'</small></div></a>';
const resultCards=cs=>cs.map(c=>'<article class="result">'+imgLink(c)+'<div><h3>'+link(c[1],'/cw/'+c[0])+'</h3><p>'+esc(c[2])+'</p><small>'+esc(c[4])+'</small></div></article>').join('');
const matches=(q,cat='')=>{let keys=q.toLowerCase().trim().split(/\s+/).filter(Boolean);return creators.filter(c=>(!cat||c[4]===cat)&&keys.every(k=>c.slice(0,3).concat(c[4]).join(' ').toLowerCase().includes(k)));};
const faq=rows=>'<section class="faq wrap"><h2>FAQs</h2>'+rows.map(([q,a])=>'<details><summary>'+esc(q)+'<span>+</span></summary><p>'+esc(a)+'</p></details>').join('')+'</section>';
const topicData={'Creator topics':['Paying out your earnings','Pricing and fees','Podcasting and RSS','Content and engagement','Membership tiers'],'Member topics':['Being a member','Billing','Your benefits','Taxes'],'General topics':['Account basics','Privacy','Getting help']};
function pricing(){
 let tabs=['Earn from your work','Create your own space','Build a thriving community','Grow your business','Manage your podcast'];
 return '<section class="price-intro"><h2>Powering community,<br>media, and discovery</h2><div class="price-card"><strong>Patreon pricing</strong><span>10%</span><p>Sample standard platform fee display. Other fees may apply on the live service.</p>'+link('Get started','/create','pill dark')+'</div></section><section class="wrap tabs-section"><h2>Explore our features</h2><div role="tablist" aria-label="Explore our features">'+tabs.map((t,i)=>'<button role="tab" aria-selected="'+(i===0)+'" data-price-tab="'+i+'">'+String(i+1).padStart(2,'0')+'. '+t+'</button>').join('')+'</div><article class="tab-panel" role="tabpanel"><h3>'+tabs[0]+'</h3><p>Offer recurring memberships and sell digital work directly to your audience.</p></article></section>';
}
function generic(d){
 const [title,heading,clip,desc,sections]=d;
 return hero([[heading,clip,desc,'/create']])+'<section class="wrap article-page" id="next-section"><p class="eyebrow">'+esc(title)+'</p><p class="intro-copy">'+esc(desc)+'</p>'+articleGrid(sections)+'</section>'+(state.path==='/pricing'?pricing():'')+(faqs[state.path]?faq(faqs[state.path]):'')+(state.path.startsWith('/creators/')?'<section class="wrap creator-examples" id="creator-examples"><div class="between"><h2>Meet creators on Patreon</h2><div><button class="circle" data-sample-step="-1" aria-label="Previous slide">'+icon('left')+'</button> <button class="circle" data-sample-step="1" aria-label="Next slide">'+icon('right')+'</button></div></div><div class="creator-track">'+creators.slice(0,7).map(c=>imgLink(c)).join('')+'</div></section>':'')+makeCTA();
}
function support(){
 return '<section class="support-hero"><p class="eyebrow">Patreon Help Center</p><h1>Let’s get you help</h1><label class="article-search">'+icon('search')+'<input aria-label="Search help articles" type="search" placeholder="Search help articles" data-help-search></label></section><section class="wrap tabs-section help-tabs"><div role="tablist" aria-label="Help topics">'+Object.keys(topicData).map((t,i)=>'<button role="tab" id="'+slug(t)+'" aria-selected="'+(i===0)+'" data-help-tab="'+t+'">'+t+'</button>').join('')+'</div><div class="help-results" role="tabpanel">'+topicList(topicData[state.area])+'</div></section>';
}
const topicList=xs=>xs.length?xs.map(s=>'<details><summary>'+esc(s)+' <span>+</span></summary><p>This demo shows the topic layout. For current account-specific instructions, visit the '+link('official Help Center','https://support.patreon.com/hc/en-us')+'.</p></details>').join(''):'<p>No matching help topics.</p>';
function extra([title,desc,sec]){
 const body=state.path==='/mobile'?'<div class="app-badges">'+link('Get it on Google Play','https://play.google.com/store/apps/details?id=com.patreon.android','pill dark')+link('Download on the App Store','https://apps.apple.com/us/app/patreon/id1044456188','pill dark')+'</div>':state.path==='/brand'?'<div class="brand-preview">'+mark()+'</div>':'';
 return '<section class="extras wrap"><p class="eyebrow">Patreon · Reference prototype</p><h1>'+esc(title)+'</h1><p class="intro-copy">'+esc(desc)+'</p>'+body+articleGrid(sec.map(t=>[t,{'Core values':'Put creators and their communities first.','Our mission':'Give creators an enduring way to connect with supporters.','Featured integrations':'Illustrative directory layout for creator tools.','Full app directory':'Browse integrations on the live service.','Open positions':'Job postings are not collected or submitted in this demo.'}[t]??'This section is included as a local reference for the public page structure.']))+'</section>';
}
function appRail(){
 return '<nav class="app-rail" aria-label="Prototype navigation"><a href="/" aria-label="Patreon home"><img src="/assets/patreon-symbol.png" alt="" width="30"></a>'+link('Explore','/explore')+link('Chats demo','/demo/join')+link('Notifications demo','/demo/join')+link('Create','/create')+'</nav>';
}
function discovery(){
 let q=state.query.get('query')||'',isSearch=state.path==='/explore/search',type=state.query.get('type')==='post',cs=matches(q);
 let posts=cs.flatMap(c=>[c]).map(c=>'<article class="result"><a href="/cw/'+c[0]+'/posts">'+screen(c[3],'')+'<span class="lock-label">'+icon('lock',14)+' Preview</span></a><div><h3>'+link(c[1]+' · Studio notes','/cw/'+c[0]+'/posts')+'</h3><small>Sample post</small></div></article>').join('');
 return appRail()+'<section class="app-page discovery"><p class="demo-note">Private prototype · Sample search data</p><div class="between"><h1>'+(isSearch?'Search':'Explore')+'</h1>'+link(isSearch?'Back to Explore':'Create',''+(isSearch?'/explore':'/create'),'pill border')+'</div><form action="/explore/search" class="explore-form" role="search">'+icon('search')+'<input type="search" name="query" aria-label="Search creators or topics" value="'+esc(q)+'" placeholder="Search creators or topics" maxlength="100"><button class="pill dark">Search</button></form>'+(isSearch?'<div class="chips">'+link('Creators','/explore/search?query='+encodeURIComponent(q),type?'pill border':'pill dark')+link('Posts','/explore/search?type=post&query='+encodeURIComponent(q),type?'pill dark':'pill border')+'</div>':'<div class="chips" aria-label="Creator categories">'+['','Podcasters','Video creators','Musicians','Artists','Game devs'].map(c=>'<button class="pill '+(!c?'dark':'border')+'" data-category="'+c+'">'+(c||'All creators')+'</button>').join('')+'</div>')+'<div class="results" aria-live="polite">'+(cs.length?type?posts:resultCards(cs):'<div class="no-results"><h2>No results</h2><p>Try a different search term or clear your filters to expand your results.</p>'+link('Browse creators','/explore','pill dark')+'</div>')+'</div></section>';
}
function membership(c){
 return '<h2>Choose your membership</h2><div class="tier">'+screen(c[3],'')+'<div><p class="eyebrow">Example tier · private demo</p><h3>'+(c[0]==='rachelmaksy'?'Join the Fellowship!':'Behind the scenes')+'</h3><p><strong>$5</strong> / month · illustrative</p><ul><li>Creative updates</li><li>Behind-the-scenes previews</li><li>Member conversations</li></ul>'+link('Preview joining','/demo/join','pill dark')+'</div></div>';
}
function profile(id,tab){
 let c=creators.find(x=>x[0]===id)??[id,'Patreon for Creators','A guide to creating and connecting with members','studio','Resources'],root='/cw/'+id;
 let tabs=[['Home',''],['Posts','/posts'],['Collections','/collections'],['Membership','/membership']];
 let postCard='<div class="post-card"><button class="post-image" type="button" data-profile-modal="preview" aria-label="Open locked post preview">'+screen(c[3],'')+'<span class="lock-label">'+icon('lock',14)+' Locked</span></button><div><h3>Studio notes and behind the scenes</h3><p>A sample locked preview. No paid material is included.</p>'+link('Browse membership',root+'/membership','pill border')+'</div></div>';
 return appRail()+'<section class="app-page profile"><div class="prototype-top">Private reference prototype · This is not the live Patreon service</div><nav class="profile-nav" aria-label="Creator sections">'+tabs.map(([label,suffix])=>'<a href="'+root+suffix+'" '+((tab||'')===suffix?'aria-current="page"':'')+'>'+label+'</a>').join('')+link('Log in','/login','pill border')+'</nav><div class="profile-cover">'+screen(c[3],'')+'</div><div class="profile-inner">'+screen(c[3],'','avatar')+'<div class="between"><div><h1>'+esc(c[1])+'</h1><button class="bio" data-profile-modal="about">'+esc(c[2])+'</button></div><div class="profile-actions"><button class="circle" data-profile-modal="options" aria-label="Member options">⋯</button>'+link('Become a member',root+'/membership','pill dark')+'</div></div><div class="profile-content">'+(tab==='/membership'?membership(c):tab==='/collections'?'<h2>Collections</h2><div class="chips"><button class="pill border" data-profile-modal="preview">Studio diaries</button><button class="pill border" data-profile-modal="preview">Creative process</button></div>':('<h2>'+(tab==='/posts'?'Posts':'Latest post')+'</h2>'+postCard))+'</div></div></section><dialog class="profile-dialog"><button class="circle dialog-x" data-dialog-close aria-label="Close dialog">'+icon('x')+'</button><h2></h2><div data-profile-content></div></dialog>';
}
function demo(kind){
 const isJoin=kind==='/demo/join',isCreate=kind==='/create',isForgot=kind==='/forgot-password';
 const title=isJoin?'Membership preview':isCreate?'Start creating on Patreon':isForgot?'Account recovery preview':'Log in or sign up';
 return '<section class="demo-page"><div class="demo-form"><a class="demo-brand" href="/" aria-label="Back to homepage">'+mark()+'</a><div><p class="demo-note">PRIVATE PROTOTYPE • NO REAL ACCOUNT ACCESS</p><h1>'+title+'</h1><p>'+(isJoin?'This page previews the membership journey. No charge can occur.':isCreate?'Explore a sample creator welcome flow without signing up.':'No login providers are connected. Do not enter any real account information.')+'</p><button class="pill dark" data-demo-action>'+(isJoin?'Simulate joining':'Continue with a sample session')+'</button><p class="demo-result" role="status" hidden></p><p>'+link(isCreate?'Not a creator? Browse as a fan':'Back to Explore','/explore')+'</p></div></div><div class="demo-media">'+video(isJoin?'studio':'red')+'<div><p class="eyebrow">Sample walkthrough</p><h2>'+(isCreate?'Income you can count on':'A home for your community')+'</h2></div></div></section>';
}
function show(){
 let p=state.path;
 if(p==='/search'){let q=state.query.get('q')||'';replaceRoute('/explore/search?query='+encodeURIComponent(q));p=state.path='/explore/search';state.query=new URLSearchParams({query:q});}
 let alias=creators.find(c=>p==='/'+c[0]||p.toLowerCase()==='/'+c[0]);if(alias){p=state.path='/cw/'+alias[0];replaceRoute(p);}
 let special=/^\/(create|login|forgot-password|demo\/join)$/.test(p),exp=p==='/explore'||p==='/explore/search',pro=p.startsWith('/cw/'),marketing=!special&&!exp&&!pro;
 let doc,title;
 if(special){doc=demo(p);title='Account preview';}
 else if(exp){doc=discovery();title=p==='/explore'?'Explore':'Explore · Search';}
 else if(pro){let [, , id,tab]=p.split('/');doc=profile(id.toLowerCase(),tab?'/'+tab:'');title=creators.find(c=>c[0]===id.toLowerCase())?.[1]||'Patreon for Creators';}
 else if(p==='/'){doc=home();title='Where Creator Communities Thrive';}
 else if(p==='/help'){doc=support();title='Patreon Help Center';}
 else if(pages[p]){doc=generic(pages[p]);title=pages[p][0];}
 else if(extras[p]){doc=extra(extras[p]);title=extras[p][0];}
 else{doc='<section class="wrap extras"><h1>Page not found</h1>'+link('Go home','/','pill dark')+'</section>';title='Page not found';}
 document.title=title+' — Patreon Reference Prototype';
 document.body.classList.toggle('is-home',p==='/');
 document.body.classList.toggle('has-hero',p==='/'||Boolean(pages[p]));
 setMarkup($('#app'),(marketing?header():'')+'<main id="main-content" tabindex="-1">'+doc+'</main>'+(marketing?footer()+prefDialog():'')+(publicPreview?'<div class="public-preview-note">Reference demo · Not the live Patreon site</div>':''));
}
show();
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), small=matchMedia('(max-width: 768px)');
const reduced=()=>reduce.matches;
function mountVideo(v){if(!v||reduced()||!v.dataset.src)return;if(!v.getAttribute('src'))v.src=v.dataset.src;v.muted=true;v.play().catch(()=>{});}
const coverObserver=new IntersectionObserver((entries)=>entries.forEach(({target,isIntersecting})=>{if(target.closest('.slide'))return;if(isIntersecting)mountVideo(target);else target.pause();}),{threshold:.18});
$$('.cover-video').forEach(v=>!v.closest('.slide')&&coverObserver.observe(v));
let slideEls=$$('.slide'),slideIndex=0,paused=reduced(),timer,heroVisible=true;
const motionBtn=$('.motion-switch');
function selectSlide(i){
 if(!slideEls.length)return;slideIndex=(i+slideEls.length)%slideEls.length;
 slideEls.forEach((s,j)=>{let active=slideIndex===j;let was=s.classList.contains('active');s.classList.toggle('active',active);s.setAttribute('aria-hidden',String(!active));s.inert=!active;let v=$('video',s);if(active&&heroVisible&&!paused)mountVideo(v);else v?.pause();
  if(active&&(!was||!s.dataset.entered)&&!reduced()){s.dataset.entered='true';$$('.hero-line i',s).forEach((line,k)=>{line.getAnimations().forEach(a=>a.cancel());line.animate([{transform:'translateY(104%)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:670,delay:k*75,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'});});}
 });
}
function loop(){clearInterval(timer);if(slideEls.length>1&&!paused&&heroVisible)timer=setInterval(()=>{const hero=$('.hero');if(hero?.matches(':focus-within')||document.hidden)return;selectSlide(slideIndex+1);},6500);}
if(slideEls.length){
 selectSlide(0);loop();$('.hero').addEventListener('mouseenter',()=>clearInterval(timer));$('.hero').addEventListener('mouseleave',loop);new IntersectionObserver(([e])=>{heroVisible=e.isIntersecting;selectSlide(slideIndex);loop();},{threshold:.14}).observe($('.hero'));
 let startX=null;const hero=$('.hero');hero.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;},{passive:true});hero.addEventListener('touchend',e=>{if(startX==null||slideEls.length<2)return;let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>60){selectSlide(slideIndex+(dx<0?1:-1));loop();}startX=null;},{passive:true});
}
function updateMotion(){if(!motionBtn)return;motionBtn.innerHTML=icon(paused?'play':'pause',18);motionBtn.setAttribute('aria-label',paused?'Play hero motion':'Pause hero motion');}
updateMotion();reduce.addEventListener('change',()=>{paused=reduced();selectSlide(slideIndex);loop();updateMotion();if(reduced())$$('.cover-video').forEach(v=>v.pause());});
const headerEl=$('.site-header'), mega=$('#desktop-menu'), mnav=$('#mobile-nav'), menuToggle=$('.mobile-trigger');
let currentMenu='',menuCloseTimer,activeDialogTrigger=null;
function openMenu(k){
 if(!mega||small.matches)return;clearTimeout(menuCloseTimer);
 if(currentMenu!==k){setMarkup(mega,'<div class="mega-inner">'+navContents(k)+'</div>');currentMenu=k;}
 mega.hidden=false;headerEl.classList.add('menu-open');
 $$('[data-menu]').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.menu===k)));
}
function closeMenu(restore=false){
 if(!mega||mega.hidden)return;const button=$$('[data-menu]').find(b=>b.dataset.menu===currentMenu);
 mega.hidden=true;headerEl.classList.remove('menu-open');currentMenu='';$$('[data-menu]').forEach(b=>b.setAttribute('aria-expanded','false'));
 if(restore)button?.focus();
}
function mobileToggle(set,restore=false){
 if(!mnav)return;mnav.hidden=!set;menuToggle.setAttribute('aria-expanded',String(set));menuToggle.setAttribute('aria-label',set?'Close menu':'Open menu');menuToggle.innerHTML=icon(set?'x':'menu');
 headerEl.classList.toggle('mobile-open',set); document.body.classList.toggle('mobile-lock',set);
 if(!set&&restore)menuToggle.focus();
}
if(headerEl){
 const shade=()=>headerEl.classList.toggle('scrolled',scrollY>32||!document.body.classList.contains('has-hero'));shade();addEventListener('scroll',shade,{passive:true});
 $$('[data-menu]').forEach(b=>{
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')openMenu(b.dataset.menu);});
  b.addEventListener('click',e=>{if(currentMenu===b.dataset.menu&&!mega.hidden&&e.detail===0){$('a',mega)?.focus();return;}openMenu(b.dataset.menu);if(e.detail===0)$('a',mega)?.focus();});
  b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();openMenu(b.dataset.menu);$('a',mega)?.focus();}});
 });
 headerEl.addEventListener('pointerleave',()=>{if(!mega?.contains(document.activeElement))menuCloseTimer=setTimeout(closeMenu,140);});
 headerEl.addEventListener('pointerenter',()=>clearTimeout(menuCloseTimer));
 headerEl.addEventListener('focusout',()=>setTimeout(()=>{if(!headerEl.contains(document.activeElement))closeMenu();},0));
 small.addEventListener('change',()=>{mobileToggle(false);closeMenu();});
}
const sForm=$('.search-form'),sInput=$('.search-form input'),sRoot=$('.search-shell'),sSuggestions=$('.suggestions'),sClose=$('[data-search-close]');
function searchOpen(){if(!sRoot)return;sRoot.classList.add('search-active');sClose.hidden=false;closeMenu();}
function searchClose(refocus=false){if(!sRoot)return;sRoot.classList.remove('search-active');sSuggestions.hidden=true;sClose.hidden=true;sInput.value='';if(refocus)sInput.blur();}
function searchRender(){
 let q=sInput.value.trim();let m=matches(q).slice(0,5);sSuggestions.hidden=!q||!m.length;
 setMarkup(sSuggestions,q&&m.length?m.map(suggest).join('')+link('See all results','/explore/search?query='+encodeURIComponent(q),'all-results'):'');
}
if(sInput){
 sInput.addEventListener('focus',searchOpen);sInput.addEventListener('input',searchRender);
 sForm.addEventListener('submit',e=>{e.preventDefault();const term=sInput.value.trim();if(term)location.assign(routeURL('/explore/search?query='+encodeURIComponent(term)));});
 sInput.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&!sSuggestions.hidden){e.preventDefault();$('a',sSuggestions)?.focus();}});
}
const prefs={language:['Choose your language','English (US)','English (UK)','Hindi','Spanish'],region:['Choose your region','United States','India','United Kingdom'],currency:['Choose your currency','USD','INR','GBP','EUR']};
function openDialog(d,trigger){if(!d||d.open)return;activeDialogTrigger=trigger;d.showModal();document.body.classList.add('modal-lock');}
function preference(btn){const d=$('#prefs'),a=prefs[btn.dataset.pref];$('h2',d).textContent=a[0];$('label',d).textContent='Select '+btn.dataset.pref;const sel=$('select',d);sel.innerHTML=a.slice(1).map(o=>'<option>'+o+'</option>').join('');try{sel.value=localStorage.getItem('preview-'+btn.dataset.pref)||a[1];}catch{}d.dataset.current=btn.dataset.pref;openDialog(d,btn);sel.focus();}
Object.keys(prefs).forEach(k=>{try{let val=localStorage.getItem('preview-'+k),b=$('[data-pref="'+k+'"]');if(val&&b)b.textContent=val;}catch{}});
$$('dialog').forEach(d=>{
 d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)d.close();});
 d.addEventListener('close',()=>{document.body.classList.remove('modal-lock');activeDialogTrigger?.focus();activeDialogTrigger=null;});
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||$('dialog[open]'))return;
 if(sRoot?.classList.contains('search-active')){e.preventDefault();searchClose(true);}
 else if(mnav&&!mnav.hidden){e.preventDefault();mobileToggle(false,true);}
 else if(mega&&!mega.hidden){e.preventDefault();closeMenu(true);}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(sRoot?.classList.contains('search-active')&&!sRoot.contains(e.target))searchClose();
 if(headerEl&&!headerEl.contains(e.target))closeMenu();
 if(!b)return;
 if(b.matches('.mobile-trigger'))mobileToggle(mnav.hidden,true);
 if(b.matches('[data-search-close]'))searchClose(true);
 if(b.matches('[data-scroll]'))$('#next-section')?.scrollIntoView({behavior:reduced()?'instant':'smooth'});
 if(b.matches('[data-slide-step]')){selectSlide(slideIndex+Number(b.dataset.slideStep));loop();}
 if(b.matches('.motion-switch')){paused=!paused;selectSlide(slideIndex);loop();updateMotion();}
 if(b.matches('[data-pref]'))preference(b);
 if(b.matches('[data-dialog-close]'))b.closest('dialog')?.close();
 if(b.matches('[data-save]')){
  const d=b.closest('dialog'),k=d.dataset.current,val=$('select',d).value;
  try{localStorage.setItem('preview-'+k,val);}catch{}const trigger=$('[data-pref="'+k+'"]');if(trigger)trigger.textContent=val;d.close();
 }
 if(b.matches('[data-sample-step]'))$('.creator-track')?.scrollBy({left:330*Number(b.dataset.sampleStep),behavior:reduced()?'instant':'smooth'});
 if(b.matches('[data-category]')){state.filter=b.dataset.category;$$('[data-category]').forEach(x=>{x.classList.toggle('dark',x===b);x.classList.toggle('border',x!==b);x.setAttribute('aria-pressed',String(x===b));});setMarkup($('.results'),resultCards(matches('',state.filter)));}
 if(b.matches('[data-help-tab]')){state.area=b.dataset.helpTab;$$('[data-help-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));let inp=$('[data-help-search]');inp.value='';$('.help-results').innerHTML=topicList(topicData[state.area]);}
 if(b.matches('[data-price-tab]')){
  const a=[['Earn from your work','Offer recurring memberships and sell digital work directly to your audience.'],['Create your own space','Use a dedicated page and collections to organize what fans see.'],['Build a thriving community','Bring updates, comments and conversations together.'],['Grow your business','Make it easier for new supporters to discover more of your work.'],['Manage your podcast','Organize audio, episodes, and fan-only updates.']];
  const [title,desc]=a[Number(b.dataset.priceTab)];$$('[data-price-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));$('.tab-panel').innerHTML='<h3>'+title+'</h3><p>'+desc+'</p>';
 }
 if(b.matches('[data-profile-modal]')){
  const d=$('.profile-dialog'),what=b.dataset.profileModal;let body=$('[data-profile-content]',d);$('h2',d).textContent=what==='preview'?'Locked preview':what==='about'?'About this creator':'Member options';
  setMarkup(body,what==='options'?'<div class="option-list">'+link('Public creator profile',state.path.split('/').slice(0,3).join('/'))+link('Preview free membership','/demo/join')+link('View membership tiers',state.path.split('/').slice(0,3).join('/')+'/membership')+'</div>':what==='about'?'<p>'+esc($('.bio')?.textContent)+'</p><p>This creator bio is sample content.</p>':'<p>Only the sample thumbnail is available in this private prototype.</p>'+link('Preview joining','/demo/join','pill dark'));openDialog(d,b);
 }
 if(b.matches('[data-demo-action]')){let r=$('.demo-result');r.hidden=false;r.textContent=state.path==='/demo/join'?'Preview complete. No account was changed and no payment occurred.':'Sample session complete. No account was created or signed in.';b.disabled=true;}
});
$('.explore-form')?.addEventListener('submit',e=>{e.preventDefault();const term=$('input',e.currentTarget).value.trim();location.assign(routeURL('/explore/search?query='+encodeURIComponent(term)));});
$('[data-help-search]')?.addEventListener('input',e=>{let q=e.target.value.trim().toLowerCase();let list=q?Object.values(topicData).flat().filter(t=>t.toLowerCase().includes(q)):topicData[state.area];$('.help-results').innerHTML=topicList([...new Set(list)]);});
if(location.hash){let e=document.getElementById(location.hash.slice(1));if(e)requestAnimationFrame(()=>e.scrollIntoView());}

// Keep scroll-linked movement limited to visible sections and honor system motion preferences.
const motionScenes=$$('.editorial-scene');
if(motionScenes.length){
 const visibleScenes=new Set();
 const sceneWatcher=new IntersectionObserver((entries)=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){visibleScenes.add(target);target.classList.add('scene-in');}
  else visibleScenes.delete(target);
  requestFrame();
 }),{rootMargin:'100px 0px',threshold:[0,.12,.35]});
 let motionFrame=0;
 function requestFrame(){if(!motionFrame)motionFrame=requestAnimationFrame(paint);}
 function paint(){
  motionFrame=0;
  for(const el of visibleScenes){
    if(reduced()||small.matches){el.style.setProperty('--shift','0');continue;}
    let r=el.getBoundingClientRect(), p=(innerHeight/2-r.y-r.height/2)/(innerHeight/2+r.height/2);
    el.style.setProperty('--shift',String(Math.min(1,Math.max(-1,p))));
  }
 }
 motionScenes.forEach(el=>sceneWatcher.observe(el));
 addEventListener('scroll',requestFrame,{passive:true});
 addEventListener('resize',requestFrame,{passive:true});
 reduce.addEventListener('change',()=>{motionScenes.forEach(el=>el.style.setProperty('--shift','0'));requestFrame();});
 if(motionBtn)motionBtn.addEventListener('click',()=>document.body.classList.toggle('motion-paused',paused));
}
