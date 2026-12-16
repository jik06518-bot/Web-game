"""Repack the nine pinned CC0 models. Requires Python, NumPy and Pillow."""
import io, json, struct, hashlib, urllib.request, collections
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'node_modules/.cache/avatars'
CACHE.mkdir(exist_ok=True, parents=True)
SOURCE = 'https://raw.githubusercontent.com/madjin/vrm-samples/e16eb187100149a315ad92c3c9968f1d5baa6c7d/vroid/beta/'
models = [
 ('lyra','Vita','f2bf78f28a24e2f75f5ca0b6c3b646654c394e4b03592dfaa0d0633ef0972b4d'),
 ('nell','Vivi','eaf902e041a7a810f1423599ae75682f61184ab6ef0206da9a8ed9caa8ec3a9d'),
 ('mira','Sendagaya_Shibu','b7bcad5e5890abc4d7c65f9afc31da2445db03197d44f1ec10447f9db5abeaff'),
 ('kael','Sakurada_Fumiriya','d8fb05f33e377df028cb6b9d58c441ce68326c41fa23f6c735d40c65ae3dc710'),
 ('ryn','Sendagaya_Shino','1e177c1a7b14f783a9c48395831db8616260d3bddd4154cb2784b779adca49b5'),
 ('sora','Victoria_Rubin','b1372131bdbf233f46320146d565f342a7e4f6f4b8f2aefb301f1a283ec07e1e')]
manifest = json.loads((ROOT / 'ASSET_MANIFEST.json').read_text())
for entry in manifest['assets']:
    label = Path(entry.get('files', [''])[0]).stem
    if label in ('barbarian', 'mage', 'knight'):
        models.append((label, Path(entry['source']).stem, entry['sha256']))

def restyle_bran(pos, label):
    """Sculpt the existing skinned mesh in bind space, retaining joints and hand anchors."""
    out = pos.copy()
    x, y, z = pos.T
    width = np.abs(x)
    if 'HAIR' in label:
        crest = np.clip((y - 1.72) * 5, 0, 1)
        out[:, 1] += crest * (.042 - width * .22)
        out[:, 2] += crest * .069
        out[:, 0] *= 1.1
    elif 'Face' not in label and 'Eye' not in label:
        # Tapered upper torso and back, thick sleeves, flared boots and thighs.
        chest = np.exp(-((y - 1.458) / .23)**2) * np.clip((1.66 - y) * 15, 0, 1)
        arm = np.clip((width - .17) * 9, 0, 1) * np.clip((.65 - width) * 6, 0, 1)
        mass = .18 + chest * .39
        out[:, 0] *= 1 + mass * np.clip((.54 - width) / .32, 0, 1)
        out[:, 2] *= 1 + mass + arm * .27
        out[:, 1] += (y - 1.52) * arm * .64
    return out

types = {5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}
def convert(name,source,sha):
    path = CACHE / (source+'.vrm')
    raw = path.read_bytes() if path.exists() else urllib.request.urlopen(SOURCE+path.name,timeout=60).read()
    if hashlib.sha256(raw).hexdigest()!=sha: raise ValueError('Unexpected source digest')
    path.write_bytes(raw)
    size=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+size])
    vrm=doc['extensions']['VRM']
    if vrm['meta']['licenseName']!='CC0':raise ValueError('Expected CC0')
    views=[]; buf=bytearray(); acc=[]; mats=[]; textures=[]; images=[]
    def read(i):
        v=doc['bufferViews'][i]; start=28+size+v.get('byteOffset',0)
        return raw[start:start+v['byteLength']]
    def push(b):
        buf.extend(bytes(-len(buf)%4))
        views.append(dict(buffer=0,byteLength=len(b),byteOffset=len(buf)))
        buf.extend(b)
        return len(views)-1
    def array(i):
        a=doc['accessors'][i]
        return np.frombuffer(read(a['bufferView']),dtype=types[a['componentType']],offset=a.get('byteOffset',0)).reshape(a['count'],-1)
    def store(a,kind=5126,bounds=False):
        cols={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}
        data=a.astype(types[kind])
        entry=dict(bufferView=push(data.tobytes()),componentType=kind,type=cols[data.shape[1]],count=len(data))
        if bounds:entry.update(min=data.min(axis=0).tolist(),max=data.max(axis=0).tolist())
        if kind==5123 and data.shape[1]==4:entry['normalized']=True
        acc.append(entry)
        return len(acc)-1
    def material(i):
        m=doc['materials'][i]; label=m['name']
        src=m['pbrMetallicRoughness']['baseColorTexture']['index']
        image=Image.open(io.BytesIO(read(doc['images'][doc['textures'][src]['source']]['bufferView']))).convert('RGBA')
        limit=1024 if any(tag in label for tag in ('Face_','Tops','EyeIris','FaceEyeline')) else 512
        image.thumbnail((limit,limit),Image.Resampling.LANCZOS)
        opaque=image.getchannel('A').getextrema()[0]==255
        data=io.BytesIO()
        if opaque:image.convert('RGB').save(data,format='JPEG',quality=94,subsampling=0,optimize=True)
        else:
            # Thin lines and reflected highlights need unquantized alpha.
            image.save(data,format='PNG',optimize=True)
        images.append(dict(bufferView=push(data.getvalue()),mimeType='image/jpeg' if opaque else 'image/png'))
        textures.append(dict(source=len(images)-1))
        mats.append(dict(name=label,doubleSided=True,alphaMode='OPAQUE' if opaque else 'MASK',
            pbrMetallicRoughness=dict(baseColorTexture=dict(index=len(textures)-1),metallicFactor=0,roughnessFactor=1)))
        return len(mats)-1
    # Merge hair strips, drop unused vertices and keep three facial expressions.
    expressions={x['presetName']:x['binds'][0]['index'] for x in vrm['blendShapeMaster']['blendShapeGroups'] if x['binds']}
    count=0
    for m in doc['meshes']:
        groups=collections.defaultdict(list)
        for p in m['primitives']:groups[p['material']].append(p)
        out=[]
        for mat,parts in groups.items():
            first=parts[0]; attrs={}; targets=[]
            verts,idx=np.unique(np.concatenate([array(p['indices']) for p in parts]),return_inverse=True)
            count+=len(verts)
            joints=array(first['attributes']['JOINTS_0'])[verts]
            weights=array(first['attributes']['WEIGHTS_0'])[verts]
            for i in range(1,4):
                for j in range(i):
                    dup=joints[:,i]==joints[:,j]
                    weights[dup,j]+=weights[dup,i]
                    weights[dup,i]=0
            weights=np.round(65535*weights/weights.sum(axis=1,keepdims=True)).astype(int)
            weights[np.arange(len(weights)),weights.argmax(axis=1)]+=65535-weights.sum(axis=1)
            joints[weights==0]=0
            for attr,index in first['attributes'].items():
                a=array(index)[verts]
                if name=='barbarian' and attr=='POSITION':
                    a=restyle_bran(a,doc['materials'][mat]['name'])
                if attr=='NORMAL' and name=='barbarian':
                    # Recalculate normals from the reshaped triangles.
                    a=np.zeros_like(a)
                    points=restyle_bran(array(first['attributes']['POSITION'])[verts],doc['materials'][mat]['name'])
                    tri=idx.reshape(-1,3)
                    v0,v1,v2=points[tri].transpose(1,0,2)
                    faces=np.cross(v1-v0,v2-v0)
                    for col in tri.T:np.add.at(a,col,faces)
                    degenerate=np.linalg.norm(a,axis=1)<1e-7
                    a[degenerate]=array(index)[verts][degenerate]
                if attr=='NORMAL':a=a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-8)
                if attr=='WEIGHTS_0':a=weights
                if attr=='JOINTS_0':a=joints
                attrs[attr]=store(a,{'JOINTS_0':5121,'WEIGHTS_0':5123}.get(attr,5126),attr=='POSITION')
            item=dict(material=material(mat),indices=store(idx.reshape(-1,1),5123,True),attributes=attrs)
            if 'targets'in first:
                for key in ['blink','angry','a']:
                    src=first['targets'][expressions[key]]
                    targets.append(dict(POSITION=store(array(src['POSITION'])[verts],bounds=True)))
                item['targets']=targets
            out.append(item)
        m['primitives']=out
    for n in doc['nodes']:
        if n['name']=='Hairs':doc['scenes'][0]['nodes'].extend(n.pop('children',[]))
    for skin in doc['skins']:
        # HairSample VRMs designate Head for the face, but list the entire rig.
        if name in ('knight', 'mage'):
            skin['skeleton']=next(i for i,n in enumerate(doc['nodes']) if n['name']=='Root')
        skin['inverseBindMatrices']=store(array(skin['inverseBindMatrices']))
    buf.extend(bytes(-len(buf)%4))
    gltf={k:doc[k] for k in ['nodes','scenes','meshes','skins']}
    gltf.update(asset=dict(version='2.0',generator='Astral Atelier',copyright=('CC0 • ' if name in ['lyra','nell'] else 'pixiv Inc. CC0 • ')+source),scene=0,
        textures=textures,images=images,materials=mats,buffers=[dict(byteLength=len(buf))],bufferViews=views,accessors=acc)
    js=json.dumps(gltf,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    path=ROOT/'public/assets'/(name+'.glb')
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(js)+len(buf)+28,len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
    print(name,count,'vertices',path.stat().st_size,'bytes')
for model in models:convert(*model)
