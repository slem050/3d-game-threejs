import { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Grid } from '@react-three/drei'
import * as THREE from 'three'
import type { Dispatch, SetStateAction } from 'react'

const TARGET_COUNT = 5
const PLAY_AREA = { x: 4, y: 2.5, z: 4 }

interface Target {
  id: string
  position: THREE.Vector3
  velocity: THREE.Vector3
  color: string
}

interface SceneProps {
  playerName: string
  gameActive: boolean
  timeLeft: number
  setTimeLeft: Dispatch<SetStateAction<number>>
  onGameEnd: (score: number) => void
  startGame: () => void
  finalScore: number | null
}

export default function Scene({ playerName, gameActive, timeLeft, setTimeLeft, onGameEnd, startGame, finalScore }: SceneProps) {
  // Static environment props (non-moving floor objects)
  // Placeholder for future static props grouping (removed unused var warnings)
  // const props = useRef<THREE.Object3D[]>([])
  const [score, setScore] = useState(0)
  const [targets, setTargets] = useState<Target[]>(() => spawnTargets())
  const timerRef = useRef<number | null>(null)
  const endedRef = useRef(false)

  // reset handled in useEffect when gameActive changes

  // Manage countdown timer
  useEffect(() => {
    if (gameActive) {
      endedRef.current = false
      if (timerRef.current) window.clearInterval(timerRef.current)
      timerRef.current = window.setInterval(() => {
        // Use functional updater to avoid stale closures
        setTimeLeft((t: number) => Math.max(0, t - 1))
      }, 1000)
    } else {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [gameActive, setTimeLeft])

  // Reset scene state when a new game starts
  useEffect(() => {
    if (gameActive) {
      setScore(0)
      setTargets(spawnTargets())
    }
  }, [gameActive])

  // End round when timeLeft hits 0
  useEffect(() => {
    if (gameActive && timeLeft === 0 && !endedRef.current) {
      endedRef.current = true
      onGameEnd(score)
    }
  }, [timeLeft, gameActive, score, onGameEnd])

  const frameCounter = useRef(0)
  useFrame(({ camera }, delta) => {

    frameCounter.current++
    // Move targets with simple physics and bounce within play area
    if (gameActive && targets.length) {
      setTargets(prev => {
        return prev.map(t => {
          const p = t.position.clone()
          const v = t.velocity.clone()
          p.addScaledVector(v, Math.min(delta, 0.033))
          // Bounce on X bounds
          if (p.x > PLAY_AREA.x / 2 || p.x < -PLAY_AREA.x / 2) {
            v.x *= -1
            p.x = THREE.MathUtils.clamp(p.x, -PLAY_AREA.x / 2, PLAY_AREA.x / 2)
          }
          // Bounce on Z bounds (centered around -1 offset)
          const zMin = -1 - PLAY_AREA.z / 2
          const zMax = -1 + PLAY_AREA.z / 2
          if (p.z > zMax || p.z < zMin) {
            v.z *= -1
            p.z = THREE.MathUtils.clamp(p.z, zMin, zMax)
          }
          // Gentle vertical bobbing
          const yBase = 1.2
          const yRange = PLAY_AREA.y
          p.y = yBase + (Math.sin((p.x + p.z) * 0.8 + performance.now() * 0.001) * 0.5 + 0.5) * yRange
          return { ...t, position: p, velocity: v }
        })
      })
    }

    if (gameActive && camera && targets.length && frameCounter.current % 5 === 0) {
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

    if (gameActive && targets.length === 0) {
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

      {/* Awesome Ground: soft gradient + grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#1b1f24" />
      </mesh>
      <Grid args={[40, 40]} cellSize={0.5} cellThickness={0.6} sectionSize={5} sectionThickness={1.3} fadeDistance={30} fadeStrength={1} infiniteGrid position={[0,0.001,0]} />

      {/* Simple opaque room walls */}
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

      {/* Targets (click or proximity to collect) */}
      {targets.map(t => (
        <mesh
          key={t.id}
          position={t.position.toArray()}
          castShadow
          onPointerDown={(e) => {
            e.stopPropagation()
            if (!gameActive) return
            setTargets(prev => prev.filter(p => p.id !== t.id))
            setScore(s => s + 1)
          }}
        >
          <sphereGeometry args={[0.25, 24, 24]} />
          <meshStandardMaterial color={t.color} emissive={t.color} emissiveIntensity={0.5} />
        </mesh>
      ))}

      {/* HUD Text in world space */}
      <Text position={[0, 2.6, -1]} fontSize={0.28} color="white" anchorX="center" anchorY="middle">
        {playerName} — Score: {score} | Time: {timeLeft}s
      </Text>
      <Text position={[0, 2.2, -1]} fontSize={0.14} color="#ccc" anchorX="center" anchorY="middle">
        {gameActive ? 'Collect moving orbs (close or shoot)' : 'Aim at the button to start'}
      </Text>
      {!gameActive && (
        <group position={[0,1.4,-1]}>
          <mesh onPointerDown={() => startGame()}>
            <planeGeometry args={[0.8,0.3]} />
            <meshStandardMaterial color={finalScore!==null ? '#4caf50' : '#f39c12'} emissive={finalScore!==null ? '#2e7d32':'#aa6b00'} emissiveIntensity={0.6} />
          </mesh>
          <Text position={[0,0,0.02]} fontSize={0.14} color="white" anchorX="center" anchorY="middle">
            {finalScore!==null ? 'Restart Round' : 'Start 60s Round'}
          </Text>
          {finalScore!==null && (
            <Text position={[0,-0.28,0]} fontSize={0.12} color="#88c" anchorX="center" anchorY="middle">
              Last: {playerName} {score} pts
            </Text>
          )}
        </group>
      )}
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
        1.2 + Math.random() * PLAY_AREA.y,
        -1 + (Math.random() - 0.5) * PLAY_AREA.z
      ),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.6,
        0,
        (Math.random() - 0.5) * 0.6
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

// Removed unused finalMessage helper (replaced by inline group UI)
