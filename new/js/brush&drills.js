

const DRILLAMOUNT = 16
const DRILLSNAMES = [
    "Adam",
    "Aleksander",
    "Andrzej",
    "Alfred",
    "Antoni",
    "Artur",
    "Albert",
    "Anastazy",
    "Ambroży",
    "Mateusz"
]

const DRILLLEVELS = [
    // overall, the max depth is ~500m, 512?
    // why not make it go to the core?
    {
        name: "Sub-standard",
        durability: 1024,
        speed: 0.125,
        maxDepth: 8,
        // efficiency: 0.1, // 0 to 1, and possibly more?
        efficiency: 1, // 0 to 1, and possibly more?

        // upgrade to the next level
        cost: [
            {type: "resource", id: "coal", amount: 10}
        ],
        // repair to this level (adds to the max actions that the drill can do), takes the same amount of time and energy as the upgrade
        repair: [
            {type: "resource", id: "silicon", amount: 10000}
        ],
        time: 1,
        energy: 1,
    },
    {
        name: "Standard",
        durability: 2048,
        speed: 0.25,
        maxDepth: 32,
        efficiency: 0.2,

        cost: [],
        repair: [
            {type: "resource", id: "coal", amount: 1}
        ],
        time: 10,
        energy: 100,
    },
]





const INTAKES = {
    drills: {
        works: false,
        update: () => updateDrills()
    },
    brush: {
        works: false,
        update: () => updateBrush()
    },
    atmospheric: {
        works: false,
    },
    waterPump: {
        works: false,
    },
}
function changeIntake(intakeID, force = false, forceValue = false) {
    if (force) {
        document.getElementById(`${intakeID}Intake`).checked = forceValue
        INTAKES[intakeID].works = forceValue
    } else {
        let value = Boolean(document.getElementById(`${intakeID}Intake`).checked)
        INTAKES[intakeID].works = value
    }
}

function updateIntakes() {
    for (const [key, value] of Object.entries(INTAKES)) {
        if (value.works) {
            value.update()
        }
    }
}



// gives resources from the sand under the Minee, the Minee must be changing position for it to be working
const BRUSH = {
    
}

function updateBrush() {
    console.log(9)
}






class Drill {
    constructor(nid, level = 0, name = randList(DRILLSNAMES)) {
        this.nid = nid
        this.name = name

        this.level = level
        this.upgradeTime = -1 // -1 if it's not being upgraded/repaired, positive values for actual time of upgrades

        this.unlocked = false
        this.dispatched = 0 // 1 or -1 for when the drill goes up, when stopped, it becomes 0, the drill cannot stop in between the top and bottom

        this.depth = 0
        this.bottomDepth = 0 // maximum depth the drill went to
        this.actions = 0
        this.maxActions = DRILLLEVELS[this.level].durability
    }
}

// give resources from deeper in the crust, the Minee has to be stopped for them to work
let DRILLS = []
let unlockedDrills = 0
let activeDrills = 0 // amount of active drills
let currentDrill = null // first unlocked

function setupDrills() {
    let f = document.createDocumentFragment()

    for (let i = 0; i < DRILLAMOUNT; i++) {
        // setup the object
        DRILLS[i] = new Drill(i, 0)

        let node = document.importNode(document.getElementById("drillTemplate").content, true)

        node.querySelector("div").id = `drill${i}`
        node.querySelector("div").classList.add("invisible")
        node.querySelector("div").addEventListener("click", (e) => select("drill", i))

        f.append(node)
    }

    document.getElementById("drills").replaceChildren(f)

    document.getElementById("drillLevelMax").textContent = DRILLLEVELS.length - 1
}

const DRILLORDER = [5, 10, 6, 9, 1, 14, 7, 8, 2, 13, 4, 11, 0, 15, 3, 12] // the sacred order
// take the drill amount value from the research values and update the drills
function unlockDrills() {
    let drillAmount = RESEARCHVARS.drillsAmount.value
    if (drillAmount > unlockedDrills) {
        for (let i = 0; i < drillAmount; i++) {
            unlockDrill(DRILLORDER[i])
        }

        unlockedDrills = drillAmount
    }
}

function unlockDrill(drillNID) {
    let drill = DRILLS[drillNID]

    // unlock the HTML
    if (!drill.unlocked) {
        document.getElementById(`drill${drillNID}`).classList.remove("invisible")
        drill.unlocked = true
    }
}

function upgradeDrill(drillNID, force = false) {
    let drill = DRILLS[drillNID]

    // force level upgrade
    if (force) {
        upgradeLevel(drillNID)
        return false
    }

    if (drill.actions >= drill.maxActions) {
        // try to repair the drill


        drill.upgradeTime = 0 // start the timer
        select("drill", currentDrill)
    } else {
        // try to upgrade the drill


        drill.upgradeTime = 0 // start the timer
        select("drill", currentDrill)
    }
}

function upgradeLevel(drillNID) {
    let drill = DRILLS[drillNID]
    drill.level++
    document.getElementById(`drill${drillNID}`).querySelector(".level").textContent = drill.level

    message(`Drill #${drillNID} upgraded to level ${drill.level} (${DRILLLEVELS[drill.level].name})`)
}

function dispatchDrill(drillNID) {
    if (POS.isMoving()) {
        message("Can't mine in a moving ground")
        return false
    }

    let drill = DRILLS[drillNID]

    if (drill.dispatched === 1) {
        // un-dispatch the drill
        drill.dispatched = -1
    } else {
        drill.dispatched = 1
        activeDrills++
    }

    select("drill", currentDrill)
}

function displayDrills() {
    for (let i = 0; i < DRILLAMOUNT; i++) {
        if (DRILLS[i].unlocked) {
            displayDrill(i)
        }
    }
}

function displayDrill(drillNID) {
    let drill = DRILLS[drillNID]
    let drillLevel = DRILLLEVELS[drill.level]
    let node = document.getElementById(`drill${drillNID}`)

    node.querySelector(".deep").textContent = drill.depth
    node.querySelector(".actions").textContent = drill.actions

    let status = ""
    if (drill.actions >= drill.maxActions) {
        status = "Destroyed"
    } else {
        if (drill.depth >= 0) {
            status = "Active"
        } else {
            status = "Idle"
        }
    }

    node.querySelector(".status").textContent = status

    // progress bar meaning
    let progress = node.querySelector("progress")
    if (drill.upgradeTime !== -1) {
        // upgrade progress
        progress.max = drillLevel.time
        progress.value = drill.upgradeTime
    } else {
        // depth of the drill
        progress.max = drillLevel.maxDepth
        progress.value = drill.depth
    }
}

function updateDrills() {
    for (let i = 0; i < DRILLAMOUNT; i++) {
        if (DRILLS[i].unlocked) {
            updateDrill(i)
        }
    }
}

// update the properties of the drill
function updateDrill(drillNID) {
    if (POS.isMoving()) return false

    let drill = DRILLS[drillNID]
    let drillLevel = DRILLLEVELS[drill.level]

    // update the position, and also give some resources
    if (drill.depth <= drillLevel.maxDepth) {
        // if the drill drills
        if (drill.dispatched !== 0) {
            drill.depth = Math.min(drill.depth + drill.dispatched * drillLevel.speed, drillLevel.maxDepth)

            if (drill.depth < drillLevel.maxDepth) {
                drill.actions++ // an action is only going down or up

                if (rand() <= drillLevel.efficiency) {
                    // give items based on the biome and depth, but only if the drill drills there for the first time
                    giveDrillResources(drill.depth, false)
                }
            } else {
                if (rand() <= drillLevel.efficiency) {
                    // give items, although less then on the original mining down would
                    giveDrillResources(drill.depth, true)
                }

                drill.depth = drillLevel.maxDepth
            }
        }
    } else if (drill.depth <= 0) {
        // stop the drill!
        drill.depth = 0
        drill.dispatched = 0
        activeDrills--
    }

    // if the drill upgrades itself (or repairs)
    if (drill.upgradeTime >= 0) {
        drill.upgradeTime++

        if (drill.upgradeTime >= drillLevel.time) {
            // actually upgrade or repair
            if (drill.actions >= drill.maxActions) {
                // repair
                drill.maxActions += drillLevel.durability
            } else {
                // upgrade
                upgradeLevel(drillNID)
            }

            drill.upgradeTime = -1
        }
    }
}

// give resources based on the depth
function giveDrillResources(depth, max = false) {
    for (let i = 0; i < POS.ores.length; i++) {
        let ore = POS.ores[i]
        let depositResources = DEPOSITS[ore[0]].drill

        // get a random resource from the possible ones, and give it to the player
        let resource = randWeighted(depositResources)
        let amount = resource.amount
        RESOURCES[resource.id].give(amount)
    }
}