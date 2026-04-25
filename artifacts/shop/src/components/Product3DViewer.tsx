import { Suspense, useRef } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei";
import { TextureLoader, type Mesh } from "three";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { RotateCcw, Move3d, ZoomIn } from "lucide-react";

function ProductMesh({ image }: { image: string }) {
  const meshRef = useRef<Mesh>(null);
  const texture = useLoader(TextureLoader, image);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} castShadow>
        <boxGeometry args={[3.2, 3.2, 0.25]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.45}
          metalness={0.1}
        />
      </mesh>
    </group>
  );
}

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[3.2, 3.2, 0.25]} />
      <meshStandardMaterial color="#e5e5e5" />
    </mesh>
  );
}

interface Product3DViewerProps {
  image: string;
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function Product3DViewer({ image, name, open, onOpenChange }: Product3DViewerProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[95vw] h-[80vh] p-0 overflow-hidden bg-gradient-to-br from-muted/40 to-background">
        <DialogTitle className="sr-only">{name} — 3D viewer</DialogTitle>

        <div className="absolute top-4 left-4 z-10 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-medium">
          {name}
        </div>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-background/80 backdrop-blur-sm rounded-full px-5 py-2 text-xs text-muted-foreground flex items-center gap-4">
          <span className="flex items-center gap-1.5"><Move3d className="w-3.5 h-3.5" /> Drag to rotate</span>
          <span className="flex items-center gap-1.5"><ZoomIn className="w-3.5 h-3.5" /> Scroll to zoom</span>
          <span className="flex items-center gap-1.5"><RotateCcw className="w-3.5 h-3.5" /> Right-click to pan</span>
        </div>

        <Canvas
          shadows
          camera={{ position: [0, 0.5, 5], fov: 40 }}
          dpr={[1, 2]}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 5, 5]} intensity={1.2} castShadow />
          <directionalLight position={[-5, 3, -5]} intensity={0.4} />

          <Suspense fallback={<LoadingFallback />}>
            <ProductMesh image={image} />
            <ContactShadows
              position={[0, -2.2, 0]}
              opacity={0.4}
              scale={8}
              blur={2.4}
              far={3}
            />
            <Environment preset="studio" />
          </Suspense>

          <OrbitControls
            enablePan
            enableZoom
            enableRotate
            minDistance={3}
            maxDistance={10}
            autoRotate={false}
          />
        </Canvas>
      </DialogContent>
    </Dialog>
  );
}
