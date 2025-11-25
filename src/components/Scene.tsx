import { useRef, useState, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import { useXR } from '@react-three/xr'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

const TARGET_COUNT = 5
const PLAY_AREA = { x: 4, y: 2, z: 4 }

interface Target {
  id: string
  position: THREE.Vector3
  color: string
}

export default function Scene() {
  // Static environment props (non-moving floor objects)
  const props = useRef<THREE.Object3D[]>([])
  const [score, setScore] = useState(0)
  const [targets, setTargets] = useState<Target[]>(() => spawnTargets())

  const resetGame = useCallback(() => {
    setScore(0)
    setTargets(spawnTargets())
  }, [])

  const frameCounter = useRef(0)
  useFrame(({ camera }) => {

    frameCounter.current++
    if (camera && targets.length && frameCounter.current % 5 === 0) {
      const playerPos = camera.position.clone()
      const removed: string[] = []
      setTargets(prev => {
        return prev.filter(t => {
          const d = playerPos.distanceTo(t.position)
          if (d < 0.6) {
            removed.push(t.id)
            return false
          }
          return true
        })
      })
      if (removed.length) {
        setScore(s => s + removed.length)

      }
    }

    if (targets.length === 0) {
      setTargets(spawnTargets())
    }
  })

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={1.2} castShadow />

      {/* Static floor props */}
      <group>
        <mesh position={[-2, 0.4, -2]} castShadow>
          <boxGeometry args={[0.8, 0.8, 0.8]} />
          <meshStandardMaterial color="#444" />
        </mesh>
        <mesh position={[1.5, 0.6, -2.5]} castShadow>
          <cylinderGeometry args={[0.4, 0.4, 1.2, 24]} />
          <meshStandardMaterial color="#555" />
        </mesh>
        <mesh position={[-1, 0.3, 1]} castShadow>
          <boxGeometry args={[0.6, 0.6, 0.6]} />
          <meshStandardMaterial color="#393939" />
        </mesh>
        <mesh position={[2, 0.5, 0.5]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 1, 20]} />
          <meshStandardMaterial color="#4a4a4a" />
        </mesh>
      </group>

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#222" />
      </mesh>

      {/* Targets (click or proximity to collect) */}
      {targets.map(t => (
        <mesh
          key={t.id}
          position={t.position.toArray()}
          castShadow
          onPointerDown={(e) => {
            e.stopPropagation()
            setTargets(prev => prev.filter(p => p.id !== t.id))
            setScore(s => s + 1)
          }}
        >
          <sphereGeometry args={[0.25, 24, 24]} />
          <meshStandardMaterial color={t.color} emissive={t.color} emissiveIntensity={0.5} />
        </mesh>
      ))}

      {/* HUD Text in world space */}
      <Text position={[0, 2.3, -1]} fontSize={0.25} color="white" anchorX="center" anchorY="middle">
        Score: {score} Orbs Left: {targets.length}
      </Text>
      <Text position={[0, 1.8, -1]} fontSize={0.12} color="#ccc" anchorX="center" anchorY="middle">
        Move near OR click orbs to collect
      </Text>
      <Text position={[0, 1.5, -1]} fontSize={0.1} color="#888" anchorX="center" anchorY="middle" onClick={resetGame}>
        (Click/Point here to Reset)
      </Text>
    </>
  )
}

function spawnTargets(): Target[] {
  const arr: Target[] = []
  for (let i = 0; i < TARGET_COUNT; i++) {
    arr.push({
      id: `t-${i}-${Math.random().toString(36).slice(2)}`,
      position: new THREE.Vector3(
        (Math.random() - 0.5) * PLAY_AREA.x,
        0.6 + Math.random() * PLAY_AREA.y,
        -1 + (Math.random() - 0.5) * PLAY_AREA.z
      ),
      color: randomColor()
    })
  }
  return arr
}

function randomColor(): string {
  const palette = ['#ff6b6b', '#ffd93b', '#51cf66', '#339af0', '#845ef7']
  return palette[Math.floor(Math.random() * palette.length)]
}
