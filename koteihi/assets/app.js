// 固定費カット診断ラボ - インタラクティブ診断ロジック
(function () {
  "use strict";

  var AFFILIATES = {"rakuten_mobile": {"name": "楽天モバイル", "category": "sim", "badge": "無制限コスパNo.1", "url": "https://network.mobile.rakuten.co.jp/", "cta_text": "楽天モバイルの最新キャンペーンを見る", "note": "3GB 1,078円〜無制限 3,278円／国内通話アプリ無料", "asp_memo": "ASP承認後にアフィリエイトURLへ差し替え"}, "ahamo": {"name": "ahamo（アハモ）", "category": "sim", "badge": "ドコモ回線・品質重視", "url": "https://ahamo.com/", "cta_text": "ahamoの公式サイトで詳細を見る", "note": "30GB 2,970円／5分国内通話無料つき・海外ローミング対応", "asp_memo": "ASP承認後にアフィリエイトURLへ差し替え"}, "linemo": {"name": "LINEMO（ラインモ）", "category": "sim", "badge": "LINEギガフリー", "url": "https://www.linemo.jp/", "cta_text": "LINEMOのキャンペーンを確認する", "note": "3GB 990円〜／LINEのトーク・通話がデータ消費ゼロ", "asp_memo": "ASP承認後にアフィリエイトURLへ差し替え"}, "nuro_hikari": {"name": "NURO光", "category": "hikari", "badge": "最大2Gbps・高額還元", "url": "https://www.nuro.jp/hikari/", "cta_text": "NURO光のキャッシュバック特典を見る", "note": "独自回線で下り最大2Gbps／高額キャッシュバック＆工事費実質無料", "asp_memo": "ASP承認後にアフィリエイトURLへ差し替え"}, "docomo_hikari": {"name": "ドコモ光", "category": "hikari", "badge": "全国対応・ドコモ割", "url": "https://www.docomo.ne.jp/internet/hikari/", "cta_text": "ドコモ光のキャッシュバック詳細を見る", "note": "全国エリア対応／ドコモスマホとのセット割＆工事費実質無料", "asp_memo": "ASP承認後にアフィリエイトURLへ差し替え"}, "smbc_nl": {"name": "三井住友カード（NL）", "category": "card", "badge": "コンビニ7%還元＆SBI証券", "url": "https://www.smbc-card.com/nyukai/card/numberless.jsp", "cta_text": "三井住友カード（NL）の公式詳細を見る", "note": "年会費永年無料／対象コンビニ・飲食店でスマホタッチ決済最大7%還元", "asp_memo": "ASP承認後にアフィリエイトURLへ差し替え"}, "rakuten_card": {"name": "楽天カード", "category": "card", "badge": "基本1.0%＆楽天証券", "url": "https://www.rakuten-card.co.jp/", "cta_text": "楽天カードの入会キャンペーンを見る", "note": "年会費永年無料／基本還元率1.0%・楽天証券の新NISA積立に最適", "asp_memo": "ASP承認後にアフィリエイトURLへ差し替え"}};

  function yen(n) {
    return Math.round(n).toLocaleString("ja-JP") + "円";
  }

  function manYen(n) {
    if (n >= 10000) {
      return (n / 10000).toFixed(1) + "万円";
    }
    return yen(n);
  }

  function futureValueMonthly(monthlyAmount, annualRate, years) {
    if (monthlyAmount <= 0) return 0;
    var r = annualRate / 12;
    var m = years * 12;
    return monthlyAmount * ((Math.pow(1 + r, m) - 1) / r);
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 1. Mobile Navigation
  var navToggle = document.querySelector(".nav-toggle");
  var globalNav = document.getElementById("global-nav");
  if (navToggle && globalNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = globalNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  // 2. Index: 固定費まるごと削減シミュレーター
  var totalSim = document.getElementById("total-sim");
  if (totalSim) {
    var elPhone = document.getElementById("ts-phone");
    var elLines = document.getElementById("ts-lines");
    var elNet = document.getElementById("ts-net");
    var elCard = document.getElementById("ts-card");
    var elCardRate = document.getElementById("ts-card-rate");

    function updateTotalSim() {
      var phone = Number(elPhone.value) || 0;
      var lines = Number(elLines.value) || 1;
      var net = Number(elNet.value) || 0;
      var cardSpend = Number(elCard.value) || 0;
      var currentRate = Number(elCardRate.value) || 0;

      document.getElementById("ts-phone-val").textContent = yen(phone) + " / 人";
      document.getElementById("ts-lines-val").textContent = lines + "人";
      document.getElementById("ts-net-val").textContent = yen(net);
      document.getElementById("ts-card-val").textContent = yen(cardSpend);

      // 適正プラン目安: スマホ2,178円/人、光回線4,200円、クレカ最適化平均1.5%相当
      var phoneSave = Math.max(0, phone - 2178) * lines;
      var netSave = Math.max(0, net - 4200);
      var cardGain = Math.max(0, cardSpend * (0.015 - currentRate));

      var monthlyTotal = phoneSave + netSave + cardGain;
      var yearlyTotal = monthlyTotal * 12;
      var tenYearCash = yearlyTotal * 10;
      var nisa10 = futureValueMonthly(monthlyTotal, 0.05, 10);
      var nisa20 = futureValueMonthly(monthlyTotal, 0.05, 20);

      document.getElementById("ts-res-year").textContent = yen(yearlyTotal);
      document.getElementById("ts-res-month").textContent = yen(monthlyTotal);
      document.getElementById("ts-res-10y").textContent = manYen(tenYearCash);
      document.getElementById("ts-res-nisa10").textContent = manYen(nisa10);
      document.getElementById("ts-res-nisa20").textContent = manYen(nisa20);

      var breakdownEl = document.getElementById("ts-breakdown");
      var maxPart = Math.max(phoneSave * 12, netSave * 12, cardGain * 12, 1);
      var parts = [
        { name: "スマホ代の見直し", val: phoneSave * 12, link: "sim-simulator.html", linkText: "スマホ診断へ" },
        { name: "光回線の見直し", val: netSave * 12, link: "compare-hikari.html", linkText: "光回線比較へ" },
        { name: "クレカ還元率の見直し", val: cardGain * 12, link: "card-simulator.html", linkText: "クレカ診断へ" }
      ];
      breakdownEl.innerHTML = parts.map(function (p) {
        var pct = Math.max(4, Math.round((p.val / maxPart) * 100));
        return (
          '<div class="bar-item">' +
            '<div class="bar-head">' +
              '<span class="bar-name">' + escHtml(p.name) + '</span>' +
              '<span class="bar-val">年間 +' + yen(p.val) + '</span>' +
            '</div>' +
            '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="bar-meta"><span>月間目安: ' + yen(p.val / 12) + '</span>' +
            '<a href="' + p.link + '" class="btn btn-outline btn-sm">' + escHtml(p.linkText) + '</a></div>' +
          '</div>'
        );
      }).join("");
    }

    [elPhone, elLines, elNet, elCard, elCardRate].forEach(function (el) {
      el.addEventListener("input", updateTotalSim);
      el.addEventListener("change", updateTotalSim);
    });
    updateTotalSim();
  }

  // 3. SIM Simulator: スマホ代節約シミュレーター
  var simSim = document.getElementById("sim-sim");
  if (simSim) {
    var elCur = document.getElementById("ss-current");
    var elGb = document.getElementById("ss-gb");
    var elFam = document.getElementById("ss-family");

    function calcSimPlans(gb, family) {
      // 楽天モバイル最強プラン（家族割 -110円/人）
      var rakutenBase = gb <= 3 ? 1078 : gb <= 20 ? 2178 : 3278;
      var rakutenMonthly = Math.max(968, rakutenBase - (family >= 2 ? 110 : 0));
      var rakutenPlan = gb <= 3 ? "〜3GB段階" : gb <= 20 ? "〜20GB段階" : "データ無制限";

      // ahamo
      var ahamoMonthly = gb <= 30 ? 2970 : 4950;
      var ahamoPlan = gb <= 30 ? "30GB（5分通話無料込）" : "大盛り110GB（5分通話無料込）";

      // LINEMO
      var linemoMonthly = gb <= 3 ? 990 : gb <= 10 ? 2090 : 2970;
      var linemoPlan = gb <= 3 ? "ベストプラン〜3GB" : gb <= 10 ? "ベストプラン〜10GB" : "ベストプランV 30GB";

      // povo2.0 (トッピング目安)
      var povoMonthly = gb <= 3 ? 990 : gb <= 20 ? 2163 : gb <= 30 ? 2700 : 3300;
      var povoPlan = gb <= 3 ? "3GB(30日間)" : gb <= 20 ? "60GB(90日)月額換算" : gb <= 30 ? "30GB(30日間)" : "使い放題トッピング目安";

      return [
        { key: "rakuten_mobile", name: "楽天モバイル", monthly: rakutenMonthly, plan: rakutenPlan, note: "Rakuten Linkで国内通話無料・データ無制限あり" },
        { key: "ahamo", name: "ahamo（アハモ）", monthly: ahamoMonthly, plan: ahamoPlan, note: "ドコモ高品質回線・5分通話無料＆海外利用対応" },
        { key: "linemo", name: "LINEMO（ラインモ）", monthly: linemoMonthly, plan: linemoPlan, note: "ソフトバンク回線・LINEギガフリー対応" },
        { key: null, name: "povo2.0", monthly: povoMonthly, plan: povoPlan, note: "基本料0円・必要な分だけデータトッピング", fallbackUrl: "compare-sim.html" }
      ];
    }

    function updateSimSim() {
      var cur = Number(elCur.value) || 0;
      var gb = Number(elGb.value) || 1;
      var fam = Number(elFam.value) || 1;

      document.getElementById("ss-current-val").textContent = yen(cur) + " / 人";
      document.getElementById("ss-gb-val").textContent = gb >= 35 ? "無制限（35GB以上）" : gb + "GB";
      document.getElementById("ss-family-val").textContent = fam + "人";

      var plans = calcSimPlans(gb, fam).map(function (p) {
        var annualSave = Math.max(0, (cur - p.monthly) * fam * 12);
        return Object.assign({}, p, {
          annualSave: annualSave,
          tenYearSave: annualSave * 10
        });
      });
      plans.sort(function (a, b) { return b.annualSave - a.annualSave; });

      var best = plans[0];
      document.getElementById("ss-best-name").textContent = best.name;
      document.getElementById("ss-best-save").textContent = yen(best.annualSave);
      document.getElementById("ss-best-10y").textContent = manYen(best.tenYearSave);

      var maxSave = Math.max(best.annualSave, 1);
      var listEl = document.getElementById("ss-ranking");
      listEl.innerHTML = plans.map(function (p, idx) {
        var pct = Math.max(8, Math.round((p.annualSave / maxSave) * 100));
        var ctaHtml = "";
        if (p.key && AFFILIATES[p.key]) {
          var aff = AFFILIATES[p.key];
          ctaHtml = '<a href="' + escHtml(aff.url) + '" target="_blank" rel="sponsored noopener noreferrer" class="btn btn-cta btn-sm">公式サイトを見る</a>';
        } else {
          ctaHtml = '<a href="compare-sim.html" class="btn btn-outline btn-sm">詳細を比較する</a>';
        }
        return (
          '<div class="bar-item' + (idx === 0 ? " is-top" : "") + '">' +
            '<div class="bar-head">' +
              '<span class="bar-name"><span class="rank-pill' + (idx === 0 ? " is-gold" : "") + '">' + (idx + 1) + '位</span>' + escHtml(p.name) + '</span>' +
              '<span class="bar-val">年間 ' + yen(p.annualSave) + ' お得</span>' +
            '</div>' +
            '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="bar-meta">' +
              '<span>月額 ' + yen(p.monthly) + '/人（' + escHtml(p.plan) + '）｜10年で ' + manYen(p.tenYearSave) + '</span>' +
              ctaHtml +
            '</div>' +
          '</div>'
        );
      }).join("");
    }

    [elCur, elGb, elFam].forEach(function (el) {
      el.addEventListener("input", updateSimSim);
      el.addEventListener("change", updateSimSim);
    });
    updateSimSim();
  }

  // 4. Hikari Simulator: 光回線 実質月額シミュレーター
  var hikariSim = document.getElementById("hikari-sim");
  if (hikariSim) {
    var houseType = "detached";
    var carrier = "docomo";

    var HIKARI_DATA = [
      { key: "nuro_hikari", name: "NURO光（2ギガ）", detached: 5200, mansion: 3850, cb: 45000, fee: 3300, setCarriers: ["softbank"], setDiscount: 1100, speed: "下り最大2Gbps（独自回線）" },
      { key: "docomo_hikari", name: "ドコモ光（1ギガ）", detached: 5720, mansion: 4400, cb: 35000, fee: 3300, setCarriers: ["docomo"], setDiscount: 1100, speed: "下り最大1Gbps（全国対応）" },
      { key: null, name: "楽天ひかり", detached: 5280, mansion: 4180, cb: 0, fee: 1980, setCarriers: ["rakuten"], setDiscount: 0, bonusNote: "楽天SPU+2倍対象", speed: "下り最大1Gbps（IPv6対応）" },
      { key: null, name: "ソフトバンク光", detached: 5720, mansion: 4180, cb: 40000, fee: 3300, setCarriers: ["softbank"], setDiscount: 1100, speed: "下り最大1Gbps（おうち割対応）" }
    ];

    function updateHikariSim() {
      var results = HIKARI_DATA.map(function (h) {
        var base = houseType === "detached" ? h.detached : h.mansion;
        var setDisc = h.setCarriers.indexOf(carrier) !== -1 ? h.setDiscount : 0;
        var total24 = base * 24 + h.fee - h.cb - setDisc * 24;
        var effMonthly = Math.round(total24 / 24);
        return Object.assign({}, h, { base: base, setDisc: setDisc, effMonthly: effMonthly });
      });
      results.sort(function (a, b) { return a.effMonthly - b.effMonthly; });

      var maxEff = Math.max.apply(null, results.map(function (r) { return r.effMonthly; })) || 6000;
      var listEl = document.getElementById("hs-ranking");
      listEl.innerHTML = results.map(function (r, idx) {
        var pct = Math.max(25, Math.round((r.effMonthly / maxEff) * 100));
        var ctaHtml = "";
        if (r.key && AFFILIATES[r.key]) {
          ctaHtml = '<a href="' + escHtml(AFFILIATES[r.key].url) + '" target="_blank" rel="sponsored noopener noreferrer" class="btn btn-cta btn-sm">特典を確認する</a>';
        } else {
          ctaHtml = '<a href="#hikari-table" class="btn btn-outline btn-sm">比較表を見る</a>';
        }
        var discText = r.setDisc > 0 ? "スマホセット割 -" + yen(r.setDisc) + "/月適用" : (r.bonusNote || "キャッシュバック反映");
        return (
          '<div class="bar-item' + (idx === 0 ? " is-top" : "") + '">' +
            '<div class="bar-head">' +
              '<span class="bar-name"><span class="rank-pill' + (idx === 0 ? " is-gold" : "") + '">' + (idx + 1) + '位</span>' + escHtml(r.name) + '</span>' +
              '<span class="bar-val">実質 ' + yen(r.effMonthly) + ' / 月</span>' +
            '</div>' +
            '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="bar-meta">' +
              '<span>基本 ' + yen(r.base) + '｜CB ' + yen(r.cb) + '｜' + escHtml(discText) + '</span>' +
              ctaHtml +
            '</div>' +
          '</div>'
        );
      }).join("");
    }

    hikariSim.querySelectorAll("[data-house]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        houseType = btn.getAttribute("data-house");
        hikariSim.querySelectorAll("[data-house]").forEach(function (b) { b.classList.remove("is-selected"); });
        btn.classList.add("is-selected");
        updateHikariSim();
      });
    });

    var elCarrier = document.getElementById("hs-carrier");
    if (elCarrier) {
      elCarrier.addEventListener("change", function () {
        carrier = elCarrier.value;
        updateHikariSim();
      });
    }
    updateHikariSim();
  }

  // 5. Card Simulator: クレジットカード年間獲得ポイントシミュレーター
  var cardSim = document.getElementById("card-sim");
  if (cardSim) {
    var elLife = document.getElementById("cs-life");
    var elConv = document.getElementById("cs-conv");
    var elNisa = document.getElementById("cs-nisa");

    function updateCardSim() {
      var life = Number(elLife.value) || 0;
      var conv = Number(elConv.value) || 0;
      var nisa = Number(elNisa.value) || 0;

      document.getElementById("cs-life-val").textContent = yen(life);
      document.getElementById("cs-conv-val").textContent = yen(conv);
      document.getElementById("cs-nisa-val").textContent = yen(nisa);

      var cards = [
        {
          key: "smbc_nl",
          name: "三井住友カード（NL）",
          annualPts: (life * 0.005 + conv * 0.07 + nisa * 0.005) * 12,
          detail: "一般0.5%＋対象コンビニ/飲食店7.0%＋SBI証券NISA積立0.5%"
        },
        {
          key: "rakuten_card",
          name: "楽天カード",
          annualPts: (life * 0.01 + conv * 0.01 + nisa * 0.005) * 12,
          detail: "一般1.0%＋コンビニ等1.0%＋楽天証券NISA積立0.5%"
        },
        {
          key: null,
          name: "リクルートカード",
          annualPts: (life * 0.012 + conv * 0.012) * 12,
          detail: "どこでも高還元1.2%（クレカ積立は非対応）"
        }
      ];
      cards.sort(function (a, b) { return b.annualPts - a.annualPts; });

      var best = cards[0];
      document.getElementById("cs-best-name").textContent = best.name;
      document.getElementById("cs-best-pts").textContent = Math.round(best.annualPts).toLocaleString("ja-JP") + " pt";
      document.getElementById("cs-best-10y").textContent = Math.round(best.annualPts * 10).toLocaleString("ja-JP") + " pt";

      var maxPts = Math.max(best.annualPts, 1);
      var listEl = document.getElementById("cs-ranking");
      listEl.innerHTML = cards.map(function (c, idx) {
        var pct = Math.max(10, Math.round((c.annualPts / maxPts) * 100));
        var ctaHtml = "";
        if (c.key && AFFILIATES[c.key]) {
          ctaHtml = '<a href="' + escHtml(AFFILIATES[c.key].url) + '" target="_blank" rel="sponsored noopener noreferrer" class="btn btn-cta btn-sm">公式サイトを見る</a>';
        } else {
          ctaHtml = '<a href="compare-card.html" class="btn btn-outline btn-sm">詳細を比較する</a>';
        }
        return (
          '<div class="bar-item' + (idx === 0 ? " is-top" : "") + '">' +
            '<div class="bar-head">' +
              '<span class="bar-name"><span class="rank-pill' + (idx === 0 ? " is-gold" : "") + '">' + (idx + 1) + '位</span>' + escHtml(c.name) + '</span>' +
              '<span class="bar-val">年間 ' + Math.round(c.annualPts).toLocaleString("ja-JP") + ' pt</span>' +
            '</div>' +
            '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="bar-meta">' +
              '<span>' + escHtml(c.detail) + '｜10年で ' + Math.round(c.annualPts * 10).toLocaleString("ja-JP") + ' pt</span>' +
              ctaHtml +
            '</div>' +
          '</div>'
        );
      }).join("");
    }

    [elLife, elConv, elNisa].forEach(function (el) {
      el.addEventListener("input", updateCardSim);
      el.addEventListener("change", updateCardSim);
    });
    updateCardSim();
  }
})();
