const SUPABASE_URL = 'https://ukhnlbqjmulasfvgiqgn.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu';
const SITE_URL = 'https://karagumrukhentbol.org';

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function plainText(value = '') {
  return String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function revision(news) {
  const value = JSON.stringify(['title_tr','title_en','body_tr','body_en','image_url','published_at','created_at'].map(k => news[k] || ''));
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16).padStart(8, '0');
}
async function previewImage(news) {
  try {
    const response = await fetch(`${SITE_URL}/news/index.json`, { signal: AbortSignal.timeout(5000), cf: {cacheTtl: 60} });
    if (response.ok) {
      const entries = await response.json();
      const entry = entries.find(row => row.id === news.id && row.image_url === news.image_url);
      if (entry?.preview_url?.startsWith(`${SITE_URL}/news/previews/`) && entry.preview_url.endsWith('.jpg')) return entry.preview_url;
    }
  } catch (_) {}
  const prefix = `${SUPABASE_URL}/storage/v1/object/public/site-media/news/`;
  if (news.image_url?.startsWith(prefix)) {
    try {
      const preview = news.image_url + '.preview.jpg';
      const result = await fetch(preview, {method:'HEAD', signal:AbortSignal.timeout(5000)});
      if(result.ok && result.headers.get('content-type')?.startsWith('image/jpeg')) return preview;
    } catch (_) {}
  }
  return news.image_url || `${SITE_URL}/assets/club-logo.png`;
}
function failure(message, status) {
  return new Response(message, {status, headers:{'cache-control':'no-store','content-type':'text/plain; charset=utf-8'}});
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (!['/share/news', '/share/news/', '/news.html'].includes(url.pathname)) return fetch(request);
    if (!['GET','HEAD'].includes(request.method)) return failure('Method not allowed.',405);
    const id = url.searchParams.get('id');
    if(!id && url.pathname === '/news.html') return fetch(request);
    const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'tr';

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id || '')) return failure('Invalid news id.',400);

    const apiUrl = `${SUPABASE_URL}/rest/v1/news?id=eq.${encodeURIComponent(id)}&published=eq.true&select=*`;
    let response;
    try { response = await fetch(apiUrl, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Accept: 'application/json'
      },
      signal: AbortSignal.timeout(10000),
      cf: { cacheTtl: 0 }
    }); } catch (_) { return failure('News could not be loaded.',502); }

    if (!response.ok) return failure('News could not be loaded.',502);
    let rows;try{rows=await response.json();}catch(_){return failure('Invalid news response.',502);}
    const news = rows?.[0];
    if (!news) return failure('News not found.',404);

    const title = lang === 'en' ? (news.title_en || news.title_tr || '') : (news.title_tr || news.title_en || '');
    const body = lang === 'en' ? (news.body_en || news.body_tr || '') : (news.body_tr || news.body_en || '');
    const description = plainText(body).slice(0, 190) || (lang === 'tr' ? 'Karagümrük Hentbol Spor Kulübü haberleri' : 'News from Karagümrük Handball Club');
    const image = await previewImage(news);
    const jpeg = image.includes('/news/previews/') || image.endsWith('.preview.jpg');
    const articleUrl = `${SITE_URL}/news.html?id=${encodeURIComponent(id)}&lang=${lang}`;
    const shareUrl = `${SITE_URL}/share/news?id=${encodeURIComponent(id)}&lang=${lang}&v=${revision(news)}`;

    const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)} | Karagümrük Hentbol</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${escapeHtml(shareUrl)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Karagümrük Hentbol Spor Kulübü">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${escapeHtml(image)}">
<meta property="og:image:secure_url" content="${escapeHtml(image)}">
<meta property="og:image:alt" content="${escapeHtml(title)}">
${jpeg ? '<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : ''}
<meta property="og:url" content="${escapeHtml(shareUrl)}">
<meta property="og:locale" content="${lang === 'tr' ? 'tr_TR' : 'en_GB'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${escapeHtml(image)}">
<style>body{margin:0;background:#111;color:#fff;font-family:Arial,sans-serif;display:grid;min-height:100vh;place-items:center;text-align:center;padding:24px;box-sizing:border-box}.box{max-width:720px}.box img{width:120px;height:120px;object-fit:contain;background:#fff;border-radius:50%}.box h1{font-size:34px;margin:22px 0}.box a{display:inline-block;background:#e10600;color:#fff;text-decoration:none;font-weight:800;padding:14px 22px;border-radius:8px}</style>
</head>
<body>
<div class="box"><img src="${SITE_URL}/assets/club-logo.png" alt="Karagümrük Hentbol"><h1>${escapeHtml(title)}</h1><a href="${escapeHtml(articleUrl)}">${lang === 'tr' ? 'Haberi Aç' : 'Open News'}</a></div>
<script>location.replace(${JSON.stringify(articleUrl)});</script>
</body>
</html>`;

    if(url.pathname === '/news.html') {
      // On a route, fetch(request) goes to the existing GitHub Pages origin.
      const origin = await fetch(request);
      if(!origin.ok || !origin.headers.get('content-type')?.includes('text/html')) return origin;
      const properties = {'og:type':'article','og:title':title,'og:description':description,'og:url':shareUrl,'og:image':image,'og:image:alt':title,'og:locale':lang==='tr'?'tr_TR':'en_GB'};
      const names = {'description':description,'twitter:title':title,'twitter:description':description,'twitter:image':image};
      const rewritten = new HTMLRewriter()
        .on('html',{element(e){e.setAttribute('lang',lang);}})
        .on('title',{element(e){e.setInnerContent(title+' | Karagümrük Hentbol');}})
        .on('meta',{element(e){const v=properties[e.getAttribute('property')]??names[e.getAttribute('name')];if(v!==undefined)e.setAttribute('content',v);}})
        .on('link[rel="canonical"]',{element(e){e.setAttribute('href',shareUrl);}})
        .transform(origin);
      const result = new Response(request.method==='HEAD'?null:rewritten.body, rewritten);
      result.headers.set('cache-control','public, max-age=60');
      result.headers.delete('etag');result.headers.delete('content-length');
      return result;
    }
    return new Response(request.method==='HEAD'?null:html, {
      headers: {
        'content-type': 'text/html; charset=UTF-8',
        'cache-control': 'public, max-age=60'
      }
    });
  }
};
