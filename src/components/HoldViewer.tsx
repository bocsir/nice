import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const loader = new GLTFLoader()
loader.setMeshoptDecoder(MeshoptDecoder)

const modelCache = new Map<string, Promise<GLTF>>()

function loadModel(url: string) {
  let request = modelCache.get(url)
  if (!request) {
    request = loader.loadAsync(url).catch((error) => {
      modelCache.delete(url)
      throw error
    })
    modelCache.set(url, request)
  }
  return request
}

type Dimensions = {
  width: number
  height: number
  depth: number
}

type HoldViewerProps = {
  model: string
  className?: string
  showRotationControl?: boolean
  showMeasurements?: boolean
  showFullPageControl?: boolean
}

export function HoldViewer({
  model,
  className = '',
  showRotationControl = false,
  showMeasurements = false,
  showFullPageControl = false,
}: HoldViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [dimensions, setDimensions] = useState<Dimensions | null>(null)
  const [gridPercent, setGridPercent] = useState<number | null>(null)
  const [manualRotation, setManualRotation] = useState(false)
  const [fullPage, setFullPage] = useState(false)
  const manualRotationRef = useRef(manualRotation)

  useEffect(() => {
    manualRotationRef.current = manualRotation
  }, [manualRotation])

  useEffect(() => {
    if (!fullPage) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFullPage(false)
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [fullPage])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let cancelled = false
    setStatus('loading')
    setDimensions(null)
    setGridPercent(null)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000)
    camera.position.set(0, 0, 120)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    container.appendChild(renderer.domElement)

    const light = new THREE.DirectionalLight(0xffffff, 1)
    light.position.set(5, 5, 5)
    scene.add(light)
    scene.add(new THREE.AmbientLight(0xffffff, 0.65))

    const pivot = new THREE.Group()
    scene.add(pivot)

    let dragging = false
    let previousX = 0
    let previousY = 0

    const handlePointerDown = (event: PointerEvent) => {
      if (!manualRotationRef.current || event.button !== 0) return
      dragging = true
      previousX = event.clientX
      previousY = event.clientY
      renderer.domElement.setPointerCapture(event.pointerId)
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!dragging || !manualRotationRef.current) return
      const deltaX = event.clientX - previousX
      const deltaY = event.clientY - previousY
      previousX = event.clientX
      previousY = event.clientY
      pivot.rotation.y += deltaX * 0.01
      pivot.rotation.x += deltaY * 0.01
    }

    const handlePointerUp = (event: PointerEvent) => {
      if (!dragging) return
      dragging = false
      if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId)
      }
    }

    renderer.domElement.addEventListener('pointerdown', handlePointerDown)
    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerup', handlePointerUp)
    renderer.domElement.addEventListener('pointercancel', handlePointerUp)

    const resize = () => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(container)
    resize()

    const url = `${import.meta.env.BASE_URL}models/${model}`
    loadModel(url)
      .then((gltf) => {
        if (cancelled) return

        const object = gltf.scene.clone(true)
        object.scale.setScalar(0.5)
        object.updateMatrixWorld(true)

        const box = new THREE.Box3().setFromObject(object)
        const size = box.getSize(new THREE.Vector3())
        const maxDimension = Math.max(size.x, size.y, size.z)

        // GLB coordinates are millimetres; the viewer renders the model at half scale.
        const nativeSize = size.clone().multiplyScalar(2)

        object.position.sub(box.getCenter(new THREE.Vector3()))

        const fitDistance =
          (maxDimension / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * 1.5
        camera.position.set(0, 0, fitDistance)
        camera.near = fitDistance / 100
        camera.far = fitDistance * 100
        camera.updateProjectionMatrix()

        const visibleWorldHeight = 2 * fitDistance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
        const visibleNativeHeight = visibleWorldHeight * 2

        setDimensions({
          width: Math.round(nativeSize.x),
          height: Math.round(nativeSize.y),
          depth: Math.round(nativeSize.z),
        })
        setGridPercent((10 / visibleNativeHeight) * 100)

        pivot.add(object)
        setStatus('ready')
      })
      .catch((error) => {
        console.error(`Failed to load ${url}`, error)
        if (!cancelled) setStatus('error')
      })

    renderer.setAnimationLoop(() => {
      if (!manualRotationRef.current) {
        pivot.rotation.y += 0.01
        pivot.rotation.x += 0.01
      }
      renderer.render(scene, camera)
    })

    return () => {
      cancelled = true
      observer.disconnect()
      renderer.setAnimationLoop(null)
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown)
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('pointerup', handlePointerUp)
      renderer.domElement.removeEventListener('pointercancel', handlePointerUp)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [model])

  return (
    <div
      className={`grid place-items-center overflow-hidden [container-type:size] ${
        fullPage ? 'fixed inset-0 z-50 bg-canvas' : 'relative border border-line/40 bg-neutral-900/20'
      } ${
        showRotationControl && manualRotation ? 'touch-none cursor-grab active:cursor-grabbing' : ''
      } ${className}`}
      style={fullPage ? { aspectRatio: 'auto' } : undefined}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)]"
        style={{
          backgroundSize: gridPercent ? `${gridPercent}cqh ${gridPercent}cqh` : '40px 40px',
        }}
      />
      <div ref={containerRef} className="absolute inset-0" />
      {showFullPageControl && (
        <button
          type="button"
          onClick={() => setFullPage((current) => !current)}
          aria-pressed={fullPage}
          aria-label={fullPage ? 'Exit full page' : 'View full page'}
          className={`absolute top-3 left-3 z-10 border px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] whitespace-nowrap uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
            fullPage
              ? 'border-white bg-white text-neutral-950'
              : 'border-line/60 bg-canvas/80 text-neutral-300 hover:text-white'
          }`}
        >
          {fullPage ? 'exit full page' : 'full page'}
        </button>
      )}
      {showRotationControl && (
        <button
          type="button"
          onClick={() => setManualRotation((current) => !current)}
          aria-pressed={manualRotation}
          aria-label="Toggle manual rotation"
          className={`absolute top-3 right-3 z-10 border px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] whitespace-nowrap uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
            manualRotation
              ? 'border-white bg-white text-neutral-950'
              : 'border-line/60 bg-canvas/80 text-neutral-300 hover:text-white'
          }`}
        >
          {manualRotation ? 'drag to rotate' : 'manual rotate'}
        </button>
      )}
      {showMeasurements && dimensions && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-col gap-1 font-mono text-[10px] tracking-[0.18em] whitespace-nowrap text-neutral-500 uppercase">
          <span>
            ~{dimensions.width} × {dimensions.height} × {dimensions.depth} mm
          </span>
          <span>each cell = 10 mm</span>
        </div>
      )}
      {status !== 'ready' && (
        <p className="relative font-mono text-[10px] tracking-[0.3em] uppercase text-neutral-500">
          {status === 'error' ? 'model unavailable' : 'loading'}
        </p>
      )}
    </div>
  )
}
