import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const QUALITY = {
  MOBILE: { pr: 1.15, shadow: 1024, ao: false, bloom: false, rain: 4500,  aniso: 4 },
  LOW:    { pr: 0.75, shadow: 1024, ao: false, bloom: false, rain: 6000,  aniso: 2 },
  MEDIUM: { pr: 1,    shadow: 2048, ao: false, bloom: true,  rain: 14000, aniso: 4 },
  HIGH:   { pr: 1,    shadow: 4096, ao: true,  bloom: true,  rain: 28000, aniso: 8 },
  ULTRA:  { pr: Math.min(window.devicePixelRatio, 2), shadow: 4096, ao: true, bloom: true, rain: 55000, aniso: 16 },
};

export class Engine {
  constructor(level = 'ULTRA') {
    this.q = QUALITY[level] || QUALITY.MOBILE;
    this.level = QUALITY[level] ? level : 'MOBILE';
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    const r = this.renderer;
    // iPhone/iPad: limit DPR to avoid exhausting mobile GPU memory.
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.q.pr));
    r.setSize(innerWidth, innerHeight);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.85;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(r.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 4000);

    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    if (this.q.ao) {
      this.ao = new GTAOPass(this.scene, this.camera, innerWidth, innerHeight);
      this.ao.output = GTAOPass.OUTPUT.Default;
      this.composer.addPass(this.ao);
    }
    if (this.q.bloom) this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.35, 0.6, 0.9));
    this.composer.addPass(new OutputPass());
    addEventListener('resize', () => this.resize());
    addEventListener('orientationchange', () => setTimeout(() => this.resize(), 180));
  }
  resize() {
    this.renderer.setSize(innerWidth, innerHeight);
    this.composer.setSize(innerWidth, innerHeight);
    this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix();
  }
  render() { this.composer.render(); }
}
