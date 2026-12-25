// Fictional demo data for showing the template to prospects. All names and numbers are made up.

const GENERICS: [string, string, string, number][] = [
  // [generic/salt, strength, formulation, base MRP]
  ["Paracetamol", "500mg", "Tablet", 30], ["Paracetamol", "650mg", "Tablet", 34], ["Paracetamol", "125mg/5ml", "Syrup", 45],
  ["Ibuprofen + Paracetamol", "400/325mg", "Tablet", 38], ["Aceclofenac + Paracetamol", "100/325mg", "Tablet", 72],
  ["Aceclofenac + Paracetamol + Serratiopeptidase", "100/325/15mg", "Tablet", 118], ["Diclofenac", "75mg/ml", "Injection", 14],
  ["Amoxicillin + Clavulanic Acid", "625mg", "Tablet", 198], ["Amoxicillin", "500mg", "Capsule", 89], ["Azithromycin", "500mg", "Tablet", 119],
  ["Azithromycin", "200mg/5ml", "Syrup", 82], ["Cefixime", "200mg", "Tablet", 109], ["Cefpodoxime + Clavulanic Acid", "200/125mg", "Tablet", 198],
  ["Cefuroxime Axetil", "500mg", "Tablet", 405], ["Ceftriaxone", "1g", "Injection", 66], ["Ceftriaxone + Sulbactam", "1.5g", "Injection", 212],
  ["Ofloxacin + Ornidazole", "200/500mg", "Tablet", 104], ["Levofloxacin", "500mg", "Tablet", 92], ["Clindamycin", "300mg", "Capsule", 210],
  ["Doxycycline", "100mg", "Capsule", 58], ["Metronidazole", "400mg", "Tablet", 22], ["Nitrofurantoin", "100mg", "Capsule", 145],
  ["Pantoprazole", "40mg", "Tablet", 112], ["Pantoprazole", "40mg", "Injection", 54], ["Pantoprazole + Domperidone", "40/30mg", "Capsule", 149],
  ["Rabeprazole", "20mg", "Tablet", 96], ["Omeprazole", "20mg", "Capsule", 62], ["Ranitidine", "50mg/2ml", "Injection", 7],
  ["Ondansetron", "4mg", "Tablet", 58], ["Ondansetron", "2mg/ml", "Injection", 12], ["Domperidone", "10mg", "Tablet", 36],
  ["Drotaverine + Mefenamic Acid", "80/250mg", "Tablet", 128], ["Dicyclomine + Paracetamol", "20/325mg", "Tablet", 42],
  ["Oral Rehydration Salts", "21.8g", "Sachet", 22], ["Lactic Acid Bacillus", "60M spores", "Capsule", 88], ["Racecadotril", "100mg", "Capsule", 112],
  ["Cetirizine", "10mg", "Tablet", 21], ["Levocetirizine", "5mg", "Tablet", 52], ["Levocetirizine + Montelukast", "5/10mg", "Tablet", 182],
  ["Fexofenadine", "120mg", "Tablet", 168], ["Ambroxol + Levosalbutamol + Guaifenesin", "100ml", "Syrup", 112],
  ["Dextromethorphan + Chlorpheniramine", "100ml", "Syrup", 105], ["Salbutamol", "100mcg", "Inhaler", 158], ["Budesonide", "0.5mg/2ml", "Respules", 24],
  ["Doxofylline", "400mg", "Tablet", 165], ["Theophylline + Etofylline", "150mg", "Tablet", 21], ["Amlodipine", "5mg", "Tablet", 32],
  ["Telmisartan", "40mg", "Tablet", 78], ["Telmisartan + Amlodipine", "40/5mg", "Tablet", 112], ["Losartan", "50mg", "Tablet", 64],
  ["Metoprolol Succinate", "50mg", "Tablet", 96], ["Atenolol", "50mg", "Tablet", 28], ["Atorvastatin", "10mg", "Tablet", 92],
  ["Rosuvastatin", "10mg", "Tablet", 178], ["Clopidogrel", "75mg", "Tablet", 89], ["Aspirin", "75mg", "Tablet", 9],
  ["Metformin", "500mg", "Tablet", 24], ["Metformin SR", "1000mg", "Tablet", 52], ["Glimepiride + Metformin", "1/500mg", "Tablet", 92],
  ["Sitagliptin + Metformin", "50/500mg", "Tablet", 245], ["Vildagliptin", "50mg", "Tablet", 210], ["Insulin Glargine", "100IU/ml", "Injection", 698],
  ["Thyroxine", "50mcg", "Tablet", 145], ["Thyroxine", "100mcg", "Tablet", 168], ["Calcium + Vitamin D3", "500mg/250IU", "Tablet", 104],
  ["Vitamin D3", "60000IU", "Capsule", 56], ["Methylcobalamin", "1500mcg", "Tablet", 138], ["Multivitamin + Multimineral", "Capsule", "Capsule", 145],
  ["Ferrous Ascorbate + Folic Acid", "100mg/1.5mg", "Tablet", 159], ["Folic Acid", "5mg", "Tablet", 18], ["Iron Sucrose", "100mg/5ml", "Injection", 265],
  ["Protein Powder", "200g", "Powder", 445], ["Zinc", "20mg", "Tablet", 38], ["Prednisolone", "10mg", "Tablet", 16],
  ["Methylprednisolone", "8mg", "Tablet", 98], ["Dexamethasone", "4mg/ml", "Injection", 11], ["Hydrocortisone", "100mg", "Injection", 54],
  ["Tramadol + Paracetamol", "37.5/325mg", "Tablet", 112], ["Pregabalin + Methylcobalamin", "75/750mcg", "Capsule", 198],
  ["Gabapentin", "300mg", "Tablet", 182], ["Amitriptyline", "10mg", "Tablet", 24], ["Etoricoxib", "90mg", "Tablet", 128],
  ["Thiocolchicoside + Aceclofenac", "4/100mg", "Tablet", 189], ["Chlorzoxazone + Paracetamol + Diclofenac", "Tablet", "Tablet", 82],
  ["Trypsin + Chymotrypsin", "100000AU", "Tablet", 216], ["Diclofenac Gel", "30g", "Gel", 98], ["Clotrimazole", "1%", "Cream", 72],
  ["Fluconazole", "150mg", "Tablet", 12], ["Terbinafine", "250mg", "Tablet", 148], ["Mupirocin", "2%", "Ointment", 128],
  ["Silver Sulfadiazine", "1%", "Cream", 64], ["Povidone Iodine", "5%", "Solution", 78], ["Permethrin", "5%", "Cream", 92],
  ["Ciprofloxacin", "0.3%", "Eye Drops", 18], ["Moxifloxacin", "0.5%", "Eye Drops", 112], ["Carboxymethylcellulose", "0.5%", "Eye Drops", 156],
  ["Ofloxacin + Dexamethasone", "5ml", "Ear Drops", 34], ["Xylometazoline", "0.1%", "Nasal Drops", 98], ["Normal Saline", "500ml", "IV Fluid", 32],
  ["Ringer Lactate", "500ml", "IV Fluid", 36], ["Dextrose", "5% 500ml", "IV Fluid", 34], ["Lignocaine", "2% 30ml", "Injection", 28],
  ["Tranexamic Acid", "500mg", "Tablet", 245], ["Ethamsylate", "250mg/2ml", "Injection", 22], ["Progesterone", "200mg", "Capsule", 395],
  ["Mefenamic Acid + Tranexamic Acid", "250/500mg", "Tablet", 210], ["Albendazole", "400mg", "Tablet", 12], ["Ivermectin", "12mg", "Tablet", 52],
  ["Hydroxychloroquine", "200mg", "Tablet", 92], ["Artesunate", "60mg", "Injection", 185], ["Acyclovir", "400mg", "Tablet", 89],
  ["Lactulose", "100ml", "Syrup", 165], ["Bisacodyl", "5mg", "Tablet", 14], ["Sucralfate + Oxetacaine", "100ml", "Suspension", 186],
  ["Antacid Gel", "170ml", "Suspension", 108], ["Ursodeoxycholic Acid", "300mg", "Tablet", 285], ["Furosemide", "40mg", "Tablet", 12],
  ["Spironolactone", "25mg", "Tablet", 42], ["Torsemide", "10mg", "Tablet", 48], ["Enoxaparin", "40mg", "Injection", 345],
  ["Heparin", "5000IU/ml", "Injection", 168], ["Adrenaline", "1mg/ml", "Injection", 18], ["Atropine", "0.6mg/ml", "Injection", 9],
  ["Disposable Syringe", "5ml", "Device", 8], ["IV Cannula", "20G", "Device", 85], ["Absorbent Cotton", "100g", "Surgical", 62],
  ["Crepe Bandage", "10cm", "Surgical", 118], ["Surgical Gloves", "7.5", "Surgical", 45], ["Face Mask (3 Ply)", "Pack of 10", "Surgical", 40],
  ["Glucometer Strips", "Pack of 50", "Device", 899], ["Digital Thermometer", "1 unit", "Device", 199], ["Adult Diapers", "M, Pack of 10", "Device", 520],
  ["Hand Sanitizer", "500ml", "Solution", 180],
];

const BRAND_PREFIX = ["Medi", "Cura", "Vita", "Sano", "Novo", "Prima", "Zeno", "Aris", "Helio", "Oro", "Lyfe", "Nexa"];
const MAKERS = [
  "Sample Pharma Ltd.", "Demo Healthcare Pvt. Ltd.", "Example Lifesciences", "Placeholder Labs", "Mockwell Remedies",
  "Testline Pharmaceuticals", "Specimen Biotech", "Prototype Generics",
];
const RX_FREE = new Set(["Oral Rehydration Salts", "Protein Powder", "Multivitamin + Multimineral", "Calcium + Vitamin D3", "Zinc", "Absorbent Cotton",
  "Crepe Bandage", "Surgical Gloves", "Face Mask (3 Ply)", "Glucometer Strips", "Digital Thermometer", "Adult Diapers", "Hand Sanitizer",
  "Antacid Gel", "Povidone Iodine", "Carboxymethylcellulose", "Disposable Syringe", "Diclofenac Gel", "Clotrimazole", "Paracetamol"]);

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function category(form: string) {
  if (["Device", "Surgical"].includes(form)) return "Surgical & Devices";
  if (form === "IV Fluid") return "IV Fluids";
  if (form === "Injection") return "Injections";
  if (["Syrup", "Suspension"].includes(form)) return "Syrups & Suspensions";
  if (["Cream", "Ointment", "Gel", "Solution"].includes(form)) return "Topicals";
  if (form.includes("Drops")) return "Eye/Ear/Nose Drops";
  if (["Inhaler", "Respules"].includes(form)) return "Respiratory";
  return "Tablets & Capsules";
}

export function demoMedicines() {
  const r = rng(42);
  const out = [];
  let i = 0;
  // Two brands per generic for the first ~70 → ~200 rows, giving "same salt" alternatives.
  for (const [generic, strength, form, base] of GENERICS) {
    const brands = i < 70 ? 2 : 1;
    for (let b = 0; b < brands; b++) {
      const prefix = BRAND_PREFIX[(i * 3 + b * 5) % BRAND_PREFIX.length];
      const stem = generic.split(/[ +]/)[0].slice(0, 4).toUpperCase();
      const name = `${prefix.toUpperCase()}${stem}${strength.match(/^\d+/)?.[0] ? "-" + strength.match(/^\d+/)![0] : ""} ${form === "Tablet" || form === "Capsule" ? (form === "Tablet" ? "TAB" : "CAP") : form.toUpperCase()}`;
      const mrp = Math.round(base * (0.85 + r() * 0.4) * 100) / 100;
      const ptr = Math.round(mrp * (0.55 + r() * 0.2) * 100) / 100;
      const ptc = Math.round(mrp * (0.9 + r() * 0.1) * 100) / 100;
      const roll = r();
      const quantity = roll < 0.08 ? 0 : roll < 0.2 ? 1 + Math.floor(r() * 9) : 12 + Math.floor(r() * 480);
      const pack = form === "Tablet" || form === "Capsule" ? `1×${[10, 10, 15, 6, 4][Math.floor(r() * 5)]}` : form === "Injection" ? "1 vial" : "1 unit";
      out.push({
        name,
        genericName: generic,
        manufacturer: MAKERS[Math.floor(r() * MAKERS.length)],
        formulation: form,
        strength,
        packSize: pack,
        category: category(form),
        quantity,
        mrp,
        ptr,
        ptc,
        rxRequired: !RX_FREE.has(generic) && !["Device", "Surgical"].includes(form),
      });
    }
    i++;
  }
  return out;
}

export const DEMO_HOURS = {
  mon: [{ open: "08:00", close: "22:00" }],
  tue: [{ open: "08:00", close: "22:00" }],
  wed: [{ open: "08:00", close: "22:00" }],
  thu: [{ open: "08:00", close: "22:00" }],
  fri: [{ open: "08:00", close: "22:00" }],
  sat: [{ open: "08:00", close: "22:00" }],
  sun: [{ open: "09:00", close: "14:00" }],
};

export function avatarSvg(initials: string, hue: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,88%)"/><stop offset="1" stop-color="hsl(${hue},45%,72%)"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><circle cx="200" cy="160" r="70" fill="hsl(${hue},35%,45%)" opacity=".85"/><path d="M60 400c10-90 70-140 140-140s130 50 140 140z" fill="hsl(${hue},35%,45%)" opacity=".85"/><text x="200" y="178" font-family="Arial" font-size="56" font-weight="700" text-anchor="middle" fill="#fff">${initials}</text></svg>`;
}
