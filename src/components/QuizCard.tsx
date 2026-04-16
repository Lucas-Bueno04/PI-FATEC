import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Question } from "@/data/questions";
import { Lightbulb, XCircle } from "lucide-react";

interface QuizCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (correct: boolean) => void;
  eliminatedCount: number;
  onUseEliminate: () => string[];
  onUseHint: () => void;
  hintUsed: boolean;
  eliminateUsed: boolean;
  hintsRemaining: number;
  eliminatesRemaining: number;
}

export default function QuizCard({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
  onUseEliminate,
  onUseHint,
  hintUsed,
  eliminateUsed,
  hintsRemaining,
  eliminatesRemaining,
}: QuizCardProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [eliminated, setEliminated] = useState<string[]>([]);

  const isCorrect = selected === question.correctOptionId;

  const handleSelect = (optionId: string) => {
    if (showResult || eliminated.includes(optionId)) return;
    setSelected(optionId);
    setShowResult(true);
    setTimeout(() => onAnswer(optionId === question.correctOptionId), 1800);
  };

  const handleEliminate = () => {
    if (eliminateUsed || showResult) return;
    const removed = onUseEliminate();
    const wrongOptions = question.options
      .filter((o) => o.id !== question.correctOptionId && !removed.includes(o.id))
      .map((o) => o.id);
    const toEliminate = wrongOptions.slice(0, 2);
    setEliminated(toEliminate);
  };

  const handleHint = () => {
    if (hintUsed || showResult) return;
    onUseHint();
    setShowHint(true);
  };

  const typeLabel = {
    identify: "Identificação",
    function: "Função",
    system: "Sistema Experimental",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full max-w-2xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-foreground bg-card px-3 py-1 rounded-full border border-border warm-shadow">
            {questionNumber} de {totalQuestions}
          </span>
          <span className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground font-medium">
            {typeLabel[question.type]}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleHint}
            disabled={hintUsed || showResult || hintsRemaining <= 0}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border-2 border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Lightbulb size={14} />
            Dica ({hintsRemaining})
          </button>
          <button
            onClick={handleEliminate}
            disabled={eliminateUsed || showResult || eliminatesRemaining <= 0}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border-2 border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <XCircle size={14} />
            Eliminar ({eliminatesRemaining})
          </button>
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl bg-card border border-border p-6 warm-shadow-lg">
        {/* Image */}
        {question.image && (
          <div className="rounded-xl overflow-hidden mb-6 mx-auto max-w-[280px] border border-border warm-shadow">
            <motion.img
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              src={question.image}
              alt="Material de laboratório"
              className="w-full aspect-square object-cover"
              width={280}
              height={280}
            />
          </div>
        )}

        {/* Question Text */}
        <h2 className="text-lg font-bold text-foreground mb-1 text-balance leading-snug">
          {question.questionText}
        </h2>

        {/* Hint */}
        <AnimatePresence>
          {showHint && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium"
            >
              💡 {question.hint}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Options */}
        <div className="grid gap-3 mt-5">
          {question.options.map((option, index) => {
            const isEliminated = eliminated.includes(option.id);
            const isThis = selected === option.id;
            const isCorrectOption = option.id === question.correctOptionId;

            let borderClass = "border-border hover:border-muted-foreground/40";
            let bgClass = "bg-muted/50";

            if (showResult) {
              if (isCorrectOption) {
                borderClass = "border-emerald-400";
                bgClass = "bg-emerald-50";
              } else if (isThis && !isCorrect) {
                borderClass = "border-rose-400";
                bgClass = "bg-rose-50";
              }
            }

            return (
              <motion.button
                key={option.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{
                  opacity: isEliminated ? 0.25 : 1,
                  x: 0,
                  scale: showResult && isThis ? (isCorrect ? 1.02 : 1) : 1,
                }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                whileTap={!showResult && !isEliminated ? { scale: 0.98 } : {}}
                onClick={() => handleSelect(option.id)}
                disabled={isEliminated || showResult}
                className={`
                  flex items-center gap-3 w-full px-4 py-3.5 rounded-xl border-2 text-left
                  transition-all duration-200 font-medium
                  ${borderClass} ${bgClass}
                  ${isEliminated ? "line-through cursor-not-allowed" : "cursor-pointer"}
                `}
              >
                <span className="text-xs font-bold text-muted-foreground bg-card w-7 h-7 rounded-lg flex items-center justify-center border border-border shrink-0">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="text-sm text-foreground">{option.text}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Explanation */}
        <AnimatePresence>
          {showResult && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className={`mt-4 px-4 py-3 rounded-xl text-sm font-medium ${
                isCorrect
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border border-rose-200 text-rose-800"
              }`}
            >
              <span className="font-bold">{isCorrect ? "✅ Correto!" : "❌ Incorreto."}</span>{" "}
              {question.explanation}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
