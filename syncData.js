function syncData() { 
  const targetId = "132Iqw-yksQ9aWslUafPeUZcmUGcT1gvQd77VtGckFMU";

  const sourceSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("DataCopy");
  const targetSheet = SpreadsheetApp.openById(targetId).getSheetByName("Parcels");

  const data = sourceSheet.getDataRange().getValues();
  const targetData = targetSheet.getDataRange().getValues();

  // Get all tracking numbers that are already RECEIVED in Parcels
  const receivedTrackings = new Set();
  for (let i = 1; i < targetData.length; i++) {
    const tracking = targetData[i][0] ? targetData[i][0].toString().trim() : '';
    const status = targetData[i][4] ? targetData[i][4].toString() : '';
    if (tracking && status === 'RECEIVED') {
      receivedTrackings.add(tracking);
    }
  }

  const result = data
    .slice(4)
    .filter(row => {
      let status = (row[22] || "").toString().trim().toLowerCase();
      status = status.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      
      // Skip Livrée items
      if (status === "livree") return false;
      
      // Skip items already marked as RECEIVED
      const tracking = row[23] ? row[23].toString().trim() : '';
      if (receivedTrackings.has(tracking)) return false;
      
      return true;
    })
    .map(row => [
      row[23],  // Tracking number
      row[4],   // Name
      row[5],   // Phone
      row[9],   // Product Name
      row[22],  // Status
      row[1],   // Order date
      row[15],  // Remarque
      new Date()
    ]);

  if (result.length > 0) {
    targetSheet.getRange(2, 1, result.length, 8).setValues(result);
  }
}