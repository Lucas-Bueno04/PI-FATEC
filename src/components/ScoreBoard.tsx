import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";

interface ScoreBoardProps {
  score: number;
  total: number;
  onRestart: () => void;
  onBackToLevels: () => void;
}

export default function ScoreBoard({ score, total, onRestart, onBackToLevels }: ScoreBoardProps) {
  const percentage = Math.round((score / total) * 100);
  const isGreat = percentage >= 80;
  const isOk = percentage >= 50;

  const emoji = isGreat ? "🏆" : isOk ? "💪" : "📚";
  const message = isGreat
    ? "Mandou muito bem! Você é fera no laboratório! 🎉"
    : isOk
    ? "Bom trabalho! Continue praticando para melhorar."
    : "Não desanime! Revise o conteúdo e tente de novo.";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full max-w-md mx-auto text-center"
    >
      <div className="rounded-2xl bg-card border border-border p-8 warm-shadow-lg">
        <div className="text-6xl mb-4">{emoji}</div>

        <h2 className="text-2xl font-extrabold text-foreground mb-2">
          Módulo finalizado!
        </h2>
        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
          {message}
        </p>

        <div className="flex justify-center gap-6 mb-8">
          <div className="bg-muted rounded-2xl px-5 py-3">
            <span className="block text-3xl font-extrabold text-foreground tabular-nums">
              {score}
            </span>
            <span className="text-xs text-muted-foreground font-medium">Acertos</span>
          </div>
          <div className="bg-muted rounded-2xl px-5 py-3">
            <span className="block text-3xl font-extrabold text-foreground tabular-nums">
              {total}
            </span>
            <span className="text-xs text-muted-foreground font-medium">Total</span>
          </div>
          <div className={`rounded-2xl px-5 py-3 ${
            isGreat ? "bg-emerald-50" : isOk ? "bg-amber-50" : "bg-rose-50"
          }`}>
            <span
              className={`block text-3xl font-extrabold tabular-nums ${
                isGreat ? "text-emerald-600" : isOk ? "text-amber-600" : "text-rose-600"
              }`}
            >
              {percentage}%
            </span>
            <span className="text-xs text-muted-foreground font-medium">Aproveitamento</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onRestart}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:brightness-105 active:scale-[0.98] transition-all"
          >
            <RotateCcw size={16} />
            Jogar novamente
          </button>
          <button
            onClick={onBackToLevels}
            className="flex-1 px-4 py-3 rounded-xl border-2 border-border bg-card text-foreground font-bold text-sm hover:bg-muted transition-colors"
          >
            Outros níveis
          </button>
        </div>
      </div>
    </motion.div>
  );
}
