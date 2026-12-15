import * as THREE from 'three';

// Instancjonowane smugi deszczu przypięte do kamery (jeden draw call, cała animacja na GPU).
export class Rain {
  constructor(count) {
    const box = new THREE.Vector3(60, 30, 60);
    const pos = new Float32Array(count * 6), end = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const x = Math.random() * box.x, y = Math.random() * box.y, z = Math.random() * box.z;
      pos.set([x, y, z, x, y, z], i * 6); end[i * 2 + 1] = 1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uBox: { value: box } },
      vertexShader: `uniform vec3 uCam,uBox;uniform float uTime;attribute float aEnd;varying float vA;
        void main(){vec3 p=position-vec3(uTime*1.5,uTime*22.,0.);
        vec3 w=uCam+mod(p-uCam+uBox*.5,uBox)-uBox*.5; w.y+=aEnd*.7; w.x+=aEnd*.08;
        vA=mix(.0,.35,1.-aEnd*.6); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `varying float vA;void main(){gl_FragColor=vec4(.78,.84,.9,vA);}`,
    });
    this.mesh = new THREE.LineSegments(g, this.mat);
    this.mesh.frustumCulled = false;
  }
  update(t, camPos) { this.mat.uniforms.uTime.value = t; this.mat.uniforms.uCam.value.copy(camPos); }
}
