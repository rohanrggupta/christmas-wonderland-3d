import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://unpkg.com/three@0.160.0/examples/jsm/libs/draco/gltf/');

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

export const DEFAULT_GLB_URLS = {
  partnerA: './models/mikasa.glb',
  partnerB: './models/eren.glb',
  carLocal: './models/bmw_m5_cs/source/FINAL_MODEL.fbx',
  carFallback: './models/BMW_M5_Competition.glb',
};

function normalizeLoadedRoot(root, { targetHeight = null, targetLength = null, castShadow = true } = {}) {
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    if (obj.isSkinnedMesh && obj.geometry) {
      obj.geometry.computeBoundingBox();
    }
  });

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);

  let scale = 1;
  if (targetHeight && size.y > 0.001) {
    scale = targetHeight / size.y;
  } else if (targetLength && Math.max(size.x, size.z) > 0.001) {
    scale = targetLength / Math.max(size.x, size.z);
  }
  if (targetHeight && scale > 10) {
    scale = 0.01 * targetHeight;
  }
  root.scale.multiplyScalar(scale);
  root.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(root);
  const scaledSize = new THREE.Vector3();
  scaledBox.getSize(scaledSize);
  if (targetHeight && scaledSize.y > targetHeight * 1.35) {
    root.scale.multiplyScalar(targetHeight / scaledSize.y);
    root.updateMatrixWorld(true);
    scaledBox.setFromObject(root);
  }

  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= scaledBox.min.y;

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = castShadow;
      obj.receiveShadow = true;
    }
  });
}

export function loadGlbModel(url, options = {}) {
  const isFbx = /\.fbx(\?|$)/i.test(url);

  if (isFbx) {
    return new Promise((resolve, reject) => {
      const fbxLoader = new FBXLoader();
      if (url.includes('mikasa_pack/source/')) {
        fbxLoader.setResourcePath('./models/mikasa_pack/textures/');
      } else {
        const lastSlash = url.lastIndexOf('/');
        if (lastSlash !== -1) fbxLoader.setResourcePath(url.slice(0, lastSlash + 1));
      }
      fbxLoader.load(
        url,
        (fbx) => {
          normalizeLoadedRoot(fbx, options);
          resolve({
            root: fbx,
            animations: fbx.animations || [],
            clone: () => SkeletonUtils.clone(fbx),
          });
        },
        undefined,
        (err) => reject(err)
      );
    });
  }

  return new Promise((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => {
        const root = gltf.scene || (gltf.scenes && gltf.scenes[0]);
        if (!root) {
          reject(new Error('GLB has no scene'));
          return;
        }
        normalizeLoadedRoot(root, options);
        resolve({
          root,
          animations: gltf.animations || [],
          clone: () => SkeletonUtils.clone(root),
        });
      },
      undefined,
      (err) => reject(err)
    );
  });
}
