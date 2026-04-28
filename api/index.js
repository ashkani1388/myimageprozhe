export const config = { runtime: "edge" };

const TARGET_BASE = (process.env.TARGET_DOMAIN || "").replace(/\/$/, "");

const STRIP_HEADERS = new Set([
  "host","connection","keep-alive","proxy-authenticate","proxy-authorization",
  "te","trailer","transfer-encoding","upgrade","forwarded",
  "x-forwarded-host","x-forwarded-proto","x-forwarded-port",
]);

const COVER_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Image Converter & Compressor — JPG to PNG, Free Online Tool</title>
  <meta name="description" content="Convert JPG to PNG, PNG to JPG, and compress images for free. No upload required — all processing happens in your browser instantly."/>
  <style>
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',system-ui,sans-serif;background:#f0fdf4;color:#111;min-height:100vh}
    header{background:linear-gradient(135deg,#16a34a,#15803d);color:#fff;padding:20px 32px;display:flex;align-items:center;gap:14px;box-shadow:0 2px 10px rgba(0,0,0,.18)}
    header h1{font-size:1.35rem;font-weight:700}
    header p{font-size:.84rem;opacity:.85;margin-top:3px}
    main{max-width:960px;margin:36px auto;padding:0 16px;display:flex;flex-direction:column;gap:24px}
    .card{background:#fff;border-radius:14px;padding:28px;box-shadow:0 1px 5px rgba(0,0,0,.07)}
    .card h2{font-size:1rem;font-weight:700;margin-bottom:18px;color:#15803d}
    .tabs{display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap}
    .tab{padding:8px 20px;border-radius:8px;border:1.5px solid #bbf7d0;background:#fff;color:#15803d;font-weight:600;font-size:.88rem;cursor:pointer;transition:all .15s}
    .tab.active,.tab:hover{background:#16a34a;color:#fff;border-color:#16a34a}
    .drop-zone{border:2px dashed #86efac;border-radius:12px;padding:52px 20px;text-align:center;cursor:pointer;transition:all .2s;background:#f0fdf4}
    .drop-zone:hover,.drop-zone.drag{background:#dcfce7;border-color:#16a34a}
    .drop-zone p{color:#64748b;font-size:.95rem;margin-top:10px}
    .drop-zone span{color:#16a34a;font-weight:700}
    #file-input{display:none}
    .options{display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-top:4px}
    .options label{font-size:.9rem;color:#374151;display:flex;align-items:center;gap:8px}
    select,input[type=range]{border:1px solid #d1d5db;border-radius:6px;padding:6px 10px;font-size:.88rem;outline:none}
    select:focus{border-color:#16a34a}
    input[type=range]{-webkit-appearance:none;height:6px;background:#bbf7d0;border-radius:4px;padding:0;width:160px}
    input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:#16a34a;cursor:pointer}
    .quality-val{font-weight:700;color:#16a34a;min-width:32px;text-align:center}
    .btn{background:#16a34a;color:#fff;border:none;border-radius:8px;padding:10px 24px;font-size:.95rem;font-weight:700;cursor:pointer;transition:background .2s}
    .btn:hover{background:#15803d}
    .btn-outline{background:#fff;color:#16a34a;border:1.5px solid #16a34a}
    .btn-outline:hover{background:#f0fdf4}
    .btn:disabled{background:#d1fae5;color:#6ee7b7;cursor:default}
    #preview-wrap{display:none;margin-top:18px}
    .preview-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:12px}
    @media(max-width:600px){.preview-grid{grid-template-columns:1fr}}
    .preview-box{border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;background:#f9fafb}
    .preview-box .label{font-size:.78rem;font-weight:600;padding:8px 12px;background:#f0fdf4;color:#15803d;border-bottom:1px solid #e5e7eb}
    .preview-box img{width:100%;max-height:220px;object-fit:contain;padding:8px}
    .preview-box .meta{font-size:.78rem;color:#6b7280;padding:6px 12px;border-top:1px solid #f3f4f6}
    #status{font-size:.85rem;padding:10px 14px;border-radius:8px;display:none;margin-bottom:12px}
    #status.ok{background:#dcfce7;color:#166534;display:block}
    #status.err{background:#fee2e2;color:#991b1b;display:block}
    .actions{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}
    .features{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}
    .fi{display:flex;gap:10px;align-items:flex-start}
    .fi .ic{width:36px;height:36px;background:#dcfce7;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#16a34a;font-size:1.1rem}
    .fi h3{font-size:.9rem;font-weight:600;margin-bottom:3px}
    .fi p{font-size:.78rem;color:#64748b}
    footer{text-align:center;font-size:.78rem;color:#94a3b8;padding:30px 16px}
    .badge{display:inline-block;background:#dcfce7;color:#166534;border-radius:20px;padding:3px 10px;font-size:.75rem;font-weight:600;margin-left:8px}
  </style>
</head>
<body>

<header>
  <svg width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
    <rect x="3" y="3" width="18" height="18" rx="3" ry="3"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
  <div>
    <h1>Image Converter &amp; Compressor <span class="badge">FREE</span></h1>
    <p>JPG ↔ PNG conversion · Lossless &amp; lossy compression · 100% browser-based</p>
  </div>
</header>

<main>

  <div class="card">
    <h2>1 · Choose Operation</h2>
    <div class="tabs">
      <button class="tab active" onclick="setMode('jpg2png',this)">JPG → PNG</button>
      <button class="tab" onclick="setMode('png2jpg',this)">PNG → JPG</button>
      <button class="tab" onclick="setMode('compress',this)">Compress Image</button>
      <button class="tab" onclick="setMode('webp',this)">Convert to WebP</button>
    </div>

    <div class="drop-zone" id="drop-zone" onclick="document.getElementById('file-input').click()">
      <svg width="52" height="52" fill="none" stroke="#86efac" stroke-width="1.5" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 12V4m0 0L8 8m4-4l4 4"/>
      </svg>
      <p>Drag &amp; drop your image here, or <span>click to browse</span></p>
      <p style="font-size:.8rem;color:#94a3b8;margin-top:6px">Supports JPG, PNG, WebP, GIF, BMP · Max 20 MB</p>
    </div>
    <input type="file" id="file-input" accept="image/*"/>
  </div>

  <div class="card">
    <h2>2 · Options</h2>
    <div class="options">
      <label>
        Quality:
        <input type="range" id="quality" min="10" max="100" value="85"
          oninput="document.getElementById('qval').textContent=this.value+'%'"/>
        <span class="quality-val" id="qval">85%</span>
      </label>
      <label>
        Resize:
        <select id="resize">
          <option value="original">Original size</option>
          <option value="75">75% of original</option>
          <option value="50">50% of original</option>
          <option value="25">25% of original</option>
          <option value="1920">Max 1920px wide</option>
          <option value="1280">Max 1280px wide</option>
          <option value="800">Max 800px wide</option>
        </select>
      </label>
      <label style="display:flex;align-items:center;gap:6px">
        <input type="checkbox" id="strip-meta" checked/>
        Strip EXIF metadata
      </label>
    </div>
  </div>

  <div class="card">
    <h2>3 · Preview &amp; Download</h2>
    <div id="status"></div>
    <button class="btn" id="convert-btn" onclick="doConvert()" disabled>Convert / Compress</button>

    <div id="preview-wrap">
      <div class="preview-grid">
        <div class="preview-box">
          <div class="label">Original</div>
          <img id="orig-img" src="" alt="Original"/>
          <div class="meta" id="orig-meta"></div>
        </div>
        <div class="preview-box">
          <div class="label">Result</div>
          <img id="result-img" src="" alt="Result"/>
          <div class="meta" id="result-meta"></div>
        </div>
      </div>
      <div class="actions">
        <button class="btn" onclick="downloadResult()">⬇ Download Result</button>
        <button class="btn btn-outline" onclick="clearAll()">Clear</button>
      </div>
    </div>
  </div>

  <div class="card">
    <h2>Why use this tool?</h2>
    <div class="features">
      <div class="fi">
        <div class="ic">🔒</div>
        <div><h3>100% Private</h3><p>Images never leave your browser. Zero server uploads, zero data storage.</p></div>
      </div>
      <div class="fi">
        <div class="ic">⚡</div>
        <div><h3>Instant Processing</h3><p>Canvas API converts images in milliseconds, no waiting for server response.</p></div>
      </div>
      <div class="fi">
        <div class="ic">🖼</div>
        <div><h3>Multiple Formats</h3><p>JPG, PNG, WebP — convert between any combination with a single click.</p></div>
      </div>
      <div class="fi">
        <div class="ic">📦</div>
        <div><h3>Smart Compression</h3><p>Reduce file size by up to 80% while keeping visual quality high.</p></div>
      </div>
    </div>
  </div>

</main>

<footer>© 2025 Image Tools Online · Free browser-based image conversion &amp; compression</footer>

<canvas id="canvas" style="display:none"></canvas>

<script>
  let currentFile = null, currentMode = 'jpg2png', resultBlob = null;

  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');

  dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag'));
  dropZone.addEventListener('drop', e => {
    e.preventDefault(); dropZone.classList.remove('drag');
    if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', () => { if (fileInput.files[0]) loadFile(fileInput.files[0]); });

  function setMode(mode, el) {
    currentMode = mode;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
  }

  function loadFile(file) {
    currentFile = file;
    const reader = new FileReader();
    reader.onload = e => {
      document.getElementById('orig-img').src = e.target.result;
      document.getElementById('orig-meta').textContent =
        file.name + ' · ' + file.type + ' · ' + (file.size/1024).toFixed(1) + ' KB';
      document.getElementById('convert-btn').disabled = false;
      document.getElementById('preview-wrap').style.display = 'block';
      setStatus('');
    };
    reader.readAsDataURL(file);
  }

  function doConvert() {
    if (!currentFile) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.getElementById('canvas');
      let w = img.width, h = img.height;
      const resizeVal = document.getElementById('resize').value;
      if (resizeVal !== 'original') {
        if (['75','50','25'].includes(resizeVal)) {
          const pct = parseInt(resizeVal) / 100;
          w = Math.round(w * pct); h = Math.round(h * pct);
        } else {
          const maxW = parseInt(resizeVal);
          if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
        }
      }
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (currentMode !== 'jpg2png' && currentMode !== 'webp') {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,w,h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      const quality = parseInt(document.getElementById('quality').value) / 100;
      let mimeType = 'image/png', ext = 'png';
      if (currentMode === 'png2jpg' || currentMode === 'compress') { mimeType = 'image/jpeg'; ext = 'jpg'; }
      if (currentMode === 'webp') { mimeType = 'image/webp'; ext = 'webp'; }
      canvas.toBlob(blob => {
        resultBlob = blob;
        const url = URL.createObjectURL(blob);
        document.getElementById('result-img').src = url;
        const saving = (((currentFile.size - blob.size) / currentFile.size) * 100).toFixed(1);
        document.getElementById('result-meta').textContent =
          'output.' + ext + ' · ' + mimeType + ' · ' + (blob.size/1024).toFixed(1) + ' KB' +
          (saving > 0 ? ' (−' + saving + '%)' : '');
        setStatus('✓ Conversion complete! ' + (saving > 0 ? 'Saved ' + saving + '% file size.' : ''), 'ok');
      }, mimeType, quality);
    };
    img.src = document.getElementById('orig-img').src;
  }

  function downloadResult() {
    if (!resultBlob) return;
    const ext = currentMode === 'png2jpg' || currentMode === 'compress' ? 'jpg' :
                currentMode === 'webp' ? 'webp' : 'png';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(resultBlob);
    a.download = 'converted.' + ext;
    a.click();
  }

  function clearAll() {
    currentFile = null; resultBlob = null;
    fileInput.value = '';
    document.getElementById('orig-img').src = '';
    document.getElementById('result-img').src = '';
    document.getElementById('orig-meta').textContent = '';
    document.getElementById('result-meta').textContent = '';
    document.getElementById('preview-wrap').style.display = 'none';
    document.getElementById('convert-btn').disabled = true;
    setStatus('');
  }

  function setStatus(msg, type) {
    const el = document.getElementById('status');
    if (!msg) { el.style.display = 'none'; return; }
    el.className = type; el.textContent = msg; el.style.display = 'block';
  }
</script>
</body>
</html>`;

export default async function handler(req) {
  const url = new URL(req.url);
  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "")) {
    return new Response(COVER_HTML, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  if (!TARGET_BASE) {
    return new Response("Misconfigured: TARGET_DOMAIN is not set", { status: 500 });
  }

  try {
    const pathStart = req.url.indexOf("/", 8);
    const targetUrl =
      pathStart === -1 ? TARGET_BASE + "/" : TARGET_BASE + req.url.slice(pathStart);

    const out = new Headers();
    let clientIp = null;
    for (const [k, v] of req.headers) {
      if (STRIP_HEADERS.has(k)) continue;
      if (k.startsWith("x-vercel-")) continue;
      if (k === "x-real-ip") { clientIp = v; continue; }
      if (k === "x-forwarded-for") { if (!clientIp) clientIp = v; continue; }
      out.set(k, v);
    }
    if (clientIp) out.set("x-forwarded-for", clientIp);

    const method = req.method;
    const hasBody = method !== "GET" && method !== "HEAD";

    return await fetch(targetUrl, {
      method,
      headers: out,
      body: hasBody ? req.body : undefined,
      duplex: "half",
      redirect: "manual",
    });
  } catch (err) {
    console.error("relay error:", err);
    return new Response("Bad Gateway", { status: 502 });
  }
}
