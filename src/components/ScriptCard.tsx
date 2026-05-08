import { ScriptPackage, CATEGORIES } from "../data/scripts";

interface ScriptCardProps {
  script: ScriptPackage;
  onViewCode: (script: ScriptPackage) => void;
}

const COMPLEXITY_COLOR: Record<string, string> = {
  Básico: "text-green-400 bg-green-400/10 border-green-400/30",
  Intermediário: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  Avançado: "text-red-400 bg-red-400/10 border-red-400/30",
};

export default function ScriptCard({ script, onViewCode }: ScriptCardProps) {
  const cat = CATEGORIES.find((c) => c.id === script.category)!;

  return (
    <div
      className={`group relative flex flex-col rounded-2xl border transition-all duration-300 overflow-hidden
        hover:shadow-xl hover:-translate-y-1 cursor-pointer`}
      style={{
        background: "rgba(255,255,255,0.03)",
        borderColor: "rgba(255,255,255,0.07)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
      }}
    >
      {/* Gradient top bar */}
      <div className={`h-1 w-full bg-gradient-to-r ${cat.color}`} />

      {/* Header */}
      <div className="flex items-start justify-between px-5 pt-5 pb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${cat.bg} ${cat.border} ${cat.text}`}
            >
              {script.badge}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${COMPLEXITY_COLOR[script.complexity]}`}
            >
              {script.complexity}
            </span>
          </div>
          <h3 className="text-white font-bold text-lg leading-tight">
            {script.title}
          </h3>
        </div>
        <div className="ml-4 text-right shrink-0">
          <span
            className={`text-2xl font-black bg-gradient-to-r ${cat.color} bg-clip-text text-transparent`}
          >
            {script.price}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-white/50 text-sm px-5 pb-4 leading-relaxed">
        {script.description}
      </p>

      {/* Features */}
      <ul className="px-5 pb-4 space-y-1.5 flex-1">
        {script.features.map((f, i) => (
          <li key={i} className="flex items-center gap-2 text-sm text-white/70">
            <span className={`text-xs ${cat.text}`}>✦</span>
            {f}
          </li>
        ))}
      </ul>

      {/* Footer */}
      <div
        className="flex gap-3 px-5 py-4 border-t"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <button
          onClick={() => onViewCode(script)}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold
            transition-all duration-200 bg-gradient-to-r ${cat.color} text-white
            hover:opacity-90 hover:scale-[1.02] active:scale-95`}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
            />
          </svg>
          Ver Código
        </button>
        <button
          className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white/60
            border border-white/10 hover:border-white/20 hover:text-white/80
            transition-all duration-200"
        >
          Encomendar
        </button>
      </div>
    </div>
  );
}
