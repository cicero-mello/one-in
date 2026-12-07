export type RandomIntGenerator = (maxInclusive: number) => number

export type MarbleBagOfSize = {
    draw: () => boolean
    getRemainingDraws: () => number
}

export type MarbleBagOfItems<T> = {
    draw: () => T
    getRemainingDraws: () => number
    getRemainingItems: () => T[]
}
