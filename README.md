# 🎯 Rifa Solidária

Sistema completo para gerenciamento de rifas beneficentes com interface moderna e intuitiva.

## ✨ Funcionalidades

- 🎲 **Seleção de Números**: Interface intuitiva para escolha de números da rifa
- 💳 **Pagamento PIX**: Integração com PIX para pagamentos instantâneos
- 📱 **WhatsApp**: Envio automático de comprovantes via WhatsApp
- 👨‍💼 **Painel Administrativo**: Gerenciamento completo de rifas e vendas
- 📊 **Dashboard**: Estatísticas em tempo real de vendas e números
- 🔒 **Segurança**: Sistema seguro com autenticação administrativa
- 📱 **Responsivo**: Interface adaptada para todos os dispositivos

## 🚀 Tecnologias

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Tailwind CSS + Shadcn/ui + Radix UI
- **Backend**: Supabase (Database + Auth + Storage)
- **Pagamentos**: PIX
- **Deploy**: Nginx + PM2 + Ubuntu Server

## 📦 Instalação Local

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Conta no Supabase

### 1. Clone o repositório
```bash
git clone https://github.com/vexpro-dev/rifa_solidaria.git
cd rifa_solidaria
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase
VITE_ADMIN_PASSWORD=sua_senha_admin
```

### 4. Configure o banco de dados
Execute o script SQL em `supabase-schema.sql` no seu projeto Supabase.

### 5. Execute o projeto
```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:8080`

## 🌐 Deploy em Produção

Para deploy em servidor Ubuntu, consulte o arquivo [DEPLOY.md](./DEPLOY.md) com instruções completas.

## 📁 Estrutura do Projeto

```
src/
├── components/          # Componentes reutilizáveis
├── pages/              # Páginas da aplicação
├── lib/                # Utilitários e configurações
├── hooks/              # Custom hooks
└── types/              # Definições de tipos TypeScript
```

## 🎮 Como Usar

### Para Compradores
1. Acesse a página inicial
2. Selecione os números desejados
3. Preencha seus dados
4. Realize o pagamento via PIX
5. Receba a confirmação no WhatsApp

### Para Administradores
1. Acesse `/admin` com a senha configurada
2. Gerencie rifas, números e vendas
3. Aprove ou rejeite compras pendentes
4. Visualize estatísticas em tempo real
5. Configure dados da rifa

## 🔧 Configuração do Supabase

### Tabelas necessárias:
- `raffle_config`: Configurações da rifa
- `raffle_numbers`: Números e seus status
- `pending_purchases`: Compras pendentes de aprovação
- `draw_results`: Resultados dos sorteios

### Políticas de segurança:
- Leitura pública para `raffle_config` e `raffle_numbers`
- Escrita restrita para administradores

## 📱 Funcionalidades Administrativas

- ✅ Aprovação/Rejeição de compras
- 📊 Dashboard com estatísticas
- 🎯 Gerenciamento de números
- 💰 Controle de vendas e receita
- 🎲 Realização de sorteios
- ⚙️ Configurações da rifa

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👥 Equipe

Desenvolvido por **VexPro Dev**

## 📞 Suporte

Para suporte técnico ou dúvidas, entre em contato através dos canais oficiais.

---

⭐ Se este projeto foi útil para você, considere dar uma estrela no repositório!
