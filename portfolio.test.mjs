import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { projects, selectProjects } from './.test-build/content.js'
import { advanceFlock, createFlock, pidResponse, waveAt } from './.test-build/physics.js'

describe('engineering simulations', () => {
  it('converges on the target and responds to changing damping', () => {
    const damped = pidResponse(4, 2.8)
    assert.equal(damped[0], 0)
    assert.ok(Math.abs(damped.at(-1) - 1) < 0.05)
    assert.ok(Math.max(...pidResponse(4, 0.8)) > Math.max(...damped))
  })

  it('combines symmetric wave sources and scales with amplitude', () => {
    const height = waveAt(1, 2, 3, 4, 1)
    assert.ok(Math.abs(waveAt(-1, 2, 3, 4, 1) - height) < 1e-9)
    assert.ok(Math.abs(waveAt(1, 2, 3, 4, 2) - height * 2) < 1e-9)
  })

  it('advances a deterministic flock without mutating its initial state', () => {
    const initial = createFlock(24)
    const next = advanceFlock(initial, 0.03, 1, 2)
    assert.deepEqual(initial, createFlock(24))
    assert.equal(next.length, 24)
    assert.notDeepEqual(next, initial)
    assert.notDeepEqual(advanceFlock(initial, 0.03, 3, 2), next)
    assert.ok(next.every(({ vx, vz }) => Math.abs(vx) <= 2 && Math.abs(vz) <= 2))
  })
})

describe('project filters', () => {
  it('keeps all work visible by default and returns matching projects for a category', () => {
    assert.deepEqual(selectProjects('All work'), projects)
    assert.deepEqual(selectProjects('Embedded Systems').map(({ id }) => id), ['irrigation', 'track'])
  })
})
