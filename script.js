/* ==========================================================================
   >>> CONFIGURAÇÃO DAS FAIXAS DE VALORES DOS SLIDERS (EDITE AQUI) <<<
   ========================================================================== */
const CONFIG_FAIXAS = {
    entrada: {
        min: 0,       // Mínimo em L/s (ex: 0)
        max: 10,      // Máximo em L/s (ex: mude para 100 se quiser 0 a 100 L/s)
        passo: 0.01,  // Precisão ao arrastar o slider
        inicial: 5    // Valor inicial ao abrir a página
    },
    saida: {
        min: 0,       // Mínimo em L/s
        max: 10,      // Máximo em L/s (ex: mude para 100 se quiser 0 a 100 L/s)
        passo: 0.01,  // Precisão ao arrastar o slider
        inicial: 3    // Valor inicial ao abrir a página
    },
    tanque: {
        min: 5000,    // Capacidade mínima em Litros (ex: 5000)
        max: 30000,   // Capacidade máxima em Litros (ex: mude para 50000)
        passo: 500,   // De quanto em quanto sobe ao arrastar
        inicial: 15000 // Capacidade inicial ao abrir a página
    }
};
/* ========================================================================== */

// Elementos visuais do tanque
const barraAgua = document.getElementById('barra-agua');
const jatoAgua = document.getElementById('jato-agua');
const textoPorcentagem = document.getElementById('texto-porcentagem');
const textoLitros = document.getElementById('texto-litros');

// Sliders, inputs, escalas e labels
const sliderEntrada = document.getElementById('slider-entrada');
const sliderSaida = document.getElementById('slider-saida');
const sliderCapacidade = document.getElementById('slider-capacidade');

const inputEntrada = document.getElementById('input-entrada');
const inputSaida = document.getElementById('input-saida');

const labelEntrada = document.getElementById('label-entrada');
const labelSaida = document.getElementById('label-saida');
const labelCapacidade = document.getElementById('label-capacidade');

const escalaEntrada = document.getElementById('escala-entrada');
const escalaSaida = document.getElementById('escala-saida');
const escalaCapacidade = document.getElementById('escala-capacidade');

const btnToggleEntrada = document.getElementById('btn-toggle-entrada');
const btnToggleSaida = document.getElementById('btn-toggle-saida');

// Variáveis de estado da simulação
let entradaAtiva = true;
let saidaAtiva = false;
let litrosAtuais = 1500;
let multiplicadorTempo = 1;
let ultimoTimestamp = performance.now();

/**
 * Aplica automaticamente os limites definidos em CONFIG_FAIXAS nos sliders e textos
 */
function aplicarConfiguracaoFaixas() {
    // 1. Configura Slider de Entrada
    sliderEntrada.min = CONFIG_FAIXAS.entrada.min;
    sliderEntrada.max = CONFIG_FAIXAS.entrada.max;
    sliderEntrada.step = CONFIG_FAIXAS.entrada.passo;
    sliderEntrada.value = CONFIG_FAIXAS.entrada.inicial;
    const meioEntrada = (CONFIG_FAIXAS.entrada.min + CONFIG_FAIXAS.entrada.max) / 2;
    escalaEntrada.innerHTML = `
        <span>${CONFIG_FAIXAS.entrada.min} L/s</span>
        <span>${meioEntrada} L/s</span>
        <span>${CONFIG_FAIXAS.entrada.max} L/s</span>
    `;

    // 2. Configura Slider de Saída
    sliderSaida.min = CONFIG_FAIXAS.saida.min;
    sliderSaida.max = CONFIG_FAIXAS.saida.max;
    sliderSaida.step = CONFIG_FAIXAS.saida.passo;
    sliderSaida.value = CONFIG_FAIXAS.saida.inicial;
    const meioSaida = (CONFIG_FAIXAS.saida.min + CONFIG_FAIXAS.saida.max) / 2;
    escalaSaida.innerHTML = `
        <span>${CONFIG_FAIXAS.saida.min} L/s</span>
        <span>${meioSaida} L/s</span>
        <span>${CONFIG_FAIXAS.saida.max} L/s</span>
    `;

    // 3. Configura Slider de Volume do Tanque
    sliderCapacidade.min = CONFIG_FAIXAS.tanque.min;
    sliderCapacidade.max = CONFIG_FAIXAS.tanque.max;
    sliderCapacidade.step = CONFIG_FAIXAS.tanque.passo;
    sliderCapacidade.value = CONFIG_FAIXAS.tanque.inicial;
    const meioTanque = (CONFIG_FAIXAS.tanque.min + CONFIG_FAIXAS.tanque.max) / 2;
    escalaCapacidade.innerHTML = `
        <span>${CONFIG_FAIXAS.tanque.min.toLocaleString('pt-BR')} L</span>
        <span>${meioTanque.toLocaleString('pt-BR')} L</span>
        <span>${CONFIG_FAIXAS.tanque.max.toLocaleString('pt-BR')} L</span>
    `;
}

function formatarDecimalBR(valor) {
    return Number(valor).toFixed(2).replace('.', ',');
}

function sanitizarVazao(valorBruto, faixaConfig) {
    if (typeof valorBruto === 'string') {
        valorBruto = valorBruto.replace(',', '.').trim();
    }
    let numero = parseFloat(valorBruto);
    if (isNaN(numero)) numero = faixaConfig.min;
    if (numero < faixaConfig.min) numero = faixaConfig.min;
    if (numero > faixaConfig.max) numero = faixaConfig.max;
    return Math.round(numero * 100) / 100;
}

function atualizarCorBarra(slider, corPreenchida) {
    const min = Number(slider.min);
    const max = Number(slider.max);
    const val = Number(slider.value);
    const porcentagem = ((val - min) / (max - min)) * 100;

    slider.style.background = `linear-gradient(90deg, ${corPreenchida} ${porcentagem}%, #2b3e54 ${porcentagem}%)`;
}

function atualizarInterfaceControles(sincronizarInputs = true) {
    const vazaoIn = sanitizarVazao(sliderEntrada.value, CONFIG_FAIXAS.entrada);
    const vazaoOut = sanitizarVazao(sliderSaida.value, CONFIG_FAIXAS.saida);
    const capacidade = Number(sliderCapacidade.value);

    atualizarCorBarra(sliderEntrada, entradaAtiva ? '#0066ff' : '#3b5998');
    atualizarCorBarra(sliderSaida, saidaAtiva ? '#f59e0b' : '#785a28');
    atualizarCorBarra(sliderCapacidade, '#38bdf8');

    if (sincronizarInputs && document.activeElement !== inputEntrada) {
        inputEntrada.value = formatarDecimalBR(vazaoIn);
    }
    if (sincronizarInputs && document.activeElement !== inputSaida) {
        inputSaida.value = formatarDecimalBR(vazaoOut);
    }

    labelEntrada.innerText = entradaAtiva
        ? `${formatarDecimalBR(vazaoIn)} L/s`
        : `0,00 L/s (${formatarDecimalBR(vazaoIn)} L/s)`;

    labelSaida.innerText = saidaAtiva
        ? `${formatarDecimalBR(vazaoOut)} L/s`
        : `0,00 L/s (${formatarDecimalBR(vazaoOut)} L/s)`;

    labelCapacidade.innerText = `${capacidade.toLocaleString('pt-BR')} L`;

    // Ajusta espessura do jato proporcionalmente ao máximo configurado em CONFIG_FAIXAS.entrada.max
    if (entradaAtiva && vazaoIn > 0 && litrosAtuais < capacidade) {
        jatoAgua.classList.add('ativo');
        const proporcaoJato = vazaoIn / CONFIG_FAIXAS.entrada.max;
        const espessura = 10 + (proporcaoJato * 12); // Varia suavemente de 10% até 22%
        jatoAgua.style.width = espessura + '%';
    } else {
        jatoAgua.classList.remove('ativo');
    }
}

function configurarInputDecimal(inputEl, sliderEl, faixaConfig) {
    inputEl.addEventListener('input', () => {
        let texto = inputEl.value.replace(/[^0-9.,]/g, '');
        const separadorMatch = texto.match(/[.,]/);
        if (separadorMatch) {
            const idx = separadorMatch.index;
            const parteInteira = texto.slice(0, idx).replace(/[.,]/g, '');
            const parteDecimal = texto.slice(idx + 1).replace(/[.,]/g, '').slice(0, 2);
            texto = parteInteira + separadorMatch[0] + parteDecimal;
        }
        inputEl.value = texto;

        const valorValidado = sanitizarVazao(texto, faixaConfig);
        sliderEl.value = valorValidado;
        atualizarInterfaceControles(false);
    });

    const finalizarEdicao = () => {
        const valorValidado = sanitizarVazao(inputEl.value, faixaConfig);
        sliderEl.value = valorValidado;
        inputEl.value = formatarDecimalBR(valorValidado);
        atualizarInterfaceControles(true);
    };

    inputEl.addEventListener('blur', finalizarEdicao);
    inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            finalizarEdicao();
            inputEl.blur();
        }
    });
}

function loopSimulacao(agora) {
    const deltaSegundos = ((agora - ultimoTimestamp) / 1000) * multiplicadorTempo;
    ultimoTimestamp = agora;

    const capacidade = Number(sliderCapacidade.value);
    const vazaoEntradaReal = entradaAtiva ? sanitizarVazao(sliderEntrada.value, CONFIG_FAIXAS.entrada) : 0;
    const vazaoSaidaReal = saidaAtiva ? sanitizarVazao(sliderSaida.value, CONFIG_FAIXAS.saida) : 0;

    const vazaoLiquida = vazaoEntradaReal - vazaoSaidaReal;
    litrosAtuais += vazaoLiquida * deltaSegundos;

    if (litrosAtuais < 0) litrosAtuais = 0;
    if (litrosAtuais > capacidade) litrosAtuais = capacidade;

    const porcentagemCheio = (litrosAtuais / capacidade) * 100;

    barraAgua.style.height = porcentagemCheio.toFixed(2) + '%';
    textoPorcentagem.innerText = Math.round(porcentagemCheio) + '%';
    textoLitros.innerText = `${Math.round(litrosAtuais).toLocaleString('pt-BR')} / ${capacidade.toLocaleString('pt-BR')} L`;

    if (porcentagemCheio >= 100 || vazaoEntradaReal <= 0) {
        jatoAgua.classList.remove('ativo');
    } else if (entradaAtiva) {
        jatoAgua.classList.add('ativo');
    }

    requestAnimationFrame(loopSimulacao);
}

function alternarEntrada() {
    entradaAtiva = !entradaAtiva;
    btnToggleEntrada.innerText = entradaAtiva ? 'ON' : 'OFF';
    btnToggleEntrada.classList.toggle('ativo', entradaAtiva);
    atualizarInterfaceControles();
}

function alternarSaida() {
    saidaAtiva = !saidaAtiva;
    btnToggleSaida.innerText = saidaAtiva ? 'ON' : 'OFF';
    btnToggleSaida.classList.toggle('ativo', saidaAtiva);
    atualizarInterfaceControles();
}

function mudarVelocidade(fator, botaoClicado) {
    multiplicadorTempo = fator;
    document.querySelectorAll('.btn-vel').forEach(btn => btn.classList.remove('ativo'));
    botaoClicado.classList.add('ativo');
}

function zerarTanque() {
    litrosAtuais = 0;
}

// Inicialização
aplicarConfiguracaoFaixas();

sliderEntrada.addEventListener('input', () => atualizarInterfaceControles(true));
sliderSaida.addEventListener('input', () => atualizarInterfaceControles(true));
sliderCapacidade.addEventListener('input', () => atualizarInterfaceControles(true));

configurarInputDecimal(inputEntrada, sliderEntrada, CONFIG_FAIXAS.entrada);
configurarInputDecimal(inputSaida, sliderSaida, CONFIG_FAIXAS.saida);

atualizarInterfaceControles(true);
requestAnimationFrame(loopSimulacao);