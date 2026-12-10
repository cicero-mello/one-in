import { randomIntUpTo } from "random-int-up-to"
import { expect, test } from "bun:test"
import { oneIn } from "../dist"

export const runAttempts = (hit: { attempt: () => boolean }, times: number) => (
    Array.from({ length: times }, () => hit.attempt())
)

test("Must work correctly (totalAttempts = 1000)", () => {
    const hit = oneIn(1000)

    let success = false

    for (let i = 1000; i > 0; i--) {
        expect(hit.getRemainingAttempts()).toBe(i)
        if (success) {
            expect(hit.attempt()).toBeFalse()
            return
        }
        success = hit.attempt()
        expect(success).toBeOneOf([true, false])
    }
})

test("Must always returns true when totalChances = 1 (1000 instances of oneIn)", () => {
    for (let i = 1000; i > 0; i--) {
        const hit = oneIn(1)
        expect(hit.getRemainingAttempts()).toBe(1)
        expect(hit.attempt()).toBeTrue()
        expect(hit.getRemainingAttempts()).toBe(0)
    }
})

test("Must decrease attempts correctly (totalAttempts = 1000)", () => {
    const hit = oneIn(1000)

    let remainingAttempts = 1000
    while (hit.getRemainingAttempts() > 0) {
        expect(hit.getRemainingAttempts()).toBe(remainingAttempts--)
        hit.attempt()
    }
})

test("Must work correctly with custom random int generator (totalAttempts = 1000)", () => {
    const hit = oneIn(1000, randomIntUpTo)

    let success = false
    for (let i = 1000; i > 0; i--) {
        expect(hit.getRemainingAttempts()).toBe(i)
        if (success) {
            expect(hit.attempt()).toBeFalse()
            return
        }
        success = hit.attempt()
        expect(success).toBeOneOf([true, false])
    }
})

test("Must call the generator with remainingAttempts - 1", () => {
    const calls: number[] = []
    const localGenerator = (maxInclusive: number) => {
        calls.push(maxInclusive)
        return maxInclusive
    }
    const hit = oneIn(4, localGenerator)
    runAttempts(hit, 4)
    expect(calls).toEqual([3, 2, 1, 0])
})

test("Must always returns true in some moment (many totalAttempts) (1000 instances of oneIn)", () => {
    for (let i = 1000; i > 0; i--) {
        const hit = oneIn(i)
        let success = false
        while (!success) {
            success = hit.attempt()
            if (hit.getRemainingAttempts() <= 0 && !success) expect().fail()
        }
    }
})

test("Must always returns true exactly once in totalAttempts (many totalAttempts)", () => {
    const attempts = [1, 2, 3, 10, 100, 333, 1000, 9999]
    attempts.forEach(totalAttempts => {
        const hit = oneIn(totalAttempts)
        const results = runAttempts(hit, totalAttempts)
        expect(results.filter(result => result === true)).toHaveLength(1)
        expect(results.filter(result => result === false)).toHaveLength(totalAttempts - 1)
        expect(hit.getRemainingAttempts()).toBe(0)
    })
})

test("Must return true only on the last attempt when the generator never returns 0 early", () => {
    const localGenerator = (maxInclusive: number) => maxInclusive
    const hit = oneIn(5, localGenerator)
    expect(runAttempts(hit, 5)).toEqual([false, false, false, false, true])
})

test("Must return false in every attempt after the hit", () => {
    const hit = oneIn(5, () => 0)
    expect(runAttempts(hit, 5)).toEqual([true, false, false, false, false])
})

test("Must stop consuming the generator after the hit", () => {
    let generatorCalls = 0
    const hit = oneIn(5, () => {
        generatorCalls++
        return 0
    })
    runAttempts(hit, 5)
    expect(generatorCalls).toEqual(1)
})

test("Must keep decreasing remaining attempts after the hit", () => {
    const hit = oneIn(4, () => 0)
    const remainingAttempts: number[] = []
    for (let i = 0; i < 4; i++) {
        hit.attempt()
        remainingAttempts.push(hit.getRemainingAttempts())
    }
    expect(remainingAttempts).toEqual([3, 2, 1, 0])
})

test("Must accept MAX_SAFE_INTEGER and count it down exactly", () => {
    const hit = oneIn(Number.MAX_SAFE_INTEGER, () => 0)
    expect(hit.getRemainingAttempts()).toBe(Number.MAX_SAFE_INTEGER)
    expect(hit.attempt()).toBeTrue()
    expect(hit.getRemainingAttempts()).toBe(Number.MAX_SAFE_INTEGER - 1)
    expect(hit.attempt()).toBeFalse()
    expect(hit.getRemainingAttempts()).toBe(Number.MAX_SAFE_INTEGER - 2)
    expect(hit.attempt()).toBeFalse()
    expect(hit.getRemainingAttempts()).toBe(Number.MAX_SAFE_INTEGER - 3)
})

test("Must call the generator with MAX_SAFE_INTEGER - 1 (maxInclusive) on the first attempt", () => {
    let firstMaxInclusive: number = 0
    const hit = oneIn(Number.MAX_SAFE_INTEGER, (maxInclusive) => {
        firstMaxInclusive = maxInclusive
        return maxInclusive
    })
    hit.attempt()
    expect(firstMaxInclusive).toEqual(Number.MAX_SAFE_INTEGER - 1)
})

test("Must not share state between instances", () => {
    const first = oneIn(3, () => 0)
    const second = oneIn(3, (maxInclusive) => maxInclusive)

    expect(first.attempt()).toBeTrue()
    expect(first.getRemainingAttempts()).toBe(2)

    expect(second.getRemainingAttempts()).toBe(3)
    expect(second.attempt()).toBeFalse()

    expect(first.getRemainingAttempts()).toBe(2)
})

test("Must not lose an attempt when the generator throw error", () => {
    let shouldThrowError = true
    const localGenerator = (maxInclusive: number) => {
        if (shouldThrowError) throw new Error("boom")
        return maxInclusive
    }
    const hit = oneIn(3, localGenerator)

    let thrownErrors = 0
    try {
        hit.attempt()
    } catch (error: any) {
        expect(error.message).toBe("boom")
        thrownErrors++
    }
    expect(thrownErrors).toBe(1)
    expect(hit.getRemainingAttempts()).toBe(3)

    shouldThrowError = false
    expect(runAttempts(hit, 3)).toEqual([false, false, true])
})

test("Must keep state when the generator returns an invalid value", () => {
    let shouldReturnInvalid = true
    const localGenerator = (maxInclusive: number) => (
        shouldReturnInvalid ? -1 : maxInclusive
    )
    const hit = oneIn(3, localGenerator)

    let thrownErrors = 0
    try {
        hit.attempt()
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        thrownErrors++
    }
    expect(thrownErrors).toBe(1)
    expect(hit.getRemainingAttempts()).toBe(3)

    shouldReturnInvalid = false
    expect(runAttempts(hit, 3)).toEqual([false, false, true])
})
