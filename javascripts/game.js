
const π = Math.PI

// const GAMESTOPPED = true //Global game stop
const GAMESTOPPED = false //Global game stop

// const WAITBEFORELINKAGE = true
const WAITBEFORELINKAGE = false

const GO = true
// const GO = false

const L = console.log
const l = () => {L("L")}

const PAUSEMENUTICKERS = [
    "undefined :)",
    "Have a good day!",
    "Go on, do something",
    "hello",
    "Huh.",
    "Chess battle advanced.",
    "Trans rights!",
    "Hello there.",

    // "I'm inprisoned in a Ticker factory, and I can communicate only throught this field, you have to help me, I'm located at G- <span class='warning'>[WRITING TRANSMISSION STOPPED: ERROR CODE 12]</span>",
]
const PAUSEMENUTICKERSLEN = PAUSEMENUTICKERS.length
const PAUSEMENUTICKERTITLES = [
    "Just a tick. Don't worry about it.",
    "General Kenobi!",
    "title.",
    "t(i/ur)tle.",
]
const PAUSEMENUTICKERSTITLESLEN = PAUSEMENUTICKERTITLES.length

const TIMEOFDAY = [
    "0",
    "2",
    "4",
    "6",
    "8",
    "10",
    "12",
    "14",
    "16",
    "18",
    "20",
    "22",
    "24",
    "25",
    "23",
    "21",
    "19",
    "17",
    "15",
    "13",
    "11",
    "9",
    "7",
    "5",
    "3",
    "1",
]
const ALPHABET = [
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "I",
    "J",
    "K",
    "L",
    "M",
    "N",
    "O",
    "P",
    "S",
    "Q",
    "R",
    "S",
    "T",
    "U",
    "V",
    "X",
    "Y",
    "Z"
]

const TICKSINMINUTE = 1 // Change to 5 in actual version
const TICKSRATEMS = 1000 / TICKSINMINUTE

const MINSINHOUR = 60
const HOURINDAYS = 26
const DAYSINWEEK = 8

const TIMEFORWEEK = DAYSINWEEK * HOURINDAYS * MINSINHOUR // 12480

const EPOCH = 52432215361

var Time = {
    pauseFlag: false,
    tick: 0,
    mins: 0,
    hour: 0,
    days: 0,
    week: 0,
    timeOfDay: "0",

    tickTotal: 0,
    minsTotal: 0,
    hourTotal: 0,
    daysTotal: 0,
    weekTotal: 0,

    tickTheClock: function() {
        if (this.pauseFlag || GAMESTOPPED) {return -1}

        // Each tick:

        this.tick = this.tick % TICKSINMINUTE
        if (this.tick == 0) {
            this.mins += 1
            this.minsTotal += 1
            this.mins = this.mins % MINSINHOUR

            // Each minute:

            Zone.update()
            Drills.updateDrills()
            switch (currentTab) {
                case "time": {
                    this.displayDetail()
                    break;
                }

                case "position": {
                    if (GO) {
                        Zone.display()
                        Zone.displayEnemies()
                    }
                    break;
                }

                case "extraction": {
                    Drills.updateDrillDisplay()
                    break;
                }
            }

            if (this.mins == 0) {
                this.hour += 1
                this.hourTotal += 1
                this.hour = this.hour % HOURINDAYS

                // Each our:

                this.timeOfDay = TIMEOFDAY[this.hour - 1]
                Zone.displayTimeOfDay()
                this.updatePlanets()

                if (this.hour == 0) {
                    this.days += 1
                    this.daysTotal += 1
                    this.days = this.days % DAYSINWEEK

                    if (this.days == 0) {
                        this.week += 1
                        this.weekTotal += 1

                        // Each wek:

                        orbitalConveyor.offerConnection()
                    }
                }
            }

            this.display()
        }

        this.tick++
        this.tickTotal++
    },

    addTicks: function(amount) {
        this.tick += amount
    },

    addToBeforeWeek: function() {
        this.days = 7
        this.hour = 25
        this.mins = 59
    },

    warp: function(amount) {
        for (let i = 0; i < amount; i++) {
            this.tickTheClock()
        }

        Messages.write("clock", "[" + amount + "m passed]")
    },

    display: function() {
        displayInID("timeCard", tab(2, this.hour) + ":" + tab(2, this.mins))
        displayInID("weekCard", tab(2, this.week) + ":" + tab(2, this.days))
    },

    displayDetail: function() {
        displayInID("timekeepingMinutesSinceStart", this.minsTotal)
        displayInID("timekeepingEpoch", this.minsTotal * 60 + EPOCH)

        displayInID("timeToOrbitalConnectionTime", TIMEFORWEEK - this.mins % TIMEFORWEEK)
    },

    starSystem: {
        "Puffie": {
            rotation: 1.3,
            ratationRadians: 0,
            orbitalPeriod: 5.6,
            distanceFormStar: 0.070703125,

            top: 50,
            left: 46.4648,
        },
        "Puffy": {
            rotation: 35.1,
            ratationRadians: 0,
            orbitalPeriod: 112.9,
            distanceFormStar: 0.5251953125,

            top: 50,
            left: 23.7402,
        },
        "Puffly": {
            rotation: 119.3,
            ratationRadians: 0,
            orbitalPeriod: 164.6,
            distanceFormStar: 0.675390625,

            top: 50,
            left: 16.2305,
        },
    },

    updatePlanets: function() { //once per hour
        for (const [key, value] of Object.entries(this.starSystem)) {
            value.rotation += 1
            value.rotation %= value.orbitalPeriod

            value.ratationRadians = (2 * π * value.rotation) / value.orbitalPeriod
            value.top  = 100 - (Math.sin(value.ratationRadians) * value.distanceFormStar + 1) * 50
            value.left = 100 - (Math.cos(value.ratationRadians) * value.distanceFormStar + 1) * 50
        }

        this.displayPlanets()
    },

    displayPlanets: function() {
        for (const [key, value] of Object.entries(this.starSystem)) {
            document.getElementById("starSystemPlanetContainer" + key).style.left = value.left + "%"
            document.getElementById("starSystemPlanetContainer" + key).style.top  = value.top + "%"
        }
    },

    planetRoundAcuraccy: 100000000,
    showPlanet: function(name) {
        switch (name) {
            case "Puffie": {
                displayInID("planetName", "Planet: <span class='underlined'>Puffie</span>")
                let thisPlanet = this.starSystem["Puffie"]
                removeClass("techTime", "blank")
                displayInID("planetTime", round(thisPlanet.ratationRadians / thisPlanet.rotation, this.planetRoundAcuraccy))
                displayInID("planetDescription", `A really small planet from which most of the Dyson Swarm Project is managed.`)
                break;
            }
            case "Puffy": {
                displayInID("planetName", "Planet: <span class='underlined'>Puffy</span>")
                let thisPlanet = this.starSystem["Puffy"]
                removeClass("techTime", "blank")
                displayInID("planetTime", round(thisPlanet.ratationRadians / thisPlanet.rotation, this.planetRoundAcuraccy))
                displayInID("planetDescription", `A big rocky planet coated with a thin liquid ocean.`)
                break;
            }
            case "Puffly": {
                displayInID("planetName", "Planet: <span class='underlined'>Puffly</span>")
                let thisPlanet = this.starSystem["Puffly"]
                removeClass("techTime", "blank")
                displayInID("planetTime", round(thisPlanet.ratationRadians / thisPlanet.rotation, this.planetRoundAcuraccy))
                displayInID("planetDescription", `The biggest of the three planets, a massive gasseus sub-giant.`)
                break;
            }
            case "Star": {
                displayInID("planetName", "Star: <span class='underlined'>Puff-68b</span>")
                addClass("techTime", "blank")
                displayInID("planetDescription", `A small star in the <span class="big" title="Eta Gamma Tau">ηγτ</span> stellar group.<br>
                    This is where the third Dyson Swarm of the group is being built.`)
                break;
            }
        }

        displayInSidebar("planet")
    },

    cyrb128: function(str) {
        let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
        for (let i = 0, k; i < str.length; i++) {
            k = str.charCodeAt(i);
            h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
            h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
            h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
            h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
        }
        h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
        h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
        h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
        h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
        h1 ^= (h2 ^ h3 ^ h4), h2 ^= h1, h3 ^= h1, h4 ^= h1;
        return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
    },

    mulberry32: function(a) {
        return function() {
            var t = a += 0x6D2B79F5;
            t = Math.imul(t ^ t >>> 15, t | 1);
            t ^= t + Math.imul(t ^ t >>> 7, t | 61);
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        }
    },

    randSeed: [0, 0, 0, 0],
    rand: function() {return arguments},
    regenerateSeed: function() {
        this.randSeed = this.cyrb128("Minee" + Math.floor(Math.random() * 43))
        this.rand = this.mulberry32(this.randSeed[3]);

        Messages.log("World Seed is:", ...this.randSeed)
        Messages.log("[", this.randSeed[0].toString(16), this.randSeed[1].toString(16), this.randSeed[2].toString(16), this.randSeed[3].toString(16), "]")
    },


    getRandomFloat: function() {
        return this.rand()
    },

    getRandomInt: function(minBound, maxBound) {
        let diff = Math.abs(minBound - maxBound)
        return Math.floor(this.getRandomFloat() * diff) + minBound
    },
}

var Settings = {
    updateAuto: true,
    DEBUGMODE: true,

    autoUpdateSettings: function() {
        if (this.updateAuto) {
            this.updateSettings()
        }
    },

    updateSettings: function() {
        this.DEBUGMODE = checkIfChecked("optionCheckEnableDEBUG")

        if (this.DEBUGMODE) {
            for (e of document.getElementsByClassName("DEBUG")) {
                e.style.display = "block"
            }
        } else {
            for (e of document.getElementsByClassName("DEBUG")) {
                e.style.display = "none"
            }
        }
    },
}

var Messages = {
    write: function(classes, text) {
        document.getElementById("consoleText").innerHTML += `<span class="${classes}">${text}</span><br>`
        scrollToBottom("console")
    },

    log: function() {
        console.log(...arguments)
    },

    spam: function(length = 10) {
        for (let i = 0; i < length; i++) {
            Messages.write("message", "I'm spam")
        }
    },

    clear: function() {
        console.clear()
        document.getElementById("consoleText").innerHTML = ""
    },

    copy: function() {
        navigator.clipboard.writeText(document.getElementById("consoleText").innerText)
        // Messages.write("message", "Console content copied into system clipboard.")
    },
}

var Curiosities = {
    objects: {
        "Calendar": {
            title: "An old calendar",
            description: "Left there by the previous owner.",
            img: "calendar.svg"
        },
        "ChekhovsGun": {
            title: "Chekhov's gun",
            description: "It lays there, unbothered, waiting to be used in the finale of this Game.",
            img: "chekhovsGun.svg"
        },
        "FreudianSlip": {
            title: "Freudian Slip",
            description: "A small slip of paper, autographed by someone named Freud",
            img: "freudianSlip.svg"
        },
    },

    showObject: function(ID) {
        if (checkIfOpen("cabinCuriositiesTakeALook") || !ID) {
            document.getElementById("cabinCuriositiesTakeALook").close()
            document.getElementById("cabinCuriositiesImg").src = ""
        } else {
            let currObj = this.objects[ID]
            document.getElementById("cabinCuriositiesImg").src = "images/curiosities/" + currObj.img
            displayInID("cabinCuriositiesTitle", currObj.title)
            displayInID("cabinCuriositiesDescription", currObj.description)

            document.getElementById("cabinCuriositiesTakeALook").showModal()
        }
    }
}

// =============================================================================================================
// =============================================================================================================
// =============================================================================================================

// =============================================================================================================
// =============================================================================================================
// =============================================================================================================

const ROUNDACCURACY = 100000
function round(number, accuracy = ROUNDACCURACY) {
    return Math.round((number + Number.EPSILON) * accuracy) / accuracy
}

function clamp(min, number, max) {
    return Math.min(Math.max(number, min), max)
}

function randomObjectKey(object) {
    let keys = Object.keys(object)
    return object[keys[keys.length * Time.getRandomFloat() << 0]]
}

function randomListItem(list) {
    return list[list.length * Time.getRandomFloat() << 0]
}

// number from min (inclusive) to max (inclusive)
function randomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Time.getRandomFloat() * (max - min + 1)) + min;
}

function checkIfChecked(ID) {
    return document.getElementById(ID).checked
}

function detailedJoin(list) {
    let len = list.length
    if (len > 1) {
        list = list.map(e => {return e[1] + RESOURCES[e[0]].unit + " " + RESOURCES[e[0]].properName})
        return list.slice(0, len - 1).join(", ") + " and " + list[len - 1]
    } else {
        return list[0][1] + RESOURCES[list[0][0]].unit + " " + RESOURCES[list[0][0]].properName || ""
    }
}

function detailedList(lists) {
    return lists.map(e => {return `<div class="storagePile selectiveDiv" onclick="RESOURCES['${RESOURCES[e[0]].name}'].display()"><p>${e[1]}<span class="small">${RESOURCES[e[0]].unit}</span> <a class="underlined">${RESOURCES[e[0]].properName}</a></p></div>`})
}

function displayInID(ID, content) {
    document.getElementById(ID).innerHTML = content
}

function displayAddInID(ID, content) {
    document.getElementById(ID).innerHTML += content
}

function changeColor(color) {
    // chnaging of the Minee colors (when colors change, so do some details in the Cabin)
}

var currentPauseTab = ""
function displayPauseTab(ID) {
    removeClass("optionsPauseButton", "currentButton")
    removeClass("statisticsPauseButton", "currentButton")
    removeClass("infoPauseButton", "currentButton")

    addClass("optionsPauseTab", "blank")
    addClass("statisticsPauseTab", "blank")
    addClass("infoPauseTab", "blank")

    if (ID) {
        if (currentPauseTab == ID) {
            removeClass(ID + "PauseButton", "currentButton")
            addClass(ID + "PauseTab", "blank")
            currentPauseTab = ""
        } else {
            addClass(ID + "PauseButton", "currentButton")
            removeClass(ID + "PauseTab", "blank")
            currentPauseTab = ID
        }
    }
}

function displayInSidebar(ID) {
    addClass("processCard", "blank")
    addClass("resourceCard", "blank")
    addClass("enemyCard", "blank")
    addClass("drillCard", "blank")
    addClass("weaponCard", "blank")
    addClass("planetCard", "blank")
    addClass("researchCard", "blank")

    if (ID) {
        removeClass(ID + "Card", "blank")
    }
}

var currentTab = ""
function displayTab(ID) {
    displayRoom(false)

    addClass("timeWindow", "blank")
    addClass("processingWindow", "blank")
    addClass("drillingWindow", "blank")
    addClass("positionWindow", "blank")
    addClass("generatorWindow", "blank")
    addClass("researchWindow", "blank")
    addClass("houseWindow", "blank")

    removeClass("timeButton", "currentButton")
    removeClass("resourcesButton", "currentButton")
    removeClass("extractionButton", "currentButton")
    removeClass("positionButton", "currentButton")
    removeClass("generatorButton", "currentButton")
    removeClass("researchButton", "currentButton")
    removeClass("houseButton", "currentButton")

    addClass("emptyWindow", "blank")

    if (currentTab != ID) {
        switch (ID) {
            case "time": {
                Time.displayDetail()

                displayRoom("time")
                removeClass("timeWindow", "blank")
                addClass("timeButton", "currentButton")
                break;
            }

            case "extraction": {
                displayRoom("brushing")
                removeClass("drillingWindow", "blank")
                addClass("extractionButton", "currentButton")
                break;
            }

            case "resources": {
                Resource.displayStorage()
                Recipe.displayManufacturing()

                displayRoom("storage")
                removeClass("processingWindow", "blank")
                addClass("resourcesButton", "currentButton")
                break;
            }

            case "position": {
                if (Zone.mineeTargetType != "no") {
                    Zone.displayTarget(true)
                } else {
                    Zone.display()
                    displayRoom("position")
                }
                Zone.displayEnemies()

                removeClass("positionWindow", "blank")
                addClass("positionButton", "currentButton")
                break;
            }

            case "generator": {
                Generator.updateSwitchboard()

                displayRoom("switchboard")
                removeClass("generatorWindow", "blank")
                addClass("generatorButton", "currentButton")
                break;
            }

            case "research": {
                displayRoom("research")
                removeClass("researchWindow", "blank")

                Research.centerResearchView()

                addClass("researchButton", "currentButton")
                break;
            }

            case "house": {
                displayRoom("shelves")
                removeClass("houseWindow", "blank")
                addClass("houseButton", "currentButton")
                break
            }
        }
        currentTab = ID
    } else {
        currentTab = ""
        removeClass("emptyWindow", "blank")
    }
}

function displayRoom(ID) {
    addClass("timeRoom", "blank")
    addClass("storageRoom", "blank")
    addClass("brushingRoom", "blank")
    addClass("weaponsRoom", "blank")
    addClass("positionRoom", "blank")
    addClass("switchboardRoom", "blank")
    addClass("researchRoom", "blank")
    addClass("shelvesRoom", "blank")

    if (ID) {
        removeClass(ID + "Room", "blank")
    }
}

const DRIVERHAPPY = "[|B^){"
const DRIVERANNOY = "[|B^|{"
const DRIVERSADEN = "[|B^({"
function pauseGame(showMenu = true, force = false) {
    if (orbitalConveyor.currentOfferState == -1 && orbitalConveyor.wasDialogOpenInNearPast) {
        orbitalConveyor.denyConnection()
    }

    if (!Time.pauseFlag || force) {
        Time.pauseFlag = true

        if (showMenu) {
            tickPauseMenu()
            addClass("pauseButton", "currentButton")
            document.getElementById("pauseMenu").showModal()
        } else {
            displayInID("timeCard", DRIVERHAPPY)
        }
    } else {
        Time.pauseFlag = false

        if (!showMenu && !document.getElementById("pauseMenu").open) {
            displayInID("timeCard", DRIVERANNOY)
        }

        removeClass("pauseButton", "currentButton")
        document.getElementById("pauseMenu").close()
    }
}

function openDocuments() {
    if (checkIfOpen("documentationOpenConfirmation")) {
        document.getElementById("documentationOpenConfirmation").close()
    } else {
        document.getElementById("documentationOpenConfirmation").showModal()
    }
}

function openDocumentation(force = false) {
    if (force) {
        window.open('documentation.html', '_self').focus();
    } else {
        window.open('documentation.html', '_blank').focus();
    }
}

// N I V X L C D M
const ARABICTOROMAN = [
    "N",
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
    "XII",
    "XIII",
    "XIV",
    "XV",
    "XVI",
    "XVII",
    "XVIII",
    "XIX",
    "XX",
    "XXI",
    "XXII",
    "XXIII",
    "XXIV",
    "XXV",
    "XXVI",
    "XXVII",
    "XXVIII",
    "XXIX",
    "XXX",
    "XXXI",
    "XXXII",
    "XXXIII",
    "XXXIV",
    "XXXV",
    "XXXVI",
    "XXXVII",
    "XXXVIII",
    "XXXIX",
    "XL",
    "XLI",
    "XLII",
    "XLIII",
    "XLIV",
    "XLV",
    "XLVI",
    "XLVII",
    "XLVIII",
    "XLIX",
    "L",
]
// Actual function that can do this   (+ vinculum + https://www.youtube.com/watch?v=301M30jCugY)
function arabicToRoman(number) {
    if (number < ARABICTOROMAN.length) {
        return ARABICTOROMAN[number]
    } else {
        return number
    }
}

function tickPauseMenu() {
    displayInID("pauseMenuTicker", PAUSEMENUTICKERS[Time.getRandomInt(0, PAUSEMENUTICKERSLEN)])
    document.getElementById("pauseMenuTicker").title = PAUSEMENUTICKERTITLES[Time.getRandomInt(0, PAUSEMENUTICKERSTITLESLEN)]
}

function checkIfOpen(ID) {
    return document.getElementById(ID).open
}

function checkClass(ID, className) {
    return document.getElementById(ID).classList.contains(className)
}

function addClass(ID, className) {
    document.getElementById(ID).classList.add(className)
}

function removeClass(ID, className) {
    document.getElementById(ID).classList.remove(className)
}

function toggleClass(ID, className) {
    document.getElementById(ID).classList.toggle(className)
}

function tab(len, string) {
    return String(string).padStart(len, "0")
}

function scrollToBottom(ID) {
    var div = document.getElementById(ID);
    div.scrollTop = div.scrollHeight;
}

//

function setup() {
    Messages.log("Created by XaVery & JeFF")

    Messages.write("small", `Minee Booting...<br>
        <br>
        POST test starting...<br>
        POST test completed:<br>
            &nbsp; <span class="warning">[NONERROR] No error detected</span><br>
        <br>
        System dependencies:<br>
            &nbsp; time v73_0_1<br>
            &nbsp; mineeSTDlib v2.1<br>
            &nbsp; stndrdMNEDrvrs v98 for Puff-86b<br>
            &nbsp; MNEParser v2.2<br>
            &nbsp; SFNconnectorLib v2_fin<br>
        <br>
        System modifiers:<br>
            &nbsp; &lt;none&gt;<br>
        <br>
        Software status: fine.<br>
        Firmware status: fine.<br>
        Hardware status: fine.<br>
        All systems ready.<br>
        <br>
        Boot completed.<br>
        <br>
        -------<br>
        <br>
        System standard outputs resolution:<br>
        &nbsp; W: ${window.screen.availWidth}px<br>
        &nbsp; H: ${window.screen.availHeight}px<br>
        (At &times;${window.devicePixelRatio} scale)<br>
        <br>
        -------<br>
        <br>
        Establishing SkyFishNet link...<br>
        SkyFishNet link established:<br>
            &nbsp; Link ID is:<br>
            &nbsp;&nbsp;&nbsp; aGVsbG:9faG93:X2FyZV:95b3Vf<br>
            &nbsp; Link Receiver is:<br>
            &nbsp;&nbsp;&nbsp; SFN_connector_Puff-y_0384<br>
        <br>
        -------<br>
        <br>
        INFO CARD:<br>
        <br>
        Minee ID:<br>
            &nbsp; PF68b76102-Z72-Y83L1<br>
        Registration:<br>
            &nbsp; n1590-07-19-14 to n4992-07-19-14<br>
        Destination Planet:<br>
            &nbsp; PF68b76102 [Puff-y]<br>
        <br>
        -------<br>`)


    Time.regenerateSeed()

    // CHEATS {
        // Time.addToBeforeWeek()
        Resource.giveEverything(100)
        Generator.addPower(1e100)
        // Time.daysTotal = 100
    // }
}

window.onload = function() {
    setup()

    Weapons.displayWeapons()
    Drills.addDrills(Drills.activeByDefault, false)
    // Drills.addDrills(1, true) //cheat
    Time.tickTheClock()
    Zone.generateTile(0, 0)
    Research.displayResearches()
    Research.resetVariables()

    Time.updatePlanets()
    // Time.displayPlanets()

    setInterval(function() {
        Time.tickTheClock()
    }, TICKSRATEMS)
}

window.addEventListener("keyup", function(event) {
    let key = event.key
    switch (key) {
        case "Escape": {pauseGame(); break}

        case "'": {pauseGame(false); break}

        case "s": {displayTab('time'); break}

        case "e": {displayTab('extraction'); break}

        case "r": {displayTab('resources'); break}

        case "c": {displayTab('position'); break}

        case "g": {displayTab('generator'); break}

        case "d": {displayTab('research'); break}

        case "h": {displayTab('house'); break}

        case "m": {openDocuments(); break}

        default: {break;}
    }
})

// document.addEventListener("visibilitychange", () => {
//     if (document.hidden) {
//         // tab is changed
//         pauseGame(false)
//     }
// })