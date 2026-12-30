import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildTextures } from './textures.js';

// ============================================================================
// 1. DADOS TÉCNICOS DOS 11 SETORES (20,0 m × 25,0 m = 500 m² — ACARÁ, PARÁ)
// ============================================================================
const SECTORS = [
  {
    id: 1, name: 'Pomar Agroflorestal', short: 'Pomar', area: '150 m²', dims: '15,0 × 10,0 m', phase: 1, color: '#2d8a4e',
    bounds: { x0: -10, x1: 5, z0: -12.5, z1: -2.5 }, labelPos: [-2.5, 5.4, -7.8],
    cam: { pos: [4.2, 8.2, 5.8], target: [-2.5, 1.5, -7.5] },
    summary: 'SAF compacta em 4 estratos verticais posicionada ao Norte/NO para não sombrear a horta nem a mandioca.',
    items: [
      'Alto: 1 coco-anão, 1 abacate enxertado, 1 taperebá, 2 pupunhas sem espinho, 2 touceiras açaí BRS Pará',
      'Médio: 4 touceiras banana, 2 cupuaçus BRS Carimbó, 3 mamoeiros, 1 goiabeira',
      'Baixo: 3 cacaus clonais, 2 aceroleiras, 1 limoeiro',
      'Rasteiras: 25–30 abacaxis pérola + maracujás + cobertura morta'
    ],
    production: '~220 a 380 kg/ano de frutas (a partir do ano 2–3).',
    alert: 'Podar 2×/ano (maio e novembro) para abrir luz; toda biomassa cortada vira cobertura morta.'
  },
  {
    id: 2, name: 'Viveiro de Peixes', short: 'Peixes', area: '25 m²', dims: '5,0 × 5,0 m (tanque 4,6 × 3,6 m)', phase: 2, color: '#2c8fa8',
    bounds: { x0: 5, x1: 10, z0: -12.5, z1: -7.5 }, labelPos: [7.5, 2.5, -10.0],
    cam: { pos: [1.5, 5.0, -3.2], target: [7.5, 0.5, -10.0] },
    summary: 'Tanque de alvenaria rebocada (~20 m³ úteis, 1,25 m prof.) com água reflexiva em tempo real e tela anti-predadores.',
    items: [
      'Espécie: Tambaqui (Colossoma macropomum) — rústico e ideal p/ quintal',
      'Estocagem conservadora: 30 a 40 juvenis (1,5–2 peixes/m³)',
      'Entrada elevada com queda d’água + drenagem direcionada ao pomar',
      'Ração flutuante 2×/dia + até 15% de frutas maduras do pomar'
    ],
    production: '42 a 65 kg de tambaqui por ciclo (8–10 meses).',
    alert: 'Nunca retornar água do viveiro para o poço. A drenagem alimenta apenas açaizeiros e bananeiras.'
  },
  {
    id: 3, name: 'Compostagem e Minhocário', short: 'Composto', area: '12 m²', dims: '4,0 × 3,0 m', phase: 1, color: '#8f653f',
    bounds: { x0: 6, x1: 10, z0: -6.5, z1: -3.5 }, labelPos: [8.0, 2.8, -5.0],
    cam: { pos: [1.8, 3.8, -1.8], target: [8.0, 0.9, -5.0] },
    summary: 'Estação coberta contra chuvas fortes com 3 baias de pallet (1 m³ cada) + minhocário de 3 caixas.',
    items: [
      'Baia 1: folhas secas, palha e papelão (Carbono)',
      'Baia 2: mistura ativa 3:1 (folhas + esterco de aves + cozinha crua)',
      'Baia 3: composto curtido e peneirado (60–90 dias)',
      'Minhocário: húmus sólido + biofertilizante líquido (diluir 1:10)'
    ],
    production: 'Converte 100% dos resíduos orgânicos em adubo nobre.',
    alert: 'PROIBIDO aplicar esterco fresco de galinha ou codorna em hortaliças cruas.'
  },
  {
    id: 4, name: 'Galinheiro e Piquete', short: 'Galinheiro', area: '65 m²', dims: '6,5 × 10,0 m', phase: 1, color: '#b87a3d',
    bounds: { x0: 3.5, x1: 10, z0: -2.5, z1: 7.5 }, labelPos: [6.8, 3.5, 2.2],
    cam: { pos: [-2.8, 5.8, 10.6], target: [6.8, 1.0, 2.5] },
    summary: 'Abrigo elevado em madeira regional (12 m²) com caibros, beirais largos + piquete cercado sombreado (53 m²).',
    items: [
      '10 galinhas poedeiras (Embrapa 051, Isa Brown ou caipira melhorada)',
      '4 ninhos, 2,5–3 m de poleiros, comedouro e bebedouro suspensos',
      'Tela galvanizada 1,8 m enterrada 30 cm contra predadores',
      'Calha + tambor azul de água da chuva (Fase 3)'
    ],
    production: '200 a 240 ovos/mês (~6–8 ovos/dia na média anual).',
    alert: 'Acesso totalmente bloqueado à horta e ao viveiro de mudas.'
  },
  {
    id: 5, name: 'Criação de Codornas', short: 'Codornas', area: '8 m²', dims: '4,0 × 2,0 m', phase: 2, color: '#c46b72',
    bounds: { x0: 6, x1: 10, z0: 9.5, z1: 11.5 }, labelPos: [8.0, 2.8, 10.5],
    cam: { pos: [3.2, 3.3, 16.5], target: [8.0, 1.0, 10.5] },
    summary: 'Módulo independente coberto e protegido contra calor/chuva para 15 a 20 codornas japonesas.',
    items: [
      'Bateria metálica 2 andares (~450–500 cm²/ave)',
      'Bebedouros automáticos tipo nipple + comedouro anti-desperdício',
      'Bandejas deslizantes coletoras de esterco (limpeza a cada 1–2 dias)',
      'Piso inclinado para coleta limpa de ovos'
    ],
    production: '350 a 480 ovos/mês (~12–16/dia) · Ração: ~12–18 kg/mês.',
    alert: 'Sombrite lateral nas tardes quentes; esterco vai direto para a composteira.'
  },
  {
    id: 6, name: 'Mandioca e Tubérculos', short: 'Mandioca', area: '65 m²', dims: '10,0 × 6,5 m', phase: 1, color: '#b69049',
    bounds: { x0: -8, x1: 2, z0: -2.0, z1: 4.5 }, labelPos: [-3.0, 2.4, 1.2],
    cam: { pos: [2.2, 6.2, 10.4], target: [-3.0, 0.7, 1.2] },
    summary: 'Área ensolarada central dedicada a carboidratos e energia básica com rotação e consórcio.',
    items: [
      'Macaxeira mansa (28 m²): 28–32 manivas',
      'Batata-doce (12 m²): 35–40 ramas em leirões elevados',
      'Cará (6 m²) e Inhame (6 m²) tutorados em bambu',
      'Consórcio Milho + Feijão-caupi + Abóbora (13 m²)'
    ],
    production: '60–95 kg macaxeira + 25–35 kg batata-doce + 30–42 kg cará/inhame.',
    alert: 'Priorize macaxeira mansa. Nunca descarte manipueira perto do poço, aves ou peixes!'
  },
  {
    id: 7, name: 'Meliponário (Abelhas)', short: 'Meliponário', area: '10 m²', dims: '2,0 × 5,0 m', phase: 2, color: '#d4a331',
    bounds: { x0: -10, x1: -8, z0: -2.0, z1: 3.0 }, labelPos: [-9.0, 2.8, 0.5],
    cam: { pos: [-2.8, 3.3, 4.2], target: [-9.0, 1.1, 0.5] },
    summary: 'Abrigo estreito em zona calma (borda Oeste) com entradas voltadas ao sol da manhã (Leste).',
    items: [
      'Uruçu-amarela, Uruçu-cinzenta/Tiúba e Jataí',
      'Início com 3 caixas INPA (Fase 2), até 6 caixas (Fase 3)',
      'Copinho anti-formiga em TODOS os suportes individuais',
      'Pasto melífero: alfavaca, cosmos, acerola e cupuaçu'
    ],
    production: 'Polinização contínua + 2 a 5 kg de mel/ano (ano 2+).',
    alert: 'Origem legal (CONAMA 496/2020). Não use Jandaíra (nativa do semiárido).'
  },
  {
    id: 8, name: 'Horta e Temperos', short: 'Horta', area: '45 m²', dims: '9,0 × 5,0 m (8 canteiros)', phase: 1, color: '#4ea34b',
    bounds: { x0: -10, x1: -1, z0: 5.5, z1: 10.5 }, labelPos: [-5.5, 2.7, 8.0],
    cam: { pos: [0.5, 5.2, 15.8], target: [-5.5, 0.7, 8.0] },
    summary: '8 canteiros elevados (30–40 cm) com borda de madeira texturizada, cobertura morta e gotejamento.',
    items: [
      'Verduras: couve, jambu, chicória-do-Pará, vinagreira, alface tropical, ora-pro-nóbis',
      'Legumes: quiabo, maxixe, abóbora, pepino, berinjela, pimentão, tomate adaptado',
      'Temperos: coentro, cebolinha, alfavaca, pimentas, gengibre, cúrcuma, hortelã',
      'Sombrite 50% parcial removível sobre folhosas'
    ],
    production: '18 a 30 kg/mês de hortaliças e temperos frescos.',
    alert: 'Escalonar alface e coentro a cada 15 dias e rotacionar solanáceas.'
  },
  {
    id: 9, name: 'Poço, Reservatório e Apoio', short: 'Poço / Apoio', area: '10 m²', dims: '5,0 × 2,0 m', phase: 1, color: '#3e84b8',
    bounds: { x0: -10, x1: -5, z0: 10.5, z1: 12.5 }, labelPos: [-7.5, 4.1, 11.5],
    cam: { pos: [-2.6, 4.5, 18.2], target: [-7.5, 1.5, 11.5] },
    summary: 'Cota mais alta (SO) garantindo proteção sanitária total da água subterrânea.',
    items: [
      'Poço com laje sanitária 1,5 × 1,5 m e tampa vedada (Fase 1)',
      'Torre: caixa 2.000 L produção (Fase 2) + 1.000 L potável (Fase 3)',
      'Bancada limpa de processamento/secagem (Fase 3)',
      'Tambores herméticos de ração e ferramentas'
    ],
    production: 'Autonomia de ~3 dias (~1.030 L/dia total).',
    alert: 'Tratar água de beber (cloração + filtro de barro) e realizar análise anual.'
  },
  {
    id: 10, name: 'Viveiro de Mudas', short: 'Mudas', area: '10 m²', dims: '5,0 × 2,0 m', phase: 1, color: '#4e8a64',
    bounds: { x0: -4.5, x1: 0.5, z0: 10.5, z1: 12.5 }, labelPos: [-2.0, 2.5, 11.5],
    cam: { pos: [0.5, 3.6, 17.6], target: [-2.0, 0.8, 11.5] },
    summary: 'Berçário coberto com sombrite 50% e 2 bancadas elevadas junto ao ponto de água.',
    items: [
      'Mudas próprias de hortaliças, mamão, maracujá e pimentas',
      'Protege contra chuvas fortes e sol equatorial',
      'Reaproveita bandejas e embalagens perfuradas'
    ],
    production: 'Autonomia de mudas para escalonamento contínuo.',
    alert: 'Manter bancadas a 0,80 m para evitar lesmas e encharcamento.'
  },
  {
    id: 11, name: 'Caminhos e Convivência', short: 'Convivência', area: '100 m²', dims: 'Acesso Sul + corredores + pergolado', phase: 1, color: '#b8946e',
    bounds: { x0: 0.2, x1: 3.3, z0: 2.2, z1: 5.5 }, labelPos: [1.75, 3.1, 3.85],
    cam: { pos: [4.2, 4.4, 11.2], target: [1.9, 1.1, 3.85] },
    summary: 'Circulação funcional em terra batida/cascalho, portão de tábuas ao Sul e pergolado de maracujá.',
    items: [
      'Entrada principal ao Sul com portão duplo de madeira',
      'Corredores de 1,0–1,4 m drenados para carrinho de mão',
      'Pergolado central (Fase 3) coberto com maracujá-azedo e banco familiar'
    ],
    production: 'Sombra produtiva, flores para abelhas e descanso.',
    alert: 'Micro-valetas levam o excesso das chuvas ao pomar Norte.'
  }
];

const CAM_PRESETS = {
  overview: { pos: [15.0, 18.5, 27.5], target: [0.0, 0.7, 0.2] },
  eye:      { pos: [2.2, 1.85, 16.4],  target: [-0.8, 1.5, -2.5] },
  top:      { pos: [0.0, 35.0, 0.6],   target: [0.0, 0.0, 0.0] },
  horta:    SECTORS[7].cam,
  pomar:    SECTORS[0].cam,
  aves:     { pos: [-1.5, 6.6, 13.5],  target: [7.2, 0.9, 5.2] },
  peixes:   SECTORS[1].cam,
  abelhas:  SECTORS[6].cam,
  apoio:    { pos: [14.5, 16.0, 22.0], target: [0.2, 1.0, 3.2] }
};

// ============================================================================
// 2. RENDERER, HDRI PROCEDURAL (PMREM) E PÓS-PROCESSAMENTO (BLOOM)
// ============================================================================
const canvas = document.getElementById('sceneCanvas');
const viewport = document.getElementById('viewport');
const fallbackEl = document.getElementById('fallback');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  fallbackEl.style.display = 'flex';
  document.getElementById('fallbackMsg').textContent = err.message || 'Falha ao iniciar WebGL.';
  throw err;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xc9e2f2, 0.0105);

const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.2, 190);
camera.position.set(...CAM_PRESETS.overview.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(...CAM_PRESETS.overview.target);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 3.2;
controls.maxDistance = 56;
controls.update();

// Post-processing composer (Ultra mode)
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.19, 0.55, 0.88);
const outputPass = new OutputPass();
composer.addPass(renderPass);
composer.addPass(bloomPass);
composer.addPass(outputPass);

// Procedural Sky Dome
const skyUniforms = {
  topColor: { value: new THREE.Color(0x3a82cc) },
  horizonColor: { value: new THREE.Color(0xd5ebfa) },
  sunDir: { value: new THREE.Vector3(0.6, 0.72, 0.35).normalize() },
  sunColor: { value: new THREE.Color(0xfff4d6) }
};
const skyShaderMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: skyUniforms,
  vertexShader: `
    varying vec3 vDir;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vDir = normalize(wp.xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 topColor, horizonColor, sunDir, sunColor;
    varying vec3 vDir;
    void main() {
      float h = clamp(vDir.y, 0.0, 1.0);
      vec3 col = mix(horizonColor, topColor, pow(h, 0.52));
      float d = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
      col += sunColor * (pow(d, 260.0) * 1.45 + pow(d, 10.0) * 0.18);
      if (vDir.y < 0.0) col = mix(horizonColor * 0.75, vec3(0.24, 0.32, 0.19), clamp(-vDir.y * 4.0, 0.0, 1.0));
      gl_FragColor = vec4(col, 1.0);
    }
  `
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(130, 32, 20), skyShaderMat));

// Procedural HDRI Environment Generator via PMREMGenerator
const pmremGen = new THREE.PMREMGenerator(renderer);
pmremGen.compileEquirectangularShader();
let currentEnvRT = null;
function updateProceduralHDRI(topHex, horHex, sunPos, sunHex) {
  const envScene = new THREE.Scene();
  const envSky = new THREE.Mesh(
    new THREE.SphereGeometry(20, 16, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        topColor: { value: new THREE.Color(topHex) },
        horizonColor: { value: new THREE.Color(horHex) },
        sunDir: { value: new THREE.Vector3(...sunPos).normalize() },
        sunColor: { value: new THREE.Color(sunHex) }
      },
      vertexShader: skyShaderMat.vertexShader,
      fragmentShader: skyShaderMat.fragmentShader
    })
  );
  envScene.add(envSky);
  const nextRT = pmremGen.fromScene(envScene, 0.035);
  if (currentEnvRT) currentEnvRT.dispose();
  currentEnvRT = nextRT;
  scene.environment = currentEnvRT.texture;
  scene.environmentIntensity = 0.72;
}

// Lights
const hemiLight = new THREE.HemisphereLight(0xc2e2ff, 0x5d4b31, 0.65);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4dc, 2.35);
sunLight.position.set(18, 24, 12);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 75;
sunLight.shadow.camera.left = -20;
sunLight.shadow.camera.right = 20;
sunLight.shadow.camera.top = 20;
sunLight.shadow.camera.bottom = -20;
sunLight.shadow.bias = -0.00045;
sunLight.shadow.normalBias = 0.022;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0x9ed2ff, 0.28);
fillLight.position.set(-16, 10, -14);
scene.add(fillLight);

// Soft drifting tropical clouds
const clouds = [];
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, metalness: 0, transparent: true, opacity: 0.84 });
for (let i = 0; i < 9; i++) {
  const g = new THREE.Group();
  for (let p = 0; p < 4; p++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(2.3 + p * 0.35, 10, 8), cloudMat);
    puff.scale.set(1.55, 0.52, 1.15);
    puff.position.set((p - 1.5) * 2.1, (p % 2) * 0.45, (p % 3 - 1) * 0.85);
    g.add(puff);
  }
  g.position.set(-46 + i * 12.5, 26 + (i % 3) * 3.5, -38 - (i % 2) * 14);
  clouds.push(g);
  scene.add(g);
}

// ============================================================================
// 3. TEXTURAS PBR, MATERIAIS E HELPERS
// ============================================================================
const tex = buildTextures();

const mat = {
  grass: new THREE.MeshStandardMaterial({ map: tex.grass, roughness: 0.92, metalness: 0 }),
  soil: new THREE.MeshStandardMaterial({ map: tex.soil.map, bumpMap: tex.soil.bumpMap, bumpScale: 0.055, roughness: 0.95 }),
  mulch: new THREE.MeshStandardMaterial({ map: tex.mulch.map, bumpMap: tex.mulch.bumpMap, bumpScale: 0.065, roughness: 0.94 }),
  path: new THREE.MeshStandardMaterial({ map: tex.path.map, bumpMap: tex.path.bumpMap, bumpScale: 0.045, roughness: 0.9 }),
  wood: new THREE.MeshStandardMaterial({ map: tex.wood.map, bumpMap: tex.wood.bumpMap, bumpScale: 0.045, roughness: 0.82 }),
  woodDark: new THREE.MeshStandardMaterial({ map: tex.wood.map, bumpMap: tex.wood.bumpMap, bumpScale: 0.045, color: 0xa88f76, roughness: 0.86 }),
  woodLight: new THREE.MeshStandardMaterial({ map: tex.wood.map, color: 0xe6c391, roughness: 0.78 }),
  roofFiber: new THREE.MeshStandardMaterial({ map: tex.roofFiber.map, bumpMap: tex.roofFiber.bumpMap, bumpScale: 0.09, roughness: 0.78, side: THREE.DoubleSide }),
  roofClay: new THREE.MeshStandardMaterial({ map: tex.roofClay.map, bumpMap: tex.roofClay.bumpMap, bumpScale: 0.09, roughness: 0.76, side: THREE.DoubleSide }),
  concrete: new THREE.MeshStandardMaterial({ map: tex.concrete.map, bumpMap: tex.concrete.bumpMap, bumpScale: 0.055, roughness: 0.86 }),
  wire: new THREE.MeshStandardMaterial({ map: tex.wire, transparent: true, alphaTest: 0.08, opacity: 0.86, side: THREE.DoubleSide, metalness: 0.65, roughness: 0.4 }),
  sombrite: new THREE.MeshStandardMaterial({ map: tex.sombrite, transparent: true, side: THREE.DoubleSide, roughness: 0.92, depthWrite: false }),
  plasticBlue: new THREE.MeshStandardMaterial({ color: 0x1b74c7, roughness: 0.22, metalness: 0.08 }),
  plasticBlueLight: new THREE.MeshStandardMaterial({ color: 0x2b92e6, roughness: 0.22, metalness: 0.08 }),
  pvc: new THREE.MeshStandardMaterial({ color: 0xf1f5f7, roughness: 0.3, metalness: 0.04 }),
  metal: new THREE.MeshStandardMaterial({ color: 0xc5ccd4, roughness: 0.28, metalness: 0.82 }),
  darkPlastic: new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.38, metalness: 0.1 }),
  redPlastic: new THREE.MeshStandardMaterial({ color: 0xd9382e, roughness: 0.34 }),
  trunk: new THREE.MeshStandardMaterial({ map: tex.bark.map, bumpMap: tex.bark.bumpMap, bumpScale: 0.06, roughness: 0.92 }),
  palmTrunk: new THREE.MeshStandardMaterial({ map: tex.bark.map, bumpMap: tex.bark.bumpMap, bumpScale: 0.04, color: 0xc2b29e, roughness: 0.88 }),
  bamboo: new THREE.MeshStandardMaterial({ color: 0xb99a62, roughness: 0.68 }),
  palmFrond: new THREE.MeshStandardMaterial({ map: tex.palmFrondAlpha, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.62 }),
  bananaLeaf: new THREE.MeshStandardMaterial({ map: tex.bananaLeafAlpha, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.48 }),
  waterPipe: new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65, roughness: 0.25 }),
  drainPipe: new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.65, roughness: 0.25 })
};

function leafMat(hex, rough = 0.68) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: 0, side: THREE.DoubleSide });
}
function groundY(x, z) {
  const tx = THREE.MathUtils.clamp((10 - x) / 20, 0, 1);
  const tz = THREE.MathUtils.clamp((z + 12.5) / 25, 0, 1);
  return 0.34 * (tx * 0.55 + tz * 0.45);
}

let seed = 92026;
function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

const phaseObjects = [];
const swayingLeaves = [];
const pickables = [];

function makeSectorGroup(sectorId, phase = 1) {
  const g = new THREE.Group();
  g.userData.sectorId = sectorId;
  scene.add(g);
  phaseObjects.push({ obj: g, phase, sectorId });
  return g;
}
function addMesh(parent, geo, material, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  if (parent.userData.sectorId) m.userData.sectorId = parent.userData.sectorId;
  parent.add(m);
  return m;
}
function addGroundPatch(parent, x0, x1, z0, z1, material, yOff = 0.015) {
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const geo = new THREE.PlaneGeometry(w, d, 6, 6);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, groundY(cx + pos.getX(i), cz + pos.getZ(i)) + yOff);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.position.set(cx, 0, cz); m.receiveShadow = true;
  if (parent.userData.sectorId) m.userData.sectorId = parent.userData.sectorId;
  parent.add(m);
  return m;
}

SECTORS.forEach(s => {
  const b = s.bounds;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(b.x1 - b.x0, b.z1 - b.z0), new THREE.MeshBasicMaterial({ visible: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set((b.x0 + b.x1) / 2, groundY((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2) + 0.12, (b.z0 + b.z1) / 2);
  m.userData.sectorId = s.id;
  scene.add(m); pickables.push(m);
});

const selOutline = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x34d399 }));
selOutline.visible = false; scene.add(selOutline);

// ============================================================================
// 4. TERRENO, GRAMA 3D INSTANCIADA (2.200 TUFOS), MATA E CERCA
// ============================================================================
(function buildEnvironment() {
  const env = new THREE.Group(); scene.add(env);

  const tGeo = new THREE.PlaneGeometry(120, 120, 38, 38);
  tGeo.rotateX(-Math.PI / 2);
  const pos = tGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, groundY(pos.getX(i), pos.getZ(i)) - 0.02);
  tGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(tGeo, mat.grass);
  terrain.receiveShadow = true; env.add(terrain);

  addGroundPatch(env, -10, 10, -12.5, 12.5, new THREE.MeshStandardMaterial({ map: tex.grass, color: 0xc2d49e, roughness: 0.94 }), 0.004);
  addGroundPatch(env, 0.3, 4.3, 12.5, 22.0, mat.path, 0.012);
  addGroundPatch(env, -38, 38, 21.5, 25.5, mat.path, 0.01);

  // Amazon secondary forest backdrop
  const fMats = [leafMat(0x285c2b, 0.85), leafMat(0x316e32, 0.82), leafMat(0x1f4d24, 0.88)];
  const addBgTree = (x, z, s) => {
    const y = groundY(x, z), g = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.24 * s, 3.0 * s, 7), mat.trunk);
    tr.position.y = 1.5 * s; g.add(tr);
    const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.85 * s, 1), fMats[Math.floor(rand() * fMats.length)]);
    c1.scale.set(1.12, 0.88, 1.05); c1.position.y = 3.4 * s; g.add(c1);
    const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.28 * s, 1), fMats[Math.floor(rand() * fMats.length)]);
    c2.position.set(0.95 * s, 2.9 * s, 0.5 * s); g.add(c2);
    g.position.set(x, y, z); env.add(g);
  };
  for (let i = 0; i < 36; i++) addBgTree(-34 + i * 2.0 + (rand() - 0.5), -16.5 - rand() * 11, 1.2 + rand() * 1.45);
  for (let i = 0; i < 15; i++) {
    addBgTree(-14.5 - rand() * 10, -14 + i * 2.4, 1.1 + rand() * 1.15);
    addBgTree(14.5 + rand() * 10, -14 + i * 2.4, 1.1 + rand() * 1.15);
  }

  // Perimeter wooden fence posts + wires
  const postGeo = new THREE.CylinderGeometry(0.055, 0.068, 1.45, 7);
  for (let x = -10; x <= 10; x += 2.5) {
    addMesh(env, postGeo, mat.woodDark, x, groundY(x, -12.5) + 0.72, -12.5);
    if (x < 0.75 || x > 3.75) addMesh(env, postGeo, mat.woodDark, x, groundY(x, 12.5) + 0.72, 12.5);
  }
  for (let z = -10; z <= 10; z += 2.5) {
    addMesh(env, postGeo, mat.woodDark, -10, groundY(-10, z) + 0.72, z);
    addMesh(env, postGeo, mat.woodDark, 10, groundY(10, z) + 0.72, z);
  }
  const addWireSpan = (x0, z0, x1, z1, h) => {
    const c = new THREE.LineCurve3(new THREE.Vector3(x0, groundY(x0, z0) + h, z0), new THREE.Vector3(x1, groundY(x1, z1) + h, z1));
    addMesh(env, new THREE.TubeGeometry(c, 1, 0.014, 5, false), mat.metal, 0, 0, 0, false);
  };
  [0.45, 0.85, 1.25].forEach(h => {
    addWireSpan(-10, -12.5, 10, -12.5, h); addWireSpan(-10, -12.5, -10, 12.5, h);
    addWireSpan(10, -12.5, 10, 12.5, h); addWireSpan(-10, 12.5, 0.8, 12.5, h); addWireSpan(3.7, 12.5, 10, 12.5, h);
  });

  // 2.200 3D Grass Tufts (crossed planes via InstancedMesh!)
  const isClear = (x, z) => {
    if (x > 0.6 && x < 3.6 && z > -2.7 && z < 21.8) return true; // main spine + road
    if (x > -8.2 && x < 6.2 && z > -2.95 && z < -1.8) return true; // cross path
    if (x > -8.3 && x < 3.5 && z > 4.35 && z < 5.65) return true; // cassava-horta path
    if (x > 3.3 && x < 10.1 && z > 7.4 && z < 9.6) return true; // south east path
    if (x > -10.1 && x < -0.9 && z > 5.4 && z < 10.6) return true; // horta
    if (x > -10.1 && x < 0.6 && z > 10.4 && z < 12.6) return true; // well/nursery
    if (x > 4.9 && x < 10.1 && z > -12.6 && z < -7.4) return true; // fish pond
    if (x > 5.9 && x < 10.1 && z > -6.6 && z < -3.4) return true; // compost
    if (x > 5.9 && x < 10.1 && z > 9.4 && z < 11.6) return true; // quail
    if (x > -8.1 && x < 2.1 && z > -2.1 && z < 4.6) return true; // cassava
    if (x > 3.4 && x < 10.1 && z > -2.6 && z < 7.6) return true; // chicken paddock
    return false;
  };
  const gGeo = new THREE.PlaneGeometry(0.46, 0.34);
  gGeo.translate(0, 0.16, 0);
  const gMat = new THREE.MeshStandardMaterial({ map: tex.grassBlade, alphaTest: 0.38, side: THREE.DoubleSide, roughness: 0.85 });
  const maxTufts = 2200;
  const grassInst = new THREE.InstancedMesh(gGeo, gMat, maxTufts);
  grassInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  let placed = 0;
  for (let attempt = 0; attempt < 5200 && placed < maxTufts; attempt++) {
    const x = (rand() - 0.5) * 44, z = (rand() - 0.5) * 44;
    if (isClear(x, z)) continue;
    const s = 0.72 + rand() * 0.78;
    const ry = rand() * Math.PI;
    const y = groundY(x, z) - 0.01;
    dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.set(s, s * (0.85 + rand() * 0.45), s);
    dummy.updateMatrix();
    grassInst.setMatrixAt(placed, dummy.matrix);
    cTmp.setHSL(0.24 + (rand() - 0.5) * 0.05, 0.42 + rand() * 0.18, 0.46 + rand() * 0.18);
    grassInst.setColorAt(placed, cTmp);
    placed++;
    if (placed < maxTufts && Math.abs(x) < 12 && Math.abs(z) < 14) {
      dummy.rotation.set(0, ry + Math.PI / 2, 0); dummy.updateMatrix();
      grassInst.setMatrixAt(placed, dummy.matrix);
      grassInst.setColorAt(placed, cTmp);
      placed++;
    }
  }
  grassInst.count = placed;
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  env.add(grassInst);

  // 260 Laterite pebbles & fallen dry leaves bordering walkways
  const pGeo = new THREE.DodecahedronGeometry(0.06, 0);
  const pMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const pebInst = new THREE.InstancedMesh(pGeo, pMat, 260);
  for (let i = 0; i < 260; i++) {
    const onSpine = i < 120;
    const x = onSpine ? (rand() > 0.5 ? 0.8 + rand() * 0.35 : 3.05 + rand() * 0.35) : (-9.5 + rand() * 19);
    const z = onSpine ? (-2 + rand() * 14) : (-2.8 + rand() * 10);
    dummy.position.set(x, groundY(x, z) + 0.025, z);
    dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    dummy.scale.set(0.7 + rand() * 1.1, 0.4 + rand() * 0.4, 0.7 + rand() * 1.1);
    dummy.updateMatrix();
    pebInst.setMatrixAt(i, dummy.matrix);
    cTmp.setHex(i % 2 ? 0x9c7b52 : 0x7c6347);
    pebInst.setColorAt(i, cTmp);
  }
  pebInst.instanceMatrix.needsUpdate = true;
  if (pebInst.instanceColor) pebInst.instanceColor.needsUpdate = true;
  env.add(pebInst);
})();

// ============================================================================
// 5. FÁBRICAS DE PLANTAS AMAZÔNICAS (FRONDES PINADAS RECORTADAS REAIS!)
// ============================================================================
function createCurvedFrondGeo(length = 2.1, width = 0.78, droop = 1.05) {
  const geo = new THREE.PlaneGeometry(length, width, 8, 2);
  geo.translate(length / 2, 0, 0);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const t = THREE.MathUtils.clamp(x / length, 0, 1);
    const archY = Math.sin(t * Math.PI * 0.78) * 0.62 - t * t * droop;
    const vFold = Math.abs(z) * 0.16;
    pos.setY(i, archY - vFold);
  }
  geo.computeVertexNormals();
  return geo;
}
const frondGeoAcai = createCurvedFrondGeo(2.15, 0.92, 1.1);
const frondGeoCoco = createCurvedFrondGeo(3.0, 1.12, 1.42);
const frondGeoBanana = createCurvedFrondGeo(1.85, 0.88, 0.68);
const frondGeoPapaya = createCurvedFrondGeo(1.08, 0.52, 0.34);
const frondGeoPine = createCurvedFrondGeo(0.46, 0.15, -0.18);

const matLeafMid = leafMat(0x3f9642, 0.64);
const matLeafDark = leafMat(0x2f7d3a, 0.66);
const matLeafBright = leafMat(0x63b843, 0.6);

function addCrown(parent, x, y, z, geo, material, count, swayAmp = 0.045) {
  const crown = new THREE.Group();
  crown.position.set(x, y, z);
  for (let i = 0; i < count; i++) {
    const f = new THREE.Mesh(geo, material);
    f.rotation.y = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.25;
    f.rotation.z = (rand() - 0.5) * 0.18;
    f.castShadow = true; f.receiveShadow = true;
    crown.add(f);
  }
  parent.add(crown);
  swayingLeaves.push({ obj: crown, baseRotZ: 0, baseRotX: 0, phase: rand() * 6.28, amp: swayAmp });
  return crown;
}

function addAcaiClump(parent, cx, cz, stems = 3) {
  const gy = groundY(cx, cz);
  for (let s = 0; s < stems; s++) {
    const a = (s / stems) * Math.PI * 2 + 0.4;
    const ox = cx + Math.cos(a) * 0.28, oz = cz + Math.sin(a) * 0.28, h = 4.6 + s * 0.8;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ox, gy, oz),
      new THREE.Vector3(ox + Math.cos(a) * 0.22, gy + h * 0.52, oz + Math.sin(a) * 0.22),
      new THREE.Vector3(ox + Math.cos(a) * 0.42, gy + h, oz + Math.sin(a) * 0.42)
    ]);
    addMesh(parent, new THREE.TubeGeometry(curve, 10, 0.072, 7, false), mat.palmTrunk);
    const top = curve.getPoint(1);
    addMesh(parent, new THREE.SphereGeometry(0.18, 8, 6), leafMat(0x2a1638, 0.5), top.x + 0.16, top.y - 0.34, top.z + 0.12);
    addMesh(parent, new THREE.SphereGeometry(0.15, 8, 6), leafMat(0x341c45, 0.5), top.x - 0.15, top.y - 0.42, top.z - 0.1);
    addCrown(parent, top.x, top.y, top.z, frondGeoAcai, mat.palmFrond, 9, 0.055);
  }
}

function addCoconut(parent, cx, cz) {
  const gy = groundY(cx, cz);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(cx, gy, cz),
    new THREE.Vector3(cx - 0.42, gy + 2.4, cz + 0.28),
    new THREE.Vector3(cx - 0.58, gy + 4.8, cz + 0.45),
    new THREE.Vector3(cx - 0.3, gy + 6.6, cz + 0.35)
  ]);
  addMesh(parent, new THREE.TubeGeometry(curve, 12, 0.16, 9, false), mat.palmTrunk);
  const top = curve.getPoint(1), cocoMat = leafMat(0x5b9433, 0.45);
  for (let c = 0; c < 5; c++) addMesh(parent, new THREE.SphereGeometry(0.15, 8, 7), cocoMat, top.x + Math.cos(c * 1.25) * 0.22, top.y - 0.25, top.z + Math.sin(c * 1.25) * 0.22);
  addCrown(parent, top.x, top.y, top.z, frondGeoCoco, mat.palmFrond, 11, 0.06);
}

function addPupunha(parent, cx, cz) {
  const gy = groundY(cx, cz);
  for (let s = 0; s < 2; s++) {
    const ox = cx + (s ? 0.34 : -0.18), oz = cz + (s ? 0.18 : -0.12), h = s ? 4.4 : 5.5;
    addMesh(parent, new THREE.CylinderGeometry(0.08, 0.115, h, 8), mat.trunk, ox, gy + h / 2, oz);
    addMesh(parent, new THREE.SphereGeometry(0.2, 8, 6), leafMat(0xd95f26, 0.45), ox + 0.18, gy + h - 0.38, oz);
    addCrown(parent, ox, gy + h, oz, frondGeoAcai, mat.palmFrond, 8, 0.05);
  }
}

function addBanana(parent, cx, cz) {
  const gy = groundY(cx, cz);
  for (let s = 0; s < 2; s++) {
    const ox = cx + (s ? 0.34 : -0.12), oz = cz + (s ? 0.18 : -0.12), h = s ? 1.85 : 2.55;
    addMesh(parent, new THREE.CylinderGeometry(0.105, 0.145, h, 8), leafMat(0x6b8f3e, 0.78), ox, gy + h / 2, oz);
    if (s === 0) {
      addMesh(parent, new THREE.CylinderGeometry(0.12, 0.17, 0.62, 7), leafMat(0x73b038, 0.5), ox + 0.28, gy + h - 0.68, oz + 0.2);
      addMesh(parent, new THREE.ConeGeometry(0.09, 0.22, 6), leafMat(0x6e2036, 0.55), ox + 0.28, gy + h - 1.08, oz + 0.2).rotation.x = Math.PI;
    }
    addCrown(parent, ox, gy + h, oz, frondGeoBanana, mat.bananaLeaf, 7, 0.05);
  }
}

function addBroadTree(parent, cx, cz, trunkH, radius, leafHex, fruitHex = null, cauliflory = false) {
  const gy = groundY(cx, cz);
  addMesh(parent, new THREE.CylinderGeometry(0.12, 0.19, trunkH, 8), mat.trunk, cx, gy + trunkH / 2, cz);
  const fMat = leafMat(leafHex, 0.74);
  const canopy = new THREE.Group();
  canopy.position.set(cx, gy + trunkH + radius * 0.28, cz);
  const main = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), fMat);
  main.scale.set(1.08, 0.82, 1.0); main.castShadow = true; main.receiveShadow = true; canopy.add(main);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + 0.4;
    const sub = new THREE.Mesh(new THREE.IcosahedronGeometry(radius * 0.62, 1), fMat);
    sub.position.set(Math.cos(a) * radius * 0.52, -radius * 0.1, Math.sin(a) * radius * 0.52);
    sub.castShadow = true; sub.receiveShadow = true; canopy.add(sub);
  }
  parent.add(canopy);
  swayingLeaves.push({ obj: canopy, baseRotZ: 0, baseRotX: 0, phase: rand() * 6.28, amp: 0.02 });
  if (fruitHex) {
    const frMat = new THREE.MeshStandardMaterial({ color: fruitHex, roughness: 0.4 });
    if (cauliflory) {
      for (let k = 0; k < 5; k++) {
        const a = k * 1.26;
        addMesh(parent, new THREE.SphereGeometry(0.085, 7, 6), frMat, cx + Math.cos(a) * 0.18, gy + 0.68 + (k % 3) * 0.3, cz + Math.sin(a) * 0.18).scale.set(0.85, 1.55, 0.85);
      }
    } else {
      for (let k = 0; k < 6; k++) addMesh(parent, new THREE.SphereGeometry(0.11, 7, 6), frMat, cx + Math.cos(k * 1.05) * radius * 0.68, gy + trunkH + 0.15 + (k % 2) * 0.35, cz + Math.sin(k * 1.05) * radius * 0.64);
    }
  }
}

function addPapaya(parent, cx, cz) {
  const gy = groundY(cx, cz);
  addMesh(parent, new THREE.CylinderGeometry(0.06, 0.095, 2.7, 7), leafMat(0x8e8669, 0.85), cx, gy + 1.35, cz);
  for (let k = 0; k < 5; k++) addMesh(parent, new THREE.SphereGeometry(0.085, 7, 6), leafMat(k % 2 ? 0xeaa925 : 0x73ab38, 0.45), cx + Math.cos(k * 1.25) * 0.12, gy + 2.15 + (k % 2) * 0.18, cz + Math.sin(k * 1.25) * 0.12).scale.y = 1.35;
  addCrown(parent, cx, gy + 2.7, cz, frondGeoPapaya, mat.palmFrond, 8, 0.04);
}
function addPineapple(parent, cx, cz, hasFruit = true) {
  const gy = groundY(cx, cz);
  addCrown(parent, cx, gy + 0.05, cz, frondGeoPine, matLeafMid, 8, 0.015);
  if (hasFruit) addMesh(parent, new THREE.SphereGeometry(0.095, 7, 6), leafMat(0xdea02a, 0.65), cx, gy + 0.25, cz).scale.y = 1.45;
}

// ============================================================================
// 6. OS 11 SETORES (COM ÁGUA REFLEXIVA REAL E DETALHES ESTRUTURAIS)
// ============================================================================
// 1. Pomar
(function buildPomar() {
  const p1 = makeSectorGroup(1, 1), p2 = makeSectorGroup(1, 2);
  addGroundPatch(p1, -9.9, 4.9, -12.4, -2.55, mat.mulch, 0.014);
  addBanana(p1, -8.3, -4.7); addBanana(p1, -5.8, -8.5); addBanana(p1, 0.8, -4.9); addBanana(p1, -2.2, -9.8);
  addPapaya(p1, -6.4, -3.7); addPapaya(p1, -0.6, -3.8); addPapaya(p1, 2.2, -3.7);
  addBroadTree(p1, -4.5, -3.8, 0.9, 0.88, 0x3b8a3b, 0xd6362b);
  addBroadTree(p1, -1.6, -3.6, 0.85, 0.82, 0x42943f, 0xd9382d);
  addBroadTree(p1, 3.6, -4.0, 0.95, 0.9, 0x45993b, 0x9ec930);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) addPineapple(p1, -0.2 + r * 0.78, -6.0 - c * 0.68, (r + c) % 2 === 0);
  for (let m = 0; m < 4; m++) {
    const mx = -3.0 + m * 2.2, my = groundY(mx, -12.3);
    addMesh(p1, new THREE.IcosahedronGeometry(0.55, 1), matLeafMid, mx, my + 1.0, -12.3).scale.set(1.25, 0.8, 0.55);
    addMesh(p1, new THREE.SphereGeometry(0.08, 7, 6), leafMat(0xf2c922, 0.35), mx + 0.18, my + 1.12, -12.05);
  }
  addCoconut(p2, -8.5, -10.8);
  addBroadTree(p2, -5.6, -10.8, 2.8, 2.15, 0x2c6e34, 0x7da638);
  addBroadTree(p2, 2.4, -10.8, 2.6, 1.9, 0x3a8234, 0xebb52d);
  addPupunha(p2, -2.5, -11.4); addPupunha(p2, 0.2, -11.3);
  addAcaiClump(p2, -3.5, -7.2, 3); addAcaiClump(p2, 3.8, -8.5, 4);
  addBroadTree(p2, -7.3, -7.8, 1.35, 1.3, 0x316e32, 0x6e4c2b);
  addBroadTree(p2, -4.4, -6.0, 1.35, 1.22, 0x2e6930, 0x704d2c);
  addBroadTree(p2, -8.6, -6.4, 1.1, 0.95, 0x3a7a36, 0xe09a26, true);
  addBroadTree(p2, -6.0, -5.5, 1.05, 0.92, 0x3d7f38, 0xe09a26, true);
  addBroadTree(p2, -2.4, -6.2, 1.05, 0.92, 0x367534, 0xd98a22, true);
  addBroadTree(p2, 3.4, -6.2, 1.35, 1.2, 0x418a3d, 0xcf6e46);
})();

// 2. Viveiro de Peixes com Water (Reflexo Planar Real!)
let realWater, pondWaterY = 0;
const pondCenter = [7.5, -10.0], ripples = [];
(function buildPeixes() {
  const g = makeSectorGroup(2, 2);
  addGroundPatch(g, 5.0, 10.0, -12.5, -7.5, mat.path, 0.015);
  const cx = pondCenter[0], cz = pondCenter[1], gy = groundY(cx, cz);
  pondWaterY = gy + 0.44;

  const w = 4.6, d = 3.6, th = 0.24, h = 0.56;
  addMesh(g, new THREE.BoxGeometry(w, h, th), mat.concrete, cx, gy + h / 2, cz + d / 2 - th / 2);
  addMesh(g, new THREE.BoxGeometry(w, h, th), mat.concrete, cx, gy + h / 2, cz - d / 2 + th / 2);
  addMesh(g, new THREE.BoxGeometry(th, h, d), mat.concrete, cx - w / 2 + th / 2, gy + h / 2, cz);
  addMesh(g, new THREE.BoxGeometry(th, h, d), mat.concrete, cx + w / 2 - th / 2, gy + h / 2, cz);
  addMesh(g, new THREE.BoxGeometry(w - 0.35, 0.1, d - 0.35), leafMat(0x284534, 0.95), cx, gy + 0.05, cz, false);

  realWater = new Water(new THREE.PlaneGeometry(w - 0.44, d - 0.44), {
    textureWidth: 512,
    textureHeight: 512,
    waterNormals: tex.waterNormals,
    sunDirection: new THREE.Vector3(0.6, 0.72, 0.35).normalize(),
    sunColor: 0xfff5de,
    waterColor: 0x2c5c3b,
    distortionScale: 1.35,
    fog: true
  });
  realWater.rotation.x = -Math.PI / 2;
  realWater.position.set(cx, pondWaterY, cz);
  realWater.userData.sectorId = 2;
  g.add(realWater);

  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.11, 0.15, 22),
      new THREE.MeshBasicMaterial({ color: 0xe6f7ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(cx + 1.42, pondWaterY + 0.02, cz - 0.3);
    ring.userData.phase = i * 0.25;
    ripples.push(ring); g.add(ring);
  }

  [[-2.2, -1.7], [2.2, -1.7], [2.2, 1.7], [-2.2, 1.7]].forEach(([ox, oz]) => {
    addMesh(g, new THREE.CylinderGeometry(0.042, 0.048, 1.0, 6), mat.woodDark, cx + ox, gy + h + 0.5, cz + oz);
  });
  addMesh(g, new THREE.PlaneGeometry(4.4, 3.4), mat.wire, cx, gy + h + 0.96, cz, false).rotation.x = -Math.PI / 2;

  addMesh(g, new THREE.CylinderGeometry(0.045, 0.045, 1.05, 8), mat.pvc, cx + 2.45, gy + 0.52, cz - 0.3);
  addMesh(g, new THREE.CylinderGeometry(0.045, 0.045, 0.65, 8), mat.pvc, cx + 2.15, gy + 1.05, cz - 0.3).rotation.z = Math.PI / 2;
  const jetCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(cx + 1.85, gy + 1.03, cz - 0.3),
    new THREE.Vector3(cx + 1.56, gy + 1.0, cz - 0.3),
    new THREE.Vector3(cx + 1.42, pondWaterY, cz - 0.3)
  );
  addMesh(g, new THREE.TubeGeometry(jetCurve, 10, 0.036, 7, false), new THREE.MeshPhysicalMaterial({ color: 0xe8f8ff, transparent: true, opacity: 0.82, roughness: 0.08, clearcoat: 1 }), 0, 0, 0, false);

  addMesh(g, new THREE.CylinderGeometry(0.055, 0.055, 1.25, 8), mat.pvc, cx - 2.65, gy + 0.25, cz).rotation.z = Math.PI / 2 + 0.14;
  addGroundPatch(g, 3.9, 5.2, cz - 0.35, cz + 0.35, leafMat(0x337a52, 0.9), 0.02);
  addMesh(g, new THREE.BoxGeometry(1.35, 0.07, 0.36), mat.wood, cx - 0.3, gy + 0.34, cz + 2.15);
  addMesh(g, new THREE.BoxGeometry(0.12, 0.34, 0.3), mat.woodDark, cx - 0.8, gy + 0.17, cz + 2.15);
  addMesh(g, new THREE.BoxGeometry(0.12, 0.34, 0.3), mat.woodDark, cx + 0.2, gy + 0.17, cz + 2.15);
  addMesh(g, new THREE.CylinderGeometry(0.16, 0.13, 0.34, 12), mat.pvc, cx - 1.3, gy + 0.17, cz + 2.1);
})();

// 3. Compostagem (Fase 1)
(function buildCompost() {
  const g = makeSectorGroup(3, 1);
  addGroundPatch(g, 6, 10, -6.5, -3.5, mat.path, 0.015);
  const gy = groundY(8, -5);
  [0x9e7d47, 0x574029, 0x2e2115].forEach((col, i) => {
    const cx = 6.8 + i * 1.05, h = 0.72 - i * 0.1;
    addMesh(g, new THREE.BoxGeometry(0.06, 0.92, 0.94), mat.wood, cx - 0.46, gy + 0.46, -5.45);
    addMesh(g, new THREE.BoxGeometry(0.06, 0.92, 0.94), mat.wood, cx + 0.46, gy + 0.46, -5.45);
    addMesh(g, new THREE.BoxGeometry(0.96, 0.92, 0.06), mat.woodDark, cx, gy + 0.46, -5.92);
    addMesh(g, new THREE.BoxGeometry(0.86, h, 0.82), leafMat(col, 0.95), cx, gy + h / 2, -5.45);
    addMesh(g, new THREE.SphereGeometry(0.42, 8, 6), leafMat(col, 0.95), cx, gy + h, -5.45).scale.y = 0.35;
  });
  [[6.2, -6.1], [9.8, -6.1], [6.2, -4.65], [9.8, -4.65]].forEach(([px, pz]) => {
    const h = pz < -5.5 ? 2.15 : 1.75;
    addMesh(g, new THREE.CylinderGeometry(0.055, 0.065, h, 7), mat.woodDark, px, groundY(px, pz) + h / 2, pz);
  });
  // Rafters under roof
  for (let i = 0; i < 4; i++) addMesh(g, new THREE.BoxGeometry(0.07, 0.09, 1.95), mat.woodDark, 6.45 + i * 1.03, gy + 1.88, -5.35).rotation.x = 0.24;
  addMesh(g, new THREE.BoxGeometry(4.1, 0.08, 2.05), mat.roofFiber, 8.0, gy + 1.96, -5.35).rotation.x = 0.24;
  for (let t = 0; t < 3; t++) addMesh(g, new THREE.BoxGeometry(0.62, 0.25, 0.45), mat.darkPlastic, 6.75, gy + 0.34 + t * 0.27, -4.05);
  addMesh(g, new THREE.BoxGeometry(0.56, 0.2, 0.4), mat.woodDark, 6.75, gy + 0.1, -4.05);
  addMesh(g, new THREE.BoxGeometry(0.72, 0.26, 0.46), mat.metal, 8.85, gy + 0.36, -4.15);
  addMesh(g, new THREE.CylinderGeometry(0.18, 0.18, 0.07, 12), mat.darkPlastic, 9.26, gy + 0.18, -4.15).rotation.x = Math.PI / 2;
})();

// 4. Galinheiro e Piquete (Fase 1 + calha Fase 3)
(function buildGalinheiro() {
  const g1 = makeSectorGroup(4, 1), g3 = makeSectorGroup(4, 3);
  addGroundPatch(g1, 3.5, 10.0, -2.5, 7.5, mat.mulch, 0.014);
  const cx = 6.75, cz = -0.35, gy = groundY(cx, cz);
  addMesh(g1, new THREE.BoxGeometry(4.0, 0.28, 3.0), mat.woodDark, cx, gy + 0.14, cz);
  addMesh(g1, new THREE.BoxGeometry(4.0, 0.68, 0.12), mat.wood, cx, gy + 0.62, cz - 1.44);
  addMesh(g1, new THREE.BoxGeometry(4.0, 0.68, 0.12), mat.wood, cx, gy + 0.62, cz + 1.44);
  addMesh(g1, new THREE.BoxGeometry(0.12, 0.68, 3.0), mat.wood, cx - 1.94, gy + 0.62, cz);
  addMesh(g1, new THREE.BoxGeometry(0.12, 0.68, 3.0), mat.wood, cx + 1.94, gy + 0.62, cz);
  [[cx - 1.92, cz - 1.42], [cx + 1.92, cz - 1.42], [cx - 1.92, cz + 1.42], [cx + 1.92, cz + 1.42]].forEach(([px, pz]) => {
    addMesh(g1, new THREE.BoxGeometry(0.12, 2.22, 0.12), mat.woodDark, px, gy + 1.4, pz);
  });
  addMesh(g1, new THREE.PlaneGeometry(3.84, 1.22), mat.wire, cx, gy + 1.56, cz + 1.44, false);
  addMesh(g1, new THREE.PlaneGeometry(3.84, 1.22), mat.wire, cx, gy + 1.56, cz - 1.44, false);
  addMesh(g1, new THREE.BoxGeometry(0.7, 0.48, 1.15), mat.woodLight, cx + 1.35, gy + 0.72, cz - 0.85);
  addMesh(g1, new THREE.CylinderGeometry(0.12, 0.18, 0.36, 10), mat.redPlastic, cx - 0.8, gy + 0.46, cz + 0.3);
  addMesh(g1, new THREE.CylinderGeometry(0.11, 0.17, 0.32, 10), mat.pvc, cx - 0.2, gy + 0.44, cz + 0.3);
  // Roof ridge beam + corrugated panels
  addMesh(g1, new THREE.BoxGeometry(5.25, 0.12, 0.12), mat.woodDark, cx, gy + 3.08, cz);
  addMesh(g1, new THREE.BoxGeometry(5.2, 0.08, 2.45), mat.roofFiber, cx, gy + 2.66, cz + 1.0).rotation.x = 0.4;
  addMesh(g1, new THREE.BoxGeometry(5.2, 0.08, 2.45), mat.roofFiber, cx, gy + 2.66, cz - 1.0).rotation.x = -0.4;

  for (let z = 1.15; z <= 7.5; z += 1.58) {
    addMesh(g1, new THREE.CylinderGeometry(0.052, 0.058, 1.75, 6), mat.woodDark, 3.5, groundY(3.5, z) + 0.88, z);
    addMesh(g1, new THREE.CylinderGeometry(0.052, 0.058, 1.75, 6), mat.woodDark, 10.0, groundY(10.0, z) + 0.88, z);
  }
  for (let x = 5.1; x < 10.0; x += 1.65) addMesh(g1, new THREE.CylinderGeometry(0.052, 0.058, 1.75, 6), mat.woodDark, x, groundY(x, 7.5) + 0.88, 7.5);
  addMesh(g1, new THREE.PlaneGeometry(6.35, 1.7), mat.wire, 3.5, groundY(3.5, 4.3) + 0.86, 4.32, false).rotation.y = Math.PI / 2;
  addMesh(g1, new THREE.PlaneGeometry(6.5, 1.7), mat.wire, 6.75, groundY(6.75, 7.5) + 0.86, 7.5, false);
  addBanana(g1, 8.9, 5.9);

  addMesh(g3, new THREE.CylinderGeometry(0.055, 0.055, 5.2, 8), mat.pvc, cx, gy + 2.15, cz + 2.08).rotation.z = Math.PI / 2;
  addMesh(g3, new THREE.CylinderGeometry(0.042, 0.042, 1.25, 8), mat.pvc, cx - 2.42, gy + 1.52, cz + 2.08);
  addMesh(g3, new THREE.CylinderGeometry(0.30, 0.30, 0.96, 14), mat.plasticBlue, cx - 2.42, gy + 0.48, cz + 2.08);
})();

// 5. Codornas (Fase 2)
(function buildCodornas() {
  const g = makeSectorGroup(5, 2);
  addGroundPatch(g, 6, 10, 9.5, 11.5, mat.path, 0.015);
  const gy = groundY(8, 10.5);
  [[6.25, 9.65], [9.75, 9.65], [6.25, 11.35], [9.75, 11.35]].forEach(([px, pz]) => {
    const h = pz < 10.5 ? 2.15 : 1.8;
    addMesh(g, new THREE.CylinderGeometry(0.052, 0.06, h, 7), mat.woodDark, px, groundY(px, pz) + h / 2, pz);
  });
  addMesh(g, new THREE.BoxGeometry(4.1, 0.08, 2.3), mat.roofFiber, 8.0, gy + 1.98, 10.5).rotation.x = 0.2;
  for (let tier = 0; tier < 2; tier++) {
    const y0 = gy + 0.65 + tier * 0.48;
    addMesh(g, new THREE.BoxGeometry(2.6, 0.04, 0.86), mat.metal, 8.0, y0, 10.5);
    addMesh(g, new THREE.BoxGeometry(2.55, 0.32, 0.82), mat.wire, 8.0, y0 + 0.18, 10.5, false);
    addMesh(g, new THREE.BoxGeometry(2.52, 0.09, 0.12), mat.metal, 8.0, y0 + 0.15, 10.95);
    for (let q = 0; q < 7; q++) addMesh(g, new THREE.SphereGeometry(0.082, 7, 6), leafMat(q % 2 ? 0x806852 : 0x6b5542, 0.88), 7.0 + q * 0.33, y0 + 0.12, 10.5 + (q % 2 ? 0.1 : -0.1)).scale.set(1, 0.85, 1.2);
  }
  addMesh(g, new THREE.PlaneGeometry(1.7, 1.3), mat.sombrite, 9.75, gy + 1.2, 10.5, false).rotation.y = Math.PI / 2;
})();

// 6. Mandioca e Tubérculos (Fase 1)
(function buildMandioca() {
  const g = makeSectorGroup(6, 1);
  addGroundPatch(g, -8.0, 2.0, -2.0, 4.5, mat.soil, 0.014);
  for (let r = 0; r < 2; r++) {
    const rz = -1.15 + r * 1.15;
    addMesh(g, new THREE.BoxGeometry(9.2, 0.16, 0.56), mat.soil, -3.0, groundY(-3.0, rz) + 0.08, rz);
    for (let x = -7.2; x <= 1.3; x += 0.95) {
      const y = groundY(x, rz) + 0.15;
      addMesh(g, new THREE.CylinderGeometry(0.024, 0.036, 1.05, 5), mat.palmTrunk, x, y + 0.52, rz);
      addCrown(g, x, y + 1.0, rz, frondGeoPine, matLeafMid, 6, 0.03);
    }
  }
  addMesh(g, new THREE.BoxGeometry(9.0, 0.22, 0.72), mat.soil, -3.0, groundY(-3.0, 1.15) + 0.11, 1.15);
  for (let x = -7.2; x <= 1.2; x += 0.65) addMesh(g, new THREE.IcosahedronGeometry(0.32, 0), rand() > 0.4 ? matLeafMid : matLeafBright, x, groundY(x, 1.15) + 0.28, 1.15).scale.set(1.25, 0.48, 1.1);
  for (let x = -7.0; x <= -1.2; x += 1.15) {
    const y = groundY(x, 2.35);
    addMesh(g, new THREE.CylinderGeometry(0.022, 0.03, 1.65, 6), mat.bamboo, x, y + 0.82, 2.35);
    addMesh(g, new THREE.IcosahedronGeometry(0.3, 0), matLeafDark, x, y + 0.92, 2.35).scale.set(0.95, 1.6, 0.9);
  }
  for (let x = -0.2; x <= 1.5; x += 0.48) for (let z = 2.0; z <= 3.1; z += 0.55) {
    const y = groundY(x, z);
    addMesh(g, new THREE.CylinderGeometry(0.02, 0.034, 1.85, 5), leafMat(0x649938), x, y + 0.92, z);
    addCrown(g, x, y + 1.25, z, frondGeoPine, matLeafBright, 4, 0.04);
  }
  for (let x = -7.2; x <= -0.9; x += 0.62) addMesh(g, new THREE.IcosahedronGeometry(0.24, 0), matLeafMid, x, groundY(x, 3.6) + 0.22, 3.6).scale.y = 0.78;
  [[-5.8, 4.15], [-3.4, 4.18], [-1.6, 4.1]].forEach(([px, pz]) => addMesh(g, new THREE.SphereGeometry(0.24, 10, 8), leafMat(0xdf7b20, 0.5), px, groundY(px, pz) + 0.16, pz).scale.y = 0.68);
})();

// 7. Meliponário (Fase 2: 3 caixas, Fase 3: +3 caixas)
(function buildMeliponario() {
  const g2 = makeSectorGroup(7, 2), g3 = makeSectorGroup(7, 3);
  addGroundPatch(g2, -10.0, -8.0, -2.0, 3.0, mat.mulch, 0.015);
  const gy = groundY(-9.0, 0.5);
  [[-9.75, -1.75], [-9.75, 2.75], [-8.25, -1.75], [-8.25, 2.75]].forEach(([px, pz]) => {
    const h = px < -9 ? 1.85 : 2.15;
    addMesh(g2, new THREE.CylinderGeometry(0.05, 0.055, h, 7), mat.woodDark, px, groundY(px, pz) + h / 2, pz);
  });
  addMesh(g2, new THREE.BoxGeometry(2.25, 0.08, 5.1), mat.roofClay, -9.0, gy + 2.0, 0.5).rotation.z = 0.18;
  const hive = (parent, hz, hex) => {
    const y = groundY(-9.0, hz);
    addMesh(parent, new THREE.CylinderGeometry(0.045, 0.05, 0.92, 7), mat.woodDark, -9.0, y + 0.46, hz);
    addMesh(parent, new THREE.CylinderGeometry(0.14, 0.11, 0.11, 12), mat.metal, -9.0, y + 0.48, hz);
    addMesh(parent, new THREE.BoxGeometry(0.42, 0.04, 0.42), mat.woodDark, -9.0, y + 0.94, hz);
    addMesh(parent, new THREE.BoxGeometry(0.32, 0.36, 0.32), new THREE.MeshStandardMaterial({ map: tex.wood.map, color: hex, roughness: 0.72 }), -9.0, y + 1.14, hz);
    addMesh(parent, new THREE.BoxGeometry(0.36, 0.05, 0.36), mat.woodDark, -9.0, y + 1.35, hz);
    addMesh(parent, new THREE.CylinderGeometry(0.025, 0.032, 0.04, 7), mat.darkPlastic, -8.83, y + 1.07, hz).rotation.z = Math.PI / 2;
  };
  hive(g2, -1.25, 0xead09d); hive(g2, -0.45, 0xf2dbb0); hive(g2, 0.35, 0xe0c48e);
  hive(g3, 1.15, 0xe8cc96); hive(g3, 1.95, 0xdec08a); hive(g3, 2.55, 0xebd2a0);
  for (let i = 0; i < 10; i++) {
    const fz = -1.7 + i * 0.48, fy = groundY(-8.08, fz);
    addMesh(g2, new THREE.IcosahedronGeometry(0.18, 0), matLeafMid, -8.08, fy + 0.24, fz);
    addMesh(g2, new THREE.SphereGeometry(0.075, 6, 5), leafMat(i % 2 ? 0x9b5de5 : 0xf48c06, 0.5), -8.02, fy + 0.46, fz + 0.04);
  }
})();

// 8. Horta (8 canteiros com estacas nos cantos!)
(function buildHorta() {
  const g = makeSectorGroup(8, 1);
  addGroundPatch(g, -10.0, -1.0, 5.5, 10.5, mat.path, 0.015);
  const bed = (cx, cz, sx, sz, type) => {
    const gy = groundY(cx, cz);
    addMesh(g, new THREE.BoxGeometry(sx, 0.34, sz), mat.wood, cx, gy + 0.17, cz);
    // Corner stakes for crafted look
    [[-sx/2,-sz/2],[sx/2,-sz/2],[sx/2,sz/2],[-sx/2,sz/2]].forEach(([ox,oz]) => {
      addMesh(g, new THREE.BoxGeometry(0.07, 0.4, 0.07), mat.woodDark, cx + ox, gy + 0.2, cz + oz);
    });
    addMesh(g, new THREE.BoxGeometry(sx - 0.14, 0.07, sz - 0.14), mat.mulch, cx, gy + 0.32, cz);
    addMesh(g, new THREE.CylinderGeometry(0.013, 0.013, sx - 0.22, 5), mat.darkPlastic, cx, gy + 0.365, cz).rotation.z = Math.PI / 2;
    const n = Math.floor(sx / 0.52);
    for (let i = 0; i < n; i++) {
      const px = cx - sx / 2 + 0.38 + i * 0.52;
      [-0.22, 0.22].forEach(dz => {
        const col = type === 'alface' ? 0x74c74e : type === 'couve' ? 0x2f7d47 : type === 'jambu' ? 0x41943c : type === 'quiabo' ? 0x4e9c3e : type === 'pimentao' ? 0x398034 : 0x50ab48;
        addMesh(g, new THREE.IcosahedronGeometry(type === 'quiabo' ? 0.18 : 0.15, 0), leafMat(col, 0.65), px, gy + (type === 'quiabo' ? 0.54 : 0.48), cz + dz);
        if (type === 'jambu') addMesh(g, new THREE.SphereGeometry(0.045, 5, 4), leafMat(0xf2ca2c, 0.45), px + 0.04, gy + 0.59, cz + dz);
        if (type === 'pimentao' && i % 2 === 0) addMesh(g, new THREE.SphereGeometry(0.052, 6, 5), mat.redPlastic, px + 0.06, gy + 0.52, cz + dz + 0.05);
      });
    }
  };
  bed(-7.7, 6.25, 3.6, 0.92, 'jambu'); bed(-7.7, 7.65, 3.6, 0.92, 'couve'); bed(-7.7, 9.05, 3.6, 0.92, 'alface');
  bed(-3.3, 6.25, 3.6, 0.92, 'quiabo'); bed(-3.3, 7.65, 3.6, 0.92, 'pimentao'); bed(-3.3, 9.05, 3.6, 0.92, 'tempero');
  bed(-5.5, 10.0, 2.9, 0.72, 'tempero');
  const ty = groundY(-5.5, 10.0) + 0.32;
  for (let x = -6.7; x <= -4.3; x += 0.8) {
    addMesh(g, new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(x, ty, 9.75), new THREE.Vector3(x, ty + 1.15, 10.0)), 1, 0.022, 5, false), mat.bamboo);
    addMesh(g, new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(x, ty, 10.25), new THREE.Vector3(x, ty + 1.15, 10.0)), 1, 0.022, 5, false), mat.bamboo);
    addMesh(g, new THREE.IcosahedronGeometry(0.24, 0), matLeafMid, x + 0.08, ty + 0.65, 10.0).scale.y = 1.4;
    addMesh(g, new THREE.SphereGeometry(0.045, 6, 5), mat.redPlastic, x - 0.1, ty + 0.56, 9.9);
  }
  addMesh(g, new THREE.CylinderGeometry(0.024, 0.024, 2.7, 6), mat.bamboo, -5.5, ty + 1.15, 10.0).rotation.z = Math.PI / 2;
  [[-9.55, 5.75], [-5.85, 5.75], [-9.55, 9.6], [-5.85, 9.6]].forEach(([px, pz]) => addMesh(g, new THREE.CylinderGeometry(0.042, 0.048, 1.95, 6), mat.woodDark, px, groundY(px, pz) + 0.97, pz));
  addMesh(g, new THREE.PlaneGeometry(3.8, 3.9), mat.sombrite, -7.7, groundY(-7.7, 7.6) + 1.93, 7.67, false).rotation.x = -Math.PI / 2;
})();

// 9. Poço, Reservatório e Apoio
(function buildPocoApoio() {
  const g1 = makeSectorGroup(9, 1), g2 = makeSectorGroup(9, 2), g3 = makeSectorGroup(9, 3);
  addGroundPatch(g1, -10.0, -5.0, 10.5, 12.5, mat.concrete, 0.015);
  const gy = groundY(-8.8, 11.5);
  addMesh(g1, new THREE.BoxGeometry(1.65, 0.16, 1.65), mat.concrete, -8.85, gy + 0.08, 11.5);
  addMesh(g1, new THREE.CylinderGeometry(0.52, 0.52, 0.56, 16), mat.concrete, -8.85, gy + 0.44, 11.5);
  addMesh(g1, new THREE.CylinderGeometry(0.56, 0.56, 0.09, 16), mat.metal, -8.85, gy + 0.76, 11.5);
  const tx = -7.25, tz = 11.45, tty = groundY(tx, tz);
  [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]].forEach(([ox, oz]) => addMesh(g2, new THREE.BoxGeometry(0.11, 2.3, 0.11), mat.woodDark, tx + ox, tty + 1.15, tz + oz));
  addMesh(g2, new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(tx - 0.55, tty + 0.2, tz + 0.55), new THREE.Vector3(tx + 0.55, tty + 2.1, tz + 0.55)), 1, 0.032, 5, false), mat.wood);
  addMesh(g2, new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(tx + 0.55, tty + 0.2, tz + 0.55), new THREE.Vector3(tx - 0.55, tty + 2.1, tz + 0.55)), 1, 0.032, 5, false), mat.wood);
  addMesh(g2, new THREE.BoxGeometry(1.7, 0.12, 1.5), mat.wood, tx, tty + 2.32, tz);
  addMesh(g2, new THREE.CylinderGeometry(0.68, 0.6, 1.02, 18), mat.plasticBlue, tx - 0.12, tty + 2.89, tz);
  addMesh(g2, new THREE.CylinderGeometry(0.55, 0.7, 0.14, 18), mat.plasticBlue, tx - 0.12, tty + 3.47, tz);
  addMesh(g3, new THREE.CylinderGeometry(0.46, 0.42, 0.84, 16), mat.plasticBlueLight, tx + 0.56, tty + 2.8, tz + 0.08);
  addMesh(g3, new THREE.CylinderGeometry(0.38, 0.48, 0.11, 16), mat.plasticBlue, tx + 0.56, tty + 3.27, tz + 0.08);
  const sx = -5.75, sz = 11.45, ssy = groundY(sx, sz);
  [[-0.68, -0.72], [0.68, -0.72], [-0.68, 0.72], [0.68, 0.72]].forEach(([ox, oz]) => {
    const h = oz < 0 ? 1.98 : 1.72;
    addMesh(g1, new THREE.CylinderGeometry(0.05, 0.055, h, 6), mat.woodDark, sx + ox, ssy + h / 2, sz + oz);
  });
  addMesh(g1, new THREE.BoxGeometry(1.9, 0.07, 1.98), mat.roofFiber, sx, ssy + 1.88, sz).rotation.x = 0.18;
  addMesh(g1, new THREE.CylinderGeometry(0.22, 0.22, 0.72, 12), mat.plasticBlue, sx - 0.36, ssy + 0.36, sz - 0.3);
  addMesh(g1, new THREE.CylinderGeometry(0.22, 0.22, 0.72, 12), mat.plasticBlueLight, sx + 0.2, ssy + 0.36, sz - 0.3);
  addMesh(g3, new THREE.BoxGeometry(1.25, 0.07, 0.5), mat.pvc, sx, ssy + 0.78, sz + 0.36);
  addMesh(g3, new THREE.BoxGeometry(0.08, 0.78, 0.45), mat.woodDark, sx - 0.52, ssy + 0.39, sz + 0.36);
  addMesh(g3, new THREE.BoxGeometry(0.08, 0.78, 0.45), mat.woodDark, sx + 0.52, ssy + 0.39, sz + 0.36);
})();

// 10. Viveiro de Mudas
(function buildMudas() {
  const g = makeSectorGroup(10, 1);
  addGroundPatch(g, -4.5, 0.5, 10.5, 12.5, mat.path, 0.015);
  const gy = groundY(-2.0, 11.5);
  [[-4.35, 10.65], [-4.35, 12.35], [0.35, 10.65], [0.35, 12.35]].forEach(([px, pz]) => addMesh(g, new THREE.CylinderGeometry(0.045, 0.05, 1.85, 6), mat.woodDark, px, groundY(px, pz) + 0.92, pz));
  [11.0, 11.95].forEach(bz => {
    addMesh(g, new THREE.BoxGeometry(4.3, 0.06, 0.62), mat.wood, -2.0, gy + 0.75, bz);
    for (let t = 0; t < 7; t++) {
      const tx = -3.8 + t * 0.6;
      addMesh(g, new THREE.BoxGeometry(0.48, 0.06, 0.48), mat.darkPlastic, tx, gy + 0.81, bz);
      addMesh(g, new THREE.IcosahedronGeometry(0.18, 0), t % 2 ? matLeafBright : matLeafMid, tx, gy + 0.9, bz).scale.y = 0.48;
    }
  });
  addMesh(g, new THREE.PlaneGeometry(4.75, 1.75), mat.sombrite, -2.0, gy + 1.85, 11.5, false).rotation.x = -Math.PI / 2;
  addMesh(g, new THREE.PlaneGeometry(4.75, 1.25), mat.sombrite, -2.0, gy + 1.22, 10.65, false);
})();

// 11. Caminhos, Portão detalhado com travessa em Z e Pergolado
(function buildCaminhos() {
  const g1 = makeSectorGroup(11, 1), g3 = makeSectorGroup(11, 3);
  addGroundPatch(g1, 0.8, 3.4, -2.5, 12.5, mat.path, 0.012);
  addGroundPatch(g1, -8.0, 6.2, -2.85, -1.9, mat.path, 0.012);
  addGroundPatch(g1, -8.2, 3.4, 4.45, 5.55, mat.path, 0.012);
  addGroundPatch(g1, 3.4, 10.0, 7.5, 9.5, mat.path, 0.012);
  addGroundPatch(g1, 5.0, 6.0, -7.5, -2.5, mat.path, 0.012);

  const gy = groundY(2.25, 12.5);
  addMesh(g1, new THREE.BoxGeometry(0.18, 1.62, 0.18), mat.woodDark, 0.85, gy + 0.81, 12.5);
  addMesh(g1, new THREE.BoxGeometry(0.18, 1.62, 0.18), mat.woodDark, 3.65, gy + 0.81, 12.5);
  const makeGateLeaf = (px, rotY) => {
    const leaf = new THREE.Group(); leaf.position.set(px, gy, 12.5); leaf.rotation.y = rotY;
    for (let s = 0; s < 5; s++) addMesh(leaf, new THREE.BoxGeometry(0.2, 1.08, 0.05), mat.wood, (s + 0.5) * 0.25, 0.66, 0);
    addMesh(leaf, new THREE.BoxGeometry(1.26, 0.09, 0.07), mat.woodDark, 0.63, 0.28, 0.02);
    addMesh(leaf, new THREE.BoxGeometry(1.26, 0.09, 0.07), mat.woodDark, 0.63, 1.02, 0.02);
    addMesh(leaf, new THREE.BoxGeometry(1.38, 0.07, 0.07), mat.woodDark, 0.63, 0.65, 0.03).rotation.z = 0.52;
    g1.add(leaf);
  };
  makeGateLeaf(0.92, -0.32);
  const rightLeaf = new THREE.Group(); rightLeaf.position.set(3.58, gy, 12.5); rightLeaf.rotation.y = Math.PI + 0.32;
  for (let s = 0; s < 5; s++) addMesh(rightLeaf, new THREE.BoxGeometry(0.2, 1.08, 0.05), mat.wood, (s + 0.5) * 0.25, 0.66, 0);
  addMesh(rightLeaf, new THREE.BoxGeometry(1.26, 0.09, 0.07), mat.woodDark, 0.63, 0.28, -0.02);
  addMesh(rightLeaf, new THREE.BoxGeometry(1.26, 0.09, 0.07), mat.woodDark, 0.63, 1.02, -0.02);
  addMesh(rightLeaf, new THREE.BoxGeometry(1.38, 0.07, 0.07), mat.woodDark, 0.63, 0.65, -0.03).rotation.z = -0.52;
  g1.add(rightLeaf);

  const cx = 2.0, cz = 3.85, py = groundY(cx, cz);
  [[0.85, 2.45], [3.15, 2.45], [0.85, 5.25], [3.15, 5.25]].forEach(([px, pz]) => addMesh(g3, new THREE.BoxGeometry(0.12, 2.3, 0.12), mat.woodDark, px, groundY(px, pz) + 1.15, pz));
  for (let i = 0; i < 6; i++) addMesh(g3, new THREE.BoxGeometry(2.75, 0.09, 0.09), mat.wood, cx, py + 2.32, 2.45 + i * 0.56);
  addMesh(g3, new THREE.IcosahedronGeometry(1.5, 1), matLeafMid, cx, py + 2.48, cz).scale.set(1.0, 0.22, 1.05);
  [[-0.6, -0.5], [0.5, 0.3], [-0.2, 0.75], [0.65, -0.45]].forEach(([ox, oz]) => addMesh(g3, new THREE.SphereGeometry(0.09, 7, 6), leafMat(0xf2c922, 0.35), cx + ox, py + 2.22, cz + oz));
  addMesh(g3, new THREE.BoxGeometry(1.55, 0.08, 0.46), mat.wood, cx, py + 0.44, cz);
  addMesh(g3, new THREE.BoxGeometry(0.14, 0.44, 0.4), mat.woodDark, cx - 0.62, py + 0.22, cz);
  addMesh(g3, new THREE.BoxGeometry(0.14, 0.44, 0.4), mat.woodDark, cx + 0.62, py + 0.22, cz);
})();

const waterGroup = new THREE.Group(); waterGroup.visible = false; scene.add(waterGroup);
(function buildWaterNetwork() {
  const pipe = (x0, z0, x1, z1, material, yOff = 0.28, r = 0.06) => {
    const c = new THREE.LineCurve3(new THREE.Vector3(x0, groundY(x0, z0) + yOff, z0), new THREE.Vector3(x1, groundY(x1, z1) + yOff, z1));
    addMesh(waterGroup, new THREE.TubeGeometry(c, 1, r, 7, false), material, 0, 0, 0, false);
  };
  pipe(-7.25, 11.45, -7.25, 8.2, mat.waterPipe); pipe(-7.25, 8.2, -3.5, 8.2, mat.waterPipe);
  pipe(-7.25, 11.45, -2.0, 11.45, mat.waterPipe); pipe(-2.0, 11.45, 7.8, 10.5, mat.waterPipe);
  pipe(2.2, 10.9, 2.2, -2.4, mat.waterPipe); pipe(2.2, 2.0, 5.5, 2.0, mat.waterPipe); pipe(2.2, -2.4, 7.5, -10.0, mat.waterPipe);
  pipe(5.2, -10.0, 3.8, -8.5, mat.drainPipe, 0.16, 0.088); pipe(3.8, -8.5, -3.5, -7.2, mat.drainPipe, 0.16, 0.072);
})();

// ============================================================================
// 7. ANIMAÇÕES VIVAS (GALINHAS DETALHADAS, TAMBAQUIS, ABELHAS E CHUVA)
// ============================================================================
const chickens = [];
const beakMat = new THREE.MeshStandardMaterial({ color: 0xf4b41a, roughness: 0.45 });
for (let i = 0; i < 10; i++) {
  const g = new THREE.Group();
  const cHex = i % 3 === 0 ? 0xebe3d5 : (i % 3 === 1 ? 0xb56634 : 0x8f4824);
  const bMat = leafMat(cHex, 0.85);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 9, 7), bMat);
  body.scale.set(0.95, 0.82, 1.25); body.position.y = 0.19; body.castShadow = true; g.add(body);
  // Wings + tail
  [-0.12, 0.12].forEach(wx => {
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), bMat);
    w.scale.set(0.35, 0.72, 1.2); w.position.set(wx, 0.21, -0.02); g.add(w);
  });
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 5), bMat);
  tail.rotation.x = -0.6; tail.position.set(0, 0.26, -0.17); g.add(tail);
  // Head + comb + yellow beak
  const head = new THREE.Group(); head.position.set(0, 0.29, 0.14);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), bMat));
  const comb = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.055, 0.065), mat.redPlastic);
  comb.position.set(0, 0.07, 0); head.add(comb);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.06, 4), beakMat);
  beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.005, 0.075); head.add(beak);
  g.add(head);
  g.userData = { tx: 4.3 + rand() * 4.8, tz: 1.8 + rand() * 5.0, speed: 0.45 + rand() * 0.3, peck: rand() * 6.28, head };
  g.position.set(4.3 + rand() * 4.8, 0, 1.8 + rand() * 5.0);
  scene.add(g); chickens.push(g);
}

const fishGroup = makeSectorGroup(2, 2);
const fishList = [];
for (let i = 0; i < 14; i++) {
  const fg = new THREE.Group();
  const fMat = new THREE.MeshStandardMaterial({ color: 0x2a3b34, roughness: 0.28, metalness: 0.22 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), fMat);
  b.scale.set(0.55, 0.72, 1.4); fg.add(b);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.15, 4), fMat);
  tail.rotation.x = Math.PI / 2; tail.position.z = -0.19; fg.add(tail);
  const dorsal = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.08, 0.18), fMat);
  dorsal.position.set(0, 0.08, -0.02); fg.add(dorsal);
  // Swim slightly breaking right at the glossy surface so silhouettes sparkle!
  fg.userData = { a: rand() * 6.28, rx: 0.55 + rand() * 1.25, rz: 0.4 + rand() * 0.9, sp: (0.35 + rand() * 0.42) * (i % 2 ? 1 : -1), d: 0.015 + rand() * 0.04, tail };
  fishGroup.add(fg); fishList.push(fg);
}

const beeList = [];
for (let i = 0; i < 24; i++) {
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), new THREE.MeshBasicMaterial({ color: 0xfad23b }));
  b.userData = { zB: -1.25 + (i % 6) * 0.72, ph: rand() * 6.28, sp: 2.2 + rand() * 1.6, r: 0.25 + rand() * 0.45, yB: 1.05 + rand() * 0.45, phase: i < 12 ? 2 : 3 };
  scene.add(b); beeList.push(b);
}

const rainCount = 900;
const rainPos = new Float32Array(rainCount * 6), rainVel = new Float32Array(rainCount);
for (let i = 0; i < rainCount; i++) {
  const x = (rand() - 0.5) * 38, y = rand() * 18, z = (rand() - 0.5) * 40;
  rainPos[i * 6] = x; rainPos[i * 6 + 1] = y; rainPos[i * 6 + 2] = z;
  rainPos[i * 6 + 3] = x - 0.14; rainPos[i * 6 + 4] = y - 0.72; rainPos[i * 6 + 5] = z - 0.08;
  rainVel[i] = 14 + rand() * 6;
}
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xd9f0ff, transparent: true, opacity: 0.48 }));
rainLines.visible = false; scene.add(rainLines);

// ============================================================================
// 8. ESTADO, CLIMA, UI E INTERAÇÃO
// ============================================================================
const state = {
  phase: 3, mood: 'morning', ultra: true, showWater: false,
  showLabels: true, selectedSector: null, panelOpen: window.innerWidth >= 768
};
const MOODS = {
  morning: { top: 0x3681ce, hor: 0xd6ecfa, sunPos: [18, 24, 12], sunCol: 0xfff5de, sunInt: 2.35, hemiInt: 0.68, fogCol: 0xc9e2f2, fogDens: 0.010, exp: 1.06, wind: 1.0, waterCol: 0x2c5c3b, bloom: 0.19 },
  sunset:  { top: 0x3a447d, hor: 0xf2a570, sunPos: [-22, 9.5, 10], sunCol: 0xffa352, sunInt: 2.15, hemiInt: 0.55, fogCol: 0xdcb192, fogDens: 0.012, exp: 1.02, wind: 1.2, waterCol: 0x2f4f38, bloom: 0.28 },
  rain:    { top: 0x455864, hor: 0x8ea1ad, sunPos: [8, 28, 8], sunCol: 0xbccbd4, sunInt: 1.0, hemiInt: 0.85, fogCol: 0x7e929e, fogDens: 0.019, exp: 0.96, wind: 2.3, waterCol: 0x2b4538, bloom: 0.08 }
};

function applyMood() {
  const m = MOODS[state.mood];
  skyUniforms.topColor.value.setHex(m.top); skyUniforms.horizonColor.value.setHex(m.hor);
  skyUniforms.sunDir.value.set(...m.sunPos).normalize(); skyUniforms.sunColor.value.setHex(m.sunCol);
  sunLight.position.set(...m.sunPos); sunLight.color.setHex(m.sunCol); sunLight.intensity = m.sunInt;
  hemiLight.intensity = m.hemiInt; scene.fog.color.setHex(m.fogCol); scene.fog.density = m.fogDens;
  renderer.toneMappingExposure = m.exp; bloomPass.strength = m.bloom;
  rainLines.visible = state.mood === 'rain';
  cloudMat.color.setHex(state.mood === 'rain' ? 0x6f7e87 : (state.mood === 'sunset' ? 0xf5d1b8 : 0xffffff));
  if (realWater) {
    realWater.material.uniforms.sunDirection.value.set(...m.sunPos).normalize();
    realWater.material.uniforms.sunColor.value.setHex(m.sunCol);
    realWater.material.uniforms.waterColor.value.setHex(m.waterCol);
  }
  updateProceduralHDRI(m.top, m.hor, m.sunPos, m.sunCol);
}

let camLerp = null;
function flyTo(preset) { camLerp = { pos: new THREE.Vector3(...preset.pos), target: new THREE.Vector3(...preset.target) }; }
controls.addEventListener('start', () => { camLerp = null; });

const labelsLayer = document.getElementById('labelsLayer');
const infoPanel = document.getElementById('infoPanel');
const panelTitle = document.getElementById('panelTitle');
const panelBody = document.getElementById('panelBody');
const compassRose = document.getElementById('compassRose');
const phaseBadge = document.getElementById('phaseBadge');
const waterLegend = document.getElementById('waterLegend');

const labelEls = SECTORS.map(s => {
  const el = document.createElement('button');
  el.className = 'label-3d'; el.style.borderColor = s.color;
  el.innerHTML = `<span class="dot" style="background:${s.color}"></span>${s.short} <span style="opacity:.72">${s.area}</span>`;
  el.addEventListener('click', e => { e.stopPropagation(); selectSector(s.id, true); });
  labelsLayer.appendChild(el); return el;
});

function updateSelectionOutline() {
  if (!state.selectedSector) { selOutline.visible = false; return; }
  const s = SECTORS.find(x => x.id === state.selectedSector), b = s.bounds;
  const pts = [
    new THREE.Vector3(b.x0, groundY(b.x0, b.z1) + 0.14, b.z1), new THREE.Vector3(b.x1, groundY(b.x1, b.z1) + 0.14, b.z1),
    new THREE.Vector3(b.x1, groundY(b.x1, b.z0) + 0.14, b.z0), new THREE.Vector3(b.x0, groundY(b.x0, b.z0) + 0.14, b.z0)
  ];
  selOutline.geometry.dispose(); selOutline.geometry = new THREE.BufferGeometry().setFromPoints(pts);
  selOutline.material.color.set(s.color); selOutline.visible = true;
}

function renderPanel() {
  infoPanel.classList.toggle('closed', !state.panelOpen);
  if (!state.selectedSector) {
    panelTitle.textContent = 'Visão Geral — 500 m²';
    panelBody.innerHTML = `
      <div style="color:#9db0a5">Clique em qualquer área 3D ou nos rótulos para ver dimensões, espécies, produção e alertas técnicos.</div>
      <div class="stat-grid">
        <div class="stat-card"><span>Terreno</span><b>20 × 25 m</b></div>
        <div class="stat-card"><span>Visual</span><b>${state.ultra ? 'Ultra (Bloom+HDRI)' : 'Leve'}</b></div>
        <div class="stat-card"><span>Fase visível</span><b>Fase ${state.phase} de 3</b></div>
        <div class="stat-card"><span>Grama 3D</span><b>InstancedMesh</b></div>
      </div>
      <div style="font-weight:700">Setores do Quintal (11)</div>
      <div class="sec-list">${SECTORS.map(s => `<button data-sec="${s.id}" class="sec-btn"><span><span class="dot" style="background:${s.color}"></span>${s.id}. ${s.short}</span><span style="color:#9db0a5">${s.area}</span></button>`).join('')}</div>
      <div class="alert-box alert-amber"><b>Proteção Sanitária:</b> Poço na cota alta (SO) a &gt;14 m do galinheiro, &gt;16 m das codornas, &gt;21 m da composteira e &gt;23 m do viveiro. Zero porcos.</div>`;
    panelBody.querySelectorAll('.sec-btn').forEach(b => b.addEventListener('click', () => selectSector(Number(b.dataset.sec), true)));
    return;
  }
  const s = SECTORS.find(x => x.id === state.selectedSector);
  panelTitle.textContent = `${s.id}. ${s.name}`;
  panelBody.innerHTML = `
    <button id="backOverview" class="back-link">← Voltar à lista de setores</button>
    <div class="stat-grid"><div class="stat-card"><span>Área</span><b>${s.area}</b></div><div class="stat-card"><span>Implantação</span><b>Fase ${s.phase}</b></div></div>
    <div><b>Medidas:</b> <span style="color:#bfd0c6">${s.dims}</span></div>
    <div>${s.summary}</div>
    <div><b>Componentes / Espécies</b><ul class="clean">${s.items.map(i => `<li>${i}</li>`).join('')}</ul></div>
    <div class="alert-box alert-green"><b style="color:#34d399">Produção / Função</b><div>${s.production}</div></div>
    <div class="alert-box alert-amber"><b style="color:#fbbf24">Atenção Técnica (Acará - PA)</b><div>${s.alert}</div></div>`;
  document.getElementById('backOverview').addEventListener('click', () => { state.selectedSector = null; updateSelectionOutline(); renderPanel(); });
}

function syncUI() {
  document.querySelectorAll('.phase-btn').forEach(b => b.classList.toggle('active-green', Number(b.dataset.phase) === state.phase));
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.toggle('active-blue', b.dataset.mood === state.mood));
  document.getElementById('toggleWater').classList.toggle('on-blue', state.showWater);
  const qBtn = document.getElementById('toggleQuality');
  qBtn.textContent = state.ultra ? 'Ultra' : 'Leve';
  qBtn.classList.toggle('on-green', state.ultra);
  document.getElementById('toggleLabels').classList.toggle('on-green', state.showLabels);
  waterLegend.classList.toggle('hidden', !state.showWater);
  labelsLayer.style.display = state.showLabels ? 'block' : 'none';
  phaseBadge.textContent = `Fase ${state.phase}`;
  phaseObjects.forEach(p => { p.obj.visible = p.phase <= state.phase; });
  renderer.shadowMap.enabled = state.ultra;
  sunLight.castShadow = state.ultra;
  waterGroup.visible = state.showWater;
}

function selectSector(id, doFly) {
  state.selectedSector = id; state.panelOpen = true;
  const s = SECTORS.find(x => x.id === id);
  if (s && s.phase > state.phase) state.phase = s.phase;
  if (doFly && s) flyTo(s.cam);
  updateSelectionOutline(); syncUI(); renderPanel();
}

document.querySelectorAll('.phase-btn').forEach(b => b.addEventListener('click', () => { state.phase = Number(b.dataset.phase); syncUI(); renderPanel(); }));
document.querySelectorAll('.mood-btn').forEach(b => b.addEventListener('click', () => { state.mood = b.dataset.mood; applyMood(); syncUI(); }));
document.getElementById('toggleWater').addEventListener('click', () => { state.showWater = !state.showWater; syncUI(); });
document.getElementById('toggleQuality').addEventListener('click', () => { state.ultra = !state.ultra; syncUI(); renderPanel(); });
document.getElementById('toggleLabels').addEventListener('click', () => { state.showLabels = !state.showLabels; syncUI(); });
document.getElementById('togglePanel').addEventListener('click', () => { state.panelOpen = !state.panelOpen; renderPanel(); });
document.getElementById('closePanel').addEventListener('click', () => { state.panelOpen = false; renderPanel(); });
document.querySelectorAll('.cam-btn').forEach(b => b.addEventListener('click', () => { if (CAM_PRESETS[b.dataset.cam]) flyTo(CAM_PRESETS[b.dataset.cam]); }));

const raycaster = new THREE.Raycaster(), ptrDown = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', e => ptrDown.set(e.clientX, e.clientY));
renderer.domElement.addEventListener('pointerup', e => {
  if (Math.hypot(e.clientX - ptrDown.x, e.clientY - ptrDown.y) > 5) return;
  const rect = renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(pickables, false);
  if (hits.length) selectSector(hits[0].object.userData.sectorId, false);
});

function resize() {
  const w = Math.max(1, viewport.clientWidth), h = Math.max(1, viewport.clientHeight);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloomPass.resolution.set(w, h);
}
window.addEventListener('resize', resize);
resize(); applyMood(); syncUI(); renderPanel();

// ============================================================================
// 9. LOOP PRINCIPAL
// ============================================================================
// Keyboard navigation state (WASD, Arrows, Q/E/Space/ControlLeft/C, Shift)
const keys = new Set();
const navFwd = new THREE.Vector3();
const navRight = new THREE.Vector3();
const navMove = new THREE.Vector3();
const navUp = new THREE.Vector3(0, 1, 0);
const isTyping = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

window.addEventListener('keydown', e => {
  if (isTyping(document.activeElement)) return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ControlLeft'].includes(e.code)) e.preventDefault();
  if (e.ctrlKey && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyC'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
});
window.addEventListener('keyup', e => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

function applyKeyboardMove(dt) {
  if (keys.size === 0) return;
  let f = 0, r = 0, u = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) r += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) r -= 1;
  if (keys.has('KeyE') || keys.has('Space')) u += 1;
  if (keys.has('KeyQ') || keys.has('KeyC') || keys.has('ControlLeft')) u -= 1;
  if (f === 0 && r === 0 && u === 0) return;

  camLerp = null;
  camera.getWorldDirection(navFwd);
  navFwd.y = 0;
  if (navFwd.lengthSq() < 0.0001) navFwd.set(0, 0, -1);
  else navFwd.normalize();
  navRight.crossVectors(navFwd, navUp).normalize();

  navMove.set(0, 0, 0);
  navMove.addScaledVector(navFwd, f);
  navMove.addScaledVector(navRight, r);
  if (navMove.lengthSq() > 1) navMove.normalize();
  navMove.y = u;

  const sprint = (keys.has('ShiftLeft') || keys.has('ShiftRight')) ? 2.2 : 1.0;
  const speed = 7.5 * sprint * dt;
  const dx = navMove.x * speed;
  const dy = navMove.y * speed;
  const dz = navMove.z * speed;

  // Move both camera and OrbitControls target keeping relative look direction
  const newTargetX = THREE.MathUtils.clamp(controls.target.x + dx, -32, 32);
  const newTargetZ = THREE.MathUtils.clamp(controls.target.z + dz, -32, 32);
  const appliedX = newTargetX - controls.target.x;
  const appliedZ = newTargetZ - controls.target.z;

  const minY = groundY(camera.position.x + appliedX, camera.position.z + appliedZ) + 0.65;
  const newCamY = THREE.MathUtils.clamp(camera.position.y + dy, minY, 48);
  const appliedY = newCamY - camera.position.y;

  camera.position.x = THREE.MathUtils.clamp(camera.position.x + appliedX, -42, 42);
  camera.position.y = newCamY;
  camera.position.z = THREE.MathUtils.clamp(camera.position.z + appliedZ, -42, 42);

  controls.target.x = newTargetX;
  controls.target.y = THREE.MathUtils.clamp(controls.target.y + appliedY, 0, 30);
  controls.target.z = newTargetZ;
}

const projV = new THREE.Vector3();
let last = performance.now();

function animate(now) {
  const dt = Math.min((now - last) * 0.001, 0.05); last = now;
  const t = now * 0.001, wind = MOODS[state.mood].wind;

  applyKeyboardMove(dt);

  if (camLerp) {
    const k = 1 - Math.exp(-dt * 5.2);
    camera.position.lerp(camLerp.pos, k); controls.target.lerp(camLerp.target, k);
    if (camera.position.distanceTo(camLerp.pos) < 0.08 && controls.target.distanceTo(camLerp.target) < 0.05) camLerp = null;
  }
  controls.update();

  for (let i = 0; i < swayingLeaves.length; i++) {
    const s = swayingLeaves[i];
    s.obj.rotation.z = s.baseRotZ + Math.sin(t * 1.45 + s.phase) * s.amp * wind;
    s.obj.rotation.x = s.baseRotX + Math.cos(t * 1.1 + s.phase * 1.2) * s.amp * 0.7 * wind;
  }
  clouds.forEach((c, i) => { c.position.x += dt * (0.45 + (i % 3) * 0.12) * wind; if (c.position.x > 60) c.position.x = -60; });

  if (realWater && state.phase >= 2) {
    realWater.material.uniforms['time'].value += dt * (0.55 + wind * 0.18);
    ripples.forEach(r => {
      const u = (t * 0.65 + r.userData.phase) % 1;
      r.scale.setScalar(0.7 + u * 3.8); r.material.opacity = (1 - u) * 0.48;
    });
  }

  chickens.forEach(ch => {
    const u = ch.userData, dx = u.tx - ch.position.x, dz = u.tz - ch.position.z, d = Math.hypot(dx, dz);
    if (d < 0.18) { u.tx = 4.2 + rand() * 5.0; u.tz = 1.7 + rand() * 5.0; }
    else { ch.position.x += (dx / d) * u.speed * dt; ch.position.z += (dz / d) * u.speed * dt; ch.rotation.y = Math.atan2(dx, dz); }
    ch.position.y = groundY(ch.position.x, ch.position.z);
    u.head.position.y = Math.sin(t * 3.4 + u.peck) > 0.72 ? 0.18 : 0.29;
  });

  if (state.phase >= 2) {
    fishList.forEach(fg => {
      const u = fg.userData; u.a += u.sp * dt;
      const nx = pondCenter[0] + Math.cos(u.a) * u.rx, nz = pondCenter[1] + Math.sin(u.a) * u.rz;
      fg.rotation.y = Math.atan2(nx - fg.position.x, nz - fg.position.z);
      fg.position.set(nx, pondWaterY - u.d, nz);
      u.tail.rotation.y = Math.sin(t * 8.5 + u.a) * 0.35;
    });
  }

  beeList.forEach(b => {
    const u = b.userData; b.visible = state.phase >= u.phase; if (!b.visible) return;
    b.position.set(-8.65 + Math.cos(t * u.sp + u.ph) * u.r * 0.52, groundY(-8.7, u.zB) + u.yB + Math.sin(t * 4.2 + u.ph) * 0.08, u.zB + Math.sin(t * u.sp * 0.9 + u.ph) * u.r * 0.52);
  });

  if (rainLines.visible) {
    const a = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      const idx = i * 6, dy = rainVel[i] * dt;
      a[idx + 1] -= dy; a[idx + 4] -= dy;
      if (a[idx + 1] < 0) {
        const x = (rand() - 0.5) * 38, y = 16 + rand() * 5, z = (rand() - 0.5) * 40;
        a[idx] = x; a[idx + 1] = y; a[idx + 2] = z; a[idx + 3] = x - 0.14; a[idx + 4] = y - 0.72; a[idx + 5] = z - 0.08;
      }
    }
    rainGeo.attributes.position.needsUpdate = true;
  }

  if (state.ultra) composer.render();
  else renderer.render(scene, camera);

  const yaw = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
  compassRose.style.transform = `rotate(${(yaw * 180 / Math.PI).toFixed(1)}deg)`;
  if (state.showLabels) {
    const cw = viewport.clientWidth, ch = viewport.clientHeight;
    SECTORS.forEach((s, idx) => {
      const el = labelEls[idx];
      if (s.phase > state.phase) { el.style.opacity = '0'; el.style.pointerEvents = 'none'; return; }
      projV.set(...s.labelPos).project(camera);
      if (projV.z > 1) { el.style.opacity = '0'; el.style.pointerEvents = 'none'; return; }
      const x = (projV.x * 0.5 + 0.5) * cw, y = (-projV.y * 0.5 + 0.5) * ch;
      if (x < -30 || x > cw + 30 || y < -20 || y > ch + 20) { el.style.opacity = '0'; el.style.pointerEvents = 'none'; }
      else { el.style.left = `${x.toFixed(1)}px`; el.style.top = `${y.toFixed(1)}px`; el.style.opacity = '0.94'; el.style.pointerEvents = 'auto'; }
    });
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
