# 🚀 Guia de Deploy - Rifa Solidária

## 📋 Pré-requisitos do Servidor Ubuntu

### 1. Atualizar o Sistema
```bash
sudo apt update && sudo apt upgrade -y
```

### 2. Instalar Node.js (versão 18 ou superior)
```bash
# Instalar Node.js via NodeSource
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verificar instalação
node --version
npm --version
```

### 3. Instalar PM2 (Gerenciador de Processos)
```bash
sudo npm install -g pm2
```

### 4. Instalar Nginx (Servidor Web)
```bash
sudo apt install nginx -y
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 5. Configurar Firewall
```bash
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

## 🔧 Instalação da Aplicação

### 1. Clonar o Repositório
```bash
cd /var/www
sudo git clone https://github.com/vexpro-dev/rifa_solidaria.git
sudo chown -R $USER:$USER /var/www/rifa_solidaria
cd rifa_solidaria
```

### 2. Instalar Dependências
```bash
npm install --production
```

### 3. Configurar Variáveis de Ambiente
```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar com suas configurações
nano .env
```

**Configure as seguintes variáveis:**
```env
# Supabase Configuration
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase

# Admin Configuration
VITE_ADMIN_PASSWORD=sua_senha_admin_segura

# Production Configuration
NODE_ENV=production
PORT=3000
```

### 4. Build da Aplicação
```bash
npm run build
```

### 5. Configurar PM2
```bash
# Criar arquivo de configuração do PM2
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'rifa-solidaria',
    script: 'npm',
    args: 'run start',
    cwd: '/var/www/rifa_solidaria',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
EOF

# Iniciar aplicação com PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 🌐 Configuração do Nginx

### 1. Criar Configuração do Site
```bash
sudo nano /etc/nginx/sites-available/rifa-solidaria
```

**Adicione a seguinte configuração:**
```nginx
server {
    listen 80;
    server_name seu_dominio.com www.seu_dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 2. Ativar o Site
```bash
sudo ln -s /etc/nginx/sites-available/rifa-solidaria /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 🔒 SSL com Let's Encrypt (Opcional)

### 1. Instalar Certbot
```bash
sudo apt install certbot python3-certbot-nginx -y
```

### 2. Obter Certificado SSL
```bash
sudo certbot --nginx -d seu_dominio.com -d www.seu_dominio.com
```

## 📊 Monitoramento e Manutenção

### Comandos Úteis do PM2
```bash
# Ver status das aplicações
pm2 status

# Ver logs
pm2 logs rifa-solidaria

# Reiniciar aplicação
pm2 restart rifa-solidaria

# Parar aplicação
pm2 stop rifa-solidaria

# Monitoramento em tempo real
pm2 monit
```

### Backup Automático (Opcional)
```bash
# Criar script de backup
sudo nano /usr/local/bin/backup-rifa.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/rifa-solidaria"
APP_DIR="/var/www/rifa_solidaria"

mkdir -p $BACKUP_DIR
tar -czf $BACKUP_DIR/rifa-backup-$DATE.tar.gz -C $APP_DIR .

# Manter apenas os últimos 7 backups
find $BACKUP_DIR -name "rifa-backup-*.tar.gz" -mtime +7 -delete
```

```bash
# Tornar executável
sudo chmod +x /usr/local/bin/backup-rifa.sh

# Adicionar ao crontab (backup diário às 2h)
echo "0 2 * * * /usr/local/bin/backup-rifa.sh" | sudo crontab -
```

## 🔄 Atualizações

### Para atualizar a aplicação:
```bash
cd /var/www/rifa_solidaria
git pull origin main
npm install --production
npm run build
pm2 restart rifa-solidaria
```

## 🆘 Solução de Problemas

### Verificar Logs
```bash
# Logs do PM2
pm2 logs rifa-solidaria

# Logs do Nginx
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# Status dos serviços
sudo systemctl status nginx
pm2 status
```

### Reiniciar Serviços
```bash
# Reiniciar Nginx
sudo systemctl restart nginx

# Reiniciar aplicação
pm2 restart rifa-solidaria

# Reiniciar PM2 completamente
pm2 kill
pm2 start ecosystem.config.js
```

## 📞 Suporte

Para suporte técnico, entre em contato com a equipe VexPro Dev.

---

**⚠️ Importante:** Sempre faça backup antes de realizar atualizações em produção!