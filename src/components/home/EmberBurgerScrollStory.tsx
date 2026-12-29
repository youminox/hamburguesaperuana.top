"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";

const HX = (u: string, w: number) =>
  "https://images.higgs.ai/?default=1&output=webp&url=" +
  encodeURIComponent(u) +
  "&w=" +
  w +
  "&q=85";
const CDN =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
const CLIPS = {
  A: CDN + "hf_20261212_185835_f1253cbc-996a-490c-905d-677c6da14425.mp4",
  B: CDN + "hf_20261212_185836_305ff7ff-0eaa-40a9-8ebd-80013923a8f3.mp4",
  C: CDN + "hf_20261212_185838_789c527a-dfa7-4c0e-b4c7-0dfcd9f9d5cc.mp4",
} as const;
const STILL = HX(
  CDN + "hf_20261212_185633_233ef90f-8e7e-4053-b048-5912caa9ab42.png",
  1920
);
const PLATE = HX(
  CDN + "hf_20261212_185641_f515eecd-aa12-4321-bd19-745355e006db.png",
  1920
);

const FPS = 25;
const C_END = 3.3;
const INTRO_LEN = 4.2;
const CW = 1600;
const CH = 900;

const WORKER_SRC = `
importScripts('https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js');
onmessage = async (e) => {
  const { url, key } = e.data;
  try {
    if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
      postMessage({ key, err: 'WebCodecs unavailable' });
      return;
    }
    const buf = await (await fetch(url, { mode: 'cors' })).arrayBuffer();
    buf.fileStart = 0;
    const mp4 = MP4Box.createFile();
    let track = null;
    const samples = [];
    mp4.onReady = info => {
      track = info.videoTracks[0];
      mp4.setExtractionOptions(track.id, null, { nbSamples: 100000 });
      mp4.start();
    };
    mp4.onSamples = (id, u, s) => { for (const x of s) samples.push(x); };
    mp4.appendBuffer(buf);
    mp4.flush();
    if (!track) { postMessage({ key, err: 'No video track' }); return; }
    const trak = mp4.getTrackById(track.id);
    const entry = trak.mdia.minf.stbl.stsd.entries[0];
    const box = entry.avcC || entry.hvcC;
    const ds = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
    box.write(ds);
    const desc = new Uint8Array(ds.buffer, 8);
    const oc = new OffscreenCanvas(${CW}, ${CH});
    const x = oc.getContext('2d');
    const jobs = [];
    const dec = new VideoDecoder({
      output: f => {
        const i = Math.max(0, Math.round(f.timestamp / 1e6 * ${FPS}));
        x.drawImage(f, 0, 0, ${CW}, ${CH});
        f.close();
        jobs.push(oc.convertToBlob({ type: 'image/jpeg', quality: .88 }).then(blob => postMessage({ key, i, blob })));
      },
      error: err => postMessage({ key, err: String(err) })
    });
    dec.configure({ codec: track.codec, codedWidth: track.video.width, codedHeight: track.video.height, description: desc });
    for (const s of samples) {
      dec.decode(new EncodedVideoChunk({
        type: s.is_sync ? 'key' : 'delta',
        timestamp: s.cts * 1e6 / s.timescale,
        duration: s.duration * 1e6 / s.timescale,
        data: s.data
      }));
    }
    await dec.flush();
    await Promise.all(jobs);
    dec.close();
    postMessage({ key, done: true });
  } catch (err) {
    postMessage({ key, err: String(err) });
  }
};`;

type ClipKey = "A" | "B" | "C";

export default function EmberBurgerScrollStory() {
  const storyRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const s1aRef = useRef<HTMLDivElement>(null);
  const s1bRef = useRef<HTMLDivElement>(null);
  const s2tRef = useRef<HTMLDivElement>(null);
  const s3tRef = useRef<HTMLDivElement>(null);
  const dashRef = useRef<HTMLDivElement>(null);
  const alRef = useRef<HTMLButtonElement>(null);
  const arRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const story = storyRef.current;
    const stage = stageRef.current;
    const cv = cvRef.current;
    const plate = plateRef.current;
    const s1a = s1aRef.current;
    const s1b = s1bRef.current;
    const s2t = s2tRef.current;
    const s3t = s3tRef.current;
    const dashWrap = dashRef.current;
    const al = alRef.current;
    const ar = arRef.current;
    if (!story || !stage || !cv || !plate || !s1a || !s1b || !s2t || !s3t || !dashWrap) {
      return;
    }

    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
    const eio = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const eo3 = (t: number) => 1 - Math.pow(1 - t, 3);
    const ss = (t: number) => t * t * (3 - 2 * t);
    const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = window.innerWidth;
    let H = stage.clientHeight || window.innerHeight;
    let U = 1;
    let MOB = false;
    let DPR = 1;
    let cancelled = false;
    let rafId = 0;

    const labs = Array.from(story.querySelectorAll<HTMLElement>(".ember-lab"));
    const tags = Array.from(story.querySelectorAll<HTMLElement>(".ember-tag"));
    const dashItems = Array.from(dashWrap.children) as HTMLElement[];
    const arrs = [al, ar].filter(Boolean) as HTMLButtonElement[];

    function layout() {
      if (!stage || !cv || !story) return;
      W = window.innerWidth;
      H = stage.clientHeight || window.innerHeight;
      MOB = W <= 820;
      U = MOB ? 1 : Math.min(W / 1440, H / 810);
      document.documentElement.style.setProperty("--u", U + "px");
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
      story.style.height = H + H * (MOB ? 4.4 : 5.2) + "px";
    }

    function frameRect(k2: number) {
      if (MOB) {
        const fw = W * 2.1;
        const fh = (fw * 9) / 16;
        const cx = lerp(W * 0.5, W * 0.385, k2);
        const cy = lerp(H * 0.5, H * 0.53, k2);
        return { x: cx - fw * 0.485, y: cy - fh * 0.5, w: fw };
      }
      const fw = lerp(1394, 1477, k2) * U;
      const top = H / 2 + lerp(-431, -374, k2) * U;
      return {
        x: W / 2 + lerp(4, -16, k2) * U - lerp(0.492, 0.48, k2) * fw,
        y: top,
        w: fw,
      };
    }

    function plateRect() {
      if (MOB && s3t) {
        const pw = W * 1.04;
        const ph = (pw * 9) / 16;
        const top = s3t.offsetTop + s3t.offsetHeight + 24;
        const bot = H - 70;
        return { x: (W - pw) / 2, y: Math.max(top, top + (bot - top - ph) * 0.5), w: pw };
      }
      const pw = 1440 * U;
      return { x: W / 2 - pw / 2, y: H / 2 - 405 * U, w: pw };
    }

    const clips: Record<ClipKey, { f: Blob[]; n: number; done: boolean }> = {
      A: { f: [], n: 0, done: false },
      B: { f: [], n: 0, done: false },
      C: { f: [], n: 0, done: false },
    };
    const bmps = new Map<string, { b: ImageBitmap | null }>();
    const lastGood: Partial<Record<ClipKey, ImageBitmap>> = {};
    const workers: Worker[] = [];
    const blobUrls: string[] = [];
    let vel = 1;

    function bitmap(key: ClipKey, i: number) {
      const id = key + i;
      let e = bmps.get(id);
      if (!e) {
        const b = clips[key].f[i];
        if (!b) return null;
        e = { b: null };
        bmps.set(id, e);
        createImageBitmap(b)
          .then((x) => {
            if (cancelled) x.close();
            else if (e) e.b = x;
          })
          .catch(() => {});
        if (bmps.size > 60) {
          const k = bmps.keys().next().value;
          if (k) {
            const o = bmps.get(k);
            if (o?.b) o.b.close();
            bmps.delete(k);
          }
        }
      } else {
        bmps.delete(id);
        bmps.set(id, e);
      }
      return e.b;
    }

    function frameAt(key: ClipKey, t: number): [ImageBitmap | null, ImageBitmap | null, number] {
      const c = clips[key];
      if (!c.n) return [null, null, 0];
      let f = clamp(t * FPS, 0, c.n - 1);
      while (f > 0 && !c.f[Math.floor(f)]) f = Math.floor(f) - 1;
      const i = Math.floor(f);
      const j = Math.min(c.n - 1, i + 1);
      for (let k = -3; k <= 8; k++) {
        const q = i + k * (vel >= 0 ? 1 : -1);
        if (q >= 0 && q < c.n) bitmap(key, q);
      }
      const a = bitmap(key, i);
      const b = bitmap(key, j);
      if (a) lastGood[key] = a;
      if (a && b) return [a, b, f - i];
      return [a || lastGood[key] || null, null, 0];
    }

    function lastFrame(key: ClipKey, t: number) {
      const c = clips[key];
      if (!c.n) return null;
      return bitmap(key, Math.min(c.n - 1, Math.round(t * FPS)));
    }

    function loadClip(key: ClipKey, needed?: number) {
      return new Promise<void>((res) => {
        if (typeof Worker === "undefined" || RM) {
          clips[key].done = true;
          res();
          return;
        }
        try {
          const url = URL.createObjectURL(
            new Blob([WORKER_SRC], { type: "text/javascript" })
          );
          blobUrls.push(url);
          const w = new Worker(url);
          workers.push(w);
          const c = clips[key];
          let resolved = false;
          w.onmessage = (e) => {
            const m = e.data;
            if (m.blob) {
              c.f[m.i] = m.blob;
              c.n = Math.max(c.n, m.i + 1);
              if (needed && !resolved && c.f.filter(Boolean).length >= needed) {
                resolved = true;
                res();
              }
            } else {
              c.done = true;
              if (!resolved) {
                resolved = true;
                res();
              }
              w.terminate();
            }
          };
          w.onerror = () => {
            c.done = true;
            if (!resolved) {
              resolved = true;
              res();
            }
            w.terminate();
          };
          w.postMessage({ url: CLIPS[key], key });
        } catch {
          clips[key].done = true;
          res();
        }
      });
    }

    const BG = [17, 14, 9];
    function feather(x: number, y: number, w: number, h: number, f: number) {
      if (!ctx) return;
      const bg = (a: number) => `rgba(${BG[0]},${BG[1]},${BG[2]},${a})`;
      const gs: [number, number, number, number, number, number, number, number][] = [
        [x, y + h, x, y + h - f, 0, y + h - f, W, H - (y + h - f)],
        [x, y, x + f, y, 0, 0, x + f, H],
        [x + w, y, x + w - f, y, x + w - f, 0, W, H],
      ];
      for (const [x0, y0, x1, y1, rx, ry, rw, rh] of gs) {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, bg(1));
        g.addColorStop(1, bg(0));
        ctx.fillStyle = g;
        ctx.fillRect(rx, ry, rw, rh);
      }
      ctx.fillStyle = bg(1);
      if (y + h < H) ctx.fillRect(0, y + h, W, H - y - h);
      if (x > 0) ctx.fillRect(0, 0, x, H);
      if (x + w < W) ctx.fillRect(x + w, 0, W - x - w, H);
    }

    let stillImg: HTMLImageElement | null = null;
    function drawFrame(
      A: ImageBitmap | null,
      B: ImageBitmap | null,
      m: number,
      r: { x: number; y: number; w: number },
      mask: number,
      X: ImageBitmap | null = null,
      xa = 0
    ) {
      if (!ctx) return;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      const h = (r.w * 9) / 16;
      if (!mask) {
        ctx.fillStyle = `rgb(${BG[0]},${BG[1]},${BG[2]})`;
        ctx.fillRect(0, 0, W, H);
      }
      const src = A || stillImg;
      if (src) {
        ctx.drawImage(src, r.x, r.y, r.w, h);
        if (A && B && m > 0.02) {
          ctx.globalAlpha = m;
          ctx.drawImage(B, r.x, r.y, r.w, h);
          ctx.globalAlpha = 1;
        }
        if (X && xa > 0.01) {
          ctx.globalAlpha = xa;
          ctx.drawImage(X, r.x, r.y, r.w, h);
          ctx.globalAlpha = 1;
        }
        if (!mask && r.y > 0) {
          const sh = (2 * src.height) / 900;
          ctx.drawImage(src, 0, 0, src.width, sh, r.x, 0, r.w, r.y + 1);
          if (A && B && m > 0.02) {
            ctx.globalAlpha = m;
            ctx.drawImage(B, 0, 0, B.width, sh, r.x, 0, r.w, r.y + 1);
            ctx.globalAlpha = 1;
          }
          if (X && xa > 0.01) {
            ctx.globalAlpha = xa;
            ctx.drawImage(X, 0, 0, X.width, sh, r.x, 0, r.w, r.y + 1);
            ctx.globalAlpha = 1;
          }
        }
      }
      if (mask > 0) {
        ctx.globalCompositeOperation = "destination-in";
        const cx = r.x + 0.493 * r.w;
        const cy = r.y + 0.53 * h;
        const rx = 0.2 * r.w;
        const ry = 0.36 * h;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ry / rx);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * lerp(3, 1, mask));
        g.addColorStop(0, "#000");
        g.addColorStop(0.8, "#000");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(-W * 3, -H * 6, W * 6, H * 12);
        ctx.restore();
        ctx.globalCompositeOperation = "source-over";
      } else {
        feather(r.x, r.y, r.w, h, Math.max(40, r.w * 0.04));
      }
    }

    const T = {
      b1: [0, 0.3] as const,
      b2: [0.3, 0.4] as const,
      hold: [0.4, 0.55] as const,
      c: [0.55, 0.75] as const,
      land: [0.75, 0.9] as const,
    };

    function clipState(s: number): [ClipKey, number] | null {
      if (s <= 0) return null;
      if (s < T.b2[1]) {
        const t =
          s < T.b1[1]
            ? lerp(0, 2.0, seg(s, T.b1[0], T.b1[1]))
            : lerp(2.0, 4.2, eo3(seg(s, T.b2[0], T.b2[1])));
        return ["B", t];
      }
      if (s < T.c[0]) return ["B", 4.2];
      return ["C", lerp(0, C_END, seg(s, T.c[0], T.c[1]))];
    }

    let introStart = -1;
    let introT = 0;
    let introDone = RM;
    let lastScroll = 0;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: false,
    });

    function setO(el: HTMLElement, o: number, y: number | null = 0) {
      el.style.opacity = o.toFixed(3);
      if (y !== null) el.style.translate = `0 ${y.toFixed(1)}px`;
      el.style.visibility = o > 0.002 ? "visible" : "hidden";
    }

    function renderFrame(now: number) {
      if (cancelled) return;
      rafId = requestAnimationFrame(renderFrame);
      lenis.raf(now);
      const sc = lenis.scroll;
      vel = sc >= lastScroll ? 1 : -1;
      lastScroll = sc;
      const totalDist = H * (MOB ? 4.4 : 5.2);
      const s = clamp(sc / totalDist);

      if (introStart >= 0 && !introDone) {
        introT = (now - introStart) / 1000;
        if (RM || introT >= INTRO_LEN || s > 0) introDone = true;
      }

      let A: ImageBitmap | null = null;
      let B: ImageBitmap | null = null;
      let m = 0;
      let mask = 0;
      const st = clipState(s);
      if (!st) {
        if (introStart >= 0) [A, B, m] = frameAt("A", introDone ? 4.24 : introT);
      } else {
        [A, B, m] = frameAt(st[0], st[1]);
        if (!A) [A] = frameAt("A", 4.24);
      }

      let X: ImageBitmap | null = null;
      let xa = 0;
      if (st && st[1] < 0.5) {
        xa = 1 - ss(st[1] / 0.5);
        X = st[0] === "B" ? lastFrame("A", 4.24) : lastFrame("B", 4.2);
      }

      const k2 = eio(seg(s, 0.02, 0.14));
      let r = frameRect(k2);
      const land = eio(seg(s, T.land[0], T.land[0] + 0.1));
      const pr = plateRect();
      const ph = (pr.w * 9) / 16;

      if (land > 0) {
        const fh = (r.w * 9) / 16;
        const hx = r.x + 0.493 * r.w;
        const hy = r.y + 0.53 * fh;
        const k = (0.151 * pr.w) / (0.346 * r.w);
        const tx = pr.x + 0.4155 * pr.w;
        const ty = pr.y + 0.808 * ph - (0.833 - 0.53) * fh * k;
        const kk = lerp(1, k, land);
        const nx = lerp(hx, tx, land);
        const ny = lerp(hy, ty, land);
        r = { x: nx - 0.493 * r.w * kk, y: ny - 0.53 * fh * kk, w: r.w * kk };
        mask = clamp(land * 3);
      }

      const plO = ss(seg(s, 0.765, 0.845));
      if (plate) {
        plate.style.left = pr.x + "px";
        plate.style.top = pr.y + "px";
        plate.style.width = pr.w + "px";
        plate.style.height = ph + "px";
        plate.style.opacity = plO.toFixed(3);
      }
      drawFrame(A, B, m, r, mask, X, xa);

      const o1 = 1 - ss(seg(s, 0.02, 0.085));
      if (s1a) setO(s1a, o1, -seg(s, 0, 0.1) * 60 * (MOB ? 0.6 : U));
      if (s1b) setO(s1b, o1, -seg(s, 0, 0.1) * 60 * (MOB ? 0.6 : U));

      const i2 = ss(seg(s, 0.06, 0.12));
      const out2 = seg(s, 0.6, 0.72);
      if (s2t) {
        setO(
          s2t,
          i2 * (1 - ss(out2)),
          (1 - eo3(seg(s, 0.06, 0.13))) * 26 * U - eio(out2) * H * 0.28
        );
      }

      const rf = frameRect(1);
      const fh = (rf.w * 9) / 16;
      labs.forEach((el, i) => {
        const li = ss(seg(s, 0.36 + i * 0.012, 0.4 + i * 0.012));
        const lo = 1 - ss(seg(s, 0.555, 0.585));
        const x0 = MOB
          ? rf.x + +(el.dataset.x || 0) * rf.w + 7
          : W / 2 + +(el.dataset.dx || 0) * U;
        const x1 = MOB ? W * 0.63 : W / 2 + 235 * U;
        const y = MOB
          ? rf.y + +(el.dataset.y || 0) * fh
          : H / 2 + +(el.dataset.dy || 0) * U;
        const line = el.firstElementChild as HTMLElement | null;
        if (line) line.style.width = Math.max(10, x1 - x0) * lerp(0.2, 1, eo3(li)) + "px";
        el.style.transform = `translate3d(${x0.toFixed(1)}px,${(y - el.offsetHeight / 2).toFixed(1)}px,0)`;
        el.style.opacity = (li * lo).toFixed(3);
      });

      const ao = ss(seg(s, 0.1, 0.14)) * (1 - ss(seg(s, 0.58, 0.66)));
      arrs.forEach((a) => {
        a.style.opacity = ao.toFixed(3);
        a.style.transform = "translateY(-50%)";
      });

      const di = s < 0.08 ? 0 : s < 0.72 ? 1 : 2;
      dashItems.forEach((d, i) => d.classList.toggle("on", i === di));
      if (dashWrap) dashWrap.style.opacity = (1 - ss(seg(s, 0.88, 0.96))).toFixed(3);

      const i3 = seg(s, 0.8, 0.88);
      if (s3t) setO(s3t, ss(i3), (1 - eo3(i3)) * 30 * U);
      tags.forEach((el, i) => {
        const ti = ss(seg(s, 0.83 + i * 0.01, 0.89 + i * 0.01));
        const x = pr.x + +(el.dataset.x || 0) * pr.w;
        const ly = pr.y + +(el.dataset.ly || 0) * ph;
        const tick = MOB ? 8 : 20 * U;
        const bar = el.lastElementChild as HTMLElement | null;
        if (bar) bar.style.height = tick + "px";
        const lh = el.offsetHeight - tick - (MOB ? 8 : 8 * U);
        el.style.transform = `translate3d(${(x - el.offsetWidth / 2).toFixed(1)}px,${(
          ly -
          lh / 2 +
          (1 - eo3(ti)) * 10
        ).toFixed(1)}px,0)`;
        el.style.opacity = ti.toFixed(3);
      });
    }

    const onResize = () => layout();
    const onNextClick = () =>
      lenis.scrollTo(H * (MOB ? 4.4 : 5.2) * T.hold[0] + 2, { duration: 1.1 });
    const onPrevClick = () =>
      lenis.scrollTo(H * (MOB ? 4.4 : 5.2) * T.b2[0], { duration: 1.1 });

    window.addEventListener("resize", onResize);
    ar?.addEventListener("click", onNextClick);
    al?.addEventListener("click", onPrevClick);

    layout();
    rafId = requestAnimationFrame(renderFrame);

    (async () => {
      plate.src = PLATE;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = STILL;
      img
        .decode()
        .then(() => {
          if (!cancelled) stillImg = img;
        })
        .catch(() => {});

      const fail = new Promise<void>((r) => setTimeout(r, 10000));
      await Promise.race([loadClip("A", 106), fail]);
      if (cancelled) return;
      introStart = performance.now();
      if (!clips.A.n) introDone = true;
      void loadClip("B");
      void loadClip("C");
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      ar?.removeEventListener("click", onNextClick);
      al?.removeEventListener("click", onPrevClick);
      lenis.destroy();
      for (const w of workers) w.terminate();
      for (const u of blobUrls) URL.revokeObjectURL(u);
      for (const entry of bmps.values()) entry.b?.close();
      bmps.clear();
    };
  }, []);

  return (
    <section ref={storyRef} id="story" className="ember-story">
      <div ref={stageRef} id="stage" className="ember-stage">
        <img
          ref={plateRef}
          id="plate"
          className="ember-plate"
          alt="Colección de hamburguesas artesanales y smash"
          crossOrigin="anonymous"
        />
        <canvas ref={cvRef} id="cv" className="ember-cv" />

        {/* ESCENA 1 */}
        <div className="ember-ui" id="u1">
          <div ref={s1aRef} className="ember-c" id="s1a">
            <div className="ember-eb">GUÍA OFICIAL DEL PERÚ — SMASH &amp; CRIOLLA</div>
            <h1 className="ember-h">
              Hamburguesas,
              <br />
              capa por capa
              <br />
              al fuego perfecto.
            </h1>
            <a className="ember-pill ember-btn ember-hit" href="#mapa-peru">
              EXPLORAR MAPA PERÚ
              <svg viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M0 6h20M15 1l5 5-5 5" />
              </svg>
            </a>
          </div>
          <div ref={s1bRef} className="ember-c" id="s1b">
            <h2 className="ember-h">
              Costra brutal.
              <br />
              Alma peruana.
            </h2>
            <p className="ember-p">
              Los 55 mejores puntos del Perú con Google Maps, recetas criollas y smash, y el equipo
              real de Amazon para dominar la plancha en casa.
            </p>
            <a
              className="ember-pill ember-btn ember-hit ember-mobile-cta"
              href="#mapa-peru"
              style={{ display: "none" }}
            >
              EXPLORAR MAPA PERÚ
              <svg viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M0 6h20M15 1l5 5-5 5" />
              </svg>
            </a>
          </div>
        </div>

        {/* ESCENA 2 */}
        <div className="ember-ui" id="u2">
          <div ref={s2tRef} className="ember-c" id="s2t">
            <div className="ember-eb">ANATOMÍA DE LA BURGER PERFECTA</div>
            <h2 className="ember-h">Sabor en cada capa.</h2>
          </div>
          <div className="ember-lab" data-y=".232" data-x=".612" data-dy="-166" data-dx="154">
            <b />
            PAN BRIOCHE DE PAPA
          </div>
          <div className="ember-lab" data-y=".357" data-x=".595" data-dy="-70" data-dx="146">
            <b />
            SALSA DE LA CASA
          </div>
          <div className="ember-lab" data-y=".598" data-x=".617" data-dy="126" data-dx="178">
            <b />
            DOBLE SMASH 80/20
          </div>
          <div className="ember-lab" data-y=".710" data-x=".598" data-dy="218" data-dx="146">
            <b />
            ENCURTIDOS CROCANTES
          </div>
          <button ref={alRef} className="ember-arr ember-hit" id="al" aria-label="Escena anterior">
            <svg viewBox="0 0 26 44" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M24 2L3 22l21 20" />
            </svg>
          </button>
          <button ref={arRef} className="ember-arr ember-hit" id="ar" aria-label="Siguiente escena">
            <svg viewBox="0 0 26 44" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 2l21 20L2 42" />
            </svg>
          </button>
        </div>

        {/* ESCENA 3 */}
        <div className="ember-ui" id="u3">
          <div ref={s3tRef} className="ember-c" id="s3t">
            <h2 className="ember-h">
              Una burger para
              <br />
              cada antojo.
            </h2>
            <p className="ember-sub">Ruta peruana, recetas y equipo pro.</p>
            <a className="ember-pill ember-btn fill ember-hit" href="#mapa-peru">
              VER GUÍA Y MAPA PERÚ
              <svg viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M0 6h20M15 1l5 5-5 5" />
              </svg>
            </a>
          </div>
          <div className="ember-tag" data-x="0.0993" data-ly="0.479">
            CLÁSICA
            <b />
          </div>
          <div className="ember-tag" data-x="0.268" data-ly="0.421">
            ROYAL PERUANA
            <b />
          </div>
          <div className="ember-tag" data-x="0.4174" data-ly="0.495">
            TRUFADA
            <b />
          </div>
          <div className="ember-tag" data-x="0.568" data-ly="0.321">
            CRISPY POLLO
            <b />
          </div>
          <div className="ember-tag" data-x="0.72" data-ly="0.509">
            ROCOTO FIRE
            <b />
          </div>
          <div className="ember-tag" data-x="0.8917" data-ly="0.396">
            VEGGIE ANDINA
            <b />
          </div>
        </div>

        <div ref={dashRef} className="ember-dash" id="dash">
          <i className="on" />
          <i />
          <i />
        </div>
      </div>
    </section>
  );
}
