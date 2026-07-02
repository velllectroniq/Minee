
class Resource {
    constructor(name, properName, chemicalFormula, amount, unit, description) {
        this.name = name
        this.properName = properName
        this.chemicalFormula = chemicalFormula
        this.amount = amount
        this.unit = unit
        this.description = description
    }

    add(add) {this.amount += add}
    sub(sub) {this.amount -= sub}

    display() {
        displayInID("resourceName", this.properName)
        displayInID("resourceFormula", this.chemicalFormula)
        displayInID("resourceDesc", this.description)
        displayInID("resourceAmount", this.amount)
        displayInID("resourceUnit", this.unit)
        displayInID("resourceStorageName", this.properName)
        document.getElementById("resourceImage").src = `images/resources/${this.name}.svg`
        document.getElementById("resourceImage").alt = `Image of ${this.properName}`
        document.getElementById("resourceImage").title = this.properName

        displayInSidebar("resource")
    }

    static displayStorage() {
        let storageList = ""
        for (const [key, value] of Object.entries(RESOURCES)) {
            if (value.amount > 0) {
                storageList += (`<div class="selectiveDiv" onclick="RESOURCES['${key}'].display()"><p>${value.amount}<span class="small">${value.unit}</span> <a class="underlined">${value.properName}</a></p></div>`)
            }
        }
        displayInID("storageArea", storageList)
    }

    static addResources(list) {
        list.forEach(e => {
            RESOURCES[e[0]].add(e[1])
        })
    }

    static subResources(list) {
        list.forEach(e => {
            RESOURCES[e[0]].sub(e[1])
        })
    }

    static exchangeResources(inputs, outputs) {
        this.subResources(inputs)
        this.addResources(outputs)
    }

    static giveEverything(giveMaterialsAmount) {
        for (const [key, value] of Object.entries(RESOURCES)) {
            RESOURCES[key].amount += giveMaterialsAmount
        }
    }
}

class Recipe {
    constructor(name, properName, room, description, timeSeconds, powerUsage, inputs, outputs) {
        this.name = name
        this.properName = properName
        this.time = timeSeconds
        this.powerUsage = powerUsage
        this.inputs = inputs
        this.outputs = outputs
        this.room = room
        this.description = description

        this.pinned = false
    }

    static display(recipe) {
        let isPinned = recipe.pinned ? "Pinned" : "Pin"

        displayInID("processName", recipe.properName)
        displayInID("processRoom", recipe.room)
        displayInID("processPin", isPinned)
        displayInID("processDesc", recipe.description)
        displayInID("processInputs", detailedList(recipe.inputs).join(""))
        displayInID("processOutputs", detailedList(recipe.outputs).join(""))
        displayInID("processTime", recipe.time)
        displayInID("processPower", recipe.powerUsage)
        document.getElementById("processPin").onclick = function(){Recipe.changePin(RECIPES[recipe.name])}
        document.getElementById("processButton").onclick = function(){Recipe.craft(RECIPES[recipe.name])}

        displayInSidebar("process")
    }

    static changePin(recipe) {
        recipe.pinned = !recipe.pinned

        Recipe.displayManufacturing()
        Recipe.display(recipe)
    }

    static checkCraftingReq(listsOfInputs) {
        let allResourcesCollected = true
        listsOfInputs.forEach(e => {
            let difference = RESOURCES[e[0]].amount - e[1]
            if (difference >= 0) {
                allResourcesCollected &= true
            } else {
                allResourcesCollected &= false
                Messages.write("warning", `${-difference}${RESOURCES[e[0]].unit} ${RESOURCES[e[0]].properName} needed.`)
            }
        })
        return allResourcesCollected
    }

    static craft(recipe) {
        if (this.checkCraftingReq(recipe.inputs)) {
            Resource.exchangeResources(recipe.inputs, recipe.outputs)

            Generator.subPower(recipe.powerUsage)
            Time.warp(recipe.time * TICKSINMINUTE)
            Messages.write("message", `Created ${detailedJoin(recipe.outputs)}.`)

            Resource.displayStorage()
            Recipe.displayManufacturing()
        }
    }

    static displayManufacturing(needsToBeCraftable = true) {
        let recipeList = {}
        for (const [key, value] of Object.entries(ROOM)) {
            recipeList[value] = []
            displayInID("manufacturingArea" + value, "")
            addClass("manufacturingArea" + value + "Title", "blank")
        }

        for (const [key, value] of Object.entries(RECIPES)) {
            let recipe = RECIPES[key]
            let mainOut = recipe.outputs[0]
            let mainInAmount = RESOURCES[recipe.inputs[0][0]].amount
            let moreOut = (recipe.outputs.length > 1) ? " <span class='small'>+</span> ..." : ""
            let isPinnedClass = value.pinned ? " pinnedDiv" : ""

            if ((mainInAmount >= recipe.inputs[0][1] || value.pinned) && needsToBeCraftable || !needsToBeCraftable) {
                recipeList[recipe.room].push(`<div class="recipe selectiveDiv${isPinnedClass}" onclick="Recipe.display(RECIPES['${recipe.name}'])">
                    <p><a class="underlined">${recipe.properName}</a><br>
                        <span class="small">Produces</span> ${mainOut[1]}<span class="small">${RESOURCES[mainOut[0]].unit}</span> ${RESOURCES[mainOut[0]].properName}${moreOut} <span class="small">in ${recipe.time}m</span></p></div>`)
            }
        }

        for (const [key, value] of Object.entries(ROOM)) {
            let recipes = recipeList[value].join("")
            if (recipes != "") {
                displayInID("manufacturingArea" + value, recipes)
                removeClass("manufacturingArea" + value + "Title", "blank")
            }
        }
    }
}
