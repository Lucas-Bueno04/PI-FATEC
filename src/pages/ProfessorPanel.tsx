import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, ArrowLeft, Save, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import fatecLogo from "@/assets/fatec-logo.png";

type QuestionType = "identify" | "function" | "system";
type Difficulty = "facil" | "medio" | "dificil";

interface QuestionOption {
  id: string;
  text: string;
}

interface DBQuestion {
  id: string;
  type: string;
  difficulty: string;
  question_text: string;
  image_url: string | null;
  options: QuestionOption[];
  correct_option_id: string;
  hint: string;
  explanation: string;
}

const EMPTY_QUESTION = {
  type: "identify" as QuestionType,
  difficulty: "facil" as Difficulty,
  question_text: "",
  image_url: "",
  options: [
    { id: "a", text: "" },
    { id: "b", text: "" },
    { id: "c", text: "" },
    { id: "d", text: "" },
  ],
  correct_option_id: "a",
  hint: "",
  explanation: "",
};

const typeLabels: Record<string, string> = {
  identify: "Identificação",
  function: "Função",
  system: "Sistema Experimental",
};

const diffLabels: Record<string, string> = {
  facil: "Fácil",
  medio: "Médio",
  dificil: "Difícil",
};

const diffStyles: Record<string, string> = {
  facil: "text-emerald-700 border-emerald-200 bg-emerald-50",
  medio: "text-amber-700 border-amber-200 bg-amber-50",
  dificil: "text-rose-700 border-rose-200 bg-rose-50",
};

export default function ProfessorPanel() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<DBQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<DBQuestion | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_QUESTION);
  const [saving, setSaving] = useState(false);
  const [filterDiff, setFilterDiff] = useState<string>("all");

  useEffect(() => {
    if (role !== "professor") {
      navigate("/");
      return;
    }
    fetchQuestions();
  }, [role, navigate]);

  const fetchQuestions = async () => {
    const { data, error } = await supabase
      .from("questions")
      .select("*")
      .order("difficulty")
      .order("type");
    if (error) {
      toast.error("Erro ao carregar questões");
      return;
    }
    setQuestions(
      (data || []).map((q) => ({
        ...q,
        options: (typeof q.options === "string" ? JSON.parse(q.options) : q.options) as QuestionOption[],
      }))
    );
    setLoading(false);
  };

  const startCreate = () => {
    setForm(EMPTY_QUESTION);
    setCreating(true);
    setEditing(null);
  };

  const startEdit = (q: DBQuestion) => {
    setForm({
      type: q.type as QuestionType,
      difficulty: q.difficulty as Difficulty,
      question_text: q.question_text,
      image_url: q.image_url || "",
      options: q.options.length === 4 ? q.options : EMPTY_QUESTION.options,
      correct_option_id: q.correct_option_id,
      hint: q.hint,
      explanation: q.explanation,
    });
    setEditing(q);
    setCreating(false);
  };

  const cancelForm = () => {
    setEditing(null);
    setCreating(false);
  };

  const handleSave = async () => {
    if (!form.question_text.trim()) {
      toast.error("Preencha o enunciado da questão");
      return;
    }
    if (form.options.some((o) => !o.text.trim())) {
      toast.error("Preencha todas as alternativas");
      return;
    }

    setSaving(true);
    const payload = {
      type: form.type,
      difficulty: form.difficulty,
      question_text: form.question_text,
      image_url: form.image_url || null,
      options: JSON.parse(JSON.stringify(form.options)),
      correct_option_id: form.correct_option_id,
      hint: form.hint,
      explanation: form.explanation,
    };

    if (editing) {
      const { error } = await supabase
        .from("questions")
        .update(payload)
        .eq("id", editing.id);
      if (error) toast.error("Erro ao atualizar");
      else toast.success("Questão atualizada! ✅");
    } else {
      const { error } = await supabase.from("questions").insert(payload);
      if (error) toast.error("Erro ao criar questão");
      else toast.success("Questão criada! 🎉");
    }

    setSaving(false);
    cancelForm();
    fetchQuestions();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que quer remover esta questão?")) return;
    const { error } = await supabase.from("questions").delete().eq("id", id);
    if (error) toast.error("Erro ao remover");
    else {
      toast.success("Questão removida");
      fetchQuestions();
    }
  };

  const updateOption = (index: number, text: string) => {
    const newOptions = [...form.options];
    newOptions[index] = { ...newOptions[index], text };
    setForm({ ...form, options: newOptions });
  };

  const filtered = filterDiff === "all" ? questions : questions.filter((q) => q.difficulty === filterDiff);

  const isFormOpen = creating || editing;

  return (
    <div className="min-h-screen warm-gradient flex flex-col">
      <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-card/90 backdrop-blur-sm warm-shadow">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5"
        >
          <img src={fatecLogo} alt="Fatec São Paulo" className="h-8 drop-shadow-sm" />
          <span className="text-primary font-extrabold text-lg tracking-tight">LabQuest</span>
        </button>
        <span className="text-xs text-muted-foreground font-medium">Painel do Professor 👨‍🏫</span>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <ArrowLeft size={18} />
            </button>
            <h1 className="text-xl font-extrabold text-foreground">Gerenciar Questões</h1>
            <span className="text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
              {questions.length} questões
            </span>
          </div>
          <button
            onClick={startCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:brightness-105 active:scale-[0.98] transition-all warm-shadow"
          >
            <Plus size={16} /> Nova Questão
          </button>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6">
          {["all", "facil", "medio", "dificil"].map((d) => (
            <button
              key={d}
              onClick={() => setFilterDiff(d)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                filterDiff === d
                  ? "border-primary bg-primary/8 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground/30"
              }`}
            >
              {d === "all" ? "Todas" : diffLabels[d]}
            </button>
          ))}
        </div>

        {/* Form modal */}
        <AnimatePresence>
          {isFormOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8 rounded-2xl bg-card border border-border p-6 warm-shadow-lg"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-extrabold text-foreground text-lg">
                  {editing ? "✏️ Editar Questão" : "➕ Nova Questão"}
                </h2>
                <button onClick={cancelForm} className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                  <X size={18} />
                </button>
              </div>

              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Tipo</label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value as QuestionType })}
                      className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                    >
                      <option value="identify">Identificação</option>
                      <option value="function">Função</option>
                      <option value="system">Sistema Experimental</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Dificuldade</label>
                    <select
                      value={form.difficulty}
                      onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })}
                      className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                    >
                      <option value="facil">Fácil</option>
                      <option value="medio">Médio</option>
                      <option value="dificil">Difícil</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Enunciado</label>
                  <textarea
                    value={form.question_text}
                    onChange={(e) => setForm({ ...form, question_text: e.target.value })}
                    rows={2}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none transition-all"
                    placeholder="Ex: Qual é o nome deste material de laboratório?"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5">URL da imagem (opcional)</label>
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                    placeholder="/assets/nome-do-material.jpg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Alternativas</label>
                  <div className="grid gap-2">
                    {form.options.map((opt, i) => (
                      <div key={opt.id} className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, correct_option_id: opt.id })}
                          className={`w-8 h-8 rounded-lg border-2 text-xs font-bold shrink-0 transition-all ${
                            form.correct_option_id === opt.id
                              ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                              : "border-border text-muted-foreground hover:border-muted-foreground/40"
                          }`}
                          title="Marcar como correta"
                        >
                          {String.fromCharCode(65 + i)}
                        </button>
                        <input
                          type="text"
                          value={opt.text}
                          onChange={(e) => updateOption(i, e.target.value)}
                          className="flex-1 rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                          placeholder={`Alternativa ${String.fromCharCode(65 + i)}`}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">Clique na letra para marcar a resposta correta ✅</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Dica</label>
                    <textarea
                      value={form.hint}
                      onChange={(e) => setForm({ ...form, hint: e.target.value })}
                      rows={2}
                      className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none transition-all"
                      placeholder="Dica para ajudar o aluno..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Explicação</label>
                    <textarea
                      value={form.explanation}
                      onChange={(e) => setForm({ ...form, explanation: e.target.value })}
                      rows={2}
                      className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none transition-all"
                      placeholder="Explicação após responder..."
                    />
                  </div>
                </div>

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  <Save size={16} />
                  {saving ? "Salvando..." : editing ? "Salvar alterações" : "Criar questão"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Questions list */}
        {loading ? (
          <div className="text-center text-muted-foreground py-20">Carregando questões...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-muted-foreground py-20">
            Nenhuma questão encontrada. Crie a primeira! 🚀
          </div>
        ) : (
          <div className="grid gap-3">
            {filtered.map((q) => (
              <motion.div
                key={q.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start gap-4 rounded-2xl bg-card border border-border p-4 card-hover warm-shadow"
              >
                {q.image_url && (
                  <img
                    src={q.image_url}
                    alt="Material de laboratório"
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-border"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground line-clamp-2">{q.question_text}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold ${diffStyles[q.difficulty]}`}>
                      {diffLabels[q.difficulty]}
                    </span>
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full border border-border text-muted-foreground font-medium">
                      {typeLabels[q.type]}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => startEdit(q)}
                    className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    title="Editar"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(q.id)}
                    className="p-2 rounded-xl text-muted-foreground hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Remover"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
