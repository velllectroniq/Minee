
const alphabet = " abcdefghijklmnopqrstuvwxyz"
const ALPHABET = "0ABCDEFGHIJKLMNOPQRSTUVWXYZ"
//  returns a letter associated with the number
function getAlpha(n) {
    if (n < 0) {
        return alphabet[Math.abs(n)] || n
    } else { // n > 0
        return ALPHABET[n] || n
    }
}

const MINEEWIDTH = 96 // m

const TILESIZE = 32 // km
const ZONESIZE = 8  // tiles
const ZONEinm = ZONESIZE * TILESIZE

const DEFAULTZONEX = 26 // numbered, from 0 to 26 of the letters for the positive numbers, small for the negative ones
const DEFAULTZONEY = 72 // just a number

const ANGLESPERZONE = 1.084 // (0,0) in zone 1,1 is (1.084°E, 1.084°N), TODO: this changes based on your y-value?

const ENEMIESPERDIFFICULTYPERCENT = 1 // how many enemies per % of difficulty
const ORESPERDIFFICULTYPERCENT = 1 // how many ores per % of difficulty

const MAPCENTERCIRCLERADIUS = 150 // 100 * Math.SQRT2

/**
 * Position of the Minee in the world
 */
const POS = {
    // each tile is 32x32 km
    // each zone is 8x8 tiles
    // => each zone is 256x256 km
    // starting zone is Z72 => (26, 72)
    // starts at the center of the tile, so +16 on each axis, x and y are in km
    // positive x is right, positive y is up

    // position within the tile, 32 is max
    x: 16,
    y: 16,

    zoneX: 26, // Z
    zoneY: 72, // 72

    tileX: 0,
    tileY: 0,

    // the selected coordinates on this tile
    selectedX: 0,
    selectedY: 0,

    // updates the zone and tile properties for the current position
    updateZone() {
        this.zoneX = Math.floor(this.x / ZONEinm) + DEFAULTZONEX
        this.zoneY = Math.floor(this.y / ZONEinm) + DEFAULTZONEY

        this.tileX = Math.floor(this.x / TILESIZE) % ZONESIZE
        this.tileY = Math.floor(this.y / TILESIZE) % ZONESIZE

        let newTile = `${ZONESIZE * this.zoneX + this.tileX},${ZONESIZE * this.zoneY + this.tileY}`

        // check if the minee got through a tile border, and if so, load that tile
        if (this.currentTile !== newTile) {
            this.changedTile = true
            this.currentTile = newTile

            this.setNewTile()
        }
    },
    
    setNewTile() {
        let id = this.currentTile

        if (!TILES[id]) {
            // set properties of the new tile
            let biome = getBiome()
            TILES[id] = {
                biome: biome, // random biome, colder ones are more common up and down
                enemies: getEnemies(), // array of enemies
                ores: getOres(biome), // array of ores and deposits
                fish: [], // array of fishes
            }

            // difficulty is higher the more tiles you uncover
            this.difficulty += 0.01
        }

        POS.currentTile = id
        displayTile()
    },

    difficulty: 1, // number from 0 to 100 of how difficult it is
    ores: [], // ores and deposits available on this position


    stopped: true,
    slowdown: 0, // how much slower the minee is, mostly because of the enemies

    // wanted values, they change according to the Minee's acceleration
    // the minee is steered by adjusting the individual track's wanted speed
    wantedSpeed0: 0, // left
    wantedSpeed1: 0, // right

    // actual values
    speed0: 0, // it doesn't have a direction, so it _is_ speed
    speed1: 0,
    angle:  0, // from the x axis up, which direction does the Minee go?, in radians obviously
    angleD: 0, // angle delta

    getAcc()  {return RESEARCHVARS.mineeAcceleration.value}, // returns the acceleration
    getDec()  {return RESEARCHVARS.mineeDeceleration.value}, // deceleration
    getMaxSpeed() {return RESEARCHVARS.mineeMaxSpeed.value},

    currentTile: {},
    changedTile: true,

    isMoving() {
        // both speeds less than 0 mean that both tracks are not moving
        return this.speed0 + this.speed1 > 0
    }
}

/**
 * Tiles that were already met
 */
const TILES = []

/**
 * Types of ecosystems/geological features that exist on the sub-continental plain of the Planet
 */
const BIOMES = {
    "plain": {
        name: "Sand Plain",
        desc: `One of the most common biomes of <a onclick="select('systemObject', 'Puffy')">Puffy</a>.<br>Although not anywhere near the Earth's level, it is a host for a greater biodiversity than most of the planet.`,

        avgTemp: 20, // average temperature of the biome, in degrees C
        soil: {type: "deposit", purity: [50, 100], size: [100, 100], centerPurity: 0, name: "sandSilica"}, // the biome's main rock

        // weights have to add up to 1
        // min and max are reffering to the purity of the material, which controls how much you can obtain from it per minute
        deposits: [ // of ore and more concentrated material
            {type: "deposit", weight: 0.4, purity: [20, 60], size: [15, 25], centerPurity: 10, name: "oreMalachite"},
            {type: "deposit", weight: 0.6, purity: [80, 90], size: [20, 50], centerPurity:  5, name: "rockCoal"},
        ],
    },
}
const BIOMESbyNID = []
function setupBiomes() {
    for (const [key, value] of Object.entries(BIOMES)) {
        value.systemicName = key
        BIOMESbyNID.push(value)
    }
}

/**
 * The purity of the deposit determines how likely you are to get the item,
 * and the possible items are what you can get by brushing/drillin into the deposit
 * 
 * the item texture that represents the deposit is the first 
 */
const DEPOSITS = {
    // sands
    "sandSilica": {
        name: "Silica Sand",
        color: "#c39a7d",
        item: "silicaSand",
        drill: [
            {type: "resource", id: "silicaSand", amount: 1, weight: 1}
        ],
        brush: [
            {type: "resource", id: "silicaSand", amount: 0.1, weight: 1}
        ]
    },
    
    // rocks
    "rockSandstone": {
        name: "Sandstone",
        color: "#b0734d",
        item: "silicaSand",
        drill: [
            {type: "resource", id: "silicaSandstone", amount: 2.5, weight: 1}
        ],
        brush: [
            {type: "resource", id: "silicaSand", amount: 0.1, weight: 1}
        ]
    },
    "rockCoal": {
        name: "Rock Coal",
        color: "#201f1d",
        item: "coal",
        drill: [
            {type: "resource", id: "coal", amount: 1, weight: 1}
        ],
        brush: []
    },
    
    // ores
    "oreMalachite": {
        name: "Malachite",
        color: "#b97418ff",
        item: "malachite",
        drill: [
            {type: "resource", id: "malachite", amount: 1, weight: 1}
        ],
        brush: []
    },
    "oreHematite": {
        name: "Hematite",
        color: "#868280",
        item: "hematite",
        drill: [
            {type: "resource", id: "hematite", amount: 1, weight: 1}
        ],
        brush: []
    },
}

const ENEMYTYPES = [
    {
        name: "Spud",
        img: "spud.svg",
        color: "#045308",

        healthFactor: 1,
        size: [4, 10],
        detection: 15,
        speed: 0.005,
        slowdown: 0.025,
    },
    {
        name: "Sond",
        img: "sond.svg",
        color: "#610dba",

        healthFactor: 0.3,
        size: [1, 2], // in % of the map size (=320 meters)
        detection: 30, // also in %
        speed: 0.012, // in %/min
        slowdown: 0.00125, // in %
    },
]

function getMaxDistanceFromEnemy(type) {
    return ENEMYTYPES[type].detection
}

// todo, they shoot
const WEAPONS = [
    {
        name: "Gun",

        shots: [
            {

            },
        ]
    },
    {
        name: "Railgun",
    },
    {
        name: "Plasma Ray",
    }
]



function getBiome() {
    // todo: smooth biomes, colder the more from the equator they are
    return randInt(0, BIOMESbyNID.length - 1)
}



function getOres(biomeNID) {
    let biome = BIOMESbyNID[biomeNID]
    let ores = []
    let soil = biome.soil

    // main "ore", which is the base sand/rock/soil of the biome
    let type   = soil.name
    let purity = randInt(soil.purity[0], soil.purity[1])
    let surfaceMaterial = [type, 50, 50, purity, MAPCENTERCIRCLERADIUS, soil.centerPurity] // always in the center, always as large as the tile
    ores.push(surfaceMaterial)

    let oresAmount = POS.difficulty * ORESPERDIFFICULTYPERCENT
    for (let i = 0; i < oresAmount; i++) {
        let deposit = randWeighted(biome.deposits)

        let type = deposit.name
        let x = rand() * 100
        let y = rand() * 100
        let purity = Math.floor(randNormalBetween(deposit.purity[0], deposit.purity[1]))
        let size   = randInt(deposit.size[0], deposit.size[1])
        let centerPurity = deposit.centerPurity

        let ore = [type, x, y, purity, size, centerPurity]
        ores.push(ore)
    }

    return ores
}

// dislpays the parts of the tile in the UI
function displayTile() {
    let tile = TILES[POS.currentTile]

    // display biome background soil and mineral deposits
    let ores = tile.ores

    let f = document.createDocumentFragment()

    for (let i = 0; i < ores.length; i++) {
        let ore = ores[i]
        let oreType = DEPOSITS[ore[0]]
        let node = document.createElement("div")
        node.classList.add("ore")

        node.style.backgroundColor = oreType.color
        node.style.width = `${ore[4]}%`
        node.style.left  = `${ore[1]}%`
        node.style.top   = `${ore[2]}%`

        node.title = `Deposit of ${oreType.name}`

        f.append(node)
    }

    document.getElementById("mapOres").replaceChildren(f)
}



function getEnemies() {
    let enemiesAmount = POS.difficulty * ENEMIESPERDIFFICULTYPERCENT
    let enemies = []

    for (let i = 0; i < enemiesAmount; i++) {
        let type = randInt(0, ENEMYTYPES.length - 1) // 0 is spuds, 1 is sonds
        let enemyType = ENEMYTYPES[type]

        let size = randInt(enemyType.size[0], enemyType.size[1])
        let health = (size ** 2) * ENEMYTYPES[type].healthFactor
        let x = rand() * 100
        let y = rand() * 100
        let enemy = [type, x, y, health, health, size]
        enemies.push(enemy)
    }

    return enemies
}

// enemies change dynamically, so they have their own function
function displayEnemies() {
    let tile = TILES[POS.currentTile]
    let enemies = tile.enemies

    let f = document.createDocumentFragment()

    for (let i = 0; i < enemies.length; i++) {
        let enemy = enemies[i]
        let enemyType = ENEMYTYPES[enemy[0]]
        let node = document.createElement("div")

        node.classList.add(`enemy${enemyType.name}`)

        node.style.width = `${enemy[5]}%`
        node.style.left  = `${enemy[1]}%`
        node.style.top   = `${enemy[2]}%`

        node.title = `${enemyType.name}`

        f.append(node)
    }

    document.getElementById("mapEnemies").replaceChildren(f)
}

function updateEnemies() {
    let tile = TILES[POS.currentTile]
    let enemies = tile.enemies

    for (let i = 0; i < enemies.length; i++) {
        let enemy = enemies[i]
        // move the enemy towards the Minee

        // each enemy is represented by two numbers: c = currentHealth and m = maxHealth:
        //     if m > 2000, the enemy will split into (floor(m / 2000) + 1) enemies when killed, each with (m / 3) health

        let percX = 100 * POS.x / TILESIZE
        let percY = 100 * POS.y / TILESIZE
        let dist = Math.hypot(percX - enemy[1], percY - enemy[2])

        let enemyType = ENEMYTYPES[enemy[0]]
        if (dist < enemy[5]) {
            // check if the enemy can attack the minee, if it can, deduct the slowdown parameter from the minee, and 'explode' the enemy
            POS.slowdown += enemyType.slowdown
            enemies.splice(i, 1)
        } else if (dist <= getMaxDistanceFromEnemy(enemy[0])) {
            // check if the enemy can walk toward the minee
            let enemySpeed = enemyType.speed

            // make the enemy go towards you
            enemy[1] = enemy[1] - (enemySpeed * (enemy[1] - percX)) / dist // x
            enemy[2] = enemy[2] - (enemySpeed * (enemy[2] - percY)) / dist // y
        }
    }
}



// sets the position of the infobox
function clickSurfaceMap(e) {
    let mapBound = document.getElementById("surfaceMap").getBoundingClientRect()
    let x = (e.clientX - mapBound.left) / mapBound.width
    let y = (e.clientY - mapBound.top) / mapBound.height

    // move the map selector into the proper place
    let mapSelectorCircle = document.getElementById("mapSelectorCircle")
    mapSelectorCircle.style.left = `${x * 100}%`
    mapSelectorCircle.style.top  = `${y * 100}%`

    POS.selectedX = x * TILESIZE
    POS.selectedY = y * TILESIZE
    // on the map, values range from 0 to 32 (in km)
    select("map", [POS.selectedX, POS.selectedY])
}

function refreshSurfaceMap() {
    select("map", [POS.selectedX, POS.selectedY])
}

function setMapRange(width) {
    // set the range in top of the Minee
    let mapSelectorRange = document.getElementById("mapRange")
    mapSelectorRange.style.left = `${((POS.x % TILESIZE) / TILESIZE) * 100}%`
    mapSelectorRange.style.top  = `${((POS.y % TILESIZE) / TILESIZE) * 100}%`
    
    mapSelectorRange.style.width  = `${width}%`
    document.getElementById("mapRange").hidden = false
}

function hideMapRange() {
    document.getElementById("mapRange").hidden = true
}

// get all resource deposits in this place
function deposits(x, y) {
    x = (x / TILESIZE) * 100
    y = (y / TILESIZE) * 100

    let currentOres = TILES[POS.currentTile].ores
    let deposits = []

    for (let i = 0; i < currentOres.length; i++) {
        let currentOre = structuredClone(currentOres[i])
        let dist = Math.hypot(currentOre[1] - x, currentOre[2] - y)
        let distRatio = 1 - (2 * dist / currentOre[4])
        if (distRatio >= 0) {
            // change the purity based on how close to the center of it the minee is
            currentOre[3] = Math.floor(currentOre[3] + distRatio * currentOre[5])
            deposits.push(currentOre)
        }
    }

    return deposits
}

function getDepositsList(ores) {
    let f = document.createDocumentFragment()
    for (let i = 0; i < ores.length; i++) {
        let ore = ores[i]
        let deposit = DEPOSITS[ore[0]]
        let resource = RESOURCES[deposit.item]
        let node = document.importNode(document.getElementById("resourceDepositTemplate").content, true)

        node.querySelector("img").alt = resource.name
        node.querySelector("img").style.objectPosition = `-${(resource.spritePosition * SPRITEpx) % SPRITESHEETpx}px -${Math.floor(resource.spritePosition / SPRITESHEETSIZE) * SPRITEpx}px`
        node.querySelector("span").textContent = ore[3] // purity
        node.querySelector("a").textContent = deposit.name

        node.querySelector("p").addEventListener("click", (e) => select("deposit", ore[0]))

        f.append(node)
    }

    return f
}

function updateDeposits(force) {
    if (!(POS.isMoving() || !force)) return false

    document.getElementById("resourceDeposits").replaceChildren(getDepositsList(POS.ores))
}



// get all enemies in this place
function enemies(x, y) {
    x = (x / TILESIZE) * 100
    y = (y / TILESIZE) * 100

    let currentEnemies = TILES[POS.currentTile].enemies
    let enemies = []

    for (let i = 0; i < currentEnemies.length; i++) {
        let currentEnemy = currentEnemies[i]
        let dist = Math.hypot(currentEnemy[1] - x, currentEnemy[2] - y)
        let distRatio = 1 - (2 * dist / currentEnemy[5])
        if (distRatio >= 0) {
            enemies.push(currentEnemy)
        }
    }

    return enemies
}

function getEnemiesList(enemies) {
    let f = document.createDocumentFragment()

    // list is empty
    if (enemies.length <= 0) {
        let p = document.createElement("p")
        p.classList.add("selective", "list", "small")
        p.textContent = "None"
        f.append(p)
        return f
    }

    for (let i = 0; i < enemies.length; i++) {
        let enemy = enemies[i]
        let enemyType = ENEMYTYPES[enemy[0]]

        let node = document.importNode(document.getElementById("enemyTemplate").content, true)

        node.querySelector("a").textContent = enemyType.name
        node.querySelector(".healthNow").textContent = enemy[3]
        node.querySelector(".healthMax").textContent = enemy[4]
        node.querySelector(".healthPer").textContent = round(enemy[3] / enemy[4] * 100)
        node.querySelector("p").addEventListener("click", (e) => select("enemy", enemy[0]))

        f.append(node)
    }

    return f
}










function getAngleX(zoneX, tileX, x) {return (zoneX + tileX / ZONESIZE + x / TILESIZE) * ANGLESPERZONE}
function getAngleY(zoneY, tileY, y) {return (zoneY + tileY / ZONESIZE + y / TILESIZE) * ANGLESPERZONE}

// updates the position in the UI
function displayZone() {
    // angles on the planet
    let angleHorizontal = round(getAngleX(POS.zoneX, POS.tileX, POS.x))
    let angleVertical   = round(getAngleY(POS.zoneY, POS.tileY, POS.y))

    document.getElementById("positionXletter").textContent = angleHorizontal < 0 ? "W" : "E"
    document.getElementById("positionYletter").textContent = angleVertical   < 0 ? "S" : "N"

    document.getElementById("positionX").textContent = Math.abs(angleHorizontal)
    document.getElementById("positionY").textContent = Math.abs(angleVertical)

    // zones & tiles
    document.getElementById("positionZone").textContent = `${getAlpha(POS.zoneX)}-${POS.zoneY}`
    document.getElementById("positionTile").textContent = (ZONESIZE - POS.tileY) * ZONESIZE - POS.tileX

    let biomeNID = TILES[POS.currentTile].biome
    document.getElementById("positionBiome").textContent = BIOMESbyNID[biomeNID].name
}

function selectBiome() {
    select("biome", TILES[POS.currentTile].biome)
}

/**
 * Changes the position of the Minee's image on the map
 */
function updateMineePosition(force) {
    if (!(POS.isMoving() || !force)) {
        return false
    }

    let img = document.getElementById("mapMineeImg")

    img.style.left = `${((POS.x % TILESIZE) / TILESIZE) * 100}%`
    img.style.top  = `${((POS.y % TILESIZE) / TILESIZE) * 100}%`
    img.style.rotate = `${POS.angle}rad`
}

// controls whether or not the Minee's tracks work
function toggleAcceleration(force) {
    let button = document.getElementById("trackControl")

    if (activeDrills > 0) {
        // can't start moving until all drills are inside the hull
        message("Can't move with dispatched Drills still in the ground")
        return false
    }

    if (force !== undefined) {
        POS.stopped = force
    } else {
        POS.stopped =! POS.stopped
    }

    if (POS.stopped) {
        button.textContent = "Start accelerating"
        button.title = `Starts the Minee's track's engines, causing it to slowly accelerate`
    } else {
        button.textContent = "Stop accelerating"
        button.title = `Stops the Minee's track's engines, causing it to slowly stop`
    }
}

function setWantedSpeed() {
    POS.wantedSpeed0 = Number(document.getElementById("track0Control").value) / 100 * POS.getMaxSpeed()
    POS.wantedSpeed1 = Number(document.getElementById("track1Control").value) / 100 * POS.getMaxSpeed()

    document.getElementById("track0Percent").textContent = round(100 * POS.wantedSpeed0 / POS.getMaxSpeed())
    document.getElementById("track1Percent").textContent = round(100 * POS.wantedSpeed1 / POS.getMaxSpeed())

    document.getElementById("track0WantedValue").textContent = round(POS.wantedSpeed0)
    document.getElementById("track1WantedValue").textContent = round(POS.wantedSpeed1)

    updateMineeSpeed()
}

function updateMineeSpeed() {
    document.getElementById("track0Value").textContent = round(POS.speed0)
    document.getElementById("track1Value").textContent = round(POS.speed1)

    document.getElementById("tracksMovingSpeed").textContent = round(Math.min(POS.speed0, POS.speed1))
    document.getElementById("tracksSlowdown").textContent = round(100 * POS.slowdown)

    // update minee turning speed
    document.getElementById("tracksTurningAngle").textContent = round(POS.angleD)
}

function moveMinee() {
    // if the player hasn't stopped the acceleration
    if (!POS.stopped) {
        // get the actual speeds closer to the wanted speeds (but not over)
        POS.speed0 = Math.min(POS.wantedSpeed0, POS.speed0 + POS.getAcc())
        POS.speed1 = Math.min(POS.wantedSpeed1, POS.speed1 + POS.getAcc())
    } else {
        // decelerate the minee
        POS.speed0 = Math.max(0, POS.speed0 - POS.getDec())
        POS.speed1 = Math.max(0, POS.speed1 - POS.getDec())
    }

    // update the working intake (brush/drills)
    if (!POS.isMoving()) {
        changeIntake("brush", true, false)
        changeIntake("drills", true, true)
    } else {
        changeIntake("brush", true, true)
        changeIntake("drills", true, false)
    }

    // the minimum speed at which both of the tracks move, /1000 is for km/min to m/min conversion
    // let bothSpeed = Math.min(POS.speed0, POS.speed1) / 1000
    let bothSpeed = Math.min(POS.speed0, POS.speed1)
    let modifiedSpeed = bothSpeed * (1 - POS.slowdown)

    // move the minee, actually
    POS.x += modifiedSpeed * Math.cos(POS.angle)
    POS.y += modifiedSpeed * Math.sin(POS.angle)

    // change the angle (see img/"change in angle.png")

    // basis for the change is a (MINEEWIDTH, d, r) right triangle, where d is the difference between the speeds of both tracks, and p follows from the pithagoras' theorem
    // and we're trying to compute the angle between the MINEEWIDTH and d, which is the arctan of those sides
    let speedD = POS.speed0 - POS.speed1
    let angleChange = Math.atan2(speedD, MINEEWIDTH)
    POS.angleD = angleChange
    POS.angle += angleChange

    // update the zone and tile positions
    POS.updateZone()

    POS.ores = deposits(POS.x, POS.y)
}







/**
 * How to display the current tile
 */
const MAP = [
    {
        name: "The Minee",
        displayed: true,

        affectedDiv: "mapMinee",
        title: "Displays an icon which represents the Minee",
        display: () => {
            updateMineePosition()
        },
    },
    {
        name: "Selector",
        displayed: true,

        affectedDiv: "mapSelectorDiv",
        title: "Shows the last location of interest"
    },
    {
        name: "Spuds/Sonds",
        displayed: true,

        affectedDiv: "mapEnemies",
        title: "Displays organisms which can be an obstacle during the collection of resources",

        // runs every tick, when displayed
        display: () => {
            displayEnemies()
        },
    },
    {
        name: "Ores, Soils, Rocks and Mineral deposits",
        displayed: true,

        affectedDiv: "mapOres",
        title: "Displays all resources available on the current Tile"
    }
]

function toggleOnMap(i) {
    MAP[i].displayed =! MAP[i].displayed

    let control = MAP[i]
    let div = document.getElementById(control.affectedDiv)
    if (document.getElementById(`mapControl${i}`).checked) {
        MAP[i]?.check?.()
        div.hidden = false
    } else {
        div.hidden = true
        MAP[i]?.uncheck?.()
    }
}

function displayMapControls() {
    let f = document.createDocumentFragment()

    for (let i = 0; i < MAP.length; i++) {
        let control = MAP[i]
        let node = document.importNode(document.getElementById("listCheckboxTemplate").content, true)

        node.querySelector("span").textContent = control.name
        node.querySelector("input").id = `mapControl${i}`
        node.querySelector("input").checked = control.displayed
        // node.querySelector(".small").textContent = ` - ${control.title}`
        control.title ? (node.querySelector("label").title = control.title) : false

        node.querySelector("input").addEventListener("change", (e) => toggleOnMap(i))

        f.append(node)
    }

    document.getElementById("mapControls").append(f)
}

function updateMap() {
    for (let i = 0; i < MAP.length; i++) {
        let control = MAP[i]

        if (control.displayed) {
            control?.display?.()
        }
    }
}


