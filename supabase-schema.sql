-- =====================================================
-- RIFA SOLIDÁRIA - SCHEMA COMPLETO DO SUPABASE
-- Execute este script completo no SQL Editor do Supabase
-- =====================================================

-- 1. REMOVER TABELAS EXISTENTES (se houver)
DROP TABLE IF EXISTS draw_results CASCADE;
DROP TABLE IF EXISTS pending_purchases CASCADE;
DROP TABLE IF EXISTS raffle_numbers CASCADE;
DROP TABLE IF EXISTS raffle_config CASCADE;

-- 2. CRIAR TABELAS

-- Tabela de configuração da rifa
CREATE TABLE raffle_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pix_key TEXT NOT NULL,
  pix_name TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  prize_first DECIMAL(10,2) NOT NULL,
  prize_second DECIMAL(10,2) NOT NULL,
  prize_third DECIMAL(10,2) NOT NULL,
  ticket_price DECIMAL(10,2) NOT NULL,
  total_numbers INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de números da rifa
CREATE TABLE raffle_numbers (
  number INTEGER PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('available', 'reserved', 'sold')),
  buyer_name TEXT,
  buyer_phone TEXT,
  sold_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de compras pendentes
CREATE TABLE pending_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numbers INTEGER[] NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de resultados do sorteio
CREATE TABLE draw_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_place INTEGER NOT NULL,
  second_place INTEGER NOT NULL,
  third_place INTEGER NOT NULL,
  drawn_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. CRIAR ÍNDICES PARA PERFORMANCE
CREATE INDEX idx_raffle_numbers_status ON raffle_numbers(status);
CREATE INDEX idx_raffle_numbers_buyer ON raffle_numbers(buyer_name, buyer_phone);
CREATE INDEX idx_pending_purchases_created_at ON pending_purchases(created_at);
CREATE INDEX idx_draw_results_drawn_at ON draw_results(drawn_at);

-- 4. CRIAR FUNÇÃO PARA ATUALIZAR UPDATED_AT
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 5. CRIAR TRIGGERS PARA UPDATED_AT
CREATE TRIGGER update_raffle_config_updated_at 
  BEFORE UPDATE ON raffle_config 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_raffle_numbers_updated_at 
  BEFORE UPDATE ON raffle_numbers 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 6. HABILITAR ROW LEVEL SECURITY (RLS)
ALTER TABLE raffle_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE raffle_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE pending_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE draw_results ENABLE ROW LEVEL SECURITY;

-- 7. CRIAR POLÍTICAS DE ACESSO PÚBLICO

-- Políticas para raffle_config
CREATE POLICY "Allow public read access on raffle_config" 
  ON raffle_config FOR SELECT 
  USING (true);

CREATE POLICY "Allow public insert access on raffle_config" 
  ON raffle_config FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public update access on raffle_config" 
  ON raffle_config FOR UPDATE 
  USING (true);

-- Políticas para raffle_numbers
CREATE POLICY "Allow public read access on raffle_numbers" 
  ON raffle_numbers FOR SELECT 
  USING (true);

CREATE POLICY "Allow public insert access on raffle_numbers" 
  ON raffle_numbers FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public update access on raffle_numbers" 
  ON raffle_numbers FOR UPDATE 
  USING (true);

-- Políticas para pending_purchases
CREATE POLICY "Allow public read access on pending_purchases" 
  ON pending_purchases FOR SELECT 
  USING (true);

CREATE POLICY "Allow public insert access on pending_purchases" 
  ON pending_purchases FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public update access on pending_purchases" 
  ON pending_purchases FOR UPDATE 
  USING (true);

CREATE POLICY "Allow public delete access on pending_purchases" 
  ON pending_purchases FOR DELETE 
  USING (true);

-- Políticas para draw_results
CREATE POLICY "Allow public read access on draw_results" 
  ON draw_results FOR SELECT 
  USING (true);

CREATE POLICY "Allow public insert access on draw_results" 
  ON draw_results FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow public update access on draw_results" 
  ON draw_results FOR UPDATE 
  USING (true);

-- 8. INSERIR DADOS INICIAIS (OPCIONAL)
-- Inserir configuração padrão da rifa
INSERT INTO raffle_config (
  pix_key, 
  pix_name, 
  whatsapp_number, 
  prize_first, 
  prize_second, 
  prize_third, 
  ticket_price, 
  total_numbers
) VALUES (
  '(42) 99841-8858', 
  'Leonardo Bolner Pereira', 
  '5542998418858', 
  1000.00, 
  500.00, 
  250.00, 
  10.00, 
  300
) ON CONFLICT (id) DO NOTHING;

-- Inserir números disponíveis (1 a 300)
INSERT INTO raffle_numbers (number, status)
SELECT generate_series(1, 300), 'available'
ON CONFLICT (number) DO NOTHING;

-- 9. VERIFICAR SE TUDO FOI CRIADO CORRETAMENTE
SELECT 
  'raffle_config' as tabela,
  COUNT(*) as registros
FROM raffle_config
UNION ALL
SELECT 
  'raffle_numbers' as tabela,
  COUNT(*) as registros
FROM raffle_numbers
UNION ALL
SELECT 
  'pending_purchases' as tabela,
  COUNT(*) as registros
FROM pending_purchases
UNION ALL
SELECT 
  'draw_results' as tabela,
  COUNT(*) as registros
FROM draw_results;

-- =====================================================
-- SCRIPT CONCLUÍDO!
-- Todas as tabelas, índices, triggers e permissões foram criadas.
-- A aplicação está pronta para funcionar!
-- =====================================================