
-- Create questions table
CREATE TABLE public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('identify', 'function', 'system')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('facil', 'medio', 'dificil')),
  question_text TEXT NOT NULL,
  image_url TEXT,
  options JSONB NOT NULL DEFAULT '[]',
  correct_option_id TEXT NOT NULL,
  hint TEXT NOT NULL DEFAULT '',
  explanation TEXT NOT NULL DEFAULT '',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

-- Everyone authenticated can read questions (for quiz)
CREATE POLICY "Anyone can view questions" ON public.questions
  FOR SELECT TO authenticated USING (true);

-- Only professors can insert
CREATE POLICY "Professors can insert questions" ON public.questions
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'professor'));

-- Only professors can update
CREATE POLICY "Professors can update questions" ON public.questions
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'professor'));

-- Only professors can delete
CREATE POLICY "Professors can delete questions" ON public.questions
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'professor'));

-- Trigger for updated_at
CREATE TRIGGER update_questions_updated_at
  BEFORE UPDATE ON public.questions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed with existing questions
INSERT INTO public.questions (type, difficulty, question_text, image_url, options, correct_option_id, hint, explanation) VALUES
('identify', 'facil', 'Qual é o nome deste material de laboratório?', '/assets/erlenmeyer.jpg',
 '[{"id":"a","text":"Béquer"},{"id":"b","text":"Erlenmeyer"},{"id":"c","text":"Balão volumétrico"},{"id":"d","text":"Kitassato"}]',
 'b', 'Este frasco tem formato cônico e é muito usado para agitar soluções.',
 'O Erlenmeyer é um frasco cônico usado para agitar soluções, aquecer líquidos e realizar titulações.'),

('identify', 'facil', 'Identifique o material apresentado na imagem.', '/assets/bequer.jpg',
 '[{"id":"a","text":"Proveta"},{"id":"b","text":"Erlenmeyer"},{"id":"c","text":"Béquer"},{"id":"d","text":"Cálice"}]',
 'c', 'É um recipiente cilíndrico com bico, usado para misturar e aquecer substâncias.',
 'O Béquer é um recipiente cilíndrico com bico lateral, usado para dissolver, misturar e aquecer substâncias.'),

('identify', 'facil', 'Qual material de laboratório está representado?', '/assets/tubo-ensaio.jpg',
 '[{"id":"a","text":"Tubo de ensaio"},{"id":"b","text":"Pipeta"},{"id":"c","text":"Bureta"},{"id":"d","text":"Proveta"}]',
 'a', 'É um tubo de vidro fino e alongado, fechado em uma das extremidades.',
 'O tubo de ensaio é utilizado para realizar reações químicas em pequenas quantidades.'),

('identify', 'facil', 'Qual é este equipamento de laboratório?', '/assets/bico-bunsen.jpg',
 '[{"id":"a","text":"Lamparina"},{"id":"b","text":"Mufla"},{"id":"c","text":"Bico de Bunsen"},{"id":"d","text":"Estufa"}]',
 'c', 'É um queimador a gás utilizado para aquecer substâncias no laboratório.',
 'O Bico de Bunsen é um queimador a gás que produz uma chama regulável para aquecimento.'),

('function', 'medio', 'Qual é a principal função da pipeta no laboratório?', '/assets/pipeta.jpg',
 '[{"id":"a","text":"Aquecer substâncias"},{"id":"b","text":"Medir e transferir volumes precisos de líquidos"},{"id":"c","text":"Filtrar soluções"},{"id":"d","text":"Armazenar reagentes"}]',
 'b', 'Este instrumento está relacionado com a medição precisa de volumes.',
 'A pipeta é usada para medir e transferir volumes precisos de líquidos, essencial em análises quantitativas.'),

('function', 'medio', 'Para que serve a bureta?', '/assets/bureta.jpg',
 '[{"id":"a","text":"Medir massas de reagentes"},{"id":"b","text":"Destilar líquidos"},{"id":"c","text":"Adicionar volumes precisos em titulações"},{"id":"d","text":"Armazenar soluções ácidas"}]',
 'c', 'Este equipamento é fundamental em procedimentos de titulação.',
 'A bureta é usada em titulações para adicionar volumes precisos e controlados de uma solução a outra.'),

('function', 'medio', 'Qual a função do balão volumétrico?', '/assets/balao-volumetrico.jpg',
 '[{"id":"a","text":"Preparar soluções com volume e concentração exatos"},{"id":"b","text":"Aquecer líquidos sob pressão"},{"id":"c","text":"Filtrar precipitados"},{"id":"d","text":"Evaporar solventes"}]',
 'a', 'É usado quando precisamos de um volume exato de solução.',
 'O balão volumétrico é utilizado para preparar soluções com volume e concentração precisamente definidos.'),

('function', 'medio', 'Para que serve o almofariz e pistilo?', '/assets/almofariz.jpg',
 '[{"id":"a","text":"Medir volumes de líquidos"},{"id":"b","text":"Triturar e pulverizar substâncias sólidas"},{"id":"c","text":"Aquecer soluções"},{"id":"d","text":"Filtrar misturas heterogêneas"}]',
 'b', 'É feito de porcelana e serve para transformar sólidos em pó.',
 'O almofariz com pistilo é usado para triturar e pulverizar substâncias sólidas, facilitando a dissolução.'),

('system', 'dificil', 'Em qual processo experimental este sistema de vidrarias é utilizado?', '/assets/condensador.jpg',
 '[{"id":"a","text":"Filtração simples"},{"id":"b","text":"Destilação"},{"id":"c","text":"Cristalização"},{"id":"d","text":"Decantação"}]',
 'b', 'Este sistema separa misturas homogêneas de líquidos com pontos de ebulição diferentes.',
 'O sistema de destilação usa condensador, balão de destilação e termômetro para separar líquidos miscíveis.'),

('system', 'dificil', 'Qual equipamento é utilizado como suporte para aquecimento com o bico de Bunsen?', '/assets/tripe.jpg',
 '[{"id":"a","text":"Suporte universal"},{"id":"b","text":"Tripé com tela de amianto"},{"id":"c","text":"Anel de ferro"},{"id":"d","text":"Garra metálica"}]',
 'b', 'É uma estrutura de três pernas que sustenta uma tela para distribuir o calor.',
 'O tripé com tela de amianto distribui o calor uniformemente ao aquecer recipientes sobre o bico de Bunsen.'),

('system', 'dificil', 'Qual sequência de materiais é necessária para realizar uma titulação ácido-base?', NULL,
 '[{"id":"a","text":"Bureta, erlenmeyer, indicador e suporte"},{"id":"b","text":"Béquer, funil e papel filtro"},{"id":"c","text":"Balão volumétrico, condensador e termômetro"},{"id":"d","text":"Proveta, tubo de ensaio e lamparina"}]',
 'a', 'Nesse procedimento, uma solução é gotejada controladamente sobre outra até atingir o ponto de equivalência.',
 'A titulação requer bureta (para gotejar), erlenmeyer (para a solução analisada), indicador e suporte universal.'),

('function', 'dificil', 'Qual a diferença fundamental entre pipeta graduada e pipeta volumétrica?', '/assets/pipeta.jpg',
 '[{"id":"a","text":"A graduada mede volumes variáveis; a volumétrica mede apenas um volume fixo"},{"id":"b","text":"A volumétrica é maior que a graduada"},{"id":"c","text":"A graduada é feita de plástico e a volumétrica de vidro"},{"id":"d","text":"Não há diferença funcional entre elas"}]',
 'a', 'Uma delas possui marcações ao longo do tubo, enquanto a outra tem apenas um traço de aferição.',
 'A pipeta graduada permite medir diversos volumes, enquanto a volumétrica mede um único volume com alta precisão.');
