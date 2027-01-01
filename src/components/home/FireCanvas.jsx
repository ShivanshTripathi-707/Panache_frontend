// src/components/home/FireCanvas.jsx
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function FireCanvas({ active, progressRef, strikeRef }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const count = 460;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2;
      seeds[i] = Math.random();
      speeds[i] = 0.6 + Math.random() * 1.4;
      sizes[i] = 18 + Math.random() * 34;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uActive: { value: 0 },
        uStrike: { value: 0 },
      },
      vertexShader: `
        attribute float aSeed;
        attribute float aSpeed;
        attribute float aSize;
        uniform float uTime;
        uniform float uProgress;
        uniform float uActive;
        uniform float uStrike;
        varying float vLife;
        varying float vSeed;
        varying float vStrike;

        void main() {
          vSeed = aSeed;
          vStrike = uStrike;
          vec3 pos = position;

          float diag = (pos.x * 0.55 - pos.y * 0.55) / 10.0;
          float front = -0.75 + uProgress * 2.15;
          float dist = abs(diag - front);
          float band = smoothstep(0.42, 0.0, dist) * uActive;

          // Extra spark burst near bottom impact zone during lightning strike
          float impactDist = length(pos.xy - vec2(2.2, -3.2));
          float strikeBurst = exp(-impactDist * 0.35) * uStrike;

          float life = fract(uTime * 0.35 * aSpeed + aSeed);
          vLife = clamp(life * band + strikeBurst * 0.85, 0.0, 1.0);

          pos.y += life * (2.4 + strikeBurst * 3.0);
          pos.x += sin(uTime * 2.2 + aSeed * 18.0) * (0.35 + strikeBurst * 0.8);

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = aSize * (0.35 + band * 1.35 + strikeBurst * 1.6) * (8.0 / max(-mvPosition.z, 1.0));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying float vLife;
        varying float vSeed;
        varying float vStrike;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float radial = smoothstep(0.5, 0.05, d);
          vec3 bolt = vec3(0.75, 0.92, 1.0);
          vec3 core = vec3(1.0, 0.92, 0.55);
          vec3 flame = vec3(1.0, 0.34, 0.03);
          vec3 ember = vec3(0.45, 0.05, 0.0);

          vec3 color = mix(ember, flame, smoothstep(0.0, 0.55, vLife));
          color = mix(color, core, smoothstep(0.55, 0.9, vLife));
          color = mix(color, bolt, clamp(vStrike * 0.65, 0.0, 0.8));

          float alpha = radial * vLife * (0.65 + 0.35 * fract(vSeed * 13.7));
          gl_FragColor = vec4(color, alpha);
        }
      `,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      material.uniforms.uTime.value = clock.getElapsedTime();
      material.uniforms.uProgress.value = progressRef.current;
      material.uniforms.uActive.value = active ? 1.0 : 0.0;
      material.uniforms.uStrike.value = strikeRef?.current ?? 0.0;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [active, progressRef, strikeRef]);

  return <div ref={mountRef} className="fire-webgl-layer" aria-hidden="true" />;
}