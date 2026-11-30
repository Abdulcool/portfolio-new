import { ArrowUpRight, AudioLines, Crosshair, Orbit, Pause, Play, RotateCcw } from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { advanceFlock, createFlock, pidResponse, waveAt } from './physics'
import type { Simulation } from './scenes'

const Scene = lazy(async () => ({ default: (await import('./scenes')).Scene }))
const LabModel = lazy(async () => ({ default: (await import('./scenes')).LabModel }))

const experiments = {
  pid: {
    index: '01', name: 'PID controller', icon: Crosshair, description: 'Tune a feedback loop and watch how the response approaches its target. Gain drives the correction; damping reduces overshoot.',
    controls: [{ label: 'Proportional gain', min: 0.5, max: 10, step: 0.1, initial: 4 }, { label: 'Damping', min: 0.4, max: 5, step: 0.1, initial: 2.8 }],
  },
  wave: {
    index: '02', name: 'Wave interference', icon: AudioLines, description: 'Two oscillating sources send ripples across a surface. Change frequency and amplitude to see where the waves reinforce or cancel each other.',
    controls: [{ label: 'Spatial frequency', min: 1, max: 9, step: 0.1, initial: 4 }, { label: 'Amplitude', min: 0.2, max: 2, step: 0.1, initial: 1 }],
  },
  flock: {
    index: '03', name: 'Boid swarm', icon: Orbit, description: 'Each agent steers using only nearby neighbors. Adjust cohesion and speed to see how local decisions change the motion of the swarm.',
    controls: [{ label: 'Cohesion', min: 0, max: 4, step: 0.1, initial: 1.5 }, { label: 'Speed limit', min: 0.4, max: 3, step: 0.1, initial: 1.8 }],
  },
}

const modes = Object.keys(experiments) as Simulation[]
const defaults = (mode: Simulation): [number, number] => [experiments[mode].controls[0].initial, experiments[mode].controls[1].initial]

function LabFallback({ mode, values, playing }: { mode: Simulation; values: [number, number]; playing: boolean }) {
  const [time, setTime] = useState(0)
  const [flock, setFlock] = useState(() => createFlock(20))
  const currentFlock = useRef(flock)
  const trace = useMemo(() => pidResponse(...values), [values])
  useEffect(() => {
    if (!playing) return
    let previous = 0
    const timer = window.setInterval(() => {
      const now = performance.now()
      const dt = previous ? Math.min(0.06, (now - previous) / 1000) : 0.05
      previous = now
      setTime((time) => time + dt)
      if (mode === 'flock') {
        currentFlock.current = advanceFlock(currentFlock.current, dt, ...values)
        setFlock(currentFlock.current)
      }
    }, 50)
    return () => window.clearInterval(timer)
  }, [mode, playing, values])
  const active = Math.floor(time * 35) % trace.length
  return <svg className="lab-fallback" viewBox="0 0 640 300" aria-hidden="true">
    <defs><pattern id="stage-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" fill="none" stroke="#39304b" strokeWidth="1"/></pattern></defs>
    <path d="M30 24h580v252H30z" fill="url(#stage-grid)"/>
    {mode === 'pid' && <>
      <path d="M42 248h556M42 35v213" stroke="#85739d" fill="none"/>
      <path d="M42 152h556" stroke="#ffc591" strokeDasharray="5 7"/>
      <polyline points={trace.map((y, i) => [42 + i * 3, 248 - y * 96].join(',')).join(' ')} stroke="#c5a1ff" strokeWidth="3" fill="none"/>
      <circle cx={42 + active * 3} cy={248 - trace[active] * 96} r="5" fill="#f1d7ff"/>
    </>}
    {mode === 'wave' && Array.from({ length: 17 }, (_, row) => <polyline key={row}
      points={Array.from({ length: 61 }, (_, i) => [56 + i * 7.3 + row * 4.9, 88 + row * 9 - 34 * waveAt(i / 8 - 3.75, row / 3 - 2.66, time, ...values)].join(',')).join(' ')}
      stroke="#c5a1ff" opacity={0.15 + row * 0.04} fill="none"/>)}
    {mode === 'flock' && flock.map((bird, i) => <path key={i} d="M0 -8 5 5 0 2 -5 5Z" fill={i % 5 ? '#c5a1ff' : '#ffc591'} transform={`translate(${320 + bird.x * 36},${150 + bird.z * 36}) rotate(${Math.atan2(bird.vx, -bird.vz) * 180 / Math.PI})`}/>)}
  </svg>
}

export default function Lab() {
  const [mode, setMode] = useState<Simulation>('pid')
  const [values, setValues] = useState<[number, number]>(() => defaults('pid'))
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [reset, setReset] = useState(0)
  const [compact, setCompact] = useState(() => window.innerWidth <= 640)
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(ref.current)
    const mq = window.matchMedia('(max-width: 640px)')
    const change = () => setCompact(mq.matches)
    mq.addEventListener('change', change)
    return () => { observer.disconnect(); mq.removeEventListener('change', change) }
  }, [])
  const experiment = experiments[mode]
  const isRunning = playing && visible
  const fallback = <LabFallback key={mode + reset} mode={mode} values={values} playing={isRunning}/>
  return <div className="lab-panel" ref={ref}>
    <div className="lab-stage">
      <div className="lab-stage-label mono"><span className="live-dot"/> SIMULATION / {experiment.index}</div>
      <div className="lab-stage-hint mono">{compact ? 'LIVE MODEL' : 'DRAG TO ORBIT'} <ArrowUpRight size={13}/></div>
      <Suspense fallback={fallback}>
        <Scene kind="lab" staticOnSmall fallback={fallback}>
          <LabModel key={mode + reset} mode={mode} values={values} playing={isRunning} reduced={compact}/>
        </Scene>
      </Suspense>
      <span className="lab-stage-coordinates mono">X / Y / Z</span>
    </div>
    <div className="lab-controls">
      <span className="mono technical">EXPERIMENT SELECT</span>
      <div className="lab-options" role="group" aria-label="Choose a simulation">
        {modes.map((item) => {
          const { index, name, icon: Icon } = experiments[item]
          return <button key={item} type="button" aria-pressed={mode === item} onClick={() => { setMode(item); setValues(defaults(item)) }}>
            <Icon size={16}/><span>{name}</span><small>{index}</small>
          </button>
        })}
      </div>
      <p>{experiment.description}</p>
      {experiment.controls.map(({ label, min, max, step }, i) => <label className="slider" key={label}>
        <span>{label}<output>{values[i].toFixed(1)}</output></span>
        <input type="range" min={min} max={max} step={step} value={values[i]} onChange={(e) => {
          const value = Number(e.currentTarget.value)
          setValues(([a, b]) => i === 0 ? [value, b] : [a, value])
        }}/>
      </label>)}
      <div className="lab-actions">
        <button type="button" onClick={() => setPlaying(!playing)}>{playing ? <Pause size={14}/> : <Play size={14}/>} {playing ? 'Pause' : 'Play'}</button>
        <button type="button" onClick={() => { setValues(defaults(mode)); setReset(reset + 1) }}><RotateCcw size={14}/> Reset</button>
      </div>
    </div>
  </div>
}
