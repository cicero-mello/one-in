import { marbleBagOfItems } from "./marble-bag-of-items"
import { marbleBagOfSize } from "./marble-bag-of-size"

export const marbleBag = {
    ofSize: marbleBagOfSize,
    ofItems: marbleBagOfItems
} as const
