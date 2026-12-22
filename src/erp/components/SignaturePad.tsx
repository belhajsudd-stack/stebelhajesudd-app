import React, { useRef, useState } from 'react';
import { Eraser, Check } from 'lucide-react';

export const SignaturePad: React.FC<{
  onSave: (dataUrl: string) => void;
  existing?: string;
}> = ({ onSave, existing }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setDrawing(true);
    setHasStroke(true);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handleUp = () => {
    setDrawing(false);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const save = () => {
    if (!canvasRef.current) return;
    onSave(canvasRef.current.toDataURL('image/png'));
  };

  return (
    <div className="space-y-2">
      <div className="rounded-2xl border border-dashed border-[#111111]/45 bg-[#FAF9F6] overflow-hidden relative">
        {existing && !hasStroke ? (
          <img src={existing} alt="Signature client" className="w-full h-32 object-contain bg-white" />
        ) : null}
        <canvas
          ref={canvasRef}
          width={380}
          height={140}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerLeave={handleUp}
          className={`w-full h-32 touch-none cursor-crosshair ${existing && !hasStroke ? 'hidden' : 'block'}`}
        />
        {!hasStroke && !existing && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-[#64748B]">
            Signer ici (client) / وقع هنا
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={clear}
          className="mx-btn-outline px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
        >
          <Eraser className="w-3.5 h-3.5" /> Effacer
        </button>
        <button
          type="button"
          disabled={!hasStroke}
          onClick={save}
          className="mx-btn-primary px-4 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
        >
          <Check className="w-3.5 h-3.5" /> Valider signature
        </button>
      </div>
    </div>
  );
};
