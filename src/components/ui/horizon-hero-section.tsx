import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';

interface HorizonHeroProps {
  greeting: string;
  heading: string;
  tagline: string;
  sections: { title: string; line1: string; line2: string }[];
}

const HorizonHeroSection: React.FC<HorizonHeroProps> = ({
  greeting,
  heading,
  tagline,
  sections,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const greetingRef = useRef<HTMLParagraphElement>(null);

  const smoothCameraPos = useRef({ x: 0, y: 30, z: 100 });
  const mountainLocations = useRef<number[]>([]);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentSection, setCurrentSection] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const threeRefs = useRef<{
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    renderer: THREE.WebGLRenderer | null;
    composer: any;
    stars: THREE.Points[];
    nebula: THREE.Mesh | null;
    mountains: THREE.Mesh[];
    animationId: number | null;
    targetCameraX: number;
    targetCameraY: number;
    targetCameraZ: number;
    locations: number[];
  }>({
    scene: null,
    camera: null,
    renderer: null,
    composer: null,
    stars: [],
    nebula: null,
    mountains: [],
    animationId: null,
    targetCameraX: 0,
    targetCameraY: 30,
    targetCameraZ: 100,
    locations: [],
  });

  const totalSections = sections.length;

  // Initialize Three.js
  useEffect(() => {
    const refs = threeRefs.current;

    refs.scene = new THREE.Scene();
    refs.scene!.fog = new THREE.FogExp2(0x0a0a0f, 0.0002);

    refs.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    );
    refs.camera.position.set(0, 30, 100);
    refs.camera.lookAt(0, 10, -100);

    refs.renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current!,
      antialias: true,
      alpha: true,
    });
    refs.renderer.setSize(window.innerWidth, window.innerHeight);
    refs.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    refs.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    refs.renderer.toneMappingExposure = 0.6;

    // Star field
    const starCount = 3000;
    for (let layer = 0; layer < 3; layer++) {
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(starCount * 3);
      const colors = new Float32Array(starCount * 3);
      const sizes = new Float32Array(starCount);

      for (let j = 0; j < starCount; j++) {
        const radius = 200 + Math.random() * 800;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);

        positions[j * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[j * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[j * 3 + 2] = radius * Math.cos(phi);

        const color = new THREE.Color();
        const c = Math.random();
        if (c < 0.7) color.setHSL(0, 0, 0.7 + Math.random() * 0.3);
        else if (c < 0.9) color.setHSL(0.08, 0.5, 0.8);
        else color.setHSL(0.6, 0.5, 0.8);

        colors[j * 3] = color.r;
        colors[j * 3 + 1] = color.g;
        colors[j * 3 + 2] = color.b;
        sizes[j] = Math.random() * 2 + 0.5;
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        size: 0.8 + layer * 0.4,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0.8,
      });

      const stars = new THREE.Points(geometry, material);
      refs.scene!.add(stars);
      refs.stars.push(stars);
    }

    // Nebula
    const nebulaGeom = new THREE.PlaneGeometry(800, 400, 80, 80);
    const positions2 = nebulaGeom.attributes.position;
    for (let i = 0; i < positions2.count; i++) {
      const x = positions2.getX(i);
      const y = positions2.getY(i);
      positions2.setZ(i, Math.sin(x * 0.02) * Math.cos(y * 0.02) * 15);
    }
    nebulaGeom.computeVertexNormals();

    const nebulaMat = new THREE.MeshBasicMaterial({
      color: 0x1a1040,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const nebulaMesh = new THREE.Mesh(nebulaGeom, nebulaMat);
    nebulaMesh.position.set(0, 0, -400);
    refs.scene!.add(nebulaMesh);
    refs.nebula = nebulaMesh;

    // Mountains - silhouette layers
    const mountainLayers = [
      { z: -60, height: 50, color: 0x0f0f23, opacity: 1 },
      { z: -120, height: 70, color: 0x151530, opacity: 0.85 },
      { z: -180, height: 90, color: 0x1a1a3a, opacity: 0.7 },
      { z: -250, height: 110, color: 0x202045, opacity: 0.55 },
    ];

    mountainLayers.forEach((layer) => {
      const points: THREE.Vector2[] = [];
      const segments = 60;

      for (let i = 0; i <= segments; i++) {
        const x = (i / segments - 0.5) * 800;
        const y =
          Math.sin(i * 0.08) * layer.height +
          Math.sin(i * 0.04) * layer.height * 0.5 +
          Math.sin(i * 0.15) * layer.height * 0.3 -
          80;
        points.push(new THREE.Vector2(x, y));
      }
      points.push(new THREE.Vector2(400, -300));
      points.push(new THREE.Vector2(-400, -300));

      const shape = new THREE.Shape(points);
      const geometry = new THREE.ShapeGeometry(shape);
      const material = new THREE.MeshBasicMaterial({
        color: layer.color,
        transparent: true,
        opacity: layer.opacity,
        side: THREE.DoubleSide,
      });

      const mountain = new THREE.Mesh(geometry, material);
      mountain.position.set(0, 0, layer.z);
      mountain.userData = { baseZ: layer.z };
      refs.scene!.add(mountain);
      refs.mountains.push(mountain);
      refs.locations.push(layer.z);
    });

    mountainLocations.current = [...refs.locations];

    // Animation loop
    const animate = () => {
      refs.animationId = requestAnimationFrame(animate);
      const time = Date.now() * 0.001;

      // Rotate star layers
      refs.stars.forEach((starField, i) => {
        starField.rotation.y += 0.0001 * (i + 1) * 0.5;
        starField.rotation.x += 0.00005 * (i + 1) * 0.3;
      });

      // Nebula pulse
      if (refs.nebula) {
        refs.nebula.rotation.z += 0.0002;
        (refs.nebula.material as THREE.MeshBasicMaterial).opacity =
          0.3 + Math.sin(time * 0.5) * 0.05;
      }

      // Smooth camera
      const sm = 0.05;
      smoothCameraPos.current.x +=
        (refs.targetCameraX - smoothCameraPos.current.x) * sm;
      smoothCameraPos.current.y +=
        (refs.targetCameraY - smoothCameraPos.current.y) * sm;
      smoothCameraPos.current.z +=
        (refs.targetCameraZ - smoothCameraPos.current.z) * sm;

      const floatX = Math.sin(time * 0.1) * 1.5;
      const floatY = Math.cos(time * 0.15) * 0.8;

      if (refs.camera) {
        refs.camera.position.x = smoothCameraPos.current.x + floatX;
        refs.camera.position.y = smoothCameraPos.current.y + floatY;
        refs.camera.position.z = smoothCameraPos.current.z;
        refs.camera.lookAt(0, 5, -400);
      }

      // Mountain parallax
      refs.mountains.forEach((mountain, i) => {
        const factor = 1 + i * 0.5;
        mountain.position.x = Math.sin(time * 0.08) * 1.5 * factor;
      });

      if (refs.renderer && refs.scene && refs.camera) {
        refs.renderer.render(refs.scene, refs.camera);
      }
    };

    animate();
    setIsReady(true);

    const handleResize = () => {
      if (refs.camera && refs.renderer) {
        refs.camera.aspect = window.innerWidth / window.innerHeight;
        refs.camera.updateProjectionMatrix();
        refs.renderer.setSize(window.innerWidth, window.innerHeight);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (refs.animationId) cancelAnimationFrame(refs.animationId);
      refs.stars.forEach((s) => {
        s.geometry.dispose();
        (s.material as THREE.Material).dispose();
      });
      refs.mountains.forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      if (refs.nebula) {
        refs.nebula.geometry.dispose();
        (refs.nebula.material as THREE.Material).dispose();
      }
      if (refs.renderer) refs.renderer.dispose();
    };
  }, []);

  // GSAP entrance animations
  useEffect(() => {
    if (!isReady) return;

    const elements = [
      greetingRef.current,
      titleRef.current,
      subtitleRef.current,
      scrollProgressRef.current,
    ].filter(Boolean);

    gsap.set(elements, { visibility: 'visible' });

    const tl = gsap.timeline();

    if (greetingRef.current) {
      tl.from(greetingRef.current, { y: 40, opacity: 0, duration: 1, ease: 'power3.out' });
    }
    if (titleRef.current) {
      tl.from(titleRef.current, { y: 60, opacity: 0, duration: 1.2, ease: 'power4.out' }, '-=0.6');
    }
    if (subtitleRef.current) {
      tl.from(subtitleRef.current, { y: 40, opacity: 0, duration: 1, ease: 'power3.out' }, '-=0.7');
    }
    if (scrollProgressRef.current) {
      tl.from(scrollProgressRef.current, { opacity: 0, y: 30, duration: 0.8, ease: 'power2.out' }, '-=0.4');
    }

    return () => { tl.kill(); };
  }, [isReady]);

  // Scroll handling
  const handleScroll = useCallback(() => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = Math.min(scrollY / (docHeight || 1), 1);

    setScrollProgress(progress);

    const total = totalSections;
    const rawSec = Math.floor(progress * total);
    const section = Math.min(rawSec, total - 1);
    setCurrentSection(section);

    const refs = threeRefs.current;
    const segmentProgress = (progress * total) % 1;

    const positions = [
      { x: 0, y: 25, z: 180 },
      { x: 0, y: 35, z: -50 },
      { x: 0, y: 50, z: -400 },
    ];

    const current = positions[section] || positions[0];
    const next = positions[section + 1] || current;

    refs.targetCameraX = current.x + (next.x - current.x) * segmentProgress;
    refs.targetCameraY = current.y + (next.y - current.y) * segmentProgress;
    refs.targetCameraZ = current.z + (next.z - current.z) * segmentProgress;

    // Mountain depth transition
    refs.mountains.forEach((mountain, i) => {
      const locs = mountainLocations.current;
      if (progress > 0.7) {
        mountain.position.z = 8000;
      } else {
        mountain.position.z = locs[i] || mountain.userData.baseZ;
      }
    });
  }, [totalSections]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return (
    <div ref={containerRef} className="relative" style={{ height: `${totalSections * 100}vh` }}>
      {/* Sticky canvas */}
      <div className="sticky top-0 h-screen overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0" />

        {/* Side indicator */}
        <div
          ref={menuRef}
          className="absolute left-6 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-4"
          style={{ visibility: 'hidden' }}
        >
          <div className="flex flex-col gap-1.5">
            <span className="w-5 h-0.5 bg-white/40 rounded" />
            <span className="w-5 h-0.5 bg-white/40 rounded" />
            <span className="w-5 h-0.5 bg-white/40 rounded" />
          </div>
          <span
            className="text-white/50 text-xs tracking-[0.3em]"
            style={{ writingMode: 'vertical-rl' }}
          >
            COSMOS
          </span>
        </div>

        {/* Main overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
          <p
            ref={greetingRef}
            className="text-stellar-gold text-sm md:text-base tracking-[0.3em] mb-4"
            style={{ visibility: 'hidden' }}
          >
            {greeting}
          </p>

          {currentSection === 0 ? (
            <>
              <h1
                ref={titleRef}
                className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-6"
                style={{ visibility: 'hidden' }}
              >
                {heading}
              </h1>
              <div
                ref={subtitleRef}
                className="text-center"
                style={{ visibility: 'hidden' }}
              >
                <p className="text-gray-400 text-base md:text-lg">
                  {tagline}
                </p>
              </div>
            </>
          ) : (
            <div className="text-center">
              <h2 className="font-serif text-4xl md:text-6xl font-bold text-white mb-4">
                {sections[currentSection]?.title || sections[0]?.title}
              </h2>
              <p className="text-gray-400 text-sm md:text-base">
                {sections[currentSection]?.line1}
              </p>
              <p className="text-gray-500 text-sm md:text-base">
                {sections[currentSection]?.line2}
              </p>
            </div>
          )}
        </div>

        {/* Scroll progress indicator */}
        <div
          ref={scrollProgressRef}
          className="absolute bottom-8 left-8 right-8 z-10 flex items-center gap-4"
          style={{ visibility: 'hidden' }}
        >
          <span className="text-white/40 text-xs tracking-widest">SCROLL</span>
          <div className="flex-1 h-px bg-white/10 rounded">
            <div
              className="h-full bg-stellar-blue rounded transition-all duration-300"
              style={{ width: `${scrollProgress * 100}%` }}
            />
          </div>
          <span className="text-white/40 text-xs tabular-nums">
            {String(currentSection + 1).padStart(2, '0')} /{' '}
            {String(totalSections).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
};

export default HorizonHeroSection;
