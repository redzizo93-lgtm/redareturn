# 🚀 Quick Reference - Return Status Feature

## 📍 What It Does
Adds a **"Return Status"** column (Column I) to the Parcels sheet that shows if each tracking number exists in the RECEIVED sheet.

---

## ⚡ Quick Actions

### **Update Return Status (Web Interface)**
```
1. Open ReturnFlow web app
2. Click "Settings" (Paramètres)
3. Click "Mettre à jour Return Status"
4. Wait for confirmation ✓
```

### **Update Return Status (Apps Script)**
```javascript
// Run this function in Apps Script Editor
updateReturnStatusColumn()
```

### **Set Up Auto-Update (Every 10 Minutes)**
```javascript
// Run once to enable
setupReturnStatusTrigger()

// Run to disable
removeReturnStatusTrigger()
```

### **Batch Update (For Large Datasets)**
```javascript
// Processes 100 rows at a time
updateReturnStatusBatch()
```

---

## 📊 Column I Values

| Value | Meaning | Badge Color |
|-------|---------|-------------|
| `RECEIVED` | Tracking found in RECEIVED sheet | 🟢 Green |
| `NOT RECEIVED` | Tracking NOT found in RECEIVED sheet | ⚪ Gray |

---

## 🎯 When to Use

✅ After scanning new parcels  
✅ Before generating reports  
✅ During reconciliation  
✅ When auditing inventory  
✅ After bulk imports  

---

## 📁 Where to Find

### **In Google Sheets:**
- Sheet: `Parcels`
- Column: `I` (9th column)
- Header: `Return Status`

### **In Web Interface:**
- Desktop: Last column before "Action"
- Mobile: Badge below parcel details

### **In Settings:**
- Section: "Mettre à jour le statut de retour"
- Button: Purple with check icon

---

## ⚙️ Functions Available

| Function | Purpose | Use When |
|----------|---------|----------|
| `updateReturnStatusColumn()` | Full update | Normal use |
| `updateSingleReturnStatus(tracking)` | Single parcel | Testing |
| `updateReturnStatusBatch()` | Batch processing | Large datasets |
| `setupReturnStatusTrigger()` | Enable auto-update | Set and forget |
| `removeReturnStatusTrigger()` | Disable auto-update | Stop automation |

---

## 🔍 Troubleshooting

| Problem | Solution |
|---------|----------|
| Column I is empty | Run `updateReturnStatusColumn()` |
| Function times out | Use `updateReturnStatusBatch()` |
| Not showing in web | Click "Actualiser" (Refresh) |
| Wrong values | Check tracking numbers in Column A |

---

## 💡 Pro Tips

1. **Run after scanning**: Update Return Status after scanning batches
2. **Use filters**: Filter by Return Status to find discrepancies
3. **Export reports**: Include Return Status in CSV exports
4. **Automate**: Set up trigger for hands-free updates
5. **Reconcile daily**: Compare Status (Column E) vs Return Status (Column I)

---

## 📈 Performance

| Dataset Size | Method | Time |
|--------------|--------|------|
| < 1,000 rows | `updateReturnStatusColumn()` | ~5 sec |
| 1,000 - 5,000 rows | `updateReturnStatusColumn()` | ~30 sec |
| > 5,000 rows | `updateReturnStatusBatch()` | ~2 min |

---

## 🎨 Visual Indicators

### **Desktop Table:**
```
Return Status
─────────────
✓ RECEIVED      (green badge)
  NOT RECEIVED  (gray badge)
```

### **Mobile Card:**
```
┌─────────────────────┐
│ SD000307079MA       │
│ ✓ RECEIVED          │
└─────────────────────┘
```

---

## 🔐 Safety

✅ Non-destructive (only updates Column I)  
✅ Safe to run multiple times  
✅ No data deletion  
✅ Preserves all other columns  
✅ Can be reversed by clearing Column I  

---

## 📞 Need Help?

1. Check execution logs: Apps Script > View > Logs
2. Verify sheets exist: Parcels & RECEIVED
3. Check tracking format: Column A in both sheets
4. Run `setupSheets()` to reset headers

---

## ✅ Checklist

- [ ] Column I header says "Return Status"
- [ ] Function runs without errors
- [ ] Values show RECEIVED or NOT RECEIVED
- [ ] Web interface displays Return Status
- [ ] Settings button works
- [ ] Data refreshes after update

---

**Quick Start**: Settings → "Mettre à jour Return Status" → Done! ✨
