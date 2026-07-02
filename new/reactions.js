
/**
 * molar masses of the elements
 */
const H  = 1.008
const C  = 12.011
const O  = 15.999
const Na = 22.990
const Si = 28.085
const Cl = 35.45
const Fe = 55.845
const Cu = 63.546

const H2  = H*2
const H2O = H*2+O
const HCl = H+Cl
const Cl2 = Cl*2




function sum(array) {
    return array.reduce((p, a) => p + a, 0)
}

/**
 * we have a chemical reaction of the form:
 * [inputs] -> [outputs],
 * and e want the specific output[k] to be a unit of mass m.
 * 
 * the function scales the amounts such that the kth
 * output has a mass of 1
 */
function reaction(inputs, outputs, k = null, m) {
    // check if both sides have equal masses at least
    let sI = sum(inputs)
    let sO = sum(outputs)
    // if (sI !== sO) console.log(sI, sO)

    let kthMass = (1/outputs[k]) || m
    console.log({
        inputs, sI,
        in: inputs.map((e) => {return e * kthMass}),
        outputs, sO,
        out: outputs.map((e) => {return e * kthMass})
    })
}



// "ironOreSmelting"
// reaction([2* (Fe*2 + O*3), 3*C], [4* Fe, 3* (C + O*2)],0)

// 2 NaCl + 2 H2O → H2 + Cl2 + 2NaOH
// reaction([2* (Na+Cl), H*2 + O], [H*2, Cl*2, 2*(Na + O + H)], null, 25/116.88)

// reaction([H2, Cl2], [2*(H+Cl)], 0)

// Fe<sub>2</sub>Si<sub>15</sub> + 60 HCl → 15 SiCl<sub>4</sub> + 2 Fe + 30 H<sub>2</sub>
// reaction([Fe*2+Si*15, 60*(HCl)], [15*(Si+Cl*4), 2*Fe, 30*H2], 0)

console.log(Cu*2 + C + O*3 + (O+H)*2)

// 1, 60 -> 15, 2, 30
