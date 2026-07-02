
const π = Math.PI
const ε = Number.EPSILON



function round(value, precision = 10000) {
    return Math.round((value + ε) * precision) / precision
}

function clamp(min, number, max) {
    return Math.min(Math.max(number, min), max)
}

const ROMANZERO = "N"
const ROMANLOOKUP = {
    "M":  1000,
    "CM": 900,
    "D":  500,
    "CD": 400,
    "C":  100,
    "XC": 90,
    "L":  50,
    "XL": 40,
    "X":  10,
    "IX": 9,
    "V":  5,
    "IV": 4,
    "I":  1,
    "S":  0.5,
    "⁙":  5/12,
    "·":  1/12,
}

// rounds for n - floor(n) < 1
function romanize(n) {
    let roman = ''
    if (n === 0) {
        roman = ROMANZERO
    } else for (let i in ROMANLOOKUP) {
        while (n >= ROMANLOOKUP[i] ) {
            roman += i;
            n -= ROMANLOOKUP[i];
        }
    }
    return roman;
}
// I'm !romanize(101.5)

// returns a string tag formatter
function tag(...valuesToSet) {
    return function(stringVals, ...args) {
        let ret = ""
        for (let i = 0; i < stringVals.length; i++) {
            ret += stringVals[i]
            ret += valuesToSet[i] || ""
        }

        return ret
    }
}




/**
 * [0, 1]
 */
function rand() {
    return Math.random()
}

function randInt(min, max) {
    return Math.floor(rand() * (max - min + 1)) + min
}

function randReal(min, max) {
    return rand() * (max - min) + min
}

function randList(list) {
    return list[randInt(0, list.length - 1)]
}

/**
 * Gets a list of objects, each with a real valued parameter "weight"
 * The sum of weights in the list has to be equal 1 for it to be a proper distribution according to the weights
 * Returns one of the list items according to the distribution
 */
function randWeighted(list) {
    let r = rand()
    let ret = list[0] // the return value is the first value from the list (in case the list was not full (sum(weight) < 1, that is))

    for (let i = 0; i < list.length; i++) {
        let item = list[i]
        r -= item.weight

        if (r <= 0) {
            ret = item
            break
        }
    }

    return ret
}

/**
 * Normal distribution using the marsaglia method
 * https://en.wikipedia.org/wiki/Marsaglia_polar_method
 */
let hasSpareNormal = false
let    spareNormal = 0
function marsagliaPolar(mean = 0, sigma = 1) {
    // return Math.exp(-((x - m)**2 / (2 * s**2))) / Math.sqrt(2 * π * s**2)
    if (hasSpareNormal) {
        hasSpareNormal = false
        return sigma * spareNormal + mean
    }

    let s = 0
    let x, y
    do {
        // generate radnom numbers until they lie within the unit circle
        x = rand()
        y = rand()
        s = x**2 + y**2
    } while (s >= 1)

    s = Math.sqrt(-2 * Math.log(s) / s)
    spareNormal = x * s
    return sigma * (y * s) + mean
}

/**
 * Returns a number from a normal distribution between 2 numbers
 * @param strength refers to how narrow the interval should be 
 */
function randNormalBetween(x0, x1, strength = 5) {
    let r = marsagliaPolar(0.5 * (x0 + x1), Math.abs(x0 - x1) / strength)
    return clamp(x0, r, x1)
}

/**
 * returns an intiger n based on r and a random number rand() in [0, 1]: \
 * n = floor(r), if rand() >= frac(r) \
 * n = ceil(r),  if rand() <  frac(r)
 * 
 * e.g. randMult(4.3) returns 4 70% of the time, and 5 30% of the time
 */
function randMult(r) {
    let floor = Math.floor(r)
    let frac  = r - floor
    if (rand() >= frac) {
        return floor
    } else {
        return floor + 1
    }
}


// base 64
const RANDBASE = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_"
function randBase(length) {
    let out = ""
    for (let i = 0; i < length; i++) {
        out += randList(RANDBASE)
    }
    return out
}


/**
 * Pads a number with zeroes up to the given length
 */
function pad(text, n = 2) {
    return String(text).padStart(n, "0")
}