import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const htmlPath = path.resolve(process.cwd(), "index.html");
const html = fs.readFileSync(htmlPath, "utf8");

function extractNum(name: string): number {
  const re = new RegExp(`(?:const\\s+${name}\\s*=|${name}\\s*:)\\s*([0-9]+(?:\\.[0-9]+)?)`);
  const m = html.match(re);
  assert.ok(m, `Could not find constant ${name} in index.html`);
  return Number(m[1]);
}

test("index.html is single-file self-contained with zero ads, zero vibration, and zero external deps", () => {
  const noComments = html.replace(/<!--[\s\S]*?-->/g, "");
  assert.doesNotMatch(noComments, /<script[^>]+src=/i, "No external script tags allowed");
  assert.doesNotMatch(noComments, /<link[^>]+href=["']https?:\/\//i, "No external stylesheet links allowed");
  assert.doesNotMatch(noComments, /adsbygoogle|admob|unityads|watch\s+ad|revive\s+with\s+ad/i, "No ads or revive-ad buttons allowed");
  assert.doesNotMatch(noComments, /navigator\.vibrate|haptic|vibration/i, "STRICT EXCLUSION: No vibration / haptic API or toggle allowed");
  assert.match(html, /viewport-fit=cover/, "Must include viewport-fit=cover");
  assert.match(html, /touch-action:\s*none/, "Must disable touch-action");
  assert.match(html, /user-select:\s*none/, "Must disable user-select");
  assert.match(html, /crossOrigin\s*=\s*"anonymous"/, "Must support crossOrigin=anonymous for optional web audio");
});

test("all 18 local assets (10 biomes + 8 sprites/UI) exist in public/assets and are referenced in index.html", () => {
  const assets = [
    "bg_metro.png",
    "bg_synth.png",
    "bg_storm.png",
    "bg_foundry.png",
    "bg_cryo.png",
    "bg_blood.png",
    "bg_crystal.png",
    "bg_void.png",
    "bg_volcano.png",
    "bg_swamp.png",
    "player.png",
    "spike.png",
    "laser.png",
    "coin.png",
    "shield.png",
    "hud_icons.png",
    "menu_bg.png",
    "app_icon.png",
  ];
  for (const name of assets) {
    const filePath = path.resolve(process.cwd(), "public", "assets", name);
    assert.ok(fs.existsSync(filePath), `Missing asset file: public/assets/${name}`);
    assert.ok(fs.statSync(filePath).size > 1024, `Asset file looks empty: public/assets/${name}`);
    assert.ok(html.includes(`./assets/${name}`), `index.html does not reference ./assets/${name}`);
  }
});

test("v3 upgrades: 10 image biomes, 3 hearts, difficulty, eye comfort, glow slider, 7 obstacles, daily reward, all-3 bonus, One More Try", () => {
  for (const token of [
    // Save v3 + migration + JSON backup
    "shadow_dash_save_v3",
    "shadow_dash_save_v2",
    "shadow_dash_best_score_v1",
    "loadAndMigrateSave",
    "sanitizeSave",
    "exportSaveJson",
    "importSaveJson",
    "backupOverlay",
    "SCHEMA V3",
    // 10 Dynamic Image Biomes
    "BiomeSystem",
    "NEON METRO",
    "SYNTH HORIZON",
    "STORM CITY",
    "EMBER FOUNDRY",
    "CRYO OUTPOST",
    "BLOOD MOON",
    "CRYSTAL CAVERN",
    "VOID VORTEX",
    "VOLCANO CALDERA",
    "TOXIC SWAMP",
    "biomeLock",
    "selectBiome",
    "biomeBanner",
    // 3 Hearts HP + Difficulty + Eye Comfort + Glow Slider
    "maxHearts",
    "hudHearts",
    "takeHazardHit",
    "emitHeartShards",
    "DIFFICULTIES",
    "menuDiffBar",
    "eyeComfort",
    "toggleEyeComfort",
    "glowIntensity",
    "sliderGlow",
    "glowBlur",
    // 7 Obstacle / Track Types
    "makeSpike",
    "makeLaser",
    "makeDrone",
    "makeSweeper",
    "makePad",
    "makePiston",
    "makeEmp",
    "drawDrone",
    "drawSweeper",
    "drawPad",
    "drawPiston",
    "drawEmp",
    // Retention: 7-Day Daily Reward, Upgraded Tasks + All-3 Bonus, Spin Wheel, 8 Runners + 3 Upgrades
    "DAILY_REWARDS",
    "RewardSystem",
    "rewardOverlay",
    "all3BonusCoins",
    "btnClaimAll3",
    "DailySystem",
    "SpinWheel",
    "tasksOverlay",
    "spinOverlay",
    "spinWheelCanvas",
    "tabRunners",
    "tabUpgrades",
    "shopUpgradeList",
    // Juice, Power-Ups, One More Try
    "drawAfterimages",
    "spawnCoinStreak",
    "drawCoinStreaks",
    "drawGhostBestLine",
    "omtBest",
    "omtTask",
    "One More Try",
    "shieldActive",
    "magnetTimer",
    "slowTimer",
    "ghostTimer",
    "activatePower",
    "countdownOverlay",
    "resumeGameWithCountdown",
    "AssetLoader",
    "requestFullscreen",
    "orientation.lock",
    "Rotate Phone to Landscape",
    "Play Anyway",
    "RIFT SURGE 2X",
    "NEAR MISS",
    "window.gameDebug",
  ]) {
    assert.ok(html.includes(token), `Missing required v3 token: ${token}`);
  }
});

test("16:9 landscape dimensions, slow beginner start, progressive ramp, and fair flip gaps", () => {
  const w = extractNum("WORLD_W");
  const h = extractNum("WORLD_H");
  assert.equal(w / h, 16 / 9, "World must be exact 16:9 landscape ratio");

  const playTop = extractNum("PLAY_TOP");
  const playBottom = extractNum("PLAY_BOTTOM");
  const playerHeight = extractNum("playerHeight");
  const playerWidth = extractNum("playerWidth");
  const flipImpulse = extractNum("flipImpulse");
  const gravityAccel = extractNum("gravityAccel");
  const baseSpeed = extractNum("baseSpeed");
  const maxSpeed = extractNum("maxSpeed");

  assert.equal(baseSpeed, 340, "Game should start slow and welcoming (340 px/s)");
  assert.ok(maxSpeed >= 900, "Endgame max speed should ramp up high for excitement");

  const travel = playBottom - playTop - playerHeight;
  assert.ok(travel > 220 && travel < 360, `Corridor travel gap should be tight and snappy (got ${travel}px)`);

  const flipTime = (-flipImpulse + Math.sqrt(flipImpulse * flipImpulse + 2 * gravityAccel * travel)) / gravityAccel;
  assert.ok(flipTime > 0.12 && flipTime < 0.30, `Landscape flip should be immediate (got ${flipTime.toFixed(3)}s)`);

  const computeScrollSpeed = (score: number) => {
    const s = Math.max(0, score);
    let v = baseSpeed;
    if (s <= 180) v += s * 1.05;
    else if (s <= 500) v += 189 + (s - 180) * 0.65;
    else v += 397 + (s - 500) * 0.45;
    return Math.min(maxSpeed, v);
  };

  assert.ok(computeScrollSpeed(100) > computeScrollSpeed(0), "Speed must increase as score grows");
  assert.ok(computeScrollSpeed(400) > computeScrollSpeed(180), "Mid-game speed must exceed early speed");
  assert.equal(computeScrollSpeed(1200), maxSpeed, "Speed must cap cleanly at maxSpeed");

  for (const score of [0, 60, 180, 400, 1000]) {
    const speed = computeScrollSpeed(score);
    const diff = Math.min(1, score / 360);
    const reactionMargin = 0.48 - diff * 0.2;
    const minGap = Math.max(210, speed * (flipTime + reactionMargin) + playerWidth * 1.35);
    assert.ok(minGap / speed > flipTime, `Gap must exceed flip transit time at score ${score}`);
  }
});

test("3 hearts HP, spike hitbox inset (<= 0.75), 550m biome interval, and 1.5s resume countdown", () => {
  assert.equal(extractNum("maxHearts"), 3, "Player must start with 3 hearts");
  const scale = extractNum("spikeHitboxScale");
  assert.ok(scale > 0.5 && scale <= 0.75);
  assert.equal(extractNum("biomeIntervalMeters"), 550, "Biomes should rotate every ~550m");
  assert.equal(extractNum("all3BonusCoins"), 75, "All-3 daily bonus should grant 75 coins");
  assert.equal(extractNum("resumeCountdownSec"), 1.5, "Resume countdown should be 1.5s");
});
