// ===== MODO JOGAR: CARA OU COROA (SORTEIO DE BOLA E CAMPO) =====
(function () {
  'use strict';

  let seqInstancia = 0;

  function obterMoedaMod() {
    return (typeof window !== 'undefined' && window.JogarSorteioMoeda) || {};
  }

  function tr(chave, fallback) {
    const m = obterMoedaMod();
    if (typeof m.tr === 'function') return m.tr(chave, fallback);
    const fn = (typeof window !== 'undefined' && typeof window.t === 'function')
      ? window.t : (typeof t === 'function' ? t : null);
    const v = fn ? fn(chave) : '';
    return (v && v !== chave) ? v : fallback;
  }

  const escHtml = s => (typeof esc === 'function' ? esc(s == null ? '' : s) : (typeof obterMoedaMod().escHtml === 'function' ? obterMoedaMod().escHtml(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')));

  function detectarMoeda(opts) {
    const m = obterMoedaMod();
    return typeof m.detectarMoeda === 'function' ? m.detectarMoeda(opts) : null;
  }

  function desenharFaceMoedaSvg(spec, face, uid) {
    const m = obterMoedaMod();
    return typeof m.desenharFaceMoedaSvg === 'function' ? m.desenharFaceMoedaSvg(spec, face, uid) : '';
  }

  // Lógica pura do sorteio (útil também para testes automatizados)
  function resolverSorteio(escolha, moeda, opcaoEu, ladoEu, escolhaAdv, ladoAdv) {
    const face = moeda === 'coroa' ? 'coroa' : 'cara';
    const ganhou = escolha === face;
    if (ganhou) {
      if (opcaoEu === 'bola') {
        return { ganhou: true, face, escolhaAdv: 'campo', ladoMeu: ladoAdv === -1 ? -1 : 1, saidaInicial: 0 };
      }
      return { ganhou: true, face, escolhaAdv: 'bola', ladoMeu: ladoEu === -1 ? -1 : 1, saidaInicial: 1 };
    }
    const advOpt = escolhaAdv === 'campo' ? 'campo' : 'bola';
    return {
      ganhou: false,
      face,
      escolhaAdv: advOpt,
      ladoMeu: ladoAdv === -1 ? -1 : 1,
      saidaInicial: advOpt === 'bola' ? 1 : 0
    };
  }

  function montar(container, cfg) {
    if (!container) return null;
    const opts = cfg || {};
    const onConcluir = typeof opts.onConcluir === 'function' ? opts.onConcluir : () => {};
    const rand = typeof opts.random === 'function' ? opts.random : Math.random;
    const timers = new Set();
    const uid = `jg-m-${++seqInstancia}`;
    let encerrado = false;
    let etapa = 'moeda'; // 'moeda' | 'girando' | 'opcao' | 'lado' | 'resumo'
    let resultadoPendente = null;
    let specMoeda = detectarMoeda(opts);

    const agendar = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); if (!encerrado) fn(); }, ms);
      timers.add(id);
      return id;
    };

    const el = document.createElement('div');
    el.className = 'jg-sorteio-overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML =
      `<div class="jg-sorteio-card">` +
        `<div class="jg-sorteio-topo">` +
          `<h3 class="jg-sorteio-tit">${escHtml(tr('jogar.sorteioTitulo', 'Cara ou Coroa'))}</h3>` +
          `<p class="jg-sorteio-sub" data-el="sub">${escHtml(tr('jogar.sorteioSub', 'Escolha um lado da moeda antes do pontapé inicial'))}</p>` +
        `</div>` +
        `<div class="jg-moeda-palco" data-el="palco">` +
          `<div class="jg-moeda-sombra" data-el="sombra" aria-hidden="true"></div>` +
          `<div class="jg-moeda-arremesso" data-el="arremesso">` +
            `<div class="jg-moeda" data-el="moeda">` +
              `<div class="jg-moeda-borda jg-moeda-borda-1" aria-hidden="true"></div>` +
              `<div class="jg-moeda-borda jg-moeda-borda-2" aria-hidden="true"></div>` +
              `<div class="jg-moeda-borda jg-moeda-borda-3" aria-hidden="true"></div>` +
              `<div class="jg-moeda-face jg-moeda-cara" data-el="face-cara"></div>` +
              `<div class="jg-moeda-face jg-moeda-coroa" data-el="face-coroa"></div>` +
            `</div>` +
          `</div>` +
          `<div class="jg-moeda-badge" data-el="moeda-badge"></div>` +
        `</div>` +
        `<div class="jg-sorteio-status" data-el="status" aria-live="polite"></div>` +
        `<div class="jg-sorteio-acoes" data-el="acoes"></div>` +
      `</div>`;

    container.appendChild(el);
    const elSub = el.querySelector('[data-el="sub"]');
    const elPalco = el.querySelector('[data-el="palco"]');
    const elArremesso = el.querySelector('[data-el="arremesso"]');
    const elMoeda = el.querySelector('[data-el="moeda"]');
    const elFaceCara = el.querySelector('[data-el="face-cara"]');
    const elFaceCoroa = el.querySelector('[data-el="face-coroa"]');
    const elMoedaBadge = el.querySelector('[data-el="moeda-badge"]');
    const elStatus = el.querySelector('[data-el="status"]');
    const elAcoes = el.querySelector('[data-el="acoes"]');

    function aplicarVisualMoeda(spec) {
      specMoeda = spec;
      const bordaPrata = spec.estilo === 'prata' || spec.estilo === 'bimet-prata-ouro';
      elMoeda.dataset.metal = bordaPrata ? 'prata' : 'ouro';
      elMoeda.dataset.moeda = spec.codigo;
      elFaceCara.innerHTML = desenharFaceMoedaSvg(spec, 'cara', uid);
      elFaceCoroa.innerHTML = desenharFaceMoedaSvg(spec, 'coroa', uid);
      elMoedaBadge.innerHTML =
        `<span class="jg-moeda-badge-val">${escHtml(spec.rotuloValor)}</span>` +
        `<span class="jg-moeda-badge-sep" aria-hidden="true">·</span>` +
        `<span class="jg-moeda-badge-nome">${escHtml(spec.nome)}</span>`;
    }

    aplicarVisualMoeda(specMoeda);

    const onMudarMoeda = () => {
      if (encerrado || etapa !== 'moeda') return;
      aplicarVisualMoeda(detectarMoeda(opts));
    };

    function concluir(res) {
      if (encerrado) return;
      destruir();
      onConcluir(res);
    }

    function mostrarBotoes(lista) {
      elAcoes.innerHTML = lista.map((b, i) =>
        `<button type="button" class="jg-sorteio-btn ${b.cls || ''}" data-opt="${escHtml(b.id)}">` +
          `<span class="jg-sorteio-btn-topo"><kbd>${i + 1}</kbd><b>${escHtml(b.titulo)}</b></span>` +
          (b.desc ? `<small>${escHtml(b.desc)}</small>` : '') +
        `</button>`
      ).join('');
    }

    function irParaEscolhaMoeda() {
      etapa = 'moeda';
      elSub.textContent = tr('jogar.sorteioSub', 'Escolha um lado da moeda antes do pontapé inicial');
      elStatus.textContent = '';
      elStatus.className = 'jg-sorteio-status';
      elPalco.classList.remove('girando', 'pousou');
      elPalco.classList.add('repouso');
      mostrarBotoes([
        { id: 'cara', titulo: tr('jogar.cara', 'Cara'), cls: 'prim' },
        { id: 'coroa', titulo: tr('jogar.coroa', 'Coroa'), cls: 'sec' }
      ]);
    }

    function irParaEscolhaOpcao() {
      etapa = 'opcao';
      elSub.textContent = tr('jogar.escolherOpcao', 'Escolha bola ou campo');
      elStatus.textContent = tr('jogar.sorteioGanhou', 'Você venceu o sorteio!');
      elStatus.className = 'jg-sorteio-status ganhou';
      mostrarBotoes([
        { id: 'bola', titulo: tr('jogar.escolherBola', 'Bola'), desc: tr('jogar.escolherBolaDesc', 'Você dá a saída no 1º tempo'), cls: 'prim' },
        { id: 'campo', titulo: tr('jogar.escolherCampo', 'Campo'), desc: tr('jogar.escolherCampoDesc', 'Escolha o lado do campo'), cls: 'sec' }
      ]);
    }

    function irParaEscolhaLado() {
      etapa = 'lado';
      elSub.textContent = tr('jogar.escolherLado', 'Escolha o seu lado do campo');
      elStatus.textContent = tr('jogar.escolherCampo', 'Campo');
      elStatus.className = 'jg-sorteio-status ganhou';
      mostrarBotoes([
        { id: 'esq', titulo: tr('jogar.ladoEsquerdo', 'Esquerda (ataca p/ direita)'), cls: 'prim' },
        { id: 'dir', titulo: tr('jogar.ladoDireito', 'Direita (ataca p/ esquerda)'), cls: 'sec' }
      ]);
    }

    function mostrarResumoEIniciar(msgStatus, msgSub, clsStatus, res, esperaMs) {
      etapa = 'resumo';
      resultadoPendente = res;
      elStatus.textContent = msgStatus;
      elStatus.className = `jg-sorteio-status ${clsStatus || ''}`;
      elSub.textContent = msgSub;
      elAcoes.innerHTML = '';
      agendar(() => concluir(res), esperaMs);
    }

    function jogarMoeda(escolha) {
      if (etapa !== 'moeda') return;
      etapa = 'girando';
      const face = rand() < 0.5 ? 'cara' : 'coroa';
      elStatus.textContent = tr('jogar.sorteioGirando', 'Jogando a moeda...');
      elStatus.className = 'jg-sorteio-status girando';
      elAcoes.innerHTML = '';

      elPalco.classList.remove('repouso', 'girando', 'pousou');
      elMoeda.classList.remove('girando-cara', 'girando-coroa', 'parou-cara', 'parou-coroa');
      void elArremesso.offsetWidth;
      elPalco.classList.add('girando');
      elMoeda.classList.add(face === 'cara' ? 'girando-cara' : 'girando-coroa');

      agendar(() => {
        elPalco.classList.remove('girando');
        elPalco.classList.add('pousou');
        elMoeda.classList.remove('girando-cara', 'girando-coroa');
        elMoeda.classList.add(face === 'cara' ? 'parou-cara' : 'parou-coroa');
        if (escolha === face) {
          irParaEscolhaOpcao();
        } else {
          const advOpt = rand() < 0.5 ? 'bola' : 'campo';
          const ladoAdv = rand() < 0.5 ? 1 : -1;
          const res = resolverSorteio(escolha, face, null, null, advOpt, ladoAdv);
          const msgAdv = advOpt === 'bola'
            ? tr('jogar.advEscolheuBola', 'O adversário escolheu a bola — ele dá a saída')
            : tr('jogar.advEscolheuCampo', 'O adversário escolheu o campo — você dá a saída');
          mostrarResumoEIniciar(
            tr('jogar.sorteioPerdeu', 'O adversário venceu o sorteio'),
            msgAdv,
            'perdeu',
            res,
            1550
          );
        }
      }, 1220);
    }

    function escolherOpcao(opt) {
      if (etapa === 'moeda') { jogarMoeda(opt === 'coroa' ? 'coroa' : 'cara'); return; }
      if (etapa === 'opcao') {
        if (opt === 'bola') {
          const ladoAdv = rand() < 0.5 ? 1 : -1;
          const res = resolverSorteio('cara', 'cara', 'bola', null, 'campo', ladoAdv);
          const ladoTxt = res.ladoMeu === 1
            ? tr('jogar.ladoEsquerdo', 'Esquerda (ataca p/ direita)')
            : tr('jogar.ladoDireito', 'Direita (ataca p/ esquerda)');
          mostrarResumoEIniciar(
            tr('jogar.escolherBola', 'Bola'),
            `${tr('jogar.escolherBolaDesc', 'Você dá a saída no 1º tempo')} · ${ladoTxt}`,
            'ganhou',
            res,
            950
          );
        } else {
          irParaEscolhaLado();
        }
        return;
      }
      if (etapa === 'lado') {
        const ladoMeu = opt === 'dir' ? -1 : 1;
        const res = resolverSorteio('cara', 'cara', 'campo', ladoMeu, 'bola', ladoMeu);
        const ladoTxt = ladoMeu === 1
          ? tr('jogar.ladoEsquerdo', 'Esquerda (ataca p/ direita)')
          : tr('jogar.ladoDireito', 'Direita (ataca p/ esquerda)');
        mostrarResumoEIniciar(
          ladoTxt,
          tr('jogar.advEscolheuBola', 'O adversário dá a saída no 1º tempo'),
          'ganhou',
          res,
          750
        );
      }
    }

    const onClick = e => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-opt]') : null;
      if (btn) {
        e.preventDefault();
        escolherOpcao(btn.dataset.opt);
      } else if (etapa === 'resumo' && resultadoPendente) {
        concluir(resultadoPendente);
      }
    };

    const onKeyDown = e => {
      if (encerrado) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Digit1' || e.code === 'Numpad1') {
        const b = elAcoes.querySelectorAll('[data-opt]')[0];
        if (b) { e.preventDefault(); escolherOpcao(b.dataset.opt); }
      } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
        const b = elAcoes.querySelectorAll('[data-opt]')[1];
        if (b) { e.preventDefault(); escolherOpcao(b.dataset.opt); }
      } else if ((e.code === 'Space' || e.code === 'Enter') && etapa === 'resumo' && resultadoPendente) {
        e.preventDefault();
        concluir(resultadoPendente);
      }
    };

    el.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('dtg:moeda-estimativa', onMudarMoeda);
    irParaEscolhaMoeda();

    function destruir() {
      if (encerrado) return;
      encerrado = true;
      for (const id of timers) clearTimeout(id);
      timers.clear();
      el.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('dtg:moeda-estimativa', onMudarMoeda);
      if (el.parentNode) el.parentNode.removeChild(el);
    }

    return { destruir, el };
  }

  window.JogarSorteio = { montar, resolverSorteio, detectarMoeda };
})();
