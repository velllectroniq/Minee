
const no = false
const yes = true

const COMMANDSTARTCHAR = "%"

function message(text, classes = []) {
    let message = document.createElement("pre")
    message.textContent = text
    if (classes) message.classList.add(...classes)

    document.getElementById("consoleText").append(message)

    // scroll to the bottom of the console
    document.getElementById("consoleText").scrollTop = document.getElementById("consoleText").scrollHeight;
}

const USERNAME = "mu0" // Minee User #0

/**
 * Prints the user-defined message to the console
 */
function messageUser() {
    let userText = document.getElementById("consoleCommand").value

    // user inputted some text
    message(`${USERNAME} > ${userText}`, ["small"])

    // if user input a command
    if (userText.at(0) === COMMANDSTARTCHAR) {
        // delete COMMANDSTARTCHAR
        userText = userText.slice(1)
        
        let endOfFirstWord = userText.indexOf(" ")
        if (endOfFirstWord === -1) {
            endOfFirstWord = userText.length
        }

        let commandID = userText.substring(0, endOfFirstWord).toLowerCase()

        userText = userText.substring(endOfFirstWord + 1) // also deletes the first following space
        // if (COMMANDS[commandID]?.f?.length <= 1) {
        //     the command has 1 or less arguments, so the rest of the user's string is the argument
        //     command(commandID, [userText])
        // } else 
        let commandArguments = divideIntoArguments(userText)
        command(commandID, commandArguments)
    }

    document.getElementById("consoleCommand").value = ""
}

/**
 * Fires the specified command with the set arguments
 * @param {String} commandID id of the command to execute
 * @param {Array<String>} commandArguments command's arguments
 */
function command(commandID, commandArguments) {
    if (COMMANDS[commandID] === undefined) {
        message(`No such command detected. Use ${COMMANDSTARTCHAR}all for a list of all commands`)
        return false
    }

    if (COMMANDS[commandID].cheating) {        
        if (DEVMODE) {
            // should the command get announced?
            message(`USED A COMMAND "${commandID}" with the following argument(s):`)
            message(commandArguments)
        } else {
            message(`CANNOT USE A DEV COMMAND WITHOUT DEV MODE ENABLED`)
            return false
        }
    }

    COMMANDS[commandID].f?.(...commandArguments)
    return true
}

let DEVMODE = false
/**
 * Commands that the user can type in the console
 */
const COMMANDS = {
    "echo": {
        cheating: false,
        man: `Prints the specified text`,
        params: [
            `TEXT: Text to print`,
            `...: Every other argument sets the HTML class which to apply to the text`
        ],
        f: (text, ...classes) => {
            message(text, classes)
        },
    },
    "eval": {
        cheating: true,
        man: `Evalates the given expression using the browser's JS engine`,
        params: [
            `STRING: String to be evaluated, can (and will) have side effects.`
        ],
        f: (text) => {
            eval(text)
        }
    },
    "dev": {
        cheating: false, // enabling the dev mode can't be a dev command..
        man: `Switches the Developer mode ON/OFF`,
        f: () => {
            DEVMODE = !DEVMODE
            // turn the navbar red? to signify the Developer mode
            message(`Developer mode is now ${DEVMODE ? "enabled" : "disabled"}`)
        }
    },
    "man": {
        cheating: false,
        man: `Displays a description of a given command`,
        params: [
            `COMMAND: The command to display a description for`
        ],
        f: (text) => {
            let command = COMMANDS[text]
            if (command) {
                let params = command.f.length

                // displays a quick description of the command, if it exists
                message(`"${text}" (${params} parameter${(params != 1) ? "s" : ""}): ${command.man}`)
                for (let i = 0; i < command.params?.length; i++) {
                    // display the parameter descriptions
                    message(`    ${command.params[i]}`)
                }
            } else {
                message(`No such command detected. Use ${COMMANDSTARTCHAR}all for a list of all commands`)
            }
        }
    },
    "all": {
        cheating: false,
        man: `Prints all available commands to the screen`,
        params: [
            `REGEX: A regular expression to match against (filter) console descriptions`
        ],
        f: (regex) => {
            let r = new RegExp(regex)
            let s = ""
            for (const [key, value] of Object.entries(COMMANDS).sort()) {
                let stringToTest = value.man
                if (r && r.test(stringToTest)) {
                    s += `${key}: ${stringToTest}\n`
                }
            }

            message(s)
        }
    },
    "color": {
        cheating: false,
        man: `Changes the color of the console`,
        params: [
            `TEXT_COLOR: Sets the color of the console text, supports CSS colors and #rgb notation`,
            `BACK_COLOR: Sets the color of the console background, supports CSS colors and #rgb notation`
        ],
        f: (textColor, backgroundColor) => {
            let consoleNode = document.getElementById("consoleText")

            consoleNode.style.color = textColor
            consoleNode.style.backgroundColor = backgroundColor
        }
    },
    "clear": {
        cheating: false,
        man: `Clears the console`,
        f: messageClear
    },
    "wiki": {
        cheating: false,
        man: `Displays information about a given encyclopaedia entry`,
        params: [
            `ENTRY_TYPE: Type of the entry, can be any of the following: ${Object.keys(SELECTORS).join(", ")}`,
            `ENTRY_NAME: Name (or numerical ID) of the entry`
        ],
        f: (entryType, entryName) => {
            select(entryType, entryName)
        }
    }
}

function messageClear() {
    document.getElementById("consoleText").replaceChildren()
}

function messageCopy() {
    navigator.clipboard.writeText(document.getElementById("consoleText").textContent)
}

/**
 * Divide the string into 'words' based on spaces, e.g. "egg cheese" -> ["egg", "cheese"], but respects values within the quotes, e.g. "\"egg cheese\" meat" -> ["egg cheese", "meat"]
 */
function divideIntoArguments(string) {
    let results = []
    let backPointer = 0 // points at the back of the string we are currently in

    // scan the string until a space, then check if the area number is odd, cut if it is. Each time you see quotes (") increase the area number
    let inQuotes = false // means we are outside of the quoted area
    for (let i = 0; i < string.length; i++) {
        let char = string[i]

        if (char === " ") {
            if (!inQuotes) {
                results.push(string.substring(backPointer, i))
                backPointer = i + 1 // + 1 to get rid of the spaces between
            }
        } else if (char === "\"") {
            if (inQuotes) {
                // end the quoted area here
                results.push(string.substring(backPointer, i))
            } else {
                // begin the quoted area here
                results.push(string.substring(backPointer, i))
            }
            backPointer = i + 1

            inQuotes =! inQuotes
        }
    }

    // push the last standing part of the array to the results
    results.push(string.substring(backPointer, string.length))

    // delete the empty strings
    results = results.filter((e) => e !== "")

    return results
}








// send the starting messages
function mineeBoot() {
    let classes = ["small"]
    message(
`Minee Boot starting...

System test start...
System test completed:`, classes)
    message("    [NONERROR] No error detected", ["error"])
    message(
`System dependencies:
    - time v73_0_1
    - mineeSTDlib v2.1
    - stdMINEEdrvrs v98 for Puff-86b
    - MNECMDParser v2.2
    - SFNconnectorLib v2_fin

System modifiers:
    - <none>

System Software status: [fine].
System Firmware status: [fine].
System Hardware status: [fine].
All SubSystems ready.

Standard output: (at ×${window.devicePixelRatio} scale)
    W: ${window.screen.availWidth}px
    H: ${window.screen.availHeight}px

Minee Boot completed.

-----

Establishing SkyFishNet link...
SkyFishNet link established:
    Link ID is:
        ${randBase(6)}:${randBase(6)}:${randBase(6)}:${randBase(6)}
    Link Receiver is:
        SFN_connector_Puff-y_0384

-----

Minee Info Card:
    Minee ID: PF68b76102-Z72-Y83L1
    Project Registration: n1590-07-19-14 to n4992-07-19-14
    Destination planet: PF68b76102 [Puffy]

-----

`, classes)
}