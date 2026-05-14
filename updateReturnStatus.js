/**
 * Updates column I (Return Status) in Parcels sheet
 * Checks if tracking number exists in RECEIVED sheet
 */
function updateReturnStatusColumn() {
  try {
    const ss = SpreadsheetApp.openById('132Iqw-yksQ9aWslUafPeUZcmUGcT1gvQd77VtGckFMU');
    const parcelsSheet = ss.getSheetByName('Parcels');
    const receivedSheet = ss.getSheetByName('RECEIVED');
    
    if (!parcelsSheet || !receivedSheet) {
      Logger.log('ERROR: Sheets not found');
      return { success: false, message: 'Parcels or RECEIVED sheet not found' };
    }
    
    // Set header in column I (row 1, column 9)
    parcelsSheet.getRange(1, 9).setValue('Return Status');
    
    // Get all data from both sheets
    const parcelsData = parcelsSheet.getDataRange().getValues();
    const receivedData = receivedSheet.getDataRange().getValues();
    
    // Create a Set of all tracking numbers in RECEIVED sheet for fast lookup
    const receivedTrackings = new Set();
    for (let i = 1; i < receivedData.length; i++) {
      const tracking = receivedData[i][0] ? receivedData[i][0].toString().trim() : '';
      if (tracking) {
        receivedTrackings.add(tracking);
      }
    }
    
    Logger.log('Found ' + receivedTrackings.size + ' tracking numbers in RECEIVED sheet');
    
    let updated = 0;
    let notReceived = 0;
    
    // Loop through Parcels sheet (skip header row 1)
    for (let i = 1; i < parcelsData.length; i++) {
      const tracking = parcelsData[i][0] ? parcelsData[i][0].toString().trim() : '';
      
      if (!tracking) continue;
      
      // Check if tracking exists in RECEIVED sheet
      if (receivedTrackings.has(tracking)) {
        parcelsSheet.getRange(i + 1, 9).setValue('RECEIVED');
        updated++;
      } else {
        parcelsSheet.getRange(i + 1, 9).setValue('NOT RECEIVED');
        notReceived++;
      }
    }
    
    Logger.log('Update complete: ' + updated + ' RECEIVED, ' + notReceived + ' NOT RECEIVED');
    
    return { 
      success: true, 
      message: `Updated ${updated + notReceived} rows: ${updated} RECEIVED, ${notReceived} NOT RECEIVED`,
      received: updated,
      notReceived: notReceived
    };
    
  } catch (error) {
    Logger.log('ERROR: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Updates Return Status for a single tracking number
 * @param {string} tracking - The tracking number to update
 */
function updateSingleReturnStatus(tracking) {
  try {
    const ss = SpreadsheetApp.openById('132Iqw-yksQ9aWslUafPeUZcmUGcT1gvQd77VtGckFMU');
    const parcelsSheet = ss.getSheetByName('Parcels');
    const receivedSheet = ss.getSheetByName('RECEIVED');
    
    if (!parcelsSheet || !receivedSheet) {
      return { success: false, message: 'Sheets not found' };
    }
    
    const parcelsData = parcelsSheet.getDataRange().getValues();
    const receivedData = receivedSheet.getDataRange().getValues();
    
    // Check if tracking exists in RECEIVED
    let isReceived = false;
    for (let i = 1; i < receivedData.length; i++) {
      const recTracking = receivedData[i][0] ? receivedData[i][0].toString().trim() : '';
      if (recTracking === tracking) {
        isReceived = true;
        break;
      }
    }
    
    // Find and update in Parcels sheet
    for (let i = 1; i < parcelsData.length; i++) {
      const parcelTracking = parcelsData[i][0] ? parcelsData[i][0].toString().trim() : '';
      if (parcelTracking === tracking) {
        parcelsSheet.getRange(i + 1, 9).setValue(isReceived ? 'RECEIVED' : 'NOT RECEIVED');
        return { 
          success: true, 
          message: `Updated ${tracking} to ${isReceived ? 'RECEIVED' : 'NOT RECEIVED'}`,
          status: isReceived ? 'RECEIVED' : 'NOT RECEIVED'
        };
      }
    }
    
    return { success: false, message: 'Tracking number not found in Parcels sheet' };
    
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

/**
 * Batch update Return Status in chunks to avoid timeout
 * Processes 100 rows at a time
 */
function updateReturnStatusBatch() {
  const BATCH_SIZE = 100;
  const props = PropertiesService.getScriptProperties();
  
  try {
    const ss = SpreadsheetApp.openById('132Iqw-yksQ9aWslUafPeUZcmUGcT1gvQd77VtGckFMU');
    const parcelsSheet = ss.getSheetByName('Parcels');
    const receivedSheet = ss.getSheetByName('RECEIVED');
    
    if (!parcelsSheet || !receivedSheet) {
      Logger.log('ERROR: Sheets not found');
      return;
    }
    
    // Set header on first run
    const lastProcessed = Number(props.getProperty('RETURN_STATUS_LAST_ROW') || 1);
    if (lastProcessed === 1) {
      parcelsSheet.getRange(1, 9).setValue('Return Status');
    }
    
    const parcelsData = parcelsSheet.getDataRange().getValues();
    const receivedData = receivedSheet.getDataRange().getValues();
    
    // Build received tracking set
    const receivedTrackings = new Set();
    for (let i = 1; i < receivedData.length; i++) {
      const tracking = receivedData[i][0] ? receivedData[i][0].toString().trim() : '';
      if (tracking) receivedTrackings.add(tracking);
    }
    
    const startRow = lastProcessed;
    const endRow = Math.min(startRow + BATCH_SIZE, parcelsData.length);
    
    Logger.log('Processing rows ' + startRow + ' to ' + endRow);
    
    // Process batch
    for (let i = startRow; i < endRow; i++) {
      const tracking = parcelsData[i][0] ? parcelsData[i][0].toString().trim() : '';
      if (!tracking) continue;
      
      const status = receivedTrackings.has(tracking) ? 'RECEIVED' : 'NOT RECEIVED';
      parcelsSheet.getRange(i + 1, 9).setValue(status);
    }
    
    // Save progress
    if (endRow >= parcelsData.length) {
      props.setProperty('RETURN_STATUS_LAST_ROW', '1');
      Logger.log('✅ FULL UPDATE COMPLETED - restarting from row 1');
    } else {
      props.setProperty('RETURN_STATUS_LAST_ROW', endRow.toString());
      Logger.log('📦 Next batch will start at row: ' + endRow);
    }
    
  } catch (error) {
    Logger.log('ERROR: ' + error.toString());
  }
}

/**
 * Setup a time-based trigger to run batch updates every 10 minutes
 */
function setupReturnStatusTrigger() {
  // Delete existing triggers for this function
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function(trigger) {
    if (trigger.getHandlerFunction() === 'updateReturnStatusBatch') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  
  // Create new trigger - runs every 10 minutes
  ScriptApp.newTrigger('updateReturnStatusBatch')
    .timeBased()
    .everyMinutes(10)
    .create();
  
  Logger.log('✅ Trigger created: updateReturnStatusBatch will run every 10 minutes');
  return { success: true, message: 'Trigger created successfully' };
}

/**
 * Remove the automatic trigger
 */
function removeReturnStatusTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  let removed = 0;
  
  triggers.forEach(function(trigger) {
    if (trigger.getHandlerFunction() === 'updateReturnStatusBatch') {
      ScriptApp.deleteTrigger(trigger);
      removed++;
    }
  });
  
  Logger.log('Removed ' + removed + ' trigger(s)');
  return { success: true, message: 'Removed ' + removed + ' trigger(s)' };
}
