# QTime — гараж 3D (несколько машин)

- `index.html` + `boot.js` — одна страница для всех машин. `?car=<id>` — машина, без параметра — Master. Машину и комплектацию меняют кнопками в шапке (список — `cars.json`).
- Общий код (интерфейс, камера, разборка, карточка, ремонты, загрузчик, кэш): `loader.js`, `ui.js`, `focus.js`, `order.js`, `qtsto.js`, `doors.js`, `sub.js`, `menu.js`, `qcrank.js`, `qdrive.js`, `perf.js`, `app.js`.
- `cars/<id>/` — всё своё у машины: `car.js` (настройки: файлы, названия, подсказки, двери, коленвал, коробка, внутренности двигателя), `chassis.js`, `systems.js`, `parts.json`, `catalog.json`, `full.glb` (ПК), `lite.glb` (телефон), `preview.jpg`. Новая машина: папка + строка в `cars.json` + строка в `CARS` в `boot.js`.
- Ремонты и список заказа хранятся отдельно по машине (`qt_sto_v1_<id>`, `qt_order_v1_<id>`), кэш моделей — `qt-models-<id>`.
- `spin.html` + `spin.js` — auto-rotating embed for QTime Control (`spin.html` → `models/master_light.glb`, `spin.html?m=ultra` → `models/master_ultralight.glb`). Do not rename `spin.html`: QTime Control links to it.
- `spin.html?car=trafic` (+`&m=ultra`) → `models/trafic_grey_light.glb` / `trafic_grey_ultralight.glb`; `test_trafic.html` — preview.
- `models/` — модели для `spin.html`.

## Данные для QTime Control
- `cars/master/parts.json` — постоянные коды деталей и узлов (RU/ES, узел, модели). Код не менять при переделке модели.
- Ремонты (кнопка «Ремонты»): формат QTime Control (`repairs`, `expenses`, `reminders`) + `repairs[].parts: [{code, qty, price, partNo}]`. Импорт/экспорт JSON. Хранится только в браузере.
- Телефон и ПК грузят полную модель `cars/<id>/full.glb` (кэш в браузере); `lite.glb` — по `?lite=1` или на телефоне, если в `car.js` стоит `phoneLite:true` (Trafic).
