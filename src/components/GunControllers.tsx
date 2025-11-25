import { useXRInputSourceStates } from '@react-three/xr'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRef } from 'react'

interface GunProps {
  state: any
}

function Gun({ state }: GunProps) {
  const groupRef = useRef<THREE.Group>(null)
  const handedness: string = state?.inputSource?.handedness || 'unknown'

  useFrame(() => {
    if (!groupRef.current || !state) return
    
    // The state object should have matrix data for the controller
    // Try getting the object from controller state
    const obj = state.object
    if (obj) {
      groupRef.current.position.copy(obj.position)
      groupRef.current.quaternion.copy(obj.quaternion)
      groupRef.current.visible = true
    }
  })

  return (
    <group ref={groupRef}>
      <group scale={0.2} rotation={[-Math.PI / 2, 0, 0]}>
        {/* Body */}
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.55, 0.28, 0.18]} />
          <meshStandardMaterial color={handedness === 'left' ? '#ff6b6b' : '#339af0'} metalness={0.15} roughness={0.6} />
        </mesh>
        {/* Barrel */}
        <mesh position={[0.38, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.55, 20]} />
          <meshStandardMaterial color="#4a4a4a" metalness={0.35} roughness={0.4} />
        </mesh>
        {/* Grip */}
        <mesh position={[-0.15, -0.3, 0]} rotation={[-0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.2, 0.38, 0.14]} />
          <meshStandardMaterial color="#1c1c1c" />
        </mesh>
        {/* Debug sphere to check visibility */}
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.1]} />
          <meshStandardMaterial color="yellow" emissive="yellow" emissiveIntensity={1} />
        </mesh>
      </group>
    </group>
  )
}

export default function GunControllers() {
  const states = useXRInputSourceStates()
  
  
  return (
    <>
      {states.map((s: any, i: number) => (
        <Gun key={i} state={s} />
      ))}
    </>
  )
}
