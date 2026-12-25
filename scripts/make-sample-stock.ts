// Generates samples/sample-stock-billing-export.xlsx – a fictional stock report laid out like a
// typical billing-software export (title rows, then headers). Used for demos and the e2e test.
import ExcelJS from "exceljs";
import { demoMedicines } from "../prisma/demo-data";

async function main() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Stock");
  ws.addRow(["SAMPLE MEDICOS"]);
  ws.addRow(["Closing Stock Report as on " + new Date().toLocaleDateString("en-IN")]);
  ws.addRow([]);
  ws.addRow(["S.No", "Item Name", "Salt", "Company", "Packing", "Cl. Stock", "M.R.P.", "P.Rate", "Schedule"]);
  const meds = demoMedicines().slice(0, 150);
  meds.forEach((m, i) => ws.addRow([i + 1, m.name, m.genericName, m.manufacturer, m.packSize, i % 9 === 0 ? 0 : m.quantity + 5, m.mrp, m.ptr, m.rxRequired ? "H" : ""]));
  ws.addRow([151, "NEWBRAND-DEMO 250 SYRUP", "Demo Salt", "Sample Pharma Ltd.", "60ml", 40, 89.5, 52.1, ""]);
  ws.addRow([152, "BROKEN ROW EXAMPLE", "Demo Salt", "Sample Pharma Ltd.", "1×10", "abc", 20, 12, ""]);
  ws.getRow(4).font = { bold: true };
  await wb.xlsx.writeFile("samples/sample-stock-billing-export.xlsx");

  const csv = ["Item Name,Salt,Company,Packing,Cl. Stock,M.R.P.,P.Rate", ...meds.slice(0, 20).map((m) => [m.name, `"${m.genericName}"`, m.manufacturer, m.packSize, m.quantity, m.mrp, m.ptr].join(","))].join("\n");
  const fs = await import("node:fs");
  fs.writeFileSync("samples/sample-stock.csv", csv);
  console.log("Wrote samples/sample-stock-billing-export.xlsx and samples/sample-stock.csv");
}
main();
