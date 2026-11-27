#!/usr/bin/env bash
# Package LensHold Chrome Extension (MV3) into a clean Chrome Web Store upload zip.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

python3 - <<'PY'
import json, os, pathlib, zipfile

root = pathlib.Path('.').resolve()
manifest = json.loads((root / 'manifest.json').read_text(encoding='utf-8'))
assert manifest.get('manifest_version') == 3, 'manifest_version must be 3'
name = manifest.get('name', '')
desc = manifest.get('description', '')
version = manifest.get('version', '1.0.0')
assert 1 <= len(name) <= 75, f'name length {len(name)} exceeds CWS limit (75)'
assert 1 <= len(desc) <= 132, f'description length {len(desc)} exceeds CWS limit (132)'
assert 'tabs' not in manifest.get('permissions', []), 'unused tabs permission must not be requested'

dist = root / 'dist'
dist.mkdir(exist_ok=True)
out = dist / f'lenshold-v{version}-cws.zip'
if out.exists():
    out.unlink()

include_files = [
    root / 'manifest.json',
    root / 'icons' / 'icon16.png',
    root / 'icons' / 'icon32.png',
    root / 'icons' / 'icon48.png',
    root / 'icons' / 'icon128.png',
]
for p in sorted((root / 'src').rglob('*')):
    if p.is_file() and not p.name.startswith('.') and not p.name.endswith(('.map', '~')):
        include_files.append(p)

with zipfile.ZipFile(out, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for p in include_files:
        rel = p.relative_to(root).as_posix()
        zf.write(p, rel)

print(f'Built: {out} ({out.stat().st_size:,} bytes, {len(include_files)} files)')
print(f'Manifest OK: name={len(name)} chars, description={len(desc)} chars, version={version}')
with zipfile.ZipFile(out, 'r') as zf:
    for info in zf.infolist():
        print(f'  {info.file_size:8d}  {info.filename}')
PY
