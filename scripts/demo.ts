import { oneIn } from "../src"

const TOTAL_ATTEMPTS = 4
const INTERVAL_MS = 500
const RESET_DELAY_MS = 800

type Slot = "hit" | "miss" | null

const SYMBOLS = {
    hit: "\x1b[32m●\x1b[0m",
    miss: "\x1b[2m○\x1b[0m",
    empty: " "
} as const

const TOTAL_LINES = 3
const DIVIDER = "─".repeat(TOTAL_ATTEMPTS * 2 - 1)

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const randomInt = (maxExclusive: number) => Math.floor(Math.random() * maxExclusive)

const shuffle = <T>(items: T[]): T[] => {
    const result = [...items]
    for (let i = result.length - 1; i > 0; i--) {
        const j = randomInt(i + 1)
            ;[result[i], result[j]] = [result[j]!, result[i]!]
    }
    return result
}

const renderSlots = (slots: Slot[]) =>
    slots.map((slot) => slot ? SYMBOLS[slot] : SYMBOLS.empty).join(" ")

let isFirstRender = true

const render = (top: Slot[], bottom: Slot[], attempt: number) => {
    if (!isFirstRender) process.stdout.write(`\x1b[${TOTAL_LINES}A\r`)
    isFirstRender = false

    const paddedBottom: Slot[] = [
        ...bottom,
        ...Array<Slot>(TOTAL_ATTEMPTS - bottom.length).fill(null)
    ]
    const lines = [
        renderSlots(top),
        `${DIVIDER} Attempt: ${attempt}`,
        renderSlots(paddedBottom)
    ]
    for (const line of lines) process.stdout.write(`\x1b[2K${line}\n`)
}

// Removes one slot of the given kind from a random position, leaving a gap.
const removeRandom = (slots: Slot[], kind: "hit" | "miss") => {
    const candidates = slots
        .map((slot, index) => slot === kind ? index : -1)
        .filter((index) => index !== -1)
    slots[candidates[randomInt(candidates.length)]!] = null
}

const runCycle = async () => {
    const chance = oneIn(TOTAL_ATTEMPTS)

    const top: Slot[] = shuffle([
        "hit",
        ...Array<Slot>(TOTAL_ATTEMPTS - 1).fill("miss")
    ])
    const bottom: Slot[] = []

    render(top, bottom, 0)

    for (let attempt = 1; attempt <= TOTAL_ATTEMPTS; attempt++) {
        await sleep(INTERVAL_MS)

        const isHit = chance.attempt()
        const kind = isHit ? "hit" : "miss"

        removeRandom(top, kind)
        bottom.push(kind)
        render(top, bottom, attempt)
    }

    await sleep(RESET_DELAY_MS)
}

const CLEAR_SCREEN = "\x1b[2J\x1b[H"
const HIDE_CURSOR = "\x1b[?25l"
const SHOW_CURSOR = "\x1b[?25h"

// Restores the cursor however the process ends (Ctrl+C included).
process.on("exit", () => process.stdout.write(SHOW_CURSOR))
process.on("SIGINT", () => process.exit(0))

process.stdout.write(CLEAR_SCREEN + HIDE_CURSOR)

while (true) {
    await runCycle()
    isFirstRender = false // keeps redrawing over the same 3 lines on reset
}
