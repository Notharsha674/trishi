'use strict';
const {test,expect}=require('@playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;

const auditedScenes=['welcome','gifts','memories','letter','fun','frost-playlist','send-answers'];
test('WCAG accessibility scan of main scenes (Chromium)',async({page,browserName})=>{
  test.skip(browserName!=='chromium','Accessibility scan is run once on Chromium');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  // WCAG text contrast should be measured at rest, not halfway through a
  // fade-in animation when colours temporarily blend with the background.
  await page.addStyleTag({content:'*, *::before, *::after { animation: none !important; transition: none !important; }'});
  const findings=[];
  for(const scene of auditedScenes){
    await page.evaluate(id=>window.goTo(id),scene);
    const results=await new AxeBuilder({page})
      .include('#'+scene)
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'])
      .analyze();
    for(const issue of results.violations){
      findings.push({scene,id:issue.id,impact:issue.impact,count:issue.nodes.length,help:issue.help,samples:issue.nodes.slice(0,45).map(node=>({selector:node.target.join(' '),reason:(node.failureSummary||'').slice(0,170)}))});
    }
  }
  console.log('Accessibility audit results:',JSON.stringify(findings));
  const critical=findings.filter(issue=>issue.impact==='critical'||issue.impact==='serious');
  expect(critical,'Serious or critical WCAG findings: '+JSON.stringify(critical)).toEqual([]);
});
