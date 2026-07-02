
var Weapons = {
    
    currWeaponType: "Gun",
    weapons: {
        "Gun": {
            name: "gun",
            currentType: 0,
            shotTypes: [
                {name: "leadBullets", properName: "Lead Bullets", damage: 100, msfm: 0.9, energyUsage: 100, range: 0.2,
                    resources: [["BulletLead", 1]],
                },
                {name: "steelBullets", properName: "Steel Bullets", damage: 60, msfm: 0.87, energyUsage: 90, range: 0.25,
                    resources: [["BulletSteel", 1]],
                },
            ],
            shortDesc: "Shoots metal.",
            description: `<q class="small">As far as I'm concerned, it shoots metal at the bad guys</q> ~ Your father, probably`,
        },
        "Railgun": {
            name: "railgun",
            currentType: 0,
            shotTypes: [
                {name: "tramRail", properName: "Tram Rail", damage: 1000, msfm: 0.8, energyUsage: 10000, range: 0.9,
                    resources: [["RodIron", 1]],
                },
                {name: "trainRail", properName: "Train Rail", damage: 10000, msfm: 0.6, energyUsage: 100000, range: 1,
                    resources: [["RodIronic", 1]],
                },
            ],
            shortDesc: "Shoots <i>fast</i> metal.",
            description: ``,
        },
        "Plasma ray": {
            name: "plasmaRay",
            currentType: 0,
            shotTypes: [
                {name: "powerSave", properName: "Power Save", damage: 120, msfm: 0.99, energyUsage: 1, range: 0.4,},
                {name: "maxPower", properName: "Maximum Power", damage: 1000, msfm: 0.9, energyUsage: 1000, range: 0.43,},
            ],
            shortDesc: "Shoots <s>small m-</s> energy.",
            description: ``,
        },
    },

    displayWeapons: function() {
        displayInID("weaponsArea", "")

        let ret = ""
        for (const [key, value] of Object.entries(this.weapons)) {
            ret += `<div class="selectiveDiv weapon" onclick="Weapons.displayWeapon('${key}')">
                    <p><a class="underlined">${key}</a><br>
                        <span class="small">${value.shortDesc}</span></p>
                </div>`
        }
        displayInID("weaponsArea", ret)
    },

    displayWeapon: function(type) {
        this.currWeaponType = type
        let currentWeapon = this.weapons[type]
        displayInID("weaponName", type)
        displayInID("weaponNameUsage", type)
        displayInID("weaponDesc", currentWeapon.description)

        displayInID("weaponShotTypeSelect", returnShotTypes(type, currentWeapon))
        this.displayWeaponProperties(type)

        document.getElementById("weaponFireButton").onclick = function(){Weapons.fireWeapon(Weapons.currWeaponType)}

        displayInSidebar("weapon")
    },

    displayWeaponProperties: function(type) {
        let currentWeapon = this.weapons[type]
        let currentShot = currentWeapon.shotTypes[currentWeapon.currentType]
        displayInID("weaponShotTypeChosen", currentShot.properName)
        displayInID("weaponShotTypeDamage", currentShot.damage)
        displayInID("weaponShotTypeRange", round(1000 * currentShot.range))
        displayInID("weaponShotTypeSlowdownMultiplier", currentShot.msfm)
        displayInID("weaponShotTypeEnergyUsage", currentShot.energyUsage)

        if (currentShot.resources) {
            removeClass("weaponBullets", "blank")
            displayInID("weaponBulletsInputs", detailedList(currentShot.resources))
        } else {
            addClass("weaponBullets", "blank")
        }

        Zone.displayRange(true, currentShot.range)

        this.updateShotTypes(currentWeapon)
    },

    selectShotType: function(type, shotType) {
        this.weapons[this.currWeaponType].currentType = shotType

        this.displayWeaponProperties(type)
    },

    updateShotTypes: function(weaponObj) {
        let name = weaponObj.name
        let curr = weaponObj.currentType
        weaponObj.shotTypes.forEach((e, i) => {
            let id = "weaponShotType" + name + e.name
            removeClass(id, "pinnedDiv")
            if (curr == i) {
                addClass(id, "pinnedDiv")
            }
        })
    },

    fireWeapon: function(weaponType) {
        let shotType = this.weapons[weaponType].currentType
        let shot = this.weapons[weaponType].shotTypes[shotType]

        if (Zone.mineeTargetEnemyID >= 0) {
            if (Zone.getCurrentTile().enemies[Zone.mineeTargetEnemyID].getDistance() <= shot.range) {
                if (Generator.subPower(shot.energyUsage)) {
                    if (Recipe.checkCraftingReq(shot.resources)) {
                        Resource.subResources(shot.resources)
        
                        Zone.damageEnemy(Zone.mineeTargetEnemyID, shot.damage)
                    }
                } else {
                    Generator.addPower(shot.energyUsage)
                }
            } else {
                Messages.write("warning", "Targets must be in range.")
            }
        } else {
            this.fireWeaponAtOcean(weaponType, shot.damage)
        }
    },

    fireWeaponAtOcean: function(weaponType, damage) {
        // TODO: weapons can shoot ocean, but they have another effect then
        L(weaponType)

        switch (weaponType) {
            case "": {

            }

            case "": {

            }

            default: {
                Messages.write("warning", "Weapons can't shoot the ocean.")
                break;
            }
        }
    },
}

function returnShotTypes(type, weaponObj) {
    let ret = ""
    let name = weaponObj.name
    weaponObj.shotTypes.forEach((e, i) => {
        ret += `<div id="weaponShotType${name}${e.name}" class="weaponShot selectiveDiv" onclick="Weapons.selectShotType('${type}', ${i})">
                <img src="images/weapons/types/${e.name}.svg" alt="${e.properName}">
            </div>`
    })
    return ret
}

var Generator = {
    power: 0,

    addPower: function(addition) {
        this.power += addition
    },

    subPower: function(subtraction) {
        let afterSub = this.power - subtraction
        if (afterSub >= 0) {
            this.power = afterSub
            return afterSub
        } else {
            return -1
        }
    },

    updateSwitchboard: function() {
        displayInID("switchboardPower", this.power)
    },
}