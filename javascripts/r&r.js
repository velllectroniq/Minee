
const ROOM = {
    FARM:           "Farm",
    FORGE:          "Forge",
    ASSEMBLY:       "Assembly",
    LABORATORY:     "Laboratory",
    CLEANROOM:      "Cleanroom",
    REACTOR:        "Reactor",
}

const UNIT = {
    NO:     "&times;",
    KG:     "kg of",
    G:      "g of",
    L:      "l of",
    M3:     "m<sup>3</sup> of",
}

const RESOURCES = {
    // SOLIDS
        //Basic materials
    "SandSilica":                   new Resource("SandSilica", "Silica Sand", "SiO<sub>2</sub>", 0, UNIT.KG, ""),
    "StoneSandstone":               new Resource("StoneSandstone", "Sandstone", "SiO<sub>2</sub>", 0, UNIT.KG, ""),
    "StoneLimestone":               new Resource("StoneLimestone", "Limestone", "CaCO<sub>3</sub>", 0, UNIT.KG, ""),
    "StoneSilicate":                new Resource("StoneSilicate", "Silicate Stone", "SiO<sub>2</sub> + Al<sub>2</sub>O<sub>3</sub> + ...", 0, UNIT.KG, ""),

    "OreMagnetite":                 new Resource("OreMagnetite", "Magnetite Ore", "Fe<sub>3</sub>O<sub>4</sub>", 0, UNIT.KG, ""),
    "OreMalachite":                 new Resource("OreMalachite", "Malachite Ore", "Cu<sub>2</sub>CO<sub>3</sub>(OH)<sub>2</sub>", 0, UNIT.KG, ""),

    "Carbon":                       new Resource("Carbon", "Carbon", "C", 0, UNIT.KG, ""),
    "Sulfur":                       new Resource("Sulfur", "Sulfur", "S", 0, UNIT.KG, ""),

    "CalciumCarbonate":             new Resource("CalciumCarbonate", "Calcium Carbonate", "CaCO<sub>3</sub>", 0, UNIT.KG, ""),
    "AluminiumOxide":               new Resource("AluminiumOxide", "Aluminium Oxide", "Al<sub>2</sub>O<sub>3</sub>", 0, UNIT.KG, ""),
    "DustRE":                       new Resource("DustRE", "RE Dust", "Ce, Nd, La, Y, Sc + ...", 0, UNIT.KG, ""),
    "DustPureRE":                   new Resource("DustPureRE", "Pure RE Dust", "Ce, Nd, La, Y, Sc", 0, UNIT.KG, ""),

    "Graphene":                     new Resource("Graphene", "Graphene", "C", 0, UNIT.KG, ""),
    "NanospiralsGraphene":          new Resource("NanospiralsGraphene", "Graphene Nanospirals", "C", 0, UNIT.KG, ""),

    "IngotIron":                    new Resource("IngotIron", "Iron Ingot", "Fe", 0, UNIT.NO, ""),
    "RodIron":                      new Resource("RodIron", "Iron Rod", "Fe", 0, UNIT.NO, ""),
    "RodIronic":                    new Resource("RodIronic", "Ironic Rod", "Fe, C", 0, UNIT.NO, ""),

    "IngotCopper":                  new Resource("IngotCopper", "Copper Ingot", "Cu", 0, UNIT.NO, ""),
    "RodCopper":                    new Resource("RodCopper", "Copper Rod", "Cu", 0, UNIT.NO, ""),
    "WireCopper":                   new Resource("WireCopper", "Copper Wire", "Cu", 0, UNIT.NO, ""),
    "SuperconductorCopper":         new Resource("SuperconductorCopper", "Copper Superconductor", "Cu, C", 0, UNIT.NO, ""),

    "RodElectronic":                new Resource("RodElectronic", "Electronic Rod", "Cu, Fe, C", 0, UNIT.NO, ""),
    "Electromagnet":                new Resource("Electromagnet", "Electromagnet", "Cu, Fe, C", 0, UNIT.NO, ""),

    "CrystalSilicone":              new Resource("CrystalSilicone", "Silicone Crystal", "Si", 0, UNIT.NO, ""),
    "WaferSilicone":                new Resource("WaferSilicone", "Silicone Wafer", "Si", 0, UNIT.NO, ""),
    "CellPV":                       new Resource("CellPV", "PV Cell", "Si", 0, UNIT.NO, ""),
    "PanelPV":                      new Resource("PanelPV", "PV Panel", "Si", 0, UNIT.NO, ""),

    "TriDone":                      new Resource("TriDone", "TriDone", "Cu, Fe, C, Si", 0, UNIT.NO, ""),

    // WEAPONS
    "BulletLead":                   new Resource("BulletLead", "Lead Bullet", "Pb", 0, UNIT.NO, ""),
    "BulletSteel":                  new Resource("BulletSteel", "Steel Bullet", "Fe, C", 0, UNIT.NO, ""),

    // LIQUIDS
    "AcidSulfuric":                 new Resource("AcidSulfuric", "Sulfuric Acid", "H<sub>2</sub>SO<sub>4</sub>", 0, UNIT.L, ""),

    // GASSES
    "GasHydrogen":                  new Resource("GasHydrogen", "Hydrogen Gas", "H<sub>2</sub>", 0, UNIT.KG, ""),
    "GasOxygen":                    new Resource("GasOxygen", "Oxygen Gas", "O<sub>2</sub>", 0, UNIT.KG, ""),
    "GasNitrogen":                  new Resource("GasNitrogen", "Nitrogen Gas", "N<sub>2</sub>", 0, UNIT.KG, ""),

    "GasFluorine":                  new Resource("GasFluorine", "Fluorine Gas", "F<sub>2</sub>", 0, UNIT.KG, ""),
    "GasChlorine":                  new Resource("GasChlorine", "Chlorine Gas", "Cl<sub>2</sub>", 0, UNIT.KG, ""),

    "GasMethane":                   new Resource("GasMethane", "Methane Gas", "CH<sub>4</sub>", 0, UNIT.KG, ""),


}

const RECIPES = {
    "PulverizingStoneSandstone":    new Recipe("PulverizingStoneSandstone", "Sandstone Pulverization", ROOM.FORGE, "", 5, 1, [["StoneSandstone", 100]], [["SandSilica", 100]]),
    "PulverizingStoneLimestone":    new Recipe("PulverizingStoneLimestone", "Limestone Pulverization", ROOM.FORGE, "", 5, 1, [["StoneLimestone", 100]], [["CalciumCarbonate", 100]]),
    "PulverizingStoneSilicate":     new Recipe("PulverizingStoneSilicate", "Silicate Stone Pulverization", ROOM.FORGE, "", 5, 1, [["StoneSilicate", 100]], [["SandSilica", 72], ["AluminiumOxide", 18]]),

    "FlatteningCarbon":             new Recipe("FlatteningCarbon", "Carbon Flattening", ROOM.LABORATORY, "", 5, 1, [["Carbon", 10]], [["Graphene", 3], ["GasMethane", 6], ["Sulfur", 1]]),
    "PurificationDustRE":           new Recipe("PurificationDustRE", "RE Dust Purification", ROOM.LABORATORY, "", 5, 1, [["DustRE", 1], ["AcidSulfuric", 1]], [["DustPureRE", 1]]),

    "SmeltingOreMagnetite":         new Recipe("SmeltingOreMagnetite", "Magnetite Smelting", ROOM.FORGE, "", 5, 1, [["OreMagnetite", 99], ["Carbon", 1]], [["IngotIron", 1], ["DustRE", 0.005]]),
    "CuttingIronIngot":             new Recipe("CuttingIronIngot", "Iron Ingot Cutting", ROOM.FORGE, "", 5, 1, [["IngotIron", 1]], [["RodIron", 5]]),
    "DopingIronRod":                new Recipe("DopingIronRod", "Iron Rod Doping", ROOM.LABORATORY, "", 5, 1, [["RodIron", 1], ["NanospiralsGraphene", 12]], [["RodIronic", 5]]),

    "SmeltingOreMalachite":         new Recipe("SmeltingOreMalachite", "Malachite Smelting", ROOM.FORGE, "", 5, 1, [["OreMalachite", 100]], [["IngotCopper", 1], ["DustRE", 0.003]]),
    "CuttingIngotCopper":           new Recipe("CuttingIngotCopper", "Copper Ingot Cutting", ROOM.FORGE, "", 5, 1, [["IngotCopper", 1]], [["RodCopper", 5]]),
    "CuttingCopperRod":             new Recipe("CuttingCopperRod", "Copper Rod Cutting", ROOM.FORGE, "", 5, 1, [["RodCopper", 1]], [["WireCopper", 5]]),
    "DopingCopperWire":             new Recipe("DopingCopperWire", "Copper Wire Doping", ROOM.LABORATORY, "", 5, 1, [["WireCopper", 1], ["Graphene", 2], ["NanospiralsGraphene", 12]], [["SuperconductorCopper", 5]]),

    "AssemblyRodElectronic":        new Recipe("AssemblyRodElectronic", "Electronic Rod Assembly", ROOM.ASSEMBLY, "", 5, 1, [["RodIronic", 1], ["SuperconductorCopper", 4]], [["RodElectronic", 1]]),
    "AssemblyElectromagnet":        new Recipe("AssemblyElectromagnet", "Electromagnet Assembly", ROOM.ASSEMBLY, "", 5, 1, [["RodElectronic", 1], ["WireCopper", 12]], [["Electromagnet", 1]]),

    "CrystalisationSilicone":       new Recipe("CrystalisationSilicone", "Silicone Crystalisation", ROOM.CLEANROOM, "", 5, 1, [["SandSilica", 100]], [["CrystalSilicone", 10], ["DustRE", 0.02]]),
    "CuttingWaferSilicone":         new Recipe("CuttingWaferSilicone", "Silicone Wafer Cutting", ROOM.CLEANROOM, "", 5, 1, [["CrystalSilicone", 1], ["DustPureRE", 0.1]], [["WaferSilicone", 10]]),

    "AssemblyCellPV":               new Recipe("AssemblyCellPV", "PV Cell Assembly", ROOM.ASSEMBLY, "", 5, 1, [["WaferSilicone", 2], ["AcidSulfuric", 1]], [["CellPV", 4]]),
    "AssemblyPanelPV":              new Recipe("AssemblyPanelPV", "PV Panel Assembly", ROOM.ASSEMBLY, "", 5, 1, [["CellPV", 25], ["RodIronic", 8]], [["PanelPV", 1]]),

    "AssemblyTriDone":              new Recipe("AssemblyTriDone", "TriDone Assembly", ROOM.CLEANROOM, "", 5, 1, [["PanelPV", 3], ["RodElectronic", 6]], [["TriDone", 1]]),

}