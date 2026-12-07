export type HitResponse = {
    draw: () => boolean | null
}

export type PickItemResponse<T> = {
    draw: () => T | null
}

export interface Options {
    randomIntGenerator?: (maxInclusive: number) => number
}

export type MarbleBagFunction = {
    (oneIn: number, options?: Options): HitResponse
    <T>(items: T[], options?: Options): PickItemResponse<T>
}
