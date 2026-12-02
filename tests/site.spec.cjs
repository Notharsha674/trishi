'use strict';
const {test,expect}=require('@playwright/test');

const URL='http://127.0.0.1:4173/';
const SCENES=['welcome','angry','excited','gifts','birthday','cake','memories','letter','final','video-finale','fun','frost-playlist','send-answers'];
const WIDTHS=[320,375,390,430,768,1024,1280,1440,1920];

async function openSite(page){
  const errors=[];
  // Third-party YouTube embeds sometimes log blocked analytics/telemetry requests
  // (especially in WebKit). Keep those visible in CI, but distinguish them
  // from exceptions in our own website scripts.
  const thirdPartyErrors=[];
  page.on('pageerror',e=>{
    const source=(e.message||'')+' '+(e.stack||'');
    if(/youtube-nocookie\.com|youtubei\/v1\/log_event|api\/stats\/qoe/.test(source)){
      thirdPartyErrors.push(e.message);
      return;
    }
    errors.push(e.message);
  });
  page.on('close',()=>{
    if(thirdPartyErrors.length)console.warn('YouTube third-party player warnings: '+thirdPartyErrors.length);
  });
  await page.goto(URL,{waitUntil:'domcontentloaded'});
  await expect(page.locator('#welcome')).toBeVisible();
  return errors;
}

test('loads without JavaScript exceptions and all scenes exist',async({page})=>{
  const errors=await openSite(page);
  for(const scene of SCENES)await expect(page.locator('#'+scene)).toHaveCount(1);
  await expect(page.locator('button[data-go="frost-playlist"]').first()).toBeAttached();
  expect(errors).toEqual([]);
});

test('navigation, menu, playlist player, duel, and privacy form',async({page})=>{
  const errors=await openSite(page);
  await page.locator('#nav-toggle').click();
  await expect(page.locator('#nav-options')).toBeVisible();
  await page.locator('button.jump-frost').click();
  await expect(page.locator('#frost-playlist')).toBeVisible();
  await page.locator('#frost-tracks .frost-track').nth(1).locator('button.frost-track-pick').click();
  await page.locator('#frost-listen').click();
  await expect(page.locator('#frost-player-panel')).toBeVisible();
  await expect(page.locator('#frost-player-frame')).toHaveAttribute('src',/youtube-nocookie.com\/embed\//);
  await page.locator('#frost-player-close').click();
  await expect(page.locator('#frost-player-panel')).toBeHidden();
  await page.locator('#frost-duel-a').click();
  await expect(page.locator('#frost-duel-status')).toContainText('Winner');
  await page.locator('#frost-duel-next').click();
  await expect(page.locator('#frost-duel-play')).toBeDisabled();
  await page.evaluate(()=>window.goTo('send-answers'));
  await expect(page.locator('#send-answers')).toBeVisible();
  await expect(page.locator('#share-submit')).toBeDisabled();
  expect(errors).toEqual([]);
});

for(const width of WIDTHS){
  test('no document overflow at '+width+'px',async({page})=>{
    await page.setViewportSize({width,height:900});
    const errors=await openSite(page);
    for(const scene of SCENES){
      await page.evaluate(id=>window.goTo(id),scene);
      await expect(page.locator('#'+scene)).toBeVisible();
      const sizes=await page.evaluate(()=>({
        viewport:window.innerWidth,
        root:document.documentElement.scrollWidth,
        body:document.body.scrollWidth,
      }));
      expect(Math.max(sizes.root,sizes.body),scene+' overflows at '+width+'px by '+(Math.max(sizes.root,sizes.body)-sizes.viewport)+'px')
        .toBeLessThanOrEqual(sizes.viewport+2);
    }
    expect(errors).toEqual([]);
  });
}

test('keyboard-accessible memory viewer and player close',async({page})=>{
  const errors=await openSite(page);
  await page.evaluate(()=>window.goTo('memories'));
  await page.locator('.memory-card').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#memory-zoom')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#memory-zoom')).toBeHidden();
  await page.evaluate(()=>window.goTo('frost-playlist'));
  await page.locator('#frost-tracks .frost-track').nth(1).locator('button.frost-track-pick').click();
  await page.locator('#frost-listen').click();
  await expect(page.locator('#frost-player-panel')).toBeVisible();
  await page.keyboard.press('Tab');
  await page.locator('#frost-player-close').click();
  await expect(page.locator('#frost-player-panel')).toBeHidden();
  expect(errors).toEqual([]);
});


test('all arcade modules and Fun Zone tabs respond to interaction',async({page})=>{
  const errors=await openSite(page);
  await page.locator('button.jump-games').click();
  await expect(page.locator('#fun')).toBeVisible();
  await page.locator('#match-reset').click();
  await expect(page.locator('#match-board button')).toHaveCount(12);
  await page.locator('#match-board button').first().click();
  await page.locator('#tap-start').click();
  await page.locator('#tap-target').click();
  await expect(page.locator('#tap-score')).toContainText('1');
  await page.locator('#choice-a').click();
  await page.locator('#ttt-reset').click();
  await page.locator('#ttt-board button').first().click();
  await page.locator('[data-rps="rock"]').click();
  await expect(page.locator('#rps-result')).toContainText('Rock');
  await page.locator('#rps-reset').click();
  await page.locator('#reaction-pad').click();
  await page.locator('#whack-start').click();
  await page.locator('#number-input').fill('13');
  await page.locator('#number-submit').click();
  await expect(page.locator('#number-history')).toContainText('13');
  await page.locator('#word-hint').click();
  await expect(page.locator('#word-hint-text')).toContainText('Hint:');
  await page.locator('#game2048-reset').click();
  await page.locator('#game2048-board').focus();
  await page.keyboard.press('ArrowLeft');
  await page.locator('#simon-start').click();
  await page.locator('#typing-input').fill('Good');
  await page.locator('#math-reset').click();
  await page.locator('#math-options button').first().click();
  await page.locator('#emoji-reset').click();
  await page.locator('#emoji-options button').first().click();
  await page.locator('[data-fun-tab="random"]').click();
  await page.locator('#roast-go').click();
  await expect(page.locator('#roast-output')).not.toBeEmpty();
  await page.locator('#hype-go').click();
  await page.locator('#fortune-go').click();
  await page.locator('[data-fun-tab="photos"]').click();
  await page.locator('#slide-next').click();
  await expect(page.locator('#slide-caption')).toContainText(' / ');
  await page.locator('[data-fun-tab="extras"]').click();
  await page.locator('#scratch-reveal').click();
  await expect(page.locator('#scratch-host')).toHaveClass(/revealed/);
  await page.locator('#scratch-reset').click();
  await page.evaluate(()=>window.goTo('gifts'));
  expect(errors).toEqual([]);
});

test('mobile navigation and important back controls remain clickable',async({page})=>{
  await page.setViewportSize({width:320,height:720});
  const errors=await openSite(page);
  await page.locator('button.jump-frost').click();
  await expect(page.locator('#frost-playlist')).toBeVisible();
  await page.locator('.frost-back').click();
  await expect(page.locator('#gifts')).toBeVisible();
  await page.evaluate(()=>window.goTo('memories'));
  await page.locator('#mem-next').click();
  await expect(page.locator('#mem-page')).toContainText('2 / ');
  await page.locator('#mem-prev').click();
  await expect(page.locator('#mem-page')).toContainText('1 / ');
  await page.evaluate(()=>window.goTo('letter'));
  await page.locator('#copy-letter').click();
  await page.evaluate(()=>window.goTo('gifts'));
  expect(errors).toEqual([]);
});



async function prepareFakeSubmission(page,failOnce=false){
  // Mock ONLY the external submission endpoint. No test answers reach Supabase.
  await page.addInitScript((shouldFail)=>{
    const original=window.fetch.bind(window);
    window.__fakeSubmissionCalls=[];
    window.__fakeSubmissionFailures=0;
    window.fetch=(url,options={})=>{
      if(!String(url).includes('/functions/v1/submit-birthday'))return original(url,options);
      const payload=JSON.parse(options.body);
      window.__fakeSubmissionCalls.push(payload);
      return new Promise(resolve=>setTimeout(()=>{
        if(shouldFail && window.__fakeSubmissionFailures++===0){
          resolve(new Response(JSON.stringify({error:'Mock service unavailable'}),{
            status:503,headers:{'Content-Type':'application/json'}
          }));
        }else{
          resolve(new Response(JSON.stringify({ok:true,stored:true,emailSent:false}),{
            status:201,headers:{'Content-Type':'application/json'}
          }));
        }
      },180));
    };
  },failOnce);
  const errors=await openSite(page);
  await page.evaluate(()=>window.goTo('fun'));
  await page.locator('#choice-a').click();
  await page.evaluate(()=>window.goTo('send-answers'));
  await page.locator('#share-choices').check();
  await page.locator('#share-consent').check();
  await page.locator('#share-code').fill('TEST-ONLY-NOT-A-REAL-INVITE-CODE');
  await expect(page.locator('#share-submit')).toBeEnabled();
  return errors;
}

test('opt-in form sends only chosen categories and refuses duplicate clicks',async({page})=>{
  const errors=await prepareFakeSubmission(page);
  await page.evaluate(()=>{
    const form=document.getElementById('share-form');
    form.requestSubmit();
    form.requestSubmit();
  });
  await expect(page.locator('#share-status')).toContainText('Saved for Ash');
  const calls=await page.evaluate(()=>window.__fakeSubmissionCalls);
  expect(calls).toHaveLength(1);
  expect(calls[0].consent).toBe(true);
  expect(calls[0].choices.length).toBeGreaterThan(0);
  expect(calls[0].scores).toEqual([]);
  expect(calls[0].rating).toBeNull();
  expect(page.url()).toContain('127.0.0.1:4173');
  expect(errors).toEqual([]);
});

test('failed network response retains same submission ID for retry',async({page})=>{
  const errors=await prepareFakeSubmission(page,true);
  await page.locator('#share-submit').click();
  await expect(page.locator('#share-status')).toContainText('Mock service unavailable');
  await expect(page.locator('#share-submit')).toBeEnabled();
  await page.locator('#share-submit').click();
  await expect(page.locator('#share-status')).toContainText('Saved for Ash');
  const calls=await page.evaluate(()=>window.__fakeSubmissionCalls);
  expect(calls).toHaveLength(2);
  expect(calls[0].submissionId).toBe(calls[1].submissionId);
  expect(errors).toEqual([]);
});

test('browser Back and Forward restore visited scenes',async({page})=>{
  const errors=await openSite(page);
  await page.locator('button.jump-games').click();
  await expect(page.locator('#fun')).toBeVisible();
  await page.locator('button.jump-frost').click();
  await expect(page.locator('#frost-playlist')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#fun')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#welcome')).toBeVisible();
  await page.goForward();
  await expect(page.locator('#fun')).toBeVisible();
  expect(errors).toEqual([]);
});

test('last surprise scene has a safe missing-video fallback and a working replay',async({page})=>{
  await page.route('**/assets/final-surprise.mp4',route=>route.fulfill({status:404,body:''}));
  const errors=await openSite(page);
  await page.evaluate(()=>window.goTo('final'));
  await page.locator('.final-extra-button').click();
  await expect(page.locator('#video-finale')).toBeVisible();
  await expect(page.locator('.video-finale-signoff')).toHaveText('fuk off 💌');
  await expect(page.locator('#video-finale-status')).toContainText('not been uploaded');
  await page.locator('#video-finale button[data-go="welcome"]').click();
  await expect(page.locator('#welcome')).toBeVisible();
  expect(errors).toEqual([]);
});

test('uploaded birthday video autoplays muted while the birthday song is uninterrupted',async({page})=>{
  const errors=await openSite(page);
  // Count explicit pause calls, even where browser policy blocks audio autoplay.
  await page.evaluate(()=>{
    const audio=document.getElementById('birthday-audio');
    const originalPause=audio.pause.bind(audio);
    window.__birthdayPauseCalls=0;
    audio.pause=()=>{window.__birthdayPauseCalls++;return originalPause()};
  });
  const song=page.locator('#birthday-audio');
  if(await song.evaluate(el=>el.paused))await page.locator('#music-button').click();
  const songWasPlaying=await song.evaluate(el=>!el.paused);
  await page.evaluate(()=>window.goTo('final'));
  await page.locator('.final-extra-button').click();
  await expect(page.locator('#video-finale')).toBeVisible();
  const player=page.locator('#final-surprise-video');
  await expect(player).toBeVisible();
  await expect(player).toHaveAttribute('src','assets/final-surprise.mp4');
  await expect(player).toHaveAttribute('autoplay','');
  await expect(player).toHaveAttribute('muted','');
  await expect.poll(()=>player.evaluate(el=>el.muted)).toBe(true);
  await expect.poll(()=>player.evaluate(el=>el.played.length)).toBeGreaterThan(0);
  await expect(page.locator('#video-finale-status')).toBeHidden();
  expect(await page.evaluate(()=>window.__birthdayPauseCalls)).toBe(0);
  if(songWasPlaying)await expect.poll(()=>song.evaluate(el=>el.paused)).toBe(false);
  // The video stays silent even if its native controls try to unmute it.
  await player.evaluate(el=>{el.muted=false});
  await expect.poll(()=>player.evaluate(el=>el.muted)).toBe(true);
  await page.locator('#video-finale button[data-go="final"]').click();
  await expect(page.locator('#final')).toBeVisible();
  await expect(player).not.toHaveAttribute('src',/final-surprise/);
  expect(errors).toEqual([]);
});

test('final video cannot permanently steal audio focus from the birthday song',async({page,browserName})=>{
  const errors=await openSite(page);
  await page.evaluate(()=>window.goTo('final'));
  const song=page.locator('#birthday-audio');
  if(await song.evaluate(audio=>audio.paused))await page.locator('#music-button').click();
  await expect.poll(()=>song.evaluate(audio=>audio.paused)).toBe(false);
  // Reproduce an external/browser media-focus interruption as the video begins.
  await page.evaluate(()=>{
    document.getElementById('final-surprise-video').addEventListener('playing',()=>{
      document.getElementById('birthday-audio').pause();
    },{once:true});
  });
  await page.locator('.final-extra-button').click();
  await expect.poll(()=>page.locator('#final-surprise-video').evaluate(video=>video.played.length)).toBeGreaterThan(0);
  await expect.poll(()=>song.evaluate(audio=>audio.paused)).toBe(false);
  const before=await song.evaluate(audio=>audio.currentTime);
  const codecState=await song.evaluate(audio=>({
    canPlayType:audio.canPlayType('audio/mp4; codecs="mp4a.40.2"'),
    readyState:audio.readyState,
    networkState:audio.networkState,
    mediaError:audio.error?.code||null
  }));
  console.log('Finale music decoder diagnostics ['+browserName+']:',JSON.stringify(codecState));
  // Headless Firefox on Linux may lack an AAC decoder. Playback state still
  // needs to recover; only assert clock progression when the codec is usable.
  if(codecState.mediaError===4){
    console.warn('Playback-clock verification unavailable: browser rejected the existing M4A source.');
  }else{
    await expect.poll(()=>song.evaluate(audio=>audio.currentTime)).toBeGreaterThan(before+0.15);
  }
  await expect.poll(()=>page.locator('#final-surprise-video').evaluate(video=>video.muted)).toBe(true);
  // An intentional pause must not be undone by the new continuity handler.
  await page.locator('#music-button').click();
  await expect.poll(()=>song.evaluate(audio=>audio.paused)).toBe(true);
  await page.waitForTimeout(300);
  expect(await song.evaluate(audio=>audio.paused)).toBe(true);
  expect(errors).toEqual([]);
});

test('opening the finale clears stale playlist suppression and resumes birthday music',async({page})=>{
  const errors=await openSite(page);
  await page.evaluate(()=>window.goTo('frost-playlist'));
  await page.locator('#frost-tracks .frost-track').nth(1).locator('button.frost-track-pick').click();
  await page.locator('#frost-listen').click();
  await expect.poll(()=>page.evaluate(()=>window.TRISHI_STREAM_ACTIVE)).toBe(true);
  await page.evaluate(()=>window.goTo('final'));
  await page.locator('.final-extra-button').click();
  await expect(page.locator('#video-finale')).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.TRISHI_STREAM_ACTIVE)).toBe(false);
  await expect.poll(()=>page.locator('#birthday-audio').evaluate(audio=>audio.paused)).toBe(false);
  expect(errors).toEqual([]);
});
