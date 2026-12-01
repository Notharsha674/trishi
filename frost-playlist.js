/* Yeon's Frost Mix: clean YouTube Music links, no in-page third-party ads.
 * Keep selections and favourites on the device. No result submission. */
(()=>{
'use strict';
const scene=document.getElementById('frost-playlist');
if(!scene)return;
const $=id=>document.getElementById(id);
  const tracks=[
    {title:'Kabhi Kabhi Aditi',artist:'Rashid Ali · A. R. Rahman',mood:'ash',note:'The original birthday-site song. Starting with a familiar one.',emoji:'☀️',local:true},
    {title:'Willful (任性)',artist:'Mayday 五月天',mood:'frost',note:'The First Frost opening theme. Proper winter-movie energy.',emoji:'❄️'},
    {title:'Like a Sunny Day, Like a Rainy Day (像晴天像雨天)',artist:'Silence Wang 汪苏泷',mood:'frost',note:'A little sunshine and rain from The First Frost soundtrack.',emoji:'🌧️'},
    {title:"It's You (是你)",artist:'Li Yuchun 李宇春',mood:'frost',note:'The First Frost ending song. Saving this one for the quiet bit.',emoji:'🌙'},
    {title:'My Dear',artist:'Zhang Yihao 张洢豪',mood:'frost',note:'A softer soundtrack pick, for the winter mood.',emoji:'☁️'},
    {title:'Ilahi',artist:'Arijit Singh',mood:'ash',note:'For travel plans, random adventures and absolutely no schedule.',emoji:'🚗'},
    {title:'Love You Zindagi',artist:'Jasleen Royal',mood:'ash',note:'Reminder to enjoy the little stuff. Birthday homework done.',emoji:'🌼'},
    {title:'Khaabon Ke Parinday',artist:'Mohit Chauhan · Alyssa Mendonsa',mood:'ash',note:'Windows down, headphones on, zero serious conversations.',emoji:'🛣️'},
    {title:'Yaaron',artist:'KK',mood:'ash',note:'One actual friendship anthem. No dramatic speeches needed.',emoji:'🎸'},
    {title:'Kho Gaye Hum Kahan',artist:'Jasleen Royal · Prateek Kuhad',mood:'chill',note:'The late-night, looking-through-old-photos kind of track.',emoji:'📸'},
    {title:'Safarnama',artist:'Lucky Ali',mood:'chill',note:'For when life needs a small change of scenery.',emoji:'🌿'},
    {title:'Alag Aasmaan',artist:'Anuv Jain',mood:'chill',note:'Quiet headphones, cool evening, and a little space to think.',emoji:'🌌'},
    {title:"It's You",artist:'Ali Gatie',mood:'chill',note:'Bonus track from the files Ash picked. Not the Li Yuchun soundtrack song.',emoji:'🎙️'},
    {title:'My Dear',artist:'Element Eleéeh',mood:'chill',note:'Bonus track from the files Ash picked. Not the Zhang Yihao soundtrack song.',emoji:'✨'},
    {title:'Kasoor',artist:'Prateek Kuhad',mood:'chill',note:'A soft indie track for a quiet evening.',emoji:'🎨'},
    {title:'Khoj (Passing By)',artist:'When Chai Met Toast',mood:'ash',note:'Easy-going road-trip music. No big speech necessary.',emoji:'🚌'},
    {title:'Iktara',artist:'Kavita Seth · Amit Trivedi',mood:'chill',note:'Old-school calm, rainy afternoon vibes.',emoji:'🪕'},
    {title:'Baarishein (Acoustic)',artist:'Anuv Jain',mood:'chill',note:'The acoustic version, for the rainy-night playlist.',emoji:'☔'}
  ];

// Embedded official YouTube player links; songs with uncertain individual videos
// use a specific track segment from a published First Frost OST compilation.
const videoSources=Object.freeze({
  1:{id:'d9ktAt-Gg2k'},
  2:{id:'1krS9qno6Qs',start:827,end:1062},
  3:{id:'EGD-rOV_tM8'},
  4:{id:'1krS9qno6Qs',start:2754,end:2998},
  5:{id:'fdubeMFwuGs'},
  6:{id:'bw7bVpI5VcM'},
  7:{id:'R0XjwtP_iTY'},
  8:{id:'LCfvYo3ILG0'},
  9:{id:'vt4jX0iRgCg'},
  10:{id:'7mTDBsdfw88'},
  11:{id:'vA86QFrXoho'},
  12:{id:'PXGycbkbtW0'},
  13:{id:'g0dNcA7c188'},
  14:{id:'BmUe3-sfr7E'},
  15:{id:'LMEdbBK4bk0'},
  16:{id:'4sMdGz8rbcs'},
  17:{id:'NLKwRW2y-sg'}
});
let playingIndex=null;
function stopPlayer(){
  const frame=$('frost-player-frame');
  frame.removeAttribute('src');
  $('frost-player-panel').hidden=true;
  playingIndex=null;
}
function playHere(index){
  if(!Number.isInteger(index)||index<0||index>=tracks.length)return;
  choose(index);
  if(index===0){
    stopPlayer();
    window.TRISHI_STREAM_ACTIVE=false;
    if(window.TrishiMusic?.resumeBirthday)window.TrishiMusic.resumeBirthday();
    else $('birthday-audio')?.play().catch(()=>{});
    return;
  }
  const source=videoSources[index],track=tracks[index];
  if(!source)return;
  // The birthday audio stops before the newly selected player starts.
  window.TrishiMusic?.pauseForPlaylist?.();
  const panel=$('frost-player-panel'),frame=$('frost-player-frame');
  if(playingIndex===index && !panel.hidden)return;
  frame.removeAttribute('src');
  const parts=['rel=0','playsinline=1','autoplay=1'];
  if(source.start!==undefined)parts.push('start='+source.start);
  if(source.end!==undefined)parts.push('end='+source.end);
  frame.title=track.title+' — '+track.artist;
  $('frost-player-title').textContent=track.title+' — '+track.artist;
  $('frost-player-help').textContent='Play right here. If the video is blocked, use the YouTube Music link below.';
  const fallback=$('frost-player-fallback');
  fallback.href=musicUrl(track);
  panel.hidden=false;
  frame.src='https://www.youtube-nocookie.com/embed/'+source.id+'?'+parts.join('&');
  playingIndex=index;
  panel.scrollIntoView?.({behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?'auto':'smooth',block:'nearest'});
}
$('frost-player-close').addEventListener('click',stopPlayer);
new MutationObserver(()=>{if(scene.hidden)stopPlayer()}).observe(scene,{attributes:true,attributeFilter:['hidden']});
const moods={all:'All songs',frost:'The First Frost OST',ash:"Ash's picks",chill:'Chill corner',favorites:'Favourites'};
const storageKey='trishi-frost-favorites-v1';
const readSaved=()=>{
  try{
    const values=JSON.parse(localStorage.getItem(storageKey)||'[]');
    return new Set(Array.isArray(values)?values.filter(i=>Number.isInteger(i)&&i>=0&&i<tracks.length):[]);
  }catch{return new Set()}
};
const favorites=readSaved();
let selected=0,filter='all';
const searchText=t=>t.title+' '+t.artist+(t.mood==='frost'?' The First Frost OST':'');
const musicUrl=t=>'https://music.youtube.com/search?q='+encodeURIComponent(searchText(t));
const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify([...favorites]))}catch{}};
const pauseBirthday=()=>window.TrishiMusic?.pauseForPlaylist?.();
const match=(t,i)=>filter==='all'||(filter==='favorites'?favorites.has(i):t.mood===filter);
const indices=()=>tracks.map((t,i)=>match(t,i)?i:-1).filter(i=>i>=0);
function action(text,cls,handle,aria){
 const button=document.createElement('button');
 button.type='button';button.className=cls;button.textContent=text;
 if(aria)button.setAttribute('aria-label',aria);
 button.addEventListener('click',handle);
 return button;
}
function listenLink(index,cls,text){
 const t=tracks[index];
 return action(text,cls,()=>playHere(index),'Play '+t.title+' by '+t.artist+' inside the website');
}
function renderList(){
 const list=$('frost-tracks');
 const fragment=document.createDocumentFragment();
 const shown=indices();
 for(const index of shown){
   const t=tracks[index];
   const row=document.createElement('div');
   row.className='frost-track'+(index===selected?' is-picked':'');
   row.setAttribute('role','listitem');
   const pick=action('', 'frost-track-pick',()=>choose(index),'Select '+t.title);
   const no=document.createElement('span');no.className='frost-number';no.textContent=String(index+1).padStart(2,'0');
   const emoji=document.createElement('span');emoji.className='frost-track-emoji';emoji.textContent=t.emoji;
   const info=document.createElement('span');info.className='frost-track-info';
   const name=document.createElement('strong');name.textContent=t.title;
   const artist=document.createElement('small');artist.textContent=t.artist;
   info.append(name,artist);pick.append(no,emoji,info);
   if(index===selected)pick.setAttribute('aria-current','true');
   const fav=action(favorites.has(index)?'♥':'♡','frost-heart'+(favorites.has(index)?' liked':''),()=>{
     favorites.has(index)?favorites.delete(index):favorites.add(index);save();renderSelection();renderList();
   },(favorites.has(index)?'Remove ':'Save ')+t.title+' favourite');
   fav.setAttribute('aria-pressed',String(favorites.has(index)));
   const link=listenLink(index,'frost-track-listen','▶ Here');
   row.append(pick,fav,link);
   fragment.append(row);
 }
 list.replaceChildren(fragment);
 $('frost-count').textContent=shown.length+' of '+tracks.length+' songs';
 $('frost-list-name').textContent=moods[filter];
 $('frost-empty').hidden=shown.length>0;
 document.querySelectorAll('[data-frost-filter]').forEach(btn=>{
   const isOn=btn.dataset.frostFilter===filter;
   btn.classList.toggle('active',isOn);
   btn.setAttribute('aria-pressed',String(isOn));
 });
}
function renderSelection(){
 const t=tracks[selected];
 $('frost-selected-index').textContent='TRACK '+String(selected+1).padStart(2,'0')+' / '+tracks.length;
 $('frost-selected-emoji').textContent=t.emoji;
 $('frost-selected-genre').textContent=t.mood==='frost'?'THE FIRST FROST OST':t.mood==='ash'?"ASH'S PICKS":'SOFT & CHILL';
 $('frost-selected-title').textContent=t.title;
 $('frost-selected-artist').textContent=t.artist;
 $('frost-selected-note').textContent=t.note;
 const button=$('frost-listen');
 button.textContent=t.local?'▶ Play birthday song':'▶ Listen here';
 button.setAttribute('aria-label','Play '+t.title+' by '+t.artist+' in this website');
 const fav=$('frost-favorite');
 const liked=favorites.has(selected);
 fav.textContent=liked?'♥ Saved':'♡ Save favourite';
 fav.setAttribute('aria-pressed',String(liked));
}
function choose(index){
 if(!Number.isInteger(index)||index<0||index>=tracks.length)return;
 if(index!==selected && playingIndex!==null)stopPlayer();
 selected=index;renderSelection();renderList();
}
$('frost-listen').addEventListener('click',()=>playHere(selected));
$('frost-favorite').addEventListener('click',()=>{
 favorites.has(selected)?favorites.delete(selected):favorites.add(selected);
 save();renderSelection();renderList();
});
$('frost-next').addEventListener('click',()=>{
 const shown=indices();if(!shown.length)return;
 const at=shown.indexOf(selected);
 choose(shown[at<0?0:(at+1)%shown.length]);
 $('frost-pick-message').textContent='Next: '+tracks[selected].title;
});
$('frost-shuffle').addEventListener('click',()=>{
 const shown=indices();if(!shown.length)return;
 const others=shown.filter(i=>i!==selected);
 const options=others.length?others:shown;
 choose(options[Math.floor(Math.random()*options.length)]);
 $('frost-pick-message').textContent='Shuffle pick: '+tracks[selected].title;
});
document.querySelectorAll('[data-frost-filter]').forEach(button=>button.addEventListener('click',()=>{
 filter=button.dataset.frostFilter;
 const shown=indices();if(shown.length&&!shown.includes(selected))selected=shown[0];
 renderSelection();renderList();
 $('frost-list-scroll').scrollTop=0;
}));
window.TrishiFrostPlaylist=Object.freeze({
 list:tracks.map(t=>({title:t.title,artist:t.artist,mood:t.mood})),
 selected:()=>selected,
 select:choose,
 indices
});
renderSelection();renderList();
})();