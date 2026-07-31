import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';

interface Props {
  greeting: string;
  heading: string;
  tagline: string;
}

const HorizonHero: React.FC<Props> = ({ greeting, heading, tagline }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0f, 0.00018);
    const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 2000);
    camera.position.set(0, 20, 120);
    camera.lookAt(0, 5, -200);

    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current!, antialias: true, alpha: true });
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.55;

    // Stars
    const starsGroup = new THREE.Group();
    scene.add(starsGroup);
    for (let l = 0; l < 3; l++) {
      const count = 2000;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = 180 + Math.random() * 700;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(Math.random() * 2 - 1);
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
        pos[i * 3 + 2] = r * Math.cos(ph);
        const c = new THREE.Color();
        const t = Math.random();
        if (t < 0.65) c.setHSL(0, 0, 0.75 + Math.random() * 0.25);
        else if (t < 0.88) c.setHSL(0.1, 0.5, 0.8);
        else c.setHSL(0.58, 0.5, 0.8);
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.PointsMaterial({ size: 0.7 + l * 0.35, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 });
      const pts = new THREE.Points(geo, mat);
      starsGroup.add(pts);
    }

    // Nebula
    const nebGeom = new THREE.PlaneGeometry(600, 300, 60, 60);
    const nebPos = nebGeom.attributes.position;
    for (let i = 0; i < nebPos.count; i++) nebPos.setZ(i, Math.sin(nebPos.getX(i) * 0.015) * Math.cos(nebPos.getY(i) * 0.015) * 12);
    nebGeom.computeVertexNormals();
    const nebula = new THREE.Mesh(nebGeom, new THREE.MeshBasicMaterial({ color: 0x1a1040, transparent: true, opacity: 0.3, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    nebula.position.set(0, 10, -350);
    scene.add(nebula);

    // Mountains
    const mountainData = [
      { z: -50, h: 45, c: 0x0f0f23, o: 1 },
      { z: -100, h: 65, c: 0x151530, o: 0.85 },
      { z: -160, h: 85, c: 0x1a1a3a, o: 0.7 },
      { z: -220, h: 100, c: 0x202045, o: 0.5 },
    ];
    const mountains: THREE.Mesh[] = [];
    mountainData.forEach((d) => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 50; i++) {
        const x = (i / 50 - 0.5) * 700;
        pts.push(new THREE.Vector2(x, Math.sin(i * 0.07) * d.h + Math.sin(i * 0.035) * d.h * 0.5 + Math.sin(i * 0.13) * d.h * 0.25 - 70));
      }
      pts.push(new THREE.Vector2(350, -250), new THREE.Vector2(-350, -250));
      const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts)), new THREE.MeshBasicMaterial({ color: d.c, transparent: true, opacity: d.o, side: THREE.DoubleSide }));
      m.position.z = d.z;
      scene.add(m);
      mountains.push(m);
    });

    let frame: number;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = Date.now() * 0.001;
      starsGroup.rotation.y += 0.00015;
      starsGroup.rotation.x += 0.00008;
      nebula.rotation.z += 0.0002;
      mountains.forEach((m, i) => { m.position.x = Math.sin(t * 0.07) * 1.2 * (i + 1); });
      camera.position.x = Math.sin(t * 0.09) * 1.5;
      camera.position.y = 20 + Math.cos(t * 0.12) * 0.8;
      camera.lookAt(0, 5, -200);
      renderer.render(scene, camera);
    };
    animate();

    setReady(true);
    gsap.fromTo(titleRef.current, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', delay: 0.3 });

    const onResize = () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
    };
  }, []);

  return (
    <section className="relative h-screen overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none px-4">
        <p className="text-stellar-gold text-sm tracking-[0.3em] mb-4">{greeting}</p>
        <h1 ref={titleRef} className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-4">{heading}</h1>
        <p className="text-gray-400 text-base md:text-lg text-center max-w-lg">{tagline}</p>
        {ready && (
          <div className="absolute bottom-10 animate-bounce">
            <svg width="24" height="40" viewBox="0 0 24 40" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5">
              <rect x="1" y="1" width="22" height="38" rx="11" />
              <circle cx="12" cy="14" r="3" fill="rgba(99,102,241,0.6)" />
            </svg>
          </div>
        )}
      </div>
    </section>
  );
};

export default HorizonHero;
