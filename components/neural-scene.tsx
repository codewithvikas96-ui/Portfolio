"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type Props = {
  playing: boolean;
  onUnavailable: (unavailable: boolean) => void;
};

export default function NeuralScene({ playing, onUnavailable }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const play = useRef<((playing: boolean) => void) | null>(null);

  useEffect(() => {
    const container = host.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      onUnavailable(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.domElement.setAttribute("aria-hidden", "true");
    container.append(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-5.5, 5.5, 3.4, -3.4, 0.1, 30);
    camera.position.z = 12;
    const network = new THREE.Group();
    scene.add(network);

    const lime = new THREE.Color("#b4ff63");
    const cyan = new THREE.Color("#7ce9e0");
    const layerSizes = [5, 7, 7, 4];
    const layers = layerSizes.map((count, layer) => Array.from({ length: count }, (_, index) => ({
      position: new THREE.Vector3(
        (layer - 1.5) * 2.7,
        (index - (count - 1) / 2) * 0.76,
        ((index % 3) - 1) * 0.32,
      ),
      color: layer < 2 ? lime : cyan,
    })));

    const coreGeometry = new THREE.SphereGeometry(0.074, 10, 8);
    const haloGeometry = new THREE.SphereGeometry(0.145, 10, 8);
    const core = [lime, cyan].map((color) => new THREE.MeshBasicMaterial({ color }));
    const halo = [lime, cyan].map((color) => new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    for (const node of layers.flat()) {
      const index = node.color === lime ? 0 : 1;
      const dot = new THREE.Mesh(coreGeometry, core[index]);
      const glow = new THREE.Mesh(haloGeometry, halo[index]);
      dot.position.copy(node.position);
      glow.position.copy(node.position);
      network.add(glow, dot);
    }

    const connections: [THREE.Vector3, THREE.Vector3][] = [];
    for (const [layerIndex, layer] of layers.slice(0, -1).entries()) {
      for (const [index, node] of layer.entries()) {
        for (const [nextIndex, next] of layers[layerIndex + 1].entries()) {
          if (Math.abs(index - nextIndex) > 2 && (index + nextIndex) % 3 !== 1) continue;
          connections.push([node.position, next.position]);
        }
      }
    }

    const lineGeometry = new THREE.BufferGeometry().setFromPoints(connections.flat());
    const lineMaterial = new THREE.LineBasicMaterial({ color: "#74bd96", transparent: true, opacity: 0.23 });
    network.add(new THREE.LineSegments(lineGeometry, lineMaterial));

    const dotPaths = connections.filter((_, index) => index % 7 === 1);
    const signals = dotPaths.map((_, index) => {
      const mesh = new THREE.Mesh(coreGeometry, core[index % 2]);
      mesh.scale.setScalar(0.63);
      network.add(mesh);
      return mesh;
    });
    let time = 0;
    let lastFrame = 0;
    let frame = 0;
    let isPlaying = false;

    function render() {
      network.rotation.y = Math.sin(time * 0.00075) * 0.12;
      network.rotation.x = Math.sin(time * 0.00052) * 0.075;
      for (const [index, signal] of signals.entries()) {
        const [from, to] = dotPaths[index];
        signal.position.lerpVectors(from, to, (time / (1700 + index % 3 * 400) + index * 0.31) % 1);
      }
      renderer.render(scene, camera);
    }

    function tick(timestamp: number) {
      if (lastFrame) time += Math.min(timestamp - lastFrame, 50);
      lastFrame = timestamp;
      render();
      frame = requestAnimationFrame(tick);
    }

    function updatePlayback() {
      if (isPlaying && !document.hidden && !frame) frame = requestAnimationFrame(tick);
      if ((!isPlaying || document.hidden) && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
      }
    }

    play.current = (enabled) => {
      isPlaying = enabled;
      updatePlayback();
    };

    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      render();
    });
    resize.observe(container);
    document.addEventListener("visibilitychange", updatePlayback);

    function onContextLost(event: Event) {
      event.preventDefault();
      onUnavailable(true);
    }
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    return () => {
      cancelAnimationFrame(frame);
      play.current = null;
      resize.disconnect();
      document.removeEventListener("visibilitychange", updatePlayback);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.remove();
      for (const resource of [coreGeometry, haloGeometry, lineGeometry, lineMaterial, ...core, ...halo]) resource.dispose();
      renderer.dispose();
    };
  }, [onUnavailable]);

  useEffect(() => {
    play.current?.(playing);
  }, [playing]);

  return <div className="network" ref={host} role="img" aria-label="Illustration of signals traveling through a neural network" />;
}
