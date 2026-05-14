function copyRangeA5AZ() {
  const sourceId = "1QnNhcPlkdmoytzBkmoYw5MNf6CrgjEDT-2rM7rRtRHE"; // 🔁 replace
  const targetId = "132Iqw-yksQ9aWslUafPeUZcmUGcT1gvQd77VtGckFMU"; // 🔁 replace

  const sourceSheet = SpreadsheetApp.openById(sourceId).getSheetByName("📦Géstion des Commandes");
  const targetSheet = SpreadsheetApp.openById(targetId).getSheetByName("DataCopy");

  const lastRow = sourceSheet.getLastRow();

  // A = col 1, AK = col 36
  const data = sourceSheet.getRange(5, 1, lastRow - 4, 36).getValues();

  // clear target before paste (optional)
  targetSheet.clearContents();

  // paste starting from A1 in target
  targetSheet.getRange(2, 1, data.length, data[0].length).setValues(data);
}