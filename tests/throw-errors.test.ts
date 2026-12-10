import { NoAttemptsLeftError } from "../src/errors"
import { expect, test } from "bun:test"
import { oneIn } from "../src"

test("Must throw TypeError when totalAttempts is not a number", () => {
    try {
        // @ts-expect-error
        oneIn("1000")
    } catch (error: any) {
        expect(error).toBeInstanceOf(TypeError)
        expect(error.message).toBe("totalAttempts must be a number\nReceived: string")
        return
    }
    expect().fail()
})

test("Must throw RangeError when totalAttempts is float", () => {
    try {
        oneIn(1.2)
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        expect(error.message).toBe("totalAttempts must be a safe integer\nReceived: 1.2")
        return
    }
    expect().fail()
})

test("Must throw RangeError when totalAttempts isn't positive", () => {
    let thrownErrors = 0
    try {
        oneIn(0)
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        expect(error.message).toBe("totalAttempts must be positive\nReceived: 0")
        thrownErrors++
    }
    try {
        oneIn(-314)
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        expect(error.message).toBe("totalAttempts must be positive\nReceived: -314")
        thrownErrors++
    }
    expect(thrownErrors).toBe(2)
})

test("Must throw NoAttemptsLeftError when try attempt without attempts left", () => {
    const hit = oneIn(2)

    try { hit.attempt() }
    catch (error) { expect().fail() }

    try { hit.attempt() }
    catch (error) { expect().fail() }

    try {
        hit.attempt()
    }
    catch (error: any) {
        expect(error).toBeInstanceOf(NoAttemptsLeftError)
        expect(error.message).toBe("No attempts left")
        return
    }
    expect().fail()
})

test("Must throw TypeError when customGenerator is not a function", () => {
    let thrownErrors = 0
    try {
        // @ts-expect-error
        oneIn(10, null)
    } catch (error: any) {
        expect(error).toBeInstanceOf(TypeError)
        expect(error.message).toBe(
            "randomIntGenerator must be a function\nReceived: null"
        )
        thrownErrors++
    }
    try {
        // @ts-expect-error
        oneIn(10, {})
    } catch (error: any) {
        expect(error).toBeInstanceOf(TypeError)
        expect(error.message).toBe(
            "randomIntGenerator must be a function\nReceived: object"
        )
        thrownErrors++
    }
    try {
        // @ts-expect-error
        oneIn(10, "{}")
    } catch (error: any) {
        expect(error).toBeInstanceOf(TypeError)
        expect(error.message).toBe(
            "randomIntGenerator must be a function\nReceived: string"
        )
        thrownErrors++
    }
    try {
        // @ts-expect-error
        oneIn(10, false)
    } catch (error: any) {
        expect(error).toBeInstanceOf(TypeError)
        expect(error.message).toBe(
            "randomIntGenerator must be a function\nReceived: boolean"
        )
        thrownErrors++
    }
    expect(thrownErrors).toBe(4)
})

test("Must throw RangeError when customGenerator return invalid values", () => {
    let thrownErrors = 0
    try {
        const hit = oneIn(10, () => -1)
        hit.attempt()
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        expect(error.message).toBe(
            `The custom randomIntGenerator must return an integer between 0 and ${9}.\n` +
            `Received: ${-1}`
        )
        thrownErrors++
    }
    try {
        const hit = oneIn(10, () => 11)
        hit.attempt()
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        expect(error.message).toBe(
            `The custom randomIntGenerator must return an integer between 0 and ${9}.\n` +
            `Received: ${11}`
        )
        thrownErrors++
    }
    try {
        const hit = oneIn(10, () => 2.4)
        hit.attempt()
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        expect(error.message).toBe(
            `The custom randomIntGenerator must return an integer between 0 and ${9}.\n` +
            `Received: ${2.4}`
        )
        thrownErrors++
    }
    expect(thrownErrors).toBe(3)
})

test("Must reject NaN, Infinity and integers above MAX_SAFE_INTEGER", () => {
    let thrownErrors = 0
    for (const invalid of [NaN, Infinity, -Infinity, 2 ** 53]) {
        try {
            oneIn(invalid)
        } catch (error: any) {
            expect(error).toBeInstanceOf(RangeError)
            expect(error.message).toBe(
                `totalAttempts must be a safe integer\nReceived: ${invalid}`
            )
            thrownErrors++
        }
    }
    expect(thrownErrors).toBe(4)
})
