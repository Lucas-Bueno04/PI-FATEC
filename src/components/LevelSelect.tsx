import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Difficulty } from "@/data/questions";
import { FlaskConical, Flame, Atom } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface LevelSelectProps {
  onSelect: (difficulty: Difficulty) => void;
}

const levels = [
  {
    difficulty: "facil" as Difficulty,
    label: "Fácil",
    description: "Identificação direta de materiais",
    emoji: "🧪",
    icon: FlaskConical,
    gradient: "from-emerald-50 to-green-50 border-emerald-200",
    iconBg: "bg-emerald-100 text-emerald-600",
  },
  {
    difficulty: "medio" as Difficulty,
    label: "Médio",
    description: "Funções e aplicações dos materiais",
    emoji: "🔬",
    icon: Flame,
    gradient: "from-amber-50 to-orange-50 border-amber-200",
    iconBg: "bg-amber-100 text-amber-600",
  },
  {
    difficulty: "dificil" as Difficulty,
    label: "Difícil",
    description: "Sistemas experimentais e associações",
    emoji: "⚗️",
    icon: Atom,
    gradient: "from-rose-50 to-red-50 border-rose-200",
    iconBg: "bg-rose-100 text-rose-600",
  },
];

export default function LevelSelect({ onSelect }: LevelSelectProps) {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchCounts = async () => {
      const { data } = await supabase.from("questions").select("difficulty");
      if (data) {
        const c: Record<string, number> = {};
        data.forEach((q) => { c[q.difficulty] = (c[q.difficulty] || 0) + 1; });
        setCounts(c);
      }
    };
    fetchCounts();
  }, []);

  return (
    <div className="w-full max-w-md mx-auto">
      <h2 className="text-2xl font-extrabold text-foreground mb-1 text-balance">
        Escolha seu desafio 🎯
      </h2>
      <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
        Cada nível traz um tipo diferente de pergunta. Comece pelo fácil!
      </p>

      <div className="grid gap-4">
        {levels.map((level, i) => {
          const count = counts[level.difficulty] || 0;

          return (
            <motion.button
              key={level.difficulty}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4, ease: "easeOut" }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(level.difficulty)}
              className={`
                flex items-center gap-4 w-full p-5 rounded-2xl border-2 
                bg-gradient-to-br ${level.gradient}
                card-hover text-left
              `}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl`}>
                {level.emoji}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-foreground text-base">{level.label}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{level.description}</p>
              </div>
              <span className="text-xs font-semibold text-muted-foreground bg-card px-3 py-1 rounded-full">
                {count} questões
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
