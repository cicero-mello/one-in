# one-in

[![npm](https://img.shields.io/npm/v/one-in)](https://www.npmjs.com/package/one-in)
[![npm bundle size](https://img.shields.io/bundlephobia/minzip/one-in)](https://bundlephobia.com/package/one-in)

<img alt="demo" src="https://raw.githubusercontent.com/cicero-mello/one-in/refs/heads/main/demo.gif" height="240" />

Controlled randomness for "1 in N" chances that are guaranteed to hit exactly once within N attempts.

👾🎮 *Rare drops and critical hits without endless unlucky streaks.*


---

### General Usage Example:
```typescript
import { oneIn } from "one-in"

const chance = oneIn(5)

while (chance.getRemainingAttempts() > 0) {
    console.log(chance.attempt())
}

// → exactly one `true` among five attempts, e.g. false, false, true, false, false
```
### Signature:
```typescript
oneIn(totalAttempts: number, randomIntGenerator?: RandomIntGenerator): GuaranteedChance

type RandomIntGenerator = (maxInclusive: number) => number

type GuaranteedChance = {
    attempt: () => boolean
    getRemainingAttempts: () => number
}
```
- `totalAttempts`: a positive safe integer (from `1` to `Number.MAX_SAFE_INTEGER`).
- `randomIntGenerator`: optional. Receives `maxInclusive` and must return an integer from `0` to `maxInclusive`, both included. Defaults to a `Math.random`-based generator.

### `GuaranteedChance` methods:

| Method                 | Description                                                                                     |
|------------------------|-------------------------------------------------------------------------------------------------|
| `attempt`              | Returns `true` on the hit and `false` otherwise. Throws `NoAttemptsLeftError` when none are left. |
| `getRemainingAttempts` | Number of attempts left. Keeps counting down after the hit.                                     |


## Tips

- **Need to draw items from a list?** Use [`shuffle-bag`](https://www.npmjs.com/package/shuffle-bag) instead.

- **Need security?** Provide a secure generator as the second argument, e.g. [`random-int-up-to`](https://www.npmjs.com/package/random-int-up-to). The default one uses `Math.random()`, a deliberate choice since games usually value performance over security.

## Notes
- **After the hit:** the remaining attempts return `false` without consuming the generator.

- **Failing generators don't cost attempts:** if the generator throws or returns an invalid value, the attempt is not consumed.
