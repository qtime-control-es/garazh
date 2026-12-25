# QTime — Renault Master 3D

- `index.html` + `app.js` — exploded "СТО" viewer (uses `models/master_razlet.glb`).
- `spin.html` + `spin.js` — auto-rotating embed for QTime Control (`spin.html` → `models/master_light.glb`, `spin.html?m=ultra` → `models/master_ultralight.glb`). Do not rename `spin.html`: QTime Control links to it.
- `spin.html?car=trafic` (+`&m=ultra`) → `models/trafic_grey_light.glb` / `trafic_grey_ultralight.glb`; `test_trafic.html` — preview.
- `models/` — all 3D models.

## Данные для QTime Control
- `parts.json` — постоянные коды деталей и узлов (RU/ES, узел, модели). Код не менять при переделке модели.
- Ремонты (кнопка «Ремонты»): формат QTime Control (`repairs`, `expenses`, `reminders`) + `repairs[].parts: [{code, qty, price, partNo}]`. Импорт/экспорт JSON. Хранится только в браузере.
- Телефон: сначала `models/master_lite_m.glb` (~3,3 МБ), подробная модель по кнопке, кэш в браузере.
