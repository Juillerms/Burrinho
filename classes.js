const CabecaPeca = {
    BRANCO: 0,
    PIO: 1,
    DUQUE: 2,
    TERNO: 3,
    QUADRA: 4,
    QUINA: 5,
    SENA: 6
};

const EMOJIS_PECAS = {
    0: '⚪', 
    1: '1️⃣', 
    2: '2️⃣', 
    3: '3️⃣', 
    4: '4️⃣', 
    5: '5️⃣', 
    6: '6️⃣' 
};

class Peca {
    constructor(esquerda, direita) {
        this.esquerda = esquerda;
        this.direita = direita;
    }
    
    seEncaixaCom(outraPeca) {
        return this.esquerda === outraPeca.esquerda || 
               this.esquerda === outraPeca.direita ||
               this.direita === outraPeca.esquerda || 
               this.direita === outraPeca.direita;
    }
    
    getCabecas() {
        return [this.esquerda, this.direita];
    }
    
    inverter() {
        const temp = this.esquerda;
        this.esquerda = this.direita;
        this.direita = temp;
        return this;
    }
    
    criarInvertida() {
        return new Peca(this.direita, this.esquerda);
    }
    
    toString() {
        return `[${EMOJIS_PECAS[this.esquerda]}-${EMOJIS_PECAS[this.direita]}]`;
    }
}

class CasaTabuleiro {
    constructor(peca) {
        this.peca = peca;
        this.proximo = null;
        this.anterior = null;
    }
}

class Tabuleiro {
    constructor() {
        this.inicio = null;
        this.fim = null;
        this.tamanho = 0;
    }
    
    incluirDoInicio(peca) {
        // Inserção no início (head) com orientação correta da peça
        if (this.tamanho === 0) {
            const novaCasa = new CasaTabuleiro(peca);
            this.inicio = novaCasa;
            this.fim = novaCasa;
            this.tamanho = 1;
            return 0;
        }
        const esquerdaAtual = this.inicio.peca.esquerda;
        const pecaOrientada = this._orientarParaInicio(peca, esquerdaAtual);
        if (!pecaOrientada) return -1;
        const novaCasa = new CasaTabuleiro(pecaOrientada);
        novaCasa.proximo = this.inicio;
        this.inicio.anterior = novaCasa;
        this.inicio = novaCasa;
        this.tamanho++;
        return 1;
    }
    
    incluirDoFim(peca) {
        // Inserção no fim (tail) com orientação correta da peça
        if (this.tamanho === 0) {
            const novaCasa = new CasaTabuleiro(peca);
            this.inicio = novaCasa;
            this.fim = novaCasa;
            this.tamanho = 1;
            return 0;
        }
        const direitaAtual = this.fim.peca.direita;
        const pecaOrientada = this._orientarParaFim(peca, direitaAtual);
        if (!pecaOrientada) return -1;
        const novaCasa = new CasaTabuleiro(pecaOrientada);
        novaCasa.anterior = this.fim;
        this.fim.proximo = novaCasa;
        this.fim = novaCasa;
        this.tamanho++;
        return 1;
    }
    
    // Helpers de orientação: garantem casamento perfeito das cabeças
    _orientarParaInicio(pecaOriginal, esquerdaAtual) {
        if (pecaOriginal.direita === esquerdaAtual) return pecaOriginal;
        const invertida = pecaOriginal.criarInvertida();
        if (invertida.direita === esquerdaAtual) return invertida;
        return null;
    }
    _orientarParaFim(pecaOriginal, direitaAtual) {
        if (pecaOriginal.esquerda === direitaAtual) return pecaOriginal;
        const invertida = pecaOriginal.criarInvertida();
        if (invertida.esquerda === direitaAtual) return invertida;
        return null;
    }
    
    // Nota: inserção intermediária removida por simplificação; apenas extremos são suportados
    
    toString() {
        if (this.tamanho === 0) {
            return "Tabuleiro vazio";
        }
        
        let resultado = "";
        let atual = this.inicio;
        
        while (atual !== null) {
            resultado += atual.peca.toString();
            if (atual.proximo !== null) {
                resultado += " - ";
            }
            atual = atual.proximo;
        }
        
        return resultado;
    }
    
    debugInversao(peca, posicao) {
        if (this.tamanho === 0) return;
        
        let pecaTabuleiro;
        if (posicao === 'inicio') {
            pecaTabuleiro = this.inicio.peca;
        } else if (posicao === 'fim') {
            pecaTabuleiro = this.fim.peca;
        } else {
            return;
        }
        
        const pecaInvertida = peca.criarInvertida();
        const pecaFinal = this.decidirInversao(peca, pecaInvertida, pecaTabuleiro, posicao);
        
        console.log(`Debug Inversão - Posição: ${posicao}`);
        console.log(`Peça Original: ${peca.toString()}`);
        console.log(`Peça Invertida: ${pecaInvertida.toString()}`);
        console.log(`Peça do Tabuleiro: ${pecaTabuleiro.toString()}`);
        console.log(`Peça Escolhida: ${pecaFinal.toString()}`);
        console.log('---');
    }
}
