import { useGLTF } from '@react-three/drei'
import { Suspense } from 'react'

const PLAY_AREA = { x: 4, y: 2.5, z: 4 }

function RoomModel() {
  // Respect Vite base path both in dev and production
  const url = (import.meta as any).env.BASE_URL + 'room.glb'
  console.log('Attempting to load', url)

  const { scene } = useGLTF(url)
  console.log('✓ Room model loaded successfully!', scene)

  // Enable shadows on all meshes
  scene.traverse((child: any) => {
    if (child.isMesh) {
      child.castShadow = true
      child.receiveShadow = true
    }
  })

  return <primitive object={scene} scale={1} position={[0, 0, 0]} />
}

function FallbackWalls() {
  return (
    <group position={[0,0,0]}>
      {/* Back wall */}
      <mesh position={[0, 2.5, -1 - PLAY_AREA.z/2 - 0.1]} receiveShadow castShadow>
        <boxGeometry args={[PLAY_AREA.x + 2, 5, 0.2]} />
        <meshStandardMaterial color="#20252b" metalness={0.05} roughness={0.9} />
      </mesh>
      {/* Front wall */}
      <mesh position={[0, 2.5, -1 + PLAY_AREA.z/2 + 0.1]} receiveShadow castShadow>
        <boxGeometry args={[PLAY_AREA.x + 2, 5, 0.2]} />
        <meshStandardMaterial color="#20252b" metalness={0.05} roughness={0.9} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-PLAY_AREA.x/2 - 1, 2.5, -1]} receiveShadow castShadow>
        <boxGeometry args={[0.2, 5, PLAY_AREA.z + 2]} />
        <meshStandardMaterial color="#1c2126" metalness={0.05} roughness={0.9} />
      </mesh>
      {/* Right wall */}
      <mesh position={[PLAY_AREA.x/2 + 1, 2.5, -1]} receiveShadow castShadow>
        <boxGeometry args={[0.2, 5, PLAY_AREA.z + 2]} />
        <meshStandardMaterial color="#1c2126" metalness={0.05} roughness={0.9} />
      </mesh>
    </group>
  )
}

export default function Room() {
  return (
    <Suspense fallback={<FallbackWalls />}>
      <RoomModel />
    </Suspense>
  )
}
