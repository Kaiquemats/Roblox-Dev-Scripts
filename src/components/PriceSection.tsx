import { CATEGORIES } from "../data/scripts";

const PLANS = [
  {
    category: "combat",
    name: "⚔️ Combat System",
    desc: "O mais requisitado da plataforma. Hitbox, combos, knockback, HP e morte.",
    prices: [
      { tier: "Starter", price: "$50", features: ["Hitbox básica", "1 ataque", "Cooldown", "Partículas simples"] },
      { tier: "Pro", price: "$120", features: ["Combo de 5 hits", "Knockback físico", "Animações customizadas", "Partículas premium"] },
      { tier: "Full", price: "$280", features: ["Server-side validation", "Anti-cheat", "Ragdoll", "Kill feed HUD", "Câmera shake"] },
    ],
  },
  {
    category: "datastore",
    name: "💾 DataStore",
    desc: "Fundamental para qualquer jogo. Salve tudo com segurança e sem perda de dados.",
    prices: [
      { tier: "Essencial", price: "$30", features: ["Save/Load básico", "Retry automático", "Auto-save", "Dados padrão"] },
      { tier: "Pro", price: "$100", features: ["Session locking", "Rollback em corrupção", "Inventário", "Leader stats"] },
      { tier: "Enterprise", price: "$150", features: ["Cache em memória", "Múltiplas datastores", "Log de erros", "Backup system"] },
    ],
  },
  {
    category: "ui",
    name: "🎨 UI Scripting",
    desc: "Interfaces bonitas, animadas e responsivas que impressionam jogadores.",
    prices: [
      { tier: "HUD", price: "$20", features: ["HP bar animada", "Contador de moeda", "XP bar", "Mobile support"] },
      { tier: "Premium", price: "$80", features: ["Menu animado", "Notificações", "Popups", "Hover effects"] },
      { tier: "Full UI Kit", price: "$150", features: ["Loading screen", "Inventário visual", "Shop UI", "Tooltip system"] },
    ],
  },
];

export default function PriceSection() {
  return (
    <section className="max-w-7xl mx-auto px-6 py-20">
      {/* Section header */}
      <div className="text-center mb-14">
        <h2 className="text-4xl font-black text-white mb-4">
          💰 Tabela de{" "}
          <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
            Preços
          </span>
        </h2>
        <p className="text-white/40 max-w-xl mx-auto">
          Preços médios de mercado baseados em comissões reais. Complexidade
          maior = mais features e tempo de desenvolvimento.
        </p>
      </div>

      <div className="space-y-12">
        {PLANS.map((plan) => {
          const cat = CATEGORIES.find((c) => c.id === plan.category)!;
          return (
            <div key={plan.category}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`h-px flex-1 bg-gradient-to-r ${cat.color} opacity-30`} />
                <h3 className="text-white font-black text-xl">{plan.name}</h3>
                <div className={`h-px flex-1 bg-gradient-to-l ${cat.color} opacity-30`} />
              </div>
              <p className="text-white/40 text-sm text-center mb-6">{plan.desc}</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {plan.prices.map((p, idx) => (
                  <div
                    key={p.tier}
                    className={`relative rounded-2xl border p-6 transition-all hover:-translate-y-1 duration-300
                      ${idx === 1 ? `${cat.bg} ${cat.border}` : ""}
                    `}
                    style={{
                      background: idx === 1
                        ? undefined
                        : "rgba(255,255,255,0.03)",
                      borderColor: idx === 1 ? undefined : "rgba(255,255,255,0.07)",
                      boxShadow: idx === 1
                        ? `0 0 40px -10px var(--tw-shadow-color, rgba(0,0,0,0.5))`
                        : undefined,
                    }}
                  >
                    {idx === 1 && (
                      <div
                        className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold
                          bg-gradient-to-r ${cat.color} text-white`}
                      >
                        ⭐ Mais popular
                      </div>
                    )}

                    <div className="mb-4">
                      <span className="text-white/50 text-sm font-semibold uppercase tracking-wider">
                        {p.tier}
                      </span>
                      <div
                        className={`text-4xl font-black mt-1 bg-gradient-to-r ${cat.color} bg-clip-text text-transparent`}
                      >
                        {p.price}
                      </div>
                    </div>

                    <ul className="space-y-2 mb-6">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm text-white/70">
                          <span className={`text-xs ${cat.text}`}>✦</span>
                          {f}
                        </li>
                      ))}
                    </ul>

                    <button
                      className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all
                        bg-gradient-to-r ${cat.color} text-white hover:opacity-90 hover:scale-[1.02] active:scale-95`}
                    >
                      Encomendar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
