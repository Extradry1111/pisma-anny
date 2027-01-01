"""content/*.txt -> public/content.js и public/icons.js"""
import json,os,re
H=os.path.dirname(os.path.abspath(__file__))+'/..'
IC=json.load(open(os.environ.get('ICONS','/home/claude/ico/node_modules/@iconify-json/fluent-emoji/icons.json')))['icons']
CAST=dict(anna='woman-red-hair-light',michael='man-white-hair-light',mary='old-woman-light',tom='old-man-light',rose='woman-white-hair-light',nurse='woman-health-worker-light')
CAST['woman-black']='bust-in-silhouette'
import colorsys
def red(m):  # зонт в истории красный, а в наборе фиолетовый
  r,g,b=[int(m[1][i:i+2],16)/255 for i in(0,2,4)];h,l,v=colorsys.rgb_to_hls(r,g,b)
  return '#'+''.join(f'{round(c*255):02x}' for c in colorsys.hls_to_rgb(.985,l,min(1,v*1.9))) if .6<h<.95 and v>.15 else m[0]
used={}
def icon(n):
  if n=='-': return ''
  k=CAST.get(n,n)
  if n not in CAST and k+'-light' in IC: k+='-light'
  assert k in IC,n
  used[n]=re.sub(r'\d+\.\d{3,}',lambda m:f'{float(m[0]):.2f}'.rstrip('0').rstrip('.'),IC[k]['body'])
  if n=='umbrella': used[n]=re.sub(r'#([0-9a-fA-F]{6})',red,used[n])
  return n
days=[];c=None
N={'#':2,'W':5,'P':6,'T':1,'G':5,'X':4,'S':3,'>':3,'Q':5,'C':1,'V':3}
for f in 'abc':
  for ln in open(f'{H}/content/{f}.txt',encoding='utf8'):
    ln=ln.strip()
    if not ln: continue
    k=ln[0];p=[x.strip() for x in ln[2:].split(' | ')]
    assert len(p)==N[k] and all(p),(f,ln)
    if k=='#': c=dict(t=p[0],i=icon(p[1]),w=[],g=[],s=[],q=[]);days.append(c)
    elif k=='W':
      assert p[3].count('[')==1; icon(p[2]); c['w'].append([p[0],p[1],'' if p[2]=='-' else p[2],p[3],p[4]])
    elif k=='G': assert p[0].count('___')==1 and len(set(p[1:4]))==3; c['g'].append(p)
    elif k in'PX': c[k.lower()]=p
    elif k=='T': c['tip']=p[0]
    elif k=='S': c['st']=[p[0],p[1],[icon(x) for x in p[2].split()]]
    elif k=='>': c['s'].append(p)
    elif k=='Q': c['q'].append(p)
    elif k=='V': assert p[0] in '+-'; c['v']=p
    elif k=='C': c['c']=p[0]
for x in ['anna','michael','mary','tom','rose','nurse','wrapped-gift','party-popper','bell','envelope','love-letter']: icon(x)
for d in days: assert (len(d['w']),len(d['g']),len(d['q']),len(d['s']))==(5,2,2,6) and all(k in d for k in('p','x','tip','st','c','v')),d['t']
ws=[w[0].lower() for d in days for w in d['w']]; assert len(set(ws))==150,{w for w in ws if ws.count(w)>1}
json.dump(days,open(H+'/content/days.json','w',encoding='utf8'),ensure_ascii=False)
open(H+'/public/content.js','w',encoding='utf8').write('window.DAYS='+json.dumps(days,ensure_ascii=False).replace('{"t"','\n{"t"')+';\n')
open(H+'/public/icons.js','w',encoding='utf8').write('window.ICONS={\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v) for k,v in sorted(used.items()))+'};\n')
print(len(days),'days',len(used),'icons',os.path.getsize(H+'/public/icons.js')//1024,'KB')
