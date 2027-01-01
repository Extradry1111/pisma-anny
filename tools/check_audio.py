"""Слушает озвучку распознавалкой и показывает фразы, которые она поняла иначе."""
import json,base64,subprocess,re,difflib,numpy as np,sherpa_onnx as s,os
H=os.path.dirname(os.path.abspath(__file__))+'/..';w='/home/claude/tts/sherpa-onnx-whisper-base.en/base.en-'
rec=s.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',num_threads=2)
n=lambda t:re.sub(r'[^a-z]','',t.lower());tot=0;bad=[]
for i in range(1,31):
  for k,v in json.load(open(f'{H}/public/a/{i}.json')).items():
    t=k.split('|')[-1];tot+=1
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i','-','-f','f32le','-ar','16000','-ac','1','-'],input=base64.b64decode(v),capture_output=True).stdout,'<f4')
    st=rec.create_stream();st.accept_waveform(16000,a);rec.decode_stream(st);x=st.result.text
    q=difflib.SequenceMatcher(None,n(t),n(x)).ratio()
    if q<.8 or len(a)/16000>9: bad.append((round(q,2),round(len(a)/16000,1),i,k,x))
print(tot,len(bad));[print(*b,sep=' | ') for b in sorted(bad)]
