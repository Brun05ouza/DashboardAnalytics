# Configuração do Git

## 1. Instalar Git
Baixe e instale o Git em: https://git-scm.com/download/windows

## 2. Configurar Git (primeira vez)
```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu.email@exemplo.com"
```

## 3. Inicializar repositório
```bash
git init
git add .
git commit -m "Initial commit: Dashboard Analytics completo"
```

## 4. Conectar com GitHub (opcional)
```bash
git remote add origin https://github.com/seuusuario/dashboard-analytics.git
git branch -M main
git push -u origin main
```

## 5. Comandos úteis
```bash
# Ver status
git status

# Adicionar arquivos
git add .

# Fazer commit
git commit -m "Descrição das mudanças"

# Enviar para repositório remoto
git push

# Ver histórico
git log --oneline
```