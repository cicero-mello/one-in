import { randomIntUpTo } from "random-int-up-to"
import { expect, test } from "bun:test"
import { oneIn } from "../dist"

type Generator = (maxInclusive: number) => number

// Small seeded PRNG (mulberry32): reproducible, so seeded tests never flake.
const createSeededGenerator = (seed: number): Generator => {
    const next = () => {
        seed = (seed + 0x6D2B79F5) | 0
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    return (maxInclusive) => Math.floor(next() * (maxInclusive + 1))
}

// Counts at which attempt (0-based) the hit happened, over many runs.
const countHitPositions = (
    totalAttempts: number,
    runs: number,
    generator?: Generator
) => {
    const counts = new Array<number>(totalAttempts).fill(0)
    for (let run = 0; run < runs; run++) {
        const hit = oneIn(totalAttempts, generator)
        for (let i = 0; i < totalAttempts; i++) {
            if (hit.attempt()) {
                counts[i]!++
                break
            }
        }
    }
    return counts
}

// Tolerance = 5 standard deviations of Binomial(runs, 1 / totalAttempts).
// Chance of a false failure is about 1e-6 per bin.
const expectUniform = (counts: number[], runs: number) => {
    const totalAttempts = counts.length
    const probability = 1 / totalAttempts
    const expected = runs * probability
    const tolerance = 5 * Math.sqrt(runs * probability * (1 - probability))

    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(runs)
    for (const count of counts) {
        expect(Math.abs(count - expected)).toBeLessThan(tolerance)
    }
}

test("Hit position must be uniform (seeded generator, totalAttempts = 2)", () => {
    const runs = 100_000
    expectUniform(countHitPositions(2, runs, createSeededGenerator(987)), runs)
})

test("Hit position must be uniform (seeded generator, totalAttempts = 10)", () => {
    const runs = 100_000
    expectUniform(countHitPositions(10, runs, createSeededGenerator(12345)), runs)
})

test("Hit position must be uniform (seeded generator, totalAttempts = 50)", () => {
    const runs = 200_000
    expectUniform(countHitPositions(50, runs, createSeededGenerator(2024)), runs)
})

test("Hit position must be uniform (default generator, totalAttempts = 10)", () => {
    const runs = 100_000
    expectUniform(countHitPositions(10, runs), runs)
})

test("Hit position must be uniform (randomIntUpTo, totalAttempts = 10)", () => {
    const runs = 100_000
    expectUniform(countHitPositions(10, runs, randomIntUpTo), runs)
})
