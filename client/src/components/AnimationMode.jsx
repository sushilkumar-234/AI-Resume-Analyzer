import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

function CircuitCanvas({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let frame;
    let width = 0;
    let height = 0;
    let time = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      time += 0.018;
      ctx.clearRect(0, 0, width, height);

      for (let x = 20; x < width; x += 65) {
        for (let y = 20; y < height; y += 65) {
          const shift = Math.sin(time + x * 0.012 + y * 0.01) * 12;
          ctx.save();
          ctx.strokeStyle = "rgba(34,211,238,.48)";
          ctx.lineWidth = 1.5;
          ctx.shadowBlur = 7;
          ctx.shadowColor = "#22d3ee";
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 30, y);
          ctx.lineTo(x + 30, y + 30 + shift);
          ctx.stroke();
          ctx.restore();
        }
      }

      for (let i = 0; i < 42; i++) {
        const horizontal = i % 2 === 0;
        const lane = Math.floor(i / 2);
        const progress =
          (time * (100 + (lane % 6) * 18) + lane * 127) %
          (horizontal ? width + 160 : height + 160);

        const x = horizontal ? progress - 80 : (lane * 149 + 40) % width;
        const y = horizontal ? (lane * 91 + 30) % height : progress - 80;
        const color = i % 3 === 0 ? "#c084fc" : "#22eaff";

        ctx.save();
        ctx.shadowBlur = 25;
        ctx.shadowColor = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        if (horizontal) {
          ctx.moveTo(x - 55, y);
          ctx.lineTo(x + 55, y);
        } else {
          ctx.moveTo(x, y - 55);
          ctx.lineTo(x, y + 55);
        }
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active]);

  if (!active) return null;

  return createPortal(
    <canvas ref={canvasRef} className="resumeai-live-circuit" />,
    document.body
  );
}

export default function AnimationMode() {
  const [mode, setMode] = useState(() => {
    try {
      return "simple";
    } catch {
      return "simple";
    }
  });

  const [navTarget, setNavTarget] = useState(null);

  useEffect(() => {
    setNavTarget(document.querySelector(".nav-actions"));
  }, []);

  useEffect(() => {
    document.body.classList.toggle("ui-animation-mode", mode === "animation");
    document.body.classList.toggle("ui-simple-mode", mode === "simple");

    try {
      localStorage.setItem("resumeai-ui-mode", mode);
    } catch {}
  }, [mode]);

  const animated = mode === "animation";

  return (
    <>
      <CircuitCanvas active={animated} />

      {navTarget && createPortal(
        <button
          type="button"
          className="mode-icon-btn"
          title={animated ? "Animation Mode" : "Simple Mode"}
          aria-label={animated ? "Switch to Simple Mode" : "Switch to Animation Mode"}
          onClick={() => setMode(old =>
            old === "animation" ? "simple" : "animation"
          )}
        >
          {animated ? "✦" : "◉"}
        </button>,
        navTarget
      )}
    </>
  );
}


