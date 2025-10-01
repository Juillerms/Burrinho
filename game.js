let jogo = null;
let modoSimulacao = false;

const elementos = {
    btnSimulacao: document.getElementById('btnSimulacao'),
    btnJogador: document.getElementById('btnJogador'),
    controlesJogo: document.getElementById('controlesJogo'),
    btnIniciar: document.getElementById('btnIniciar'),
    btnRetirarPeca: document.getElementById('btnRetirarPeca'),
    btnPassar: document.getElementById('btnPassar'),
    rodadaSemLimite: document.getElementById('rodadaSemLimite'),
    rodadaComLimite: document.getElementById('rodadaComLimite'),
    inputLimiteRodadas: document.getElementById('inputLimiteRodadas'),
    infoJogo: document.getElementById('infoJogo'),
    pontosJogador1: document.getElementById('pontosJogador1'),
    pontosJogador2: document.getElementById('pontosJogador2'),
    jogadorAtual: document.getElementById('jogadorAtual'),
    pecaRetirada: document.getElementById('pecaRetirada'),
    pecaProxima: document.getElementById('pecaProxima'),
    opcoesEncaixe: document.getElementById('opcoesEncaixe'),
    btnInicio: document.getElementById('btnInicio'),
    btnFim: document.getElementById('btnFim'),
    tabuleiroDisplay: document.getElementById('tabuleiroDisplay'),
    boardTiles: document.getElementById('boardTiles'),
    pecasDisponiveis: document.getElementById('pecasDisponiveis'),
    pecasRetiradas: document.getElementById('pecasRetiradas'),
    mensagemJogo: document.getElementById('mensagemJogo'),
    jogador1Box: document.getElementById('jogador1Box'),
    jogador2Box: document.getElementById('jogador2Box'),
    resultadoJogo: document.getElementById('resultadoJogo'),
    tituloResultado: document.getElementById('tituloResultado'),
    detalheResultado: document.getElementById('detalheResultado'),
    badgeJog1: document.getElementById('badgeJog1'),
    badgeJog2: document.getElementById('badgeJog2'),
    rodadaSemLimiteFim: document.getElementById('rodadaSemLimiteFim'),
    rodadaComLimiteFim: document.getElementById('rodadaComLimiteFim'),
    inputLimiteRodadasFim: document.getElementById('inputLimiteRodadasFim'),
    btnNovoJogo: document.getElementById('btnNovoJogo')
};

document.addEventListener('DOMContentLoaded', function() {
    inicializarEventListeners();
});

function inicializarEventListeners() {
    elementos.btnSimulacao.addEventListener('click', () => selecionarModo(true));
    elementos.btnJogador.addEventListener('click', () => selecionarModo(false));
    elementos.btnIniciar.addEventListener('click', iniciarJogo);
    elementos.btnRetirarPeca.addEventListener('click', retirarPeca);
    elementos.btnInicio.addEventListener('click', () => tentarEncaixar('inicio'));
    elementos.btnFim.addEventListener('click', () => tentarEncaixar('fim'));
    elementos.btnPassar.addEventListener('click', passarVez);
    elementos.btnNovoJogo.addEventListener('click', iniciarJogo);
    elementos.rodadaComLimite.addEventListener('change', toggleLimiteInputs);
    elementos.rodadaSemLimite.addEventListener('change', toggleLimiteInputs);
    elementos.rodadaComLimiteFim.addEventListener('change', toggleLimiteInputsFim);
    elementos.rodadaSemLimiteFim.addEventListener('change', toggleLimiteInputsFim);
}

function selecionarModo(simulacao) {
    modoSimulacao = simulacao;
    elementos.controlesJogo.style.display = 'block';
    elementos.infoJogo.style.display = 'block';
    
    elementos.btnSimulacao.style.opacity = simulacao ? '1' : '0.6';
    elementos.btnJogador.style.opacity = simulacao ? '0.6' : '1';
    
    mostrarMensagem(`Modo ${simulacao ? 'Simulação' : 'Jogador'} selecionado`, 'info');
}

function iniciarJogo() {
    jogo = new BurrinhoInteligente();
    const limite = obterLimiteRodadasInicial();
    jogo.iniciarJogo(modoSimulacao, limite);
    
    elementos.btnIniciar.disabled = true;
    elementos.btnIniciar.style.display = 'none';
    elementos.btnRetirarPeca.disabled = false;
    elementos.btnPassar.disabled = true;
    elementos.opcoesEncaixe.style.display = 'none';
    elementos.resultadoJogo.style.display = 'none';
    elementos.jogador1Box.classList.remove('vencedor','perdedor');
    elementos.jogador2Box.classList.remove('vencedor','perdedor');
    if (elementos.badgeJog1 && elementos.badgeJog2) {
        elementos.badgeJog1.classList.remove('vencedor','perdedor');
        elementos.badgeJog2.classList.remove('vencedor','perdedor');
    }
    limparLogsTabela();
    
    atualizarInterface();
    mostrarMensagem('Jogo iniciado! Clique em "Retirar Peça" para começar.', 'info');
    
    if (modoSimulacao) {
        setTimeout(() => {
            if (jogo && jogo.jogoAtivo) retirarPeca();
        }, 500);
    }
}

// Retirar peça
function retirarPeca() {
    if (!jogo || !jogo.jogoAtivo) {
        mostrarMensagem('Jogo não está ativo', 'erro');
        return;
    }
    
    const peca = jogo.retirarPeca();
    
    if (!peca) {
        finalizarJogo();
        return;
    }
    
    renderPecaDisplay(elementos.pecaRetirada, peca);
    elementos.opcoesEncaixe.style.display = 'block';
    elementos.btnRetirarPeca.disabled = true;
    // Habilitar botões de direção conforme possibilidade
    elementos.btnInicio.disabled = !jogo.podeEncaixarInicio();
    elementos.btnFim.disabled = !jogo.podeEncaixarFim();
    elementos.btnPassar.disabled = jogo.podeEncaixarInicio() || jogo.podeEncaixarFim();
    
    atualizarInterface();
    mostrarMensagem(`Peça retirada: ${peca.toString()}`, 'info');
    
    if (modoSimulacao) {
        // Aguardar um pouco antes de fazer a jogada automática
        setTimeout(() => {
            simularJogada();
        }, 1000);
    }
}

// Tentar encaixar peça
function tentarEncaixar(tipo) {
    if (!jogo || !jogo.jogoAtivo) {
        mostrarMensagem('Jogo não está ativo', 'erro');
        return;
    }
    
    let resultado;
    
    if (tipo === 'inicio') {
        resultado = jogo.tentarEncaixarDoInicio();
    } else {
        resultado = jogo.tentarEncaixarDoFim();
    }
    
    if (resultado.sucesso) {
        mostrarMensagem(resultado.mensagem, 'info');
        elementos.opcoesEncaixe.style.display = 'none';
        elementos.btnRetirarPeca.disabled = false;
    } else {
        mostrarMensagem(resultado.mensagem, 'erro');
        elementos.opcoesEncaixe.style.display = 'none';
        elementos.btnRetirarPeca.disabled = false;
    }
    
    atualizarInterface();
    
    // Verificar se o jogo acabou
    if (jogo.verificarFimJogo()) {
        finalizarJogo();
    }
    
    if (modoSimulacao && jogo.jogoAtivo) {
        setTimeout(() => {
            if (jogo.jogoAtivo && jogo.pecasDisponiveis.length > 0) retirarPeca();
        }, 1500);
    }
}

// Simular jogada automática
function simularJogada() {
    if (!jogo || !jogo.jogoAtivo) {
        return;
    }
    
    const resultado = jogo.simularJogada();
    
    if (resultado.sucesso) {
        mostrarMensagem(resultado.mensagem, 'info');
    } else {
        mostrarMensagem(resultado.mensagem, 'erro');
    }
    
    atualizarInterface();
    
    // Verificar se o jogo acabou
    if (jogo.verificarFimJogo()) {
        finalizarJogo();
    }
}

function finalizarJogo() {
    if (!jogo) return;
    
    jogo.jogoAtivo = false;
    elementos.btnRetirarPeca.disabled = true;
    elementos.opcoesEncaixe.style.display = 'none';
    
    const vencedor = jogo.obterVencedor();
    mostrarMensagem(`Jogo finalizado! Vencedor: ${vencedor}`, 'info');
    const j1 = jogo.placar.jogador1;
    const j2 = jogo.placar.jogador2;
    elementos.tituloResultado.textContent = vencedor === 'Empate' ? 'Empate' : `Vencedor: ${vencedor}`;
    elementos.detalheResultado.textContent = `Placar — Jogador 1: ${j1} | Jogador 2: ${j2}`;
    elementos.resultadoJogo.style.display = 'flex';
    elementos.jogador1Box.classList.remove('ativo','vencedor','perdedor');
    elementos.jogador2Box.classList.remove('ativo','vencedor','perdedor');
    if (elementos.badgeJog1 && elementos.badgeJog2) {
        elementos.badgeJog1.className = 'badge-player';
        elementos.badgeJog2.className = 'badge-player';
    }
    if (vencedor === 'Jogador 1') {
        elementos.jogador1Box.classList.add('vencedor');
        elementos.jogador2Box.classList.add('perdedor');
        if (elementos.badgeJog1 && elementos.badgeJog2) {
            elementos.badgeJog1.classList.add('vencedor');
            elementos.badgeJog2.classList.add('perdedor');
        }
    } else if (vencedor === 'Jogador 2') {
        elementos.jogador2Box.classList.add('vencedor');
        elementos.jogador1Box.classList.add('perdedor');
        if (elementos.badgeJog1 && elementos.badgeJog2) {
            elementos.badgeJog2.classList.add('vencedor');
            elementos.badgeJog1.classList.add('perdedor');
        }
    }
    
    elementos.btnIniciar.disabled = false;
    elementos.btnIniciar.textContent = 'Novo Jogo';
    elementos.btnIniciar.style.display = 'inline-block';
}

function atualizarInterface() {
    if (!jogo) return;
    
    const info = jogo.obterInfoJogo();
    
    elementos.pontosJogador1.textContent = info.placar.jogador1;
    elementos.pontosJogador2.textContent = info.placar.jogador2;
    elementos.jogadorAtual.textContent = info.jogadorAtual;
    renderTabuleiro();
    elementos.pecasDisponiveis.textContent = info.pecasDisponiveis;
    elementos.pecasRetiradas.textContent = info.pecasRetiradas;
    
    if (!jogo.pecaAtual) {
        elementos.pecaRetirada.textContent = "Nenhuma peça retirada";
    }
    if (jogo.pecaProxima) {
        renderPecaDisplay(elementos.pecaProxima, jogo.pecaProxima);
    } else {
        elementos.pecaProxima.textContent = "Nenhuma";
    }

    // Atualiza destaque jogador ativo
    elementos.jogador1Box.classList.toggle('ativo', info.jogadorAtual === 1);
    elementos.jogador2Box.classList.toggle('ativo', info.jogadorAtual === 2);

    // Habilitações
    elementos.btnRetirarPeca.disabled = !info.jogoAtivo || !!jogo.pecaAtual || jogo.pecasDisponiveis.length === 0;
    const podeInicio = jogo.pecaAtual ? jogo.podeEncaixarInicio() : false;
    const podeFim = jogo.pecaAtual ? jogo.podeEncaixarFim() : false;
    elementos.btnInicio.disabled = !podeInicio;
    elementos.btnFim.disabled = !podeFim;
    elementos.btnPassar.disabled = !(jogo.pecaAtual && !podeInicio && !podeFim);

    renderLogs();
}

function passarVez() {
    if (!jogo || !jogo.jogoAtivo) {
        mostrarMensagem('Jogo não está ativo', 'erro');
        return;
    }
    const resultado = jogo.passarVez();
    if (!resultado.sucesso) {
        mostrarMensagem(resultado.mensagem, 'erro');
        return;
    }
    mostrarMensagem(resultado.mensagem, 'info');
    atualizarInterface();
    // Auto puxar para o próximo jogador se estiver em simulação
    if (modoSimulacao && jogo.jogoAtivo) {
        setTimeout(() => {
            if (jogo.jogoAtivo && jogo.pecasDisponiveis.length > 0) retirarPeca();
        }, 800);
    }
}

function mostrarMensagem(texto, tipo = 'info') {
    elementos.mensagemJogo.textContent = texto;
    elementos.mensagemJogo.className = `mensagem ${tipo} show`;
    
    setTimeout(() => {
        elementos.mensagemJogo.classList.remove('show');
    }, 3000);
}

function debugJogo() {
    if (jogo) {
        console.log('Estado do jogo:', jogo.obterInfoJogo());
    }
}

window.debugJogo = debugJogo;
window.jogo = () => jogo;

// ---------- Renderização visual das peças ----------
function renderPecaDisplay(container, peca) {
    container.innerHTML = '';
    const tile = criarTileDomino(peca.esquerda, peca.direita);
    container.appendChild(tile);
}

function renderTabuleiro() {
    const container = elementos.boardTiles;
    container.innerHTML = '';
    if (!jogo || jogo.tabuleiro.tamanho === 0) {
        elementos.tabuleiroDisplay.setAttribute('data-empty', 'true');
        return;
    }
    elementos.tabuleiroDisplay.removeAttribute('data-empty');
    let atual = jogo.tabuleiro.inicio;
    while (atual) {
        const tile = criarTileDomino(atual.peca.esquerda, atual.peca.direita);
        container.appendChild(tile);
        atual = atual.proximo;
    }
}

function criarTileDomino(valorEsq, valorDir) {
    const tile = document.createElement('div');
    tile.className = 'domino-tile';
    const left = document.createElement('div');
    left.className = 'domino-half';
    const right = document.createElement('div');
    right.className = 'domino-half';
    const divider = document.createElement('div');
    divider.className = 'divider';
    preencherPips(left, valorEsq);
    preencherPips(right, valorDir);
    tile.appendChild(left);
    tile.appendChild(right);
    tile.appendChild(divider);
    return tile;
}

// ---------- Logs ----------
function renderLogs() {
    const tbody = document.getElementById('logsBody');
    if (!tbody || !jogo) return;
    tbody.innerHTML = '';
    const info = jogo.obterInfoJogo();
    info.logs.forEach(entry => {
        const tr = document.createElement('tr');
        const tdRodada = document.createElement('td');
        tdRodada.textContent = entry.rodada;
        const tdJogador = document.createElement('td');
        tdJogador.textContent = entry.jogador;
        const tdPeca = document.createElement('td');
        if (entry.direcao !== 'passar' && entry.pecaEsq !== null && entry.pecaDir !== null) {
            const tile = criarTileDomino(entry.pecaEsq, entry.pecaDir);
            tdPeca.appendChild(tile);
        } else if (entry.direcao !== 'passar' && entry.peca) {
            const parsed = parsePecaStringToValues(entry.peca);
            if (parsed) {
                const tile = criarTileDomino(parsed.esq, parsed.dir);
                tdPeca.appendChild(tile);
            } else {
                tdPeca.textContent = entry.peca;
            }
        } else {
            tdPeca.textContent = entry.peca;
        }
        const tdDirecao = document.createElement('td');
        tdDirecao.textContent = entry.direcao === 'passar' ? 'Passar' : (entry.direcao === 'inicio' ? 'Início' : 'Fim');
        const tdPontos = document.createElement('td');
        tdPontos.textContent = entry.pontos;
        tr.appendChild(tdRodada);
        tr.appendChild(tdJogador);
        tr.appendChild(tdPeca);
        tr.appendChild(tdDirecao);
        tr.appendChild(tdPontos);
        tbody.appendChild(tr);
    });
}

function parsePecaStringToValues(pecaStr) {
    try {
        if (!pecaStr) return null;
        if (pecaStr.toLowerCase().includes('nenhuma')) return null;
        const bracketMatch = pecaStr.match(/\[(.*)\]/);
        const inner = bracketMatch ? bracketMatch[1] : pecaStr.replace(/^[\[]|[\]]$/g, '');
        const parts = inner.split(/[\-–—]/);
        if (parts.length !== 2) return null;
        const mapToken = (t) => {
            const s = (t || '').trim();
            if (s.includes('⚪')) return 0;
            const m = s.match(/[0-6]/);
            return m ? parseInt(m[0], 10) : null;
        };
        const esq = mapToken(parts[0]);
        const dir = mapToken(parts[1]);
        if (esq === null || dir === null) return null;
        return { esq, dir };
    } catch (_) {
        return null;
    }
}

function limparLogsTabela() {
    const tbody = document.getElementById('logsBody');
    if (tbody) tbody.innerHTML = '';
}

// ---------- Limite de rodadas ----------
function toggleLimiteInputs() {
    const isLimite = elementos.rodadaComLimite.checked;
    elementos.inputLimiteRodadas.disabled = !isLimite;
}
function toggleLimiteInputsFim() {
    const isLimite = elementos.rodadaComLimiteFim.checked;
    elementos.inputLimiteRodadasFim.disabled = !isLimite;
}
function obterLimiteRodadasInicial() {
    if (elementos.rodadaComLimite && elementos.rodadaComLimite.checked) {
        const val = parseInt(elementos.inputLimiteRodadas.value, 10);
        return isNaN(val) || val <= 0 ? null : val;
    }
    return null;
}
// Distribuições de pips para valores 0..6 em uma grade 3x3
const PIP_POSICOES = {
    0: [],
    1: ['e'],
    2: ['a','i'],
    3: ['a','e','i'],
    4: ['a','c','g','i'],
    5: ['a','c','e','g','i'],
    6: ['a','c','d','f','g','i']
};

function preencherPips(container, valor) {
    const posicoes = PIP_POSICOES[valor] || [];
    const mapGridArea = {
        a: { gridArea: '1 / 1' }, b: { gridArea: '1 / 2' }, c: { gridArea: '1 / 3' },
        d: { gridArea: '2 / 1' }, e: { gridArea: '2 / 2' }, f: { gridArea: '2 / 3' },
        g: { gridArea: '3 / 1' }, h: { gridArea: '3 / 2' }, i: { gridArea: '3 / 3' }
    };
    for (const key of posicoes) {
        const pip = document.createElement('div');
        pip.className = 'pip';
        const style = mapGridArea[key];
        pip.style.gridRowStart = style.gridArea.split(' / ')[0];
        pip.style.gridColumnStart = style.gridArea.split(' / ')[1];
        container.appendChild(pip);
    }
}

