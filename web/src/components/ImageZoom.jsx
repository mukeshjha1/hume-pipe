import { useCallback, useEffect, useRef, useState } from 'react';

export default function ImageZoom({ src, alt, accent = '#b87333' }) {
  const stageRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [fallback, setFallback] = useState(false);

  const onMove = useCallback((e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x, y });
    setScale(2.4);
  }, []);

  function resetZoom() {
    setScale(1);
    setOrigin({ x: 50, y: 50 });
  }

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!src || fallback) {
    return (
      <div className="pipe-preview tall" style={{ '--pipe-color': accent }} aria-label={alt} />
    );
  }

  return (
    <>
      <div
        className="zoom-stage"
        ref={stageRef}
        onMouseMove={onMove}
        onMouseLeave={resetZoom}
        onClick={() => setOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}
      >
        <img
          src={src}
          alt={alt}
          className="zoom-img"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: `${origin.x}% ${origin.y}%`,
          }}
          onError={() => setFallback(true)}
        />
        <div className="zoom-hint">Hover to zoom · Click for full view</div>
      </div>

      {open ? (
        <div className="lightbox" onClick={() => setOpen(false)}>
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <LightboxPanorama src={src} alt={alt} onClose={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </>
  );
}

function LightboxPanorama({ src, alt, onClose }) {
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef(null);

  function onWheel(e) {
    e.preventDefault();
    setScale((s) => Math.min(5, Math.max(1, s + (e.deltaY < 0 ? 0.2 : -0.2))));
  }

  function onDown(e) {
    drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  }
  function onMove(e) {
    if (!drag.current) return;
    setPos({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y });
  }
  function onUp() {
    drag.current = null;
  }

  return (
    <div className="lightbox-frame">
      <div className="lightbox-toolbar">
        <button type="button" className="btn ghost" onClick={() => setScale((s) => Math.min(5, s + 0.35))}>
          Zoom +
        </button>
        <button type="button" className="btn ghost" onClick={() => setScale((s) => Math.max(1, s - 0.35))}>
          Zoom −
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            setScale(1);
            setPos({ x: 0, y: 0 });
          }}
        >
          Reset
        </button>
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>
      <div
        className="lightbox-canvas"
        onWheel={onWheel}
        onMouseDown={onDown}
        onMouseMove={onMove}
        onMouseUp={onUp}
        onMouseLeave={onUp}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
            cursor: scale > 1 ? 'grab' : 'default',
          }}
        />
      </div>
      <p className="meta" style={{ textAlign: 'center', marginTop: '0.75rem' }}>
        Scroll to zoom · Drag to pan
      </p>
    </div>
  );
}
