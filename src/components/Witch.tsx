import { useGLTF } from '@react-three/drei'
import { Suspense } from 'react'
import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

interface WitchProps {
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number
  elevate?: number
  variant?: 'witch' | 'witch2'
}

function WitchModel({ position = [0,0,0], rotation = [0,0,0], scale = 1, elevate = 0.15, variant = 'witch' }: WitchProps) {
  // Load requested variant; if missing, fallback to the other
  const base = (import.meta as any).env.BASE_URL
  const primaryUrl = base + (variant === 'witch2' ? 'witch2.glb' : 'witch.glb')
  const fallbackUrl = base + (variant === 'witch2' ? 'witch.glb' : 'witch2.glb')
  let scene: any
  try {
    scene = useGLTF(primaryUrl).scene
  } catch (e) {
    scene = useGLTF(fallbackUrl).scene
  }
  const group = useRef<THREE.Group>(null)
  scene.traverse((child: any) => {
    if (child.isMesh) {
      child.castShadow = true
      child.receiveShadow = true
    }
  })
  // Gentle idle sway
  useFrame(({ clock }) => {
    if (!group.current) return
    const t = clock.getElapsedTime()
    group.current.position.y = elevate + Math.sin(t * 0.8) * 0.02
    group.current.rotation.y = (rotation?.[1] ?? 0) + Math.sin(t * 0.5) * 0.05
  })
  return (
    <group ref={group} position={position}>
      <primitive object={scene} rotation={rotation as unknown as THREE.Euler} scale={scale} />
    </group>
  )
}

function Fallback({ position = [0,0,0] }: { position?: [number, number, number] }) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[0.25, 24, 24]} />
      <meshStandardMaterial color="#845ef7" emissive="#845ef7" emissiveIntensity={0.5} />
    </mesh>
  )
}

export default function Witch(props: WitchProps) {
  return (
    <Suspense fallback={<Fallback position={props.position} />}>
      <WitchModel {...props} />
    </Suspense>
  )
}
