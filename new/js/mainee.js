VERSION = "ALPHA 0.0.1"

/*



*/











class Research {
    /**
     * Represens an upgrade that the player can choose to spend resources on
     * @param {String} name
     * @param {String} desc
     * @param {Array<Objects>} levelsProperties array which sets costs (in materials) and unlocks of each level of the research
     * @param {Number} maxLevel maximum number of research levels, if levelsProperties array's length is smaller than this number, then the last level's properties are scaled accordingly to the researched level. negative value means infinity
     * @param {Array<Number>} pos physical position of the research on the tech tree
     * @param {number} spritePosition position of the sprite in the spritesheet_research.svg
     */
    constructor(name = "", desc = "", quote = "", pos = [0, 0], maxLevel = 1, levelsProperties = [], spritePosition = 0) {
        this.level = 0
        this.name = name
        this.desc = desc
        this.quote = quote

        this.maxLevel = maxLevel
        this.levelsProperties = levelsProperties

        this.pos = pos
        this.unlocked = false // whether or not the user can see the research (and therefore upgrade it)
        this.spritePosition = spritePosition
    }

    isMaxed() {
        if (this.maxLevel > 0 && this.level >= this.maxLevel) {
            return true
        } else {
            return false
        }
    }

    getLevelProperties() {
        // we assume the research is not maxed
        if (this.level < this.levelsProperties.length) {
            // serve the normal properties
            return this.levelsProperties[this.level]
        } else {
            let lastLevel = structuredClone(this.levelsProperties.at(-1))
            let levelDiff = this.level - this.levelsProperties.length

            // invent new levels based on the last defined level
            lastLevel.time   *= 1 + (levelDiff / 3)
            lastLevel.energy *= 1 + (levelDiff / 3)
            lastLevel.cost   = multiplyResources(lastLevel.cost, levelDiff + 1)
            return lastLevel
        }
    }

    // returs a list of all unlocks from this research
    getAllUnlocks() {
        let allUnlocks = []

        for (let i = 0; i < this.levelsProperties.length; i++) {
            let thisLevel = this.levelsProperties[i]
            allUnlocks.push(...thisLevel.unlocks)
        }

        return allUnlocks
    }

    increaseLevel(say) {
        if (this.isMaxed()) {
            return false
        }

        let currentLevel = this.getLevelProperties()
        if (currentLevel.unlocks) {
            giveEffectsList(currentLevel.unlocks)
        }

        this.level++

        // change the displayed level
        let researchNode = document.getElementById(`researchNode_${this.systemicName}`)
        researchNode.querySelector(".researchLvl").textContent = romanize(this.level)

        // if the research just gained max level
        if (this.isMaxed()) {
            researchNode.classList.add("maxed")
        }

        if (say) {
            message(`${this.name} research level ${this.level} completed`)
        }
        return true
    }


    

    static queue = []
    static getMaxQueue() {
        return RESEARCHVARS.researchQueue.value
    }
}

/**
 * Value that can be upgraded by researches. Also, here is where values for other parts of the gam ewill be stored
 */
class ResearchValue {
    constructor(type, baseValue, maxValue = -1, unit = UNIT.number, text) {
        this.type = type
        this.baseValue = baseValue // just as a reminder of where we were
        this.value     = baseValue
        this.maxValue  = maxValue

        this.unit = unit
        this.text = text // how the variable will be displayed

        this.unlocked = false // whether or not the research value has been used, i.e. researched at least once
    }

    add(amount) {
        if (!this.unlocked) {
            this.unlocked = true
            document.getElementById(`researchCumulative_${this.systemicName}`).hidden = false
        }

        this.value += amount
        this.update()
    }

    update() {
        let node = document.getElementById(`researchCumulative_${this.systemicName}`)
        node.querySelector(".amount").textContent = this.value

        // set the overall increase of the value
        let increase = this.value - this.baseValue
        node.querySelector(".increase").textContent = `(${increase >= 0 ? "+" : ""}${increase})`
    }
}

const RESEARCHVARS = {
    // research
    "researchQueue":       new ResearchValue("int", 1, -1, UNIT.number, "Research Queue Length"),

    // rooms
    "farmRoomQueue":       new ResearchValue("int", 1, -1, UNIT.number, "Farm Queue Length"),
    "crusherRoomQueue":    new ResearchValue("int", 1, -1, UNIT.number, "Forge Queue Length"),
    "furnaceRoomQueue":    new ResearchValue("int", 1, -1, UNIT.number, "Forge Queue Length"),
    "forgeRoomQueue":      new ResearchValue("int", 1, -1, UNIT.number, "Forge Queue Length"),

    "assemblyRoomQueue":   new ResearchValue("int", 1, -1, UNIT.number, "Assembly Room Queue Length"),
    "laboratoryRoomQueue": new ResearchValue("int", 1, -1, UNIT.number, "Laboratory Queue Length"),
    "cleanroomRoomQueue":  new ResearchValue("int", 1, -1, UNIT.number, "Cleanroom Queue Length"),
    "fabRoomQueue":        new ResearchValue("int", 1, -1, UNIT.number, "Cleanroom Queue Length"),

    // moving
    "mineeMaxSpeed":       new ResearchValue("real", 15,  -1, UNIT.mPerMin,  "Minee's Maximum Speed"),
    "mineeAcceleration":   new ResearchValue("real", 0.2, -1, UNIT.mPerMin2, "Minee's Acceleration"),
    "mineeDeceleration":   new ResearchValue("real", 0.5, -1, UNIT.mPerMin2, "Minee's Deceleration"),

    // energy
    "energyGeneration":    new ResearchValue("real", 1, -1, UNIT.wPerMin, "Energy generation"),
    "energyMax":           new ResearchValue("int", 1000000, -1, UNIT.wPerMin, "Maximum energy in Storage"),

    // drills
    "drillsAmount":        new ResearchValue("int", 2, 16, UNIT.number, "Amount of Drills"),
}

/**
 * Draws all research variables
 */
function drawResearchVariables() {
    let f = document.createDocumentFragment()

    for (const [key, value] of Object.entries(RESEARCHVARS)) {
        value.systemicName = key
        let node = document.importNode(document.getElementById("researchCumulativeTemplate").content, true)

        node.querySelector("p").id = `researchCumulative_${key}`
        node.querySelector("span").textContent = `${value.text}:`
        node.querySelector(".amount").textContent = value.value
        
        if (value.maxValue !== -1) {
            node.querySelector(".amountMax").hidden = false
            node.querySelector(".amountMaxAmount").textContent = value.maxValue
        }

        if (value.unit !== UNIT.number) {
            node.querySelector(".unit0").textContent = value.unit
            node.querySelector(".unit1").textContent = value.unit
        }

        // set the overall increase of the value
        let increase = value.value - value.baseValue
        node.querySelector(".increase").textContent = `(${increase >= 0 ? "+" : ""}${increase})`
        node.querySelector("p").hidden = true

        f.append(node)
    }

    document.getElementById("researchCumulative").append(f)
}

function updateResearchVariables() {
    for (const [key, value] of Object.entries(RESEARCHVARS)) {
        value.update()
    }
}



function researchLevel(time = 0, energy = 0, cost = [], unlocks = null) {
    return {
        time: time,
        energy: energy,
        cost: cost,
        unlocks: unlocks
    }
}

/**
 * Upgrades, in general
 */
const RESEARCH = {
    "techTree": new Research("Unlock the Tech Tree", "Researches the ability to do research.", "What is a tree?", [0, 0], 1, [
        {
            time: 1,
            energy: 0,
            cost: [
                {type: "resource", id: "coal", amount: 10}
            ],
            unlocks: [
                // {type: "recipe", id: "coalFlattening"},
                {type: "research", id: "endGame", from: "techTree"},
                {type: "research", id: "drills0", from: "techTree"},
            ]
        }
    ], 0),
    "endGame": new Research("End Game", "End the game. I think.", "", [1, -2], -1, [
        {
            time: 1,
            energy: 100000,
            cost: [
                {type: "research", id: "techTree", level: 1}
            ],
            unlocks: null
        }
    ], 1),

    "drills0": new Research("Good Drills", "Unlocks more drills", "", [-2, -2], 3, [
        {
            time: 15,
            energy: 100,
            cost: [
                {type: "research", id: "techTree", level: 1}
            ],
            unlocks: [
                {type: "researchValue", id: "drillsAmount", amount: 2}, // adds 2 drills
            ]
        },
        {
            time: 25,
            energy: 250,
            cost: [
            ],
            unlocks: [
                {type: "researchValue", id: "drillsAmount", amount: 2},
            ]
        },
        {
            time: 50,
            energy: 500,
            cost: [
            ],
            unlocks: [
                {type: "researchValue", id: "drillsAmount", amount: 2},
            ]
        }
    ], 2),
}
// last clicked research
let currentResearch = "techTree"

function setupResearch() {
    for (const [key, value] of Object.entries(RESEARCH)) {
        // add recipes to the room
        value.systemicName = key
    }
}

const RESEARCHCENTER = 2048 // in px
const RESEARCHGRID = 242
function drawResearch() {
    let f = document.createDocumentFragment()

    for (const [key, value] of Object.entries(RESEARCH)) {
        let node = document.importNode(document.getElementById("researchNodeTemplate").content, true)

        node.querySelector("div").id = `researchNode_${value.systemicName}`
        node.querySelector("div").title = `${value.name} Research`
        node.querySelector("img").alt = value.name
        node.querySelector("img").style.objectPosition = `-${value.spritePosition * 128}px 0px`
        node.querySelector(".researchLvl").textContent = romanize(value.level)
        node.querySelector("div").addEventListener("click", (e) => select("research", key))

        // set node on the research tree
        node.querySelector("div").style.left = `${RESEARCHGRID * value.pos[0] + RESEARCHCENTER}px`
        node.querySelector("div").style.top  = `${RESEARCHGRID *-value.pos[1] + RESEARCHCENTER}px`
        node.querySelector("div").hidden = true

        f.append(node)
    }

    document.getElementById("researchNodes").append(f)
}

function scrollToResearch(researchID) {
    let researchNode = document.getElementById(`researchNode_${researchID}`)
    researchNode.scrollIntoView({behavior: "instant", block: "center", inline: "center", container: "all"})
}

function scrollToCurrentResearch() {
    // call the function on the next event loop iteration
    setTimeout(() => scrollToResearch(currentResearch), 0)
}

function queueResearch(researchID) {
    let research = RESEARCH[researchID]
    let currentLevel = research.getLevelProperties()

    // check if research isn't already queued
    if (Research.queue.find((e) => {return e.id === researchID}) !== undefined) {
        message("Research already queued")
        return false
    }

    if (Research.queue.length >= Research.getMaxQueue()) {
        message("Queue full")
        return false
    }

    if (!checkRequirementsList(currentLevel.cost)) {
        message("Insufficient resources!")
        return false
    }

    takeRequirementsList(currentLevel.cost)

    // queueing the next upgrade
    Research.queue.push({
        id: researchID,
        time: 0,
        energy: 0,
    })

    if (Research.queue.length <= 1) {
        // open the html queue
        document.getElementById("researchQueueDetails").open = true
    }

    displayResearchQueue()
    return true
}

function displayResearchQueue() {
    let f = document.createDocumentFragment()

    for (let i = 0; i < Research.queue.length; i++) {
        let queuedResearch = Research.queue[i]
        let research = RESEARCH[queuedResearch.id]
        let currentLevel = research.getLevelProperties()
        let node = document.importNode(document.getElementById("researchNodeQueueTemplate").content, true)

        node.querySelector("div").id = `researchQueue${i}`
        node.querySelector("a").textContent = research.name
        node.querySelector(".level").textContent = research.level + 1
        node.querySelector(".levelMax").textContent = research.maxLevel > -1 ? research.maxLevel : "∞"
        node.querySelector(".time").textContent = queuedResearch.time
        node.querySelector(".timeMax").replaceChildren(getTime(currentLevel.time))
        node.querySelector(".powerUsage").replaceChildren(getEnergy(currentLevel.energy))
        node.querySelector(".percent").textContent = queuedResearch.time / currentLevel.time * 100
        node.querySelector("progress").id = `researchQueueProgress${i}`
        node.querySelector("progress").value = queuedResearch.time
        node.querySelector("progress").max = currentLevel.time
        node.querySelector("div").addEventListener("click", (e) => select("research", queuedResearch.id))

        f.append(node)
    }

    // update statistics
    document.getElementById("researchQueueLength").textContent = Research.queue.length
    document.getElementById("researchQueueMax").textContent = Research.getMaxQueue()

    document.getElementById("researchQueue").replaceChildren(f)
}

/**
 * Updates all values in the research queue
 */
function updateResearchQueue() {
    for (let i = 0; i < Research.queue.length; i++) {
        let queuedResearch = Research.queue[i]
        let research = RESEARCH[queuedResearch.id]
        let currentLevel = research.getLevelProperties()

        let node = document.getElementById(`researchQueue${i}`)
        node.querySelector(".time").textContent = queuedResearch.time
        node.querySelector(".percent").textContent = round(queuedResearch.time / currentLevel.time * 100)
        node.querySelector("progress").value = queuedResearch.time
    }
}

function computeResearchQueue() {
    let deletedContent = false
    for (let i = 0; i < Research.queue.length; i++) {
        let queuedResearch = Research.queue[i]
        let research = RESEARCH[queuedResearch.id]
        let currentLevel = research.getLevelProperties()

        if (queuedResearch.time >= currentLevel.time) {
            // unlock the given researches' effects and delete this queued research
            research.increaseLevel()
            Research.queue.splice(i, 1)

            deletedContent = true
        } else {
            // if (ENERGY.get(currentLevel.energy, "research")) {
                queuedResearch.time++
            // }
        }
    }

    if (deletedContent) {
        displayResearchQueue()
    }
}

function unlockResearch(researchID) {
    let research = RESEARCH[researchID]

    research.unlocked = true
    document.getElementById(`researchNode_${research.systemicName}`).hidden = false
}

/**
 * Draws a link from one research to another
 */
function drawResearchLink(researchID0, researchID1) {
    let research0 = RESEARCH[researchID0]
    let research1 = RESEARCH[researchID1]

    let ax = research0.pos[0]
    let ay = research0.pos[1]
    let bx = research1.pos[0]
    let by = research1.pos[1]

    let dx = ax - bx
    let dy = ay - by
    let l = 4 * Math.hypot(dx, dy)

    let cx = dx / l || 0
    let cy = dy / l || 0

    let line = document.createElementNS("http://www.w3.org/2000/svg", "line")
    line.classList.add("svgResearchLink")
    line.setAttribute("x1", `${RESEARCHGRID * (ax - cx) + 64}px`)
    line.setAttribute("y1", `${RESEARCHGRID *-(ay - cy) + 64}px`)
    line.setAttribute("x2", `${RESEARCHGRID * (bx + cx) + 64}px`)
    line.setAttribute("y2", `${RESEARCHGRID *-(by + cy) + 64}px`)

    document.getElementById("researchEdges").append(line)
}










const DEVSTOP = false
let STOP = true

/**
 * Tick the game
 */
function tick() {
    if (STOP || DEVSTOP) {
        return false
    }

    // increase the time
    runTime()
    displayTime()



    // compute the research queue
    computeResearchQueue()
    // compute all other queues
    computeQueues()

    // update the drills and the brush and other intakes
    updateIntakes()

    // move the minee, and then update the enemies
    moveMinee()
    updateEnemies()



    // CHEATS AS WELL



    // update the energy
    ENERGY.addBase()

    // update content only in the tab the user is currently in
    updateTab(currentTab)

    // reset the energy meters
    ENERGY.reset()
}

window.addEventListener("load", (e) => {
    // initialize values and start the global clock

    setupShortcuts()
    drawTabButtons()
    displayOptions()

    setupResources()
    drawResources()

    setupRooms()
    setupRecipes()
    drawRooms()
    
    setupResearch()
    drawResearch()
    drawResearchVariables()

    setupBiomes()
    moveMinee()
    // POS.setNewTile() // set default tile, Z72

    toggleAcceleration(true)
    updateMineePosition(true) // display the minee properly
    setWantedSpeed()

    displayMapControls()

    
    displayTime()
    displayConnectionButton(false)
    drawColonyRequirements()

    drawStats()
    drawItems()

    displayRelays()
    setupDrills()
    updateDeposits(true)



    // give the starting unlocks
    unlockResearch("techTree")
    RESEARCH.techTree.increaseLevel(false)

    unlockDrills()

    giveItem("Chekhov's gun", false)
    giveItem("Freudian slip", false)
    giveItem("An old calendar", false)



    // straight up CHEATS, man
    giveEverything(100000)
    scheduleConnection()
    // clickDialogButton(0) // testing the main menu
    // clickDialogButton(1) // testing the documentation
    // clickDialogButton(4) // testing the orbital connections
    // clickTabButton(1) // testing the times
    // clickTabButton(2) // testing the positions
    // clickTabButton(3) // testing the drills
    // clickTabButton(4) // test the resources
    // clickTabButton(5) // test the power tab
    // clickTabButton(6) // testing the researches
    // clickTabButton(7) // testing the house
        // pressOption(1) // display debug buttons



    // add event listeners for the static content

    document.getElementById("dateTimeButton").addEventListener("click", (e) => clickTabButton(1))

    // dialog openers
    document.getElementById("dialogButtonMenu").addEventListener("click", (e) => clickDialogButton(0))
    document.getElementById("dialogButtonDocumentation").addEventListener("click", (e) => clickDialogButton(1))
    document.getElementById("connectionButton").addEventListener("click", (e) => clickDialogButton(3))
    
    // dialog closers
    document.getElementById("dialogMainMenuTitle").addEventListener("click", closeCurrent)
    document.getElementById("dialogItemsTitle").addEventListener("click", closeCurrent)
    document.getElementById("dialogConnectionTitle").addEventListener("click", closeCurrent)
    document.getElementById("dialogConversationTitle").addEventListener("click", closeCurrent)
    
    document.getElementById("connectionButtonDeny"  ).addEventListener("click", (e) => {closeCurrent(); denyConnection()})
    document.getElementById("connectionButtonAccept").addEventListener("click", (e) => {clickDialogButton(4); acceptConnection()})

    document.getElementById("dialogConnection").addEventListener("close", (e) => {denyConnection()})

    // opening the selectors
    document.getElementById("positionBiome").addEventListener("click", (e) => selectBiome())
    document.getElementById("mapRefreshButton").addEventListener("click", (e) => refreshSurfaceMap())

    document.getElementById("surfaceMap").addEventListener("click", (e) => clickSurfaceMap(e))

    // closing the selectors
    document.getElementById("resourceName").addEventListener("click", unselectCurrent)
    document.getElementById("recipeName"  ).addEventListener("click", unselectCurrent)
    document.getElementById("researchName").addEventListener("click", unselectCurrent)
    document.getElementById("biomeName"   ).addEventListener("click", unselectCurrent)
    document.getElementById("drillName"   ).addEventListener("click", unselectCurrent)
    document.getElementById("mapSelectorName").addEventListener("click", unselectCurrent)
    document.getElementById("depositSelectorName").addEventListener("click", unselectCurrent)
    document.getElementById("enemySelectorName").addEventListener("click", unselectCurrent)

    // queuing
    document.getElementById("queueRecipe"    ).addEventListener("click", (e) => queue(e.target.getAttribute("data-to-queue")))
    document.getElementById("recipeMake"     ).addEventListener("click", (e) => RECIPES[e.target.getAttribute("data-to-make")].resolve())

    document.getElementById("queueResearch"  ).addEventListener("click", (e) => queueResearch(e.target.getAttribute("data-to-queue")))
    document.getElementById("researchUpgrade").addEventListener("click", (e) => RESEARCH[e.target.getAttribute("data-to-queue")].increaseLevel())

    document.getElementById("drillUpgradeNow").addEventListener("click", (e) => upgradeDrill(e.target.getAttribute("data-to-upgrade"), true))
    document.getElementById("drillUpgrade"   ).addEventListener("click", (e) => upgradeDrill(e.target.getAttribute("data-to-upgrade")))
    document.getElementById("drillDispatch"  ).addEventListener("click", (e) => dispatchDrill(e.target.getAttribute("data-to-dispatch")))

    document.getElementById("dialogConversationButtons").addEventListener("click", (e) => clickDialogueButton(e.target))

    // positioning
    document.getElementById("trackControl" ).addEventListener("click",  (e) => toggleAcceleration())
    document.getElementById("track0Control").addEventListener("change", (e) => setWantedSpeed())
    document.getElementById("track1Control").addEventListener("change", (e) => setWantedSpeed())

    // console & text inputs
    document.getElementById("consoleCopy" ).addEventListener("click", (e) => messageCopy())
    document.getElementById("consoleCommand").addEventListener("change", (e) => messageUser())

    document.getElementById("consoleCommand").addEventListener("focus", (e) =>   lockKeyDetection())
    document.getElementById("consoleCommand").addEventListener("blur",  (e) => unlockKeyDetection())

    document.getElementById("storageTextInput").addEventListener("change", (e) => displayFilteredResources())

    document.getElementById("recipeAmount").addEventListener("focus", (e) =>   lockKeyDetection())
    document.getElementById("recipeAmount").addEventListener("blur",  (e) => unlockKeyDetection())

    document.getElementById("storageTextInput").addEventListener("focus", (e) =>   lockKeyDetection())
    document.getElementById("storageTextInput").addEventListener("blur",  (e) => unlockKeyDetection())

    document.getElementById("storageOptionsToggle").addEventListener("click", (e) => toggleSearchOptions())

    // items on the shelves
    document.getElementById("cabinShelves").addEventListener("click", (e) => displayItem(e.target.getAttribute("data-to-show")))

    // system objects
    document.getElementById("systemObjectPuff-68b").addEventListener("click", (e) => select("systemObject", "Puff-68b"))
    document.getElementById("systemObjectPuffie"  ).addEventListener("click", (e) => select("systemObject", "Puffie"))
    document.getElementById("systemObjectPuffy"   ).addEventListener("click", (e) => select("systemObject", "Puffy"))
    document.getElementById("systemObjectPuffly"  ).addEventListener("click", (e) => select("systemObject", "Puffly"))

    // minee map links
    document.getElementById("mineeMapAntennae" ).addEventListener("click", (e) => clickTabButton(2))
    document.getElementById("mineeMapDrills"   ).addEventListener("click", (e) => clickTabButton(3))
    document.getElementById("mineeMapBrush"    ).addEventListener("click", (e) => clickTabButton(3))
    document.getElementById("mineeMapResourceStorage").addEventListener("click", (e) => clickTabButton(4))
    document.getElementById("mineeMapResourceOutput" ).addEventListener("click", (e) => clickTabButton(1))
    document.getElementById("mineeMapTracks"   ).addEventListener("click", (e) => clickTabButton(2))
    document.getElementById("mineeMapWeapons"  ).addEventListener("click", (e) => clickTabButton(2))
    document.getElementById("mineeMapResearch" ).addEventListener("click", (e) => clickTabButton(6))
    document.getElementById("mineeMapFarm"     ).addEventListener("click", (e) => clickTabButton(4))
    document.getElementById("mineeMapGenerator").addEventListener("click", (e) => clickTabButton(5))
    document.getElementById("mineeMapRadar"    ).addEventListener("click", (e) => clickTabButton(2))
    // document.getElementById("mineeMapHouse"    ).addEventListener("click", (e) => clickTabButton(7))

    // resource intakes
    document.getElementById("drillsIntake").addEventListener("click", (e) => changeIntake("drills"))
    document.getElementById("drillsIntake").addEventListener("click", (e) => changeIntake("brush"))
    document.getElementById("drillsIntake").addEventListener("click", (e) => changeIntake("atmospheric"))
    document.getElementById("drillsIntake").addEventListener("click", (e) => changeIntake("waterPump"))


    // set the main loop
    setInterval(tick, 1000)

    // signalize the start of the game
    mineeBoot()

    document.getElementById("versionNumber").textContent = VERSION
})

// console.log = Math.log // both are logs, I guess