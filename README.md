# TOP SAULE — сайт

Готовый сайт лежит в корне репозитория (`index.html` и папка `assets/`), его показывает GitHub Pages.
Исходники лежат в папке `app/`. **Файлы в корне руками не правьте**: они заменяются при каждой сборке.

## Как поменять телефон, тариф или текст
- `app/src/config.ts` — номер WhatsApp, Instagram, тариф за килограмм, делитель объёмного веса
- `app/src/i18n.ts` — все тексты на русском и казахском, в том числе сроки «4–6» и «10–18»
- `app/index.html` — заголовок и описание для поисковиков и мессенджеров

После правок:
```bash
cd app
npm install
npm run publish:root
```
Потом закоммитьте изменения в ветку `main`, сайт обновится сам.

## Из чего собран
React, TypeScript, Tailwind CSS, Three.js (React Three Fiber), GSAP ScrollTrigger, Lenis, Motion, Vite.

- `app/src/three/World.tsx` — полёт над Землёй: камера, маршруты, самолёт, солнце
- `app/src/three/BoxLab.tsx` — 3D-коробка в калькуляторе
- `app/blender/` — всё, что сделано в Blender и на Python:
  - `logo.py` — логотип, перерисованный с поста компании
  - `shape.py`, `livery.py`, `plane.py` — самолёт: форма, раскраска, модель
  - `packaging.py` — картон, скотч и накладные; `cargo.py` — сцена погрузки на перроне
- `app/scripts/` — подготовка кадров, стоп-кадры, предварительная отрисовка страницы, копирование сборки в корень

Шрифты: Fira Sans и Fira Sans Condensed (SIL Open Font License), оставлены только нужные буквы, включая казахские.
Карты Земли: [Solar System Scope](https://www.solarsystemscope.com/textures/), лицензия CC BY 4.0. Ссылка на авторов стоит внизу сайта, её нужно сохранить.

## Свой домен
Сборка работает на любом адресе. После покупки домена добавьте файл `CNAME` в `app/public/`
и замените адрес `gurovmark37.github.io/topsaule` в `app/index.html`.
