// AF LORIS (iPhone) – service worker: aplikacioni punon pa internet.
// 1) Skedarët e aplikacionit ruhen në cache herën e parë dhe shërbehen prej andej.
// 2) Fotot/dokumentet/videot (/api/files/…) lexohen direkt nga disku i telefonit (IndexedDB).
const VERSION = '5ce6c7b29a9f';
const CACHE = 'afloris-app-' + VERSION;
const FILES = ["./","./assets/exceljs.min-CucCddDC.js","./assets/html2canvas-BrOSLfKA.js","./assets/index-Bb-AcrMc.css","./assets/index-Ctr1LtwA.js","./assets/index.es-Dx3AQnHT.js","./assets/inter-cyrillic-400-normal-obahsSVq.woff2","./assets/inter-cyrillic-500-normal-BasfLYem.woff2","./assets/inter-cyrillic-600-normal-CWCymEST.woff2","./assets/inter-cyrillic-700-normal-CjBOestx.woff2","./assets/inter-cyrillic-ext-400-normal-BQZuk6qB.woff2","./assets/inter-cyrillic-ext-500-normal-B0yAr1jD.woff2","./assets/inter-cyrillic-ext-600-normal-Dfes3d0z.woff2","./assets/inter-cyrillic-ext-700-normal-BjwYoWNd.woff2","./assets/inter-greek-400-normal-B4URO6DV.woff2","./assets/inter-greek-500-normal-BIZE56-Y.woff2","./assets/inter-greek-600-normal-plRanbMR.woff2","./assets/inter-greek-700-normal-C3JjAnD8.woff2","./assets/inter-greek-ext-400-normal-DGGRlc-M.woff2","./assets/inter-greek-ext-500-normal-C4iEst2y.woff2","./assets/inter-greek-ext-600-normal-DRtmH8MT.woff2","./assets/inter-greek-ext-700-normal-qfdV9bQt.woff2","./assets/inter-latin-400-normal-C38fXH4l.woff2","./assets/inter-latin-500-normal-Cerq10X2.woff2","./assets/inter-latin-600-normal-LgqL8muc.woff2","./assets/inter-latin-700-normal-Yt3aPRUw.woff2","./assets/inter-latin-ext-400-normal-C1nco2VV.woff2","./assets/inter-latin-ext-500-normal-CV4jyFjo.woff2","./assets/inter-latin-ext-600-normal-D2bJ5OIk.woff2","./assets/inter-latin-ext-700-normal-Ca8adRJv.woff2","./assets/inter-vietnamese-400-normal-DMkecbls.woff2","./assets/inter-vietnamese-500-normal-DOriooB6.woff2","./assets/inter-vietnamese-600-normal-Cc8MFFhd.woff2","./assets/inter-vietnamese-700-normal-DlLaEgI2.woff2","./assets/jspdf.es.min-kkQj7zTv.js","./assets/jspdf.plugin.autotable-knrFLnck.js","./assets/lib-CC_gm6t7.js","./assets/oswald-cyrillic-500-normal-Dz4ZC46J.woff2","./assets/oswald-cyrillic-600-normal-OIkAk3Qq.woff2","./assets/oswald-cyrillic-700-normal-BO0IwMyy.woff2","./assets/oswald-cyrillic-ext-500-normal-DngHVvy4.woff2","./assets/oswald-cyrillic-ext-600-normal-DJv8RkPb.woff2","./assets/oswald-cyrillic-ext-700-normal-CtkJES1U.woff2","./assets/oswald-latin-500-normal-B-eyT0Dw.woff2","./assets/oswald-latin-600-normal-plFmSr5g.woff2","./assets/oswald-latin-700-normal-vy6hmKSr.woff2","./assets/oswald-latin-ext-500-normal-QdEKgtiz.woff2","./assets/oswald-latin-ext-600-normal-5Cvn_Zbc.woff2","./assets/oswald-latin-ext-700-normal-BKErdSR5.woff2","./assets/oswald-vietnamese-500-normal-hXcn5ojQ.woff2","./assets/oswald-vietnamese-600-normal-h0z1RevK.woff2","./assets/oswald-vietnamese-700-normal-_DkZZ6ID.woff2","./assets/pdf-DCsVgxzM.js","./assets/pdf.worker.min--XJMKApY.js","./assets/pdf.worker.min-BmVo14Nb.mjs","./assets/purify.es-Bvo9QlJ8.js","./assets/src-BsjbgnLg.js","./assets/xlsx-BKER4Xe2.js","./index.html","./ios/icon-180.png","./ios/icon-192.png","./ios/icon-512.png","./ios/icon-maskable-512.png","./ios/ios.css","./logo-small.png","./logo.jpeg","./logo.png","./manifest.webmanifest","./mobile/boot.js","./mobile/mobile.css","./mobile/sql-wasm-browser.wasm","./ocr/eng.traineddata.gz","./ocr/sqi.traineddata.gz","./ocr/tesseract-core-lstm.js","./ocr/tesseract-core-lstm.wasm","./ocr/tesseract-core-lstm.wasm.js","./ocr/tesseract-core-relaxedsimd-lstm.js","./ocr/tesseract-core-relaxedsimd-lstm.wasm","./ocr/tesseract-core-relaxedsimd-lstm.wasm.js","./ocr/tesseract-core-simd-lstm.js","./ocr/tesseract-core-simd-lstm.wasm","./ocr/tesseract-core-simd-lstm.wasm.js","./ocr/worker.min.js"];
const DB_NAME = 'afloris-ios';
const STORE = 'files';
const META = 'meta';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('afloris-app-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

let dbp = null;
function idb() {
  if (!dbp)
    dbp = new Promise((ok, bad) => {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => {
        if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE);
        if (!r.result.objectStoreNames.contains(META)) r.result.createObjectStore(META);
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => {
        dbp = null;
        bad(r.error);
      };
    });
  return dbp;
}
async function getFile(rel) {
  const db = await idb();
  return new Promise((ok) => {
    const q = db.transaction(STORE, 'readonly').objectStore(STORE).get(rel);
    q.onsuccess = () => ok(q.result || null);
    q.onerror = () => ok(null);
  });
}
const MIME = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', heic: 'image/heic', bmp: 'image/bmp',
  svg: 'image/svg+xml', pdf: 'application/pdf', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', m4v: 'video/mp4', '3gp': 'video/3gpp',
};
async function serveUpload(req, url) {
  const rel = 'data/uploads/' + decodeURIComponent(url.pathname.split('/api/files/')[1] || '');
  let rec = null;
  for (let i = 0; i < 12 && !rec; i++) {
    rec = await getFile(rel);
    if (!rec) await new Promise((r) => setTimeout(r, 200)); // skedari sapo u ruajt
  }
  if (!rec) return new Response('Nuk u gjet', { status: 404 });
  const blob = rec instanceof Blob ? rec : new Blob([rec]);
  const ext = (rel.split('.').pop() || '').toLowerCase();
  const type = MIME[ext] || blob.type || 'application/octet-stream';
  const size = blob.size;
  const range = req.headers.get('range');
  const m = range && /bytes=(\d*)-(\d*)/.exec(range);
  if (m) {
    let start = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1]);
    let end = m[1] !== '' && m[2] !== '' ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    return new Response(blob.slice(start, end + 1), {
      status: 206,
      headers: { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' },
    });
  }
  return new Response(blob, { headers: { 'Content-Type': type, 'Content-Length': String(size), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/api/files/')) return e.respondWith(serveUpload(req, url));
  if (url.pathname.includes('/api/')) return; // kërkesat e tjera i përpunon vetë faqja
  const scope = self.registration.scope;
  e.respondWith(
    (async () => {
      const c = await caches.open(CACHE);
      if (req.mode === 'navigate') {
        const hit = await c.match(scope + 'index.html');
        if (hit) return hit;
      }
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok && url.href.startsWith(scope)) c.put(req, res.clone());
        return res;
      } catch (err) {
        return new Response('Pa internet', { status: 503 });
      }
    })()
  );
});
