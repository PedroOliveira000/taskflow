/* ==========================================================
   TaskFlow — lógica da aplicação
   - Array de objetos em memória (tarefas)
   - Persistência no localStorage (JSON)
   - Kanban, filtros, drag and drop, modo escuro e exportação
   ========================================================== */

const CHAVE_TAREFAS = "taskflow.tarefas";
const CHAVE_TEMA = "taskflow.tema";

const ROTULO_STATUS = { pendente: "A Fazer", andamento: "Em Andamento", concluida: "Concluídas" };
const ROTULO_PRIORIDADE = { baixa: "Baixa", media: "Média", alta: "Alta" };

/* ---------- Estado ---------- */
let tarefas = carregarTarefas();

/* ---------- Elementos ---------- */
const $ = (id) => document.getElementById(id);
const form = $("form-tarefa");
const campoId = $("tarefa-id");
const campoTitulo = $("titulo");
const campoDescricao = $("descricao");
const campoPrioridade = $("prioridade");
const campoPrazo = $("prazo");
const msgErro = $("form-erro");
const btnSalvar = $("btn-salvar");
const btnCancelar = $("btn-cancelar");
const buscaInput = $("busca");
const filtroPrioridade = $("filtro-prioridade");
const filtroStatus = $("filtro-status");

/* ==========================================================
   Persistência (localStorage)
   ========================================================== */
function carregarTarefas() {
  try {
    const salvo = localStorage.getItem(CHAVE_TAREFAS);
    if (!salvo) return [];
    const lista = JSON.parse(salvo);
    return Array.isArray(lista) ? lista : [];
  } catch (erro) {
    console.error("Não foi possível ler as tarefas salvas:", erro);
    return [];
  }
}

function salvarTarefas() {
  try {
    localStorage.setItem(CHAVE_TAREFAS, JSON.stringify(tarefas));
  } catch (erro) {
    console.error("Não foi possível salvar as tarefas:", erro);
    mostrarErro("Não foi possível salvar no navegador. Verifique se o armazenamento local está habilitado.");
  }
}

/* ==========================================================
   Utilitários
   ========================================================== */
function gerarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function hojeISO() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function formatarData(iso) {
  if (!iso) return "Sem prazo";
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

function estaAtrasada(tarefa) {
  return Boolean(tarefa.prazo) && tarefa.status !== "concluida" && tarefa.prazo < hojeISO();
}

function mostrarErro(texto) {
  msgErro.textContent = texto;
  msgErro.hidden = false;
}

function limparErro() {
  msgErro.hidden = true;
  msgErro.textContent = "";
  campoTitulo.classList.remove("invalido");
  campoPrazo.classList.remove("invalido");
}

/* ==========================================================
   Cadastro, edição e exclusão
   ========================================================== */
form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  limparErro();

  const titulo = campoTitulo.value.trim();
  const descricao = campoDescricao.value.trim();
  const prioridade = campoPrioridade.value;
  const prazo = campoPrazo.value;

  if (!titulo) {
    campoTitulo.classList.add("invalido");
    mostrarErro("Informe um título para a tarefa.");
    campoTitulo.focus();
    return;
  }
  if (!prazo) {
    campoPrazo.classList.add("invalido");
    mostrarErro("Escolha o prazo da tarefa.");
    campoPrazo.focus();
    return;
  }

  const idEmEdicao = campoId.value;

  if (idEmEdicao) {
    const tarefa = tarefas.find((t) => t.id === idEmEdicao);
    if (tarefa) {
      tarefa.titulo = titulo;
      tarefa.descricao = descricao;
      tarefa.prioridade = prioridade;
      tarefa.prazo = prazo;
    }
  } else {
    tarefas.push({
      id: gerarId(),
      titulo,
      descricao,
      prioridade,
      prazo,
      status: "pendente"
    });
  }

  salvarTarefas();
  sairDoModoEdicao();
  renderizar();
});

function entrarNoModoEdicao(id) {
  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) return;
  campoId.value = tarefa.id;
  campoTitulo.value = tarefa.titulo;
  campoDescricao.value = tarefa.descricao;
  campoPrioridade.value = tarefa.prioridade;
  campoPrazo.value = tarefa.prazo;
  $("form-titulo").textContent = "Editar tarefa";
  btnSalvar.textContent = "Salvar alterações";
  btnCancelar.hidden = false;
  limparErro();
  $("cadastro").scrollIntoView({ behavior: "smooth", block: "start" });
  campoTitulo.focus();
}

function sairDoModoEdicao() {
  form.reset();
  campoId.value = "";
  campoPrioridade.value = "media";
  $("form-titulo").textContent = "Nova tarefa";
  btnSalvar.textContent = "Adicionar tarefa";
  btnCancelar.hidden = true;
  limparErro();
}

btnCancelar.addEventListener("click", sairDoModoEdicao);

function excluirTarefa(id) {
  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) return;
  if (!confirm(`Excluir a tarefa "${tarefa.titulo}"?`)) return;
  tarefas = tarefas.filter((t) => t.id !== id);
  if (campoId.value === id) sairDoModoEdicao();
  salvarTarefas();
  renderizar();
}

/* ==========================================================
   Kanban: alterar status
   ========================================================== */
function alterarStatus(id, novoStatus) {
  if (!ROTULO_STATUS[novoStatus]) return;
  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa || tarefa.status === novoStatus) return;
  tarefa.status = novoStatus;
  salvarTarefas();
  renderizar();
}

/* ==========================================================
   Filtros (não alteram o array original)
   ========================================================== */
function tarefasFiltradas() {
  const termo = buscaInput.value.trim().toLowerCase();
  const prioridade = filtroPrioridade.value;
  const status = filtroStatus.value;

  return tarefas.filter((t) => {
    const okTitulo = t.titulo.toLowerCase().includes(termo);
    const okPrioridade = prioridade === "todas" || t.prioridade === prioridade;
    const okStatus = status === "todos" || t.status === status;
    return okTitulo && okPrioridade && okStatus;
  });
}

[buscaInput, filtroPrioridade, filtroStatus].forEach((el) => {
  el.addEventListener("input", renderizar);
});

$("btn-limpar").addEventListener("click", () => {
  buscaInput.value = "";
  filtroPrioridade.value = "todas";
  filtroStatus.value = "todos";
  renderizar();
});

/* ==========================================================
   Renderização
   ========================================================== */
function criarCartao(tarefa) {
  const card = document.createElement("article");
  card.className = "card";
  if (tarefa.status === "concluida") card.classList.add("concluida-card");
  if (estaAtrasada(tarefa)) card.classList.add("atrasada");
  card.draggable = true;
  card.dataset.id = tarefa.id;

  const titulo = document.createElement("h4");
  titulo.textContent = tarefa.titulo;
  card.appendChild(titulo);

  if (tarefa.descricao) {
    const desc = document.createElement("p");
    desc.textContent = tarefa.descricao;
    card.appendChild(desc);
  }

  const meta = document.createElement("div");
  meta.className = "meta";

  const badge = document.createElement("span");
  badge.className = `badge badge-${tarefa.prioridade}`;
  badge.textContent = ROTULO_PRIORIDADE[tarefa.prioridade] || tarefa.prioridade;
  meta.appendChild(badge);

  const prazo = document.createElement("span");
  prazo.className = "prazo";
  prazo.textContent = "Prazo: " + formatarData(tarefa.prazo);
  meta.appendChild(prazo);

  if (estaAtrasada(tarefa)) {
    const atraso = document.createElement("span");
    atraso.className = "badge badge-alta";
    atraso.textContent = "Atrasada";
    meta.appendChild(atraso);
  }
  card.appendChild(meta);

  const acoes = document.createElement("div");
  acoes.className = "card-actions";

  const seletor = document.createElement("select");
  seletor.setAttribute("aria-label", `Mover "${tarefa.titulo}" para`);
  Object.entries(ROTULO_STATUS).forEach(([valor, rotulo]) => {
    const opt = document.createElement("option");
    opt.value = valor;
    opt.textContent = rotulo;
    opt.selected = valor === tarefa.status;
    seletor.appendChild(opt);
  });
  seletor.addEventListener("change", () => alterarStatus(tarefa.id, seletor.value));
  acoes.appendChild(seletor);

  const btnEditar = document.createElement("button");
  btnEditar.type = "button";
  btnEditar.className = "btn btn-ghost btn-sm";
  btnEditar.textContent = "Editar";
  btnEditar.addEventListener("click", () => entrarNoModoEdicao(tarefa.id));
  acoes.appendChild(btnEditar);

  const btnExcluir = document.createElement("button");
  btnExcluir.type = "button";
  btnExcluir.className = "btn btn-danger btn-sm";
  btnExcluir.textContent = "Excluir";
  btnExcluir.addEventListener("click", () => excluirTarefa(tarefa.id));
  acoes.appendChild(btnExcluir);

  card.appendChild(acoes);

  // Drag and drop
  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", tarefa.id);
    e.dataTransfer.effectAllowed = "move";
    card.classList.add("arrastando");
  });
  card.addEventListener("dragend", () => card.classList.remove("arrastando"));

  return card;
}

function atualizarDashboard() {
  const contar = (s) => tarefas.filter((t) => t.status === s).length;
  $("stat-total").textContent = tarefas.length;
  $("stat-pendente").textContent = contar("pendente");
  $("stat-andamento").textContent = contar("andamento");
  $("stat-concluida").textContent = contar("concluida");
}

function renderizar() {
  atualizarDashboard();

  const visiveis = tarefasFiltradas();
  const filtrando = visiveis.length !== tarefas.length || buscaInput.value.trim() !== "";

  Object.keys(ROTULO_STATUS).forEach((status) => {
    const lista = $("lista-" + status);
    lista.replaceChildren();

    const daColuna = visiveis.filter((t) => t.status === status);
    daColuna.forEach((t) => lista.appendChild(criarCartao(t)));
    $("count-" + status).textContent = daColuna.length;

    if (daColuna.length === 0) {
      const vazio = document.createElement("p");
      vazio.className = "vazio";
      vazio.textContent = tarefas.length === 0
        ? "Nenhuma tarefa ainda. Cadastre a primeira acima."
        : filtrando ? "Nada encontrado com esses filtros." : "Nenhuma tarefa nesta coluna.";
      lista.appendChild(vazio);
    }
  });
}

/* ==========================================================
   Drag and drop nas colunas
   ========================================================== */
document.querySelectorAll(".column").forEach((coluna) => {
  coluna.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    coluna.classList.add("arrastando-sobre");
  });
  coluna.addEventListener("dragleave", (e) => {
    if (!coluna.contains(e.relatedTarget)) coluna.classList.remove("arrastando-sobre");
  });
  coluna.addEventListener("drop", (e) => {
    e.preventDefault();
    coluna.classList.remove("arrastando-sobre");
    const id = e.dataTransfer.getData("text/plain");
    alterarStatus(id, coluna.dataset.status);
  });
});

/* ==========================================================
   Modo escuro
   ========================================================== */
function aplicarTema(tema) {
  if (tema === "escuro") {
    document.documentElement.dataset.tema = "escuro";
    $("btn-tema").textContent = "Modo claro";
  } else {
    delete document.documentElement.dataset.tema;
    $("btn-tema").textContent = "Modo escuro";
  }
}

$("btn-tema").addEventListener("click", () => {
  const novo = document.documentElement.dataset.tema === "escuro" ? "claro" : "escuro";
  aplicarTema(novo);
  try { localStorage.setItem(CHAVE_TEMA, novo); } catch (e) { /* ignora */ }
});

/* ==========================================================
   Exportar JSON
   ========================================================== */
$("btn-exportar").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(tarefas, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "taskflow-tarefas.json";
  link.click();
  URL.revokeObjectURL(url);
});

/* ==========================================================
   Inicialização
   ========================================================== */
(function iniciar() {
  try { aplicarTema(localStorage.getItem(CHAVE_TEMA)); } catch (e) { aplicarTema("claro"); }

  const hoje = new Date().toLocaleDateString("pt-BR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
  $("data-hoje").textContent = hoje.charAt(0).toUpperCase() + hoje.slice(1);

  campoPrazo.min = "";
  renderizar();
})();
