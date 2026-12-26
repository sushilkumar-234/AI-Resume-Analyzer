import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Circuit3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55, window.innerWidth / window.innerHeight, 0.1, 1000
    );
    camera.position.set(0, 0, 25);

    const renderer = new THREE.WebGLRenderer({
      alpha: true, antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    mount.appendChild(renderer.domElement);

    const world = new THREE.Group();
    scene.add(world);

    // Perspective circuit grid
    const grid = new THREE.GridHelper(65, 65, 0x174c80, 0x102846);
    grid.rotation.x = 0;
    grid.position.y = -7;
    grid.position.z = -5;
    world.add(grid);

    // Circuit paths
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x16c9ff,
      transparent: true,
      opacity: 0.48
    });

    for (let i = 0; i < 42; i++) {
      const x = (Math.random() - 0.5) * 48;
      const y = (Math.random() - 0.5) * 24;
      const z = -Math.random() * 12;
      const length = 2 + Math.random() * 5;

      const points = [
        new THREE.Vector3(x, y, z),
        new THREE.Vector3(x + length, y, z),
        new THREE.Vector3(x + length, y + 1.2, z),
        new THREE.Vector3(x + length + 1.5, y + 1.2, z)
      ];

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      world.add(new THREE.Line(geometry, lineMaterial));

      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 10, 10),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee
        })
      );
      node.position.copy(points[3]);
      world.add(node);
    }

    // Floating particles
    const particleCount = 700;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 55;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 35;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 25;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0x67e8f9,
        size: 0.055,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true
      })
    );
    world.add(particles);

    // Central glowing 3D structure
    const core = new THREE.Group();
    world.add(core);

    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.025, 8, 120),
      new THREE.MeshBasicMaterial({
        color: 0x8b5cf6,
        transparent: true,
        opacity: 0.7
      })
    );
    core.add(torus);

    const inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.1, 1),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        wireframe: true,
        transparent: true,
        opacity: 0.22
      })
    );
    core.add(inner);

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame;
    let running = true;

    const onPointerMove = (event) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener("pointermove", onPointerMove);

    const animate = () => {
      if (!running) return;
      frame = requestAnimationFrame(animate);

      currentX += (targetX - currentX) * 0.045;
      currentY += (targetY - currentY) * 0.045;

      world.rotation.y = currentX * 0.16;
      world.rotation.x = -currentY * 0.12;
      world.position.x = currentX * 1.1;
      world.position.y = -currentY * 0.7;

      core.rotation.x += 0.002;
      core.rotation.y += 0.004;
      inner.rotation.y -= 0.006;

      particles.rotation.y += 0.00025;

      renderer.render(scene, camera);
    };

    animate();

    const resize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", resize);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) {
          object.material.forEach(material => material.dispose());
        } else {
          object.material?.dispose();
        }
      });
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="circuit3d-layer" aria-hidden="true" />;
}
