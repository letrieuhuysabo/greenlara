/* =====================================================
   1. CHUYỂN ĐỔI PHÂN HỆ LỚN (STATION NAVIGATION)
===================================================== */
let activeStation = "print";

function switchStation(station) {
    activeStation = station;
    const printEl = document.getElementById("station-print");
    const auditEl = document.getElementById("station-audit");
    const navPrint = document.getElementById("nav-print");
    const navAudit = document.getElementById("nav-audit");

    if (station === "print") {
        printEl.style.display = "grid";
        auditEl.style.display = "none";
        navPrint.classList.add("active");
        navAudit.classList.remove("active");
    } else {
        printEl.style.display = "none";
        auditEl.style.display = "flex";
        navPrint.classList.remove("active");
        navAudit.classList.add("active");
        setTimeout(() => document.getElementById("qrScannerInput").focus(), 50);
    }
}

/* =====================================================
   2. BẢNG QUY ĐỔI SKU DÙNG CHUNG
===================================================== */
const firstCodeMap = {
    "S": "Che sẹo",
    "X": "Che xăm"
};

const secondCodeMap = {
    "TS": "Da trắng sáng",
    "TN": "Da tự nhiên",
    "TV": "Da thiên vàng"
};

const sizeCodeMap = {
    "1500": "1,5 cm",
    "2670": "2,6x7 cm",
    "8100": "8x10 cm",
    "6190": "6x19 cm",
    "1014": "10x14 cm",
    "1420": "14x20 cm"
};

function parseSkuCode(rawSku) {
    const sku = rawSku.trim().toUpperCase();
    if (!sku) return { valid: false, empty: true };

    if (!/^[A-Z][A-Z]{2}\d{4}$/.test(sku)) {
        return { valid: false, error: "Cần 3 chữ + 4 số" };
    }

    const firstCode = sku.substring(0, 1);
    const secondCode = sku.substring(1, 3);
    const sizeCode = sku.substring(3, 7);

    const line1 = firstCodeMap[firstCode];
    const line2 = secondCodeMap[secondCode];
    const line3 = sizeCodeMap[sizeCode];

    if (!line1 || !line2 || !line3) {
        return {
            valid: false,
            line1: line1 || "—",
            line2: line2 || "—",
            line3: line3 || "—",
            error: "Chưa có trong bảng mã"
        };
    }

    return { valid: true, sku, line1, line2, line3 };
}

function esc(text) {
    return String(text).replace(/[&<>"']/g, function(match) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[match];
    });
}
