import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import FuzzyText from "./FuzzyText"; // 👈 Asegúrate de tener este archivo en src/

function App() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 15;

    const ambient = new THREE.AmbientLight(0xffffff, 1);
    scene.add(ambient);
    const pointLight = new THREE.PointLight(0xff6600, 200, 100);
    scene.add(pointLight);

    const spheres = [];
    const geometry = new THREE.SphereGeometry(1, 32, 32);

    for (let i = 0; i < 180; i++) {
      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0xff6600).offsetHSL(0, 0, (Math.random() - 0.5) * 0.3),
        metalness: 0.7,
        roughness: 0.3,
      });

      const sphere = new THREE.Mesh(geometry, material);
      sphere.position.set(
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 6
      );
      sphere.userData.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.06,
        (Math.random() - 0.5) * 0.06,
        (Math.random() - 0.5) * 0.06
      );
      const scale = Math.random() * 0.7 + 0.3;
      sphere.scale.set(scale, scale, scale);
      scene.add(sphere);
      spheres.push(sphere);
    }

    const mouse = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();

    window.addEventListener("mousemove", (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    const clock = new THREE.Clock();

    function animate() {
      const delta = clock.getDelta();

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(spheres);
      intersects.forEach((hit) => {
        const dir = hit.object.position.clone().sub(camera.position).normalize();
        hit.object.userData.velocity.addScaledVector(dir, 0.1);
      });

      spheres.forEach((s) => {
        s.userData.velocity.x += (Math.random() - 0.5) * 0.002;
        s.userData.velocity.y += (Math.random() - 0.5) * 0.002;
        s.userData.velocity.z += (Math.random() - 0.5) * 0.002;

        s.position.addScaledVector(s.userData.velocity, delta * 60);

        ["x", "y", "z"].forEach((axis) => {
          const limit = axis === "z" ? 6 : 10;
          if (Math.abs(s.position[axis]) > limit) {
            s.position[axis] = Math.sign(s.position[axis]) * limit;
            s.userData.velocity[axis] *= -0.9;
          }
        });

        s.userData.velocity.multiplyScalar(0.995);
      });

      pointLight.position.lerp(new THREE.Vector3(mouse.x * 10, mouse.y * 5, 5), 0.05);
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      mount.removeChild(renderer.domElement);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        background: "#000",
        overflow: "hidden",
      }}
    >
      {/* Texto centrado con efecto fuzzy */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "90vw",
          maxWidth: "1200px",
          overflow: "hidden",
          zIndex: 2,
          pointerEvents: "none",
          display: "flex",
          justifyContent: "center",
          filter: "drop-shadow(0 0 20px #ff6600)",
        }}
      >
        <FuzzyText
          fontWeight={900}
          fontFamily="'Orbitron', sans-serif"
          color="#ffffffff"
          baseIntensity={0.2}
          hoverIntensity={0.6}
        >
          AV SOLUCIONES INFORMÁTICAS
        </FuzzyText>
      </div>

      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}

export default App;
