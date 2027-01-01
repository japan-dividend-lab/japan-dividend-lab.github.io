/**
 * AI＆クラウド比較ナビ - Interactive Tools & UI Script
 * Zero external dependencies, UTF-8, ES6+
 */
(function () {
  "use strict";

  const yen = (n) => "¥" + Math.round(n).toLocaleString("ja-JP");
  const usd = (n) => "$" + Number(n).toFixed(2);
  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /* ========================================================================
     1. Mobile Navigation Toggle
     ======================================================================== */
  const navToggle = document.getElementById("navToggle");
  const navMobile = document.getElementById("navMobile");
  if (navToggle && navMobile) {
    navToggle.addEventListener("click", () => {
      const open = navMobile.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.textContent = open ? "閉じる ✕" : "メニュー ☰";
    });
  }

  /* ========================================================================
     2. Index: 30秒 AI・サーバー最適診断ツール
     ======================================================================== */
  const diagForm = document.getElementById("diagnosisForm");
  const diagResult = document.getElementById("diagnosisResult");

  if (diagForm && diagResult) {
    const updateChoiceHighlight = () => {
      diagForm.querySelectorAll(".choice-card").forEach((card) => {
        const input = card.querySelector("input");
        card.classList.toggle("selected", Boolean(input && input.checked));
      });
    };

    const renderDiagnosis = () => {
      updateChoiceHighlight();
      const purpose = diagForm.querySelector('input[name="purpose"]:checked')?.value || "blog";
      const budget = diagForm.querySelector('input[name="budget"]:checked')?.value || "cospa";
      const skill = diagForm.querySelector('input[name="skill"]:checked')?.value || "beginner";
      const affs = window.SITE_AFFILIATES || {};

      let primaryKey = "conoha_wing";
      let secondaryKey = "ai_school";
      let title = "";
      let summary = "";
      let aiStack = "";
      let guideLink = "compare-server.html";
      let guideLabel = "レンタルサーバー詳細比較を見る";

      if (purpose === "blog") {
        if (budget === "stable" || skill === "pro") {
          primaryKey = "xserver";
          title = "安定性重視の副業ブログ・SEOメディア構成";
          summary =
            "国内シェアNo.1の「エックスサーバー」に、記事構成・リライト用の「Claude Pro」または「ChatGPT Plus」を組み合わせるのが王道です。アクセス急増時でも安定稼働し、長期的なアフィリエイト収益基盤に向いています。";
        } else {
          primaryKey = "conoha_wing";
          title = "コスパ＆最速立ち上げのAI副業ブログ構成";
          summary =
            "初期費用無料・独自ドメイン2個永久無料の「ConoHa WING」なら、月額660円〜で今すぐWordPressを開設可能。生成AIと組み合わせれば記事作成の工数を1/3以下に短縮できます。";
        }
        secondaryKey = "ai_school";
        aiStack = "おすすめAI：Claude Pro（日本語執筆）＋ ChatGPT Plus（調査・画像）";
        guideLink = "compare-server.html";
        guideLabel = "レンタルサーバー比較ページへ";
      } else if (purpose === "bot") {
        if (budget === "stable") {
          primaryKey = "xserver_vps";
          title = "24時間自動売買・AI Bot高安定稼働構成";
          summary =
            "高クロックCPU＋NVMe SSD標準搭載の「Xserver VPS」が最適。株・FX自動売買やPythonスクレイピング、Discord Bot、AIエージェントの24時間常時稼働でも遅延や停止リスクを抑えられます。";
        } else if (skill === "pro") {
          primaryKey = "sakura_vps";
          title = "開発者向け・堅牢Linux VPS運用構成";
          summary =
            "パケットフィルタ標準装備＆2週間無料お試しの「さくらのVPS」なら、検証から本番運用までコストを抑えて安全に移行可能。DockerやAPI連携ツール運用と好相性です。";
        } else {
          primaryKey = "conoha_vps";
          title = "初期費用無料・すぐ試せるAI自動化VPS構成";
          summary =
            "初期費用無料かつ1時間単位でも試せる「ConoHa VPS」が最適。DockerやPython環境のテンプレートが豊富で、VPS初心者でも最短数分でBotや自動実行環境を立ち上げられます。";
        }
        secondaryKey = "ai_school";
        aiStack = "おすすめAI：Cursor Pro / Claude Pro ＋ OpenAI/Gemini API";
        guideLink = "compare-vps.html";
        guideLabel = "VPS比較ページへ";
      } else {
        primaryKey = "ai_school";
        secondaryKey = budget === "cospa" ? "conoha_vps" : "xserver";
        title = "リスキリング補助金活用・最短AIスキル習得構成";
        summary =
          "独学で遠回りするより、国のリスキリング補助金（最大70%OFF）対象のAIスクール無料カウンセリングで自分専用の学習ロードマップを確認するのが最短です。実務自動化・副業案件獲得まで一気に進められます。";
        aiStack = "おすすめAI：ChatGPT Plus / Claude Pro / Gemini Advanced から1〜2種";
        guideLink = "compare-ai-school.html";
        guideLabel = "AIスクール＆補助金計算へ";
      }

      const p = affs[primaryKey] || {
        name: "おすすめサービス",
        url: "#",
        cta_text: "詳細を見る",
        badge: "おすすめ",
        price_label: "",
        note: "",
      };
      const s = affs[secondaryKey];

      diagResult.innerHTML = `
        <div class="badge badge-indigo">診断結果：あなたに最適な構成</div>
        <h3 style="margin:4px 0 8px;">${escapeHtml(title)}</h3>
        <p>${escapeHtml(summary)}</p>
        <p class="callout" style="margin:12px 0;"><strong>${escapeHtml(aiStack)}</strong></p>
        <div class="aff-box" style="margin:14px 0;">
          <div class="aff-box-header">
            <div>
              <span class="badge badge-green">${escapeHtml(p.badge || "イチオシ")}</span>
              <div class="aff-box-title">${escapeHtml(p.name)}</div>
            </div>
            <div class="aff-price">${escapeHtml(p.price_label || "")}</div>
          </div>
          <p style="font-size:0.9rem;margin-bottom:14px;">${escapeHtml(p.note || "")}</p>
          <div class="hero-actions">
            <a class="btn btn-accent" href="${escapeHtml(p.url)}" target="_blank" rel="sponsored noopener noreferrer">${escapeHtml(p.cta_text)} →</a>
            <a class="btn btn-outline" href="${escapeHtml(guideLink)}">${escapeHtml(guideLabel)}</a>
          </div>
        </div>
        ${
          s
            ? `<div style="font-size:0.86rem;color:var(--text-muted);">あわせて検討：<a href="${escapeHtml(
                s.url
              )}" target="_blank" rel="sponsored noopener noreferrer"><strong>${escapeHtml(
                s.name
              )}</strong>（${escapeHtml(s.price_label || "PR")}）</a> / <a href="ai-cost-calculator.html">AI月額コストを試算する</a></div>`
            : ""
        }
      `;
    };

    diagForm.addEventListener("change", renderDiagnosis);
    renderDiagnosis();
  }

  /* ========================================================================
     3. AI Cost & API Token Simulator (ai-cost-calculator.html)
     ======================================================================== */
  const subTool = document.getElementById("aiSubCalculator");
  const rateSlider = document.getElementById("fxRateSlider");
  const rateInput = document.getElementById("fxRateInput");

  const getFxRate = () => {
    const val = Number(rateInput ? rateInput.value : 150);
    return Number.isFinite(val) && val > 50 ? val : 150;
  };

  const recalcSubs = () => {
    if (!subTool) return;
    const fx = getFxRate();
    let totalUsd = 0;
    let totalJpyFixed = 0;
    let count = 0;

    subTool.querySelectorAll('input[name="ai_plan"]').forEach((cb) => {
      const card = cb.closest(".choice-card");
      if (card) card.classList.toggle("selected", cb.checked);
      if (cb.checked) {
        count += 1;
        const currency = cb.dataset.currency || "USD";
        const price = Number(cb.dataset.price || 0);
        if (currency === "JPY") {
          totalJpyFixed += price;
        } else {
          totalUsd += price;
        }
      }
    });

    const monthlyJpy = totalUsd * fx + totalJpyFixed;
    const yearlyJpy = monthlyJpy * 12;
    const dailyJpy = monthlyJpy / 30;

    const elMonthly = document.getElementById("subMonthlyJpy");
    const elYearly = document.getElementById("subYearlyJpy");
    const elDaily = document.getElementById("subDailyJpy");
    const elUsd = document.getElementById("subUsdBreakdown");
    const elAdvice = document.getElementById("subAdvice");

    if (elMonthly) elMonthly.textContent = yen(monthlyJpy);
    if (elYearly) elYearly.textContent = yen(yearlyJpy);
    if (elDaily) elDaily.textContent = yen(dailyJpy);
    if (elUsd) {
      elUsd.textContent = `${usd(totalUsd)} + ${yen(totalJpyFixed)}（${count}サービス選択中・1ドル=${fx}円換算）`;
    }

    if (elAdvice) {
      if (count === 0) {
        elAdvice.textContent = "利用中または検討中の生成AIプランにチェックを入れると、月額・年額コストが即座に試算されます。";
      } else if (monthlyJpy <= 4000) {
        elAdvice.textContent =
          "非常に高コスパな構成です！月額4,000円以下（1日約100円）で業務・副業の生産性を大幅に引き上げられます。";
      } else if (monthlyJpy <= 10000) {
        elAdvice.textContent =
          "副業・開発者の標準的な投資水準です。複数契約の重複（ChatGPTとClaudeの同時利用など）がある場合、サブ用途を下のAPI従量課金へ切り替えると月2,000〜3,000円節約できる可能性があります。";
      } else {
        elAdvice.textContent =
          "年間コストが12万円を超えています！ヘビーユース以外はAPI従量課金＋軽量VPS（月600〜800円台）の自動化構成へ移行すると、固定費を大幅に圧縮できます。";
      }
    }
  };

  // API Token Calculator
  const apiModels = {
    gpt4o: { name: "GPT-4o", input: 2.5, output: 10.0 },
    gpt4o_mini: { name: "GPT-4o mini", input: 0.15, output: 0.6 },
    claude_sonnet: { name: "Claude 3.7 Sonnet", input: 3.0, output: 15.0 },
    claude_haiku: { name: "Claude 3.5 Haiku", input: 0.8, output: 4.0 },
    gemini_pro: { name: "Gemini 2.5 Pro", input: 1.25, output: 10.0 },
    gemini_flash: { name: "Gemini 2.5 Flash", input: 0.15, output: 0.6 },
  };

  const apiModelSelect = document.getElementById("apiModelSelect");
  const apiInputTokens = document.getElementById("apiInputTokens");
  const apiOutputTokens = document.getElementById("apiOutputTokens");

  const recalcApi = () => {
    if (!apiModelSelect || !apiInputTokens || !apiOutputTokens) return;
    const fx = getFxRate();
    const model = apiModels[apiModelSelect.value] || apiModels.gpt4o_mini;
    const inMan = Math.max(0, Number(apiInputTokens.value) || 0); // 万トークン
    const outMan = Math.max(0, Number(apiOutputTokens.value) || 0); // 万トークン

    const inMillions = inMan / 100;
    const outMillions = outMan / 100;
    const costUsd = inMillions * model.input + outMillions * model.output;
    const costJpy = costUsd * fx;
    const flatJpy = 20 * fx;

    const elApiJpy = document.getElementById("apiMonthlyJpy");
    const elApiUsd = document.getElementById("apiMonthlyUsd");
    const elApiCompare = document.getElementById("apiCompareFlat");
    const elApiRate = document.getElementById("apiModelRateText");

    if (elApiJpy) elApiJpy.textContent = yen(costJpy);
    if (elApiUsd) elApiUsd.textContent = usd(costUsd);
    if (elApiRate) {
      elApiRate.textContent = `${model.name} 参考単価：入力 ${usd(model.input)} / 100万トークン、出力 ${usd(
        model.output
      )} / 100万トークン`;
    }
    if (elApiCompare) {
      const diff = flatJpy - costJpy;
      if (diff >= 0) {
        elApiCompare.innerHTML = `定額$20プラン（${yen(flatJpy)}）より <strong style="color:var(--accent);">月${yen(
          diff
        )}お得</strong> です（API従量課金が有利）。`;
      } else {
        elApiCompare.innerHTML = `定額$20プラン（${yen(flatJpy)}）より <strong>月${yen(
          Math.abs(diff)
        )}割高</strong> です（定額サブスク契約が有利）。`;
      }
    }
  };

  if (rateSlider && rateInput) {
    rateSlider.addEventListener("input", () => {
      rateInput.value = rateSlider.value;
      recalcSubs();
      recalcApi();
    });
    rateInput.addEventListener("input", () => {
      rateSlider.value = rateInput.value;
      recalcSubs();
      recalcApi();
    });
  }

  if (subTool) {
    subTool.addEventListener("change", recalcSubs);
    recalcSubs();
  }

  if (apiModelSelect) {
    [apiModelSelect, apiInputTokens, apiOutputTokens].forEach((el) => {
      if (el) el.addEventListener("input", recalcApi);
      if (el) el.addEventListener("change", recalcApi);
    });

    document.querySelectorAll("[data-api-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = btn.dataset.apiPreset;
        if (preset === "light") {
          apiInputTokens.value = 50;
          apiOutputTokens.value = 20;
        } else if (preset === "blog") {
          apiInputTokens.value = 300;
          apiOutputTokens.value = 150;
        } else if (preset === "bot") {
          apiInputTokens.value = 1000;
          apiOutputTokens.value = 300;
        }
        recalcApi();
      });
    });

    recalcApi();
  }

  /* ========================================================================
     4. AI School Reskilling Subsidy (Max 70% OFF) Simulator
     ======================================================================== */
  const schoolSim = document.getElementById("subsidySimulator");
  const tuitionInput = document.getElementById("tuitionInput");
  const tier70Check = document.getElementById("subsidyTier70");

  if (schoolSim && tuitionInput) {
    const recalcSubsidy = () => {
      const taxIncluded = Math.max(0, Number(tuitionInput.value) || 0);
      const taxExcluded = Math.round(taxIncluded / 1.1);
      const use70 = Boolean(tier70Check && tier70Check.checked);

      // 経済産業省 リスキリングを通じたキャリアアップ支援事業（税抜基準）
      // 修了時50%（上限40万円）、転職後1年継続で追加20%（合算上限56万円）
      const sub50 = Math.min(Math.round(taxExcluded * 0.5), 400000);
      const sub20 = use70 ? Math.min(Math.round(taxExcluded * 0.2), 160000) : 0;
      const totalSubsidy = Math.min(sub50 + sub20, 560000);
      const netCost = Math.max(0, taxIncluded - totalSubsidy);
      const monthly12 = netCost / 12;

      const elSub = document.getElementById("subsidyAmount");
      const elNet = document.getElementById("subsidyNetCost");
      const elMonthly = document.getElementById("subsidyMonthly12");
      const elDetail = document.getElementById("subsidyDetail");

      if (elSub) elSub.textContent = yen(totalSubsidy);
      if (elNet) elNet.textContent = yen(netCost);
      if (elMonthly) elMonthly.textContent = yen(monthly12);
      if (elDetail) {
        elDetail.textContent = `受講料 ${yen(taxIncluded)}（税抜 ${yen(
          taxExcluded
        )}）に対し、修了時50%還元 ${yen(sub50)}${
          use70 ? ` ＋ 転職継続20%還元 ${yen(sub20)}` : ""
        } が適用された場合の目安です。`;
      }
    };

    tuitionInput.addEventListener("input", recalcSubsidy);
    if (tier70Check) tier70Check.addEventListener("change", recalcSubsidy);

    document.querySelectorAll("[data-tuition-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tuitionInput.value = btn.dataset.tuitionPreset;
        recalcSubsidy();
      });
    });

    recalcSubsidy();
  }
})();
