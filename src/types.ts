export type RandomIntGenerator = (maxInclusive: number) => number

export type GuaranteedChance = {
    attempt: () => boolean
    getRemainingAttempts: () => number
}
