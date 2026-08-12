"use client";

import { useMemo, useState } from "react";

type Model = {
  family: string;
  id: string;
  status: string;
  input: number;
  output: number;
};

type SortKey = "family" | "id" | "status" | "input" | "output" | "workload";

const MODELS: Model[] = [
  { family: "Gemini", id: "gemini-2.5-flash-lite", status: "GA · 10/16 종료 예정²", input: 0.1, output: 0.4 },
  { family: "Gemini", id: "gemini-2.5-flash", status: "GA · 10/16 종료 예정²", input: 0.3, output: 2.5 },
  { family: "Gemini", id: "gemini-2.5-pro", status: "GA · 10/16 종료 예정²", input: 1.25, output: 10 },
  { family: "Gemini", id: "gemini-3-flash-preview", status: "Preview", input: 0.5, output: 3 },
  { family: "Gemini", id: "gemini-3.1-flash-lite", status: "GA", input: 0.25, output: 1.5 },
  { family: "Gemini", id: "gemini-3.1-pro-preview", status: "Preview", input: 2, output: 12 },
  { family: "Gemini", id: "gemini-3.5-flash-lite", status: "GA", input: 0.3, output: 2.5 },
  { family: "Gemini", id: "gemini-3.5-flash", status: "GA", input: 1.5, output: 9 },
  { family: "Gemini", id: "gemini-3.6-flash", status: "GA", input: 1.5, output: 7.5 },
  { family: "Gemma", id: "google/gemma-4-26b-a4b-it-maas", status: "Experimental", input: 0.15, output: 0.6 },
  { family: "OpenAI", id: "openai/gpt-oss-20b-maas", status: "GA → Deprecated¹", input: 0.07, output: 0.25 },
  { family: "OpenAI", id: "openai/gpt-oss-120b-maas", status: "GA", input: 0.09, output: 0.36 },
  { family: "GLM", id: "zai-org/glm-4.7-maas", status: "GA → Deprecated¹", input: 0.6, output: 2.2 },
  { family: "GLM", id: "zai-org/glm-5-maas", status: "GA → Deprecated¹", input: 1, output: 3.2 },
  { family: "Kimi", id: "moonshotai/kimi-k2-thinking-maas", status: "GA → Deprecated¹", input: 0.6, output: 2.5 },
  { family: "MiniMax", id: "minimaxai/minimax-m2-maas", status: "GA → Deprecated¹", input: 0.3, output: 1.2 },
  { family: "Qwen", id: "qwen/qwen3-next-80b-a3b-instruct-maas", status: "GA → Deprecated¹", input: 0.15, output: 1.2 },
  { family: "Qwen", id: "qwen/qwen3-next-80b-a3b-thinking-maas", status: "GA → Deprecated¹", input: 0.15, output: 1.2 },
  { family: "Qwen", id: "qwen/qwen3-coder-480b-a35b-instruct-maas", status: "GA → Deprecated¹", input: 0.22, output: 1.8 },
  { family: "Qwen", id: "qwen/qwen3-235b-a22b-instruct-2507-maas", status: "GA → Deprecated¹", input: 0.22, output: 0.88 },
  { family: "DeepSeek", id: "deepseek-ai/deepseek-v3.2-maas", status: "GA → Deprecated¹", input: 0.56, output: 1.68 },
  { family: "DeepSeek", id: "deepseek-ai/deepseek-v3.1-maas", status: "GA → Deprecated¹", input: 0.6, output: 1.7 },
  { family: "DeepSeek", id: "deepseek-ai/deepseek-r1-0528-maas", status: "GA → Deprecated¹", input: 1.35, output: 5.4 },
  { family: "Meta", id: "meta/llama-4-scout-17b-16e-instruct-maas", status: "GA", input: 0.25, output: 0.7 },
  { family: "Meta", id: "meta/llama-4-maverick-17b-128e-instruct-maas", status: "GA", input: 0.35, output: 1.15 },
  { family: "Meta", id: "meta/llama-3.3-70b-instruct-maas", status: "GA → Deprecated¹", input: 0.72, output: 0.72 },
];

const EXACT_CALLS = 23_676;
const EXACT_INPUT = 41_673_958;
const EXACT_OUTPUT = 22_156_490;
const AVG_INPUT = Math.round(EXACT_INPUT / EXACT_CALLS);
const AVG_OUTPUT = Math.round(EXACT_OUTPUT / EXACT_CALLS);
const OBSERVED_COST = 310_512;

const won = (value: number) => `₩${Math.round(value).toLocaleString("ko-KR")}`;
const number = (value: number) => Math.round(value).toLocaleString("ko-KR");

function estimateWon(model: Model, calls: number, avgInput: number, avgOutput: number, fx: number) {
  return calls * ((avgInput * model.input + avgOutput * model.output) / 1_000_000) * fx;
}

export default function Home() {
  const [sortKey, setSortKey] = useState<SortKey>("workload");
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedId, setSelectedId] = useState("gemini-2.5-flash-lite");
  const [calls, setCalls] = useState(EXACT_CALLS);
  const [avgInput, setAvgInput] = useState(AVG_INPUT);
  const [avgOutput, setAvgOutput] = useState(AVG_OUTPUT);
  const [fx, setFx] = useState(1365);

  const selected = MODELS.find((model) => model.id === selectedId) ?? MODELS[1];
  const projected = estimateWon(selected, calls, avgInput, avgOutput, fx);
  const scaledObserved = OBSERVED_COST * (calls / EXACT_CALLS);
  const saving = scaledObserved ? (1 - projected / scaledObserved) * 100 : 0;
  const perCall = calls ? projected / calls : 0;

  const sortedModels = useMemo(() => {
    return [...MODELS].sort((a, b) => {
      const aValue = sortKey === "workload" ? estimateWon(a, EXACT_CALLS, AVG_INPUT, AVG_OUTPUT, 1365) : a[sortKey];
      const bValue = sortKey === "workload" ? estimateWon(b, EXACT_CALLS, AVG_INPUT, AVG_OUTPUT, 1365) : b[sortKey];
      const order = typeof aValue === "number" && typeof bValue === "number"
        ? aValue - bValue
        : String(aValue).localeCompare(String(bValue), "ko");
      return sortAsc ? order : -order;
    });
  }, [sortKey, sortAsc]);

  function sortBy(key: SortKey) {
    if (sortKey === key) setSortAsc((value) => !value);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  const arrow = (key: SortKey) => sortKey === key ? (sortAsc ? " ↑" : " ↓") : "";

  return (
    <main>
      <nav className="nav shell" aria-label="페이지 목차">
        <a className="brand" href="#top"><span>APRL</span> AI Cost Lab</a>
        <div className="nav-links">
          <a href="#current">현재 비용</a>
          <a href="#simulator">시뮬레이터</a>
          <a href="#models">모델 표</a>
          <a href="#policy">운영 원칙</a>
        </div>
      </nav>

      <section className="hero shell" id="top">
        <div className="eyebrow">APRL · 2026.08.12 COST REVIEW</div>
        <div className="hero-grid">
          <div>
            <h1>좋은 모델보다 먼저,<br /><em>감당 가능한 호출</em>을 설계한다.</h1>
            <p className="hero-copy">상용 VLM은 한 번의 호출보다 <strong>호출 빈도 × 출력 길이</strong>가 비용을 만든다. 지금 패턴에서는 약 0.09Hz만 지속돼도 하루 10만원 수준이다.</p>
            <div className="hero-actions">
              <a className="primary" href="#simulator">내 실험 비용 계산하기 →</a>
              <a className="text-link" href="#policy">랩 운영 원칙 보기</a>
            </div>
          </div>
          <aside className="danger-card">
            <div className="danger-top"><span>⚠ COST VELOCITY</span><span>실측 기준</span></div>
            <strong>₩100,000<small>/ day</small></strong>
            <div className="danger-meter"><span /></div>
            <p>평균 약 13.1원/회 × 7,640회/일</p>
            <p className="mono">≈ 0.088 calls/sec · 한 학생도 가능</p>
          </aside>
        </div>
      </section>

      <section className="section shell" id="current">
        <div className="section-head">
          <div><span className="kicker">01 · WHAT HAPPENED</span><h2>이번 달, 거의 모든 호출이<br />비싼 Flash에 몰렸다.</h2></div>
          <p>Billing 요약에서는 Gemini 3.5 Flash가 호출의 98.8%, 모델 비용의 97%를 차지했다. Monitoring 원시 합계로는 출력 계열 비용이 약 76%였다.</p>
        </div>

        <div className="stat-grid">
          <article className="stat-card accent-red"><span>모델 비용</span><strong>₩310,512</strong><small>Cloud Run 제외 · 크레딧 적용 전</small></article>
          <article className="stat-card"><span>API 호출</span><strong>23,676</strong><small>Monitoring 원시 합계</small></article>
          <article className="stat-card"><span>입력 토큰</span><strong>41.7M</strong><small>호출당 평균 1,760</small></article>
          <article className="stat-card accent-lime"><span>출력 + reasoning</span><strong>22.2M</strong><small>비용 비중 약 76%</small></article>
        </div>

        <div className="two-col">
          <article className="panel">
            <div className="panel-title"><div><span className="kicker">BILLING VIEW</span><h3>청구 기준 사용 분포</h3></div><span className="chip">근사치</span></div>
            <div className="usage-row"><div><b>gemini-3.5-flash</b><span>약 23,439회 · 98.8%</span></div><strong>약 ₩301,610</strong></div>
            <div className="usage-bar"><span style={{ width: "98.8%" }} /></div>
            <div className="usage-row"><div><b>gemini-3.1-pro-preview</b><span>약 280회 · 1.2%</span></div><strong>약 ₩8,902</strong></div>
            <div className="usage-bar small"><span style={{ width: "1.2%" }} /></div>
          </article>

          <article className="panel cost-cause">
            <div className="panel-title"><div><span className="kicker">COST ANATOMY</span><h3>비용은 어디서 생겼나</h3></div><span className="chip lime">표준 단가 추정</span></div>
            <div className="split-label"><span>입력 <b>24%</b></span><span>출력·reasoning <b>76%</b></span></div>
            <div className="split-bar"><span className="input-part" /><span className="output-part" /></div>
            <p><strong>결론:</strong> 이미지 입력량보다 긴 출력과 reasoning이 현재 비용의 주원인이다. 출력 단가가 입력보다 약 6배 높기 때문이다.</p>
          </article>
        </div>

        <details className="evidence">
          <summary>Monitoring 원시 합계와 계산 근거 보기</summary>
          <div className="table-wrap compact"><table><thead><tr><th>모델</th><th>호출</th><th>입력 토큰</th><th>출력 계열 토큰</th><th>회당 입력</th><th>회당 출력</th></tr></thead><tbody><tr><td>gemini-3.5-flash</td><td>23,428</td><td>40,011,241</td><td>21,889,890</td><td>1,708</td><td>934</td></tr><tr><td>gemini-3.1-pro-preview</td><td>248</td><td>1,662,717</td><td>266,600</td><td>6,705</td><td>1,075</td></tr><tr className="total"><td>합계</td><td>23,676</td><td>41,673,958</td><td>22,156,490</td><td>1,760</td><td>936</td></tr></tbody></table></div>
          <p className="note">Billing과 Monitoring의 호출 수는 집계 범위·시점·Studio 사용 포함 여부에 따라 조금 다를 수 있다. 이미지/텍스트 모달리티와 reasoning 전용 토큰은 현재 집계 시계열에서 따로 분리되지 않았다.</p>
        </details>
      </section>

      <section className="section simulator-section" id="simulator">
        <div className="shell">
          <div className="section-head light">
            <div><span className="kicker">02 · TRY THE ALTERNATIVE</span><h2>같은 실험을 더 싼 모델로<br />돌렸다면 얼마였을까?</h2></div>
            <p>호출 횟수와 평균 토큰을 바꾸고 모델을 선택하라. 모든 결과는 아래 단가표와 환율을 이용한 비교용 추정치다.</p>
          </div>
          <div className="sim-grid">
            <div className="controls panel-light">
              <label>대체 모델<select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>{MODELS.map((model) => <option key={model.id} value={model.id}>{model.id}</option>)}</select></label>
              <label>호출 횟수<div className="input-pair"><input type="range" min="0" max="100000" step="100" value={Math.min(calls, 100000)} onChange={(e) => setCalls(Number(e.target.value))} /><input type="number" min="0" value={calls} onChange={(e) => setCalls(Math.max(0, Number(e.target.value)))} /></div></label>
              <div className="presets">
                <button onClick={() => setCalls(EXACT_CALLS)} title="2026년 8월 1일부터 12일까지 실제 집계된 23,676회">현재 집계 · 23,676회</button>
                <button onClick={() => setCalls(8640)} title="10초마다 1회씩 24시간 계속 호출: 8,640회">0.1Hz × 24시간 · 8,640회</button>
                <button onClick={() => setCalls(86400)} title="1초마다 1회씩 24시간 계속 호출: 86,400회">1Hz × 24시간 · 86,400회</button>
              </div>
              <p className="preset-note"><b>24시간 상시 호출 가정:</b> 0.1Hz는 10초마다 1회, 1Hz는 1초마다 1회를 하루 종일 호출한 경우다. 실제 로봇 가동 시간이 2시간이면 이 비용의 2/24만 적용된다.</p>
              <div className="three-inputs">
                <label>평균 입력 토큰<input type="number" min="0" value={avgInput} onChange={(e) => setAvgInput(Math.max(0, Number(e.target.value)))} /></label>
                <label>평균 출력 토큰<input type="number" min="0" value={avgOutput} onChange={(e) => setAvgOutput(Math.max(0, Number(e.target.value)))} /></label>
                <label>원/달러 환율<input type="number" min="1" value={fx} onChange={(e) => setFx(Math.max(1, Number(e.target.value)))} /></label>
              </div>
              <p className="formula mono">calls × ((input tokens × input $) + (output tokens × output $)) ÷ 1M × FX</p>
            </div>

            <div className="result-card">
              <span className="kicker">PROJECTED COST</span>
              <div className="result-model">{selected.id}</div>
              <strong>{won(projected)}</strong>
              <div className={`saving ${saving >= 0 ? "good" : "bad"}`}>{saving >= 0 ? "↓" : "↑"} {Math.abs(saving).toFixed(1)}% <span>실측 비용 비례 기준</span></div>
              <div className="result-meta"><div><span>회당 비용</span><b>{won(perCall)}</b></div><div><span>1만 회</span><b>{won(perCall * 10000)}</b></div><div><span>현재 대비 차이</span><b>{won(projected - scaledObserved)}</b></div></div>
              <p>선택 모델 단가: 입력 ${selected.input.toFixed(2)} / 출력 ${selected.output.toFixed(2)} <span>per 1M tokens</span></p>
            </div>
          </div>
          <div className="sim-warning"><b>왜 청구액과 정확히 같지 않나?</b> 시뮬레이터는 2026-08-12 단가 스냅샷을 모든 토큰에 일괄 적용한다. 실제 Billing은 유효 단가 시점, SKU, 할인·크레딧, 집계 범위가 섞이므로 방향 비교에 사용한다.</div>
        </div>
      </section>

      <section className="section shell" id="models">
        <div className="section-head">
          <div><span className="kicker">03 · MODEL MENU</span><h2>Agent Platform MaaS<br />전체 후보 26개</h2></div>
          <p>API function calling을 지원하고 이미지 생성 출력은 하지 않는 전체 비교 풀이다. 기본 정렬은 현재 사용량 환산 비용이 낮은 순이다. 로봇 VLM 대체 전에는 이미지 입력 지원을 별도로 확인한다.</p>
        </div>
        <div className="table-toolbar">
          <span>열 제목을 눌러 정렬</span>
          <label>정렬 기준<select value={sortKey} onChange={(e) => { setSortKey(e.target.value as SortKey); setSortAsc(true); }}><option value="workload">현재 사용량 환산 비용</option><option value="input">입력 단가</option><option value="output">출력 단가</option><option value="family">계열</option><option value="status">상태</option></select></label>
        </div>
        <div className="table-wrap model-table"><table><thead><tr><th><button onClick={() => sortBy("family")}>계열{arrow("family")}</button></th><th><button onClick={() => sortBy("id")}>모델 ID{arrow("id")}</button></th><th><button onClick={() => sortBy("status")}>상태{arrow("status")}</button></th><th>Function<br />calling</th><th>이미지<br />출력</th><th><button onClick={() => sortBy("input")}>입력 ${arrow("input")}</button></th><th><button onClick={() => sortBy("output")}>출력 ${arrow("output")}</button></th><th><button onClick={() => sortBy("workload")}>현재 사용량 환산{arrow("workload")}</button></th></tr></thead><tbody>{sortedModels.map((model) => <tr key={model.id} className={model.id === "gemini-3.5-flash" ? "current-row" : ""}><td><span className={`family ${model.family.toLowerCase()}`}>{model.family}</span></td><td className="model-id">{model.id}{model.id === "gemini-3.5-flash" && <small>현재 주력</small>}</td><td><span className={`status ${model.status.toLowerCase().includes("ga") ? "ga" : "preview"}`}>{model.status}</span></td><td><span className="yes">✓ 지원</span></td><td><span className="no">— 미지원</span></td><td className="price">${model.input.toFixed(2)}</td><td className="price">${model.output.toFixed(2)}</td><td className="estimate">{won(estimateWon(model, EXACT_CALLS, AVG_INPUT, AVG_OUTPUT, 1365))}</td></tr>)}</tbody></table></div>
        <div className="model-notes">
          <p><b>¹ Deprecated:</b> Open model MaaS endpoint는 2026-10-21 종료 예정. <a href="https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/deprecations/open-models" target="_blank" rel="noreferrer">공식 폐기 일정 ↗</a></p>
          <p><b>² Gemini 2.5:</b> Pro·Flash·Flash-Lite는 2026-10-16 종료 예정. <a href="https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/migrate" target="_blank" rel="noreferrer">이전 안내 ↗</a></p>
          <p><b>긴 컨텍스트:</b> 입력 20만 토큰 초과 시 Gemini 2.5 Pro는 $2.50 / $15.00, Gemini 3.1 Pro Preview는 $4.00 / $18.00.</p>
          <p><b>이미지:</b> Gemma 4와 Llama 4는 이미지 입력은 지원하지만 이미지 생성·출력은 지원하지 않는다. 다른 후보는 실험 전 입력 모달리티를 모델별로 확인한다.</p>
        </div>
        <p className="note">단위: USD / 100만 토큰. Standard PayGo · Global endpoint · 입력 20만 토큰 이하, 2026-08-12 기준. Preview·Experimental 모델은 ID, 제공 지역, 가격이 바뀔 수 있다. 배포형 endpoint가 아니라 API 호출 후보를 대상으로 한다.</p>
      </section>

      <section className="section benchmark-section">
        <div className="shell">
          <div className="section-head">
            <div><span className="kicker">04 · WHY NOW</span><h2>다음 경쟁은 “더 크고 새롭게”가 아니라<br /><em>같은 성능을 더 싸게</em>다.</h2></div>
            <p>기계연 AI 에이전트 특강의 핵심 메시지: 모델, 하네스, 루프가 상향 평준화되면 실제 연구 시스템의 경쟁력은 비용 대비 성능과 호출 구조에서 갈린다.</p>
          </div>
          <figure className="benchmark-figure">
            <img src="./deepswe-cost-leaderboard.png" alt="DeepSWE 점수와 태스크당 평균 비용을 비교한 2026년 8월 7일 리더보드" />
            <figcaption><span>그래프 읽는 법</span><strong>오른쪽 위로 갈수록 더 싸고, 더 정확하다.</strong><p>비슷한 점수라면 오른쪽 모델이 효율적이다. 그래서 새 모델의 이름보다 Pareto frontier—성능을 유지하면서 비용을 낮추는 지점—가 중요하다.</p></figcaption>
          </figure>
          <div className="benchmark-links"><a href="https://deepswe.datacurve.ai/" target="_blank" rel="noreferrer"><span>DeepSWE</span> Agent coding 비용–성능 보기 ↗</a><a href="https://arena.ai/leaderboard/code/webdev" target="_blank" rel="noreferrer"><span>Arena AI</span> WebDev 실사용 선호도 보기 ↗</a></div>
        </div>
      </section>

      <section className="section shell" id="policy">
        <div className="section-head">
          <div><span className="kicker">05 · APRL OPERATING RULE</span><h2>로봇의 모든 프레임에<br />Frontier 모델은 필요 없다.</h2></div>
          <p>실험은 두 개의 루프로 나눈다. 빈번한 인지는 로컬·저가 모델로, 드물고 중요한 판단만 frontier 모델로 보낸다.</p>
        </div>
        <div className="policy-grid">
          <article className="loop-card local"><div className="loop-no">A</div><span>1–10 Hz · ALWAYS ON</span><h3>온보드 기본 루프</h3><p>Scene understanding, 필터링, 상태 추적은 8B급 로컬 모델 또는 가장 싼 API로 처리한다.</p><ul><li>상시 동작은 로컬 우선</li><li>캐시·배치·프레임 변화 감지</li><li>실패 시에만 상위 모델로 승급</li></ul></article>
          <article className="loop-card frontier"><div className="loop-no">B</div><span>0.1–1 Hz → EVENT DRIVEN</span><h3>Frontier 숙고 루프</h3><p>희귀한 실패, 장기 계획, 모호한 장면처럼 가치가 분명한 요청만 상용 모델에 보낸다.</p><ul><li>max_output_tokens 강제</li><li>thinking/reasoning 예산 제한</li><li>요청별 비용·성능 함께 기록</li></ul></article>
        </div>
        <div className="rule-callout"><span>랩 기본값</span><strong>가장 싼 모델로 시작하고, <em>실패 데이터가 있을 때만</em> 비싼 모델로 올라간다.</strong></div>
        <div className="research-plan"><div><span className="kicker">NEXT EXPERIMENT</span><h3>가격–성능 그래프를 논문의 결과로 만든다.</h3></div><ol><li><span>01</span><b>로봇 지표</b><p>SR, ATE, latency, intervention rate</p></li><li><span>02</span><b>비용 지표</b><p>원/episode, 원/km, 원/success</p></li><li><span>03</span><b>운영 곡선</b><p>모델 × 호출 Hz × 출력 제한</p></li></ol></div>
      </section>

      <section className="section sources shell">
        <span className="kicker">SOURCES & BOUNDARIES</span>
        <div className="source-grid"><div><b>내부 데이터</b><p>APRL 공유 GCP 프로젝트의 집계 데이터<br />Billing + Vertex AI Model Garden Monitoring<br />2026-08-01 00:00–08-12 09:21 KST</p></div><div><b>외부 비교</b><p><a href="https://deepswe.datacurve.ai/">DeepSWE v1.1</a><br /><a href="https://arena.ai/leaderboard/code/webdev">Arena WebDev Leaderboard</a><br /><a href="https://cloud.google.com/vertex-ai/generative-ai/pricing">Vertex AI pricing</a></p></div><div><b>측정 한계</b><p>이미지/텍스트 입력과 reasoning 전용 토큰은 현재 집계에서 분리 불가. 정확한 요청별 분석은 BigQuery request–response logging이 필요.</p></div></div>
      </section>

      <footer><div className="shell"><strong>APRL AI Cost Lab</strong><span>Better research. Lower inference cost.</span><a href="#top">맨 위로 ↑</a></div></footer>
    </main>
  );
}
