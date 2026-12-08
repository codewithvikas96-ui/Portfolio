"use client";

import { useEffect, useRef } from "react";

type Node = { anchorX: number; anchorY: number; x: number; y: number; phase: number; glow: number };
type Connection = { from: Node; to: Node; bend: number; strength: number };

function buildNetwork(width: number, height: number) {
  const columnCount = width < 700 ? 6 : 9;
  const layers = Array.from({ length: columnCount }, (_, column) => {
    const count = column % 3 === 1 ? 6 : 5;
    return Array.from({ length: count }, (_, row): Node => {
      const x = width * (0.025 + 0.95 * column / (columnCount - 1));
      const y = height * (0.08 + 0.83 * row / (count - 1) + 0.045 * Math.sin(column * 2.3 + row * 1.7));
      return { anchorX: x, anchorY: y, x, y, phase: column * 2.3 + row * 1.7, glow: 0 };
    });
  });
  const connections: Connection[] = [];

  for (const [column, layer] of layers.slice(0, -1).entries()) {
    for (const [row, from] of layer.entries()) {
      for (const [nextRow, to] of layers[column + 1].entries()) {
        if (Math.abs(from.y - to.y) > height * 0.34 || (column + row * 3 + nextRow) % 5 === 2) continue;
        connections.push({
          from,
          to,
          bend: height * 0.035 * Math.sin(column + row + nextRow * 2),
          strength: 0,
        });
      }
    }
  }

  return { nodes: layers.flat(), connections };
}

export function NeuralBackdrop({ playing, inPanel = false }: { playing: boolean; inPanel?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const setPlaying = useRef<((enabled: boolean) => void) | null>(null);

  useEffect(() => {
    const layer = canvas.current;
    if (!layer) return;
    const context = layer.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let connections: Connection[] = [];
    let pulses: Connection[] = [];
    let frame = 0;
    let lastFrame = 0;
    let lastPaint = 0;
    let elapsed = 0;
    let enabled = false;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, presence: 0, hover: false, touchUntil: 0 };

    function paint() {
      if (!context || !width || !height) return;
      context.clearRect(0, 0, width, height);
      pointer.x += (pointer.targetX - pointer.x) * 0.13;
      pointer.y += (pointer.targetY - pointer.y) * 0.13;
      const pointerActive = pointer.hover || performance.now() < pointer.touchUntil;
      pointer.presence += ((pointerActive ? 1 : 0) - pointer.presence) * 0.13;

      const drift = Math.min(width, height) * 0.027;
      const radius = Math.min(190, Math.max(110, width * 0.15));
      for (const node of nodes) {
        const x = node.anchorX + Math.cos(elapsed * 0.00048 + node.phase) * drift * 0.63;
        const y = node.anchorY + Math.sin(elapsed * 0.00053 + node.phase) * drift;
        const offsetX = pointer.x - x;
        const offsetY = pointer.y - y;
        node.glow = Math.max(0, 1 - Math.hypot(offsetX, offsetY) / radius) * pointer.presence;
        node.x = x + offsetX * node.glow * 0.22;
        node.y = y + offsetY * node.glow * 0.22;
      }

      context.strokeStyle = "#8fdea1";
      for (const connection of connections) {
        const { from, to, bend } = connection;
        connection.strength = Math.max(0, 1 - Math.abs(from.y - to.y) / (height * 0.27));
        if (connection.strength === 0) continue;
        context.globalAlpha = connection.strength * (0.19 + Math.max(from.glow, to.glow) * 0.38);
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 + bend, to.x, to.y);
        context.stroke();
      }

      context.fillStyle = "#97e3ac";
      for (const { x, y, glow } of nodes) {
        context.globalAlpha = 0.32 + glow * 0.5;
        context.beginPath();
        context.arc(x, y, 2.15 + glow * 1.4, 0, Math.PI * 2);
        context.fill();
      }

      for (const [index, { from, to, bend, strength }] of pulses.entries()) {
        const progress = (elapsed / (3400 + index % 3 * 650) + index * 0.37) % 1;
        const remaining = 1 - progress;
        const controlY = (from.y + to.y) / 2 + bend;
        const x = from.x + (to.x - from.x) * progress;
        const y = remaining ** 2 * from.y + 2 * remaining * progress * controlY + progress ** 2 * to.y;
        const brightness = Math.sin(progress * Math.PI) * strength;
        context.beginPath();
        context.arc(x, y, 4.4, 0, Math.PI * 2);
        context.globalAlpha = brightness * 0.19;
        context.fillStyle = "#79e0ad";
        context.fill();
        context.beginPath();
        context.arc(x, y, 1.75, 0, Math.PI * 2);
        context.globalAlpha = brightness * 0.83;
        context.fillStyle = index % 2 === 0 ? "#b4ff63" : "#7ce9e0";
        context.fill();
      }
      context.globalAlpha = 1;
    }

    function tick(now: number) {
      if (lastFrame) elapsed += Math.min(now - lastFrame, 50);
      lastFrame = now;
      if (now - lastPaint >= 28) {
        paint();
        lastPaint = now;
      }
      frame = requestAnimationFrame(tick);
    }

    function updatePlayback() {
      if (enabled && !document.hidden && !frame) frame = requestAnimationFrame(tick);
      if ((!enabled || document.hidden) && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
      }
    }

    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      layer.width = Math.round(width * ratio);
      layer.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      ({ nodes, connections } = buildNetwork(width, height));
      pulses = connections.filter((_, index) => index % 5 === 1);
      paint();
    });

    function followPointer(event: PointerEvent) {
      if (!enabled || !event.isPrimary) return;
      const bounds = inPanel ? layer?.getBoundingClientRect() : null;
      pointer.targetX = event.clientX - (bounds?.left ?? 0);
      pointer.targetY = event.clientY - (bounds?.top ?? 0);
      if (!pointer.hover && performance.now() >= pointer.touchUntil) {
        pointer.x = pointer.targetX;
        pointer.y = pointer.targetY;
      }
      pointer.hover = event.pointerType === "mouse";
      if (!pointer.hover) pointer.touchUntil = performance.now() + 420;
    }

    function clearPointer() {
      pointer.hover = false;
      pointer.touchUntil = 0;
    }

    function leaveWindow(event: PointerEvent) {
      if (event.pointerType === "mouse" && !event.relatedTarget) clearPointer();
    }

    setPlaying.current = (value) => {
      enabled = value;
      if (!enabled) clearPointer();
      updatePlayback();
    };
    resize.observe(layer);
    window.addEventListener("pointerdown", followPointer, { passive: true });
    window.addEventListener("pointermove", followPointer, { passive: true });
    window.addEventListener("pointerout", leaveWindow);
    window.addEventListener("blur", clearPointer);
    document.addEventListener("visibilitychange", updatePlayback);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("pointerdown", followPointer);
      window.removeEventListener("pointermove", followPointer);
      window.removeEventListener("pointerout", leaveWindow);
      window.removeEventListener("blur", clearPointer);
      document.removeEventListener("visibilitychange", updatePlayback);
      setPlaying.current = null;
    };
  }, [inPanel]);

  useEffect(() => {
    setPlaying.current?.(playing);
  }, [playing]);

  return (
    <canvas
      ref={canvas}
      className={inPanel ? "network-fallback" : "neural-backdrop"}
      aria-hidden={!inPanel}
      role={inPanel ? "img" : undefined}
      aria-label={inPanel ? "Neural network illustration" : undefined}
    />
  );
}
