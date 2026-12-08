# 🎲 RIDER — Sistema de RPG para jogar com amigos

Site estático (HTML + CSS + JS puro) com estética Stardew Valley, sidebar de abas
na lateral e fichas salvas localmente.

---

## 🎨 Identidade visual

Paleta "Pergaminho & Floresta" — inspirada no UI de Baldur's Gate 3
(verde profundo + dourado + carmim), no pergaminho/tinta de D&D Beyond
e no aconchego pixelado de Stardew Valley.

| Papel         | Cor       | Uso                                                     |
|---------------|-----------|---------------------------------------------------------|
| `--forest`    | `#1F4D3A` | Verde estrutural: sidebar, títulos sobre pergaminho     |
| `--forest-deep`| `#0C2619`| Sombras, barra de progresso, molduras escuras           |
| `--forest-mid`| `#33705A` | Chips, modificadores, ícones de status                  |
| `--moss`      | `#6E9C5A` | Detalhes vegetais, mapa e estados "aberto"              |
| `--wood`      | `#6E4A2A` | Apenas bordas de painéis e molduras de pergaminho       |
| `--brass`     | `#D9A441` | Destaque: aba ativa, botões primários, recompensas      |
| `--brass-light`| `#F1C86A`| Topo dos gradientes de latão                            |
| `--brass-dark`| `#A97822` | Base dos gradientes de latão                            |
| `--copper`    | `#AE5C2A` | Foco, anéis de hover e pequenos detalhes                |
| `--parchment` | `#F2E4C4` | Fundo dos painéis e cartões                             |
| `--parchment-dark`| `#E0C99A`| Bordas suaves e slots vazios                        |
| `--cream`     | `#FFFAEF` | Slots, campos editáveis e textos claros                 |
| `--ink`       | `#221910` | Texto principal                                         |
| `--ink-soft`  | `#574631` | Texto secundário                                        |
| `--danger`    | `#A63A30` | HP baixo, remover item e avisos                         |
| `--hp`        | `#C0473C` | Barra de vida                                           |
| `--xp`        | `#C6922F` | Barra de experiência (dourado)                          |

Detalhes:
- Fundo do site em **verde-floresta** com textura pixel; o marrom ficou restrito a molduras.
- Bordas "pixel" em camadas (borda escura → bevel claro → moldura de madeira).
- Fontes Google: `Press Start 2P` (títulos/labels) + `VT323` (corpo), fallback `monospace`.
- `image-rendering: pixelated` preparado para sprites futuros.
- Ícones das abas em SVG pixel-art inline (sem emoji).

### Raridade dos itens

Do mais fraco para o mais forte (borda e selo do slot, legenda no inventário):

| Raridade | Cor       | Papel                                                    |
|----------|-----------|----------------------------------------------------------|
| Sucata   | `#8A8A8A` | lixo/sucata — serve para vender e fazer dinheiro         |
| Comum    | `#EDE9DD` | itens básicos, sem bônus especiais                       |
| Incomum  | `#3F7A2C` | primeiros upgrades com atributos simples                 |
| Raro     | `#2F72B5` | equipamentos bem mais fortes ou com bônus melhores       |
| Épico    | `#7A4BA8` | itens de alto nível e forte impacto na build             |
| Lendário | `#D98A24` | os mais raros e poderosos, exclusivos ou de grandes feitos |

---

## 📁 Estrutura de arquivos

```
rider/
├── PLANO.md            ← este arquivo
├── index.html          → sidebar + as 3 abas
├── css/
│   └── style.css       → variáveis, layout, componentes pixel
├── js/
│   ├── state.js        → estado padrão da ficha + localStorage
│   ├── ui.js           → renderização de cada aba
│   ├── avatar.js       → editor de avatar pixel art
│   └── app.js          → navegação, eventos, auto-save, import/export
└── assets/             → (vazio por agora: sprites, sons)
```

Sem build e sem npm: basta abrir o `index.html`. Deploy em qualquer host estático.

---

## 🖥️ Layout

```
┌──────────────┬──────────────────────────────────────────┐
│  🌲 RIDER    │                                          │
│  ┌────────┐  │   ┌──────────────────────────────────┐   │
│  │ 🧝 Pers.│◄ │   │  Nome · Classe · Nível           │   │
│  ├────────┤  │   │  ▓▓▓▓▓▓▓▓░░░  HP 24/30           │   │
│  │ 🎒 Inv. │  │   │  ▓▓▓▓░░░░░░░░  XP               │   │
│  ├────────┤  │   │                                  │   │
│  │ 🗺️ Mapa │  │   │  FOR  DES  CON  INT  SAB  CAR    │   │
│  └────────┘  │   └──────────────────────────────────┘   │
│              │                                          │
│  [💾 Salvar] │                                          │
└──────────────┴──────────────────────────────────────────┘
```

- Sidebar fixa à esquerda (verde floresta, borda madeira).
- Abas como botões de madeira; a ativa fica em cobre com efeito afundado.
- Mobile: sidebar vira rail de ícones no topo.

---

## 📑 As 3 abas

### 1. Personagem
- Retrato em moldura pixel gerado a partir do avatar salvo.
- Botão "Editar" e clique no retrato abrem o editor de avatar.
- Nome / classe / raça / nível editáveis.
- Barra de HP com botões − / +.
- Barra de XP e botão "+XP".
- Atributos FOR, DES, CON, INT, SAB e CAR com **base fixa 10**.
- Cada raça e classe concede **+2 no atributo principal, +1 no secundário
  e −1 de desvantagem** (Humano é a exceção: +1 em todos, sem penalidade).
- Total = `10 + raça + classe + ajuste livre`; o modificador usa o total.
- Os botões −/+ alteram só o **ajuste livre** (itens, poções, efeitos
  temporários) e mantêm o total entre 1 e 30.
- Cada card mostra a composição, por exemplo:
  `10 base · +2 raça · +1 classe · +1 livre`.

### Editor de avatar
- Grade fixa de **16 × 24** células (corpo inteiro), pintada livremente.
- Modelo base com contorno, cabelo, rosto, túnica, cinto, calça e botas.
- Guia translúcido do modelo pode ser ligado/desligado.
- Ferramentas: lápis, borracha, balde de tinta e conta-gotas.
- Desfazer/refazer (até 60 passos), limpar tudo e restaurar modelo.
- Paleta curada por grupo (pele, cabelo, roupa, couro & metal), cores
  recentes e seletor de cor livre com código hexadecimal.
- Arrastar pinta várias células (mouse ou toque); setas + Enter/Espaço
  também permitem pintar pelo teclado.
- Prévia do retrato ao lado e edição em rascunho: só altera a ficha ao
  clicar em "Salvar avatar"; Cancelar descarta (com confirmação).
- Cada célula é `#RRGGBB` ou `null` (transparente) e o mesmo avatar é usado
  no retrato e no JSON exportado.

### 2. Inventário
- Grid de slots estilo Stardew (6 colunas).
- Contador de moedas.
- Adicionar / remover item.
- Tooltip com nome e descrição.
- Borda colorida por raridade.

### 3. Mapa / Diário
- Duas colunas.
- Esquerda: mapa da vila com locais (desbloqueado / bloqueado, clicáveis).
- Direita: diário com missões (checkbox de concluída) e anotações da sessão.

---

## 💾 Persistência das fichas

- **Auto-save** no `localStorage` a cada alteração (com debounce).
- **Exportar ficha** → baixa um `.json` (backup ou enviar para um amigo).
- **Importar ficha** → carrega um `.json`.
- **Nova ficha** → reseta com confirmação.
- Chave versionada (`rider.save.v1`) para evoluir o formato sem quebrar saves antigos.
- Versão atual do formato: **3**. Os atributos passam a guardar apenas o
  ajuste livre sobre a base 10; os bônus de raça/classe são derivados das
  tabelas `RACE_BONUSES` e `CLASS_BONUSES` em `js/state.js`.
- Fichas v1/v2 guardavam o valor final: na migração ele é convertido em
  ajuste livre para preservar o total antigo, e os bônus passam a valer
  automaticamente. Fichas sem avatar recebem o modelo padrão; cores
  inválidas viram células transparentes.
- Nomes femininos e variantes (`Meio-elfa`, `Patrulheira`, `Anã`, `Monja`)
  são reconhecidos pelos bônus mesmo sem estarem escritos como na lista.

---

## ✅ Ordem de execução

1. `index.html` com estrutura da sidebar + 3 painéis.
2. `css/style.css` com variáveis, layout e componentes pixel.
3. `js/state.js` com estado padrão e persistência.
4. `js/ui.js` renderizando cada aba.
5. `js/app.js` com navegação, eventos, auto-save e import/export.
6. Teste abrindo `index.html` no navegador.

---

## 🔮 Ideias para depois

- Dados roláveis (d20, d6) com animação.
- Tela de combate por turnos.
- Compartilhar ficha por link.
- Sincronização entre amigos via backend (Next.js/Supabase).
- Presets de avatar (Guerreiro, Mago, Elfa…) e gerador aleatório.
- Exportar o avatar em PNG e compartilhar por código compacto.
- Camadas de roupa/acessórios e animação de idle.
- Sprites e sons próprios.
