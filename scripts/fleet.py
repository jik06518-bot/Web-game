"""Rebuild the CC0 vehicle library from the pinned GLBs in ASSET_MANIFEST.json."""
import hashlib
import io
import json
import struct
from pathlib import Path
from urllib.request import urlopen

import numpy as np
from PIL import Image

OUTPUT = Path("public/assets/fleet.glb")
CACHE = Path("node_modules/.cache/fleet")
source = next(entry for entry in json.loads(Path("ASSET_MANIFEST.json").read_text())["assets"]
              if str(OUTPUT) in entry.get("files", []))


def verified(name, digest):
    path = CACHE / name
    if path.exists():
        data = path.read_bytes()
    else:
        with urlopen(source["mirror"] + name, timeout=40) as res:
            data = res.read()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"Unexpected digest for {name}")
    if not path.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    return data


def sections(data):
    """The selected kit uses only translations and tightly packed accessors."""
    n = struct.unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20:20+n])

    def view(index):
        v = doc["bufferViews"][index]
        start = 28 + n + v.get("byteOffset", 0)
        return data[start:start+v["byteLength"]]

    def array(index):
        a = doc["accessors"][index]
        dtype = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}[a["componentType"]]
        size = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]
        assert doc["bufferViews"][a["bufferView"]].get("byteStride", 0) in (0, np.dtype(dtype).itemsize*size)
        return np.frombuffer(view(a["bufferView"]), dtype, a["count"]*size,
                             a.get("byteOffset", 0)).reshape(a["count"], size)

    tex = np.asarray(Image.open(io.BytesIO(view(doc["images"][0]["bufferView"]))).convert("RGB"))

    def visit(index, origin):
        node = doc["nodes"][index]
        assert not set(node).intersection({"rotation", "scale", "matrix"})
        offset = origin + np.array(node.get("translation", [0, 0, 0]))
        if "mesh" in node:
            for prim in doc["meshes"][node["mesh"]]["primitives"]:
                a = prim["attributes"]
                pos = array(a["POSITION"]) + offset
                uv = array(a["TEXCOORD_0"])
                rgb = tex[(uv[:, 1]*len(tex)).astype(int), (uv[:, 0]*len(tex[0])).astype(int)]
                # Palette cells store a vertical light ramp. Keep semantic surfaces separate.
                u, v = (uv * [16, 4]).astype(int).T
                tag = np.zeros(len(pos), np.uint8)
                tag[v == 1] = 1                      # bodywork
                tag[(u == 1) & (v == 3)] = 2         # glass
                tag[(u == 3) & (v == 3)] = 3         # headlights
                tag[(u == 5) & (v == 3)] = 4         # brake lights
                tag[(u == 5) & (v == 2)] = 5         # wheel arch
                tag[(u == 7) & (v == 2)] = 6         # metallic trim
                pivot = np.zeros((len(pos), 4))
                if node["name"].startswith("wheel-") and node["name"] != "wheel-back":
                    hub = (pos.min(0)+pos.max(0)) * .5
                    pivot[:, :3] = hub
                    pivot[:, 3] = hub[1] * (1 if "-front-" in node["name"] else -1)
                    tag[:] = np.where(u == 5, 7, 8)   # tire or alloy
                yield pos, array(a["NORMAL"]), pivot, np.column_stack((rgb, tag)), array(prim["indices"])
        for child in node.get("children", []):
            yield from visit(child, offset)

    for root in doc["scenes"][0]["nodes"]:
        yield from visit(root, np.zeros(3))


binary = bytearray()
glb = dict(asset=dict(version="2.0", generator="Astral Break fleet", copyright="Kenney, CC0"),
           scene=0, scenes=[dict(nodes=[])], meshes=[], nodes=[], accessors=[], bufferViews=[])


def attribute(values, dtype, indices=False, bounds=False):
    block = values.astype(dtype)
    view = dict(buffer=0, byteLength=block.nbytes, byteOffset=len(binary),
                target=34963 if indices else 34962)
    binary.extend(block.tobytes())
    binary.extend(bytes(-len(binary) % 4))
    attr = dict(bufferView=len(glb["bufferViews"]),
                componentType={"<f4": 5126, "<u2": 5123, "u1": 5121, "<i2": 5122}[dtype],
                type={1: "SCALAR", 3: "VEC3", 4: "VEC4"}[values.shape[1]], count=len(block))
    if dtype in ("u1", "<i2"):
        attr["normalized"] = True
    if bounds:
        attr.update(min=block.min(0).tolist(), max=block.max(0).tolist())
    glb["bufferViews"].append(view)
    glb["accessors"].append(attr)
    return len(glb["accessors"])-1


for filename, digest in source["sha256"].items():
    parts = list(sections(verified(filename, digest)))
    pos, normals, pivots, palette = [np.vstack(rows) for rows in list(zip(*parts))[:4]]
    idx = np.vstack([part[-1].astype(int) + offset for part, offset in
                     zip(parts, np.cumsum([0] + [len(p[0]) for p in parts]))])
    assert idx.max() < len(pos) < 65535
    wheels = pivots[:, 3] != 0
    assert len(np.unique(pivots[wheels], axis=0)) == 4
    # The visual width at the wheel arches is 2.08 m. Mirrors may project beyond them.
    scale = min(1.60, 4.75 / np.ptp(pos[:, 2]))
    centre = (pos.min(0)+pos.max(0))*.5
    centre[1] = pos[:, 1].min()
    pos = (pos-centre)*scale
    pivots[wheels, :3] -= centre
    pivots *= scale
    assert np.max(np.abs(pivots)) < 4
    model = Path(filename).stem
    attrs = dict(POSITION=attribute(pos, "<f4", bounds=True), NORMAL=attribute(normals, "<f4"),
                 _AXLE=attribute(np.rint(pivots*32767/4), "<i2"), _PAINT=attribute(palette, "u1"))
    prim = dict(attributes=attrs, indices=attribute(idx, "<u2", indices=True))
    glb["scenes"][0]["nodes"].append(len(glb["nodes"]))
    glb["nodes"].append(dict(name=model, mesh=len(glb["meshes"])))
    glb["meshes"].append(dict(name=model, primitives=[prim]))
    print(model, len(pos), "vertices", np.ptp(pos, axis=0).round(2), sorted(set(palette[:, 3].tolist())))

glb["buffers"] = [dict(byteLength=len(binary))]
header = json.dumps(glb, separators=(",", ":")).encode()
header += b" " * (-len(header) % 4)
OUTPUT.write_bytes(struct.pack("<4sIII4s", b"glTF", 2, 28+len(header)+len(binary), len(header), b"JSON")
                   + header + struct.pack("<I4s", len(binary), b"BIN\0") + binary)
print(OUTPUT, OUTPUT.stat().st_size, "bytes")
