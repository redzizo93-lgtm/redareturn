// ==================== GOOGLE APPS SCRIPT BACKEND ====================
// Deploy as Web App (Execute as: Me, Access: Anyone)

const SHEET_ID = '132Iqw-yksQ9aWslUafPeUZcmUGcT1gvQd77VtGckFMU';
const SHEET_NAME = 'Parcels';
const HISTORY_SHEET = 'History';
const BLACKLIST_SHEET = 'Blacklist';
const RECEIVED_SHEET = 'RECEIVED';
const NOT_SCANNED_SHEET = 'Non scannés';

// Cache duration in seconds (5 minutes)
const CACHE_DURATION = 300;

// ==================== CONNECTION TEST ====================
function testConnection() {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    return { ok: true, name: ss.getName(), sheets: ss.getSheets().map(s => s.getName()) };
  } catch(e) {
    return { ok: false, error: e.toString() };
  }
}

// ==================== SHEET SETUP ====================
function setupSheets() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.getRange(1, 1, 1, 9).setValues([[
      'Tracking Number', 'Customer Name', 'Phone Number', 'Product Name', 
      'Status', 'Date', 'Notes', 'Timestamp', 'Return Status'
    ]]);
  } else {
    // Add Return Status header if it doesn't exist
    const header = sheet.getRange(1, 9).getValue();
    if (!header || header !== 'Return Status') {
      sheet.getRange(1, 9).setValue('Return Status');
    }
  }
  
  let historySheet = ss.getSheetByName(HISTORY_SHEET);
  if (!historySheet) {
    historySheet = ss.insertSheet(HISTORY_SHEET);
    historySheet.getRange(1, 1, 1, 5).setValues([[
      'Tracking Number', 'Old Status', 'New Status', 'Action', 'Timestamp'
    ]]);
  }
  
  let blacklistSheet = ss.getSheetByName(BLACKLIST_SHEET);
  if (!blacklistSheet) {
    blacklistSheet = ss.insertSheet(BLACKLIST_SHEET);
    blacklistSheet.getRange(1, 1, 1, 5).setValues([[
      'Phone Number', 'Customer Name', 'Date Added', 'Reason', 'Status'
    ]]);
  }
  
  let receivedSheet = ss.getSheetByName(RECEIVED_SHEET);
  if (!receivedSheet) {
    receivedSheet = ss.insertSheet(RECEIVED_SHEET);
    receivedSheet.getRange(1, 1, 1, 8).setValues([[
      'Tracking Number', 'Customer Name', 'Phone Number', 'Product Name', 
      'Status', 'Date', 'Notes', 'Timestamp'
    ]]);
  }
  
  let notScannedSheet = ss.getSheetByName(NOT_SCANNED_SHEET);
  if (!notScannedSheet) {
    notScannedSheet = ss.insertSheet(NOT_SCANNED_SHEET);
    notScannedSheet.getRange(1, 1, 1, 8).setValues([[
      'Tracking Number', 'Customer Name', 'Phone Number', 'Product Name', 
      'Status', 'Date', 'Notes', 'Timestamp'
    ]]);
  }
  
  return 'Sheets setup complete';
}

// ==================== GET RECEIVED PARCELS ====================
function getReceivedParcels() {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(RECEIVED_SHEET);
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return [];
    
    const parcels = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const tracking = row[0] ? row[0].toString().trim() : '';
      if (!tracking) continue;
      
      const customer = row[1] ? row[1].toString() : '';
      const phone = row[2] ? row[2].toString() : '';
      const product = row[3] ? row[3].toString() : '';
      const status = row[4] ? row[4].toString() : 'RECEIVED';
      
      let dateStr = '';
      if (row[5] instanceof Date) {
        dateStr = Utilities.formatDate(row[5], Session.getScriptTimeZone(), 'yyyy-MM-dd');
      } else {
        dateStr = row[5] ? row[5].toString() : new Date().toISOString().split('T')[0];
      }
      
      const notes = row[6] ? row[6].toString() : '';
      
      let tsStr = '';
      if (row[7] instanceof Date) {
        tsStr = row[7].toISOString();
      } else {
        tsStr = row[7] ? row[7].toString() : '';
      }
      
      parcels.push({
        tracking: tracking,
        customer: customer,
        phone: phone,
        product: product,
        status: status,
        date: dateStr,
        notes: notes,
        timestamp: tsStr
      });
    }
    return parcels;
  } catch (error) {
    console.error('Error getting received parcels:', error);
    return [];
  }
}

// ==================== GET ALL PARCELS ====================
function getParcels() {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return [];
    
    const parcels = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const tracking = row[0] ? row[0].toString().trim() : '';
      if (!tracking) continue;
      
      const customer = row[1] ? row[1].toString() : '';
      const phone = row[2] ? row[2].toString() : '';
      const product = row[3] ? row[3].toString() : '';
      const status = row[4] ? row[4].toString() : 'CREATED';
      
      let dateStr = '';
      if (row[5] instanceof Date) {
        dateStr = Utilities.formatDate(row[5], Session.getScriptTimeZone(), 'yyyy-MM-dd');
      } else {
        dateStr = row[5] ? row[5].toString() : new Date().toISOString().split('T')[0];
      }
      
      const notes = row[6] ? row[6].toString() : '';
      
      let tsStr = '';
      if (row[7] instanceof Date) {
        tsStr = row[7].toISOString();
      } else {
        tsStr = row[7] ? row[7].toString() : '';
      }
      
      const returnStatus = row[8] ? row[8].toString() : '';
      
      parcels.push({
        tracking: tracking,
        customer: customer,
        phone: phone,
        product: product,
        status: status,
        date: dateStr,
        notes: notes,
        timestamp: tsStr,
        returnStatus: returnStatus
      });
    }
    return parcels;
  } catch (error) {
    console.error('Error getting parcels:', error);
    return [];
  }
}

// ==================== ADD OR UPDATE PARCEL ====================
function updateParcel(parcelData) {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME);
    const data = sheet.getDataRange().getValues();
    
    let foundRow = -1;
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === parcelData.tracking) {
        foundRow = i + 1;
        break;
      }
    }
    
    // If status is RECEIVED, update status in Parcels and add to RECEIVED sheet
    if (parcelData.status === 'RECEIVED') {
      // FIRST: Add to RECEIVED sheet
      addToReceivedDirect(parcelData.tracking, parcelData.customer, parcelData.phone, parcelData.product, parcelData.notes);
      
      // THEN: Update status to RECEIVED in Parcels sheet (don't delete)
      if (foundRow > 0) {
        sheet.getRange(foundRow, 5).setValue('RECEIVED');
      }
      
      // Log to history
      addToHistory(parcelData.tracking, parcelData.oldStatus || '', 'RECEIVED', parcelData.action || 'Scanned as RECEIVED');
      
      // Clear cache
      clearCache();
      
      return { success: true, message: 'Parcel marked as RECEIVED' };
    }
    
    const now = new Date().toISOString();
    const rowData = [
      parcelData.tracking,
      parcelData.customer,
      parcelData.phone,
      parcelData.product,
      parcelData.status,
      parcelData.date || new Date().toISOString().split('T')[0],
      parcelData.notes || '',
      now
    ];
    
    if (foundRow > 0) {
      sheet.getRange(foundRow, 1, 1, 8).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }
    
    addToHistory(parcelData.tracking, parcelData.oldStatus || '', parcelData.status, parcelData.action || 'Manual update');
    
    // Clear cache
    clearCache();
    
    return { success: true, message: 'Parcel updated successfully' };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

// ==================== ADD TO HISTORY ====================
function addToHistory(tracking, oldStatus, newStatus, action) {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const historySheet = ss.getSheetByName(HISTORY_SHEET);
    if (!historySheet) return;
    
    historySheet.appendRow([
      tracking,
      oldStatus,
      newStatus,
      action,
      new Date().toISOString()
    ]);
  } catch (error) {
    console.error('Error adding to history:', error);
  }
}

// ==================== SYNC RECEIVED TO PARCELS ====================
// This function updates status to RECEIVED but DOES NOT DELETE rows
function syncReceivedToParcels() {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const receivedSheet = ss.getSheetByName(RECEIVED_SHEET);
    const parcelsSheet = ss.getSheetByName(SHEET_NAME);
    
    if (!receivedSheet || !parcelsSheet) {
      Logger.log('ERROR: Sheets not found');
      return { success: false, message: 'Sheets not found' };
    }
    
    const receivedData = receivedSheet.getDataRange().getValues();
    const parcelsData = parcelsSheet.getDataRange().getValues();
    
    let updated = 0;
    let skipped = 0;
    
    // Loop through RECEIVED sheet (skip header row 1)
    for (let i = 1; i < receivedData.length; i++) {
      const receivedTracking = receivedData[i][0] ? receivedData[i][0].toString().trim() : '';
      if (!receivedTracking) continue;
      
      // Find matching tracking in Parcels sheet
      let found = false;
      for (let j = 1; j < parcelsData.length; j++) {
        const parcelsTracking = parcelsData[j][0] ? parcelsData[j][0].toString().trim() : '';
        const currentStatus = parcelsData[j][4] ? parcelsData[j][4].toString() : '';
        
        if (parcelsTracking === receivedTracking) {
          found = true;
          
          // Only update if status is NOT already RECEIVED
          if (currentStatus !== 'RECEIVED') {
            // UPDATE ONLY - DO NOT DELETE
            parcelsSheet.getRange(j + 1, 5).setValue('RECEIVED');
            Logger.log('Updated row ' + (j + 1) + ' tracking ' + receivedTracking + ' to RECEIVED');
            updated++;
          } else {
            skipped++;
            Logger.log('Skipped row ' + (j + 1) + ' - already RECEIVED');
          }
          break;
        }
      }
      
      if (!found) {
        Logger.log('Tracking ' + receivedTracking + ' not found in Parcels sheet');
      }
    }
    
    Logger.log('syncReceivedToParcels completed: ' + updated + ' updated, ' + skipped + ' skipped');
    return { success: true, message: `Synced ${updated} parcels to RECEIVED status (${skipped} already received)` };
  } catch (error) {
    Logger.log('ERROR in syncReceivedToParcels: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

// ==================== SYNC RECEIVED TO PARCELS ====================
function addToReceivedDirect(tracking, customer = '', phone = '', product = '', notes = '') {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const receivedSheet = ss.getSheetByName(RECEIVED_SHEET);
    if (!receivedSheet) return { success: false, message: 'Feuille RECEIVED introuvable' };

    // Check if already exists in RECEIVED sheet
    const data = receivedSheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] && data[i][0].toString().trim() === tracking.trim()) {
        // Already exists, don't add duplicate
        return { success: true, message: 'Déjà présent dans RECEIVED', alreadyExists: true };
      }
    }

    // Not found, add it with all available data
    const now = new Date();
    receivedSheet.appendRow([
      tracking,
      customer || '',
      phone || '',
      product || '',
      'RECEIVED',
      Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd'),
      notes || 'Scanné',
      now.toISOString()
    ]);

    // Log to history
    addToHistory(tracking, '', 'RECEIVED', 'Ajouté dans RECEIVED');
    
    return { success: true, message: 'Ajouté dans RECEIVED', alreadyExists: false };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}


function getHistory() {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(HISTORY_SHEET);
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return [];
    
    const history = [];
    for (let i = data.length - 1; i >= 1; i--) {
      const row = data[i];
      if (!row[0] || row[0].toString().trim() === '') continue;
      
      let tsStr = '';
      if (row[4] instanceof Date) {
        tsStr = row[4].toISOString();
      } else {
        tsStr = row[4] ? row[4].toString() : '';
      }
      
      history.push({
        tracking: row[0] ? row[0].toString() : '',
        oldStatus: row[1] ? row[1].toString() : '',
        newStatus: row[2] ? row[2].toString() : '',
        action: row[3] ? row[3].toString() : '',
        timestamp: tsStr
      });
    }
    return history;
  } catch (error) {
    console.error('Error getting history:', error);
    return [];
  }
}

// ==================== BLACKLIST FUNCTIONS ====================
function getBlacklist() {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(BLACKLIST_SHEET);
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return [];
    
    const blacklist = [];
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row[0] || row[0].toString().trim() === '') continue;
      
      blacklist.push({
        phone: row[0],
        customerName: row[1] || '',
        dateAdded: row[2] || '',
        reason: row[3] || '',
        status: row[4] || 'ACTIVE'
      });
    }
    return blacklist;
  } catch (error) {
    console.error('Error getting blacklist:', error);
    return [];
  }
}

function addToBlacklist(phone, customerName, reason = '') {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(BLACKLIST_SHEET);
    if (!sheet) return { success: false, message: 'Blacklist sheet not found' };
    
    const blacklist = getBlacklist();
    if (blacklist.some(b => b.phone === phone)) {
      return { success: false, message: 'Phone number already in blacklist' };
    }
    
    sheet.appendRow([
      phone,
      customerName || 'Unknown',
      new Date().toISOString().split('T')[0],
      reason || 'Manual addition',
      'ACTIVE'
    ]);
    
    return { success: true, message: 'Added to blacklist' };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function removeFromBlacklist(phone) {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(BLACKLIST_SHEET);
    if (!sheet) return { success: false, message: 'Blacklist sheet not found' };
    
    const data = sheet.getDataRange().getValues();
    
    for (let i = data.length - 1; i >= 1; i--) {
      if (data[i][0] === phone) {
        sheet.deleteRow(i + 1);
        return { success: true, message: 'Removed from blacklist' };
      }
    }
    return { success: false, message: 'Not found in blacklist' };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

// ==================== BULK IMPORT FROM API ====================
function importFromAPI(apiName) {
  try {
    const mockAPIData = {
      'Ameex': [{ tracking: 'AMX' + Date.now(), customer: 'API Ameex Client', phone: '+212600000001', product: 'Electronics', status: 'CREATED', notes: 'Imported from Ameex API' }],
      'Speedaf': [{ tracking: 'SPD' + Date.now(), customer: 'Speedaf Client', phone: '+212600000002', product: 'Clothing', status: 'CREATED', notes: 'Imported from Speedaf API' }],
      'Caledex': [{ tracking: 'CAL' + Date.now(), customer: 'Caledex Client', phone: '+212600000003', product: 'Books', status: 'CREATED', notes: 'Imported from Caledex API' }]
    };
    
    const parcels = mockAPIData[apiName] || [];
    let imported = 0;
    
    parcels.forEach(parcel => {
      const result = updateParcel(parcel);
      if (result.success) imported++;
    });
    
    return { success: true, imported: imported, message: `Imported ${imported} parcels from ${apiName}` };
  } catch (error) {
    return { success: false, imported: 0, message: error.toString() };
  }
}

// ==================== GET STATISTICS ====================
function getStatistics() {
  try {
    const parcels = getParcels();
    const total = parcels.length;
    const received = parcels.filter(p => p.status === 'RECEIVED').length;
    const wh = parcels.filter(p => p.status === 'WH').length;
    // Count parcels where Return Status is NOT RECEIVED
    const notScanned = parcels.filter(p => p.returnStatus === 'NOT RECEIVED').length;
    const created = parcels.filter(p => p.status === 'CREATED').length;
    const returned = parcels.filter(p => p.status === 'RETURNED').length;
    
    return { total, received, wh, notScanned, created, returned };
  } catch (error) {
    return { total: 0, received: 0, wh: 0, notScanned: 0, created: 0, returned: 0 };
  }
}

// ==================== TEST FUNCTION - Check if code is updated ====================
function testSyncReceivedVersion() {
  return { version: 'v2.0', hasDeleteRow: false, message: 'This is the CORRECT version - NO deleteRow' };
}
// ==================== GET ALL DATA (OPTIMIZED WITH CACHING) ====================
function getAllData() {
  try {
    // Try to get from cache first
    const cache = CacheService.getScriptCache();
    const cached = cache.get('allData');
    
    if (cached) {
      Logger.log('Returning cached data');
      return JSON.parse(cached);
    }
    
    Logger.log('Cache miss - fetching from sheets');
    
    const ss = SpreadsheetApp.openById(SHEET_ID);
    
    // Read all sheets in parallel using getSheetByName (faster than multiple calls)
    const parcelsSheet = ss.getSheetByName(SHEET_NAME);
    const receivedSheet = ss.getSheetByName(RECEIVED_SHEET);
    const notScannedSheet = ss.getSheetByName(NOT_SCANNED_SHEET);
    const historySheet = ss.getSheetByName(HISTORY_SHEET);
    const blacklistSheet = ss.getSheetByName(BLACKLIST_SHEET);
    
    // Get all data at once (single read per sheet)
    const parcelsData = parcelsSheet ? parcelsSheet.getDataRange().getValues() : [];
    const receivedData = receivedSheet ? receivedSheet.getDataRange().getValues() : [];
    const notScannedData = notScannedSheet ? notScannedSheet.getDataRange().getValues() : [];
    const historyData = historySheet ? historySheet.getDataRange().getValues() : [];
    const blacklistData = blacklistSheet ? blacklistSheet.getDataRange().getValues() : [];
    
    // Process parcels
    const parcels = [];
    for (let i = 1; i < parcelsData.length; i++) {
      const row = parcelsData[i];
      const tracking = row[0] ? row[0].toString().trim() : '';
      if (!tracking) continue;
      
      parcels.push({
        tracking: tracking,
        customer: row[1] ? row[1].toString() : '',
        phone: row[2] ? row[2].toString() : '',
        product: row[3] ? row[3].toString() : '',
        status: row[4] ? row[4].toString() : 'CREATED',
        date: row[5] instanceof Date ? Utilities.formatDate(row[5], Session.getScriptTimeZone(), 'yyyy-MM-dd') : (row[5] ? row[5].toString() : new Date().toISOString().split('T')[0]),
        notes: row[6] ? row[6].toString() : '',
        timestamp: row[7] instanceof Date ? row[7].toISOString() : (row[7] ? row[7].toString() : ''),
        returnStatus: row[8] ? row[8].toString() : ''
      });
    }
    
    // Process received parcels
    const receivedParcels = [];
    for (let i = 1; i < receivedData.length; i++) {
      const row = receivedData[i];
      const tracking = row[0] ? row[0].toString().trim() : '';
      if (!tracking) continue;
      
      receivedParcels.push({
        tracking: tracking,
        customer: row[1] ? row[1].toString() : '',
        phone: row[2] ? row[2].toString() : '',
        product: row[3] ? row[3].toString() : '',
        status: row[4] ? row[4].toString() : 'RECEIVED',
        date: row[5] instanceof Date ? Utilities.formatDate(row[5], Session.getScriptTimeZone(), 'yyyy-MM-dd') : (row[5] ? row[5].toString() : new Date().toISOString().split('T')[0]),
        notes: row[6] ? row[6].toString() : '',
        timestamp: row[7] instanceof Date ? row[7].toISOString() : (row[7] ? row[7].toString() : '')
      });
    }
    
    // Process not scanned parcels
    const notScannesParcels = [];
    for (let i = 1; i < notScannedData.length; i++) {
      const row = notScannedData[i];
      const tracking = row[0] ? row[0].toString().trim() : '';
      if (!tracking) continue;
      
      notScannesParcels.push({
        tracking: tracking,
        customer: row[1] ? row[1].toString() : '',
        phone: row[2] ? row[2].toString() : '',
        product: row[3] ? row[3].toString() : '',
        status: row[4] ? row[4].toString() : '',
        date: row[5] instanceof Date ? Utilities.formatDate(row[5], Session.getScriptTimeZone(), 'yyyy-MM-dd') : (row[5] ? row[5].toString() : new Date().toISOString().split('T')[0]),
        notes: row[6] ? row[6].toString() : '',
        timestamp: row[7] instanceof Date ? row[7].toISOString() : (row[7] ? row[7].toString() : ''),
        returnStatus: 'NOT RECEIVED'
      });
    }
    
    // Process history (only last 100 entries for speed)
    const history = [];
    const historyStart = Math.max(1, historyData.length - 100);
    for (let i = historyData.length - 1; i >= historyStart; i--) {
      const row = historyData[i];
      if (!row[0] || row[0].toString().trim() === '') continue;
      
      history.push({
        tracking: row[0] ? row[0].toString() : '',
        oldStatus: row[1] ? row[1].toString() : '',
        newStatus: row[2] ? row[2].toString() : '',
        action: row[3] ? row[3].toString() : '',
        timestamp: row[4] instanceof Date ? row[4].toISOString() : (row[4] ? row[4].toString() : '')
      });
    }
    
    // Process blacklist
    const blacklist = [];
    for (let i = 1; i < blacklistData.length; i++) {
      const row = blacklistData[i];
      if (!row[0] || row[0].toString().trim() === '') continue;
      
      blacklist.push({
        phone: row[0],
        customerName: row[1] || '',
        dateAdded: row[2] || '',
        reason: row[3] || '',
        status: row[4] || 'ACTIVE'
      });
    }
    
    const result = {
      parcels: parcels,
      receivedParcels: receivedParcels,
      notScannesParcels: notScannesParcels,
      history: history,
      blacklist: blacklist
    };
    
    // Cache the result for 5 minutes
    try {
      cache.put('allData', JSON.stringify(result), CACHE_DURATION);
      Logger.log('Data cached for ' + CACHE_DURATION + ' seconds');
    } catch (e) {
      Logger.log('Cache storage failed (data too large): ' + e.toString());
    }
    
    return result;
    
  } catch (error) {
    Logger.log('ERROR in getAllData: ' + error.toString());
    return {
      parcels: [],
      receivedParcels: [],
      notScannesParcels: [],
      history: [],
      blacklist: []
    };
  }
}

// ==================== CLEAR CACHE ====================
function clearCache() {
  const cache = CacheService.getScriptCache();
  cache.remove('allData');
  Logger.log('Cache cleared');
  return { success: true, message: 'Cache cleared successfully' };
}

// ==================== UPDATE RETURN STATUS COLUMN ====================
function updateReturnStatusColumn() {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const parcelsSheet = ss.getSheetByName(SHEET_NAME);
    const receivedSheet = ss.getSheetByName(RECEIVED_SHEET);
    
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

// ==================== SYNC NON SCANNÉS SHEET ====================
function syncNonScannesSheet() {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const parcelsSheet = ss.getSheetByName(SHEET_NAME);
    const receivedSheet = ss.getSheetByName(RECEIVED_SHEET);
    const notScannedSheet = ss.getSheetByName(NOT_SCANNED_SHEET);
    
    if (!parcelsSheet || !receivedSheet || !notScannedSheet) {
      Logger.log('ERROR: Sheets not found');
      return { success: false, message: 'Required sheets not found' };
    }
    
    // Get all data
    const parcelsData = parcelsSheet.getDataRange().getValues();
    const receivedData = receivedSheet.getDataRange().getValues();
    
    // Create a Set of all tracking numbers in RECEIVED sheet
    const receivedTrackings = new Set();
    for (let i = 1; i < receivedData.length; i++) {
      const tracking = receivedData[i][0] ? receivedData[i][0].toString().trim() : '';
      if (tracking) {
        receivedTrackings.add(tracking);
      }
    }
    
    Logger.log('Found ' + receivedTrackings.size + ' tracking numbers in RECEIVED sheet');
    
    // Clear Non scannés sheet (keep header)
    if (notScannedSheet.getLastRow() > 1) {
      notScannedSheet.getRange(2, 1, notScannedSheet.getLastRow() - 1, 8).clearContent();
    }
    
    // Collect parcels that are NOT in RECEIVED sheet
    const notScannedParcels = [];
    for (let i = 1; i < parcelsData.length; i++) {
      const tracking = parcelsData[i][0] ? parcelsData[i][0].toString().trim() : '';
      
      if (!tracking) continue;
      
      // If tracking is NOT in RECEIVED sheet, add to Non scannés
      if (!receivedTrackings.has(tracking)) {
        notScannedParcels.push([
          parcelsData[i][0], // Tracking
          parcelsData[i][1], // Customer
          parcelsData[i][2], // Phone
          parcelsData[i][3], // Product
          parcelsData[i][4], // Status
          parcelsData[i][5], // Date
          parcelsData[i][6], // Notes
          parcelsData[i][7]  // Timestamp
        ]);
      }
    }
    
    // Write to Non scannés sheet
    if (notScannedParcels.length > 0) {
      notScannedSheet.getRange(2, 1, notScannedParcels.length, 8).setValues(notScannedParcels);
    }
    
    Logger.log('Synced ' + notScannedParcels.length + ' parcels to Non scannés sheet');
    
    // Clear cache after sync
    clearCache();
    
    return { 
      success: true, 
      message: `Synced ${notScannedParcels.length} parcels to Non scannés sheet`,
      count: notScannedParcels.length
    };
    
  } catch (error) {
    Logger.log('ERROR: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

// ==================== GET NON SCANNÉS PARCELS ====================
function getNonScannesParcels() {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(NOT_SCANNED_SHEET);
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return [];
    
    const parcels = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const tracking = row[0] ? row[0].toString().trim() : '';
      if (!tracking) continue;
      
      const customer = row[1] ? row[1].toString() : '';
      const phone = row[2] ? row[2].toString() : '';
      const product = row[3] ? row[3].toString() : '';
      const status = row[4] ? row[4].toString() : '';
      
      let dateStr = '';
      if (row[5] instanceof Date) {
        dateStr = Utilities.formatDate(row[5], Session.getScriptTimeZone(), 'yyyy-MM-dd');
      } else {
        dateStr = row[5] ? row[5].toString() : new Date().toISOString().split('T')[0];
      }
      
      const notes = row[6] ? row[6].toString() : '';
      
      let tsStr = '';
      if (row[7] instanceof Date) {
        tsStr = row[7].toISOString();
      } else {
        tsStr = row[7] ? row[7].toString() : '';
      }
      
      parcels.push({
        tracking: tracking,
        customer: customer,
        phone: phone,
        product: product,
        status: status,
        date: dateStr,
        notes: notes,
        timestamp: tsStr,
        returnStatus: 'NOT RECEIVED'
      });
    }
    return parcels;
  } catch (error) {
    console.error('Error getting non scannés parcels:', error);
    return [];
  }
}


function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Returns Management System')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
