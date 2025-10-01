// Script para aplicar o schema do Supabase
const SUPABASE_URL = "https://qpfxmlgappfgwozjxyzy.supabase.co";
const SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwZnhtbGdhcHBmZ3dvemp4eXp5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTMzNzI5NSwiZXhwIjoyMDc0OTEzMjk1fQ.74xSsbGpT6P8O_eG8UI7sR7zmNLYfil-5Ngvkf4V9QA";

async function executeSQL(sql) {
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
            method: 'POST',
            headers: {
                'apikey': SERVICE_ROLE_KEY,
                'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ sql })
        });
        
        const result = await response.text();
        return { success: response.ok, result };
    } catch (error) {
        return { success: false, result: error.message };
    }
}

async function createTables() {
    console.log("🚀 Iniciando criação das tabelas no Supabase...");
    
    const commands = [
        // Remover tabelas existentes
        "DROP TABLE IF EXISTS draw_results CASCADE;",
        "DROP TABLE IF EXISTS pending_purchases CASCADE;", 
        "DROP TABLE IF EXISTS raffle_numbers CASCADE;",
        "DROP TABLE IF EXISTS raffle_config CASCADE;",
        
        // Criar raffle_config
        `CREATE TABLE raffle_config (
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
        );`,
        
        // Criar raffle_numbers
        `CREATE TABLE raffle_numbers (
          number INTEGER PRIMARY KEY,
          status TEXT NOT NULL CHECK (status IN ('available', 'reserved', 'sold')),
          buyer_name TEXT,
          buyer_phone TEXT,
          sold_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );`,
        
        // Criar pending_purchases
        `CREATE TABLE pending_purchases (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          numbers INTEGER[] NOT NULL,
          buyer_name TEXT NOT NULL,
          buyer_phone TEXT NOT NULL,
          total_amount DECIMAL(10,2) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );`,
        
        // Criar draw_results
        `CREATE TABLE draw_results (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          first_place INTEGER NOT NULL,
          second_place INTEGER NOT NULL,
          third_place INTEGER NOT NULL,
          drawn_at TIMESTAMP WITH TIME ZONE NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );`,
        
        // Criar índices
        "CREATE INDEX IF NOT EXISTS idx_raffle_numbers_status ON raffle_numbers(status);",
        "CREATE INDEX IF NOT EXISTS idx_pending_purchases_created_at ON pending_purchases(created_at);",
        
        // Função para atualizar updated_at
        `CREATE OR REPLACE FUNCTION update_updated_at_column()
        RETURNS TRIGGER AS $$
        BEGIN
            NEW.updated_at = NOW();
            RETURN NEW;
        END;
        $$ language 'plpgsql';`,
        
        // Triggers
        "CREATE TRIGGER update_raffle_config_updated_at BEFORE UPDATE ON raffle_config FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();",
        "CREATE TRIGGER update_raffle_numbers_updated_at BEFORE UPDATE ON raffle_numbers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();"
    ];
    
    let successCount = 0;
    
    for (let i = 0; i < commands.length; i++) {
        const command = commands[i];
        console.log(`⏳ Executando comando ${i + 1}/${commands.length}...`);
        
        const { success, result } = await executeSQL(command);
        
        if (success) {
            console.log(`✅ Comando ${i + 1} executado com sucesso`);
            successCount++;
        } else {
            console.log(`❌ Erro no comando ${i + 1}:`, result);
        }
        
        // Pequena pausa entre comandos
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log(`\n🎉 Processo concluído! ${successCount}/${commands.length} comandos executados com sucesso.`);
    
    if (successCount === commands.length) {
        console.log("✅ Schema aplicado com sucesso! Todas as tabelas foram criadas.");
    } else {
        console.log("⚠️ Alguns comandos falharam. Verifique os erros acima.");
    }
}

// Executar o script
createTables().catch(console.error);