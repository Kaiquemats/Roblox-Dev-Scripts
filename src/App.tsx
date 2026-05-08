import { useState } from "react";
import { SCRIPTS, ScriptPackage, CATEGORIES } from "./data/scripts";
import Hero from "./components/Hero";
import ScriptCard from "./components/ScriptCard";
import CodeModal from "./components/CodeModal";
import PriceSection from "./components/PriceSection";
import Footer from "./components/Footer";

export default function App() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeScript, setActiveScript] = useState<ScriptPackage | null>(null);

  const filtered = activeCategory
    ? SCRIPTS.filter((s) => s.category === activeCategory)
    : SCRIPTS;

  return (
    <div
      className="min-h-screen"
      style={{
        background: "#060610",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Starfield / noise texture overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-40"
        style={{
          backgroundImage: `radial-gradient(ellipse at 20% 50%, rgba(99,102,241,0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 20%, rgba(239,68,68,0.06) 0%, transparent 50%)`,
        }}
      />

      <div className="relative z-10">
        {/* HERO + FILTERS */}
        <Hero
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {/* SCRIPTS GRID */}
        <main className="max-w-7xl mx-auto px-6 py-10">
          {/* Section label */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black text-white">
                {activeCategory
                  ? CATEGORIES.find((c) => c.id === activeCategory)?.label
                  : "🔥 Todos os Scripts"}
              </h2>
              <p className="text-white/30 text-sm mt-1">
                {filtered.length} script{filtered.length !== 1 ? "s" : ""}{" "}
                disponível{filtered.length !== 1 ? "is" : ""}
              </p>
            </div>

            {activeCategory && (
              <button
                onClick={() => setActiveCategory(null)}
                className="text-sm text-white/40 hover:text-white/70 transition-colors flex items-center gap-1"
              >
                ← Todos
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((script) => (
              <ScriptCard
                key={script.id}
                script={script}
                onViewCode={setActiveScript}
              />
            ))}
          </div>

          {/* Category breakdowns */}
          {!activeCategory && (
            <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
              {CATEGORIES.map((cat) => {
                const count = SCRIPTS.filter((s) => s.category === cat.id).length;
                const minPrice = Math.min(
                  ...SCRIPTS.filter((s) => s.category === cat.id).map((s) =>
                    parseInt(s.price.replace("$", ""))
                  )
                );
                const maxPrice = Math.max(
                  ...SCRIPTS.filter((s) => s.category === cat.id).map((s) =>
                    parseInt(s.price.replace("$", ""))
                  )
                );

                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`text-left p-6 rounded-2xl border transition-all duration-300
                      hover:-translate-y-1 hover:shadow-xl ${cat.bg} ${cat.border}`}
                    style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}
                  >
                    <div className="text-3xl mb-3">
                      {cat.id === "combat"
                        ? "⚔️"
                        : cat.id === "datastore"
                        ? "💾"
                        : "🎨"}
                    </div>
                    <h3 className={`font-black text-xl ${cat.text} mb-1`}>
                      {cat.label}
                    </h3>
                    <p className="text-white/40 text-sm mb-4">
                      {count} pacote{count !== 1 ? "s" : ""} disponível
                      {count !== 1 ? "is" : ""}
                    </p>
                    <div
                      className={`text-sm font-bold bg-gradient-to-r ${cat.color} bg-clip-text text-transparent`}
                    >
                      ${minPrice}–${maxPrice} →
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </main>

        {/* PRICE TABLE */}
        <PriceSection />

        {/* HOW IT WORKS */}
        <section className="max-w-4xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-black text-white text-center mb-12">
            🚀 Como{" "}
            <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              funciona?
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Escolha o script",
                desc: "Veja o código completo antes de comprar. Sem surpresas.",
                icon: "👀",
              },
              {
                step: "02",
                title: "Encomende",
                desc: "Envie os detalhes do seu jogo. Customizamos para sua necessidade.",
                icon: "📝",
              },
              {
                step: "03",
                title: "Receba e instale",
                desc: "Script entregue pronto com instruções de instalação detalhadas.",
                icon: "📦",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="text-4xl mb-4">{item.icon}</div>
                <div
                  className="text-xs font-black tracking-widest mb-2"
                  style={{ color: "rgba(255,255,255,0.2)" }}
                >
                  PASSO {item.step}
                </div>
                <h3 className="text-white font-black text-xl mb-3">
                  {item.title}
                </h3>
                <p className="text-white/40 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA BANNER */}
        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div
            className="relative rounded-3xl overflow-hidden p-10 text-center"
            style={{
              background:
                "linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(168,85,247,0.2) 50%, rgba(239,68,68,0.2) 100%)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div
              className="absolute inset-0 opacity-10"
              style={{
                background:
                  "radial-gradient(ellipse at center, #6366f1, transparent)",
              }}
            />
            <div className="relative z-10">
              <div className="text-5xl mb-4">⚔️</div>
              <h2 className="text-4xl font-black text-white mb-4">
                Pronto para levar seu jogo
                <br />
                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent">
                  ao próximo nível?
                </span>
              </h2>
              <p className="text-white/50 mb-8 max-w-lg mx-auto">
                Scripts profissionais que economizam dias de desenvolvimento.
                Veja o código antes de comprar — sem surpresas.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <button
                  onClick={() => {
                    document.querySelector("main")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="px-8 py-3.5 rounded-xl font-bold text-white text-sm
                    bg-gradient-to-r from-purple-500 to-pink-500
                    hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Ver todos os scripts →
                </button>
                <button
                  className="px-8 py-3.5 rounded-xl font-bold text-white/70 text-sm border
                    border-white/10 hover:border-white/20 hover:text-white/90 transition-all"
                >
                  💬 Entrar em contato
                </button>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>

      {/* CODE MODAL */}
      <CodeModal script={activeScript} onClose={() => setActiveScript(null)} />
    </div>
  );
}
