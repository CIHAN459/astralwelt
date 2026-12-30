'use strict';
const lang=document.documentElement.lang;
const tr=lang==='tr', en=lang==='en';
const label=(de,tr,en)=>({de,tr,en})[lang]??de;
const $=(selector,root=document)=>root.querySelector(selector), all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const header=$('header'), menu=$('#menu'), music=$('#audio'), sound=$('.music'), motion=$('.motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function toggleMenu(show){header.classList.toggle('open',show);menu.setAttribute('aria-expanded',String(show))}
menu.onclick=()=>toggleMenu(!header.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
const anchors=all('nav a'), sections=all('main section[id]');
const languageLinks=all('.languages a');
// Keep readers in their current section when switching languages.
const compactHeader=matchMedia('(max-width:460px)');
const pdfLink=$('.navpdf');
function positionDownload(){
 if(compactHeader.matches)$('#nav').append(pdfLink);
 else menu.before(pdfLink);
}
positionDownload();
compactHeader.addEventListener('change',positionDownload);
let active='';
function scrollState(){
 header.classList.toggle('scrolled',scrollY>25);
 let id=sections.filter(el=>el.getBoundingClientRect().top<=innerHeight*.38).at(-1)?.id||'start';
 if(id===active)return;
 active=id;
 languageLinks.forEach(a=>{a.hash=id==='start'?'':id});
 anchors.forEach(a=>{const yes=a.hash==='#'+id;a.classList.toggle('active',yes);yes?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')});
}
scrollState();addEventListener('scroll',scrollState,{passive:true});addEventListener('resize',scrollState);
if('IntersectionObserver' in window&&!reduced.matches){
 const observer=new IntersectionObserver(events=>{for(const ev of events)if(ev.isIntersecting){ev.target.classList.remove('waiting');observer.unobserve(ev.target)}},{rootMargin:'60px'});
 all('.enter').forEach(el=>{el.classList.add('waiting');observer.observe(el)});
}
function setMotion(pause){
 document.body.classList.toggle('still',pause);
 motion.title=pause?label('Animation starten','Animasyonu başlat','Start animation'):label('Animation pausieren','Animasyonu duraklat','Pause animation');
 motion.setAttribute('aria-label',motion.title);
 if(pause)all('.waiting').forEach(el=>el.classList.remove('waiting'));
 window.dispatchEvent(new Event('cosmosupdate'));
}
setMotion(reduced.matches);motion.onclick=()=>setMotion(!document.body.classList.contains('still'));
reduced.addEventListener('change',e=>setMotion(e.matches));
music.volume=.6;
function musicState(){
 const playing=!music.paused;
 sound.setAttribute('aria-label',playing?label('Musik ausschalten','Müziği kapat','Turn music off'):label('Musik einschalten','Müziği aç','Turn music on'));
 sound.setAttribute('aria-pressed',String(playing));
 sound.lastElementChild.textContent=playing?label('Ton an','Ses açık','Sound on'):label('Ton aus','Ses kapalı','Sound off');
}
music.onplay=music.onplaying=music.onpause=musicState;
sound.onclick=()=>music.paused?music.play().catch(musicState):music.pause();
const texts=en?[
 ['What does freedom feel like in my body?','When I left prison, the door was open. With every step I took outside, I realized how long it would take to move freely again.'],
 ['How sure am I?','Sometimes I was convinced someone was against me. Now I wonder how much I really knew and how much I read into their words.'],
 ['What stays with us after a moment has passed?','When I think of the red ruby, my grandmother is here with me again. Back then, I listened to her stories. Today I listen for traces of my roots.']
]:tr?[
 ['Özgürlük bedenim için ne demek?','Tahliye olduğumda kapı açıktı. Dışarıda attığım her adımda, yeniden özgürce hareket edebilmemin ne kadar zaman alacağını fark ediyordum.'],
 ['Bundan ne kadar eminim?','Bazen birinin bana karşı olduğundan emindim. Bugün kendime soruyorum. Gerçekten ne biliyordum, onun sözlerine ben hangi anlamları yüklemiştim?'],
 ['Bir andan geriye ne kalır?','Kırmızı yakutu düşündüğümde büyükannem yine yanımda. O zamanlar hikâyelerini dinlerdim. Bugün o hikâyelerde köklerimden bir iz arıyorum.']
]:[
 ['Was bedeutet Freiheit für meinen Körper?','Nach der Haft war die Tür offen. Mit jedem Schritt draußen merkte ich, wie lange es dauern würde, bis ich mich wieder frei bewegen konnte.'],
 ['Wie sicher bin ich mir?','Manchmal war ich überzeugt, jemand sei gegen mich. Heute frage ich mich, was ich wirklich wusste und was ich in seine Worte hineingehört hatte.'],
 ['Was bleibt von einem Augenblick?','Wenn ich an den roten Rubin denke, ist meine Großmutter wieder da. Damals hörte ich ihre Geschichten. Heute suche ich darin ein Stück meiner Herkunft.']
];
function think(i){
 const node=$('.thought');const b=document.createElement('b');b.textContent=texts[i][0];node.replaceChildren(b,texts[i][1]);
 all('.choices button').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
 if(!document.body.classList.contains('still'))node.animate([{opacity:.15,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:500});
}
all('.choices button').forEach((b,i)=>b.onclick=()=>think(i));all('[data-think]').forEach(a=>a.onclick=()=>think(+a.dataset.think));think(0);
const reader=$('#reader'),chapter=$('#chapter'),page=$('#pages'),area=$('#text');
function nameOf(i){
 if(en)return i===0?'Preface':i===12?'Afterword':'Chapter '+i;
 if(tr)return i===0?'Önsöz':i===12?'Sonsöz':i+'. Bölüm';
 return i===0?'Vorwort':i===12?'Schlusswort':'Kapitel '+i
}
// Localize the chapter menu. The book itself stays in the original German.
const englishChapterMenu=[
 'Preface','1982 – My Birth and My Family','1985–1988 – My Mother’s Home Village',
 '1988–1996 – The Street','1996 – An Encounter at the R&B Club',
 'K. – Between Rap, Friendship and the Abyss','The Fine Line','The Omen of Elmshagen',
 '2018–2020 – Between Freedom and the Astral Realm','2020–2021 – Back at My Father’s House',
 'Fault Lines','The Free Spirit','What I See Differently Today'
];
BUCH.forEach((c,i)=>{
 const title=en?englishChapterMenu[i]??c.title:c.title;
 chapter.add(new Option((i?nameOf(i)+' · ':'')+title,i));
});
let current=0, size=0;
function readChapter(i){
 current=i;chapter.value=i;
 const entry=BUCH[i],head=document.createElement('h2'),tag=document.createElement('small');
 head.textContent=entry.title;tag.textContent=i===0?'Cihan Dalgıç':nameOf(i);
 area.replaceChildren(tag,head,...entry.p.map((t,k)=>{const p=document.createElement(entry.heads?.includes(k)?'h3':'p');p.textContent=t;return p}));
 $('#before').disabled=i===0;
 $('#after').textContent=i===BUCH.length-1
  ?label('Buch schließen','Kitabı kapat','Close book')
  :label('Weiter zum '+nameOf(i+1),i===11?'Sonsöze geç':(i+1)+'. bölüme geç','Continue to '+nameOf(i+1));
 tag.lang=document.documentElement.lang;
 page.scrollTop=0;
}
chapter.onchange=()=>readChapter(+chapter.value);
$('#before').onclick=()=>{if(current)readChapter(current-1)};
$('#after').onclick=()=>current===BUCH.length-1?reader.close():readChapter(current+1);
$('#font').onclick=()=>{size=(size+1)%3;$('#pages article').style.fontSize=['','1.36rem','1.55rem'][size]};
all('[data-read]').forEach(b=>b.onclick=()=>{readChapter(0);reader.showModal();page.scrollTop=0});
const rail=$('.rail'),light=$('#light'),photos=all('.rail button'),screen=$('#cinema'),vp=$('video',screen),clips=all('.clip');
let selected=0,film=0,sequence=false,wasPlaying=false;
function railStep(dir){
 const end=rail.scrollWidth-rail.clientWidth;
 const step=photos[1].offsetLeft-photos[0].offsetLeft;
 const x=rail.scrollLeft;
 rail.scrollTo({left:dir>0&&x>=end-3?0:dir<0&&x<=2?end:x+dir*step,behavior:document.body.classList.contains('still')?'instant':'smooth'})
}
function view(i){
 selected=(i+photos.length)%photos.length;
 const pic=$('img',photos[selected]),target=$('figure img',light);
 target.src=pic.src;target.alt=pic.alt;
 $('figcaption',light).textContent=pic.alt+'  ·  '+(selected+1)+' / '+photos.length;
 if(!light.open)light.showModal();
}
photos.forEach((b,i)=>b.onclick=()=>view(i));
const descriptions=en?[
 'From Istanbul to Hamburg’s St. Pauli district, one question follows Cihan. What does it mean to be free?',
 'Young Cihan holds the ruby as his grandmother tells him stories.',
 'Cihan records rap vocals in his friend’s home studio in Kiel.',
 'On January 23, 2018, Cihan walks out of prison after more than six and a half years.',
 'A glowing ornament as Cihan remembers seeing it.'
]:tr?[
 'İstanbul’dan Hamburg’un St. Pauli semtine uzanan bir soru. Özgürlük ne demek?',
 'Büyükannesi hikâyeler anlatırken küçük Cihan elinde yakutu tutuyor.',
 'Cihan, Kiel’de arkadaşının ev stüdyosunda rap kaydı yapıyor.',
 'Cihan, altı buçuk yılı aşkın bir sürenin ardından 23 Ocak 2018’de cezaevinden çıkıyor.',
 'Cihan’ın hatırladığı hâliyle ışık saçan bir motif.'
]:['Istanbul, Hamburg-St. Pauli und die Frage, was Freiheit bedeutet.','Der kleine Cihan hält den Rubin in der Hand, während seine Großmutter Geschichten erzählt.','Im Heimstudio seines Freundes in Kiel nimmt Cihan Rap auf.','Am 23. Januar 2018 verlässt Cihan nach mehr als sechseinhalb Jahren die Haft.','Ein leuchtendes Ornament, wie Cihan es in seiner Erinnerung wahrnahm.'];
descriptions.splice(1,0,clips[1].dataset.description);
function watch(i){
 if(!screen.open){wasPlaying=!music.paused;music.pause();screen.showModal()}
 film=(i+clips.length)%clips.length;
 const card=clips[film],src=$('a',card).href,title=$('h3',card).textContent;
 vp.pause();vp.src=src;vp.poster=$('img',card).src;vp.setAttribute('aria-label',title);
 $('.vidinfo b').textContent=title;$('.vidinfo a').href=src;
 $('.synopsis').textContent=descriptions[film];vp.play().catch(()=>{});
}
all('[data-video]').forEach(b=>b.onclick=()=>{sequence=!!b.dataset.sequence;watch(+b.dataset.video)});
vp.onended=()=>{if(sequence&&film<clips.length-1)watch(film+1)};
screen.addEventListener('close',()=>{vp.pause();vp.removeAttribute('src');vp.load();if(wasPlaying)music.play().catch(()=>{});sequence=false});
for(const [root,fn] of [[$('.gallery'),railStep],[light,dir=>view(selected+dir)],[screen,dir=>watch(film+dir)]]){
 $('.prevBtn',root).onclick=()=>fn(-1);$('.nextBtn',root).onclick=()=>fn(1)
}
let touchX,touchY;
light.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY},{passive:true});
light.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>48&&Math.abs(e.changedTouches[0].clientY-touchY)<75)view(selected-Math.sign(dx))},{passive:true});
all('dialog').forEach(d=>{$('.dismiss',d).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&d.classList.contains('popup'))d.close()})});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')toggleMenu(false);
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 const dir=e.key==='ArrowRight'?1:-1;
 if(light.open)view(selected+dir);
 if(screen.open&&e.target!==vp)watch(film+dir)
});
const share=$('#share'),link=$('#share input'),copy=$('#share .primary');
$('#shareOpen').onclick=async()=>{
 const local=location.protocol==='file:'||['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 link.hidden=copy.hidden=local;copy.style.display=local?'none':'flex';
 if(local){$('#share p').textContent=label('Diese Vorschau läuft auf deinem PC. Nach der Veröffentlichung kannst du hier den öffentlichen Link kopieren.','Bu önizleme bilgisayarınızda çalışıyor. Site yayımlandığında bağlantıyı buradan kopyalayabilirsiniz.','You’re viewing a local preview. Once the site is published, you can copy the public link here.')}
 else{
  link.value=document.querySelector('link[rel=canonical]').href;
  copy.textContent=label('Link kopieren','Bağlantıyı kopyala','Copy link');
  $('#share p').textContent=$('meta[property="og:title"]').content;
  if(navigator.share)try{await navigator.share({url:link.value,title:document.title});return}catch(e){if(e.name==='AbortError')return}
 }
 share.showModal();
};
copy.onclick=async()=>{
 try{
  await navigator.clipboard.writeText(link.value);
  copy.textContent=label('Kopiert','Kopyalandı','Copied');
 }catch{
  link.focus();link.select();
  copy.textContent=label('Markierten Link kopieren','Seçili bağlantıyı kopyala','Copy the selected link');
 }
};


