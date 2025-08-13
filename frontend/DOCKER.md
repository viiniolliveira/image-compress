# Instruções Docker - WebP Compressor

## 🐳 Executando com Docker

### Opção 1: Build e Run Manual

```bash
# Build da imagem
docker build -t webp-compressor .

# Executar o container
docker run -d -p 8080:80 --name webp-compressor webp-compressor

# Acessar a aplicação
open http://localhost:8080
```

### Opção 2: Usando o Script de Deploy (Recomendado)

```bash
# Executar o script de deploy
./deploy.sh

# Ou com tag específica
./deploy.sh v1.0.0
```

### Opção 3: Docker Compose

```bash
# Para desenvolvimento
docker-compose --profile dev up

# Para produção (porta 80)
docker-compose --profile prod up

# Para produção (porta 8080) - padrão
docker-compose up
```

## 📋 Comandos Úteis

### Gerenciamento do Container

```bash
# Ver containers rodando
docker ps

# Parar o container
docker stop webp-compressor

# Iniciar o container
docker start webp-compressor

# Remover o container
docker rm webp-compressor

# Ver logs
docker logs webp-compressor

# Acessar o container
docker exec -it webp-compressor sh
```

### Gerenciamento da Imagem

```bash
# Listar imagens
docker images

# Remover a imagem
docker rmi webp-compressor

# Build sem cache
docker build --no-cache -t webp-compressor .

# Limpar imagens não utilizadas
docker image prune
```

## 🔧 Configurações

### Variáveis de Ambiente

- `NODE_ENV`: Define o ambiente (development/production)

### Portas

- **Desenvolvimento**: 3000
- **Produção**: 80 (padrão do nginx)
- **Docker Compose**: 8080 (mapeado externamente)

### Volumes

Para desenvolvimento com hot-reload:
```bash
docker run -d \
  -p 3000:3000 \
  -v $(pwd):/app \
  -v /app/node_modules \
  webp-compressor:builder \
  npm run dev
```

## 🚀 Deploy em Servidor

### Deploy Simples

```bash
# No servidor, clone o repositório
git clone <repo-url>
cd webp-compressor

# Execute o script de deploy
./deploy.sh

# A aplicação estará disponível na porta 8080
```

### Deploy com Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Deploy com SSL

```bash
# Usando Certbot para SSL
certbot --nginx -d seu-dominio.com
```

## 📊 Monitoramento

### Health Check

```bash
# Verificar se a aplicação está respondendo
curl -f http://localhost:8080 || echo "Aplicação não está respondendo"
```

### Logs

```bash
# Ver logs em tempo real
docker logs -f webp-compressor

# Ver últimas 100 linhas
docker logs --tail 100 webp-compressor
```

## 🔍 Troubleshooting

### Problemas Comuns

1. **Porta já em uso**:
   ```bash
   # Verificar qual processo está usando a porta
   lsof -i :8080
   
   # Usar porta diferente
   docker run -d -p 8081:80 --name webp-compressor webp-compressor
   ```

2. **Container não inicia**:
   ```bash
   # Ver logs de erro
   docker logs webp-compressor
   
   # Executar interativamente para debug
   docker run -it --rm webp-compressor sh
   ```

3. **Build falha**:
   ```bash
   # Build com logs verbose
   docker build --progress=plain -t webp-compressor .
   
   # Limpar cache e tentar novamente
   docker builder prune
   docker build --no-cache -t webp-compressor .
   ```

## 📈 Otimizações

### Multi-stage Build

O Dockerfile usa multi-stage build para:
- Reduzir tamanho da imagem final (apenas ~20MB com nginx:alpine)
- Separar dependências de build das de runtime
- Melhorar segurança (sem ferramentas de desenvolvimento em produção)

### Nginx Optimizations

- Compressão gzip habilitada
- Cache de assets estáticos
- Headers de segurança
- Configuração SPA (Single Page Application)

### Performance

- Imagem baseada em Alpine Linux (menor tamanho)
- Nginx otimizado para servir arquivos estáticos
- Build otimizado do Vite para produção
