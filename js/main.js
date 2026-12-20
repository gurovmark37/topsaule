/* =========================================================
   TOP SAULE — Express Air Cargo
   Настройки сайта: меняйте значения здесь.
   ========================================================= */
const CONFIG = {
  whatsapp: '77051051099',        // номер WhatsApp без «+» и пробелов
  routes: {                       // направления: код аэропорта и тариф, $ за кг («от»)
    ala: { code: 'ALA', ratePerKg: 3.5 },   // Алматы, 4–6 дней
    mow: { code: 'MOW', ratePerKg: 3.5 }    // Москва, 10–18 дней
  },
  volumetricDivisor: 6000,        // объёмный вес = Д×Ш×В (см) / 6000
  defaultLang: 'ru'               // 'ru' или 'kz'
};

/* ---------------------------------------------------------
   Переводы / Аудармалар
   --------------------------------------------------------- */
const I18N = {
  ru: {
    'meta.title': 'TOP SAULE — авиадоставка грузов из Китая в Алматы и Москву',
    'meta.desc': 'TOP SAULE Express Air Cargo — авиадоставка коммерческих грузов из Китая: в Алматы за 4–6 дней, в Москву за 10–18 дней. Тариф от $3,5/кг. Расчёт стоимости в WhatsApp и Direct.',
    'nav.routes': 'Направления',
    'nav.adv': 'Преимущества',
    'nav.process': 'Как работаем',
    'nav.calc': 'Калькулятор',
    'nav.faq': 'Вопросы',
    'nav.contacts': 'Контакты',

    'hero.code': 'авиа, от $3,5/кг',
    'hero.title': 'Авиадоставка из Китая в\u00a0Алматы и\u00a0Москву',
    'hero.sub': 'Принимаем коммерческие грузы и доставляем их самолётом: в Алматы за 4–6 дней, в Москву за 10–18 дней. Тариф — от $3,5 за килограмм.',
    'hero.cta1': 'Рассчитать стоимость',
    'hero.cta2': 'Написать в WhatsApp',
    'hero.alt': 'Грузовой самолёт с открытым люком загружают паллетами на перроне аэропорта в сумерках',

    'board.route': 'Направление',
    'board.time': 'Срок',
    'board.rate': 'Тариф',
    'board.rateV': 'от $3,5/кг',
    'city.cn': 'Китай',
    'city.ala': 'Алматы',
    'city.mow': 'Москва',
    'days.ala': '4–6 дней',
    'days.mow': '10–18 дней',
    'board.cargo': 'Груз',
    'board.cargoV': 'коммерческий',

    'routes.eyebrow': 'Направления',
    'routes.title': 'Два направления из Китая',
    'routes.sub': 'Тариф один, сроки разные. Груз принимаем в Китае и отправляем самолётом.',
    'route.label': 'Авиарейс',
    'route.alaCity': 'Алматы, Казахстан',
    'route.mowCity': 'Москва, Россия',
    'route.pickAla': 'Рассчитать до Алматы',
    'route.pickMow': 'Рассчитать до Москвы',

    'adv.eyebrow': 'Почему TOP SAULE',
    'adv.title': 'Быстро, надёжно, выгодно',
    'adv.sub': 'Авиадоставка коммерческих грузов из Китая в Алматы и Москву — с понятной ценой и связью в мессенджере.',
    'adv.c1t': 'Приём коммерческих грузов',
    'adv.c1p': 'Работаем с бизнесом: партии товаров для магазинов, селлеров и оптовых покупателей.',
    'adv.c2t': '4–6 дней до Алматы, 10–18 до Москвы',
    'adv.c2p': 'Авиаперевозка вместо долгих недель в пути: товар быстрее попадает на полки и к покупателям.',
    'adv.c3t': 'Тариф от $3,5/кг на оба направления',
    'adv.c3p': 'Стоимость считаем по весу и объёму груза и называем её заранее.',
    'adv.c4t': 'Связь в WhatsApp и Direct',
    'adv.c4p': 'Консультируем и считаем стоимость там, где вам удобно: в WhatsApp или в Direct Instagram.',
    'aud.title': 'Кому подходит',
    'aud.list': 'селлерам маркетплейсов, магазинам и бутикам, оптовым покупателям, производствам',

    'proc.eyebrow': 'Маршрут груза',
    'proc.title': 'Как мы работаем',
    'proc.sub': 'От заявки до получения — пять шагов. В Алматы груз идёт 4–6 дней, в Москву — 10–18 дней.',
    'proc.cta': 'Оставить заявку',
    'proc.s1t': 'Заявка',
    'proc.s1p': 'Пишете нам в WhatsApp или Direct: что за груз, сколько весит, какой объём.',
    'proc.s2c': 'вес × объём',
    'proc.s2t': 'Расчёт',
    'proc.s2p': 'Считаем стоимость с учётом веса и объёма и согласовываем детали.',
    'proc.s3t': 'Приём в Китае',
    'proc.s3p': 'Принимаем ваш груз в Китае и готовим его к отправке.',
    'proc.s4t': 'Авиаперелёт',
    'proc.s4p': 'Груз летит самолётом: в Алматы 4–6 дней, в Москву 10–18 дней.',
    'proc.s5t': 'Получение в Алматы или Москве',
    'proc.s5p': 'Груз прибывает в город назначения, и вы его получаете.',

    'calc.eyebrow': 'Онлайн-расчёт',
    'calc.title': 'Калькулятор доставки',
    'calc.sub': 'Введите вес и габариты — покажем примерную стоимость. Точную цену подтвердит менеджер.',
    'calc.route': 'Направление',
    'calc.weight': 'Вес одного места, кг',
    'calc.sheet': 'Заявка на расчёт',
    'calc.l': 'Длина, см',
    'calc.w': 'Ширина, см',
    'calc.h': 'Высота, см',
    'calc.qty': 'Количество мест',
    'calc.desc': 'Что за груз, необязательно',
    'calc.descPh': 'Одежда, аксессуары',
    'calc.hint': 'К оплате берётся больший из двух весов: фактический или объёмный (Д × Ш × В / 6000). Его умножаем на тариф от $3,5/кг.',
    'calc.resLabel': 'Примерная стоимость, от',
    'calc.empty': 'Введите вес и габариты груза',
    'calc.byActual': 'Считаем по фактическому весу',
    'calc.byVolume': 'Считаем по объёмному весу: груз лёгкий, но объёмный',
    'calc.actual': 'Фактический вес',
    'calc.vol': 'Объёмный вес',
    'calc.charge': 'Расчётный вес',
    'calc.volume': 'Объём',
    'calc.send': 'Отправить расчёт в WhatsApp',
    'calc.note': 'Расчёт ориентировочный. Итоговую стоимость назовёт менеджер.',
    'tag.from': 'Откуда',
    'tag.to': 'Куда',
    'tag.qty': 'Мест',
    'unit.kg': 'кг',
    'unit.m3': 'м³',

    'faq.eyebrow': 'Вопросы',
    'faq.title': 'Частые вопросы',
    'faq.sub': 'Не нашли ответ? Напишите нам — ответим и посчитаем стоимость.',
    'faq.q1': 'Сколько стоит доставка?',
    'faq.a1': 'Тариф — от $3,5 за килограмм. Итоговая стоимость зависит от веса и объёма груза: напишите нам, и мы сделаем точный расчёт.',
    'faq.q2': 'Сколько времени идёт груз?',
    'faq.a2': 'В Алматы — 4–6 дней, в Москву — 10–18 дней. Это сроки авиадоставки из Китая.',
    'faq.qR': 'Куда вы доставляете?',
    'faq.aR': 'Из Китая в Алматы (Казахстан) и в Москву (Россия). Тариф на оба направления — от $3,5 за килограмм.',
    'faq.q3': 'Что такое объёмный вес?',
    'faq.a3': 'В авиаперевозках лёгкие, но крупные грузы считаются по объёму. Объёмный вес = длина × ширина × высота (см) / 6000. К оплате берётся большее из фактического и объёмного веса.',
    'faq.q4': 'Какие грузы вы принимаете?',
    'faq.a4': 'Мы принимаем коммерческие грузы — партии товаров для бизнеса. Возможность отправки конкретного товара уточняйте у менеджера.',
    'faq.q5': 'Как оформить заявку?',
    'faq.a5': 'Напишите нам в WhatsApp или в Direct Instagram — проконсультируем и рассчитаем стоимость. Можно сразу отправить расчёт из калькулятора на сайте.',

    'cta.eyebrow': 'Контакты',
    'cta.title': 'Готовы отправить груз?',
    'cta.sub': 'Расчёт стоимости и консультация — в WhatsApp и Direct.',
    'cta.wa': 'Написать в WhatsApp',
    'cta.ig': 'Написать в Direct',
    'cta.tel': 'Позвонить',

    'foot.slogan': 'Ваш груз — наш маршрут',
    'foot.tel': 'Телефон',

    'wa.hello': 'Здравствуйте, TOP SAULE! Хочу рассчитать стоимость авиадоставки из Китая.',
    'wa.route': 'Направление',
    'wa.cargo': 'Груз',
    'wa.qty': 'Количество мест',
    'wa.weight': 'Вес 1 места',
    'wa.dims': 'Габариты 1 места',
    'wa.total': 'Общий вес',
    'wa.volume': 'Общий объём',
    'wa.estimate': 'Предварительно по калькулятору',
    'wa.from': 'от'
  },

  kz: {
    'meta.title': 'TOP SAULE — Қытайдан Алматы мен Мәскеуге авиажеткізу',
    'meta.desc': 'TOP SAULE Express Air Cargo — коммерциялық жүктерді Қытайдан әуе жолымен жеткізу: Алматыға 4–6 күнде, Мәскеуге 10–18 күнде. Тариф $3,5/кг-нан. Құнын WhatsApp пен Direct-те есептейміз.',
    'nav.routes': 'Бағыттар',
    'nav.adv': 'Артықшылықтар',
    'nav.process': 'Жұмыс тәртібі',
    'nav.calc': 'Калькулятор',
    'nav.faq': 'Сұрақтар',
    'nav.contacts': 'Байланыс',

    'hero.code': 'авиа, $3,5/кг-нан',
    'hero.title': 'Қытайдан Алматы мен Мәскеуге авиажеткізу',
    'hero.sub': 'Коммерциялық жүктерді қабылдап, ұшақпен жеткіземіз: Алматыға 4–6 күнде, Мәскеуге 10–18 күнде. Тариф — килограмына $3,5-тен бастап.',
    'hero.cta1': 'Құнын есептеу',
    'hero.cta2': 'WhatsApp-қа жазу',
    'hero.alt': 'Әуежай перронында ымыртта ашық люгі бар жүк ұшағына паллеттер тиеліп жатыр',

    'board.route': 'Бағыт',
    'board.time': 'Мерзімі',
    'board.rate': 'Тариф',
    'board.rateV': '$3,5/кг-нан',
    'city.cn': 'Қытай',
    'city.ala': 'Алматы',
    'city.mow': 'Мәскеу',
    'days.ala': '4–6 күн',
    'days.mow': '10–18 күн',
    'board.cargo': 'Жүк',
    'board.cargoV': 'коммерциялық',

    'routes.eyebrow': 'Бағыттар',
    'routes.title': 'Қытайдан екі бағыт',
    'routes.sub': 'Тариф бірдей, мерзімі әртүрлі. Жүкті Қытайда қабылдап, ұшақпен жібереміз.',
    'route.label': 'Әуе рейсі',
    'route.alaCity': 'Алматы, Қазақстан',
    'route.mowCity': 'Мәскеу, Ресей',
    'route.pickAla': 'Алматыға дейін есептеу',
    'route.pickMow': 'Мәскеуге дейін есептеу',

    'adv.eyebrow': 'Неге TOP SAULE',
    'adv.title': 'Жылдам, сенімді, тиімді',
    'adv.sub': 'Коммерциялық жүктерді Қытайдан Алматы мен Мәскеуге әуе жолымен жеткізу — бағасы түсінікті, байланыс мессенджерде.',
    'adv.c1t': 'Коммерциялық жүктерді қабылдау',
    'adv.c1p': 'Бизнеспен жұмыс істейміз: дүкендерге, селлерлерге және көтерме сатып алушыларға арналған тауар партиялары.',
    'adv.c2t': 'Алматыға 4–6 күн, Мәскеуге 10–18 күн',
    'adv.c2p': 'Апталап күтудің орнына әуе тасымалы: тауар сөреге және сатып алушыға тезірек жетеді.',
    'adv.c3t': 'Екі бағытқа да тариф $3,5/кг-нан',
    'adv.c3p': 'Құнын жүктің салмағы мен көлеміне қарай есептеп, алдын ала айтамыз.',
    'adv.c4t': 'WhatsApp және Direct арқылы байланыс',
    'adv.c4p': 'Сізге ыңғайлы жерде кеңес береміз және құнын есептейміз: WhatsApp-та немесе Instagram Direct-те.',
    'aud.title': 'Кімге қолайлы',
    'aud.list': 'маркетплейс селлерлеріне, дүкендер мен бутиктерге, көтерме сатып алушыларға, өндірістерге',

    'proc.eyebrow': 'Жүк бағыты',
    'proc.title': 'Қалай жұмыс істейміз',
    'proc.sub': 'Өтінімнен бастап жүкті алғанға дейін — бес қадам. Алматыға жүк 4–6 күнде, Мәскеуге 10–18 күнде жетеді.',
    'proc.cta': 'Өтінім қалдыру',
    'proc.s1t': 'Өтінім',
    'proc.s1p': 'WhatsApp немесе Direct-ке жазасыз: қандай жүк, салмағы қанша, көлемі қандай.',
    'proc.s2c': 'салмақ × көлем',
    'proc.s2t': 'Есептеу',
    'proc.s2p': 'Салмағы мен көлемін ескеріп, құнын есептейміз және мәліметтерді келісеміз.',
    'proc.s3t': 'Қытайда қабылдау',
    'proc.s3p': 'Жүгіңізді Қытайда қабылдап, жөнелтуге дайындаймыз.',
    'proc.s4t': 'Әуе рейсі',
    'proc.s4p': 'Жүк ұшақпен ұшады: Алматыға 4–6 күн, Мәскеуге 10–18 күн.',
    'proc.s5t': 'Алматыда немесе Мәскеуде алу',
    'proc.s5p': 'Жүк баратын қалаға келеді, сіз оны аласыз.',

    'calc.eyebrow': 'Онлайн есептеу',
    'calc.title': 'Жеткізу калькуляторы',
    'calc.sub': 'Салмағы мен өлшемдерін енгізіңіз — шамамен құнын көрсетеміз. Нақты бағаны менеджер растайды.',
    'calc.route': 'Бағыт',
    'calc.weight': 'Бір орынның салмағы, кг',
    'calc.sheet': 'Есептеуге өтінім',
    'calc.l': 'Ұзындығы, см',
    'calc.w': 'Ені, см',
    'calc.h': 'Биіктігі, см',
    'calc.qty': 'Орын саны',
    'calc.desc': 'Қандай жүк, міндетті емес',
    'calc.descPh': 'Киім, аксессуарлар',
    'calc.hint': 'Төлемге екі салмақтың үлкені алынады: нақты немесе көлемдік (Ұ × Е × Б / 6000). Оны $3,5/кг-нан басталатын тарифке көбейтеміз.',
    'calc.resLabel': 'Шамамен құны, бастап',
    'calc.empty': 'Жүктің салмағы мен өлшемдерін енгізіңіз',
    'calc.byActual': 'Нақты салмақ бойынша есептейміз',
    'calc.byVolume': 'Көлемдік салмақ бойынша есептейміз: жүк жеңіл, бірақ көлемді',
    'calc.actual': 'Нақты салмақ',
    'calc.vol': 'Көлемдік салмақ',
    'calc.charge': 'Есептік салмақ',
    'calc.volume': 'Көлемі',
    'calc.send': 'Есепті WhatsApp-қа жіберу',
    'calc.note': 'Есеп болжамды. Соңғы құнын менеджер айтады.',
    'tag.from': 'Қайдан',
    'tag.to': 'Қайда',
    'tag.qty': 'Орын',
    'unit.kg': 'кг',
    'unit.m3': 'м³',

    'faq.eyebrow': 'Сұрақтар',
    'faq.title': 'Жиі қойылатын сұрақтар',
    'faq.sub': 'Жауап таппадыңыз ба? Бізге жазыңыз — жауап беріп, құнын есептейміз.',
    'faq.q1': 'Жеткізу қанша тұрады?',
    'faq.a1': 'Тариф — килограмына $3,5-тен бастап. Соңғы құны жүктің салмағы мен көлеміне байланысты: бізге жазыңыз, нақты есептеп береміз.',
    'faq.q2': 'Жүк қанша уақытта жетеді?',
    'faq.a2': 'Алматыға — 4–6 күн, Мәскеуге — 10–18 күн. Бұл Қытайдан авиажеткізу мерзімдері.',
    'faq.qR': 'Қай қалаларға жеткізесіздер?',
    'faq.aR': 'Қытайдан Алматыға (Қазақстан) және Мәскеуге (Ресей). Екі бағытқа да тариф — килограмына $3,5-тен бастап.',
    'faq.q3': 'Көлемдік салмақ дегеніміз не?',
    'faq.a3': 'Әуе тасымалында жеңіл, бірақ көлемді жүктер көлеміне қарай есептеледі. Көлемдік салмақ = ұзындығы × ені × биіктігі (см) / 6000. Төлемге нақты және көлемдік салмақтың үлкені алынады.',
    'faq.q4': 'Қандай жүктерді қабылдайсыздар?',
    'faq.a4': 'Біз коммерциялық жүктерді — бизнеске арналған тауар партияларын қабылдаймыз. Нақты тауарды жіберу мүмкіндігін менеджерден нақтылаңыз.',
    'faq.q5': 'Өтінімді қалай беруге болады?',
    'faq.a5': 'Бізге WhatsApp немесе Instagram Direct арқылы жазыңыз — кеңес беріп, құнын есептейміз. Сайттағы калькулятордан есепті бірден жіберуге болады.',

    'cta.eyebrow': 'Байланыс',
    'cta.title': 'Жүк жіберуге дайынсыз ба?',
    'cta.sub': 'Құнын есептеу және кеңес — WhatsApp пен Direct-те.',
    'cta.wa': 'WhatsApp-қа жазу',
    'cta.ig': 'Direct-ке жазу',
    'cta.tel': 'Қоңырау шалу',

    'foot.slogan': 'Сіздің жүгіңіз — біздің бағытымыз',
    'foot.tel': 'Телефон',

    'wa.hello': 'Сәлеметсіз бе, TOP SAULE! Қытайдан авиажеткізу құнын есептегім келеді.',
    'wa.route': 'Бағыт',
    'wa.cargo': 'Жүк',
    'wa.qty': 'Орын саны',
    'wa.weight': 'Бір орынның салмағы',
    'wa.dims': 'Бір орынның өлшемдері',
    'wa.total': 'Жалпы салмақ',
    'wa.volume': 'Жалпы көлем',
    'wa.estimate': 'Калькулятор бойынша алдын ала',
    'wa.from': 'бастап'
  }
};

/* ---------------------------------------------------------
   Helpers
   --------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nf = (n, d = 0) => new Intl.NumberFormat('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const nfAuto = (n, max = 2) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: max }).format(n);
const money = (n) => '$' + nf(n, n % 1 ? 2 : 0);
const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

let lang = CONFIG.defaultLang;
const t = (key) => (I18N[lang] && I18N[lang][key] !== undefined ? I18N[lang][key] : I18N.ru[key]);

/* ---------------------------------------------------------
   Language
   --------------------------------------------------------- */
function setLang(next) {
  lang = I18N[next] ? next : 'ru';
  document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru';
  document.title = t('meta.title');
  const md = $('meta[name="description"]');
  if (md) md.setAttribute('content', t('meta.desc'));

  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach((el) => el.setAttribute('placeholder', t(el.dataset.i18nPh)));
  $$('[data-i18n-alt]').forEach((el) => el.setAttribute('alt', t(el.dataset.i18nAlt)));
  $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));

  $$('.lang__btn').forEach((b) => {
    const on = b.dataset.lang === lang;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  $$('[data-wa]').forEach((a) => (a.href = waLink(t('wa.hello'))));

  calcUpdate(false);
  try { localStorage.setItem('ts-lang', lang); } catch (e) {}
}

/* ---------------------------------------------------------
   Calculator
   --------------------------------------------------------- */
const calc = {
  w: $('#cWeight'), l: $('#cL'), wd: $('#cW'), h: $('#cH'), q: $('#cQty'), d: $('#cDesc'),
  tag: $('#tag'), price: $('#rPrice'), basis: $('#rBasis'), qty: $('#rQty'),
  actual: $('#rActual'), volW: $('#rVolW'), charge: $('#rCharge'), volume: $('#rVolume'),
  to: $('#rTo'), toCity: $('#rToCity'), days: $('#rDays'),
  send: $('#calcSend'), last: 0, raf: 0, printT: 0
};
const routeKey = () => { const r = $('#calcForm').elements.route.value; return CONFIG.routes[r] ? r : 'ala'; };
const num = (el) => { const v = parseFloat(String(el.value).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; };

function tweenPrice(to) {
  const from = calc.last;
  calc.last = to;
  cancelAnimationFrame(calc.raf);
  if (reduceMotion || from === to) { calc.price.textContent = money(to); return; }
  const start = performance.now(), dur = 400;
  const step = (now) => {
    const p = Math.min(1, (now - start) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    calc.price.textContent = p < 1 ? '$' + nf(Math.round(from + (to - from) * e)) : money(to);
    if (p < 1) calc.raf = requestAnimationFrame(step);
  };
  calc.raf = requestAnimationFrame(step);
}

function reprint() {
  if (reduceMotion) return;
  calc.tag.classList.add('is-printing');
  clearTimeout(calc.printT);
  calc.printT = setTimeout(() => calc.tag.classList.remove('is-printing'), 160);
}

function calcUpdate(animate = true) {
  const w = num(calc.w), L = num(calc.l), W = num(calc.wd), H = num(calc.h);
  const q = Math.max(1, Math.round(num(calc.q)) || 1);
  const kg = t('unit.kg'), m3 = t('unit.m3');
  const r = routeKey(), route = CONFIG.routes[r];

  const hasDims = L && W && H;
  const actual = w * q;
  const volume = hasDims ? (L * W * H) / 1e6 * q : 0;
  const volW = hasDims ? (L * W * H) / CONFIG.volumetricDivisor * q : 0;
  const charge = Math.max(actual, volW);
  const cost = Math.round(charge * route.ratePerKg * 100) / 100;

  calc.to.textContent = route.code;
  calc.toCity.textContent = t('city.' + r);
  calc.days.textContent = t('days.' + r);
  calc.qty.textContent = q;
  calc.actual.textContent = actual ? `${nfAuto(actual)} ${kg}` : '—';
  calc.volW.textContent = volW ? `${nfAuto(volW)} ${kg}` : '—';
  calc.charge.textContent = charge ? `${nfAuto(charge)} ${kg}` : '—';
  calc.volume.textContent = volume ? `${nfAuto(volume, 3)} ${m3}` : '—';
  $('#rowActual').classList.toggle('is-used', !!charge && actual >= volW);
  $('#rowVol').classList.toggle('is-used', !!charge && volW > actual);

  calc.basis.textContent = !charge ? t('calc.empty') : (volW > actual ? t('calc.byVolume') : t('calc.byActual'));

  if (animate) { tweenPrice(cost); reprint(); }
  else { calc.last = cost; calc.price.textContent = money(cost); }

  // WhatsApp message with the calculation
  let msg = t('wa.hello');
  if (charge) {
    const lines = ['', `${t('wa.route')}: ${t('city.cn')} → ${t('city.' + r)} (${t('days.' + r)})`];
    const desc = calc.d.value.trim();
    if (desc) lines.push(`${t('wa.cargo')}: ${desc}`);
    lines.push(`${t('wa.qty')}: ${q}`);
    if (w) lines.push(`${t('wa.weight')}: ${nfAuto(w)} ${kg}`);
    if (hasDims) lines.push(`${t('wa.dims')}: ${nfAuto(L)}×${nfAuto(W)}×${nfAuto(H)} см`);
    if (actual) lines.push(`${t('wa.total')}: ${nfAuto(actual)} ${kg}`);
    if (volume) lines.push(`${t('wa.volume')}: ${nfAuto(volume, 3)} ${m3}`);
    const price = money(cost);
    lines.push(lang === 'kz' ? `${t('wa.estimate')}: ${price}-${t('wa.from')}` : `${t('wa.estimate')}: ${t('wa.from')} ${price}`);
    msg += '\n' + lines.join('\n');
  }
  calc.send.href = waLink(msg);
}

function initCalc() {
  const form = $('#calcForm');
  form.addEventListener('input', () => calcUpdate(true));
  form.addEventListener('submit', (e) => e.preventDefault());
  $$('[data-pick]').forEach((a) => a.addEventListener('click', () => {
    const radio = form.querySelector(`input[name="route"][value="${a.dataset.pick}"]`);
    if (radio && !radio.checked) { radio.checked = true; calcUpdate(true); }
  }));
  $$('.stepper__btn').forEach((b) => b.addEventListener('click', () => {
    calc.q.value = Math.max(1, (parseInt(calc.q.value, 10) || 1) + Number(b.dataset.step));
    calcUpdate(true);
  }));
}

/* ---------------------------------------------------------
   Header, menu, floating WhatsApp
   --------------------------------------------------------- */
function initHeader() {
  const header = $('#header');
  const wa = $('.wa-float');
  const hero = $('.hero');
  const burger = $('#burger'), nav = $('#nav');

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 16);
    wa.classList.toggle('is-visible', y > hero.offsetHeight * 0.7);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  const links = $$('.nav a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((l) => { const s = $(l.getAttribute('href')); if (s) io.observe(s); });

  $$('.lang__btn').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
}

/* ---------------------------------------------------------
   Entrance: the hero rises once per visit (see the inline script in <head>)
   --------------------------------------------------------- */
function initEntrance() {
  if (!document.documentElement.classList.contains('intro')) return;
  requestAnimationFrame(() => requestAnimationFrame(() => $$('[data-enter]').forEach((el) => el.classList.add('is-in'))));
}

/* ---------------------------------------------------------
   Boot
   --------------------------------------------------------- */
(function boot() {
  let saved = null;
  try { saved = localStorage.getItem('ts-lang'); } catch (e) {}
  const navLang = (navigator.language || '').toLowerCase();
  $('#year').textContent = new Date().getFullYear();

  initCalc();
  setLang(saved || (navLang.startsWith('kk') ? 'kz' : CONFIG.defaultLang));
  initHeader();
  initEntrance();
})();
