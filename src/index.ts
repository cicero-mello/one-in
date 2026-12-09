import type { GuaranteedChance, RandomIntGenerator } from "./types"
import { resolveRandomIntGenerator } from "./random-int-generator"
import { describeType } from "./describe-type"
import { NoAttemptsLeftError } from "./errors"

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
