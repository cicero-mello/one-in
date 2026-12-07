import type { RandomIntGenerator, MarbleBagOfItems } from "./types"
import { resolveRandomIntGenerator } from "./random-int-generator"
import { describeType } from "./describe-type"
import { EmptyBagError } from "./errors"

const validateItems = <T>(items: T[]) => {
    if (!Array.isArray(items)) {
        throw new TypeError(`items must be an array\nReceived: ${describeType(items)}`)
    }
    if (items.length === 0) {
        throw new RangeError(`items must have length greater than 0\nReceived: ${items.length}`)
    }
}

export const marbleBagOfItems = <T>(
    items: T[],
    randomIntGenerator?: RandomIntGenerator
): MarbleBagOfItems<T> => {
    validateItems(items)
    const generateRandomInt = resolveRandomIntGenerator(randomIntGenerator)

    const remainingItems = [...items]

    const draw = () => {
        if (remainingItems.length === 0) throw new EmptyBagError()
        const pickedIndex = generateRandomInt(remainingItems.length - 1)
        return remainingItems.splice(pickedIndex, 1)[0] as T
    }

    return {
        draw,
        getRemainingDraws: () => remainingItems.length,
        getRemainingItems: () => [...remainingItems]
    }
}
