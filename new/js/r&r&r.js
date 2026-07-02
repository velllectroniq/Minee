/**
 * Resources & Rooms & Recipes
 */



const SPRITEpx = 16 // px
const SPRITESHEETSIZE = 128
const SPRITESHEETpx = SPRITEpx * SPRITESHEETSIZE
const SSS = SPRITESHEETSIZE

const UNIT = {
    number: "×",
    kg:     "kg",
    litre:  "l",
    metre3: "m³",
    mol:   "mol", // kilo mol

    // time units
    minute: "min",
    hour:   "h",

    // physical units
    mPerMin:  "m/min",
    mPerMin2: "m/min²",
    wPerMin:  "W/min"
}

class Resource {
    /**
     * @param {String} name 
     * @param {String} desc 
     * @param {String} formula the chemical formula of this element, molecule or compound
     * @param {String} unit what are the units in which this resource is represented in?
     * @param {Number} spritePosition the position of this resource's sprite in the spritesheet
     */
    constructor(name = "", desc = "", formula = "", unit = UNIT.number, spritePosition = -1, mass = 0) {
        this.name = name
        this.desc = desc
        this.formula = formula // chemical
        this.mass = mass // of one mol/unit of that thing, in g
        this.unit = unit

        this.amount = [0] // quality?
        this.maxAmount = Infinity 
        this.unlocked = false // whether or not the user _had_ or has any of the resource, this dictates whether or not to show it in the list of available resources

        // resource's lists of recipes
        this.inputsIn  = []
        this.outputsIn = []

        this.spritePosition = spritePosition
    }

    give(amount) {
        this.amount[0] += amount

        if (!this.unlocked) {
            this.unlocked = true

            document.getElementById(`resource${this.systemicName}_p`).hidden = false
        }

        if (this.amount > this.maxAmount) {
            this.amount = this.maxAmount
        }
    }
}


/**
 * Reseources
 */
const RESOURCES = {
    // elements
    "hydrogen": new Resource("Hydrogen Gas", "The most abundant gas", "H<sub>2</sub>", UNIT.mol, 1, 2.016),

    "carbon": new Resource("Carbon", "Useful chemical element, makes up the base of most organic structures around the planet.", "C", UNIT.mol, 6, 12.011), // graphite
    "oxygen": new Resource("Oxygen Gas", "", "O<sub>2</sub>", UNIT.mol, 8, 15.999),
    "silicon": new Resource("Silicon", "Abundant, brittle non-metal useful in electronics.", "Si", UNIT.mol, 14, 28.085),
    "chlorine": new Resource("Chlorine Gas", "", "Cl<sub>2</sub>", UNIT.mol, 17, 35.45),
    "sulfur": new Resource("Sulfur", "Bright crystalline solid. When in it's pure form, it doesn't smell at all.", "S<sub>8</sub>", UNIT.mol, 16, 32.06),

    "iron": new Resource("Iron", "", "Fe", UNIT.mol, 26, 55.845),
    "copper": new Resource("Copper", "Abundant and easily formed, highly conductive metal.", "Cu", UNIT.mol, 29, 63.546),



    // ores and natural resources
    "coal": new Resource("Coal", "High purity anthracite.", "C, H, S, O, N", UNIT.mol, SSS + 6, 13),
    "graphene": new Resource("Graphene", "Flat Carbon", "C", UNIT.mol, 2*SSS + 6, 12.011),
    "coalCoke": new Resource("Coal Coke", "", "C", UNIT.mol, 3*SSS + 6, 12.011),
    "carbonDioxide": new Resource("Carbon Dioxide", "", "CO<sub>2</sub>", UNIT.mol, 2*SSS, 44.009),

    "water": new Resource("Water", "", "H<sub>2</sub>O", UNIT.mol, SSS + 8, 18.015),
    "seawater": new Resource("Seawater", "4% Mass Salinity, 1 in 78 molecules is a salt", "H<sub>2</sub>O, NaCl", UNIT.mol, 2*SSS + 8, 1/78 * 58.44 + 77/78 * 18.015),
    "undistilledWater": new Resource("Undistilled Water", "", "H<sub>2</sub>O", UNIT.mol, 3*SSS + 8, 18.015),
    "steam": new Resource("Steam", "Hot water, used in the production of energy", "H<sub>2</sub>O", UNIT.mol, 4*SSS + 8, 18.015),

    "sodiumHydroxide": new Resource("Sodium Hydroxide", "", "NaOH", UNIT.mol, SSS + 11, 39.997),

    "silicaSand": new Resource("Silica Sand", "", "SiO<sub>2</sub>", UNIT.mol, SSS + 14, 60.083),
    "silicaSandstone": new Resource("Silica Sandstone", "", "SiO<sub>2</sub>", UNIT.mol, 2*SSS + 14, 60.083),
    "policrystallineSilicon": new Resource("Policrystalline Silicon", "", "Si", UNIT.mol, 3*SSS + 14, 28.085),
    "siliconBoule": new Resource("Silicon Boule", "Monocrystalline Silicon Boule", "Si", UNIT.number, 4*SSS + 14, 100000),
    "rawSiliconWafer": new Resource("Raw Silicon Wafer", "Monocrystalline Silicon Wafer, 150μm wide, unprepared", "Si", UNIT.number, 5*SSS + 14, 200),

    // mass salinity refers to g/kg, e.g. 25% salinity means 250g/1kg of substance
    "brine": new Resource("Brine", "25% Mass Salinity, 1 in 10 molecules is a salt", "H<sub>2</sub>O, NaCl", UNIT.mol, SSS + 17, 1/10 * 58.44 + 9/10 * 18.015),
    "hydrogenChloride": new Resource("Hydrogen Chloride", "", "HCl", UNIT.mol, 2*SSS + 17, 36.458),
    "tetrachlorosilane": new Resource("Tetrachlorosilane", "", "SiCl<sub>4</sub>", UNIT.mol, SSS, 169.885),

    "hematite": new Resource("Hematite", "", "Fe<sub>2</sub>O<sub>3</sub>", UNIT.mol, SSS + 26, 159.687),
    "ferrosilicon": new Resource("Ferrosilicon", "", "Fe<sub>2</sub>Si<sub>15</sub>", UNIT.mol, 2*SSS + 26, 532.965),

    "malachite": new Resource("Malachite", "", "Cu<sub>2</sub>CO<sub>3</sub>(OH)<sub>2</sub>", UNIT.mol, SSS + 29, 221.114),
}

/**
 * Resources by ID
 */
const RESOURCESbyNID = []
function setupResources() {
    for (const [key, value] of Object.entries(RESOURCES)) {
        // add to the resources by ID array
        value.nid = RESOURCESbyNID.length
        value.systemicName = key
        RESOURCESbyNID.push(value)
    }
}

function giveEverything(amount) {
    for (const [key, value] of Object.entries(RESOURCES)) {
        value.give(amount)
    }
}

/**
 * Draw all resources, but all of them start hidden
 */
function drawResources() {
    let list = document.createDocumentFragment()

    for (let i = 0; i < RESOURCESbyNID.length; i++) {
        let resource = RESOURCESbyNID[i]

        let node = document.importNode(document.getElementById("listItemTemplate").content, true)

        node.querySelector("img").alt = resource.name
        node.querySelector("img").style.objectPosition = `-${(resource.spritePosition * SPRITEpx) % SPRITESHEETpx}px -${Math.floor(resource.spritePosition / SPRITESHEETSIZE) * SPRITEpx}px`
        node.querySelector("span").id = `resource${resource.systemicName}Amount`
        node.querySelector("span").textContent = resource.amount
        node.querySelector(".small").textContent = `${resource.unit} of `
        node.querySelector("a").textContent = resource.name
        node.querySelector("p").id = `resource${resource.systemicName}_p`
        node.querySelector("p").addEventListener("click", (e) => {select("resource", i)})

        node.querySelector("p").hidden = true // hide the p
        list.append(node)
    }

    document.getElementById("storageList").append(list)
}

function updateAvailableResources() {
    for (let i = 0; i < RESOURCESbyNID.length; i++) {
        let resource = RESOURCESbyNID[i]
        if (resource.unlocked) {
            document.getElementById(`resource${resource.systemicName}_p`).hidden = false
        }
    }
}

function displayResources() {
    for (let i = 0; i < RESOURCESbyNID.length; i++) {
        let resource = RESOURCESbyNID[i]
        document.getElementById(`resource${resource.systemicName}Amount`).textContent = round(resource.amount[0])
    }
}

function displayFilteredResources() {
    let inputText = document.getElementById("storageTextInput").value.toUpperCase()
    let filters = divideIntoArguments(inputText)

    // reset resources if there are none
    if (filters.length === 0) {
        updateAvailableResources()
        return false
    }

    for (let i = 0; i < RESOURCESbyNID.length; i++) {
        let resource = RESOURCESbyNID[i]
        if (resource.unlocked) {
            let upperName = resource.name.toUpperCase()
            let isAnyFilterInName = filters.some((e) => {return upperName.includes(e)})

            if (isAnyFilterInName) {
                document.getElementById(`resource${resource.systemicName}_p`).hidden = false
                continue
            }

            document.getElementById(`resource${resource.systemicName}_p`).hidden = true
        }
    }
}

function clearFilters() {
    document.getElementById("storageTextInput").value = ""
    updateAvailableResources()
}

function toggleSearchOptions() {
    if (document.getElementById("storageOptions").hidden) {
        document.getElementById("storageOptions").hidden = false
    } else {
        document.getElementById("storageOptions").hidden = true
    }
}

/**
 * Multiplies all values of resources by n
 */
function multiplyResources(resourceList, n) {
    let newList = structuredClone(resourceList)

    for (let i = 0; i < resourceList?.length; i++) {
        newList[i].amount = Math.floor(n * resourceList[i].amount)
    }

    return newList
}














/**
 * How different things react withh different types of objects
 * Most basic use case of a typed object, i.e. {type: "...", ...} is being used as a requirement/reward of something, for example research
 */
const TYPES = {
    "resource": {
        give: (effect) => {
            let resource = RESOURCES[effect.id]
            resource.give(effect.amount)
        },
        req: (requirement) => {
            let resource = RESOURCES[requirement.id]
            let node = document.importNode(document.getElementById("listItemTemplate").content, true)

            node.querySelector("img").alt = resource.name
            node.querySelector("img").style.objectPosition = `-${(resource.spritePosition * SPRITEpx) % SPRITESHEETpx}px -${Math.floor(resource.spritePosition / SPRITESHEETSIZE) * SPRITEpx}px`
            node.querySelector("span").textContent = round(requirement.amount)
            node.querySelector(".small").textContent = `${resource.unit} of `
            node.querySelector("a").textContent = resource.name
            node.querySelector("p").addEventListener("click", (e) => select("resource", resource.nid))

            return node
        },
        eff: (requirement) => {
            let resource = RESOURCES[requirement.id]
            let node = document.importNode(document.getElementById("listItemTemplate").content, true)

            node.querySelector("img").alt = resource.name
            node.querySelector("img").style.objectPosition = `-${(resource.spritePosition * SPRITEpx) % SPRITESHEETpx}px -${Math.floor(resource.spritePosition / SPRITESHEETSIZE) * SPRITEpx}px`
            node.querySelector("span").textContent = round(requirement.amount)
            node.querySelector(".small").textContent = `${resource.unit} of `
            node.querySelector("a").textContent = resource.name
            node.querySelector("p").addEventListener("click", (e) => select("resource", resource.nid))

            return node
        },
        /**
         * Returns whether or not there is a sufficient amount of resources
         */
        check: (requirement) => {
            let resource = RESOURCES[requirement.id]
            return resource.amount[0] >= requirement.amount
        },
        /**
         * Gets the given resources (i.e. subtracts them from the available amount)
         */
        take: (requirement) => {
            let resource = RESOURCES[requirement.id]
            resource.amount[0] -= requirement.amount
        }
    },

    "recipe": {
        req: (effect) => {
            let recipe = RECIPES[effect.id]
            let node = document.importNode(document.getElementById("researchRequirementRecipeTemplate").content, true)

            node.querySelector("a").textContent = recipe.name
            node.querySelector(".room").textContent = recipe.room.name
            node.querySelector("p").addEventListener("click", (e) => select("recipe", effect.id))

            return node
        },
        eff: (effect) => {
            let recipe = RECIPES[effect.id]
            let node = document.importNode(document.getElementById("researchEffectRecipeTemplate").content, true)

            node.querySelector("a").textContent = recipe.name
            node.querySelector(".room").textContent = recipe.room.name
            node.querySelector("p").addEventListener("click", (e) => select("recipe", effect.id))

            return node
        },
        give: (effect) => {
            unlockRecipe(effect.id)
        },
        check: (requirement) => {
            let recipe = RECIPES[effect.id]
            return recipe.unlocked
        }
    },

    "research": {
        eff: (effect) => {
            let node = document.importNode(document.getElementById("researchEffectResearchTemplate").content, true)
            let research = RESEARCH[effect.id]

            node.querySelector("a").textContent = research.name
            node.querySelector("p").addEventListener("click", (e) => select("research", effect.id))

            return node
        },
        give: (effect) => {
            unlockResearch(effect.id)
            drawResearchLink(effect.id, effect.from) // draw a link
        },
        req: (requirement) => {
            let research = RESEARCH[requirement.id]
            let node = document.importNode(document.getElementById("researchRequirementResearchTemplate").content, true)

            node.querySelector("a").textContent = research.name
            node.querySelector(".level").textContent = requirement.level
            node.querySelector("p").addEventListener("click", (e) => select("research", research.systemicName))

            return node
        },
        check: (requirement) => {
            let research = RESEARCH[requirement.id]
            return research.level >= requirement.level
        },
        take: (requirement) => {
            return true
        }
    },

    "researchValue": {
        eff: (effect) => {
            let value = RESEARCHVARS[effect.id]
            let node = document.importNode(document.getElementById("researchEffectValueTemplate").content, true)

            let a = effect.amount
            node.querySelector(".amount").textContent = `${a >= 0 ? "+" : "-"}${Math.abs(a)}`
            node.querySelector("span").textContent = value.text

            return node
        },
        give: (effect) => {
            RESEARCHVARS[effect.id].add(effect.amount)
        },
    },

    "deposit": {
        eff: (effect) => {
            let value = DEPOSITS[effect.name]
            let node = document.importNode(document.getElementById("resourceBiomeDepositTemplate").content, true)

            let resource = RESOURCES[value.item]
            node.querySelector("img").style.objectPosition = `-${(resource.spritePosition * SPRITEpx) % SPRITESHEETpx}px -${Math.floor(resource.spritePosition / SPRITESHEETSIZE) * SPRITEpx}px`
            node.querySelector("a").textContent = value.name
            node.querySelector(".purity").textContent = `${effect.purity[0]} - ${effect.purity[1]}`
            node.querySelector(".size").textContent = `${effect.size[0] / 100 * 32} - ${effect.size[1] / 100 * 32}`
            node.querySelector(".centerPurity").textContent = effect.centerPurity
            node.querySelector("p").addEventListener("click", (e) => select("deposit", effect.name))

            return node
        },
    },
}

/**
 * creates a documentFragment containing a list of requirements
 * @param {Array<Object>} requirementsList is a list of required things, also resources {type: type, id: id, (amount: amount of resource)}
 */
function getHTMLRequirementsList(requirementsList = []) {
    let f = document.createDocumentFragment()

    // list is empty
    if (!requirementsList || requirementsList.length <= 0) {
        f.append(returnNoneListParagraph())
        return f
    }

    for (let i = 0; i < requirementsList.length; i++) {
        let requirement = requirementsList[i]
        let node = TYPES[requirement.type]?.req(requirement)

        f.append(node)
    }

    return f
}

function checkRequirementsList(requirementsList = []) {
    let state = true
    for (let i = 0; i < requirementsList.length && state; i++) {
        let requirement = requirementsList[i]

        // and the state with the incoming truth value, so that any false sets the overall state to false
        state &&= TYPES[requirement.type]?.check(requirement)
    }

    return state
}

/**
 * get, as in take, resources based on the requiremnts. It is assumed that all of them _can_ be taken (i.e. checkRequirementsList has been called on the same list and returned true)
 * @param {Array<Object>} requirementsList 
 */
function takeRequirementsList(requirementsList = []) {
    for (let i = 0; i < requirementsList.length; i++) {
        let requirement = requirementsList[i]
        TYPES[requirement.type].take(requirement)
    }
}

function returnNoneListParagraph() {
    let p = document.createElement("p")
    p.classList.add("selective", "list", "small")
    p.textContent = "None"
    return p
}

/**
 * creates a documentFragment containing a list of effects of research
 * @param {Array<Objects>} effectsList list of effects of a research {type: "", id: "" ...otherProperties: ...}
 */
function getHTMLEffectsList(effectsList = []) {
    let f = document.createDocumentFragment()

    if (!effectsList || effectsList.length <= 0) {
        f.append(returnNoneListParagraph())
        return f
    }

    for (let i = 0; i < effectsList.length; i++) {
        let effect = effectsList[i]
        let node = TYPES[effect.type]?.eff(effect)

        f.append(node)
    }

    return f
}

function giveEffectsList(effectsList = []) {
    for (let i = 0; i < effectsList?.length; i++) {
        let effect = effectsList[i]
        TYPES[effect.type]?.give(effect)
    }
}

function getRandomFromList(list = []) {
    let r = rand()

    for (let i = 0; i < list.length; i++) {
        let e = list[i]
        r -= e.weight

        if (r <= 0) {
            return e
        }
    }

    // the first element in the list should be the most common
    return list[0]
}









class Room {
    constructor(name, verb) {
        this.name = name
        this.verb = verb // verb used when talking about the production in this room (e.g. in the assembly room, you tend to _assemble_)
        this.recipes = []

        this.queue = []
    }

    getMaxQueue() {
        return RESEARCHVARS[`${this.systemicName}RoomQueue`].value
    }

    addToQueue(recipeID, amount = 1) {
        let recipe = RECIPES[recipeID]

        if (this.queue.length >= this.getMaxQueue()) {
            message("Queue full")
            return false
        }

        // if the resources can't be processed, 
        if (!checkRequirementsList(recipe.inputs)) {
            message("Insufficient resources!")
            return false
        }

        takeRequirementsList(recipe.inputs)
        this.queue.push({
            id: recipeID,
            amount: amount,
            time: 0,
            energy: 0,
        })

        this.displayQueue()
        return true
    }

    displayQueue() {
        // update statistics
        document.getElementById(`${this.systemicName}RoomQueueLength`).textContent = this.queue.length
        document.getElementById(`${this.systemicName}RoomQueueLengthMax`).textContent = this.getMaxQueue()

        
        if (this.queue.length > 0) {
            document.getElementById(`${this.systemicName}RoomQueue`).hidden = false

            let f = document.createDocumentFragment()

            for (let i = 0; i < this.queue.length; i++) {
                let queuedRecipe = this.queue[i]
                let recipe = RECIPES[queuedRecipe.id]
                let node = document.importNode(document.getElementById("recipeQueueTemplate").content, true)

                node.querySelector("div").id = `${this.systemicName}RoomQueue${i}`
                node.querySelector("a").textContent = recipe.name
                node.querySelector(".time").textContent = queuedRecipe.time
                node.querySelector(".timeMax").replaceChildren(getTime(recipe.time))
                node.querySelector(".powerUsage").replaceChildren(getEnergy(recipe.energy))
                node.querySelector(".percent").textContent = queuedRecipe.time / recipe.time * 100
                node.querySelector("progress").id = `${this.systemicName}RoomQueueProgress${i}`
                node.querySelector("progress").value = queuedRecipe.time
                node.querySelector("progress").max = recipe.time
                node.querySelector("div").addEventListener("click", (e) => select("recipe", queuedRecipe.id))

                f.append(node)
            }

            document.getElementById(`${this.systemicName}RoomQueueList`).replaceChildren(f)
        } else {
            document.getElementById(`${this.systemicName}RoomQueue`).hidden = true
        }
    }

    computeQueue() {
        let deletedContent = false
        for (let i = 0; i < this.queue.length; i++) {
            let queuedRecipe = this.queue[i]
            let recipe = RECIPES[queuedRecipe.id]

            if (queuedRecipe.time >= recipe.time) {
                recipe.resolve()
                this.queue.splice(i, 1)

                deletedContent = true
            } else {
                queuedRecipe.time++
            }
        }

        if (deletedContent) {
            this.displayQueue()
        }
    }

    updateQueue() {
        for (let i = 0; i < this.queue.length; i++) {
            let queuedRecipe = this.queue[i]
            let recipe = RECIPES[queuedRecipe.id]
            let node = document.getElementById(`${this.systemicName}RoomQueue${i}`)

            node.querySelector(".time").textContent = queuedRecipe.time
            node.querySelector(".percent").textContent = queuedRecipe.time / recipe.time * 100
            node.querySelector("progress").value = queuedRecipe.time
        }
    }
}

/**
 * Sets all rooms, each room contains the ids of all recipes that can only be made in that room
 */
const ROOMS = {
    farm:       new Room("Farm",          "Farming"),

    crusher:    new Room("Crusher",       "Crushing"),
    furnace:    new Room("Furnace",       "Smelting"),
    forge:      new Room("Forge",         "Forging"),
    assembly:   new Room("Assembly Room", "Assembling"),

    laboratory: new Room("Laboratory",    "Reacting"),
    cleanroom:  new Room("Cleanroom",     "Cleaning"),
    fab:        new Room("Fab",           "Fabricating"),

    // reactor:    new Room("Reactor",       "Reacting"),
}
function setupRooms() {
    for (const [key, value] of Object.entries(ROOMS)) {
        value.systemicName = key
    }
}

/**
 * Called only once, writes the rooms and recipes, hides most of them
 */
function drawRooms() {
    let roomContainer = document.createDocumentFragment() // also called a house
    for (const [key, value] of Object.entries(ROOMS)) {
        let roomNode = document.importNode(document.getElementById("roomTemplate").content, true)

        roomNode.querySelector("#Room_Example").id = `${key}Room`
        roomNode.querySelector("summary").textContent = value.name
        roomNode.querySelector("#RoomQueue_Example").id = `${key}RoomQueue`
        roomNode.querySelector("#RoomQueueList_Example").id = `${key}RoomQueueList`
        roomNode.querySelector("#queueLengthTemplate").id = `${key}RoomQueueLength`
        roomNode.querySelector("#maxQueueLengthTemplate").id = `${key}RoomQueueLengthMax`

        let roomRecipes = roomNode.querySelector("#RoomRecipes_Example")
        roomRecipes.id = `${key}RoomRecipes`

        // display all recipes
        let roomRecipesList = document.createDocumentFragment()
        for (let j = 0; j < value.recipes.length; j++) {
            let recipeKey = value.recipes[j]
            let recipe = RECIPES[recipeKey]

            let node = document.importNode(document.getElementById("recipeTemplate").content, true)

            node.querySelector("p").id = `${recipeKey}Recipe`
            node.querySelector("a").textContent = recipe.name
            node.querySelector("span.amount").append(recipe.getPrimaryOutput())
            node.querySelector("span.time").append(getTime(recipe.time))
            node.querySelector("div").addEventListener("click", (e) => select("recipe", recipe.systemicName))
            node.querySelector("p").hidden = !recipe.unlocked

            node.querySelector("img").alt = recipe.name
            let resourceSprite = RESOURCES[recipe.outputs[0].id].spritePosition
            node.querySelector("img").style.objectPosition = `-${(resourceSprite * SPRITEpx) % SPRITESHEETpx}px -${Math.floor(resourceSprite / SPRITESHEETSIZE) * SPRITEpx}px`

            // more than 1 output
            if (recipe.outputs.length > 1) {
                node.querySelector("span.more").textContent = " + ... " + node.querySelector("span.more").textContent
            }

            roomRecipesList.append(node)
        }

        roomRecipes.append(roomRecipesList)
        roomContainer.append(roomNode)
    }

    document.getElementById("manufacturingDiv").replaceChildren(roomContainer)
}

/**
 * add recipe to the room's queue
 */
function queue(recipeID) {
    let recipe = RECIPES[recipeID]
    let room = recipe.room
    let amount = Number(document.getElementById("recipeAmount").value) || 1

    room.addToQueue(recipeID, amount)
}








/**
 * Represents a process that transforms some resources into other ones
 */
class Recipe {
    /**
     * @param {String} name displayed name of the recipe
     * @param {Room} room in which room should it get displayed
     * @param {Array<Object>} inputs 
     * @param {Array<Object>} outputs 
     * @param {Number} time time it takes for the recipe to get done
     * @param {Number} energy how much energy per unit of time
     */
    constructor(name = "", desc = "", room, inputs = [], outputs = [], time = 1, energy = 0, unlocked = false) {
        this.name = name
        this.desc = desc
        this.room = room

        this.inputs  = inputs
        this.outputs = outputs

        this.time   = time // in-game minutes, real life (kind of) seconds
        this.energy = energy // energy used per minute

        this.unlocked = unlocked
    }

    /**
     * Returns a string containing the primary output of the recipe
     */
    getPrimaryOutput() {
        let f = document.createDocumentFragment()

        if (!this.outputs[0]) {
            f.append(returnNoneListParagraph())
            return f
        }

        let firstResource = RESOURCES[this.outputs[0].id]

        let span = document.createTextNode(round(this.outputs[0].amount))

        let smallSpan = document.createElement("span")
        smallSpan.classList.add("small")
        smallSpan.textContent = `${firstResource.unit} of `

        let anchor = document.createElement("span")
        anchor.classList.add("underline")
        anchor.textContent = firstResource.name

        f.append(span, smallSpan, anchor)
        return f
    }

    // give the recipe output
    resolve() {
        giveEffectsList(this.outputs)
    }
}

/**
 * Returns a fancyfied time, in m(inutes) h(ours) or d(ays)
 */
function getTime(timeAmount) {
    let amount = timeAmount
    let unit = UNIT.minute

    if (amount > 60) {
        amount /= 60
        unit = UNIT.hour
    }

    let f = document.createDocumentFragment()

    let text = document.createTextNode(amount)
    let unitText = document.createElement("span")
    unitText.classList.add("small")
    unitText.textContent = unit

    f.append(text, unitText)
    return f
}

function getEnergy(energyAmount) {
    let amount = energyAmount

    let f = document.createDocumentFragment()

    let text = document.createTextNode(amount)
    let unitText = document.createElement("span")
    unitText.classList.add("small")
    unitText.textContent = UNIT.wPerMin

    f.append(text, unitText)
    return f
}

/**
 * Returns the amount and the units
 */
function amountInUnits(amount, units) {
    let f = document.createDocumentFragment()

    let text = document.createTextNode(amount)
    let unitText = document.createElement("span")
    unitText.classList.add("small")
    unitText.textContent = units

    f.append(text, unitText)
    return f
}

function unlockRecipe(recipeID) {
    let recipe = RECIPES[recipeID]

    if (!recipe.unlocked) {
        recipe.unlocked = true
        document.getElementById(`${recipe.systemicName}Recipe`).hidden = false
    }
}

function updateQueues() {
    for (const [key, value] of Object.entries(ROOMS)) {
        value.updateQueue()
    }
}

/**
 * updated every second the player is in the manufacturing tab
 */
function computeQueues() {
    for (const [key, value] of Object.entries(ROOMS)) {
        value.computeQueue()
    }
}



/**
 * recipes
 */
const RECIPES = {
    "sandstoneCrushing": new Recipe("Sandstone Crushing", "", ROOMS.crusher, [
        {type: "resource", id: "silicaSandstone", amount: 100}
    ], [
        {type: "resource", id: "silicaSand", amount: 100}
    ], 1, 10, true),
    "siliconCrushing": new Recipe("Silicon Crushing", "", ROOMS.crusher, [
        {type: "resource", id: "policrystallineSilicon", amount: 100}
    ], [
        {type: "resource", id: "silicon", amount: 100}
    ], 1, 10, true),

    "hematiteSmelting": new Recipe("Hematite Smelting", "2 Fe<sub>2</sub>O<sub>3</sub> + 3 C → 2 Fe + 3 CO<sub>2</sub>", ROOMS.furnace, [
        {type: "resource", id: "hematite", amount: 100},
        {type: "resource", id: "coalCoke", amount: 150},
    ], [
        {type: "resource", id: "iron", amount: 100},
        {type: "resource", id: "carbonDioxide", amount: 150},
    ], 1, 10, true),
    "malachiteSmelting": new Recipe("Malachite Smelting", "Cu<sub>2</sub>CO<sub>3</sub>(OH)<sub>2</sub> + C → 2 Cu + 2 CO<sub>2</sub> + H<sub>2</sub>O", ROOMS.furnace, [
        {type: "resource", id: "malachite", amount: 50},
        {type: "resource", id: "coalCoke", amount: 50},
    ], [
        {type: "resource", id: "copper", amount: 100},
        {type: "resource", id: "carbonDioxide", amount: 100},
        {type: "resource", id: "steam", amount: 50},
    ], 1, 10, true),

    "coking": new Recipe("Coking", "", ROOMS.furnace, [
        {type: "resource", id: "coal", amount: 100},
    ], [
        {type: "resource", id: "coalCoke", amount: 100},
        // + impurities (what?)
    ], 600, 10, true),

    "carbothermicReductionSilicon": new Recipe("Carbothermic Reduction of Silicon", "2 Fe + 15 SiO<sub>2</sub> + 15 C → Fe<sub>2</sub>Si<sub>15</sub> + 15 CO<sub>2</sub>", ROOMS.furnace, [
        {type: "resource", id: "iron", amount: 200},
        {type: "resource", id: "silicaSand", amount: 1500},
        {type: "resource", id: "coalCoke", amount: 1500},
    ], [
        {type: "resource", id: "ferrosilicon", amount: 100},
        {type: "resource", id: "carbonDioxide", amount: 1500},
    ], 1, 10, true),

    "reverseOsmosisSeawater": new Recipe("Reverse Osmosis of Seawater", "", ROOMS.laboratory, [
        {type: "resource", id: "seawater", amount: 116+28/67},
    ], [
        {type: "resource", id: "undistilledWater", amount: 100},
        {type: "resource", id: "brine", amount: 16+28/67},
    ], 1, 10, true),
    "waterDistillation": new Recipe("Water Distillation", "", ROOMS.laboratory, [
        {type: "resource", id: "undistilledWater", amount: 100},
    ], [
        {type: "resource", id: "water", amount: 100},
        // + impurities
    ], 1, 10, true),

    "waterElectrosis": new Recipe("Water Electrosis", "2 H<sub>2</sub>O → H<sub>2</sub> + O<sub>2</sub>", ROOMS.laboratory, [
        {type: "resource", id: "water", amount: 100},
    ], [
        {type: "resource", id: "hydrogen", amount: 100},
        {type: "resource", id: "oxygen", amount: 50},
    ], 1, 10, true),
    "chloralkaliProcess": new Recipe("Chloralkali Process", "2 NaCl + 2 H<sub>2</sub>O → H<sub>2</sub> + Cl<sub>2</sub> + 2NaOH", ROOMS.laboratory, [
        {type: "resource", id: "brine", amount: 100},
    ], [
        {type: "resource", id: "sodiumHydroxide", amount: 10},
        {type: "resource", id: "hydrogen", amount: 5},
        {type: "resource", id: "chlorine", amount: 5},
        {type: "resource", id: "water", amount: 80},
    ], 1, 10, true),
    "hydrogenChlorideCombination": new Recipe("Hydrogen Chloride Combination", "H<sub>2</sub> + Cl<sub>2</sub> → 2 HCl", ROOMS.laboratory, [
        {type: "resource", id: "hydrogen", amount: 50},
        {type: "resource", id: "chlorine", amount: 50},
    ], [
        {type: "resource", id: "hydrogenChloride", amount: 100},
    ], 1, 10, true),

    "ferrosiliconChlorination": new Recipe("Ferrosilicon Chlorination", "Fe<sub>2</sub>Si<sub>15</sub> + 60 HCl → 15 SiCl<sub>4</sub> + 2 Fe + 30 H<sub>2</sub>", ROOMS.laboratory, [
        {type: "resource", id: "ferrosilicon", amount: 6+2/3},
        {type: "resource", id: "hydrogenChloride", amount: 400},
    ], [
        {type: "resource", id: "tetrachlorosilane", amount: 100},
        {type: "resource", id: "iron", amount: 13+1/3},
        {type: "resource", id: "hydrogen", amount: 200},
    ], 1, 10, true),
    "siliconEpitaxy": new Recipe("Silicon Epitaxy", "SiCl<sub>4</sub> + 2 H<sub>2</sub> → Si + 4 HCl", ROOMS.cleanroom, [
        {type: "resource", id: "tetrachlorosilane", amount: 100},
        {type: "resource", id: "hydrogen", amount: 200},
    ], [
        {type: "resource", id: "policrystallineSilicon", amount: 100},
        {type: "resource", id: "hydrogenChloride", amount: 400},
    ], 1, 10, true),
    "siliconCzochralskiMethod": new Recipe("Czochralski Method for Silicon", "", ROOMS.cleanroom, [
        {type: "resource", id: "silicon", amount: 3560.6195478013174},
    ], [
        {type: "resource", id: "siliconBoule", amount: 1},
    ], 1, 10, true),
    "siliconWafering": new Recipe("Silicon Wafering", "", ROOMS.cleanroom, [
        {type: "resource", id: "siliconBoule", amount: 1},
    ], [
        {type: "resource", id: "rawSiliconWafer", amount: 500},
    ], 1, 10, true),
}
function setupRecipes() {
    for (const [key, value] of Object.entries(RECIPES)) {
        // add recipes to the room
        value.systemicName = key
        value.room.recipes.push(key)

        // setup resources
        for (let i = 0; i < value.inputs.length; i++) {
            let r = value.inputs[i]
            RESOURCES[r.id].inputsIn.push({type: "recipe", id: key})
        }
        for (let i = 0; i < value.outputs.length; i++) {
            let r = value.outputs[i]
            RESOURCES[r.id].outputsIn.push({type: "recipe", id: key})
        }
    }
}











let ENERGY = {
    // energy stored in Wmin, so that getting the energy every minute makes sense?
    stored: 0,

    // measures how much energy went in / out of the energy bank
    in: 0,
    out: 0,

    // avaerages assume that energy flew every minute
    inTotal: 0,
    outTotal: 0,

    reset() {
        this.in  = 0
        this.out = 0
    },


    getMax() {
        return RESEARCHVARS.energyMax.value
    },

    add(amount) {
        let max = this.getMax()

        let toAdd = Math.min(amount, max - this.stored)
        this.stored += toAdd

        this.in += toAdd
        this.inTotal += toAdd

        return false
    },

    addBase() {this.add(RESEARCHVARS.energyGeneration.value)},

    relayTypes: {
        "position": {name: "Tracks", energy: true},
        "brush":    {name: "Brush & Drills", energy: true},
        "storage":  {name: "Storage & Manufacturing", energy: true},
        "research": {name: "Research & Development", energy: true},
    },
    get(amount, type) {
        if (this.stored >= amount && this.relayTypes[type].energy) {
            this.stored -= amount
            this.out += amount
            this.outTotal += amount

            return true
        }
        return false
    },
}

function displayRelays() {
    let roomRelayContainer = document.createDocumentFragment()

    for (const [key, value] of Object.entries(ENERGY.relayTypes)) {
        let roomRelay = document.importNode(document.getElementById("listCheckboxTemplate").content, true)

        roomRelay.querySelector("span").textContent = value.name
        roomRelay.querySelector("input").id = `relay${key}`
        roomRelay.querySelector("input").checked = value.energy

        roomRelay.querySelector("input").addEventListener("click", (e) => updateRelay(key))

        roomRelayContainer.append(roomRelay)
    }

    document.getElementById("roomRelays").append(roomRelayContainer)
}

function updateRelay(name) {
    ENERGY.relayTypes[name].energy = document.getElementById(`relay${name}`).checked
}

function displayEnergy() {
    document.getElementById("energyStored").textContent = round(ENERGY.stored)
    document.getElementById("energyMax").textContent = ENERGY.getMax()

    document.getElementById("energyIn" ).textContent = round(ENERGY.in)
    document.getElementById("energyOut").textContent = round(ENERGY.out)

    document.getElementById("energyInAvg" ).textContent = round(ENERGY.inTotal / TIME.minutes) || 0
    document.getElementById("energyOutAvg").textContent = round(ENERGY.outTotal / TIME.minutes) || 0

    document.getElementById("energyBalance").textContent = round(ENERGY.in - ENERGY.out)
    document.getElementById("energyBalanceAvg").textContent = round((ENERGY.inTotal - ENERGY.outTotal) / TIME.minutes) || 0
}