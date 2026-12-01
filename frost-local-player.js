/* Local, device-only playback for user-selected audio.
   Copyrighted files are NEVER uploaded, cached remotely, or sent to Ash.
   Browser File API object URLs are revoked when replaced or on unload. */
(()=>{
'use strict';
const playlist=window.TrishiFrostPlaylist;
const $=id=>document.getElementById(id);
if(!playlist||!$('frost-local-audio'))return;
const audio=$('frost-local-audio');
const original=$('birthday-audio');
const loaded=new Map();
const note=$('frost-file-status');
const songTip=document.querySelector('.song-player-tip');
const originalTip=songTip?.textContent||'Kabhi Kabhi Aditi';
let currentAudioIndex=-1;
let currentlyPlaying=false;
window.TRISHI_FROST_LOCAL_ACTIVE=false;
const notify=()=>window.dispatchEvent(new Event('trishi-frost-local-state'));
function normalize(name){
  return name.normalize('NFKD').toLocaleLowerCase()
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/[_+.()[\]{}-]+/g,' ')
    .replace(/\s+/g,' ').trim();
}
function identify(file){
  const t=normalize(file.name);
  // Trailer is a film promotion, not the song. Do not assign automatically.
  if(/\b(trailer|teaser|promo)\b/.test(t))return -1;
  // Two tracks in the uploads are different recordings from the OST entries.
  if(/ali gatie/.test(t))return 12;
  if(/element ele|elee?h|eleéeh/.test(t))return 13;
  if(/mayday|willful|五月天|任性/.test(t))return 1;
  if(/silence wang|sunny day|像晴天像雨天/.test(t))return 2;
  if(/li yuchun|李宇春/.test(t))return 3;
  if(/zhang yihao|张洢豪/.test(t))return 4;
  if(/\bilahi\b/.test(t))return 5;
  if(/love you zindagi/.test(t))return 6;
  if(/khaabon ke parinday/.test(t))return 7;
  if(/\byaaron\b/.test(t))return 8;
  if(/kho gaye hum kahan/.test(t))return 9;
  if(/\bsafarnama\b/.test(t))return 10;
  if(/alag aasmaan/.test(t))return 11;
  if(/kabhi kabhi aditi/.test(t))return 0;
  if(/\bkasoor\b/.test(t))return 14;
  if(/\bkhoj\b|passing by/.test(t))return 15;
  if(/\biktara\b/.test(t))return 16;
  if(/\bbaarishein\b/.test(t))return 17;
  return -1;
}
function isAudioFile(f){
  return !!f && f.size>0 && f.size<=100*1024*1024 &&
    (f.type.startsWith('audio/')||/\.(m4a|mp3|aac|wav|ogg|opus|flac)$/i.test(f.name));
}
function status(text){note.textContent=text}
function setMapping(index,file){
  if(!isAudioFile(file))return false;
  const existing=loaded.get(index);
  if(existing)URL.revokeObjectURL(existing.url);
  loaded.set(index,{url:URL.createObjectURL(file),name:file.name});
  return true;
}
function shouldSuppressOriginal(){return window.TRISHI_FROST_LOCAL_ACTIVE===true}
function pauseOriginal(){
  if(original&&!original.paused)original.pause();
}
function pauseLocal(){
  if(!audio.paused)audio.pause();
}
function clearCurrentSrc(){
  pauseLocal();
  audio.removeAttribute('src');
  audio.load();
  currentAudioIndex=-1;
}
function setSourceForSelection(){
  const index=playlist.selected();
  const file=loaded.get(index);
  if(!file){
    if(currentAudioIndex!==-1)clearCurrentSrc();
    updateControls();
    return false;
  }
  if(currentAudioIndex!==index||audio.src!==file.url){
    audio.pause();audio.src=file.url;audio.load();
    currentAudioIndex=index;
    // Changing selection (including Song Duel votes) must not start audio.
  }
  updateControls();
  return true;
}
function updateControls(){
  const index=playlist.selected();
  const available=loaded.has(index);
  const button=$('frost-local-toggle');
  if(index===0&&!available)button.textContent='▶ Original birthday song';
  else if(!available)button.textContent='▶ Load this song first';
  else button.textContent=audio.paused?'▶ Play selected':'⏸ Pause selected';
  $('frost-local-prev').disabled=loaded.size===0;
  $('frost-local-next').disabled=loaded.size===0;
  if(songTip){
    songTip.textContent=shouldSuppressOriginal() && loaded.has(currentAudioIndex)
      ?playlist.list[currentAudioIndex].title:originalTip;
    songTip.title=songTip.textContent;
  }
  notify();
}
function showLoadedSummary(unmatched){
  let text=loaded.size+' / '+playlist.list.length+' songs ready for local playback.';
  if(unmatched.length)text+=' '+unmatched.length+' file(s) not matched automatically: '+unmatched.slice(0,3).join(', ')+(unmatched.length>3?'…':'')+'. Use “Attach file to highlighted song” for those.';
  status(text);
  updateControls();
}
function loadBatch(files){
  let good=0;const unknown=[];
  for(const file of files){
    if(!isAudioFile(file)){unknown.push(file.name+' (unsupported)');continue}
    const target=identify(file);
    if(target<0){unknown.push(file.name);continue}
    if(setMapping(target,file))good++;
  }
  // Select a loaded file immediately if the birthday track was selected.
  if(!loaded.has(playlist.selected()) && loaded.size>0)playlist.select(loaded.keys().next().value);
  setSourceForSelection();
  showLoadedSummary(unknown);
  if(!good && !unknown.length)status('Choose MP3, M4A or another supported audio format.');
}
$('frost-file-picker').addEventListener('change',e=>{
  const files=[...e.target.files];
  e.target.value='';
  if(!files.length)return;
  loadBatch(files);
});
$('frost-assign-picker').addEventListener('change',e=>{
  const file=e.target.files?.[0];
  e.target.value='';
  if(!file)return;
  const index=playlist.selected();
  if(!setMapping(index,file)){
    status('Please select a valid audio file under 100 MB.');
    return;
  }
  if(currentAudioIndex===index)clearCurrentSrc();
  setSourceForSelection();
  status('Attached '+file.name+' to '+playlist.list[index].title+' on this device only. Press Play selected.');
});
async function playSelected(){
  const index=playlist.selected();
  if(index===0&&!loaded.has(0)){
    restoreOriginal();
    return;
  }
  if(!loaded.has(index)){
    status('No audio loaded for '+playlist.list[index].title+'. Choose files above or use a streaming link.');
    return;
  }
  if(currentAudioIndex!==index)setSourceForSelection();
  window.TRISHI_FROST_LOCAL_ACTIVE=true;
  window.TRISHI_STREAM_ACTIVE=false;
  pauseOriginal();
  audio.volume=Number($('volume-slider')?.value||44)/100;
  try{
    await audio.play();
  }catch{
    status('This browser could not play '+loaded.get(index).name+'. Try a compatible MP3/M4A file.');
  }
  updateControls();
}
function restoreOriginal(){
  pauseLocal();
  window.TRISHI_FROST_LOCAL_ACTIVE=false;
  window.TRISHI_STREAM_ACTIVE=false;
  if(songTip)songTip.textContent=originalTip;
  if(window.TrishiMusic?.resumeBirthday)window.TrishiMusic.resumeBirthday();
  else original?.play().catch(()=>status('Click the regular birthday music button to start the original song.'));
  status('Switched to the original birthday song.');
  updateControls();
}
$('frost-use-birthday').addEventListener('click',restoreOriginal);
$('frost-local-toggle').addEventListener('click',()=>{
  if(!audio.paused&&shouldSuppressOriginal()){audio.pause();updateControls()}
  else void playSelected();
});
function relativeLoaded(step){
  const choices=[...loaded.keys()].sort((a,b)=>a-b);
  if(!choices.length){status('Load some files first.');return}
  const now=playlist.selected(),pos=choices.indexOf(now);
  const next=pos<0?(step>0?choices[0]:choices[choices.length-1]):choices[(pos+step+choices.length)%choices.length];
  playlist.select(next);
  void playSelected();
}
$('frost-local-prev').addEventListener('click',()=>relativeLoaded(-1));
$('frost-local-next').addEventListener('click',()=>relativeLoaded(1));
audio.addEventListener('play',()=>{
  window.TRISHI_FROST_LOCAL_ACTIVE=true;
  pauseOriginal();
  currentlyPlaying=true;
  updateControls();
});
audio.addEventListener('pause',()=>{
  currentlyPlaying=false;
  updateControls();
});
audio.addEventListener('ended',()=>{
  currentlyPlaying=false;
  relativeLoaded(1);
});
audio.addEventListener('error',()=>{
  if(audio.hasAttribute('src'))status('Your browser cannot play this selected file. Try an MP3 or supported M4A.');
});
$('volume-slider')?.addEventListener('input',e=>{
  if(shouldSuppressOriginal())audio.volume=Number(e.target.value)/100;
});
document.getElementById('frost-playlist')?.addEventListener('frost-track-selected',()=>{
  setSourceForSelection();
});
/* Streaming buttons pause local playback and suppress automatic background restarts. */
function handleExternalClick(e){
  if(e.target.closest('#frost-spotify, #frost-youtube-direct, #frost-embed-play, #frost-apple-play, #frost-apple-direct')){
    // The original birthday audio is handled by the playlist's existing code.
    pauseLocal();
    // Streaming player is not the device-local audio player.
    // Keep the existing music button attached to the original song.
    window.TRISHI_FROST_LOCAL_ACTIVE=false;
    updateControls();
  }
}
$('frost-playlist')?.addEventListener('click',handleExternalClick,true);
// Shared ad-free player API, used by Song Duel and every Listen here button.
window.TrishiLocalAudio=Object.freeze({
  has(index){return loaded.has(index);},
  async play(index){
    if(index!==playlist.selected())playlist.select(index);
    await playSelected();
  }
});
window.addEventListener('pagehide',()=>{
  pauseLocal();
  loaded.forEach(({url})=>URL.revokeObjectURL(url));loaded.clear();
});
setSourceForSelection();
})();