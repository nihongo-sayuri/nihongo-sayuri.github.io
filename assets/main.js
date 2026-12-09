/* Sayuri 日本語教室 — language switcher, prices, lesson picker, booking bar.
   The hero furigana doubles as the language switch: the ruby line above
   「日本語を、楽しく。」 shows the Japanese reading, the Chinese gloss, or the
   English gloss depending on the active language. */

(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var HTML_LANG = { zh: 'zh-Hant', ja: 'ja', en: 'en' };

  /* Prices, in one place. Every element with data-price="<key>" shows the
     matching value. If you change one, change it in llms.txt and in the
     JSON-LD block at the top of index.html too. */
  var PRICES = {
    trial:   'USD $18',
    regular: 'USD $19',
    zoom:    'USD $20',
    book:    'USD $6.99'
  };

  /* italki speaks the visitor's language if the link asks it to. Every
     <a data-italki> is pointed at the profile in the active language. */
  var ITALKI_LOCALE = { zh: 'zh-tw', ja: 'ja', en: 'en' };
  /* A '¦' in a string marks where a line may break. Japanese and Chinese have
     no spaces, so headings use it to keep a phrase from being split in two. */
  function setText(el, text) {
    if (text.indexOf('¦') === -1) { el.textContent = text; return; }
    el.textContent = '';
    text.split('¦').forEach(function (part) {
      var span = document.createElement('span');
      span.className = 'phrase';
      span.textContent = part;
      el.appendChild(span);
    });
  }

  function italkiUrl(lang) {
    return 'https://www.italki.com/' + ITALKI_LOCALE[lang] + '/teacher/8512356?lv=1';
  }

  var TITLE = {
    zh: 'Sayuri 日文課 | 一對一線上日語教學',
    ja: 'Sayuri 日本語教室 | オンライン・マンツーマンレッスン',
    en: 'Japanese with Sayuri | One-on-one online lessons'
  };

  var I18N = {

    /* ── 中文（繁體） ───────────────────────────────────── */
    zh: {
      'skip': '跳到主要內容',
      'brand.sub': '日本語教室',
      'nav.about': '老師',
      'nav.lessons': '課程',
      'nav.book': '練習本',
      'nav.how': '預約方式',
      'nav.faq': '常見問題',

      'hero.eyebrow': '福岡出身・日語教師 Sayuri',
      'hero.lead': '學日文本來就該是件開心的事。¦一對一線上課，¦從五十音到 JLPT N1，¦用你聽得懂的語言¦把日文講清楚。',
      'hero.cta1': '預約 italki 體驗課',
      'hero.cta2': '30 分鐘 Zoom 單堂課',

      'stat.years.label': '教學年資',
      'stat.years.unit': '年+',
      'stat.lessons.label': 'italki 授課堂數',
      'stat.learners.label': '追蹤學習者',

      'about.eyebrow': '關於老師',
      'about.title': '日文母語，但知道你卡在哪裡',
      'about.body1': '我是 Sayuri，來自日本福岡的日語教師。上課時可以用中文或英文說明，所以就算你完全零基礎，也不會有「聽不懂老師在解釋什麼」的狀況。',
      'about.body2': '五年多來累積了四千兩百堂以上的線上課，最常聽到學生說的是「文法書看得懂，但講不出來」。我的課會把重點放在讓你真的開得了口。',
      'cred.1': '日本語教育能力檢定測驗　合格',
      'cred.2': '日本語教師養成講座 420 小時　修了',
      'cred.3': '日文母語（福岡出身）',
      'cred.4': '可用中文・英文輔助說明',

      'reviews.eyebrow': '學生評價',
      'reviews.title': '311 則評價，平均 5.0',
      'reviews.stat.reviews': 'italki 評價數',
      'reviews.stat.students': '累計學生',
      'reviews.stat.attendance': '出席率',
      'reviews.lessons': '堂課',
      'reviews.more': '在 italki 看全部 311 則評價',
      'nav.reviews': '評價',

      'lessons.eyebrow': '課程方案',
      'lessons.title': '你想用日文做什麼？',
      'lessons.lead': '選一個最接近你現在狀況的，我會推薦適合的課。全部都是一對一線上課，內容依你的程度和目標調整。',
      'price.from': '起',
      'lesson.book': '在 italki 預約這堂課',
      'lesson.book.bmc': '在 Buy Me a Coffee 購買這堂課',
      'lesson.trial.flag': '先從這裡開始',
      'lesson.trial.name': '體驗課',
      'lesson.trial.body': '先聊聊你的程度、學日文的目的，還有時間安排。上完會給你一個具體的下一步建議。',
      'lesson.conv.name': '會話・口說練習',
      'lesson.conv.body': '整堂課以說為主。我會記下你講錯或講不出來的地方，下課後整理給你，而不是在你講到一半時打斷。',
      'lesson.gram.name': '文法課（初級〜中級）',
      'lesson.gram.body': '從五十音、動詞變化到て形、敬語。用中文或英文把規則講清楚，再用日文練到會用。',
      'lesson.kanji.name': '漢字練習',
      'lesson.kanji.body': '中文母語者的漢字優勢很大，但音讀訓讀和日文特有的用法要另外練。這堂課專門處理這塊。',
      'lesson.jlpt.name': 'JLPT 檢定班 N5–N1',
      'lesson.jlpt.body': '依考試日期倒推進度，文字語彙、文法、讀解、聽解分項補強，搭配歷屆題型練習。預約時告訴我你要考的級數。',
      'lesson.bmc.name': '30 分鐘單堂課（Zoom）',
      'lesson.bmc.body': '不想開 italki 帳號的話，可以走這個。直接線上結帳，我再跟你約時間並寄 Zoom 連結。',
      'lessons.note': '價格為 italki 頁面標示之起始價（美元），實際金額、課程長度與優惠以平台頁面為準。',

      'book.badge': 'PDF 電子書',
      'book.title': 'JLPT N5 漢字練習本',
      'book.lead': 'N5 範圍的 121 個漢字，一格一格慢慢寫。下載後自己印，同一頁想寫幾次就寫幾次 —— 漢字是靠手記住的，不是靠看。',
      'book.spec.kanji': '個 N5 漢字',
      'book.spec.pages': '頁',
      'book.spec.format': 'PDF ・ 下載後可重複列印',
      'book.cta': '下載練習本',

      'how.eyebrow': '預約方式',
      'how.title': '四個步驟，第一堂課就能上',
      'how.1.title': '選平台',
      'how.1.body': '長期上課選 italki（課程種類多、有點數與套餐）；只想先上一堂看看，選 Buy Me a Coffee 的 30 分鐘課。',
      'how.2.title': '挑時段',
      'how.2.body': '在 italki 我的課表上直接點可預約的時段送出申請。Buy Me a Coffee 則是結帳後我們再約時間。',
      'how.3.title': '告訴我你的程度',
      'how.3.body': '預約時留一段訊息：學多久了、用過什麼教材、想加強什麼。我會照這些先準備好第一堂的內容。',
      'how.4.title': '上課',
      'how.4.body': '用 italki Classroom 或 Zoom。課後我會把當天的重點、單字和你講錯的地方整理成筆記給你。',
      'how.cta1': '前往 italki 課表',
      'how.cta2': '購買 30 分鐘單堂課',

      'faq.eyebrow': '常見問題',
      'faq.title': '上課前你可能想知道的事',
      'faq.1.q': '完全零基礎可以上嗎？',
      'faq.1.a': '可以。從平假名、片假名開始教，第一堂課會先確認你的目標，再排一個實際的進度。',
      'faq.2.q': '老師會說中文或英文嗎？',
      'faq.2.a': '會。文法說明可以用中文或英文，練習的部分則盡量用日文，比例會依你的程度調整。',
      'faq.3.q': '用什麼軟體上課？',
      'faq.3.a': 'italki 的課程用 italki Classroom 或 Zoom；Buy Me a Coffee 的 30 分鐘課固定用 Zoom。都不需要另外付費。',
      'faq.4.q': '需要自己準備教材嗎？',
      'faq.4.a': '不用。我會提供講義；如果你手上已經有《みんなの日本語》《GENKI》之類的教材，也可以直接照那本上。',
      'faq.5.q': '怎麼付款？',
      'faq.5.a': 'italki 是先在平台購買點數，再用點數預約課程。Buy Me a Coffee 則是在該頁面直接線上結帳。兩邊都不經過我個人收款。',
      'faq.6.q': '可以改時間或取消嗎？',
      'faq.6.a': '可以，請盡早告訴我。改期與取消的規則依 italki 平台規定辦理；Buy Me a Coffee 的單堂課請直接跟我聯絡調整。',

      'closing.lead': '一起開心地學日文吧。先從一堂體驗課開始就好。',
      'closing.cta': '預約體驗課',
      'footer.note': '價格與課程資訊以各平台頁面為準。',

      'top.cta': '預約體驗課',
      'hero.proof': 'italki 上 311 則學生評價',
      'hero.tag': '一對一線上課',
      'hero.langs': '上課說明語言',
      'hero.photo.alt': 'Sayuri 老師對著筆電上線上日文課',
      'band.rating': 'italki 平均評價',
      'goal.trial': '還不確定從哪裡開始',
      'goal.conv': '想開口說日文',
      'goal.gram': '想把文法打穩',
      'goal.jlpt': '要考 JLPT',
      'goal.kanji': '想搞定漢字',
      'goal.bmc': '不註冊，先上一堂看看',
      'assure.1.title': '付款都走平台',
      'assure.1.body': '在 italki 或 Buy Me a Coffee 上結帳，不經過老師個人收款。',
      'assure.2.title': '可以改時間',
      'assure.2.body': '臨時有事請盡早告訴我，依 italki 平台規定改期。',
      'assure.3.title': '零基礎也可以',
      'assure.3.body': '文法用中文或英文說明，從五十音開始也沒問題。',
      'bar.label': '體驗課',
      'bar.proof': '（311 則評價）',
      'bar.cta': '預約'
    },

    /* ── 日本語 ─────────────────────────────────────────── */
    ja: {
      'skip': '本文へスキップ',
      'brand.sub': '日本語教室',
      'nav.about': '講師',
      'nav.lessons': 'レッスン',
      'nav.book': '練習帳',
      'nav.how': '予約方法',
      'nav.faq': 'よくある質問',

      'hero.eyebrow': '福岡出身・日本語教師 Sayuri',
      'hero.lead': '日本語の勉強は、¦本来たのしいものです。¦ひらがなから JLPT N1 まで、¦マンツーマンの¦オンラインレッスンで、¦わかる言葉で¦説明します。',
      'hero.cta1': 'italki 体験レッスンを予約',
      'hero.cta2': '30分の Zoom レッスン',

      'stat.years.label': '指導歴',
      'stat.years.unit': '年以上',
      'stat.lessons.label': 'italki 総レッスン数',
      'stat.learners.label': '学習者フォロワー',

      'about.eyebrow': '講師について',
      'about.title': '日本語ネイティブ、¦でも¦つまずく場所を¦知っています',
      'about.body1': '福岡出身の日本語教師、さゆりです。文法の説明は中国語や英語でもできるので、はじめての方でも「先生の説明がわからない」ということがありません。',
      'about.body2': '5年以上で4,200回を超えるオンラインレッスンをしてきました。いちばん多い相談は「教科書は読めるけど話せない」。だからレッスンでは、話せるようになることを中心にしています。',
      'cred.1': '日本語教育能力検定試験　合格',
      'cred.2': '日本語教師養成講座 420時間　修了',
      'cred.3': '日本語ネイティブ（福岡出身）',
      'cred.4': '中国語・英語での補助説明が可能',

      'reviews.eyebrow': '受講生の声',
      'reviews.title': 'レビュー311件、¦平均5.0',
      'reviews.stat.reviews': 'italki レビュー',
      'reviews.stat.students': '受講生',
      'reviews.stat.attendance': '出席率',
      'reviews.lessons': 'レッスン',
      'reviews.more': 'italki で311件すべてのレビューを見る',
      'nav.reviews': 'レビュー',

      'lessons.eyebrow': 'レッスン',
      'lessons.title': '日本語で、¦何をしたいですか？',
      'lessons.lead': '今の自分にいちばん近いものを選んでください。合うレッスンをご案内します。すべてマンツーマンのオンラインレッスンで、内容はレベルと目標に合わせて調整します。',
      'price.from': '〜',
      'lesson.book': 'italki でこのレッスンを予約',
      'lesson.book.bmc': 'Buy Me a Coffee でこのレッスンを購入',
      'lesson.trial.flag': 'まずはここから',
      'lesson.trial.name': '体験レッスン',
      'lesson.trial.body': '今のレベル、日本語を勉強する目的、レッスンの頻度などを一緒に話します。終わったら次の一歩を具体的に提案します。',
      'lesson.conv.name': '会話・スピーキング練習',
      'lesson.conv.body': '話すことが中心のレッスンです。言えなかった表現や間違いはメモしておいて、レッスンのあとにまとめて送ります。話の途中では止めません。',
      'lesson.gram.name': '文法クラス（初級〜中級）',
      'lesson.gram.body': 'ひらがな・動詞の活用から、て形、敬語まで。ルールをわかる言葉で説明したあと、日本語で使えるまで練習します。',
      'lesson.kanji.name': '漢字練習',
      'lesson.kanji.body': '漢字圏の学習者は有利ですが、音読み・訓読みや日本語独特の使い方は別に練習が必要です。そこを集中的に扱います。',
      'lesson.jlpt.name': 'JLPT 対策 N5〜N1',
      'lesson.jlpt.body': '試験日から逆算して進めます。文字語彙・文法・読解・聴解を分けて補強し、過去問形式の練習も行います。予約時に受験級をお知らせください。',
      'lesson.bmc.name': '30分の単発レッスン（Zoom）',
      'lesson.bmc.body': 'italki のアカウントを作らずに受けたい方向けです。オンラインで決済したあと、日時を決めて Zoom のリンクをお送りします。',
      'lessons.note': '価格は italki に表示されている開始価格（米ドル）です。実際の金額・レッスン時間・割引は各プラットフォームのページをご確認ください。',

      'book.badge': 'PDF 教材',
      'book.title': 'JLPT N5 漢字練習帳',
      'book.lead': 'N5 レベルの漢字121字を、マス目にひとつずつ書いて覚える練習帳です。ダウンロードして印刷すれば、同じページを何回でも練習できます。漢字は目で見るより、手で書いたほうが残ります。',
      'book.spec.kanji': '字（N5 漢字）',
      'book.spec.pages': 'ページ',
      'book.spec.format': 'PDF・何度でも印刷できます',
      'book.cta': '練習帳をダウンロード',

      'how.eyebrow': '予約方法',
      'how.title': '4ステップで、¦最初のレッスンまで',
      'how.1.title': 'プラットフォームを選ぶ',
      'how.1.body': '継続して学ぶなら italki（レッスンの種類が多く、クレジットとパッケージがあります）。まず1回だけ試すなら Buy Me a Coffee の30分レッスンを。',
      'how.2.title': '時間を選ぶ',
      'how.2.body': 'italki ではスケジュール上の空き時間をクリックしてリクエストを送ってください。Buy Me a Coffee は決済後に日時を相談します。',
      'how.3.title': 'レベルを教えてください',
      'how.3.body': '予約時にメッセージを一言：学習歴、使った教材、強化したいこと。それに合わせて初回の内容を準備しておきます。',
      'how.4.title': 'レッスン',
      'how.4.body': 'italki Classroom または Zoom を使います。レッスン後に、その日のポイント・語彙・間違えたところをノートにまとめてお送りします。',
      'how.cta1': 'italki のスケジュールを見る',
      'how.cta2': '30分レッスンを購入する',

      'faq.eyebrow': 'よくある質問',
      'faq.title': 'レッスンの前に¦知っておきたいこと',
      'faq.1.q': '完全な初心者でも大丈夫ですか？',
      'faq.1.a': '大丈夫です。ひらがな・カタカナから始めます。初回で目標を確認して、無理のない進め方を決めます。',
      'faq.2.q': '中国語や英語も話せますか？',
      'faq.2.a': 'はい。文法の説明は中国語でも英語でもできます。練習はできるだけ日本語で行い、割合はレベルに合わせて調整します。',
      'faq.3.q': 'レッスンには何を使いますか？',
      'faq.3.a': 'italki のレッスンは italki Classroom か Zoom、Buy Me a Coffee の30分レッスンは Zoom です。追加の費用はかかりません。',
      'faq.4.q': '教材は自分で用意しますか？',
      'faq.4.a': '必要ありません。こちらでプリントを用意します。『みんなの日本語』『GENKI』などをお持ちなら、その教科書に沿って進めることもできます。',
      'faq.5.q': '支払い方法は？',
      'faq.5.a': 'italki はクレジットを購入してからレッスンを予約します。Buy Me a Coffee はそのページで直接決済します。どちらも個人間の送金はありません。',
      'faq.6.q': '日程変更やキャンセルはできますか？',
      'faq.6.a': 'できます。できるだけ早くご連絡ください。変更・キャンセルは italki の規定に従います。Buy Me a Coffee の単発レッスンは直接ご相談ください。',

      'closing.lead': '一緒に、¦たのしく日本語を。¦まずは¦体験レッスンからで¦大丈夫です。',
      'closing.cta': '体験レッスンを予約',
      'footer.note': '価格とレッスン情報は各プラットフォームのページが最新です。',

      'top.cta': '体験レッスンを予約',
      'hero.proof': 'italki の受講生レビュー 311件',
      'hero.tag': 'マンツーマン・オンライン',
      'hero.langs': '説明に使える言語',
      'hero.photo.alt': 'ノートパソコンでオンラインレッスンをする Sayuri',
      'band.rating': 'italki 平均評価',
      'goal.trial': '何から始めるか相談したい',
      'goal.conv': '話せるようになりたい',
      'goal.gram': '文法を基礎から固めたい',
      'goal.jlpt': 'JLPT に合格したい',
      'goal.kanji': '漢字を身につけたい',
      'goal.bmc': '登録なしで1回だけ受けたい',
      'assure.1.title': '支払いはプラットフォームで',
      'assure.1.body': 'italki か Buy Me a Coffee で決済します。個人間の送金はありません。',
      'assure.2.title': '日程は変更できます',
      'assure.2.body': '予定が変わったら早めにご連絡ください。italki の規定に沿って変更します。',
      'assure.3.title': '初心者でも大丈夫',
      'assure.3.body': '文法は中国語か英語でも説明します。ひらがなからでも始められます。',
      'bar.label': '体験レッスン',
      'bar.proof': '（レビュー311件）',
      'bar.cta': '予約する'
    },

    /* ── English ────────────────────────────────────────── */
    en: {
      'skip': 'Skip to main content',
      'brand.sub': 'Japanese lessons',
      'nav.about': 'Teacher',
      'nav.lessons': 'Lessons',
      'nav.book': 'Workbook',
      'nav.how': 'How to book',
      'nav.faq': 'FAQ',

      'hero.eyebrow': 'Sayuri · certified Japanese teacher from Fukuoka',
      'hero.lead': 'Learning Japanese is supposed to be fun. One-on-one online lessons from hiragana to JLPT N1, explained in a language you already understand.',
      'hero.cta1': 'Book a trial lesson on italki',
      'hero.cta2': '30-minute Zoom lesson',

      'stat.years.label': 'Years teaching',
      'stat.years.unit': 'yrs+',
      'stat.lessons.label': 'Lessons taught on italki',
      'stat.learners.label': 'Learners following along',

      'about.eyebrow': 'About the teacher',
      'about.title': 'A native speaker who knows where you get stuck',
      'about.body1': "I'm Sayuri, a certified Japanese teacher from Fukuoka. I can explain grammar in English or Chinese, so even as a complete beginner you won't be sitting through explanations you can't follow.",
      'about.body2': 'Over five years I have taught more than 4,200 online lessons. The thing I hear most is "I understand the textbook but I can\'t say anything." My lessons are built around getting you talking.',
      'cred.1': 'Passed the Japanese Language Teaching Competency Test',
      'cred.2': 'Completed the 420-hour teacher training course',
      'cred.3': 'Native Japanese speaker (Fukuoka)',
      'cred.4': 'Explanations available in English and Chinese',

      'reviews.eyebrow': 'Student reviews',
      'reviews.title': '311 reviews, averaging 5.0',
      'reviews.stat.reviews': 'italki reviews',
      'reviews.stat.students': 'Students taught',
      'reviews.stat.attendance': 'Attendance',
      'reviews.lessons': 'lessons',
      'reviews.more': 'Read all 311 reviews on italki',
      'nav.reviews': 'Reviews',

      'lessons.eyebrow': 'Lessons',
      'lessons.title': 'What do you want from Japanese?',
      'lessons.lead': 'Pick whichever is closest to you and I\'ll point you to the right lesson. Every lesson is one-on-one and online, and adapts to your level and your goal.',
      'price.from': 'and up',
      'lesson.book': 'Book this lesson on italki',
      'lesson.book.bmc': 'Buy this lesson on Buy Me a Coffee',
      'lesson.trial.flag': 'Start here',
      'lesson.trial.name': 'Trial lesson',
      'lesson.trial.body': "We'll talk through your level, why you're learning Japanese, and how often you can study. You'll leave with a concrete next step.",
      'lesson.conv.name': 'Conversation & speaking practice',
      'lesson.conv.body': "The whole lesson is speaking. I note down what you couldn't say and what came out wrong, then send it after class — I won't cut you off mid-sentence.",
      'lesson.gram.name': 'Grammar (beginner to intermediate)',
      'lesson.gram.body': 'From hiragana and verb conjugation through te-form and keigo. I explain the rule in a language you understand, then we drill it in Japanese until you can use it.',
      'lesson.kanji.name': 'Kanji practice',
      'lesson.kanji.body': "Kanji rewards steady work: on'yomi and kun'yomi readings, look-alike characters, and the meanings Japanese uses differently from Chinese. This lesson is only that.",
      'lesson.jlpt.name': 'JLPT prep, N5 to N1',
      'lesson.jlpt.body': 'We work backwards from your exam date, strengthening vocabulary, grammar, reading and listening separately, with practice in the real question formats. Tell me your level when you book.',
      'lesson.bmc.name': 'Single 30-minute lesson (Zoom)',
      'lesson.bmc.body': "For anyone who'd rather not set up an italki account. Pay online, then we agree on a time and I send you a Zoom link.",
      'lessons.note': 'Prices are the starting rates shown on italki, in USD. The exact amount, lesson length and any discounts are whatever the platform page says.',

      'book.badge': 'PDF workbook',
      'book.title': 'JLPT N5 Kanji Practice Book',
      'book.lead': 'All 121 kanji in the N5 range, one square at a time. Download it, print it, and write the same page as many times as you need — kanji stick through your hand, not your eyes.',
      'book.spec.kanji': 'N5 kanji',
      'book.spec.pages': 'pages',
      'book.spec.format': 'PDF · print it as often as you like',
      'book.cta': 'Get the workbook',

      'how.eyebrow': 'How to book',
      'how.title': 'Four steps to your first lesson',
      'how.1.title': 'Choose a platform',
      'how.1.body': 'For ongoing study, use italki — more lesson types, credits and packages. To try a single lesson first, take the 30-minute one on Buy Me a Coffee.',
      'how.2.title': 'Pick a time',
      'how.2.body': 'On italki, click an open slot in my schedule and send the request. On Buy Me a Coffee, we agree on a time after checkout.',
      'how.3.title': 'Tell me your level',
      'how.3.body': 'Leave a short message when you book: how long you have studied, which textbooks you have used, what you want to work on. I prepare the first lesson around that.',
      'how.4.title': 'Take the lesson',
      'how.4.body': "We use italki Classroom or Zoom. Afterwards I send you notes with the day's key points, vocabulary, and the mistakes worth remembering.",
      'how.cta1': 'Open my italki schedule',
      'how.cta2': 'Buy a 30-minute lesson',

      'faq.eyebrow': 'FAQ',
      'faq.title': 'Things worth knowing before you book',
      'faq.1.q': 'Can I start as a complete beginner?',
      'faq.1.a': 'Yes. We start with hiragana and katakana. In the first lesson we set your goal and lay out a pace you can actually keep.',
      'faq.2.q': 'Do you speak English or Chinese?',
      'faq.2.a': 'Yes. Grammar explanations can be in English or Chinese, while practice stays in Japanese as much as possible. The balance shifts as your level rises.',
      'faq.3.q': 'What software do lessons use?',
      'faq.3.a': 'italki lessons run in italki Classroom or Zoom; the 30-minute Buy Me a Coffee lesson is always Zoom. Neither costs extra.',
      'faq.4.q': 'Do I need to buy a textbook?',
      'faq.4.a': "No. I provide the materials. If you already own something like Minna no Nihongo or GENKI, we can work straight through that instead.",
      'faq.5.q': 'How do I pay?',
      'faq.5.a': 'On italki you buy credits on the platform and use them to book. On Buy Me a Coffee you check out on that page. Neither involves paying me directly.',
      'faq.6.q': 'Can I reschedule or cancel?',
      'faq.6.a': 'Yes — just tell me as early as you can. Rescheduling and cancellation follow italki\'s policy; for the Buy Me a Coffee lesson, message me directly.',

      'closing.lead': "Let's enjoy learning Japanese together. One trial lesson is enough to start.",
      'closing.cta': 'Book a trial lesson',
      'footer.note': 'Prices and lesson details are whatever the platform pages say.',

      'top.cta': 'Book a trial',
      'hero.proof': 'from 311 student reviews on italki',
      'hero.tag': 'One-on-one, online',
      'hero.langs': 'Explanations in',
      'hero.photo.alt': 'Sayuri teaching an online Japanese lesson on her laptop',
      'band.rating': 'Average italki rating',
      'goal.trial': 'I\'m not sure where to start',
      'goal.conv': 'I want to speak',
      'goal.gram': 'I want solid grammar',
      'goal.jlpt': 'I\'m taking the JLPT',
      'goal.kanji': 'I want to get kanji down',
      'goal.bmc': 'One lesson, no sign-up',
      'assure.1.title': 'You pay through the platform',
      'assure.1.body': 'Checkout happens on italki or Buy Me a Coffee. You never pay me directly.',
      'assure.2.title': 'You can reschedule',
      'assure.2.body': 'Plans change. Tell me early and we move the lesson under italki\'s policy.',
      'assure.3.title': 'Beginners are welcome',
      'assure.3.body': 'Grammar is explained in English or Chinese, and we can start from hiragana.',
      'bar.label': 'Trial lesson',
      'bar.proof': '(311 reviews)',
      'bar.cta': 'Book'
    }
  };

  var nodes    = document.querySelectorAll('[data-i18n]');
  var rubies   = document.querySelectorAll('[data-rt-ja]');
  var buttons  = document.querySelectorAll('.langswitch__btn');
  var hideable = document.querySelectorAll('[data-lang-hide]');
  var italki   = document.querySelectorAll('a[data-italki]');

  document.querySelectorAll('[data-price]').forEach(function (el) {
    var price = PRICES[el.dataset.price];
    if (price) el.textContent = price;
  });

  function detect() {
    var fromQuery = new URLSearchParams(location.search).get('lang');
    if (I18N[fromQuery]) return fromQuery;

    var saved;
    try { saved = localStorage.getItem('sayuri-lang'); } catch (e) { /* private mode */ }
    if (I18N[saved]) return saved;

    var nav = (navigator.language || 'en').toLowerCase();
    if (nav.indexOf('zh') === 0) return 'zh';
    if (nav.indexOf('ja') === 0) return 'ja';
    return 'en';
  }

  function apply(lang) {
    var dict = I18N[lang];
    if (!dict) return;

    nodes.forEach(function (el) {
      var text = dict[el.dataset.i18n];
      if (text) setText(el, text);
    });

    document.querySelectorAll('[data-i18n-alt]').forEach(function (img) {
      var alt = dict[img.dataset.i18nAlt];
      if (alt) img.alt = alt;
    });

    rubies.forEach(function (rt) {
      var reading = rt.dataset['rt' + lang.charAt(0).toUpperCase() + lang.slice(1)];
      rt.textContent = '';

      if (lang === 'ja') {
        // A real furigana reading is meant to spread across the kanji it annotates.
        rt.textContent = reading;
      } else {
        // A gloss is one word, so keep it centred as a unit instead of distributed.
        var gloss = document.createElement('span');
        gloss.className = 'rt-gloss';
        gloss.textContent = reading;
        rt.appendChild(gloss);
      }
    });

    // Some sections only make sense to some audiences — the N5 kanji workbook
    // is not something a Chinese reader needs.
    hideable.forEach(function (el) {
      el.hidden = el.dataset.langHide.split(/\s+/).indexOf(lang) !== -1;
    });

    italki.forEach(function (a) { a.href = italkiUrl(lang); });

    buttons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });

    document.documentElement.lang = HTML_LANG[lang];
    document.title = TITLE[lang];

    try { localStorage.setItem('sayuri-lang', lang); } catch (e) { /* private mode */ }
  }

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () { apply(btn.dataset.lang); });
  });

  apply(detect());

  /* ── Lesson picker: the goals are tabs, one lesson shows at a time ── */

  var goals = Array.prototype.slice.call(document.querySelectorAll('.goal'));

  function pick(goal, focus) {
    goals.forEach(function (g) {
      var on = g === goal;
      g.setAttribute('aria-selected', String(on));
      g.tabIndex = on ? 0 : -1;
      document.getElementById(g.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) goal.focus();
  }

  goals.forEach(function (goal, i) {
    goal.addEventListener('click', function () { pick(goal); });
    goal.addEventListener('keydown', function (e) {
      var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      pick(goals[(i + step + goals.length) % goals.length], true);
    });
  });

  if (goals.length) pick(goals[0]);

  /* ── Phone booking bar: on screen only while no other booking button is ── */

  var bar = document.getElementById('bookbar');
  var watched = [document.getElementById('hero-actions'), document.getElementById('closing')];

  if (bar && 'IntersectionObserver' in window) {
    var inView = new Set();
    var seen = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      });
      seen = true;
      bar.hidden = inView.size > 0;
    });
    watched.forEach(function (el) { if (el) io.observe(el); });
    if (!seen) bar.hidden = true;
  }
})();
