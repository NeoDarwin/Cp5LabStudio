// Construit Web/vendor/three-cp5.js : three.js + GLTFLoader en un seul script classique (IIFE),
// servi par le conteneur sans réseau. Usage : npm run build:3d
import {build} from 'esbuild';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const version=JSON.parse(readFileSync('node_modules/three/package.json','utf8')).version;
mkdirSync('Web/vendor',{recursive:true});
await build({entryPoints:['outils/three/entry.mjs'],bundle:true,minify:true,format:'iife',target:'es2020',legalComments:'none',outfile:'Web/vendor/three-cp5.js',banner:{js:`/* three.js r${version.split('.')[1]} (MIT, © 2010-2025 three.js authors) + GLTFLoader, empaqueté pour CP5LabStudio. Licence : Web/vendor/LICENSE-three.txt */`}});
writeFileSync('Web/vendor/LICENSE-three.txt',readFileSync('node_modules/three/LICENSE','utf8'));
console.log('Web/vendor/three-cp5.js · three '+version);
