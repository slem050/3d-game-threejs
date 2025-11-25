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
      <Canvas shadows>
        <XR store={store}>
          <GunControllers />
          <Scene />
        </XR>
        <OrbitControls />
      </Canvas>
    </>
  )
}

export default App
