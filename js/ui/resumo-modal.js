// ===== RESUMO EM IMAGEM: GERAR, COPIAR, BAIXAR E COMPARTILHAR =====
function canvasParaBlob(canvas) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error('Falha ao gerar PNG'));
      }, 'image/png');
    } catch (err) {
      reject(err);
    }
  });
}

async function gerarImagemResumoCarreira() {
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch { /* segue com fontes disponíveis */ }
  }
  _resumoCanvasReal = null;
  _resumoBlobFallback = null;
  _resumoModoTainted = false;

  const dados = coletarDadosResumoImagem();
  const assets = await carregarAssetsResumo(dados, false);
  const canvasReal = desenharPosterCarreira(dados, assets);
  try {
    const blob = await canvasParaBlob(canvasReal);
    return { blob, canvas: canvasReal, dados, fallbackSvg: false, tainted: false };
  } catch {
    // Em protocolo file://, o navegador bloqueia canvas.toBlob() após desenhar imagens locais (canvas tainted).
    // Mantemos o canvasReal com os escudos e taças reais para exibição fiel e cópia/salvamento pelo menu de contexto,
    // gerando a versão SVG apenas como fallback explícito de download.
    _resumoCanvasReal = canvasReal;
    _resumoModoTainted = true;
    const assetsSvg = await carregarAssetsResumo(dados, true);
    const canvasSvg = desenharPosterCarreira(dados, assetsSvg);
    const blobSvg = await canvasParaBlob(canvasSvg);
    _resumoBlobFallback = blobSvg;
    return { blob: blobSvg, canvas: canvasReal, dados, fallbackSvg: true, tainted: true };
  }
}

async function copiarBlobImagem(blob) {
  // Evita copiar silenciosamente a versão SVG simplificada quando o canvas real foi bloqueado em file://
  if (!blob || (_resumoModoTainted && blob === _resumoBlobFallback)) return false;
  if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') return false;
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}

function baixarBlobImagem(blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivoCarreira();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}

const ICO_COMPARTILHAR_IMG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';

async function compartilharBlobImagem(blob, opcoes = {}) {
  if (!blob) return { ok: false, metodo: 'nenhum', cancelado: false, mensagem: '' };
  const ehFile = typeof location !== 'undefined' && location.protocol === 'file:';
  const bloqueadoPorTaint = _resumoModoTainted && blob === _resumoBlobFallback;
  const nomeArquivo = opcoes.nomeArquivo || nomeArquivoCarreira();
  const tituloJogo = trTxt('jogo.titulo', 'Do Terrão à Glória');
  const title = opcoes.title || (E?.j?.nome ? `${E.j.nome} · ${tituloJogo}` : tituloJogo);
  const text = opcoes.text || gerarTextoResumoCarreira();

  // 1) Web Share API com arquivo PNG
  if (!ehFile && !bloqueadoPorTaint
      && typeof File !== 'undefined'
      && typeof navigator !== 'undefined'
      && typeof navigator.share === 'function'
      && typeof navigator.canShare === 'function') {
    try {
      const file = new File([blob], nomeArquivo, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title, text });
        return {
          ok: true,
          metodo: 'share',
          cancelado: false,
          mensagem: trTxt('resumo.compartilhadoSucesso', 'Imagem compartilhada com sucesso!')
        };
      }
    } catch (err) {
      if (err && (err.name === 'AbortError' || err.code === 20)) {
        return { ok: false, metodo: 'share', cancelado: true, mensagem: '' };
      }
      // Outras falhas caem no fallback inteligente abaixo
    }
  }

  // 2) Fallback 1: copiar imagem PNG para a área de transferência
  if (!ehFile && !bloqueadoPorTaint
      && typeof navigator !== 'undefined'
      && navigator.clipboard?.write
      && typeof ClipboardItem !== 'undefined') {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return {
        ok: true,
        metodo: 'clipboard',
        cancelado: false,
        mensagem: trTxt(
          'resumo.compartilharFallbackClipboard',
          'Seu navegador não suporta compartilhamento direto de arquivos. A imagem PNG foi copiada para a área de transferência — cole (Ctrl+V) onde quiser compartilhar!'
        )
      };
    } catch {
      // Segue para fallback de download automático
    }
  }

  // 3) Fallback 2: download automático do PNG + mensagem amigável
  baixarBlobImagem(blob);
  return {
    ok: true,
    metodo: 'download',
    cancelado: false,
    mensagem: trTxt(
      'resumo.compartilharFallbackDownload',
      'Compartilhamento direto indisponível neste navegador. Baixamos a imagem ({arquivo}) automaticamente para você anexar e compartilhar!',
      { arquivo: nomeArquivo }
    )
  };
}

async function compartilharImagemResumoCarreira(opcoes = {}) {
  const blob = _resumoImgBlob || (await gerarImagemResumoCarreira()).blob;
  return compartilharBlobImagem(blob, opcoes);
}

// ---------- modal de visualização & exportação ----------
function fecharModalResumoImagem() {
  const modal = document.getElementById('resumo-img-modal');
  if (modal) modal.remove();
  if (_resumoModalEsc) {
    document.removeEventListener('keydown', _resumoModalEsc);
    _resumoModalEsc = null;
  }
  if (_resumoImgUrl) {
    URL.revokeObjectURL(_resumoImgUrl);
    _resumoImgUrl = null;
  }
  _resumoImgBlob = null;
  _resumoCanvasReal = null;
  _resumoBlobFallback = null;
  _resumoModoTainted = false;
}

function abrirModalResumoImagem(blob, statusMsg, copiou) {
  const canvasReal = _resumoCanvasReal;
  const blobFallback = _resumoBlobFallback;
  const modoTainted = _resumoModoTainted && !!canvasReal && blob === blobFallback;

  fecharModalResumoImagem();
  _resumoImgBlob = blob;
  _resumoCanvasReal = modoTainted ? canvasReal : null;
  _resumoBlobFallback = modoTainted ? blobFallback : null;
  _resumoModoTainted = modoTainted;
  if (!modoTainted && blob) _resumoImgUrl = URL.createObjectURL(blob);

  const modal = document.createElement('div');
  modal.id = 'resumo-img-modal';
  modal.className = 'resumo-modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', trTxt('resumo.modalAria', 'Imagem do resumo da carreira'));

  const podeCopiarImg = !modoTainted && !!(navigator.clipboard?.write && typeof ClipboardItem !== 'undefined');
  const msgFinal = modoTainted
    ? trTxt(
        'resumo.avisoFileProtocol',
        'Pôster gerado com escudos e taças reais! Por estar aberto via arquivo local (file://), o navegador bloqueia a exportação automática: clique com o botão direito na imagem e escolha "Copiar imagem" ou "Salvar imagem como..." (ou abra via servidor local, ex.: python -m http.server 8000).'
      )
    : statusMsg;
  const lblBaixar = modoTainted
    ? trTxt('resumo.baixarSimplificado', 'Baixar PNG (ícones simplificados)')
    : trTxt('resumo.baixarPng', 'Baixar PNG');
  const lblCompartilhar = trTxt('resumo.compartilharImagem', 'Compartilhar imagem');

  modal.innerHTML = `
    <div class="resumo-modal">
      <div class="resumo-modal-topo">
        <div>
          <span class="sub-etiqueta">${esc(trTxt('resumo.modalSubtitulo', 'Resumo da Carreira em Imagem'))}</span>
          <h2>${esc(E.j.nome)}</h2>
        </div>
        <button type="button" class="btn-sec btn-fechar-modal" data-m="fechar" aria-label="${esc(trTxt('comum.fechar', 'Fechar'))}">${esc(trTxt('comum.fechar', 'Fechar'))}</button>
      </div>
      <p class="resumo-modal-status ${copiou && !modoTainted ? 'ok' : ''}" id="resumo-modal-status">${esc(msgFinal)}</p>
      <div class="resumo-modal-palco">
        ${modoTainted ? '' : `<img src="${_resumoImgUrl}" alt="${esc(trTxt('resumo.posterAlt', 'Pôster com o resumo da carreira de {nome}', { nome: E.j.nome }))}">`}
      </div>
      <div class="resumo-modal-acoes">
        <button type="button" class="btn-compartilhar-img" data-m="compartilhar">${ICO_COMPARTILHAR_IMG}<span>${esc(lblCompartilhar)}</span></button>
        <button type="button" class="${modoTainted ? 'btn-sec' : 'btn-primario'}" data-m="baixar">${esc(lblBaixar)}</button>
        ${podeCopiarImg ? `<button type="button" class="btn-sec" data-m="copiar-img">${esc(trTxt('resumo.copiarImagem', 'Copiar imagem'))}</button>` : ''}
        <button type="button" class="btn-sec" data-m="copiar-txt">${esc(trTxt('resumo.copiarTexto', 'Copiar em texto'))}</button>
      </div>
    </div>`;

  if (modoTainted && canvasReal) {
    canvasReal.setAttribute('role', 'img');
    canvasReal.setAttribute('aria-label', trTxt('resumo.posterAlt', 'Pôster com o resumo da carreira de {nome}', { nome: E.j.nome }));
    canvasReal.style.cssText = 'display:block;max-width:100%;height:auto;border-radius:var(--r-sm);border:1px solid var(--borda-forte);';
    const palco = modal.querySelector('.resumo-modal-palco');
    if (palco) palco.appendChild(canvasReal);
  }

  modal.addEventListener('click', async ev => {
    if (ev.target === modal) { fecharModalResumoImagem(); return; }
    const b = ev.target.closest('[data-m]');
    if (!b || b.disabled) return;
    const acao = b.dataset.m;
    const st = modal.querySelector('#resumo-modal-status');
    if (acao === 'fechar') {
      fecharModalResumoImagem();
    } else if (acao === 'compartilhar' && _resumoImgBlob) {
      b.disabled = true;
      try {
        const res = await compartilharBlobImagem(_resumoImgBlob);
        if (!res.cancelado && res.mensagem && st) {
          st.textContent = res.mensagem;
          st.classList.toggle('ok', !!res.ok);
        }
      } finally {
        if (b.isConnected) b.disabled = false;
      }
    } else if (acao === 'baixar' && _resumoImgBlob) {
      baixarBlobImagem(_resumoImgBlob);
      if (st) { st.textContent = trTxt('resumo.downloadIniciado', 'Download iniciado: {arquivo}', { arquivo: nomeArquivoCarreira() }); st.classList.add('ok'); }
    } else if (acao === 'copiar-img' && _resumoImgBlob) {
      const ok = await copiarBlobImagem(_resumoImgBlob);
      if (st) {
        st.textContent = ok
          ? trTxt('resumo.copiadoImgOk', 'Imagem copiada para a área de transferência! Cole onde quiser (Ctrl+V).')
          : trTxt('resumo.copiadoImgErro', 'Seu navegador bloqueou a cópia direta de imagem. Use "Baixar PNG" ou clique com o botão direito na imagem.');
        st.classList.toggle('ok', ok);
      }
    } else if (acao === 'copiar-txt') {
      const txt = gerarTextoResumoCarreira();
      try {
        await navigator.clipboard.writeText(txt);
        if (st) { st.textContent = trTxt('resumo.copiadoTxtOk', 'Resumo em texto copiado para a área de transferência!'); st.classList.add('ok'); }
      } catch {
        if (st) { st.textContent = trTxt('resumo.copiadoTxtErro', 'Não foi possível copiar o texto automaticamente neste navegador.'); st.classList.remove('ok'); }
      }
    }
  });

  _resumoModalEsc = ev => { if (ev.key === 'Escape') fecharModalResumoImagem(); };
  document.addEventListener('keydown', _resumoModalEsc);
  document.body.appendChild(modal);
}
