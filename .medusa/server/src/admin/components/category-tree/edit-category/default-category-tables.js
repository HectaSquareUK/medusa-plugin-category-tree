"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDefaultCategoryTablePreset = getDefaultCategoryTablePreset;
/**
 * Returns the default editable comparison table preset for categories that
 * previously used hardcoded storefront matrices, so admins can edit cells,
 * add/remove rows and columns, or replace them with an image.
 */
function getDefaultCategoryTablePreset(handle) {
    const h = (handle || "").toLowerCase().replace(/^\//, "");
    if (!h)
        return null;
    if (h === "thread") {
        return {
            title: "Three lines. One machine.",
            subtitle: "All polyester · 5000 m cones",
            headers: ["Price a cone", "Madeira (Since 1988)", "SuperB (Since 2007)", "Super Econo (Since 2026)"],
            rows: [
                ["Colours", "$11.99", "$5.99", "$5.99"],
                ["Black & white", "$10.99", "$5.50 (6 packs)", "$5.55 (boxes of 10)"],
                ["Launch special", "—", "—", "$4.99 (Warm White 2642 only)"],
            ],
            highlight_column: 3,
        };
    }
    if (h === "sp-stabilizers" || h === "stabilizers" || h === "superecono-stabilizers") {
        return {
            title: "Same roll, two lines.",
            subtitle: "Commercial 15\" × 100 yd rolls · Cut Away, Tear Away, Invisible Mesh",
            headers: ["Backing Type (15\" × 100 yd)", "SuperStable", "Super Econo", "Your Savings"],
            rows: [
                ["Cut Away 2.5 oz (For polos, knits, fleece & jackets)", "$97.99", "$36.40", "-63% ($61.59)"],
                ["Tear Away 1.8 oz (For caps, twill shirts, canvas & woven)", "$65.99", "$36.40", "-45% ($29.59)"],
                ["Invisible Mesh 1.5 oz (No-Show)", "$99.99", "$21.84", "-78% ($78.15)"],
            ],
            highlight_column: 2,
        };
    }
    if (h === "sp-bobbin-thread" || h === "superecono-bobbin") {
        return {
            title: "Five cores. Same hook.",
            subtitle: "Style L pre-wound bobbins · 144 per box · Commercial multi-head compatibility",
            headers: ["Bobbin Core (Box of 144)", "SuperB (Paper-sided)", "Plastic / Bataboff", "Magna-Glide (100/bx)", "Super Econo (Box of 144)"],
            rows: [
                ["Sideless Bobbins (130 yd / bobbin)", "—", "—", "—", "$17.99 (12.5¢ / bobbin)"],
                ["Paper-Sided Bobbins (135 yd / bobbin)", "$23.99", "$27.99 – $29.99 (Plastic)", "—", "$23.99 (16.6¢ / bobbin)"],
                ["Magnetic Core Bobbins", "—", "$47.99 (Bataboff 144)", "$59.99 (60¢ / bobbin)", "$38.99 (27¢ / bobbin · -55%)"],
            ],
            highlight_column: 4,
        };
    }
    if (h === "wind-your-own-bobbin") {
        return {
            title: "How far one cone goes.",
            subtitle: "Wind-your-own bobbin thread · Real cost per 10,000 yards compared",
            headers: ["Cone / Brand", "Total Yardage", "Price per cone", "Cost / 10,000 yd", "Bobbins Wound"],
            rows: [
                ["Bobbin Glide (Fil-Tec)", "8,200 yd (7,500 m)", "$17.99", "$21.94", "~60 bobbins"],
                ["Imported Spun Poly (Spun 60/2)", "24,000 yd (22,000 m)", "$19.99", "$8.33", "~177 bobbins"],
                ["Super Econo (Polyester 60wt)", "68,900 yd (63,000 m)", "$19.99", "$2.90 (87% savings)", "~510 bobbins"],
            ],
            highlight_column: 3,
        };
    }
    if (h === "glow-in-the-dark-thread" || h === "superecono-glowinthedark") {
        return {
            title: "Both glow green. One costs less.",
            subtitle: "Phosphorescent embroidery thread · Day charge, glowing in the dark",
            headers: ["Metric", "Premium USA Glow", "Super Econo Glow (2,500 yd)", "The Advantage"],
            rows: [
                ["Cone Length", "700 yd (640 m)", "2,500 yd (2,286 m)", "+257% more thread (3.5×)"],
                ["Price per cone", "$17.99", "$9.99", "44% lower purchase price"],
                ["Cost per 1,000 yards", "$25.70", "$4.00", "-84% real savings"],
            ],
            highlight_column: 2,
        };
    }
    if (h === "superecono-htv-dtf" || h === "sueprecono-htv" || h === "superecono-dtf") {
        return {
            title: "Four faces, four jobs. & DTF, both halves.",
            subtitle: "Polyurethane Heat Transfer Vinyl (HTV) & Direct-to-Film (DTF) commercial supplies",
            headers: ["Per roll", "Sticky PU (10 colours)", "Printable PU (print & cut)", "Reflective (8 colours)", "Diamond Glitter (7 colours)"],
            rows: [
                ["Full roll", "$94.64 (12.5 m²)", "$111.02 (12.75 m²)", "$126.49 (12.5 m²)", "$146.51 (12.5 m²)"],
                ["Small roll (30.5 cm × 1.5 m)", "$5.46", "$5.10", "$6.55", "$7.28"],
                ["Cost per square metre", "$7.57", "$8.71", "$10.12", "$11.72"],
                ["DTF Film Roll 60 cm × 100 m", "$54.60 ($0.91 / m²)", "—", "DTF Hot Melt Powder (1 kg)", "$16.38 / 1 kg bag"],
            ],
            highlight_column: 1,
        };
    }
    if (h === "sp-3d-foam" || h === "superecono-3d-foam") {
        return {
            title: "Puff, three ways — Sheet for sheet.",
            subtitle: "High-density EVA 3D embroidery puff foam · Clean needle perforation",
            headers: ["Product & Thickness", "Dimensions", "Single Sheet", "Pack of 12", "Cost per m²"],
            rows: [
                ["Superpunch 3mm (Classic jumbo sheet)", "67 × 48 cm (0.32 m²)", "$8.99", "—", "$27.95"],
                ["Super Econo 3mm (Convenient shop size)", "33 × 49.5 cm (0.16 m²)", "$3.99", "$3.50 ($42 / pack)", "$24.43 (13% savings)"],
                ["Super Econo 5mm (Maximum puff height)", "33 × 49.5 cm (0.16 m²)", "$4.99", "$4.50 ($54 / pack)", "$30.55 (5mm thickness)"],
            ],
            highlight_column: 4,
        };
    }
    if (h === "crest-and-appliques" || h === "superecono-crest-appliques") {
        return {
            title: "Four ways to stick a patch — Thinnest to thickest.",
            subtitle: "Heat seal adhesive films for embroidered crests, badges, and appliqués",
            headers: ["Adhesive Film", "Roll Width", "Price / yard", "Cost / sq inch", "Heat Press Settings"],
            rows: [
                ["Fusion Film (0.15 mm · Heavy duty)", "28\" (71 cm)", "$10.99", "1.09¢ / sq in", "177°C (350°F) · 10–15 s"],
                ["Ultra Bond (0.12 mm · Standard)", "19\" (48 cm)", "$5.99", "0.88¢ / sq in", "140–160°C · 12–15 s"],
                ["Super Hot Melt 16\" (0.10 mm · Economical)", "16\" (40 cm)", "$5.49", "0.95¢ / sq in", "130–180°C · 10–12 s"],
                ["Super Hot Melt 54\" (0.10 mm · Master roll)", "54\" (137 cm)", "$13.99", "0.72¢ / sq in (34% savings)", "130–180°C · 10–12 s"],
            ],
            highlight_column: 3,
        };
    }
    if (h === "sp-twill" || h === "superecono-twill") {
        return {
            title: "What a crest is built on — Wide roll, narrow roll.",
            subtitle: "Poly tackle twill fabric for athletic lettering, crests, and embroidered patches",
            headers: ["Twill Line", "Roll Width", "Price per yard", "Cost per m²", "Key Advantage"],
            rows: [
                ["Super Twill (Master wide roll)", "51\" (130 cm)", "$19.99", "$16.88 / m²", "Large crests & big laser cutting beds"],
                ["Super Econo Twill (Narrow cutter size)", "28\" (71 cm)", "$9.99", "$15.36 / m²", "50% lower upfront roll investment"],
            ],
            highlight_column: 4,
        };
    }
    if (h === "hoops" || h === "superecono-magentichoops" || h === "superecono-maggieframes") {
        return {
            title: "Three sizes, one price.",
            subtitle: "MaggieFrame patented magnetic hoops · Clamp in seconds · Zero hoop burn",
            headers: ["MaggieFrame Model", "Sewing Area", "Regular Price", "Super Econo Price", "Ideal Placement"],
            rows: [
                ["MaggieFrame 5.1\" (Tajima / SWF / Ricoma)", "130 × 130 mm (5.1\" × 5.1\")", "$145.00", "$110.00 (24% savings)", "Left chest, sleeves, pockets & cap backs"],
                ["MaggieFrame 6.5\" (Most popular size)", "165 × 165 mm (6.5\" × 6.5\")", "$155.00", "$110.00 (29% savings)", "Front chest hoodies, sweatshirts & tote bags"],
                ["MaggieFrame 9.5\" (Jacket back master)", "240 × 240 mm (9.5\" × 9.5\")", "$175.00", "$110.00 (37% savings)", "Jacket backs, heavy towels & blankets"],
            ],
            highlight_column: 3,
        };
    }
    if (h === "other-supplies" || h === "superecono-accessories") {
        return {
            title: "Essential supplies, everyday savings.",
            subtitle: "Commercial trimming snips and high-tack embroidery tape",
            headers: ["Product", "Regular / Single", "Super Econo", "Savings / Notes"],
            rows: [
                ["Trimming Snips (Single)", "$2.99 / pair", "$1.99 / pair", "-33%"],
                ["Trimming Snips (Box of 12)", "—", "$1.17 / pair ($14.00 / box)", "-61%"],
                ["Double-Sided Tape", "$27.99 (36 yd · $0.78/yd)", "$9.99 (25 yd · $0.40/yd)", "-49% per yard"],
            ],
            highlight_column: 2,
        };
    }
    return null;
}
