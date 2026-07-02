// These conversations are just talking. No quests, or anything like that.
// You want to know these people, not do things for them.

const CONVERSATIONS = {
    "Joheses MacFie": {
        "STARTOFDIALOGUE": [
            ["...", "...", "w-", "...", "welcome.", "Welcome."],
            [
                ["Hello.", 0, ["0"]],
                ["Welcome.", 0, ["0"]],
            ],
        ],
        "0": [
            ["Hi."],
            [
                ["Hello.", 0, ["0"]],
                ["Welcome.", 0, ["0"]],
            ],
        ],

        "End?": [
            ["Yeah..."],
            [
                // ["Hi~~", "1", ["ENDOFDIALOGUE"]],
            ],
        ],
    },
}

// make a converter that changes some kind of properly parsed text into this format !!!????!!!
/* Something like:

...
...
w-
...
welcome.
Welcome.
    <Hello., , >
    <Welcome., , >

[]

*/