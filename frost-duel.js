/* Independent Song Duel widget. No submissions, no ads, no music uploads. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const board=$('frost-duel-panel');
  if(!board)return;
  const api=window.TrishiFrostPlaylist;
  const songs=api?.list;
  if(!songs||songs.length<2){
    $('frost-duel-status').textContent='Song Duel could not load the song list. Refresh the page.';
    return;
  }
  const key='trishi-frost-duel-v2';
  const oldKey='trishi-frost-duel-v1';
  const total=songs.length;
  let scores=Array(total).fill(0);
  let match=[],winner=null,lastMatch=[];
  function safeRead(){
    try{
      let raw=JSON.parse(localStorage.getItem(key)||'null');
      if(Array.isArray(raw)&&raw.length===total)return raw.map(n=>Number.isInteger(n)&&n>=0&&n<100000?n:0);
      // Import earlier votes, if present; ignore invalid data.
      const legacy=JSON.parse(localStorage.getItem(oldKey)||'null');
      if(legacy&&typeof legacy==='object'&&!Array.isArray(legacy)){
        return scores.map((_,i)=>{
          const n=Number(legacy[i]);
          return Number.isInteger(n)&&n>=0&&n<100000?n:0;
        });
      }
    }catch{}
    return Array(total).fill(0);
  }
  scores=safeRead();
  function store(){try{localStorage.setItem(key,JSON.stringify(scores))}catch{}}
  function leaderboard(){
    const byVotes=scores.map((votes,index)=>({votes,index})).filter(x=>x.votes>0).sort((a,b)=>b.votes-a.votes||a.index-b.index);
    if(!byVotes.length){
      $('frost-duel-leaders').textContent='No votes yet. Pick a winner to start your favourites board.';
      return;
    }
    const podium=document.createElement('ol');
    podium.className='frost-duel-top';
    byVotes.slice(0,3).forEach(({votes,index})=>{
      const item=document.createElement('li');
      item.textContent=songs[index].title+' — '+votes+(votes===1?' vote':' votes');
      podium.append(item);
    });
    $('frost-duel-leaders').replaceChildren(podium);
  }
  function chooseNew(){
    const pool=songs.map((_,i)=>i).filter(i=>i!==0);
    if(pool.length<2)return;
    const oldPair=[...match];
    const pairs=[];
    for(let i=0;i<pool.length;i++)for(let j=i+1;j<pool.length;j++){
      if(oldPair.length===2&&[pool[i],pool[j]].every(i=>oldPair.includes(i)))continue;
      pairs.push([pool[i],pool[j]]);
    }
    if(!pairs.length)pairs.push([pool[0],pool[1]]);
    const sampled=pairs[Math.floor(Math.random()*pairs.length)];
    match=Math.random()<.5?[...sampled].reverse():sampled;
    winner=null;
    ['frost-duel-a','frost-duel-b'].forEach((id,n)=>{
      const btn=$(id),song=songs[match[n]];
      btn.textContent=song.title+' · '+song.artist;
      btn.disabled=false;
      btn.classList.remove('is-winner');
      btn.setAttribute('aria-pressed','false');
      // Visible song title + artist already provide a useful button name.
    });
    $('frost-duel-play').disabled=true;
    $('frost-duel-status').textContent='Which one wins? Pick one below.';
  }
  function vote(side){
    if(winner!==null||!Number.isInteger(match[side]))return;
    const idx=match[side];
    winner=idx;
    scores[idx]+=1;store();
    ['frost-duel-a','frost-duel-b'].forEach((id,n)=>{
      const btn=$(id);btn.disabled=true;
      btn.classList.toggle('is-winner',n===side);
      btn.setAttribute('aria-pressed',String(n===side));
    });
    if(api?.select)api.select(idx);
    $('frost-duel-play').disabled=false;
    $('frost-duel-status').textContent='Winner: '+songs[idx].title+'! '+scores[idx]+' total vote'+(scores[idx]===1?'':'s')+'. Press Next duel for another round.';
    leaderboard();
  }
  $('frost-duel-a').addEventListener('click',()=>vote(0));
  $('frost-duel-b').addEventListener('click',()=>vote(1));
  $('frost-duel-next').addEventListener('click',chooseNew);
  $('frost-duel-play').addEventListener('click',()=>{
    if(winner===null)return;
    if(api?.select)api.select(winner);
    $('frost-listen')?.click();
  });
  $('frost-duel-reset').addEventListener('click',()=>{
    scores=Array(total).fill(0);store();
    leaderboard();chooseNew();
    $('frost-duel-status').textContent='Votes reset. Ready for a new matchup!';
  });
  leaderboard();
  chooseNew();
})();