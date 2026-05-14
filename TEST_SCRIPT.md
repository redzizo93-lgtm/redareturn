# 🧪 Test Script - Return Status Feature

## ✅ Pre-Deployment Checklist

Before testing, verify:
- [ ] All files pushed to Google Apps Script (`clasp push` completed)
- [ ] Both Parcels and RECEIVED sheets exist
- [ ] Tracking numbers are in Column A of both sheets
- [ ] You have edit permissions on the spreadsheet

---

## 🧪 Test Plan

### **Test 1: Manual Function Execution**

**Objective**: Verify the function runs without errors

**Steps**:
1. Open Google Apps Script Editor
2. Select function: `updateReturnStatusColumn`
3. Click Run (▶️)
4. Check execution log (View > Logs)

**Expected Result**:
```
Found X tracking numbers in RECEIVED sheet
Update complete: Y RECEIVED, Z NOT RECEIVED
```

**Pass Criteria**: ✅ No errors, log shows counts

---

### **Test 2: Column I Verification**

**Objective**: Verify Column I is populated correctly

**Steps**:
1. Open Parcels sheet in Google Sheets
2. Check Column I header = "Return Status"
3. Check first 5 rows have values
4. Verify values are either "RECEIVED" or "NOT RECEIVED"

**Expected Result**:
```
Column I Header: Return Status
Row 2: RECEIVED or NOT RECEIVED
Row 3: RECEIVED or NOT RECEIVED
...
```

**Pass Criteria**: ✅ All rows have valid values

---

### **Test 3: Data Accuracy**

**Objective**: Verify the logic is correct

**Steps**:
1. Pick a tracking number from RECEIVED sheet (e.g., SD000307079MA)
2. Find same tracking in Parcels sheet
3. Check Column I value = "RECEIVED"
4. Pick a tracking NOT in RECEIVED sheet
5. Check Column I value = "NOT RECEIVED"

**Expected Result**:
- Tracking in RECEIVED → Column I = "RECEIVED" ✓
- Tracking NOT in RECEIVED → Column I = "NOT RECEIVED" ✓

**Pass Criteria**: ✅ Logic matches expectations

---

### **Test 4: Web Interface Button**

**Objective**: Verify Settings button works

**Steps**:
1. Open ReturnFlow web app
2. Navigate to Settings (Paramètres)
3. Find "Mettre à jour le statut de retour" section
4. Click "Mettre à jour Return Status" button
5. Wait for loading overlay
6. Check for success message

**Expected Result**:
```
Loading overlay appears
Success message: "Updated X rows: Y RECEIVED, Z NOT RECEIVED"
Message disappears after 4 seconds
```

**Pass Criteria**: ✅ Button works, message shows, no errors

---

### **Test 5: Table Display**

**Objective**: Verify Return Status shows in table

**Steps**:
1. In web app, go to "Tous les colis" (All Parcels)
2. Check desktop table has "Return Status" column
3. Verify badges show (green for RECEIVED, gray for NOT RECEIVED)
4. Switch to mobile view (resize browser)
5. Check mobile cards show Return Status

**Expected Result**:
- Desktop: New column with badges
- Mobile: Badge below parcel details

**Pass Criteria**: ✅ Return Status visible in both views

---

### **Test 6: Data Refresh**

**Objective**: Verify data updates after function runs

**Steps**:
1. Note current Return Status for a parcel
2. Manually add its tracking to RECEIVED sheet
3. Click "Mettre à jour Return Status" in Settings
4. Click "Actualiser" (Refresh)
5. Check if Return Status changed to "RECEIVED"

**Expected Result**:
- Before: NOT RECEIVED
- After: RECEIVED

**Pass Criteria**: ✅ Status updates correctly

---

### **Test 7: Batch Processing (Optional)**

**Objective**: Test batch function for large datasets

**Steps**:
1. Open Apps Script Editor
2. Select function: `updateReturnStatusBatch`
3. Click Run
4. Check execution log
5. Verify progress is saved

**Expected Result**:
```
Processing rows 1 to 100
Next batch will start at row: 100
```

**Pass Criteria**: ✅ Processes in chunks, saves progress

---

### **Test 8: Automatic Trigger (Optional)**

**Objective**: Test automatic updates

**Steps**:
1. Run function: `setupReturnStatusTrigger`
2. Go to Edit > Current project's triggers
3. Verify trigger exists for `updateReturnStatusBatch`
4. Wait 10 minutes
5. Check if Column I was updated
6. Run `removeReturnStatusTrigger` to clean up

**Expected Result**:
- Trigger appears in list
- Function runs every 10 minutes
- Column I updates automatically

**Pass Criteria**: ✅ Trigger works, auto-updates occur

---

## 🐛 Troubleshooting Tests

### **Test 9: Error Handling**

**Objective**: Verify graceful error handling

**Test Cases**:

**A. Missing RECEIVED Sheet**
```
1. Temporarily rename RECEIVED sheet
2. Run updateReturnStatusColumn()
3. Expected: Error message "RECEIVED sheet not found"
4. Restore sheet name
```

**B. Empty Tracking Number**
```
1. Add row with empty Column A in Parcels
2. Run updateReturnStatusColumn()
3. Expected: Row skipped, no error
```

**C. Invalid Tracking Format**
```
1. Add row with special characters in Column A
2. Run updateReturnStatusColumn()
3. Expected: Processed normally, marked as NOT RECEIVED
```

**Pass Criteria**: ✅ All errors handled gracefully

---

## 📊 Performance Tests

### **Test 10: Speed Test**

**Objective**: Measure execution time

**Steps**:
1. Note current row count in Parcels sheet
2. Start timer
3. Run `updateReturnStatusColumn()`
4. Stop timer when complete
5. Calculate rows per second

**Expected Performance**:
- < 1,000 rows: < 5 seconds
- 1,000 - 5,000 rows: < 30 seconds
- > 5,000 rows: Use batch mode

**Pass Criteria**: ✅ Completes within expected time

---

## 🎯 Integration Tests

### **Test 11: End-to-End Workflow**

**Objective**: Test complete user workflow

**Steps**:
1. Scan a parcel (adds to RECEIVED sheet)
2. Go to Settings
3. Click "Mettre à jour Return Status"
4. Go to "Tous les colis"
5. Search for scanned tracking number
6. Verify Return Status = "RECEIVED"
7. Export to CSV
8. Verify Return Status column in CSV

**Expected Result**:
- Scan → RECEIVED sheet updated
- Update → Column I updated
- Display → Badge shows RECEIVED
- Export → CSV includes Return Status

**Pass Criteria**: ✅ Complete workflow works seamlessly

---

## 📝 Test Results Template

```
┌─────────────────────────────────────────────────────────┐
│              TEST RESULTS SUMMARY                        │
├─────────────────────────────────────────────────────────┤
│ Test 1: Manual Function Execution      [ ] PASS [ ] FAIL│
│ Test 2: Column I Verification          [ ] PASS [ ] FAIL│
│ Test 3: Data Accuracy                  [ ] PASS [ ] FAIL│
│ Test 4: Web Interface Button           [ ] PASS [ ] FAIL│
│ Test 5: Table Display                  [ ] PASS [ ] FAIL│
│ Test 6: Data Refresh                   [ ] PASS [ ] FAIL│
│ Test 7: Batch Processing               [ ] PASS [ ] FAIL│
│ Test 8: Automatic Trigger              [ ] PASS [ ] FAIL│
│ Test 9: Error Handling                 [ ] PASS [ ] FAIL│
│ Test 10: Speed Test                    [ ] PASS [ ] FAIL│
│ Test 11: End-to-End Workflow           [ ] PASS [ ] FAIL│
├─────────────────────────────────────────────────────────┤
│ Total Tests: 11                                          │
│ Passed: ___                                              │
│ Failed: ___                                              │
│ Success Rate: ___%                                       │
└─────────────────────────────────────────────────────────┘

Notes:
_________________________________________________________
_________________________________________________________
_________________________________________________________

Tested By: _______________
Date: _______________
Version: 1.0.0
```

---

## 🚀 Quick Test (5 Minutes)

If you're short on time, run this quick test:

```
1. ✅ Run updateReturnStatusColumn() in Apps Script
2. ✅ Check Column I in Parcels sheet has values
3. ✅ Open web app, go to Settings
4. ✅ Click "Mettre à jour Return Status"
5. ✅ Check table shows Return Status column
```

**If all 5 pass → Feature is working! 🎉**

---

## 📞 Support Checklist

If tests fail, check:
- [ ] Apps Script execution log for errors
- [ ] Sheet names are exactly: "Parcels" and "RECEIVED"
- [ ] Column A contains tracking numbers
- [ ] You have edit permissions
- [ ] Browser console for JavaScript errors (F12)
- [ ] Latest code deployed (`clasp push`)

---

## ✅ Sign-Off

```
Feature: Return Status Column (Column I)
Status: [ ] Ready for Production [ ] Needs Fixes
Tested By: _____________________
Date: _____________________
Signature: _____________________

Comments:
_________________________________________________________
_________________________________________________________
```

---

**Remember**: Test in a safe environment first! Consider duplicating your spreadsheet for testing.
