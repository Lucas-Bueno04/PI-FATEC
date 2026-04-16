import { supabase } from "@/integrations/supabase/client";

export type Difficulty = "facil" | "medio" | "dificil";
export type QuestionType = "identify" | "function" | "system";

export interface QuestionOption {
  id: string;
  text: string;
  image?: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  difficulty: Difficulty;
  questionText: string;
  image?: string;
  options: QuestionOption[];
  correctOptionId: string;
  hint: string;
  explanation: string;
}

export async function fetchQuestionsByDifficulty(difficulty: Difficulty): Promise<Question[]> {
  const { data, error } = await supabase
    .from("questions")
    .select("*")
    .eq("difficulty", difficulty);

  if (error || !data) return [];

  return data.map((q) => ({
    id: q.id,
    type: q.type as QuestionType,
    difficulty: q.difficulty as Difficulty,
    questionText: q.question_text,
    image: q.image_url || undefined,
    options: (typeof q.options === "string" ? JSON.parse(q.options) : q.options) as QuestionOption[],
    correctOptionId: q.correct_option_id,
    hint: q.hint,
    explanation: q.explanation,
  }));
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
