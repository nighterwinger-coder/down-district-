import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as THREE from 'three';
import {
  ENEMY_RASTER_ART,
  EnemyIllustration,
  getEffectiveEnemyArtSrc,
  getEffectiveHeroArtSrc,
  HeroPortrait,
} from '../components/CardArt';
import { ELEMENT_META } from '../game/data';
import { ElementType, EnemyArtId, HeroDefinition } from '../game/types';
import { getCustomEnemyImage, getCustomHeroImage } from '../game/workshop';

function makeCanvas(width: number, height: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return { canvas, ctx };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

function drawPaperGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  darkAlpha = 0.05,
  lightAlpha = 0.06,
  seed = 1337
) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.6 + rand() * 1.6;
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(34, 22, 14, ${darkAlpha * (0.5 + rand())})`
        : `rgba(255, 248, 232, ${lightAlpha * (0.5 + rand())})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle paper fibers
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 90; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 4 + rand() * 12;
    const ang = rand() * Math.PI * 2;
    ctx.strokeStyle =
      rand() > 0.5
        ? `rgba(42, 31, 24, ${darkAlpha * 0.7})`
        : `rgba(255, 250, 235, ${lightAlpha * 0.7})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
}

export function createCardstockTexture(
  baseHex: string,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  seed = 101
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  drawPaperGrain(ctx, 256, 256, 0.055, 0.06, seed);
  return finalizeTexture(canvas, maxAnisotropy, repeatX, repeatY);
}

export function createCorrugatedEdgeTexture(
  baseHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  for (let x = 0; x < 128; x += 8) {
    ctx.fillStyle = 'rgba(28, 18, 10, 0.22)';
    ctx.fillRect(x, 0, 3, 128);
    ctx.fillStyle = 'rgba(255, 238, 206, 0.14)';
    ctx.fillRect(x + 3, 0, 2, 128);
  }
  drawPaperGrain(ctx, 128, 128, 0.04, 0.04, 707);
  return finalizeTexture(canvas, maxAnisotropy, 3, 1);
}

export function createBrickPaperTexture(
  brickHex: string,
  mortarHex: string,
  maxAnisotropy: number,
  repeatX = 2,
  repeatY = 3
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = brickHex;
  ctx.fillRect(0, 0, 256, 256);

  const rowH = 32;
  const brickW = 64;
  ctx.strokeStyle = mortarHex;
  ctx.lineWidth = 3;

  for (let row = 0; row < 256 / rowH; row++) {
    const y = row * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();

    const offset = row % 2 === 0 ? 0 : brickW / 2;
    for (let x = offset; x <= 256; x += brickW) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  drawPaperGrain(ctx, 256, 256, 0.05, 0.05, 303);
  return finalizeTexture(canvas, maxAnisotropy, repeatX, repeatY);
}

export function createAsphaltStreetTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#62666e');
  grad.addColorStop(0.5, '#555961');
  grad.addColorStop(1, '#474b52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle paper road flecks & dashed center strip
  drawPaperGrain(ctx, 512, 512, 0.075, 0.05, 404);
  ctx.fillStyle = 'rgba(223, 215, 198, 0.28)';
  for (let y = 24; y < 512; y += 68) {
    ctx.fillRect(250, y, 12, 36);
  }
  return finalizeTexture(canvas, maxAnisotropy, 1, 2);
}

export function createSidewalkTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#9c9586';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(64, 56, 46, 0.42)';
  ctx.lineWidth = 4;
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x <= 256; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  drawPaperGrain(ctx, 256, 256, 0.05, 0.05, 505);
  return finalizeTexture(canvas, maxAnisotropy, 2, 4);
}

export function createWoodPlankTexture(
  baseHex: string,
  seamHex: string,
  maxAnisotropy: number,
  repeatX = 3,
  repeatY = 2
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const plankW = 64;
  for (let i = 0; i < 4; i++) {
    const x = i * plankW;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 184, 0.06)' : 'rgba(24, 14, 8, 0.07)';
    ctx.fillRect(x, 0, plankW, 256);
    ctx.strokeStyle = seamHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();

    // Subtle wood grain & cross plank seams
    ctx.strokeStyle = 'rgba(42, 26, 14, 0.18)';
    ctx.lineWidth = 1.4;
    const crossY = ((i * 83) % 192) + 32;
    ctx.beginPath();
    ctx.moveTo(x, crossY);
    ctx.lineTo(x + plankW, crossY);
    ctx.stroke();

    // Brass nails
    ctx.fillStyle = '#2d1e13';
    ctx.beginPath();
    ctx.arc(x + 12, crossY + 8, 2.2, 0, Math.PI * 2);
    ctx.arc(x + plankW - 12, crossY + 8, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPaperGrain(ctx, 256, 256, 0.045, 0.045, 606);
  return finalizeTexture(canvas, maxAnisotropy, repeatX, repeatY);
}

export function createFlagstoneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#928876';
  ctx.fillRect(0, 0, 256, 256);

  const tiles = [
    [0, 0, 128, 85, '#9d9381'],
    [128, 0, 128, 128, '#877e6d'],
    [0, 85, 128, 171, '#8c8372'],
    [128, 128, 128, 128, '#9b917f'],
  ] as const;

  for (const [x, y, w, h, col] of tiles) {
    ctx.fillStyle = col;
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    ctx.strokeStyle = 'rgba(54, 48, 39, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  }

  // Tiny moss speckles along seams
  ctx.fillStyle = 'rgba(84, 114, 72, 0.35)';
  ctx.fillRect(122, 18, 10, 26);
  ctx.fillRect(36, 81, 28, 8);
  ctx.fillRect(184, 124, 24, 8);

  drawPaperGrain(ctx, 256, 256, 0.05, 0.04, 808);
  return finalizeTexture(canvas, maxAnisotropy, 3, 3);
}

export function createCanalWaterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#2e4b59');
  grad.addColorStop(0.5, '#223b48');
  grad.addColorStop(1, '#152733');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Stylized painted paper wave scallops
  ctx.strokeStyle = 'rgba(130, 184, 198, 0.24)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 6; row++) {
    const y = 24 + row * 40;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 64) {
      if (x === 0) ctx.moveTo(x, y);
      else ctx.quadraticCurveTo(x - 32, y - 9, x, y);
    }
    ctx.stroke();
  }

  // Warm dock lantern reflection streaks
  ctx.fillStyle = 'rgba(229, 177, 90, 0.16)';
  ctx.fillRect(110, 34, 34, 6);
  ctx.fillRect(102, 54, 50, 5);
  ctx.fillRect(368, 38, 36, 6);
  ctx.fillRect(358, 58, 54, 5);

  return finalizeTexture(canvas, maxAnisotropy, 2, 1);
}

export function createSoftShadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(12, 8, 5, 0.78)');
  grad.addColorStop(0.55, 'rgba(12, 8, 5, 0.42)');
  grad.addColorStop(1, 'rgba(12, 8, 5, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(canvas, maxAnisotropy);
}

export function createCardBackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 340);
  ctx.fillStyle = '#0e1620';
  ctx.fillRect(0, 0, 256, 340);

  // Outer sleek tactical trim
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 232, 316);

  ctx.strokeStyle = '#f4b942';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 208, 292);

  // Central tactical diamond
  ctx.fillStyle = '#16212e';
  ctx.beginPath();
  ctx.moveTo(128, 72);
  ctx.lineTo(192, 170);
  ctx.lineTo(128, 268);
  ctx.lineTo(64, 170);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#f4b942';
  ctx.font = 'bold 30px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('◆', 128, 170);

  return finalizeTexture(canvas, maxAnisotropy);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawElementGlyph(
  ctx: CanvasRenderingContext2D,
  element: ElementType,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size * 0.45;

  if (element === 'FIRE') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx + r * 0.95, cy - r * 0.1, cx + r * 0.6, cy + r * 0.75);
    ctx.quadraticCurveTo(cx, cy + r * 1.05, cx - r * 0.6, cy + r * 0.75);
    ctx.quadraticCurveTo(cx - r * 0.95, cy - r * 0.1, cx, cy - r);
    ctx.fill();
  } else if (element === 'SLASH') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.75, cy + r * 0.75);
    ctx.lineTo(cx + r * 0.8, cy - r * 0.8);
    ctx.moveTo(cx + r * 0.75, cy + r * 0.75);
    ctx.lineTo(cx - r * 0.8, cy - r * 0.8);
    ctx.stroke();
  } else if (element === 'ICE') {
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
  } else if (element === 'LIGHTNING') {
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.25, cy - r);
    ctx.lineTo(cx - r * 0.45, cy + r * 0.08);
    ctx.lineTo(cx + r * 0.05, cy + r * 0.08);
    ctx.lineTo(cx - r * 0.25, cy + r);
    ctx.lineTo(cx + r * 0.45, cy - r * 0.08);
    ctx.lineTo(cx - r * 0.05, cy - r * 0.08);
    ctx.closePath();
    ctx.fill();
  } else if (element === 'WIND') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.85, cy - r * 0.25);
    ctx.lineTo(cx + r * 0.55, cy - r * 0.25);
    ctx.arc(cx + r * 0.55, cy - r * 0.5, r * 0.25, Math.PI / 2, -Math.PI / 2, true);
    ctx.moveTo(cx - r * 0.85, cy + r * 0.3);
    ctx.lineTo(cx + r * 0.35, cy + r * 0.3);
    ctx.arc(cx + r * 0.35, cy + r * 0.55, r * 0.25, -Math.PI / 2, Math.PI / 2, false);
    ctx.stroke();
  } else {
    // PIERCE crosshair
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
  }
  ctx.restore();
}

function drawImageContained(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
) {
  const iw = img.naturalWidth || img.width || boxW;
  const ih = img.naturalHeight || img.height || boxH;
  if (iw <= 0 || ih <= 0) return;
  const scale = Math.min(boxW / iw, boxH / ih);
  const drawW = iw * scale;
  const drawH = ih * scale;
  const dx = boxX + (boxW - drawW) / 2;
  const dy = boxY + (boxH - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function renderSvgMarkupToUrl(element: React.ReactElement): string | null {
  const raw = renderToStaticMarkup(element);
  if (!raw.includes('<svg')) return null;
  let svg = raw.includes('xmlns=')
    ? raw
    : raw.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  if (!/\bwidth=/.test(svg)) {
    svg = svg.replace('<svg', '<svg width="360" height="440"');
  }
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export class CardTextureCache {
  private heroCache = new Map<string, THREE.CanvasTexture>();
  private enemyCache = new Map<string, THREE.CanvasTexture>();
  private imageCache = new Map<string, HTMLImageElement>();
  private maxAnisotropy: number;

  constructor(maxAnisotropy: number) {
    this.maxAnisotropy = Math.max(1, maxAnisotropy);
  }

  private loadImage(key: string, src: string, onLoad: (img: HTMLImageElement) => void) {
    const existing = this.imageCache.get(key);
    if (existing && existing.complete && existing.naturalWidth > 0) {
      onLoad(existing);
      return;
    }

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      this.imageCache.set(key, img);
      onLoad(img);
    };
    img.src = src;
  }

  getHeroTexture(hero: HeroDefinition): THREE.CanvasTexture {
    const customImg = getCustomHeroImage(hero.id);
    const key = `${hero.id}|${hero.name}|${hero.title}|${customImg?.updatedAt ?? 'base'}`;
    const cached = this.heroCache.get(key);
    if (cached) return cached;

    const W = 384;
    const H = 512;
    const { canvas, ctx } = makeCanvas(W, H);

    const paintHeroCard = (portraitImg?: HTMLImageElement) => {
      // Crisp ivory-white tactical plate gradient
      const bgGrad = ctx.createLinearGradient(0, 0, W * 0.4, H);
      bgGrad.addColorStop(0, '#f8fafc');
      bgGrad.addColorStop(0.65, '#eef3f8');
      bgGrad.addColorStop(1, '#dce5ef');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Outer obsidian frame
      ctx.strokeStyle = '#0f1722';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, W - 10, H - 10);

      // Inner precision tactical frame
      const innerX = 18;
      const innerY = 18;
      const innerW = W - 36;
      const innerH = H - 36;
      const footerH = 74;
      const artH = innerH - footerH;

      drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, 6);
      ctx.fillStyle = '#f4f7fa';
      ctx.fill();
      ctx.strokeStyle = '#94a8be';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Portrait area clip
      ctx.save();
      drawRoundedRectPath(ctx, innerX + 2, innerY + 2, innerW - 4, artH - 2, 4);
      ctx.clip();
      ctx.fillStyle = '#eef3f8';
      ctx.fillRect(innerX, innerY, innerW, artH);
      if (portraitImg) {
        drawImageContained(
          ctx,
          portraitImg,
          innerX + 8,
          innerY + 10,
          innerW - 16,
          artH - 18
        );
      }
      ctx.restore();

      // Sleek cyan tactical corner ticks
      ctx.strokeStyle = '#0ea5e9';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(innerX + 8, innerY + 22);
      ctx.lineTo(innerX + 8, innerY + 8);
      ctx.lineTo(innerX + 22, innerY + 8);
      ctx.moveTo(innerX + innerW - 22, innerY + 8);
      ctx.lineTo(innerX + innerW - 8, innerY + 8);
      ctx.lineTo(innerX + innerW - 8, innerY + 22);
      ctx.stroke();

      // Obsidian tactical footer plaque
      const footerY = innerY + artH;
      ctx.fillStyle = '#0f1722';
      ctx.fillRect(innerX + 2, footerY, innerW - 4, footerH - 2);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(innerX + 2, footerY, innerW - 4, 4);

      ctx.fillStyle = '#f4f7fa';
      ctx.font = '800 25px Outfit, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hero.name.toUpperCase(), W / 2, footerY + 28, innerW - 20);

      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(hero.title, W / 2, footerY + 55, innerW - 20);
    };

    paintHeroCard();
    const tex = finalizeTexture(canvas, this.maxAnisotropy);
    this.heroCache.set(key, tex);

    const src =
      getEffectiveHeroArtSrc(hero.id) ??
      renderSvgMarkupToUrl(
        React.createElement(HeroPortrait, { heroId: hero.id, fit: 'contain' })
      );

    if (src) {
      this.loadImage(
        `hero:${hero.id}:${customImg?.updatedAt ?? 'base'}`,
        src,
        (img) => {
          paintHeroCard(img);
          tex.needsUpdate = true;
        }
      );
    }

    return tex;
  }

  getEnemyTexture(artId: EnemyArtId, weakness: ElementType): THREE.CanvasTexture {
    const customImg = getCustomEnemyImage(artId);
    const key = `${artId}:${weakness}:${customImg?.updatedAt ?? 'base'}`;
    const cached = this.enemyCache.get(key);
    if (cached) return cached;

    const W = 384;
    const H = 512;
    const { canvas, ctx } = makeCanvas(W, H);
    const weakMeta = ELEMENT_META[weakness];
    const isRaster = Boolean(customImg || ENEMY_RASTER_ART[artId]);

    const paintEnemyCard = (portraitImg?: HTMLImageElement) => {
      // Sleek obsidian tactical enemy plate
      const bgGrad = ctx.createLinearGradient(0, 0, W * 0.4, H);
      bgGrad.addColorStop(0, '#1e2938');
      bgGrad.addColorStop(0.65, '#131b26');
      bgGrad.addColorStop(1, '#0b1017');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Outer border
      ctx.strokeStyle = '#33465c';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, W - 10, H - 10);

      const innerX = 18;
      const innerY = 18;
      const innerW = W - 36;
      const innerH = H - 36;
      const stripH = 48;
      const artH = innerH - stripH;

      drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, 6);
      ctx.fillStyle = isRaster ? '#182230' : '#1b2636';
      ctx.fill();
      ctx.strokeStyle = '#475f7a';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Portrait area
      ctx.save();
      drawRoundedRectPath(ctx, innerX + 2, innerY + 2, innerW - 4, artH - 2, 4);
      ctx.clip();
      ctx.fillStyle = isRaster ? '#182230' : '#1d293b';
      ctx.fillRect(innerX, innerY, innerW, artH);
      if (portraitImg) {
        const pad = isRaster ? 4 : 14;
        drawImageContained(
          ctx,
          portraitImg,
          innerX + pad,
          innerY + pad,
          innerW - pad * 2,
          artH - pad * 2
        );
      }
      ctx.restore();

      // Amber corner threat brackets
      ctx.strokeStyle = '#f4b942';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(innerX + 8, innerY + 20);
      ctx.lineTo(innerX + 8, innerY + 8);
      ctx.lineTo(innerX + 20, innerY + 8);
      ctx.moveTo(innerX + innerW - 20, innerY + 8);
      ctx.lineTo(innerX + innerW - 8, innerY + 8);
      ctx.lineTo(innerX + innerW - 8, innerY + 20);
      ctx.stroke();

      // High-contrast Weakness Strip at bottom
      const stripY = innerY + artH;
      ctx.fillStyle = weakMeta.bg;
      ctx.fillRect(innerX + 2, stripY, innerW - 4, stripH - 2);
      ctx.fillStyle = '#0f1722';
      ctx.fillRect(innerX + 2, stripY, innerW - 4, 3);

      const labelText = `WEAK: ${weakMeta.label.toUpperCase()}`;
      ctx.font = '800 20px Outfit, system-ui, sans-serif';
      const textWidth = ctx.measureText(labelText).width;
      const iconSize = 20;
      const totalWidth = iconSize + 8 + textWidth;
      const startX = W / 2 - totalWidth / 2;

      drawElementGlyph(
        ctx,
        weakness,
        startX + iconSize / 2,
        stripY + stripH / 2 + 1,
        iconSize,
        weakMeta.color
      );
      ctx.fillStyle = weakMeta.color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, startX + iconSize + 8, stripY + stripH / 2 + 2);
    };

    paintEnemyCard();
    const tex = finalizeTexture(canvas, this.maxAnisotropy);
    this.enemyCache.set(key, tex);

    const src =
      getEffectiveEnemyArtSrc(artId) ??
      renderSvgMarkupToUrl(
        React.createElement(EnemyIllustration, { artId })
      );

    if (src) {
      this.loadImage(
        `enemy:${artId}:${customImg?.updatedAt ?? 'base'}`,
        src,
        (img) => {
          paintEnemyCard(img);
          tex.needsUpdate = true;
        }
      );
    }

    return tex;
  }

  clearCardTextures() {
    this.heroCache.forEach((t) => t.dispose());
    this.enemyCache.forEach((t) => t.dispose());
    this.heroCache.clear();
    this.enemyCache.clear();
    this.imageCache.clear();
  }

  dispose() {
    this.clearCardTextures();
  }
}
