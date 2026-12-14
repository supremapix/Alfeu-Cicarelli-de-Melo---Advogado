// Gera no build os binários de marca (OG JPG 1200x630 + RealFavicon) a partir
// da LOGO OFICIAL (public/logo-cicarelli.svg, webp embutido) e das capas
// editoriais. O repositório só versiona texto; os PNG/JPG/ICO são produzidos
// aqui a cada build (local e Vercel), nunca hospedados à mão.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const NAVY = { r: 10, g: 37, b: 64, alpha: 1 };

function embeddedImage(svgPath) {
  const svg = fs.readFileSync(svgPath, 'utf8');
  const m = svg.match(/base64,([A-Za-z0-9+/=]+)/);
  if (!m) throw new Error('Imagem embutida não encontrada em ' + svgPath);
  return Buffer.from(m[1], 'base64');
}

const logoRaw = embeddedImage('public/logo-cicarelli.svg');
// Logo oficial: faixa branca com o nome (recorte da área útil do arquivo 512x512).
const logoBand = await sharp(logoRaw)
  .extract({ left: 10, top: 176, width: 492, height: 160 })
  .png()
  .toBuffer();
// Símbolo da logo (balança) para favicons quadrados.
const symbol = await sharp(logoRaw)
  .extract({ left: 30, top: 198, width: 102, height: 112 })
  .png()
  .toBuffer();

async function squareIcon(size, out) {
  const inner = Math.round(size * 0.82);
  const resized = await sharp(symbol)
    .resize(inner, inner, { fit: 'inside', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .png()
    .toBuffer();
  const meta = await sharp(resized).metadata();
  await sharp({
    create: { width: size, height: size, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
  })
    .composite([{ input: resized, left: Math.round((size - meta.width) / 2), top: Math.round((size - meta.height) / 2) }])
    .png()
    .toFile(out);
}

await squareIcon(96, 'public/favicon-96x96.png');
await squareIcon(180, 'public/apple-touch-icon.png');
await squareIcon(192, 'public/web-app-manifest-192x192.png');
await squareIcon(512, 'public/web-app-manifest-512x512.png');
await squareIcon(192, 'public/android-chrome-192x192.png');
await squareIcon(512, 'public/android-chrome-512x512.png');
await squareIcon(48, 'public/favicon.png');

// favicon.ico (PNG embutido, formato aceito pelos navegadores atuais)
{
  const png = fs.readFileSync('public/favicon-96x96.png');
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(96, 0); entry.writeUInt8(96, 1); entry.writeUInt8(0, 2); entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4); entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8); entry.writeUInt32LE(22, 12);
  fs.writeFileSync('public/favicon.ico', Buffer.concat([header, entry, png]));
}

// favicon.svg = logo oficial
fs.copyFileSync('public/logo-cicarelli.svg', 'public/favicon.svg');

// OG padrão 1200x630 JPG: fundo navy do site, logo oficial, título e contatos.
{
  const logoW = 760;
  const logo = await sharp(logoBand).resize(logoW).png().toBuffer();
  const logoMeta = await sharp(logo).metadata();
  const text = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">' +
    '<text x="600" y="468" font-family="DejaVu Sans, sans-serif" font-size="46" font-weight="bold" fill="#ffffff" text-anchor="middle">Direito da Saúde em São Paulo</text>' +
    '<text x="600" y="532" font-family="DejaVu Sans, sans-serif" font-size="32" fill="#c8d8eb" text-anchor="middle">(41) 3013-0001  |  WhatsApp (41) 99958-0015</text>' +
    '<text x="600" y="582" font-family="DejaVu Sans, sans-serif" font-size="26" fill="#c8d8eb" text-anchor="middle">Atendimento digital em São Paulo - SP  |  sp.cicarelli.adv.br</text>' +
    '</svg>'
  );
  const og = sharp({ create: { width: 1200, height: 630, channels: 4, background: NAVY } })
    .composite([
      { input: logo, left: Math.round((1200 - logoW) / 2), top: 84 },
      { input: text, left: 0, top: 0 },
    ]);
  await og.clone().jpeg({ quality: 88 }).toFile('public/og-image.jpg');
  await og.clone().png().toFile('public/og-image.png');
  void logoMeta;
}

// Capas editoriais: versão JPG 1200x630 para og:image (WhatsApp não exibe SVG).
for (const file of fs.readdirSync('public/editorial')) {
  if (!file.endsWith('.svg')) continue;
  const raw = embeddedImage(path.join('public/editorial', file));
  await sharp(raw)
    .resize(1200, 630, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 85 })
    .toFile(path.join('public/editorial', file.replace(/\.svg$/, '.jpg')));
}

console.log('Brand assets: og-image.jpg/png, favicons RealFavicon e capas JPG gerados.');
