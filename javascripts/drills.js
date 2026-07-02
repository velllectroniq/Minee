
var Drills = {
    drillsWidth: 5,
    drillsHeight: 5,
    activeByDefault: 0,
    currentDrill: [2, 2],
    drills: [],
    boughtDrills: [],

    addDrills: function(size, onlyUpdateSize = true) {
        if (onlyUpdateSize) {
            for (let i = 0; i < this.drillsHeight; i++) {
                for (let j = 0; j < this.drillsWidth; j++) {
                    let active = false
                    if (Math.abs(j - ((this.drillsWidth) - 1) / 2) <= size && Math.abs(i - ((this.drillsHeight - 1) / 2)) <= size) {
                        active = true
                    }
                    this.drills[i][j].isBought = active
                    this.boughtDrills.push([i, j])
                }
            }
        } else {
            for (let i = 0; i < this.drillsHeight; i++) {
                this.drills.push([])
                for (let j = 0; j < this.drillsWidth; j++) {
                    let active = false
                    // Activates when the drill's distance is <= size from the center drill
                    if (Math.abs(j - ((this.drillsWidth) - 1) / 2) <= size && Math.abs(i - ((this.drillsHeight - 1) / 2)) <= size) {
                        active = true
                    }
                    this.drills[i].push(new Drill(j, i, 0, active))
                    this.boughtDrills.push([i, j])
                }
            }
        }

        this.displayDrills(onlyUpdateSize)
    },
    
    // addDrills: function(size, onlyUpdateSize = true) {
    //     if (onlyUpdateSize) {
    //         for (let i = 0; i < this.drillsHeight; i++) {
    //             for (let j = 0; j < this.drillsWidth; j++) {
    //                 let active = false
    //                 if (Math.abs(j - ((this.drillsWidth) - 1) / 2) <= size && Math.abs(i - ((this.drillsHeight - 1) / 2)) <= size) {
    //                     active = true
    //                 }
    //                 this.drills[i][j].isBought = active
    //                 this.boughtDrills.push([i, j])
    //             }
    //         }
    //     } else {
    //         for (let i = 0; i < this.drillsHeight; i++) {
    //             this.drills.push([])
    //             for (let j = 0; j < this.drillsWidth; j++) {
    //                 let active = false
    //                 // Activates when the drill's distance is <= size from the center drill
    //                 if (Math.abs(j - ((this.drillsWidth) - 1) / 2) <= size && Math.abs(i - ((this.drillsHeight - 1) / 2)) <= size) {
    //                     active = true
    //                 }
    //                 this.drills[i].push(new Drill(j, i, 0, active))
    //                 this.boughtDrills.push([i, j])
    //             }
    //         }
    //     }

    //     this.displayDrills(onlyUpdateSize)
    // },

    displayDrills: function() {
        displayInID("drillingTableBody", "")

        for (let i = 0; i < this.drillsHeight; i++) {
            let tableRow = "<tr>"

            for (let j = 0; j < this.drillsWidth; j++) {
                let drillID = "drillID" + j + "|" + i
                let thisDrill = this.drills[i][j]
                if (thisDrill.isBought) {
                    tableRow += `<td id="${drillID}" class="drillSegment" onclick="Drills.drills[${j}][${i}].display()">
                            <p><b class="underlined" id="${drillID}Title">${DRILLSTATUSES[thisDrill.status]} Drill</b></p><hr class="soft narrow">
                            <p class="small"><span class="big" id="${drillID}Depth">${round(thisDrill.depth)}</span>m deep</p>
                        </td>`
                } else {
                    tableRow += `<td id="${drillID}" class="drillSegment notBought" onclick="Drills.drills[${j}][${i}].display()"></td>`
                }
            }

            displayAddInID("drillingTableBody", tableRow + "</tr>")
        }
    },

    updateDrillDisplay: function() {
        for (let i = 0; i < this.drillsHeight; i++) {   
            for (let j = 0; j < this.drillsWidth; j++) {
                let drillID = "drillID" + j + "|" + i
                let thisDrill = this.drills[j][i]
                if (thisDrill.isBought) {
                    displayInID(drillID + "Title", DRILLSTATUSES[thisDrill.status] + " Drill")
                    displayInID(drillID + "Depth", round(thisDrill.depth))
                }
            }
        }
    },

    checkIfDrillsDrill: function() {
        let anyDrillsDrilling = false
        for (let i = 0; i < this.drillsHeight; i++) {
            for (let j = 0; j < this.drillsWidth; j++) {
                if (this.drills[i][j].depth != 0) {
                    anyDrillsDrilling = true
                }
            }
        }
        return anyDrillsDrilling
    },

    updateDrills: function() { // Change drill's properties based on different conditions
        for (let i = 0; i < this.drillsHeight; i++) {
            for (let j = 0; j < this.drillsWidth; j++) {
                let thisDrill = this.drills[i][j]
                if (thisDrill.isBought) {
                    thisDrill.checkStatus()
                    let drillProperties = DRILLS[thisDrill.type]

                    if (thisDrill.isDrilling) {
                        switch (thisDrill.status) {
                            default:
                            case 0: {
                                thisDrill.drill(drillProperties.speed)
                                break;
                            }
                            case 1: {
                                thisDrill.drill(-drillProperties.speed)
                                break;
                            }
                            case 2:
                            case 3: {
                                thisDrill.drill(drillProperties.speed)
                                break;
                            }
                            case 4: {
                                thisDrill.drill(-drillProperties.speed)
                                break;
                            }
                        }
                    } else {
                        switch (thisDrill.status) {
                            default:
                            case 0: {

                                break;
                            }
                            case 1: {
                                thisDrill.drill(-drillProperties.speed)
                                break;
                            }
                            case 2:
                            case 3: {
                                thisDrill.drill(-drillProperties.speed)
                                break;
                            }
                            case 4: {
                                thisDrill.drill(-drillProperties.speed)
                                break;
                            }
                        }
                    }
                }
            }
        }

        if (!checkClass("drillCard", "blank")) {
            this.drills[this.currentDrill[1]][this.currentDrill[0]].display()
        }
    },

    changeName: function() {
        displayInID("drillChangeNamePrevious", this.drills[this.currentDrill[1]][this.currentDrill[0]].name)

        document.getElementById("drillChangeName").showModal()
    },

    changeNameConfirm: function() {
        let drill = this.drills[this.currentDrill[1]][this.currentDrill[0]]
        drill.name = document.getElementById("drillChangeNameInput").value || drill.name

        document.getElementById("drillChangeName").close()
        document.getElementById("drillChangeNameInput").value = ""
        drill.display()
    },
}

const DRILLNAMES = [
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
const DRILLS = [
    {name: "Standard", maxDurability: 1024, speed: 0.1, maxDepth: 10,
        fix: [["RodIron", 5]], fixTime: 5,
        recipe: [["RodIronic", 20]], recipeTime: 10,},
    {name: "Ironic", maxDurability: 2048, speed: 0.25, maxDepth: 30,
        fix: [["RodIronic", 5]], fixTime: 5,
        recipe: [], recipeTime: 20,},
    // Overall max depth is 500m
]
const DRILLSTATUSES = ["Idle", "Destroyed", "Working", "Almost Broken", "Broken"]
class Drill {
    constructor(x, y, type, isBought) {
        this.x = x
        this.y = y
        this.isBought = isBought

        this.type = type
        this.durability = DRILLS[this.type].maxDurability
        this.depth = 0
        this.status = 0
        this.isDrilling = false

        this.name = randomListItem(DRILLNAMES)
    }

    damage(amount, isPercentage) {
        if (isPercentage) {
            this.durability -= (1 - amount) * this.durability
        } else {
            this.durability -= amount
        }
    }

    checkStatus() {
        let durabilityLeft = DRILLS[this.type].maxDurability - this.durability
        if (this.depth <= 0) { // When not deployed
            if (durabilityLeft >= 0) {
                this.status = 0 // When not deployed and not broken
            } else {
                this.status = 1 // When not deployed and broken
            }
        } else { // When deployed
            if (durabilityLeft < DRILLS[this.type].maxDurability * 0.1) {
                this.status = 2 // When deployed and durability over 10%
            } else if (durabilityLeft >= DRILLS[this.type].maxDurability) {
                this.status = 4 // When deployed and durability under 0
            } else {
                this.status = 3 // When deployed and durability under 10% but over 0
            }
        }
    }

    deploy() {
        if (Zone.mineeStopped) {
            this.isDrilling = true
            this.display()
        } else {
            Messages.write("warning", "Drills cannot deploy while moving.")
        }
    }
    
    stopDeploy() {
        this.isDrilling = false
        this.display()
    }

    drill(amount) {
        let currD = this.depth

        this.depth += amount
        if (this.depth >= DRILLS[this.type].maxDepth) {
            this.depth = DRILLS[this.type].maxDepth
        } else if (this.depth <= 0) {
            this.depth = 0
        }

        if (currD < this.depth) {
            Zone.getResources(this.depth)
        }

        this.damage(1, false)
        this.checkStatus()
    }

    upgrade() {
        if (this.durability <= 0) {
            let fixInput = DRILLS[this.type].fix
            if (Recipe.checkCraftingReq(fixInput)) {
                if (this.isDrilling) {
                    Messages.write("warning", "Drill has to be deactivated for it to be fixed.")
                } else {
                    if (this.depth != 0) {
                        Messages.write("warning", "Drill can't be lowered for it to be fixed.")
                    } else {
                        Resource.subResources(fixInput)
                        Time.warp(DRILLS[this.type].fixTime)

                        this.durability = DRILLS[this.type].maxDurability
                        this.display()
                        Messages.write("message", "Fixed Drill at level " + this.type)
                    }
                }
            }
        } else {
            let recipeInput = DRILLS[this.type].recipe
            if (Recipe.checkCraftingReq(recipeInput)) {
                if (this.isDrilling) {
                    Messages.write("warning", "Drill has to be deactivated for it to be upgraded.")
                } else {
                    if (this.depth != 0) {
                        Messages.write("warning", "Drill can't be lowered for it to be upgraded.")
                    } else {
                        Resource.subResources(recipeInput)
                        Time.warp(DRILLS[this.type].recipeTime)
                        
                        this.type += 1
                        this.durability = DRILLS[this.type].maxDurability
                        this.display()
                        Messages.write("message", "Upgraded Drill to level " + this.type)
                    }
                }
            }
        }
    }

    displayActionButton() {
        if (this.isDrilling) {
            // button says stop deployment
            displayInID("drillActionButton", "Deactivate Drill")
            document.getElementById("drillActionButton").onclick = function(){Drills.drills[Drills.currentDrill[1]][Drills.currentDrill[0]].stopDeploy()}
        } else {
            // button says deploy
            displayInID("drillActionButton", "Activate Drill")
            document.getElementById("drillActionButton").onclick = function(){Drills.drills[Drills.currentDrill[1]][Drills.currentDrill[0]].deploy()}
        }
    }

    display() {
        if (this.isBought) {
            Drills.currentDrill = [this.x, this.y]

            let thisDrill = DRILLS[this.type]

            displayInID("drillPositionX", this.x)
            displayInID("drillPositionY", this.y)
            displayInID("drillType", thisDrill.name)
            displayInID("drillName", this.name)
            displayInID("drillStatus", DRILLSTATUSES[this.status])
            // displayInID("drillDurabilityMax", this.maxDurability)
            // displayInID("drillDurabilityLeft", this.durability)
            displayInID("drillDepth", round(this.depth))

            if (thisDrill.recipe.length > 0) {
                displayInID("drillButtonsContainer", `<button id="drillProcessButton" class="all" onclick="">Upgrade Drill [<span id="drillProcessTime"></span>m]</button><button id="drillActionButton" class="all" onclick=""></button>`)
                displayInID("drillProcessTitle", `Upgrade Materials`)
                displayInID("drillProcessInputs", "<hr class='soft'>" + detailedList(thisDrill.recipe))
                // displayInID("drillProcess", `<details open><summary><b class="underlined">Upgrade Materials</b></summary><hr class="soft"><div id="drillProcessInputs">${detailedList(thisDrill.recipe)}</div></details>`)
                if (this.durability <= 0) {
                    displayInID("drillProcessButton", `Fix Drill [<span id="drillProcessTime"></span>m]`)
                }
                document.getElementById("drillProcessButton").onclick = function(){Drills.drills[Drills.currentDrill[1]][Drills.currentDrill[0]].upgrade()}
                displayInID("drillProcessTime", thisDrill.recipeTime)
            } else {
                displayInID("drillButtonsContainer", `<button id="drillActionButton" class="all" onclick=""></button>`)
                displayInID("drillProcessTitle", `This drill achieved the maximal level`)
                displayInID("drillProcessInputs", "")
                // displayInID("drillProcess", `<p><b class="underlined">This drill achieved the maximal level</b></p>`)
            }

            this.displayActionButton()

            displayInSidebar("drill")
        }
    }
}
