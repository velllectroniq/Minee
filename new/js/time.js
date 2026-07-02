
const EPOCH = 52432215361

const HOURMINUTES = 60 // pretty standard so far
const DAYHOURS = 26 // wait, what?
const WEEKDAYS = 8 // ok.
const YEARWEEKS = 13

const CONNECTIONTIME = WEEKDAYS * DAYHOURS * HOURMINUTES // a whole week worth of minutes
const CONNECTIONMAX  = DAYHOURS * HOURMINUTES * 0.5 // max time that the connection stays open

let TIME = {
    minutes: 0,
    hours: 0,
    days: 0,
    weeks: 0,
    years: 0,

    // also contains info about the connection and the colony
    wasConnected: true,
    isConnected: false,
    connection: 0,
    colonyRequirements: [],

    colonyTrust: 0,
    colonyTrustLevel: 0,
    colonyTrustMax: 10,

    // which dialogue is displayed currently
    dialogue: null,
}

// run time logic
function runTime() {
    TIME.minutes++

    if (TIME.minutes % HOURMINUTES === 0) {
        TIME.hours++

        if (TIME.hours % DAYHOURS === 0) {
            TIME.days++

            if (TIME.days % WEEKDAYS === 0) {
                TIME.weeks++

                if (TIME.weeks % YEARWEEKS === 0) {
                    TIME.years++
                }

                // setup the connection
                scheduleConnection()

                // update system planets
                updateSystemObjects()
            }
        }

        // deny the connection after an hour has passed
        if (TIME.isConnected) {
            denyConnection()
        }
    }
}

/**
 * Displays the current time in the top-left button
 */
function displayTime() {
    document.getElementById("timeMajor").textContent = `${pad(TIME.weeks % YEARWEEKS)}:${TIME.days % WEEKDAYS}`
    document.getElementById("timeMinor").textContent = `${pad(TIME.hours % DAYHOURS)}:${pad(TIME.minutes % HOURMINUTES)}`
}

function displayTimeTab() {
    document.getElementById("timeTotal").textContent = TIME.minutes

    // EPOCH time
    document.getElementById("timeDetailed").textContent = EPOCH + TIME.minutes * 60

    let timeToConnection = 0
    if (TIME.isConnected) {
        timeToConnection = HOURMINUTES - (TIME.minutes % HOURMINUTES)
    } else {
        timeToConnection = CONNECTIONTIME - (TIME.minutes % CONNECTIONTIME)
    }

    document.getElementById("connectionTime").textContent = timeToConnection
}





const COLONYLEVELTOOHIGH = "A Little Bit More Experienced Person"
const COLONYLEVELS = [
    { // 0
        name: "Novice Novice",
    },
    { // 1
        name: "Less Novice Novice",
        f: () => {

        }
    },
    { // 2
        name: "Almost Not Novice Novice",
        f: () => {

        }
    },
]

function getColonyLevelName(n) {
    if (n >= COLONYLEVELS.length) {
        return COLONYLEVELTOOHIGH
    } else {
        return COLONYLEVELS[n].name
    }
}

function getColonyLevelRewards(n) {
    if (n >= COLONYLEVELS.length) {
        message(`The colony trusts You enough to award you with the rank with the number ${n}`)
    } else {
        message(`The colony trusts You enough to award you with the rank of ${getColonyLevelName(n)}`)
        COLONYLEVELS[n].f?.()
    }
}

function addColonyTrust(amount) {
    if (TIME.colonyTrust + amount > TIME.colonyTrustMax) {
        let diff = TIME.colonyTrust + amount - TIME.colonyTrustMax
        TIME.colonyTrust = 0
        TIME.colonyTrustLevel++
        TIME.colonyTrustMax = 10 * 2 ** (TIME.colonyTrustLevel) // 

        getColonyLevelRewards(TIME.colonyTrustLevel)
        addColonyTrust(diff)
    } else {
        TIME.colonyTrust += amount
        displayColonyTrust()
    }
}

function displayColonyTrust() {
    let bar = document.getElementById("colonyLevel")

    bar.value = TIME.colonyTrust
    bar.max = TIME.colonyTrustMax

    document.getElementById("colonyLevelAmount").textContent = romanize(TIME.colonyTrustLevel)
    document.getElementById("colonyLevelName").textContent =   getColonyLevelName(TIME.colonyTrustLevel)
    document.getElementById("colonyLevelXP").textContent =     round(TIME.colonyTrust)
    document.getElementById("colonyLevelMaxXP").textContent =  TIME.colonyTrustMax
}





const COLONYMESSAGES = [
    "The Colony Loves You",
    "The Colony Wants You"
]

const COLONYREQUIREMENTS = [
    // amount: [min, max, mult], the same for the reward, min to max means a natural number, mult can multiply it to get a rational one
    {type: "resource", weight: 1, name: "carbon", from: 0, amount: [100, 1000, 10], reward: [10, 20, 0.2]},
]

function drawColonyRequirements() {
    let f = document.createDocumentFragment()

    for (let i = 0; i < COLONYREQUIREMENTS.length; i++) {
        let resource = RESOURCES[COLONYREQUIREMENTS[i].name]
        let node = document.importNode(document.getElementById("colonyRequirement").content, true)

        node.querySelector("p").id = `colonyRequirement${i}`
        node.querySelector(".unit").textContent = `${resource.unit} of`
        node.querySelector(".underline").textContent = resource.name
        node.querySelector("p").setAttribute("data-to-give", i)
        node.querySelector("p").hidden = true

        node.querySelector("p").addEventListener("click", (e) => giveColonyResources(i))

        f.append(node)
    }

    document.getElementById("colonyResourceRequirements").append(f)
}

// after scheduling a connection, you have until the end of an hour to accept it
function scheduleConnection() {
    TIME.isConnected = true
    if (TIME.wasConnected) {
        // choose a new railgun only when the old one _was_ actually talked with
        chooseConnection()
    }
    displayConnectionButton(true)
}

function denyConnection() {
    TIME.isConnected = false
    displayConnectionButton(false)
}

function acceptConnection() {
    TIME.wasConnected = true
}

// choose what railgun conveyor is going to connect to the Minee
function chooseConnection() {
    let possibleConnections = []

    let connectionAmount = STATS.orbitalConnections.value
    for (let i = 0; i < CONVERSATIONS.length; i++) {
        let convo = CONVERSATIONS[i]

        if (connectionAmount >= convo.fromConnection) {
            possibleConnections.push(i)
        }
    }

    // update the connection
    TIME.connection = randList(possibleConnections)

    // choose this connection's colony's requirements
    let reqs = []
    for (let i = 0; i < COLONYREQUIREMENTS.length; i++) {
        let ithReq = COLONYREQUIREMENTS[i]
        if (ithReq.from <= connectionAmount && ithReq.weight >= rand()) {
            let nextReq = {
                type: ithReq.type,
                id: ithReq.name,
                nid: i,
                amount: randInt(ithReq.amount[0], ithReq.amount[1]) * ithReq.amount[2],
                reward: randInt(ithReq.reward[0], ithReq.reward[1]) * ithReq.reward[2]
            }
            reqs.push(nextReq)

            // display the needed requirement
            let reqNode = document.getElementById(`colonyRequirement${i}`)

            reqNode.querySelector(".amount").textContent = round(nextReq.amount)
            reqNode.querySelector(".reward").textContent = round(nextReq.reward)
            reqNode.hidden = false
        }
    }

    TIME.colonyRequirements = reqs
}

function giveColonyResources(i) {
    let ithReq = TIME.colonyRequirements[i]

    if (!checkRequirementsList([ithReq])) {
        message("Insufficient resources!")
        return false
    }

    takeRequirementsList([ithReq])
    
    // give the colony trust and hide the option of giving more resources
    addColonyTrust(ithReq.reward)
    let reqNode = document.getElementById(`colonyRequirement${i}`)
    reqNode.hidden = true

    message("Colony now trusts you a little more!")
}

function displayColony() {
    document.getElementById("dialogConversationColonyMessage").textContent = randList(COLONYMESSAGES)

    // describe the person
    let currentConnection = CONVERSATIONS[TIME.connection]
    document.getElementById("dialogConversationPerson").src = `./img/people/${currentConnection.img}`

    document.getElementById("dialogConversationName"         ).textContent = currentConnection.name
    document.getElementById("dialogConversationNameAlias"    ).textContent = currentConnection.alias
    document.getElementById("dialogConversationConveyor"     ).textContent = currentConnection.conveyor
    document.getElementById("dialogConversationConveyorAlias").textContent = currentConnection.conveyorAlias
    document.getElementById("dialogConversationDesc"         ).innerHTML   = currentConnection.desc

    displayColonyTrust()
    displayDialogue(TIME.dialogue)
}



function displayConnectionButton(toConnect) {
    if (toConnect) {
        connectionButton = document.getElementById("connectionButton")
        connectionButton.textContent = "Manage the Orbital Connection"
        connectionButton.title = "Speak wih the captain of the closest Orbital Railgun to accept or deny the Orbital Connection"
        connectionButton.disabled = false
    } else {
        connectionButton = document.getElementById("connectionButton")
        connectionButton.textContent = "Orbital Connection not available"
        connectionButton.title = "This Minee is not scheduled for any Orbital Connections"
        connectionButton.disabled = true
    }
}

function displayConnectionDialog() {
    let conversation = CONVERSATIONS[TIME.connection]
    let talked = conversation.talked

    document.getElementById("connectionConveyorID").textContent = conversation.conveyor
    document.getElementById("connectionConveyorAlias").textContent = talked ? conversation.conveyorAlias : "?"
    document.getElementById("connectionOperator").textContent = conversation.name
    document.getElementById("connectionOperatorAlias").textContent = talked ? conversation.alias : "?"
}




function GOTO(next = "") {return [{type: "init", text: "...", next: next}]} // isn't goto a bad practice?
function NODE(text = "", answers = []) {return {text: text, answers: answers}}
function CHOICE(text = "", next = "") {return {text: text, next: next}}
const END = [{text: "END"}]
/**
 * An object which contains all conversations with the NPCs
 */
const CONVERSATIONS = [
{
    name: "Joheses MacFie",
    alias: "Sky Jesus",
    conveyor: "r6g",
    conveyorAlias: "Nativity",

    img: "JohesesMcFie.svg",
    desc: ``,

    fromConnection: 10000, // minimal connection number to see this NPC
    noEncounters: 0,
    talked: false, // whether or not this NPC had already got through a conversation with the player, responsible for giving other dialogues if the main storyline was finished

    startDialogues: ["_", "_"], // the first string is always set on the first encounter, every other gets any other
    dialogue: {
        "_": {
            text: "Hi, neighbour.",
            answers: [{type: "init", text: "...", next: "0"}]
        },
        "0": {
            text: "Hello.",
            answers: [
                {
                    text: `hi`,
                    next: "_",
                    chosen: () => {console.log(9)}
                },
                {
                    text: `hello`,
                    next: "_"
                }
            ]
        }
    }
},
{
    name: "Syie Raffar",
    alias: "-",
    conveyor: "54o",
    conveyorAlias: "NEaT",

    img: "SyieRaffar.svg",
    desc: `I am a self proclaimed master fisher, and a master maybe only because there's a smidgen of actual fisher populace 'mong the Minee's Crews anymore.<br><br>Oh well, someone has to keep the tradition going.`,

    fromConnection: 0,
    noEncounters: 0,
    talked: false,

    startDialogues: ["_", "_"],
    dialogue: {
        "_": NODE("Oh my, hello Thomas!", GOTO("0")),
        "0": NODE("Wait, you aren't...", GOTO("1")),
        "1": NODE("Who are you?", [CHOICE("*Mumble your name*", "2"), CHOICE("*Say nothing*", "2")]),
        "2": NODE("...", GOTO("3")),
        "3": NODE("You are the new one, right? The one that Thomas told me will be... 'replacing' him...", END),
    }
}
]

// displays the next parts of the current dialogue from the current connection
function displayDialogue() {
    let currentConversation = CONVERSATIONS[TIME.connection]

    if (TIME.dialogue === null || TIME.dialogue === undefined) {
        let dialogueOptions = currentConversation.startDialogues

        // set the starting dialogue
        let startDialogue = ""
        if (currentConversation.talked) {
            startDialogue = dialogueOptions[0]
        } else {
            startDialogue = randList(dialogueOptions.toSpliced(0, 1))
        }

        // add the initializing button
        setDialogueButtons([{
            type: "init",
            text: "Initiate a Dialogue",
            next: startDialogue
        }])

        return false
    }

    let currentDialogue = currentConversation.dialogue[TIME.dialogue]

    // display normal dialogue
    let node = document.createElement("p")
    node.classList.add("dialogue")
    node.textContent = currentDialogue.text
    document.getElementById("dialogConversationConversation").append(node)

    setDialogueButtons(currentDialogue.answers)
    return true
}

function setDialogueButtons(choices) {
    let f = document.createDocumentFragment()

    for (let i = 0; i < choices.length; i++) {
        let option = choices[i]
        let node = document.createElement("button")
        node.classList.add("bigButton", "end")
        node.textContent = option.text

        node.setAttribute("data-to-write", option.next)
        node.setAttribute("data-to-get", option?.type !== "init" ? i : "")

        f.append(node)
    }

    document.getElementById("dialogConversationButtons").replaceChildren(f)
}

function clickDialogueButton(button) {
    let currentDialogue = CONVERSATIONS[TIME.connection].dialogue[TIME.dialogue]
    let nextDialogue = button.getAttribute("data-to-write")

    if (nextDialogue === null || nextDialogue === "undefined") return false

    let answer = button.getAttribute("data-to-get")
    if (answer !== "") {
        // write the response to the previous text
        let node = document.createElement("p")
        node.classList.add("mineeDialogue", "end")
        node.textContent = currentDialogue.answers[answer].text
        currentDialogue.answers[answer]?.chosen?.() // run the function
        document.getElementById("dialogConversationConversation").append(node)

        // if the dialogue has a bunch of buttons, give the player a breathing room
        if (currentDialogue.answers.length > 1) {
            setDialogueButtons(GOTO(nextDialogue))
            return false
        }
    }

    TIME.dialogue = nextDialogue
    displayDialogue()
}














const SYSTEMOBJECTS = {
    "Puff-68b": {
        type: "Star",
        desc: `A small star in the <i title="Eta Gamma Tau">ηγτ</i> stellar group. This star is where the third Dyson Swarm of the group is being built, thanks to the Minees on the surface of <a onclick="select('systemObject', 'Puffy')">Puffy</a>`,

        rotation: 1,
        rotationRadians: 1,
        orbitalPeriod: 1,
        distanceFromStarX: 0,
        distanceFromStarY: 0,

        top: 50,
        left: 50,
    },
    "Puffie": {
        type: "Planet",
        desc: `A really small rocky planet from which most of the Dyson Swarm Project is managed.`,

        rotation: 1.3,
        rotationRadians: 0,
        orbitalPeriod: 5.6,
        distanceFromStarX: 0.070703125,
        distanceFromStarY: 0.070703125,

        top: 50,
        left: 46.4648,
    },
    "Puffy": {
        type: "Planet",
        desc: `You are here.<br><br>A big rocky planet coated with a thin liquid ocean, rich in minerals and metals needed to create complex production chains involved in the production of satellites built for the Dyson Swarm.`,

        rotation: 35.1,
        rotationRadians: 0,
        orbitalPeriod: 112.9,
        distanceFromStarX: 0.5251953125,
        distanceFromStarY: 0.5251953125,

        top: 50,
        left: 23.7402,
    },
    "Puffly": {
        type: "Planet",
        desc: `The biggest of the three planets, a massive gasseus sub-giant.`,

        rotation: 119.3,
        rotationRadians: 0,
        orbitalPeriod: 164.6,
        distanceFromStarX: 0.675390625,
        distanceFromStarY: 0.675390625,

        top: 50,
        left: 16.2305,
    },
}

// displays the system map objects in the correct places
function drawSystemObjects() {
    for (const [key, value] of Object.entries(SYSTEMOBJECTS)) {
        let objectNode = document.getElementById(`systemObject${key}`)

        value.rotationRadians = (2 * π * value.rotation) / value.orbitalPeriod
        objectNode.style.top  = `${100 - (Math.sin(value.rotationRadians) * value.distanceFromStarY + 1) * 50}%`
        objectNode.style.left = `${100 - (Math.cos(value.rotationRadians) * value.distanceFromStarX + 1) * 50}%`
    }
}

function updateSystemObjects() {
    for (const [key, value] of Object.entries(SYSTEMOBJECTS)) {
        value.rotation += 1
        value.rotation %= value.orbitalPeriod
    }
}