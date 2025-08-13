#!/bin/bash

# Script para build e deploy da aplicação de compressão de imagens WebP

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para print colorido
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verifica se Docker está instalado
if ! command -v docker &> /dev/null; then
    print_error "Docker não encontrado. Por favor, instale o Docker primeiro."
    exit 1
fi

# Verifica se Docker Compose está instalado
if ! command -v docker-compose &> /dev/null; then
    print_warning "Docker Compose não encontrado. Usando docker compose..."
    DOCKER_COMPOSE="docker compose"
else
    DOCKER_COMPOSE="docker-compose"
fi

# Nome da imagem
IMAGE_NAME="webp-compressor"
TAG=${1:-latest}

print_status "Iniciando build da aplicação WebP Compressor..."

# Build da imagem Docker
print_status "Buildando imagem Docker: $IMAGE_NAME:$TAG"
docker build -t $IMAGE_NAME:$TAG .

if [ $? -eq 0 ]; then
    print_status "Build concluído com sucesso!"
else
    print_error "Falha no build da imagem Docker"
    exit 1
fi

# Pergunta se deseja executar o container
read -p "Deseja executar o container agora? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_status "Iniciando container..."
    
    # Para container existente se estiver rodando
    docker stop $IMAGE_NAME 2>/dev/null || true
    docker rm $IMAGE_NAME 2>/dev/null || true
    
    # Executa o novo container
    docker run -d \
        --name $IMAGE_NAME \
        -p 8080:80 \
        --restart unless-stopped \
        $IMAGE_NAME:$TAG
    
    if [ $? -eq 0 ]; then
        print_status "Container iniciado com sucesso!"
        print_status "Aplicação disponível em: http://localhost:8080"
        print_status "Para parar o container: docker stop $IMAGE_NAME"
        print_status "Para ver logs: docker logs $IMAGE_NAME"
    else
        print_error "Falha ao iniciar o container"
        exit 1
    fi
fi

print_status "Script concluído!"
