"""CC0 source animation selection, preserving source skeletons and meshes."""
import json,struct,hashlib,urllib.request
from pathlib import Path
base='https://raw.githubusercontent.com/'
kay='KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/672074b73ba276876a19e8816ecdc5241817ab47/addons/kaykit_character_pack_adventures/Characters/gltf/'
robot='mrdoob/three.js/r187/examples/models/gltf/RobotExpressive/RobotExpressive.glb'
hashes={'Knight':'60428e3abc09ba83e595d256e3af8c5c976b46cdae599f0802fc82b4a3445168','Mage':'cf898585da33fab50c724d31605fb931eb2912e6d2280092141e98ca81ad507d','Barbarian':'cefc311a0e10c7858b6141f5ada7e33268727564fb8ac1347aab97d000669cc6','Robot':'047f5e5fb3bb6d378bd1df16ca6137f2a596c99b3a1b5690b4020c05aaf6f319'}
clips='Dodge_Left Dodge_Right Dodge_Backward Jump_Full_Long 2H_Melee_Attack_Spin Block_Hit Idle Unarmed_Idle 2H_Melee_Idle Jump_Start Jump_Land Running_B Running_A Walking_A Death_A Dodge_Forward Jump_Idle Hit_A Blocking Cheer Spellcast_Long Spellcast_Shoot Spellcasting Unarmed_Melee_Attack_Kick Unarmed_Melee_Attack_Punch_A Unarmed_Melee_Attack_Punch_B 1H_Melee_Attack_Slice_Diagonal 1H_Melee_Attack_Chop 1H_Ranged_Shoot'.split()
for key,digest in hashes.items():
    path=Path('node_modules/.cache/avatars')/(key+'.glb')
    path.parent.mkdir(exist_ok=True,parents=True)
    raw=path.read_bytes() if path.exists() else urllib.request.urlopen(base+(robot if key=='Robot' else kay+key+'.glb'),timeout=50).read()
    if hashlib.sha256(raw).hexdigest()!=digest:raise ValueError(key)
    path.write_bytes(raw)
    dst=Path('public/assets')/(key.lower()+'.glb')
    if key=='Robot':
        packed=bytearray(raw)
        length=struct.unpack_from('<I',raw,12)[0]
        doc=json.loads(raw[20:20+length])
        for mesh in doc['meshes']:
            for part in mesh['primitives']:
                if 'WEIGHTS_0' not in part['attributes']:continue
                a=doc['accessors'][part['attributes']['WEIGHTS_0']]
                start=length+28+doc['bufferViews'][a['bufferView']]['byteOffset']+a.get('byteOffset',0)
                for i in range(a['count']):
                    pos=start+i*16
                    w=struct.unpack_from('<4f',raw,pos)
                    struct.pack_into('<4f',packed,pos,*[v/sum(w) for v in w])
        dst.write_bytes(packed)
        continue
    size=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+size])
    old=doc['accessors'];views=doc['bufferViews']
    doc['animations']=[a for a in doc['animations'] if a['name'] in clips]
    acc=[];new=[];remap={};buf=bytearray()
    def view(obj):
        v=views[obj['bufferView']].copy()
        start=28+size+v.get('byteOffset',0)
        obj['bufferView']=len(new)
        buf.extend(bytes(-len(buf)%4));v['byteOffset']=len(buf)
        new.append(v);buf.extend(raw[start:start+v['byteLength']])
    def use(item,k):
        i=item[k]
        if i not in remap:
            remap[i]=len(acc);acc.append(old[i]);view(old[i])
        item[k]=remap[i]
    for img in doc['images']:view(img)
    for m in doc['meshes']:
        for p in m['primitives']:
            use(p,'indices')
            for k in p['attributes']:use(p['attributes'],k)
    for s in doc['skins']:use(s,'inverseBindMatrices')
    for a in doc['animations']:
        for s in a['samplers']:use(s,'input');use(s,'output')
    buf.extend(bytes(-len(buf)%4))
    doc.update(accessors=acc,bufferViews=new,buffers=[dict(byteLength=len(buf))])
    js=json.dumps(doc,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    dst.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(js)+len(buf)+28,len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
