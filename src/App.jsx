import { Suspense, useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { PerformanceMonitor, useProgress } from '@react-three/drei'
import * as THREE from 'three'
import World from './World'
import Overlay from './ui/Overlay'
import { REEL, CODE, SCENE_H } from './night/tod'
import { CodeEditor } from './night/CodeEditor'
import { ReelOverlay } from './night/Reel'

const params = new URLSearchParams(window.location.search)
const RENDER = params.has('render') // render.py export: needs a readable drawing buffer

// ?q=low | medium | high forces a level. Without it, pick one from the device.
function autoQuality() {
  const mobile = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600
  const mem = navigator.deviceMemory || 8
  const cores = navigator.hardwareConcurrency || 8
  if (mobile || mem <= 2 || cores <= 2) return 'low'
  if (mem <= 4 || cores <= 4) return 'medium'
  return 'high'
}
const quality = params.get('q') || autoQuality()
const MAX_DPR = Math.min(window.devicePixelRatio || 1, quality === 'low' ? 1.25 : quality === 'medium' ? 1.5 : 1.75)

// the reel is composed for a 720 x 1280 portrait frame (see render.py)
const DESIGN_W = 720, DESIGN_H = 1280
function useViewport() {
  const [v, setV] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const f = () => setV({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', f); window.addEventListener('orientationchange', f)
    return () => { window.removeEventListener('resize', f); window.removeEventListener('orientationchange', f) }
  }, [])
  return v
}

/** keeps the horizontal view at least as wide as the layout it was designed for,
 *  so a tall phone screen widens the view instead of cropping the sides */
function FovFit({ base, refAspect, maxFov }) {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspect = size.width / size.height
    let fov = base
    if (aspect < refAspect) {
      const half = Math.atan(Math.tan((base * Math.PI) / 360) * (refAspect / aspect))
      fov = Math.min(maxFov, (half * 360) / Math.PI)
    }
    camera.fov = fov
    camera.updateProjectionMatrix()
  }, [camera, size, base, refAspect, maxFov])
  return null
}

/** removes the boot screen once every texture is in and the first frame is drawn */
function Loader() {
  const { progress, active } = useProgress()
  useEffect(() => {
    const bar = document.getElementById('boot-bar')
    if (bar) bar.style.transform = `scaleX(${Math.max(0.08, progress / 100)})`
  }, [progress])
  useEffect(() => {
    if (active || progress < 100) return
    const boot = document.getElementById('boot')
    if (!boot) return
    const id = setTimeout(() => { boot.classList.add('done'); setTimeout(() => boot.remove(), 900) }, 250)
    return () => clearTimeout(id)
  }, [active, progress])
  return null
}

export default function App() {
  // adaptive resolution: drop the pixel ratio when the frame rate sags, raise it when there is headroom
  const [dpr, setDpr] = useState(MAX_DPR)
  const { w, h } = useViewport()

  // ?reel&code: the whole 720x1280 layout (scene + code editor) is fitted to the screen and centred
  // ?reel: full screen, titles scaled down on screens narrower than the design
  let sceneBox, uiBox
  if (CODE) {
    const k = Math.min(w / DESIGN_W, h / DESIGN_H)
    const left = (w - DESIGN_W * k) / 2, top = (h - DESIGN_H * k) / 2
    sceneBox = { position: 'fixed', left, top, width: DESIGN_W * k, height: SCENE_H * k }
    uiBox = { position: 'fixed', left, top, width: DESIGN_W, height: DESIGN_H, transform: `scale(${k})`, transformOrigin: '0 0', pointerEvents: 'none' }
  } else {
    sceneBox = { position: 'fixed', inset: 0 }
    const k = Math.min(1, w / DESIGN_W)
    uiBox = { position: 'fixed', left: 0, top: 0, width: w / k, height: h / k, transform: `scale(${k})`, transformOrigin: '0 0', pointerEvents: 'none' }
  }

  return (
    <>
      <div style={sceneBox}>
        <Canvas
          frameloop={REEL ? 'never' : 'always'}
          shadows
          dpr={dpr}
          gl={{ preserveDrawingBuffer: RENDER, antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
          camera={{ fov: CODE ? 48 : 55, near: 0.05, far: 2000, position: [26, 46, 118] }}
        >
          {!CODE && <FovFit base={55} refAspect={REEL ? DESIGN_W / DESIGN_H : 0.75} maxFov={REEL ? 72 : 75} />}
          {!RENDER && (
            <PerformanceMonitor
              flipflops={4}
              onDecline={() => setDpr((d) => Math.max(0.75, +(d - 0.25).toFixed(2)))}
              onIncline={() => setDpr((d) => Math.min(MAX_DPR, +(d + 0.25).toFixed(2)))}
              onFallback={() => setDpr(0.75)}
            />
          )}
          <Suspense fallback={null}>
            <World quality={quality} />
          </Suspense>
        </Canvas>
      </div>
      <Loader />
      {CODE && <style>{'html,body,#root{background:#000 !important}'}</style>}
      {REEL ? (
        <div style={uiBox}>
          {CODE && <CodeEditor />}
          <ReelOverlay />
        </div>
      ) : <Overlay />}
    </>
  )
}
