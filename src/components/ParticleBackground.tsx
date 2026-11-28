import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const cellCount = 32;
const pointsPerCell = 120;
const pointCount = cellCount * pointsPerCell;
const { damp, lerp, smoothstep } = THREE.MathUtils;

function makeDust() {
  const spread = [38, 22, 12];
  return Float32Array.from({ length: pointCount * 3 }, (_, index) => (Math.random() - 0.5) * spread[index % 3]);
}

function makeColony() {
  const positions = new Float32Array(pointCount * 3);
  const axis = new THREE.Vector3();
  const tilt = new THREE.Quaternion();
  const point = new THREE.Vector3();
  const horizontal = new THREE.Vector3(1, 0, 0);

  for (let cell = 0; cell < cellCount; cell++) {
    const spiral = cell * Math.PI * (3 - Math.sqrt(5));
    const distance = Math.sqrt(cell / cellCount);
    const centerX = Math.cos(spiral) * distance * 5.7;
    const centerY = Math.sin(spiral) * distance * 4.3;
    const centerZ = (Math.random() - 0.5) * 2.8;
    axis.set(Math.cos(spiral * 2), Math.sin(spiral * 2), Math.sin(spiral) * 0.42).normalize();
    tilt.setFromUnitVectors(horizontal, axis);

    for (let particle = 0; particle < pointsPerCell; particle++) {
      const along = particle / (pointsPerCell - 1) * 2 - 1;
      const angle = particle * 2.4;
      const radius = 0.26 * Math.sqrt(1 - Math.pow(along, 8));
      point.set(along * 0.82, Math.cos(angle) * radius, Math.sin(angle) * radius);
      point.applyQuaternion(tilt);
      const index = (cell * pointsPerCell + particle) * 3;
      positions.set([point.x + centerX, point.y + centerY, point.z + centerZ], index);
    }
  }

  return positions;
}

function makeProteinScene() {
  const positions = new Float32Array(pointCount * 3);
  const ligand = new Float32Array(pointCount);
  const point = new THREE.Vector3();
  const cross = new THREE.Vector3();
  const vertical = new THREE.Vector3(0, 1, 0);
  const depth = new THREE.Vector3(0, 0, 1);
  let index = 0;

  const helix = (from: THREE.Vector3, to: THREE.Vector3, turns: number) => {
    const axis = to.clone().sub(from).normalize();
    const normal = new THREE.Vector3().crossVectors(axis, vertical).normalize();
    const binormal = new THREE.Vector3().crossVectors(axis, normal);
    return new THREE.CatmullRomCurve3(Array.from({ length: 36 }, (_, step) => {
      const progress = step / 35;
      const angle = progress * turns * Math.PI * 2;
      return from.clone().lerp(to, progress)
        .addScaledVector(normal, 0.62 * Math.cos(angle))
        .addScaledVector(binormal, 0.62 * Math.sin(angle));
    }));
  };

  const ribbon = (
    curve: THREE.CatmullRomCurve3,
    rows: number,
    width: (progress: number) => number,
    flat = false,
  ) => {
    const centers = curve.getSpacedPoints(rows - 1);
    const frames = curve.computeFrenetFrames(rows - 1, false);
    for (let row = 0; row < rows; row++) {
      cross.copy(frames.normals[row]);
      if (flat) cross.crossVectors(frames.tangents[row], depth).normalize();
      const span = width(row / (rows - 1));
      for (let column = 0; column < 12; column++) {
        point.copy(centers[row]).addScaledVector(cross, (column / 11 - 0.5) * span);
        point.toArray(positions, index * 3);
        index++;
      }
    }
  };

  const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
  const helices = [
    helix(v(-3.75, -1.75, 0.7), v(-3.25, 2.35, 0), 2.45),
    helix(v(-2.1, 2.4, -1), v(1.55, 1.55, -1.35), 2.25),
    helix(v(2.45, 2.35, 0.3), v(3.85, -0.95, 0.65), 2.35),
  ];
  const strands = [
    new THREE.CatmullRomCurve3([v(3.45, -1.6, -0.15), v(2.1, -2.45, -0.45), v(-0.25, -2.05, -0.4)]),
    new THREE.CatmullRomCurve3([v(-1.35, -1.45, 0.1), v(-0.2, -1.25, 0), v(1.95, -1.05, -0.45)]),
  ];
  const backbone = [...helices, ...strands];

  backbone.forEach((curve, part) => {
    const isStrand = part >= helices.length;
    ribbon(curve, isStrand ? 24 : 64, progress => {
      if (!isStrand) return 0.48;
      if (progress < 0.72) return 0.55;
      return 1.16 * (1 - progress) / 0.28;
    }, isStrand);

    const next = backbone[part + 1];
    if (!next) return;
    const end = curve.getPoint(1);
    const start = next.getPoint(0);
    const turn = end.clone().lerp(start, 0.5).add(v(part === 3 ? -0.42 : 0.26, 0.46, 0.75));
    ribbon(new THREE.CatmullRomCurve3([end, turn, start]), 12, () => 0.2);
  });

  // A generic small molecule sits in the opening between the secondary structures.
  const ring = Array.from({ length: 6 }, (_, vertex) => {
    const angle = vertex * Math.PI / 3;
    return v(-0.56 + 0.57 * Math.cos(angle), 0.18 + 0.53 * Math.sin(angle), 0.68 + 0.16 * Math.sin(angle));
  });
  const branch = [ring[0], v(0.48, 0.52, 0.8), v(0.97, 0.12, 0.96), v(1.5, 0.42, 0.8)];
  const atoms = [...ring, ...branch.slice(1)];
  const bonds = [
    ...ring.map((atom, vertex) => [atom, ring[(vertex + 1) % ring.length]]),
    ...branch.slice(1).map((atom, vertex) => [branch[vertex], atom]),
  ];

  while (index < pointCount) {
    const sample = index;
    if (sample % 2 === 0) {
      const atom = atoms[(sample / 2) % atoms.length];
      point.copy(atom).add(v(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.22));
    } else {
      const [start, end] = bonds[((sample - 1) / 2) % bonds.length];
      point.copy(start).lerp(end, Math.random());
    }
    point.toArray(positions, index * 3);
    ligand[index] = 1;
    index++;
  }

  return { positions, ligand };
}

const vertexShader = `
  uniform float pixelRatio;
  uniform float proteinBlend;
  uniform float lightTheme;
  uniform float viewportAspect;
  uniform float pointerStrength;
  uniform vec2 pointerPosition;
  uniform vec3 sceneColor;
  attribute float ligand;
  varying vec3 pointColor;
  varying float ligandGlow;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    vec2 aspect = vec2(viewportAspect, 1.0);
    vec2 fromPointer = (gl_Position.xy / gl_Position.w - pointerPosition) * aspect;
    float distanceToPointer = length(fromPointer);
    float ripple = (1.0 - smoothstep(0.02, 0.29, distanceToPointer)) * pointerStrength;
    vec2 outward = fromPointer / max(distanceToPointer, 0.025);
    gl_Position.xy += outward / aspect * ripple * 0.12 * gl_Position.w;
    ligandGlow = ligand * smoothstep(0.68, 1.0, proteinBlend);
    gl_PointSize = clamp(mix(4.6, 6.0, ligandGlow) * 17.0 / -viewPosition.z, 2.5, 8.0) * pixelRatio;
    gl_PointSize *= 1.0 + ripple * 0.3;
    vec3 proteinColor = mix(vec3(0.30, 0.50, 1.0), vec3(0.40, 0.90, 0.92), smoothstep(-1.6, 1.6, position.z));
    vec3 structureColor = mix(sceneColor, proteinColor, proteinBlend);
    pointColor = mix(structureColor * (0.80 + 0.20 * sin(position.z * 2.3 + position.x)), vec3(1.0, 0.64, 0.22), ligandGlow);
    pointColor *= 1.0 + ripple * 0.43;
    vec3 lightInk = mix(vec3(0.34, 0.40, 0.52), vec3(0.17, 0.29, 0.48), proteinBlend);
    lightInk = mix(lightInk, vec3(0.66, 0.29, 0.04), ligandGlow);
    pointColor = mix(pointColor, lightInk * (1.0 - ripple * 0.26), lightTheme);
  }
`;

const fragmentShader = `
  uniform float lightTheme;
  uniform float structureBlend;
  varying vec3 pointColor;
  varying float ligandGlow;

  void main() {
    float radius = length(gl_PointCoord - vec2(0.5));
    float halo = 1.0 - smoothstep(0.08, 0.50, radius);
    float core = 1.0 - smoothstep(0.04, 0.27, radius);
    float opacity = mix(1.0, mix(0.38, 0.84, structureBlend), lightTheme);
    gl_FragColor = vec4(pointColor, (0.22 * halo + mix(0.48, 0.67, ligandGlow) * core) * opacity);
  }
`;

function ScrollScene() {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const themeIsLight = useRef(false);
  const scrollTarget = useRef({ colony: 0, ribbon: 0 });
  const mix = useRef({ colony: 0, ribbon: 0 });
  const { dust, colony, protein, positions, uniforms, colonyColor, dustColor } = useMemo(() => {
    const dust = makeDust();
    const dustColor = new THREE.Color('#4fcdb1');
    return {
      dust,
      colony: makeColony(),
      protein: makeProteinScene(),
      positions: dust.slice(),
      uniforms: {
        pixelRatio: { value: 1 },
        proteinBlend: { value: 0 },
        lightTheme: { value: 0 },
        structureBlend: { value: 0 },
        viewportAspect: { value: 1 },
        pointerStrength: { value: 0 },
        pointerPosition: { value: new THREE.Vector2() },
        sceneColor: { value: dustColor.clone() },
      },
      dustColor,
      colonyColor: new THREE.Color('#71e9a4'),
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const updateTheme = () => { themeIsLight.current = root.dataset.theme === 'light'; };
    const themeObserver = new MutationObserver(updateTheme);
    themeObserver.observe(root, { attributeFilter: ['data-theme'] });
    updateTheme();

    const clearPointer = () => { pointer.current.active = false; };
    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        clearPointer();
        return;
      }
      const current = pointer.current;
      current.x = event.clientX / root.clientWidth * 2 - 1;
      current.y = 1 - event.clientY / window.innerHeight * 2;
      current.active = true;
    };
    const handleDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') clearPointer();
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('blur', clearPointer);
    root.addEventListener('pointerleave', clearPointer);

    return () => {
      themeObserver.disconnect();
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('blur', clearPointer);
      root.removeEventListener('pointerleave', clearPointer);
    };
  }, []);

  useEffect(() => {
    const research = document.getElementById('research');
    const publications = document.getElementById('publications');
    if (!research || !publications) return;

    const sectionBlend = (section: HTMLElement) => {
      const distance = section.getBoundingClientRect().top / window.innerHeight;
      return 1 - smoothstep(distance, 0.16, 0.96);
    };
    const update = () => {
      scrollTarget.current.colony = sectionBlend(research);
      scrollTarget.current.ribbon = sectionBlend(publications);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      observer.disconnect();
    };
  }, []);

  useFrame((state, delta) => {
    if (!points.current || !material.current) return;

    const cloud = points.current;
    const sceneUniforms = material.current.uniforms;
    const blend = mix.current;
    const step = Math.min(delta, 0.18);
    blend.colony = damp(blend.colony, scrollTarget.current.colony, 5, step);
    blend.ribbon = damp(blend.ribbon, scrollTarget.current.ribbon, 5, step);

    for (let i = 0; i < positions.length; i++) {
      positions[i] = lerp(lerp(dust[i], colony[i], blend.colony), protein.positions[i], blend.ribbon);
    }

    cloud.geometry.attributes.position.needsUpdate = true;
    const wide = state.size.width >= 768;
    const time = state.clock.elapsedTime;
    const colonyOffset = wide ? 0.32 : -0.8;
    const ribbonOffset = wide ? 3.8 : 2.3;
    cloud.position.x = wide ? state.viewport.width * lerp(0.15 * blend.colony, 0.25, blend.ribbon) : 0;
    cloud.position.y = Math.sin(time * 0.5) * 0.22 + lerp(colonyOffset * blend.colony, ribbonOffset, blend.ribbon);
    cloud.rotation.y = Math.sin(time * 0.33) * 0.32;
    cloud.rotation.z = Math.sin(time * 0.2) * 0.05;
    cloud.scale.setScalar(lerp(wide ? 1 : lerp(1, 0.63, blend.colony), 0.61, blend.ribbon));
    sceneUniforms.pixelRatio.value = state.gl.getPixelRatio();
    sceneUniforms.proteinBlend.value = blend.ribbon;
    sceneUniforms.viewportAspect.value = state.size.width / Math.max(1, state.size.height);
    const cursor = pointer.current;
    sceneUniforms.pointerPosition.value.set(cursor.x, cursor.y);
    sceneUniforms.pointerStrength.value = damp(sceneUniforms.pointerStrength.value, cursor.active ? 1 : 0, 11, step);
    sceneUniforms.lightTheme.value = Number(themeIsLight.current);
    sceneUniforms.structureBlend.value = Math.max(blend.colony, blend.ribbon);
    material.current.blending = themeIsLight.current ? THREE.NormalBlending : THREE.AdditiveBlending;
    sceneUniforms.sceneColor.value.copy(dustColor).lerp(colonyColor, blend.colony);
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} usage={THREE.DynamicDrawUsage} />
        <bufferAttribute attach="attributes-ligand" args={[protein.ligand, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

export default function ParticleBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 opacity-80 motion-reduce:hidden">
      <Canvas
        camera={{ position: [0, 0, 17], fov: 48 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        fallback={<div />}
      >
        <ScrollScene />
      </Canvas>
    </div>
  );
}
