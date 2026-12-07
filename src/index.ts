import type { HitResponse, MarbleBagFunction, Options, PickItemResponse } from "./types"

export const UINT32_RANGE = 2 ** 32
export const UINT32_MAX = UINT32_RANGE - 1

const hit = (
    oneIn: number,
    randomIntGenerator: (maxInclusive: number) => number
): HitResponse => {
    if (!Number.isInteger(oneIn)) {
        throw new RangeError("oneIn must be an integer")
    }
    if (oneIn < 0) {
        throw new RangeError("oneIn must be non-negative")
    }
    if (oneIn > UINT32_MAX) {
        throw new RangeError(`oneIn is too big (max is ${UINT32_MAX})`)
    }

    let totalChances = oneIn
    let isDone = false

    const draw = () => {
        if (totalChances <= 0) return null
        const randomInt = randomIntGenerator(--totalChances)
        if (randomInt === 0 && !isDone) {
            isDone = true
            return true
        }
        return false
    }
    return { draw }
}

const pickItem = <T>(
    items: T[],
    randomIntGenerator: (maxInclusive: number) => number
): PickItemResponse<T> => {
    if (items.length > UINT32_MAX) {
        throw new RangeError(`There is much items in the list (max is ${UINT32_MAX})`)
    }

    let totalItems = [...items]

    const draw = () => {
        if (totalItems.length <= 0) return null
        const randomIndex = randomIntGenerator(totalItems.length - 1)
        const pickedItem = totalItems[randomIndex]!
        totalItems = totalItems.filter((_, index) => index !== randomIndex)
        return pickedItem
    }

    return { draw }
}

export const marbleBag: MarbleBagFunction = <T>(
    param: number | T[],
    options?: Options
) => {
    const randomIntGenerator = (maxValueInclusive: number) => {
        if (options?.randomIntGenerator) {
            return options.randomIntGenerator(maxValueInclusive)
        }
        const totalPossibleValues = maxValueInclusive + 1
        return Math.floor(Math.random() * totalPossibleValues)
    }

    if (typeof param === "number") return hit(param, randomIntGenerator)
    if (!Array.isArray(param)) return pickItem([...param], randomIntGenerator)

    throw TypeError("First parameter must be a number or an array")
}

const { draw } = marbleBag(3)

console.log(draw())
console.log(draw())
console.log(draw())
console.log(draw())
console.log(draw())
