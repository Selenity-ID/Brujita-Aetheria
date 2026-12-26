import { TileType } from './types';
import { HEIGHT, TILE_SIZE, WORLD_COUNT, LEVELS_PER_WORLD } from './constants';
import { NarrativeNode } from './narrative/types';
import { createBiomeNarrativeNodes } from './narrative/rendererOverlay';

export interface Biome {
  name: string;
  startX: number;
  endX: number;
  world: number;
  colors: { bg: string; ground: string; pipe: string; brick: string; question: string; mountain?: string };
  isOutdoors: boolean;
  isUnderwater: boolean;
  bgImage: string | null;
}

export interface LevelData {
  tiles: TileType[][];
  width: number;
  height: number;
  enemies: { type: string; x: number; y: number }[];
  isNight: boolean;
  isSunset: boolean;
  decorations: { type: string; nType: number; x: number; y: number; w: number; h: number; color?: string; timerOffset?: number }[];
  biomes: Biome[];
  narrativeNodes?: NarrativeNode[];
}

function randRange(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomHexColor() {
  const r = randRange(0, 255);
  const g = randRange(0, 255);
  const b = randRange(0, 255);
  return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`;
}

function generateRandomPalette(id: number) {
  const isOutdoors = Math.random() < 0.6;
  const isUnderwater = !isOutdoors && Math.random() < 0.5;
  
  const nouns = ['Valle', 'Caverna', 'Bosque', 'Abismo', 'Océano', 'Ruina', 'Templo', 'Desierto', 'Cumbres', 'Reino', 'Laberinto', 'Santuario'];
  const adjectives = ['Místico', 'de Cristal', 'Carmesí', 'de Obsidiana', 'Perdido', 'Eterno', 'Oscuro', 'Brillante', 'Olvidado', 'Esmeralda', 'Sombrío', 'Radiante', 'Blanco', 'Negro'];
  const name = `${nouns[randRange(0, nouns.length - 1)]} ${adjectives[randRange(0, adjectives.length - 1)]}`;

  return {
    name,
    bg: getRandomHexColor(),
    ground: getRandomHexColor(),
    pipe: getRandomHexColor(),
    brick: getRandomHexColor(),
    question: getRandomHexColor(),
    mountain: getRandomHexColor(),
    isOutdoors,
    isUnderwater
  };
}

export function generateLevel(): LevelData {
  const rows = Math.floor(HEIGHT / TILE_SIZE);
  const biomeWidthTiles = 200;
  const cols = biomeWidthTiles * 6;
  
  const tiles = Array.from({ length: rows }, () => Array(cols).fill(TileType.EMPTY));
  const enemies: { type: string; x: number; y: number }[] = [];
  const decorations: LevelData['decorations'] = [];
  const biomes: Biome[] = [];
  const narrativeNodes: NarrativeNode[] = [];
  const eventOrderOffset = randRange(0, 6);

  const timeRandom = Math.random();
  const isNight = timeRandom < 0.33;
  const isSunset = timeRandom >= 0.33 && timeRandom < 0.66;

  let currentY = rows - 2;

  for (let w = 1; w <= 6; w++) {
      const startX = (w - 1) * biomeWidthTiles;
      const endX = w * biomeWidthTiles;
      const palette = generateRandomPalette(w);
      
      let bgImage: string | null = null;

      if (palette.isOutdoors) {
        if (isNight) {
          decorations.push({ type: 'moon', nType: 0, x: startX * TILE_SIZE + randRange(100, 300), y: 50, w: 100, h: 100 });
        }
        for (let c = startX; c < endX; c += randRange(20, 50)) {
           decorations.push({ type: 'mountain', nType: 0, x: c * TILE_SIZE, y: (rows - 6) * TILE_SIZE, w: randRange(200, 400), h: randRange(150, 300) });
        }

        for (let c = startX; c < endX; c += randRange(8, 15)) {
           const randType = Math.random();
           let type = 'tree';
           if (randType < 0.2) type = 'ruins';
           else if (randType < 0.3) type = 'obelisk';
           else if (randType < 0.4) type = 'statue';
           else if (randType < 0.6) type = 'giant_crystal';
           else if (randType < 0.7) type = 'floating_crystal';

           const nType = randRange(1, 5);
           let y = 0;
           if (type === 'floating_crystal') y = randRange(1, rows - 7) * TILE_SIZE; 
           else y = (rows - 2) * TILE_SIZE; 
           
           const wSize = randRange(60, 120);
           const hSize = type === 'floating_crystal' ? wSize : randRange(150, 300);
           decorations.push({ type, nType, x: c * TILE_SIZE, y, w: wSize, h: hSize });
        }
      }

      const mutateColor = (hex: string) => {
        let color = parseInt(hex.slice(1), 16);
        const r = (color >> 16) + randRange(-20, 20);
        const g = ((color >> 8) & 0x00FF) + randRange(-20, 20);
        const b = (color & 0x0000FF) + randRange(-20, 20);
        const clamp = (v: number) => Math.max(0, Math.min(255, v));
        return `#${(1 << 24 | clamp(r) << 16 | clamp(g) << 8 | clamp(b)).toString(16).slice(1)}`;
      };

      biomes.push({
          name: palette.name,
          startX: startX * TILE_SIZE,
          endX: endX * TILE_SIZE,
          world: w,
          colors: { bg: palette.bg, ground: mutateColor(palette.ground), pipe: mutateColor(palette.pipe), brick: mutateColor(palette.brick), question: mutateColor(palette.question), mountain: palette.mountain },
          isOutdoors: palette.isOutdoors,
          isUnderwater: palette.isUnderwater,
          bgImage
      });

      const isDark = isNight || !palette.isOutdoors || palette.isUnderwater;
      const particleCount = randRange(2, 5); 
      for (let s = 0; s < particleCount; s++) {
         const x = randRange(startX * TILE_SIZE, endX * TILE_SIZE);
         const y = randRange(0, rows * TILE_SIZE);
         if (isDark) {
             const isSpore = Math.random() < 0.5;
             decorations.push({ type: 'firefly', nType: isSpore ? 1 : 0, x, y, w: randRange(2, 4), h: 0, color: ['#8B5CF6', '#C084FC', '#2DD4BF'][randRange(0, 2)], timerOffset: randRange(0, 100) });
         } else {
             decorations.push({ type: 'leaf', nType: 0, x, y, w: randRange(3, 6), h: 0, color: isSunset ? '#F59E0B' : '#A3E635', timerOffset: randRange(0, 100) });
         }
      }

      let gapCounter = 0;
      for (let x = startX; x < endX; x++) {
        const isBorder = (x - startX < 15) || (endX - x < 20);

        if (!isBorder) {
          if (gapCounter > 0) { gapCounter--; continue; }
          if (Math.random() < 0.05) { gapCounter = randRange(2, 4); continue; }
          if (Math.random() < 0.3) currentY += randRange(-1, 1);
          currentY = Math.max(rows - 8, Math.min(rows - 2, currentY));
        } else {
          if (currentY > rows - 2) currentY--;
          else if (currentY < rows - 2) currentY++;
        }

        for (let y = currentY; y < rows; y++) {
          if (x < cols) tiles[y][x] = TileType.GROUND;
        }

        if (!isBorder && tiles[currentY][x] === TileType.GROUND) {
          const r = Math.random();
          if (r < 0.008 && x < cols - 2 && currentY >= 2) {
            let eY = 0;
            if (Math.random() < 0.5) {
              tiles[currentY - 2][x] = TileType.CALDERO_HORIZ_TL; tiles[currentY - 2][x + 1] = TileType.CALDERO_HORIZ_TR;
              tiles[currentY - 1][x] = TileType.CALDERO_HORIZ_BL; tiles[currentY - 1][x + 1] = TileType.CALDERO_HORIZ_BR;
              eY = (currentY - 2) * TILE_SIZE;
            } else {
              const floatY = randRange(4, 6);
              if (currentY - floatY >= 2) {
                  tiles[currentY - floatY - 1][x] = TileType.CALDERO_VERT_TL; tiles[currentY - floatY - 1][x + 1] = TileType.CALDERO_VERT_TR;
                  tiles[currentY - floatY][x] = TileType.CALDERO_VERT_BL; tiles[currentY - floatY][x + 1] = TileType.CALDERO_VERT_BR;
                  eY = (currentY - floatY - 1) * TILE_SIZE;
              }
            }
            if (Math.random() < 0.4 && eY > 0) {
              const types = palette.isUnderwater ? ['Piraña', 'Medusa', 'Calamar'] : ['GOOMBA', 'KOOPA', 'SLIME', 'GHOST', 'BAT', 'SHOOTER'];
              enemies.push({ type: types[randRange(0, types.length - 1)], x: x * TILE_SIZE + TILE_SIZE/2, y: eY });
            }
            x++; 
          } 
          else if (r < 0.1 && x < cols - 5) {
            const islandW = randRange(3, 5);
            const islandY = currentY - randRange(3, 5);
            if (islandY > 2) {
                for (let i = 0; i < islandW; i++) tiles[islandY][x + i] = TileType.GROUND;
                if (Math.random() < 0.5) tiles[islandY - 1][x + randRange(0, islandW-1)] = Math.random() < 0.5 ? TileType.QUESTION_COIN : TileType.QUESTION_POWERUP;
                
                if (Math.random() < 0.6) {
                   const npcType = Math.random() < 0.5 ? 'NPC_FAIRY' : 'NPC_FROG';
                   enemies.push({ type: npcType, x: (x + 1) * TILE_SIZE, y: (islandY - 1) * TILE_SIZE });
                }
                
                x += islandW - 1;
            }
          }
          else if (r < 0.2) {
            const hOffset = Math.random() < 0.4 ? 1 : randRange(4, 5);
            const y = currentY - hOffset;
            if (y > 2) {
                const wObj = randRange(1, 3);
                for (let i = 0; i < wObj && x + i < cols - 5; i++) {
                  const typeR = Math.random();
                  tiles[y][x + i] = typeR < 0.4 ? TileType.QUESTION_COIN : typeR < 0.5 ? TileType.QUESTION_POWERUP : TileType.BRICK;
                }
                x += wObj - 1;
            }
          }
        }

        if (!isBorder && Math.random() < 0.15) {
          if (palette.isUnderwater) {
             const types = ['Piraña', 'Medusa', 'Calamar'];
             enemies.push({ type: types[randRange(0, types.length - 1)], x: x * TILE_SIZE, y: randRange(2, rows - 5) * TILE_SIZE });
          } else {
             const types = ['GOOMBA', 'KOOPA', 'SLIME', 'GHOST', 'BAT', 'SHOOTER'];
             enemies.push({ type: types[randRange(0, types.length - 1)], x: x * TILE_SIZE, y: (Math.random() < 0.3) ? -TILE_SIZE : (currentY - 2) * TILE_SIZE });
          }
        }
      }

      for(let by = rows-2; by < rows; by++) {
          for(let bx = endX - 25; bx <= endX; bx++) {
              tiles[by][bx] = TileType.GROUND;
          }
      }
      
      const bossTypes = ['BOSS', 'BOSS_WITCH', 'BOSS_WORM'];
      const randomBoss = bossTypes[randRange(0, bossTypes.length - 1)];

      if (w === 6) {
          enemies.push({ type: randomBoss, x: (endX - 15) * TILE_SIZE, y: (rows - 3) * TILE_SIZE });
          for (let by = rows - 5; by < rows - 2; by++) {
            for (let bx = endX - 6; bx < endX - 2; bx++) tiles[by][bx] = TileType.CASTLE;
          }
      } else {
          enemies.push({ type: randomBoss, x: (endX - 10) * TILE_SIZE, y: (rows - 3) * TILE_SIZE });
      }

      const biomeNodes = createBiomeNarrativeNodes({
        world: w,
        startX,
        endX,
        tiles,
        rows,
        eventOrderOffset
      });
      narrativeNodes.push(...biomeNodes);
  }

  return {
    tiles,
    width: cols * TILE_SIZE,
    height: rows * TILE_SIZE,
    enemies,
    isNight,
    isSunset,
    decorations,
    biomes,
    narrativeNodes
  };
}
