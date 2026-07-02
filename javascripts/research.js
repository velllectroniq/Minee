
class ResearchTile {
    constructor(name, description, variables, resetVariables, currentLevel, levels, coords, type, linksFrom, linksTo, isUnlocked) {
        this.name = name
        this.description = description

        this.variables = variables
        this.currentLevel = currentLevel
        this.levels = levels
        this.maxLevel = levels.length - 1

        this.coords = coords
        // linksFrom are used when drawing actual links in the svg
        this.linksFrom = linksFrom
        // linksTo are used when drawing the upgrades that come 'after' this one
        this.linksTo = linksTo

        /* 
            [x, y]: x is: a for additive, m for multiplicative, y is: i for infinite (or n for normal)
            if x == i:
                type[1] is a costFunction of (basicCost, level) that returns taxedCost
                the basicCost is taken from the PREDEFINED LAST level
                the pastTime is not changed from the last one
                type[2] is a varsFunction of (basicVars, level) that returns taxedVars
                O(costFunction) >= O(varsFunction)
                When the user hits PREDEFINED maxLevel, the next researches appear, so plan accordingly.
            else, nothing happenes, and the function ends on maxLevel.
        */
        this.type = type
        this.unlocked = isUnlocked || false
        this.resetVariables = resetVariables
    }

    currLevel() {
        return clamp(0, this.currentLevel, this.levels.length - 1)
    }

    currLevelProp() {
        return this.levels[this.currLevel()]
    }
}

const PIXELSPERREM = 16
var Research = {
    researchTilesStepSize: 16,
    researchTilesCenter: [-0.25, -0.25], // [-4rem, -4rem] in terms of this.researchTilesStepSize
    researchMaxCoords: [6, 6],
    currentResearchTile: "TheOne",
    researchTiles: {
        "TheOne": new ResearchTile(
            "The One that Started it All", `It is Starting.`,

            ["consoleLogMultiplier"], [1.1], 0, [
                // mainVariables value, resourcesCost, powerCost, time
                [[], [["GasHydrogen", 1]], 1, 1],
                [[1], [["GasHydrogen", 1]], 1, 1],
                [[5], [], 1, `2`, 1],
            ],

            [0, 0], ["a", "n"],
            [], ["TheTwo"], true
        ),
        "TheTwo": new ResearchTile(
            "The 2 that Started it All", `2`,

            ["consoleLogMultiplier2"], [1.2], 0, [
                [[], [["GasHydrogen", 1]], 1, 1],
                [[45], [], 1, `??`, 1],
            ],

            [1, 0], ["m", "n"],
            ["TheOne"], ["TheThree"], false
        ),
        "TheThree": new ResearchTile(
            "The III that Started it All", `3`,

            ["consoleLogMultiplier3"], [1.3], 0, [
                [[], [["GasHydrogen", 1]], 1, 1],
                [[88980], [], 1, 1],
            ],

            [0, 1], ["a", "i", (basicCost, level) => {return basicCost * level}, (basicVars, level) => {return basicVars * level}],
            ["TheTwo"], [], false
        ),
    },

    researchVariables: {
        "consoleLogMultiplier": [1.5, "Console Log Multiplier"],
        "consoleLogMultiplier2": [1.5, "Console Log Multiplier &times; 2"],
        "consoleLogMultiplier3": [1.5, "Console Log Multiplier +3^1"],
    },

    changeVariable: function(ID, value, type) {
        if (this.researchVariables[ID]) {
            switch (type) {
                default: case "set": {this.researchVariables[ID][0] = value; break;}
                case "add": {this.researchVariables[ID][0] += value; break;}
                case "mul": {this.researchVariables[ID][0] *= value; break;}
            }
        }
    },

    changeVariables: function(IDlist, valueList, type) {
        for (let i = 0; i < IDlist.length; i++) {
            this.changeVariable(IDlist[i], valueList[i], type)
        }
    },

    updateVariables: function() {
        for (const [key, value] of Object.entries(this.researchTiles)) {
            this.changeVariables(value.variables, value.currLevelProp()[0])
        }
    },

    resetVariables: function() {
        for (const [key, value] of Object.entries(this.researchTiles)) {
            this.changeVariables(value.variables, value.resetVariables, "set")
        }
    },

    centerResearchView: function() {
        let scrollElement = document.getElementById("researchTile" + this.currentResearchTile)
        scrollElement.scrollIntoView({behavior: "instant", block: "center", inline: "center"})
    },

    displayResearchInSidebar: function(researchID) {
        this.currentResearchTile = researchID

        let thisResearch = this.researchTiles[researchID]
        displayInID("researchName", thisResearch.name)
        displayInID("researchPositionY", thisResearch.coords[0])
        displayInID("researchPositionX", -thisResearch.coords[1])
        displayInID("researchLevelAmount", thisResearch.currLevel())

        displayInID("researchDescription", thisResearch.description)

        if (thisResearch.currLevelProp()[1].length == 0) {
            addClass("researchProcess", "blank")
        } else {
            displayInID("researchProcessInputs", detailedList(thisResearch.currLevelProp()[1]))
            removeClass("researchProcess", "blank")
        }

        if (thisResearch.currLevel() >= thisResearch.maxLevel) {
            addClass("researchProcessButton", "blank")
        } else {
            displayInID("researchTime", thisResearch.currLevelProp()[3])
            displayInID("researchPower", thisResearch.currLevelProp()[2])
            removeClass("researchProcessButton", "blank")
        }

        displayInSidebar("research")
    },

    resetLinks: function() {displayInID("researchLinksLines", "")},
    createLink: function(from, to) {
        let multiplier = PIXELSPERREM * this.researchTilesStepSize
        displayAddInID("researchLinksLines", `<line x1="${from[0] * multiplier}" y1="${to[0] * multiplier}" x2="${from[1] * multiplier}" y2="${to[1] * multiplier}" class="SVGborder"></line>`)
    },

    linkResearches: function(ID1, ID2) {
        let pos1 = this.researchTiles[ID1].coords
        let pos2 = this.researchTiles[ID2].coords

        this.createLink(pos1, pos2)
    },

    branchResearch: function(ID1, IDlist) {
        IDlist.forEach(e => {
            this.linkResearches(ID1, e)
        })
    },

    displayResearch: function(key) {
        let value = this.researchTiles[key]
        if (!value.unlocked) {return}

        let posX = this.researchTilesStepSize * (value.coords[0] + this.researchMaxCoords[0] + this.researchTilesCenter[0])
        let posY = this.researchTilesStepSize * (value.coords[1] + this.researchMaxCoords[1] + this.researchTilesCenter[1])
        
        let completed = (value.currLevel() >= value.maxLevel) ? " researchTileCompleted" : ""
        displayAddInID("researchTiles",
            `<div class="researchTileContainer researchTileBasic${completed}" id="researchTile${key}" onclick='Research.displayResearchInSidebar(\"${key}\")'
                style="top: ${posY}rem; left: ${posX}rem;">
                <div class="researchTile">
                    <img class="researchTileImg small" src="images/research/${key}.svg" alt="${value.name}">
                    <p class="researchTileHeader" id="researchHeader${key}">${arabicToRoman(value.currLevel())}</p></div></div>`)

        this.branchResearch(key, value.linksFrom)
    },

    displayResearches: function() {
        displayInID("researchTiles", "")

        displayAddInID("researchTiles",
            `<svg id="researchLinks" xmlns="http://www.w3.org/2000/svg">
                <g id="researchLinksLines"></g>
                Sorry, but your browser does not support inline SVGs, and you won't be getting any of that links that I've spend so much time on :(.)
            </svg>`)

        let linksW = PIXELSPERREM * this.researchTilesStepSize * 2 * this.researchMaxCoords[0]
        let linksH = PIXELSPERREM * this.researchTilesStepSize * 2 * this.researchMaxCoords[1]

        document.getElementById("researchLinks").setAttribute("width", linksW)
        document.getElementById("researchLinks").setAttribute("height", linksH)
        document.getElementById("researchLinksLines").setAttribute("transform", `translate(${0.5 * linksW}, ${0.5 * linksH})`)

        for (const [key, value] of Object.entries(this.researchTiles)) {
            this.displayResearch(key)
        }
    },

    displayResearchesFromList: function(list) {
        if (list.length) {
            list.forEach(e => {
                this.researchTiles[e].unlocked = true
                this.displayResearch(e)
            })
        }
    },

    updateResearchDisplay: function(researchID) {
        let thisResearch = this.researchTiles[researchID]
        if (thisResearch.currLevel() >= thisResearch.maxLevel) {
            addClass("researchTile" + researchID, "researchTileCompleted")
        }
        displayInID("researchHeader" + researchID, arabicToRoman(thisResearch.currentLevel))
    },

    upgradeResearch: function() {
        let thisResearch = this.researchTiles[this.currentResearchTile]
        if (thisResearch.currLevel() < thisResearch.maxLevel) {
            let thisResearchLevel = thisResearch.currLevelProp()
            if (!!Generator.subPower(thisResearchLevel[2])) {
                if (Recipe.checkCraftingReq(thisResearchLevel[1])) {
                    Resource.subResources(thisResearchLevel[1])
                    this.researchTiles[this.currentResearchTile].currentLevel += 1
                    if (thisResearch.currLevel() >= thisResearch.maxLevel) {
                        // Display all of the new research
                        this.displayResearchesFromList(thisResearch.linksTo)
                    }

                    // Maye different types of variable changes?, like infinite ones that just multiply vars by some value?
                    switch (thisResearch.type[0]) {
                        default: case "a": {
                            this.changeVariables(thisResearch.variables, thisResearch.levels[thisResearch.currLevel()][0], "add")
                            break;
                        }
                        case "m": {
                            this.changeVariables(thisResearch.variables, thisResearch.levels[thisResearch.currLevel()][0], "mul")
                            break;
                        }
                    }

                    switch (thisResearch.type[1]) {
                        default: case "n": {break;}
                        case "i": {
                            let costFunction = thisResearch.type[2]
                            let varsFunction = thisResearch.type[3]
                            let techLevel = thisResearch.maxLevel

                            let basicVars = thisResearch.currLevelProp()[0]
                            let basicCost = thisResearch.currLevelProp()[1]
                            let pastPower = thisResearch.currLevelProp()[2]
                            let pastTime = thisResearch.currLevelProp()[3]

                            let taxedCost = basicCost.map(e => {return [e[0], costFunction(e[1], techLevel)]})
                            let taxedVars = basicVars.map(e => {return varsFunction(e, techLevel)})

                            thisResearch.levels.push([taxedVars, taxedCost, costFunction(pastPower, techLevel), pastTime, ])
                            thisResearch.maxLevel += 1
                            break;
                        }
                    }

                    Time.warp(thisResearchLevel[3])
                }
            } else {
                Generator.addPower(thisResearchLevel[2])
            }
        }
        
        this.updateResearchDisplay(this.currentResearchTile)
        this.displayResearchInSidebar(this.currentResearchTile)
    },


}