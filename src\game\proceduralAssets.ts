// Procedural Pixel Art Asset Generator
// Generates HTMLImageElement objects using Canvas 2D API for all sprites, tiles, enemies, and backgrounds.

function createCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function canvasToImage(canvas: HTMLCanvasElement): HTMLImageElement {
  const img = new Image();
  img.src = canvas.toDataURL('image/png');
  return img;
}

// ----------------------------------------------------------------------------
// 1. PLAYER SPRITES (Mario / Heroine character)
// ----------------------------------------------------------------------------
function drawPlayerSprite(action: 'walk1' | 'walk2' | 'walk3' | 'walk4' | 'crouch' | 'shoot' | 'jump' | 'float' | 'swim1' | 'swim2' | 'swim3'): HTMLImageElement {
  const w = 32;
  const h = (action === 'crouch') ? 24 : 32;
  const { canvas, ctx } = createCanvas(w, h);

  const C = {
    cap: '#E52521',
    overall: '#0022AA',
    skin: '#FFCC99',
    shirt: '#E52521',
    boot: '#663300',
    hair: '#4A2A00',
    white: '#FFFFFF',
    yellow: '#FFD700',
    fire: '#FF6600',
    waterSuit: '#00BFFF'
  };

  const isSwim = action.startsWith('swim') || action === 'float';
  const shirtCol = isSwim ? C.waterSuit : C.shirt;

  // Cap / Head
  ctx.fillStyle = C.cap;
  ctx.fillRect(8, 2, 16, 6); // Top cap
  ctx.fillRect(6, 6, 20, 3); // Brim

  // Hair & Face
  ctx.fillStyle = C.hair;
  ctx.fillRect(8, 8, 5, 5); // Hair back
  ctx.fillStyle = C.skin;
  ctx.fillRect(12, 8, 12, 7); // Face
  ctx.fillStyle = '#000';
  ctx.fillRect(19, 10, 2, 3); // Eye
  ctx.fillStyle = C.hair;
  ctx.fillRect(18, 12, 6, 2); // Mustache

  if (action === 'crouch') {
    // Crouching body
    ctx.fillStyle = shirtCol;
    ctx.fillRect(8, 14, 16, 6);
    ctx.fillStyle = C.overall;
    ctx.fillRect(10, 16, 12, 6);
    ctx.fillStyle = C.boot;
    ctx.fillRect(6, 20, 8, 4);
    ctx.fillRect(18, 20, 8, 4);
    return canvasToImage(canvas);
  }

  // Body / Shirt
  ctx.fillStyle = shirtCol;
  ctx.fillRect(8, 14, 16, 8);

  // Overalls
  ctx.fillStyle = C.overall;
  ctx.fillRect(10, 16, 12, 10);
  ctx.fillRect(11, 14, 3, 4); // Strap L
  ctx.fillRect(18, 14, 3, 4); // Strap R
  ctx.fillStyle = C.yellow;
  ctx.fillRect(11, 18, 2, 2); // Button L
  ctx.fillRect(19, 18, 2, 2); // Button R

  // Arms / Hands
  ctx.fillStyle = C.white; // Gloves
  if (action === 'shoot') {
    ctx.fillRect(24, 14, 6, 5); // Arm out
    ctx.fillStyle = C.fire;
    ctx.beginPath();
    ctx.arc(29, 16, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (action === 'jump') {
    ctx.fillRect(22, 6, 5, 6); // Hand up
  } else if (action === 'float' || action === 'swim2') {
    ctx.fillRect(2, 12, 5, 5);
    ctx.fillRect(25, 12, 5, 5);
  } else {
    ctx.fillRect(4, 16, 5, 5);
    ctx.fillRect(23, 16, 5, 5);
  }

  // Legs & Boots according to walk/swim frame
  ctx.fillStyle = C.boot;
  if (action === 'walk1') {
    ctx.fillRect(8, 26, 6, 6);
    ctx.fillRect(18, 26, 6, 6);
  } else if (action === 'walk2') {
    ctx.fillRect(6, 25, 7, 7);
    ctx.fillRect(19, 25, 7, 7);
  } else if (action === 'walk3') {
    ctx.fillRect(10, 26, 5, 6);
    ctx.fillRect(17, 24, 7, 8);
  } else if (action === 'walk4' || action === 'jump') {
    ctx.fillRect(6, 24, 7, 8);
    ctx.fillRect(19, 26, 6, 6);
  } else if (action === 'swim1') {
    ctx.fillRect(6, 26, 8, 5);
    ctx.fillRect(18, 26, 8, 5);
  } else if (action === 'swim2') {
    ctx.fillRect(10, 25, 5, 7);
    ctx.fillRect(17, 25, 5, 7);
  } else if (action === 'swim3') {
    ctx.fillRect(4, 24, 10, 6);
    ctx.fillRect(18, 24, 10, 6);
  } else {
    ctx.fillRect(8, 26, 6, 6);
    ctx.fillRect(18, 26, 6, 6);
  }

  return canvasToImage(canvas);
}

// ----------------------------------------------------------------------------
// 2. GROUND OVERLAY TILE (suelo.png)
// ----------------------------------------------------------------------------
function drawGroundTile(): HTMLImageElement {
  const { canvas, ctx } = createCanvas(32, 32);
  
  // Dirt background
  ctx.fillStyle = '#8B4513';
  ctx.fillRect(0, 0, 32, 32);
  
  // Grass top
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(0, 0, 32, 8);
  ctx.fillStyle = '#15803D';
  for (let x = 0; x < 32; x += 4) {
    ctx.fillRect(x, (x % 8 === 0) ? 6 : 4, 2, 4);
  }

  // Stone/Dirt details
  ctx.fillStyle = '#5C2C06';
  for (let i = 0; i < 12; i++) {
    const rx = (i * 7 + 3) % 28;
    const ry = 10 + ((i * 11 + 5) % 18);
    ctx.fillRect(rx, ry, 3, 3);
  }

  // Grid lines
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.strokeRect(0, 0, 32, 32);

  return canvasToImage(canvas);
}

// ----------------------------------------------------------------------------
// 3. SKY ENEMIES (a..g)
// ----------------------------------------------------------------------------
function drawSkyEnemy(type: string, frame: number): HTMLImageElement {
  const { canvas, ctx } = createCanvas(32, 32);

  if (type === 'a') {
    // Goomba (Mushroom)
    ctx.fillStyle = '#964B00'; // Cap
    ctx.fillRect(6, 4, 20, 14);
    ctx.fillRect(4, 8, 24, 8);
    ctx.fillStyle = '#FFD700'; // Stem
    ctx.fillRect(10, 18, 12, 8);
    // Eyebrows & Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(10, 12, 4, 2);
    ctx.fillRect(18, 12, 4, 2);
    ctx.fillRect(12, 14, 2, 4);
    ctx.fillRect(18, 14, 2, 4);
    // Feet
    ctx.fillStyle = '#4A2A00';
    if (frame === 1) {
      ctx.fillRect(4, 26, 10, 6);
      ctx.fillRect(18, 26, 10, 6);
    } else {
      ctx.fillRect(2, 25, 10, 7);
      ctx.fillRect(20, 25, 10, 7);
    }
  } else if (type === 'b') {
    // Koopa (Turtle)
    // Shell
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(6, 10, 16, 16);
    ctx.fillStyle = '#FFF';
    ctx.fillRect(8, 12, 12, 12);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(10, 14, 8, 8);
    // Head
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(18, 4, 10, 10);
    ctx.fillStyle = '#000';
    ctx.fillRect(24, 6, 2, 3);
    // Legs
    ctx.fillStyle = '#FFD700';
    if (frame === 1) {
      ctx.fillRect(4, 26, 6, 6);
      ctx.fillRect(18, 26, 6, 6);
    } else {
      ctx.fillRect(8, 26, 6, 6);
      ctx.fillRect(22, 26, 6, 6);
    }
  } else if (type === 'c') {
    // Spiny (Spiky shell)
    ctx.fillStyle = '#EF4444'; // Red shell
    ctx.fillRect(6, 12, 20, 12);
    // Spikes
    ctx.fillStyle = '#FFF';
    ctx.fillRect(10, 6, 4, 6);
    ctx.fillRect(18, 6, 4, 6);
    ctx.fillRect(4, 10, 4, 4);
    ctx.fillRect(24, 10, 4, 4);
    // Feet
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(frame === 1 ? 4 : 6, 24, 8, 6);
    ctx.fillRect(frame === 1 ? 20 : 18, 24, 8, 6);
  } else if (type === 'd') {
    // Flying Dragon / Bat
    ctx.fillStyle = '#A855F7'; // Purple body
    ctx.fillRect(10, 10, 12, 14);
    // Wings
    ctx.fillStyle = '#EC4899';
    const wingY = (frame % 2 === 0) ? 2 : 10;
    ctx.fillRect(0, wingY, 12, 8);
    ctx.fillRect(20, wingY, 12, 8);
    // Eyes & Tail
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(12, 12, 3, 3);
    ctx.fillRect(17, 12, 3, 3);
  } else if (type === 'e') {
    // Bullet Bill
    ctx.fillStyle = '#334155'; // Dark metallic
    ctx.fillRect(4, 8, 24, 16);
    ctx.fillRect(24, 10, 6, 12); // Nose cone
    // Eye
    ctx.fillStyle = '#FFF';
    ctx.fillRect(16, 12, 6, 6);
    ctx.fillStyle = '#000';
    ctx.fillRect(18, 14, 3, 3);
    // Back fire jet
    if (frame === 2) {
      ctx.fillStyle = '#F97316';
      ctx.fillRect(0, 12, 4, 8);
    }
  } else if (type === 'f') {
    // Boo Ghost
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(16, 16, 12, 0, Math.PI * 2);
    ctx.fill();
    // Mouth & Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(10, 10, 3, 5);
    ctx.fillRect(19, 10, 3, 5);
    ctx.fillRect(11, 18, 10, 4); // Mouth
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(13, 20, 6, 2); // Tongue
  } else if (type === 'g') {
    // Hammer Bro / Goblin
    ctx.fillStyle = '#15803D'; // Green helmet
    ctx.fillRect(8, 4, 16, 8);
    ctx.fillStyle = '#FFD700'; // Face
    ctx.fillRect(10, 10, 12, 8);
    ctx.fillStyle = '#000';
    ctx.fillRect(18, 12, 2, 3);
    // Body & Shell
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(8, 18, 14, 8);
    // Hammer in hand
    ctx.fillStyle = '#78350F';
    ctx.fillRect(22, frame === 1 ? 8 : 12, 4, 12);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(20, frame === 1 ? 6 : 10, 8, 6);
    // Feet
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(6, 26, 6, 6);
    ctx.fillRect(18, 26, 6, 6);
  }

  return canvasToImage(canvas);
}

// ----------------------------------------------------------------------------
// 4. AQUATIC ENEMIES
// ----------------------------------------------------------------------------
function drawAquaticEnemy(type: string, frame: number): HTMLImageElement {
  const { canvas, ctx } = createCanvas(32, 32);

  if (type === 'Piraña') {
    // Piranha Fish
    ctx.fillStyle = '#EF4444'; // Red body
    ctx.beginPath();
    ctx.ellipse(16, 16, 12, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tail fin
    ctx.fillStyle = '#F97316';
    ctx.fillRect(2, 11, 6, 10);
    // Mouth & Teeth
    ctx.fillStyle = '#000';
    ctx.fillRect(20, 14, 8, 6);
    ctx.fillStyle = '#FFF';
    ctx.fillRect(22, 14, 2, 3); // Top teeth
    ctx.fillRect(25, 14, 2, 3);
    ctx.fillRect(23, 17, 2, 3); // Bottom teeth
    // Eye
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(16, 10, 4, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(18, 11, 2, 2);
  } else if (type === 'Medusa') {
    // Jellyfish
    ctx.fillStyle = 'rgba(56, 189, 248, 0.85)'; // Light blue translucent bell
    ctx.beginPath();
    ctx.arc(16, 14, 11, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(5, 14, 22, 5);
    // Glowing inner core
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(12, 10, 8, 6);
    // Tentacles
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const tx = 8 + i * 5;
      const wave = (frame % 2 === 0) ? Math.sin(i) * 3 : -Math.sin(i) * 3;
      ctx.beginPath();
      ctx.moveTo(tx, 19);
      ctx.quadraticCurveTo(tx + wave, 24, tx, 30);
      ctx.stroke();
    }
  } else if (type === 'Calamar') {
    // Squid / Blooper
    ctx.fillStyle = '#F8FAFC'; // White body
    ctx.fillRect(8, 6, 16, 14);
    // Pointy head
    ctx.beginPath();
    ctx.moveTo(8, 6);
    ctx.lineTo(16, 1);
    ctx.lineTo(24, 6);
    ctx.fill();
    // Eyes & Black mask
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(8, 12, 16, 5);
    ctx.fillStyle = '#000';
    ctx.fillRect(10, 13, 3, 3);
    ctx.fillRect(19, 13, 3, 3);
    // Tentacles
    ctx.fillStyle = '#F8FAFC';
    const spread = (frame === 1) ? 2 : 4;
    ctx.fillRect(8 - spread, 20, 4, 10);
    ctx.fillRect(12, 20, 3, 8);
    ctx.fillRect(17, 20, 3, 8);
    ctx.fillRect(20 + spread, 20, 4, 10);
  } else if (type === 'Tiburón') {
    // Shark
    ctx.fillStyle = '#64748B'; // Slate grey
    ctx.beginPath();
    ctx.ellipse(16, 16, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(14, 8);
    ctx.lineTo(18, 2);
    ctx.lineTo(22, 8);
    ctx.fill();
    // Tail fin
    ctx.fillRect(0, 10, 4, 12);
    // White belly
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(10, 18, 14, 5);
    // Eye & Gills
    ctx.fillStyle = '#000';
    ctx.fillRect(24, 13, 3, 3);
    ctx.fillStyle = '#334155';
    ctx.fillRect(12, 14, 1, 4);
    ctx.fillRect(15, 14, 1, 4);
  } else if (type === 'Pulpo') {
    // Octopus
    ctx.fillStyle = '#A855F7'; // Purple head
    ctx.beginPath();
    ctx.arc(16, 12, 11, 0, Math.PI * 2);
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(10, 10, 4, 5);
    ctx.fillRect(18, 10, 4, 5);
    ctx.fillStyle = '#000';
    ctx.fillRect(12, 12, 2, 3);
    ctx.fillRect(20, 12, 2, 3);
    // Curling tentacles
    ctx.fillStyle = '#9333EA';
    for (let i = 0; i < 5; i++) {
      const tx = 6 + i * 5;
      const ty = 20 + ((i + frame) % 2) * 3;
      ctx.fillRect(tx, ty, 4, 10);
    }
  }

  return canvasToImage(canvas);
}

// ----------------------------------------------------------------------------
// 5. CLOUDS (Nube/n1..n5)
// ----------------------------------------------------------------------------
function drawCloud(nType: number): HTMLImageElement {
  const w = 80;
  const h = 40;
  const { canvas, ctx } = createCanvas(w, h);

  const isNightCloud = (nType === 4 || nType === 5);
  const baseCol = isNightCloud ? '#334155' : '#FFFFFF';
  const shadowCol = isNightCloud ? '#1E293B' : '#E2E8F0';

  // Base shadow circles
  ctx.fillStyle = shadowCol;
  ctx.beginPath();
  ctx.arc(25, 24, 16, 0, Math.PI * 2);
  ctx.arc(42, 22, 18, 0, Math.PI * 2);
  ctx.arc(58, 24, 15, 0, Math.PI * 2);
  ctx.fill();

  // Top main cloud circles
  ctx.fillStyle = baseCol;
  ctx.beginPath();
  ctx.arc(25, 20, 15, 0, Math.PI * 2);
  ctx.arc(42, 16, 17, 0, Math.PI * 2);
  ctx.arc(58, 20, 14, 0, Math.PI * 2);
  ctx.fillRect(10, 20, 60, 12);
  ctx.fill();

  return canvasToImage(canvas);
}

// ----------------------------------------------------------------------------
// 6. CAULDRON / PIPES (Caldero)
// ----------------------------------------------------------------------------
function drawCauldron(direction: 'vertical' | 'horizontal'): HTMLImageElement {
  const size = 64;
  const { canvas, ctx } = createCanvas(size, size);

  if (direction === 'vertical') {
    // Pipe Rim
    ctx.fillStyle = '#16A34A'; // Pipe green
    ctx.fillRect(4, 0, 56, 16);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(8, 2, 48, 4);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(4, 12, 56, 4);

    // Pipe Body
    ctx.fillStyle = '#15803D';
    ctx.fillRect(8, 16, 48, 48);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(12, 16, 12, 48);

    // Magical Bubbling Pot Liquid inside rim
    ctx.fillStyle = '#A855F7';
    ctx.fillRect(8, 4, 48, 8);
    ctx.fillStyle = '#C084FC';
    ctx.beginPath();
    ctx.arc(16, 6, 3, 0, Math.PI * 2);
    ctx.arc(32, 7, 4, 0, Math.PI * 2);
    ctx.arc(48, 6, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Horizontal Pipe Rim
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(0, 4, 16, 56);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(2, 8, 4, 48);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(12, 4, 4, 56);

    // Pipe Body
    ctx.fillStyle = '#15803D';
    ctx.fillRect(16, 8, 48, 48);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(16, 12, 48, 12);

    // Magical Portal
    ctx.fillStyle = '#A855F7';
    ctx.fillRect(4, 8, 8, 48);
  }

  return canvasToImage(canvas);
}

// ----------------------------------------------------------------------------
// 7. BACKGROUNDS (512x288 pixel art vistas)
// ----------------------------------------------------------------------------
function drawBackground(bgName: string): HTMLImageElement {
  const w = 512;
  const h = 288;
  const { canvas, ctx } = createCanvas(w, h);

  if (bgName.includes('Día')) {
    // Day Sky Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#38BDF8');
    grad.addColorStop(0.7, '#BAE6FD');
    grad.addColorStop(1, '#E0F2FE');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Sun
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(420, 60, 30, 0, Math.PI * 2);
    ctx.fill();

    // Distant Hills
    ctx.fillStyle = '#86EFAC';
    ctx.beginPath();
    ctx.arc(100, 320, 180, 0, Math.PI * 2);
    ctx.arc(300, 340, 200, 0, Math.PI * 2);
    ctx.arc(480, 330, 160, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(200, 350, 190, 0, Math.PI * 2);
    ctx.arc(400, 360, 180, 0, Math.PI * 2);
    ctx.fill();
  } else if (bgName.includes('Atardecer')) {
    // Sunset Sky
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#7E22CE');
    grad.addColorStop(0.4, '#C026D3');
    grad.addColorStop(0.7, '#E11D48');
    grad.addColorStop(1, '#F97316');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Giant Sunset Sun
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(256, 180, 45, 0, Math.PI * 2);
    ctx.fill();

    // Silhouette Mountains
    ctx.fillStyle = '#31103F';
    ctx.beginPath();
    ctx.moveTo(0, 288);
    ctx.lineTo(80, 160);
    ctx.lineTo(160, 220);
    ctx.lineTo(280, 140);
    ctx.lineTo(380, 230);
    ctx.lineTo(480, 150);
    ctx.lineTo(512, 210);
    ctx.lineTo(512, 288);
    ctx.closePath();
    ctx.fill();
  } else if (bgName.includes('Noche')) {
    // Night Sky
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(0.7, '#1E1B4B');
    grad.addColorStop(1, '#31103F');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Crescent Moon
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(80, 70, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(90, 65, 22, 0, Math.PI * 2);
    ctx.fill();

    // Stars
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 60; i++) {
      const sx = (i * 37) % w;
      const sy = (i * 19) % (h - 80);
      ctx.fillRect(sx, sy, (i % 3 === 0) ? 2 : 1, (i % 3 === 0) ? 2 : 1);
    }
  } else if (bgName.includes('Cosmos')) {
    // Deep Space Nebula
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, w, h);

    // Nebulae
    const n1 = ctx.createRadialGradient(150, 100, 10, 150, 100, 120);
    n1.addColorStop(0, 'rgba(168, 85, 247, 0.4)');
    n1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = n1;
    ctx.fillRect(0, 0, w, h);

    const n2 = ctx.createRadialGradient(380, 180, 10, 380, 180, 140);
    n2.addColorStop(0, 'rgba(236, 72, 153, 0.35)');
    n2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = n2;
    ctx.fillRect(0, 0, w, h);

    // Ringed Planet
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(400, 80, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(400, 80, 35, 8, Math.PI / 6, 0, Math.PI * 2);
    ctx.stroke();

    // Dense Starfield
    ctx.fillStyle = '#FFF';
    for (let i = 0; i < 100; i++) {
      const sx = (i * 53) % w;
      const sy = (i * 29) % h;
      ctx.fillRect(sx, sy, (i % 5 === 0) ? 3 : 1, (i % 5 === 0) ? 3 : 1);
    }
  } else if (bgName.includes('Oceano')) {
    // Ocean Underwater
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0284C7');
    grad.addColorStop(0.5, '#0369A1');
    grad.addColorStop(1, '#0C4A6E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Water Caustic Sunbeams
    ctx.fillStyle = 'rgba(224, 242, 254, 0.15)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(50 + i * 80, 0);
      ctx.lineTo(90 + i * 80, 0);
      ctx.lineTo(140 + i * 80, h);
      ctx.lineTo(80 + i * 80, h);
      ctx.closePath();
      ctx.fill();
    }

    // Kelp & Corals at bottom
    ctx.fillStyle = '#15803D';
    for (let x = 20; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.quadraticCurveTo(x + 10, h - 40, x - 5, h - 80);
      ctx.quadraticCurveTo(x - 20, h - 120, x, h - 150);
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#16A34A';
      ctx.stroke();
    }
  }

  return canvasToImage(canvas);
}

// ----------------------------------------------------------------------------
// MAIN EXPORT: Generate all required game assets procedurally
// ----------------------------------------------------------------------------
export function generateProceduralAssetMap(): { [key: string]: HTMLImageElement } {
  const map: { [key: string]: HTMLImageElement } = {};

  // Player
  map['/Caminar/derecha 1.png'] = drawPlayerSprite('walk1');
  map['/Caminar/derecha 2.png'] = drawPlayerSprite('walk2');
  map['/Caminar/derecha 3.png'] = drawPlayerSprite('walk3');
  map['/Caminar/derecha 4.png'] = drawPlayerSprite('walk4');
  map['/agacharse.png'] = drawPlayerSprite('crouch');
  map['/disparar.png'] = drawPlayerSprite('shoot');
  map['/saltar.png'] = drawPlayerSprite('jump');
  map['/Nadar/Flotar.png'] = drawPlayerSprite('float');
  map['/Nadar/Nadar1.png'] = drawPlayerSprite('swim1');
  map['/Nadar/Nadar2.png'] = drawPlayerSprite('swim2');
  map['/Nadar/Nadar3.png'] = drawPlayerSprite('swim3');

  // Ground tile texture
  map['/suelo.png'] = drawGroundTile();

  // Sky Enemies (a..g)
  ['a', 'b', 'c', 'd', 'e', 'f', 'g'].forEach(type => {
    const frameCount = (type === 'd') ? 3 : 2;
    for (let f = 1; f <= frameCount; f++) {
      map[`/Niveles cielo abierto/enemigos/${type}${f}.png`] = drawSkyEnemy(type, f);
    }
  });

  // Aquatic Enemies
  const aquaticTypes = ['Piraña', 'Medusa', 'Calamar', 'Tiburón', 'Pulpo'];
  aquaticTypes.forEach(type => {
    for (let f = 1; f <= 2; f++) {
      map[`/Niveles acuaticos/enemigos acuaticos/${type}${f}.png`] = drawAquaticEnemy(type, f);
    }
  });

  // Clouds
  for (let n = 1; n <= 5; n++) {
    map[`/Nube/n${n}.png`] = drawCloud(n);
  }

  // Cauldrons / Pipes
  map['/Caldero/Caldero vertical.png'] = drawCauldron('vertical');
  map['/Caldero/Caldero horizontal.png'] = drawCauldron('horizontal');

  // Backgrounds
  const bgNames = [
    '/Niveles cielo abierto/Fondo/Atardecer1.png', '/Niveles cielo abierto/Fondo/Atardecer2.png',
    '/Niveles cielo abierto/Fondo/Cosmos1.png', '/Niveles cielo abierto/Fondo/Cosmos2.png',
    '/Niveles cielo abierto/Fondo/Día1.png', '/Niveles cielo abierto/Fondo/Día2.png',
    '/Niveles cielo abierto/Fondo/Noche1.png', '/Niveles cielo abierto/Fondo/Noche2.png',
    '/Niveles acuaticos/Fondo/Oceano1.png', '/Niveles acuaticos/Fondo/Oceano2.png', '/Niveles acuaticos/Fondo/Oceano3.png'
  ];

  bgNames.forEach(bgPath => {
    map[bgPath] = drawBackground(bgPath);
  });

  return map;
}
