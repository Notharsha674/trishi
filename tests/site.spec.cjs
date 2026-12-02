'use strict';
const {test,expect}=require('@playwright/test');

const URL='http://127.0.0.1:4173/';
const SCENES=['welcome','angry','excited','gifts','birthday','cake','memories','letter','final','fun','frost-playlist','send-answers'];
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
