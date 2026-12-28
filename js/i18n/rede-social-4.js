// ===== i18n: REDE SOCIAL — PERFIS E TEMPLATES (ja, ar) =====
(function () {
  if (typeof RS_PERFIS_I18N === 'undefined' || typeof RS_TEMPLATES_I18N === 'undefined') return;

  RS_PERFIS_I18N.ja = {
    torcedor: [
      { nome: 'ゴール裏速報', handle: '@goalura_jp', verificado: false, cor: '#1656b8' },
      { nome: '蹴球サポ太郎', handle: '@shukyu_taro', verificado: false, cor: '#0e7040' },
      { nome: 'みさき＠スタジアム', handle: '@misaki_stad', verificado: false, cor: '#921b54' },
      { nome: 'ハーフタイム談義', handle: '@halftime_jp', verificado: false, cor: '#0a685e' }
    ],
    corneteiro: [
      { nome: '辛口サッカー評', handle: '@karakuchi_fc', verificado: false, cor: '#b41f28' },
      { nome: 'ソファ監督', handle: '@sofacantoku', verificado: false, cor: '#9a4700' },
      { nome: '徹底検証フットボール', handle: '@kensho_ftbl', verificado: false, cor: '#334155' }
    ],
    rival: [
      { nome: 'ライバル観測隊', handle: '@rivalwatch_jp', verificado: false, cor: '#921b54' },
      { nome: 'アウェイスタンド', handle: '@awaystand_jp', verificado: false, cor: '#b41f28' }
    ],
    jornalista: [
      { nome: '佐藤健太・移籍担当', handle: '@kenta_transfers', verificado: true, cor: '#1656b8' },
      { nome: '高橋美穂・スポーツ', handle: '@miho_sports_tv', verificado: true, cor: '#0a685e' },
      { nome: 'フットボール速報局', handle: '@ftbl_sokuho', verificado: true, cor: '#0e7040' }
    ],
    fofoca: [
      { nome: '週刊ピッチ裏', handle: '@pitchura_vip', verificado: true, cor: '#921b54' },
      { nome: '深夜パパラッチ', handle: '@shinya_paps', verificado: false, cor: '#562c8f' },
      { nome: 'ロッカー室リーク', handle: '@locker_leak_jp', verificado: false, cor: '#b41f28' }
    ]
  };

  RS_TEMPLATES_I18N.ja = {
    elogio_show: [
      '{jogador}が完全に異次元！{adv}戦{placar}、まさに圧巻のショーだった。',
      '代表監督見てるか！？{adv}戦で評価{nota}、{jogador}が止まらない！',
      '{clube}での{jogador}の出来が凄すぎる。次の移籍市場で引き抜かれそう…。',
      '{comp}の舞台で{jogador}が批判を完全に黙らせた！最高のパフォーマンス。'
    ],
    elogio_show_gol: [
      '鉄壁の守護神！{jogador}が{adv}の猛攻をシャットアウト。評価{nota}は当然！',
      '{jogador}の神セーブ連発で{clube}を救った！{adv}戦のMVP間違いなし！'
    ],
    elogio_bom: [
      '{clube}の{jogador}、今日も安定した好プレー。{adv}相手にも落ち着いていた。',
      '{jogador}がまた堅実な出来（評価{nota}）。{clube}での成長がはっきり見える。'
    ],
    corneta_pesada: [
      '{adv}戦の{jogador}は完全に空気だった。パスミス連発で厳しすぎる…。',
      'これで評価{nota}かよ。{clube}が苦しんでいるのに{jogador}に気迫が見えない。',
      '大一番で消える癖が治らない。{clube}サポの我慢も限界だぞ、{jogador}！'
    ],
    corneta_pesada_gol: [
      '今日の{jogador}は不安定すぎた。{adv}のシュートが毎回怖くて仕方ない…。',
      '{adv}戦で評価{nota}は厳しい。{clube}は新GK獲得を本気で考えるべき。'
    ],
    corneta_leve: [
      '今日の{jogador}は{adv}相手に少し精彩を欠いたな。前半は特に重かった。',
      '{clube}の{jogador}、今日は無難すぎた。{comp}ではもっと仕掛けが欲しい。'
    ],
    ausente_banco: [
      '{jogador}が{adv}戦でまたベンチ…。戦術的判断か、{clube}内で何かあったのか？',
      'スタンドは{jogador}投入を望んでいたのに出番なし。監督の意図が読めない。'
    ],
    ausente_lesao: [
      'この大事な時期に{jogador}負傷離脱は痛い…。一日も早い復帰を祈る！',
      '{adv}戦、{jogador}不在の穴は大きかった。焦らずしっかり治してほしい。'
    ],
    temporada_elogio: [
      '{clube}で歴史的シーズン！{jogador}は{gols}得点・平均{nota}、生涯契約を！',
      '{ano}年の{clube}を背負ったのは間違いなく{jogador}。世代屈指のタレント！'
    ],
    temporada_corneta: [
      '今年の{jogador}は話題先行で結果が伴わず。平均{nota}に{clube}サポも落胆。',
      '忘れたいシーズンになった{jogador}。クラブハウス前でも厳しい声が飛んだ。'
    ],
    clube_vitoria: [
      '{clube}最高！！{adv}に{placar}快勝、スタジアム全体が揺れた！',
      '{comp}で{clube}が堂々の勝利（{placar}）！現地観戦して本当に良かった！'
    ],
    clube_empate: [
      '{adv}戦は悔しいドロー（{placar}）。{clube}は決定機を逃しすぎた…。',
      '{adv}相手に勝ち点1（{placar}）。ただ{clube}は最後の精度を上げないと。'
    ],
    clube_derrota: [
      '{adv}に{placar}完敗は情けない。{clube}のフロントは今すぐ危機感を持て！',
      '{clube}に危機到来。{comp}で{adv}にこの負け方は受け入れられない。'
    ],
    rival_secando: [
      '{clube}が{adv}に{placar}で負けるのを見るのは最高だな😂 この調子で頼む！',
      '昨日まで強気だった{clube}サポどこ行った？{adv}が見事に黙らせたな。'
    ],
    clube_titulo: [
      '優勝だーー！！{clube}がタイトル獲得、今夜は眠れない！！🏆',
      '新たな歴史が刻まれた！{clube}が{comp}を堂々制覇！'
    ],
    clube_eliminacao: [
      '{adv}に敗れ{clube}無念の敗退。ロッカー室もスタンドも重い空気…。',
      '{comp}での戦いが終了。{adv}戦の敗退は今週ずっと議論になりそうだ。'
    ],
    clube_crise_ano: [
      '{clube}にとって悪夢のシーズン。編成も体制も抜本的な見直しが必須！',
      'シーズン終了後、{clube}練習場前に抗議の横断幕。不穏な空気が漂う。'
    ],
    mundo_mercado: [
      '🚨 移籍速報：{clubeDestino}が{clubeOrigem}の{outroJogador}獲得へ{valor}規模で交渉開始！',
      '✍️ 個人合意間近：{outroJogador}は{clubeDestino}と条件面で大筋合意。残るはクラブ間交渉。',
      '💰 大型オファー：{clubeDestino}が{clubeOrigem}の主力{outroJogador}へ{valor}を準備。',
      '🔄 移籍ドラマ：{clubeOrigem}と{clubeDestino}が{outroJogador}をめぐり巨額交渉中。',
      '👀 スカウト視察：{clubeDestino}関係者が{outroJogador}（{clubeOrigem}）を高評価。',
      '💣 急展開：{outroJogador}が{clubeOrigem}との契約延長を保留、{clubeDestino}が急接近！',
      '✈️ 空港で目撃：{outroJogador}が無言で搭乗、{clubeDestino}移籍の噂が一気に過熱！'
    ],
    mundo_fofoca: [
      '🔥 深夜スクープ：{outroJogador}（{clubeOrigem}）が深夜3時にVIPクラブから出てくる姿を激写され炎上！',
      '💥 場外スキャンダル：流出したスクショをめぐり{outroJogador}（{clubeOrigem}）が大炎上。',
      '💔 破局報道：VIP席での目撃情報後、{outroJogador}のパートナーが写真を全削除。',
      '🎙️ 音声流出：{outroJogador}の代理人が{clubeOrigem}監督を批判。クラブが緊急会議へ！',
      '🚁 ヘリ遅刻騒動：{outroJogador}が{clubeOrigem}練習にヘリで40分遅刻。ベテラン陣が激怒。',
      '🍾 秘密パーティー：{clubeOrigem}大敗の夜に{outroJogador}が朝5時までパーティー。警察沙汰に。',
      '🥊 練習場で衝突：{clubeOrigem}の練習が{outroJogador}とDFの激しい口論で中断。',
      '⚖️ 法廷トラブル：{outroJogador}（{clubeOrigem}）がピッチ外の巨額訴訟で話題に。',
      '📱 SNS誤爆：{outroJogador}が自チーム監督批判にいいね→「乗っ取られた」と弁明も総ツッコミ。',
      '🚨 空港でブーイング：敗戦後に笑顔でユニ交換した{outroJogador}に{clubeOrigem}サポが激怒。',
      '🤑 サウジ巨額オファー：年俸3倍・豪邸・専用機付きで{outroJogador}獲得に動くとの噂。'
    ],
    lei_ex_comemorar_ex: [
      'リスペクトのかけらもない！{clubeEx}相手に派手に喜ぶなんて失望したぞ、{jogador}！',
      '{clubeEx}のスタジアムに二度と戻るな、{jogador}。サポーターは忘れない！'
    ],
    lei_ex_comemorar_atual: [
      '最高だ{jogador}！！古巣{clubeEx}からゴールを奪い{clubeAtual}のエンブレムを叩いた！！',
      'それでいいんだ{jogador}！今は{clubeAtual}の選手、全力で喜んでくれ！'
    ],
    lei_ex_respeito_ex: [
      'さすが{jogador}！{clubeEx}戦でゴール後も両手を挙げて喜ばず。スタンドから拍手！',
      '品格を示した{jogador}。{clubeEx}への敬意を忘れない姿に感動した。'
    ],
    lei_ex_respeito_atual_ok: [
      '{clubeEx}への配慮を見せた{jogador}、大人だな。{clubeAtual}に勝ち点をもたらせば十分！',
      '{clubeAtual}での見事な一撃と{clubeEx}への敬意。これぞビッグプレーヤー。'
    ],
    lei_ex_respeito_atual_critica: [
      '{clubeEx}に遠慮してる場合か、{jogador}？今は{clubeAtual}のために全力で喜べよ！',
      '{clubeAtual}のユニを着て{clubeEx}に謝る仕草…スタンドからは不満の声が上がった。'
    ],
    lei_ex_reconciliou: [
      '🤝 和解成立：{jogador}が{clubeEx}サポーターへ公に謝罪し、緊張が和らいだ。',
      '関係修復：{clubeEx}ファンも{jogador}の誠意ある行動を受け入れた模様。'
    ],
    lei_ex_vetado: [
      '🚫 復帰拒絶：{clubeEx}のサポーター団体が{jogador}の再加入反対を声明で表明。',
      '時すでに遅し：{clubeEx}ゴール裏では{jogador}への反発が根強い。'
    ],
    lei_ex_imprensa: [
      '⚡ 古巣戦が議論呼ぶ：{clubeEx}戦での{jogador}の振る舞いに両サポの意見が真っ二つ。',
      '📺 大反響：{jogador}、{clubeAtual}、{clubeEx}をめぐる一幕が今日のトップ話題に。'
    ],
    inicial_clube: ['今季の{clube}への期待は最高潮！噛み合えばタイトル争いも夢じゃない。'],
    inicial_jogador: ['今季{clube}で注目の{jogador}。サポーターとメディアの視線が集中している。'],
    resumo_clube_neutro: ['{clube}の中間総括：{fasePos}。サポーターからはすでに補強を求める声。']
  };

  RS_PERFIS_I18N.ar = {
    torcedor: [
      { nome: 'صوت المدرج', handle: '@sawt_almodaraj', verificado: false, cor: '#1656b8' },
      { nome: 'مجلس الكرة', handle: '@majlis_kora', verificado: false, cor: '#0e7040' },
      { nome: 'سارة من الملعب', handle: '@sara_stadium', verificado: false, cor: '#921b54' },
      { nome: 'خالد الكروي', handle: '@khaled_ftbl', verificado: false, cor: '#0a685e' }
    ],
    corneteiro: [
      { nome: 'محلل الكنبة', handle: '@couch_analyst_ar', verificado: false, cor: '#b41f28' },
      { nome: 'بلا مجاملة FC', handle: '@no_filter_ar', verificado: false, cor: '#9a4700' },
      { nome: 'محكمة الملاعب', handle: '@pitch_court_ar', verificado: false, cor: '#334155' }
    ],
    rival: [
      { nome: 'مدرج الخصم', handle: '@rival_stand_ar', verificado: false, cor: '#921b54' },
      { nome: 'راصد المنافسين', handle: '@rival_watch_ar', verificado: false, cor: '#b41f28' }
    ],
    jornalista: [
      { nome: 'طارق المنصور · انتقالات', handle: '@tarek_transfers', verificado: true, cor: '#1656b8' },
      { nome: 'نورة العلي · رياضة', handle: '@noura_sports_tv', verificado: true, cor: '#0a685e' },
      { nome: 'عاجل الملاعب', handle: '@ajel_malaeb', verificado: true, cor: '#0e7040' }
    ],
    fofoca: [
      { nome: 'كواليس النجوم', handle: '@kawalees_vip', verificado: true, cor: '#921b54' },
      { nome: 'عدسة الليل', handle: '@night_lens_ar', verificado: false, cor: '#562c8f' },
      { nome: 'أسرار غرفة الملابس', handle: '@locker_secrets', verificado: false, cor: '#b41f28' }
    ]
  };

  RS_TEMPLATES_I18N.ar = {
    elogio_show: [
      'أداء استثنائي من {jogador} اليوم! {placar} أمام {adv} ودرس كروي متكامل.',
      'أين مدرب المنتخب؟ {jogador} خطف تقييم {nota} أمام {adv} بأداء خيالي!',
      'ما يقدمه {jogador} مع {clube} لا يُصدق، صعب جداً الاحتفاظ به في الميركاتو القادم.',
      '{jogador} أسكت جميع المنتقدين اليوم في {comp}!'
    ],
    elogio_show_gol: [
      'سدّ منيع! {jogador} تصدّى لكل شيء أمام {adv} وتقييم {nota} مستحق تماماً!',
      'ليلة تاريخية من {jogador} بين الخشبات الثلاث، أنقذ {clube} مراراً أمام {adv}!'
    ],
    elogio_bom: [
      'مباراة رائعة من {jogador} اليوم مع {clube}. ثقة وتركيز عالٍ أمام {adv}.',
      'حضور ثابت جديد من {jogador} (تقييم {nota}). تطوره مع {clube} واضح للجميع.'
    ],
    corneta_pesada: [
      '{jogador} كان غائباً تماماً أمام {adv}. تمريرات خاطئة بلا حصر، أداء محبط جداً!',
      'كيف استمر {jogador} في الملعب بهذا المستوى؟ تقييم {nota} و{clube} يدفع الثمن.',
      'في المباريات الكبيرة يختفي {jogador}. صبر جماهير {clube} بدأ ينفد!'
    ],
    corneta_pesada_gol: [
      'ليلة كارثية من {jogador} في المرمى! كل تسديدة من {adv} كانت تهدد الشباك.',
      'لا يمكن الدفاع عن {jogador} بعد تقييم {nota} أمام {adv}. {clube} يحتاج حارساً جديداً!'
    ],
    corneta_leve: [
      'مستوى {jogador} كان أقل من المعتاد أمام {adv}. غاب التركيز في الشوط الأول.',
      'أداء باهت من {jogador} مع {clube}. في {comp} نحتاج روحاً قتالية أكبر.'
    ],
    ausente_banco: [
      '{jogador} على الدكة مجدداً أمام {adv}... قرار فني أم خلاف داخل {clube}؟',
      'المدرجات طالبت بدخول {jogador} لكن المدرب أبقاه خارج الحسابات!'
    ],
    ausente_lesao: [
      'ضربة موجعة لـ{clube} بإصابة {jogador} في هذا التوقيت. بالسلامة والعودة السريعة!',
      'افتقد {clube} لمسات {jogador} بشدة اليوم أمام {adv}. ننتظر عودتك!'
    ],
    temporada_elogio: [
      'موسم للتاريخ من {jogador} مع {clube}! {gols} هدفاً ومعدل {nota} — عقد مدى الحياة فوراً!',
      '{jogador} حمل {clube} على كتفيه طوال {ano}. موهبة من طراز عالمي!'
    ],
    temporada_corneta: [
      'حصيلة {jogador} مع {clube}: ضجة إعلامية كبيرة وأثر ضعيف. معدل {nota} مخيّب.',
      'موسم للنسيان من {jogador}، وغضب جماهيري واضح أمام مقر التدريبات.'
    ],
    clube_vitoria: [
      '{clube} لا يُقهر!! {placar} على {adv} وليلة لا تُنسى في المدرجات!',
      'انتصار كبير لـ{clube} في {comp} ({placar}). هكذا تُلعب المباريات الكبيرة!'
    ],
    clube_empate: [
      'تعادل بطعم الخسارة لـ{clube} أمام {adv} ({placar}). أضعنا فرصاً سهلة جداً.',
      'نقطة أمام {adv} ({placar})، لكن {clube} يحتاج حدة أكبر أمام المرمى.'
    ],
    clube_derrota: [
      'خسارة محرجة ({placar}) أمام {adv}. على إدارة {clube} التحرك قبل فوات الأوان!',
      'أزمة حقيقية في {clube}! السقوط بهذا الشكل أمام {adv} في {comp} غير مقبول.'
    ],
    rival_secando: [
      'يا لها من متعة رؤية {clube} يخسر {placar} أمام {adv} 😂 استمروا هكذا!',
      'أين جماهير {clube} التي كانت تحتفل بالأمس؟ {adv} وضع الأمور في نصابها!'
    ],
    clube_titulo: [
      'الأبطال!! {clube} يرفع الكأس والمدينة كلها تحتفل حتى الصباح!! 🏆',
      'التاريخ يُكتب من جديد! {clube} يتوّج بلقب {comp} عن جدارة واستحقاق!'
    ],
    clube_eliminacao: [
      'خروج مؤلم لـ{clube} أمام {adv}. خيبة أمل كبيرة في غرفة الملابس.',
      'انتهت رحلة {clube} في {comp}. الخسارة أمام {adv} ستشعل الجدل طوال الأسبوع.'
    ],
    clube_crise_ano: [
      'موسم كارثي لـ{clube}. لا بد من ثورة شاملة في التشكيلة والإدارة!',
      'لافتات احتجاج من جماهير {clube} أمام مقر النادي وسط أجواء مشحونة.'
    ],
    mundo_mercado: [
      '🚨 عاجل: {clubeDestino} فتح مفاوضات لضم {outroJogador} من {clubeOrigem} مقابل نحو {valor}!',
      '✍️ اقترب الحسم: {outroJogador} اتفق على الشروط الشخصية مع {clubeDestino} بانتظار موافقة {clubeOrigem}.',
      '💰 عرض ضخم: {clubeDestino} يجهّز {valor} للتعاقد مع نجم {clubeOrigem} {outroJogador}.',
      '🔄 مسلسل الميركاتو: مفاوضات مكثفة بين {clubeOrigem} و{clubeDestino} حول صفقة {outroJogador}.',
      '👀 كشافون في المدرج: وفد من {clubeDestino} تابع {outroJogador} ({clubeOrigem}) وأعطى الضوء الأخضر.',
      '💣 تطوّر مفاجئ: {outroJogador} أوقف مفاوضات التجديد مع {clubeOrigem} و{clubeDestino} يترقّب.',
      '✈️ رُصد في المطار: {outroJogador} غادر دون تصريحات وسط تصاعد أنباء انتقاله إلى {clubeDestino}!'
    ],
    mundo_fofoca: [
      '🔥 فضيحة منتصف الليل: عدسات الكاميرا رصدت {outroJogador} ({clubeOrigem}) يغادر نادياً خاصاً الثالثة فجراً!',
      '💥 ضجة خارج الملعب: محادثات مسرّبة تضع {outroJogador} ({clubeOrigem}) في موقف محرج قبل المعسكر.',
      '💔 أزمة أسرية: شريكة {outroJogador} حذفت كل صورهما بعد انتشار لقطات من سهرة خاصة.',
      '🎙️ تسجيل مسرّب: وكيل {outroJogador} انتقد مدرب {clubeOrigem} بشدة، والإدارة تعقد اجتماعاً طارئاً!',
      '🚁 وصول مثير للجدل: {outroJogador} تأخر 40 دقيقة عن تدريب {clubeOrigem} ووصل بمروحية خاصة.',
      '🍾 سهرة سرية: رغم خسارة {clubeOrigem} القاسية، أقام {outroJogador} حفلاً حتى الفجر وسط شكاوى الجيران.',
      '🥊 توتر في التدريب: إنهاء مران {clubeOrigem} مبكراً بعد مشادة حادة بين {outroJogador} وأحد زملائه.',
      '⚖️ أزمة قضائية: {outroJogador} ({clubeOrigem}) يتصدّر الأخبار بسبب نزاع مالي ضخم خارج الملعب.',
      '📱 زلّة رقمية: {outroJogador} أعجب بمنشور ينتقد مدربه في {clubeOrigem} ثم ادّعى تعرض حسابه للاختراق.',
      '🚨 استقبال غاضب: {outroJogador} تبادل القميص ضاحكاً بعد الخسارة، وجماهير {clubeOrigem} استقبلته بالغضب.',
      '🤑 عرض سعودي خيالي: أنباء عن عرض براتب مضاعف 3 مرات وفيلا وطائرة خاصة لضم {outroJogador} من {clubeOrigem}.'
    ],
    lei_ex_comemorar_ex: [
      'تصرف مستفز من {jogador}! الاحتفال بهذا الشكل أمام {clubeEx} محا كل ذكرياته الجميلة.',
      'انتهت علاقة {jogador} بـ{clubeEx} للأبد. المدرجات لا تنسى هذا الاستفزاز!'
    ],
    lei_ex_comemorar_atual: [
      'كبير يا {jogador}!! هدف في شباك ناديه السابق ({clubeEx}) وإشارة واضحة لشعار {clubeAtual}!!',
      'أحسنت يا {jogador}! اليوم تدافع عن ألوان {clubeAtual} ومن حقك الاحتفال بكل هدف!'
    ],
    lei_ex_respeito_ex: [
      'أخلاق رفيعة من {jogador}: سجل في مرمى {clubeEx} ورفع يديه احتراماً للتاريخ. تحية كبيرة!',
      'أثبت معدنه الأصيل: {jogador} رفض الاحتفال أمام {clubeEx} ونال تصفيق الجماهير.'
    ],
    lei_ex_respeito_atual_ok: [
      'موقف ناضج من {jogador} أمام {clubeEx}. الأهم أن الهدف أسعد جماهير {clubeAtual}!',
      'هدف رائع من {jogador} لـ{clubeAtual} ودرس في الاحترام أمام {clubeEx}.'
    ],
    lei_ex_respeito_atual_critica: [
      'متعاطف مع {clubeEx} يا {jogador}؟ أنت تلعب لـ{clubeAtual} الآن، احتفل كما يجب!',
      'الاعتذار لـ{clubeEx} بقميص {clubeAtual} لم يرق لجماهيرنا إطلاقاً!'
    ],
    lei_ex_reconciliou: [
      '🤝 طيّ صفحة الخلاف: {jogador} قدّم اعتذاراً علنياً لجماهير {clubeEx} وعادت الأجواء للهدوء.',
      'الأبواب مفتوحة مجدداً: جماهير {clubeEx} رحّبت بمبادرة {jogador}.'
    ],
    lei_ex_vetado: [
      '🚫 الأبواب مغلقة: رابطة جماهير {clubeEx} أصدرت بياناً ترفض فيه عودة {jogador} مستقبلاً.',
      'فات الأوان: جماهير {clubeEx} أوضحت أن {jogador} غير مرحّب به في الملعب.'
    ],
    lei_ex_imprensa: [
      '⚡ مواجهة السابق تتصدّر: تصرف {jogador} أمام {clubeEx} أشعل انقساماً بين الجماهير.',
      '📺 حديث الساعة: لقاء {jogador} و{clubeAtual} أمام {clubeEx} يتصدّر البرامج الرياضية.'
    ],
    inicial_clube: ['تفاؤل كبير حول موسم {clube}! إذا انسجمت التشكيلة فالمنافسة على الألقاب ممكنة.'],
    inicial_jogador: ['الأنظار تتجه نحو {jogador} هذا الموسم مع {clube} وسط ترقّب الجماهير والإعلام.'],
    resumo_clube_neutro: ['تقييم المرحلة في {clube}: {fasePos}، والجماهير تطالب بتدعيمات عاجلة.']
  };
})();
