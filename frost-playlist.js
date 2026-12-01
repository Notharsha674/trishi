/* Ash's Frost Mix — a curated listening list, not copyrighted audio hosting.
   All listening links open official services or search pages. No background analytics. */
(() => {
  'use strict';
  const scene=document.getElementById('frost-playlist');
  if(!scene)return;
  const $=id=>document.getElementById(id);
  const tracks=[
    {title:'Kabhi Kabhi Aditi',artist:'Rashid Ali · A. R. Rahman',mood:'ash',note:'The original birthday-site song. Starting with a familiar one.',emoji:'☀️',local:true,appleId:'1121136870'},
    {title:'Willful (任性)',artist:'Mayday 五月天',mood:'frost',note:'The First Frost opening theme. Proper winter-movie energy.',emoji:'❄️',youtube:'https://www.youtube.com/watch?v=d9ktAt-Gg2k',embedId:'d9ktAt-Gg2k',appleId:'1787701119'},
    {title:'Like a Sunny Day, Like a Rainy Day (像晴天像雨天)',artist:'Silence Wang 汪苏泷',mood:'frost',note:'A little sunshine and rain from The First Frost soundtrack.',emoji:'🌧️',embedId:'4yoonTVKKHs'},
    {title:"It's You (是你)",artist:'Li Yuchun 李宇春',mood:'frost',note:'The First Frost ending song. Saving this one for the quiet bit.',emoji:'🌙',embedId:'EGD-rOV_tM8',appleId:'1796520817'},
    {title:'My Dear',artist:'Zhang Yihao 张洢豪',mood:'frost',note:'A softer soundtrack pick, for the winter mood.',emoji:'☁️',embedId:'9CqyDL3CNTs',appleId:'1796521013'},
    {title:'Ilahi',artist:'Arijit Singh',mood:'ash',note:'For travel plans, random adventures and absolutely no schedule.',emoji:'🚗',embedId:'fdubeMFwuGs',appleId:'1070912815'},
    {title:'Love You Zindagi',artist:'Jasleen Royal',mood:'ash',note:'Reminder to enjoy the little stuff. Birthday homework done.',emoji:'🌼',embedId:'bw7bVpI5VcM',appleId:'1176102268'},
    {title:'Khaabon Ke Parinday',artist:'Mohit Chauhan · Alyssa Mendonsa',mood:'ash',note:'Windows down, headphones on, zero serious conversations.',emoji:'🛣️',embedId:'R0XjwtP_iTY',appleId:'1116365491'},
    {title:'Yaaron',artist:'KK',mood:'ash',note:'One actual friendship anthem. No dramatic speeches needed.',emoji:'🎸',embedId:'LCfvYo3ILG0',appleId:'302390955'},
    {title:'Kho Gaye Hum Kahan',artist:'Jasleen Royal · Prateek Kuhad',mood:'chill',note:'The late-night, looking-through-old-photos kind of track.',emoji:'📸',embedId:'vt4jX0iRgCg',appleId:'1529568804'},
    {title:'Safarnama',artist:'Lucky Ali',mood:'chill',note:'For when life needs a small change of scenery.',emoji:'🌿',embedId:'7mTDBsdfw88',appleId:'1071074691'},
    {title:'Alag Aasmaan',artist:'Anuv Jain',mood:'chill',note:'Quiet headphones, cool evening, and a little space to think.',emoji:'🌌',embedId:'vA86QFrXoho',appleId:'1710154601'},
    {title:"It's You",artist:'Ali Gatie',mood:'chill',note:'Bonus track from the files Ash picked. Not the Li Yuchun soundtrack song.',emoji:'🎙️',embedId:'PXGycbkbtW0',appleId:'1741493313'},
    {title:'My Dear',artist:'Element Eleéeh',mood:'chill',note:'Bonus track from the files Ash picked. Not the Zhang Yihao soundtrack song.',emoji:'✨',embedId:'g0dNcA7c188'},
    {title:'Kasoor',artist:'Prateek Kuhad',mood:'chill',note:'A soft indie track for a quiet evening.',emoji:'🎨',embedId:'BmUe3-sfr7E'},
    {title:'Khoj (Passing By)',artist:'When Chai Met Toast',mood:'ash',note:'Easy-going road-trip music. No big speech necessary.',emoji:'🚌',embedId:'LMEdbBK4bk0'},
    {title:'Iktara',artist:'Kavita Seth · Amit Trivedi',mood:'chill',note:'Old-school calm, rainy afternoon vibes.',emoji:'🪕',embedId:'ZlOZktsODpA'},
    {title:'Baarishein (Acoustic)',artist:'Anuv Jain',mood:'chill',note:'The acoustic version, for the rainy-night playlist.',emoji:'☔',embedId:'NLKwRW2y-sg'}
  ];
  const names={all:'Entire mix',frost:'The First Frost OST',ash:"Ash's picks",chill:'Chill corner',favorites:'Saved favourites'};
  let filter='all',selected=0,snowEnabled=true;
  const favKey='trishi-frost-favorites-v1';
  const saved=()=>{try{const value=JSON.parse(localStorage.getItem(favKey)||'[]');return Array.isArray(value)?value.filter(x=>Number.isInteger(x)&&x>=0&&x<tracks.length):[]}catch{return []}};
  let favorites=new Set(saved());
  const storeFavorites=()=>{try{localStorage.setItem(favKey,JSON.stringify([...favorites]))}catch{}};
  const query=t=>t.title+' '+t.artist+(t.mood==='frost'?' The First Frost OST':'');
  const youtube=t=>t.youtube || (t.embedId ? 'https://www.youtube.com/watch?v='+t.embedId : 'https://www.youtube.com/results?search_query='+encodeURIComponent(query(t)+' official audio'));
  const spotify=t=>'https://open.spotify.com/search/'+encodeURIComponent(t.title+' '+t.artist);
  const isIncluded=(track,index)=>filter==='all'||filter==='favorites'&&favorites.has(index)||track.mood===filter;
  const visibleIndices=()=>tracks.map((t,i)=>isIncluded(t,i)?i:-1).filter(i=>i!==-1);

  function setLink(link,url){
    link.href=url;
    link.target='_blank';link.rel='noopener noreferrer';
  }
  function createButton(text,cls,onClick,aria){
    const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;
    if(aria)b.setAttribute('aria-label',aria);b.addEventListener('click',onClick);return b;
  }
  function trackRow(track,index){
    const row=document.createElement('div');
    row.className='frost-track'+(selected===index?' is-picked':'');
    row.setAttribute('role','listitem');
    const main=createButton('', 'frost-track-pick',()=>chooseTrack(index),'Select '+track.title);
    const number=document.createElement('span');number.className='frost-number';number.textContent=String(index+1).padStart(2,'0');
    const emoji=document.createElement('span');emoji.className='frost-track-emoji';emoji.textContent=track.emoji;
    const info=document.createElement('span');info.className='frost-track-info';
    const name=document.createElement('strong');name.textContent=track.title;
    const artist=document.createElement('small');artist.textContent=track.artist;
    info.append(name,artist);
    main.append(number,emoji,info);
    if(selected===index)main.setAttribute('aria-current','true');
    const heart=createButton(favorites.has(index)?'♥':'♡','frost-heart'+(favorites.has(index)?' liked':''),()=>{
      favorites.has(index)?favorites.delete(index):favorites.add(index);
      storeFavorites();renderList();renderSelection();
    },(favorites.has(index)?'Remove ':'Save ')+track.title+' favourite');
    heart.setAttribute('aria-pressed',String(favorites.has(index)));
    const action=createButton(track.local?'▶ Original':'▶ Listen here','frost-track-listen',()=>listenHere(index),'Listen to '+track.title+' on this device');
    row.append(main,heart,action);
    return row;
  }
  // Video IDs were cross-checked against titled YouTube sources or the source's published video link. No audio is rehosted.
  function pauseLocalSong(){
    if(window.TrishiMusic?.pauseForPlaylist)window.TrishiMusic.pauseForPlaylist();
    else $('birthday-audio')?.pause();
  }
  function streamStatus(message){
    const status=$('frost-stream-status');
    if(status)status.textContent=message;
  }
  function listenHere(index){
    if(!tracks[index])return;
    chooseTrack(index);
    const track=tracks[index];
    closeEmbed();closeApple();
    if(window.TrishiLocalAudio?.has(index)){
      void window.TrishiLocalAudio.play(index);
      streamStatus('Playing '+track.title+' from your device. No ads, no third-party player.');
      return;
    }
    if(track.local){
      if(window.TrishiMusic?.resumeBirthday)window.TrishiMusic.resumeBirthday();
      else $('birthday-audio')?.play().catch(()=>{});
      streamStatus('Playing the original birthday song.');
      return;
    }
    streamStatus('To listen without ads, select your MP3/M4A files below. No music files are sent to GitHub or Ash.');
    $('frost-file-picker')?.focus();
    $('frost-file-status').textContent='Choose your MP3 or M4A files above. The selected track will then play here without ads.';
    const player=$('frost-device-player');
    if(player)player.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
  }
  function closeEmbed(){
    const frame=$('frost-embed-frame');
    frame.removeAttribute('src'); // Stop YouTube playback when closing / changing tracks
    $('frost-embed-wrap').hidden=true;
    $('frost-embed-play').setAttribute('aria-expanded','false');
  }
  function closeApple(){
    $('frost-apple-frame').removeAttribute('src'); // Stops the remote player
    $('frost-apple-wrap').hidden=true;
    $('frost-apple-play').setAttribute('aria-expanded','false');
  }
  function chooseTrack(index){
    if(index<0||index>=tracks.length)return;
    if(selected!==index){closeEmbed();closeApple();}
    selected=index;renderSelection();renderList();
  }
  function renderList(){
    const list=$('frost-tracks');list.replaceChildren();
    const visible=visibleIndices();
    const fragment=document.createDocumentFragment();
    for(const i of visible)fragment.append(trackRow(tracks[i],i));
    list.append(fragment);
    $('frost-count').textContent=visible.length+' of '+tracks.length+' tracks';
    $('frost-list-name').textContent=names[filter]||'Entire mix';
    $('frost-empty').hidden=visible.length>0;
    document.querySelectorAll('[data-frost-filter]').forEach(button=>{
      const on=button.dataset.frostFilter===filter;
      button.classList.toggle('active',on);
      button.setAttribute('aria-pressed',String(on));
    });
  }
  function renderSelection(){
    const track=tracks[selected],number=String(selected+1).padStart(2,'0');
    $('frost-selected-index').textContent='TRACK '+number+' / '+tracks.length;
    $('frost-selected-title').textContent=track.title;
    $('frost-selected-artist').textContent=track.artist;
    $('frost-selected-note').textContent=track.note;
    $('frost-selected-emoji').textContent=track.emoji;
    $('frost-selected-genre').textContent=track.mood==='frost'?'THE FIRST FROST OST':track.mood==='chill'?'SLOW & CHILL':"ASH'S PICKS";
    const heart=$('frost-favorite');
    heart.textContent=favorites.has(selected)?'♥ Saved':'♡ Save favourite';
    heart.setAttribute('aria-pressed',String(favorites.has(selected)));
    $('frost-listen').textContent=track.local?'▶ Original birthday song':'▶ Listen here · No ads';
    if(track.local){
      const link=$('frost-listen');link.href='#birthday-audio';link.removeAttribute('target');link.removeAttribute('rel');
    }else{
      const link=$('frost-listen');link.href='#frost-device-player';
      link.removeAttribute('target');link.removeAttribute('rel');
    }
    setLink($('frost-spotify'),spotify(track));
    const direct=$('frost-youtube-direct');
    direct.hidden=!track.embedId;
    if(track.embedId)setLink(direct,youtube(track));
    scene.dispatchEvent(new CustomEvent('frost-track-selected',{detail:{index:selected}}));
    const fallback=$('frost-stream-options');
    if(fallback)fallback.open=false;
    const embedButton=$('frost-embed-play');
    embedButton.hidden=!track.embedId;
    embedButton.setAttribute('aria-expanded',String(!$('frost-embed-wrap').hidden));
    const appleButton=$('frost-apple-play');
    appleButton.hidden=!track.appleId;
    appleButton.setAttribute('aria-expanded',String(!$('frost-apple-wrap').hidden));
    const appleLink=$('frost-apple-direct');
    if(track.appleId)setLink(appleLink,'https://music.apple.com/us/song/'+track.appleId);
  }
  $('frost-favorite').addEventListener('click',()=>{
    favorites.has(selected)?favorites.delete(selected):favorites.add(selected);
    storeFavorites();renderSelection();renderList();
  });
  $('frost-listen').addEventListener('click',event=>{
    event.preventDefault();
    listenHere(selected);
  });
  $('frost-embed-play').addEventListener('click',()=>{
    const track=tracks[selected];
    if(!track.embedId)return;
    closeApple();
    pauseLocalSong();
    const wrap=$('frost-embed-wrap');
    wrap.hidden=false;
    $('frost-embed-title').textContent=track.title+' — '+track.artist+' · YouTube';
    const frame=$('frost-embed-frame');
    // Trusted official Mayday video ID from the static track list.
    frame.src='https://www.youtube.com/embed/'+track.embedId+'?rel=0&autoplay=1&playsinline=1&origin='+encodeURIComponent(location.origin);
    $('frost-embed-play').setAttribute('aria-expanded','true');
    streamStatus('Opening '+track.title+' by '+track.artist+'. If playback is unavailable, use Open on YouTube.');
    requestAnimationFrame(()=>wrap.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'}));
  });
  $('frost-embed-close').addEventListener('click',()=>{
    closeEmbed();
    $('frost-embed-play').focus();
  });
  $('frost-apple-play').addEventListener('click',()=>{
    const track=tracks[selected];
    if(!track.appleId)return;
    closeEmbed();
    pauseLocalSong();
    $('frost-apple-wrap').hidden=false;
    // Apple-hosted official preview: typically short without an Apple Music
    // subscription, full playback for signed-in subscribers.
    $('frost-apple-frame').src='https://embed.music.apple.com/us/song/'+track.appleId;
    $('frost-apple-play').setAttribute('aria-expanded','true');
    streamStatus('Apple Music preview selected. Full playback may require a subscription.');
    requestAnimationFrame(()=>$('frost-apple-wrap').scrollIntoView({behavior:'smooth',block:'nearest'}));
  });
  $('frost-apple-close').addEventListener('click',()=>{
    closeApple();
    $('frost-apple-play').focus();
  });
  new MutationObserver(()=>{
    if(scene.hidden){closeEmbed();closeApple();}
  }).observe(scene,{attributes:true,attributeFilter:['hidden']});
  document.querySelectorAll('[data-frost-filter]').forEach(button=>button.addEventListener('click',()=>{
    filter=button.dataset.frostFilter;
    closeEmbed();closeApple();
    const list=visibleIndices();
    if(list.length&&!list.includes(selected))selected=list[0];
    renderSelection();renderList();
    $('frost-list-scroll').scrollTop=0;
  }));
  $('frost-shuffle').addEventListener('click',()=>{
    const options=visibleIndices();
    if(!options.length)return;
    const alternatives=options.filter(i=>i!==selected);
    chooseTrack((alternatives.length?alternatives:options)[Math.floor(Math.random()*(alternatives.length||options.length))]);
    $('frost-pick-message').textContent='Random pick: '+tracks[selected].title;
  });
  $('frost-next').addEventListener('click',()=>{
    const visible=visibleIndices();
    if(!visible.length)return;
    let idx=visible.indexOf(selected);
    chooseTrack(visible[(idx+1)%visible.length]);
    $('frost-pick-message').textContent='Up next: '+tracks[selected].title;
  });
  $('frost-copy').addEventListener('click',async()=>{
    const list=visibleIndices().map((i,n)=>(n+1)+'. '+tracks[i].title+' — '+tracks[i].artist);
    const str="Yeon's Frost Mix — by Ash\n\n"+list.join('\n')+"\n\nA little The First Frost vibe ❄";
    try{
      await navigator.clipboard.writeText(str);
      $('frost-pick-message').textContent='Tracklist copied!';
    }catch{
      $('frost-pick-message').textContent='Select the songs to copy; clipboard unavailable.';
    }
  });
  $('frost-snow-toggle').addEventListener('click',()=>{
    snowEnabled=!snowEnabled;scene.classList.toggle('frost-snow-off',!snowEnabled);
    $('frost-snow-toggle').setAttribute('aria-pressed',String(snowEnabled));
    $('frost-snow-toggle').textContent=snowEnabled?'❄ Snow on':'☀ Snow off';
  });
  // Expose track selection to the device-only audio player. No private data.
  window.TrishiFrostPlaylist=Object.freeze({
    list:tracks.map(t=>({title:t.title,artist:t.artist,mood:t.mood})),
    selected:()=>selected,
    select:chooseTrack,
    indices:visibleIndices
  });
  renderSelection();renderList();
})();
