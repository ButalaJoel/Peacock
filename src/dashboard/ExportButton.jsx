import { S } from "./ui.js";
import { toCsv, downloadCsv } from "./csv.js";

// Every list in the dashboard downloads as a spreadsheet, so each team can bring a report to a meeting.
// The file name gets today's date from downloadCsv. View-only accounts may export too: reading is all it does.
export default function ExportButton({ name, rows, columns, label = "Download as spreadsheet (CSV)" }) {
  return (
    <button type="button" style={S.btnGhost} disabled={!rows || !rows.length} onClick={() => downloadCsv("peacock-" + name + ".csv", toCsv(rows, columns))}>{label}</button>
  );
}
