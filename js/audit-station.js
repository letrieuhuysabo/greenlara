/* =====================================================
   4. STATION B: TRẠM KIỂM KÊ KHO
===================================================== */
// =========================================================
// NÚT & MODAL THÔNG BÁO UPDATE HỆ THỐNG (CHỈ CẦN SỬA CONFIG Ở ĐÂY)
// =========================================================
const AUDIT_UPDATE_ANNOUNCEMENT_CONFIG = {
  enabled: true, // Đổi thành false để ẩn nút và tắt modal
  version: "2026.12.11", // Đổi chuỗi này mỗi lần cập nhật nội dung
  buttonText: "Cập nhật mới",
  badge: "BẢN CẬP NHẬT MỚI v1.3",
  title: "Cập nhật tính năng mới",
  message:
    "Tính năng mới:",
  highlights: [
    "Thay đổi phần dán dữ liệu thành xem dữ liệu",
    "Khi reset ca, phần hộp lớn ko còn bị xóa",
    "Thay đổi phần hiển thị upload file mới thành hiện thời gian upload thay vì tên file",
    "Thêm mới việc khi quét/xóa box 200, số lượng quét và độ lệch được tính toán lại",
    "Thêm nút xóa toàn bộ box 200",
    "Sửa tính năng upload file, khi upload file thì phải chọn có xóa dữ liệu box 200 hay không",
    "Sửa âm thanh phát ra khi quét sai SKU và trùng mã đã quét"
  ],
  confirmText: "Đóng"
};

function speakAuditAlert(text, options = {}) {
  const message = String(text || "").trim();
  if (!message) return;

  const rate = typeof options.rate === "number" ? options.rate : 1.45;
  const pitch = typeof options.pitch === "number" ? options.pitch : 1.02;
  const volume = typeof options.volume === "number" ? options.volume : 1.0;

  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }

  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "vi-VN";
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const vietnameseVoice =
      voices.find((v) => v && /^vi(-|_|$)/i.test(String(v.lang || ""))) || null;
    if (vietnameseVoice) {
      utterance.voice = vietnameseVoice;
    }

    // window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn("Không thể phát giọng nói cảnh báo:", err);
  }
}

function closeUpdateAnnouncementModal() {
  const modal = document.getElementById("greenlaraUpdateAnnouncementBackdrop");
  if (modal) {
    modal.remove();
  }
  const scannerEl = document.getElementById("qrScannerInput");
  if (scannerEl && typeof activeStation !== "undefined" && activeStation === "audit") {
    scannerEl.focus();
  }
}

function showUpdateAnnouncementModal() {
  const cfg = AUDIT_UPDATE_ANNOUNCEMENT_CONFIG;
  if (!cfg || !cfg.enabled) return;

  const existing = document.getElementById("greenlaraUpdateAnnouncementBackdrop");
  if (existing) existing.remove();

  const escapeHtml = (str) =>
    String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const highlightsHtml =
    Array.isArray(cfg.highlights) && cfg.highlights.length > 0
      ? `
      <ul style="
        margin: 10px 0 0;
        padding-left: 18px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 13px;
        color: #1f3328;
        line-height: 1.45;
      ">
        ${cfg.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    `
      : "";

  const backdrop = document.createElement("div");
  backdrop.id = "greenlaraUpdateAnnouncementBackdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 99998;
    background: rgba(10, 20, 15, 0.52);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    font-family: inherit;
  `;

  const card = document.createElement("div");
  card.style.cssText = `
    width: 100%;
    max-width: 450px;
    background: #ffffff;
    color: #13241a;
    border-radius: 16px;
    padding: 22px 24px;
    border: 1px solid #dce8e1;
    box-shadow: 0 22px 50px rgba(0, 0, 0, 0.25);
    display: flex;
    flex-direction: column;
    gap: 12px;
  `;

  card.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
      <span style="
        display:inline-block;
        font-size:11px;
        font-weight:800;
        letter-spacing:0.06em;
        color:#15803d;
        background:#dcfce7;
        border:1px solid #bbf7d0;
        border-radius:999px;
        padding:3px 10px;
      ">${escapeHtml(cfg.badge || "THÔNG BÁO UPDATE")}</span>
      <span style="font-size:11.5px;color:#64748b;font-weight:600;">${escapeHtml(cfg.version || "")}</span>
    </div>
    <div style="font-size:17px;font-weight:800;color:#0f2217;line-height:1.35;">
      ${escapeHtml(cfg.title || "Cập nhật hệ thống")}
    </div>
    <div style="font-size:13.5px;color:#3f5247;line-height:1.55;">
      ${escapeHtml(cfg.message || "")}
    </div>
    ${highlightsHtml}
    <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:8px;">
      <button type="button" data-action="close" style="
        padding:9px 18px;
        border-radius:9px;
        border:none;
        background:#15803d;
        color:#ffffff;
        font-weight:700;
        font-size:13.5px;
        cursor:pointer;
        font-family:inherit;
        box-shadow:0 4px 12px rgba(21,128,61,0.24);
      ">${escapeHtml(cfg.confirmText || "Đóng")}</button>
    </div>
  `;

  backdrop.appendChild(card);
  document.body.appendChild(backdrop);

  const closeBtn = card.querySelector('[data-action="close"]');
  const handleKeyDown = (e) => {
    if (e.key === "Escape" || e.key === "Enter") {
      e.preventDefault();
      document.removeEventListener("keydown", handleKeyDown);
      closeUpdateAnnouncementModal();
    }
  };

  closeBtn.addEventListener("click", () => {
    document.removeEventListener("keydown", handleKeyDown);
    closeUpdateAnnouncementModal();
  });

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) {
      document.removeEventListener("keydown", handleKeyDown);
      closeUpdateAnnouncementModal();
    }
  });

  document.addEventListener("keydown", handleKeyDown);
  setTimeout(() => closeBtn.focus(), 10);
}

function renderUpdateAnnouncementFloatingButton() {
  const existingBtn = document.getElementById("greenlaraUpdateFloatingBtn");
  const cfg = AUDIT_UPDATE_ANNOUNCEMENT_CONFIG;

  if (!cfg || !cfg.enabled) {
    if (existingBtn) existingBtn.remove();
    return;
  }

  const escapeHtml = (str) =>
    String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  if (!document.getElementById("greenlaraUpdatePulseStyle")) {
    const styleEl = document.createElement("style");
    styleEl.id = "greenlaraUpdatePulseStyle";
    styleEl.textContent = `
      @keyframes greenlaraUpdatePulse {
        0% { box-shadow: 0 0 0 0 rgba(134, 239, 172, 0.75); }
        70% { box-shadow: 0 0 0 7px rgba(134, 239, 172, 0); }
        100% { box-shadow: 0 0 0 0 rgba(134, 239, 172, 0); }
      }
    `;
    document.head.appendChild(styleEl);
  }

  let btn = existingBtn;
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "greenlaraUpdateFloatingBtn";
    btn.type = "button";
    btn.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 20px;
      z-index: 99990;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 16px;
      border-radius: 999px;
      border: 1px solid rgba(187, 247, 208, 0.55);
      background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
      color: #ffffff;
      font-family: inherit;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.02em;
      cursor: pointer;
      box-shadow: 0 12px 28px rgba(21, 128, 61, 0.36), 0 2px 6px rgba(0, 0, 0, 0.16);
      transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
    `;

    btn.addEventListener("mouseenter", () => {
      btn.style.transform = "translateY(-2px) scale(1.02)";
      btn.style.boxShadow = "0 16px 34px rgba(21, 128, 61, 0.46), 0 4px 10px rgba(0, 0, 0, 0.2)";
      btn.style.filter = "brightness(1.05)";
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translateY(0) scale(1)";
      btn.style.boxShadow = "0 12px 28px rgba(21, 128, 61, 0.36), 0 2px 6px rgba(0, 0, 0, 0.16)";
      btn.style.filter = "brightness(1)";
    });

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      showUpdateAnnouncementModal();
    });

    document.body.appendChild(btn);
  }

  btn.innerHTML = `
    <span style="
      width: 9px;
      height: 9px;
      border-radius: 999px;
      background: #fef08a;
      animation: greenlaraUpdatePulse 1.8s infinite;
      flex-shrink: 0;
    "></span>
    <span>${escapeHtml(cfg.buttonText || "Cập nhật mới")}</span>
    <span style="
      font-size: 10px;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.2);
      color: #ffffff;
      line-height: 1.2;
    ">NEW</span>
  `;
}

function initUpdateAnnouncementModal() {
  renderUpdateAnnouncementFloatingButton();
}

let audioCtx = null;

function playBeep(type) {
  if (type === "duplicate") {
    speakAuditAlert("Trùng mã", { rate: 1.5, pitch: 1.05, volume: 1.0 });
  } else if (type === "error") {
    speakAuditAlert("Sai mã", { rate: 1.48, pitch: 0.98, volume: 1.0 });
  }

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq, startOffset, duration, waveType = "sawtooth", peakGain = 0.24) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = waveType;
      osc.frequency.setValueAtTime(freq, now + startOffset);

      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.015);
    };

    if (type === "ok") {
      playTone(880, 0, 0.07, "sine", 0.15);
      playTone(1174.66, 0.07, 0.08, "sine", 0.15);
    } else if (type === "box") {
      playTone(659.25, 0, 0.06, "triangle", 0.16);
      playTone(880, 0.06, 0.06, "triangle", 0.16);
      playTone(1046.5, 0.12, 0.09, "triangle", 0.18);
    } else if (type === "duplicate") {
      playTone(540, 0, 0.06, "square", 0.18);
      playTone(540, 0.075, 0.06, "square", 0.18);
    } else if (type === "error") {
      playTone(320, 0, 0.08, "sawtooth", 0.22);
      playTone(240, 0.09, 0.1, "sawtooth", 0.24);
    }

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch (err) {
    // Đã gọi speakAuditAlert ở trên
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
const STORAGE_KEY_AUDIT_FILE_UPDATED_AT = "greenlara_audit_file_updated_at";

let allSessionUniqueCodes = new Set();
let committedRows = [];
let importedTargets = {};
let selectedAuditBrand = "ALL";
let preScannedBoxLabels = [];
let importedFileUpdatedAt = localStorage.getItem(STORAGE_KEY_AUDIT_FILE_UPDATED_AT) || "";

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
        const parts = trimmed.split(/[\t,;]+|\s+/);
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

function openViewAuditDataModal() {
    const modal = document.getElementById("viewAuditDataModal");
    if (!modal) return;
    const searchInput = document.getElementById("viewAuditSkuSearchInput");
    if (searchInput) searchInput.value = "";
    renderViewAuditDataRows();
    modal.classList.add("open");
    if (searchInput) {
        setTimeout(() => searchInput.focus(), 20);
    }
}

function closeViewAuditDataModal() {
    const modal = document.getElementById("viewAuditDataModal");
    if (modal) modal.classList.remove("open");
    const scannerEl = document.getElementById("qrScannerInput");
    if (scannerEl && typeof activeStation !== "undefined" && activeStation === "audit") {
        scannerEl.focus();
    }
}

function submitViewAuditSkuSearch() {
    const searchInput = document.getElementById("viewAuditSkuSearchInput");
    renderViewAuditDataRows();
    if (searchInput) {
        searchInput.focus();
        searchInput.select();
    }
}

function resetViewAuditSkuSearch() {
    const searchInput = document.getElementById("viewAuditSkuSearchInput");
    if (searchInput) searchInput.value = "";
    renderViewAuditDataRows();
    if (searchInput) searchInput.focus();
}

function getAuditViewEntries() {
    const targets = (typeof importedTargets === "object" && importedTargets) ? importedTargets : {};
    return Object.entries(targets)
        .map(([code, qty]) => ({
            code: String(code || "").trim().toUpperCase(),
            qty: Number(qty) || 0
        }))
        .filter((item) => item.code !== "");
}

function renderViewAuditDataRows() {
    const tbody = document.getElementById("viewAuditDataTableBody");
    const metaEl = document.getElementById("viewAuditDataMeta");
    const searchInput = document.getElementById("viewAuditSkuSearchInput");
    if (!tbody) return;

    const query = String((searchInput && searchInput.value) || "").trim().toUpperCase();
    const allEntries = getAuditViewEntries();
    const filtered = query
        ? allEntries.filter((item) => item.code.includes(query))
        : allEntries;

    if (metaEl) {
        const totalQty = filtered.reduce((sum, item) => sum + item.qty, 0);
        metaEl.textContent = query
            ? `Khớp ${filtered.length}/${allEntries.length} mã SKU • Tổng SL: ${totalQty}`
            : `${allEntries.length} mã SKU • Tổng SL: ${totalQty}`;
    }

    if (filtered.length === 0) {
        const emptyMsg = allEntries.length === 0
            ? "Chưa có số liệu kiểm kê. Hãy bấm <b>Tải File</b> để nạp số liệu."
            : `Không tìm thấy mã SKU nào khớp với "<b>${esc(query)}</b>".`;
        tbody.innerHTML = `
            <tr>
                <td colspan="2" style="text-align: center; color: var(--text-muted); padding: 28px;">${emptyMsg}</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map((item) => `
        <tr>
            <td class="mono" style="padding: 9px 14px; font-weight: 700; color: var(--text-primary); border-bottom: 1px solid var(--border-color, #f1f5f9);">${esc(item.code)}</td>
            <td class="num-tabular" style="padding: 9px 14px; text-align: right; font-weight: 800; color: var(--accent-primary); border-bottom: 1px solid var(--border-color, #f1f5f9);">${item.qty}</td>
        </tr>
    `).join("");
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

function showResetShiftToast(fileName, uploadedAtText = "") {
  const container = ensureAuditToastContainer();
  if (!container) return;

  container.innerHTML = "";

  const toast = document.createElement("div");
  toast.className = "audit-reset-toast";
  toast.setAttribute("role", "alert");

  const safeTitle = String(
    uploadedAtText ? `File mới cập nhật lúc ${uploadedAtText}` : (fileName || "file kiểm kê mới")
  )
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  toast.innerHTML = `
    <div class="audit-reset-toast__content">
      <div class="audit-reset-toast__title">${safeTitle}</div>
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

  pendingAuditFilePayload = null;
  const confirmBtn = document.getElementById("confirmUploadAuditBtn");
  if (confirmBtn) confirmBtn.disabled = true;

  const fileNameEl = document.getElementById("uploadAuditSelectedFileName");
  if (fileNameEl) fileNameEl.textContent = `File: ${file.name}`;

  const statusEl = document.getElementById("uploadAuditModalStatus");
  if (statusEl) {
    statusEl.textContent = "Đang kiểm tra dữ liệu file...";
    statusEl.style.color = "var(--text-muted)";
  }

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

    const validation = parseAndValidateStickerRows(rows);
    if (!validation.valid) {
      pendingAuditFilePayload = null;
      if (confirmBtn) confirmBtn.disabled = true;

      const invalidMsg = `Dữ liệu file không hợp lệ: ${validation.reason}`;
      if (statusEl) {
        statusEl.textContent = invalidMsg;
        statusEl.style.color = "#dc2626";
      }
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

    pendingAuditFilePayload = {
      fileName: file.name,
      items: validation.items.map((item) => ({
        code: item.code,
        qty: Number(item.qty) || 0
      }))
    };

    if (confirmBtn) confirmBtn.disabled = false;
    if (statusEl) {
      statusEl.textContent = `File hợp lệ (${validation.items.length} mã). Bấm "Xác nhận tải lên" để áp dụng.`;
      statusEl.style.color = "var(--accent-primary)";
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

function confirmAndSubmitAuditFile() {
  if (!pendingAuditFilePayload || !Array.isArray(pendingAuditFilePayload.items) || pendingAuditFilePayload.items.length === 0) {
    return;
  }

  const checkbox = document.getElementById("deleteBoxDataAfterUploadCheckbox");
  const shouldDeleteBox = Boolean(checkbox && checkbox.checked);
  const confirmBtn = document.getElementById("confirmUploadAuditBtn");
  const statusEl = document.getElementById("uploadAuditModalStatus");

  const fileName = pendingAuditFilePayload.fileName;
  const linesList = pendingAuditFilePayload.items;
  const rawTextForParser = linesList.map((item) => `${item.code}\t${item.qty}`).join("\n");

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

  importedTargets = {};
  const added = parseImportLines(rawTextForParser);
  importedFileName = fileName;
  importedFileUpdatedAt = uploadedAtFormatted;
  localStorage.setItem("greenlara_audit_file_name", fileName);
  localStorage.setItem(STORAGE_KEY_AUDIT_FILE_UPDATED_AT, uploadedAtFormatted);
  saveInventoryToStorage();
  updateImportedBadge();
  recalculateAllAuditStatsOnNewFile();

  const finishSuccess = () => {
    let boxClearedMsg = "";
    if (shouldDeleteBox && typeof clearBoxDataAfterConfirmedUpload === "function") {
      clearBoxDataAfterConfirmedUpload();
      boxClearedMsg = " • Đã xóa dữ liệu box lớn";
    }

    setScanFeedback(
      "ok",
      "ok",
      `Đã cập nhật ${added} dòng lúc ${uploadedAtFormatted}${boxClearedMsg}. Chọn SA/BE để quét đối chiếu.`
    );
    closeUploadAuditModal();
  };

  if (confirmBtn) confirmBtn.disabled = true;
  if (statusEl) {
    statusEl.textContent = "Đang tải dữ liệu lên hệ thống...";
    statusEl.style.color = "var(--text-muted)";
  }

  if (typeof auditDbRef !== "undefined" && auditDbRef) {
    if (typeof latestRemoteUploadInfo !== "undefined") {
      latestRemoteUploadInfo = {
        uploadId,
        fileName,
        uploadedAtFormatted,
        uploadKey: currentUploadKey
      };
    }

    try {
      localStorage.setItem("greenlara_latest_audit_upload_id", uploadId);
      localStorage.setItem("greenlara_latest_uploaded_at_formatted", uploadedAtFormatted);
      localStorage.setItem("greenlara_latest_audit_file_name", fileName);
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
        fileName,
        updatedAt: uploadTimestamp,
        uploadedAt: uploadTimestamp,
        uploadedAtFormatted,
        items: linesList
      })
      .then(() => {
        if (typeof markUploadNotified === "function") {
          markUploadNotified(uploadId);
        }
        finishSuccess();
        if (typeof showResetShiftToast === "function") {
          showResetShiftToast(fileName, uploadedAtFormatted);
        }
      })
      .catch((err) => {
        console.error("Lỗi đẩy file lên Firebase:", err);
        if (confirmBtn) confirmBtn.disabled = false;
        if (statusEl) {
          statusEl.textContent = "Lỗi gửi dữ liệu lên cloud: " + err.message;
          statusEl.style.color = "#dc2626";
        }
        alert("Đã nạp trên máy này nhưng chưa gửi được lên cloud: " + err.message);
      })
      .finally(() => {
        setTimeout(() => {
          isApplyingRemoteAuditFile = false;
        }, 300);
      });
  } else {
    finishSuccess();
  }
}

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

function hasShiftDataInLocalStorage() {
  try {
    const shiftDataKeys = [
      typeof STORAGE_KEY_COMMITTED !== "undefined" ? STORAGE_KEY_COMMITTED : "",
      typeof STORAGE_KEY_SCANNED_IDS !== "undefined" ? STORAGE_KEY_SCANNED_IDS : "",
      typeof STORAGE_KEY_PRE_BOX_LABELS !== "undefined" ? STORAGE_KEY_PRE_BOX_LABELS : "",
      typeof STORAGE_KEY_LAST_RESET_UPLOAD_KEY !== "undefined"
        ? STORAGE_KEY_LAST_RESET_UPLOAD_KEY
        : "greenlara_last_reset_upload_key"
    ].filter(Boolean);

    for (const key of shiftDataKeys) {
      const raw = localStorage.getItem(key);
      if (!raw || raw === "[]" || raw === "{}" || raw === "null") continue;

      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return true;
        if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) return true;
        if (typeof parsed === "string" && parsed.trim() !== "") return true;
      } catch (_) {
        if (String(raw).trim() !== "") return true;
      }
    }
  } catch (e) {
    console.warn("Không thể kiểm tra dữ liệu ca trong localStorage:", e);
  }
  return false;
}

function checkAndEnforceShiftResetOnLoad() {
  if (!hasShiftDataInLocalStorage()) {
    if (typeof autoCreateNewShiftWithoutConfirm === "function") {
      autoCreateNewShiftWithoutConfirm();
    } else if (typeof executeClearCommittedData === "function") {
      executeClearCommittedData({ skipRefreshedToast: true });
      if (typeof showNoShiftDataCreatedToast === "function") {
        showNoShiftDataCreatedToast("Không có dữ liệu ca, đã tạo mới ca.");
      }
    }
    return;
  }

  if (!latestRemoteUploadInfo || !latestRemoteUploadInfo.uploadKey) return;

  const lastResetKey =
    typeof getLastResetUploadKey === "function"
      ? getLastResetUploadKey()
      : localStorage.getItem("greenlara_last_reset_upload_key") || "";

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

function openDeleteRowConfirmModal(rowSummaryText = "", onConfirm) {
  const existing = document.getElementById("auditDeleteRowConfirmBackdrop");
  if (existing) existing.remove();

  const backdrop = document.createElement("div");
  backdrop.id = "auditDeleteRowConfirmBackdrop";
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

  const safeSummary = String(rowSummaryText || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const detailHtml = safeSummary
    ? `<div style="font-size:13px;font-weight:700;color:#0f2217;margin-top:6px;">Mã: ${safeSummary}</div>`
    : "";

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
          Xác nhận xóa dòng kiểm kê?
        </div>
        ${detailHtml}
        <div style="font-size:13.5px;color:#4b5e53;line-height:1.5;margin-top:5px;">
          Dòng này sẽ bị xóa khỏi <strong>bảng tổng hợp</strong> và các mã QR thuộc dòng sẽ được giải phóng để có thể quét lại.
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
        background:#dc2626;color:#ffffff;font-weight:700;font-size:13.5px;
        cursor:pointer;font-family:inherit;box-shadow:0 4px 12px rgba(220,38,38,0.25);
      ">Xóa dòng</button>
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
  const updatedTime =
    (typeof importedFileUpdatedAt !== "undefined" && importedFileUpdatedAt) ||
    localStorage.getItem(STORAGE_KEY_AUDIT_FILE_UPDATED_AT) ||
    localStorage.getItem("greenlara_latest_uploaded_at_formatted") ||
    "";

  badge.textContent = updatedTime
    ? `${count} dòng • ${updatedTime}`
    : `${count} dòng • Chưa cập nhật`;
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
        const savedUpdatedAt =
          localStorage.getItem(STORAGE_KEY_AUDIT_FILE_UPDATED_AT) ||
          localStorage.getItem("greenlara_latest_uploaded_at_formatted") ||
          "";
        if (savedUpdatedAt) importedFileUpdatedAt = savedUpdatedAt;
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
    const rowsList = Array.isArray(committedRows) ? committedRows : [];
    const boxLabelsList = Array.isArray(preScannedBoxLabels) ? preScannedBoxLabels : [];
    const scannedList =
      typeof allSessionUniqueCodes !== "undefined" && allSessionUniqueCodes
        ? Array.from(allSessionUniqueCodes)
        : [];
    const targetsObj =
      typeof importedTargets !== "undefined" && importedTargets && typeof importedTargets === "object"
        ? importedTargets
        : {};
    const brandVal = typeof selectedAuditBrand !== "undefined" ? selectedAuditBrand || "" : "";

    const isEmptyShift =
      rowsList.length === 0 && boxLabelsList.length === 0 && scannedList.length === 0;

    if (isEmptyShift) {
      if (typeof STORAGE_KEY_COMMITTED !== "undefined") {
        localStorage.removeItem(STORAGE_KEY_COMMITTED);
      }
      if (typeof STORAGE_KEY_SCANNED_IDS !== "undefined") {
        localStorage.removeItem(STORAGE_KEY_SCANNED_IDS);
      }
      if (typeof STORAGE_KEY_PRE_BOX_LABELS !== "undefined") {
        localStorage.removeItem(STORAGE_KEY_PRE_BOX_LABELS);
      }
    } else {
      if (typeof STORAGE_KEY_COMMITTED !== "undefined") {
        localStorage.setItem(STORAGE_KEY_COMMITTED, JSON.stringify(rowsList));
      }
      if (typeof STORAGE_KEY_SCANNED_IDS !== "undefined") {
        localStorage.setItem(STORAGE_KEY_SCANNED_IDS, JSON.stringify(scannedList));
      }
      if (typeof STORAGE_KEY_PRE_BOX_LABELS !== "undefined") {
        localStorage.setItem(STORAGE_KEY_PRE_BOX_LABELS, JSON.stringify(boxLabelsList));
      }
    }

    if (typeof STORAGE_KEY_IMPORTED_TARGETS !== "undefined") {
      localStorage.setItem(STORAGE_KEY_IMPORTED_TARGETS, JSON.stringify(targetsObj));
    }
    if (typeof STORAGE_KEY_AUDIT_BRAND !== "undefined") {
      localStorage.setItem(STORAGE_KEY_AUDIT_BRAND, brandVal);
    }

    if (typeof syncScanStateToFirebase === "function") {
      syncScanStateToFirebase();
    }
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

    const brandForCompare =
        selectedAuditBrand === "SA" || selectedAuditBrand === "BE" ? selectedAuditBrand : "ALL";
    const alreadyCommittedPieces = (Array.isArray(committedRows) ? committedRows : [])
        .filter((r) => r && r.sku === lockedTargetSku && (r.brand || "ALL") === brandForCompare)
        .reduce((sum, r) => sum + (Number(r.totalPieces) || 0), 0);

    if (expected === null || expected === undefined) {
        expEl.textContent = "—";
        diffEl.textContent = "—";
        diffEl.className = "u-metric-val";
    } else {
        const diff = (alreadyCommittedPieces + combinedPieces) - expected;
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

function persistDraftScanSnapshot() {
  try {
    const hasDraft =
      Boolean(lockedTargetSku) ||
      currentBoxCount > 0 ||
      currentBoxPieces > 0 ||
      currentSinglePieces > 0 ||
      currentDuplicateCount > 0 ||
      currentWrongSkuCount > 0 ||
      (Array.isArray(currentScanLogs) && currentScanLogs.length > 0);

    if (!hasDraft) {
      localStorage.removeItem(STORAGE_KEY_DRAFT_SCAN);
      return;
    }

    localStorage.setItem(
      STORAGE_KEY_DRAFT_SCAN,
      JSON.stringify({
        lockedTargetSku: lockedTargetSku || "",
        currentBoxCount: Number(currentBoxCount) || 0,
        currentBoxPieces: Number(currentBoxPieces) || 0,
        currentSinglePieces: Number(currentSinglePieces) || 0,
        currentDuplicateCount: Number(currentDuplicateCount) || 0,
        currentWrongSkuCount: Number(currentWrongSkuCount) || 0,
        currentScanLogs: Array.isArray(currentScanLogs) ? currentScanLogs : []
      })
    );
  } catch (e) {
    console.warn("Không thể lưu tạm phiên quét dở:", e);
  }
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
    if (typeof persistDraftScanSnapshot === "function") {
      persistDraftScanSnapshot();
    }
    return;
  }

  if (parsed.kind === "boxlabel") {
    if (isDuplicateScanCode(parsed.fullCode)) {
      currentDuplicateCount++;
      playBeep("duplicate");
      setScanFeedback("warn-dup", "warn", `Trùng QR Nhãn Hộp! [${parsed.fullCode}] đã quét trước đó.`);
      addCurrentScanLog(clean, "0", "dup", "Trùng Hộp");
      updateCounterDisplay();
      if (typeof persistDraftScanSnapshot === "function") {
        persistDraftScanSnapshot();
      }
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

    if (typeof syncCommittedRowsWithPreBoxLabels === "function") {
      syncCommittedRowsWithPreBoxLabels();
    }

    saveInventoryToStorage();
    renderPreBoxBatch();
    if (typeof renderCommittedSummary === "function") {
      renderCommittedSummary();
    }
    updateCounterDisplay();

    playBeep("box");
    const brandTotalForSku = getPreBoxPiecesForSku(parsed.sku, parsed.brand);
    setScanFeedback(
      "ok",
      "ok",
      `Đã quét Nhãn Hộp [${parsed.brand}-${parsed.sku}: +${parsed.addQty}] → Tổng Nhãn Hộp mã này: ${brandTotalForSku}`
    );
    addCurrentScanLog(clean, `+${parsed.addQty}`, "box", `Hộp ${parsed.brand}`);
    if (typeof persistDraftScanSnapshot === "function") {
      persistDraftScanSnapshot();
    }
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
    if (typeof persistDraftScanSnapshot === "function") {
      persistDraftScanSnapshot();
    }
    return;
  }

  if (parsed.hasUniqueId && isDuplicateScanCode(parsed.fullCode)) {
    currentDuplicateCount++;
    playBeep("duplicate");
    setScanFeedback("warn-dup", "warn", `Trùng mã QR! [${parsed.fullCode}] đã đếm trước đó.`);
    addCurrentScanLog(clean, "0", "dup", "Trùng QR");
    updateCounterDisplay();
    if (typeof persistDraftScanSnapshot === "function") {
      persistDraftScanSnapshot();
    }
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
  addCurrentScanLog(
    clean,
    `+${parsed.addQty}`,
    parsed.kind === "box" ? "box" : "ok",
    parsed.kind === "box" ? "QR Box" : "Tem lẻ"
  );
  updateCounterDisplay();
  if (typeof persistDraftScanSnapshot === "function") {
    persistDraftScanSnapshot();
  }
}

function recalculateAllAuditStatsOnNewFile() {
  if (Array.isArray(committedRows) && committedRows.length > 0) {
    committedRows = committedRows.map((row) => {
      if (!row) return row;
      const brandCode = row.brand || "ALL";
      const expectedQty =
        typeof getExpectedQtyForSku === "function"
          ? getExpectedQtyForSku(row.sku, brandCode)
          : null;
      const hasExpected = expectedQty !== null && expectedQty !== undefined;
      const totalPieces = Number(row.totalPieces) || 0;
      const diffQty = hasExpected ? totalPieces - Number(expectedQty) : null;

      return {
        ...row,
        expectedQty: hasExpected ? Number(expectedQty) : null,
        diffQty
      };
    });

    if (typeof STORAGE_KEY_COMMITTED !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY_COMMITTED, JSON.stringify(committedRows));
      } catch (e) {
        console.warn("Không thể cập nhật độ lệch mới vào localStorage:", e);
      }
    }
  }

  if (typeof renderCommittedSummary === "function") {
    renderCommittedSummary();
  }

  if (typeof updateCounterDisplay === "function") {
    updateCounterDisplay();
  }

  if (typeof updateLiveTargetCompareUI === "function") {
    updateLiveTargetCompareUI();
  }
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

function getPreservedBoxLabelCodes() {
  const codes = new Set();
  if (Array.isArray(preScannedBoxLabels)) {
    preScannedBoxLabels.forEach((item) => {
      const code = String((item && item.fullCode) || "").trim().toUpperCase();
      if (code) codes.add(code);
    });
  }
  return codes;
}

function restorePreservedBoxLabelCodes(preservedSet = null) {
  const sourceSet = preservedSet || getPreservedBoxLabelCodes();
  if (!allSessionUniqueCodes) return;
  allSessionUniqueCodes.clear();
  sourceSet.forEach((code) => allSessionUniqueCodes.add(code));
}

function reclaimBoxLabelsFromCommittedRows() {
  if (!Array.isArray(committedRows) || committedRows.length === 0) return;
  if (!Array.isArray(preScannedBoxLabels)) preScannedBoxLabels = [];

  const existingCodes = new Set(
    preScannedBoxLabels
      .map((item) => String((item && item.fullCode) || "").trim().toUpperCase())
      .filter(Boolean)
  );

  committedRows.forEach((row) => {
    if (!row) return;
    const boxLabelPcs = Number(row.boxLabelPieces) || 0;
    const boxLabelCnt = Number(row.boxLabelCount) || 0;
    if (boxLabelPcs <= 0 && boxLabelCnt <= 0) return;

    const rowBrand =
      row.brand === "SA" || row.brand === "BE"
        ? row.brand
        : String(row.displayCode || "").startsWith("SA-")
          ? "SA"
          : String(row.displayCode || "").startsWith("BE-")
            ? "BE"
            : "BE";
    const sku = String(row.sku || "").trim().toUpperCase();
    if (!sku) return;

    const rowCodes = Array.isArray(row.scannedCodes)
      ? row.scannedCodes.filter((c) => String(c || "").trim().toUpperCase().startsWith("BOXLAB-"))
      : [];

    if (rowCodes.length > 0) {
      rowCodes.forEach((code) => {
        const cleanCode = String(code).trim().toUpperCase();
        if (existingCodes.has(cleanCode)) return;
        existingCodes.add(cleanCode);
        const matchQty = cleanCode.match(/^BOXLAB-(?:SA|BE)-[A-Z]{3}\d{4}-(\d+)-/i);
        const parsedQty = matchQty ? parseInt(matchQty[1], 10) : Math.round(boxLabelPcs / rowCodes.length);
        preScannedBoxLabels.unshift({
          id: Date.now() + Math.floor(Math.random() * 100000),
          fullCode: cleanCode,
          brand: rowBrand,
          sku,
          fullLabel: `${rowBrand}-${sku}`,
          qty: parsedQty || boxLabelPcs
        });
      });
    } else if (boxLabelPcs > 0) {
      const syntheticCode = `BOXLAB-KEEP-${rowBrand}-${sku}-${boxLabelPcs}-${Date.now()}_${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      existingCodes.add(syntheticCode);
      preScannedBoxLabels.unshift({
        id: Date.now() + Math.floor(Math.random() * 100000),
        fullCode: syntheticCode,
        brand: rowBrand,
        sku,
        fullLabel: `${rowBrand}-${sku}`,
        qty: boxLabelPcs
      });
    }
  });
}

let pendingAuditFilePayload = null;

function openUploadAuditModal() {
  const modal = document.getElementById("uploadAuditModal");
  if (!modal) return;

  pendingAuditFilePayload = null;
  pendingDeleteBoxAfterUpload = false;

  const checkbox = document.getElementById("deleteBoxDataAfterUploadCheckbox");
  if (checkbox) checkbox.checked = false;

  const confirmBtn = document.getElementById("confirmUploadAuditBtn");
  if (confirmBtn) confirmBtn.disabled = true;

  const fileNameEl = document.getElementById("uploadAuditSelectedFileName");
  if (fileNameEl) fileNameEl.textContent = "Chưa chọn file nào.";

  const statusEl = document.getElementById("uploadAuditModalStatus");
  if (statusEl) {
    statusEl.textContent = "";
    statusEl.style.color = "var(--text-muted)";
  }

  modal.classList.add("open");
}

function closeUploadAuditModal() {
  const modal = document.getElementById("uploadAuditModal");
  if (modal) modal.classList.remove("open");

  pendingAuditFilePayload = null;
  pendingDeleteBoxAfterUpload = false;

  const scannerEl = document.getElementById("qrScannerInput");
  if (scannerEl && typeof activeStation !== "undefined" && activeStation === "audit") {
    scannerEl.focus();
  }
}

function triggerAuditFilePicker() {
  const checkbox = document.getElementById("deleteBoxDataAfterUploadCheckbox");
  pendingDeleteBoxAfterUpload = Boolean(checkbox && checkbox.checked);

  const fileInput = document.getElementById("auditFileInput");
  if (fileInput) {
    fileInput.value = "";
    fileInput.click();
  }
}

function clearBoxDataAfterConfirmedUpload() {
  if (Array.isArray(preScannedBoxLabels)) {
    preScannedBoxLabels.forEach((item) => {
      const code = String((item && item.fullCode) || "").trim().toUpperCase();
      if (code && allSessionUniqueCodes) {
        allSessionUniqueCodes.delete(code);
      }
    });
  }

  preScannedBoxLabels = [];

  try {
    localStorage.removeItem(STORAGE_KEY_PRE_BOX_LABELS);
  } catch (err) {
    console.warn("Không thể xóa dữ liệu box lớn trong localStorage:", err);
  }

  if (typeof syncCommittedRowsWithPreBoxLabels === "function") {
    syncCommittedRowsWithPreBoxLabels();
  }
  if (typeof saveInventoryToStorage === "function") {
    saveInventoryToStorage();
  }
  if (typeof renderPreBoxBatch === "function") {
    renderPreBoxBatch();
  }
  if (typeof renderCommittedSummary === "function") {
    renderCommittedSummary();
  }
  if (typeof updateCounterDisplay === "function") {
    updateCounterDisplay();
  }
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
  const sessionAddedPieces = totalPieces + preBoxPcs;
  const expectedQty = getExpectedQtyForSku(lockedTargetSku, brandCode);

  const sessionScannedCodes = Array.from(
    new Set(
      (Array.isArray(currentScanLogs) ? currentScanLogs : [])
        .filter((log) => log && (log.statusType === "ok" || log.statusType === "box") && log.code)
        .map((log) => String(log.code).trim().toUpperCase())
    )
  );

  const existingIndex = Array.isArray(committedRows)
    ? committedRows.findIndex(
        (r) => r && r.sku === lockedTargetSku && (r.brand || "ALL") === brandCode
      )
    : -1;

  let finalRowTotal = sessionAddedPieces;
  let mergedFromOld = false;

  if (existingIndex !== -1) {
    const prevRow = committedRows[existingIndex];
    const prevBoxLabelPieces = Number(prevRow.boxLabelPieces) || 0;
    const prevScannedPieces =
      prevRow.scannedPieces !== undefined && prevRow.scannedPieces !== null
        ? Number(prevRow.scannedPieces) || 0
        : (Number(prevRow.totalPieces) || 0) - prevBoxLabelPieces;
    const prevBoxCount = Number(prevRow.boxCount) || 0;
    const prevBoxPieces = Number(prevRow.boxPieces) || 0;
    const prevSinglePieces = Number(prevRow.singlePieces) || 0;
    const prevCodes = Array.isArray(prevRow.scannedCodes) ? prevRow.scannedCodes : [];

    const mergedBoxLabelCount = preBoxCnt;
    const mergedBoxLabelPieces = preBoxPcs;
    const mergedScannedPieces = prevScannedPieces + totalPieces;
    const mergedBoxCount = prevBoxCount + currentBoxCount;
    const mergedBoxPieces = prevBoxPieces + currentBoxPieces;
    const mergedSinglePieces = prevSinglePieces + currentSinglePieces;
    finalRowTotal = mergedScannedPieces + mergedBoxLabelPieces;

    const mergedDiffQty =
      expectedQty !== null && expectedQty !== undefined ? finalRowTotal - expectedQty : null;

    const mergedScannedCodes = Array.from(new Set([...prevCodes, ...sessionScannedCodes]));

    const updatedRow = {
      ...prevRow,
      displayCode: getDisplayCodeWithBrand(lockedTargetSku, brandCode),
      desc: prevRow.desc || desc,
      boxLabelCount: mergedBoxLabelCount,
      boxLabelPieces: mergedBoxLabelPieces,
      scannedPieces: mergedScannedPieces,
      boxCount: mergedBoxCount,
      boxPieces: mergedBoxPieces,
      singlePieces: mergedSinglePieces,
      expectedQty,
      totalPieces: finalRowTotal,
      diffQty: mergedDiffQty,
      time: nowTime,
      scannedCodes: mergedScannedCodes
    };

    committedRows.splice(existingIndex, 1);
    committedRows.unshift(updatedRow);
    mergedFromOld = true;
  } else {
    const diffQty =
      expectedQty !== null && expectedQty !== undefined ? sessionAddedPieces - expectedQty : null;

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
      totalPieces: sessionAddedPieces,
      diffQty,
      time: nowTime,
      scannedCodes: sessionScannedCodes
    });
  }

  saveInventoryToStorage();
  renderPreBoxBatch();
  renderCommittedSummary();

  const finishedSku = lockedTargetSku;
  clearActiveCounters();
  playBeep("ok");

  if (mergedFromOld) {
    setScanFeedback(
      "ok",
      "ok",
      `Đã cộng thêm +${totalPieces} quét mới vào [${finishedSku}] → Tổng mới: ${finalRowTotal}!`
    );
  } else {
    setScanFeedback(
      "ok",
      "ok",
      `Đã chốt [${finishedSku}: ${sessionAddedPieces}]. Sẵn sàng quét mã mới!`
    );
  }

  document.getElementById("qrScannerInput").focus();
}

const STORAGE_KEY_DRAFT_SCAN = "greenlara_inventory_draft_scan_v1";

function executeCancelCurrentSku(options = {}) {
  const skipConfirm = Boolean(options && options.skipConfirm);
  const silent = Boolean(options && options.silent);

  const hasAnyDraftState =
    Boolean(lockedTargetSku) ||
    currentBoxCount > 0 ||
    currentBoxPieces > 0 ||
    currentSinglePieces > 0 ||
    currentDuplicateCount > 0 ||
    currentWrongSkuCount > 0 ||
    (Array.isArray(currentScanLogs) && currentScanLogs.length > 0);

  if (!hasAnyDraftState) {
    try {
      localStorage.removeItem(STORAGE_KEY_DRAFT_SCAN);
    } catch (_) {}
    if (!silent) {
      const scannerEl = document.getElementById("qrScannerInput");
      if (scannerEl) scannerEl.focus();
    }
    return false;
  }

  if (!skipConfirm) {
    if (!confirm("Hủy bộ đếm của mã đang quét dở này? (Các mã đã chốt ở cột phải vẫn giữ nguyên)")) {
      return false;
    }
  }

  const releasedCodes = new Set();
  if (Array.isArray(currentScanLogs)) {
    currentScanLogs.forEach((log) => {
      if (log && (log.statusType === "ok" || log.statusType === "box") && log.code) {
        const codeUpper = String(log.code).trim().toUpperCase();
        if (allSessionUniqueCodes) {
          allSessionUniqueCodes.delete(codeUpper);
        }
        releasedCodes.add(codeUpper);
      }
    });
  }

  if (
    releasedCodes.size > 0 &&
    typeof remoteScanStateCache !== "undefined" &&
    Array.isArray(remoteScanStateCache.scannedIds)
  ) {
    remoteScanStateCache.scannedIds = remoteScanStateCache.scannedIds.filter(
      (id) => !releasedCodes.has(String(id || "").trim().toUpperCase())
    );
  }

  if (typeof clearActiveCounters === "function") {
    clearActiveCounters();
  }

  try {
    localStorage.removeItem(STORAGE_KEY_DRAFT_SCAN);
  } catch (_) {}

  if (typeof saveInventoryToStorage === "function") {
    saveInventoryToStorage();
  }

  if (!silent) {
    if (typeof setScanFeedback === "function") {
      setScanFeedback("", "info", "Đã hủy mã đang đếm. Mời bắn mã QR đầu tiên của lô mới.");
    }
    const scannerEl = document.getElementById("qrScannerInput");
    if (scannerEl) scannerEl.focus();
  }

  return true;
}

function resetCurrentSkuOnly() {
  executeCancelCurrentSku({ skipConfirm: false, silent: false });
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

function executeDeleteCommittedRow(rowId) {
  const targetRow = committedRows.find((r) => r.id === rowId);
  const codesToRelease = new Set();

  if (targetRow) {
    if (Array.isArray(targetRow.scannedCodes)) {
      targetRow.scannedCodes.forEach((code) => {
        if (code) codesToRelease.add(String(code).trim().toUpperCase());
      });
    }

    if (codesToRelease.size === 0 && targetRow.sku && allSessionUniqueCodes) {
      const skuUpper = String(targetRow.sku).trim().toUpperCase();
      allSessionUniqueCodes.forEach((code) => {
        const cleanCode = String(code || "").trim().toUpperCase();
        if (!cleanCode.startsWith("BOXLAB-") && cleanCode.includes(skuUpper)) {
          codesToRelease.add(cleanCode);
        }
      });
    }
  }

  committedRows = committedRows.filter((r) => r.id !== rowId);

  if (codesToRelease.size > 0) {
    if (allSessionUniqueCodes) {
      codesToRelease.forEach((code) => allSessionUniqueCodes.delete(code));
    }
    if (
      typeof remoteScanStateCache !== "undefined" &&
      Array.isArray(remoteScanStateCache.scannedIds)
    ) {
      remoteScanStateCache.scannedIds = remoteScanStateCache.scannedIds.filter(
        (id) => !codesToRelease.has(String(id || "").trim().toUpperCase())
      );
    }
  }

  saveInventoryToStorage();

  if (
    typeof auditLiveScanRef !== "undefined" &&
    auditLiveScanRef &&
    !isApplyingRemoteScanState
  ) {
    const updatedScannedIds =
      typeof allSessionUniqueCodes !== "undefined" && allSessionUniqueCodes
        ? Array.from(allSessionUniqueCodes)
        : [];

    auditLiveScanRef
      .update({
        committedRows: Array.isArray(committedRows) ? committedRows : [],
        scannedIds: updatedScannedIds,
        updatedAt: Date.now(),
        updatedBy: typeof AUDIT_CLIENT_ID !== "undefined" ? AUDIT_CLIENT_ID : "web_client"
      })
      .catch((err) => {
        console.error("Lỗi cập nhật danh sách mã sau khi xóa dòng:", err);
        if (typeof handleFirebasePermissionLock === "function") {
          handleFirebasePermissionLock(err);
        }
      });
  }

  renderCommittedSummary();
  updateCounterDisplay();

  const scannerEl = document.getElementById("qrScannerInput");
  if (scannerEl) scannerEl.focus();
}

function deleteCommittedRow(rowId) {
  const targetRow = committedRows.find((r) => r.id === rowId);
  const labelText = targetRow
    ? `${targetRow.displayCode || targetRow.sku} (${targetRow.totalPieces || 0} miếng)`
    : "";

  if (typeof openDeleteRowConfirmModal === "function") {
    openDeleteRowConfirmModal(labelText, () => {
      executeDeleteCommittedRow(rowId);
    });
    return;
  }

  if (!confirm("Xóa dòng kiểm kê này khỏi bảng tổng hợp?")) return;
  executeDeleteCommittedRow(rowId);
}

function getPreservedBoxLabelCodes() {
  const codes = new Set();
  if (Array.isArray(preScannedBoxLabels)) {
    preScannedBoxLabels.forEach((item) => {
      const code = String((item && item.fullCode) || "").trim().toUpperCase();
      if (code) codes.add(code);
    });
  }
  return codes;
}

function restorePreservedBoxLabelCodes(preservedSet = null) {
  const sourceSet = preservedSet || getPreservedBoxLabelCodes();
  if (!allSessionUniqueCodes) return;
  allSessionUniqueCodes.clear();
  sourceSet.forEach((code) => allSessionUniqueCodes.add(code));
}

function executeClearCommittedData(options = {}) {
  const skipRefreshedToast = Boolean(options && options.skipRefreshedToast);
  const preservedBoxLabelCodes = getPreservedBoxLabelCodes();

  committedRows = [];
  restorePreservedBoxLabelCodes(preservedBoxLabelCodes);

  saveInventoryToStorage();
  renderPreBoxBatch();
  renderCommittedSummary();
  clearActiveCounters();
  setScanFeedback("", "info", "Đã làm mới dữ liệu quét mã lẻ/box (giữ nguyên Nhãn Hộp).");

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

  if (!skipRefreshedToast && typeof showShiftRefreshedToast === "function") {
    showShiftRefreshedToast("Đã làm mới dữ liệu quét mã lẻ/box, giữ nguyên Nhãn Hộp.");
  }
}

function clearAllCommittedData() {
  const hasNonBoxLabelScanned = Array.from(allSessionUniqueCodes || []).some(
    (code) => !String(code || "").trim().toUpperCase().startsWith("BOXLAB-")
  );
  const hasAnyData = committedRows.length > 0 || hasNonBoxLabelScanned;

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
    const header = "STT\tMã Thương Hiệu - SKU\tThông tin sản phẩm\tSL File\tSL Nhãn Hộp\tSL Quét Box/Lẻ\tTổng Thực Tế\tChênh Lệch\tSố Box\tSố Lẻ\tGiờ Chốt";
    const lines = rowsToCopy.map((r, i) => {
        const expVal = (r.expectedQty !== null && r.expectedQty !== undefined) ? r.expectedQty : "";
        const boxLblPcs = Number(r.boxLabelPieces) || 0;
        const scannedPcs = (r.scannedPieces !== undefined && r.scannedPieces !== null) ? r.scannedPieces : (r.totalPieces - boxLblPcs);
        const diffVal = expVal !== "" ? (r.totalPieces - expVal) : "";
        return `${rowsToCopy.length - i}\t${r.displayCode || r.sku}\t${r.desc}\t${expVal}\t${boxLblPcs}\t${scannedPcs}\t${r.totalPieces}\t${diffVal}\t${r.boxCount}\t${r.singlePieces}\t${r.time}`;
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
    const csvContent = "\uFEFF" + [header.join(","), ...rows.map(e => e.join(","))].join("\n");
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
  const idx = preScannedBoxLabels.findIndex((x) => x.id === id);
  if (idx === -1) return;

  const removed = preScannedBoxLabels[idx];
  if (removed && removed.fullCode && allSessionUniqueCodes) {
    allSessionUniqueCodes.delete(String(removed.fullCode).trim().toUpperCase());
  }

  preScannedBoxLabels.splice(idx, 1);

  if (typeof syncCommittedRowsWithPreBoxLabels === "function") {
    syncCommittedRowsWithPreBoxLabels();
  }

  saveInventoryToStorage();
  renderPreBoxBatch();
  if (typeof renderCommittedSummary === "function") {
    renderCommittedSummary();
  }
  updateCounterDisplay();

  const labelStr = removed ? `${removed.fullLabel} (SL:${removed.qty})` : "Nhãn Hộp";
  setScanFeedback("", "info", `Đã xóa Nhãn Hộp ${labelStr} và cập nhật lại số liệu bên dưới.`);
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
    if (e.key === "Escape") {
        const viewModal = document.getElementById("viewAuditDataModal");
        if (viewModal && viewModal.classList.contains("open")) {
            e.preventDefault();
            closeViewAuditDataModal();
            return;
        }
    }
    if (e.key !== "Enter") return;
    if (activeStation !== "audit") return;
    const modal = document.getElementById("viewAuditDataModal");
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

let auditLiveScanRef = null;
let isApplyingRemoteScanState = false;

let remoteScanStateCache = {
  committedRows: [],
  preScannedBoxLabels: [],
  scannedIds: [],
  uploadKey: "",
  updatedAt: 0,
  updatedBy: ""
};

if (typeof firebase !== "undefined" && firebase.apps.length) {
  auditLiveScanRef = firebase.database().ref("greenlara_warehouse/live_audit_scan");
}

function getActiveAuditUploadKey() {
  if (typeof latestRemoteUploadInfo !== "undefined" && latestRemoteUploadInfo.uploadKey) {
    return latestRemoteUploadInfo.uploadKey;
  }
  const cachedId = localStorage.getItem("greenlara_latest_audit_upload_id") || "";
  const cachedTime = localStorage.getItem("greenlara_latest_uploaded_at_formatted") || "";
  if (typeof buildUploadKey === "function") {
    return buildUploadKey(cachedTime, cachedId);
  }
  return cachedTime || cachedId ? `${cachedTime}|${cachedId}` : "";
}

function handleFirebasePermissionLock(err) {
  const isDenied =
    typeof isFirebasePermissionDeniedError === "function"
      ? isFirebasePermissionDeniedError(err)
      : String((err && (err.code || err.message)) || "")
          .toLowerCase()
          .includes("permission");

  if (isDenied && typeof showDatabaseLockedOverlay === "function") {
    const lockedMsg =
      typeof DB_LOCKED_MESSAGE !== "undefined"
        ? DB_LOCKED_MESSAGE
        : "Cơ sở dữ liệu đã bị HuySaBo khóa";
    showDatabaseLockedOverlay(lockedMsg);
    return true;
  }
  return false;
}

function syncScanStateToFirebase() {
  if (!auditLiveScanRef || isApplyingRemoteScanState) return;

  const payload = {
    uploadKey: getActiveAuditUploadKey(),
    updatedAt: Date.now(),
    updatedBy: typeof AUDIT_CLIENT_ID !== "undefined" ? AUDIT_CLIENT_ID : "web_client",
    committedRows: Array.isArray(committedRows) ? committedRows : [],
    preScannedBoxLabels: Array.isArray(preScannedBoxLabels) ? preScannedBoxLabels : [],
    scannedIds:
      typeof allSessionUniqueCodes !== "undefined" && allSessionUniqueCodes
        ? Array.from(allSessionUniqueCodes)
        : []
  };

  remoteScanStateCache = {
    committedRows: payload.committedRows,
    preScannedBoxLabels: payload.preScannedBoxLabels,
    scannedIds: payload.scannedIds,
    uploadKey: payload.uploadKey,
    updatedAt: payload.updatedAt,
    updatedBy: payload.updatedBy
  };

  auditLiveScanRef.set(payload).catch((err) => {
    console.error("Lỗi đẩy dữ liệu quét lên Firebase:", err);
    handleFirebasePermissionLock(err);
  });
}

function isDuplicateScanCode(fullCode) {
  const target = String(fullCode || "").trim().toUpperCase();
  if (!target) return false;

  if (allSessionUniqueCodes && allSessionUniqueCodes.has(target)) {
    return true;
  }

  const remoteIds = Array.isArray(remoteScanStateCache.scannedIds)
    ? remoteScanStateCache.scannedIds
    : [];
  if (remoteIds.some((id) => String(id).trim().toUpperCase() === target)) {
    return true;
  }

  const remoteBoxes = Array.isArray(remoteScanStateCache.preScannedBoxLabels)
    ? remoteScanStateCache.preScannedBoxLabels
    : [];
  if (
    remoteBoxes.some(
      (b) => b && String(b.fullCode || "").trim().toUpperCase() === target
    )
  ) {
    return true;
  }

  return false;
}

function initLiveScanListener() {
  if (!auditLiveScanRef) return;

  auditLiveScanRef.on(
    "value",
    (snapshot) => {
      const data = snapshot.val();
      if (!data) return;

      const senderId = String(data.updatedBy || "");
      const currentClientId =
        typeof AUDIT_CLIENT_ID !== "undefined" ? String(AUDIT_CLIENT_ID) : "";

      const remoteRows = Array.isArray(data.committedRows) ? data.committedRows : [];
      const remoteBoxLabels = Array.isArray(data.preScannedBoxLabels)
        ? data.preScannedBoxLabels
        : [];
      const remoteScannedIds = Array.isArray(data.scannedIds) ? data.scannedIds : [];

      const normalizedRemoteIds = Array.from(
        new Set(
          remoteScannedIds
            .map((id) => String(id || "").trim().toUpperCase())
            .filter(Boolean)
        )
      );

      const previousRemoteKey =
        typeof remoteScanStateCache !== "undefined" ? remoteScanStateCache.uploadKey || "" : "";
      const nextRemoteKey = String(data.uploadKey || "");

      const isRemoteShiftReset =
        remoteRows.length === 0 &&
        remoteBoxLabels.length === 0 &&
        normalizedRemoteIds.length === 0;

      remoteScanStateCache = {
        committedRows: remoteRows,
        preScannedBoxLabels: remoteBoxLabels,
        scannedIds: normalizedRemoteIds,
        uploadKey: nextRemoteKey,
        updatedAt: Number(data.updatedAt || 0),
        updatedBy: senderId
      };

      if (senderId && currentClientId && senderId === currentClientId) {
        if (allSessionUniqueCodes) {
          allSessionUniqueCodes.clear();
          normalizedRemoteIds.forEach((id) => allSessionUniqueCodes.add(id));
        }
        if (typeof STORAGE_KEY_SCANNED_IDS !== "undefined") {
          try {
            if (allSessionUniqueCodes.size === 0) {
              localStorage.removeItem(STORAGE_KEY_SCANNED_IDS);
            } else {
              localStorage.setItem(
                STORAGE_KEY_SCANNED_IDS,
                JSON.stringify(Array.from(allSessionUniqueCodes))
              );
            }
          } catch (e) {
            console.warn("Không thể cập nhật danh sách mã đã quét vào localStorage:", e);
          }
        }
        return;
      }

      isApplyingRemoteScanState = true;
      try {
        committedRows = remoteRows;

        if (isRemoteShiftReset) {
          const localBoxLabels =
            Array.isArray(preScannedBoxLabels) && preScannedBoxLabels.length > 0
              ? preScannedBoxLabels
              : (() => {
                  try {
                    return JSON.parse(localStorage.getItem(STORAGE_KEY_PRE_BOX_LABELS) || "[]") || [];
                  } catch (_) {
                    return [];
                  }
                })();

          preScannedBoxLabels = localBoxLabels;
          if (typeof restorePreservedBoxLabelCodes === "function") {
            restorePreservedBoxLabelCodes();
          }

          localStorage.removeItem(STORAGE_KEY_COMMITTED);
          localStorage.removeItem(STORAGE_KEY_SCANNED_IDS);
          if (preScannedBoxLabels.length > 0) {
            localStorage.setItem(
              STORAGE_KEY_PRE_BOX_LABELS,
              JSON.stringify(preScannedBoxLabels)
            );
          } else {
            localStorage.removeItem(STORAGE_KEY_PRE_BOX_LABELS);
          }

          const syncKey = nextRemoteKey || previousRemoteKey || getActiveAuditUploadKey();
          const syncTime =
            (typeof latestRemoteUploadInfo !== "undefined" &&
              latestRemoteUploadInfo.uploadedAtFormatted) ||
            localStorage.getItem("greenlara_latest_uploaded_at_formatted") ||
            "";

          if (syncKey) {
            if (typeof saveLastResetUploadToStorage === "function") {
              saveLastResetUploadToStorage(syncKey, syncTime);
            } else if (typeof STORAGE_KEY_LAST_RESET_UPLOAD_KEY !== "undefined") {
              localStorage.setItem(STORAGE_KEY_LAST_RESET_UPLOAD_KEY, syncKey);
            }
          }

          if (typeof clearActiveCounters === "function") {
            clearActiveCounters();
          }
          if (typeof setScanFeedback === "function") {
            setScanFeedback("", "info", "Ca hiện tại đã được làm mới (giữ nguyên Nhãn Hộp).");
          }
          if (typeof clearResetShiftToast === "function") {
            clearResetShiftToast();
          }
          if (typeof showShiftRefreshedToast === "function") {
            showShiftRefreshedToast("Ca hiện tại đã được làm mới (giữ nguyên Nhãn Hộp).");
          }
        } else {
          preScannedBoxLabels = remoteBoxLabels;
          if (allSessionUniqueCodes) {
            allSessionUniqueCodes.clear();
            normalizedRemoteIds.forEach((id) => allSessionUniqueCodes.add(id));
          }
          if (typeof syncCommittedRowsWithPreBoxLabels === "function") {
            syncCommittedRowsWithPreBoxLabels();
          }
          localStorage.setItem(STORAGE_KEY_COMMITTED, JSON.stringify(committedRows));
          localStorage.setItem(
            STORAGE_KEY_SCANNED_IDS,
            JSON.stringify(Array.from(allSessionUniqueCodes || []))
          );
          localStorage.setItem(STORAGE_KEY_PRE_BOX_LABELS, JSON.stringify(preScannedBoxLabels));
        }

        if (typeof renderPreBoxBatch === "function") renderPreBoxBatch();
        if (typeof renderCommittedSummary === "function") renderCommittedSummary();
        if (typeof updateCounterDisplay === "function") updateCounterDisplay();
      } finally {
        setTimeout(() => {
          isApplyingRemoteScanState = false;
        }, 120);
      }
    },
    (error) => {
      console.error("Lỗi lắng nghe dữ liệu quét từ Firebase:", error);
      if (typeof handleFirebasePermissionLock === "function") {
        handleFirebasePermissionLock(error);
      }
    }
  );
}

function executeClearAllPreBoxLabels() {
  preScannedBoxLabels.forEach((item) => {
    const code = String((item && item.fullCode) || "").trim().toUpperCase();
    if (code && allSessionUniqueCodes) {
      allSessionUniqueCodes.delete(code);
    }
  });

  preScannedBoxLabels = [];

  if (typeof syncCommittedRowsWithPreBoxLabels === "function") {
    syncCommittedRowsWithPreBoxLabels();
  }

  try {
    localStorage.removeItem(STORAGE_KEY_PRE_BOX_LABELS);
  } catch (err) {
    console.warn("Không thể xóa Nhãn Hộp trong localStorage:", err);
  }

  if (typeof saveInventoryToStorage === "function") {
    saveInventoryToStorage();
  }

  if (typeof renderPreBoxBatch === "function") {
    renderPreBoxBatch();
  }

  if (typeof renderCommittedSummary === "function") {
    renderCommittedSummary();
  }

  if (typeof updateCounterDisplay === "function") {
    updateCounterDisplay();
  }

  if (typeof setScanFeedback === "function") {
    setScanFeedback("", "info", "Đã xóa toàn bộ dữ liệu Nhãn Hộp và cập nhật lại số liệu bên dưới.");
  }

  const scannerEl = document.getElementById("qrScannerInput");
  if (scannerEl) scannerEl.focus();
}

function clearAllPreBoxLabels(e) {
  if (e) e.stopPropagation();

  if (!Array.isArray(preScannedBoxLabels) || preScannedBoxLabels.length === 0) {
    setScanFeedback("", "info", "Hiện không có dữ liệu Nhãn Hộp nào để xóa.");
    const scannerEl = document.getElementById("qrScannerInput");
    if (scannerEl) scannerEl.focus();
    return;
  }

  if (typeof openClearAllPreBoxConfirmModal === "function") {
    openClearAllPreBoxConfirmModal(() => {
      executeClearAllPreBoxLabels();
    });
    return;
  }

  if (!confirm("Xóa hết toàn bộ dữ liệu Nhãn Hộp đã quét?")) return;
  executeClearAllPreBoxLabels();
}

function syncCommittedRowsWithPreBoxLabels() {
  if (!Array.isArray(committedRows) || committedRows.length === 0) return;

  committedRows.forEach((row) => {
    if (!row || !row.sku) return;

    const brandCode = row.brand === "SA" || row.brand === "BE" ? row.brand : "ALL";
    const newBoxLabelCount =
      typeof getPreBoxCountForSku === "function"
        ? getPreBoxCountForSku(row.sku, brandCode)
        : 0;
    const newBoxLabelPieces =
      typeof getPreBoxPiecesForSku === "function"
        ? getPreBoxPiecesForSku(row.sku, brandCode)
        : 0;

    const scannedPieces =
      row.scannedPieces !== undefined && row.scannedPieces !== null
        ? Number(row.scannedPieces) || 0
        : (Number(row.boxPieces) || 0) + (Number(row.singlePieces) || 0);

    const newTotalPieces = scannedPieces + newBoxLabelPieces;
    const expectedQty =
      row.expectedQty !== undefined ? row.expectedQty : getExpectedQtyForSku(row.sku, brandCode);

    row.boxLabelCount = newBoxLabelCount;
    row.boxLabelPieces = newBoxLabelPieces;
    row.scannedPieces = scannedPieces;
    row.totalPieces = newTotalPieces;
    row.diffQty =
      expectedQty !== null && expectedQty !== undefined ? newTotalPieces - expectedQty : null;
  });
}

function openClearAllPreBoxConfirmModal(onConfirm) {
  const existing = document.getElementById("auditClearPreBoxConfirmBackdrop");
  if (existing) existing.remove();

  const totalBoxes = Array.isArray(preScannedBoxLabels) ? preScannedBoxLabels.length : 0;
  const totalPieces = (Array.isArray(preScannedBoxLabels) ? preScannedBoxLabels : []).reduce(
    (sum, item) => sum + (Number(item && item.qty) || 0),
    0
  );

  const backdrop = document.createElement("div");
  backdrop.id = "auditClearPreBoxConfirmBackdrop";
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
          Xác nhận xóa hết Nhãn Hộp?
        </div>
        <div style="font-size:13.5px;color:#4b5e53;line-height:1.5;margin-top:5px;">
          Toàn bộ dữ liệu Nhãn Hộp đã quét (<strong>${totalBoxes} hộp • ${totalPieces} miếng</strong>) sẽ bị xóa khỏi danh sách.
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
        background:#dc2626;color:#ffffff;font-weight:700;font-size:13.5px;
        cursor:pointer;font-family:inherit;box-shadow:0 4px 12px rgba(220,38,38,0.25);
      ">Xóa hết hộp</button>
    </div>
  `;

  backdrop.appendChild(card);
  document.body.appendChild(backdrop);

  const cancelBtn = card.querySelector('[data-action="cancel"]');
  const confirmBtn = card.querySelector('[data-action="confirm"]');

  const closeModal = () => {
    document.removeEventListener("keydown", handleKeyDown);
    backdrop.remove();
    const scannerEl = document.getElementById("qrScannerInput");
    if (scannerEl && typeof activeStation !== "undefined" && activeStation === "audit") {
      scannerEl.focus();
    }
  };

  const handleConfirm = () => {
    document.removeEventListener("keydown", handleKeyDown);
    backdrop.remove();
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

function extractAuditItemsFromRows(rows) {
  let skuColIdx = 0;
  let qtyColIdx = 5;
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

function applySharedAuditItems(items, fileName = "Cloud", fromRemote = false, updatedAtText = "") {
  if (!Array.isArray(items) || items.length === 0) return;

  const formattedLines = items.map((item) => `${item.code}\t${item.qty}`).join("\n");

  if (typeof importedTargets === "object" && importedTargets !== null) {
    Object.keys(importedTargets).forEach((k) => delete importedTargets[k]);
  }
  if (typeof parseImportLines === "function") {
    parseImportLines(formattedLines);
  }

  if (updatedAtText) {
    importedFileUpdatedAt = updatedAtText;
    try {
      localStorage.setItem(STORAGE_KEY_AUDIT_FILE_UPDATED_AT, updatedAtText);
    } catch (e) {
      console.warn("Không thể lưu thời gian cập nhật file vào localStorage:", e);
    }
  }

  if (typeof recalculateAllAuditStatsOnNewFile === "function") {
    recalculateAllAuditStatsOnNewFile();
  }

  updateImportedBadge();

  if (typeof setScanFeedback === "function") {
    const prefix = fromRemote ? "Đã nhận dữ liệu mới từ máy tải file" : "Đã tải và phát dữ liệu";
    setScanFeedback("", "success", `${prefix} (${items.length} mã từ "${fileName}").`);
  }
}


function showNoShiftDataCreatedToast(
  message = "Không có dữ liệu ca, đã tạo mới ca."
) {
  const container =
    typeof ensureAuditToastContainer === "function"
      ? ensureAuditToastContainer()
      : document.getElementById("auditToastContainer");
  if (!container) return;

  const prevToast = container.querySelector(".audit-no-shift-toast");
  if (prevToast) {
    prevToast.remove();
  }

  const toast = document.createElement("div");
  toast.className = "audit-no-shift-toast";
  toast.setAttribute("role", "status");
  toast.style.cssText = `
    background: #102a24;
    color: #ecfdf5;
    border: 1px solid rgba(52, 211, 153, 0.45);
    border-radius: 12px;
    padding: 13px 16px;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.25);
    display: flex;
    flex-direction: column;
    gap: 3px;
    max-width: 360px;
    font-family: inherit;
    pointer-events: none;
  `;

  const title = document.createElement("div");
  title.textContent = "Khởi tạo ca mới";
  title.style.cssText = `
    font-size: 13px;
    font-weight: 700;
    color: #6ee7b7;
  `;

  const body = document.createElement("div");
  body.textContent = message;
  body.style.cssText = `
    font-size: 13px;
    line-height: 1.45;
    color: rgba(236, 253, 245, 0.95);
  `;

  toast.appendChild(title);
  toast.appendChild(body);
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3500);
}

function autoCreateNewShiftWithoutConfirm() {
  if (typeof executeClearCommittedData === "function") {
    executeClearCommittedData({ skipRefreshedToast: true });
  } else {
    const preservedBoxLabelCodes = getPreservedBoxLabelCodes();
    committedRows = [];
    restorePreservedBoxLabelCodes(preservedBoxLabelCodes);

    if (typeof saveInventoryToStorage === "function") {
      saveInventoryToStorage();
    }
    if (typeof renderPreBoxBatch === "function") renderPreBoxBatch();
    if (typeof renderCommittedSummary === "function") renderCommittedSummary();
    if (typeof clearActiveCounters === "function") clearActiveCounters();
  }

  const activeUploadKey =
    (typeof latestRemoteUploadInfo !== "undefined" && latestRemoteUploadInfo.uploadKey) ||
    (typeof buildUploadKey === "function"
      ? buildUploadKey(
          localStorage.getItem("greenlara_latest_uploaded_at_formatted") || "",
          localStorage.getItem("greenlara_latest_audit_upload_id") || ""
        )
      : "");

  const activeUploadTime =
    (typeof latestRemoteUploadInfo !== "undefined" &&
      latestRemoteUploadInfo.uploadedAtFormatted) ||
    localStorage.getItem("greenlara_latest_uploaded_at_formatted") ||
    "";

  if (activeUploadKey) {
    if (typeof saveLastResetUploadToStorage === "function") {
      saveLastResetUploadToStorage(activeUploadKey, activeUploadTime);
    } else {
      localStorage.setItem("greenlara_last_reset_upload_key", activeUploadKey);
    }
  }

  if (typeof clearResetShiftToast === "function") {
    clearResetShiftToast();
  }

  showNoShiftDataCreatedToast("Không có dữ liệu ca, đã tạo mới ca (giữ nguyên Nhãn Hộp).");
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
        applySharedAuditItems(
          payload.items,
          payload.fileName || "Cloud",
          true,
          remoteFormatted
        );
      }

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
  initLiveScanListener();
  initUpdateAnnouncementModal();

  const cachedId = localStorage.getItem("greenlara_latest_audit_upload_id") || "";
  const cachedTime =
    localStorage.getItem("greenlara_latest_uploaded_at_formatted") ||
    localStorage.getItem(STORAGE_KEY_AUDIT_FILE_UPDATED_AT) ||
    "";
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

  updateImportedBadge();
  checkAndEnforceShiftResetOnLoad();

  let hadSavedDraft = false;
  try {
    const rawDraft = localStorage.getItem(STORAGE_KEY_DRAFT_SCAN);
    if (rawDraft) {
      const parsedDraft = JSON.parse(rawDraft);
      if (parsedDraft && typeof parsedDraft === "object") {
        lockedTargetSku = String(parsedDraft.lockedTargetSku || "");
        currentBoxCount = Number(parsedDraft.currentBoxCount) || 0;
        currentBoxPieces = Number(parsedDraft.currentBoxPieces) || 0;
        currentSinglePieces = Number(parsedDraft.currentSinglePieces) || 0;
        currentDuplicateCount = Number(parsedDraft.currentDuplicateCount) || 0;
        currentWrongSkuCount = Number(parsedDraft.currentWrongSkuCount) || 0;
        currentScanLogs = Array.isArray(parsedDraft.currentScanLogs)
          ? parsedDraft.currentScanLogs
          : [];
        hadSavedDraft =
          Boolean(lockedTargetSku) ||
          currentBoxCount > 0 ||
          currentBoxPieces > 0 ||
          currentSinglePieces > 0 ||
          currentDuplicateCount > 0 ||
          currentWrongSkuCount > 0 ||
          currentScanLogs.length > 0;
      }
    }
  } catch (_) {}

  if (hadSavedDraft || lockedTargetSku || (Array.isArray(currentScanLogs) && currentScanLogs.length > 0)) {
    executeCancelCurrentSku({ skipConfirm: true, silent: false });
  }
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

  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
}
