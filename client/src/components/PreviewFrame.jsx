import { useEffect, useMemo, useRef, useState } from 'react';
import { DEVICES, buildSrcDoc } from '../lib/preview.js';

// Renders code at a fixed device size and scales it down to fit the space available.
export default function PreviewFrame({
  code,
  device = 'desktop',
  size = null, // optional { w, h } overriding the device size
  dark = false,
  themeCss = '',
  bare = false,
  interactive = true,
  title = 'Template preview',
}) {
  const d = size ?? DEVICES[device] ?? DEVICES.desktop;
  const wrapRef = useRef(null);
  const [avail, setAvail] = useState(0);
  const doc = useMemo(() => buildSrcDoc(code, { dark, themeCss }), [code, dark, themeCss]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setAvail(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = avail ? Math.min(1, avail / d.w) : 1;

  return (
    <div ref={wrapRef} className="w-full">
      <div
        style={{ width: d.w * scale, height: d.h * scale }}
        className={`overflow-hidden bg-white ${bare ? '' : 'mx-auto rounded-md border border-rule'}`}
      >
        <iframe
          title={title}
          sandbox="allow-scripts"
          srcDoc={doc}
          loading="lazy"
          style={{
            width: d.w,
            height: d.h,
            border: 0,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            pointerEvents: interactive ? 'auto' : 'none',
          }}
        />
      </div>
    </div>
  );
}
