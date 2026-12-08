# RIDER — Ficha de Aventura

Ficha de RPG estática com estética de vila medieval e pixel art. O projeto
roda direto no navegador, sem build, npm ou servidor.

## Funcionalidades

- Ficha de personagem com nome, classe, raça, nível, HP e XP.
- Avatar pixel art **16 × 24** com editor completo: lápis, borracha, balde,
  conta-gotas, arraste, desfazer/refazer, paleta curada e cor personalizada.
- Atributos com base fixa **10** e bônus automáticos de raça e classe.
- Inventário com slots, raridades coloridas, tooltips, exportação e importação.
- Mapa da vila com locais bloqueados/desbloqueados.
- Diário com missões, progresso e anotações da sessão.
- Salvamento automático em `localStorage` e backup em JSON.

## Como usar

Abra o arquivo `index.html` no navegador. Não é necessário instalar nada.

Para servir localmente:

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Atributos e bônus

O valor final de cada atributo é calculado assim:

```text
total = 10 + bônus de raça + bônus de classe + ajuste livre
modificador = floor((total - 10) / 2)
```

- Raças e classes concedem **+2 no atributo principal, +1 no secundário e
  −1 de desvantagem**.
- O humano é a exceção: **+1 em todos os atributos**, sem penalidade.
- Os botões `−`/`+` alteram apenas o ajuste livre (itens, poções e efeitos
  temporários), mantendo o total entre 1 e 30.
- Os bônus são derivados das tabelas em `js/state.js`; trocar de raça ou
  classe recalcula tudo automaticamente.

## Estrutura

```text
index.html          Estrutura das abas e modais
css/style.css       Identidade visual e layouts responsivos
js/state.js         Estado, persistência, tabelas de bônus e migração
js/ui.js            Renderização das abas e sprites
js/avatar.js        Editor de avatar pixel art
js/app.js           Navegação, eventos e auto-save
assets/favicon.svg  Ícone do site
PLANO.md            Documentação de design e decisões
```

## Formato de save

A chave usada é `rider.save.v1` e o formato atual é a **versão 3**. Fichas
antigas são migradas automaticamente: o valor antigo vira o ajuste livre,
preservando o total, e os bônus de raça/classe passam a valer por cima.

## Licença

Projeto pessoal de Bruno Derbli. Sinta-se à vontade para estudar e adaptar.
