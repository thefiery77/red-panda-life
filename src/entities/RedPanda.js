import * as THREE from 'three';
import { PALETTE, rgba } from '../art/palette.js';
import { fillWatercolor, seededRandom, traceOrganicBlob } from '../art/watercolor.js';
import { makeCanvasTexture } from '../art/textureFactory.js';

/**
 * Hand-drawn watercolor + ink Red Panda character rig in Three.js 2D.
 * Faithfully inspired by the user's two attached reference sketches:
 *  - Drawing 24: playful bow/stretch (`stretch`) and upright waving (`armsUp`)
 *  - Drawing 23: cozy back-view stargazing (`sitBack`)
 * Plus cozy life-sim poses: `stand`, `walk`, `cuddle`, `kiss`, `sleep`, `watchTV`, `eat`.
 */

function paintStripedTail(ctx, points, widthBase, widthTip, colors, seed = 10) {
  const rand = seededRandom(seed);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Build smooth path along tail spine
  const sample = (t) => {
    // Simple quadratic interpolation across 3 points
    const [p0, p1, p2] = points;
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    };
  };

  const steps = 28;
  // Base dark outline pass
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = sample(t);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = widthBase + 6;
  ctx.stroke();

  // Alternating watercolor stripes
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1.2) / steps;
    const p0 = sample(Math.min(1, t0));
    const p1 = sample(Math.min(1, t1));
    const w = widthBase * (1 - t0 * 0.22) + widthTip * (t0 * 0.22);
    let col = colors.orange;
    if (t0 > 0.8) {
      col = colors.brown;
    } else if (Math.floor(t0 * 9.5) % 2 === 1) {
      col = PALETTE.pandaCream;
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();

    // Subtle wobbly ink crosshatch edge
    if (rand() > 0.72) {
      ctx.fillStyle = rgba(PALETTE.paperLight, 0.22);
      ctx.beginPath();
      ctx.arc(p0.x + (rand() - 0.5) * 6, p0.y + (rand() - 0.5) * 6, 3 + rand() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function paintPandaHead(ctx, cx, cy, r, colors, expr = 'happy', opts = {}) {
  const { facingRight = true, showScarf = false, scarfColor = PALETTE.xmasRed, holly = false, partyHat = false } = opts;
  const dir = facingRight ? 1 : -1;
  ctx.save();
  ctx.translate(cx, cy);

  // Back ear
  ctx.save();
  ctx.translate(dir * r * 0.55, -r * 0.62);
  ctx.rotate(dir * 0.35);
  ctx.beginPath();
  ctx.moveTo(-r * 0.32, r * 0.2);
  ctx.quadraticCurveTo(0, -r * 0.65, r * 0.34, r * 0.2);
  ctx.closePath();
  ctx.fillStyle = PALETTE.pandaCream;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.restore();

  // Front ear
  ctx.save();
  ctx.translate(-dir * r * 0.52, -r * 0.62);
  ctx.rotate(-dir * 0.3);
  ctx.beginPath();
  ctx.moveTo(-r * 0.34, r * 0.2);
  ctx.quadraticCurveTo(0, -r * 0.7, r * 0.34, r * 0.2);
  ctx.closePath();
  ctx.fillStyle = PALETTE.pandaCream;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  // Cute inner orange tuft
  ctx.beginPath();
  ctx.moveTo(-r * 0.14, r * 0.08);
  ctx.lineTo(0, -r * 0.32);
  ctx.lineTo(r * 0.16, r * 0.08);
  ctx.closePath();
  ctx.fillStyle = colors.orange;
  ctx.fill();
  ctx.restore();

  // Main head blob
  traceOrganicBlob(ctx, 0, 0, r * 1.08, r * 0.92, { points: 18, wobble: 0.05, seed: 31 });
  fillWatercolor(ctx, -r * 1.2, -r, r * 2.4, r * 2, colors.orange, {
    alpha: 0.98,
    blooms: 5,
    seed: 19,
    variationHex: colors.orangeLight,
  });
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.6;
  ctx.stroke();

  // Cream cheek patches
  ctx.fillStyle = PALETTE.pandaCream;
  traceOrganicBlob(ctx, dir * r * 0.32, r * 0.14, r * 0.52, r * 0.42, { points: 12, wobble: 0.06, seed: 4 });
  ctx.fill();
  traceOrganicBlob(ctx, -dir * r * 0.35, r * 0.22, r * 0.36, r * 0.3, { points: 10, wobble: 0.05, seed: 8 });
  ctx.fill();

  // Eyebrow cream dots (iconic red panda trait!)
  ctx.fillStyle = PALETTE.pandaCream;
  ctx.beginPath();
  ctx.ellipse(dir * r * 0.32, -r * 0.34, r * 0.16, r * 0.1, dir * -0.2, 0, Math.PI * 2);
  ctx.ellipse(-dir * r * 0.18, -r * 0.32, r * 0.14, r * 0.09, dir * 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Cream muzzle
  ctx.fillStyle = PALETTE.pandaCream;
  ctx.beginPath();
  ctx.ellipse(dir * r * 0.28, r * 0.26, r * 0.38, r * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes by expression
  ctx.strokeStyle = PALETTE.ink;
  ctx.fillStyle = PALETTE.ink;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  const eyeY = -r * 0.05;
  const ex1 = dir * r * 0.42;
  const ex2 = -dir * r * 0.04;

  if (expr === 'happy' || expr === 'sleep' || expr === 'cuddle') {
    ctx.beginPath();
    ctx.arc(ex1, eyeY + 3, r * 0.11, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex2, eyeY + 4, r * 0.11, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (expr === 'kiss') {
    ctx.beginPath();
    ctx.arc(ex1, eyeY + 3, r * 0.11, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex2, eyeY + 4, r * 0.1, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    // Open sparkling eyes
    ctx.beginPath();
    ctx.arc(ex1, eyeY, r * 0.09, 0, Math.PI * 2);
    ctx.arc(ex2, eyeY + 2, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex1 + dir * 2, eyeY - 2, r * 0.032, 0, Math.PI * 2);
    ctx.arc(ex2 + dir * 2, eyeY, r * 0.032, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft watercolor blush cheeks
  ctx.fillStyle = rgba(PALETTE.pandaBlush, expr === 'kiss' || expr === 'cuddle' ? 0.65 : 0.42);
  ctx.beginPath();
  ctx.ellipse(ex1 + dir * r * 0.08, eyeY + r * 0.24, r * 0.18, r * 0.11, 0, 0, Math.PI * 2);
  ctx.ellipse(ex2 - dir * r * 0.12, eyeY + r * 0.24, r * 0.16, r * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny button nose
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.ellipse(dir * r * 0.34, r * 0.18, r * 0.09, r * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  if (expr === 'laugh') {
    ctx.fillStyle = '#c45b4d';
    ctx.beginPath();
    ctx.arc(dir * r * 0.3, r * 0.32, r * 0.16, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expr === 'kiss') {
    ctx.beginPath();
    ctx.arc(dir * r * 0.56, r * 0.28, r * 0.08, -Math.PI * 0.4, Math.PI * 0.6);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(dir * r * 0.2, r * 0.32);
    ctx.quadraticCurveTo(dir * r * 0.32, r * 0.44, dir * r * 0.44, r * 0.32);
    ctx.stroke();
  }

  // Optional tiny holly leaf / berry for Christmas distinction
  if (holly) {
    ctx.save();
    ctx.translate(-dir * r * 0.44, -r * 0.66);
    ctx.fillStyle = PALETTE.treeGreen;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-10, -4, 12, 6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(10, -4, 12, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.xmasRed;
    ctx.beginPath();
    ctx.arc(0, -1, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Optional cute conical birthday party hat with pom-pom!
  if (partyHat) {
    ctx.save();
    ctx.translate(0, -r * 0.68);
    ctx.rotate(dir * 0.14);
    ctx.beginPath();
    ctx.moveTo(-r * 0.44, r * 0.1);
    ctx.lineTo(0, -r * 0.92);
    ctx.lineTo(r * 0.44, r * 0.1);
    ctx.closePath();
    ctx.fillStyle = PALETTE.flowerPink;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Cute golden stripe across hat
    ctx.strokeStyle = PALETTE.starYellow;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.24, -r * 0.28);
    ctx.lineTo(r * 0.24, -r * 0.28);
    ctx.stroke();
    // Fluffy yellow pom-pom on top
    ctx.fillStyle = PALETTE.starYellow;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -r * 0.94, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Optional tiny cozy scarf hint
  if (showScarf) {
    ctx.save();
    ctx.fillStyle = scarfColor;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-r * 0.65, r * 0.7, r * 1.3, r * 0.28, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawPoseCanvas(pose, colors, opts = {}) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const { scarfColor = PALETTE.xmasRed, holly = false, showScarf = false, partyHat = false } = opts;

  if (pose === 'armsUp') {
    // Inspired directly by Drawing 24 (right panda standing upright raising both dark brown arms!)
    paintStripedTail(
      ctx,
      [
        { x: 265, y: 375 },
        { x: 430, y: 390 },
        { x: 390, y: 205 },
      ],
      48,
      36,
      colors,
      24
    );

    // Body (standing orange back/side + dark brown belly/legs)
    ctx.beginPath();
    ctx.moveTo(200, 210);
    ctx.quadraticCurveTo(300, 195, 315, 320);
    ctx.quadraticCurveTo(318, 415, 255, 425);
    ctx.lineTo(185, 425);
    ctx.quadraticCurveTo(175, 320, 200, 210);
    ctx.closePath();
    fillWatercolor(ctx, 165, 195, 165, 240, colors.orange, { alpha: 0.98, seed: 25, variationHex: colors.orangeLight });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Dark brown belly & legs
    ctx.fillStyle = colors.brown;
    ctx.beginPath();
    ctx.moveTo(192, 235);
    ctx.quadraticCurveTo(255, 235, 260, 320);
    ctx.quadraticCurveTo(260, 415, 255, 435);
    ctx.lineTo(298, 435);
    ctx.quadraticCurveTo(300, 412, 282, 405);
    ctx.lineTo(250, 398);
    ctx.lineTo(235, 435);
    ctx.lineTo(176, 435);
    ctx.quadraticCurveTo(170, 405, 192, 398);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head peeking happily between raised arms!
    paintPandaHead(ctx, 224, 178, 56, colors, 'laugh', { facingRight: false, holly, partyHat });

    // Raised left arm
    ctx.fillStyle = colors.brown;
    ctx.beginPath();
    ctx.moveTo(198, 250);
    ctx.quadraticCurveTo(150, 185, 128, 125);
    ctx.quadraticCurveTo(124, 96, 152, 102);
    ctx.quadraticCurveTo(168, 130, 205, 205);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raised right arm
    ctx.beginPath();
    ctx.moveTo(235, 245);
    ctx.quadraticCurveTo(252, 175, 258, 118);
    ctx.quadraticCurveTo(262, 92, 286, 102);
    ctx.quadraticCurveTo(286, 145, 258, 245);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tiny paw pads
    ctx.fillStyle = PALETTE.pandaCream;
    ctx.beginPath();
    ctx.arc(146, 114, 5, 0, Math.PI * 2);
    ctx.arc(272, 114, 5, 0, Math.PI * 2);
    ctx.fill();

    if (showScarf) {
      ctx.fillStyle = scarfColor;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(184, 228, 86, 20, 9);
      ctx.fill();
      ctx.stroke();
    }
  } else if (pose === 'stretch') {
    // Inspired directly by Drawing 24 (left panda bowing/stretching joyfully with striped tail up!)
    paintStripedTail(
      ctx,
      [
        { x: 145, y: 318 },
        { x: 112, y: 215 },
        { x: 245, y: 120 },
      ],
      48,
      36,
      colors,
      44
    );

    // Orange curved back/body
    ctx.beginPath();
    ctx.moveTo(118, 358);
    ctx.quadraticCurveTo(110, 255, 205, 270);
    ctx.quadraticCurveTo(275, 285, 310, 352);
    ctx.lineTo(310, 415);
    ctx.lineTo(118, 415);
    ctx.closePath();
    fillWatercolor(ctx, 110, 255, 210, 170, colors.orange, { alpha: 0.98, seed: 28, variationHex: colors.orangeLight });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Dark brown belly & outstretched playful front paw
    ctx.fillStyle = colors.brown;
    ctx.beginPath();
    ctx.moveTo(118, 365);
    ctx.quadraticCurveTo(185, 388, 285, 392);
    ctx.lineTo(378, 385);
    ctx.quadraticCurveTo(405, 384, 405, 405);
    ctx.quadraticCurveTo(400, 424, 365, 424);
    ctx.lineTo(132, 424);
    ctx.quadraticCurveTo(106, 422, 118, 365);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raised waving paw
    ctx.beginPath();
    ctx.moveTo(312, 390);
    ctx.quadraticCurveTo(368, 352, 384, 326);
    ctx.quadraticCurveTo(402, 322, 402, 344);
    ctx.quadraticCurveTo(382, 378, 336, 408);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute laughing head resting forward
    paintPandaHead(ctx, 318, 316, 56, colors, 'laugh', { facingRight: true, holly, showScarf, scarfColor, partyHat });
  } else if (pose === 'sitBack') {
    // Inspired directly by Drawing 23 (peaceful rear silhouette gazing at the moon & star!)
    paintStripedTail(
      ctx,
      [
        { x: 235, y: 372 },
        { x: 118, y: 392 },
        { x: 96, y: 278 },
      ],
      48,
      30,
      colors,
      23
    );

    // Fluffy orange back body
    traceOrganicBlob(ctx, 272, 336, 98, 86, { points: 18, wobble: 0.06, seed: 23 });
    fillWatercolor(ctx, 165, 240, 215, 190, colors.orange, { alpha: 0.98, seed: 23, variationHex: colors.orangeLight });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Rear head with pointed ears
    ctx.save();
    ctx.translate(274, 216);
    // Ears
    ctx.beginPath();
    ctx.moveTo(-48, -14);
    ctx.lineTo(-56, -78);
    ctx.lineTo(-14, -44);
    ctx.closePath();
    ctx.fillStyle = colors.orange;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(46, -14);
    ctx.lineTo(54, -76);
    ctx.lineTo(14, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    traceOrganicBlob(ctx, 0, 0, 62, 54, { points: 16, wobble: 0.05, seed: 77 });
    fillWatercolor(ctx, -68, -60, 136, 120, colors.orange, { alpha: 0.98, seed: 77, variationHex: colors.orangeLight });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.6;
    ctx.stroke();
    ctx.restore();

    if (showScarf) {
      ctx.fillStyle = scarfColor;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(222, 258, 104, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(284, 276, 22, 56, 8);
      ctx.fill();
      ctx.stroke();
    }
  } else if (pose === 'sleep') {
    // Cozy curled-up sleeping ball wrapped in striped tail
    traceOrganicBlob(ctx, 255, 345, 118, 76, { points: 20, wobble: 0.05, seed: 91 });
    fillWatercolor(ctx, 130, 265, 250, 165, colors.orange, { alpha: 0.98, seed: 91, variationHex: colors.orangeLight });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Dark brown underside tucked neatly
    ctx.fillStyle = colors.brown;
    ctx.beginPath();
    ctx.ellipse(255, 405, 86, 22, 0, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    // Striped tail wrapping snugly around the front
    paintStripedTail(
      ctx,
      [
        { x: 145, y: 368 },
        { x: 240, y: 425 },
        { x: 360, y: 362 },
      ],
      42,
      32,
      colors,
      93
    );

    paintPandaHead(ctx, 304, 314, 52, colors, 'sleep', { facingRight: true, holly, partyHat });
  } else if (pose === 'cuddle' || pose === 'kiss' || pose === 'watchTV' || pose === 'eat' || pose === 'eatPizza' || pose === 'eatBurger' || pose === 'eatSushi' || pose === 'cooking' || pose === 'reading' || pose === 'gaming' || pose === 'drawing' || pose === 'music' || pose === 'tea') {
    // Cozy seated side-facing pose
    paintStripedTail(
      ctx,
      [
        { x: 205, y: 382 },
        { x: 96, y: 392 },
        { x: 90, y: 274 },
      ],
      46,
      32,
      colors,
      52
    );

    // Rounded seated orange body
    traceOrganicBlob(ctx, 250, 326, 86, 94, { points: 16, wobble: 0.05, seed: 63 });
    fillWatercolor(ctx, 158, 224, 185, 200, colors.orange, { alpha: 0.98, seed: 63, variationHex: colors.orangeLight });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Dark brown belly & paws
    ctx.fillStyle = colors.brown;
    ctx.beginPath();
    ctx.ellipse(282, 355, 44, 62, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Little paws resting
    ctx.beginPath();
    ctx.ellipse(295, 412, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(242, 412, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Optional snack or hobby prop in paws!
    if (pose === 'eat') {
      ctx.fillStyle = PALETTE.grassGreen;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(306, 304, 14, 72, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.grassLight;
      ctx.beginPath();
      ctx.ellipse(324, 314, 16, 7, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (pose === 'eatPizza') {
      // Cute slice of Margherita pizza held in paws!
      ctx.save();
      ctx.translate(332, 336);
      ctx.rotate(-0.22);
      // Crust
      ctx.fillStyle = '#e5a95e';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-28, -24);
      ctx.lineTo(28, -24);
      ctx.lineTo(0, 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tomato sauce triangle
      ctx.fillStyle = '#d95742';
      ctx.beginPath();
      ctx.moveTo(-20, -14);
      ctx.lineTo(20, -14);
      ctx.lineTo(0, 24);
      ctx.closePath();
      ctx.fill();
      // Melted mozzarella dots & basil leaf
      ctx.fillStyle = '#faf0d6';
      ctx.beginPath();
      ctx.arc(-6, -6, 6, 0, Math.PI * 2);
      ctx.arc(8, -2, 5.5, 0, Math.PI * 2);
      ctx.arc(0, 8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.grassGreen;
      ctx.beginPath();
      ctx.ellipse(2, -10, 6, 3.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (pose === 'eatBurger') {
      // Cozy hand-drawn burger held in paws!
      ctx.save();
      ctx.translate(334, 336);
      ctx.fillStyle = '#dfaa68';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-26, 4, 52, 13, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6b3e28';
      ctx.fillRect(-26, -5, 52, 10);
      ctx.strokeRect(-26, -5, 52, 10);
      ctx.fillStyle = '#89ad65';
      ctx.fillRect(-28, -10, 56, 6);
      ctx.fillStyle = '#e5b16c';
      ctx.beginPath();
      ctx.arc(0, -9, 26, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (pose === 'eatSushi') {
      // Cute salmon nigiri held in paws!
      ctx.save();
      ctx.translate(334, 338);
      ctx.fillStyle = PALETTE.paperLight;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-22, 0, 44, 18, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#eb7a54';
      ctx.beginPath();
      ctx.roundRect(-24, -10, 48, 13, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2d2b28';
      ctx.fillRect(-5, -10, 10, 28);
      ctx.restore();
    } else if (pose === 'cooking') {
      // Cozy mixing bowl + wooden spoon!
      ctx.save();
      ctx.translate(332, 342);
      ctx.fillStyle = '#c85a48';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Wooden spoon sticking out
      ctx.strokeStyle = PALETTE.woodWarm;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(4, -2);
      ctx.lineTo(22, -32);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    } else if (pose === 'reading') {
      // Open cream-paper book with cozy terracotta cover
      ctx.save();
      ctx.translate(332, 336);
      ctx.rotate(-0.18);
      ctx.fillStyle = '#c45b43';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-42, -26, 84, 52, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.paperLight;
      ctx.beginPath();
      ctx.roundRect(-36, -22, 34, 42, 3);
      ctx.roundRect(2, -22, 34, 42, 3);
      ctx.fill();
      ctx.stroke();
      // Little ink text lines
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = PALETTE.inkSoft;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-29, -11 + i * 10);
        ctx.lineTo(-9, -11 + i * 10);
        ctx.moveTo(9, -11 + i * 10);
        ctx.lineTo(29, -11 + i * 10);
        ctx.stroke();
      }
      ctx.restore();
    } else if (pose === 'gaming') {
      // Cozy retro handheld game console with glowing screen
      ctx.save();
      ctx.translate(332, 338);
      ctx.rotate(-0.14);
      ctx.fillStyle = '#7b8f9e';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-34, -26, 68, 52, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#cfe2b8';
      ctx.beginPath();
      ctx.roundRect(-24, -18, 48, 26, 5);
      ctx.fill();
      ctx.stroke();
      // Tiny D-pad & red buttons
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, 16);
      ctx.lineTo(-8, 16);
      ctx.moveTo(-13, 11);
      ctx.lineTo(-13, 21);
      ctx.stroke();
      ctx.fillStyle = PALETTE.xmasRed;
      ctx.beginPath();
      ctx.arc(16, 15, 3.8, 0, Math.PI * 2);
      ctx.arc(8, 19, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (pose === 'drawing') {
      // Cream watercolor sketchbook pad + tiny yellow pencil
      ctx.save();
      ctx.translate(332, 336);
      ctx.rotate(-0.12);
      ctx.fillStyle = PALETTE.paperLight;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-36, -28, 72, 56, 6);
      ctx.fill();
      ctx.stroke();
      // Tiny orange paint smudge on page
      ctx.fillStyle = rgba(PALETTE.pandaOrange, 0.55);
      ctx.beginPath();
      ctx.arc(-6, -2, 11, 0, Math.PI * 2);
      ctx.fill();
      // Tiny yellow pencil
      ctx.save();
      ctx.translate(22, -16);
      ctx.rotate(0.6);
      ctx.fillStyle = PALETTE.starYellow;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-5, -26, 10, 44, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.paperLight;
      ctx.beginPath();
      ctx.moveTo(-5, 18);
      ctx.lineTo(5, 18);
      ctx.lineTo(0, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }

    const expr = pose === 'kiss'
      ? 'kiss'
      : pose === 'cuddle' || pose === 'music' || pose === 'tea'
        ? 'cuddle'
        : pose === 'watchTV' || pose === 'reading' || pose === 'gaming' || pose === 'drawing'
          ? 'open'
          : 'happy';
    const headX = pose === 'kiss' ? 286 : 268;
    const headY = pose === 'kiss' ? 228 : 222;
    paintPandaHead(ctx, headX, headY, 58, colors, expr, { facingRight: true, holly, showScarf, scarfColor, partyHat });

    // Cute retro headphones over ears when listening to music!
    if (pose === 'music') {
      ctx.save();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(headX, headY - 8, 56, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.flowerBlue;
      ctx.lineWidth = 4;
      ctx.stroke();
      // Soft earcups
      ctx.fillStyle = PALETTE.xmasRed;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(headX - 48, headY + 2, 14, 22, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(headX + 52, headY + 4, 14, 22, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Warm steaming teacup when relaxing with tea!
    if (pose === 'tea') {
      ctx.save();
      ctx.translate(332, 338);
      ctx.fillStyle = PALETTE.xmasCream;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-20, -18, 40, 36, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c48358';
      ctx.beginPath();
      ctx.ellipse(0, -16, 17, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Handle
      ctx.beginPath();
      ctx.arc(20, 0, 8, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Default friendly quadruped standing / walking pose
    const step = pose === 'walk' ? 14 : 0;
    paintStripedTail(
      ctx,
      [
        { x: 175, y: 318 },
        { x: 76, y: 300 },
        { x: 88, y: 172 },
      ],
      48,
      34,
      colors,
      14
    );

    // Legs (dark brown)
    ctx.fillStyle = colors.brown;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.6;
    const legs = [
      { x: 185 - step, y: 355 },
      { x: 225 + step, y: 358 },
      { x: 288 - step, y: 355 },
      { x: 326 + step, y: 358 },
    ];
    for (const l of legs) {
      ctx.beginPath();
      ctx.roundRect(l.x - 16, l.y - 10, 32, 76, 14);
      ctx.fill();
      ctx.stroke();
    }

    // Main orange fluffy torso
    traceOrganicBlob(ctx, 258, 315, 108, 66, { points: 18, wobble: 0.05, seed: 12 });
    fillWatercolor(ctx, 142, 240, 232, 150, colors.orange, { alpha: 0.98, seed: 12, variationHex: colors.orangeLight });
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Dark brown belly stripe
    ctx.fillStyle = colors.brown;
    ctx.beginPath();
    ctx.ellipse(258, 362, 86, 22, 0, 0, Math.PI);
    ctx.fill();

    // Head
    paintPandaHead(ctx, 336, 236, 58, colors, 'open', { facingRight: true, holly, showScarf, scarfColor, partyHat });
  }

  return canvas;
}

export class RedPanda {
  constructor(config) {
    this.id = config.id;
    this.name = config.name;
    this.gender = config.gender || '♀';
    this.personality = config.personality || null;
    this.needs = config.needs || { energy: 80, hunger: 75, affection: 80, fun: 75, comfort: 80 };
    this.currentActivityLabel = '';
    this.colors = config.colors;
    this.scarfColor = config.scarfColor || PALETTE.xmasRed;
    this.holly = Boolean(config.holly);
    this.showScarf = Boolean(config.showScarf);
    this.partyHat = Boolean(config.partyHat);
    this.scale = config.scale || 1.0;

    this.group = new THREE.Group();
    this.group.userData.pandaId = this.id;
    this.group.userData.interactableType = 'panda';

    // Soft watercolor ground shadow
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 160;
    shadowCanvas.height = 48;
    const sctx = shadowCanvas.getContext('2d');
    const sg = sctx.createRadialGradient(80, 24, 6, 80, 24, 72);
    sg.addColorStop(0, 'rgba(38, 27, 21, 0.24)');
    sg.addColorStop(1, 'rgba(38, 27, 21, 0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 160, 48);
    this.shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.0 * this.scale, 0.56 * this.scale),
      new THREE.MeshBasicMaterial({ map: makeCanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
    );
    this.shadowMesh.position.set(0, -0.82 * this.scale, -0.05);
    this.group.add(this.shadowMesh);

    // Pose texture cache for crisp 60fps hand-drawn rendering
    this._poseTextures = new Map();
    this.currentPose = 'stand';
    this.facingRight = true;
    this.bounceTimer = 0;
    this.phaseOffset = Math.random() * Math.PI * 2;
    this.walkFrameTimer = 0;

    const initialTex = this._getPoseTexture('stand');
    this.spriteMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5 * this.scale, 2.5 * this.scale),
      new THREE.MeshBasicMaterial({ map: initialTex, transparent: true, depthWrite: false })
    );
    this.spriteMesh.userData.pandaId = this.id;
    this.spriteMesh.userData.interactableType = 'panda';
    this.group.add(this.spriteMesh);

    this.x = config.x || 0;
    this.y = config.y || -1.5;
    this.z = config.z || 2;
    this.targetX = this.x;
    this.targetY = this.y;
    this.speed = config.speed || 1.6;
    this.group.position.set(this.x, this.y, this.z);
  }

  _getPoseTexture(pose) {
    const key = `${pose}_${this.showScarf ? 1 : 0}_${this.holly ? 1 : 0}_${this.partyHat ? 1 : 0}`;
    if (!this._poseTextures.has(key)) {
      const canvas = drawPoseCanvas(pose, this.colors, {
        scarfColor: this.scarfColor,
        holly: this.holly,
        showScarf: this.showScarf,
        partyHat: this.partyHat,
      });
      this._poseTextures.set(key, makeCanvasTexture(canvas));
    }
    return this._poseTextures.get(key);
  }

  setAccessory(opts = {}) {
    if (opts.showScarf !== undefined) this.showScarf = opts.showScarf;
    if (opts.holly !== undefined) this.holly = opts.holly;
    if (opts.partyHat !== undefined) this.partyHat = opts.partyHat;
    this.spriteMesh.material.map = this._getPoseTexture(this.currentPose);
    this.spriteMesh.material.needsUpdate = true;
  }

  setPose(pose) {
    if (this.currentPose === pose) return;
    this.currentPose = pose;
    this.spriteMesh.material.map = this._getPoseTexture(pose);
    this.spriteMesh.material.needsUpdate = true;
  }

  setFacing(right) {
    this.facingRight = right;
  }

  triggerBounce(strength = 1) {
    this.bounceTimer = 0.55 * strength;
  }

  getHitTarget() {
    return this.spriteMesh;
  }

  setPosition(x, y, z = this.z) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.targetX = x;
    this.targetY = y;
    this.group.position.set(x, y, z);
  }

  moveTo(x, y) {
    this.targetX = x;
    this.targetY = y;
  }

  update(dt, elapsed) {
    // Smooth walking toward target
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const dist = Math.hypot(dx, dy);
    const isMoving = dist > 0.08;

    if (isMoving) {
      // Emotional movement curve: sleepy = slower & softer; playful/happy = peppier & bouncier!
      const energy = this.needs?.energy ?? 75;
      const fun = this.needs?.fun ?? 75;
      const emotionSpeed = energy < 35 ? 0.68 : fun > 76 ? 1.22 : 1.0;
      const easeOut = Math.min(1, Math.max(0.38, dist / 1.15));
      const step = Math.min(dist, this.speed * emotionSpeed * easeOut * dt);
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
      this.facingRight = dx >= 0;
      this.walkFrameTimer += dt * (7 * emotionSpeed);
      this.setPose(Math.sin(this.walkFrameTimer) > 0 ? 'walk' : 'stand');
    }

    // Gentle living breathing & playful bounce
    const t = elapsed + this.phaseOffset;
    let sx = this.facingRight ? 1 : -1;
    let sy = 1;
    let yOffset = 0;
    let rotZ = 0;

    if (this.currentPose === 'sleep') {
      sy = 1 + Math.sin(t * 1.4) * 0.032;
      sx *= 1 + Math.sin(t * 1.4 + Math.PI) * 0.02;
    } else if (this.currentPose === 'armsUp') {
      yOffset = Math.abs(Math.sin(t * 4.5)) * 0.14;
      rotZ = Math.sin(t * 3.8) * 0.06;
    } else if (this.currentPose === 'stretch') {
      rotZ = Math.sin(t * 2.4) * 0.04;
      sy = 1 + Math.sin(t * 2.2) * 0.03;
    } else if (this.currentPose === 'cuddle' || this.currentPose === 'kiss') {
      rotZ = Math.sin(t * 2.1) * 0.035;
      yOffset = Math.sin(t * 2.1) * 0.03;
    } else if (isMoving) {
      const hopHeight = (this.needs?.energy ?? 75) < 35 ? 0.06 : (this.needs?.fun ?? 75) > 76 ? 0.16 : 0.12;
      yOffset = Math.abs(Math.sin(this.walkFrameTimer)) * hopHeight;
      rotZ = Math.sin(this.walkFrameTimer) * (hopHeight > 0.13 ? 0.055 : 0.035);
    } else {
      sy = 1 + Math.sin(t * 2.3) * 0.022;
      sx *= 1 - Math.sin(t * 2.3) * 0.012;
    }

    if (this.bounceTimer > 0) {
      this.bounceTimer = Math.max(0, this.bounceTimer - dt);
      const p = this.bounceTimer / 0.55;
      yOffset += Math.sin(p * Math.PI) * 0.38;
      sy *= 1 + Math.sin(p * Math.PI * 2) * 0.09;
    }

    this.spriteMesh.scale.set(sx, sy, 1);
    this.spriteMesh.position.y = yOffset;
    this.spriteMesh.rotation.z = rotZ;
    this.group.position.set(this.x, this.y, this.z);
    // Depth sorting slightly by Y so lower panda appears cleanly in front
    this.group.position.z = this.z - this.y * 0.05;
  }
}
