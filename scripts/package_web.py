"""Pack the current Vite build at ZIP root. Run after npm run build."""
from hashlib import sha256
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
archive = root / "release" / "Astral-Break-Web.zip"
files = {p.relative_to(dist).as_posix(): p for p in sorted(dist.rglob("*")) if p.is_file()}
required = {"index.html", "sw.js", "licenses.txt", "assets/frost.bin"}
if not required.issubset(files):
    raise SystemExit("Missing web build files. Run npm run build first.")

archive.parent.mkdir(exist_ok=True)
with NamedTemporaryFile(dir=archive.parent, delete=False) as tmp:
    path = Path(tmp.name)
try:
    with ZipFile(path, "w") as bundle:
        for name, source in files.items():
            entry = ZipInfo(name)  # Identical input should yield identical archive bytes.
            entry.external_attr = 0o100644 << 16
            bundle.writestr(entry, source.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as bundle:
        if bundle.namelist() != list(files):
            raise SystemExit("The archive file list differs from dist.")
        for name, source in files.items():
            if bundle.read(name) != source.read_bytes():
                raise SystemExit(f"Archive verification failed for {name}")
    path.replace(archive)
finally:
    path.unlink(missing_ok=True)
print(f"Verified {len(files)} files from dist. SHA256 {sha256(archive.read_bytes()).hexdigest()}")
