// Point d'entrée du paquet three.js embarqué (outils/three/build.mjs → Web/vendor/three-cp5.js).
// Seules les classes utiles à la visionneuse sont exportées, sous window.CP5Three.
import {WebGLRenderer,Scene,OrthographicCamera,AmbientLight,HemisphereLight,DirectionalLight,Color,Vector3,Box3,MeshStandardMaterial,SRGBColorSpace,ACESFilmicToneMapping} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
window.CP5Three={WebGLRenderer,Scene,OrthographicCamera,AmbientLight,HemisphereLight,DirectionalLight,Color,Vector3,Box3,MeshStandardMaterial,SRGBColorSpace,ACESFilmicToneMapping,GLTFLoader};
