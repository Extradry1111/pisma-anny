# Письма Анны

Английский для бабушки, A1-A2. 30 дней: пять слов с картинками, фраза дня, короткие задания и серия истории. Озвучка, повторение, напоминания.

## Запуск на Vercel
1. Import этого репозитория, ничего не менять, Deploy.
2. Storage, Upstash for Redis, подключить базу к проекту (можно ту же, записи лежат с приставкой `anna:`).
3. Deployments, Redeploy. Ключи для уведомлений создадутся сами.

## Уроки
Тексты в `content/*.txt`, потом `python3 tools/build.py` и `python3 tools/audio.py`. После изменений в `public` поднять номер `V` в `public/sw.js`.

Картинки: Fluent Emoji (Microsoft, MIT). Шрифт: Andika (SIL OFL). Голоса: Kokoro-82M (Apache 2.0).
