import { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Grid } from '@react-three/drei'
import * as THREE from 'three'
import type { Dispatch, SetStateAction } from 'react'
import Room from './Room'
import Witch from './Witch'

const TARGET_COUNT = 8
const PLAY_AREA = { x: 4, y: 2.5, z: 4 }
const MOVING_TARGETS = false
type FaceMode = 'player' | 'center'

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
  const targetRefs = useRef<Record<string, THREE.Group>>({})
  const popTimers = useRef<Record<string, number>>({})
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
      popTimers.current = {}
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
  const [faceMode, setFaceMode] = useState<FaceMode>('player')
  useFrame(({ camera }, delta) => {
    // Countdown pop timers and apply pop-up scaling
    Object.entries(targetRefs.current).forEach(([id, grp]) => {
      if (!grp) return
      const t = popTimers.current[id] ?? 0
      if (t > 0) {
        const newT = Math.max(0, t - delta)
        popTimers.current[id] = newT
        const k = 1 - newT / 0.4 // 0 -> 1 over 0.4s
        const s = THREE.MathUtils.smoothstep(k, 0, 1)
        grp.scale.setScalar(Math.max(0.25, s))
      } else {
        grp.scale.setScalar(1)
      }
    })

    frameCounter.current++
    // Move targets with simple physics and bounce within play area (optional)
    if (gameActive && targets.length && MOVING_TARGETS) {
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
          // Vertical behavior: bob when moving, otherwise stay near floor
          if (MOVING_TARGETS) {
            const yBase = 1.0
            const yRange = PLAY_AREA.y
            p.y = yBase + (Math.sin((p.x + p.z) * 0.8 + performance.now() * 0.001) * 0.5 + 0.5) * yRange
          } else {
            p.y = 0.01
          }
          return { ...t, position: p, velocity: v }
        })
      })
    }

    // Make witches face towards player or center
    if (camera && targets.length) {
      const camPos = camera.position
      Object.values(targetRefs.current).forEach((grp) => {
        if (!grp) return
        const tp = grp.position
        let targetX: number
        let targetZ: number
        if (faceMode === 'player') {
          targetX = camPos.x
          targetZ = camPos.z
        } else {
          // Center of play area along z at -1
          targetX = 0
          targetZ = -1
        }
        const dx = targetX - tp.x
        const dz = targetZ - tp.z
        const yaw = Math.atan2(dx, dz)
        grp.rotation.y = yaw
      })
    }

    if (gameActive && camera && targets.length && frameCounter.current % 5 === 0) {
      const playerPos = camera.position.clone()
      const removed: string[] = []
      setTargets(prev => {
        return prev.map(t => {
          const d = playerPos.distanceTo(t.position)
          if (d < 0.6) {
            // Teleport instead of removing and trigger pop-up
            popTimers.current[t.id] = 0.4
            return { ...t, position: randomPosition() }
          }
          return t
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

  // Toggle facing mode with F
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'f' || e.key === 'F') {
        setFaceMode(m => (m === 'player' ? 'center' : 'player'))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Handle gunfire raycast hits
  useEffect(() => {
    const raycaster = new THREE.Raycaster()
    const onGunfire = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (!detail || !gameActive) return
      const { origin, direction } = detail as { origin: THREE.Vector3; direction: THREE.Vector3 }
      raycaster.set(origin, direction)
      const groups = Object.values(targetRefs.current)
      const intersects = raycaster.intersectObjects(groups, true)
      if (intersects.length) {
        // Find owning target id
        const hitObject = intersects[0].object
        const owningGroup = groups.find(g => g === hitObject || g.children.includes(hitObject) || hitObject.parent === g)
        if (!owningGroup) return
        const entry = Object.entries(targetRefs.current).find(([, grp]) => grp === owningGroup)
        if (!entry) return
        const targetId = entry[0]
        setTargets(prev => prev.map(t => (t.id === targetId ? ({ ...t, position: randomPosition(), }) : t)))
        popTimers.current[targetId] = 0.4
        setScore(s => s + 1)
      }
    }
    window.addEventListener('gunfire', onGunfire as EventListener)
    return () => window.removeEventListener('gunfire', onGunfire as EventListener)
  }, [gameActive])

  const [debugLights, setDebugLights] = useState(true)
  const [showHelpers, setShowHelpers] = useState(false)
  const [roomVisible, setRoomVisible] = useState(true)

  // Key debug toggles: L lights, R room, H helpers
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'l' || e.key === 'L') setDebugLights(d => !d)
      if (e.key === 'r' || e.key === 'R') setRoomVisible(v => !v)
      if (e.key === 'h' || e.key === 'H') setShowHelpers(h => !h)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <ambientLight intensity={debugLights ? 0.55 : 0.25} />
      {debugLights && (
        <>
          <hemisphereLight intensity={1.1} groundColor="#222" color="#ffffff" />
          <directionalLight position={[5, 10, 5]} intensity={1.4} castShadow />
          <directionalLight position={[-5, 8, -5]} intensity={0.9} castShadow />
        </>
      )}
      {!debugLights && (
        <directionalLight position={[5, 10, 5]} intensity={1.2} castShadow />
      )}

      {/* Removed random black props for a cleaner room */}

      {/* Awesome Ground: soft gradient + grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#1b1f24" />
      </mesh>
      <Grid args={[40, 40]} cellSize={0.5} cellThickness={0.6} sectionSize={5} sectionThickness={1.3} fadeDistance={30} fadeStrength={1} infiniteGrid position={[0,0.001,0]} />

      {/* GLTF Room - replace simple walls with imported model (toggle with R) */}
      <group visible={roomVisible}>
        <Room />
      </group>

      {/* Targets replaced with Witch models */}
      {targets.map((t, i) => (
        <group
          key={t.id}
          ref={el => { if (el) targetRefs.current[t.id] = el }}
          position={t.position.toArray()}
          onPointerDown={(e) => {
            e.stopPropagation()
            if (!gameActive) return
            setTargets(prev => prev.map(p => (p.id === t.id ? { ...p, position: randomPosition() } : p)))
            setScore(s => s + 1)
          }}
        >
          <Witch
            position={[0,0,0]}
            rotation={[0, Math.PI, 0]}
            scale={i % 2 === 0 ? 0.85 : 1.2}
            elevate={0.3}
            variant={i % 2 === 0 ? 'witch' : 'witch2'}
          />
        </group>
      ))}

      {showHelpers && (
        <>
          <primitive object={new THREE.AxesHelper(2)} />
        </>
      )}

      {/* HUD on left wall, flush and straight with the wall */}
      <group position={[-PLAY_AREA.x/2 - 0.9, 2.2, 1]} rotation={[0, Math.PI/2, 0]}>
        <Text fontSize={0.12} color="#00ff8cff" anchorX="left" anchorY="middle" maxWidth={1.8}>
          {playerName} — Score: {score} | Time: {timeLeft}s
        </Text>
        <Text position={[0, -0.25, 0]} fontSize={0.09} color="#b9b7b5" anchorX="left" anchorY="middle" maxWidth={1.8}>
          {gameActive ? `Collect witches (L/R/H debug, F face: ${faceMode})` : 'Aim or click the button to start'}
        </Text>
      </group>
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
      position: randomPosition(),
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

function randomPosition(): THREE.Vector3 {
  return new THREE.Vector3(
    (Math.random() - 0.5) * PLAY_AREA.x,
    0.01,
    -1 + (Math.random() - 0.5) * PLAY_AREA.z
  )
}

// Removed unused finalMessage helper (replaced by inline group UI)
