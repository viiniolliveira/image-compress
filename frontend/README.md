# Compressor de Imagens WebP

Uma aplicação React moderna para upload, conversão e compressão de imagens para o formato WebP.

## 🚀 Funcionalidades

- **Upload de Múltiplas Imagens**: Arraste e solte ou selecione várias imagens
- **Conversão para WebP**: Converte automaticamente imagens para o formato WebP otimizado
- **Compressão Inteligente**: Reduz o tamanho das imagens mantendo qualidade visual
- **Preview em Tempo Real**: Visualize as imagens antes e depois da compressão
- **Estatísticas Detalhadas**: Veja o tamanho original, comprimido e economia de espaço
- **Download Individual ou em Lote**: Baixe imagens uma por vez ou todas de uma vez
- **Interface Responsiva**: Funciona perfeitamente em desktop e mobile

## 🛠️ Tecnologias Utilizadas

- **React 19** - Framework principal
- **TypeScript** - Tipagem estática
- **Vite** - Build tool e dev server
- **Tailwind CSS** - Estilização
- **browser-image-compression** - Compressão de imagens
- **Lucide React** - Ícones
- **js-file-download** - Download de arquivos

## 📦 Instalação

1. Clone o repositório:
```bash
git clone <url-do-repositorio>
cd lp-testes
```

2. Instale as dependências:
```bash
npm install
```

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

4. Acesse http://localhost:5173 no seu navegador

## 🐳 Executando com Docker

### Opção Rápida - Script de Deploy

```bash
# Build e execução automatizada
./deploy.sh
```

### Opção Manual

```bash
# Build da imagem
docker build -t webp-compressor .

# Executar o container
docker run -d -p 8080:80 --name webp-compressor webp-compressor

# Acessar aplicação
open http://localhost:8080
```

### Docker Compose

```bash
# Desenvolvimento
docker-compose --profile dev up

# Produção
docker-compose up
```

Para mais detalhes sobre Docker, consulte [DOCKER.md](./DOCKER.md)

## 🎯 Como Usar

1. **Upload de Imagens**:
   - Arraste e solte imagens na área de upload, ou
   - Clique em "Selecionar Imagens" para escolher arquivos

2. **Processamento Automático**:
   - As imagens são automaticamente convertidas para WebP
   - Compressão é aplicada para reduzir o tamanho
   - Progresso é mostrado em tempo real

3. **Download**:
   - Clique no ícone de download ao lado de cada imagem, ou
   - Use "Baixar Todas" para download em lote

4. **Gerenciamento**:
   - Remova imagens individuais com o ícone X
   - Use "Limpar Tudo" para resetar a lista

## 📊 Configurações de Compressão

A aplicação usa as seguintes configurações padrão:
- **Tamanho máximo**: 1MB por imagem
- **Resolução máxima**: 1920px (largura ou altura)
- **Qualidade WebP**: 80%
- **Formato de saída**: WebP

## 🔧 Scripts Disponíveis

- `npm run dev` - Inicia servidor de desenvolvimento
- `npm run build` - Build para produção
- `npm run preview` - Preview da build de produção
- `npm run lint` - Executa linting do código

## 📁 Estrutura do Projeto

```
src/
├── components/
│   └── ImageUploader.tsx    # Componente principal
├── App.tsx                  # Componente raiz
├── main.tsx                # Entry point
├── index.css               # Estilos globais + Tailwind
└── App.css                 # Estilos específicos do App
```

## 🌟 Recursos Avançados

- **Processamento em Background**: Usa Web Workers para compressão sem travar a UI
- **Gerenciamento de Memória**: URLs de preview são automaticamente liberadas
- **Tratamento de Erros**: Feedback visual para imagens que falharam no processamento
- **Drag & Drop**: Interface intuitiva para upload de arquivos
- **Responsivo**: Adapta-se a diferentes tamanhos de tela

## 📱 Suporte a Formatos

**Formatos de Entrada Suportados**:
- JPEG/JPG
- PNG
- GIF
- BMP
- TIFF
- Outros formatos de imagem suportados pelo browser

**Formato de Saída**:
- WebP (otimizado para web)

## ⚡ Performance

- Compressão média de 60-80% do tamanho original
- Processamento rápido usando Web Workers
- Interface não-bloqueante durante o processamento
- Otimizado para imagens de alta resolução

## 🤝 Contribuição

Contribuições são bem-vindas! Sinta-se à vontade para:
- Reportar bugs
- Sugerir novas funcionalidades
- Enviar pull requests
- Melhorar a documentação

## 📄 Licença

Este projeto está licenciado sob a licença MIT.
