# paso 2: python3 datos.py ID [ID…]  ->  d/ID.npz
# relieve (Copernicus DEM GLO-30), cobertura (ESA WorldCover 2021) y color (Sentinel-2) alrededor de cada circuito, en la grilla local del juego (x este, z sur)
import os,sys,json,math,time
import numpy as np
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif',GDAL_HTTP_USERAGENT='racing-game-dev/1.0',GDAL_HTTP_TIMEOUT='40',GDAL_HTTP_MAX_RETRY='4',GDAL_HTTP_RETRY_DELAY='1',GDAL_CACHEMAX='256',VSI_CACHE='TRUE')
import rasterio
from rasterio.warp import reproject,Resampling
from rasterio.transform import Affine
from rasterio.errors import RasterioIOError
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('d',exist_ok=True);G=json.load(open('geo.json'))
def nm(la,lo,p=2):return('N' if la>=0 else 'S')+'%0*d'%(p,abs(la)),('E' if lo>=0 else 'W')+'%03d'%abs(lo)
def uDEM(la,lo):
    a,b=nm(la,lo);n=f'Copernicus_DSM_COG_10_{a}_00_{b}_00_DEM';return f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif'
def uDEM90(la,lo):
    a,b=nm(la,lo);n=f'Copernicus_DSM_COG_30_{a}_00_{b}_00_DEM';return f'/vsicurl/https://copernicus-dem-90m.s3.amazonaws.com/{n}/{n}.tif'
def uWC(la,lo):
    a,b=nm(la//3*3,lo//3*3);return f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{a}{b}_Map.tif'
def uS2(la,lo):
    a,b=nm(la,lo);return f'/vsicurl/https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/{a}/ESA_WorldCover_10m_2021_v200_{a}{b}_S2RGBNIR.tif'
from rasterio.windows import Window
from scipy.ndimage import map_coordinates
def lee(urls,la0,lo0,half,cell,bands,modo,dt,nod):
    n=int(2*half/cell);kx=111320*math.cos(math.radians(la0));LO=lo0+((np.arange(n)+.5)*cell-half)/kx;LA=la0-((np.arange(n)+.5)*cell-half)/110540
    out=np.full((len(bands),n,n),nod,dt)
    def una(u):
        try:
            with rasterio.open(u) as d:
                T=d.transform;cx=(LO-T.c)/T.a;ry=(LA-T.f)/T.e
                ci=np.where((cx>=0)&(cx<d.width))[0];ri=np.where((ry>=0)&(ry<d.height))[0]
                if len(ci)<1 or len(ri)<1:return None
                f=max(1,int(abs(cell/110540/T.e)*1.02));fx=max(1,int(cell/kx/T.a*1.02));f=min(f,fx) if fx>0 else f
                p=2;c0=max(0,int(cx[ci[0]])//f*f-p*f);r0=max(0,int(ry[ri[0]])//f*f-p*f);c1=min(d.width,int(cx[ci[-1]])+p*f+1);r1=min(d.height,int(ry[ri[-1]])+p*f+1)
                sh=(max(1,(r1-r0)//f),max(1,(c1-c0)//f));a=d.read(bands,window=Window(c0,r0,c1-c0,r1-r0),out_shape=(len(bands),)+sh)
                gy=(ry[ri]-r0)*sh[0]/(r1-r0)-.5;gx=(cx[ci]-c0)*sh[1]/(c1-c0)-.5
                if modo=='n':v=a[:,np.clip(np.rint(gy).astype(int),0,sh[0]-1)][:,:,np.clip(np.rint(gx).astype(int),0,sh[1]-1)]
                else:
                    Y,X=np.meshgrid(gy,gx,indexing='ij');v=np.stack([map_coordinates(b.astype('float32'),[Y,X],order=3 if modo=='c' else 1,mode='nearest') for b in a])
                return ri,ci,v
        except RasterioIOError as e:
            return None if any(q in str(e) for q in('404','does not exist','not recognized')) else str(e)
    ok=0
    with ThreadPoolExecutor(6) as ex:
        for u,t in zip(urls,ex.map(una,urls)):
            if isinstance(t,str):print('ERR',u[-60:],t[:160])
            elif t is not None:
                ok+=1;ri,ci,v=t;out[:,ri[0]:ri[-1]+1,ci[0]:ci[-1]+1]=v
    return out,ok
def tiles(la0,lo0,half,f):
    kx=111320*math.cos(math.radians(la0));a0,a1=math.floor(la0-half/110540),math.floor(la0+half/110540);b0,b1=math.floor(lo0-half/kx),math.floor(lo0+half/kx);s=[]
    for a in range(a0,a1+1):
        for b in range(b0,b1+1):
            u=f(a,b)
            if u not in s:s.append(u)
    return s
def go(k):
    if os.path.exists(f'd/{k}.npz'):return
    t0=time.time();la,lo=G[k];H,F=6000,96000
    dem,a=lee(tiles(la,lo,H,uDEM),la,lo,H,10,[1],'c','float32',-9999)
    if k in('baku',):dem,a=lee(tiles(la,lo,H,uDEM90),la,lo,H,10,[1],'c','float32',-9999);uD=uDEM90
    else:uD=uDEM
    wc,b=lee(tiles(la,lo,H,uWC),la,lo,H,10,[1],'n','uint8',0)
    s2,c=lee(tiles(la,lo,H,uS2),la,lo,H,10,[1,2,3],'l','uint16',0)
    demF,d=lee(tiles(la,lo,F,uD),la,lo,F,120,[1],'l','float32',-9999)
    FC=40000;wcF,e=lee(tiles(la,lo,FC,uWC),la,lo,FC,80,[1],'n','uint8',0)
    s2F,f=lee(tiles(la,lo,FC,uS2),la,lo,FC,80,[1,2,3],'l','uint16',0)
    dem[dem<-900]=0;demF[demF<-900]=0
    np.savez(f'd/{k}.npz',dem=dem[0].astype('float32'),wc=wc[0],s2=s2,demF=demF[0].astype('float32'),wcF=wcF[0],s2F=s2F)
    print('%-12s dem %d..%d far ..%d  wc %s s2 max %d  tiles %s  %.0fs'%(k,dem.min(),dem.max(),demF.max(),dict(zip(*[x.tolist() for x in np.unique(wc,return_counts=True)])),s2.max(),(a,b,c,d,e,f),time.time()-t0),flush=True)
for k in sys.argv[1:]:
    try:go(k)
    except Exception as e:print(k,'FALLO',repr(e)[:300],flush=True)
