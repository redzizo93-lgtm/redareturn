# Return Status Feature - User Guide

## 📋 Overview
A new **"Return Status"** column (Column I) has been added to the **Parcels** sheet. This column automatically checks if each tracking number exists in the **RECEIVED** sheet and displays the status.

---

## ✨ What's New

### 1. **New Column in Parcels Sheet**
- **Column I**: "Return Status"
- **Values**: 
  - `RECEIVED` - Tracking number found in RECEIVED sheet
  - `NOT RECEIVED` - Tracking number not found in RECEIVED sheet

### 2. **New Button in Settings**
- Navigate to **Settings** in the web interface
- Click **"Mettre à jour Return Status"** (Update Return Status)
- This will scan all tracking numbers and update Column I

### 3. **Display in Web Interface**
- The Return Status now appears in the parcel table
- Green badge for "RECEIVED"
- Gray badge for "NOT RECEIVED"

---

## 🚀 How to Use

### **Method 1: Manual Update via Web Interface**
1. Open your ReturnFlow web app
2. Go to **Settings** (Paramètres)
3. Find the section **"Mettre à jour le statut de retour"**
4. Click **"Mettre à jour Return Status"**
5. Wait for confirmation message
6. The column will be updated for all parcels

### **Method 2: Run from Apps Script Editor**
1. Open your Google Apps Script project
2. Select function: `updateReturnStatusColumn`
3. Click **Run** (▶️)
4. Check the Parcels sheet - Column I will be updated

### **Method 3: Batch Processing (For Large Datasets)**
If you have thousands of rows, use the batch function:
1. Open Apps Script Editor
2. Select function: `updateReturnStatusBatch`
3. Click **Run**
4. This processes 100 rows at a time to avoid timeouts

### **Method 4: Automatic Updates (Optional)**
Set up automatic updates every 10 minutes:
1. Open Apps Script Editor
2. Select function: `setupReturnStatusTrigger`
3. Click **Run**
4. Approve permissions if prompted
5. The Return Status will auto-update every 10 minutes

To stop automatic updates:
1. Select function: `removeReturnStatusTrigger`
2. Click **Run**

---

## 📊 How It Works

```
1. Function reads all tracking numbers from RECEIVED sheet
2. Creates a fast lookup Set for performance
3. Loops through each row in Parcels sheet
4. Checks if tracking number exists in RECEIVED
5. Updates Column I with "RECEIVED" or "NOT RECEIVED"
```

---

## 🔧 Technical Details

### **Files Modified:**
- ✅ `Code.js` - Added `updateReturnStatusColumn()` function
- ✅ `Code.js` - Updated `getParcels()` to include returnStatus field
- ✅ `Code.js` - Updated `setupSheets()` to add Return Status header
- ✅ `index.html` - Added button in Settings
- ✅ `index.html` - Display Return Status in table
- ✅ `updateReturnStatus.js` - New file with batch processing functions

### **New Functions:**
- `updateReturnStatusColumn()` - Full update of all rows
- `updateSingleReturnStatus(tracking)` - Update single tracking number
- `updateReturnStatusBatch()` - Batch processing (100 rows at a time)
- `setupReturnStatusTrigger()` - Create automatic trigger
- `removeReturnStatusTrigger()` - Remove automatic trigger

---

## 📈 Performance

- **Small datasets** (<1000 rows): Use `updateReturnStatusColumn()` - completes in seconds
- **Large datasets** (>1000 rows): Use `updateReturnStatusBatch()` - processes in chunks
- **Automatic mode**: Runs every 10 minutes, processes 100 rows per run

---

## 🎯 Use Cases

1. **Reconciliation**: Quickly see which parcels are physically received vs. system status
2. **Audit**: Verify that scanned parcels are properly recorded
3. **Reporting**: Export data with Return Status for analysis
4. **Quality Control**: Identify discrepancies between Status and Return Status

---

## ⚠️ Important Notes

- The Return Status column is **read-only** (automatically updated)
- Don't manually edit Column I - it will be overwritten
- Run the update after scanning new parcels
- The function is safe to run multiple times
- No data is deleted - only Column I is updated

---

## 🐛 Troubleshooting

**Problem**: Column I is empty
- **Solution**: Run `updateReturnStatusColumn()` from Settings

**Problem**: Function times out
- **Solution**: Use `updateReturnStatusBatch()` instead

**Problem**: Return Status not showing in web interface
- **Solution**: Click "Actualiser" (Refresh) button

**Problem**: Automatic trigger not working
- **Solution**: Check Apps Script triggers (Edit > Current project's triggers)

---

## 📞 Support

If you encounter any issues:
1. Check the Apps Script execution log (View > Logs)
2. Verify both Parcels and RECEIVED sheets exist
3. Ensure tracking numbers are in Column A of both sheets
4. Try running `setupSheets()` to reset headers

---

## 🎉 Success!

Your Return Status feature is now active! The system will automatically track which parcels have been physically received and update the status accordingly.
