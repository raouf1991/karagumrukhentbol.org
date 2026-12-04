import fs from 'node:fs/promises';
import sharp from 'sharp';
// Rasterize the approved vector without redrawing or changing the logo.
const logo=await sharp(await fs.readFile('assets/vitorra-approved.svg'),{density:300}).resize({width:1080,height:350,fit:'inside'}).png().toBuffer();
const banner=await sharp({create:{width:1200,height:630,channels:3,background:'#ffffff'}}).composite([{input:logo,gravity:'centre'}]).jpeg({quality:90,mozjpeg:true}).toBuffer();
const meta=await sharp(banner).metadata();
if(meta.width!==1200||meta.height!==630||banner.length>300*1024)throw new Error('Invalid store share banner');
await fs.writeFile('assets/vitorra-store-share-20261204.jpg',banner);
const page='store.html',old=await fs.readFile(page,'utf8'),url='https://karagumrukhentbol.org/assets/vitorra-store-share-20261204.jpg';
let html=old.replaceAll('https://karagumrukhentbol.org/assets/official-partner-banner.png',url);
html=html.replace(/<meta property="og:image:alt"[^>]*>/,'<meta property="og:image:alt" content="Vitorra"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg">');
html=html.replace(/(<meta property="og:image:alt" content="Vitorra"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image\/jpeg">)(?:<meta property="og:image:(?:width|height|type)"[^>]*>)+/,'$1');
if(!html.includes('<meta property="og:image" content="'+url+'">')||!html.includes('<meta name="twitter:image" content="'+url+'">'))throw new Error('Store metadata not updated');
await fs.writeFile(page,html);
console.log('Store share banner verified:',meta.width,meta.height,banner.length,'bytes');
