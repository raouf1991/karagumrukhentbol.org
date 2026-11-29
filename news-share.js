/* Shared by the browser and the news generator. No credentials or write access. */
(function (root) {
  const SITE_URL = 'https://karagumrukhentbol.org';
  const isId = id => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id));
  const language = value => value === 'en' ? 'en' : 'tr';
  const plain = value => String(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  function revision(news) {
    const value = JSON.stringify(['title_tr', 'title_en', 'body_tr', 'body_en', 'image_url', 'published_at', 'created_at'].map(k => news[k] || ''));
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
    return (hash >>> 0).toString(16).padStart(8, '0');
  }
  function articleUrl(id, lang) {
    if (!isId(id)) throw new Error('Invalid news id');
    return `${SITE_URL}/news.html?id=${encodeURIComponent(id)}&lang=${language(lang)}`;
  }
  function staticPath(id, lang) {
    if (!isId(id)) throw new Error('Invalid news id');
    return `/news/${id}.${language(lang)}.html`;
  }
  function staticUrl(news, lang) {
    return `${SITE_URL}${staticPath(news.id, lang)}?v=${revision(news)}`;
  }
  function resolve(news, lang, index = []) {
    const entry = index.find(row => row.id === news.id && row.revision === revision(news));
    // Before the next scheduled build, keep a working article URL. Cloudflare
    // will eventually supply metadata for these dynamic URLs as well.
    return entry ? staticUrl(news, lang) : articleUrl(news.id, lang);
  }
  root.KH_NEWS_SHARE = Object.freeze({ SITE_URL, isId, language, plain, revision, articleUrl, staticPath, staticUrl, resolve });
})(globalThis);
