// Renders the committed stills for share cards under public/share/ (DESIGN.md "Share cards and favicon"):
// 1. Each employer's StaffPass, captured from the dev fixture `/fixtures/share-passes` (transparent background, the
//    punched slot kept transparent behind the metal clip so the pass sits cleanly on any field).
// 2. The objects the other cards carry, captured where they live on their own pages with reduced motion (so each shows
//    its end state): Threshold's jar, Argus Risk's swing tag and Flowtime's timer. Each is also cut down for the
//    Résumé, so an object redrawn is redrawn in both. Everything but the object is hidden, the page is shot on a transparent
//    ground with room for its shadow, and the still is trimmed to what was drawn.
// Run against a running site started with `BOARD_FIXTURES=1`: `SHARE_BASE_URL=http://127.0.0.1:3115 pnpm share:assets`.
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import {
  RENDER_VERSION,
  RESUME_STILL_DIR,
  RESUME_STILL_HEIGHT,
  SHARE_ASSET_DIR,
  SHARE_MANIFEST_PATH,
  expectedShareAssets,
  pngDimensions,
} from "./share-assets-fingerprint.mjs";

const base = process.env.SHARE_BASE_URL ?? "http://127.0.0.1:3100";
const expected = expectedShareAssets();
const assetsOut = {};

async function saveSharePng(name, spec, png, extra = {}) {
  const { width, height } = pngDimensions(png, spec.file);
  await writeFile(new URL(`../${spec.file}`, import.meta.url), png);
  assetsOut[name] = { width, height, ...extra, fingerprint: spec.fingerprint };
  console.log(`Wrote ${spec.file} (${width}×${height}, ${(png.length / 1024).toFixed(0)} KB).`);
}

const OBJECT_SCALE = 3;
/** Room around an object for its shadow, in CSS pixels; the still is trimmed back to what was drawn. */
const OBJECT_ROOM = 72;

/**
 * Shoots one object where it sits: everything else on the page is hidden (visibility only, so nothing moves), the ground
 * is transparent, and the shot keeps OBJECT_ROOM around the object for its shadow. Then it is trimmed to its drawn
 * pixels. `box` is the object's own box in the trimmed still (its `frame`, shadow aside),
 * in the still's pixels.
 */
async function captureObject(page, spec) {
  const measured = await page.evaluate(
    async ({ target, frame, hide, room }) => {
      const element = document.querySelector(target);
      if (!(element instanceof Element)) throw new Error(`No element matches "${target}".`);
      element.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
      // What the page itself hides in the object stays hidden once everything but the object is.
      for (const part of element.querySelectorAll("*")) {
        if (getComputedStyle(part).visibility === "hidden") part.setAttribute("data-share-out", "");
      }
      element.setAttribute("data-share-object", "");
      const style = document.createElement("style");
      style.id = "share-object-only";
      style.textContent = [
        "html, body { background: transparent !important; }",
        "body * { visibility: hidden !important; transition: none !important; animation: none !important; }",
        "[data-share-object], [data-share-object] * { visibility: visible !important; }",
        ...[...hide, "[data-share-out]"].map((selector) => `${selector}, ${selector} * { visibility: hidden !important; }`),
      ].join("\n");
      document.head.append(style);
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

      const own = (frame ? element.querySelector(frame) : element).getBoundingClientRect();
      const clip = {
        x: Math.max(0, Math.floor(own.left - room.side)),
        y: Math.max(0, Math.floor(own.top - room.top)),
        right: Math.min(innerWidth, Math.ceil(own.right + room.side)),
        bottom: Math.min(innerHeight, Math.ceil(own.bottom + room.side)),
      };
      return { clip: { x: clip.x, y: clip.y, width: clip.right - clip.x, height: clip.bottom - clip.y }, own: { x: own.x - clip.x, y: own.y - clip.y, width: own.width, height: own.height } };
    },
    { target: spec.target, frame: spec.frame ?? null, hide: spec.hide ?? [], room: { top: OBJECT_ROOM, side: OBJECT_ROOM, ...spec.room } },
  );
  const shoot = () => page.screenshot({ clip: measured.clip, omitBackground: true });
  // An object's drawing arrives in parts once its code has loaded: it is whole when two looks a second apart are the same.
  let raw = await shoot();
  for (let look = 0, same = false; !same; look += 1) {
    if (look === 30) throw new Error(`${spec.file}: "${spec.target}" was still changing after 30 s.`);
    await page.waitForTimeout(1000);
    const next = await shoot();
    same = next.equals(raw);
    raw = next;
  }
  await page.evaluate(() => {
    document.querySelector("#share-object-only")?.remove();
    for (const part of document.querySelectorAll("[data-share-object], [data-share-out]")) {
      part.removeAttribute("data-share-object");
      part.removeAttribute("data-share-out");
    }
  });

  // Trim to the drawn pixels; an object that reaches the shot's edge has lost part of its shadow.
  const trimmed = await page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [image.naturalWidth, image.naturalHeight];
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
    let [left, top, right, bottom] = [width, height, -1, -1];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (data[(y * width + x) * 4 + 3] < 3) continue;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
    if (right < 0) return { empty: true };
    const out = document.createElement("canvas");
    [out.width, out.height] = [right - left + 1, bottom - top + 1];
    out.getContext("2d").drawImage(canvas, left, top, out.width, out.height, 0, 0, out.width, out.height);
    return { left, top, touches: left === 0 || top === 0 || right === width - 1 || bottom === height - 1, png: out.toDataURL("image/png").split(",")[1] };
  }, raw.toString("base64"));
  if (trimmed.empty) throw new Error(`${spec.file}: nothing was drawn at "${spec.target}".`);
  if (trimmed.touches && !spec.room) console.warn(`${spec.file}: the object reaches the edge of its shot; its shadow may be cut.`);
  const inStill = ({ x, y }) => ({ x: Math.round(x * OBJECT_SCALE - trimmed.left), y: Math.round(y * OBJECT_SCALE - trimmed.top) });
  const box = { ...inStill(measured.own), width: Math.round(measured.own.width * OBJECT_SCALE), height: Math.round(measured.own.height * OBJECT_SCALE) };
  return { png: Buffer.from(trimmed.png, "base64"), box };
}

/** The Résumé's still of an object: the capture cut to what is drawn (a shadow's faintest reach aside), at one height. */
async function saveResumeStill(page, name, png) {
  const webp = await page.evaluate(
    async ({ base64, height }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [image.naturalWidth, image.naturalHeight];
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      let [left, top, right, bottom] = [canvas.width, canvas.height, 0, 0];
      for (let y = 0; y < canvas.height; y += 1) {
        for (let x = 0; x < canvas.width; x += 1) {
          if (data[(y * canvas.width + x) * 4 + 3] <= 14) continue;
          [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(bottom, y + 1)];
        }
      }
      const cut = document.createElement("canvas");
      [cut.width, cut.height] = [Math.round(((right - left) * height) / (bottom - top)), height];
      const small = cut.getContext("2d");
      small.imageSmoothingQuality = "high";
      small.drawImage(canvas, left, top, right - left, bottom - top, 0, 0, cut.width, height);
      return cut.toDataURL("image/webp", 0.82).split(",")[1];
    },
    { base64: png.toString("base64"), height: RESUME_STILL_HEIGHT },
  );
  await writeFile(new URL(`../${RESUME_STILL_DIR}/${name}`, import.meta.url), Buffer.from(webp, "base64"));
  console.log(`Wrote ${RESUME_STILL_DIR}/${name}.`);
}

await mkdir(new URL(`../${SHARE_ASSET_DIR}`, import.meta.url), { recursive: true });

const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    colorScheme: "light",
    reducedMotion: "reduce",
    deviceScaleFactor: 2,
    viewport: { width: 1280, height: 1000 },
  });
  const page = await context.newPage();

  const passEntries = Object.entries(expected).filter(([, spec]) => spec.kind === "pass");
  if (passEntries.length > 0) {
    await page.goto(`${base}/fixtures/share-passes`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
  }

  for (const [name, spec] of passEntries) {
    // Isolate the printed StaffPass at a uniform crisp size with generous lanyard drop above the card.
    const metrics = await page.evaluate(async (slug) => {
      document.querySelector("#share-pass-stage")?.remove();
      const pass = document.querySelector(`[data-share-pass="${slug}"] .pass`);
      if (!pass) throw new Error(`No .pass element found for "${slug}". Ensure the server runs with BOARD_FIXTURES=1.`);

      const photo = pass.querySelector(".pass__photo");
      if (photo instanceof HTMLImageElement) {
        photo.loading = "eager";
        await photo.decode().catch(() => {});
      }

      const stage = document.createElement("div");
      stage.id = "share-pass-stage";
      stage.style.cssText = [
        "position: fixed",
        "inset: 0",
        "z-index: 99999",
        "display: flex",
        "justify-content: center",
        "align-items: flex-start",
        "background: transparent",
        "pointer-events: none",
      ].join(";");

      const clone = pass.cloneNode(true);
      clone.style.setProperty("--card", "264px");
      clone.style.setProperty("--drop", "280px");
      clone.style.margin = "0";
      clone.style.animation = "none";
      clone.style.transition = "none";
      const clonePhoto = clone.querySelector(".pass__photo");
      if (clonePhoto instanceof HTMLImageElement) {
        clonePhoto.loading = "eager";
        await clonePhoto.decode().catch(() => {});
      }

      for (const child of [...document.body.children]) {
        if (child instanceof HTMLElement) child.style.visibility = "hidden";
      }
      document.documentElement.style.background = "transparent";
      document.body.style.background = "transparent";
      stage.appendChild(clone);
      document.body.appendChild(stage);

      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

      const card = clone.querySelector(".pass__card").getBoundingClientRect();
      const slotEl = clone.querySelector(".pass__slot");
      const slot = slotEl.getBoundingClientRect();
      const tiltDeg = Number.parseFloat(getComputedStyle(clone).getPropertyValue("--tilt")) || 0;
      const padX = 28;
      const padBottom = 42;
      const clip = {
        x: Math.max(0, Math.floor(card.left - padX)),
        y: 0,
        width: Math.ceil(card.width + padX * 2),
        height: Math.ceil(card.bottom + padBottom),
      };
      return {
        clip,
        padX,
        slot: {
          cx: slot.left + slot.width / 2 - clip.x,
          cy: slot.top + slot.height / 2 - clip.y,
          width: slotEl.offsetWidth,
          height: slotEl.offsetHeight,
          tiltRad: (tiltDeg * Math.PI) / 180,
        },
      };
    }, spec.slug);

    // 1. Capture card + lanyard without the metal clip, so we can punch the slot hole cleanly to transparent.
    await page.evaluate(() => {
      const clip = document.querySelector("#share-pass-stage .pass__clip");
      if (clip) clip.style.visibility = "hidden";
    });
    const basePng = await page.screenshot({ clip: metrics.clip, omitBackground: true });

    // 2. Capture the metal clip alone at the exact same clip rectangle.
    await page.evaluate(() => {
      const stage = document.querySelector("#share-pass-stage");
      const pass = stage.querySelector(".pass");
      for (const el of pass.querySelectorAll(".pass__lanyard, .pass__card")) el.style.visibility = "hidden";
      const clip = pass.querySelector(".pass__clip");
      if (clip) clip.style.visibility = "visible";
    });
    const clipPng = await page.screenshot({ clip: metrics.clip, omitBackground: true });

    // 3. Punch the inner slot pill transparent on the base layer, then composite the clip back on top.
    const combinedBase64 = await page.evaluate(
      async ({ base64Base, base64Clip, slot, scale }) => {
        const load = (b64) =>
          new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = `data:image/png;base64,${b64}`;
          });
        const [baseImg, clipImg] = await Promise.all([load(base64Base), load(base64Clip)]);
        const canvas = document.createElement("canvas");
        canvas.width = baseImg.naturalWidth;
        canvas.height = baseImg.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(baseImg, 0, 0);

        const inset = 1.5 * scale;
        const sw = Math.max(0, slot.width * scale - inset * 2);
        const sh = Math.max(0, slot.height * scale - inset * 2);
        const sr = sh / 2;
        ctx.save();
        ctx.translate(slot.cx * scale, slot.cy * scale);
        ctx.rotate(slot.tiltRad);
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.roundRect(-sw / 2, -sh / 2, sw, sh, sr);
        ctx.fill();
        ctx.restore();

        ctx.drawImage(clipImg, 0, 0);
        return canvas.toDataURL("image/png").split(",")[1];
      },
      {
        base64Base: basePng.toString("base64"),
        base64Clip: clipPng.toString("base64"),
        slot: metrics.slot,
        scale: 2,
      },
    );

    await saveSharePng(name, spec, Buffer.from(combinedBase64, "base64"), { shadowPadX: metrics.padX * 2 });
  }

  // The objects, each where it lives on its page. Three device pixels to one, so a card can draw it larger than the page does.
  const objectContext = await browser.newContext({
    colorScheme: "light",
    reducedMotion: "reduce",
    deviceScaleFactor: OBJECT_SCALE,
    viewport: { width: 1440, height: 1000 },
  });
  const objectPage = await objectContext.newPage();
  let at = null;
  for (const [name, spec] of Object.entries(expected)) {
    if (spec.kind !== "object") continue;
    if (at !== spec.path) {
      await objectPage.goto(`${base}${spec.path}`, { waitUntil: "networkidle" });
      await objectPage.evaluate(() => document.fonts.ready);
      at = spec.path;
    }
    await objectPage.locator(spec.ready ?? spec.target).first().waitFor({ state: "attached" });
    const shot = await captureObject(objectPage, spec);
    await saveSharePng(name, spec, shot.png, { box: shot.box });
    if (spec.resume) await saveResumeStill(objectPage, spec.resume, shot.png);
  }
  await objectContext.close();

  const manifest = { version: RENDER_VERSION, assets: assetsOut };
  await writeFile(new URL(`../${SHARE_MANIFEST_PATH}`, import.meta.url), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Wrote ${SHARE_MANIFEST_PATH}.`);
} finally {
  await browser.close();
}
