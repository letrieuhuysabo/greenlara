/* =====================================================
   4. STATION B: TRẠM KIỂM KÊ KHO
===================================================== */
let audioCtx = null;

function playBeep(type) {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }
        const now = audioCtx.currentTime;

        if (type === "ok") {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(1050, now);
            gain.gain.setValueAtTime(0.22, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.12);
        } else if (type === "box") {
            [880, 1320].forEach((freq, idx) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, now + idx * 0.1);
                gain.gain.setValueAtTime(0.26, now + idx * 0.1);
                gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.15);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now + idx * 0.1);
                osc.stop(now + idx * 0.1 + 0.15);
            });
        } else if (type === "duplicate") {
            [0, 0.18].forEach(offset => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = "triangle";
                osc.frequency.setValueAtTime(420, now + offset);
                gain.gain.setValueAtTime(1.0, now + offset);
                gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now + offset);
                osc.stop(now + offset + 0.14);
            });
        } else if (type === "error") {
            [0, 0.16, 0.32].forEach(offset => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = "sawtooth";
                osc.frequency.setValueAtTime(260, now + offset);
                gain.gain.setValueAtTime(1.0, now + offset);
                gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.13);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now + offset);
                osc.stop(now + offset + 0.13);
            });
        }
    } catch (e) {
        console.warn("Audio alert unavailable:", e);
    }
}

function testAlertSound() {
    playBeep("error");
    setScanFeedback("err-wrong", "alert", "Đã phát thử tín hiệu âm thanh cảnh báo lỗi / trùng mã.");
    document.getElementById("qrScannerInput").focus();
}

const STORAGE_KEY_COMMITTED = "greenlara_inventory_committed_v1";
const STORAGE_KEY_SCANNED_IDS = "greenlara_inventory_scanned_ids_v1";
const STORAGE_KEY_IMPORTED_TARGETS = "greenlara_inventory_imported_targets_v1";
const STORAGE_KEY_AUDIT_BRAND = "greenlara_inventory_audit_brand_v1";
const STORAGE_KEY_PRE_BOX_LABELS = "greenlara_inventory_pre_box_labels_v1";

let allSessionUniqueCodes = new Set();
let committedRows = [];
let importedTargets = {};
let selectedAuditBrand = "ALL";
let preScannedBoxLabels = [];

let lockedTargetSku = "";
let currentBoxCount = 0;
let currentBoxPieces = 0;
let currentSinglePieces = 0;
let currentDuplicateCount = 0;
let currentWrongSkuCount = 0;
let currentScanLogs = [];

function getLookupKey(brand, rawCode) {
    const clean = String(rawCode || "").trim().toUpperCase();
    const m = clean.match(/^(SA|BE)-([A-Z]{3}\d{4})$/);
    if (m) return `${m[1]}-${m[2]}`;
    const b = (brand && brand !== "ALL") ? brand : "BE";
    return `${b}-${clean}`;
}

function getExpectedQtyForSku(sku, brandOverride) {
    const activeBrand = brandOverride || selectedAuditBrand;
    if (activeBrand === "SA" || activeBrand === "BE") {
        const key = `${activeBrand}-${sku}`;
        return Object.prototype.hasOwnProperty.call(importedTargets, key) ? importedTargets[key] : null;
    }
    const hasSA = Object.prototype.hasOwnProperty.call(importedTargets, `SA-${sku}`);
    const hasBE = Object.prototype.hasOwnProperty.call(importedTargets, `BE-${sku}`);
    if (hasSA && hasBE) return importedTargets[`SA-${sku}`] + importedTargets[`BE-${sku}`];
    if (hasSA) return importedTargets[`SA-${sku}`];
    if (hasBE) return importedTargets[`BE-${sku}`];
    if (Object.prototype.hasOwnProperty.call(importedTargets, sku)) return importedTargets[sku];
    return null;
}

function getDisplayCodeWithBrand(sku, brandOverride) {
    const activeBrand = brandOverride || selectedAuditBrand;
    if (activeBrand === "SA" || activeBrand === "BE") return `${activeBrand}-${sku}`;
    if (Object.prototype.hasOwnProperty.call(importedTargets, `BE-${sku}`) && !Object.prototype.hasOwnProperty.call(importedTargets, `SA-${sku}`)) {
        return `BE-${sku}`;
    }
    if (Object.prototype.hasOwnProperty.call(importedTargets, `SA-${sku}`) && !Object.prototype.hasOwnProperty.call(importedTargets, `BE-${sku}`)) {
        return `SA-${sku}`;
    }
    return sku;
}

function formatDiffText(diff) {
    if (diff === null || diff === undefined || Number.isNaN(diff)) return "—";
    if (diff === 0) return "0 (Khớp)";
    return diff > 0 ? `+${diff} (Thừa)` : `${diff} (Thiếu)`;
}

function getDiffClass(diff) {
    if (diff === null || diff === undefined || Number.isNaN(diff)) return "";
    if (diff === 0) return "diff-match";
    return diff > 0 ? "diff-over" : "diff-short";
}

function selectAuditBrand(brand) {
    selectedAuditBrand = brand;
    ["ALL", "SA", "BE"].forEach(b => {
        const btn = document.getElementById("brandBtn" + b);
        if (btn) btn.classList.toggle("active", b === brand);
    });
    saveInventoryToStorage();
    renderPreBoxBatch();
    updateCounterDisplay();
    renderCommittedSummary();
    document.getElementById("qrScannerInput").focus();
}

function parseImportLines(rawText) {
    const lines = String(rawText || "").split(/\r?\n/);
    let count = 0;
    const defaultBrand = (selectedAuditBrand === "SA" || selectedAuditBrand === "BE") ? selectedAuditBrand : "";

    lines.forEach(line => {
        const trimmed = line.trim();
        if (!trimmed) return;
        const parts = trimmed.split(/[	,;]+|\s+/);
        if (parts.length < 2) return;
        const codePart = parts[0].trim().toUpperCase();
        const qtyPart = parseInt(parts[1].replace(/[^0-9-]/g, ""), 10);
        if (!codePart || Number.isNaN(qtyPart)) return;

        const m = codePart.match(/^(SA|BE)-([A-Z]{3}\d{4})$/);
        if (m) {
            importedTargets[`${m[1]}-${m[2]}`] = qtyPart;
            count++;
        } else if (/^[A-Z]{3}\d{4}$/.test(codePart)) {
            importedTargets[`${defaultBrand}-${codePart}`] = qtyPart;
            count++;
        }
    });
    return count;
}

function openPasteImportModal() {
    const existingLines = Object.entries(importedTargets).map(([k, v]) => `${k}	${v}`);
    document.getElementById("pasteImportTextarea").value = existingLines.join("\n");
    document.getElementById("pasteImportModal").classList.add("open");
}

function closePasteImportModal() {
    document.getElementById("pasteImportModal").classList.remove("open");
    document.getElementById("qrScannerInput").focus();
}

function applyPastedAuditData() {
    const text = document.getElementById("pasteImportTextarea").value;
    importedTargets = {};
    const added = parseImportLines(text);
    saveInventoryToStorage();
    updateImportedBadge();
    updateCounterDisplay();
    renderCommittedSummary();
    closePasteImportModal();
    setScanFeedback("ok", "ok", `Đã nạp ${added} dòng số liệu kiểm kê. Chọn thương hiệu SA/BE và bắt đầu quét.`);
}

const AUDIT_CLIENT_ID =
  sessionStorage.getItem("greenlara_audit_client_id") ||
  (() => {
    const id = "client_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    sessionStorage.setItem("greenlara_audit_client_id", id);
    return id;
  })();

let listenerReady = false;
let lastNotifiedUploadId = localStorage.getItem("greenlara_audit_file_name") || "";

function markUploadNotified(uploadId) {
  if (!uploadId) return;
  lastNotifiedUploadId = uploadId;
  sessionStorage.setItem("greenlara_last_notified_upload_id", uploadId);
}

function ensureAuditToastContainer() {
  let container = document.getElementById("auditToastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "auditToastContainer";
    container.className = "audit-toast-container";
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
  }
  return container;
}

function triggerResetShiftAction() {
  if (typeof clearResetShiftToast === "function") {
    clearResetShiftToast();
  }

  if (typeof clearAllCommittedData === "function") {
    clearAllCommittedData();
  } else {
    const resetBtn = document.querySelector('button[onclick*="clearAllCommittedData"]');
    if (resetBtn) {
      resetBtn.click();
    }
  }

  if (typeof showShiftRefreshedToast === "function") {
    showShiftRefreshedToast("Ca hiện tại đã được làm mới, sẵn sàng kiểm kê.");
  }
}

function clearResetShiftToast() {
  const container = document.getElementById("auditToastContainer");
  if (!container) return;
  container.innerHTML = "";
}

let auditAudioCtx = null;

function playUploadAlertSound() {
   return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!auditAudioCtx) {
      auditAudioCtx = new AudioCtx();
    }

    if (auditAudioCtx.state === "suspended") {
      auditAudioCtx.resume();
    }

    const now = auditAudioCtx.currentTime;

    // Phát 2 nốt nhẹ: 880Hz -> 1174.66Hz (dễ nghe trong kho, không chói)
    const notes = [
      { freq: 880, start: now, duration: 0.12, gain: 0.14 },
      { freq: 1174.66, start: now + 0.13, duration: 0.18, gain: 0.16 }
    ];

    notes.forEach(({ freq, start, duration, gain }) => {
      const osc = auditAudioCtx.createOscillator();
      const gainNode = auditAudioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gainNode.gain.setValueAtTime(0.0001, start);
      gainNode.gain.exponentialRampToValueAtTime(gain, start + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gainNode);
      gainNode.connect(auditAudioCtx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    });
  } catch (err) {
    console.warn("Không thể phát âm thanh thông báo:", err);
  }
}

function showResetShiftToast(fileName) {
  const container = ensureAuditToastContainer();
  if (!container) return;

  // Upload nhiều lần: gỡ toàn bộ toast cũ để chỉ hiện toast của file mới nhất
  container.innerHTML = "";

  const toast = document.createElement("div");
  toast.className = "audit-reset-toast";
  toast.setAttribute("role", "alert");

  const safeFileName = String(fileName || "file kiểm kê mới")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  toast.innerHTML = `
    <div class="audit-reset-toast__content">
      <div class="audit-reset-toast__title">File mới đã được tải lên (${safeFileName})</div>
      <div class="audit-reset-toast__desc">Bắt buộc thực hiện <strong>Làm mới ca</strong> trước khi tiếp tục kiểm kê.</div>
    </div>
    <div class="audit-reset-toast__actions">
      <button type="button" class="audit-reset-toast__btn">Làm mới ca</button>
    </div>
  `;

  const actionBtn = toast.querySelector(".audit-reset-toast__btn");
  actionBtn.addEventListener("click", () => {
    if (typeof triggerResetShiftAction === "function") {
      triggerResetShiftAction();
    } else if (typeof clearAllCommittedData === "function") {
      clearAllCommittedData();
    }
    clearResetShiftToast();
  });
  playUploadAlertSound();
  container.appendChild(toast);
}



function isStickerPatchCode(code) {
  const clean = String(code || "").trim().toUpperCase();
  // Nhận diện nhóm mã miếng dán (vd: BE-STN..., SA-STN...)
  return /^(BE|SA)-STN[A-Z0-9_-]+$/i.test(clean);
}

const REQUIRED_48_STICKER_CODES = new Set([
  "BE-STN1500", "BE-STN8100", "BE-STN6190", "BE-STN2670",
  "SA-STN1500", "SA-STN8100", "SA-STN6190", "SA-STN2670",
  "SA-STS1500", "BE-STS1500", "SA-STS8100", "BE-STS8100",
  "SA-STS6190", "BE-STS6190", "BE-STS2670", "SA-STS2670",
  "SA-STV1500", "BE-STV1500", "SA-STV8100", "BE-STV8100",
  "SA-STV6190", "BE-STV6190", "SA-STV2670", "BE-STV2670",
  "SA-XTS1014", "BE-XTS1014", "SA-XTS8100", "BE-XTS8100",
  "SA-XTS2670", "BE-XTS2670", "SA-XTS1420", "BE-XTS1420",
  "SA-XTN1014", "BE-XTN1014", "SA-XTN8100", "BE-XTN8100",
  "SA-XTN2670", "BE-XTN2670", "SA-XTN1420", "BE-XTN1420",
  "SA-XTV1014", "BE-XTV1014", "SA-XTV8100", "BE-XTV8100",
  "SA-XTV2670", "BE-XTV2670", "SA-XTV1420", "BE-XTV1420"
]);

function normalizeHeaderCell(val) {
  return String(val || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, " ");
}

function findColumnIndexesByHeader(rows) {
  // Tìm trong vài dòng đầu (thường là dòng 1, nhưng hỗ trợ nếu có dòng ghi chú phía trên)
  const maxScanRows = Math.min(rows.length, 5);

  for (let r = 0; r < maxScanRows; r++) {
    const row = rows[r] || [];
    let codeColIndex = -1;
    let qtyColIndex = -1;

    for (let c = 0; c < row.length; c++) {
      const h = normalizeHeaderCell(row[c]);
      if (!h) continue;

      if (
        codeColIndex === -1 &&
        (h === "MÃ SẢN PHẨM" ||
          h === "MÃ SKU" ||
          h === "SKU" ||
          h.includes("MÃ SẢN PHẨM") ||
          h.includes("MÃ HÀNG") ||
          h.includes("MÃ SKU"))
      ) {
        codeColIndex = c;
      }

      if (
        qtyColIndex === -1 &&
        (h === "TỒN KHO" ||
          h === "TỒN" ||
          h.includes("TỒN KHO") ||
          h.includes("SL TỒN") ||
          h.includes("SỐ LƯỢNG TỒN"))
      ) {
        qtyColIndex = c;
      }
    }

    if (codeColIndex !== -1 && qtyColIndex !== -1) {
      return { headerRowIndex: r, codeColIndex, qtyColIndex };
    }
  }

  return null;
}

function parseAndValidateStickerRows(rows) {
  if (!Array.isArray(rows) || rows.length < 2) {
    return {
      valid: false,
      reason: "File không có dữ liệu hoặc thiếu dòng tiêu đề."
    };
  }

  const colInfo = findColumnIndexesByHeader(rows);
  if (!colInfo) {
    return {
      valid: false,
      reason: "Không tìm thấy cột Mã sản phẩm và cột Tồn kho trong tiêu đề file."
    };
  }

  const { headerRowIndex, codeColIndex, qtyColIndex } = colInfo;
  const matchedMap = new Map();

  for (let i = headerRowIndex + 1; i < rows.length; i++) {
    const row = rows[i] || [];
    const code = String(row[codeColIndex] ?? "").trim().toUpperCase();
    if (!code || !REQUIRED_48_STICKER_CODES.has(code)) continue;

    const rawQty = row[qtyColIndex];
    const qtyNum =
      typeof rawQty === "number"
        ? rawQty
        : Number(String(rawQty ?? "").replace(/,/g, "").trim());

    if (!Number.isFinite(qtyNum) || qtyNum < 0) {
      return {
        valid: false,
        reason: `Tồn kho tại mã ${code} (dòng ${i + 1}) không hợp lệ.`
      };
    }

    if (matchedMap.has(code)) {
      return {
        valid: false,
        reason: `Mã ${code} bị trùng lặp (dòng ${i + 1}).`
      };
    }

    matchedMap.set(code, qtyNum);
  }

  if (matchedMap.size !== REQUIRED_48_STICKER_CODES.size) {
    const missingCount = REQUIRED_48_STICKER_CODES.size - matchedMap.size;
    return {
      valid: false,
      reason: `Thiếu ${missingCount} mã miếng dán (chỉ tìm thấy ${matchedMap.size}/48 mã hợp lệ).`
    };
  }

  return {
    valid: true,
    items: Array.from(matchedMap.entries()).map(([code, qty]) => ({ code, qty }))
  };
}

function showInvalidFileToast(message) {
  const container =
    typeof ensureAuditToastContainer === "function"
      ? ensureAuditToastContainer()
      : document.getElementById("auditToastContainer");
  if (!container) return;

  // Xóa toast báo lỗi file cũ (nếu có) để tránh xếp chồng nhiều lỗi cùng lúc
  const prevErrorToast = container.querySelector(".audit-file-error-toast");
  if (prevErrorToast) {
    prevErrorToast.remove();
  }

  const toast = document.createElement("div");
  toast.className = "audit-reset-toast audit-file-error-toast";
  toast.setAttribute("role", "alert");
  toast.style.cssText = `
    background: #2a1215;
    color: #fff5f5;
    border: 1px solid rgba(248, 113, 113, 0.55);
    border-radius: 12px;
    padding: 14px 16px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.28);
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    font-family: inherit;
    max-width: 380px;
  `;

  const safeMsg = String(message || "Dữ liệu file không hợp lệ.")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  toast.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:4px;min-width:0;flex:1;">
      <div style="font-weight:700;font-size:14px;line-height:1.35;color:#fca5a5;">
        File không hợp lệ
      </div>
      <div style="font-size:13px;line-height:1.45;color:rgba(255,245,245,0.92);">
        ${safeMsg}
      </div>
    </div>
    <button type="button" aria-label="Đóng" style="
      background:rgba(255,255,255,0.08);
      color:#fecaca;
      border:1px solid rgba(254,202,202,0.25);
      border-radius:7px;
      padding:3px 8px;
      font-size:12px;
      font-weight:700;
      cursor:pointer;
      line-height:1.3;
      flex-shrink:0;
      font-family:inherit;
    ">✕</button>
  `;

  const removeToast = () => toast.remove();
  toast.querySelector("button").addEventListener("click", removeToast);

  container.appendChild(toast);

  setTimeout(removeToast, 4500);
}

function handleAuditFileUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const isExcel = /\.(xlsx|xls)$/i.test(file.name);
  const reader = new FileReader();

  reader.onload = function (e) {
    let rows = [];

    if (isExcel && typeof XLSX !== "undefined") {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" });
    } else {
      const text = String(e.target.result || "");
      rows = text
        .split(/\r?\n/)
        .filter((line) => line.trim() !== "")
        .map((line) =>
          line
            .split(/\t|;|,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
            .map((cell) => cell.replace(/^"|"$/g, "").trim())
        );
    }

    // Kiểm tra cột mã / tồn kho theo tên tiêu đề và đủ 48 mã miếng dán
    const validation = parseAndValidateStickerRows(rows);
    if (!validation.valid) {
      const invalidMsg = `Dữ liệu file không hợp lệ: ${validation.reason}`;
      if (typeof setScanFeedback === "function") {
        setScanFeedback("err", "err", invalidMsg);
      }
      if (typeof showInvalidFileToast === "function") {
        showInvalidFileToast(validation.reason);
      } else {
        alert(invalidMsg);
      }
      return;
    }

    const rawTextForParser = validation.items
      .map((item) => `${item.code}\t${item.qty}`)
      .join("\n");

    importedTargets = {};
    const added = parseImportLines(rawTextForParser);
    saveInventoryToStorage();
    importedFileName = file.name;
    localStorage.setItem("greenlara_audit_file_name", file.name);
    updateImportedBadge();
    updateCounterDisplay();
    renderCommittedSummary();
    setScanFeedback(
      "ok",
      "ok",
      `Đã tải file "${file.name}" (${added} mã miếng dán). Chọn SA/BE để quét đối chiếu.`
    );

    // Đẩy dữ liệu đã parse + mốc thời gian upload lên Firebase
    if (typeof auditDbRef !== "undefined" && auditDbRef) {
      const linesList = validation.items.map((item) => ({
        code: item.code,
        qty: Number(item.qty) || 0
      }));

      const uploadTimestamp = Date.now();
      const uploadId = uploadTimestamp + "_" + Math.random().toString(36).slice(2, 7);
      const uploadedAtFormatted =
        typeof formatDateTimeVN === "function"
          ? formatDateTimeVN(new Date(uploadTimestamp))
          : new Date(uploadTimestamp).toLocaleString("vi-VN");
      const currentUploadKey =
        typeof buildUploadKey === "function"
          ? buildUploadKey(uploadedAtFormatted, uploadId)
          : `${uploadedAtFormatted}|${uploadId}`;

      if (typeof latestRemoteUploadInfo !== "undefined") {
        latestRemoteUploadInfo = {
          uploadId,
          fileName: file.name,
          uploadedAtFormatted,
          uploadKey: currentUploadKey
        };
      }

      try {
        localStorage.setItem("greenlara_latest_audit_upload_id", uploadId);
        localStorage.setItem("greenlara_latest_uploaded_at_formatted", uploadedAtFormatted);
        localStorage.setItem("greenlara_latest_audit_file_name", file.name);
      } catch (storageErr) {
        console.warn("Không thể lưu thông tin upload vào localStorage:", storageErr);
      }

      if (typeof markUploadNotified === "function") {
        markUploadNotified(uploadId);
      }
      isApplyingRemoteAuditFile = true;

      auditDbRef
        .set({
          uploadId,
          uploadedBy: AUDIT_CLIENT_ID,
          fileName: file.name,
          updatedAt: uploadTimestamp,
          uploadedAt: uploadTimestamp,
          uploadedAtFormatted,
          items: linesList
        })
        .then(() => {
          if (typeof markUploadNotified === "function") {
            markUploadNotified(uploadId);
          }
          if (typeof showResetShiftToast === "function") {
            showResetShiftToast(file.name, uploadedAtFormatted);
          }
        })
        .catch((err) => {
          console.error("Lỗi đẩy file lên Firebase:", err);
          alert("Đã nạp trên máy này nhưng chưa gửi được lên cloud: " + err.message);
        })
        .finally(() => {
          setTimeout(() => {
            isApplyingRemoteAuditFile = false;
          }, 300);
        });
    }
  };

  if (isExcel) {
    reader.readAsArrayBuffer(file);
  } else {
    reader.readAsText(file, "utf-8");
  }

  event.target.value = "";
}

const STORAGE_KEY_LAST_RESET_UPLOAD_TIME = "greenlara_last_reset_upload_time";
const STORAGE_KEY_LAST_RESET_UPLOAD_KEY = "greenlara_last_reset_upload_key";

let latestRemoteUploadInfo = {
  uploadId: "",
  fileName: "",
  uploadedAtFormatted: "",
  uploadKey: ""
};

function formatDateTimeVN(dateObj = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  const day = pad(dateObj.getDate());
  const month = pad(dateObj.getMonth() + 1);
  const year = dateObj.getFullYear();
  const hours = pad(dateObj.getHours());
  const minutes = pad(dateObj.getMinutes());
  const seconds = pad(dateObj.getSeconds());
  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
}

function buildUploadKey(uploadedAtFormatted, uploadId) {
  if (!uploadedAtFormatted && !uploadId) return "";
  return `${uploadedAtFormatted || ""}|${uploadId || ""}`;
}

function getLastResetUploadKey() {
  try {
    return localStorage.getItem(STORAGE_KEY_LAST_RESET_UPLOAD_KEY) || "";
  } catch (e) {
    return "";
  }
}

function saveLastResetUploadToStorage(uploadKey, uploadedAtFormatted) {
  try {
    if (uploadKey) {
      localStorage.setItem(STORAGE_KEY_LAST_RESET_UPLOAD_KEY, uploadKey);
    }
    if (uploadedAtFormatted) {
      localStorage.setItem(STORAGE_KEY_LAST_RESET_UPLOAD_TIME, uploadedAtFormatted);
    }
  } catch (e) {
    console.warn("Không thể lưu thời gian reset ca vào localStorage:", e);
  }
}

function checkAndEnforceShiftResetOnLoad() {
  // Chưa có thông tin upload nào trên Firebase thì chưa cần bắt reset
  if (!latestRemoteUploadInfo.uploadKey) return;

  const lastResetKey = getLastResetUploadKey();

  // Chưa từng reset ca trong localStorage (lần đầu vào trang)
  // HOẶC lần cuối reset ca không khớp với lần upload mới nhất trên Firebase
  if (!lastResetKey || lastResetKey !== latestRemoteUploadInfo.uploadKey) {
    if (typeof showResetShiftToast === "function") {
      showResetShiftToast(
        latestRemoteUploadInfo.fileName || "file kiểm kê mới",
        latestRemoteUploadInfo.uploadedAtFormatted
      );
    }
  }
}

function showShiftRefreshedToast(message = "Đã làm mới ca kiểm kê thành công.") {
  const container =
    typeof ensureAuditToastContainer === "function"
      ? ensureAuditToastContainer()
      : document.getElementById("auditToastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "audit-reset-toast audit-reset-toast--confirmed";
  toast.setAttribute("role", "status");

  const safeMsg = String(message)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  toast.innerHTML = `
    <div class="audit-reset-toast__content">
      <div class="audit-reset-toast__title">Đã làm mới ca</div>
      <div class="audit-reset-toast__desc">${safeMsg}</div>
    </div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2600);
}

function openResetShiftConfirmModal(onConfirm) {
  const existing = document.getElementById("auditResetConfirmBackdrop");
  if (existing) existing.remove();

  const backdrop = document.createElement("div");
  backdrop.id = "auditResetConfirmBackdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 100000;
    background: rgba(10, 20, 15, 0.58);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    animation: auditFadeIn 0.14s ease-out;
  `;

  const card = document.createElement("div");
  card.style.cssText = `
    width: 100%;
    max-width: 420px;
    background: #ffffff;
    color: #13241a;
    border-radius: 16px;
    padding: 22px 24px;
    box-shadow: 0 22px 50px rgba(0, 0, 0, 0.28);
    border: 1px solid #e2ece6;
    font-family: inherit;
    display: flex;
    flex-direction: column;
    gap: 14px;
  `;

  card.innerHTML = `
    <div style="display:flex;align-items:flex-start;gap:12px;">
      <div style="
        width:38px;height:38px;border-radius:10px;flex-shrink:0;
        background:#fef2f2;color:#dc2626;border:1px solid #fecaca;
        display:flex;align-items:center;justify-content:center;
        font-weight:800;font-size:18px;line-height:1;
      ">!</div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:16px;font-weight:700;color:#0f2217;line-height:1.35;">
          Xác nhận làm mới ca kiểm kê?
        </div>
        <div style="font-size:13.5px;color:#4b5e53;line-height:1.5;margin-top:5px;">
          Toàn bộ <strong>bảng tổng hợp kiểm kê</strong>, <strong>nhãn hộp đã quét</strong> và <strong>lịch sử chống trùng</strong> của ca hiện tại sẽ được xóa để bắt đầu ca mới.
        </div>
      </div>
    </div>
    <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:4px;">
      <button type="button" data-action="cancel" style="
        padding:9px 16px;border-radius:9px;border:1px solid #d1dbd5;
        background:#f8faf9;color:#26382e;font-weight:600;font-size:13.5px;
        cursor:pointer;font-family:inherit;
      ">Hủy bỏ</button>
      <button type="button" data-action="confirm" style="
        padding:9px 18px;border-radius:9px;border:none;
        background:#15803d;color:#ffffff;font-weight:700;font-size:13.5px;
        cursor:pointer;font-family:inherit;box-shadow:0 4px 12px rgba(21,128,61,0.25);
      ">Làm mới ca</button>
    </div>
  `;

  backdrop.appendChild(card);
  document.body.appendChild(backdrop);

  const cancelBtn = card.querySelector('[data-action="cancel"]');
  const confirmBtn = card.querySelector('[data-action="confirm"]');

  const closeModal = () => {
    document.removeEventListener("keydown", handleKeyDown);
    backdrop.remove();
  };

  const handleConfirm = () => {
    closeModal();
    if (typeof onConfirm === "function") {
      onConfirm();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleConfirm();
    }
  };

  cancelBtn.addEventListener("click", closeModal);
  confirmBtn.addEventListener("click", handleConfirm);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", handleKeyDown);

  setTimeout(() => confirmBtn.focus(), 10);
}

function updateImportedBadge() {
  const badge = document.getElementById("importedSkuCountBadge");
  if (!badge) return;

  const count = Object.keys(importedTargets || {}).length;
  const fileName =
    (typeof importedFileName !== "undefined" && importedFileName) ||
    localStorage.getItem("greenlara_audit_file_name") ||
    "";

  badge.textContent = fileName
    ? `${count} dòng (${fileName})`
    : `${count} dòng file`;
}

function loadSavedInventory() {
    try {
        const savedRows = localStorage.getItem(STORAGE_KEY_COMMITTED);
        if (savedRows) committedRows = JSON.parse(savedRows) || [];
        const savedIds = localStorage.getItem(STORAGE_KEY_SCANNED_IDS);
        if (savedIds) allSessionUniqueCodes = new Set(JSON.parse(savedIds) || []);
        const savedTargets = localStorage.getItem(STORAGE_KEY_IMPORTED_TARGETS);
        if (savedTargets) importedTargets = JSON.parse(savedTargets) || {};
        const savedBrand = localStorage.getItem(STORAGE_KEY_AUDIT_BRAND);
        if (savedBrand && ["ALL", "SA", "BE"].includes(savedBrand)) {
            selectedAuditBrand = savedBrand;
        }
        const savedPreBox = localStorage.getItem(STORAGE_KEY_PRE_BOX_LABELS);
        if (savedPreBox) preScannedBoxLabels = JSON.parse(savedPreBox) || [];
    } catch (e) {
        console.warn("Could not load saved inventory:", e);
    }
    ["ALL", "SA", "BE"].forEach(b => {
        const btn = document.getElementById("brandBtn" + b);
        if (btn) btn.classList.toggle("active", b === selectedAuditBrand);
    });
    updateImportedBadge();
    renderPreBoxBatch();
    renderCommittedSummary();
}

function saveInventoryToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY_COMMITTED, JSON.stringify(committedRows));
        localStorage.setItem(STORAGE_KEY_SCANNED_IDS, JSON.stringify(Array.from(allSessionUniqueCodes)));
        localStorage.setItem(STORAGE_KEY_IMPORTED_TARGETS, JSON.stringify(importedTargets));
        localStorage.setItem(STORAGE_KEY_AUDIT_BRAND, selectedAuditBrand);
        localStorage.setItem(STORAGE_KEY_PRE_BOX_LABELS, JSON.stringify(preScannedBoxLabels));
    } catch (e) {
        console.warn("Could not save inventory:", e);
    }
}

function updateCountVerifyUI() {
    const vSku = document.getElementById("countVerifySku");
    const v1 = document.getElementById("countVerify1");
    const v2 = document.getElementById("countVerify2");
    const v3 = document.getElementById("countVerify3");
    const badgeEl = document.getElementById("cockpitSkuBadge");

    if (!lockedTargetSku) {
        vSku.textContent = "Chờ quét mã đầu";
        v1.textContent = "—";
        v2.textContent = "—";
        v3.textContent = "—";
        badgeEl.textContent = "CHỜ QUÉT MÃ ĐẦU";
        updateCounterDisplay();
        return;
    }

    const parsed = parseSkuCode(lockedTargetSku);
    vSku.textContent = lockedTargetSku;
    badgeEl.textContent = "SKU CHUẨN: " + lockedTargetSku;

    if (parsed.valid) {
        v1.textContent = parsed.line1;
        v2.textContent = parsed.line2;
        v3.textContent = parsed.line3;
    } else {
        v1.textContent = "—";
        v2.textContent = "—";
        v3.textContent = "—";
    }
    updateCounterDisplay();
}

function updateCounterDisplay() {
    const totalPieces = currentBoxPieces + currentSinglePieces;
    document.getElementById("counterHeroNum").textContent = `${totalPieces}`;
    document.getElementById("statBoxCount").textContent = `Box: ${currentBoxCount} (${currentBoxPieces})`;
    document.getElementById("statSingleCount").textContent = `Lẻ: ${currentSinglePieces}`;
    document.getElementById("scanStatsSummary").textContent =
        `Trùng: ${currentDuplicateCount} • Sai: ${currentWrongSkuCount}`;

    const codeLbl = document.getElementById("liveTargetCodeLbl");
    const expEl = document.getElementById("liveTargetExpected");
    const boxLblEl = document.getElementById("liveTargetBoxLabel");
    const scEl = document.getElementById("liveTargetScanned");
    const diffEl = document.getElementById("liveTargetDiff");

    const noticeEl = document.getElementById("activePreBoxNotice");
    const noticeTxt = document.getElementById("activePreBoxNoticeText");
    const noticeCode = document.getElementById("activePreBoxNoticeCode");

    if (!lockedTargetSku) {
        codeLbl.textContent = selectedAuditBrand === "ALL" ? "TẤT CẢ MÃ" : selectedAuditBrand;
        expEl.textContent = "—";
        boxLblEl.textContent = "0";
        scEl.textContent = "0";
        diffEl.textContent = "—";
        diffEl.className = "u-metric-val";
        if (noticeEl) noticeEl.style.display = "none";
        return;
    }

    const preBoxPieces = getPreBoxPiecesForSku(lockedTargetSku, selectedAuditBrand);
    const preBoxCount = getPreBoxCountForSku(lockedTargetSku, selectedAuditBrand);
    const combinedPieces = totalPieces + preBoxPieces;
    const displayCode = getDisplayCodeWithBrand(lockedTargetSku);
    const expected = getExpectedQtyForSku(lockedTargetSku);
    codeLbl.textContent = displayCode;
    boxLblEl.textContent = `${preBoxPieces}`;
    scEl.textContent = `${totalPieces}`;

    if (noticeEl) {
        if (preBoxPieces > 0) {
            noticeEl.style.display = "flex";
            noticeTxt.textContent = `Đã cộng sẵn ${preBoxPieces} miếng (${preBoxCount} Nhãn Hộp)`;
            noticeCode.textContent = displayCode;
        } else {
            noticeEl.style.display = "none";
        }
    }

    if (expected === null || expected === undefined) {
        expEl.textContent = "—";
        diffEl.textContent = "—";
        diffEl.className = "u-metric-val";
    } else {
        const diff = combinedPieces - expected;
        expEl.textContent = `${expected}`;
        diffEl.textContent = diff === 0 ? "0" : (diff > 0 ? `+${diff}` : `${diff}`);
        diffEl.className = "u-metric-val " + getDiffClass(diff);
    }
}

function getFeedbackSvg(type) {
    if (type === "ok") {
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    }
    if (type === "warn") {
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    }
    if (type === "alert") {
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
    }
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
}

function setScanFeedback(cssClass, iconType, message) {
    const box = document.getElementById("scanFeedback");
    box.className = "scan-feedback " + cssClass;
    box.innerHTML = `${getFeedbackSvg(iconType)}<span>${esc(message)}</span>`;
}

function parseScannedQr(rawCode) {
    const clean = rawCode.trim().toUpperCase();

    const boxLabelMatch = clean.match(/^BOXLAB-(SA|BE)-([A-Z]{3}\d{4})-(\d+)-[A-Z0-9]{4,12}$/);
    if (boxLabelMatch) {
        return {
            valid: true,
            kind: "boxlabel",
            fullCode: clean,
            brand: boxLabelMatch[1],
            sku: boxLabelMatch[2],
            addQty: parseInt(boxLabelMatch[3], 10) || 0,
            hasUniqueId: true
        };
    }

    const boxMatch = clean.match(/^BOX-([A-Z]{3}\d{4})-(\d+)-[A-Z0-9]{4,12}$/);
    if (boxMatch) {
        return {
            valid: true,
            kind: "box",
            fullCode: clean,
            sku: boxMatch[1],
            addQty: parseInt(boxMatch[2], 10) || 50,
            hasUniqueId: true
        };
    }

    const singleMatch = clean.match(/^GLR-([A-Z]{3}\d{4})-[A-Z0-9]{4,12}$/);
    if (singleMatch) {
        return {
            valid: true,
            kind: "single",
            fullCode: clean,
            sku: singleMatch[1],
            addQty: 1,
            hasUniqueId: true
        };
    }

    const brandMatch = clean.match(/^(?:SA|BE)-([A-Z]{3}\d{4})$/);
    if (brandMatch) {
        return { valid: true, kind: "single", fullCode: clean, sku: brandMatch[1], addQty: 1, hasUniqueId: false };
    }

    const plainSkuMatch = clean.match(/^([A-Z]{3}\d{4})$/);
    if (plainSkuMatch) {
        return { valid: true, kind: "single", fullCode: clean, sku: plainSkuMatch[1], addQty: 1, hasUniqueId: false };
    }

    return { valid: false, fullCode: clean, sku: null };
}

function handleQrScan(rawValue) {
    const clean = rawValue.trim().toUpperCase();
    if (!clean) return;

    const parsed = parseScannedQr(clean);

    if (!parsed.valid) {
        currentWrongSkuCount++;
        playBeep("error");
        setScanFeedback("err-wrong", "alert", `Sai định dạng mã: "${clean}"`);
        addCurrentScanLog(clean, "—", "err", "Sai mã");
        updateCounterDisplay();
        return;
    }

    // Nhãn Hộp (BOXLAB-SA/BE-SKU-SL-XXXXXX): quét ghi nhận trước theo Thương hiệu + SKU, không khóa phiên đếm lẻ
    if (parsed.kind === "boxlabel") {
        if (allSessionUniqueCodes.has(parsed.fullCode)) {
            currentDuplicateCount++;
            playBeep("duplicate");
            setScanFeedback("warn-dup", "warn", `Trùng QR Nhãn Hộp! [${parsed.fullCode}] đã quét trước đó.`);
            addCurrentScanLog(clean, "0", "dup", "Trùng Hộp");
            updateCounterDisplay();
            return;
        }
        allSessionUniqueCodes.add(parsed.fullCode);
        preScannedBoxLabels.unshift({
            id: Date.now() + Math.floor(Math.random() * 1000),
            fullCode: parsed.fullCode,
            brand: parsed.brand,
            sku: parsed.sku,
            fullLabel: `${parsed.brand}-${parsed.sku}`,
            qty: parsed.addQty
        });
        saveInventoryToStorage();
        renderPreBoxBatch();
        updateCounterDisplay();
        playBeep("box");
        const brandTotalForSku = getPreBoxPiecesForSku(parsed.sku, parsed.brand);
        setScanFeedback("ok", "ok", `Đã quét Nhãn Hộp [${parsed.brand}-${parsed.sku}: +${parsed.addQty}] → Tổng Nhãn Hộp mã này: ${brandTotalForSku}`);
        addCurrentScanLog(clean, `+${parsed.addQty}`, "box", `Hộp ${parsed.brand}`);
        return;
    }

    if (!lockedTargetSku) {
        lockedTargetSku = parsed.sku;
        updateCountVerifyUI();
    }

    if (parsed.sku !== lockedTargetSku) {
        currentWrongSkuCount++;
        playBeep("error");
        setScanFeedback("err-wrong", "alert", `Sai SKU! Đang đếm [${lockedTargetSku}] nhưng bắn nhầm [${parsed.sku}]`);
        addCurrentScanLog(clean, "0", "err", "Sai " + parsed.sku);
        updateCounterDisplay();
        return;
    }

    if (parsed.hasUniqueId && allSessionUniqueCodes.has(parsed.fullCode)) {
        currentDuplicateCount++;
        playBeep("duplicate");
        setScanFeedback("warn-dup", "warn", `Trùng mã QR! [${parsed.fullCode}] đã đếm trước đó.`);
        addCurrentScanLog(clean, "0", "dup", "Trùng QR");
        updateCounterDisplay();
        return;
    }

    if (parsed.hasUniqueId) {
        allSessionUniqueCodes.add(parsed.fullCode);
        saveInventoryToStorage();
    }

    if (parsed.kind === "box") {
        currentBoxCount++;
        currentBoxPieces += parsed.addQty;
        playBeep("box");
    } else {
        currentSinglePieces += parsed.addQty;
        playBeep("ok");
    }

    const totalNow = currentBoxPieces + currentSinglePieces;
    const typeLabel = parsed.kind === "box" ? `QR Box (+${parsed.addQty})` : "Tem lẻ (+1)";

    setScanFeedback("ok", "ok", `${typeLabel} → Tổng [${lockedTargetSku}]: ${totalNow}`);
    addCurrentScanLog(clean, `+${parsed.addQty}`, parsed.kind === "box" ? "box" : "ok", parsed.kind === "box" ? "QR Box" : "Tem lẻ");
    updateCounterDisplay();
}


function addCurrentScanLog(code, addText, statusType, statusLabel) {
    currentScanLogs.unshift({ code, addText, statusType, statusLabel });
    if (currentScanLogs.length > 150) currentScanLogs.pop();
    renderCurrentScanLogs();
}

function renderCurrentScanLogs() {
    const tbody = document.getElementById("scanHistoryBody");
    if (currentScanLogs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--text-muted); padding: 28px;">Chưa có lượt quét nào trong phiên.</td></tr>`;
        return;
    }

    tbody.innerHTML = currentScanLogs.map(item => {
        let badgeClass = "tag-ok";
        if (item.statusType === "box") badgeClass = "tag-box";
        if (item.statusType === "dup") badgeClass = "tag-dup";
        if (item.statusType === "err") badgeClass = "tag-err";

        return `
            <tr>
                <td class="mono" style="font-weight: 600; font-size: 11.5px;">${esc(item.code)}</td>
                <td class="num-tabular"><b style="color: ${item.addText === '0' ? 'var(--text-muted)' : 'var(--accent-primary)'};">${esc(item.addText)}</b></td>
                <td><span class="status-tag ${badgeClass}">${esc(item.statusLabel)}</span></td>
            </tr>
        `;
    }).join("");
}

function clearActiveCounters() {
    lockedTargetSku = "";
    currentBoxCount = 0;
    currentBoxPieces = 0;
    currentSinglePieces = 0;
    currentDuplicateCount = 0;
    currentWrongSkuCount = 0;
    currentScanLogs = [];
    document.getElementById("qrScannerInput").value = "";
    updateCountVerifyUI();
    renderCurrentScanLogs();
}

function commitCurrentSkuSession() {
    const totalPieces = currentBoxPieces + currentSinglePieces;
    if (!lockedTargetSku || totalPieces === 0) {
        alert("Chưa có dữ liệu hợp lệ nào để chốt. Hãy quét ít nhất 1 mã QR trước.");
        document.getElementById("qrScannerInput").focus();
        return;
    }

    const parsed = parseSkuCode(lockedTargetSku);
    const desc = parsed.valid ? `${parsed.line1} • ${parsed.line2} • ${parsed.line3}` : "SKU ngoài danh mục";
    const nowTime = new Date().toLocaleTimeString("vi-VN", { hour12: false });
    const brandCode = (selectedAuditBrand === "SA" || selectedAuditBrand === "BE") ? selectedAuditBrand : "ALL";
    const preBoxCnt = getPreBoxCountForSku(lockedTargetSku, brandCode);
    const preBoxPcs = getPreBoxPiecesForSku(lockedTargetSku, brandCode);
    const finalTotalPieces = totalPieces + preBoxPcs;
    const expectedQty = getExpectedQtyForSku(lockedTargetSku, brandCode);
    const diffQty = (expectedQty !== null && expectedQty !== undefined) ? (finalTotalPieces - expectedQty) : null;

    if (preBoxCnt > 0) {
        preScannedBoxLabels = preScannedBoxLabels.filter(
            x => !(x.sku === lockedTargetSku && (brandCode === "ALL" || x.brand === brandCode))
        );
        renderPreBoxBatch();
    }

    committedRows.unshift({
        id: Date.now(),
        sku: lockedTargetSku,
        brand: brandCode,
        displayCode: getDisplayCodeWithBrand(lockedTargetSku, brandCode),
        desc,
        boxLabelCount: preBoxCnt,
        boxLabelPieces: preBoxPcs,
        scannedPieces: totalPieces,
        boxCount: currentBoxCount,
        boxPieces: currentBoxPieces,
        singlePieces: currentSinglePieces,
        expectedQty,
        totalPieces: finalTotalPieces,
        diffQty,
        time: nowTime
    });

    saveInventoryToStorage();
    renderCommittedSummary();

    const finishedSku = lockedTargetSku;
    clearActiveCounters();
    playBeep("ok");
    setScanFeedback("ok", "ok", `Đã chốt [${finishedSku}: ${totalPieces}]. Sẵn sàng quét mã mới!`);
    document.getElementById("qrScannerInput").focus();
}

function resetCurrentSkuOnly() {
    if (!lockedTargetSku && currentDuplicateCount === 0 && currentWrongSkuCount === 0) {
        document.getElementById("qrScannerInput").focus();
        return;
    }
    if (!confirm("Hủy bộ đếm của mã đang quét dở này? (Các mã đã chốt ở cột phải vẫn giữ nguyên)")) return;

    currentScanLogs.forEach(log => {
        if (log.statusType === "ok" || log.statusType === "box") {
            allSessionUniqueCodes.delete(log.code);
        }
    });
    saveInventoryToStorage();

    clearActiveCounters();
    setScanFeedback("", "info", "Đã hủy mã đang đếm. Mời bắn mã QR đầu tiên của lô mới.");
    document.getElementById("qrScannerInput").focus();
}

function getFilteredCommittedRows() {
    if (selectedAuditBrand === "SA" || selectedAuditBrand === "BE") {
        return committedRows.filter(r => (r.brand || "ALL") === selectedAuditBrand);
    }
    return committedRows;
}

function renderCommittedSummary() {
    const tbody = document.getElementById("committedSummaryBody");
    const visibleRows = getFilteredCommittedRows();
    document.getElementById("totalCommittedSkuBadge").textContent = `${visibleRows.length} mã`;
    document.getElementById("kpiBrandLbl").textContent = selectedAuditBrand === "ALL" ? "Tất cả" : selectedAuditBrand;

    let sumExpected = 0;
    Object.entries(importedTargets).forEach(([k, v]) => {
        if (selectedAuditBrand === "ALL" || k.startsWith(selectedAuditBrand + "-")) {
            sumExpected += (Number(v) || 0);
        }
    });
    const sumActual = visibleRows.reduce((acc, r) => acc + (Number(r.totalPieces) || 0), 0);
    const sumDiff = sumActual - sumExpected;

    const kpiExpEl = document.getElementById("kpiTotalExpected");
    const kpiActEl = document.getElementById("kpiTotalActual");
    const kpiDiffEl = document.getElementById("kpiTotalDiff");
    if (kpiExpEl) kpiExpEl.textContent = `${sumExpected}`;
    if (kpiActEl) kpiActEl.textContent = `${sumActual}`;
    if (kpiDiffEl) {
        kpiDiffEl.textContent = sumDiff === 0 ? "0" : (sumDiff > 0 ? `+${sumDiff}` : `${sumDiff}`);
        kpiDiffEl.className = "kpi-mini-val " + getDiffClass(sumDiff);
    }

    if (visibleRows.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 42px;">
                    Chưa có mã nào được chốt cho lựa chọn <b>${esc(selectedAuditBrand)}</b>.<br>Đếm xong 1 mã, bấm <b>Chốt Mã</b> hoặc nhấn <b>Enter</b> để lưu sang đây.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = visibleRows.map(row => {
        const expVal = (row.expectedQty !== null && row.expectedQty !== undefined) ? row.expectedQty : getExpectedQtyForSku(row.sku, row.brand);
        const hasExp = (expVal !== null && expVal !== undefined);
        const diffVal = hasExp ? (row.totalPieces - expVal) : null;
        const codeText = row.displayCode || row.sku;
        const boxLblPcs = Number(row.boxLabelPieces) || 0;
        const scannedPcs = (row.scannedPieces !== undefined && row.scannedPieces !== null) ? row.scannedPieces : (row.totalPieces - boxLblPcs);

        return `
            <tr>
                <td>
                    <div class="mono" style="font-weight: 800; color: var(--accent-primary); font-size: 13px;">${esc(codeText)} <span style="font-weight: 400; color: var(--text-muted); font-size: 11px;">(${esc(row.time)})</span></div>
                    <div style="font-size: 11.5px; color: var(--text-secondary); margin-top: 2px;">${esc(row.desc)} • <span class="num-tabular">${row.boxCount} Box / ${row.singlePieces} Lẻ</span></div>
                </td>
                <td class="num-tabular" style="text-align: right; font-weight: 700; color: var(--text-secondary);">${hasExp ? expVal : "—"}</td>
                <td class="num-tabular" style="text-align: right; font-weight: 700; color: var(--accent-primary);">${boxLblPcs}</td>
                <td class="num-tabular" style="text-align: right; font-weight: 700; color: var(--text-primary);">${scannedPcs}</td>
                <td class="num-tabular" style="text-align: right;"><b style="font-size: 14px; color: var(--text-primary);">${row.totalPieces}</b></td>
                <td class="num-tabular ${getDiffClass(diffVal)}" style="text-align: right; font-weight: 800; font-size: 12.5px;">${hasExp ? (diffVal === 0 ? "0" : (diffVal > 0 ? "+" + diffVal : diffVal)) : "—"}</td>
                <td>
                    <button class="icon-del-btn" title="Xóa dòng" onclick="deleteCommittedRow(${row.id})">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

function deleteCommittedRow(rowId) {
    if (!confirm("Xóa dòng kiểm kê này khỏi bảng tổng hợp?")) return;
    committedRows = committedRows.filter(r => r.id !== rowId);
    saveInventoryToStorage();
    renderCommittedSummary();
}

function executeClearCommittedData() {
  committedRows = [];
  preScannedBoxLabels = [];
  allSessionUniqueCodes.clear();
  saveInventoryToStorage();
  renderPreBoxBatch();
  renderCommittedSummary();
  clearActiveCounters();
  setScanFeedback("", "info", "Đã làm mới toàn bộ ca kiểm kê.");

  const currentUploadId =
    (typeof latestRemoteUploadInfo !== "undefined" && latestRemoteUploadInfo.uploadId) ||
    localStorage.getItem("greenlara_latest_audit_upload_id") ||
    "";

  const currentUploadTime =
    (typeof latestRemoteUploadInfo !== "undefined" && latestRemoteUploadInfo.uploadedAtFormatted) ||
    localStorage.getItem("greenlara_latest_uploaded_at_formatted") ||
    "";

  const currentUploadKey =
    (typeof latestRemoteUploadInfo !== "undefined" && latestRemoteUploadInfo.uploadKey) ||
    (typeof buildUploadKey === "function"
      ? buildUploadKey(currentUploadTime, currentUploadId)
      : currentUploadTime || currentUploadId
        ? `${currentUploadTime}|${currentUploadId}`
        : "");

  if (typeof saveLastResetUploadToStorage === "function" && currentUploadKey) {
    saveLastResetUploadToStorage(currentUploadKey, currentUploadTime);
  } else {
    try {
      if (currentUploadKey) {
        localStorage.setItem("greenlara_last_reset_upload_key", currentUploadKey);
      }
      if (currentUploadTime) {
        localStorage.setItem("greenlara_last_reset_upload_time", currentUploadTime);
      }
      if (currentUploadId) {
        localStorage.setItem("greenlara_last_reset_upload_id", currentUploadId);
      }
    } catch (storageErr) {
      console.warn("Không thể lưu mốc reset ca vào localStorage:", storageErr);
    }
  }

  if (typeof clearResetShiftToast === "function") {
    clearResetShiftToast();
  }

  if (typeof showShiftRefreshedToast === "function") {
    showShiftRefreshedToast("Ca hiện tại đã được làm mới, sẵn sàng kiểm kê.");
  }
}

function clearAllCommittedData() {
  const hasAnyData =
    committedRows.length > 0 ||
    allSessionUniqueCodes.size > 0 ||
    preScannedBoxLabels.length > 0;

  if (!hasAnyData) {
    executeClearCommittedData();
    return;
  }

  openResetShiftConfirmModal(() => {
    executeClearCommittedData();
  });
}

function copyInventorySummary() {
    const rowsToCopy = getFilteredCommittedRows();
    if (rowsToCopy.length === 0) {
        alert("Chưa có dữ liệu đã chốt để copy.");
        return;
    }
    const header = "STT	Mã Thương Hiệu - SKU	Thông tin sản phẩm	SL File	SL Nhãn Hộp	SL Quét Box/Lẻ	Tổng Thực Tế	Chênh Lệch	Số Box	Số Lẻ	Giờ Chốt";
    const lines = rowsToCopy.map((r, i) => {
        const expVal = (r.expectedQty !== null && r.expectedQty !== undefined) ? r.expectedQty : "";
        const boxLblPcs = Number(r.boxLabelPieces) || 0;
        const scannedPcs = (r.scannedPieces !== undefined && r.scannedPieces !== null) ? r.scannedPieces : (r.totalPieces - boxLblPcs);
        const diffVal = expVal !== "" ? (r.totalPieces - expVal) : "";
        return `${rowsToCopy.length - i}	${r.displayCode || r.sku}	${r.desc}	${expVal}	${boxLblPcs}	${scannedPcs}	${r.totalPieces}	${diffVal}	${r.boxCount}	${r.singlePieces}	${r.time}`;
    });
    const tsv = [header, ...lines].join("\n");
    navigator.clipboard.writeText(tsv).then(() => {
        alert("Đã copy bảng tổng hợp! Mở Google Sheets hoặc Excel và bấm Ctrl+V để dán.");
    }).catch(() => {
        alert("Trình duyệt chặn copy tự động. Vui lòng dùng nút Xuất Excel (.CSV).");
    });
}

function exportInventoryCsv() {
    const rowsToExport = getFilteredCommittedRows();
    if (rowsToExport.length === 0) {
        alert("Chưa có dữ liệu đã chốt để xuất file.");
        return;
    }
    const header = ["STT", "Ma Thuong Hieu - SKU", "Thong tin san pham", "SL File", "SL Nhan Hop", "SL Quet Box/Le", "Tong Thuc Te", "Chenh Lech", "So Box", "So Mieng Box", "So Le", "Gio Chot"];
    const rows = rowsToExport.map((r, i) => {
        const expVal = (r.expectedQty !== null && r.expectedQty !== undefined) ? r.expectedQty : "";
        const boxLblPcs = Number(r.boxLabelPieces) || 0;
        const scannedPcs = (r.scannedPieces !== undefined && r.scannedPieces !== null) ? r.scannedPieces : (r.totalPieces - boxLblPcs);
        const diffVal = expVal !== "" ? (r.totalPieces - expVal) : "";
        return [
            rowsToExport.length - i,
            r.displayCode || r.sku,
            `"${r.desc.replace(/"/g, '""')}"`,
            expVal,
            boxLblPcs,
            scannedPcs,
            r.totalPieces,
            diffVal,
            r.boxCount,
            r.boxPieces,
            r.singlePieces,
            r.time
        ];
    });
    const csvContent = "﻿" + [header.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `KiemKe_GreenLara_${selectedAuditBrand}_${dateStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

/* =====================================================
   5. QUẢN LÝ NHÃN HỘP QUÉT TRƯỚC (PRE-SCAN BOX LABELS)
===================================================== */
function getPreBoxPiecesForSku(sku, brandCode) {
    return preScannedBoxLabels
        .filter(item => item.sku === sku && (!brandCode || brandCode === "ALL" || item.brand === brandCode))
        .reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
}

function getPreBoxCountForSku(sku, brandCode) {
    return preScannedBoxLabels
        .filter(item => item.sku === sku && (!brandCode || brandCode === "ALL" || item.brand === brandCode))
        .length;
}

function renderPreBoxBatch() {
    const badge = document.getElementById("boxBatchTotalBadge");
    const listEl = document.getElementById("preBoxChipsList");
    const brandLbl = document.getElementById("preBoxBrandFilterLbl");
    if (brandLbl) brandLbl.textContent = selectedAuditBrand === "ALL" ? "Tất cả" : selectedAuditBrand;

    const filtered = preScannedBoxLabels.filter(
        x => selectedAuditBrand === "ALL" || x.brand === selectedAuditBrand
    );
    const totalBoxes = filtered.length;
    const totalPieces = filtered.reduce((s, x) => s + (Number(x.qty) || 0), 0);

    if (badge) badge.textContent = `${totalBoxes} hộp • ${totalPieces} miếng`;
    if (!listEl) return;

    if (totalBoxes === 0) {
        listEl.innerHTML = `<span style="font-size: 11px; color: var(--text-muted);">Bắn QR trên Nhãn Hộp vào ô quét phía trên để ghi nhận trước cho <b>${esc(selectedAuditBrand)}</b>.</span>`;
        return;
    }

    listEl.innerHTML = filtered.map(item => `
        <span class="box-chip mono">
            <span>${esc(item.fullLabel)} (SL:${esc(item.qty)})</span>
            <button type="button" title="Xóa nhãn hộp" onclick="removePreBoxLabel(${item.id})">×</button>
        </span>
    `).join("");
}

function removePreBoxLabel(id) {
    const target = preScannedBoxLabels.find(x => x.id === id);
    if (target && target.fullCode) {
        allSessionUniqueCodes.delete(target.fullCode);
    }
    preScannedBoxLabels = preScannedBoxLabels.filter(x => x.id !== id);
    saveInventoryToStorage();
    renderPreBoxBatch();
    updateCounterDisplay();
}

function togglePreBoxPopover(e) {
    if (e) e.stopPropagation();
    const pop = document.getElementById("preBoxPopover");
    if (pop) pop.classList.toggle("open");
}

function closePreBoxPopover() {
    const pop = document.getElementById("preBoxPopover");
    if (pop) pop.classList.remove("open");
    document.getElementById("qrScannerInput").focus();
}

/* =====================================================
   6. SỰ KIỆN BÀN PHÍM & MÁY QUÉT QR
===================================================== */
const scannerInputEl = document.getElementById("qrScannerInput");
let scanAutoTimer = null;

scannerInputEl.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        e.preventDefault();
        clearTimeout(scanAutoTimer);
        const val = scannerInputEl.value.trim();
        if (val) {
            scannerInputEl.value = "";
            handleQrScan(val);
        } else if (lockedTargetSku && (currentBoxPieces + currentSinglePieces) > 0) {
            commitCurrentSkuSession();
        }
    }
});

scannerInputEl.addEventListener("input", function() {
    clearTimeout(scanAutoTimer);
    const val = scannerInputEl.value.trim();
    if (/^(?:GLR-[A-Z]{3}\d{4}-[A-Z0-9]{8}|BOX-[A-Z]{3}\d{4}-\d+-[A-Z0-9]{6}|BOXLAB-(?:SA|BE)-[A-Z]{3}\d{4}-\d+-[A-Z0-9]{6})$/i.test(val)) {
        scanAutoTimer = setTimeout(() => {
            const currentVal = scannerInputEl.value;
            scannerInputEl.value = "";
            handleQrScan(currentVal);
        }, 120);
    }
});

document.addEventListener("keydown", function(e) {
    if (e.key !== "Enter") return;
    if (activeStation !== "audit") return;
    const modal = document.getElementById("pasteImportModal");
    if (modal && modal.classList.contains("open")) return;
    const active = document.activeElement;
    if (active === scannerInputEl) return;
    if (active && (active.tagName === "TEXTAREA" || active.tagName === "SELECT" || active.tagName === "BUTTON")) return;
    if (lockedTargetSku && (currentBoxPieces + currentSinglePieces) > 0) {
        e.preventDefault();
        commitCurrentSkuSession();
    }
});

document.addEventListener("click", function() {
    const pop = document.getElementById("preBoxPopover");
    if (pop && pop.classList.contains("open")) {
        pop.classList.remove("open");
    }
});

// =========================================================
// ĐỒNG BỘ FILE KIỂM KÊ QUA FIREBASE REALTIME DATABASE
// =========================================================
const firebaseConfig = {
  apiKey: "AIzaSyDUXGoGLD-H-vVX013cwn8EEkL0Xp4LKRU",
  authDomain: "greenlara-69bf5.firebaseapp.com",
  databaseURL: "https://greenlara-69bf5-default-rtdb.firebaseio.com/",
  projectId: "greenlara-69bf5",
  storageBucket: "greenlara-69bf5.firebasestorage.app",
  messagingSenderId: "998835137206",
  appId: "1:998835137206:web:297fd6f8671e42462c1417",
  measurementId: "G-EFB90BRV1M"
};

let auditDbRef = null;
let isApplyingRemoteAuditFile = false;

if (typeof firebase !== "undefined") {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  auditDbRef = firebase.database().ref("greenlara_warehouse/shared_audit_file");
}

function extractAuditItemsFromRows(rows) {
  let skuColIdx = 0; // Cột A: MÃ SẢN PHẨM
  let qtyColIdx = 5; // Cột F: TỒN KHO
  let startRow = 0;

  for (let r = 0; r < Math.min(8, rows.length); r++) {
    const rowCells = rows[r].map((c) => String(c || "").trim().toUpperCase());
    const foundSku = rowCells.findIndex((c) => c.includes("MÃ SẢN PHẨM") || c === "SKU" || c === "MÃ SP");
    const foundQty = rowCells.findIndex((c) => c.includes("TỒN KHO") || c.includes("SỐ LƯỢNG") || c === "SL");
    if (foundSku !== -1 && foundQty !== -1) {
      skuColIdx = foundSku;
      qtyColIdx = foundQty;
      startRow = r + 1;
      break;
    }
  }

  const skuPattern = /^(BE|SA)-[A-Z0-9]{4,10}$/i;
  const items = [];

  for (let i = startRow; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;

    const code = String(row[skuColIdx] || "").trim().toUpperCase();
    if (!skuPattern.test(code)) continue;

    const rawQty = String(row[qtyColIdx] ?? "0").replace(/,/g, "").trim();
    const qty = parseInt(rawQty, 10);
    if (Number.isNaN(qty)) continue;

    items.push({ code, qty });
  }

  return items;
}

function applySharedAuditItems(items, fileName = "Cloud", fromRemote = false) {
  if (!Array.isArray(items) || items.length === 0) return;

  const formattedLines = items.map((item) => `${item.code}\t${item.qty}`).join("\n");
  const textarea = document.getElementById("pasteImportTextarea");
  if (textarea) {
    textarea.value = formattedLines;
  }

  // Tái sử dụng đúng logic nạp dữ liệu có sẵn trong audit-station.js
  if (typeof importedTargets === "object" && importedTargets !== null) {
    Object.keys(importedTargets).forEach((k) => delete importedTargets[k]);
  }
  if (typeof parseImportLines === "function") {
    parseImportLines(formattedLines);
  }
  if (typeof renderCommittedSummary === "function") {
    renderCommittedSummary();
  }
  if (typeof updateLiveTargetCompareUI === "function") {
    updateLiveTargetCompareUI();
  }

  const badge = document.getElementById("importedSkuCountBadge");
  if (badge) {
    badge.textContent = `${items.length} dòng (${fileName})`;
  }

  if (typeof setScanFeedback === "function") {
    const prefix = fromRemote ? "Đã nhận dữ liệu mới từ máy tải file" : "Đã tải và phát dữ liệu";
    setScanFeedback("", "success", `${prefix} (${items.length} mã từ "${fileName}").`);
  }
}



function initSharedAuditListener() {
  if (!auditDbRef) return;

  auditDbRef.on(
    "value",
    (snapshot) => {
      const payload = snapshot.val();
      if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) return;

      const remoteId = payload.uploadId ? String(payload.uploadId) : "";
      const remoteFileName = String(payload.fileName || "file kiểm kê mới");
      const remoteTimestamp = Number(payload.uploadedAt || payload.updatedAt || 0);
      const remoteFormatted =
        payload.uploadedAtFormatted ||
        (typeof formatDateTimeVN === "function" && remoteTimestamp
          ? formatDateTimeVN(new Date(remoteTimestamp))
          : "");
      const remoteKey =
        typeof buildUploadKey === "function"
          ? buildUploadKey(remoteFormatted, remoteId)
          : remoteFormatted || remoteId
            ? `${remoteFormatted}|${remoteId}`
            : "";

      if (remoteId || remoteFormatted) {
        if (typeof latestRemoteUploadInfo !== "undefined") {
          latestRemoteUploadInfo = {
            uploadId: remoteId,
            fileName: remoteFileName,
            uploadedAtFormatted: remoteFormatted,
            uploadKey: remoteKey
          };
        }

        try {
          if (remoteId) {
            localStorage.setItem("greenlara_latest_audit_upload_id", remoteId);
          }
          localStorage.setItem("greenlara_latest_audit_file_name", remoteFileName);
          if (remoteFormatted) {
            localStorage.setItem("greenlara_latest_uploaded_at_formatted", remoteFormatted);
          }
        } catch (storageErr) {
          console.warn("Không thể lưu thông tin upload từ Firebase:", storageErr);
        }
      }

      if (!isApplyingRemoteAuditFile) {
        if (payload.fileName) {
          importedFileName = payload.fileName;
          localStorage.setItem("greenlara_audit_file_name", payload.fileName);
        }
        applySharedAuditItems(payload.items, payload.fileName || "Cloud", true);
      }

      // Lần đầu nhận snapshot khi mở/tải trang: kiểm tra trạng thái reset ca trong localStorage
      if (!listenerReady) {
        listenerReady = true;
        if (remoteId && typeof markUploadNotified === "function") {
          markUploadNotified(remoteId);
        }
        if (typeof checkAndEnforceShiftResetOnLoad === "function") {
          checkAndEnforceShiftResetOnLoad();
        }
        return;
      }

      // Các lần cập nhật realtime tiếp theo khi trang đang mở
      const isNewUpload = remoteId && remoteId !== lastNotifiedUploadId;
      if (isNewUpload) {
        if (typeof markUploadNotified === "function") {
          markUploadNotified(remoteId);
        }
        if (typeof showResetShiftToast === "function") {
          showResetShiftToast(remoteFileName, remoteFormatted);
        }
      }
    },
    (error) => {
      console.error("Lỗi lắng nghe dữ liệu từ Firebase:", error);
      const lockedMsg =
        typeof DB_LOCKED_MESSAGE !== "undefined"
          ? DB_LOCKED_MESSAGE
          : "cơ sở dữ liệu đã bị HuySaBo khóa";

      const isDenied =
        typeof isFirebasePermissionDeniedError === "function"
          ? isFirebasePermissionDeniedError(error)
          : String((error && (error.code || error.message)) || "")
              .toLowerCase()
              .includes("permission");

      if (isDenied && typeof showDatabaseLockedOverlay === "function") {
        showDatabaseLockedOverlay(lockedMsg);
      }
    }
  );
}

window.addEventListener("DOMContentLoaded", () => {
  initSharedAuditListener();

  const cachedId = localStorage.getItem("greenlara_latest_audit_upload_id") || "";
  const cachedTime = localStorage.getItem("greenlara_latest_uploaded_at_formatted") || "";
  const cachedFileName =
    localStorage.getItem("greenlara_latest_audit_file_name") ||
    localStorage.getItem("greenlara_audit_file_name") ||
    "file kiểm kê mới";

  if (cachedId || cachedTime) {
    latestRemoteUploadInfo = {
      uploadId: cachedId,
      fileName: cachedFileName,
      uploadedAtFormatted: cachedTime,
      uploadKey: buildUploadKey(cachedTime, cachedId)
    };
  }

  checkAndEnforceShiftResetOnLoad();
});

const DB_LOCKED_MESSAGE = "Cơ sở dữ liệu đã bị HuySaBo khóa";

function isFirebasePermissionDeniedError(err) {
  if (!err) return false;
  const code = String(err.code || "").toLowerCase();
  const message = String(err.message || "").toLowerCase();
  return (
    code.includes("permission") ||
    message.includes("permission_denied") ||
    message.includes("permission denied") ||
    message.includes("client doesn't have permission")
  );
}

function showDatabaseLockedOverlay(reasonMessage = DB_LOCKED_MESSAGE) {
  const overlayId = "greenlaraDbLockedOverlay";
  let overlay = document.getElementById(overlayId);

  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = overlayId;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 999999;
      background: rgba(15, 23, 42, 0.94);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: inherit;
      user-select: none;
    `;

    const card = document.createElement("div");
    card.style.cssText = `
      width: 100%;
      max-width: 460px;
      background: #1e1b24;
      color: #ffffff;
      border: 1px solid rgba(248, 113, 113, 0.5);
      border-radius: 16px;
      padding: 28px 24px;
      text-align: center;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
    `;

    const badge = document.createElement("div");
    badge.textContent = "HỆ THỐNG TẠM NGƯNG";
    badge.style.cssText = `
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #fca5a5;
      background: rgba(239, 68, 68, 0.16);
      border: 1px solid rgba(248, 113, 113, 0.35);
      border-radius: 999px;
      padding: 4px 12px;
      margin-bottom: 14px;
    `;

    const title = document.createElement("div");
    title.className = "db-locked-title";
    title.textContent = reasonMessage;
    title.style.cssText = `
      font-size: 20px;
      font-weight: 700;
      line-height: 1.45;
      color: #ffffff;
      margin-bottom: 10px;
    `;

    const subText = document.createElement("div");
    subText.textContent = "Quyền truy cập cơ sở dữ liệu đã bị từ chối. Vui lòng liên hệ quản trị viên để mở lại.";
    subText.style.cssText = `
      font-size: 13px;
      line-height: 1.5;
      color: rgba(226, 232, 240, 0.82);
    `;

    card.appendChild(badge);
    card.appendChild(title);
    card.appendChild(subText);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
  } else {
    const titleEl = overlay.querySelector(".db-locked-title");
    if (titleEl) {
      titleEl.textContent = reasonMessage;
    }
    overlay.style.display = "flex";
  }

  // Khóa cuộn trang phía sau
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
}
