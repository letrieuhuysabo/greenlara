/* =====================================================
   3. STATION A: TRẠM IN TEM NHÃN
===================================================== */
let selectedPrintType = "single";

function clearPreviewSheet() {
    document.getElementById("sheet").innerHTML = `
        <div class="empty-preview-state">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
            <p>Bấm <b>Tạo Xem Trước</b> để khởi tạo tem theo cấu hình đã chọn.</p>
        </div>
    `;
    resetQrProgress();
}

function updateSharedSkuCard() {
    const raw = document.getElementById("sharedSku").value;
    const stateEl = document.getElementById("sharedSkuState");
    const c1 = document.getElementById("chipLine1");
    const c2 = document.getElementById("chipLine2");
    const c3 = document.getElementById("chipLine3");

    clearPreviewSheet();
    const parsed = parseSkuCode(raw);

    if (parsed.empty) {
        stateEl.textContent = "Chờ nhập mã";
        stateEl.style.color = "var(--text-muted)";
        c1.textContent = "—";
        c2.textContent = "—";
        c3.textContent = "—";
        return false;
    }

    if (!parsed.valid) {
        stateEl.textContent = parsed.error;
        stateEl.style.color = "var(--warn-text)";
        c1.textContent = parsed.line1 || "—";
        c2.textContent = parsed.line2 || "—";
        c3.textContent = parsed.line3 || "—";
        return false;
    }

    stateEl.textContent = "Hợp lệ • " + parsed.sku;
    stateEl.style.color = "var(--accent-primary)";
    c1.textContent = parsed.line1;
    c2.textContent = parsed.line2;
    c3.textContent = parsed.line3;
    return true;
}

document.getElementById("sharedSku").addEventListener("input", updateSharedSkuCard);

function selectPrintLabelType(type) {
    selectedPrintType = type;

    document.getElementById("cardTypeSingle").classList.toggle("active", type === "single");
    document.getElementById("cardTypeBox").classList.toggle("active", type === "box");
    document.getElementById("cardTypeA6").classList.toggle("active", type === "a6");

    updatePrintStationUI();
}

function updateBoxLayoutMode() {
    clearPreviewSheet();
    const layout = document.getElementById("boxPaperLayout").value;
    const qtyLabel = document.getElementById("thermalQtyLabel");
    const hintEl = document.getElementById("printStationHint");

    if (layout === "grid4") {
        qtyLabel.textContent = "Số tờ in (4 tem/tờ)";
        hintEl.querySelector("span").textContent = "Khổ giấy: 152,4 × 101,6 mm (4 tem QR Box phủ kín trang)";
        setA6PrintCss();
    } else {
        qtyLabel.textContent = "Số lượng tem";
        hintEl.querySelector("span").textContent = "Khổ giấy: Tem nhiệt 50 × 30 mm • Mã BOX-SKU-SL-XXXXXX";
        setThermalPrintCss();
    }
}

function updatePrintStationUI() {
    clearPreviewSheet();

    const configThermal = document.getElementById("configThermalFields");
    const boxLayoutWrap = document.getElementById("boxLayoutWrap");
    const boxPackField = document.getElementById("boxPackSizeField");
    const configA6 = document.getElementById("configA6Fields");
    const qtyLabel = document.getElementById("thermalQtyLabel");

    const previewTitle = document.getElementById("previewHeaderTitle");
    const hintEl = document.getElementById("printStationHint");

    if (selectedPrintType === "single") {
        configThermal.style.display = "block";
        boxLayoutWrap.style.display = "none";
        boxPackField.style.display = "none";
        configA6.style.display = "none";
        qtyLabel.textContent = "Số lượng tem";
        previewTitle.textContent = "Xem trước";
        hintEl.querySelector("span").textContent = "Khổ giấy: Tem nhiệt 50 × 30 mm • QR 18 × 18 mm";
        setThermalPrintCss();
    } else if (selectedPrintType === "box") {
        configThermal.style.display = "block";
        boxLayoutWrap.style.display = "block";
        boxPackField.style.display = "block";
        configA6.style.display = "none";
        previewTitle.textContent = "Xem trước";
        updateBoxLayoutMode();
    } else if (selectedPrintType === "a6") {
        configThermal.style.display = "none";
        boxLayoutWrap.style.display = "none";
        configA6.style.display = "block";
        previewTitle.textContent = "Xem trước";
        hintEl.querySelector("span").textContent = "Khổ giấy: 152,4 × 101,6 mm (2 dòng căn trái + QR 24×24 mm góc dưới phải)";
        setA6PrintCss();
    }
}

function setThermalPrintCss() {
    document.getElementById("dynamic-print-style").textContent = `
        @media print {
            @page { size: 50mm 30mm; margin: 0; }
            html, body {
                width: 50mm !important; min-width: 50mm !important;
                margin: 0 !important; padding: 0 !important;
                background: #fff !important;
            }
            /* Mặc định ẩn toàn bộ Workstation, chỉ mở vùng xem trước tem. */
            body * { visibility: hidden !important; }
            #station-print { display: block !important; }
            #station-print > .panel:not(.form-panel),
            #station-print > .panel:not(.form-panel) #sheet,
            #station-print > .panel:not(.form-panel) #sheet * {
                visibility: visible !important;
            }
            .container {
                width: 50mm !important; max-width: none !important;
                margin: 0 !important; padding: 0 !important;
            }
            #station-print {
                position: static !important; display: block !important;
                width: 50mm !important; margin: 0 !important; padding: 0 !important;
            }
            #station-print > .panel:not(.form-panel) {
                position: absolute !important; top: 0 !important; left: 0 !important;
                display: block !important; width: 50mm !important;
                margin: 0 !important; padding: 0 !important;
                border: 0 !important; border-radius: 0 !important;
                box-shadow: none !important; background: #fff !important;
            }
            #station-print .panel-header { display: none !important; }
            .preview-wrap, #sheet {
                display: block !important; width: 50mm !important;
                margin: 0 !important; padding: 0 !important;
                border: 0 !important; box-shadow: none !important;
                background: #fff !important; overflow: visible !important;
            }
            .label {
                display: block !important; width: 50mm !important; height: 30mm !important;
                margin: 0 !important; padding: 2.2mm !important;
                border: 0 !important; box-shadow: none !important;
                page-break-after: always !important; break-after: page !important;
            }
            .label:last-child { page-break-after: auto !important; break-after: auto !important; }
        }
    `;
}

function setA6PrintCss() {
    document.getElementById("dynamic-print-style").textContent = `
        @media print {
            @page { size: 152.4mm 101.6mm; margin: 0; }
            html, body {
                width: 152.4mm !important; min-width: 152.4mm !important;
                height: 101.6mm !important; margin: 0 !important;
                padding: 0 !important; background: #fff !important;
            }
            /* Chỉ in nội dung trong vùng Xem trước. */
            body * { visibility: hidden !important; }
            #station-print { display: block !important; }
            #station-print > .panel:not(.form-panel),
            #station-print > .panel:not(.form-panel) #sheet,
            #station-print > .panel:not(.form-panel) #sheet * {
                visibility: visible !important;
            }
            .container {
                width: 152.4mm !important; max-width: none !important;
                margin: 0 !important; padding: 0 !important;
            }
            #station-print {
                position: static !important; display: block !important;
                width: 152.4mm !important; margin: 0 !important; padding: 0 !important;
            }
            #station-print > .panel:not(.form-panel) {
                position: absolute !important; top: 0 !important; left: 0 !important;
                display: block !important; width: 152.4mm !important;
                margin: 0 !important; padding: 0 !important;
                border: 0 !important; border-radius: 0 !important;
                box-shadow: none !important; background: #fff !important;
            }
            #station-print .panel-header { display: none !important; }
            .preview-wrap, #sheet {
                display: block !important; width: 152.4mm !important;
                margin: 0 !important; padding: 0 !important;
                border: 0 !important; box-shadow: none !important;
                background: #fff !important; overflow: visible !important;
            }
            .a6-label {
                display: flex !important; flex-direction: column !important;
                justify-content: center !important; align-items: flex-start !important;
                text-align: left !important;
                width: 152.4mm !important; height: 101.6mm !important;
                margin: 0 !important; padding: 7mm 8mm !important;
                border: 0 !important; box-shadow: none !important;
                transform: none !important;
                page-break-after: always !important; break-after: page !important;
            }
            .a6-qr-page {
                display: grid !important;
                grid-template-columns: repeat(2, 50%) !important;
                grid-template-rows: repeat(2, 50%) !important;
                width: 152.4mm !important; height: 101.6mm !important;
                margin: 0 !important; padding: 0 !important;
                border: 0 !important; box-shadow: none !important;
                transform: none !important;
                page-break-after: always !important; break-after: page !important;
            }
            .a6-qr-page .label {
                width: 100% !important; height: 100% !important;
                padding: 3.5mm !important;
                border: 0 !important;
                border-right: 0.25mm dashed #888 !important;
                border-bottom: 0.25mm dashed #888 !important;
                box-shadow: none !important;
                page-break-after: auto !important; break-after: auto !important;
            }
            .a6-qr-page .label:nth-child(2n) {
                border-right: 0 !important;
            }
            .a6-qr-page .label:nth-child(n+3) {
                border-bottom: 0 !important;
            }
            #sheet > *:last-child {
                page-break-after: auto !important; break-after: auto !important;
            }
        }
    `;
}

let totalQrCount = 0;
let loadedQrCount = 0;
let failedQrCount = 0;

function resetQrProgress() {
    totalQrCount = 0;
    loadedQrCount = 0;
    failedQrCount = 0;
    const box = document.getElementById("qrProgress");
    box.className = "qr-progress-box";
    box.style.display = "none";
}

function updateQrProgressUI() {
    const box = document.getElementById("qrProgress");
    const text = document.getElementById("qrProgressText");

    if (totalQrCount === 0) {
        box.style.display = "none";
        return;
    }

    box.style.display = "inline-flex";

    if (failedQrCount > 0 && (loadedQrCount + failedQrCount >= totalQrCount)) {
        box.className = "qr-progress-box error";
        text.textContent = `QR: ${loadedQrCount}/${totalQrCount} (Lỗi ${failedQrCount})`;
    } else if (loadedQrCount >= totalQrCount) {
        box.className = "qr-progress-box ready";
        text.textContent = `QR sẵn sàng: ${loadedQrCount}/${totalQrCount}`;
    } else {
        box.className = "qr-progress-box loading";
        text.textContent = `Đang tải QR: ${loadedQrCount}/${totalQrCount}...`;
    }
}

function randomCode(len = 8) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let result = "";
    for (let i = 0; i < len; i++) {
        result += chars[Math.floor(Math.random() * chars.length)];
    }
    return result;
}

function qrUrl(text) {
    return "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" + encodeURIComponent(text);
}

function appendThermalCard(sheet, usedCodes, itemData, isBox, boxPackSize) {
    const randLen = isBox ? 6 : 8;
    let random;
    do {
        random = randomCode(randLen);
    } while (usedCodes.has(random));
    usedCodes.add(random);

    const fullCode = isBox
        ? `BOX-${itemData.sku}-${boxPackSize}-${random}`
        : `GLR-${itemData.sku}-${random}`;

    const label = document.createElement("div");
    label.className = "label";

    const img = document.createElement("img");
    img.className = "qr";
    img.alt = "QR";
    let retried = false;

    img.onload = function() {
        loadedQrCount++;
        updateQrProgressUI();
    };

    img.onerror = function() {
        if (!retried) {
            retried = true;
            setTimeout(() => {
                img.src = qrUrl(fullCode) + "&t=" + Date.now();
            }, 600);
        } else {
            failedQrCount++;
            updateQrProgressUI();
        }
    };

    img.src = qrUrl(fullCode);

    const infoDiv = document.createElement("div");
    infoDiv.className = "info";

    if (!isBox) {
        infoDiv.innerHTML = `
            <div class="line1">${esc(itemData.line1)}</div>
            <div class="line2">${esc(itemData.line2)}</div>
            <div class="line3">${esc(itemData.line3)}</div>
        `;
    } else {
        infoDiv.innerHTML = `
            <div class="box-badge-top">BOX • SL: ${esc(boxPackSize)}</div>
            <div class="box-line1-bold">${esc(itemData.line1)}</div>
            <div class="box-line2-sub">${esc(itemData.line2)}</div>
            <div class="box-line3-sub">${esc(itemData.line3)}</div>
        `;
    }

    const codeDiv = document.createElement("div");
    codeDiv.className = "code";
    codeDiv.textContent = fullCode;

    label.appendChild(img);
    label.appendChild(infoDiv);
    label.appendChild(codeDiv);
    sheet.appendChild(label);
}

function generateLabels() {
    const sheet = document.getElementById("sheet");
    sheet.innerHTML = "";
    resetQrProgress();

    const parsed = parseSkuCode(document.getElementById("sharedSku").value);
    if (!parsed.valid) {
        alert("Vui lòng nhập mã SKU hợp lệ trước khi tạo tem (VD: STS1500).");
        clearPreviewSheet();
        document.getElementById("sharedSku").focus();
        return;
    }

    if (selectedPrintType === "single") {
        let qty = parseInt(document.getElementById("thermalPrintQty").value) || 1;
        qty = Math.max(1, Math.min(500, qty));

        const usedCodes = new Set();
        totalQrCount = qty;
        loadedQrCount = 0;
        failedQrCount = 0;
        updateQrProgressUI();

        for (let i = 0; i < qty; i++) {
            appendThermalCard(sheet, usedCodes, parsed, false, 1);
        }
    } else if (selectedPrintType === "box") {
        let qty = parseInt(document.getElementById("thermalPrintQty").value) || 1;
        qty = Math.max(1, Math.min(500, qty));
        let boxPackSize = parseInt(document.getElementById("boxPackSize").value) || 50;

        if (boxPackSize < 1) {
            alert("Số lượng miếng trong 1 Box phải lớn hơn 0.");
            clearPreviewSheet();
            return;
        }

        const boxLayout = document.getElementById("boxPaperLayout").value;
        const usedCodes = new Set();

        if (boxLayout === "grid4") {
            totalQrCount = qty * 4;
            loadedQrCount = 0;
            failedQrCount = 0;
            updateQrProgressUI();

            for (let p = 0; p < qty; p++) {
                const qrPage = document.createElement("div");
                qrPage.className = "a6-qr-page";
                for (let b = 0; b < 4; b++) {
                    appendThermalCard(qrPage, usedCodes, parsed, true, boxPackSize);
                }
                sheet.appendChild(qrPage);
            }
        } else {
            totalQrCount = qty;
            loadedQrCount = 0;
            failedQrCount = 0;
            updateQrProgressUI();

            for (let i = 0; i < qty; i++) {
                appendThermalCard(sheet, usedCodes, parsed, true, boxPackSize);
            }
        }
    } else if (selectedPrintType === "a6") {
        const brand = document.getElementById("a6Brand").value;
        const itemQty = parseInt(document.getElementById("a6ItemQty").value);
        if (!itemQty || itemQty < 1) {
            alert("Vui lòng nhập số lượng miếng (SL) hợp lệ.");
            clearPreviewSheet();
            return;
        }
        let copies = parseInt(document.getElementById("a6PrintCopies").value) || 1;
        copies = Math.max(1, Math.min(100, copies));

        const usedCodes = new Set();
        totalQrCount = copies;
        loadedQrCount = 0;
        failedQrCount = 0;
        updateQrProgressUI();

        const fullLabelCode = `${brand}-${parsed.sku}`;
        for (let i = 0; i < copies; i++) {
            let random;
            do {
                random = randomCode(6);
            } while (usedCodes.has(random));
            usedCodes.add(random);

            const boxLabelQrCode = `BOXLAB-${brand}-${parsed.sku}-${itemQty}-${random}`;

            const card = document.createElement("div");
            card.className = "a6-label";
            card.innerHTML = `
                <div class="a6-main-info">
                    <div class="a6-sku-text">${esc(fullLabelCode)}</div>
                    <div class="a6-bottom-row">
                        <div class="a6-qty-text">SL: ${esc(itemQty)}</div>
                        <div class="a6-qr-corner">
                            <img class="a6-qr-img" alt="QR Nhãn Hộp">
                            <div class="a6-qr-code-txt mono">${esc(boxLabelQrCode)}</div>
                        </div>
                    </div>
                </div>
            `;

            const img = card.querySelector(".a6-qr-img");
            let retried = false;
            img.onload = function() {
                loadedQrCount++;
                updateQrProgressUI();
            };
            img.onerror = function() {
                if (!retried) {
                    retried = true;
                    setTimeout(() => {
                        img.src = qrUrl(boxLabelQrCode) + "&t=" + Date.now();
                    }, 600);
                } else {
                    failedQrCount++;
                    updateQrProgressUI();
                }
            };
            img.src = qrUrl(boxLabelQrCode);

            fitA6LabelText(card);
            sheet.appendChild(card);
        }
    }
}

// Tự động co chữ nhãn hộp 2 dòng căn trái; dòng SL chừa góc QR 24mm bên phải.
function fitA6LabelText(card) {
    const maxPt = 66.5;
    const fullWidthPx = (152.4 - 16) * 96 / 25.4;
    const qtyWidthPx = (152.4 - 16 - 28) * 96 / 25.4;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    card.querySelectorAll(".a6-sku-text, .a6-qty-text").forEach((el) => {
        const text = el.textContent || "";
        const limitPx = el.classList.contains("a6-qty-text") ? qtyWidthPx : fullWidthPx;
        let fontPt = maxPt;
        const fontPx = maxPt * 96 / 72;
        ctx.font = `800 ${fontPx}px Arial`;
        const measured = ctx.measureText(text).width + Math.max(0, text.length - 1) * 0.4;
        if (measured > limitPx) {
            fontPt = maxPt * (limitPx / measured);
        }
        el.style.fontSize = `${Math.max(18, fontPt * 0.97)}pt`;
    });
}

function executePrint() {
    const sheet = document.getElementById("sheet");
    if (!sheet.querySelector(".label, .a6-label")) {
        generateLabels();
    }
    if (!sheet.querySelector(".label, .a6-label")) return;

    if (totalQrCount > 0 && loadedQrCount < totalQrCount) {
        const proceed = confirm(
            `Mã QR mới tải được ${loadedQrCount}/${totalQrCount} tem.
` +
            `Nếu in ngay có thể bị thiếu mã QR trên một số tem.

` +
            `Bấm Cancel (Hủy) để chờ tải đủ ${totalQrCount}/${totalQrCount}, hoặc OK để vẫn in.`
        );
        if (!proceed) return;
    }

    window.print();
}
