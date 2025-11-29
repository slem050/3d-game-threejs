import { useXRInputSourceStates } from '@react-three/xr'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRef, useState } from 'react'
import { useGLTF } from '@react-three/drei'

interface GunProps { state: any }

function Gun({ state }: GunProps) {
  const groupRef = useRef<THREE.Group>(null)
  const modelRef = useRef<THREE.Group>(null)
  const handedness: string = state?.inputSource?.handedness || 'unknown'
  const [lastPressed, setLastPressed] = useState(false)
  // Load gun model
  const url = (import.meta as any).env.BASE_URL + 'gun.glb'
  let gltf: any = null
  try {
    gltf = useGLTF(url)
    // soften occlusion/shadows and ensure materials render nicely in first person
    gltf.scene.traverse((child: any) => {
      if (child.isMesh) {
        child.castShadow = false
        child.receiveShadow = false
        if (child.material) {
          child.material.depthTest = true
          child.material.depthWrite = true
        }
      }
    })
  } catch (e) {
    // fallback silently
  }

  useFrame(() => {
    if (!groupRef.current || !state) return
    const obj = state.object
    if (obj) {
      groupRef.current.position.copy(obj.position)
      groupRef.current.quaternion.copy(obj.quaternion)
      groupRef.current.visible = true
      // Apply a slight forward offset so the gun sits out of the camera frustum
      if (modelRef.current) {
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(groupRef.current.quaternion)
        modelRef.current.position.copy(forward.multiplyScalar(0.12))
      }
    }
    // Gamepad button (primary trigger index 0)
    const pressed = !!state?.inputSource?.gamepad?.buttons?.[0]?.pressed
    if (pressed && !lastPressed) {
      // Fire event on rising edge
      const origin = (modelRef.current?.getWorldPosition(new THREE.Vector3()) || groupRef.current.position.clone())
      const direction = new THREE.Vector3(0, 0, -1).applyQuaternion(groupRef.current.quaternion).normalize()
      window.dispatchEvent(new CustomEvent('gunfire', { detail: { origin, direction, handedness } }))
    }
    setLastPressed(pressed)
  })

  return (
    <group ref={groupRef}>
      {gltf ? (
        <group ref={modelRef}>
          <primitive object={gltf.scene} scale={0.18} rotation={[0, Math.PI, 0]} />
        </group>
      ) : (
        <group ref={modelRef} scale={0.16} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.55, 0.28, 0.18]} />
            <meshStandardMaterial color={handedness === 'left' ? '#ff6b6b' : '#339af0'} metalness={0.15} roughness={0.6} />
          </mesh>
        </group>
      )}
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
