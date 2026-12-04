import sys,os,json
from lib import *  # lib.py in this folder; the key comes from the environment proxy, never from a file
ACT={
 'cast':('facing the viewer the whole time: he raises his wand arm high above his head and holds the wand up, then thrusts the wand straight forward toward the camera, the wand tip pointing directly at the viewer with a small spark. his body and face stay turned to the front, feet planted',8,False),
 'cast2':('front view, shoulders square to the camera the whole time, he never turns sideways: he raises his wand high above his head, then brings it down in front of his chest and thrusts the wand tip straight out at the camera, the wand foreshortened and seen end-on, with a big bright white starburst flash at the tip in the middle of his chest, then he lowers the wand back to his side',8,True),
 'hurt':('facing the viewer: he is hit hard, flinches backwards, head jerks back, eyes squeezed shut, mouth open in pain, then he steadies himself',6,True),
 'sleep':('facing the viewer: he falls asleep on his feet, his eyes close, his head droops forward, his arms hang limp and he sways gently',6,False),
 'idle':('facing the viewer, idle loop: he breathes calmly, blinks once, his cloak sways a little, he keeps the same nervous smile',4,True),
 'beaten':('facing the viewer: he is defeated, he drops to his knees, lets his wand fall, lowers his head and looks sad',8,False),
 'cheer':('facing the viewer: he wins, grins with joy, jumps a little and lifts his wand in triumph above his head',6,True),
}
base=Image.open('front3.png');pad=Image.new('RGBA',(64,64),(0,0,0,0));pad.paste(base,(16,16));pad.save('fpad.png')
for name in sys.argv[1:]:
    out='f_'+name+'.png'
    if os.path.exists(out):continue
    action,n,loop=ACT[name];body={'first_frame':enc(pad),'action':action,'frame_count':n,'no_background':True,'seed':11,'drift_threshold':0}
    if loop:body['last_frame']=enc(pad)
    b0=bal();r=wait(call('POST','/animate-with-text-v3',body));fr=[dec(b) for b in imgs(r.get('last_response',r),[])]
    sheet=Image.new('RGBA',(64*len(fr),64))
    for i,f in enumerate(fr):sheet.paste(f,(64*i,0))
    sheet.save(out);print(name,len(fr),'frames, cost',b0-bal(),flush=True)
print('left',bal())
