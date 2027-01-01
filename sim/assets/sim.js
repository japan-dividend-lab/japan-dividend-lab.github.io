(function () {
  "use strict";

  var TAX_RATE = 0.20315;

  function fmtYen(n) {
    if (!isFinite(n)) return "0円";
    return Math.round(n).toLocaleString("ja-JP") + "円";
  }

  function fmtMan(n) {
    if (!isFinite(n)) return "0万円";
    var man = n / 10000;
    if (Math.abs(man) >= 10000) {
      return (man / 10000).toFixed(2) + "億円";
    }
    if (Math.abs(man) >= 100) {
      return Math.round(man).toLocaleString("ja-JP") + "万円";
    }
    return man.toFixed(1).replace(/\.0$/, "") + "万円";
  }

  function bindSync(rangeId, numId, onUpdate) {
    var rangeEl = document.getElementById(rangeId);
    var numEl = document.getElementById(numId);
    if (!rangeEl || !numEl) return;
    rangeEl.addEventListener("input", function () {
      numEl.value = rangeEl.value;
      onUpdate();
    });
    numEl.addEventListener("input", function () {
      var val = parseFloat(numEl.value);
      if (isNaN(val)) return;
      var min = parseFloat(rangeEl.min);
      var max = parseFloat(rangeEl.max);
      if (val >= min && val <= max) {
        rangeEl.value = val;
      }
      onUpdate();
    });
  }

  /* Navigation toggle */
  function initNav() {
    var btn = document.getElementById("nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* Quick Diagnosis on index.html */
  function initQuickDiagnosis() {
    var container = document.getElementById("quick-diagnosis");
    if (!container) return;

    var recs = {
      nisa: {
        title: "まずは「新NISA 複利シミュレーター」で将来額を確認",
        desc: "毎月3万〜5万円の積立でも、20年・年利5%で運用すると運用益の非課税メリットは数百万円規模になります。口座未開設なら手数料0円・クレカ積立対応のSBI証券または楽天証券が王道です。",
        toolUrl: "nisa-simulator.html",
        toolLabel: "新NISA複利を計算する",
        compareUrl: "compare-brokers.html",
        compareLabel: "おすすめ証券口座を比較"
      },
      dividend: {
        title: "「高配当株 必要資金シミュレーター」で配当ロードマップを作成",
        desc: "月5万円の配当を利回り4%で得るには、新NISAなら1,500万円で足りますが特定口座では約1,882万円必要です。新NISA成長投資枠の活用と銘柄分析ツールの併用が鍵になります。",
        toolUrl: "dividend-simulator.html",
        toolLabel: "必要資金・手取りを計算する",
        compareUrl: "compare-brokers.html",
        compareLabel: "高配当向け証券口座を見る"
      },
      furusato: {
        title: "「ふるさと納税 控除上限額シミュレーター」で今年の枠を把握",
        desc: "実質2,000円の自己負担で年収に応じた返礼品を受け取れる確実な節税策です。上限額を計算したうえで、配送が早い「さとふる」やコイン還元の「ふるなび」で年内に寄附を済ませましょう。",
        toolUrl: "furusato-simulator.html",
        toolLabel: "控除上限額を計算する",
        compareUrl: "compare-furusato.html",
        compareLabel: "ふるさと納税サイトを比較"
      },
      fire: {
        title: "「サイドFIRE・資産寿命シミュレーター」で必要資産と達成年数を算出",
        desc: "生活費の一部を副業やパート収入で補うサイドFIREなら、完全FIREの半分の資産でも実現可能です。4%ルールに基づく取り崩しシミュレーションで無理のない計画を立てましょう。",
        toolUrl: "fire-simulator.html",
        toolLabel: "サイドFIRE計画を計算する",
        compareUrl: "compare-brokers.html",
        compareLabel: "資産運用に強い証券を比較"
      }
    };

    var resultEl = document.getElementById("diag-result");
    var buttons = container.querySelectorAll(".diag-btn");

    function render(key) {
      var r = recs[key];
      if (!r || !resultEl) return;
      buttons.forEach(function (b) {
        b.classList.toggle("selected", b.getAttribute("data-goal") === key);
      });
      resultEl.innerHTML =
        "<h3 style='margin:0 0 6px;color:#0f2a4a;font-size:1.05rem;'>" + r.title + "</h3>" +
        "<p style='margin:0 0 12px;font-size:0.9rem;color:#334155;'>" + r.desc + "</p>" +
        "<div style='display:flex;flex-wrap:wrap;gap:10px;'>" +
        "<a class='btn btn-primary' href='" + r.toolUrl + "'>" + r.toolLabel + "</a>" +
        "<a class='btn btn-outline' href='" + r.compareUrl + "'>" + r.compareLabel + "</a>" +
        "</div>";
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        render(btn.getAttribute("data-goal"));
      });
    });
    render("nisa");
  }

  /* 1. New NISA Compound Simulator */
  function initNisaSim() {
    var root = document.getElementById("sim-nisa");
    if (!root) return;

    function calc() {
      var monthlyMan = Math.max(0, parseFloat(document.getElementById("nisa-monthly-num").value) || 0);
      var rate = Math.max(0, parseFloat(document.getElementById("nisa-rate-num").value) || 0);
      var years = Math.max(1, Math.min(40, Math.round(parseFloat(document.getElementById("nisa-years-num").value) || 1)));
      var initialMan = Math.max(0, parseFloat(document.getElementById("nisa-initial-num").value) || 0);

      var monthly = monthlyMan * 10000;
      var initial = initialMan * 10000;
      var rMonth = rate / 100 / 12;

      var balance = initial;
      var principal = initial;
      var series = [];

      for (var y = 1; y <= years; y++) {
        for (var m = 0; m < 12; m++) {
          balance = balance * (1 + rMonth) + monthly;
          principal += monthly;
        }
        var gain = Math.max(0, balance - principal);
        series.push({
          year: y,
          principal: principal,
          gain: gain,
          total: balance,
          taxSaved: gain * TAX_RATE
        });
      }

      var last = series[series.length - 1];
      var taxableNet = last.principal + last.gain * (1 - TAX_RATE);

      document.getElementById("nisa-out-total").textContent = fmtMan(last.total);
      document.getElementById("nisa-out-total-yen").textContent = fmtYen(last.total);
      document.getElementById("nisa-out-principal").textContent = fmtMan(last.principal);
      document.getElementById("nisa-out-gain").textContent = "+" + fmtMan(last.gain);
      document.getElementById("nisa-out-taxsaved").textContent = fmtMan(last.taxSaved);
      document.getElementById("nisa-out-taxable").textContent = "課税口座の手取り: " + fmtMan(taxableNet);

      var capNote = document.getElementById("nisa-cap-note");
      if (last.principal > 18000000) {
        capNote.style.display = "block";
        capNote.textContent = "※元本合計（" + fmtMan(last.principal) + "）が新NISAの生涯投資枠上限（1,800万円）を超えています。超過分は特定口座等での運用想定、または夫婦2名義（計3,600万円）での活用をご検討ください。";
      } else {
        capNote.style.display = "none";
      }

      renderNisaChart(series);
      renderNisaTable(series);
    }

    function renderNisaChart(series) {
      var wrap = document.getElementById("nisa-chart");
      var w = 640;
      var h = 260;
      var padL = 56;
      var padR = 16;
      var padT = 16;
      var padB = 34;
      var plotW = w - padL - padR;
      var plotH = h - padT - padB;
      var maxVal = Math.max(1000000, series[series.length - 1].total * 1.08);

      var svg = [];
      svg.push('<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="元本と運用益の推移グラフ" style="width:100%;height:auto;display:block;">');

      for (var g = 0; g <= 4; g++) {
        var gy = padT + plotH - (plotH * g / 4);
        var val = maxVal * g / 4;
        svg.push('<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#e2e8f0" stroke-width="1"/>');
        svg.push('<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="#64748b">' + fmtMan(val) + '</text>');
      }

      var count = series.length;
      var step = plotW / count;
      var barW = Math.max(4, Math.min(24, step * 0.72));
      var labelEvery = count <= 10 ? 1 : (count <= 20 ? 2 : 5);

      for (var i = 0; i < count; i++) {
        var d = series[i];
        var x = padL + i * step + (step - barW) / 2;
        var pH = (d.principal / maxVal) * plotH;
        var gH = (d.gain / maxVal) * plotH;
        var pY = padT + plotH - pH;
        var gY = pY - gH;

        svg.push('<rect x="' + x.toFixed(1) + '" y="' + pY.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + pH.toFixed(1) + '" fill="#0f2a4a"><title>' + d.year + '年目 元本: ' + fmtMan(d.principal) + '</title></rect>');
        svg.push('<rect x="' + x.toFixed(1) + '" y="' + gY.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + gH.toFixed(1) + '" fill="#0d9488"><title>' + d.year + '年目 運用益: ' + fmtMan(d.gain) + ' / 合計: ' + fmtMan(d.total) + '</title></rect>');

        if (d.year === 1 || d.year === count || d.year % labelEvery === 0) {
          svg.push('<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (h - 12) + '" text-anchor="middle" font-size="10" fill="#475569">' + d.year + '年</text>');
        }
      }

      svg.push("</svg>");
      wrap.innerHTML = svg.join("");
    }

    function renderNisaTable(series) {
      var tbody = document.getElementById("nisa-table-body");
      if (!tbody) return;
      var step = series.length > 15 ? 5 : 1;
      var rows = [];
      for (var i = 0; i < series.length; i++) {
        var d = series[i];
        if (d.year === 1 || d.year === series.length || d.year % step === 0) {
          rows.push(
            "<tr>" +
            "<td>" + d.year + "年目</td>" +
            "<td class='num'>" + fmtMan(d.principal) + "</td>" +
            "<td class='num' style='color:#0f766e;font-weight:700;'>+" + fmtMan(d.gain) + "</td>" +
            "<td class='num' style='font-weight:700;'>" + fmtMan(d.total) + "</td>" +
            "<td class='num'>" + fmtMan(d.taxSaved) + "</td>" +
            "</tr>"
          );
        }
      }
      tbody.innerHTML = rows.join("");
    }

    bindSync("nisa-monthly", "nisa-monthly-num", calc);
    bindSync("nisa-rate", "nisa-rate-num", calc);
    bindSync("nisa-years", "nisa-years-num", calc);
    bindSync("nisa-initial", "nisa-initial-num", calc);
    calc();
  }

  /* 2. High-Dividend Stock Simulator */
  function initDividendSim() {
    var root = document.getElementById("sim-dividend");
    if (!root) return;

    function calc() {
      var targetMonthMan = Math.max(0.5, parseFloat(document.getElementById("div-target-num").value) || 0);
      var yieldPct = Math.max(0.5, parseFloat(document.getElementById("div-yield-num").value) || 1);
      var currentMan = Math.max(0, parseFloat(document.getElementById("div-current-num").value) || 0);

      var targetAnnual = targetMonthMan * 10000 * 12;
      var y = yieldPct / 100;
      var netY = y * (1 - TAX_RATE);

      var reqNisa = targetAnnual / y;
      var reqTaxable = targetAnnual / netY;
      var reqDiff = reqTaxable - reqNisa;

      var curNisaAnnual = currentMan * 10000 * y;
      var curTaxAnnual = currentMan * 10000 * netY;
      var annualTaxDiff = curNisaAnnual - curTaxAnnual;

      document.getElementById("div-out-nisa-req").textContent = fmtMan(reqNisa);
      document.getElementById("div-out-nisa-sub").textContent = "年間配当 " + fmtMan(targetAnnual) + "（非課税）";
      document.getElementById("div-out-tax-req").textContent = fmtMan(reqTaxable);
      document.getElementById("div-out-diff").textContent = fmtMan(reqDiff);
      document.getElementById("div-out-cur-nisa").textContent = fmtYen(curNisaAnnual / 12) + " / 月";
      document.getElementById("div-out-cur-sub").textContent = "特定口座比で年間 +" + fmtYen(annualTaxDiff) + " 手取り増";

      renderDividendChart(reqNisa, reqTaxable);
      renderDividendTable(targetAnnual);
    }

    function renderDividendChart(reqNisa, reqTaxable) {
      var wrap = document.getElementById("div-chart");
      var maxV = Math.max(1000000, reqTaxable * 1.12);
      var nisaPct = Math.min(100, (reqNisa / maxV) * 100);
      var taxPct = Math.min(100, (reqTaxable / maxV) * 100);

      wrap.innerHTML =
        '<div style="margin-bottom:14px;">' +
          '<div style="display:flex;justify-content:space-between;font-size:0.85rem;font-weight:700;margin-bottom:4px;"><span>新NISA（非課税）の必要投資額</span><span style="color:#0f766e;">' + fmtMan(reqNisa) + '</span></div>' +
          '<div style="background:#e2e8f0;height:22px;border-radius:6px;overflow:hidden;"><div style="width:' + nisaPct.toFixed(1) + '%;height:100%;background:#0d9488;"></div></div>' +
        '</div>' +
        '<div>' +
          '<div style="display:flex;justify-content:space-between;font-size:0.85rem;font-weight:700;margin-bottom:4px;"><span>特定口座（20.315%課税）の必要投資額</span><span style="color:#0f2a4a;">' + fmtMan(reqTaxable) + '</span></div>' +
          '<div style="background:#e2e8f0;height:22px;border-radius:6px;overflow:hidden;"><div style="width:' + taxPct.toFixed(1) + '%;height:100%;background:#0f2a4a;"></div></div>' +
        '</div>';
    }

    function renderDividendTable(targetAnnual) {
      var tbody = document.getElementById("div-table-body");
      if (!tbody) return;
      var yields = [3.0, 3.5, 4.0, 4.5, 5.0, 6.0];
      var rows = yields.map(function (yp) {
        var nisa = targetAnnual / (yp / 100);
        var taxable = targetAnnual / ((yp / 100) * (1 - TAX_RATE));
        return (
          "<tr>" +
          "<td><strong>" + yp.toFixed(1) + "%</strong></td>" +
          "<td class='num' style='color:#0f766e;font-weight:700;'>" + fmtMan(nisa) + "</td>" +
          "<td class='num'>" + fmtMan(taxable) + "</td>" +
          "<td class='num'>" + fmtMan(taxable - nisa) + "</td>" +
          "</tr>"
        );
      });
      tbody.innerHTML = rows.join("");
    }

    bindSync("div-target", "div-target-num", calc);
    bindSync("div-yield", "div-yield-num", calc);
    bindSync("div-current", "div-current-num", calc);
    calc();
  }

  /* 3. Furusato Nozei Simulator */
  function initFurusatoSim() {
    var root = document.getElementById("sim-furusato");
    if (!root) return;

    function salaryDeduction(income) {
      if (income <= 1625000) return 550000;
      if (income <= 1800000) return income * 0.4 - 100000;
      if (income <= 3600000) return income * 0.3 + 80000;
      if (income <= 6600000) return income * 0.2 + 440000;
      if (income <= 8500000) return income * 0.1 + 1100000;
      return 1950000;
    }

    function incomeTaxRate(taxableIncome) {
      if (taxableIncome <= 1950000) return 0.05;
      if (taxableIncome <= 3300000) return 0.10;
      if (taxableIncome <= 6950000) return 0.20;
      if (taxableIncome <= 9000000) return 0.23;
      if (taxableIncome <= 18000000) return 0.33;
      if (taxableIncome <= 40000000) return 0.40;
      return 0.45;
    }

    function calc() {
      var incomeMan = Math.max(150, parseFloat(document.getElementById("furu-income-num").value) || 500);
      var income = incomeMan * 10000;
      var spouse = document.getElementById("furu-spouse").value === "yes";
      var depGen = parseInt(document.getElementById("furu-dep-gen").value, 10) || 0;
      var depSpec = parseInt(document.getElementById("furu-dep-spec").value, 10) || 0;

      var empDed = salaryDeduction(income);
      var salaryIncome = Math.max(0, income - empDed);
      var socialIns = Math.min(income * 0.15, 1950000);

      var incomeDed = 480000 + socialIns + (spouse ? 380000 : 0) + depGen * 380000 + depSpec * 630000;
      var residentDed = 430000 + socialIns + (spouse ? 330000 : 0) + depGen * 330000 + depSpec * 450000;

      var taxableIncome = Math.max(0, Math.floor((salaryIncome - incomeDed) / 1000) * 1000);
      var taxableResident = Math.max(0, Math.floor((salaryIncome - residentDed) / 1000) * 1000);

      var itRate = incomeTaxRate(taxableIncome);
      var residentTax = taxableResident * 0.10;

      var denom = 0.9 - itRate * 1.021;
      var limit = 0;
      if (residentTax > 0 && denom > 0) {
        limit = Math.floor(((residentTax * 0.2) / denom + 2000) / 1000) * 1000;
      }
      if (limit < 2000) limit = 0;

      var safeLimit = Math.max(0, Math.floor((limit * 0.92) / 1000) * 1000);
      var giftVal = Math.round(limit * 0.3);
      var netBenefit = Math.max(0, giftVal - 2000);

      document.getElementById("furu-out-limit").textContent = fmtYen(limit);
      document.getElementById("furu-out-safe").textContent = "安全目安（約92%）: " + fmtYen(safeLimit);
      document.getElementById("furu-out-gift").textContent = fmtYen(giftVal);
      document.getElementById("furu-out-benefit").textContent = "+" + fmtYen(netBenefit);
      document.getElementById("furu-out-rate").textContent = (itRate * 100).toFixed(0) + "%";

      var planEl = document.getElementById("furu-plan-list");
      if (planEl) {
        if (limit < 10000) {
          planEl.innerHTML = "<li>控除上限額が小さいため、他の控除（住宅ローン控除・医療費控除等）との兼ね合いをご確認ください。</li>";
        } else {
          var slots = Math.floor(safeLimit / 10000);
          planEl.innerHTML =
            "<li><strong>1万円枠 × " + slots + "自治体</strong>（ワンストップ特例は年5自治体以内が条件）</li>" +
            "<li>例：お米・日用品（ティッシュ/トイレットペーパー）などの生活必需品に充てると家計節約効果が最大化します。</li>" +
            "<li>残額（約" + fmtYen(Math.max(0, safeLimit - slots * 10000)) + "）は2,000〜5,000円の少額返礼品で調整可能です。</li>";
        }
      }
    }

    bindSync("furu-income", "furu-income-num", calc);
    ["furu-spouse", "furu-dep-gen", "furu-dep-spec"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("change", calc);
    });
    calc();
  }

  /* 4. Side FIRE & Asset Lifespan Simulator */
  function initFireSim() {
    var root = document.getElementById("sim-fire");
    if (!root) return;

    function calc() {
      var expenseMan = Math.max(5, parseFloat(document.getElementById("fire-expense-num").value) || 25);
      var sideMan = Math.max(0, parseFloat(document.getElementById("fire-side-num").value) || 0);
      var currentMan = Math.max(0, parseFloat(document.getElementById("fire-current-num").value) || 0);
      var monthlySaveMan = Math.max(0, parseFloat(document.getElementById("fire-save-num").value) || 0);
      var accRate = Math.max(0, parseFloat(document.getElementById("fire-acc-rate-num").value) || 5) / 100;
      var withdrawPct = Math.max(1, parseFloat(document.getElementById("fire-withdraw-num").value) || 4) / 100;
      var postRate = Math.max(0, parseFloat(document.getElementById("fire-post-rate-num").value) || 4) / 100;

      var gapMonth = Math.max(0, (expenseMan - sideMan) * 10000);
      var gapAnnual = gapMonth * 12;
      var targetAsset = gapAnnual > 0 ? gapAnnual / withdrawPct : 0;

      var cur = currentMan * 10000;
      var annualSave = monthlySaveMan * 10000 * 12;

      var yearsToFire = 0;
      var simAsset = cur;
      var accSeries = [{ year: 0, asset: simAsset, phase: "acc" }];

      if (targetAsset > cur) {
        for (var y = 1; y <= 50; y++) {
          simAsset = simAsset * (1 + accRate) + annualSave;
          accSeries.push({ year: y, asset: simAsset, phase: "acc" });
          if (simAsset >= targetAsset) {
            yearsToFire = y;
            break;
          }
        }
        if (simAsset < targetAsset) {
          yearsToFire = -1;
        }
      }

      /* Post-FIRE drawdown lifespan (up to 50 years) */
      var startDraw = yearsToFire >= 0 ? Math.max(simAsset, targetAsset) : simAsset;
      var drawAsset = startDraw;
      var lifespan = 50;
      var depleted = false;
      var drawSeries = [{ year: 0, asset: drawAsset }];

      for (var d = 1; d <= 50; d++) {
        drawAsset = drawAsset * (1 + postRate) - gapAnnual;
        if (drawAsset <= 0) {
          drawAsset = 0;
          if (!depleted) {
            lifespan = d;
            depleted = true;
          }
        }
        drawSeries.push({ year: d, asset: drawAsset });
      }

      document.getElementById("fire-out-target").textContent = fmtMan(targetAsset);
      document.getElementById("fire-out-gap").textContent = "資産から賄う不足額: 月" + fmtMan(gapMonth);
      document.getElementById("fire-out-years").textContent =
        targetAsset <= cur ? "達成済み" : (yearsToFire === -1 ? "50年超" : "約 " + yearsToFire + " 年");
      document.getElementById("fire-out-lifespan").textContent =
        gapAnnual === 0 ? "取り崩し不要" : (depleted ? "約 " + lifespan + " 年で枯渇" : "50年以上維持");
      document.getElementById("fire-out-fullfire").textContent =
        "完全FIRE必要額: " + fmtMan((expenseMan * 10000 * 12) / withdrawPct);

      renderFireChart(drawSeries, targetAsset);
    }

    function renderFireChart(drawSeries, targetAsset) {
      var wrap = document.getElementById("fire-chart");
      var w = 640;
      var h = 240;
      var padL = 56;
      var padR = 16;
      var padT = 16;
      var padB = 34;
      var plotW = w - padL - padR;
      var plotH = h - padT - padB;

      var maxV = Math.max(1000000, targetAsset * 1.1);
      drawSeries.forEach(function (p) {
        if (p.asset > maxV) maxV = p.asset * 1.08;
      });

      var svg = [];
      svg.push('<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="FIRE後の資産残高推移" style="width:100%;height:auto;display:block;">');

      for (var g = 0; g <= 4; g++) {
        var gy = padT + plotH - (plotH * g / 4);
        var val = maxV * g / 4;
        svg.push('<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#e2e8f0" stroke-width="1"/>');
        svg.push('<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="#64748b">' + fmtMan(val) + '</text>');
      }

      var pts = [];
      var areaPts = [];
      for (var i = 0; i < drawSeries.length; i++) {
        var x = padL + (i / (drawSeries.length - 1)) * plotW;
        var y = padT + plotH - (drawSeries[i].asset / maxV) * plotH;
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
        areaPts.push(x.toFixed(1) + "," + y.toFixed(1));
        if (i % 10 === 0) {
          svg.push('<text x="' + x.toFixed(1) + '" y="' + (h - 12) + '" text-anchor="middle" font-size="10" fill="#475569">' + i + '年後</text>');
        }
      }

      var firstX = padL.toFixed(1);
      var lastX = (padL + plotW).toFixed(1);
      var baseY = (padT + plotH).toFixed(1);
      svg.push('<polygon points="' + firstX + ',' + baseY + ' ' + areaPts.join(" ") + ' ' + lastX + ',' + baseY + '" fill="rgba(13,148,136,0.16)"/>');
      svg.push('<polyline fill="none" stroke="#0d9488" stroke-width="3" points="' + pts.join(" ") + '"/>');
      svg.push("</svg>");
      wrap.innerHTML = svg.join("");
    }

    bindSync("fire-expense", "fire-expense-num", calc);
    bindSync("fire-side", "fire-side-num", calc);
    bindSync("fire-current", "fire-current-num", calc);
    bindSync("fire-save", "fire-save-num", calc);
    bindSync("fire-acc-rate", "fire-acc-rate-num", calc);
    bindSync("fire-withdraw", "fire-withdraw-num", calc);
    bindSync("fire-post-rate", "fire-post-rate-num", calc);
    calc();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initQuickDiagnosis();
    initNisaSim();
    initDividendSim();
    initFurusatoSim();
    initFireSim();
  });
})();
