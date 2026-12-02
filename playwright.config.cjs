'use strict';
const {defineConfig}=require('@playwright/test');
module.exports=defineConfig({
  testDir:'./tests',
  testMatch:'**/site.spec.cjs',
  timeout:45000,
  expect:{timeout:10000},
  retries:0,
  workers:2,
  use:{
    headless:true,
    trace:'retain-on-failure',
    screenshot:'only-on-failure',
    viewport:{width:1280,height:900}
  },
  projects:[
    {name:'chromium',use:{browserName:'chromium'}},
    {name:'firefox',use:{browserName:'firefox'}},
    {name:'webkit',use:{browserName:'webkit'}}
  ]
});
