"""Pack approved Kenney CC0 clips into a short mono PCM sprite for Web Audio."""
from io import BytesIO
from pathlib import Path
from urllib.request import build_opener, HTTPCookieProcessor, Request
from urllib.parse import urlparse,urljoin
from zipfile import ZipFile
import hashlib,json,numpy as np,os,re,subprocess,wave
root=Path(__file__).resolve().parents[1]
asset=next(r for r in json.loads((root/'ASSET_MANIFEST.json').read_text())['assets']
           if 'public/assets/foley.wav' in r.get('files',[]))
cache=Path(os.environ.get("KENNEY_DIR",root/'node_modules/.cache/kenney'))
cache.mkdir(exist_ok=True,parents=True)
def source(pack):
    origin=pack["url"]
    file=cache/(origin.split("/")[-1]+'.zip')
    if file.exists():
        data=file.read_bytes()
    else:
        session=build_opener(HTTPCookieProcessor())
        def read(url):
            if urlparse(url).hostname not in {'kenney.nl','www.kenney.nl','assets.kenney.nl'}:
                raise ValueError('Unexpected publisher path')
            with session.open(Request(url,headers={'Referer':origin,'User-Agent':'Astral-development-asset-review'}),timeout=30) as r:
                return r.read(10000000)
        page=read(origin).decode()
        if 'creativecommons.org/publicdomain/zero/1.0' not in page:
            raise ValueError('Review current license')
        slug=re.search(r"""data-download-id=['"]([a-f0-9]+)""",page)[1]
        url=json.loads(read('https://kenney.nl/download-link/'+slug))['url']
        data=read(urljoin('https://kenney.nl',url))
    if hashlib.sha256(data).hexdigest()!=pack['sha256']:
        raise ValueError('Unexpected archive digest for '+origin)
    if not file.exists():file.write_bytes(data)
    return ZipFile(BytesIO(data))
# 0.4 s per slot. Fade both ends to protect a contact at nonzero amplitude.
rate=22050
size=rate*2//5
buffers=[]
for pack in asset['inputs']:
    with source(pack) as z:
        if b'CC0' not in z.read(next(x for x in z.namelist() if x.endswith('License.txt'))):
            raise ValueError('Unexpected asset terms')
        for stem in pack['clips']:
            src=z.read('Audio/'+stem+'.ogg')
            raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i','pipe:0','-ac','1','-ar',str(rate),'-f','s16le','pipe:1'],input=src)
            buf=np.frombuffer(raw,dtype='<i2').astype('f')
            buf/=max(float(abs(buf).max()),1)
            start=max(0,int(np.argmax(abs(buf)>.022))-60)
            buf=buf[start:start+size]
            buf[:32]*=np.linspace(0,1,32)
            buf[-500:]*=np.linspace(1,0,500)
            buffers.append((np.pad(buf,(0,size-len(buf)))*29490).astype('<i2').tobytes())
target=root/asset['files'][0]
with wave.open(str(target),'wb') as w:
    w.setparams((1,2,rate,0,'NONE','not compressed'))
    w.writeframes(b''.join(buffers))
print(len(buffers),'samples',target.stat().st_size,'bytes',hashlib.sha256(target.read_bytes()).hexdigest())
