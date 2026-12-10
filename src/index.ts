import type { GuaranteedChance, RandomIntGenerator } from "./types"
import { resolveRandomIntGenerator } from "./random-int-generator"
import { describeType } from "./describe-type"
import { NoAttemptsLeftError } from "./errors"

export * from "./types"
export * from "./errors"

const validateTotalAttempts = (
    totalAttempts: unknown
) => {
    if (typeof totalAttempts !== "number") {
        throw new TypeError(`totalAttempts must be a number\nReceived: ${describeType(totalAttempts)}`)
    }
    if (!Number.isSafeInteger(totalAttempts)) {
        throw new RangeError(`totalAttempts must be a safe integer\nReceived: ${totalAttempts}`)
    }
    if (totalAttempts <= 0) {
        throw new RangeError(`totalAttempts must be positive\nReceived: ${totalAttempts}`)
    }
}

/**
 * Creates a "1 in N" chance that is guaranteed to hit exactly once within `totalAttempts` attempts.
 *
 * @param totalAttempts - Positive safe integer.
 * @param randomIntGenerator - Optional. Receives `maxInclusive` and must return an integer
 * from `0` to `maxInclusive`, both included. Defaults to a `Math.random`-based generator.
 * @throws {TypeError} If `totalAttempts` is not a number or `randomIntGenerator` is not a function.
 * @throws {RangeError} If `totalAttempts` is not a positive safe integer.
 */
export const oneIn = (
    totalAttempts: number,
    randomIntGenerator?: RandomIntGenerator
): GuaranteedChance => {
    validateTotalAttempts(totalAttempts)
    const generateRandomInt = resolveRandomIntGenerator(randomIntGenerator)

    let remainingAttempts = totalAttempts
    let hasSucceeded = false

    const attempt = () => {
        if (remainingAttempts === 0) throw new NoAttemptsLeftError()
        const isSuccess = !hasSucceeded && generateRandomInt(remainingAttempts - 1) === 0
        remainingAttempts--
        if (isSuccess) hasSucceeded = true
        return isSuccess
    }

    return {
        attempt,
        getRemainingAttempts: () => remainingAttempts
    }
}
