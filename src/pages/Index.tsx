import { useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Settings, FlaskConical } from "lucide-react";
import { useNavigate } from "react-router-dom";
import LevelSelect from "@/components/LevelSelect";
import QuizCard from "@/components/QuizCard";
import ScoreBoard from "@/components/ScoreBoard";
import { Difficulty, fetchQuestionsByDifficulty, shuffleArray, Question } from "@/data/questions";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import fatecLogo from "@/assets/fatec-logo.png";

type Screen = "home" | "levels" | "quiz" | "results";

const HINTS_PER_GAME = 3;
const ELIMINATES_PER_GAME = 2;

export default function Index() {
  const { user, role, displayName, signOut } = useAuth();
  const navigate = useNavigate();
  const [screen, setScreen] = useState<Screen>("home");
  const [difficulty, setDifficulty] = useState<Difficulty>("facil");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [hintsRemaining, setHintsRemaining] = useState(HINTS_PER_GAME);
  const [eliminatesRemaining, setEliminatesRemaining] = useState(ELIMINATES_PER_GAME);
  const [hintUsedThisQ, setHintUsedThisQ] = useState(false);
  const [eliminateUsedThisQ, setEliminateUsedThisQ] = useState(false);

  const startQuiz = useCallback(async (diff: Difficulty) => {
    setDifficulty(diff);
    const qs = shuffleArray(await fetchQuestionsByDifficulty(diff));
    setQuestions(qs);
    setCurrentIndex(0);
    setScore(0);
    setHintsRemaining(HINTS_PER_GAME);
    setEliminatesRemaining(ELIMINATES_PER_GAME);
    setHintUsedThisQ(false);
    setEliminateUsedThisQ(false);
    setScreen("quiz");
  }, []);

  const saveResult = useCallback(async (finalScore: number) => {
    if (!user) return;
    const percentage = Math.round((finalScore / questions.length) * 100);
    const { error } = await supabase.from("game_results").insert({
      user_id: user.id,
      difficulty,
      score: finalScore,
      total_questions: questions.length,
      percentage,
    });
    if (error) toast.error("Erro ao salvar resultado");
  }, [user, questions.length, difficulty]);

  const handleAnswer = useCallback(
    (correct: boolean) => {
      const newScore = correct ? score + 1 : score;
      if (correct) setScore(newScore);
      setTimeout(() => {
        if (currentIndex + 1 >= questions.length) {
          saveResult(newScore);
          setScreen("results");
        } else {
          setCurrentIndex((i) => i + 1);
          setHintUsedThisQ(false);
          setEliminateUsedThisQ(false);
        }
      }, 400);
    },
    [currentIndex, questions.length, score, saveResult]
  );

  const handleUseHint = useCallback(() => {
    setHintUsedThisQ(true);
    setHintsRemaining((h) => h - 1);
  }, []);

  const handleUseEliminate = useCallback(() => {
    setEliminateUsedThisQ(true);
    setEliminatesRemaining((e) => e - 1);
    return [];
  }, []);

  return (
    <div className="min-h-screen warm-gradient flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-card/90 backdrop-blur-sm warm-shadow">
        <button
          onClick={() => setScreen("home")}
          className="flex items-center gap-2.5"
        >
          <img src={fatecLogo} alt="Fatec São Paulo" className="h-8 drop-shadow-sm" />
          <span className="text-primary font-extrabold text-lg tracking-tight">LabQuest</span>
        </button>
        <div className="flex items-center gap-4">
          {screen === "quiz" && (
            <>
              <span className="text-sm font-bold text-primary tabular-nums">
                {score} pontos
              </span>
              <div className="w-28 h-2 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-primary rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </>
          )}
          <span className="text-xs text-muted-foreground hidden sm:block font-medium">
            {displayName} · {role === "professor" ? "Professor" : "Aluno"}
          </span>
          <button
            onClick={signOut}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Sair"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <AnimatePresence mode="wait">
          {screen === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center max-w-lg"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center warm-shadow">
                <img src={fatecLogo} alt="Fatec São Paulo" className="h-14 drop-shadow-sm" />
              </div>
              <h1 className="text-4xl font-extrabold text-foreground tracking-tight mb-2 text-balance">
                Olá, {displayName || "estudante"}! 👋
              </h1>
              <p className="text-muted-foreground mb-8 text-balance leading-relaxed">
                Pronto para testar seus conhecimentos sobre materiais de laboratório?
                Escolha um nível e comece a jogar!
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setScreen("levels")}
                  className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:brightness-105 active:scale-[0.98] transition-all warm-shadow"
                >
                  🧪 Jogar agora
                </button>
                {role === "professor" && (
                  <button
                    onClick={() => navigate("/professor")}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-border bg-card text-foreground font-bold hover:border-muted-foreground/30 transition-all"
                  >
                    <Settings size={16} /> Gerenciar
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {screen === "levels" && (
            <motion.div
              key="levels"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <LevelSelect onSelect={startQuiz} />
            </motion.div>
          )}

          {screen === "quiz" && questions[currentIndex] && (
            <QuizCard
              key={questions[currentIndex].id}
              question={questions[currentIndex]}
              questionNumber={currentIndex + 1}
              totalQuestions={questions.length}
              onAnswer={handleAnswer}
              eliminatedCount={0}
              onUseEliminate={handleUseEliminate}
              onUseHint={handleUseHint}
              hintUsed={hintUsedThisQ}
              eliminateUsed={eliminateUsedThisQ}
              hintsRemaining={hintsRemaining}
              eliminatesRemaining={eliminatesRemaining}
            />
          )}

          {screen === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <ScoreBoard
                score={score}
                total={questions.length}
                onRestart={() => startQuiz(difficulty)}
                onBackToLevels={() => setScreen("levels")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
