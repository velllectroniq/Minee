


const OPTIONGROUPS = {
    MAIN:  "Main",
    DEBUG: "Debug"
}
const OPTIONS = [
    // main options
    {
        group: OPTIONGROUPS.MAIN,
        type: "checkbox",

        name: "Kill the main character?",
        desc: "Yeah, this one just kills the MC.",
        value: false,
        on: () => {

        },
        off: () => {

        },
    },

    // debug options
    {
        group: OPTIONGROUPS.DEBUG,
        type: "checkbox",

        name: "Additional buttons in selectors",
        desc: "Adds buttons which can bypass costs and time commitments to certain aspects of the game.",
        value: false,
        on: () => {
            let buttons = document.getElementsByClassName("debugButton")
            for (let e of buttons) {
                e.hidden = false
            }
        },
        off: () => {
            let buttons = document.getElementsByClassName("debugButton")
            for (let e of buttons) {
                e.hidden = true
            }
        },
    },
]

function displayOptions() {
    let fMain  = document.createDocumentFragment()
    let fDebug = document.createDocumentFragment()

    for (let i = 0; i < OPTIONS.length; i++) {
        let option = OPTIONS[i]

        let node = null
        if (option.type === "checkbox") {
            node = document.importNode(document.getElementById("listCheckboxTemplate").content, true)

            node.querySelector("input").id = `option_${i}`
            node.querySelector("span").textContent = option.name
            node.querySelector(".small").textContent = ` - ${option.desc}`

            node.querySelector("input").addEventListener("click", (e) => pressOption(i))
        }

        if (option.group === OPTIONGROUPS.MAIN) {
            fMain.append(node)
        } else {
            fDebug.append(node)
        }
    }

    document.getElementById("optionsMain" ).append(fMain)
    document.getElementById("optionsDebug").append(fDebug)
}

function pressOption(optionNID) {
    let option = OPTIONS[optionNID]

    if (option.value) {
        option.off()
        option.value = false
    } else {
        option.on()
        option.value = true
    }
}






class Value {
    constructor(type, baseValue, maxValue = -1, unit = UNIT.number, text) {
        this.type = type
        this.baseValue = baseValue // just as a reminder of where we were
        this.value     = baseValue
        this.maxValue  = maxValue

        this.unit = unit
        this.text = text // how the variable will be displayed
    }

    add(amount) {
        this.value += amount
    }
}

const STATS = {
    menusOpened: new Value("int", 0, -1, UNIT.number, "Amount of opened menus"),
    orbitalConnections: new Value("int", 0, -1, UNIT.number, "Orbital Connection Linkages")
}

function drawStats() {
    let f = document.createDocumentFragment()

    for (const [key, value] of Object.entries(STATS)) {
        let node = document.importNode(document.getElementById("researchCumulativeTemplate").content, true)

        node.querySelector("p").id = `stat_${key}`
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

        f.append(node)
    }

    document.getElementById("statistics").append(f)
}

function updateStats() {
    for (const [key, value] of Object.entries(STATS)) {
        let node = document.getElementById(`stat_${key}`)
        node.querySelector(".amount").textContent = value.value
    }
}



const MMM = [
    "undefined :)",
    "Have a good day!",
    "Go on, do something",
    "hello",
    "Huh.",
    "Chess battle advanced.",
    "Trans rights!",
    "Hello there.",
]
const MMMtitle = [
    "Just a tick. Don't worry about it.",
    "General Kenobi!",
    "title.",
    "t(i/ur)tle.",
]

function displayMMM() {
    let node = document.getElementById("mainMenuMessage")
    node.title       = randList(MMMtitle)
    node.textContent = randList(MMM)
}




let itemCount = 0
// various items that you can gather on your shelves
// awarded mostly for achievement-like stuff
const ITEMS = [
    {
        name: "Chekhov's gun",
        desc: "It lays there, unbothered, waiting to be used in the finale of this Game.",
        src: "chekhovsGun.svg",
        reason: "Starting the Minee up.",
    },
    {
        name: "An old calendar",
        desc: "Left there by the previous owner",
        src: "calendar.svg",
        reason: "Looking at the shelves.",
    },
    {
        name: "Freudian slip",
        desc: "A small slip of paper, autographed by someone named Freud",
        src: "freudianSlip.svg",
        reason: "Looking through the previous owners' stuff.",
    },
]

function drawItems() {
    let f = document.createDocumentFragment()

    for (let i = 0; i < ITEMS.length; i++) {
        let item = ITEMS[i]
        let node = document.importNode(document.getElementById("shelfItemTemplate").content, true)

        node.querySelector("div").id = `Item_${item.name}`
        node.querySelector("img").alt = item.name
        node.querySelector("img").title = item.name
        node.querySelector("img").src = `./img/curiosities/${item.src}`
        node.querySelector("img").setAttribute("data-to-show", i)

        f.append(node)
    }

    document.getElementById("cabinShelves").append(f)
    document.getElementById("itemsMaxAmount").textContent = ITEMS.length
}

function displayItem(nid) {
    if (nid === null) {
        return false
    }

    // display the item in a dialog
    let dialog = document.getElementById("dialogItems")
    let item = ITEMS[nid]

    dialog.querySelector("h2").textContent = item.name
    dialog.querySelector("p").textContent = item.desc
    dialog.querySelector(".reason").textContent = item.reason
    dialog.querySelector("img").src = `./img/curiosities/${item.src}`

    showDialog(2)
}

// show an item on the shelf
function giveItem(nid, announce = true) {
    let itemBox = document.getElementById(`Item_${nid}`)

    if (itemBox.hidden) {
        itemBox.hidden = false

        if (announce) {
            message(`Recieved a new Item: "${nid}"`)
        }
    }

    itemCount++
    document.getElementById("itemsAmount").textContent = itemCount
}