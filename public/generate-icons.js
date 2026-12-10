// Regenerate the Cyberville app icons from the official Cyberville logo.
// Produces the PWA icons, the Apple touch icon and the Next.js favicon.
// Usage: node generate-icons.js
// Requires ImageMagick (install with: brew install imagemagick)
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const logo = path.join(__dirname, 'cyberville/logo-mark.png');
const bg = '#ffffff';

if (!fs.existsSync(logo)) {
  console.error('Missing Cyberville logo at', logo);
  process.exit(1);
}

function composite(size, padPct, filename) {
  const out = path.join(__dirname, filename);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const dim = Math.round(size * padPct);
  execSync(`magick -size ${size}x${size} xc:"${bg}" \\( "${logo}" -resize ${dim}x${dim} \\) -gravity center -composite "${out}" >/dev/null 2>&1`);
  console.log(`Generated ${out} (${size}x${size})`);
}

composite(512, 0.82, 'icons/icon-512.png');
composite(192, 0.82, 'icons/icon-192.png');
composite(180, 0.82, 'icons/apple-touch-icon.png');

// Multi-resolution favicon used by the Next.js app (src/app/favicon.ico).
const favicon = path.join(__dirname, '..', 'src/app/favicon.ico');
execSync(`magick "${logo}" -background "${bg}" -alpha remove -alpha off -define icon:auto-resize=48,32,16 "${favicon}"`);
console.log(`Generated ${favicon} (16/32/48)`);

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512" width="512" height="512">
<image width="512" height="512" xlink:href="data:image/png;base64,${fs.readFileSync(path.join(__dirname, 'icons/icon-512.png')).toString('base64')}" />
</svg>`;
fs.writeFileSync(path.join(__dirname, 'icons/icon.svg'), svg);
console.log('Generated icons/icon.svg');
