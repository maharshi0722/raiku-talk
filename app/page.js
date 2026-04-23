"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRef, useMemo } from "react";

/* CONFIG */
const SEG = 6;
// Reduced COUNT to 11 so we have exactly 22 spots for 22 images (No duplicates!)
const COUNT = 11; 
const SPEED = 6;

/* IMAGES: 1-12 as .webp, 13-22 as .png (Total: 22 images) */
const IMAGES = [
  ...Array.from({ length: 12 }, (_, i) => `/${i + 1}.webp`),
  ...Array.from({ length: 10 }, (_, i) => `/${i + 13}.png`),
];

/* FRAME */
function Frame({ position, rotation, texture }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Frame border - Deep warm espresso brown for crisp contrast against light yellow walls */}
      <mesh>
        <boxGeometry args={[1.6, 2.3, 0.1]} />
        <meshStandardMaterial color="#4a3219" roughness={0.7} />
      </mesh>

      {/* Image canvas */}
      <mesh position={[0, 0, 0.06]}>
        <planeGeometry args={[1.4, 2.1]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* SEGMENT */
function Segment({ index, leftTex, rightTex }) {
  const ref = useRef();
  const totalLength = COUNT * SEG;

  // Infinite loop effect
  useFrame((state) => {
    const zPos = (index * SEG + state.clock.elapsedTime * SPEED) % totalLength;
    // Snap it back to the far distance once it passes the camera
    ref.current.position.z = zPos - totalLength + 5;
  });

  return (
    <group ref={ref}>
      {/* Left Wall - Soft sunlit yellow */}
      <mesh position={[-2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[SEG, 4]} />
        <meshStandardMaterial color="#ffe57f" roughness={0.7} />
      </mesh>

      {/* Right Wall - Soft sunlit yellow */}
      <mesh position={[2, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[SEG, 4]} />
        <meshStandardMaterial color="#ffe57f" roughness={0.7} />
      </mesh>

      {/* Floor - Slightly warmer/grounded golden cream */}
      <mesh position={[0, -2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, SEG]} />
        <meshStandardMaterial color="#ffd54f" roughness={0.2} />
      </mesh>

      {/* Ceiling - Soft sunlit yellow */}
      <mesh position={[0, 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, SEG]} />
        <meshStandardMaterial color="#ffe57f" roughness={0.9} />
      </mesh>

      {/* Center Pathway (Very bright pale lemon glow) */}
      <mesh position={[0, -1.99, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.2, SEG]} />
        <meshStandardMaterial 
          color="#fffbc8" 
          emissive="#fffbc8"
          emissiveIntensity={0.5}
          transparent 
          opacity={0.5} 
          roughness={0.2} 
        />
      </mesh>

      {/* Pathway Side Details (Vibrant sunny yellow) */}
      <mesh position={[-0.65, -1.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.04, SEG]} />
        <meshStandardMaterial 
          color="#ffeb3b" 
          emissive="#ffea00"
          emissiveIntensity={0.8}
        />
      </mesh>

      <mesh position={[0.65, -1.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.04, SEG]} />
        <meshStandardMaterial 
          color="#ffeb3b" 
          emissive="#ffea00"
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* Frames */}
      <Frame
        position={[-1.85, 0.2, -1.5]}
        rotation={[0, Math.PI / 2, 0]}
        texture={leftTex}
      />
      <Frame
        position={[1.85, 0.2, -1.5]}
        rotation={[0, -Math.PI / 2, 0]}
        texture={rightTex}
      />
    </group>
  );
}

/* LOGO */
function Logo() {
  const ref = useRef();

  const texture = useMemo(() => {
    const t = new THREE.TextureLoader().load("/logo.webp");
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
  }, []);

  // Float up and down gently at the end of the corridor
  useFrame((state) => {
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.15 + 0.5;
  });

  return (
    // Positioned deep inside the tunnel
    <group ref={ref} position={[0, 0.5, -45]}>
      {/* Actual Logo - Big and clear */}
      <mesh>
        <planeGeometry args={[4, 4]} />
        <meshBasicMaterial 
          map={texture} 
          transparent={true} 
          toneMapped={false} 
          fog={false} /* This ensures the fog doesn't hide it! */
        />
      </mesh>
    </group>
  );
}

/* SCENE */
function Scene() {
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader();
    return IMAGES.map((src) => {
      const t = loader.load(src);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 16;
      return t;
    });
  }, []);

  return (
    <>
      {/* Light creamy golden fog */}
      <fog attach="fog" args={["#ffebb8", 25, 60]} />
      
      {/* Brightened ambient lighting so the light walls pop properly */}
      <ambientLight intensity={1.1} color="#ffffff" />
      <directionalLight position={[0, 5, 5]} intensity={0.8} color="#fffcf2" />

      {Array.from({ length: COUNT }).map((_, i) => (
        <Segment
          key={i}
          index={i}
          leftTex={textures[(i * 2) % textures.length]}
          rightTex={textures[(i * 2 + 1) % textures.length]}
        />
      ))}

      {/* Render the Logo */}
      <Logo />
    </>
  );
}

/* PAGE / APP UI */
export default function Page() {
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        background: "#ffebb8", // Soft light-golden background matching the fog
        overflow: "hidden",
        position: "relative",
        fontFamily: "'Inter', sans-serif"
      }}
    >
      <Canvas camera={{ position: [0, 0, 2], fov: 65 }}>
        <Scene />
      </Canvas>

      {/* CLEAN UI HEADER */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          padding: "30px 0",
          background: "linear-gradient(to bottom, rgba(255, 235, 184, 0.95), transparent)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          pointerEvents: "none",
        }}
      >
        <h1
          style={{
            margin: 0,
            color: "#8c6200", // Dark amber text for better readability on light background
            fontWeight: "700",
            letterSpacing: "0.4em",
            fontSize: "1rem",
            textTransform: "uppercase",
          }}
        >
          Raiku Corridor
        </h1>
      </div>
    </div>
  );
}