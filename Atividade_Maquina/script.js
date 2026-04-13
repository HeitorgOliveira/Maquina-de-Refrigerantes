const URL_SERVICE = "https://api.jsonbin.io/v3/b/69d64173aaba882197d7779a";

let bebidas = []; 
let codigoDigitado = null;
let produtoSelecionado = null;
let dinheiro = 0;
let moedaArrastando = 0;

const codigoEl = document.getElementById("codigo-digitado");
const nomeEl = document.getElementById("nome-selecionado");
const precoEl= document.getElementById("preco-selecionado");
const dinheiroEl = document.getElementById("dinheiro-inserido");
const slotEl = document.getElementById("slot-moedas");
const mensagemEl = document.getElementById("mensagem");

function formatarBRL(valor) {
    return "R$ " + valor.toFixed(2).replace(".", ",");
}

function showMensagem(texto, classe) {
    mensagemEl.textContent = texto;
    mensagemEl.className = "mb-3 small text-center " + (classe || "text-white-50");
}

function atualizarVisor() {
    dinheiroEl.textContent = formatarBRL(dinheiro);
}

// Carregando a lista de refrigerantes conforme aparece nos slides (exemplo pokedex)

async function carregarRefrigerantes() {
    try {
        const resposta = await fetch(URL_SERVICE);
        if (!resposta.ok) throw new Error("Erro na requisição");
        const dados = await resposta.json();
        bebidas = dados.record.bebidas;

        // Monta a lista de referência (lado esquerdo)
        const listaEl = document.getElementById("lista-refrigerantes");
        listaEl.innerHTML = "";

        // Monta os botões numéricos (teclado)
        const botoesEl = document.getElementById("botoes-numericos");
        botoesEl.innerHTML = "";

        bebidas.forEach(function(bebida, index) {
            const numero = index + 1;
            const preco = parseFloat(
                String(bebida.preco).replace("R$", "").replace(",", ".").trim()
            );
            bebida._preco = preco;// guarda o preço normalizado

            // Item na lista de referência
            const item = document.createElement("div");
            item.className = "small mb-1 text-white-50 d-flex align-items-center";
            item.innerHTML = `<img src="${bebida.imagem}" alt="${bebida.sabor}" style="width: 40px; height: 40px; object-fit: contain; margin-right: 12px;">
                <div>
                    <strong>${numero} - ${bebida.sabor}</strong> <br> 
                    <span class="text-white-50">${formatarBRL(preco)}</span>
                </div>`;
            listaEl.appendChild(item);

            // Botão numérico no teclado
            const btn = document.createElement("button");
            btn.className = "btn btn-outline-light btn-sm";
            btn.style.width = "48px";
            btn.textContent = numero;
            btn.id = "btn-num-" + numero;

            btn.addEventListener("click", function() {
                // Desmarca o botão anterior
                if (codigoDigitado !== null) {
                    const anterior = document.getElementById("btn-num-" + codigoDigitado);
                    if (anterior) anterior.classList.remove("btn-warning", "text-dark");
                    if (anterior) anterior.classList.add("btn-outline-light");
                }

                codigoDigitado = numero;
                codigoEl.textContent = numero;

                // Destaca o botão selecionado
                btn.classList.remove("btn-outline-light");
                btn.classList.add("btn-warning", "text-dark");

                showMensagem('Código ' + numero + ' digitado. Pressione "Selecionar" para confirmar.', "text-warning");
            });

            botoesEl.appendChild(btn);
        });

    } catch (erro) {
        document.getElementById("lista-refrigerantes").innerHTML =
            "<p class='text-danger small'>Erro ao carregar produtos.</p>";
    }
}

// botão selecionar: confirma o código digitado

document.getElementById("btn-selecionar").addEventListener("click", function() {
    if (codigoDigitado === null) {
        showMensagem("Pressione um número antes de selecionar.", "text-danger");
        return;
    }

    if (produtoSelecionado) {
        showMensagem("Já há um produto selecionado. Cancele primeiro.", "text-danger");
        return;
    }

    const bebida = bebidas[codigoDigitado - 1];
    produtoSelecionado = { nome: bebida.sabor, preco: bebida._preco };

    nomeEl.textContent  = bebida.sabor;
    precoEl.textContent = formatarBRL(bebida._preco);
    dinheiro = 0;
    atualizarVisor();

    showMensagem("Produto selecionado! Arraste as moedas para o slot.", "text-warning");
});


function inserirMoeda(valor) {
    if (!produtoSelecionado) {
        showMensagem("Selecione um produto antes de inserir moedas.", "text-danger");
        return;
    }

    dinheiro = Math.round((dinheiro + valor) * 100) / 100;
    atualizarVisor();

    if (dinheiro >= produtoSelecionado.preco) {
        const troco = Math.round((dinheiro - produtoSelecionado.preco) * 100) / 100;
        let msg = "Refrigerante " + produtoSelecionado.nome + " liberado!";
        if (troco > 0) msg += " Troco: " + formatarBRL(troco);
        showMensagem(msg, "text-success");
        resetar();
    } else {
        const falta = Math.round((produtoSelecionado.preco - dinheiro) * 100) / 100;
        showMensagem("Falta " + formatarBRL(falta), "text-warning");
    }
}

function resetar() {
    produtoSelecionado = null;
    dinheiro = 0;
    codigoDigitado = null;
    codigoEl.textContent = "-";
    nomeEl.textContent   = "-";
    precoEl.textContent  = "R$ 0,00";
    atualizarVisor();

    document.querySelectorAll("[id^='btn-num-']").forEach(function(b) {
        b.classList.remove("btn-warning", "text-dark");
        b.classList.add("btn-outline-light");
    });
}

document.getElementById("btn-cancelar").addEventListener("click", function() {
    if (dinheiro > 0) {
        showMensagem("Cancelado. Devolvendo " + formatarBRL(dinheiro), "text-warning");
    } else {
        showMensagem("Digite o número do produto e pressione Selecionar.", "text-white-50");
    }
    resetar();
});

document.querySelectorAll(".moeda").forEach(function(el) {
    el.addEventListener("dragstart", function(e) {
        moedaArrastando = parseFloat(el.dataset.valor);
        e.dataTransfer.setData("text/plain", moedaArrastando);
    });
});

slotEl.addEventListener("dragover", function(e) { e.preventDefault(); });
slotEl.addEventListener("drop", function(e) {
    e.preventDefault();
    inserirMoeda(moedaArrastando);
});

document.addEventListener("DOMContentLoaded", carregarRefrigerantes);
