
class person {
    constructor(name, alias, age, desc) {
        this.name = name
        this.alias = alias

        this.age = age
        this.desc = desc
    }

    displayDetails() {
        displayInID("OCOname", this.name)
    }
}

var orbitalConveyor = {
    offerHistory: 0,

    currentOfferState: -Infinity,
    OFFERSTATES: { // balanced ternary in practice:
        NOTREAD: -1,
        DENIED: 0,
        ACCEPTED: 1,
    },
    wasDialogOpenInNearPast: false,

    changeConnectionState: function(newState) {
        this.currentOfferState = this.OFFERSTATES[newState]
    },

    offerConnection: function() {
        pauseGame(false)

        this.displayConnectionOffer()

        document.getElementById("orbitalConnectionConfirmation").showModal()
        this.changeConnectionState("NOTREAD")
        this.wasDialogOpenInNearPast = true
    },

    denyConnection: function() {
        document.getElementById("orbitalConnectionConfirmation").close()
        this.changeConnectionState("DENIED")
        this.wasDialogOpenInNearPast = false

        Messages.write("important", "Conveyor Linkage Denied.")
        pauseGame(false)
    },
    
    acceptConnection: function() {
        document.getElementById("orbitalConnectionConfirmation").close()
        this.changeConnectionState("ACCEPTED")
        this.wasDialogOpenInNearPast = false
        
        Messages.write("important", "Conveyor Linkage Accepted.")
        this.openConveyorDialog()
    },

    currentConveyor: 0,
    conveyors: [
        {
            id: "r6g",
            alias: "Nativity",
            operator: new person(
                "Joheses MacFie",
                "Sky Jesus",
                46,
                "")
        },
    ],

    displayConnectionOffer: function() {
        let thisConv = this.conveyors[this.currentConveyor]

        displayInID("conveyorID", thisConv.id)
        displayInID("conveyorAlias", thisConv.alias)
        displayInID("conveyorOperator", thisConv.operator.name)
        displayInID("conveyorOperatorAlias", thisConv.operator.alias)

        let posR = Time.getRandomInt(10, 430) //km
        let posAngle = Time.getRandomFloat() * 2 * π

        let posN = round(posR * Math.cos(posAngle), 1000)
        let posE = round(posR * Math.sin(posAngle), 1000)
        displayInID("conveyorPositionNorth", (posN < 0 ? "-" : "+") + Math.abs(posN))
        displayInID("conveyorPositionEast", (posE < 0 ? "-" : "+") + Math.abs(posE))
    },

    openWaitingDialog: function(waitingText) {
        if (WAITBEFORELINKAGE) {
            document.getElementById("waitDialog").showModal()
            displayInID("waitingDialogText", waitingText)

            displayInID("waitingDialogSeconds", 5)
            setTimeout(function() {displayInID("waitingDialogSeconds", 4)}, 500)
            setTimeout(function() {displayInID("waitingDialogSeconds", 3)}, 1000)
            setTimeout(function() {displayInID("waitingDialogSeconds", 2)}, 1500)
            setTimeout(function() {displayInID("waitingDialogSeconds", 1)}, 2000)
    
            setTimeout(function() {document.getElementById("waitDialog").close()}, 2500)
        }
    },

    openConveyorDialog: function() {
        document.getElementById("orbitalConveyorLinkages").showModal()
        document.getElementById("orbitalConveyorLinkagesOperatorImg").src = "images/characters/operators/" + this.conveyors[this.currentConveyor].operator.name.replace(/\s/g, '') + ".svg"
        this.conveyors[this.currentConveyor].operator.displayDetails()

        this.conversations.character = this.conveyors[this.currentConveyor].operator.name
        this.conversations.dialogueID = "STARTOFDIALOGUE"
        this.conversations.dialoguePart = 0
        this.dialogueForward()

        ColonyDemands.rollDemands()
        ColonyDemands.rollSlogan()

        this.openWaitingDialog("Waiting for the Connection...")
    },

    lastOpenTab: "ColonyTrust",
    displayTab: function(tabID) {
        addClass("tabOCColonyTrust", "blank")
        addClass("tabOCCharacterInfo", "blank")

        removeClass("buttonOCColonyTrust", "currentButton")
        removeClass("buttonOCCharacterInfo", "currentButton")

        if (tabID != this.lastOpenTab) {
            removeClass("tabOC" + tabID, "blank")
            addClass("buttonOC" + tabID, "currentButton")

            this.lastOpenTab = tabID
        } else {
            this.lastOpenTab = ""
        }
    },

    colonyTrust: {
        amount: 0,
        amountMax: 4,

        level: 0,
    },

    addColonyTrust(amount) {
        if (this.colonyTrust.amount + amount >= this.colonyTrust.amountMax) {
            let over = this.colonyTrust.amount + amount - this.colonyTrust.amountMax
            this.colonyTrust.amount = 0

            this.colonyTrust.level += 1
            this.colonyTrust.amountMax = this.colonyTrustInLevel(this.colonyTrust.level)

            this.addColonyTrust(over)
        } else {
            this.colonyTrust.amount += amount
            this.displayColonyTrust()
        }
    },

    colonyTrustInLevel(level) {
        return 2 ** (level + 2)
    },

    displayColonyTrust: function() {
        displayInID("colonyTrustLevel", this.colonyTrust.level)
        displayInID("colonyTrustAmount", round(this.colonyTrust.amount))
        displayInID("colonyTrustMax", this.colonyTrust.amountMax)

        document.getElementById("colonyTrustProgress").value = this.colonyTrust.amount
        document.getElementById("colonyTrustProgress").max = this.colonyTrust.amountMax
        document.getElementById("colonyTrustProgress").title = "Colony Trust: " + this.colonyTrust.amount + " / " + this.colonyTrust.amountMax
    },

    // ////////////////////////////////////////////////////////////////////////////////////////////////
    // CONVERSATIONS
    // ////////////////////////////////////////////////////////////////////////////////////////////////
    conversations: {
        character: "Joheses MacFie",
        dialogueID: "STARTOFDIALOGUE",
        dialoguePart: 0,
    },

    dialogueForward: function() {
        let convs = this.conversations

        if (convs.dialogueID == "ENDOFDIALOGUE") {
            return 0
        }

        let thisDialogue = CONVERSATIONS[convs.character][convs.dialogueID]
        if (convs.dialoguePart < thisDialogue[0].length) {
            this.addDialogueLine(thisDialogue[0][convs.dialoguePart])
            convs.dialoguePart += 1
        } else {
            this.addDialogueChoices(thisDialogue[1])
        }
    },

    addDialogueLine: function(text) {
        displayAddInID("orbitalDialoguesActual", "<p class='dialogue'>" + text + "</p>")
    },

    addDialogueAnswer: function(text, goToDialogueID) {
        displayAddInID("orbitalDialoguesActual", "<p class='dialogue dialogueChosen'>" + text + "</p>")
        addClass("orbitalDialoguesButtons", "blank")

        this.conversations.dialoguePart = 0
        this.conversations.dialogueID = goToDialogueID
    },

    addDialogueChoices: function(optionsArray) {
        let buttons = ""
        optionsArray.forEach(e => {
            if (e[1] == 0) {
                e[1] = e[0]
            }
            buttons += `<button class="dialogueOption" onclick="orbitalConveyor.addDialogueAnswer('${e[1]}', '${e[2]}')">${e[0]}</button>`
        })
        displayInID("orbitalDialoguesButtons", buttons)
        removeClass("orbitalDialoguesButtons", "blank")
    },
}

const COLONYSLOGANS = [
    "The Colony Trusts You",
    "The Colony Loves You",
    "The Colony Depends on You",
    "The Colony Wants You",
    "The Colony Understands You",
]

const COLONYDEMANDSARRAY = {
    // resource name: [chance to use (0 to 1), min-max of number of items, min-max of colony trust per item]
    "TriDone":              [1.0, [1, 1],   [4, 8]],
    "PanelPV":              [0.5, [5, 20],  [0.8, 1.2]],
    "WaferSilicone":        [0.2, [4, 6],   [1, 1.8]],
    "RodElectronic":        [0.9, [20, 40], [0.3, 0.6]],
    "DustPureRE":           [0.9, [1, 2],   [1.5, 3]],
    "IngotIron":            [0.6, [10, 25], [0.1, 0.2]],
}

var ColonyDemands = {
    currentDemands: {
        // resource name: [number of items in batch, colony trust per batch]
    },

    rollDemands: function() {
        this.currentDemands = {}
        for (const [key, value] of Object.entries(COLONYDEMANDSARRAY)) {
            if (Time.getRandomFloat() <= value[0]) {
                let itemNum = randomInt(value[1][0], value[1][1])
                let colonyTrust = randomInt(value[2][0] * 10, value[2][1] * 10) / 10 * itemNum

                this.currentDemands[key] = [itemNum, colonyTrust]
            }
        }

        this.displayDemands()
    },

    displayDemands: function() {
        let demands = ""
        for (const [key, value] of Object.entries(this.currentDemands)) {
            let r = RESOURCES[key]
            demands += `
                <div class="selectiveDiv flexGrow" onclick="ColonyDemands.sellResource('${r.name}')">
                    <p class="colonyDemand">
                        <a class="underlined">${r.properName}</a><br>
                        <span class="small">The Colony wants</span> ${value[0]}<span class="small">${r.unit}</span> ${r.properName}<br>
                        <span class="small">(out of</span> ${r.amount}<span class="small">${r.unit}</span> ${r.properName} <span class="small">in Storage)</span><br>
                    </p>
                    <p class="small end">[<span class="big">+${round(value[1])}</span> Colony Trust]</p>
                </div>`
        }

        displayInID("colonyDemands", demands)
    },

    sellResource: function(name) {
        let thisRes = this.currentDemands[name] 
        if (Recipe.checkCraftingReq([[name, thisRes[0]]])) {
            RESOURCES[name].sub(thisRes[0])
            orbitalConveyor.addColonyTrust(thisRes[1])

            this.displayDemands()
        }
    },

    rollSlogan: function() {
        displayInID("colonySlogan", randomListItem(COLONYSLOGANS))
    },
}