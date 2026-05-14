function updateSafedStatusBatch50() {

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Parcels");

  const lastRow = sheet.getLastRow();
  const startRow = 2;

  const BATCH_SIZE = 50;

  // Keep progress in PropertiesService (so next run continues)
  const props = PropertiesService.getScriptProperties();
  let currentRow = Number(props.getProperty("SAFED_LAST_ROW") || startRow);

  let endRow = Math.min(currentRow + BATCH_SIZE - 1, lastRow);

  Logger.log("🚀 Processing rows " + currentRow + " → " + endRow);

  for (let i = currentRow; i <= endRow; i++) {

    const reference = sheet.getRange(i, 1).getValue(); // X
    const currentStatus = sheet.getRange(i, 5).getValue(); // W

    if (!reference) continue;

    // skip final statuses and RECEIVED
    if (currentStatus === "Livrée" || currentStatus === "Retournée Au Vendeur" || currentStatus === "RECEIVED") {
      Logger.log("Row " + i + " skipped (final or RECEIVED)");
      continue;
    }

    const url = "https://clients.safedexpress.com/api/track?reference=" + reference;

    try {

      const res = UrlFetchApp.fetch(url, {
        method: "get",
        muteHttpExceptions: true,
        headers: {
          "accept": "application/json",
          "x-requested-with": "XMLHttpRequest"
        }
      });

      const code = res.getResponseCode();

      if (code !== 200) {
        Logger.log("Row " + i + " API error: " + code);
        continue;
      }

      const json = JSON.parse(res.getContentText());

      if (json.type !== "success") {
        Logger.log("Row " + i + " API invalid response");
        continue;
      }

      const newStatus = json.data.status;

      sheet.getRange(i, 5).setValue(newStatus); // W

      Logger.log("Row " + i + " → " + newStatus);

    } catch (err) {
      Logger.log("Row " + i + " ERROR: " + err.message);
    }

    Utilities.sleep(300); // small delay to protect API
  }

  // Save next start position
  let nextRow = endRow + 1;

  if (nextRow > lastRow) {
    nextRow = startRow;
    Logger.log("✅ FULL LOOP COMPLETED → restarting from row 2");
  }

  props.setProperty("SAFED_LAST_ROW", nextRow);

  Logger.log("📦 Next batch will start at row: " + nextRow);
}