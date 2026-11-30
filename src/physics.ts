export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function pidResponse(gain: number, damping: number) {
  let position = 0, velocity = 0, integral = 0
  const trace = [position]
  for (let i = 0; i < 180; i++) {
    const error = 1 - position
    integral += error * 0.03
    velocity += (gain * error + 0.14 * integral - damping * velocity) * 0.03
    position += velocity * 0.03
    trace.push(position)
  }
  return trace
}

export function waveAt(x: number, z: number, time: number, frequency: number, amplitude: number) {
  const d1 = Math.hypot(x - 1.3, z)
  const d2 = Math.hypot(x + 1.3, z)
  return amplitude * (Math.sin(d1 * frequency - time * 2.8) / (1 + d1 * 0.65) + Math.sin(d2 * frequency - time * 2.8) / (1 + d2 * 0.65))
}

export type Boid = { x: number; z: number; vx: number; vz: number }

export function createFlock(count: number): Boid[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = i * 2.399963
    const radius = 0.6 + 2.4 * ((i * 13 % count) / count)
    return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, vx: -Math.sin(angle), vz: Math.cos(angle) }
  })
}

export function advanceFlock(flock: Boid[], dt: number, cohesion: number, speed: number): Boid[] {
  return flock.map((bird, index) => {
    let dx = -bird.z * 0.24 - bird.x * 0.28
    let dz = bird.x * 0.24 - bird.z * 0.28
    for (let i = 0; i < flock.length; i++) {
      if (i === index) continue
      const other = flock[i]
      const x = other.x - bird.x, z = other.z - bird.z
      const distance = Math.hypot(x, z)
      if (distance < 0.38 && distance > 0.001) {
        dx -= x * 0.85 / distance
        dz -= z * 0.85 / distance
      } else if (distance < 1.5) {
        dx += (x * 0.13 + (other.vx - bird.vx) * 0.24) * cohesion
        dz += (z * 0.13 + (other.vz - bird.vz) * 0.24) * cohesion
      }
    }
    const vx = clamp(bird.vx + dx * dt, -speed, speed)
    const vz = clamp(bird.vz + dz * dt, -speed, speed)
    return { x: bird.x + vx * dt, z: bird.z + vz * dt, vx, vz }
  })
}
