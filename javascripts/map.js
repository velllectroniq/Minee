
var Zone = {
    mineePosition: {x: 0.5, y: 0.5}, // in kilometers, that's the only var that sets the position.
    
    // 1 tile = 1km x 1km
    mineePositionTile: {x: 0, y: 0},
    mineePositionTileBiome: "",
    mineePositionRelative: {x: 0, y: 0},
    mineeInZone: true,
    mineeAngle: 0, // 0 to 1
    mineeAngleChange: 0,

    currentTile: 0,
    mineePerspective: "sat",

    mineeTargetType: "no",
    mineeTargetAngle: 0,
    mineeTargetPosition: {x: 0.25, y: 0.25}, // relative to the tile
    mineeTargetEnemyID: -1,
    mineeTargetRangeDisplay: false,

    mineeSlowdown: 0, //Acts as health, when = 100, minee can't move, and the Game can be given up.
    mineeVelocity: 0.0005, //in km/s
    mineeVelocityMult: 1,
    mineeRadius: 0.04,
    mineeStopped: false,

    amountAverage: 100,
    amountDifference: 50,
    purityMinimal: 0.12,
    tiles: {},

    generateTile: function(x, y) {
        this.tiles[x + "|" + y] = new Tile(Object.keys(this.tiles).length, x, y, Time.daysTotal)
        this.tiles[x + "|" + y].generateEnemies()
    },

    getCurrentTile: function() {
        return this.tiles[this.currentTile]
    },

    positionToTile: function() {
        let floorX = Math.floor(this.mineePosition.x)
        let floorY = Math.floor(this.mineePosition.y)

        this.mineePositionTile.x = floorX
        this.mineePositionTile.y = floorY

        this.currentTile = floorX + "|" + floorY

        this.mineePositionRelative.x = this.mineePosition.x - floorX
        this.mineePositionRelative.y = this.mineePosition.y - floorY

        if (this.mineePositionRelative.y < 16 && this.mineePositionRelative.y > -16
            && this.mineePositionRelative.x < 16 && this.mineePositionRelative.x > -16) {
            this.mineeInZone = true
        } else {
            this.mineeInZone = false
        }

        if (this.tiles[floorX + "|" + floorY] == undefined) {
            // on new tile
            this.generateTile(floorX, floorY)
        }

        this.mineePositionTileBiome = this.getCurrentTile().biome
    },

    moveMinee: function() {
        if (!this.mineeStopped) {
            let angle = (this.mineeAngle * 2 * π) + π / 2
            this.mineePosition.x += this.mineeVelocity * this.mineeVelocityMult * Math.cos(angle)
            this.mineePosition.y += this.mineeVelocity * this.mineeVelocityMult * -Math.sin(angle)

            if (this.mineeAngleChange != 0) {
                let amountToGo = Math.sign(this.mineeAngleChange) * Math.min(Math.abs(this.mineeAngleChange), 0.002)
                this.mineeAngle += amountToGo
                this.mineeAngleChange -= amountToGo
            }
            this.mineeAngle = Math.abs(this.mineeAngle) % 1

            this.positionToTile()
        }
    },

    stopMinee: function() {
        if (this.mineeStopped) {
            if (Drills.checkIfDrillsDrill()) {
                Messages.write("warning", "Drills have to be undeployed to start moving.")
            } else {
                this.mineeStopped = false
                displayInID("mineeStoppedButton", "Stop")
            }
        } else {
            this.mineeStopped = true
            displayInID("mineeStoppedButton", "Start")
        }

        this.display()
    },

    tp: function(x, y) {
        this.mineePosition.x = x
        this.mineePosition.y = y

        this.positionToTile()
    },

    damageMinee: function(percentageAmount) {
        this.mineeSlowdown += percentageAmount
        this.mineeVelocityMult = (100 - this.mineeSlowdown) / 100

        Messages.write("warning", "Minee was slowed down by " + percentageAmount + "% by a hostile swarm.")
    },

    display: function() { // In-game positions are displayed centered
        this.positionToTile()

        // displayInID("positionArea", `<p><span class="small">Tile:</span> [<span id="mineePositionTileX">${this.mineePositionTile.x}</span>, <span id="mineePositionTileY">${-this.mineePositionTile.y}</span>]<span class="small">;
        //     Zone: <span class="big">${this.coordsToZone(this.mineePositionTile.x, this.mineePositionTile.y)}</span></span><br>
        //     <span class="small">Coordinates:</span> [<span id="mineePositionX">${round(this.mineePositionRelative.x - 0.5)}</span>, <span id="mineePositionY">${-round(this.mineePositionRelative.y - 0.5)}</span>]<br>
        //     <span class="small">Angle: <span id="mineeAngle" class="big">${round(this.mineeAngle * 2 * π)}</span>rad<br>Set Angle Change: <span class="big">${round(this.mineeAngleChange * 2 * π)}</span>rad</span></p>
        //     <hr class="end"><div class="flex">
        //         <button class="horizontalButton" title="Turn left">&lt;&lt;</button>
        //         <button class="horizontalButton" title="Turn left">&lt;</button>
        //         <button class="horizontalButton" title="Stop turning">0</button>
        //         <button class="horizontalButton" title="Turn right">&gt;</button>
        //         <button class="horizontalButton" title="Turn right">&gt;&gt;</button>
        //     </div><hr class="beginning">
        //     <p><span class="small">Slowdown: <span id="mineeSlowdown" class="big">${this.mineeSlowdown}</span>%</span></p>`)

        displayInID("mineeZone", this.coordsToZone(this.mineePositionTile.x, this.mineePositionTile.y))
        displayInID("mineePositionTileX", this.mineePositionTile.x)
        displayInID("mineePositionTileY", -this.mineePositionTile.y)
        displayInID("mineeTileBiome", this.mineePositionTileBiome)
        displayInID("mineePositionX", -round(this.mineePositionRelative.x - 0.5))
        displayInID("mineePositionY", -round(this.mineePositionRelative.y - 0.5))
        displayInID("mineeAngle", round(this.mineeAngle * 2 * π))
        displayInID("mineeAngleChange", round(this.mineeAngleChange * 2 * π))
        displayInID("mineeSlowdown", this.mineeSlowdown)
        if (this.mineeStopped) {
            displayInID("mineeVelocityTotal", "<span class='big'>Stopped</span>")
        } else {
            displayInID("mineeVelocityTotal", "Moving at <span class='big'>" + round(1000 * this.mineeVelocity * this.mineeVelocityMult) + "</span>m/s")
        }

        if (this.mineeTargetRangeDisplay) {
            this.displayRange()
        }

        document.getElementById("mineeMapMinee").style.left = (100 * this.mineePositionRelative.x) + "%"
        document.getElementById("mineeMapMinee").style.top  = (100 * this.mineePositionRelative.y) + "%"
        document.getElementById("mineeMapMinee").style.transform = `translate(-50%, -50%) rotate(${(this.mineeAngle * 2 * π) - π / 2}rad)`
    },

    setAngle: function(amount, overwrite) {
        if (overwrite) {
            this.mineeAngleChange = amount
        } else {
            this.mineeAngleChange += amount
            this.mineeAngleChange = clamp(-0.05, this.mineeAngleChange, 0.05)
        }
    },

    displayTarget: function(force) {
        if (currentTab == "position" || force) {
            if (this.mineeTargetType != "no") {
                let targetType = "ocean"
                if (this.mineeTargetType == "enemy") {
                    targetType = "enemy"
                }

                displayInID("targetArea", `<p>
                    <span class="small">Target Position: </span> [<span id="mineeTargetPositionX">${round(this.mineeTargetPosition.x - 0.5)}</span>, <span id="mineeTargetPositionY">${-round(this.mineeTargetPosition.y - 0.5)}</span>]<br>
                    <span class="small">Angle: <span id="mineeTargetAngle" class="big">${round(this.mineeTargetAngle)}</span>rad</span><br>
                    <span class="small">(Targetting <span id="mineeTargetType" class="big">${targetType}</span>)</span></p>`)

                removeClass("mineeMapMineeTarget", "blank")
                document.getElementById("mineeMapMineeTarget").style.left = (100 * this.mineeTargetPosition.x) + "%"
                document.getElementById("mineeMapMineeTarget").style.top = (100 * this.mineeTargetPosition.y) + "%"
            } else {
                addClass("mineeMapMineeTarget", "blank")
                addClass("mineeMapMineeRange", "blank")
            }

            displayRoom("weapons")
        }
    },

    displayRange: function(force, size) {
        if (this.mineeTargetRangeDisplay || force) {
            removeClass("mineeMapMineeRange", "blank")
            document.getElementById("mineeMapMineeRange").style.left = (100 * this.mineePosition.x) + "%"
            document.getElementById("mineeMapMineeRange").style.top = (100 * this.mineePosition.y) + "%"
    
            document.getElementById("mineeMapMineeRange").style.height = (100 * size) + "%"
            document.getElementById("mineeMapMineeRange").style.width = (100 * size) + "%"
        }

        // this.mineeTargetRangeDisplay = true
    },

    hideRange: function() {
        this.mineeTargetRangeDisplay = false

        addClass("mineeMapMineeRange", "blank")
    },

    displayEnemies: function() {
        displayInID("tileMapEnemies", "")
        let currTileEnemies = this.getCurrentTile().enemies
        if (currTileEnemies) {
            for (let i = 0; i < currTileEnemies.length; i++) {
                let e = currTileEnemies[i]
                let properties = ENEMYPROPERTIES[e.name]

                displayAddInID("tileMapEnemies", `<div id="mineeMapEnemyNo${e.id}" class="mineeMapEnemy${e.name}" title="${properties.properName}: ${e.health}/${e.maxHealth}" onclick="Zone.tiles['${this.currentTile}'].enemies[${e.id}].display(); event.stopPropagation(); Zone.setTarget('enemy', ${e.id})" style="top: ${100 * e.position.y}%; left: ${100 * e.position.x}%"></div>`)
                e.drawn = true
            }
        }
    },

    displayTimeOfDay: function() {
        TIMEOFDAY.forEach(e => {
            removeClass("tileMapBuffer", "timeOfDay" + e)
        })

        addClass("tileMapBuffer", "timeOfDay" + Time.timeOfDay)
    },

    coordsToZone: function(x, y) {
        let xMod = -Math.floor(Math.abs(x + 16) / 32)
        let yMod = Math.abs(Math.floor(y / 32) + 25)

        let conn = ""
        let yChar = "" + yMod
        yChar = ALPHABET[yMod]
        if (!yChar) {
            conn = "-"
            yChar = "" + yMod
        }

        if (yChar != "Z" || xMod != 0) {
            this.mineeInZone = false
        } else {
            this.mineeInZone = true
        }

        return yChar + conn + (xMod + 72)
    },

    update: function() {
        this.moveMinee()
        this.updateEnemies()
    },

    updateEnemies: function() {
        let enemies = this.getCurrentTile().enemies
        for (let i = 0; i < enemies.length; i++) {
            let e = enemies[i]
            e.distance = e.getDistance()
            let props = ENEMYPROPERTIES[e.name]

            if (e.distance <= this.mineeRadius) {
                this.damageMinee(props.msf)

                this.killEnemy(e.id)
            }

            if (e.distance <= props.viewDistance && (2 * Math.abs(Time.hour - 13) <= props.timeActive)) {
                switch (e.name) {
                    case "Runner": {
                        let mx = this.mineePositionRelative.x - e.position.x
                        let my = this.mineePositionRelative.y - e.position.y
                        let angleToMinee = Math.atan2(my, mx)

                        let randomAction = (1 / (e.distance + 1)) * props.speed * (Time.getRandomFloat() + 1) / 2
                        e.changePositionBy(randomAction * Math.cos(angleToMinee), randomAction * Math.sin(angleToMinee))
                        break;
                    }

                    default: {break;}
                }
            } else {
                let randomAction = props.speed * (Time.getRandomFloat() + 1) / 2
                e.changePositionBy(randomAction * (Time.getRandomFloat() - 0.5), randomAction * (Time.getRandomFloat() - 0.5))
            }

            if (this.mineeTargetType == "enemy" && this.mineeTargetEnemyID == e.id) {
                this.setTarget("enemy", e.id)

                displayInID("enemyDistance", round(1000 * e.distance))
            }
        }
    },

    damageEnemy: function(index, damageAmount) {
        this.getCurrentTile().enemies[index].health -= damageAmount

        if (this.getCurrentTile().enemies[index].health < 0) {
            this.killEnemy(index)
        }

        this.displayEnemies()
    },

    killEnemy: function(index) {
        if (this.mineeTargetType == "enemy" && this.mineeTargetEnemyID == index) {
            this.setTarget("no")
            // displayInSidebar(false)
        }
        this.getCurrentTile().enemies.splice(index, 1)

        for (let i = 0; i < this.getCurrentTile().enemies.length; i++) {
            this.getCurrentTile().enemies[i].id = i
        }
    },

    setTarget: function(type, eventOrID) {
        this.mineeTargetType = type

        if (type == "point") {
            this.mineeTargetEnemyID = -1

            let tileSize = document.getElementById("tileMap").getBoundingClientRect()
            this.mineeTargetPosition.x = (eventOrID.clientX - tileSize.left) / tileSize.width
            this.mineeTargetPosition.y = (eventOrID.clientY - tileSize.top) / tileSize.height

            this.mineeTargetRangeDisplay = false
        } else if (type == "enemy") {
            this.mineeTargetEnemyID = eventOrID

            let enemy = this.getCurrentTile().enemies[eventOrID]
            this.mineeTargetPosition.x = enemy.position.x
            this.mineeTargetPosition.y = enemy.position.y

            this.mineeTargetRangeDisplay = true
        } else if (type == "no") {
            this.mineeTargetEnemyID = -1
            this.mineeTargetRangeDisplay = false
        }

        this.mineeTargetAngle = Math.atan2(this.mineeTargetPosition.y - this.mineePositionRelative.y, this.mineeTargetPosition.x - this.mineePositionRelative.x)

        this.displayTarget()
    },

    getResources: function(depth) {
        L(depth)

            // Add resources based on depth
    },
}

const BIOMES = [
    "Plateau",
    "Ridge",
    "Vulcano",
    "Valley",
    "Canyon",
]

class Tile {
    constructor(id, posX, posY, time) {
        this.id = id
        this.x = posX
        this.y = posY

        this.biome = Tile.getBiome(this.x, this.y)

        this.purity = round(Math.min(1, Time.getRandomFloat() + Zone.purityMinimal))
        this.amount = Zone.amountAverage + Time.getRandomInt(-Zone.amountDifference, Zone.amountDifference)
        
        this.age = time
        this.enemies = []
    }

    generateEnemies() {
        this.age = Time.daysTotal
        let eI = 0 //enemyIndex

        let mainCampAmount = 1 + Time.getRandomInt(0, 1 + Math.floor(Math.log(1 + this.age)))
        let randomPhase = (Time.getRandomFloat() * 2 * π) / mainCampAmount
        for (let i = 0; i < mainCampAmount; i++) {
            let campCenterAngle = (i + 1) * randomPhase + (Time.getRandomFloat() / (mainCampAmount * 2))
            let randomRadius = (Time.getRandomFloat() / 7) + (Time.getRandomFloat() / 6) + 0.1

            let campX = 0.5 + randomRadius * -Math.cos(campCenterAngle)
            let campY = 0.5 + randomRadius * Math.sin(campCenterAngle)

            this.enemies.push(new Enemy("Camp", eI, campX, campY))
            eI++

            //Side camps for each Camp
            for (let j = 0; j < 1 + Time.getRandomInt(0, 3 * Math.floor(Math.log(1 + this.age))); j++) {
                let posX = campX + (Time.getRandomFloat() - 0.5) / 6
                let posY = campY + (Time.getRandomFloat() - 0.5) / 6
                this.enemies.push(new Enemy("SideCamp", eI, posX, posY))
                eI++
            }
        }

        // make a runner for each camp
        this.enemies.forEach(e => {
            let posX = e.position.x
            let posY = e.position.y
            this.enemies.push(new Enemy("Runner", eI, posX + (Time.getRandomFloat() - 0.5) / 10, posY + (Time.getRandomFloat() - 0.5) / 10))
            eI++
        })
    }

    static getBiome(x, y) {
        let biomesAmount = BIOMES.length

        // TODO: smooth biome genereation
        let randomBiome = randomListItem(BIOMES)
        return randomBiome
    }
}

class Enemy {
    constructor(name, ID, posX, posY) {
        this.name = name
        this.id = ID

        this.drawn = false
        
        let avgHealth = ENEMYPROPERTIES[this.name].avgHealth
        this.maxHealth = avgHealth + Time.getRandomInt(-avgHealth / 5, avgHealth / 3)
        this.health = this.maxHealth
        this.distance = 0

        this.position = {x: 0, y: 0}
        this.changePositionTo(posX, posY)
    }

    getDistance() {
        return Math.sqrt((Zone.mineePositionRelative.x - this.position.x)**2 + (Zone.mineePositionRelative.y - this.position.y)**2)
    }

    changePositionTo(newX, newY) {
        this.position = {x: clamp(0, newX, 1), y: clamp(0, newY, 1)}
    }

    changePositionBy(newX, newY) {
        this.position.x += newX
        this.position.y += newY
    }

    display() {
        let properties = ENEMYPROPERTIES[this.name]
        displayInID("enemyHealth", this.health)
        displayInID("enemyMaxHealth", this.maxHealth)
        displayInID("enemyID", this.id)
        displayInID("enemyName", properties.properName)
        displayInID("enemyNameDist", properties.properName)
        displayInID("enemyType", properties.type)
        displayInID("enemyDesc", properties.description)
        displayInID("enemyMSF", properties.msf)
        displayInID("enemyHoursActive", properties.timeActive)

        if (properties.viewDistance > 0) {
            displayInID("enemyViewDistance", "<br>It sees the Minee from <span class='big'>" + round(1000 * properties.viewDistance) + "</span>m")
        } else {
            displayInID("enemyViewDistance", "")
        }
        if (properties.timeActive > 0) {
            displayInID("enemyHoursActive", "<br><span class='small'>It is active for <span class='big'>" + properties.timeActive + "</span>h every day.</span>")
        } else {
            displayInID("enemyHoursActive", "")
        }

        document.getElementById("enemyImage").src = `images/enemies/${this.name}.svg`
        document.getElementById("enemyImage").alt = `Image of ${properties.properName}`
        document.getElementById("enemyImage").title = properties.properName

        this.distance = this.getDistance()
        displayInID("enemyDistance", round(1000 * this.getDistance()))

        displayInSidebar("enemy")
    }
}

const ENEMIES = [
    "Runner",
    "SideCamp",
    "Camp",
]

const ENEMYPROPERTIES = {
    "Runner":   {properName: "Runner",
        description: "", type: "Spud",
        avgHealth: 10, msf: 1, speed: 0.005, viewDistance: 0.3, timeActive: 22,},
    "SideCamp": {properName: "SideCamp",
        description: "", type: "Spud",
        avgHealth: 100, msf: 2.5, speed: 0.005, viewDistance: 0, timeActive: 0, },
    "Camp":     {properName: "Camp",
        description: "", type: "Spud",
        avgHealth: 1000, msf: 5, speed: 0.005, viewDistance: 0, timeActive: 0, },
}