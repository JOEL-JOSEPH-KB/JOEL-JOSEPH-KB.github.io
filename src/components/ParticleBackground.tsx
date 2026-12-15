import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Explorer } from './Playground';
import * as THREE from 'three';

const cellCount = 32;
const pointsPerCell = 120;
const pointCount = cellCount * pointsPerCell;
const { damp, clamp } = THREE.MathUtils;

const total = pointCount + 1100;

function makeDust() {
  const spread = [38, 22, 12];
  return Float32Array.from({ length: total * 3 }, (_, index) => (Math.random() - 0.5) * spread[index % 3]);
}

function makeColony() {
  const positions = new Float32Array(total * 3);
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
  const positions = new Float32Array(total * 3);
  const ligand = new Float32Array(total);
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
  uniform float pixelRatio, lightTheme, viewportAspect, pointerStrength;
  uniform float focus, age, play, swirl, pull, waveAge, clockTime;
  uniform vec2 fieldPosition, waveOrigin;
  uniform int scene;
  uniform vec3 cameraPose;
  uniform float travel, time, mobile;
  uniform vec2 pointerPosition;
  attribute vec3 colony, protein;
  attribute float ligand;
  varying vec3 ink;
  varying float intensity;

  mat2 rotate2(float a) {
    return mat2(cos(a), sin(a), -sin(a), cos(a));
  }

  void main() {
    float id = float(gl_VertexID);
    float seed = fract(id * 0.618034);
    float width = viewportAspect * 15.14;
    float enter = smoothstep(1.0, 1.94, travel);
    float fold = smoothstep(2.55, 3.02, travel);
    float finish = smoothstep(4.1, 4.97, travel);
    float dna = 1.0 - enter + finish;
    float docking = smoothstep(3.05, 3.92, travel);
    float zoom = smoothstep(0.0, 1.0, travel);
    float size = 5.0;
    vec3 p;

    // Each half contains a backbone and half of every base pair.
    float indexInStrand = mod(id, 1920.0);
    float side = step(1920.0, id);
    float rung = step(1200.0, indexInStrand);
    float u = mix(indexInStrand / 1200.0, floor((indexInStrand-1200.0)/24.0)/30.0, rung);
    float along = mix(1.0, (mod(indexInStrand,24.0)+0.5)/24.0, rung);
    float phase = 18.85*u + travel*4.8 + time*0.23 + side*3.14159;
    float pulse = pow(0.5 + 0.5*cos(12.57*u - time*1.22 - travel*5.0), 12.0);
    float radius = (2.25 + zoom*0.8 - mobile*0.95) * along;
    float y = (u-0.5)*27.0;
    vec3 helix = vec3(radius*cos(phase), y, radius*sin(phase));
    helix.x += 0.85*sin(y*0.4+travel*2.5);
    helix.xy = rotate2(-0.58 + zoom*0.91 - finish*0.88 + mobile*0.22)*helix.xy;
    helix.x += width*(0.215 + 0.088*zoom - 0.12*mobile);
    helix += position * (0.003 + 0.012*step(0.82,seed)) * (1.0-rung);

    // Move the colony across the alternating project cards.
    float sweep = smoothstep(2.0,2.58,travel);
    vec3 cells = colony * (1.15 + 0.42*sweep - 0.44*mobile);
    cells.xy = rotate2(0.09*time + sweep*1.6)*cells.xy;
    cells.x += width*0.22*cos(sweep*6.28)*(1.0-mobile);
    cells.y += sin(time*0.6 + floor(id/120.0))*0.28;
    vec3 ribbon = protein;
    ribbon += ligand*(1.0-docking)*vec3(3.8,2.3,2.5);
    ribbon.xz = rotate2(0.32*sin(time*0.4)+1.6*(1.0-docking))*ribbon.xz;
    ribbon.xy = rotate2(-0.25+0.12*sin(time*0.36))*ribbon.xy;
    ribbon *= mix(1.65,0.88,docking)*(1.0-0.42*mobile);
    ribbon.x += width*0.28*docking;
    ribbon.y += 3.65*docking + 0.25*sin(time*0.5);

    float burst = 4.0*(enter*(1.0-enter)+fold*(1.0-fold)+finish*(1.0-finish));
    p = mix(mix(cells,ribbon,fold),helix,dna);
    vec3 scatter = position*vec3(0.24,0.38,0.58);
    scatter.xy = rotate2(travel*4.0 + seed*2.0)*scatter.xy;
    p += burst*scatter;
    float gold = ligand*fold*(1.0-finish);
    vec3 strandColor = mix(vec3(0.11,1.0,0.66), vec3(0.15,0.73,1.0),side);
    vec3 structure = mix(vec3(0.23,0.96,0.63),vec3(0.37,0.56,1.0),fold);
    structure = mix(structure,vec3(0.38,1.0,0.97),smoothstep(-1.0,2.2,p.z));
    ink = mix(mix(structure,strandColor,dna),vec3(1.0,0.56,0.12),gold);
    ink += dna*pulse*0.32;
    intensity = mix(0.65, (0.65+0.55*pulse)*(1.0-0.49*rung),dna);
    intensity *= 0.46+0.54*smoothstep(-2.0,2.0,p.z);
    size += dna*(pulse*3.0 + 5.0*step(0.967,seed)) + gold*1.6;

    // Separate the two strands in a local window around the pointer.
    vec2 aspect = vec2(viewportAspect,1.0);
    vec2 helixScreen = helix.xy * 2.246 / (17.0-helix.z);
    float unzip = pointerStrength * (1.0-smoothstep(0.06,0.52,length(helixScreen-pointerPosition*aspect)));
    p.xy += dna * unzip * (side-0.5) * rotate2(-0.58+zoom*0.91-finish*0.88+mobile*0.22) * vec2(1.9,0.0);

    if (focus > 0.001 && id < 3840.0) {
      vec3 model = helix;
      model.x -= width*(0.215 + 0.088*zoom - 0.12*mobile);
      model *= 0.27;
      model.xy = rotate2(-0.58)*model.xy;
      vec3 tint = strandColor;
      float shine = 0.72;
      float bead = 5.8;
      float t = age;
      float f = id/3840.0;
      float a = id*2.39996;
      if (scene == 1) {
        float bind = smoothstep(0.1,1.7,t);
        model = protein + ligand*(1.0-bind)*vec3(3.6,2.6,2.4);
        model.xz = rotate2(0.4*sin(t*0.6))*model.xz;
        tint = mix(mix(vec3(0.24,0.51,1.0),vec3(0.23,1.0,0.96),smoothstep(-1.4,1.3,model.z)),vec3(1.0,0.58,0.1),ligand);
        shine += ligand*0.3 + bind*exp(-2.0*length(model))*0.6;
      } else if (scene == 2) {
        // Nested capsule, membrane and coiled nucleoid.
        float h = fract(f*2.0)*2.0-1.0;
        float shell = step(0.5,f);
        float r = (1.26+shell*0.58)*sqrt(max(0.0,1.0-pow(abs(h),6.0)));
        model = vec3(h*(3.6+0.58*shell),r*cos(a),r*sin(a));
        tint = mix(vec3(1.0,0.6,0.13),vec3(0.25,0.92,0.92),shell);
        shine = 0.76-0.33*shell;
        if (id < 480.0) {
          float k = id/480.0;
          model = vec3(4.9*k-2.45,0.59*sin(k*39.0)+0.22*sin(k*121.0),0.6*cos(k*39.0));
          tint = vec3(1.0,0.91,0.56);
        }
        model.yz = rotate2(t*0.38)*model.yz;
        model.xy = rotate2(0.48)*model.xy;
      } else if (scene == 3) {
        float part = floor(u*3.0)-1.0;
        float cut = smoothstep(0.25,1.65,t);
        model = vec3(1.27*along*cos(phase),y*0.32,1.27*along*sin(phase));
        model.x += part*cut*1.4;
        model.y += part*cut*0.86;
        model.xy = rotate2(-0.89)*model.xy;
        tint = mix(tint,vec3(1.0,0.53,0.16),cut*(1.0-smoothstep(0.0,0.032,abs(fract(3.0*u+0.5)-0.5))));
        shine *= 1.0-0.53*rung;
      } else if (scene == 4) {
        // Eleven twisted beta strands dissolve into a layered graph.
        float row = fract(f*11.0);
        float angle = (floor(f*11.0)+0.72*row+0.32*seed)*0.5712 + t*0.45;
        model = vec3(2.25*cos(angle),6.0*row-3.0,2.25*sin(angle));
        model.xy = rotate2(0.36)*model.xy;
        tint = mix(vec3(0.1,0.7,0.55),vec3(0.65,1.0,0.21),smoothstep(-2.0,2.0,model.z));
        float graph = smoothstep(0.1,0.86,-cos(t*1.3));
        float edge = floor(id/30.0);
        float layer = mod(edge,4.0);
        float s = mod(id,30.0)/29.0;
        float src = mod(floor(edge/4.0),6.0)-2.5;
        float dst = mod(floor(edge/24.0)+src+2.5,6.0)-2.5;
        vec3 net = vec3((layer+s-2.0)*1.95,mix(src,dst,s),0.6*sin(layer+s));
        model = mix(model,net,graph);
        tint = mix(tint,vec3(0.57,0.44,1.0),graph);
        shine = mix(shine,0.27+0.7*step(0.96,cos(6.283*s))+0.7*pow(max(0.0,cos(6.283*(s-t))),18.0),graph);
      } else if (scene == 5) {
        float cell = floor(id/120.0);
        float cycle = 0.5-0.5*cos(t*1.5);
        float density = smoothstep(0.35,0.92,cycle);
        model = colony*(0.92-0.27*cycle);
        model.xy = rotate2(t*0.13)*model.xy;
        float wave = smoothstep(0.42,0.93,cycle-0.1*sin(cell));
        tint = mix(vec3(0.07,0.71,0.63),vec3(0.59,1.0,0.3),wave);
        shine = 0.42+wave*0.65;
        if (mod(id,120.0)<20.0) {
          float life = fract(seed+t*0.49);
          model += life*vec3(cos(a),sin(a),sin(id))*1.9;
          tint = vec3(0.96,0.87,0.23);
          shine = (1.0-life)*(0.96+density);
          bead = 8.0;
        }
      }
      model.xz = rotate2(cameraPose.y)*model.xz;
      model.yz = rotate2(cameraPose.x)*model.yz;
      model *= mix(min(0.98,width*0.043),min(0.89,width*0.078)*cameraPose.z,play);
      model.x += (1.0-play)*width*0.245*(mod(float(scene),2.0)*2.0-1.0);
      p = mix(mix(p,scatter,play),model,focus) + scatter*focus*(1.0-focus)*2.0;
      ink = mix(ink,tint,focus);
      intensity = mix(intensity,shine*(0.8+0.2*sin(model.z)),focus);
      size = mix(size,bead,focus);
      gold = mix(gold,float(scene == 1)*ligand,focus);
    }

    // A separate depth layer stays dispersed through all transitions.
    if (id >= 3840.0) {
      p = position;
      p.x *= max(1.0,viewportAspect*0.58);
      p.y = mod(p.y+11.0+travel*(2.0+0.32*p.z)+time*0.12,22.0)-11.0;
      p.x += sin(time*0.25+id)*0.4;
      ink = vec3(0.26,0.88,0.83);
      intensity = 0.12+0.21*seed;
      size = 2.0+seed*4.0;
      gold = 0.0;
    }

    // The scroll scene spirals through a ring and unfolds into the selected model.
    float gate = sin(3.14159265*play);
    float orbit = 6.283185*fract(id*0.381966) + play*5.0;
    vec3 ring = vec3(cos(orbit),sin(orbit),0.0)*(2.45 + seed*0.8);
    ring.z = position.z*0.27;
    p = mix(p,ring,gate*gate);
    p.xy = rotate2(2.1*gate)*p.xy;
    ink = mix(ink,vec3(0.28,0.91,1.0),gate*0.77);
    size += gate*2.0;
    p.z = min(p.z,15.0);
    vec4 view = modelViewMatrix*vec4(p,1.0);
    gl_Position = projectionMatrix*view;
    vec2 screen = gl_Position.xy/gl_Position.w;

    vec2 offset = (screen-pointerPosition)*aspect;
    float ripple = (1.0-smoothstep(0.0,0.3,length(offset)))*pointerStrength;
    gl_Position.xy += offset/aspect * ripple*0.65*(1.0-focus)*gl_Position.w;
    if (play > 0.001) {
      vec2 delta = (screen-fieldPosition)*aspect;
      float range = exp(-1.65*dot(delta,delta));
      vec2 twist = rotate2(swirl*range*(4.8+sin(clockTime*3.0)))*delta;
      vec2 displaced = twist*(1.0-pull*range*0.98)-delta;
      vec2 radial = (screen-waveOrigin)*aspect;
      float radius = length(radial);
      float front = radius-waveAge*2.1;
      float wave = exp(-32.0*front*front)*max(0.0,1.0-waveAge*0.58);
      displaced += radial/max(0.03,radius)*wave*0.43;
      gl_Position.xy += play*displaced/aspect*gl_Position.w;
      float energy = max(wave,range*max(pull,swirl))*play;
      ink = mix(ink,vec3(1.0,0.72,0.21),energy);
      intensity += energy*0.5;
      size += energy*5.0;
    }
    gl_PointSize = clamp(size*17.0/-view.z,1.5,14.0)*pixelRatio;
    float margin = smoothstep(0.32,0.91,abs(screen.x));
    intensity *= mix(1.0,0.26+0.52*margin,mobile*(1.0-play));
    intensity *= 1.0 + ripple*0.8;
    ink = mix(ink,mix(vec3(0.12,0.25,0.42),vec3(0.7,0.32,0.08),gold),lightTheme);
    intensity *= 1.0-lightTheme*0.43;
  }
`;

const fragmentShader = `
  varying vec3 ink;
  varying float intensity;
  void main() {
    float r = length(gl_PointCoord-0.5);
    float glow = 0.26*(1.0-smoothstep(0.0,0.5,r));
    float core = 0.84*(1.0-smoothstep(0.05,0.25,r));
    gl_FragColor = vec4(ink,(glow+core)*intensity);
  }
`;

function ScrollScene({ explorer }: { explorer: Explorer }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const themeIsLight = useRef(false);
  const lastPulse = useRef(0);
  const scrollTarget = useRef(0);
  const { dust, colony, protein, uniforms } = useMemo(() => ({
    dust: makeDust(),
    colony: makeColony(),
    protein: makeProteinScene(),
    uniforms: {
      pixelRatio: { value: 1 },
      time: { value: 0 },
      travel: { value: 0 },
      scene: { value: 0 },
      age: { value: 0 },
      play: { value: 0 },
      fieldPosition: { value: new THREE.Vector2() },
      waveOrigin: { value: new THREE.Vector2() },
      waveAge: { value: 3 },
      clockTime: { value: 0 },
      swirl: { value: 0 },
      pull: { value: 0 },
      focus: { value: 0 },
      cameraPose: { value: new THREE.Vector3(0, 0, 1) },
      mobile: { value: 0 },
      lightTheme: { value: 0 },
      viewportAspect: { value: 1 },
      pointerStrength: { value: 0 },
      pointerPosition: { value: new THREE.Vector2() },
    },
  }), []);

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
    const sections = ['home', 'about', 'research', 'skills', 'publications', 'awards']
      .map(id => document.getElementById(id))
      .filter((node): node is HTMLElement => !!node);

    // A unit of travel spans one section, including expanded research cards.
    const update = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      let progress = 0;
      for (let i = 1; i < sections.length; i++) {
        const start = sections[i - 1].getBoundingClientRect().top;
        const end = Math.min(sections[i].getBoundingClientRect().top, maxScroll - window.scrollY);
        progress += clamp(-start / Math.max(1, end - start), 0, 1);
      }
      scrollTarget.current = progress;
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
    if (!material.current) return;
    const sceneUniforms = material.current.uniforms;
    const step = Math.min(delta, 0.1);
    const field = explorer.field.current;
    const motionStep = field.paused ? 0 : step;
    sceneUniforms.clockTime.value += step;
    sceneUniforms.waveAge.value += step;
    if (field.pulse !== lastPulse.current) {
      lastPulse.current = field.pulse;
      sceneUniforms.waveAge.value = 0;
      sceneUniforms.waveOrigin.value.set(field.x,field.y);
    }
    sceneUniforms.fieldPosition.value.set(field.x,field.y);
    sceneUniforms.swirl.value = damp(sceneUniforms.swirl.value, Number(field.tool === 2), 9, step);
    sceneUniforms.pull.value = damp(sceneUniforms.pull.value, Number(field.tool === 1), 9, step);
    const target = explorer.scene ?? explorer.project;
    const show = explorer.active || target !== 0;
    if (show && target !== sceneUniforms.scene.value && sceneUniforms.focus.value < 0.06) {
      sceneUniforms.scene.value = target;
      sceneUniforms.age.value = 0;
    }
    const matched = show && sceneUniforms.scene.value === target;
    if (matched) sceneUniforms.age.value += motionStep;
    else if (sceneUniforms.focus.value < 0.06) sceneUniforms.age.value = 0;
    sceneUniforms.focus.value = damp(sceneUniforms.focus.value, Number(matched), matched ? 7 : 15, step);
    sceneUniforms.play.value = clamp(sceneUniforms.play.value + (explorer.active ? 1 : -1) * step * 1.18, 0, 1);
    const pose = sceneUniforms.cameraPose.value;
    const { x, y, zoom } = explorer.camera.current;
    pose.set(damp(pose.x, x, 14, step), damp(pose.y, y, 14, step), damp(pose.z, zoom, 14, step));
    sceneUniforms.travel.value = damp(sceneUniforms.travel.value, scrollTarget.current, 9, step);
    sceneUniforms.time.value += motionStep;
    sceneUniforms.mobile.value = Number(state.size.width < 768);
    sceneUniforms.pixelRatio.value = state.gl.getPixelRatio();
    sceneUniforms.viewportAspect.value = state.size.width / Math.max(1, state.size.height);
    const cursor = pointer.current;
    sceneUniforms.pointerPosition.value.set(cursor.x, cursor.y);
    sceneUniforms.pointerStrength.value = damp(sceneUniforms.pointerStrength.value, cursor.active ? 1 : 0, 11, step);
    sceneUniforms.lightTheme.value = Number(themeIsLight.current);
    material.current.blending = themeIsLight.current ? THREE.NormalBlending : THREE.AdditiveBlending;
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[dust, 3]} />
        <bufferAttribute attach="attributes-colony" args={[colony, 3]} />
        <bufferAttribute attach="attributes-protein" args={[protein.positions, 3]} />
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

export default function ParticleBackground({ explorer }: { explorer: Explorer }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 opacity-80 motion-reduce:hidden">
      <Canvas
        camera={{ position: [0, 0, 17], fov: 48 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        fallback={<div />}
      >
        <ScrollScene explorer={explorer} />
      </Canvas>
    </div>
  );
}
