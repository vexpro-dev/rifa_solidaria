import requests
import json

# Configurações do Supabase
SUPABASE_URL = "https://qpfxmlgappfgwozjxyzy.supabase.co"
SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwZnhtbGdhcHBmZ3dvemp4eXp5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTMzNzI5NSwiZXhwIjoyMDc0OTEzMjk1fQ.74xSsbGpT6P8O_eG8UI7sR7zmNLYfil-5Ngvkf4V9QA"

def execute_sql(sql_command):
    """Executa um comando SQL no Supabase"""
    url = f"{SUPABASE_URL}/rest/v1/rpc/exec_sql"
    headers = {
        "apikey": SERVICE_ROLE_KEY,
        "Authorization": f"Bearer {SERVICE_ROLE_KEY}",
        "Content-Type": "application/json"
    }
    
    data = {"sql": sql_command}
    
    try:
        response = requests.post(url, headers=headers, json=data)
        return response.status_code == 200, response.text
    except Exception as e:
        return False, str(e)

def create_tables():
    """Cria as tabelas necessárias"""
    print("🚀 Iniciando criação das tabelas...")
    
    # Comandos SQL para criar as tabelas
    sql_commands = [
        # Remover tabelas existentes se houver
        "DROP TABLE IF EXISTS draw_results CASCADE;",
        "DROP TABLE IF EXISTS pending_purchases CASCADE;", 
        "DROP TABLE IF EXISTS raffle_numbers CASCADE;",
        "DROP TABLE IF EXISTS raffle_config CASCADE;",
        
        # Criar tabela raffle_config
        """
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
        """,
        
        # Criar tabela raffle_numbers
        """
        CREATE TABLE raffle_numbers (
          number INTEGER PRIMARY KEY,
          status TEXT NOT NULL CHECK (status IN ('available', 'reserved', 'sold')),
          buyer_name TEXT,
          buyer_phone TEXT,
          sold_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        """,
        
        # Criar tabela pending_purchases
        """
        CREATE TABLE pending_purchases (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          numbers INTEGER[] NOT NULL,
          buyer_name TEXT NOT NULL,
          buyer_phone TEXT NOT NULL,
          total_amount DECIMAL(10,2) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        """,
        
        # Criar tabela draw_results
        """
        CREATE TABLE draw_results (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          first_place INTEGER NOT NULL,
          second_place INTEGER NOT NULL,
          third_place INTEGER NOT NULL,
          drawn_at TIMESTAMP WITH TIME ZONE NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        """,
        
        # Criar índices
        "CREATE INDEX IF NOT EXISTS idx_raffle_numbers_status ON raffle_numbers(status);",
        "CREATE INDEX IF NOT EXISTS idx_pending_purchases_created_at ON pending_purchases(created_at);",
        
        # Criar função para atualizar updated_at
        """
        CREATE OR REPLACE FUNCTION update_updated_at_column()
        RETURNS TRIGGER AS $$
        BEGIN
            NEW.updated_at = NOW();
            RETURN NEW;
        END;
        $$ language 'plpgsql';
        """,
        
        # Criar triggers
        "CREATE TRIGGER update_raffle_config_updated_at BEFORE UPDATE ON raffle_config FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();",
        "CREATE TRIGGER update_raffle_numbers_updated_at BEFORE UPDATE ON raffle_numbers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();"
    ]
    
    success_count = 0
    for i, command in enumerate(sql_commands, 1):
        if command.strip():
            print(f"⏳ Executando comando {i}/{len(sql_commands)}...")
            success, result = execute_sql(command)
            
            if success:
                print(f"✅ Comando {i} executado com sucesso")
                success_count += 1
            else:
                print(f"❌ Erro no comando {i}: {result}")
    
    print(f"\n🎉 Processo concluído! {success_count}/{len(sql_commands)} comandos executados com sucesso.")
    return success_count == len(sql_commands)

if __name__ == "__main__":
    create_tables()