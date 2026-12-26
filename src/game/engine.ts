import { TileType, EntityType } from './types';
import { HEIGHT, TILE_SIZE, GRAVITY, JUMP_FORCE, MOVE_SPEED, RUN_SPEED, MAX_FALL_SPEED, FRICTION, TIME_LIMIT, WORLD_COUNT, LEVELS_PER_WORLD, WIDTH } from './constants';
import { LevelData, generateLevel } from './generator';
import { SoundEngine } from './audio';
import { NarrativeManager } from './narrative/manager';
import { AtmosphereAudio } from './narrative/soundAtmosphere';

export interface PlayerStats {
  score: number;
  coins: number;
  lives: number;
}

export class GameEngine {
  public world = 1;
  public level = 1;
  public time = TIME_LIMIT;
  public stats: PlayerStats = { score: 0, coins: 0, lives: 3 };
  public levelData!: LevelData;
  
  public player = {
    x: 50, y: 0, vx: 0, vy: 0, w: 32, h: 24,
    state: 0,
    isDead: false,
    facingRight: true,
    invulnerableTimer: 0,
    crouching: false,
    walkFrame: 0,
    distanceMoved: 0,
    shootingTimer: 0,
    blinkTimer: 0,
    hairInertiaX: 0,
    hairInertiaY: 0,
    isFlying: false,
    flyingTimer: 0,
    onGround: false
  };

  public entities: any[] = [];
  public particles: any[] = [];
  
  public cameraX = 0;
  public viewportWidth = WIDTH;
  public viewportHeight = HEIGHT;
  
  public state: 'MENU' | 'PLAYING' | 'GAMEOVER' | 'LEVEL_COMPLETED' | 'WORLD_COMPLETED' | 'GAME_WON' | 'PAUSED' = 'MENU';
  private accumulator = 0;
  public keys: { [key: string]: boolean } = {};
  public audio = new SoundEngine();
  public narrative = new NarrativeManager();
  public atmosphere = new AtmosphereAudio();
  private wasArrowDownPressed = false;
  private wasInteractPressed = false;

  constructor() {
    this.narrative.setSoundCueHandler((cue) => {
      if (!this.atmosphere.enabled) return;
      if (cue === 'knock') this.atmosphere.playKnocks();
      else if (cue === 'static') this.atmosphere.playStaticGlitch(0.6);
      else if (cue === 'chime') this.atmosphere.playMemoryChime(false);
      else if (cue === 'chime_eerie') this.atmosphere.playMemoryChime(true);
      else if (cue === 'pulse') this.atmosphere.playEntityPulse();
      else if (cue === 'shutter') this.atmosphere.playShutter();
    });
  }

  public setViewportSize(w: number, h: number) {
    this.viewportWidth = Math.max(480, Math.round(w));
    this.viewportHeight = Math.max(320, Math.round(h));
  }

  private initLevel() {
    this.levelData = generateLevel();
    
    this.player.x = 50;
    this.player.y = 100;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.isDead = false;
    this.player.w = 28;
    this.player.h = this.player.state > 0 ? 40 : 32;
    this.cameraX = 0;
    this.entities = [];
    this.particles = [];
    
    for (const en of this.levelData.enemies) {
      this.spawnEntity(en.type, en.x, en.y);
    }
  }

  public startGame() {
    this.stats = { score: 0, coins: 0, lives: 3 };
    this.player.state = 0;
    this.state = 'PLAYING';
    this.initLevel();
    this.narrative.onNewRun(this.levelData.narrativeNodes || []);
  }

  public getCurrentBiome() {
    return this.getBiomeAt(this.player.x);
  }

  public getBiomeAt(x: number) {
    if (!this.levelData || !this.levelData.biomes) return null;
    return this.levelData.biomes.find(b => x >= b.startX && x < b.endX) || this.levelData.biomes[this.levelData.biomes.length - 1];
  }

  private spawnEntity(type: string, x: number, y: number) {
    let w = 24, h = 24, vx = -1, vy = 0;
    if (type === 'BOSS' || type === 'BOSS_WITCH' || type === 'BOSS_WORM') { 
      w = 64; h = 64; vx = -1.5;
    }
    if (['GOOMBA', 'KOOPA', 'SLIME', 'GHOST', 'BAT', 'SHOOTER'].includes(type)) { 
      w = 32; 
      h = 32; 
    }
    if (['Piraña', 'Medusa', 'Calamar', 'Tiburón', 'Pulpo'].includes(type)) { 
      w = 32; 
      h = 32; 
      vx = (Math.random() < 0.5 ? 1 : -1) * (1 + Math.random());
      vy = (Math.random() < 0.5 ? 1 : -1) * 0.5;
    }
    this.entities.push({ type, x, y, w, h, vx, vy, state: 0, timer: 0 });
  }

  private spawnParticle(x: number, y: number, text: string, color: string) {
    this.particles.push({ type: 'text', x, y, text, color, timer: 30, vx: 0, vy: -1 });
  }

  private spawnBubble() {
    this.particles.push({
      type: 'bubble',
      x: this.cameraX + Math.random() * this.viewportWidth,
      y: HEIGHT + Math.random() * 20,
      r: 2 + Math.random() * 4,
      vx: (Math.random() - 0.5) * 0.5,
      vy: -1 - Math.random(),
      color: 'rgba(255, 255, 255, 0.4)',
      timer: 300
    });
  }

  public update(dt: number) {
    const safeDt = Math.min(dt, 100);
    const isPlaying = this.state === 'PLAYING' && !this.narrative.isBlockingOverlay();
    this.atmosphere.update(
      safeDt,
      this.narrative.save.currentLayer,
      isPlaying,
      this.narrative.currentBiomeTheme.hasFluorescentHints,
      this.narrative.anomaly.silenceTimer > 0
    );

    if (this.state !== 'PLAYING') return;
    if (this.narrative.isBlockingOverlay()) {
      return;
    }
    
    this.accumulator += safeDt;
    while (this.accumulator >= 1000/60) {
      this.step();
      this.accumulator -= 1000/60;
    }
  }

  private step() {
    if (this.player.isDead) {
      this.player.y += this.player.vy;
      this.player.vy += GRAVITY;
      if (this.player.y > HEIGHT + 100) {
        this.stats.lives--;
        if (this.stats.lives < 0) {
          this.state = 'GAMEOVER';
          this.narrative.onPlayerDeath();
        } else {
          this.initLevel();
          this.narrative.onRespawn(this.levelData.narrativeNodes || []);
        }
      }
      return;
    }

    if (this.player.invulnerableTimer > 0) this.player.invulnerableTimer--;
    if (this.player.shootingTimer > 0) this.player.shootingTimer--;
    
    if (Math.random() < 0.01 && this.player.blinkTimer <= 0) this.player.blinkTimer = 12;
    if (this.player.blinkTimer > 0) this.player.blinkTimer--;

    const biome = this.getCurrentBiome();
    const isUnderwater = biome ? biome.isUnderwater : false;
    if (biome) this.world = biome.world;

    this.updatePlayer(isUnderwater);
    this.updateEntities();
    this.updateParticles();

    this.narrative.update({
      playerX: this.player.x,
      playerY: this.player.y,
      playerW: this.player.w,
      playerH: this.player.h,
      facingRight: this.player.facingRight,
      cameraX: this.cameraX,
      viewportWidth: this.viewportWidth,
      world: this.world,
      biomeName: biome?.name || 'Zona Mística',
      entities: this.entities,
      isPlaying: this.state === 'PLAYING' && !this.narrative.isBlockingOverlay(),
    });

    // Interact with nearby narrative node or NPC via KeyE (or fresh ArrowDown tap when not entering a caldero)
    const interactPressed = Boolean(this.keys['KeyE']);
    const arrowDownPressed = Boolean(this.keys['ArrowDown']);
    if (interactPressed && !this.wasInteractPressed) {
      this.narrative.interactNearest();
    } else if (arrowDownPressed && !this.wasArrowDownPressed && !isUnderwater && this.narrative.nearPrompt) {
      this.narrative.interactNearest();
    }
    this.wasInteractPressed = interactPressed;
    this.wasArrowDownPressed = arrowDownPressed;
    
    if (isUnderwater && Math.random() < 0.05) {
       this.spawnBubble();
    }
    
    if (this.player.x > this.cameraX + this.viewportWidth / 2) {
      this.cameraX = this.player.x - this.viewportWidth / 2;
    }
    this.cameraX = Math.max(0, Math.min(this.cameraX, this.levelData.width - this.viewportWidth));
    
    if (this.player.y > HEIGHT) {
      this.killPlayer();
    }
  }

  private updatePlayer(isUnderwater: boolean) {
    let targetSpeed = 0;
    const speedLimit = (this.keys['ShiftLeft'] || this.keys['ShiftRight']) ? RUN_SPEED : MOVE_SPEED;

    this.player.crouching = !isUnderwater && this.keys['ArrowDown'] && this.player.state > 0;

    const isGrounded = this.player.onGround;

    if (this.keys['ArrowDown'] && isGrounded && !isUnderwater) {
       const cx = Math.floor((this.player.x + this.player.w / 2) / TILE_SIZE);
       const cy = Math.floor((this.player.y + this.player.h + 1) / TILE_SIZE);
       if (cy < this.levelData.tiles.length && cx >= 0 && cx < this.levelData.tiles[0].length) {
         const t = this.levelData.tiles[cy][cx];
          if (t === TileType.CALDERO_VERT_TL || t === TileType.CALDERO_VERT_TR) {
            this.narrative.onRiftEntered(this.world);
            if (Math.random() < 0.5 && this.world < WORLD_COUNT) {
               this.world++;
               this.initLevel();
               this.narrative.onRespawn(this.levelData.narrativeNodes || []);
            } else {
               this.stats.coins += 50;
               this.spawnParticle(this.player.x, this.player.y, "SECRET WARP!", "#FFD700");
            }
            this.state = 'LEVEL_COMPLETED';
            this.keys['ArrowDown'] = false;
            return;
          }
       }
    }

    if (this.keys['ArrowRight'] && isGrounded && !isUnderwater) {
       const cx = Math.floor((this.player.x + this.player.w + 1) / TILE_SIZE);
       const cy = Math.floor((this.player.y + this.player.h / 2) / TILE_SIZE);
       if (cy >= 0 && cy < this.levelData.tiles.length && cx >= 0 && cx < this.levelData.tiles[0].length) {
          const t = this.levelData.tiles[cy][cx];
          if (t === TileType.CALDERO_HORIZ_TL || t === TileType.CALDERO_HORIZ_BL) {
             this.narrative.onRiftEntered(this.world);
             if (Math.random() < 0.5 && this.world < WORLD_COUNT) {
                this.world++;
                this.initLevel();
                this.narrative.onRespawn(this.levelData.narrativeNodes || []);
             } else {
                this.stats.coins += 50;
                this.spawnParticle(this.player.x, this.player.y, "SECRET WARP!", "#FFD700");
             }
             this.state = 'LEVEL_COMPLETED';
             this.keys['ArrowRight'] = false;
             return;
          }
       }
    }

    if (!this.player.crouching) {
      if (this.keys['ArrowLeft']) {
        targetSpeed = -speedLimit;
        this.player.facingRight = false;
      }
      if (this.keys['ArrowRight']) {
        targetSpeed = speedLimit;
        this.player.facingRight = true;
      }
    }

    let overVoid = false;
    if (isUnderwater) {
       const px = Math.floor((this.player.x + this.player.w / 2) / TILE_SIZE);
       const startY = Math.floor((this.player.y + this.player.h) / TILE_SIZE);
       overVoid = true;
       if (px >= 0 && px < this.levelData.tiles[0].length) {
         for (let ty = startY; ty < this.levelData.tiles.length; ty++) {
           if (this.levelData.tiles[ty][px] !== TileType.EMPTY) {
             overVoid = false;
             break;
           }
         }
       }
    }

    const currentGravity = isUnderwater ? (overVoid ? GRAVITY * 0.4 : 0) : GRAVITY;
    const currentMaxFall = isUnderwater ? MAX_FALL_SPEED * 0.5 : MAX_FALL_SPEED;

    this.player.vx += (targetSpeed - this.player.vx) * 0.1;
    if (Math.abs(this.player.vx) < 0.1) this.player.vx = 0;

    if (isUnderwater && !this.keys['ArrowUp'] && !this.keys['ArrowDown']) {
       this.player.vy *= 0.9;
       if (Math.abs(this.player.vy) < 0.1) this.player.vy = 0;
    }

    this.player.vy += currentGravity;
    if (this.player.vy > currentMaxFall) this.player.vy = currentMaxFall;

    this.player.x += this.player.vx;
    this.handleCollisions(true);

    this.player.y += this.player.vy;
    this.player.onGround = false;
    this.handleCollisions(false);

    if (this.player.y < 0) {
       this.player.y = 0;
       if (this.player.vy < 0) this.player.vy = 0;
    }

    const isMoving = Math.abs(this.player.vx) > 0.5 || (isUnderwater && Math.abs(this.player.vy) > 0.5);
    if (isMoving && (isUnderwater || this.player.vy === 0)) {
       this.player.distanceMoved += Math.max(Math.abs(this.player.vx), Math.abs(this.player.vy));
       this.player.walkFrame = this.player.distanceMoved / 15;
    } else {
       this.player.walkFrame = 0;
       this.player.distanceMoved = 0;
    }

    const canJump = isUnderwater || this.player.onGround; 
    if (this.keys['ArrowUp'] && canJump && !this.player.crouching) {
      if (isUnderwater) {
         this.player.vy -= 0.6;
         if (this.player.vy < -5) this.player.vy = -5;
      } else {
         const runBonus = (Math.abs(this.player.vx) / RUN_SPEED) * 2;
         this.player.vy = -(JUMP_FORCE + runBonus);
         this.audio.playJump();
      }
    }
    
    if ((this.keys['ShiftLeft'] || this.keys['ShiftRight']) && this.keys['ArrowUp'] && !isGrounded && this.player.flyingTimer > 0) {
        this.player.isFlying = true;
        this.player.flyingTimer--;
        if (this.player.vy > -3) {
            this.player.vy = -3;
        }
    } else {
        this.player.isFlying = false;
        if (isGrounded) {
             this.player.flyingTimer = 60;
        }
    }
    
    if (isUnderwater && this.keys['ArrowDown']) {
       this.player.vy += 0.6;
       if (this.player.vy > 5) this.player.vy = 5;
    }

    if (this.keys['Space']) {
      this.triggerShoot();
      this.keys['Space'] = false;
    }
  }

  public triggerShoot() {
    if (this.player.isDead) return;
    if (this.entities.filter(e => e.type === 'FIREBALL' || e.type === 'MAGIC_STAR').length < 4) {
      const projType = this.player.state === 2 ? 'FIREBALL' : 'MAGIC_STAR';
      const tier = this.player.state;
      const vxDir = this.player.facingRight ? 1 : -1;
      let vxBase = 8;
      if (tier === 1) vxBase = 12;
      if (tier === 2) vxBase = 16;
      
      this.entities.push({
        type: projType,
        tier: tier,
        x: this.player.facingRight ? this.player.x + this.player.w : this.player.x - 12,
        y: this.player.y + 12,
        vx: vxBase * vxDir,
        vy: tier === 2 ? 0 : 2,
        w: tier === 2 ? 16 : 8,
        h: tier === 2 ? 16 : 8,
        damage: tier === 2 ? 4 : (tier === 1 ? 2 : 1),
        penetration: tier === 2 ? Infinity : (tier === 1 ? 2 : 1),
        timer: 0
      });
      this.player.shootingTimer = 15;
      this.audio.playMagic();
      this.spawnParticle(
        this.player.facingRight ? this.player.x + this.player.w : this.player.x,
        this.player.y,
        "✨ MAGIC!",
        this.player.state === 2 ? "#FB7185" : (this.player.state === 1 ? "#FDE047" : "#C084FC")
      );
    }
  }

  private addScore(points: number, x: number, y: number) {
    this.stats.score += points;
    this.spawnParticle(x, y, `+${points}`, '#FFFFFF');
    this.audio.playCoin();
  }

  private hitBlock(tx: number, ty: number) {
    const t = this.levelData.tiles[ty][tx];
    if (t === TileType.QUESTION_COIN) {
      this.levelData.tiles[ty][tx] = TileType.USED_BLOCK;
      this.stats.coins++;
      this.addScore(100, tx * TILE_SIZE, ty * TILE_SIZE);
      this.narrative.onBlockHit();
      if (this.stats.coins >= 100) {
        this.stats.coins -= 100;
        this.stats.lives++;
        this.spawnParticle(tx * TILE_SIZE, ty * TILE_SIZE - 20, '1-UP', '#00FF00');
      }
    } else if (t === TileType.QUESTION_POWERUP) {
      this.levelData.tiles[ty][tx] = TileType.USED_BLOCK;
      const r = Math.random();
      const ptype = this.player.state === 0 ? 'MUSHROOM' : (r < 0.2 ? 'ONEUP' : 'FLOWER');
      this.spawnEntity(ptype, tx * TILE_SIZE, (ty - 1) * TILE_SIZE);
      this.narrative.onBlockHit();
    } else if (t === TileType.BRICK) {
      if (this.player.state > 0) {
        this.levelData.tiles[ty][tx] = TileType.EMPTY;
        this.addScore(50, tx * TILE_SIZE, ty * TILE_SIZE);
      }
    }
  }

  private getTileRect(x: number, y: number) {
    return { x: x * TILE_SIZE, y: y * TILE_SIZE, w: TILE_SIZE, h: TILE_SIZE };
  }

  private intersect(r1: any, r2: any) {
    return r1.x < r2.x + r2.w && r1.x + r1.w > r2.x &&
           r1.y < r2.y + r2.h && r1.y + r1.h > r2.y;
  }

  private handleCollisions(isX: boolean) {
    const hitbox = { ...this.player };
    if (this.player.crouching) {
      hitbox.y += 24;
      hitbox.h -= 24;
    }

    const startX = Math.max(0, Math.floor(hitbox.x / TILE_SIZE));
    const endX = Math.min(this.levelData.tiles[0].length - 1, Math.floor((hitbox.x + hitbox.w) / TILE_SIZE));
    const startY = Math.max(0, Math.floor(hitbox.y / TILE_SIZE));
    const endY = Math.min(this.levelData.tiles.length - 1, Math.floor((hitbox.y + hitbox.h) / TILE_SIZE));

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        const t = this.levelData.tiles[y][x];
        if (t === TileType.EMPTY) continue;
        
        if (t === TileType.FLAGPOLE) {
          this.completeLevel();
          return;
        }

        const tileRect = this.getTileRect(x, y);
        if (this.intersect(hitbox, tileRect)) {
          if (isX) {
            if (this.player.vx > 0) {
              this.player.x = tileRect.x - this.player.w;
              this.player.vx = 0;
            } else if (this.player.vx < 0) {
              this.player.x = tileRect.x + tileRect.w;
              this.player.vx = 0;
            }
          } else {
            if (this.player.vy > 0) {
              this.player.y = tileRect.y - this.player.h;
              this.player.vy = 0;
              this.player.onGround = true;
            } else if (this.player.vy < 0) {
              this.player.y = tileRect.y + tileRect.h;
              this.player.vy = 0;
              this.hitBlock(x, y);
            }
          }
        }
      }
    }
  }

  private completeLevel() {
    this.addScore(1000, this.player.x, this.player.y - 20);
    this.state = 'GAME_WON';
    this.audio.playWin();
    this.narrative.onGameWon();
  }

  public nextLevel() {
    if (this.state === 'LEVEL_COMPLETED' || this.state === 'WORLD_COMPLETED') {
        this.startGame();
    }
  }

  private killPlayer() {
    this.player.isDead = true;
    this.player.vy = -10;
    this.player.vx = 0;
    this.audio.playDeath();
  }

  private damagePlayer() {
    if (this.player.invulnerableTimer > 0) return;
    if (this.player.state > 0) {
      this.player.state--;
      this.player.h = this.player.state > 0 ? 40 : 32;
      this.player.invulnerableTimer = 60;
      this.audio.playDamage();
    } else {
      this.killPlayer();
    }
  }

  private updateEntities() {
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const e = this.entities[i];
      if (!e) continue;
      let despawn = false;

      const isProjectile = e.type === 'FIREBALL' || e.type === 'MAGIC_STAR' || e.type === 'ENEMY_PROJECTILE';
      if (!isProjectile && Math.abs(e.x - this.cameraX) > 1500) {
        continue;
      }

      const isWaterEnemy = ['Piraña', 'Medusa', 'Calamar', 'Tiburón', 'Pulpo'].includes(e.type);
      const isFlyingEnemy = e.type === 'BAT' || e.type === 'GHOST' || e.type === 'NPC_FAIRY' || e.type === 'ENEMY_PROJECTILE';
      if (e.type !== 'FIREBALL' && e.type !== 'MAGIC_STAR' && !isWaterEnemy && !isFlyingEnemy) {
        e.vy += GRAVITY;
      }
      e.x += e.vx;
      this.handleEntityTileCollision(e, true);
      
      if (isFlyingEnemy) {
         if (e.timer === 0) e.y = HEIGHT / 2 - 50 + Math.random() * 100;
         e.vy = Math.sin(e.timer * 0.1) * 1.5;
      }

      e.y += e.vy;
      this.handleEntityTileCollision(e, false);

      if (e.y > HEIGHT) (!isWaterEnemy) ? despawn = true : e.vy = -e.vy;

      if (['GOOMBA', 'KOOPA', 'SLIME', 'GHOST', 'BAT', 'SHOOTER'].includes(e.type)) {
        e.timer++;
        
        if (e.type === 'GOOMBA' || e.type === 'KOOPA') {
           if (e.vx === 0) e.vx = -1.5; 
        } 
        else if (e.type === 'SLIME') {
           if (e.vx === 0) e.vx = -1.5;
           if (e.vy === 0 && Math.random() < 0.02) { 
              e.vy = -JUMP_FORCE * 1.3; 
              e.vx = Math.sign(this.player.x - e.x) * (2 + Math.random());
           }
        } 
        else if (e.type === 'BAT') {
           if (e.timer === 1) e.startY = e.y;
           if (e.vx === 0) e.vx = -2;
           e.vy = Math.sin(e.timer * 0.1) * 2;
        } 
        else if (e.type === 'GHOST') {
           const dx = this.player.x - e.x;
           const dy = this.player.y - e.y;
           const dist = Math.sqrt(dx*dx + dy*dy);
           if (dist < 400 && dist > 10) {
              e.vx = (dx / dist) * 1.2;
              e.vy = (dy / dist) * 1.2;
           } else {
              e.vx *= 0.9;
              e.vy *= 0.9;
           }
        } 
        else if (e.type === 'SHOOTER') {
           e.vx = 0;
           if (e.timer % 120 === 0) {
              const dx = this.player.x - e.x;
              const dy = this.player.y - e.y;
              const dist = Math.sqrt(dx*dx + dy*dy);
              if (dist < 500) {
                 this.entities.push({
                    type: 'ENEMY_PROJECTILE',
                    x: e.x + e.w/2,
                    y: e.y + e.h/2,
                    w: 12, h: 12,
                    vx: (dx / dist) * 4,
                    vy: (dy / dist) * 4,
                    timer: 0,
                    state: 0
                 });
              }
           }
        }
      } else if (e.type === 'NPC_FAIRY' || e.type === 'NPC_FROG') {
         if (this.narrative.anomaly.freezeAnimals) {
           e.vx = 0;
           continue;
         }
         e.timer++;
         if (e.type === 'NPC_FROG') {
            if (e.vy === 0 && Math.random() < 0.01) {
                e.vy = -8;
                e.vx = (Math.random() - 0.5) * 4;
            }
         } else if (e.type === 'NPC_FAIRY') {
            if (e.timer === 1) { e.startX = e.x; e.startY = e.y; }
            e.x = e.startX + Math.sin(e.timer * 0.05) * 40;
            e.y = e.startY + Math.cos(e.timer * 0.03) * 20;
            e.vx = 0; e.vy = 0;
         }
      } else if (isWaterEnemy) {
        e.timer++;
        if (e.type === 'Piraña' || e.type === 'Tiburón' || e.type === 'Calamar') {
           const px = this.player.x;
           const py = this.player.y;
           const dist = Math.sqrt((px - e.x) ** 2 + (py - e.y) ** 2);
           if (dist < 300) {
              if (e.timer % 30 === 0) {
                 e.vx += Math.sign(px - e.x) * 0.5;
                 e.vy += Math.sign(py - e.y) * 0.5;
              }
           }
        }
        if (e.type === 'Medusa' || e.type === 'Pulpo') {
           if (e.timer % 60 === 0) {
              e.vx += (Math.random() - 0.5) * 1.5;
              e.vy += (Math.random() - 0.5) * 1.5;
           }
        }
        const speedCap = (e.type === 'Tiburón') ? 3 : 2;
        if (e.vx > speedCap) e.vx = speedCap;
        if (e.vx < -speedCap) e.vx = -speedCap;
        if (e.vy > speedCap) e.vy = speedCap;
        if (e.vy < -speedCap) e.vy = -speedCap;

        if (e.vx === 0) e.vx = (Math.random() < 0.5 ? 1 : -1) * 2;
        if (e.vy === 0) e.vy = (Math.random() < 0.5 ? 1 : -1) * 2;

      } else if (e.type === 'FIREBALL' || e.type === 'MAGIC_STAR') {
        e.timer++;
        if (e.timer > 60) despawn = true;
        if (e.vx === 0) despawn = true;
      } else if (e.type === 'BOSS' || e.type === 'BOSS_WITCH' || e.type === 'BOSS_WORM') {
        e.timer++;
        
        if (e.type === 'BOSS') {
           if (e.timer % 150 === 0 && e.vy === 0) e.vy = -12;
           if (e.vx === 0) e.vx = (this.player.x > e.x) ? 1.5 : -1.5;
        } 
        else if (e.type === 'BOSS_WITCH') {
           e.vy = Math.sin(e.timer * 0.05) * 1;
           if (e.timer % 120 === 0) {
               e.vx = (this.player.x < e.x) ? -6 : 6;
           } else if (e.timer % 120 === 60) {
               e.vx = (this.player.x < e.x) ? -1 : 1;
               this.entities.push({
                   type: 'ENEMY_PROJECTILE', x: e.x + e.w/2, y: e.y + e.h/2,
                   w: 16, h: 16, vx: (this.player.x < e.x) ? -5 : 5, vy: 0, timer: 0, state: 0
               });
           }
        } 
        else if (e.type === 'BOSS_WORM') {
           if (e.timer % 200 < 100) {
               e.vy = 5;
               e.vx = (this.player.x > e.x) ? 3 : -3;
           } else if (e.timer % 200 === 100) {
               e.x = this.player.x;
               e.vy = -15;
               e.vx = 0;
           }
        }
      }

      if (!this.player.isDead && this.intersect(this.player, e)) {
        if (e.type === 'MUSHROOM') {
           this.player.state = Math.max(this.player.state, 1);
           this.player.h = 40;
           this.addScore(1000, e.x, e.y);
           despawn = true;
        } else if (e.type === 'ONEUP') {
           this.stats.lives++;
           this.addScore(0, e.x, e.y);
           this.spawnParticle(e.x, e.y, "1-UP", "#00FF00");
           despawn = true;
        } else if (e.type === 'FLOWER') {
           this.player.state = 2;
           this.player.h = 40;
           this.addScore(1000, e.x, e.y);
           despawn = true;
        } else if (['GOOMBA', 'KOOPA', 'SLIME', 'GHOST', 'BAT', 'SHOOTER', 'ENEMY_PROJECTILE'].includes(e.type) || isWaterEnemy || e.type.startsWith('BOSS')) {
           if (e.type !== 'ENEMY_PROJECTILE' && !isWaterEnemy && this.player.vy > 0 && this.player.y + this.player.h < e.y + e.h / 2) {
              if (e.type.startsWith('BOSS')) {
                 e.state++;
                 this.player.vy = -JUMP_FORCE / 2;
                 this.audio.playHit();
                 const maxHits = (this.world === 1 ? 4 : this.world === 6 ? 6 : 3);
                 if (e.state >= maxHits) {
                    this.addScore(5000, e.x, e.y);
                    this.narrative.onBossDefeated(this.world);
                    despawn = true;
                    if (this.world === 6) this.completeLevel();
                 }
              } else {
                 this.addScore(200, e.x, e.y);
                 despawn = true;
                 this.player.vy = -JUMP_FORCE / 2;
                 this.audio.playHit();
              }
           } else {
              this.damagePlayer();
           }
        }
      }

      if (e.type === 'FIREBALL' || e.type === 'MAGIC_STAR') {
         for (let j = this.entities.length - 1; j >= 0; j--) {
            const e2 = this.entities[j];
            if (!e2) continue;
            const isWaterEnemy2 = ['Piraña', 'Medusa', 'Calamar', 'Tiburón', 'Pulpo'].includes(e2.type);
            
            if (e2.type === 'FIREBALL' || e2.type === 'MAGIC_STAR' || e2.type === 'ENEMY_PROJECTILE' || e2.type.startsWith('NPC_') || e2.type === 'MUSHROOM' || e2.type === 'ONEUP' || e2.type === 'FLOWER') continue;
            
            if (e2.type.startsWith('BOSS') || ['GOOMBA', 'KOOPA', 'SLIME', 'GHOST', 'BAT', 'SHOOTER'].includes(e2.type) || isWaterEnemy2) {
               if (this.intersect(e, e2)) {
                  this.spawnParticle(e.x, e.y, "BANG!", "#FDE047");
                  this.audio.playHit();
                  
                  if (e2.type.startsWith('BOSS')) {
                     e2.state += (e.damage || 1);
                     const maxFireHits = (this.world === 1 ? 8 : this.world === 6 ? 12 : 5);
                     if (e2.state >= maxFireHits) {
                         this.addScore(5000, e2.x, e2.y);
                         this.entities.splice(j, 1);
                         if (j < i) i--;
                         this.narrative.onBossDefeated(this.world);
                         
                         this.state = 'WORLD_COMPLETED';
                         this.audio.playWin();
                         this.player.invulnerableTimer = 100;
                     }
                  } else {
                     this.addScore(100, e2.x, e2.y);
                     this.entities.splice(j, 1);
                     if (j < i) i--;
                  }
                  
                  if (e.penetration !== Infinity) {
                      e.penetration--;
                      if (e.penetration <= 0) {
                          despawn = true;
                          break;
                      }
                  }
               }
            }
         }
      }

      if (despawn && i >= 0 && i < this.entities.length) {
        this.entities.splice(i, 1);
      }
    }
  }

  private handleEntityTileCollision(e: any, isX: boolean) {
    if (e.type === 'FIREBALL') {
        const startX = Math.max(0, Math.floor(e.x / TILE_SIZE));
        const endX = Math.min(this.levelData.tiles[0].length - 1, Math.floor((e.x + e.w) / TILE_SIZE));
        const startY = Math.max(0, Math.floor(e.y / TILE_SIZE));
        const endY = Math.min(this.levelData.tiles.length - 1, Math.floor((e.y + e.h) / TILE_SIZE));
    
        for (let y = startY; y <= endY; y++) {
          for (let x = startX; x <= endX; x++) {
            if (this.levelData.tiles[y][x] !== TileType.EMPTY) {
                if (isX) e.vx = 0;
                else { e.vy = -4; }
            }
          }
        }
        return;
    }

    const startX = Math.max(0, Math.floor(e.x / TILE_SIZE));
    const endX = Math.min(this.levelData.tiles[0].length - 1, Math.floor((e.x + e.w) / TILE_SIZE));
    const startY = Math.max(0, Math.floor(e.y / TILE_SIZE));
    const endY = Math.min(this.levelData.tiles.length - 1, Math.floor((e.y + e.h) / TILE_SIZE));

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        const t = this.levelData.tiles[y][x];
        if (t !== TileType.EMPTY) {
          const tileRect = this.getTileRect(x, y);
          if (this.intersect(e, tileRect)) {
            if (isX) {
              if (e.vx > 0) { e.x = tileRect.x - e.w; e.vx *= -1; }
              else if (e.vx < 0) { e.x = tileRect.x + tileRect.w; e.vx *= -1; }
            } else {
              if (e.vy > 0) { e.y = tileRect.y - e.h; e.vy = 0; }
              else if (e.vy < 0) { e.y = tileRect.y + tileRect.h; e.vy = 0; }
            }
          }
        }
      }
    }
  }

  private updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.type === 'bubble') {
         p.vx += (Math.random() - 0.5) * 0.1;
      }
      p.timer--;
      if (p.timer <= 0 || p.y < -50) this.particles.splice(i, 1);
    }
  }
}
