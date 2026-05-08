import { CATEGORIES } from "../data/scripts";

interface HeroProps {
  activeCategory: string | null;
  onCategoryChange: (id: string | null) => void;
}

export default function Hero({ activeCategory, onCategoryChange }: HeroProps) {
  return (
    <div className="relative overflow-hidden">
      {/* Animated background blobs */}
      <div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: "radial-gradient(circle, #ef4444, transparent)" }}
      />
      <div
        className="absolute -top-20 right-0 w-80 h-80 rounded-full blur-3xl opacity-15 pointer-events-none"
        style={{ background: "radial-gradient(circle, #6366f1, transparent)" }}
      />
      <div
        className="absolute top-40 left-1/2 w-72 h-72 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(circle, #a855f7, transparent)" }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-14 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold mb-6"
          style={{
            background: "rgba(255,255,255,0.04)",
            borderColor: "rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.5)",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Scripts premium para Roblox Studio
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl font-black text-white leading-none tracking-tight mb-5">
          Roblox
          <span
            className="block bg-gradient-to-r from-red-400 via-purple-400 to-blue-400 bg-clip-text text-transparent"
          >
            Dev Scripts
          </span>
        </h1>

        <p className="text-white/50 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          Scripts profissionais e prontos para uso em seu jogo.{" "}
          <span className="text-white/70">Combat, DataStore e UI</span>{" "}
          — os 3 sistemas mais pedidos na plataforma.
        </p>

        {/* Stats */}
        <div className="flex flex-wrap items-center justify-center gap-8 mb-12">
          {[
            { value: "3", label: "Categorias", emoji: "🗂️" },
            { value: "$30–$300", label: "Preço médio", emoji: "💰" },
            { value: "Luau", label: "Linguagem", emoji: "🔵" },
            { value: "100%", label: "Testado", emoji: "✅" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl font-black text-white">
                {s.emoji} {s.value}
              </div>
              <div className="text-white/40 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onCategoryChange(null)}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 border
              ${
                activeCategory === null
                  ? "bg-white text-black border-white"
                  : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white/80"
              }`}
          >
            🔥 Todos
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() =>
                onCategoryChange(activeCategory === cat.id ? null : cat.id)
              }
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 border
                ${
                  activeCategory === cat.id
                    ? `bg-gradient-to-r ${cat.color} text-white border-transparent shadow-lg`
                    : `${cat.bg} ${cat.text} ${cat.border} hover:opacity-80`
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
