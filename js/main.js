/* =========================================================
   TOP SAULE — Express Air Cargo
   Настройки сайта: меняйте значения здесь.
   ========================================================= */
const CONFIG = {
  whatsapp: '77051051099',        // номер WhatsApp без «+» и пробелов
  ratePerKg: 3.5,                 // тариф, $ за кг (показывается как «от»)
  volumetricDivisor: 6000,        // объёмный вес = Д×Ш×В (см) / 6000
  defaultLang: 'ru'               // 'ru' или 'kz'
};

/* ---------------------------------------------------------
   Переводы / Аудармалар
   --------------------------------------------------------- */
const I18N = {
  ru: {
    'meta.title': 'TOP SAULE — авиадоставка из Китая в Казахстан за 5–7 дней',
    'meta.desc': 'TOP SAULE Express Air Cargo — авиадоставка коммерческих грузов из Китая в Казахстан. Срок 5–7 дней, тариф от $3,5/кг. Расчёт стоимости в WhatsApp и Direct.',
    'nav.adv': 'Преимущества',
    'nav.process': 'Как работаем',
    'nav.calc': 'Калькулятор',
    'nav.faq': 'Вопросы',
    'nav.contacts': 'Контакты',

    'hero.badge': 'Express Air Cargo · Китай → Казахстан',
    'hero.title': [['Авиадоставка', 0], ['из Китая в Казахстан', 1]],
    'hero.sub': 'Принимаем коммерческие грузы и доставляем их самолётом за 5–7 дней. Тариф — от $3,5 за килограмм. Быстро, надёжно, выгодно.',
    'hero.cta1': 'Рассчитать стоимость',
    'hero.cta2': 'Написать в WhatsApp',
    'hero.s1': 'дней в пути',
    'hero.s2': 'минимальный тариф за 1 кг',
    'hero.s3': 'коммерческие грузы',
    'hero.down': 'Листайте вниз',

    'map.cn': 'Китай',
    'map.kz': 'Казахстан',
    'chip.days': '5–7 дней',
    'chip.rate': 'от $3,5/кг',
    'pass.title': 'Посадочный талон',
    'pass.cargo': 'Груз',
    'pass.cargoV': 'Коммерческий',
    'pass.time': 'В пути',
    'pass.rate': 'Тариф',
    'pass.status': 'Готов к вылету',

    'marquee': ['Авиадоставка', 'Срок 5–7 дней', 'Тариф от $3,5/кг', 'Коммерческие грузы', 'Китай → Казахстан', 'Быстро · Надёжно · Выгодно'],
    'big2': 'БЫСТРО · НАДЁЖНО · ВЫГОДНО ·',

    'adv.eyebrow': 'Почему TOP SAULE',
    'adv.title': 'Быстро. Надёжно. Выгодно.',
    'adv.sub': 'TOP SAULE Express Air Cargo — авиадоставка коммерческих грузов из Китая в Казахстан.',
    'adv.c1t': 'Приём коммерческих грузов',
    'adv.c1p': 'Работаем с бизнесом: партии товаров для магазинов, селлеров и оптовых покупателей.',
    'adv.c2t': 'Срок доставки 5–7 дней',
    'adv.c2p': 'Авиаперевозка вместо долгих недель в пути: товар быстрее попадает на полки и к покупателям.',
    'adv.c3t': 'Тариф от $3,5/кг',
    'adv.c3p': 'Стоимость считаем по весу и объёму груза — и называем её заранее.',
    'adv.c4t': 'Связь в WhatsApp и Direct',
    'adv.c4p': 'Консультируем и считаем стоимость там, где вам удобно: в WhatsApp или в Direct Instagram.',
    'aud.title': 'Кому подходит:',
    'aud.1': 'Селлеры маркетплейсов',
    'aud.2': 'Магазины и бутики',
    'aud.3': 'Оптовые покупатели',
    'aud.4': 'Производства и бизнес',

    'proc.eyebrow': 'Маршрут груза',
    'proc.title': 'Как мы работаем',
    'proc.sub': 'От заявки до получения — пять простых шагов. Груз в пути всего 5–7 дней.',
    'proc.cta': 'Оставить заявку',
    'proc.s1t': 'Заявка',
    'proc.s1p': 'Пишете нам в WhatsApp или Direct: что за груз, сколько весит, какой объём.',
    'proc.s2t': 'Расчёт',
    'proc.s2p': 'Считаем стоимость с учётом веса и объёма и согласовываем детали.',
    'proc.s3t': 'Приём в Китае',
    'proc.s3p': 'Принимаем ваш груз в Китае и готовим его к отправке.',
    'proc.s4t': 'Авиаперелёт',
    'proc.s4p': 'Груз летит самолётом — это самый быстрый способ доставки.',
    'proc.s5t': 'Казахстан за 5–7 дней',
    'proc.s5p': 'Груз прибывает в Казахстан, и вы его получаете.',

    'calc.eyebrow': 'Онлайн-расчёт',
    'calc.title': 'Калькулятор доставки',
    'calc.sub': 'Введите вес и габариты — покажем примерную стоимость. Точную цену подтвердит менеджер.',
    'calc.weight': 'Вес одного места, кг',
    'calc.dims': 'Габариты одного места, см',
    'calc.l': 'Длина',
    'calc.w': 'Ширина',
    'calc.h': 'Высота',
    'calc.qty': 'Количество мест',
    'calc.desc': 'Что за груз (необязательно)',
    'calc.descPh': 'Одежда, аксессуары…',
    'calc.hintT': 'Как считается стоимость',
    'calc.hintP': 'Сравниваем фактический и объёмный вес груза и берём больший. Его умножаем на тариф от $3,5/кг.',
    'calc.resLabel': 'Примерная стоимость, от',
    'calc.empty': 'Введите вес и габариты груза',
    'calc.byActual': 'Считаем по фактическому весу',
    'calc.byVolume': 'Считаем по объёмному весу — груз лёгкий, но объёмный',
    'calc.actual': 'Фактический вес',
    'calc.vol': 'Объёмный вес',
    'calc.charge': 'Расчётный вес',
    'calc.volume': 'Объём',
    'calc.send': 'Отправить расчёт в WhatsApp',
    'calc.note': 'Расчёт ориентировочный: тариф от $3,5/кг, объёмный вес = Д×Ш×В / 6000. Итоговую стоимость назовёт менеджер.',
    'unit.kg': 'кг',
    'unit.m3': 'м³',

    'faq.eyebrow': 'FAQ',
    'faq.title': 'Частые вопросы',
    'faq.sub': 'Не нашли ответ? Напишите нам — ответим и посчитаем стоимость.',
    'faq.q1': 'Сколько стоит доставка?',
    'faq.a1': 'Тариф — от $3,5 за килограмм. Итоговая стоимость зависит от веса и объёма груза: напишите нам, и мы сделаем точный расчёт.',
    'faq.q2': 'Сколько времени идёт груз?',
    'faq.a2': 'Срок авиадоставки из Китая в Казахстан — 5–7 дней.',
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

    'foot.slogan': 'Ваш груз — наш маршрут!',
    'foot.note': '«Сәуле» по-казахски — «луч света». Быстро и напрямую — как луч.',

    'wa.hello': 'Здравствуйте, TOP SAULE! Хочу рассчитать стоимость авиадоставки из Китая в Казахстан.',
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
    'meta.title': 'TOP SAULE — Қытайдан Қазақстанға 5–7 күнде авиажеткізу',
    'meta.desc': 'TOP SAULE Express Air Cargo — коммерциялық жүктерді Қытайдан Қазақстанға әуе жолымен жеткізу. Мерзімі 5–7 күн, тариф $3,5/кг-нан. Құнын WhatsApp пен Direct-те есептейміз.',
    'nav.adv': 'Артықшылықтар',
    'nav.process': 'Жұмыс тәртібі',
    'nav.calc': 'Калькулятор',
    'nav.faq': 'Сұрақтар',
    'nav.contacts': 'Байланыс',

    'hero.badge': 'Express Air Cargo · Қытай → Қазақстан',
    'hero.title': [['Қытайдан Қазақстанға', 1], ['авиажеткізу', 0]],
    'hero.sub': 'Коммерциялық жүктерді қабылдап, ұшақпен 5–7 күнде жеткіземіз. Тариф — килограмына $3,5-тен бастап. Жылдам, сенімді, тиімді.',
    'hero.cta1': 'Құнын есептеу',
    'hero.cta2': 'WhatsApp-қа жазу',
    'hero.s1': 'күн жолда',
    'hero.s2': '1 кг үшін ең төменгі тариф',
    'hero.s3': 'коммерциялық жүктер',
    'hero.down': 'Төмен айналдырыңыз',

    'map.cn': 'Қытай',
    'map.kz': 'Қазақстан',
    'chip.days': '5–7 күн',
    'chip.rate': '$3,5/кг-нан',
    'pass.title': 'Отырғызу талоны',
    'pass.cargo': 'Жүк',
    'pass.cargoV': 'Коммерциялық',
    'pass.time': 'Жолда',
    'pass.rate': 'Тариф',
    'pass.status': 'Ұшуға дайын',

    'marquee': ['Авиажеткізу', 'Мерзімі 5–7 күн', 'Тариф $3,5/кг-нан', 'Коммерциялық жүктер', 'Қытай → Қазақстан', 'Жылдам · Сенімді · Тиімді'],
    'big2': 'ЖЫЛДАМ · СЕНІМДІ · ТИІМДІ ·',

    'adv.eyebrow': 'Неге TOP SAULE',
    'adv.title': 'Жылдам. Сенімді. Тиімді.',
    'adv.sub': 'TOP SAULE Express Air Cargo — коммерциялық жүктерді Қытайдан Қазақстанға әуе жолымен жеткізу.',
    'adv.c1t': 'Коммерциялық жүктерді қабылдау',
    'adv.c1p': 'Бизнеспен жұмыс істейміз: дүкендерге, селлерлерге және көтерме сатып алушыларға арналған тауар партиялары.',
    'adv.c2t': 'Жеткізу мерзімі 5–7 күн',
    'adv.c2p': 'Апталап күтудің орнына әуе тасымалы: тауар сөреге және сатып алушыға тезірек жетеді.',
    'adv.c3t': 'Тариф $3,5/кг-нан',
    'adv.c3p': 'Құнын жүктің салмағы мен көлеміне қарай есептеп, алдын ала айтамыз.',
    'adv.c4t': 'WhatsApp және Direct арқылы байланыс',
    'adv.c4p': 'Сізге ыңғайлы жерде кеңес береміз және құнын есептейміз: WhatsApp-та немесе Instagram Direct-те.',
    'aud.title': 'Кімге қолайлы:',
    'aud.1': 'Маркетплейс селлерлері',
    'aud.2': 'Дүкендер мен бутиктер',
    'aud.3': 'Көтерме сатып алушылар',
    'aud.4': 'Өндіріс пен бизнес',

    'proc.eyebrow': 'Жүк бағыты',
    'proc.title': 'Қалай жұмыс істейміз',
    'proc.sub': 'Өтінімнен бастап жүкті алғанға дейін — бес қарапайым қадам. Жүк жолда небәрі 5–7 күн.',
    'proc.cta': 'Өтінім қалдыру',
    'proc.s1t': 'Өтінім',
    'proc.s1p': 'WhatsApp немесе Direct-ке жазасыз: қандай жүк, салмағы қанша, көлемі қандай.',
    'proc.s2t': 'Есептеу',
    'proc.s2p': 'Салмағы мен көлемін ескеріп, құнын есептейміз және мәліметтерді келісеміз.',
    'proc.s3t': 'Қытайда қабылдау',
    'proc.s3p': 'Жүгіңізді Қытайда қабылдап, жөнелтуге дайындаймыз.',
    'proc.s4t': 'Әуе рейсі',
    'proc.s4p': 'Жүк ұшақпен ұшады — бұл жеткізудің ең жылдам тәсілі.',
    'proc.s5t': '5–7 күнде Қазақстанда',
    'proc.s5p': 'Жүк Қазақстанға келеді, сіз оны аласыз.',

    'calc.eyebrow': 'Онлайн есептеу',
    'calc.title': 'Жеткізу калькуляторы',
    'calc.sub': 'Салмағы мен өлшемдерін енгізіңіз — шамамен құнын көрсетеміз. Нақты бағаны менеджер растайды.',
    'calc.weight': 'Бір орынның салмағы, кг',
    'calc.dims': 'Бір орынның өлшемдері, см',
    'calc.l': 'Ұзындығы',
    'calc.w': 'Ені',
    'calc.h': 'Биіктігі',
    'calc.qty': 'Орын саны',
    'calc.desc': 'Қандай жүк (міндетті емес)',
    'calc.descPh': 'Киім, аксессуарлар…',
    'calc.hintT': 'Құны қалай есептеледі',
    'calc.hintP': 'Жүктің нақты және көлемдік салмағын салыстырып, үлкенін аламыз. Оны $3,5/кг-нан басталатын тарифке көбейтеміз.',
    'calc.resLabel': 'Шамамен құны, бастап',
    'calc.empty': 'Жүктің салмағы мен өлшемдерін енгізіңіз',
    'calc.byActual': 'Нақты салмақ бойынша есептейміз',
    'calc.byVolume': 'Көлемдік салмақ бойынша есептейміз — жүк жеңіл, бірақ көлемді',
    'calc.actual': 'Нақты салмақ',
    'calc.vol': 'Көлемдік салмақ',
    'calc.charge': 'Есептік салмақ',
    'calc.volume': 'Көлемі',
    'calc.send': 'Есепті WhatsApp-қа жіберу',
    'calc.note': 'Есеп болжамды: тариф $3,5/кг-нан, көлемдік салмақ = Ұ×Е×Б / 6000. Соңғы құнын менеджер айтады.',
    'unit.kg': 'кг',
    'unit.m3': 'м³',

    'faq.eyebrow': 'FAQ',
    'faq.title': 'Жиі қойылатын сұрақтар',
    'faq.sub': 'Жауап таппадыңыз ба? Бізге жазыңыз — жауап беріп, құнын есептейміз.',
    'faq.q1': 'Жеткізу қанша тұрады?',
    'faq.a1': 'Тариф — килограмына $3,5-тен бастап. Соңғы құны жүктің салмағы мен көлеміне байланысты: бізге жазыңыз, нақты есептеп береміз.',
    'faq.q2': 'Жүк қанша уақытта жетеді?',
    'faq.a2': 'Қытайдан Қазақстанға авиажеткізу мерзімі — 5–7 күн.',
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

    'foot.slogan': 'Сіздің жүгіңіз — біздің бағытымыз!',
    'foot.note': 'Сәуле — күн сәулесіндей жылдам әрі тура.',

    'wa.hello': 'Сәлеметсіз бе, TOP SAULE! Қытайдан Қазақстанға авиажеткізу құнын есептегім келеді.',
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
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const nf = (n, d = 0) => new Intl.NumberFormat('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const nfAuto = (n, max = 2) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: max }).format(n);
const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

let lang = CONFIG.defaultLang;
const t = (key) => (I18N[lang] && I18N[lang][key] !== undefined ? I18N[lang][key] : I18N.ru[key]);

/* ---------------------------------------------------------
   Language
   --------------------------------------------------------- */
function splitTitle(animate) {
  const h1 = $('#heroTitle');
  const parts = t('hero.title');
  h1.classList.remove('is-in');
  h1.innerHTML = '';
  let i = 0;
  parts.forEach(([text, accent], pi) => {
    text.split(' ').forEach((word) => {
      const w = document.createElement('span');
      w.className = 'w' + (accent ? ' accent' : '');
      const inner = document.createElement('span');
      inner.textContent = word;
      inner.style.setProperty('--i', i++);
      w.appendChild(inner);
      h1.appendChild(w);
      h1.appendChild(document.createTextNode(' '));
    });
    if (pi === 0 && parts.length > 1) h1.appendChild(document.createElement('br'));
  });
  h1.setAttribute('aria-label', parts.map((p) => p[0]).join(' '));
  if (animate) requestAnimationFrame(() => requestAnimationFrame(() => h1.classList.add('is-in')));
}

const PLANE_SVG = '<svg class="pl" viewBox="-34 -28 68 56" aria-hidden="true"><path fill="currentColor" d="M32 0 Q32 -3.5 26 -3.5 L8 -3.5 L-6 -26 L-12 -26 L-4 -3.5 L-20 -3.5 L-26 -12 L-30 -12 L-27 -3 L-30 0 L-27 3 L-30 12 L-26 12 L-20 3.5 L-4 3.5 L-12 26 L-6 26 L8 3.5 L26 3.5 Q32 3.5 32 0 Z"/></svg>';

function buildMarquee() {
  const track = $('#marquee');
  const items = t('marquee');
  const chunk = items.map((s) => `<span>${s}${PLANE_SVG}</span>`).join('');
  track.innerHTML = chunk + chunk + chunk + chunk;
}

function buildBigText() {
  $('#bigRow1').innerHTML = Array(6).fill(`CHINA${PLANE_SVG}KAZAKHSTAN${PLANE_SVG}`).join('');
  $('#bigRow2').textContent = Array(6).fill(t('big2')).join(' ') ;
}

function setLang(next, opts = {}) {
  lang = I18N[next] ? next : 'ru';
  document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru';
  document.title = t('meta.title');
  const md = $('meta[name="description"]');
  if (md) md.setAttribute('content', t('meta.desc'));

  $$('[data-i18n]').forEach((el) => {
    const v = t(el.dataset.i18n);
    if (typeof v === 'string') el.textContent = v;
  });
  $$('[data-i18n-ph]').forEach((el) => el.setAttribute('placeholder', t(el.dataset.i18nPh)));
  $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));

  const lg = $('.lang');
  lg.dataset.active = lang;
  $$('.lang__btn').forEach((b) => {
    const on = b.dataset.lang === lang;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', on);
  });

  $$('[data-wa]').forEach((a) => (a.href = waLink(t('wa.hello'))));

  splitTitle(opts.animateTitle !== false);
  buildMarquee();
  buildBigText();
  calcUpdate(false);
  try { localStorage.setItem('ts-lang', lang); } catch (e) {}
}

/* ---------------------------------------------------------
   Calculator
   --------------------------------------------------------- */
const calc = {
  w: $('#cWeight'), l: $('#cL'), wd: $('#cW'), h: $('#cH'), q: $('#cQty'), d: $('#cDesc'),
  price: $('#rPrice'), basis: $('#rBasis'), actual: $('#rActual'), volW: $('#rVolW'),
  charge: $('#rCharge'), volume: $('#rVolume'), send: $('#calcSend'), last: 0
};
const num = (el) => { const v = parseFloat(String(el.value).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; };

function animatePrice(to) {
  const from = calc.last;
  calc.last = to;
  if (reduceMotion || from === to) { calc.price.textContent = '$' + nf(to, to % 1 ? 2 : 0); return; }
  const start = performance.now(), dur = 600;
  const step = (now) => {
    const p = Math.min(1, (now - start) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    const v = from + (to - from) * e;
    calc.price.textContent = '$' + nf(p < 1 ? Math.round(v) : v, p < 1 ? 0 : (v % 1 ? 2 : 0));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  const box = calc.price.parentElement;
  box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
}

function calcUpdate(animate = true) {
  const w = num(calc.w), L = num(calc.l), W = num(calc.wd), H = num(calc.h);
  const q = Math.max(1, Math.round(num(calc.q)) || 1);
  const kg = t('unit.kg'), m3 = t('unit.m3');

  const hasDims = L && W && H;
  const actual = w * q;
  const volume = hasDims ? (L * W * H) / 1e6 * q : 0;
  const volW = hasDims ? (L * W * H) / CONFIG.volumetricDivisor * q : 0;
  const charge = Math.max(actual, volW);
  const cost = Math.round(charge * CONFIG.ratePerKg * 100) / 100;

  calc.actual.textContent = actual ? `${nfAuto(actual)} ${kg}` : '—';
  calc.volW.textContent = volW ? `${nfAuto(volW)} ${kg}` : '—';
  calc.charge.textContent = charge ? `${nfAuto(charge)} ${kg}` : '—';
  calc.volume.textContent = volume ? `${nfAuto(volume, 3)} ${m3}` : '—';

  const rowA = calc.actual.parentElement, rowV = calc.volW.parentElement;
  rowA.classList.toggle('is-used', !!charge && actual >= volW);
  rowV.classList.toggle('is-used', !!charge && volW > actual);

  if (!charge) calc.basis.textContent = t('calc.empty');
  else calc.basis.textContent = volW > actual ? t('calc.byVolume') : t('calc.byActual');

  if (animate) animatePrice(cost);
  else { calc.last = cost; calc.price.textContent = '$' + nf(cost, cost % 1 ? 2 : 0); }

  // WhatsApp message
  let msg = t('wa.hello');
  if (charge) {
    const lines = [''];
    const desc = calc.d.value.trim();
    if (desc) lines.push(`${t('wa.cargo')}: ${desc}`);
    lines.push(`${t('wa.qty')}: ${q}`);
    if (w) lines.push(`${t('wa.weight')}: ${nfAuto(w)} ${kg}`);
    if (hasDims) lines.push(`${t('wa.dims')}: ${nfAuto(L)}×${nfAuto(W)}×${nfAuto(H)} см`);
    if (actual) lines.push(`${t('wa.total')}: ${nfAuto(actual)} ${kg}`);
    if (volume) lines.push(`${t('wa.volume')}: ${nfAuto(volume, 3)} ${m3}`);
    const price = '$' + nf(cost, cost % 1 ? 2 : 0);
    lines.push(lang === 'kz' ? `${t('wa.estimate')}: ${price}-${t('wa.from')}` : `${t('wa.estimate')}: ${t('wa.from')} ${price}`);
    msg += '\n' + lines.join('\n');
  }
  calc.send.href = waLink(msg);
}

function initCalc() {
  $('#calcForm').addEventListener('input', () => calcUpdate(true));
  $('#calcForm').addEventListener('submit', (e) => e.preventDefault());
  $$('.stepper__btn').forEach((b) => b.addEventListener('click', () => {
    const v = Math.max(1, (parseInt(calc.q.value, 10) || 1) + Number(b.dataset.step));
    calc.q.value = v;
    calcUpdate(true);
  }));
}

/* ---------------------------------------------------------
   UI: header, nav, progress, reveal
   --------------------------------------------------------- */
function initHeader() {
  const header = $('#header');
  const bar = $('.progress__bar');
  const wa = $('.wa-float');
  const hero = $('.hero');
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    header.classList.toggle('is-scrolled', y > 30);
    const menuOpen = $('#nav').classList.contains('is-open');
    header.classList.toggle('is-hidden', !menuOpen && y > 500 && y > lastY + 4);
    if (y < lastY - 4 || y < 500) header.classList.remove('is-hidden');
    wa.classList.toggle('is-visible', y > hero.offsetHeight * 0.6);
    hero.style.setProperty('--scroll', Math.min(y, 1200));
    lastY = y;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  // burger
  const burger = $('#burger'), nav = $('#nav');
  const close = () => { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
  burger.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('a', nav).forEach((a) => a.addEventListener('click', close));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  // active section in nav
  const links = $$('.nav a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((l) => { const s = $(l.getAttribute('href')); if (s) io.observe(s); });

  // language
  $$('.lang__btn').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
}

function initReveal() {
  const els = $$('[data-reveal]');
  if (!('IntersectionObserver' in window) || reduceMotion) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach((e) => io.observe(e));
}

function initCounters() {
  const els = $$('[data-count]');
  const run = (el) => {
    const to = parseFloat(el.dataset.count), d = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion) { el.textContent = nf(to, d); return; }
    const start = performance.now(), dur = 1600;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = nf(to * (1 - Math.pow(1 - p, 4)), d);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
  });
  els.forEach((e) => io.observe(e));
}

/* ---------------------------------------------------------
   Pointer effects: tilt, spotlight, magnetic
   --------------------------------------------------------- */
function initPointerFx() {
  if (!finePointer || reduceMotion) return;
  $$('.tilt').forEach((el) => {
    const max = el.classList.contains('pass') ? 10 : 7;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', ((x - 0.5) * max).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((0.5 - y) * max).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });
  $$('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px');
      el.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); });
  });
}

/* ---------------------------------------------------------
   Scroll-linked: big text, timeline
   --------------------------------------------------------- */
function initScrollFx() {
  const rows = $$('.bigtext__row');
  const timeline = $('#timeline');
  const steps = $$('.step');
  let ticking = false;

  const update = () => {
    const vh = innerHeight;
    rows.forEach((row) => {
      const r = row.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const speed = parseFloat(row.dataset.speed);
      const inner = row.firstElementChild;
      const base = speed < 0 ? 0 : -inner.offsetWidth / 3;
      inner.style.setProperty('--x', (base + (r.top - vh) * speed).toFixed(1) + 'px');
    });

    const tr = timeline.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * 0.6 - tr.top) / tr.height));
    timeline.style.setProperty('--tp', p.toFixed(4));
    const mark = vh * 0.6;
    steps.forEach((s) => s.classList.toggle('is-active', s.getBoundingClientRect().top < mark));
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}

/* ---------------------------------------------------------
   Hero canvas: starfield + flight routes
   --------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = $('#heroCanvas');
  const ctx = canvas.getContext('2d');
  let w, h, dpr, stars = [], routes = [], running = true, raf;

  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((w * h) / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h * 0.75,
      r: Math.random() * 1.2 + 0.2, a: Math.random() * 0.6 + 0.1, s: Math.random() * 0.02 + 0.004, p: Math.random() * Math.PI * 2
    }));
    routes = Array.from({ length: w < 700 ? 3 : 6 }, () => newRoute(true));
  };

  const newRoute = (randomProgress) => {
    const y1 = h * (0.2 + Math.random() * 0.7), y2 = h * (0.1 + Math.random() * 0.6);
    return {
      x1: w + 40, y1, x2: -40, y2,
      cx: w * (0.3 + Math.random() * 0.4), cy: Math.min(y1, y2) - h * (0.1 + Math.random() * 0.25),
      t: randomProgress ? Math.random() : 0,
      v: 0.0009 + Math.random() * 0.0012,
      hue: Math.random() < 0.5 ? '25,211,189' : (Math.random() < 0.5 ? '62,197,255' : '255,200,61')
    };
  };

  const qp = (r, t) => {
    const u = 1 - t;
    return { x: u * u * r.x1 + 2 * u * t * r.cx + t * t * r.x2, y: u * u * r.y1 + 2 * u * t * r.cy + t * t * r.y2 };
  };

  const draw = (time) => {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const a = s.a * (0.6 + 0.4 * Math.sin(time * s.s * 0.1 + s.p));
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < routes.length; i++) {
      const r = routes[i];
      r.t += r.v;
      if (r.t > 1.15) { routes[i] = newRoute(false); continue; }
      // faint path
      ctx.strokeStyle = `rgba(${r.hue},0.07)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 6]);
      ctx.beginPath(); ctx.moveTo(r.x1, r.y1); ctx.quadraticCurveTo(r.cx, r.cy, r.x2, r.y2); ctx.stroke();
      ctx.setLineDash([]);
      // trail
      const head = Math.min(r.t, 1), tail = Math.max(0, r.t - 0.18);
      const steps = 24;
      for (let k = 0; k < steps; k++) {
        const t0 = tail + (head - tail) * (k / steps), t1 = tail + (head - tail) * ((k + 1) / steps);
        const p0 = qp(r, t0), p1 = qp(r, t1);
        ctx.strokeStyle = `rgba(${r.hue},${(k / steps) * 0.55})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
      if (r.t <= 1) {
        const p = qp(r, head);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 10);
        g.addColorStop(0, `rgba(${r.hue},0.9)`); g.addColorStop(1, `rgba(${r.hue},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (running) raf = requestAnimationFrame(draw);
  };

  resize();
  addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });
  if (reduceMotion) { running = false; draw(0); return; }
  new IntersectionObserver(([en]) => {
    running = en.isIntersecting;
    cancelAnimationFrame(raf);
    if (running) raf = requestAnimationFrame(draw);
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    cancelAnimationFrame(raf);
    if (running) raf = requestAnimationFrame(draw);
  });
}

/* ---------------------------------------------------------
   Boot
   --------------------------------------------------------- */
(function boot() {
  let saved = null;
  try { saved = localStorage.getItem('ts-lang'); } catch (e) {}
  const navLang = (navigator.language || '').toLowerCase();
  const initial = saved || (navLang.startsWith('kk') ? 'kz' : CONFIG.defaultLang);

  $('#year').textContent = new Date().getFullYear();
  initCalc();
  setLang(initial, { animateTitle: false });
  initHeader();
  initPointerFx();
  initScrollFx();
  initCounters();
  initHeroCanvas();

  let revealed = false;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    const pre = $('#preloader');
    pre.classList.add('is-done');
    setTimeout(() => {
      initReveal();
      $('#heroTitle').classList.add('is-in');
    }, reduceMotion ? 0 : 250);
    setTimeout(() => pre.remove(), 1000);
  };
  const minShow = reduceMotion ? 0 : 900;
  const t0 = performance.now();
  const done = () => setTimeout(reveal, Math.max(0, minShow - (performance.now() - t0)));
  if (document.readyState === 'complete') done();
  else addEventListener('load', done, { once: true });
  setTimeout(reveal, 3500);
})();
