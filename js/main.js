/* =====================================================
   KHỞI TẠO HỆ THỐNG GREENLARA WAREHOUSE WORKSTATION
===================================================== */
document.addEventListener("DOMContentLoaded", function() {
    updateSharedSkuCard();
    updatePrintStationUI();
    updateCountVerifyUI();
    loadSavedInventory();
    renderPreBoxBatch();
});
