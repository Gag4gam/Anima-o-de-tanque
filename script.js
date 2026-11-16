const barraAgua = document.getElementById('barra-agua');
const jatoAgua = document.getElementById('jato-agua');
const textoPorcentagem = document.getElementById('texto-porcentagem');
const sliderNivel = document.getElementById('slider-nivel');
const inputNivel = document.getElementById('input-nivel');

let nivelAtual = 0;
let timerJato = null;

function atualizarTanque(valor) {
    let porcentagem = Number(valor);
    if (isNaN(porcentagem)) porcentagem = 0;
    if (porcentagem < 0) porcentagem = 0;
    if (porcentagem > 100) porcentagem = 100;

    // Verifica se o volume está AUMENTANDO
    if (porcentagem > nivelAtual) {
        jatoAgua.classList.add('ativo');

        // Reinicia o temporizador caso o usuário continue subindo o slider
        clearTimeout(timerJato);
        timerJato = setTimeout(() => {
            jatoAgua.classList.remove('ativo');
        }, 650); // Desliga logo após a animação de subida (0.6s) terminar
    } 
    // Se estiver DIMINUINDO, garante que o jato fique desligado
    else if (porcentagem < nivelAtual) {
        clearTimeout(timerJato);
        jatoAgua.classList.remove('ativo');
    }

    // Atualiza o nível armazenado
    nivelAtual = porcentagem;

    // Atualiza a barra e os textos
    barraAgua.style.height = porcentagem + '%';
    textoPorcentagem.innerText = Math.round(porcentagem) + '%';
    sliderNivel.value = porcentagem;
    inputNivel.value = porcentagem;
}

sliderNivel.addEventListener('input', (evento) => {
    atualizarTanque(evento.target.value);
});

inputNivel.addEventListener('input', (evento) => {
    atualizarTanque(evento.target.value);
});

// Inicia o tanque em 25% (acionando o jato na abertura)
atualizarTanque(25);