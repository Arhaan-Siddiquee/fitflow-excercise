"""Run against a Vite preview using the official Lightning v4 files as a repeatable network fixture."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, sys, time, statistics, re
from urllib.parse import urlparse

url=os.getenv("FITFLOW_URL","http://127.0.0.1:4184")
folder=Path(os.environ['MODEL_DIR'])
baseline='--baseline' in sys.argv
def fixture(route):
    name=Path(urlparse(route.request.url).path).name
    print('model request',name)
    route.fulfill(path=folder/name,headers={'Access-Control-Allow-Origin':'*'})
def instrument(route):
    r=route.fetch()
    body=re.sub(r'await (\w+\.estimatePoses\(\w+\.current\))',r'await window.measurePose(()=>\1)',r.text())
    route.fulfill(response=r,body=body)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--disable-gpu','--disable-webgl','--enable-precise-memory-info'])
    t=b.new_page()
    t.on('console',lambda m: print(m.type,m.text[:175]) if m.type in ['warning','error'] else None)
    t.on('pageerror',lambda e:print('pageerror',e))
    t.route('https://tfhub.dev/**',fixture)
    if baseline:t.route('**/assets/index-*.js',instrument)
    t.add_init_script(("window.withGL=true;" if "--webgl" in sys.argv else "")+"""if(!window.withGL){const off=OffscreenCanvas.prototype.getContext;OffscreenCanvas.prototype.getContext=function(k,...a){return k.includes("webgl")?null:off.call(this,k,...a)};const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k.includes("webgl")?null:get.call(this,k,...a)};}window.tracks=[];const orig=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async x=>{let s=await orig(x);tracks.push(...s.getTracks());return s}
    window.samples=[];window.measurePose=async fn=>{let a=performance.now();let r=await fn();samples.push(performance.now()-a);return r};
    new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(e.name==='FitFlow inference')samples.push(e.duration)})).observe({entryTypes:['measure']})""")
    cdp=t.context.new_cdp_session(t)
    cdp.send('Performance.enable')
    def metrics():return {m['name']:m['value'] for m in cdp.send('Performance.getMetrics')['metrics'] if m['name'] in ['TaskDuration','JSHeapUsedSize']}
    t.goto(url+'/lower-body/squats',wait_until='domcontentloaded')
    start=t.get_by_text('Start Tracking',exact=True)
    start.wait_for()
    print('mount',metrics())
    clock=time.monotonic()
    start.click(timeout=15000)
    if not baseline:t.get_by_text('Pause',exact=True).wait_for(timeout=20000)
    if not baseline: print('backend',t.locator('body').inner_text().split('MoveNet · ')[-1][:40])
    print('model marks',t.evaluate("performance.getEntriesByName('FitFlow initialization').map(e=>e.duration)"))
    print('ready ms',round(1000*(time.monotonic()-clock)),metrics())
    t.wait_for_timeout(1500)
    before=metrics()
    t.evaluate('samples.length=0')
    sample_start=time.monotonic()
    t.wait_for_timeout(5000)
    data=t.evaluate('samples')
    print('elapsed',time.monotonic()-sample_start,'samples',len(data),'median ms',statistics.median(data) if data else None,before,metrics())
    t.get_by_text('Dashboard',exact=True).first.click()
    t.wait_for_url(url+'/')
    t.locator('h1').filter(has_text='Welcome').wait_for()
    t.wait_for_timeout(500)
    print('tracks',t.evaluate('tracks.map(t=>t.readyState)'))
    t.evaluate('samples.length=0')
    t.wait_for_timeout(700)
    print('after leave',t.evaluate('samples.length'))
    b.close()
