# TaskFlow — Gerenciador de Tarefas Web

Aplicação web para gerenciar tarefas pessoais com quadro Kanban e indicadores de produtividade. Funciona inteiramente no navegador, sem backend, banco de dados ou API.

## Funcionalidades

- **Dashboard:** total de tarefas, pendentes, em andamento e concluídas.
- **Cadastro:** título, descrição, prioridade (baixa, média ou alta) e prazo.
- **Quadro Kanban:** colunas A Fazer, Em Andamento e Concluídas.
- **Gerenciamento:** editar, excluir e alterar o status (pelo seletor do cartão ou arrastando).
- **Pesquisa e filtros:** busca pelo título e filtros por prioridade e status, combinados, com botão para limpar. Os filtros não alteram os dados salvos.
- **Persistência:** tudo é salvo no `localStorage` e recarregado ao abrir a página.

### Extras implementados

- Drag and drop dos cartões entre colunas
- Modo escuro (preferência salva)
- Aviso visual para tarefas atrasadas
- Exportação das tarefas em JSON

## Tecnologias

HTML, CSS e JavaScript puro, com `localStorage`. Nenhum framework ou biblioteca externa.

## Como executar

1. Baixe ou clone o repositório.
2. Abra o arquivo `index.html` no navegador (clique duas vezes ou arraste para a janela).

## Estrutura

```
taskflow/
├── index.html   # estrutura da página
├── style.css    # visual, paleta de cores e responsividade
├── script.js    # lógica, filtros e persistência local
└── README.md
```

## Paleta de cores

`#6CFF4D` · `#E0FF0B` · `#FF1F0E` · `#FFBAEE` · `#72AB66`

## Integrantes

- Nome do aluno(a) 1
- Nome do aluno(a) 2
