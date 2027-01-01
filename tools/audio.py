"""Озвучка: content/days.json -> public/a/<день>.json {фраза: mp3 в base64}. Голоса Kokoro-82M (Apache-2.0)."""
import json,os,re,difflib,subprocess,base64,hashlib,numpy as np,sherpa_onnx as so
H=os.path.dirname(os.path.abspath(__file__))+'/..';D=os.environ.get('VOICES','/home/claude/tts/kokoro-en-v0_19')
W=os.environ.get('WORK','/home/claude/clips');os.makedirs(W,exist_ok=True)
tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=D+'/model.onnx',voices=D+'/voices.bin',tokens=D+'/tokens.txt',data_dir=D+'/espeak-ng-data'),num_threads=2)))
V=dict(N=7,A=8,M=9,T=10,Y=3,R=1,D=4)
# Отдельные слова британский голос портит призвуками, поэтому их читают голоса 0 и 1,
# а распознавалка выбирает самый чистый вариант.
K='/home/claude/tts/sherpa-onnx-whisper-base.en/base.en-'
rec=so.OfflineRecognizer.from_whisper(encoder=K+'encoder.int8.onnx',decoder=K+'decoder.int8.onnx',tokens=K+'tokens.txt',num_threads=2)
norm=lambda t:re.sub('[^a-z ]','',t.lower()).strip()
SAME={'t':'tea','c':'sea','see':'sea','red':'red','right':'right','write':'right','too':'to','son':'sun','by':'buy','bye':'buy','mail':'male','plain':'plane','whether':'weather'}
def score(t,y,r):
  st=rec.create_stream();st.accept_waveform(r,np.concatenate([np.zeros(r//3),y,np.zeros(r)]).astype('<f4'));rec.decode_stream(st)
  x=norm(st.result.text).split();x=x[:1] if len(set(x))==1 else x
  f=lambda l:' '.join(SAME.get(w,w) for w in l)
  return difflib.SequenceMatcher(None,f(norm(t).split()),f(x)).ratio()
def teacher(t):
  best=(-1,)
  for v,sp in((0,.85),(1,.85),(0,.95),(1,.95),(0,.75),(1,.75)):
    a=tts.generate(t,sid=v,speed=sp);y=np.array(a.samples,dtype='<f4');q=score(t,y,a.sample_rate)
    if q>best[0]: best=(q,y,a.sample_rate)
    if q==1: break
  if best[0]<1: print('  ?',t,round(best[0],2),flush=True)
  return best[1:]
def clip(t,v,s):
  short=v=='N' and len(t.split())<=3
  if short: v,s='N',0
  f=f'{W}/{hashlib.md5(f"{t}|{v}|{s}".encode()).hexdigest()}.mp3'
  if not os.path.exists(f):
    if short: y,r=teacher(t)
    else: a=tts.generate(t,sid=V[v],speed=s);y=np.array(a.samples,dtype='<f4');r=a.sample_rate
    y=np.concatenate([np.zeros(int(r*.08),'<f4'),y,np.zeros(int(r*.15),'<f4')])
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(r),'-ac','1','-i','-','-af','loudnorm=I=-17:TP=-2','-ar','24000','-b:a','40k',f],input=y.tobytes(),check=True)
  return base64.b64encode(open(f,'rb').read()).decode()
for i,d in enumerate(json.load(open(H+'/content/days.json'))):
  j={}
  def add(t,v,s=.85): j.setdefault(t,(v,s))
  for w in d['w']: add(w[0],'N',.8); add(w[3].replace('[','').replace(']',''),'N')
  add(d['p'][0],'A'); add(d['p'][2],'M')
  for g in d['g']: add(g[0].replace('___',g[1]),'N')
  add(d['x'][0],'N',.8); add(d['x'][2],'N',.8)
  for s in d['s']: j[s[0]+'|'+s[1]]=(s[0],.85)
  for q in d['q']: add(q[0],'N'); add(q[2],'N')
  add(d['v'][1],'N')
  o={k:clip(k.split('|')[-1],*v) for k,v in j.items()}
  open(f'{H}/public/a/{i+1}.json','w').write('{\n'+',\n'.join(json.dumps(k,ensure_ascii=False)+':"'+v+'"' for k,v in o.items())+'\n}\n')
  print(i+1,len(o),flush=True)
