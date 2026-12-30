// Inline local modules so the downloaded HTML keeps the same standalone behavior.
const entryUrl = new URL('./src/main.js', document.baseURI);
// Keep a pristine shell so repeated exports never include generated UI or a canvas.
const shell = document.documentElement.cloneNode(true);
const cache = new Map();

function base64(text) {
 const bytes = new TextEncoder().encode(text);
 let binary = '';
 for (let i = 0; i < bytes.length; i += 8192) {
  binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
 }
 return btoa(binary);
}

async function inlineModule(url) {
 const key = url.href;
 if (cache.has(key)) return cache.get(key);

 const response = await fetch(url);
 if (!response.ok) throw new Error(`Could not fetch ${url.pathname}`);
 let code = await response.text();
 const imports = [...code.matchAll(/from\s+(['"])(\.\.?\/[^'"]+)\1/g)];

 for (const match of imports) {
  const dependency = new URL(match[2], url);
  const bundled = await inlineModule(dependency);
  code = code.replace(match[0], `from '${bundled}'`);
 }

 const dataUrl = `data:text/javascript;base64,${base64(code)}`;
 cache.set(key, dataUrl);
 return dataUrl;
}

function readDataUrl(blob) {
 return new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
 });
}

export async function downloadStandalone() {
 try {
  const page = shell.cloneNode(true);
  page.querySelector('#model').dataset.initial = document.getElementById('model').value;
  page.querySelector('#outfit').dataset.initial = document.getElementById('wardrobe').hidden &&
   !document.querySelector('[aria-controls="wardrobe"]:not([hidden])') ? '' : document.getElementById('outfit').value;
  const script = page.querySelector('script[type="module"][src]');
  if (script) {
   const css = page.querySelector('link[rel="stylesheet"]');
   const style = document.createElement('style');
   const sheet = await fetch(css.href);
   if (!sheet.ok) throw new Error('Could not load viewer styles');
   const font = await fetch(new URL('../assets/dm-sans.woff2', css.href));
   if (!font.ok) throw new Error('Could not load DM Sans');
   const fontData = await readDataUrl(await font.blob());
   style.textContent = (await sheet.text()).replace('../assets/dm-sans.woff2', fontData);
   css.replaceWith(style);
   const glb = await fetch(new URL('./assets/animations/quaternius/UAL1_Standard.glb',document.baseURI));
   if (!glb.ok) throw new Error('Could not load the animation library');
   const data = document.createElement('script');
   data.type = 'application/octet-stream';
   data.id = 'childMotionData';
   data.textContent = await readDataUrl(await glb.blob());
   script.before(data);
   const entry = await inlineModule(entryUrl);
   script.removeAttribute('src');
   script.textContent = `import '${entry}';`;
  }

  const blob = new Blob(
   ['<!DOCTYPE html>\n', page.outerHTML],
   { type: 'text/html;charset=utf-8' }
  );
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = '3D-Model-Studio.html';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
 } catch (error) {
  console.error(error);
  alert('Could not prepare the download. Check the connection and try again.');
 }
}
