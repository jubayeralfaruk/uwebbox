'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Pause, Play } from 'lucide-react';

type ShapePreset = 'package' | 'device' | 'monolith';
type CameraMotion = 'turntable' | 'hero-tilt' | 'flyby';
type AspectPreset = '16:9' | '9:16';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function createBoxGeometry(w: number, h: number, d: number): {
  vertices: Vec3[];
  faces: number[][];
} {
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;
  const vertices: Vec3[] = [
    { x: -hw, y: -hh, z: -hd },
    { x: hw, y: -hh, z: -hd },
    { x: hw, y: hh, z: -hd },
    { x: -hw, y: hh, z: -hd },
    { x: -hw, y: -hh, z: hd },
    { x: hw, y: -hh, z: hd },
    { x: hw, y: hh, z: hd },
    { x: -hw, y: hh, z: hd },
  ];
  const faces = [
    [0, 1, 2, 3], // back
    [4, 5, 6, 7], // front
    [0, 1, 5, 4], // top
    [2, 3, 7, 6], // bottom
    [1, 2, 6, 5], // right
    [0, 3, 7, 4], // left
  ];
  return { vertices, faces };
}

function rotatePoint(p: Vec3, rx: number, ry: number): Vec3 {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export default function VideoStudioTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [shape, setShape] = useState<ShapePreset>('package');
  const [motion, setMotion] = useState<CameraMotion>('turntable');
  const [aspect, setAspect] = useState<AspectPreset>('16:9');
  const [headline, setHeadline] = useState('UWebBox 3D Product Reel');
  const [playing, setPlaying] = useState(true);
  const angleRef = useRef(0.5);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const dims =
      shape === 'package'
        ? { w: 2.1, h: 1.5, d: 1.5 }
        : shape === 'device'
        ? { w: 1.35, h: 2.4, d: 0.24 }
        : { w: 1.6, h: 2.1, d: 0.9 };
    const geom = createBoxGeometry(dims.w, dims.h, dims.d);

    const drawFrame = () => {
      const w = canvas.width;
      const h = canvas.height;
      const t = angleRef.current;

      // Architectural midnight navy to cobalt gradient stage
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#06101E');
      bg.addColorStop(0.6, '#0B1C30');
      bg.addColorStop(1, '#0E3B6E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural floor grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let gx = -6; gx <= 6; gx++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + gx * 48, h * 0.65);
        ctx.lineTo(w / 2 + gx * 120, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < 5; gy++) {
        const y = h * 0.68 + gy * (h * 0.08);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const ry =
        motion === 'turntable'
          ? t
          : motion === 'hero-tilt'
          ? Math.sin(t) * 0.65
          : t * 0.8;
      const rx =
        motion === 'hero-tilt'
          ? -0.32 + Math.cos(t * 0.7) * 0.14
          : motion === 'flyby'
          ? -0.22
          : -0.28;
      const camZ = motion === 'flyby' ? 5.8 + Math.sin(t) * 1.1 : 5.4;
      const fov = Math.min(w, h) * 1.15;

      const transformed = geom.vertices.map((v) => rotatePoint(v, rx, ry));
      const projected = transformed.map((v) => {
        const z = v.z + camZ;
        const scale = fov / Math.max(0.5, z);
        return {
          x: w / 2 + v.x * scale,
          y: h * 0.46 + v.y * scale,
          z,
        };
      });

      // Subtle floor reflection shadow under 3D object
      ctx.save();
      const shadowGrad = ctx.createRadialGradient(
        w / 2,
        h * 0.72,
        10,
        w / 2,
        h * 0.72,
        w * 0.22
      );
      shadowGrad.addColorStop(0, 'rgba(3, 9, 18, 0.75)');
      shadowGrad.addColorStop(1, 'rgba(3, 9, 18, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.72, w * 0.22, h * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Painter's algorithm sort by average face depth
      const faceShades = [
        '#0A1D36',
        '#1A5AA3',
        '#2570C4',
        '#071324',
        '#12447C',
        '#153B6B',
      ];
      const sortedFaces = geom.faces
        .map((indices, idx) => {
          const avgZ =
            indices.reduce((sum, vi) => sum + projected[vi].z, 0) /
            indices.length;
          return { indices, avgZ, shade: faceShades[idx % faceShades.length] };
        })
        .sort((a, b) => b.avgZ - a.avgZ);

      for (const face of sortedFaces) {
        ctx.beginPath();
        face.indices.forEach((vi, i) => {
          const pt = projected[vi];
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.fillStyle = face.shade;
        ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.36)';
        ctx.lineWidth = 1.35;
        ctx.stroke();
      }

      // Clean broadcast title overlay
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '600 18px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(headline.slice(0, 42) || 'UWebBox 3D Studio', 24, h - 34);

      ctx.fillStyle = 'rgba(203,213,225,0.72)';
      ctx.font = '400 12px monospace';
      ctx.fillText(
        `${aspect} · ${shape.toUpperCase()} · ${motion.toUpperCase()}`,
        24,
        h - 14
      );
    };

    const tick = () => {
      if (playing) {
        angleRef.current += 0.014;
      }
      drawFrame();
      if (playing) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    drawFrame();
    if (playing) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [shape, motion, aspect, headline, playing]);

  function handleDownloadFrame() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `uwebbox-3d-scene-${shape}.png`;
    a.click();
  }

  function handleExportSpec() {
    const spec = {
      generator: 'UWebBox 3D Video Studio (Free Tool)',
      shape,
      cameraMotion: motion,
      aspectRatio: aspect,
      headline,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(spec, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'uwebbox-3d-video-spec.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Live 3D Motion Stage */}
      <div className="lg:col-span-8 space-y-4">
        <div className="rounded-2xl border border-slate-400/20 bg-[#06101E] p-4 flex items-center justify-center overflow-hidden shadow-2xl">
          <canvas
            ref={canvasRef}
            data-testid="video-studio-canvas"
            width={aspect === '16:9' ? 640 : 320}
            height={aspect === '16:9' ? 360 : 460}
            className={`rounded-lg max-h-[380px] w-auto object-contain ${
              aspect === '16:9' ? 'w-full' : ''
            }`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="uwb-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs rounded-xl cursor-pointer"
          >
            {playing ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Pause Preview
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Play Preview
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadFrame}
              className="uwb-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Save Frame (PNG)
            </button>
            <button
              type="button"
              onClick={handleExportSpec}
              className="uwb-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl cursor-pointer"
            >
              Export Scene JSON
            </button>
          </div>
        </div>
      </div>

      {/* Right: Scene Controls */}
      <div className="lg:col-span-4 uwb-surface rounded-2xl light:rounded-xl p-6 space-y-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#38bdf8] light:text-[#0E3B6E]">
            Free Community Tool · Early Access
          </p>
          <h3 className="font-display text-xl font-semibold text-[#f8fafc] light:text-[#081629] tracking-tight">
            UWebBox 3D Video Studio
          </h3>
          <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
            Compose product turntables and short promotional motion scenes right
            in your browser—built as a free-access utility for e-commerce brands
            and creators.
          </p>
        </div>

        <div className="space-y-4 pt-3 border-t border-slate-400/15 light:border-slate-200">
          <div>
            <label
              htmlFor="video-headline"
              className="block text-xs font-medium text-slate-300 light:text-slate-700 mb-1.5"
            >
              Scene Overlay Title
            </label>
            <input
              id="video-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              maxLength={42}
              className="uwb-input w-full h-10 px-3 rounded-xl light:rounded-lg text-sm"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-300 light:text-slate-700 mb-1.5">
              3D Object Model
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950/75 border border-slate-400/15 light:bg-slate-100 light:border-transparent rounded-xl light:rounded-lg">
              {(
                [
                  { id: 'package', label: 'Package' },
                  { id: 'device', label: 'Device' },
                  { id: 'monolith', label: 'Monolith' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setShape(item.id)}
                  className={`py-1.5 text-xs font-medium rounded-lg light:rounded-md transition-colors cursor-pointer ${
                    shape === item.id
                      ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#081629] light:border-transparent light:shadow-sm'
                      : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#081629]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-300 light:text-slate-700 mb-1.5">
              Camera Motion
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950/75 border border-slate-400/15 light:bg-slate-100 light:border-transparent rounded-xl light:rounded-lg">
              {(
                [
                  { id: 'turntable', label: 'Turntable' },
                  { id: 'hero-tilt', label: 'Hero Tilt' },
                  { id: 'flyby', label: 'Fly-By' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMotion(item.id)}
                  className={`py-1.5 text-xs font-medium rounded-lg light:rounded-md transition-colors cursor-pointer ${
                    motion === item.id
                      ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#081629] light:border-transparent light:shadow-sm'
                      : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#081629]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-300 light:text-slate-700 mb-1.5">
              Output Format
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950/75 border border-slate-400/15 light:bg-slate-100 light:border-transparent rounded-xl light:rounded-lg">
              {(['16:9', '9:16'] as const).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspect(ratio)}
                  className={`py-1.5 text-xs font-mono font-medium rounded-lg light:rounded-md transition-colors cursor-pointer ${
                    aspect === ratio
                      ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#081629] light:border-transparent light:shadow-sm'
                      : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#081629]'
                  }`}
                >
                  {ratio === '16:9' ? '16:9 Widescreen' : '9:16 Reel'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
