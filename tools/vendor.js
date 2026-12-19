import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';

const dest = 'scripts/vendor/';
const source = 'node_modules/three/';
await mkdir(dest, { recursive: true });
const geometry = await readFile(source + 'examples/jsm/geometries/RoundedBoxGeometry.js', 'utf8');
await Promise.all([
  ...['three.module.min.js', 'three.core.min.js'].map(name => copyFile(source + 'build/' + name, dest + name)),
  copyFile(source + 'LICENSE', dest + 'LICENSE.txt'),
  writeFile(dest + 'RoundedBoxGeometry.js', geometry.replace("from 'three'", "from './three.module.min.js'")),
]);
