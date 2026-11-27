#!/usr/bin/env python3
"""Generate Chrome Web Store graphic assets for LensHold with exact specs."""
import base64
import os
import subprocess
import tempfile
from pathlib import Path
from PIL import Image

PROJECT = Path(__file__).resolve().parent.parent
OUT_DIR = PROJECT / "store-assets"
OUT_DIR.mkdir(parents=True, exist_ok=True)
ICON_PATH = PROJECT / "icons" / "icon128.png"
CHROME = "/usr/bin/google-chrome"

with open(ICON_PATH, "rb") as f:
    ICON_B64 = base64.b64encode(f.read()).decode("ascii")
ICON_DATA_URI = f"data:image/png;base64,{ICON_B64}"

COMMON_CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #000000;
  color: #f5f5f5;
  font-family: "Inter", "Noto Sans", "Ubuntu", "DejaVu Sans", "Liberation Sans", -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.grid-bg {
  position: relative;
  width: 100%;
  height: 100%;
  background:
    radial-gradient(circle at 72% 38%, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.015) 36%, rgba(0,0,0,0) 68%),
    linear-gradient(180deg, #070707 0%, #000000 100%);
}
.grid-bg::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px);
  background-size: 48px 48px;
  pointer-events: none;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #141414;
  border: 1px solid rgba(255,255,255,0.14);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #d4d4d4;
}
.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #f5f5f5;
}
.pill-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 14px;
  border-radius: 10px;
  background: #141414;
  border: 1px solid rgba(255,255,255,0.12);
  font-size: 13.5px;
  font-weight: 600;
  color: #e8e8e8;
}
.pill-badge svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: #f5f5f5;
}
.browser-win {
  background: #111111;
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 16px;
  box-shadow: 0 28px 70px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.04) inset;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.browser-bar {
  height: 40px;
  background: #161616;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  padding: 0 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
.dots { display: flex; align-items: center; gap: 7px; }
.dot { width: 10px; height: 10px; border-radius: 50%; background: #333333; }
.url-bar {
  flex: 1;
  height: 24px;
  border-radius: 7px;
  background: #0d0d0d;
  border: 1px solid rgba(255,255,255,0.08);
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: #9a9a9a;
}
.ext-chip {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: #202020;
  border: 1px solid rgba(255,255,255,0.14);
  display: flex;
  align-items: center;
  justify-content: center;
}
.ext-chip img { width: 16px; height: 16px; border-radius: 3px; }
"""

# ---------------------------------------------------------------------------
# 1. Screenshot 1: Hold to Search (Box & Circle Crop + 6 Engines)
# ---------------------------------------------------------------------------
SCREENSHOT_1 = f"""<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><style>
{COMMON_CSS}
.wrap {{
  position: relative;
  z-index: 1;
  height: 100%;
  padding: 46px 52px;
  display: grid;
  grid-template-columns: 410px 1fr;
  gap: 40px;
  align-items: center;
}}
.left {{
  display: flex;
  flex-direction: column;
  gap: 20px;
}}
.brand-row {{
  display: flex;
  align-items: center;
  gap: 12px;
}}
.brand-row img {{
  width: 38px;
  height: 38px;
  border-radius: 10px;
}}
.brand-row span {{
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
}}
h1 {{
  font-size: 40px;
  line-height: 1.14;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #ffffff;
}}
.lead {{
  font-size: 16px;
  line-height: 1.6;
  color: #b5b5b5;
}}
.badges {{
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 4px;
}}
.browser-win {{ height: 676px; }}
.page-stage {{
  position: relative;
  flex: 1;
  background: #141414;
  padding: 24px;
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 20px;
}}
.dim-mask {{
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.56);
  z-index: 2;
}}
.photo-card {{
  background: #1c1c1c;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 14px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}}
.product-art {{
  flex: 1;
  border-radius: 12px;
  background: radial-gradient(circle at 50% 42%, #2e2c28 0%, #171614 78%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}}
.meta-lines {{
  display: flex;
  flex-direction: column;
  gap: 8px;
}}
.skel {{ height: 11px; border-radius: 6px; background: #262626; }}
.side-col {{
  display: flex;
  flex-direction: column;
  gap: 16px;
}}
.mini-card {{
  background: #191919;
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}}
.crop-box {{
  position: absolute;
  top: 112px;
  left: 50%;
  transform: translateX(-50%);
  width: 344px;
  height: 292px;
  z-index: 5;
  border-radius: 16px;
  background: radial-gradient(circle at 50% 45%, #322f2a 0%, #1b1917 82%);
  box-shadow: 0 0 0 2px rgba(255,255,255,0.92), 0 20px 50px rgba(0,0,0,0.75);
  display: flex;
  align-items: center;
  justify-content: center;
}}
.corner {{
  position: absolute;
  width: 24px;
  height: 24px;
  border-color: #ffffff;
  border-style: solid;
  border-width: 0;
}}
.c-tl {{ top: -4px; left: -4px; border-top-width: 4px; border-left-width: 4px; border-top-left-radius: 14px; }}
.c-tr {{ top: -4px; right: -4px; border-top-width: 4px; border-right-width: 4px; border-top-right-radius: 14px; }}
.c-bl {{ bottom: -4px; left: -4px; border-bottom-width: 4px; border-left-width: 4px; border-bottom-left-radius: 14px; }}
.c-br {{ bottom: -4px; right: -4px; border-bottom-width: 4px; border-right-width: 4px; border-bottom-right-radius: 14px; }}
.crop-pill {{
  position: absolute;
  top: -36px;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 8px;
  background: #141414;
  border: 1px solid rgba(255,255,255,0.18);
  font-size: 11.5px;
  font-weight: 600;
  color: #f0f0f0;
  white-space: nowrap;
}}
.mode-toggle {{
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: #141414;
  border: 1px solid rgba(255,255,255,0.16);
  box-shadow: 0 12px 28px rgba(0,0,0,0.65);
}}
.mode-btn {{
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #a8a8a8;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}}
.mode-btn.active {{
  background: #f0f0f0;
  color: #111111;
}}
.action-bar {{
  position: absolute;
  top: 432px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 6;
  background: #141414;
  border: 1px solid rgba(255,255,255,0.18);
  border-radius: 14px;
  padding: 10px;
  box-shadow: 0 18px 44px rgba(0,0,0,0.85);
  display: flex;
  flex-direction: column;
  gap: 9px;
  width: 632px;
}}
.engine-row {{
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: nowrap;
}}
.eng-btn {{
  height: 34px;
  padding: 0 12px;
  border-radius: 9px;
  background: #1f1f1f;
  border: 1px solid rgba(255,255,255,0.10);
  color: #e8e8e8;
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
}}
.eng-btn.primary {{
  background: #f2f2f2;
  color: #111111;
  border-color: transparent;
}}
.sub-row {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 4px 0;
  font-size: 11.5px;
  color: #9e9e9e;
}}
.sub-actions {{
  display: flex;
  align-items: center;
  gap: 8px;
}}
.mini-chip {{
  padding: 4px 10px;
  border-radius: 7px;
  background: #1f1f1f;
  border: 1px solid rgba(255,255,255,0.10);
  color: #e2e2e2;
  font-size: 11.5px;
  font-weight: 500;
}}
.hold-ring {{
  position: absolute;
  bottom: 18px;
  right: 18px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 3px solid rgba(255,255,255,0.85);
  box-shadow: 0 0 0 6px rgba(255,255,255,0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.45);
}}
</style></head>
<body>
<div class="grid-bg">
  <div class="wrap">
    <div class="left">
      <div class="brand-row">
        <img src="{ICON_DATA_URI}" alt="LensHold" />
        <span>LensHold</span>
      </div>
      <div><span class="eyebrow"><span class="eyebrow-dot"></span>Hold to Search</span></div>
      <h1>Đè chuột tìm ảnh<br/>tức thì trên web</h1>
      <p class="lead">Đè giữ chuột trên bất kỳ ảnh, video hoặc vùng web nào để cắt khung & tìm nhanh trên 6 công cụ — không cần lưu file hay mở tab thủ công.</p>
      <div class="badges">
        <div class="pill-badge">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V6a2 2 0 0 1 2-2h3"/><path d="M15 4h3a2 2 0 0 1 2 2v3"/><path d="M20 15v3a2 2 0 0 1-2 2h-3"/><path d="M9 20H6a2 2 0 0 1-2-2v-3"/></svg>
          <span>Khung cắt 4 góc & Khoanh tròn tự do</span>
        </div>
        <div class="pill-badge">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <span>Google Lens · Bing · Yandex · SauceNAO · TinEye</span>
        </div>
        <div class="pill-badge">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M14 4v16"/></svg>
          <span>Mở kết quả ngay ở Cửa sổ bên</span>
        </div>
      </div>
    </div>

    <div class="browser-win">
      <div class="browser-bar">
        <div class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
        <div class="url-bar"><span>editorial.design-archive.example/camera-review-2026</span></div>
        <div class="ext-chip"><img src="{ICON_DATA_URI}" alt="" /></div>
      </div>
      <div class="page-stage">
        <div class="photo-card">
          <div class="product-art"></div>
          <div class="meta-lines">
            <div class="skel" style="width:74%"></div>
            <div class="skel" style="width:52%;opacity:0.6"></div>
          </div>
        </div>
        <div class="side-col">
          <div class="mini-card">
            <div class="skel" style="width:58%;height:14px"></div>
            <div class="skel" style="width:94%"></div>
            <div class="skel" style="width:86%"></div>
            <div class="skel" style="width:68%"></div>
          </div>
          <div class="mini-card" style="flex:1">
            <div class="skel" style="width:45%;height:14px"></div>
            <div class="skel" style="width:90%"></div>
            <div class="skel" style="width:82%"></div>
            <div class="skel" style="width:76%"></div>
            <div class="skel" style="width:62%"></div>
          </div>
        </div>

        <div class="dim-mask"></div>

        <div class="mode-toggle">
          <span class="mode-btn active">Kéo khung (Box)</span>
          <span class="mode-btn">Khoanh tròn (Circle)</span>
        </div>

        <div class="crop-box">
          <div class="crop-pill">332 × 312 px · Sẵn sàng tìm</div>
          <span class="corner c-tl"></span><span class="corner c-tr"></span>
          <span class="corner c-bl"></span><span class="corner c-br"></span>
          <!-- Crisp retro rangefinder camera vector illustration -->
          <svg width="240" height="190" viewBox="0 0 240 190" fill="none">
            <rect x="26" y="48" width="188" height="114" rx="18" fill="#1e1e1e" stroke="#666" stroke-width="2.5"/>
            <rect x="26" y="48" width="188" height="32" rx="14" fill="#d9d6cf"/>
            <rect x="44" y="34" width="38" height="16" rx="5" fill="#b8b4ac"/>
            <rect x="160" y="36" width="26" height="14" rx="4" fill="#9e9a92"/>
            <circle cx="176" cy="64" r="7" fill="#1a1a1a"/>
            <rect x="46" y="57" width="34" height="14" rx="4" fill="#2b2b2b"/>
            <circle cx="122" cy="108" r="46" fill="#121212" stroke="#b5b0a6" stroke-width="5"/>
            <circle cx="122" cy="108" r="34" fill="#1c1c1c" stroke="#555" stroke-width="2.5"/>
            <circle cx="122" cy="108" r="21" fill="#0d0d0d" stroke="#888" stroke-width="2"/>
            <circle cx="114" cy="100" r="6" fill="rgba(255,255,255,0.22)"/>
            <circle cx="131" cy="116" r="3" fill="rgba(255,255,255,0.12)"/>
            <circle cx="62" cy="96" r="5" fill="#d97706"/>
          </svg>
          <div class="hold-ring">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2"><circle cx="12" cy="12" r="4"/></svg>
          </div>
        </div>

        <div class="action-bar">
          <div class="engine-row">
            <span class="eng-btn primary">Google Lens</span>
            <span class="eng-btn">Lens Dịch</span>
            <span class="eng-btn">Bing Visual</span>
            <span class="eng-btn">Yandex</span>
            <span class="eng-btn">SauceNAO</span>
            <span class="eng-btn">TinEye</span>
          </div>
          <div class="sub-row">
            <span>Nhấn Enter để tìm ngay · ESC để thoát</span>
            <div class="sub-actions">
              <span class="mini-chip">Sao chép ảnh</span>
              <span class="mini-chip">Tải PNG</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</div>
</body></html>"""

# ---------------------------------------------------------------------------
# 2. Screenshot 2: Live On-Screen Translate & AR Overlay
# ---------------------------------------------------------------------------
SCREENSHOT_2 = f"""<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><style>
{COMMON_CSS}
.wrap {{
  position: relative;
  z-index: 1;
  height: 100%;
  padding: 36px 52px 42px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}}
.top-header {{
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}}
.title-col {{ display: flex; flex-direction: column; gap: 10px; }}
.title-col h1 {{
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #ffffff;
}}
.title-col p {{
  font-size: 15.5px;
  color: #b0b0b0;
}}
.shortcut-pill {{
  padding: 10px 16px;
  border-radius: 12px;
  background: #141414;
  border: 1px solid rgba(255,255,255,0.14);
  font-size: 13.5px;
  font-weight: 600;
  color: #f0f0f0;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}}
.kbd {{
  padding: 3px 8px;
  border-radius: 6px;
  background: #f0f0f0;
  color: #111111;
  font-size: 12px;
  font-weight: 700;
}}
.browser-win {{ flex: 1; }}
.page-body {{
  position: relative;
  flex: 1;
  background: #101010;
  padding: 28px 34px;
  display: grid;
  grid-template-columns: 1fr 332px;
  gap: 28px;
}}
.article {{
  display: flex;
  flex-direction: column;
  gap: 18px;
}}
.src-block {{
  background: #171717;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 14px;
  padding: 18px 20px;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
}}
.orig-text {{
  font-size: 13.5px;
  color: #777777;
  letter-spacing: 0.01em;
}}
.ar-overlay {{
  background: #f2f2f2;
  color: #111111;
  border-radius: 10px;
  padding: 11px 14px;
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.45;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.45);
}}
.ar-tag {{
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 3px 8px;
  border-radius: 6px;
  background: #141414;
  color: #f5f5f5;
  flex-shrink: 0;
}}
.spec-grid {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}}
.spec-card {{
  background: #171717;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}}
.ar-mini {{
  background: #242424;
  border: 1px solid rgba(255,255,255,0.16);
  color: #f5f5f5;
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 13.5px;
  font-weight: 600;
}}
.drawer {{
  background: #141414;
  border: 1px solid rgba(255,255,255,0.16);
  border-radius: 14px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 18px 40px rgba(0,0,0,0.65);
}}
.drawer-head {{
  display: flex;
  align-items: center;
  justify-content: space-between;
}}
.drawer-head strong {{ font-size: 15px; font-weight: 700; color: #ffffff; }}
.status-dot {{
  padding: 3px 9px;
  border-radius: 999px;
  background: #242424;
  border: 1px solid rgba(255,255,255,0.14);
  font-size: 11px;
  font-weight: 600;
  color: #e5e5e5;
}}
.lang-row {{
  display: grid;
  grid-template-columns: 1fr 24px 1fr;
  align-items: center;
  gap: 6px;
}}
.lang-box {{
  height: 34px;
  border-radius: 9px;
  background: #1e1e1e;
  border: 1px solid rgba(255,255,255,0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12.5px;
  font-weight: 600;
  color: #f0f0f0;
}}
.search-input {{
  height: 34px;
  border-radius: 9px;
  background: #0d0d0d;
  border: 1px solid rgba(255,255,255,0.12);
  padding: 0 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #8f8f8f;
}}
.drawer-list {{
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}}
.tr-item {{
  background: #1b1b1b;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}}
.tr-item .src {{ font-size: 11.5px; color: #8c8c8c; }}
.tr-item .dst {{ font-size: 13px; font-weight: 600; color: #f5f5f5; }}
.drawer-foot {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}}
.d-btn {{
  height: 34px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12.5px;
  font-weight: 700;
}}
.d-btn.primary {{ background: #f2f2f2; color: #111111; }}
.d-btn.ghost {{ background: #1f1f1f; color: #e5e5e5; border: 1px solid rgba(255,255,255,0.12); }}
</style></head>
<body>
<div class="grid-bg">
  <div class="wrap">
    <div class="top-header">
      <div class="title-col">
        <div><span class="eyebrow"><span class="eyebrow-dot"></span>Live Screen Translate</span></div>
        <h1>Dịch trực tiếp nội dung trên màn hình</h1>
        <p>Tự động phát hiện ngôn ngữ, phủ bản dịch AR sạch ngay trên đoạn văn hoặc cắt khung ảnh để dịch tức thì.</p>
      </div>
      <div class="shortcut-pill">
        <span>Mở nhanh dịch màn hình</span>
        <span class="kbd">Alt + Shift + T</span>
      </div>
    </div>

    <div class="browser-win">
      <div class="browser-bar">
        <div class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
        <div class="url-bar"><span>photo-expo.example/2026/specs/x-pro-compact</span></div>
        <div class="ext-chip"><img src="{ICON_DATA_URI}" alt="" /></div>
      </div>
      <div class="page-body">
        <div class="article">
          <div class="src-block">
            <div class="orig-text">Tokyo Camera Expo 2026 — Next-Gen Rangefinder Debut</div>
            <div class="ar-overlay">
              <span>Triển lãm Máy ảnh Tokyo 2026 — Ra mắt dòng Rangefinder thế hệ mới</span>
              <span class="ar-tag">VI · AR</span>
            </div>
          </div>

          <div class="src-block">
            <div class="orig-text">Equipped with a newly developed 61MP full-frame sensor delivering exceptional clarity in low-light scenes.</div>
            <div class="ar-overlay">
              <span>Trang bị cảm biến Full-frame 61MP mới phát triển, cho độ sắc nét vượt trội ngay cả trong điều kiện thiếu sáng.</span>
              <span class="ar-tag">VI · AR</span>
            </div>
          </div>

          <div class="spec-grid">
            <div class="spec-card">
              <div class="orig-text">Battery life: approx. 18 hours</div>
              <div class="ar-mini">Thời lượng pin: khoảng 18 giờ</div>
            </div>
            <div class="spec-card">
              <div class="orig-text">Weather-sealed magnesium alloy body</div>
              <div class="ar-mini">Thân hợp kim Magie kháng bụi & nước</div>
            </div>
            <div class="spec-card">
              <div class="orig-text">Release date: Early December 2026</div>
              <div class="ar-mini">Dự kiến mở bán: Đầu tháng 12/2026</div>
            </div>
            <div class="spec-card">
              <div class="orig-text">Languages: English / Vietnamese / French</div>
              <div class="ar-mini">Ngôn ngữ hỗ trợ: Anh / Việt / Pháp</div>
            </div>
          </div>
        </div>

        <div class="drawer">
          <div class="drawer-head">
            <strong>LensHold · Dịch trực tiếp</strong>
            <span class="status-dot">Đã dịch 6 khối</span>
          </div>
          <div class="lang-row">
            <div class="lang-box">Tự động (EN)</div>
            <div style="text-align:center;color:#999;font-weight:700">→</div>
            <div class="lang-box">Tiếng Việt</div>
          </div>
          <div class="search-input">
            <span>Tìm nhanh trong bản dịch...</span>
            <span>6/6</span>
          </div>
          <div class="drawer-list">
            <div class="tr-item">
              <span class="src">Tokyo Camera Expo 2026</span>
              <span class="dst">Triển lãm Máy ảnh Tokyo 2026</span>
            </div>
            <div class="tr-item">
              <span class="src">61MP full-frame sensor</span>
              <span class="dst">Cảm biến Full-frame 61MP</span>
            </div>
            <div class="tr-item">
              <span class="src">Weather-sealed magnesium alloy</span>
              <span class="dst">Hợp kim Magie kháng bụi & nước</span>
            </div>
          </div>
          <div class="drawer-foot">
            <span class="d-btn primary">Đang phủ AR</span>
            <span class="d-btn ghost">Hiện bản gốc</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</body></html>"""

# ---------------------------------------------------------------------------
# 3. Screenshot 3: Video Auto-Pause Frame Stepper + Side Window Results
# ---------------------------------------------------------------------------
SCREENSHOT_3 = f"""<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><style>
{COMMON_CSS}
.wrap {{
  position: relative;
  z-index: 1;
  height: 100%;
  padding: 36px 52px 42px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}}
.top-header {{
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}}
.top-header h1 {{
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #ffffff;
  margin-top: 8px;
}}
.top-header p {{ font-size: 15.5px; color: #b0b0b0; margin-top: 6px; }}
.stage-grid {{
  flex: 1;
  display: grid;
  grid-template-columns: 1.52fr 1fr;
  gap: 22px;
}}
.video-canvas {{
  position: relative;
  flex: 1;
  background: radial-gradient(circle at 50% 35%, #2a2621 0%, #11100e 85%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}}
.video-dim {{
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.48);
}}
.paused-badge {{
  position: absolute;
  top: 18px;
  left: 18px;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 999px;
  background: #141414;
  border: 1px solid rgba(255,255,255,0.18);
  font-size: 12px;
  font-weight: 700;
  color: #f5f5f5;
}}
.video-crop {{
  position: relative;
  z-index: 5;
  width: 286px;
  height: 224px;
  border-radius: 14px;
  background: radial-gradient(circle at 50% 45%, #342f29 0%, #191715 85%);
  box-shadow: 0 0 0 2px #ffffff, 0 18px 46px rgba(0,0,0,0.78);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 54px;
}}
.stepper-bar {{
  position: absolute;
  bottom: 62px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 6;
  background: #141414;
  border: 1px solid rgba(255,255,255,0.18);
  border-radius: 12px;
  padding: 7px 10px;
  display: flex;
  align-items: center;
  gap: 7px;
  box-shadow: 0 16px 36px rgba(0,0,0,0.85);
}}
.step-btn {{
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  background: #222222;
  border: 1px solid rgba(255,255,255,0.10);
  color: #f0f0f0;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}}
.step-btn.primary {{
  background: #f2f2f2;
  color: #111111;
  border-color: transparent;
}}
.timeline-bar {{
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 46px;
  background: linear-gradient(180deg, transparent, rgba(0,0,0,0.9));
  padding: 0 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 4;
}}
.track {{
  flex: 1;
  height: 5px;
  border-radius: 999px;
  background: #333333;
  overflow: hidden;
}}
.track-fill {{
  width: 38%;
  height: 100%;
  background: #f0f0f0;
}}
.time-txt {{
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: #d4d4d4;
  font-weight: 600;
}}
.side-body {{
  flex: 1;
  background: #101010;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}}
.query-strip {{
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 12px;
  background: #181818;
  border: 1px solid rgba(255,255,255,0.10);
}}
.thumb-box {{
  width: 62px;
  height: 52px;
  border-radius: 9px;
  background: #272420;
  border: 1px solid rgba(255,255,255,0.14);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}}
.res-card {{
  background: #171717;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 12px;
  padding: 13px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}}
.res-meta {{ display: flex; flex-direction: column; gap: 4px; }}
.res-meta strong {{ font-size: 13.5px; color: #f5f5f5; }}
.res-meta span {{ font-size: 11.5px; color: #969696; }}
.match-tag {{
  padding: 4px 9px;
  border-radius: 7px;
  background: #242424;
  border: 1px solid rgba(255,255,255,0.12);
  font-size: 11.5px;
  font-weight: 700;
  color: #f0f0f0;
  white-space: nowrap;
}}
</style></head>
<body>
<div class="grid-bg">
  <div class="wrap">
    <div class="top-header">
      <div>
        <span class="eyebrow"><span class="eyebrow-dot"></span>Video Frame Capture + Side Window</span>
        <h1>Tự dừng video, tua từng khung hình & xem kết quả song song</h1>
        <p>Đè chuột trực tiếp trên video YouTube/HTML5 để dừng đúng khoảnh khắc, tinh chỉnh ±0.25s và mở kết quả ở Cửa sổ bên.</p>
      </div>
    </div>

    <div class="stage-grid">
      <div class="browser-win">
        <div class="browser-bar">
          <div class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
          <div class="url-bar"><span>youtube.com/watch?v=desk-setup-tour-2026</span></div>
        </div>
        <div class="video-canvas">
          <div class="video-dim"></div>
          <div class="paused-badge">⏸ Đã tự tạm dừng video · 04:18.25</div>

          <div class="video-crop">
            <!-- Minimalist studio headphones vector -->
            <svg width="180" height="164" viewBox="0 0 180 164" fill="none">
              <path d="M36 96V82C36 52.1766 60.1766 28 90 28C119.823 28 144 52.1766 144 82V96" stroke="#d8d4cc" stroke-width="10" stroke-linecap="round"/>
              <path d="M46 82C46 57.6995 65.6995 38 90 38C114.301 38 134 57.6995 134 82" stroke="#6a655e" stroke-width="3" stroke-linecap="round"/>
              <rect x="22" y="84" width="28" height="54" rx="14" fill="#232323" stroke="#b8b3aa" stroke-width="3"/>
              <rect x="130" y="84" width="28" height="54" rx="14" fill="#232323" stroke="#b8b3aa" stroke-width="3"/>
              <rect x="44" y="90" width="10" height="42" rx="5" fill="#151515"/>
              <rect x="126" y="90" width="10" height="42" rx="5" fill="#151515"/>
            </svg>
          </div>

          <div class="stepper-bar">
            <span class="step-btn">-2s</span>
            <span class="step-btn">-0.25s</span>
            <span class="step-btn">+0.25s</span>
            <span class="step-btn">+2s</span>
            <span class="step-btn primary">Chụp lại & Tìm</span>
          </div>

          <div class="timeline-bar">
            <span class="time-txt">04:18</span>
            <div class="track"><div class="track-fill"></div></div>
            <span class="time-txt">12:40</span>
          </div>
        </div>
      </div>

      <div class="browser-win">
        <div class="browser-bar">
          <div class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
          <div class="url-bar"><span>Cửa sổ bên · Google Lens</span></div>
        </div>
        <div class="side-body">
          <div class="query-strip">
            <div class="thumb-box">
              <svg width="36" height="32" viewBox="0 0 180 164" fill="none">
                <path d="M36 96V82C36 52.2 60.2 28 90 28C119.8 28 144 52.2 144 82V96" stroke="#e5e5e5" stroke-width="14" stroke-linecap="round"/>
                <rect x="22" y="84" width="28" height="54" rx="14" fill="#555"/>
                <rect x="130" y="84" width="28" height="54" rx="14" fill="#555"/>
              </svg>
            </div>
            <div class="res-meta">
              <strong>Kết quả khớp trực quan</strong>
              <span>Không rời khỏi video đang phát</span>
            </div>
          </div>

          <div class="res-card">
            <div class="res-meta">
              <strong>Studio Reference Over-Ear Mk II</strong>
              <span>audio-gear.example · Nhôm nguyên khối</span>
            </div>
            <span class="match-tag">98% khớp</span>
          </div>

          <div class="res-card">
            <div class="res-meta">
              <strong>Đánh giá tai nghe Monitor 2026</strong>
              <span>soundcheck.example · So sánh chi tiết</span>
            </div>
            <span class="match-tag">Bài review</span>
          </div>

          <div class="res-card">
            <div class="res-meta">
              <strong>Phụ kiện đệm tai Memory Foam</strong>
              <span>parts-store.example · Tương thích</span>
            </div>
            <span class="match-tag">Sản phẩm</span>
          </div>

          <div style="margin-top:auto;padding:12px 14px;border-radius:10px;background:#161616;border:1px solid rgba(255,255,255,0.08);font-size:12px;color:#a0a0a0;display:flex;align-items:center;justify-content:space-between;">
            <span>Đổi nhanh sang Bing / Yandex</span>
            <span style="color:#f0f0f0;font-weight:700">1 chạm →</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</body></html>"""

# ---------------------------------------------------------------------------
# 4. Screenshot 4: Authentic Neutral Dark Popup + Feature Highlights
# ---------------------------------------------------------------------------
SCREENSHOT_4 = f"""<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><style>
{COMMON_CSS}
.wrap {{
  position: relative;
  z-index: 1;
  height: 100%;
  padding: 40px 58px;
  display: grid;
  grid-template-columns: 1fr 420px;
  gap: 48px;
  align-items: center;
}}
.left {{
  display: flex;
  flex-direction: column;
  gap: 20px;
}}
.left h1 {{
  font-size: 38px;
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #ffffff;
}}
.left p.lead {{
  font-size: 16px;
  line-height: 1.6;
  color: #b0b0b0;
  max-width: 580px;
}}
.feat-grid {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 6px;
}}
.feat-card {{
  background: #121212;
  border: 1px solid rgba(255,255,255,0.10);
  border-radius: 14px;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}}
.feat-card strong {{ font-size: 14.5px; font-weight: 700; color: #f5f5f5; }}
.feat-card span {{ font-size: 13px; line-height: 1.5; color: #a3a3a3; }}

/* Authentic LensHold Popup (Neutral Dark Mode — zero blue) */
.popup-shell {{
  width: 388px;
  background: #000000;
  border: 1px solid rgba(255,255,255,0.18);
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 30px 72px rgba(0,0,0,0.92), 0 0 0 1px rgba(255,255,255,0.05) inset;
  display: flex;
  flex-direction: column;
  gap: 12px;
}}
.p-header {{ display: flex; align-items: center; justify-content: space-between; }}
.p-brand {{ display: flex; align-items: center; gap: 10px; }}
.p-brand img {{ width: 34px; height: 34px; border-radius: 9px; }}
.p-brand h2 {{ font-size: 15.5px; font-weight: 700; color: #f5f5f5; }}
.p-brand p {{ font-size: 11.5px; color: #9a9a9a; }}
.p-switch {{
  width: 40px; height: 22px; border-radius: 999px; background: #f0f0f0;
  position: relative; flex-shrink: 0;
}}
.p-switch::after {{
  content: ""; position: absolute; width: 16px; height: 16px; border-radius: 50%;
  background: #111111; top: 3px; right: 3px;
}}
.p-switch.sm {{ width: 36px; height: 20px; }}
.p-switch.sm::after {{ width: 14px; height: 14px; }}
.p-actions {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }}
.p-btn {{
  border-radius: 12px; padding: 10px 11px; display: flex; align-items: center; gap: 9px;
}}
.p-btn.primary {{ background: #f0f0f0; color: #111111; }}
.p-btn.secondary {{ background: #1c1c1c; color: #f0f0f0; border: 1px solid rgba(255,255,255,0.16); }}
.p-btn strong {{ display: block; font-size: 12.5px; font-weight: 700; }}
.p-btn span {{ display: block; font-size: 10.5px; opacity: 0.78; }}
.p-card {{
  background: #121212; border: 1px solid rgba(255,255,255,0.10);
  border-radius: 14px; padding: 12px 13px; display: flex; flex-direction: column; gap: 10px;
}}
.p-sec {{
  font-size: 10.5px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.06em; color: #9a9a9a;
}}
.p-field {{ display: flex; align-items: center; justify-content: space-between; gap: 10px; }}
.p-field label {{ font-size: 12.5px; color: #d4d4d4; font-weight: 500; }}
.p-select {{
  width: 184px; height: 30px; padding: 0 10px; border-radius: 8px;
  background: #1c1c1c; border: 1px solid rgba(255,255,255,0.16);
  color: #f5f5f5; font-size: 12px; display: flex; align-items: center; justify-content: space-between;
}}
.p-pill {{
  font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px;
  background: #242424; color: #f0f0f0; font-variant-numeric: tabular-nums;
}}
.p-range {{
  height: 5px; border-radius: 999px; background: #2c2c2c; position: relative;
}}
.p-range-fill {{ width: 34%; height: 100%; border-radius: 999px; background: #f0f0f0; }}
.p-range-thumb {{
  position: absolute; top: 50%; left: 34%; transform: translate(-50%,-50%);
  width: 14px; height: 14px; border-radius: 50%; background: #ffffff; border: 2px solid #111111;
}}
.p-trow {{ display: flex; align-items: center; justify-content: space-between; gap: 10px; }}
.p-trow strong {{ display: block; font-size: 12.5px; color: #f5f5f5; font-weight: 500; }}
.p-trow span {{ display: block; font-size: 11px; color: #9a9a9a; }}
.p-foot {{ font-size: 11px; color: #9a9a9a; padding: 0 2px; line-height: 1.45; }}
</style></head>
<body>
<div class="grid-bg">
  <div class="wrap">
    <div class="left">
      <div><span class="eyebrow"><span class="eyebrow-dot"></span>Tùy chỉnh gọn nhẹ · Riêng tư 100%</span></div>
      <h1>Cấu hình thao tác<br/>đúng thói quen của bạn</h1>
      <p class="lead">Tùy chỉnh nút kích hoạt, độ nhạy thời gian đè chuột, công cụ tìm ảnh mặc định, ngôn ngữ dịch và kiểu mở cửa sổ kết quả ngay trong popup Dark/Light thích ứng.</p>
      <div class="feat-grid">
        <div class="feat-card">
          <strong>3 chế độ kích hoạt</strong>
          <span>Đè chuột trái, Alt + chuột trái hoặc đè chuột phải với ngưỡng 250–950 ms.</span>
        </div>
        <div class="feat-card">
          <strong>Phím tắt & Thanh Home nổi</strong>
          <span>Hỗ trợ Alt+Shift+S, Alt+Shift+T và thanh Gesture Bar dưới mép trang.</span>
        </div>
        <div class="feat-card">
          <strong>6 công cụ tìm ảnh</strong>
          <span>Chuyển nhanh giữa Google Lens, Lens Dịch, Bing, Yandex, SauceNAO và TinEye.</span>
        </div>
        <div class="feat-card">
          <strong>Không theo dõi người dùng</strong>
          <span>Cài đặt lưu cục bộ, chỉ gửi ảnh cắt khi chính bạn xác nhận tìm kiếm.</span>
        </div>
      </div>
    </div>

    <div class="popup-shell">
      <div class="p-header">
        <div class="p-brand">
          <img src="{ICON_DATA_URI}" alt="LensHold" />
          <div>
            <h2>LensHold</h2>
            <p>Đè chuột tìm ảnh, video & dịch màn hình</p>
          </div>
        </div>
        <div class="p-switch"></div>
      </div>

      <div class="p-actions">
        <div class="p-btn primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V6a2 2 0 0 1 2-2h3"/><path d="M15 4h3a2 2 0 0 1 2 2v3"/><path d="M20 15v3a2 2 0 0 1-2 2h-3"/><path d="M9 20H6a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="3"/></svg>
          <div><strong>Cắt vùng & Tìm</strong><span>Alt+Shift+S</span></div>
        </div>
        <div class="p-btn secondary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>
          <div><strong>Dịch màn hình</strong><span>Alt+Shift+T</span></div>
        </div>
      </div>

      <div class="p-card">
        <div class="p-sec">Thao tác đè chuột (Long-Press)</div>
        <div class="p-field"><label>Nút kích hoạt</label><div class="p-select"><span>Đè chuột trái</span><span>▾</span></div></div>
        <div class="p-field"><label>Phạm vi đè chuột</label><div class="p-select"><span>Trên ảnh, video, canvas</span><span>▾</span></div></div>
        <div style="display:flex;flex-direction:column;gap:7px">
          <div class="p-field"><label>Thời gian đè giữ</label><span class="p-pill">450 ms</span></div>
          <div class="p-range"><div class="p-range-fill"></div><div class="p-range-thumb"></div></div>
        </div>
        <div class="p-trow">
          <div><strong>Tự tạm dừng video khi đè</strong><span>Giữ nguyên khung hình chính xác để cắt</span></div>
          <div class="p-switch sm"></div>
        </div>
      </div>

      <div class="p-card">
        <div class="p-sec">Tìm kiếm & Dịch</div>
        <div class="p-field"><label>Công cụ tìm ảnh</label><div class="p-select"><span>Google Lens</span><span>▾</span></div></div>
        <div class="p-field"><label>Ngôn ngữ dịch đích</label><div class="p-select"><span>Tiếng Việt</span><span>▾</span></div></div>
        <div class="p-field"><label>Hiển thị kết quả</label><div class="p-select"><span>Cửa sổ bên (như Lens)</span><span>▾</span></div></div>
        <div class="p-trow">
          <div><strong>Thanh Home nổi dưới trang</strong><span>Đè hoặc bấm nhanh như điện thoại</span></div>
          <div class="p-switch sm"></div>
        </div>
      </div>

      <div class="p-foot">Mẹo: Kéo 4 góc để cắt, hoặc chuyển sang <b style="color:#e5e5e5">Khoanh tròn</b> để vẽ tự do.</div>
    </div>
  </div>
</div>
</body></html>"""

# ---------------------------------------------------------------------------
# 5. Small Promo Tile (440x280, 24-bit RGB)
# ---------------------------------------------------------------------------
PROMO_SMALL = f"""<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><style>
{COMMON_CSS}
.promo {{
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  padding: 26px 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}
.top {{
  display: flex;
  align-items: center;
  gap: 12px;
}}
.top img {{
  width: 44px;
  height: 44px;
  border-radius: 12px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.65);
}}
.top .name {{
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #ffffff;
}}
.headline {{
  font-size: 26px;
  line-height: 1.22;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #f5f5f5;
}}
.chips {{
  display: flex;
  align-items: center;
  gap: 8px;
}}
.chip {{
  padding: 6px 10px;
  border-radius: 8px;
  background: #171717;
  border: 1px solid rgba(255,255,255,0.15);
  font-size: 11.5px;
  font-weight: 700;
  color: #e8e8e8;
}}
.chip.hi {{
  background: #f2f2f2;
  color: #111111;
  border-color: transparent;
}}
</style></head>
<body>
<div class="grid-bg">
  <div class="promo">
    <div class="top">
      <img src="{ICON_DATA_URI}" alt="LensHold" />
      <span class="name">LensHold</span>
    </div>
    <div class="headline">Đè chuột tìm ảnh,<br/>video & dịch nhanh</div>
    <div class="chips">
      <span class="chip hi">6 Engines</span>
      <span class="chip">Khoanh tròn</span>
      <span class="chip">Dịch AR</span>
    </div>
  </div>
</div>
</body></html>"""

# ---------------------------------------------------------------------------
# 6. Marquee Promo Tile (1400x560, 24-bit RGB)
# ---------------------------------------------------------------------------
PROMO_MARQUEE = f"""<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><style>
{COMMON_CSS}
.wrap {{
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  padding: 48px 68px;
  display: grid;
  grid-template-columns: 580px 1fr;
  gap: 48px;
  align-items: center;
}}
.left {{
  display: flex;
  flex-direction: column;
  gap: 20px;
}}
.brand {{
  display: flex;
  align-items: center;
  gap: 14px;
}}
.brand img {{
  width: 50px;
  height: 50px;
  border-radius: 13px;
}}
.brand span {{
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #ffffff;
}}
.left h1 {{
  font-size: 46px;
  line-height: 1.12;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #ffffff;
}}
.left p {{
  font-size: 17.5px;
  line-height: 1.55;
  color: #b5b5b5;
}}
.row-badges {{
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 6px;
}}
.m-badge {{
  padding: 9px 14px;
  border-radius: 10px;
  background: #161616;
  border: 1px solid rgba(255,255,255,0.14);
  font-size: 13.5px;
  font-weight: 700;
  color: #f0f0f0;
}}
.m-badge.hi {{
  background: #f2f2f2;
  color: #111111;
  border-color: transparent;
}}
.showcase {{
  position: relative;
  height: 444px;
}}
.mock-main {{
  position: absolute;
  top: 0;
  left: 0;
  width: 500px;
  height: 368px;
  background: #111111;
  border: 1px solid rgba(255,255,255,0.16);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 28px 64px rgba(0,0,0,0.85);
  display: flex;
  flex-direction: column;
}}
.mock-stage {{
  flex: 1;
  position: relative;
  background: radial-gradient(circle at 46% 48%, #282521 0%, #100f0d 82%);
  display: flex;
  align-items: center;
  justify-content: center;
}}
.mock-crop {{
  width: 240px;
  height: 186px;
  border-radius: 14px;
  box-shadow: 0 0 0 2px #ffffff, 0 14px 36px rgba(0,0,0,0.75);
  background: radial-gradient(circle at 50% 45%, #34302b 0%, #1a1816 85%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 36px;
}}
.mock-pills {{
  position: absolute;
  bottom: 18px;
  left: 20px;
  background: #141414;
  border: 1px solid rgba(255,255,255,0.18);
  border-radius: 11px;
  padding: 6px;
  display: flex;
  gap: 6px;
  box-shadow: 0 14px 30px rgba(0,0,0,0.85);
}}
.mp {{
  padding: 6px 11px;
  border-radius: 7px;
  background: #202020;
  color: #e8e8e8;
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
}}
.mp.hi {{ background: #f2f2f2; color: #111111; }}
.mock-side {{
  position: absolute;
  bottom: 0;
  right: 0;
  width: 288px;
  background: #141414;
  border: 1px solid rgba(255,255,255,0.18);
  border-radius: 15px;
  padding: 16px;
  box-shadow: 0 28px 60px rgba(0,0,0,0.92);
  display: flex;
  flex-direction: column;
  gap: 10px;
}}
.ms-head {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  font-weight: 700;
  color: #ffffff;
}}
.ms-row {{
  background: #1d1d1d;
  border: 1px solid rgba(255,255,255,0.09);
  border-radius: 9px;
  padding: 9px 11px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}}
.ms-row strong {{ font-size: 12.5px; color: #f5f5f5; }}
.ms-row span {{ font-size: 11px; color: #9a9a9a; }}
</style></head>
<body>
<div class="grid-bg">
  <div class="wrap">
    <div class="left">
      <div class="brand">
        <img src="{ICON_DATA_URI}" alt="LensHold" />
        <span>LensHold</span>
      </div>
      <h1>Đè chuột tìm ảnh, video & dịch màn hình</h1>
      <p>Kéo khung cắt hoặc khoanh tròn tự do trên mọi trang web Chrome — gửi thẳng tới Google Lens và 5 công cụ tìm ảnh khác.</p>
      <div class="row-badges">
        <span class="m-badge hi">Google Lens + 5 Engines</span>
        <span class="m-badge">Tua khung Video</span>
        <span class="m-badge">Dịch AR trực tiếp</span>
      </div>
    </div>

    <div class="showcase">
      <div class="mock-main">
        <div class="browser-bar">
          <div class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
          <div class="url-bar"><span>design-gallery.example/featured</span></div>
        </div>
        <div class="mock-stage">
          <div class="mock-crop">
            <svg width="150" height="122" viewBox="0 0 240 190" fill="none">
              <rect x="26" y="48" width="188" height="114" rx="18" fill="#1e1e1e" stroke="#666" stroke-width="3"/>
              <rect x="26" y="48" width="188" height="32" rx="14" fill="#d9d6cf"/>
              <rect x="44" y="34" width="38" height="16" rx="5" fill="#b8b4ac"/>
              <circle cx="122" cy="108" r="44" fill="#121212" stroke="#b5b0a6" stroke-width="5"/>
              <circle cx="122" cy="108" r="24" fill="#0d0d0d" stroke="#888" stroke-width="2.5"/>
              <circle cx="62" cy="96" r="5" fill="#d97706"/>
            </svg>
          </div>
          <div class="mock-pills">
            <span class="mp hi">Google Lens</span>
            <span class="mp">Lens Dịch</span>
            <span class="mp">Bing</span>
            <span class="mp">Yandex</span>
          </div>
        </div>
      </div>

      <div class="mock-side">
        <div class="ms-head">
          <span>Cửa sổ bên · Dịch & Tìm</span>
          <span style="padding:2px 7px;border-radius:6px;background:#262626;font-size:10.5px;color:#e0e0e0">Tức thì</span>
        </div>
        <div class="ms-row">
          <strong>Rangefinder Classic M-Series</strong>
          <span>Google Lens · 99% khớp hình ảnh</span>
        </div>
        <div class="ms-row">
          <strong>Bản dịch AR · Tiếng Việt</strong>
          <span>Cảm biến 61MP · Kháng bụi nước</span>
        </div>
        <div class="ms-row">
          <strong>Video Frame · -0.25s / +0.25s</strong>
          <span>Tự dừng video để cắt chuẩn từng frame</span>
        </div>
      </div>
    </div>
  </div>
</div>
</body></html>"""

SCENES = [
    ("screenshot-1-circle-search.png", 1280, 800, SCREENSHOT_1),
    ("screenshot-2-screen-translate.png", 1280, 800, SCREENSHOT_2),
    ("screenshot-3-video-frame.png", 1280, 800, SCREENSHOT_3),
    ("screenshot-4-popup-settings.png", 1280, 800, SCREENSHOT_4),
    ("promo-small-440x280.png", 440, 280, PROMO_SMALL),
    ("promo-marquee-1400x560.png", 1400, 560, PROMO_MARQUEE),
]

def build_store_icon():
    src = Image.open(ICON_PATH).convert("RGBA")
    inner = src.resize((96, 96), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    canvas.paste(inner, (16, 16), inner)
    out = OUT_DIR / "store-icon-128.png"
    canvas.save(out, "PNG", optimize=True)
    print(f"OK {out.name}: {canvas.size} {canvas.mode} ({out.stat().st_size} bytes)")

def render_scene(filename, width, height, html):
    with tempfile.TemporaryDirectory() as tmpdir:
        html_path = Path(tmpdir) / "scene.html"
        raw_png = Path(tmpdir) / "raw.png"
        html_path.write_text(html, encoding="utf-8")
        cmd = [
            CHROME,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            f"--window-size={width},{height}",
            f"--screenshot={raw_png}",
            html_path.as_uri(),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        if res.returncode != 0 or not raw_png.exists():
            raise RuntimeError(f"Chrome failed for {filename}: {res.stderr}")
        img = Image.open(raw_png)
        if img.size != (width, height):
            img = img.crop((0, 0, width, height))
        rgb = img.convert("RGB")  # CWS requires 24-bit RGB PNG (no alpha)
        out = OUT_DIR / filename
        rgb.save(out, "PNG", optimize=True)
        print(f"OK {out.name}: {rgb.size} {rgb.mode} ({out.stat().st_size} bytes)")

def main():
    build_store_icon()
    for filename, w, h, html in SCENES:
        render_scene(filename, w, h, html)

    # Strict validation against Chrome Web Store asset rules
    expected = {
        "store-icon-128.png": ((128, 128), "RGBA"),
        "screenshot-1-circle-search.png": ((1280, 800), "RGB"),
        "screenshot-2-screen-translate.png": ((1280, 800), "RGB"),
        "screenshot-3-video-frame.png": ((1280, 800), "RGB"),
        "screenshot-4-popup-settings.png": ((1280, 800), "RGB"),
        "promo-small-440x280.png": ((440, 280), "RGB"),
        "promo-marquee-1400x560.png": ((1400, 560), "RGB"),
    }
    for name, (size, mode) in expected.items():
        p = OUT_DIR / name
        assert p.exists(), f"Missing {p}"
        im = Image.open(p)
        assert im.size == size, f"{name}: got {im.size}, expected {size}"
        assert im.mode == mode, f"{name}: got {im.mode}, expected {mode}"
    print("ALL 7 CWS ASSETS VALIDATED SUCCESSFULLY")

if __name__ == "__main__":
    main()
