// Bundle the installed Leaflet release locally: mobile does not depend on a JS CDN.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const leaflet = path.dirname(require.resolve('leaflet/package.json'));
const output = path.join(root, 'src/components/map');
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'leaflet-assets.json'), JSON.stringify({
  version: require('leaflet/package.json').version,
  script: fs.readFileSync(path.join(leaflet, 'dist/leaflet.js'), 'utf8').replace(/\/\/# sourceMappingURL=.*$/m, ''),
  // The map uses DOM icons/circles, never the default marker or layers-control images.
  css: fs.readFileSync(path.join(leaflet, 'dist/leaflet.css'), 'utf8').replace(/url\(images\/[^)]+\)/g, 'none'),
}));
fs.copyFileSync(path.join(leaflet, 'LICENSE'), path.join(output, 'LEAFLET-LICENSE.txt'));
