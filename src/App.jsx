import { useState, useEffect, useRef } from "react";

const CATEGORIES = [
  "Одежда и обувь", "Электроника", "Красота и здоровье",
  "Дом и сад", "Детские товары", "Спорт и отдых",
  "Продукты питания", "Авто", "Инструменты", "Другое"
];

const TONES = [
  { id: "professional", label: "Профессиональный", emoji: "💼" },
  { id: "friendly", label: "Дружелюбный", emoji: "😊" },
  { id: "premium", label: "Премиум", emoji: "✨" },
  { id: "energetic", label: "Энергичный", emoji: "⚡" },
];

const PLATFORMS = [
  { id: "wb", label: "Wildberries", color: "#CB11AB" },
  { id: "ozon", label: "Ozon", color: "#005BFF" },
  { id: "both", label: "Оба", color: "#F59E0B" },
];

const EXAMPLES = [
  { name: "Беспроводные наушники Sony", category: "Электроника", features: "30ч работы, шумоподавление, складные, Bluetooth 5.0" },
  { name: "Женское платье миди", category: "Одежда и обувь", features: "100% хлопок, размеры 42-52, машинная стирка" },
  { name: "Крем для лица SPF50", category: "Красота и здоровье", features: "Гиалуроновая кислота, без парабенов, 50мл" },
];

export default function App() {
  const [screen, setScreen] = useState("landing"); // landing | app
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [platform, setPlatform] = useState("wb");
  const [tone, setTone] = useState("professional");
  const [keywords, setKeywords] = useState("");
  const [features, setFeatures] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("generate"); // generate | history
  const [copied, setCopied] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const resultRef = useRef(null);

  useEffect(() => {
    setCharCount(productName.length);
  }, [productName]);

  const generate = async () => {
    if (!productName.trim() || loading) return;
    setLoading(true);
    setResult(null);

    const selectedPlatform = PLATFORMS.find(p => p.id === platform)?.label || "Wildberries";
    const selectedTone = TONES.find(t => t.id === tone)?.label || "Профессиональный";

    const prompt = `Ты — эксперт-копирайтер для российских маркетплейсов. Напиши продающее описание товара.

Товар: ${productName}
Категория: ${category}
Платформа: ${selectedPlatform}
Тон: ${selectedTone}
Ключевые слова: ${keywords || "определи самостоятельно"}
Особенности: ${features || "опиши на основе названия"}

Верни ТОЛЬКО JSON без markdown и пояснений:
{
  "title": "SEO-заголовок до 60 символов с главным ключевым словом",
  "short_description": "Краткое описание 2-3 предложения для превью",
  "full_description": "Полное продающее описание 200-300 слов. Выгоды, эмоции, УТП, призыв к действию.",
  "bullets": ["пункт 1", "пункт 2", "пункт 3", "пункт 4", "пункт 5"],
  "seo_keywords": ["ключ1", "ключ2", "ключ3", "ключ4", "ключ5", "ключ6"],
  "tags": ["тег1", "тег2", "тег3"]
}`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }]
        })
      });
      const data = await response.json();
      const text = data.content.map(i => i.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
      setHistory(prev => [{ product: productName, platform, result: parsed, time: new Date() }, ...prev.slice(0, 9)]);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e) {
      setResult({ error: true });
    }
    setLoading(false);
  };

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAll = () => {
    if (!result) return;
    const text = `${result.title}\n\n${result.short_description}\n\n${result.full_description}\n\nХарактеристики:\n${result.bullets?.map(b => `• ${b}`).join("\n")}\n\nSEO-ключи: ${result.seo_keywords?.join(", ")}\n\nТеги: ${result.tags?.join(", ")}`;
    copyText(text, "all");
  };

  const fillExample = (ex) => {
    setProductName(ex.name);
    setCategory(ex.category);
    setFeatures(ex.features);
  };

  const GlowOrb = ({ style }) => (
    <div style={{
      position: "absolute", borderRadius: "50%",
      filter: "blur(80px)", opacity: 0.15, pointerEvents: "none",
      ...style
    }} />
  );

  // ─── LANDING ──────────────────────────────────────────────────────────────
  if (screen === "landing") return (
    <div style={{
      minHeight: "100vh", background: "#080810",
      fontFamily: "'DM Sans', system-ui, sans-serif", overflow: "hidden", position: "relative"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,700;0,9..40,800&family=Playfair+Display:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080810; }
        .btn-glow { transition: all 0.3s; }
        .btn-glow:hover { transform: translateY(-2px); box-shadow: 0 20px 60px rgba(245,158,11,0.4) !important; }
        .card-hover { transition: all 0.3s; }
        .card-hover:hover { transform: translateY(-4px); border-color: rgba(245,158,11,0.3) !important; }
        .fade-in { animation: fadeIn 0.8s ease forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .pulse { animation: pulse 3s ease-in-out infinite; }
        @keyframes pulse { 0%,100% { opacity: 0.15; transform: scale(1); } 50% { opacity: 0.25; transform: scale(1.1); } }
        .spin-slow { animation: spin 20s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      {/* Background orbs */}
      <div className="pulse" style={{ position: "absolute", top: "10%", left: "20%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, #F59E0B, transparent)", filter: "blur(100px)", opacity: 0.12 }} />
      <div className="pulse" style={{ position: "absolute", bottom: "10%", right: "10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, #8B5CF6, transparent)", filter: "blur(100px)", opacity: 0.1, animationDelay: "1.5s" }} />

      {/* Nav */}
      <nav style={{ padding: "20px 40px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, background: "linear-gradient(135deg, #F59E0B, #EF4444)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🛍️</div>
          <span style={{ color: "white", fontWeight: 700, fontSize: 18 }}>DescAI</span>
          <span style={{ background: "rgba(245,158,11,0.2)", color: "#F59E0B", fontSize: 10, padding: "2px 8px", borderRadius: 20, fontWeight: 600, border: "1px solid rgba(245,158,11,0.3)" }}>BETA</span>
        </div>
        <button onClick={() => setScreen("app")} className="btn-glow" style={{
          background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)",
          color: "#F59E0B", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 14
        }}>Попробовать бесплатно →</button>
      </nav>

      {/* Hero */}
      <div style={{ textAlign: "center", padding: "80px 20px 60px", position: "relative", zIndex: 10 }} className="fade-in">
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 20, padding: "6px 16px", marginBottom: 32 }}>
          <span style={{ width: 6, height: 6, background: "#22C55E", borderRadius: "50%", display: "inline-block" }} />
          <span style={{ color: "#9CA3AF", fontSize: 13 }}>AI работает в реальном времени</span>
        </div>

        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(42px, 8vw, 80px)", fontWeight: 800, color: "white", lineHeight: 1.1, marginBottom: 24 }}>
          Описания для{" "}
          <span style={{ background: "linear-gradient(135deg, #F59E0B, #EF4444)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            WB и Ozon
          </span>
          <br />за 10 секунд
        </h1>

        <p style={{ color: "#6B7280", fontSize: 20, maxWidth: 560, margin: "0 auto 48px", lineHeight: 1.6 }}>
          AI генерирует продающие заголовки, описания и SEO-ключи для твоих товаров на маркетплейсах
        </p>

        <button onClick={() => setScreen("app")} className="btn-glow" style={{
          background: "linear-gradient(135deg, #F59E0B, #EF4444)", color: "white",
          border: "none", padding: "18px 48px", borderRadius: 14, fontSize: 18,
          fontWeight: 700, cursor: "pointer", boxShadow: "0 10px 40px rgba(245,158,11,0.3)"
        }}>
          Попробовать бесплатно →
        </button>
        <div style={{ color: "#4B5563", fontSize: 13, marginTop: 12 }}>Без регистрации · Без оплаты</div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", justifyContent: "center", gap: 60, padding: "40px 20px", position: "relative", zIndex: 10 }}>
        {[["10 сек", "время генерации"], ["5 форматов", "вывода текста"], ["2 платформы", "WB и Ozon"]].map(([val, label]) => (
          <div key={val} style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, color: "#F59E0B" }}>{val}</div>
            <div style={{ color: "#6B7280", fontSize: 13, marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Feature cards */}
      <div style={{ display: "flex", justifyContent: "center", gap: 20, padding: "20px 40px 80px", flexWrap: "wrap", position: "relative", zIndex: 10 }}>
        {[
          { icon: "🎯", title: "SEO-оптимизация", desc: "Ключевые слова, которые выводят товар в топ поиска" },
          { icon: "✍️", title: "Разные тоны", desc: "Профессиональный, дружелюбный, премиум, энергичный" },
          { icon: "⚡", title: "Мгновенно", desc: "Полное описание за 10 секунд вместо часа работы" },
        ].map(card => (
          <div key={card.title} className="card-hover" style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 16, padding: "28px", maxWidth: 260, flex: "1 1 220px"
          }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{card.icon}</div>
            <div style={{ color: "white", fontWeight: 600, fontSize: 16, marginBottom: 8 }}>{card.title}</div>
            <div style={{ color: "#6B7280", fontSize: 14, lineHeight: 1.6 }}>{card.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );

  // ─── APP ──────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "#080810", fontFamily: "'DM Sans', system-ui, sans-serif", color: "white" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,700;0,9..40,800&family=Playfair+Display:wght@700;800&display=swap');
        * { box-sizing: border-box; }
        input, textarea, select { background: rgba(255,255,255,0.04) !important; border: 1px solid rgba(255,255,255,0.1) !important; color: white !important; border-radius: 10px; padding: 12px 14px; width: 100%; font-size: 14px; font-family: 'DM Sans', sans-serif; outline: none; transition: border-color 0.2s; }
        input:focus, textarea:focus, select:focus { border-color: rgba(245,158,11,0.5) !important; }
        input::placeholder, textarea::placeholder { color: #4B5563 !important; }
        select option { background: #1a1a2e; color: white; }
        .tab-btn { transition: all 0.2s; }
        .tab-btn:hover { background: rgba(255,255,255,0.05) !important; }
        .copy-btn { transition: all 0.2s; }
        .copy-btn:hover { background: rgba(245,158,11,0.15) !important; }
        .hist-item { transition: all 0.2s; cursor: pointer; }
        .hist-item:hover { background: rgba(255,255,255,0.05) !important; }
        .example-chip { transition: all 0.2s; cursor: pointer; }
        .example-chip:hover { border-color: rgba(245,158,11,0.4) !important; background: rgba(245,158,11,0.05) !important; }
        .gen-btn { transition: all 0.3s; }
        .gen-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 15px 40px rgba(245,158,11,0.35) !important; }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        .shimmer { background: linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes slideIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .slide-in { animation: slideIn 0.4s ease forwards; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner { animation: spin 1s linear infinite; }
      `}</style>

      {/* Top Bar */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(0,0,0,0.4)", backdropFilter: "blur(20px)", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => setScreen("landing")}>
          <div style={{ width: 28, height: 28, background: "linear-gradient(135deg, #F59E0B, #EF4444)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🛍️</div>
          <span style={{ fontWeight: 700, fontSize: 16 }}>DescAI</span>
        </div>
        <div style={{ display: "flex", gap: 4, background: "rgba(255,255,255,0.04)", padding: 4, borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)" }}>
          {[["generate", "✨ Генератор"], ["history", `📋 История (${history.length})`]].map(([id, label]) => (
            <button key={id} className="tab-btn" onClick={() => setActiveTab(id)} style={{
              background: activeTab === id ? "rgba(245,158,11,0.15)" : "transparent",
              border: activeTab === id ? "1px solid rgba(245,158,11,0.3)" : "1px solid transparent",
              color: activeTab === id ? "#F59E0B" : "#6B7280",
              padding: "7px 18px", borderRadius: 7, cursor: "pointer", fontSize: 13, fontWeight: 600
            }}>{label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 880, margin: "0 auto", padding: "32px 20px" }}>

        {activeTab === "generate" && (
          <>
            {/* Header */}
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, marginBottom: 6 }}>
                Генератор описаний
              </h1>
              <p style={{ color: "#6B7280", fontSize: 15 }}>Заполни форму и получи готовый продающий текст за 10 секунд</p>
            </div>

            {/* Quick examples */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ color: "#4B5563", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Быстрые примеры</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {EXAMPLES.map(ex => (
                  <button key={ex.name} className="example-chip" onClick={() => fillExample(ex)} style={{
                    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                    color: "#9CA3AF", padding: "7px 14px", borderRadius: 20, cursor: "pointer", fontSize: 13
                  }}>
                    {ex.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Main form */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, alignItems: "start" }}>

              {/* Left: Form */}
              <div style={{ display: "grid", gap: 16 }}>

                {/* Product name */}
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <label style={{ fontWeight: 600, fontSize: 14 }}>Название товара *</label>
                    <span style={{ color: charCount > 80 ? "#EF4444" : "#4B5563", fontSize: 12 }}>{charCount}/100</span>
                  </div>
                  <input
                    value={productName}
                    onChange={e => setProductName(e.target.value.slice(0, 100))}
                    placeholder="Например: Беспроводные наушники с шумоподавлением"
                    onKeyDown={e => e.key === "Enter" && generate()}
                  />
                </div>

                {/* Category & Platform */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 20 }}>
                    <label style={{ fontWeight: 600, fontSize: 14, display: "block", marginBottom: 10 }}>Категория</label>
                    <select value={category} onChange={e => setCategory(e.target.value)}>
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 20 }}>
                    <label style={{ fontWeight: 600, fontSize: 14, display: "block", marginBottom: 10 }}>Платформа</label>
                    <div style={{ display: "flex", gap: 6 }}>
                      {PLATFORMS.map(p => (
                        <button key={p.id} onClick={() => setPlatform(p.id)} style={{
                          flex: 1, padding: "10px 4px", borderRadius: 8, border: platform === p.id ? `1px solid ${p.color}` : "1px solid rgba(255,255,255,0.1)",
                          background: platform === p.id ? `${p.color}20` : "transparent",
                          color: platform === p.id ? p.color : "#6B7280", cursor: "pointer", fontSize: 11, fontWeight: 600, transition: "all 0.2s"
                        }}>{p.label}</button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Tone */}
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 20 }}>
                  <label style={{ fontWeight: 600, fontSize: 14, display: "block", marginBottom: 12 }}>Тон описания</label>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                    {TONES.map(t => (
                      <button key={t.id} onClick={() => setTone(t.id)} style={{
                        padding: "10px 8px", borderRadius: 10, border: tone === t.id ? "1px solid rgba(245,158,11,0.5)" : "1px solid rgba(255,255,255,0.08)",
                        background: tone === t.id ? "rgba(245,158,11,0.1)" : "transparent",
                        color: tone === t.id ? "#F59E0B" : "#6B7280", cursor: "pointer", fontSize: 12, fontWeight: 500, transition: "all 0.2s", textAlign: "center"
                      }}>
                        <div style={{ fontSize: 18, marginBottom: 4 }}>{t.emoji}</div>
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Keywords */}
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 20 }}>
                  <label style={{ fontWeight: 600, fontSize: 14, display: "block", marginBottom: 10 }}>
                    SEO-ключевые слова
                    <span style={{ color: "#4B5563", fontWeight: 400, marginLeft: 8 }}>необязательно</span>
                  </label>
                  <input value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="наушники bluetooth, шумоподавление, беспроводные" />
                </div>

                {/* Features */}
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 20 }}>
                  <label style={{ fontWeight: 600, fontSize: 14, display: "block", marginBottom: 10 }}>
                    Особенности товара
                    <span style={{ color: "#4B5563", fontWeight: 400, marginLeft: 8 }}>необязательно</span>
                  </label>
                  <textarea value={features} onChange={e => setFeatures(e.target.value)} rows={3} placeholder="30 часов работы, складная конструкция, USB-C зарядка, гарантия 1 год..." />
                </div>

              </div>

              {/* Right: Generate button + tips */}
              <div style={{ position: "sticky", top: 80 }}>
                <button onClick={generate} disabled={loading || !productName.trim()} className="gen-btn" style={{
                  width: "100%", padding: "18px", borderRadius: 14, border: "none",
                  background: loading || !productName.trim() ? "rgba(255,255,255,0.05)" : "linear-gradient(135deg, #F59E0B, #EF4444)",
                  color: loading || !productName.trim() ? "#4B5563" : "white",
                  fontSize: 16, fontWeight: 700, cursor: loading || !productName.trim() ? "not-allowed" : "pointer",
                  boxShadow: "0 10px 30px rgba(245,158,11,0.2)", marginBottom: 16,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 10
                }}>
                  {loading ? (
                    <>
                      <div className="spinner" style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%" }} />
                      Генерирую...
                    </>
                  ) : "✨ Сгенерировать описание"}
                </button>

                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 18 }}>
                  <div style={{ color: "#F59E0B", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>💡 Советы</div>
                  {[
                    "Укажи особенности — описание будет точнее",
                    "Добавь свои ключевые слова для лучшего SEO",
                    "Попробуй разные тоны для разных товаров",
                    "Enter в поле названия = быстрая генерация",
                  ].map(tip => (
                    <div key={tip} style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "flex-start" }}>
                      <span style={{ color: "#F59E0B", flexShrink: 0, marginTop: 1 }}>→</span>
                      <span style={{ color: "#6B7280", fontSize: 13, lineHeight: 1.5 }}>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Loading skeleton */}
            {loading && (
              <div style={{ marginTop: 28, display: "grid", gap: 12 }} className="slide-in">
                {[80, 200, 140].map((h, i) => (
                  <div key={i} className="shimmer" style={{ height: h }} />
                ))}
              </div>
            )}

            {/* Result */}
            {result && !loading && (
              <div ref={resultRef} style={{ marginTop: 28 }} className="slide-in">
                {result.error ? (
                  <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 14, padding: 20, textAlign: "center", color: "#F87171" }}>
                    ⚠️ Ошибка генерации. Попробуй ещё раз.
                  </div>
                ) : (
                  <>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                      <h2 style={{ fontSize: 20, fontWeight: 700 }}>📋 Готовое описание</h2>
                      <button onClick={copyAll} className="copy-btn" style={{
                        background: copied === "all" ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.05)",
                        border: copied === "all" ? "1px solid rgba(34,197,94,0.4)" : "1px solid rgba(255,255,255,0.1)",
                        color: copied === "all" ? "#22C55E" : "#9CA3AF",
                        padding: "9px 18px", borderRadius: 9, cursor: "pointer", fontSize: 13, fontWeight: 600
                      }}>
                        {copied === "all" ? "✓ Скопировано!" : "📋 Копировать всё"}
                      </button>
                    </div>

                    <div style={{ display: "grid", gap: 12 }}>

                      {/* Title */}
                      <ResultBlock label="Заголовок" accent="#F59E0B" onCopy={() => copyText(result.title, "title")} copied={copied === "title"}>
                        <div style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.4 }}>{result.title}</div>
                        <div style={{ color: "#4B5563", fontSize: 12, marginTop: 6 }}>{result.title?.length} символов</div>
                      </ResultBlock>

                      {/* Short desc */}
                      <ResultBlock label="Краткое описание" accent="#8B5CF6" onCopy={() => copyText(result.short_description, "short")} copied={copied === "short"}>
                        <div style={{ fontSize: 14, lineHeight: 1.7, color: "#D1D5DB" }}>{result.short_description}</div>
                      </ResultBlock>

                      {/* Full desc */}
                      <ResultBlock label="Полное описание" accent="#3B82F6" onCopy={() => copyText(result.full_description, "full")} copied={copied === "full"}>
                        <div style={{ fontSize: 14, lineHeight: 1.8, color: "#D1D5DB", whiteSpace: "pre-wrap" }}>{result.full_description}</div>
                      </ResultBlock>

                      {/* Bullets */}
                      <ResultBlock label="Характеристики (буллеты)" accent="#10B981" onCopy={() => copyText(result.bullets?.map(b => `• ${b}`).join("\n"), "bullets")} copied={copied === "bullets"}>
                        {result.bullets?.map((b, i) => (
                          <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 8 }}>
                            <span style={{ color: "#10B981", fontWeight: 700, flexShrink: 0, marginTop: 1 }}>✓</span>
                            <span style={{ fontSize: 14, color: "#D1D5DB", lineHeight: 1.5 }}>{b}</span>
                          </div>
                        ))}
                      </ResultBlock>

                      {/* SEO + Tags */}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                        <ResultBlock label="SEO-ключевые слова" accent="#EC4899" onCopy={() => copyText(result.seo_keywords?.join(", "), "seo")} copied={copied === "seo"}>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                            {result.seo_keywords?.map((k, i) => (
                              <span key={i} style={{ background: "rgba(236,72,153,0.1)", border: "1px solid rgba(236,72,153,0.2)", color: "#F9A8D4", borderRadius: 20, padding: "4px 10px", fontSize: 12 }}>{k}</span>
                            ))}
                          </div>
                        </ResultBlock>
                        <ResultBlock label="Теги" accent="#F59E0B" onCopy={() => copyText(result.tags?.join(", "), "tags")} copied={copied === "tags"}>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                            {result.tags?.map((t, i) => (
                              <span key={i} style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#FCD34D", borderRadius: 20, padding: "4px 10px", fontSize: 12 }}>#{t}</span>
                            ))}
                          </div>
                        </ResultBlock>
                      </div>

                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}

        {/* History Tab */}
        {activeTab === "history" && (
          <div className="slide-in">
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, marginBottom: 6 }}>История генераций</h2>
              <p style={{ color: "#6B7280", fontSize: 14 }}>Последние {history.length} результатов этой сессии</p>
            </div>
            {history.length === 0 ? (
              <div style={{ textAlign: "center", padding: "80px 20px", color: "#4B5563" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
                <div style={{ fontSize: 16 }}>Ещё нет генераций</div>
                <button onClick={() => setActiveTab("generate")} style={{ marginTop: 16, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#F59E0B", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontWeight: 600 }}>
                  Создать первое описание →
                </button>
              </div>
            ) : history.map((item, i) => (
              <div key={i} className="hist-item" onClick={() => { setResult(item.result); setProductName(item.product); setPlatform(item.platform); setActiveTab("generate"); }}
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 20, marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{item.product}</div>
                    <div style={{ color: "#6B7280", fontSize: 13 }}>{item.result?.title}</div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 16 }}>
                    <div style={{ background: `${PLATFORMS.find(p => p.id === item.platform)?.color}20`, color: PLATFORMS.find(p => p.id === item.platform)?.color, fontSize: 11, padding: "3px 10px", borderRadius: 20, fontWeight: 600, marginBottom: 4 }}>
                      {PLATFORMS.find(p => p.id === item.platform)?.label}
                    </div>
                    <div style={{ color: "#4B5563", fontSize: 11 }}>{item.time.toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" })}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ResultBlock({ label, accent, children, onCopy, copied }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.02)", border: `1px solid rgba(255,255,255,0.07)`, borderRadius: 14, overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.01)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 3, height: 14, background: accent, borderRadius: 2 }} />
          <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#6B7280" }}>{label}</span>
        </div>
        <button onClick={onCopy} className="copy-btn" style={{
          background: copied ? "rgba(34,197,94,0.1)" : "transparent",
          border: copied ? "1px solid rgba(34,197,94,0.3)" : "1px solid rgba(255,255,255,0.08)",
          color: copied ? "#22C55E" : "#6B7280",
          padding: "5px 12px", borderRadius: 7, cursor: "pointer", fontSize: 11, fontWeight: 600
        }}>
          {copied ? "✓" : "Копировать"}
        </button>
      </div>
      <div style={{ padding: 16 }}>{children}</div>
    </div>
  );
}
