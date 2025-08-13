# Etapa 1: Build do frontend (Vite)
FROM node:20-alpine AS frontend-build

WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm install

COPY frontend .
RUN npm run build

# Etapa 2: Backend + copiar frontend build
FROM python:3.12-slim-bullseye

ENV PYTHONUNBUFFERED=1
ENV PATH="/root/.local/bin:$PATH"
ENV PYTHONPATH="/"

# Instalar dependências do sistema e poetry
RUN apt-get update && apt-get install -y curl \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/* \
    && curl -sSL https://install.python-poetry.org | python3 - \
    && poetry config virtualenvs.create false

# Copiar arquivos de dependências
COPY backend/pyproject.toml backend/poetry.lock /

# Instalar dependências do projeto
RUN poetry install --no-root

# Copiar código da aplicação (inclui static já com o build do frontend)
COPY backend/ /app/
COPY --from=frontend-build /frontend/dist/ /app/static/

WORKDIR /app

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]