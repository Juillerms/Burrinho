// Classe BurrinhoInteligente
class BurrinhoInteligente {
    constructor() {
        this.tabuleiro = new Tabuleiro();
        this.pecasDisponiveis = [];
        this.pecasRetiradas = [];
        this.jogadorAtual = 1;
        this.placar = { jogador1: 0, jogador2: 0 };
        this.modoSimulacao = false;
        this.jogoAtivo = false;
        this.pecaAtual = null;
        this.pecaProxima = null;
        this.logs = [];
        this.rodadaAtual = 0;
        this.limiteRodadas = null; // null => fim padrão; número => encerra ao atingir
        this.inicializarPecas();
    }
    
    // Inicializar todas as peças do dominó
    inicializarPecas() {
        this.pecasDisponiveis = [];
        
        // Criar todas as combinações possíveis de peças do dominó
        for (let i = 0; i <= 6; i++) {
            for (let j = i; j <= 6; j++) {
                this.pecasDisponiveis.push(new Peca(i, j));
            }
        }
        
        // Embaralhar as peças
        this.embaralharPecas();
        // Definir próxima peça (topo do monte)
        this.pecaProxima = this.pecasDisponiveis.length > 0 ? this.pecasDisponiveis[this.pecasDisponiveis.length - 1] : null;
    }
    
    // Embaralhar as peças disponíveis
    embaralharPecas() {
        for (let i = this.pecasDisponiveis.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.pecasDisponiveis[i], this.pecasDisponiveis[j]] = [this.pecasDisponiveis[j], this.pecasDisponiveis[i]];
        }
    }
    
    // Iniciar novo jogo
    iniciarJogo(modoSimulacao = false, limiteRodadas = null) {
        this.modoSimulacao = modoSimulacao;
        this.tabuleiro = new Tabuleiro();
        this.pecasRetiradas = [];
        this.jogadorAtual = 1;
        this.placar = { jogador1: 0, jogador2: 0 };
        this.jogoAtivo = true;
        this.inicializarPecas();
        this.pecaAtual = null;
        this.pecaProxima = this.pecasDisponiveis.length > 0 ? this.pecasDisponiveis[this.pecasDisponiveis.length - 1] : null;
        this.logs = [];
        this.rodadaAtual = 0;
        this.limiteRodadas = typeof limiteRodadas === 'number' && limiteRodadas > 0 ? limiteRodadas : null;
    }
    
    // Retirar uma peça aleatória
    retirarPeca() {
        if (this.pecasDisponiveis.length === 0) {
            return null;
        }
        // Retira do topo do monte (fim do array)
        this.pecaAtual = this.pecasDisponiveis.pop();
        // Atualiza próxima peça
        this.pecaProxima = this.pecasDisponiveis.length > 0 ? this.pecasDisponiveis[this.pecasDisponiveis.length - 1] : null;
        return this.pecaAtual;
    }
    
    // Tentar encaixar peça em uma posição ('inicio' | 'fim')
    tentarEncaixar(posicao) {
        if (!this.pecaAtual) {
            return { sucesso: false, mensagem: "Nenhuma peça foi retirada" };
        }
        const resultado = posicao === 'inicio'
            ? this.tabuleiro.incluirDoInicio(this.pecaAtual)
            : this.tabuleiro.incluirDoFim(this.pecaAtual);
        if (resultado >= 0) {
            this.pecasRetiradas.push(this.pecaAtual);
            this.placar[`jogador${this.jogadorAtual}`]++;
            // registrar log
            this.rodadaAtual++;
            this._registrarLog({
                rodada: this.rodadaAtual,
                jogador: this.jogadorAtual,
                peca: this.pecaAtual,
                direcao: posicao,
                pontos: this.placar[`jogador${this.jogadorAtual}`],
                pecaEsq: this.pecaAtual.esquerda,
                pecaDir: this.pecaAtual.direita
            });
            this.pecaAtual = null;
            this.alternarJogador();
            return {
                sucesso: true,
                mensagem: `Peça encaixada! Código: ${resultado}`,
                resultado: resultado
            };
        }
        // não encaixou: devolve para o fundo do monte (início do array)
        this.pecasDisponiveis.unshift(this.pecaAtual);
        // Atualiza próxima peça (mantém topo visível)
        this.pecaProxima = this.pecasDisponiveis[this.pecasDisponiveis.length - 1] || null;
        this.pecaAtual = null;
        this.alternarJogador();
        return {
            sucesso: false,
            mensagem: `Peça não se encaixa do ${posicao}. Voltou para o conjunto.`
        };
    }

    // Mantém compatibilidade com a UI existente
    tentarEncaixarDoInicio() { return this.tentarEncaixar('inicio'); }
    tentarEncaixarDoFim() { return this.tentarEncaixar('fim'); }
    
    // Alternar jogador
    alternarJogador() {
        this.jogadorAtual = this.jogadorAtual === 1 ? 2 : 1;
    }
    
    // Extremos atuais do tabuleiro (cabeças esquerda e direita)
    obterExtremos() {
        if (this.tabuleiro.tamanho === 0) {
            return { esquerda: null, direita: null };
        }
        return {
            esquerda: this.tabuleiro.inicio.peca.esquerda,
            direita: this.tabuleiro.fim.peca.direita
        };
    }

    // Verificadores de jogada para a peça atual
    podeEncaixarInicio() {
        if (!this.pecaAtual) return false;
        if (this.tabuleiro.tamanho === 0) return true;
        const { esquerda } = this.obterExtremos();
        return this.pecaAtual.esquerda === esquerda || this.pecaAtual.direita === esquerda;
    }

    podeEncaixarFim() {
        if (!this.pecaAtual) return false;
        if (this.tabuleiro.tamanho === 0) return true;
        const { direita } = this.obterExtremos();
        return this.pecaAtual.esquerda === direita || this.pecaAtual.direita === direita;
    }

    // Há alguma peça no monte que encaixa?
    existePecaQueEncaixa() {
        if (this.tabuleiro.tamanho === 0) return this.pecasDisponiveis.length > 0;
        const { esquerda, direita } = this.obterExtremos();
        for (const p of this.pecasDisponiveis) {
            if (p.esquerda === esquerda || p.direita === esquerda || p.esquerda === direita || p.direita === direita) {
                return true;
            }
        }
        return false;
    }

    // Verificar se o jogo acabou
    verificarFimJogo() {
        if (!this.jogoAtivo) return true;
        // Acaba se não há mais peças no monte
        if (this.pecasDisponiveis.length === 0 && this.pecaAtual === null) return true;
        // Jogo fechado: sem peça atual e nenhuma do monte encaixa nos extremos
        if (!this.pecaAtual && !this.existePecaQueEncaixa()) return true;
        // Limite de rodadas, se configurado
        if (this.limiteRodadas !== null && this.rodadaAtual >= this.limiteRodadas) return true;
        return false;
    }
    
    // Obter vencedor
    obterVencedor() {
        if (this.placar.jogador1 > this.placar.jogador2) {
            return "Jogador 1";
        } else if (this.placar.jogador2 > this.placar.jogador1) {
            return "Jogador 2";
        } else {
            return "Empate";
        }
    }
    
    // Obter informações do jogo
    obterInfoJogo() {
        return {
            jogadorAtual: this.jogadorAtual,
            placar: this.placar,
            pecasDisponiveis: this.pecasDisponiveis.length,
            pecasRetiradas: this.pecasRetiradas.length,
            tabuleiro: this.tabuleiro.toString(),
            pecaAtual: this.pecaAtual ? this.pecaAtual.toString() : "Nenhuma",
            pecaProxima: this.pecaProxima ? this.pecaProxima.toString() : "Nenhuma",
            jogoAtivo: this.jogoAtivo,
            modoSimulacao: this.modoSimulacao,
            logs: this.logs.slice(),
            rodadaAtual: this.rodadaAtual,
            limiteRodadas: this.limiteRodadas
        };
    }
    
    // Simular jogada automática
    simularJogada() {
        if (!this.jogoAtivo || this.pecasDisponiveis.length === 0) {
            return { sucesso: false, mensagem: "Jogo não está ativo ou não há peças disponíveis" };
        }
        
        // Retirar peça se necessário
        if (!this.pecaAtual) {
            this.retirarPeca();
        }
        
        // Escolher aleatoriamente entre início e fim
        const escolha = Math.random() < 0.5 ? 'inicio' : 'fim';
        return this.tentarEncaixar(escolha);
    }

    // Passar a vez: se a peça atual não encaixa em nenhum extremo, devolve ao monte e passa turno
    passarVez() {
        if (!this.jogoAtivo) {
            return { sucesso: false, mensagem: 'Jogo não está ativo' };
        }
        if (!this.pecaAtual) {
            return { sucesso: false, mensagem: 'Nenhuma peça para passar' };
        }
        const podeInicio = this.podeEncaixarInicio();
        const podeFim = this.podeEncaixarFim();
        if (podeInicio || podeFim) {
            return { sucesso: false, mensagem: 'A peça atual pode ser jogada' };
        }
        // devolve a peça ao fundo do monte (início do array para manter topo no fim)
        this.pecasDisponiveis.unshift(this.pecaAtual);
        // registrar log de passe (sem pontos)
        this.rodadaAtual++;
        this._registrarLog({
            rodada: this.rodadaAtual,
            jogador: this.jogadorAtual,
            peca: this.pecaAtual,
            direcao: 'passar',
            pontos: this.placar[`jogador${this.jogadorAtual}`]
        });
        this.pecaAtual = null;
        // atualiza próxima peça (topo é o fim do array)
        this.pecaProxima = this.pecasDisponiveis[this.pecasDisponiveis.length - 1] || null;
        this.alternarJogador();
        return { sucesso: true, mensagem: 'Jogada passada. Próximo jogador irá puxar.' };
    }

    _registrarLog({ rodada, jogador, peca, direcao, pontos, pecaEsq, pecaDir }) {
        this.logs.push({
            rodada,
            jogador,
            peca: peca ? peca.toString() : '—',
            direcao,
            pontos,
            pecaEsq: typeof pecaEsq === 'number' ? pecaEsq : null,
            pecaDir: typeof pecaDir === 'number' ? pecaDir : null
        });
    }
}
