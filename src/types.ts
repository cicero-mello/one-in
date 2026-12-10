export type RandomIntGenerator = (maxInclusive: number) => number

export type GuaranteedChance = {
    /**
     * Returns `true` on the hit and `false` otherwise.
     * Throws `NoAttemptsLeftError` when none are left.
     * Doesn't consume the generator after the hit, nor an attempt if the generator fails.
     */
    attempt: () => boolean
    /** Returns the number of attempts left. Keeps counting down after the hit. */
    getRemainingAttempts: () => number
}
