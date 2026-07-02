


var currentTab = 0

/**
 * Sets all informations about the navbar-openable tabs
 * Also, only the tabs will ever have shortcuts to them
 */
const TABS = [
    {
        // the zeroeth tab
        name: null,
        symbol: "",
        shortcut: "Space",

        sidebar: "emptySide",
        mainbar: "emptyMain",
    },
    {
        name: "Time / Calendar",
        symbol: "T",
        shortcut: "'",

        // IDs of HTML elements which will be shown in the main and #sidebar
        sidebar: "timekeeping",
        mainbar: "systemMap",
        update: () => {
            displayTimeTab()
            drawSystemObjects()
        }
    },
    {
        // first "real" tab
        name: "Position / Coordinates",
        symbol: "P",
        shortcut: "c",

        sidebar: "position",
        mainbar: "tileMap",
        open: () => {
            setWantedSpeed()
            displayZone()
        },
        update: () => {
            updateMineeSpeed()
            updateMap()
            displayZone()
        }
    },
    {
        name: "Extraction / Drills",
        symbol: "E",
        shortcut: "e",

        sidebar: "brushing",
        mainbar: "drilling",
        open: () => {
            unlockDrills()
            displayDrills()
        },
        update: () => {
            displayDrills()
            updateDeposits()
        }
    },
    {
        name: "Resources / Recipes",
        symbol: "R",
        shortcut: "r",

        sidebar: "storage",
        mainbar: "manufacturing",
        update: () => {
            displayResources() // show all resources
            updateQueues()
        },
    },
    {
        name: "Generator / Power",
        symbol: "G",
        shortcut: "g",

        sidebar: "power",
        mainbar: "generator",
        update: () => {
            displayEnergy()
        }
    },
    {
        name: "Research / Development",
        symbol: "D",
        shortcut: "x",

        sidebar: "development",
        mainbar: "research",
        open: () => {
            scrollToCurrentResearch()
        },
        update: () => {
            updateResearchQueue()
        }
    },
    {
        name: "House / Cabin",
        symbol: "H",
        shortcut: "h",

        sidebar: "cabin",
        mainbar: "minee"
    }
]

/**
 * Initializes the buttons, should be called only once
 */
function drawTabButtons() {
    let c = document.createElement("div")
    c.classList.add("tabButtonList", "flex")

    // start loop at 2 because the time tab has it's own button
    for (let i = 2; i < TABS.length; i++) {
        let tab = TABS[i]

        let button = document.createElement("button")
        button.id = `tabButton${i}`
        button.title = `${tab.name} [${tab.shortcut}], [${i - 1}]`
        button.textContent = `${tab.symbol}`

        button.classList.add("tabButton")

        // sets button-specific behaviour to be opening the ith tab
        button.addEventListener("click", (e) => clickTabButton(i))

        c.append(button)
    }

    document.getElementById("tabButtons").replaceChildren(c)
}

/**
 * @param {Number} i Which tab to show in the <main>
 */
function showTab(i) {
    let tab = TABS[i]
    document.getElementById(tab.mainbar).hidden = false
    document.getElementById(tab.sidebar).hidden = false

    if (i >= 2) {
        // button
        document.getElementById(`tabButton${i}`).classList.add("selected")
    }
}

/**
 * @param {Number} i Which tab to hide from the <main>
 */
function hideTab(i) {
    let tab = TABS[i]
    document.getElementById(tab.mainbar).hidden = true
    document.getElementById(tab.sidebar).hidden = true

    if (i >= 2) {
        // button
        document.getElementById(`tabButton${i}`).classList.remove("selected")
    }
}

function clickTabButton(i) {
    // hide current tab
    hideTab(currentTab)

    // figure out which tab to show
    if (i !== currentTab) {
        currentTab = i

        // execute the tab function
        TABS[i].open?.()
    } else {
        currentTab = 0
    }

    showTab(currentTab) // show another tab
    updateTab(currentTab) // update the tab
}

function updateTab(i) {
    TABS[i].update?.()
}





let currentSelector = undefined
const SELECTORS = {
    "resource": {
        f: (resourceNID) => {
            let resource = RESOURCESbyNID[resourceNID]

            let selector = document.getElementById("resourceSelector")
            selector.querySelector("#resourceName").textContent = resource.name
            selector.querySelector("#resourceAmount").replaceChildren(amountInUnits(resource.amount, resource.unit))
            selector.querySelector("#resourceMass").textContent = round(resource.mass * resource.amount / 1000)
            selector.querySelector("#resourceUnitMass").textContent = round(resource.mass / 1000)
            selector.querySelector("#resourceUnit").textContent = resource.unit
            selector.querySelector("#resourceChemicalFormula").innerHTML = resource.formula // innerHTML for easy <sub> tags
            selector.querySelector("#resourceDesc").textContent = resource.desc

            // outputs and inputs
            selector.querySelector("#resourceRecipesInput").replaceChildren(getHTMLRequirementsList(resource.inputsIn))
            selector.querySelector("#resourceRecipesOutput").replaceChildren(getHTMLRequirementsList(resource.outputsIn))
        }
    },
    "recipe": {
        f: (recipeID) => {
            let recipe = RECIPES[recipeID]

            let selector = document.getElementById("recipeSelector")
            selector.querySelector("#recipeName").textContent = recipe.name
            selector.querySelector("#recipeRoom").textContent = recipe.room.name
            selector.querySelector("#recipeTime").replaceChildren(getTime(recipe.time))
            selector.querySelector("#recipeEnergy").replaceChildren(getEnergy(recipe.energy))
            selector.querySelector("#recipeDesc").innerHTML = recipe.desc

            // add the lists of inputs and outputs
            selector.querySelector("#recipeInputs").replaceChildren(getHTMLRequirementsList(recipe.inputs))
            selector.querySelector("#recipeOutputs").replaceChildren(getHTMLEffectsList(recipe.outputs))

            let queueButton = selector.querySelector("#queueRecipe")
            if (recipe.unlocked) {
                queueButton.disabled = false
                queueButton.textContent = `Queue ${recipe.room.verb}`
            } else {
                queueButton.disabled = true
                queueButton.textContent = "Queueing Disabled"
            }
            queueButton.setAttribute("data-to-queue", recipe.systemicName)
            selector.querySelector("#recipeMake").setAttribute("data-to-make", recipe.systemicName)
        }
    },
    "research": {
        f: (researchID) => {
            let research = RESEARCH[researchID]

            let selector = document.getElementById("researchSelector")
            selector.querySelector("#researchName").textContent = research.name
            selector.querySelector("#researchLevel").textContent = research.level
            selector.querySelector("#researchMaxLevel").textContent = research.maxLevel > -1 ? research.maxLevel : "∞"
            selector.querySelector("#researchDesc").textContent = research.desc

            if (research.quote) {
                selector.querySelector("#researchQuote").hidden = false
                selector.querySelector("#researchQuote").textContent = research.quote
            } else {
                selector.querySelector("#researchQuote").hidden = true
            }

            if (research.unlocked) {
                selector.querySelector("#queueResearch").disabled = false
                selector.querySelector("#queueResearch").textContent = "Queue Research"
            } else {
                selector.querySelector("#queueResearch").disabled = true
                selector.querySelector("#queueResearch").textContent = "Queueing Disabled"
            }

            if (research.isMaxed()) {
                // hide inputs
                selector.querySelector("#researchNotMaxed").hidden = true
                selector.querySelector("#queueResearch").disabled = true
                selector.querySelector("#queueResearch").textContent = "Research Maxed"

                // get all effects of the research
                selector.querySelector("#researchEffects").replaceChildren(getHTMLEffectsList(research.getAllUnlocks()))
            } else {
                // add inputs
                let levelProperties = research.getLevelProperties()
                selector.querySelector("#researchNotMaxed").hidden = false
                selector.querySelector("#researchTime").replaceChildren(getTime(levelProperties.time))
                selector.querySelector("#researchEnergy").replaceChildren(getEnergy(levelProperties.energy))
                selector.querySelector("#researchInputs").replaceChildren(getHTMLRequirementsList(levelProperties.cost))
                selector.querySelector("#researchEffects").replaceChildren(getHTMLEffectsList(levelProperties.unlocks))
            }

            selector.querySelector("#researchUpgrade").setAttribute("data-to-queue", research.systemicName)
            selector.querySelector("#queueResearch").setAttribute("data-to-queue", research.systemicName)

            currentResearch = research.systemicName
        }
    },
    "biome": {
        f: (biomeNID) => {
            let biome = BIOMESbyNID[biomeNID]

            let selector = document.getElementById("biomeSelector")
            selector.querySelector("#biomeName").textContent = biome.name
            selector.querySelector("#biomeDesc").innerHTML = biome.desc
            selector.querySelector("#biomeAvgTemp").textContent = biome.avgTemp

            // resource deposits
            selector.querySelector("#biomeSoil").replaceChildren(getHTMLEffectsList([biome.soil]))
            selector.querySelector("#biomeDeposits").replaceChildren(getHTMLEffectsList(biome.deposits))
        }
    },
    "systemObject": {
        f: (systemObjectID) => {
            let obj = SYSTEMOBJECTS[systemObjectID]

            let selector = document.getElementById("systemObjectSelector")
            selector.querySelector("#systemObjectName").textContent = systemObjectID
            selector.querySelector("#systemObjectType").textContent = obj.type
            selector.querySelector("#systemObjectDesc").innerHTML = obj.desc
        }
    },
    "drill": {
        f: (drillNID) => {
            let drill = DRILLS[drillNID]
            let drillLevel = DRILLLEVELS[drill.level]

            let selector = document.getElementById("drillSelector")
            selector.querySelector("#drillNID").textContent = drill.nid
            selector.querySelector("#drillLevelNum").textContent = drill.level
            selector.querySelector("#drillLevel").textContent = drillLevel.name
            selector.querySelector("#drillSpeed").textContent = drillLevel.speed
            selector.querySelector("#drillDepth").textContent = drillLevel.maxDepth
            selector.querySelector("#drillDurability").textContent = drill.maxActions
            selector.querySelector("#drillDurabilityUsed").textContent = drill.maxActions - drill.actions
            selector.querySelector("#drillEfficiency").textContent = 100 * drillLevel.efficiency

            selector.querySelector("#drillUpgradeTime").replaceChildren(getTime(drillLevel.time))
            selector.querySelector("#drillUpgradeEnergy").replaceChildren(getEnergy(drillLevel.energy))



            selector.querySelector("#drillDispatch").disabled = true
            selector.querySelector("#drillUpgrade").disabled = true

            let destroyed = drill.actions >= drillLevel.durability
            if (destroyed) {
                // if the drill is broken, have an option to repair it
                selector.querySelector("#drillWorkType").textContent = "Repair"
                selector.querySelector("#drillUpgrade").textContent = "Repair Drill"
                selector.querySelector("#drillUpgradeCost").replaceChildren(getHTMLRequirementsList(drillLevel.repair))
            } else {
                selector.querySelector("#drillWorkType").textContent = "Upgrade"
                selector.querySelector("#drillUpgrade").textContent = "Upgrade Drill"
                selector.querySelector("#drillUpgradeCost").replaceChildren(getHTMLRequirementsList(drillLevel.cost))

                selector.querySelector("#drillUpgrade").disabled = false
            }

            if (drill.dispatched === 0) {
                selector.querySelector("#drillUpgrade").title = ""
                selector.querySelector("#drillDispatch").textContent = "Dispatch Drill"
                selector.querySelector("#drillDispatch").disabled = false
            } else {
                selector.querySelector("#drillUpgrade").title = "Dispatched drills cannot be upgraded"
                selector.querySelector("#drillDispatch").textContent = "Secure Drill"
                selector.querySelector("#drillDispatch").disabled = false

                selector.querySelector("#drillUpgrade").disabled = true
            }

            if (drill.upgradeTime !== -1) {
                if (destroyed) {
                    selector.querySelector("#drillUpgrade").textContent = "Repairing Drill"
                    selector.querySelector("#drillUpgrade").disabled = true
                } else {
                    selector.querySelector("#drillUpgrade").textContent = "Upgrading Drill"
                    selector.querySelector("#drillUpgrade").disabled = true
                }

                selector.querySelector("#drillDispatch").disabled = true
            }


            selector.querySelector("#drillUpgradeNow").setAttribute("data-to-upgrade", drill.nid)
            selector.querySelector("#drillUpgrade").setAttribute("data-to-upgrade", drill.nid)
            selector.querySelector("#drillDispatch").setAttribute("data-to-dispatch", drill.nid)

            currentDrill = drillNID
        }
    },
    "deposit": {
        f: (depositID) => {
            let deposit = DEPOSITS[depositID]

            let selector = document.getElementById("depositSelector")
            selector.querySelector("#depositSelectorName").style.backgroundColor = deposit.color
            selector.querySelector("#depositSelectorName").textContent = deposit.name
            selector.querySelector("#depositSelectorDrill").replaceChildren(getHTMLEffectsList(deposit.drill))
            selector.querySelector("#depositSelectorBrush").replaceChildren(getHTMLEffectsList(deposit.brush))
        }
    },
    "enemy": {
        f: (enemyNID) => {
            let enemy = ENEMYTYPES[enemyNID]

            let selector = document.getElementById("enemySelector")
            selector.querySelector("#enemySelectorName").textContent = enemy.name

            // set the detection range
            setMapRange(enemy.detection)
            selector.querySelector("#enemySlow").textContent = enemy.slowdown * 100
            selector.querySelector("#enemySize").textContent = `${enemy.size[0] / 100 * TILESIZE}–${enemy.size[1] / 100 * TILESIZE}`
            selector.querySelector("#enemyRange").textContent = enemy.detection / 100 * TILESIZE
            selector.querySelector("#enemySpeed").textContent = enemy.speed * TILESIZE * 10 // ^ + conversion from km to m

            // enemy img
            selector.querySelector("#enemyImg").src = `./img/enemies/${enemy.img}`
            selector.querySelector("#enemyImg").alt = enemy.name
            selector.querySelector("#enemyImg").title = enemy.name

            selector.querySelector("#enemySelectorName").style.backgroundColor = enemy.color
        }
    },
    "map": {
        f: ([x, y]) => {
            let selector = document.getElementById("mapSelector")

            let angleHorizontal = round(getAngleX(POS.zoneX, POS.tileX, x))
            let angleVertical   = round(getAngleY(POS.zoneY, POS.tileY, y))

            selector.querySelector("#mapSelectorPositionX").textContent = angleHorizontal
            selector.querySelector("#mapSelectorPositionY").textContent = angleVertical

            selector.querySelector("#mapSelectorPositionXletter").textContent = angleHorizontal < 0 ? "W" : "E"
            selector.querySelector("#mapSelectorPositionYletter").textContent = angleVertical   < 0 ? "S" : "N"

            // distance to the Minee
            selector.querySelector("#mapSelectorDistance").textContent = round(Math.hypot(POS.x - x, POS.y - y) * 1000)

            // deposits and enemies in the clicked position
            selector.querySelector("#mapSelectorResourceDeposits").replaceChildren(getDepositsList(deposits(x, y)))
            selector.querySelector("#mapSelectorEnemies").replaceChildren(getEnemiesList(enemies(x, y)))
        }
    },
    
}

/**
 * Shows given information in the #selector
 */
function select(type, info) {
    if (currentSelector !== undefined) {
        unselect(currentSelector)
    }

    // set values in the selector
    SELECTORS[type].f?.(info)

    currentSelector = type
    showSelected(currentSelector)
}

function showSelected(type) {
    document.getElementById(`${type}Selector`).hidden = false
}

function unselect(type) {
    hideMapRange()
    document.getElementById(`${type}Selector`).hidden = true
}

function unselectCurrent() {
    unselect(currentSelector)
}

function selectElement(n) {
    select("resource", n - 1) // hydrogen is 0, even though it's 1, so n-1
}





function pause()   {STOP = true; document.getElementById("pause").textContent = "!"}
function unpause() {STOP = false;document.getElementById("pause").textContent = ""}

let currentDialog = undefined
const DIALOGS = [
    {
        dialog: "dialogMainMenu",
        open: () => {
            updateStats()
            displayMMM()
        }
    },
    {
        dialog: "dialogDocumentation",
    },
    {
        dialog: "dialogItems",
    },
    {
        dialog: "dialogConnection",
        open: () => {
            displayConnectionDialog()
        }
    },
    {
        dialog: "dialogConversation",
        open: () => {
            displayColony()
        },
        close: () => {
            TIME.dialogue = null // reset the dialogue
        }
    }
]

function closeDialog(i) {
    if (i === undefined) {
        return false
    }

    DIALOGS[i].close?.()

    let id = DIALOGS[i].dialog
    document.getElementById(id).close()
    currentDialog = undefined

    // unpause() // will be unpaused by the fired "close" event
    return true
}

function closeCurrent() {
    closeDialog(currentDialog)
    unpause()
}

function showDialog(i) {
    pause()

    STATS.menusOpened.add(1)

    // execute on opening
    DIALOGS[i].open?.()

    let id = DIALOGS[i].dialog
    document.getElementById(id).showModal()
    currentDialog = i
}

function clickDialogButton(i) {
    closeCurrent()
    showDialog(i)
}






let keyLock = false

function lockKeyDetection() {
    keyLock = true
}

function unlockKeyDetection() {
    keyLock = false
}

let SHORTCUTS = {}
/**
 * links a key name to a tab name
 */
function setupShortcuts() {
    for (let i = 0; i < TABS.length; i++) {
        let tab = TABS[i]
        SHORTCUTS[tab.shortcut] = i
    }
}

function pressShortcut(key) {
    if (SHORTCUTS[key] >= 0) {
        clickTabButton(SHORTCUTS[key])
        return true
    }

    return false
}

// process shortcuts
window.addEventListener("keyup", (event) => {
    if (keyLock) return false

    // press tab shortcuts
    if (pressShortcut(event.key)) return false

    // press other shortcuts
    switch (event.key) {
        case "`": {if (currentDialog === undefined) {clickDialogButton(0)} else {closeCurrent()}; break}
        case "0": {if (currentDialog === undefined) {clickDialogButton(1)} else {closeCurrent()}; break}

        // stopping the time
        case "=": {STOP ? unpause() : pause(); break}

        // normal tabs
        case "1": {clickTabButton(2); break}
        case "2": {clickTabButton(3); break}
        case "3": {clickTabButton(4); break}
        case "4": {clickTabButton(5); break}
        case "5": {clickTabButton(6); break}
        case "6": {clickTabButton(7); break}
    }

    return false
})