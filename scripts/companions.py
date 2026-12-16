"""Normalize the downloaded Nova rig. The unmodified CC0 source stays in the cache."""
import hashlib
import io
import json
import struct
import urllib.request
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
meta = json.loads((root / 'ASSET_MANIFEST.json').read_text())
model = next(a for a in meta['assets'] if 'public/assets/robot.glb' in a.get('files', []))
cache = root / 'node_modules/.cache/avatars/George.glb'
cache.parent.mkdir(exist_ok=True, parents=True)
raw = cache.read_bytes() if cache.exists() else urllib.request.urlopen(model['source'], timeout=60).read()
if hashlib.sha256(raw).hexdigest() != model['sha256']:
    raise ValueError('Unexpected George.glb digest')
cache.write_bytes(raw)
length = struct.unpack_from('<I', raw, 12)[0]
doc = json.loads(raw[20:20+length])
data = raw[length+28:]
doc['asset']['copyright'] = 'Quaternius, Animated Mech Pack, CC0'
if not {'PalmI.R', 'Foot.L', 'Foot.R'}.issubset(n['name'] for n in doc['nodes']):
    raise ValueError('Missing hand or foot sockets')
# The source atlas is opaque. Preserve the UVs, switch to lit materials for the game.
# Keep the skinned geometry beside the skeleton. Its source parent is identity.
rig = doc['nodes'][doc['scenes'][0]['nodes'][0]]
assert not {'translation', 'rotation', 'scale', 'matrix'}.intersection(rig)
body = next(i for i in rig['children'] if 'skin' in doc['nodes'][i])
rig['children'].remove(body)
doc['scenes'][0]['nodes'].append(body)
mat = doc['materials'][0]
mat.pop('extensions')
doc.pop('extensionsUsed', None)
doc.pop('extensionsRequired', None)
image = doc['images'][0]
image['mimeType'] = 'image/jpeg'
buf = bytearray()
for index, view in enumerate(doc['bufferViews']):
    offset = view.get('byteOffset', 0)
    chunk = data[offset:offset+view['byteLength']]
    if index == image['bufferView']:
        texture = Image.open(io.BytesIO(chunk)).convert('RGB')
        texture.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
        result = io.BytesIO()
        texture.save(result, format='JPEG', quality=94, subsampling=0, optimize=True)
        chunk = result.getvalue()
    buf.extend(bytes(-len(buf) % 4))
    view.update(byteOffset=len(buf), byteLength=len(chunk))
    buf.extend(chunk)
buf.extend(bytes(-len(buf) % 4))
doc['buffers'][0]['byteLength'] = len(buf)
js = json.dumps(doc, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
dst = root / 'public/assets/robot.glb'
dst.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, len(js)+len(buf)+28, len(js), b'JSON')
                + js + struct.pack('<I4s', len(buf), b'BIN\0') + buf)
print('robot', len(doc['animations']), 'clips', dst.stat().st_size, 'bytes')
