// Real HTTP/WS acceptance against an explicitly provisioned local synthetic DB.
// Playwright is an external test tool; no runtime/package-lock dependency added.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { translations } from "../app/lib/translations.js";

const { chromium, firefox, webkit } = await import(process.env.MOB_PLAYWRIGHT_MODULE || "playwright");
const base = process.env.MOB_BASE_URL || "http://127.0.0.1:53002";
const api = process.env.MOB_API_URL || "http://127.0.0.1:8000/api";
for (const url of [base,api]) assert.equal(new URL(url).hostname,"127.0.0.1","Synthetic loopback targets only");
const fixture = JSON.parse(readFileSync(process.env.MOB_FIXTURE_PATH,"utf8"));
const evidence = process.env.MOB_EVIDENCE_DIR;
assert(evidence,"Set a private evidence directory"); mkdirSync(evidence,{recursive:true});
const result = {scope:process.env.MOB_ONLY_CORE?"core":process.env.MOB_MATRIX_ONLY?"matrix":"all",physicalDevices:false,apiFixtures:false,versions:{},matrix:[],regressions:[],errors:[]};
const sizes = [[320,568],[360,800],[390,844],[430,932],[768,1024],[1366,768],[1920,1080]];
const engines = {chromium,firefox,webkit};
const runLabel = `MOB-01-${Date.now()}`;
const primary = `[data-conversation-id="${fixture.primaryConversationId}"]`;
const log = page => page.getByRole("log");
const input = page => page.locator("textarea[maxlength='4000']");
const tick = page => page.waitForTimeout(150);

async function noOverflow(page) {
  const dimensions=await page.evaluate(()=>({width:innerWidth,document:document.documentElement.scrollWidth,app:document.querySelector("main").scrollWidth}));
  assert(dimensions.document<=dimensions.width+1,JSON.stringify(dimensions));
  assert(dimensions.app<=dimensions.width+1,JSON.stringify(dimensions));
}
async function login(context,username,locale="en",deepLink=false) {
  const page=await context.newPage();
  await page.goto(base+(deepLink?`/?chat=${fixture.primaryConversationId}`:"/login"));
  await page.locator("input[name='username']").fill(username);
  await page.locator("input[name='password']").fill(fixture.password);
  await page.locator("form button[type='submit']").click();
  await page.waitForURL(base+(deepLink?`/?chat=${fixture.primaryConversationId}`:"/"),{timeout:30000});
  await page.locator(primary).waitFor({state:"attached"});
  assert.equal(await page.locator("html").getAttribute("lang"),locale);
  return page;
}
async function configuredContext(browser,{width=390,height=844,language="en",theme="midnight",level="balanced",storageState}={}) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<768,locale:language,colorScheme:theme==="crystal"?"light":"dark",storageState});
  await context.addInitScript(({language,theme,level})=>{
    if(location.origin==="null") return;
    localStorage.setItem("devchat-language",language);
    localStorage.setItem("devchat-theme",theme);
    localStorage.setItem("devchat-glass-intensity",level);
  },{language,theme,level});
  context.on("page",page=>page.on("pageerror",error=>result.errors.push(String(error))));
  return context;
}
async function openChat(page) {
  await page.locator(primary).click();
  await input(page).waitFor();
  await page.waitForFunction(()=>document.querySelector('[role="log"]')?.getAttribute("aria-busy")==="false");
  await tick(page);
}
async function screenshot(page,name) { await page.screenshot({path:path.join(evidence,name+".png")}); }
async function longPress(page,bubble) {
  await page.bringToFront();
  await bubble.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await bubble.dispatchEvent("pointerdown",{pointerType:"touch",clientX:50,clientY:100});
  await bubble.getByRole("group",{name:translations.en.messageActions,exact:true}).waitFor({timeout:2000});
  await bubble.dispatchEvent("pointerup",{pointerType:"touch",clientX:50,clientY:100});
  if(!await bubble.getByRole("group",{name:translations.en.messageActions,exact:true}).isVisible()) {
    await screenshot(page,"long-press-failure");
    throw new Error(`Long press did not expose actions: ${await bubble.getAttribute("class")}`);
  }
}
async function sendUi(page,text,t=translations.en) {
  await input(page).fill(text);
  const response=page.waitForResponse(r=>r.url().includes("/messages/")&&r.request().method()==="POST");
  await page.getByRole("button",{name:t.sendMessage,exact:true}).click();
  assert.equal((await response).status(),201);
  await log(page).getByText(text,{exact:true}).waitFor();
}
async function postMessage(context,text) {
  const token=(await (await context.request.get(api+"/accounts/csrf/")).json()).csrfToken;
  const response=await context.request.post(`${api}/conversations/${fixture.primaryConversationId}/messages/`,{data:{content:text},headers:{"X-CSRFToken":token,Origin:base}});
  assert.equal(response.status(),201);
  return (await response.json()).message;
}

try {
for(const [engine,type] of Object.entries(engines)) {
  if(process.env.MOB_ENGINES&&!process.env.MOB_ENGINES.split(",").includes(engine)) continue;
  const executablePath = process.env[`MOB_${engine.toUpperCase()}_EXECUTABLE`];
  const browser=await type.launch({headless:true,...(executablePath?{executablePath}:{})});
  try {
    result.versions[engine]=browser.version();
    const auth=await configuredContext(browser);
    const deepPage=await login(auth,fixture.alice,"en",true); await input(deepPage).waitFor();
    const storageState=await auth.storageState(); await auth.close();
    const anonymous=await configuredContext(browser,{width:320,height:568,language:"ru",theme:"crystal"});
    try {
      const page=await anonymous.newPage();await page.goto(base+"/login");await page.locator("input[name='username']").waitFor();
      await noOverflow(page);await page.locator("form button[type='submit']").scrollIntoViewIfNeeded();
      assert((await page.locator("form button[type='submit']").boundingBox()).y<568);
      await screenshot(page,`${engine}-320-ru-login`);
    } finally {await anonymous.close();}
    for(const [width,height] of (process.env.MOB_ONLY_CORE?[]:sizes)) for(const language of ["en","ru"]) for(const theme of ["midnight","crystal"]) {
      const context=await configuredContext(browser,{width,height,language,theme,storageState});
      try {
        const page=await context.newPage(); const t=translations[language];
        await page.goto(base); await page.locator(primary).waitFor({state:"attached"});
        await noOverflow(page);
        const mobile=width<768;
        if(mobile) {
          assert.equal(await page.getByRole("log").count(),0);
          const box=await page.locator("aside").boundingBox(); assert(Math.abs(box.width-width)<=1);
          await page.getByRole("button",{name:t.settings,exact:true}).first().click();
          await page.getByRole("dialog").waitFor();
          await page.getByRole("dialog").getByRole("group",{name:t.appearance,exact:true}).getByRole("button",{name:t.themeCrystal,exact:true}).click();
          await page.getByRole("dialog").getByRole("group",{name:t.appearance,exact:true}).getByRole("button",{name:theme === "crystal" ? t.themeCrystal : t.themeMidnight,exact:true}).click();
          await page.keyboard.press("Escape"); await page.getByRole("dialog").waitFor({state:"detached"});
          await page.locator("aside").getByRole("button",{name:t.profile,exact:true}).click();
          await page.getByRole("dialog").locator("input[maxlength='80']").waitFor();await page.keyboard.press("Escape"); await page.getByRole("dialog").waitFor({state:"detached"});
          await page.locator("aside input").fill("no-such-dialog");
          await page.getByText(t.noResults,{exact:true}).waitFor(); await page.locator("aside input").fill("");
          if(width===390&&language==="en"&&engine==="chromium") await screenshot(page,`mobile-${theme}-list`);
        }
        await openChat(page); await noOverflow(page);
        const area=await input(page).boundingBox(); assert(area.y+area.height<=height+1);
        if(mobile) assert.equal(await page.locator("aside").isVisible(),false);
        else assert.equal(await page.locator("aside").isVisible(),true);
        const draft=`Draft ${engine} ${width} ${language} ${theme}`;
        await input(page).fill(draft);
        if(mobile) {
          await page.getByRole("button",{name:t.backToConversations,exact:true}).click();
          await page.waitForURL(base+"/"); await page.locator("aside").waitFor();
          await page.waitForFunction(()=>document.querySelector("aside").getAnimations().every(animation=>animation.playState!=="running"));
          await page.goForward(); await page.waitForURL(`${base}/?chat=${fixture.primaryConversationId}`); await input(page).waitFor();
          assert.equal(await input(page).inputValue(),draft);
        }
        await input(page).fill("");
        if((width===390||width===1366||width===1920)&&language==="en") await screenshot(page,`${engine}-${width}-${theme}-chat`);
        if(width===320&&language==="ru"&&theme==="crystal"&&engine==="chromium") await screenshot(page,"mobile-320-ru-chat");
        result.matrix.push({engine,width,height,language,theme,pass:true});
        writeFileSync(path.join(evidence,"browser-results.json"),JSON.stringify(result,null,2));
      } catch(error) {
        const page=context.pages()[0];
        if(page) {
          await screenshot(page, `${engine}-${width}-${language}-${theme}-failure`);
          result.failedCase={engine,width,language,theme,url:page.url(),state:await page.evaluate(()=>({history:history.state,search:document.querySelector("aside input")?.value,lang:document.documentElement.lang}))};
        }
        throw error;
      } finally {await context.close();}
    }

    if(!process.env.MOB_MATRIX_ONLY) {
    // Touch actions, browser Back, scroll/draft isolation, real offline/reconnect.
    const context=await configuredContext(browser,{storageState});
    const peer=await configuredContext(browser,{language:"ru"});
    try {
      const page=await context.newPage(); await page.goto(base); await page.locator(primary).waitFor();
      const peerPage=await login(peer,fixture.bob,"ru"); await openChat(peerPage);
      await page.bringToFront();
      await openChat(page);
      await page.waitForFunction(()=>!document.body.textContent.includes("Realtime connecting")&&!document.body.textContent.includes("Realtime reconnecting"));
      await log(page).evaluate(el=>{el.scrollTop=150;}); await tick(page);
      await input(page).fill("in-memory navigation draft");
      await tick(page);
      const top=await log(page).evaluate(el=>el.scrollTop);
      await page.goBack(); await page.locator("aside").waitFor(); await page.locator(primary).click();
      assert.equal(await input(page).inputValue(),"in-memory navigation draft");
      await page.waitForFunction(top=>Math.abs(document.querySelector('[role="log"]').scrollTop-top)<3,top,{timeout:5000});
      await page.goBack(); await page.locator("aside").waitFor();
      await page.locator("aside [data-conversation-id]").nth(7).scrollIntoViewIfNeeded();
      const listTop=await page.locator(primary).evaluate(el=>el.parentElement.scrollTop);
      await page.locator("aside [data-conversation-id]").nth(7).click(); await input(page).waitFor();
      assert.equal(await input(page).inputValue(),"");
      await page.goBack();await page.locator("aside").waitFor();
      assert(Math.abs((await page.locator(primary).evaluate(el=>el.parentElement.scrollTop))-listTop)<3);
      await openChat(page);assert.equal(await input(page).inputValue(),"in-memory navigation draft");
      // Pagination must keep the same history anchor and upsert unique IDs.
      await log(page).evaluate(el=>{el.scrollTop=0;});
      const first=await page.locator("[data-message-id]").first().getAttribute("data-message-id");
      await page.getByRole("button",{name:translations.en.loadOlder,exact:true}).click();
      await page.waitForFunction(id=>document.querySelector("[data-message-id]")?.dataset.messageId!==id,first);
      assert((await log(page).evaluate(el=>el.scrollTop))>0);
      await page.getByRole("button",{name:new RegExp(translations.en.latestMessages)}).click();
      const text=`${runLabel} touch ${engine}`; await sendUi(page,text);
      await log(peerPage).getByText(text,{exact:true}).waitFor();
      const id=await page.locator("[data-message-id]").filter({hasText:text}).last().getAttribute("data-message-id");
      const bubble=page.locator(`[data-message-id="${id}"]`);
      await longPress(page,bubble);
      await bubble.getByRole("button",{name:translations.en.addReaction,exact:true}).click();
      await bubble.getByRole("button",{name:translations.en.reactWith.replace("{emoji}","👍"),exact:true}).click();
      await bubble.getByRole("group",{name:translations.en.messageReactions,exact:true}).waitFor();
      await longPress(page,bubble); await bubble.getByRole("button",{name:translations.en.edit,exact:true}).click();
      await input(page).fill(text+" edited"); await page.getByRole("button",{name:translations.en.sendMessage,exact:true}).click();
      await bubble.getByText(text+" edited",{exact:true}).waitFor();
      await longPress(page,bubble); await bubble.getByRole("button",{name:translations.en.reply,exact:true}).click();
      await sendUi(page,`${runLabel} reply ${engine}`);
      const reply=page.locator("[data-message-id]").filter({hasText:`${runLabel} reply ${engine}`}).last();
      assert((await reply.innerText()).includes(text+" edited"));
      await longPress(page,bubble); await bubble.locator("[data-more-trigger]").click();
      await bubble.getByRole("button",{name:translations.en.delete,exact:true}).click();
      await page.locator(`[data-message-id="${id}"]`).getByText(translations.en.deletedMessage,{exact:true}).waitFor();
      // Pointer movement must cancel a long press rather than opening actions.
      await reply.dispatchEvent("pointerdown",{pointerType:"touch",clientX:20,clientY:100});
      await reply.dispatchEvent("pointermove",{pointerType:"touch",clientX:20,clientY:150});
      await page.waitForTimeout(550); await reply.dispatchEvent("pointerup",{pointerType:"touch"});
      assert.equal(await reply.getByRole("group",{name:translations.en.messageActions,exact:true}).isVisible(),false);
      await input(page).fill("offline draft survives resume");
      await context.setOffline(true); await page.getByText(translations.en.offlineDraft,{exact:true}).last().waitFor();
      assert(await page.getByRole("button",{name:translations.en.sendMessage,exact:true}).isDisabled());
      let last;
      for(let i=0;i<61;i++) last=await postMessage(peer,`${runLabel} missed ${engine} ${i}`);
      await context.setOffline(false);
      await page.locator(`[data-message-id="${last.id}"]`).waitFor({timeout:30000});
      assert.equal(await input(page).inputValue(),"offline draft survives resume");
      const ids=await page.locator("[data-message-id]").evaluateAll(nodes=>nodes.map(n=>n.dataset.messageId));
      assert.equal(new Set(ids).size,ids.length);
      for(let i=0;i<61;i++) assert.equal(await log(page).getByText(`${runLabel} missed ${engine} ${i}`,{exact:true}).count(),1);
      await page.evaluate(()=>{Object.defineProperty(document,"visibilityState",{configurable:true,get:()=>"hidden"});document.dispatchEvent(new Event("visibilitychange"));});
      const resumed=await postMessage(peer,`${runLabel} background ${engine}`);
      const authRefresh=page.waitForResponse(r=>r.url()===api+"/accounts/me/"&&r.status()===200);
      await page.evaluate(()=>{Object.defineProperty(document,"visibilityState",{configurable:true,get:()=>"visible"});document.dispatchEvent(new Event("visibilitychange"));});
      await authRefresh; await page.locator(`[data-message-id="${resumed.id}"]`).waitFor();
      await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true})));
      // Simulated visual-viewport shrink; physical keyboards remain a device gate.
      await page.setViewportSize({width:390,height:430}); await input(page).focus(); await tick(page);
      const box=await input(page).boundingBox(); assert(box.y+box.height<=430);
      await noOverflow(page); await screenshot(page,`${engine}-keyboard-sized-viewport`);
      const cache=await page.evaluate(async()=>({local:Object.keys(localStorage),session:Object.keys(sessionStorage),caches:await caches.keys(),workers:(await navigator.serviceWorker.getRegistrations()).length}));
      assert(cache.local.every(key=>["devchat-language","devchat-theme","devchat-glass-intensity"].includes(key)));
      assert.equal(cache.session.length,0);assert.equal(cache.caches.length,0);assert.equal(cache.workers,0);
      result.regressions.push({engine,touchActions:true,draftScrollBack:true,paginationAnchor:true,peerRealtime:true,offlineGap61:true,noDuplicates:true,resumeAuthSync:true,simulatedKeyboardViewport:true,noPlaintextPersistentCache:true});
    } finally {await context.close();await peer.close();}

    for(const level of ["full","balanced","reduced"]) {
      const context=await configuredContext(browser,{storageState,level,theme:"system"});
      try {
        const page=await context.newPage();await page.goto(base);await page.locator(primary).waitFor();await openChat(page);
        await page.getByRole("button",{name:translations.en.settings,exact:true}).last().click();
        await page.getByRole("dialog").waitFor();await noOverflow(page);await screenshot(page,`${engine}-system-${level}-settings`);
        if(level==="full") assert((await page.locator(".lg-glass").count())>0);
        if(level==="full"&&engine==="chromium") {
          const cdp=await context.newCDPSession(page);
          await cdp.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-transparency",value:"reduce"}]});
          await page.waitForFunction(()=>document.documentElement.dataset.glassIntensity==="reduced");
          assert.equal(await page.locator(".lg-glass").count(),0);
          await cdp.send("Emulation.setEmulatedMedia",{features:[]});await cdp.detach();
        }
        await page.emulateMedia({reducedMotion:"reduce"});
        await page.waitForFunction(()=>document.documentElement.dataset.glassIntensity!=="full");
        assert.equal(await page.evaluate(()=>localStorage.getItem("devchat-glass-intensity")),level);
      } catch(error) {
        const page=context.pages()[0];
        if(page) {
          await screenshot(page, `${engine}-${width}-${language}-${theme}-failure`);
          result.failedCase={engine,width,language,theme,url:page.url(),state:await page.evaluate(()=>({history:history.state,search:document.querySelector("aside input")?.value,lang:document.documentElement.lang}))};
        }
        throw error;
      } finally {await context.close();}
    }
    }
    console.log(`${engine}: ${result.scope} matrix${result.matrix.filter(row=>row.engine===engine).length} PASS`);
  } finally {await browser.close();}
}
assert.equal(result.errors.length,0,result.errors.join("\n"));
result.result="PASS";
} catch(error) {result.result="FAIL";result.failure=String(error.stack||error);throw error;}
finally {writeFileSync(path.join(evidence,"browser-results.json"),JSON.stringify(result,null,2));}
