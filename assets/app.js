(function () {
  "use strict";

  // 1. Theme Toggle
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("jp_stock_theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }

  function updateThemeButton(btn) {
    const isDark = root.getAttribute("data-theme") === "dark";
    btn.textContent = isDark ? "ライト表示" : "ダーク表示";
    btn.setAttribute("aria-pressed", String(isDark));
  }

  document.addEventListener("DOMContentLoaded", function () {
    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      updateThemeButton(themeBtn);
      themeBtn.addEventListener("click", function () {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        localStorage.setItem("jp_stock_theme", next);
        updateThemeButton(themeBtn);
      });
    }

    initStockTable();
    initNisaSimulator();
  });

  // 2. Interactive Stock Table (Search, Sector Filter, Quick Chips, Sort)
  function initStockTable() {
    const table = document.getElementById("stockTable");
    if (!table) return;

    const tbody = table.querySelector("tbody");
    const rows = Array.from(tbody.querySelectorAll("tr"));
    const searchInput = document.getElementById("stockSearch");
    const sectorSelect = document.getElementById("sectorFilter");
    const resultCount = document.getElementById("resultCount");
    const chipButtons = Array.from(document.querySelectorAll(".chip-btn[data-chip]"));
    const sortHeaders = Array.from(table.querySelectorAll("thead th.sortable"));

    let activeChip = "all";
    let sortKey = "score";
    let sortDir = "desc";

    function applyFilterAndSort() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const sector = sectorSelect ? sectorSelect.value : "all";

      const visible = [];
      rows.forEach(function (tr) {
        const code = (tr.dataset.code || "").toLowerCase();
        const name = (tr.dataset.name || "").toLowerCase();
        const rowSector = tr.dataset.sector || "";
        const yieldVal = parseFloat(tr.dataset.yield || "0");
        const pbrVal = parseFloat(tr.dataset.pbr || "999");
        const minInvest = parseFloat(tr.dataset.invest || "999999999");

        let ok = true;
        if (q && !(code.includes(q) || name.includes(q) || rowSector.toLowerCase().includes(q))) {
          ok = false;
        }
        if (ok && sector !== "all" && rowSector !== sector) {
          ok = false;
        }
        if (ok && activeChip === "high-yield" && yieldVal < 3.5) {
          ok = false;
        }
        if (ok && activeChip === "low-pbr" && !(pbrVal > 0 && pbrVal < 1.0)) {
          ok = false;
        }
        if (ok && activeChip === "under-200k" && minInvest > 200000) {
          ok = false;
        }

        tr.style.display = ok ? "" : "none";
        if (ok) visible.push(tr);
      });

      // Sort visible rows and re-append
      visible.sort(function (a, b) {
        const va = parseFloat(a.dataset[sortKey]);
        const vb = parseFloat(b.dataset[sortKey]);
        const na = Number.isFinite(va) ? va : (sortDir === "asc" ? 1e12 : -1e12);
        const nb = Number.isFinite(vb) ? vb : (sortDir === "asc" ? 1e12 : -1e12);
        return sortDir === "asc" ? na - nb : nb - na;
      });

      visible.forEach(function (tr, idx) {
        const rankCell = tr.querySelector(".js-rank");
        if (rankCell) rankCell.textContent = String(idx + 1);
        tbody.appendChild(tr);
      });

      if (resultCount) {
        resultCount.textContent = visible.length + " / " + rows.length + " 銘柄表示";
      }
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyFilterAndSort);
    }
    if (sectorSelect) {
      sectorSelect.addEventListener("change", applyFilterAndSort);
    }
    chipButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        chipButtons.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        activeChip = btn.dataset.chip || "all";
        applyFilterAndSort();
      });
    });

    sortHeaders.forEach(function (th) {
      th.addEventListener("click", function () {
        const key = th.dataset.sort;
        if (!key) return;
        if (sortKey === key) {
          sortDir = sortDir === "desc" ? "asc" : "desc";
        } else {
          sortKey = key;
          sortDir = (key === "pbr" || key === "per" || key === "invest") ? "asc" : "desc";
        }
        sortHeaders.forEach(function (h) {
          const base = h.dataset.label || h.textContent.replace(/[▲▼]/g, "").trim();
          h.dataset.label = base;
          h.textContent = base;
        });
        th.textContent = (th.dataset.label || th.textContent) + (sortDir === "desc" ? " ▼" : " ▲");
        applyFilterAndSort();
      });
    });

    applyFilterAndSort();
  }

  // 3. New NISA Tax-Free Dividend Simulator
  function initNisaSimulator() {
    const amountInput = document.getElementById("simAmount");
    const amountRange = document.getElementById("simAmountRange");
    const yieldInput = document.getElementById("simYield");
    const yieldRange = document.getElementById("simYieldRange");
    const presetSelect = document.getElementById("simPreset");

    if (!amountInput || !yieldInput) return;

    const outAnnual = document.getElementById("simAnnual");
    const outMonthly = document.getElementById("simMonthly");
    const outTaxSaved = document.getElementById("simTaxSaved");
    const outTenYear = document.getElementById("simTenYear");
    const outTenTaxSaved = document.getElementById("simTenTaxSaved");

    const TAX_RATE = 0.20315;

    function fmtYen(n) {
      return Math.round(n).toLocaleString("ja-JP") + "円";
    }

    function recalc() {
      const amountMan = Math.max(0, parseFloat(amountInput.value || "0"));
      const yPct = Math.max(0, parseFloat(yieldInput.value || "0"));
      const investYen = amountMan * 10000;
      const annual = investYen * (yPct / 100);
      const monthly = annual / 12;
      const taxSaved = annual * TAX_RATE;

      if (outAnnual) outAnnual.textContent = fmtYen(annual);
      if (outMonthly) outMonthly.textContent = fmtYen(monthly);
      if (outTaxSaved) outTaxSaved.textContent = "+" + fmtYen(taxSaved);
      if (outTenYear) outTenYear.textContent = fmtYen(annual * 10);
      if (outTenTaxSaved) outTenTaxSaved.textContent = "+" + fmtYen(taxSaved * 10);
    }

    function syncAmount(val) {
      amountInput.value = val;
      if (amountRange) amountRange.value = Math.min(1800, Math.max(10, parseFloat(val) || 10));
      recalc();
    }

    function syncYield(val) {
      yieldInput.value = val;
      if (yieldRange) yieldRange.value = Math.min(8, Math.max(1, parseFloat(val) || 1));
      recalc();
    }

    amountInput.addEventListener("input", function () { syncAmount(amountInput.value); });
    if (amountRange) {
      amountRange.addEventListener("input", function () { syncAmount(amountRange.value); });
    }
    yieldInput.addEventListener("input", function () { syncYield(yieldInput.value); });
    if (yieldRange) {
      yieldRange.addEventListener("input", function () { syncYield(yieldRange.value); });
    }
    if (presetSelect) {
      presetSelect.addEventListener("change", function () {
        const v = presetSelect.value;
        if (v) syncYield(v);
      });
    }

    recalc();
  }
})();
