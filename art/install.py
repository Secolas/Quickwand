# Writes the ART table in index.html from art/meta.json and switches the rivals that have a sheet to it. Free.
import json,os,re
H=os.path.dirname(os.path.abspath(__file__));p=os.path.join(H,'..','index.html');s=open(p).read()
meta=json.load(open(os.path.join(H,'meta.json')));SAME={'vellx':'vell','odilex':'odile'}   # the same person in a later year
ids=[k for k in meta if os.path.exists(os.path.join(H,k+'.png'))]
mvjs=lambda m:',moves:{'+','.join('%s:{row:%d%s%s%s%s}'%(k,v['row'],',zoom:%s'%v['zoom'] if v.get('zoom') else '',',tips:'+json.dumps(v['tips'],separators=(',',':')).replace('"','') if v.get('tips') else '',',n:%d'%v['n'] if v.get('n') else '',',hop:'+json.dumps(v['hop'],separators=(',',':')) if v.get('hop') else '') for k,v in m.items())+'}' if m else ''
rwjs=lambda r:',rows:{'+','.join('%s:%s'%(k,json.dumps(v,separators=(',',':'))) for k,v in r.items())+'}' if r else ''   # entrance and dodge rows: [row, frames(, direction)]
js='const ART={'+','.join("%s:{g:%d,top:%d,box:%s,tips:{rest:%s,up:%s,out:%s}%s%s%s}"%(k,meta[k]['g'],meta[k].get('top',meta[k]['box'][1]),json.dumps(meta[k]['box'],separators=(',',':')),*[json.dumps(meta[k]['tips'][t],separators=(',',':')) for t in('rest','up','out')],mvjs(meta[k].get('moves')),rwjs(meta[k].get('rows')),(',cell:%d'%meta[k]['cell'] if meta[k].get('cell') else '')+(',air:%d'%meta[k]['air'] if meta[k].get('air') is not None else '')) for k in ids)+'};'
s,n=re.subn(r'const ART=\{.*?\};',lambda m:js,s,count=1);assert n==1
for foe in re.findall(r"^\s*(\w+):\{name:'",s,re.M):
    a=SAME.get(foe,foe)
    s=re.sub(r"(^\s*"+foe+r":\{name:'[^']*',)(art:'\w+',)?",lambda m:m.group(1)+("art:'%s',"%a if a in ids else ''),s,count=1,flags=re.M)
open(p,'w').write(s);print(len(ids),'rivals with art:',' '.join(ids))
