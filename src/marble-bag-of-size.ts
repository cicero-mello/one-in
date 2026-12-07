import type { RandomIntGenerator, MarbleBagOfSize } from "./types"
import { resolveRandomIntGenerator } from "./random-int-generator"
import { describeType } from "./describe-type"
import { EmptyBagError } from "./errors"

const validateSize = (size: number) => {
    if (typeof size !== "number") {
        throw new TypeError(`size must be a number\nReceived: ${describeType(size)}`)
    }
    if (!Number.isSafeInteger(size)) {
        throw new RangeError(`size must be a safe integer\nReceived: ${size}`)
    }
    if (size <= 0) {
        throw new RangeError(`size must be positive\nReceived: ${size}`)
    }
}

export const marbleBagOfSize = (
    size: number,
    randomIntGenerator?: RandomIntGenerator
): MarbleBagOfSize => {
    validateSize(size)
    const generateRandomInt = resolveRandomIntGenerator(randomIntGenerator)

    let remainingMarbles = size
    let winnerFound = false

    const draw = () => {
        if (remainingMarbles === 0) throw new EmptyBagError()
        const drawnValue = generateRandomInt(remainingMarbles - 1)
        remainingMarbles--
        if (drawnValue === 0 && !winnerFound) {
            winnerFound = true
            return true
        }
        return false
    }
    return {
        draw,
        getRemainingDraws: () => remainingMarbles
    }
}
