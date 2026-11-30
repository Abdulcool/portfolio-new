import { Canvas, useFrame } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { advanceFlock, createFlock, pidResponse, waveAt } from './physics'
import type { Project } from './content'

let webgl: boolean | undefined
function supportsWebGL() {
  if (webgl === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2')
    webgl = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return webgl
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export function Scene({ children, fallback, kind = 'default', staticOnSmall = false }: {
  children: ReactNode; fallback: ReactNode; kind?: 'hero' | 'lab' | 'default'; staticOnSmall?: boolean
}) {
  const host = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(kind === 'hero')
  const [lowPower, setLowPower] = useState(false)
  useEffect(() => {
    const element = host.current
    if (!element) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const size = window.matchMedia('(max-width: 640px)')
    const update = () => setLowPower(motion.matches || (staticOnSmall && size.matches))
    update()
    motion.addEventListener('change', update)
    size.addEventListener('change', update)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(element)
    return () => { observer.disconnect(); motion.removeEventListener('change', update); size.removeEventListener('change', update) }
  }, [staticOnSmall])
  const active = !lowPower && supportsWebGL()
  const cameras: Record<typeof kind, [number, number, number]> = { hero: [0, 0, 10], default: [3.8, 2.4, 5.2], lab: [6.3, 5.5, 7.6] }
  return <div className="scene" ref={host}>
    {active && (kind !== 'default' || visible) ? <SceneBoundary fallback={fallback}>
      <Canvas camera={{ position: cameras[kind], fov: kind === 'hero' ? 39 : 42 }}
        dpr={[1, kind === 'hero' ? 1.4 : 1.2]} frameloop={visible ? 'always' : 'never'} fallback={fallback}
        gl={{ alpha: true, antialias: kind !== 'hero' }}>
        {children}
      </Canvas>
    </SceneBoundary> : fallback}
  </div>
}

function ringPoints(radius: number, start = 0, length = Math.PI * 2, count = 128): [number, number, number][] {
  return Array.from({ length: count + 1 }, (_, i) => [Math.cos(start + length * i / count) * radius, Math.sin(start + length * i / count) * radius, 0])
}

export function HeroModel() {
  const group = useRef<THREE.Group>(null)
  const core = useRef<THREE.Group>(null)
  const colors = useMemo(() => {
    const positions: number[] = [], shades: number[] = []
    for (let i = 0; i < 3100; i++) {
      const t = i * 2.399963
      const y = 1 - 2 * i / 3100
      const radius = 1.31 + Math.sin(i * 67.87) * 0.048
      const w = Math.sqrt(1 - y * y)
      positions.push(radius * w * Math.cos(t), radius * y, radius * w * Math.sin(t))
      const c = new THREE.Color().setHSL(0.71 + 0.08 * (y + 1) / 2, 0.93, (i % 13 === 0 ? 0.88 : 0.58) + 0.12 * Math.sin(t))
      shades.push(c.r, c.g, c.b)
    }
    return { positions: new Float32Array(positions), shades: new Float32Array(shades) }
  }, [])
  const stars = useMemo(() => new Float32Array(Array.from({ length: 1400 }, (_, i) => {
    const a = i * 2.399963, r = 1.48 + Math.pow((i * 119 % 1400) / 1400, 1.7) * 1.65
    return [Math.cos(a) * r, Math.sin(a) * r, Math.sin(i * 0.31) * 0.95]
  }).flat()), [])
  const ticks = useMemo(() => new Float32Array(Array.from({ length: 120 }, (_, i) => {
    const a = i * Math.PI / 60, length = i % 5 === 0 ? 0.09 : 0.033
    return [Math.cos(a) * 2.64, Math.sin(a) * 2.64, 0, Math.cos(a) * (2.64 + length), Math.sin(a) * (2.64 + length), 0]
  }).flat()), [])
  useFrame(({ pointer, clock }) => {
    if (group.current) {
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, pointer.y * 0.21, 0.04)
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, pointer.x * 0.27, 0.04)
    }
    if (core.current) core.current.rotation.y = clock.elapsedTime * 0.11
  })
  return <>
    <group ref={group}>
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[stars, 3]}/></bufferGeometry>
        <pointsMaterial color="#9371d7" size={0.013} transparent opacity={0.58} depthWrite={false}/>
      </points>
      <group ref={core} rotation={[0.2, 0, -0.3]}>
        <mesh scale={1.287}><sphereGeometry args={[1, 44, 36]}/><meshBasicMaterial color="#171126"/></mesh>
        <mesh scale={1.3}><sphereGeometry args={[1, 30, 22]}/><meshBasicMaterial color="#7951c9" wireframe transparent opacity={0.25}/></mesh>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[colors.positions, 3]}/>
            <bufferAttribute attach="attributes-color" args={[colors.shades, 3]}/>
          </bufferGeometry>
          <pointsMaterial vertexColors size={0.024} transparent opacity={0.88} toneMapped={false}/>
        </points>
        <mesh scale={1.34}><icosahedronGeometry args={[1, 2]}/><meshBasicMaterial color="#b78aff" wireframe transparent opacity={0.16}/></mesh>
      </group>
      <group rotation={[1.07, -0.35, -0.48]}>
        {[1.67, 1.78, 1.93, 2.12, 2.23, 2.37, 2.73].map((r, i) => <Line key={r} points={ringPoints(r)} color={i === 2 ? '#d6adff' : '#9a71de'} lineWidth={i === 2 ? 1.4 : 0.7} transparent opacity={i === 2 ? 0.88 : 0.35}/>)}
        <Line points={ringPoints(2.45, 0.1, 2.1)} color="#c49aff" lineWidth={1.4}/>
        <Line points={ringPoints(2.47, 3.15, 1.35)} color="#d7acff" lineWidth={2}/>
        <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[ticks, 3]}/></bufferGeometry><lineBasicMaterial color="#8f6ab9" transparent opacity={0.63}/></lineSegments>
        {[{ a: 0.42, r: 2.24, c: '#ffc995' }, { a: 2.74, r: 1.92, c: '#e8c3ff' }, { a: 4.06, r: 2.73, c: '#d9a5ff' }, { a: 5.17, r: 1.77, c: '#e7a9ff' }].map(({ a, r, c }) => <mesh key={a} position={[Math.cos(a) * r, Math.sin(a) * r, 0]}><sphereGeometry args={[0.034, 12, 8]}/><meshBasicMaterial color={c} toneMapped={false}/></mesh>)}
      </group>
      <group rotation={[0.16, 0.38, 0]}>
        <Line points={ringPoints(2.92, 0.19, 4.62)} color="#795ca6" lineWidth={0.65} transparent opacity={0.53}/>
        <Line points={ringPoints(3.05, 2.2, 1.05)} color="#a486ca" lineWidth={0.6} transparent opacity={0.55}/>
      </group>
    </group>
    <EffectComposer multisampling={0}><Bloom intensity={1.1} luminanceThreshold={0.19} mipmapBlur/></EffectComposer>
  </>
}

function Circuit({ color }: { color: string }) {
  return <>
    <mesh><boxGeometry args={[3.1, 0.18, 2.2]}/><meshStandardMaterial color="#292137" metalness={0.65} roughness={0.6}/></mesh>
    <mesh position={[0, 0.125, 0]}><boxGeometry args={[3.12, 0.025, 2.22]}/><meshBasicMaterial color={color} wireframe transparent opacity={0.55}/></mesh>
    {Array.from({ length: 10 }, (_, i) => {
      const z = (i - 4.5) * 0.18
      return <Line key={i} points={[[-1.44, 0.16, z], [-0.87, 0.16, z], [-0.35, 0.16, z * 0.57], [0.35, 0.16, z * 0.57], [0.87, 0.16, z], [1.44, 0.16, z]]} color={color} lineWidth={1} transparent opacity={0.6}/>
    })}
  </>
}

export function ProjectModel({ id, color }: Pick<Project, 'id' | 'color'>) {
  const model = useRef<THREE.Group>(null)
  useFrame(({ pointer, clock }) => {
    if (model.current) model.current.rotation.y = Math.sin(clock.elapsedTime * 0.36) * 0.38 + pointer.x * 0.32 - 0.17
  })
  return <>
    <ambientLight intensity={0.9}/><directionalLight position={[2, 5, 3]} intensity={2.3} color={color}/>
    <group ref={model}>
      {id === 'drive' ? <>
        <mesh><boxGeometry args={[2.5, 0.43, 1.75]}/><meshStandardMaterial color="#55417e" metalness={0.7} roughness={0.35}/></mesh>
        <mesh position={[0, 0.3, 0]}><boxGeometry args={[1.24, 0.22, 1.01]}/><meshStandardMaterial color={color} metalness={0.45} emissive="#38225e"/></mesh>
        <mesh><boxGeometry args={[2.52, 0.45, 1.77]}/><meshBasicMaterial color={color} wireframe transparent opacity={0.42}/></mesh>
        {[-0.91, 0.91].flatMap(x => [-1.04, 1.04].map(z => <group key={x + ':' + z} position={[x, -0.08, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh><cylinderGeometry args={[0.47, 0.47, 0.4, 14]}/><meshStandardMaterial color="#211832" metalness={0.5}/></mesh>
          <mesh><cylinderGeometry args={[0.4, 0.4, 0.42, 12]}/><meshBasicMaterial color={color} wireframe transparent opacity={0.73}/></mesh>
        </group>))}
      </> : <>
        <Circuit color={color}/>
        {id === 'vision' ? <group position={[0, 0.69, 0]} rotation={[0.18, 0, 0]}>
          <mesh><boxGeometry args={[1.6, 0.94, 0.22]}/><meshStandardMaterial color="#254343" metalness={0.65}/></mesh>
          <mesh><boxGeometry args={[1.63, 0.96, 0.23]}/><meshBasicMaterial color={color} wireframe transparent opacity={0.55}/></mesh>
          {[0.35, 0.26, 0.16].map((r, i) => <mesh key={r} position={[0, 0, 0.16 + i * 0.09]}><torusGeometry args={[r, 0.027, 9, 32]}/><meshBasicMaterial color={color}/></mesh>)}
        </group> : id === 'irrigation' ? <>
          {[-0.75, 0, 0.75].map((x) => <group key={x} position={[x, 0.46, 0]}>
            <mesh><cylinderGeometry args={[0.19, 0.15, 0.64, 8]}/><meshStandardMaterial color={color} metalness={0.67}/></mesh>
            <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.26, 0.015, 8, 28]}/><meshBasicMaterial color={color}/></mesh>
          </group>)}
        </> : <group position={[0, 0.62, 0]}>
          {[-0.58, -0.28, 0.02, 0.32, 0.62].map((x, i) => <Line key={x} points={[[0, -0.15, 0], [x * 0.66, 0.24, 0], [x, 0.55 + Math.sin(i) * 0.27, 0.08]]} color={color} lineWidth={3}/>)}
          <mesh><icosahedronGeometry args={[0.16, 1]}/><meshBasicMaterial color={color} wireframe/></mesh>
        </group>}
      </>}
    </group>
  </>
}

export function OrbitSkills() {
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (group.current) group.current.rotation.y = clock.elapsedTime * 0.24 })
  return <group ref={group} rotation={[0.2, 0, -0.28]}>
    <mesh><icosahedronGeometry args={[1.22, 2]}/><meshBasicMaterial color="#b996ff" wireframe transparent opacity={0.48}/></mesh>
    {[0, 1, 2].map((a) => <group key={a} rotation={[a * 0.92, 0.2 * a, 0.4 * a]}>
      <Line points={ringPoints(1.65 + a * 0.13)} color="#ae87e9" lineWidth={1} transparent opacity={0.55}/>
      {ringPoints(1.65 + a * 0.13, a, Math.PI * 2, 5).slice(0, 5).map((position, i) => <mesh key={i} position={position}><octahedronGeometry args={[0.1, 0]}/><meshBasicMaterial color={i % 3 === 0 ? '#f1ba89' : '#d2b5ff'}/></mesh>)}
    </group>)}
  </group>
}

export type Simulation = 'pid' | 'wave' | 'flock'

export function LabModel({ mode, values, playing, reduced }: { mode: Simulation; values: [number, number]; playing: boolean; reduced: boolean }) {
  return <>
    <ambientLight intensity={1.1}/><pointLight position={[0, 3, 4]} intensity={32} color="#c291ff"/>
    <gridHelper args={[10, 24, '#583b76', '#29203b']} position={[0, -0.54, 0]}/>
    {mode === 'pid' ? <Pid values={values} playing={playing}/> : mode === 'wave' ? <Wave values={values} playing={playing} reduced={reduced}/> : <Flock values={values} playing={playing} reduced={reduced}/>}
    <OrbitControls enableZoom={false} enablePan={false} enableDamping minPolarAngle={0.25} maxPolarAngle={Math.PI / 2}/>
  </>
}

function Pid({ values, playing }: { values: [number, number]; playing: boolean }) {
  const trace = useMemo(() => pidResponse(...values), [values])
  const marker = useRef<THREE.Mesh>(null)
  const elapsed = useRef(0)
  const points = trace.map((y, i): [number, number, number] => [(i / 180 - 0.5) * 6.8, y * 1.65 - 0.5, 0])
  useFrame((_, dt) => {
    if (playing) elapsed.current += dt
    if (marker.current) marker.current.position.set(...points[Math.floor(elapsed.current * 35) % points.length])
  })
  return <group rotation={[0, 0.19, 0]}>
    <Line points={[[-3.4, 1.15, 0], [3.4, 1.15, 0]]} color="#ebad78" dashed dashSize={0.12} gapSize={0.1}/>
    <Line points={points} color="#d1a7ff" lineWidth={3.3}/>
    <mesh ref={marker}><sphereGeometry args={[0.11, 16, 12]}/><meshBasicMaterial color="#f2d8ff"/></mesh>
  </group>
}

function Wave({ values, playing, reduced }: { values: [number, number]; playing: boolean; reduced: boolean }) {
  const mesh = useRef<THREE.Mesh<THREE.PlaneGeometry>>(null)
  const time = useRef(0.28)
  useFrame((_, dt) => {
    if (playing) time.current += Math.min(dt, 0.05)
    const position = mesh.current?.geometry.attributes.position
    if (!position) return
    for (let i = 0; i < position.count; i++) position.setZ(i, waveAt(position.getX(i), position.getY(i), time.current, values[0], values[1]))
    position.needsUpdate = true
  })
  const segments = reduced ? 26 : 53
  return <mesh ref={mesh} rotation-x={-Math.PI / 2}>
    <planeGeometry args={[7.7, 6.5, segments, segments]}/>
    <meshBasicMaterial color="#b78cff" wireframe transparent opacity={0.79}/>
  </mesh>
}

function Flock({ values, playing, reduced }: { values: [number, number]; playing: boolean; reduced: boolean }) {
  const count = reduced ? 24 : 48
  const swarm = useRef<THREE.InstancedMesh>(null)
  const flock = useRef(createFlock(count))
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const time = useRef(0)
  useFrame((_, dt) => {
    if (!swarm.current) return
    if (playing) {
      time.current += Math.min(dt, 0.04)
      flock.current = advanceFlock(flock.current, Math.min(dt, 0.04), ...values)
    }
    flock.current.forEach((bird, i) => {
      dummy.position.set(bird.x, 0.45 + Math.sin(i * 6.3 + time.current) * 0.32, bird.z)
      dummy.rotation.set(Math.PI / 2, 0, Math.atan2(bird.vx, bird.vz))
      dummy.updateMatrix()
      swarm.current?.setMatrixAt(i, dummy.matrix)
    })
    swarm.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={swarm} args={[undefined, undefined, count]} frustumCulled={false}>
    <coneGeometry args={[0.095, 0.34, 4]}/><meshStandardMaterial color="#c398ff" emissive="#6b3295" emissiveIntensity={0.7}/>
  </instancedMesh>
}
