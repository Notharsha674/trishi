/*
 * TRISHI / YEON BIRTHDAY WEBSITE
 * Change only the values in CONFIG to personalize the site.
 * Drop your pictures into /assets/ as birthday-photo.jpg and memory1.jpg ... memory5.jpg.
 */
const CONFIG = {
  name: 'Trishi',
  nickname: 'Yeon',
  birthdayTitle: 'For Trishi 💌 | A Birthday Surprise'
};

document.title = CONFIG.birthdayTitle;
document.querySelectorAll('[data-name]').forEach(el => {el.textContent = CONFIG.name;});
const scenes = Array.from(document.querySelectorAll('.scene'));
let currentScene = 'welcome';
let restoringSceneHistory = false;
// Each screen is a history entry, without changing the website URL.
try {
  history.replaceState({...(history.state||{}),trishiScene:'welcome'},'');
} catch { /* file:// preview or restricted history state */ }
function goTo(id) {
  const next = document.getElementById(id);
  if (!next || !next.classList.contains('scene')) return;
  if (id!==currentScene && !restoringSceneHistory) {
    try {history.pushState({...(history.state||{}),trishiScene:id},'');}
    catch { /* Navigation still works if browser history is restricted. */ }
  }
  scenes.forEach(el => {el.hidden = true;el.classList.remove('is-active');});
  next.hidden = false;
  // force a new entrance animation whenever the screen is revisited
  void next.offsetWidth;
  next.classList.add('is-active');
  currentScene = id;
  if (id === 'cake') resetCake();
  if (id === 'final') launchConfetti();
  document.body.dataset.scene=id;
  if (id === 'video-finale') {
    keepFinaleBirthdayMusic();
    openFinalVideo();
  } else closeFinalVideo();
  closeQuickNavigation();
  if (id === 'letter') {const scroll = document.querySelector('.letter-scroll');if(scroll)scroll.scrollTop=0;}
}

// The final video plays muted, while the existing birthday song keeps its
// current playback state. Video audio must never compete with the song.
let finalVideoRequest=0;
let finalVideoOpened=false;
const finalVideo=document.getElementById('final-surprise-video');
const finalVideoStatus=document.getElementById('video-finale-status');
function closeFinalVideo(){
  ++finalVideoRequest;
  if(!finalVideoOpened)return;
  finalVideoOpened=false;
  finalVideo.pause();
  finalVideo.removeAttribute('src');
  finalVideo.load();
}
async function openFinalVideo(){
  const request=++finalVideoRequest;
  const source=finalVideo.dataset.videoSrc;
  finalVideoOpened=true;
  finalVideo.muted=true;
  finalVideo.defaultMuted=true;
  finalVideo.hidden=true;
  finalVideoStatus.hidden=false;
  finalVideoStatus.textContent='Loading your surprise…';
  try{
    const response=await fetch(source,{method:'HEAD',cache:'no-store'});
    if(request!==finalVideoRequest)return;
    if(!response.ok)throw Error('not uploaded');
    finalVideo.src=source;
    finalVideo.hidden=false;
    finalVideoStatus.hidden=true;
    try{
      await finalVideo.play();
    }catch(error){
      if(request!==finalVideoRequest)return;
      finalVideoStatus.textContent='Autoplay was blocked. Tap Play on the video.';
      finalVideoStatus.hidden=false;
    }
  }catch{
    if(request!==finalVideoRequest)return;
    finalVideoStatus.textContent='The final video has not been uploaded to the site yet.';
  }
}
// Even if the native video controls offer an unmute button, keep its soundtrack
// silenced so the birthday music remains the sole audio track.
finalVideo.addEventListener('volumechange',()=>{
  if(!finalVideo.muted)finalVideo.muted=true;
});
// Some browsers switch audio focus when video starts. Re-check the song then.
finalVideo.addEventListener('playing',keepFinaleBirthdayMusic);
finalVideo.addEventListener('error',()=>{
  if(document.body.dataset.scene!=='video-finale')return;
  finalVideo.hidden=true;
  finalVideoStatus.hidden=false;
  finalVideoStatus.textContent='Unable to play this video. Please try again later.';
});

document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => goTo(button.dataset.go)));
window.addEventListener('popstate',event=>{
  const target=event.state?.trishiScene;
  const scene=(typeof target==='string' && document.getElementById(target)?.classList.contains('scene'))
    ?target:'welcome';
  restoringSceneHistory=true;
  try{goTo(scene)}finally{restoringSceneHistory=false}
});

const cake = document.getElementById('cake-click');
const status = document.getElementById('wish-status');
function resetCake(){cake.classList.remove('blown');status.textContent='Cake pe tap karke wish maang, jaldi jaldi! 🎂';}
function celebrate(){
  if (cake.classList.contains('blown')) {resetCake();return;}
  cake.classList.add('blown');
  status.textContent=`Wish universe ko bhej di, ${CONFIG.nickname}! Ab cake ka ek bite mere naam 😌✨`;
  launchConfetti();
}
cake.addEventListener('click', celebrate);

let confettiCleanupTimer=null;
function launchConfetti(){
  const box=document.getElementById('confetti');
  if(confettiCleanupTimer!==null){clearTimeout(confettiCleanupTimer);confettiCleanupTimer=null}
  box.textContent='';
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const palette=['#b51c28','#f8be47','#f9e9e4','#f1a8b1','#d86b41'];
  for(let i=0;i<65;i++){
    const dot=document.createElement('span');
    dot.className='confetti-dot';
    dot.style.setProperty('--color',palette[i%palette.length]);
    dot.style.setProperty('--left',`${Math.random()*100}%`);
    dot.style.setProperty('--dur',`${2.5+Math.random()*2}s`);
    dot.style.setProperty('--drift',`${Math.random()*200-100}px`);
    dot.style.setProperty('--angle',`${Math.random()*360}deg`);
    dot.style.animationDelay=`${Math.random()*.7}s`;
    box.appendChild(dot);
  }
  confettiCleanupTimer=setTimeout(()=>{box.textContent='';confettiCleanupTimer=null},5400);
}

// Supports browser back navigation for a multi-screen birthday experience.
window.addEventListener('keydown', e => {
  if(e.key!=='Escape'||['welcome','gifts'].includes(currentScene))return;
  if(!memoryZoom.hidden)return;
  if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;
  goTo('gifts');
});

// Ten chosen photos without the repeated nurse picture, five at a time on the hanging memory wall.
const memoryPhotos = ["assets/memory1.jpg","assets/memory2.jpg","assets/memory3.jpg","assets/memory5.jpg","assets/memory6.jpg","assets/memory7.jpg","assets/memory8.jpg","assets/memory9.jpg","assets/memory10.jpg","assets/memory11.jpg"];

let memoryPage=0;
let memorySwitchId=0;
const memorySlots=Array.from(document.querySelectorAll('.memory-card'));
const memoryGallery=document.querySelector('.memory-gallery');
const memoryPageLabel=document.getElementById('mem-page');
const memoryPrev=document.getElementById('mem-prev');
const memoryNext=document.getElementById('mem-next');
const memoryNames=['chhoti Trishi ♡','mini madam','bachpan ki star','cutie era','sweet memories','time flies yaar','iconic as always','yeh pose 😭','still adorable','birthday girl ♡'];
const photosPerPage=memorySlots.length;
const totalMemoryPages=Math.ceil(memoryPhotos.length/photosPerPage);
const memoryImagePromises=new Map();

// Load AND decode the next page early, rather than fetching the images after the click.
function warmMemoryImage(path){
  if(memoryImagePromises.has(path))return memoryImagePromises.get(path);
  const task=new Promise(resolve=>{
    const image=new Image();
    image.decoding='async';
    image.onload=()=>{
      if(typeof image.decode==='function'){
        image.decode().catch(()=>{}).then(()=>resolve(true));
      }else resolve(true);
    };
    image.onerror=()=>resolve(false);
    image.src=path;
  });
  memoryImagePromises.set(path,task);
  return task;
}
function warmMemoryPage(page){
  if(page<0||page>=totalMemoryPages)return Promise.resolve([]);
  return Promise.all(memoryPhotos.slice(page*photosPerPage,(page+1)*photosPerPage).map(warmMemoryImage));
}
function setMemoryPager(loading=false){
  memoryPageLabel.textContent=`${memoryPage+1} / ${totalMemoryPages}`;
  memoryPrev.disabled=loading||memoryPage===0;
  memoryNext.disabled=loading||memoryPage===totalMemoryPages-1;
  memoryPrev.setAttribute('aria-busy',String(loading));
  memoryNext.setAttribute('aria-busy',String(loading));
}
async function showMemoryPage(page){
  const nextPage=Math.max(0,Math.min(totalMemoryPages-1,page));
  if(nextPage===memoryPage)return;
  const ticket=++memorySwitchId;
  memoryPage=nextPage;

  // Immediately cover the old photos. Page 1 must never remain visible while page 2 loads.
  memoryGallery.classList.add('is-loading');
  memoryGallery.setAttribute('aria-busy','true');
  setMemoryPager(true);
  await warmMemoryPage(nextPage);
  if(ticket!==memorySwitchId)return;

  const decodes=[];
  memorySlots.forEach((card,i)=>{
    const index=memoryPage*photosPerPage+i;
    const photo=card.querySelector('img');
    const label=card.querySelector('small');
    const exists=index<memoryPhotos.length;
    card.style.visibility=exists?'visible':'hidden';
    if(!exists)return;
    photo.style.display='';
    photo.src=memoryPhotos[index];
    photo.alt=`Trishi photo ${index+1} of ${memoryPhotos.length}`;
    label.textContent=memoryNames[index];
  // Use the photo's actual visible caption as its accessible name.
    if(typeof photo.decode==='function'){
      decodes.push(photo.decode().catch(()=>{photo.style.display='none';}));
    }else{
      decodes.push(new Promise(resolve=>{
        if(photo.complete)return resolve();
        photo.addEventListener('load',resolve,{once:true});
        photo.addEventListener('error',()=>{photo.style.display='none';resolve();},{once:true});
      }));
    }
  });
  await Promise.all(decodes);
  if(ticket!==memorySwitchId)return;

  memorySlots.forEach(card=>{
    card.classList.remove('flip-photo');
    void card.offsetWidth;
    card.classList.add('flip-photo');
  });
  memoryGallery.classList.remove('is-loading');
  memoryGallery.setAttribute('aria-busy','false');
  setMemoryPager(false);
  // Keep both page sets cached so navigating backwards is instant.
  void warmMemoryPage(memoryPage+1);
  void warmMemoryPage(memoryPage-1);
}
memoryPrev.addEventListener('click',()=>{void showMemoryPage(memoryPage-1);});
memoryNext.addEventListener('click',()=>{void showMemoryPage(memoryPage+1);});
setMemoryPager();
// Prefetch the second page as soon as the birthday website starts loading.
void warmMemoryPage(1);



// A full-size, keyboard-accessible memory photo viewer.
const memoryZoom=document.getElementById('memory-zoom');
const zoomImage=document.getElementById('zoom-image');
const zoomCaption=document.getElementById('zoom-caption');
const zoomPrev=document.getElementById('zoom-prev');
const zoomNext=document.getElementById('zoom-next');
const zoomClose=document.getElementById('zoom-close');
let zoomIndex=0,zoomOpener=null;
function displayZoomPhoto(index){
  zoomIndex=(index+memoryPhotos.length)%memoryPhotos.length;
  zoomImage.style.opacity='0';
  zoomImage.onload=()=>{zoomImage.style.opacity='1';};
  zoomImage.onerror=()=>{zoomImage.style.opacity='1';};
  zoomImage.src=memoryPhotos[zoomIndex];
  if(zoomImage.complete && zoomImage.naturalWidth)zoomImage.style.opacity='1';
  zoomImage.alt=`Trishi's memory photo ${zoomIndex+1}`;
  zoomCaption.textContent=`${memoryNames[zoomIndex]} · ${zoomIndex+1} / ${memoryPhotos.length}`;
  void warmMemoryImage(memoryPhotos[(zoomIndex+1)%memoryPhotos.length]);
}
function openMemoryZoom(slot){
  if(memoryGallery.classList.contains('is-loading'))return;
  const index=memoryPage*photosPerPage+slot;
  if(index>=memoryPhotos.length)return;
  zoomOpener=memorySlots[slot];
  memoryZoom.hidden=false;
  displayZoomPhoto(index);
  zoomClose.focus();
}
function closeMemoryZoom(){
  if(memoryZoom.hidden)return;
  memoryZoom.hidden=true;
  zoomImage.onload=null;
  zoomImage.onerror=null;
  zoomImage.removeAttribute('src');
  zoomOpener?.focus();
}
memorySlots.forEach((card,slot)=>{
  card.tabIndex=0;
  card.setAttribute('role','button');
  // Use the photo's actual visible caption as its accessible name.
  card.addEventListener('click',()=>openMemoryZoom(slot));
  card.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();openMemoryZoom(slot);}
  });
});
zoomClose.addEventListener('click',closeMemoryZoom);
zoomPrev.addEventListener('click',()=>displayZoomPhoto(zoomIndex-1));
zoomNext.addEventListener('click',()=>displayZoomPhoto(zoomIndex+1));
memoryZoom.addEventListener('click',e=>{if(e.target===memoryZoom)closeMemoryZoom();});
document.addEventListener('keydown',e=>{
  if(memoryZoom.hidden)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeMemoryZoom();}
  else if(e.key==='ArrowLeft'){e.preventDefault();displayZoomPhoto(zoomIndex-1);}
  else if(e.key==='ArrowRight'){e.preventDefault();displayZoomPhoto(zoomIndex+1);}
  else if(e.key==='Tab'){
    // Keep keyboard focus inside the modal until it closes.
    const controls=[zoomClose,zoomPrev,zoomNext];
    const position=controls.indexOf(document.activeElement);
    if(e.shiftKey && (position<=0)){e.preventDefault();controls[controls.length-1].focus();}
    else if(!e.shiftKey && (position===controls.length-1||position===-1)){
      e.preventDefault();controls[0].focus();
    }
  }
},true);

// Reading progress for the already-visible long Hinglish letter.
const letterScroll=document.querySelector('.letter-scroll');
const letterProgress=document.getElementById('letter-progress');
const letterProgressFill=document.getElementById('letter-progress-fill');
function updateLetterProgress(){
  const max=letterScroll.scrollHeight-letterScroll.clientHeight;
  const percent=max>0?Math.max(0,Math.min(100,Math.round(letterScroll.scrollTop/max*100))):100;
  letterProgressFill.style.width=percent+'%';
  letterProgress.setAttribute('aria-valuenow',String(percent));
}
letterScroll.addEventListener('scroll',updateLetterProgress,{passive:true});
updateLetterProgress();

// Tiny bestie roast when opening gift three — the letter itself stays sweet.
const thirdGift = document.querySelector('.gift[data-go="letter"]');
if(thirdGift) thirdGift.title='Gift 3 mein cute letter aur free roast. Ready ho, madam? 😌';


// Try to start music immediately. Browsers may block sound until a user gesture.
const birthdayAudio=document.getElementById('birthday-audio');
const musicButton=document.getElementById('music-button');
const musicLabel=document.getElementById('music-label');
let userStoppedMusic=false;
birthdayAudio.volume=0.44;
function updateMusicButton(){
  const localAudio=document.getElementById('frost-local-audio');
  if(window.TRISHI_FROST_LOCAL_ACTIVE && localAudio){
    const active=!localAudio.paused;
    musicLabel.textContent=active?'Pause playlist':'Play playlist';
    musicButton.setAttribute('aria-label',active?'Pause selected playlist song':'Play selected playlist song');
    musicButton.setAttribute('aria-pressed',String(active));
    return;
  }
  const active=!birthdayAudio.paused;
  musicLabel.textContent=active?'Pause song':'Play song';
  musicButton.setAttribute('aria-label',active?'Pause birthday song':'Play birthday song');
  musicButton.setAttribute('aria-pressed',String(active));
}
// Keep the birthday song playing through the muted finale. A visitor who
// deliberately paused the song stays in control of their own music.
function keepFinaleBirthdayMusic(){
  if(document.body.dataset.scene!=='video-finale' || window.TRISHI_FROST_LOCAL_ACTIVE)return;
  // A previous embedded playlist can leave its suppression flag set after
  // its player closes; return to the birthday track for this ending only.
  if(window.TRISHI_STREAM_ACTIVE){
    window.TrishiMusic?.resumeBirthday?.();
  }else if(!userStoppedMusic && birthdayAudio.paused){
    playBirthdayMusic();
  }
}
function playBirthdayMusic(){
  if(window.TRISHI_FROST_LOCAL_ACTIVE || window.TRISHI_STREAM_ACTIVE)return;
  const attempted=birthdayAudio.play();
  if(attempted?.catch)attempted.catch(()=>{
    updateMusicButton();
    if(!userStoppedMusic && birthdayAudio.paused){
      musicLabel.textContent='Tap to start music';
      musicButton.title='Tap anywhere to start the birthday song';
    }
  });
}
window.TrishiMusic=Object.freeze({
  pauseForPlaylist(){
    userStoppedMusic=true;
    window.TRISHI_STREAM_ACTIVE=true;
    birthdayAudio.pause();
    updateMusicButton();
  },
  resumeBirthday(){
    window.TRISHI_STREAM_ACTIVE=false;
    userStoppedMusic=false;
    playBirthdayMusic();
  }
});
musicButton.addEventListener('click',()=>{
  if(window.TRISHI_STREAM_ACTIVE)window.TRISHI_STREAM_ACTIVE=false;
  if(window.TRISHI_FROST_LOCAL_ACTIVE){
    const localAudio=document.getElementById('frost-local-audio');
    if(localAudio && localAudio.hasAttribute('src')){
      if(localAudio.paused)localAudio.play().catch(()=>{});
      else localAudio.pause();
    }
    updateMusicButton();
    return;
  }
  if(birthdayAudio.paused){userStoppedMusic=false;playBirthdayMusic();}
  else{userStoppedMusic=true;birthdayAudio.pause();}
});
document.querySelectorAll('button[data-go]').forEach(button=>{
  button.addEventListener('click',()=>{if(birthdayAudio.paused && !userStoppedMusic)playBirthdayMusic();});
});
birthdayAudio.addEventListener('play',updateMusicButton);
birthdayAudio.addEventListener('pause',updateMusicButton);
// Recover from a browser-induced pause during video playback, but never undo
// the visitor's intentional Pause button action.
birthdayAudio.addEventListener('pause',()=>{
  if(document.body.dataset.scene==='video-finale' && !userStoppedMusic)
    queueMicrotask(keepFinaleBirthdayMusic);
});
window.addEventListener('trishi-frost-local-state',updateMusicButton);
birthdayAudio.addEventListener('error',()=>{
  musicLabel.textContent='Audio unavailable';
  musicButton.title='Song could not load. Check the audio file.';
});
updateMusicButton();

// Browsers often block sound on page load. The first tap anywhere unlocks it.
function startMusicOnInteraction(event){
  // Navigating, voting, or loading files in the Frost playlist should not restart the birthday song.
  if(event.target?.closest?.('#frost-playlist'))return;
  if(window.TRISHI_FROST_LOCAL_ACTIVE || window.TRISHI_STREAM_ACTIVE)return;
  if(event.target?.closest?.('#frost-listen, .frost-track-listen, #frost-embed-play, #frost-apple-play, #frost-duel-play, #frost-youtube-direct, #frost-apple-direct'))return;
  if(userStoppedMusic || !birthdayAudio.paused) return;
  if(event.target?.closest?.('#music-button')) return; // music button handles itself
  playBirthdayMusic();
}
document.addEventListener('pointerdown',startMusicOnInteraction,{capture:true});
document.addEventListener('keydown',event=>{
  if(!event.repeat) startMusicOnInteraction(event);
},{capture:true});
// Attempt immediately when page opens. This works on browsers that permit autoplay.
playBirthdayMusic();


// Fast navigation to the main screens. Cake and gallery keep their own back button.
const navToggle=document.getElementById('nav-toggle');
const navOptions=document.getElementById('nav-options');
function closeQuickNavigation(){
  navOptions.hidden=true;
  navToggle.setAttribute('aria-expanded','false');
}
navToggle.addEventListener('click',()=>{
  const open=navOptions.hidden;
  navOptions.hidden=!open;
  navToggle.setAttribute('aria-expanded',String(open));
});
document.addEventListener('pointerdown',event=>{
  if(!event.target.closest('.quick-nav'))closeQuickNavigation();
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && !navOptions.hidden){
    closeQuickNavigation();
    event.stopPropagation();
  }
},true);

// Open a random existing memory in the same full-screen photo viewer.
document.getElementById('mem-random').addEventListener('click',()=>{
  zoomOpener=document.getElementById('mem-random');
  memoryZoom.hidden=false;
  displayZoomPhoto(Math.floor(Math.random()*memoryPhotos.length));
  zoomClose.focus();
});

// Copy the note to clipboard with an older-browser fallback.
const copyLetter=document.getElementById('copy-letter');
copyLetter.addEventListener('click',async()=>{
  const paragraphs=Array.from(document.querySelectorAll('#personal-letter p'),p=>p.textContent.trim());
  const note='Dear Trishi (chudail Yeon),\n\n'+paragraphs.join('\n\n');
  let success=false;
  try{
    await navigator.clipboard.writeText(note);
    success=true;
  }catch(error){
    const textarea=document.createElement('textarea');
    textarea.value=note;
    document.body.appendChild(textarea);
    textarea.select();
    success=document.execCommand('copy');
    textarea.remove();
  }
  copyLetter.textContent=success?'Copied!':'Copy manually';
  setTimeout(()=>{copyLetter.textContent='Copy note';},2200);
});

// Music volume is adjustable even when the song is playing.
const volumeSlider=document.getElementById('volume-slider');
volumeSlider.addEventListener('input',()=>{birthdayAudio.volume=Number(volumeSlider.value)/100;});
