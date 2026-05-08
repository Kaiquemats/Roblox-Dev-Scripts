export default function Footer() {
  return (
    <footer
      className="border-t mt-10 py-10 px-6 text-center"
      style={{ borderColor: "rgba(255,255,255,0.07)" }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-white font-black text-2xl mb-2">
          ⚔️ RobloxDev Scripts
        </div>
        <p className="text-white/30 text-sm mb-6">
          Scripts Luau profissionais para Roblox Studio. Combat · DataStore · UI
        </p>

        <div className="flex flex-wrap justify-center gap-6 text-sm text-white/30 mb-6">
          {[
            "⚔️ Combat System",
            "💾 DataStore",
            "🎨 UI Scripting",
            "💬 Suporte",
            "📋 Comissões",
          ].map((item) => (
            <a
              key={item}
              href="#"
              className="hover:text-white/60 transition-colors"
            >
              {item}
            </a>
          ))}
        </div>

        <div
          className="inline-flex items-center gap-3 px-5 py-2.5 rounded-xl border text-sm"
          style={{
            background: "rgba(255,255,255,0.03)",
            borderColor: "rgba(255,255,255,0.07)",
            color: "rgba(255,255,255,0.3)",
          }}
        >
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Scripts testados · Luau / Roblox Studio 2025
        </div>

        <p className="text-white/15 text-xs mt-6">
          © 2025 RobloxDev Scripts · Não afiliado à Roblox Corporation
        </p>
      </div>
    </footer>
  );
}
