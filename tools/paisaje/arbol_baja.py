# árboles, paso 1: python3 arbol_baja.py NOMBRE  ->  arb/in/NOMBRE/ (modelos CC0 de Poly Haven)
import json,os,sys,subprocess,re
D=os.path.dirname(os.path.abspath(__file__))+'/arb/in/'
def curl(u,o):subprocess.run(['curl','-s','-f','-m','400','--retry','3','-A','racing-game-dev/1.0','-o',o,u],check=True)
a=sys.argv[1];d=D+a+'/';os.makedirs(d,exist_ok=True);curl('https://api.polyhaven.com/files/'+a,d+'f.json');x=json.load(open(d+'f.json'))['blend']['1k']['blend']
L=[(x['url'],a+'.blend',x['size'])]+[(v['url'],k,v['size']) for k,v in x.get('include',{}).items()]
for u,k,s in L:
    assert u.startswith('https://dl.polyhaven.org/') and re.fullmatch(r'[\w./-]+',k) and '..' not in k and not k.startswith('/'),(u,k)
    os.makedirs(os.path.dirname(d+k) or d,exist_ok=True);curl(u,d+k);assert os.path.getsize(d+k)==s,(k,s)
print(a,len(L),'archivos ok')
