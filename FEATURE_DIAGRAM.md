# 📊 Return Status Feature - Visual Diagram

## 🔄 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    RETURN STATUS WORKFLOW                        │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐
│  RECEIVED Sheet  │         │  Parcels Sheet   │
│                  │         │                  │
│  Column A        │         │  Column A        │
│  ─────────────   │         │  ─────────────   │
│  SD000307079MA   │         │  SD000307079MA   │
│  SD000307080MA   │         │  SD000307081MA   │
│  SD000307082MA   │         │  SD000307082MA   │
│  ...             │         │  SD000307083MA   │
└──────────────────┘         │  ...             │
         │                   └──────────────────┘
         │                            │
         │                            │
         └────────────┬───────────────┘
                      │
                      ▼
         ┌────────────────────────┐
         │ updateReturnStatus     │
         │ Column()               │
         │                        │
         │ 1. Read RECEIVED       │
         │ 2. Create Set          │
         │ 3. Loop Parcels        │
         │ 4. Check if exists     │
         │ 5. Update Column I     │
         └────────────────────────┘
                      │
                      ▼
         ┌────────────────────────┐
         │  Parcels Sheet         │
         │  Column I Updated      │
         │  ─────────────────     │
         │  RECEIVED       ✓      │
         │  NOT RECEIVED   ✗      │
         │  RECEIVED       ✓      │
         │  NOT RECEIVED   ✗      │
         └────────────────────────┘
                      │
                      ▼
         ┌────────────────────────┐
         │  Web Interface         │
         │  Displays Status       │
         │  ─────────────────     │
         │  🟢 RECEIVED           │
         │  ⚪ NOT RECEIVED       │
         └────────────────────────┘
```

---

## 📋 Sheet Structure

### **Before Update:**
```
Parcels Sheet
┌────────┬──────────┬───────┬─────────┬────────┬──────┬───────┬───────────┬──────────────┐
│   A    │    B     │   C   │    D    │   E    │  F   │   G   │     H     │      I       │
├────────┼──────────┼───────┼─────────┼────────┼──────┼───────┼───────────┼──────────────┤
│Tracking│ Customer │ Phone │ Product │ Status │ Date │ Notes │ Timestamp │Return Status │
├────────┼──────────┼───────┼─────────┼────────┼──────┼───────┼───────────┼──────────────┤
│SD...79 │ John Doe │ +212..│ Phone   │ WH     │ ...  │ ...   │ ...       │              │
│SD...80 │ Jane Doe │ +212..│ Laptop  │ CREATED│ ...  │ ...   │ ...       │              │
└────────┴──────────┴───────┴─────────┴────────┴──────┴───────┴───────────┴──────────────┘
```

### **After Update:**
```
Parcels Sheet
┌────────┬──────────┬───────┬─────────┬────────┬──────┬───────┬───────────┬──────────────┐
│   A    │    B     │   C   │    D    │   E    │  F   │   G   │     H     │      I       │
├────────┼──────────┼───────┼─────────┼────────┼──────┼───────┼───────────┼──────────────┤
│Tracking│ Customer │ Phone │ Product │ Status │ Date │ Notes │ Timestamp │Return Status │
├────────┼──────────┼───────┼─────────┼────────┼──────┼───────┼───────────┼──────────────┤
│SD...79 │ John Doe │ +212..│ Phone   │ WH     │ ...  │ ...   │ ...       │ RECEIVED ✓   │
│SD...80 │ Jane Doe │ +212..│ Laptop  │ CREATED│ ...  │ ...   │ ...       │NOT RECEIVED ✗│
└────────┴──────────┴───────┴─────────┴────────┴──────┴───────┴───────────┴──────────────┘
```

---

## 🎯 Logic Flow

```
START
  │
  ▼
Read all tracking numbers from RECEIVED sheet
  │
  ▼
Store in Set for fast lookup
  │
  ▼
Loop through each row in Parcels sheet
  │
  ├─► Get tracking number from Column A
  │
  ├─► Is tracking in RECEIVED Set?
  │   │
  │   ├─ YES ──► Write "RECEIVED" to Column I
  │   │
  │   └─ NO ───► Write "NOT RECEIVED" to Column I
  │
  ▼
Continue to next row
  │
  ▼
All rows processed?
  │
  ├─ NO ──► Loop back
  │
  └─ YES ─► END
```

---

## 🖥️ Web Interface Flow

```
User clicks "Mettre à jour Return Status"
         │
         ▼
Show loading overlay
         │
         ▼
Call Google Apps Script function
         │
         ▼
Function executes on server
         │
         ├─► Read RECEIVED sheet
         ├─► Read Parcels sheet
         ├─► Compare tracking numbers
         └─► Update Column I
         │
         ▼
Return result to web interface
         │
         ▼
Hide loading overlay
         │
         ▼
Show success/error message
         │
         ▼
Refresh data from sheets
         │
         ▼
Update table display
         │
         ▼
User sees updated Return Status
```

---

## 🔄 Automatic Update Flow (Optional)

```
┌─────────────────────────────────────────┐
│  Time-Based Trigger (Every 10 minutes)  │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  updateReturnStatusBatch()              │
│  - Processes 100 rows                   │
│  - Saves progress                       │
│  - Resumes from last position           │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  All rows processed?                    │
│  YES → Reset to row 1                   │
│  NO  → Continue from last position      │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  Wait 10 minutes                        │
└─────────────────────────────────────────┘
                  │
                  └──► Loop back to trigger
```

---

## 📊 Comparison Table

### **Status (Column E) vs Return Status (Column I)**

| Tracking | Status (E) | Return Status (I) | Meaning |
|----------|------------|-------------------|---------|
| SD...79  | WH         | RECEIVED          | In warehouse, physically received ✓ |
| SD...80  | CREATED    | NOT RECEIVED      | Created but not received yet ⏳ |
| SD...81  | RECEIVED   | RECEIVED          | Perfect match ✓✓ |
| SD...82  | RETURNED   | NOT RECEIVED      | Returned but not in RECEIVED sheet ⚠️ |

**Key Insight**: Discrepancies between Column E and Column I indicate items that need attention!

---

## 🎨 UI Components

### **Settings Page:**
```
┌────────────────────────────────────────────────┐
│  Mettre à jour le statut de retour             │
│  ────────────────────────────────────────────  │
│  Vérifier tous les numéros de suivi dans la    │
│  feuille REÇUS et mettre à jour la colonne     │
│  "Return Status"                               │
│                                                 │
│  ┌──────────────────────────────────────────┐ │
│  │  ✓ Mettre à jour Return Status           │ │
│  └──────────────────────────────────────────┘ │
│                                                 │
│  ✓ Updated 150 rows: 120 RECEIVED,            │
│    30 NOT RECEIVED                             │
└────────────────────────────────────────────────┘
```

### **Table View (Desktop):**
```
┌──────────────┬─────────┬──────────┬─────────┬────────┬──────┬──────────┬───────────────┬────────┐
│ N° de suivi  │ Client  │ Téléphone│ Produit │ Statut │ Date │ Remarques│ Return Status │ Action │
├──────────────┼─────────┼──────────┼─────────┼────────┼──────┼──────────┼───────────────┼────────┤
│ SD000307079MA│ John    │ +212...  │ Phone   │ WH     │ ...  │ ...      │ 🟢 RECEIVED   │ [...]  │
│ SD000307080MA│ Jane    │ +212...  │ Laptop  │ CREATED│ ...  │ ...      │ ⚪ NOT RECEIVED│ [...]  │
└──────────────┴─────────┴──────────┴─────────┴────────┴──────┴──────────┴───────────────┴────────┘
```

### **Card View (Mobile):**
```
┌─────────────────────────────────────┐
│ SD000307079MA          [WH]         │
│ John Doe                            │
│ +212600000001 · Phone               │
│ 2026-05-14 · Scanned                │
│ 🟢 RECEIVED                         │
│ [Change Status ▼]                   │
└─────────────────────────────────────┘
```

---

## 🔍 Use Case Scenarios

### **Scenario 1: Daily Reconciliation**
```
Morning:
1. Scan received parcels → Updates RECEIVED sheet
2. Click "Update Return Status" → Updates Column I
3. Filter by "NOT RECEIVED" → See what's missing
4. Investigate discrepancies
```

### **Scenario 2: Audit Trail**
```
End of Day:
1. Export Parcels sheet to CSV
2. Compare Status (E) vs Return Status (I)
3. Identify mismatches
4. Generate report
```

### **Scenario 3: Automated Monitoring**
```
Setup Once:
1. Run setupReturnStatusTrigger()
2. System auto-updates every 10 minutes
3. Always have current data
4. No manual intervention needed
```

---

## 📈 Performance Metrics

```
Dataset Size: 1,000 rows
─────────────────────────
RECEIVED Sheet: 300 tracking numbers
Parcels Sheet: 1,000 rows

Execution Time: ~3 seconds
Memory Usage: Low
API Calls: 2 (read RECEIVED, read/write Parcels)

Result:
✓ 300 marked as RECEIVED
✓ 700 marked as NOT RECEIVED
✓ 100% accuracy
```

---

## 🎯 Success Indicators

✅ Column I has header "Return Status"  
✅ All rows have either "RECEIVED" or "NOT RECEIVED"  
✅ Green badges show in web interface  
✅ No errors in execution log  
✅ Data matches between sheets  
✅ Updates complete in reasonable time  

---

**Visual Summary**: Column I = Quick lookup to see if parcel is physically received! 🎉
