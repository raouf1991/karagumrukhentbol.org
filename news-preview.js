/* Create an additional share image; never modify the uploaded original. */
window.KH_NEWS_PREVIEW = async function (file) {
  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width * bitmap.height > 40000000) throw new Error('Görsel çözünürlüğü çok yüksek.');
    const canvas = document.createElement('canvas');
    canvas.width = 1200; canvas.height = 630;
    const context = canvas.getContext('2d');
    context.fillStyle = '#111111'; context.fillRect(0, 0, 1200, 630);
    const scale = Math.min(1200 / bitmap.width, 630 / bitmap.height);
    const width = bitmap.width * scale, height = bitmap.height * scale;
    context.drawImage(bitmap, (1200 - width) / 2, (630 - height) / 2, width, height);
    for (const quality of [0.85, 0.78, 0.70, 0.60, 0.50, 0.40]) {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (blob?.type === 'image/jpeg' && blob.size <= 300 * 1024) return blob;
    }
    throw new Error('Paylaşım görseli hazırlanamadı.');
  } finally { bitmap.close(); }
};
