"""Create a deterministic extension ZIP after the build and tests succeed."""
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
version = json.loads((dist / "manifest.json").read_text(encoding="utf-8"))["version"]
output = root / "release"
output.mkdir(exist_ok=True)
archive = output / f"AuthLens-{version}.zip"
temporary = archive.with_suffix(".zip.tmp")
files = sorted((p for p in dist.rglob("*") if p.is_file()), key=lambda p: p.relative_to(dist).as_posix())
with ZipFile(temporary, "w") as bundle:
    for path in files:
        item = ZipInfo(path.relative_to(dist).as_posix(), (2026, 1, 1, 0, 0, 0))
        item.create_system = 3
        item.external_attr = 0o100644 << 16
        bundle.writestr(item, path.read_bytes(), compress_type=ZIP_DEFLATED)
with ZipFile(temporary) as bundle:
    assert bundle.testzip() is None
    for path in files:
        assert bundle.read(path.relative_to(dist).as_posix()) == path.read_bytes()
temporary.replace(archive)
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
archive.with_suffix(".zip.sha256").write_text(f"{digest}  {archive.name}\n", encoding="ascii")
print(f"{archive.name}  {digest}")
