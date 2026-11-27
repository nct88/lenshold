#!/usr/bin/env bash
# Publish LensHold to GitHub and enable GitHub Pages on main:/docs.
# Usage: bash scripts/publish-github.sh [repo-name]
set -euo pipefail

REPO_NAME="${1:-lenshold}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v gh >/dev/null 2>&1; then
  echo "ERROR: GitHub CLI (gh) chưa được cài đặt." >&2
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  if [[ -d "/home/$(id -un)/.config/gh" ]]; then
    export GH_CONFIG_DIR="/home/$(id -un)/.config/gh"
  fi
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "ERROR: Chưa đăng nhập GitHub CLI. Hãy chạy: gh auth login" >&2
  exit 1
fi

export GIT_CONFIG_COUNT=1
export GIT_CONFIG_KEY_0="credential.helper"
export GIT_CONFIG_VALUE_0="!gh auth git-credential"

GH_USER="$(gh api user --jq .login)"
FULL_REPO="${GH_USER}/${REPO_NAME}"
PAGES_BASE="https://${GH_USER}.github.io/${REPO_NAME}"

echo "==> Tài khoản GitHub: ${GH_USER}"
echo "==> Kho mục tiêu:     ${FULL_REPO}"

# Sync username/repo in docs if different from default nct88/lenshold
if [[ "${FULL_REPO}" != "nct88/lenshold" ]]; then
  python3 - "$GH_USER" "$REPO_NAME" <<'PY'
import pathlib, sys
user, repo = sys.argv[1], sys.argv[2]
for rel in ("docs/index.html", "docs/privacy.html", "docs/CHROME_WEB_STORE.md", "README.md", "CWS_HANDOFF.md"):
    p = pathlib.Path(rel)
    if p.exists():
        txt = p.read_text(encoding="utf-8")
        txt = txt.replace("https://github.com/nct88/lenshold", f"https://github.com/{user}/{repo}")
        txt = txt.replace("https://nct88.github.io/lenshold", f"https://{user}.github.io/{repo}")
        p.write_text(txt, encoding="utf-8")
PY
  if ! git diff --quiet; then
    git add docs/index.html docs/privacy.html docs/CHROME_WEB_STORE.md README.md CWS_HANDOFF.md
    git commit -m "chore: update GitHub Pages URLs for ${FULL_REPO}"
  fi
fi

# Create repository if it does not exist yet
if gh repo view "${FULL_REPO}" >/dev/null 2>&1; then
  echo "==> Repo ${FULL_REPO} đã tồn tại — thiết lập remote origin và push."
  git remote remove origin 2>/dev/null || true
  git remote add origin "https://github.com/${FULL_REPO}.git"
  git push -u origin main
else
  echo "==> Đang tạo public repo ${FULL_REPO} và push nhánh main..."
  gh repo create "${FULL_REPO}" \
    --public \
    --description "LensHold — Chrome extension for long-press image/video cropping, visual search, and live on-screen translation" \
    --homepage "${PAGES_BASE}/" \
    --source=. \
    --remote=origin \
    --push
fi

# Enable GitHub Pages from branch main, folder /docs
echo "==> Đang kích hoạt GitHub Pages (main /docs)..."
gh api --method POST "repos/${FULL_REPO}/pages" \
  -f "build_type=legacy" \
  -f "source[branch]=main" \
  -f "source[path]=/docs" >/dev/null 2>&1 || \
gh api --method PUT "repos/${FULL_REPO}/pages" \
  -f "source[branch]=main" \
  -f "source[path]=/docs" >/dev/null 2>&1 || true

echo ""
echo "============================================================"
echo "HOÀN TẤT ĐẨY GITHUB & BẬT GITHUB PAGES"
echo "  Repo:           https://github.com/${FULL_REPO}"
echo "  Homepage URL:   ${PAGES_BASE}/"
echo "  Privacy Policy: ${PAGES_BASE}/privacy.html"
echo "  Support URL:    https://github.com/${FULL_REPO}/issues"
echo "============================================================"
echo "Lưu ý: GitHub Pages thường mất 30-90 giây để build lần đầu."
echo "Kiểm tra nhanh: curl -I ${PAGES_BASE}/privacy.html"
