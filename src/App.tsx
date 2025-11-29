import './App.css'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { XR, createXRStore } from '@react-three/xr'
import Scene from './components/Scene'
import GunControllers from './components/GunControllers'
import { useState, useEffect } from 'react'

const store = createXRStore()

function App() {
  const [vrStatus, setVrStatus] = useState<string>('Ready')
  const [playerName, setPlayerName] = useState<string>('Player')
  const [gameActive, setGameActive] = useState<boolean>(false)
  const [timeLeft, setTimeLeft] = useState<number>(60)
  const [finalScore, setFinalScore] = useState<number | null>(null)

  useEffect(() => {
    // Monitor XR session state
    const checkSession = setInterval(() => {
      const session = (store as any).session
      if (session) {
        setVrStatus('VR Active')
      } else {
        setVrStatus('Ready')
      }
    }, 500)
    return () => clearInterval(checkSession)
  }, [])

  const handleEnterVR = async () => {
    try {
      setVrStatus('Entering VR...')
      await store.enterVR()
    } catch (err) {
      console.error('VR Entry Error:', err)
      setVrStatus('Error: ' + (err as Error).message)
    }
  }

  const startGame = () => {
    setFinalScore(null)
    setTimeLeft(60)
    setGameActive(true)
  }

  const endGame = (score: number) => {
    setGameActive(false)
    setFinalScore(score)
  }

  return (
    <>
      <button 
        onClick={handleEnterVR}
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '12px 24px',
          fontSize: '16px',
          zIndex: 1000,
          backgroundColor: vrStatus === 'VR Active' ? '#4CAF50' : '#2196F3',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        {vrStatus}
      </button>
      {/* Simple HUD controls */}
      <div style={{position:'fixed', top: 12, left: 12, zIndex: 1000, display:'flex', gap: 8, alignItems:'center', background:'rgba(0,0,0,0.4)', padding:'8px 12px', borderRadius:8, color:'#fff', pointerEvents: vrStatus==='VR Active' ? 'none' : 'auto', opacity: vrStatus==='VR Active' ? 0.25 : 1}}>
        <label style={{display:'flex', alignItems:'center', gap:6}}>
          Name:
          <input
            value={playerName}
            onChange={(e)=>setPlayerName(e.target.value)}
            style={{padding:'6px 8px', borderRadius:6, border:'1px solid #555', background:'#111', color:'#fff'}}
          />
        </label>
        {vrStatus !== 'VR Active' && (
          <button onClick={startGame} disabled={gameActive} style={{padding:'6px 10px', borderRadius:6, border:'none', background: gameActive ? '#666' : '#f39c12', color:'#000', cursor: gameActive ? 'not-allowed' : 'pointer'}}>
            {gameActive ? 'Running…' : 'Start 60s Round'}
          </button>
        )}
        <span style={{marginLeft:8}}>Time: {timeLeft}s</span>
        {finalScore !== null && (
          <span style={{marginLeft:12}}>Last Score ({playerName}): {finalScore}</span>
        )}
      </div>

      <Canvas shadows>
        <XR store={store}>
          <GunControllers />
          <Scene
            playerName={playerName}
            gameActive={gameActive}
            timeLeft={timeLeft}
            setTimeLeft={setTimeLeft}
            onGameEnd={endGame}
            startGame={startGame}
            finalScore={finalScore}
          />
        </XR>
        <OrbitControls />
      </Canvas>
    </>
  )
}

export default App
