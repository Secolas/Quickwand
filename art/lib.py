import os, io, json, time, base64, urllib.request
from PIL import Image
API='https://api.pixellab.ai/v2'
def call(method,path,body=None):
    req=urllib.request.Request(API+path,method=method,data=json.dumps(body).encode() if body is not None else None,headers={'Authorization':'Bearer proxy','Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(req,timeout=600) as r:return json.loads(r.read())
    except urllib.error.HTTPError as e:raise SystemExit('HTTP %d %s'%(e.code,e.read()[:600]))
def wait(r):
    jid=r.get('background_job_id')
    while jid:
        time.sleep(4);r=call('GET','/background-jobs/'+jid)
        if r.get('status')=='completed':break
        if r.get('status') in('failed','cancelled'):raise SystemExit(json.dumps(r)[:600])
    return r
def imgs(o,out):
    if isinstance(o,dict):
        if isinstance(o.get('base64'),str) and len(o['base64'])>100:out.append(o['base64'])
        for v in o.values():imgs(v,out)
    elif isinstance(o,list):
        for v in o:imgs(v,out)
    return out
dec=lambda b:Image.open(io.BytesIO(base64.b64decode(b.split(',',1)[-1]))).convert('RGBA')
enc=lambda im:{'type':'base64','format':'png','base64':base64.b64encode((lambda b:(im.save(b,'PNG'),b.getvalue())[1])(io.BytesIO())).decode()}
bal=lambda:call('GET','/balance')['subscription']['generations']
