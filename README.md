# Telegram Mini App для AI Moderator Bot

## 📱 Обзор

Это Telegram Mini App (Web App) для AI Moderator Bot, предоставляющее мобильный интерфейс для модераторов для просмотра нарушений, статистики и удаленного управления ботом.

## 🚀 Установка и настройка

### Шаг 1: Размещение Mini App

Файлы мини-приложения должны быть размещены на веб-сервере с HTTPS. Варианты хостинга:

- **GitHub Pages** (Бесплатно)
- **Vercel** (Бесплатно)
- **Netlify** (Бесплатно)
- **Собственный сервер** с SSL сертификатом

#### GitHub Pages (рекомендуется)

1. Создайте новый репозиторий на GitHub
2. Загрузите папку `miniapp` в репозиторий
3. Перейдите в Settings → Pages
4. В разделе "Source" выберите ветку (обычно `main` или `master`)
5. Сохраните изменения
6. Подождите несколько минут, пока GitHub развернет сайт
7. Скопируйте URL (будет вида `https://username.github.io/repo-name/`)

#### Vercel

1. Установите Vercel CLI: `npm i -g vercel`
2. Перейдите в папку `miniapp`
3. Запустите: `vercel deploy`
4. Следуйте инструкциям в терминале
5. Скопируйте предоставленный URL

#### Netlify

1. Зайдите на [netlify.com](https://netlify.com)
2. Перетащите папку `miniapp` в панель управления
3. Скопируйте предоставленный URL

### Шаг 2: Настройка Telegram Bot

Добавьте URL мини-приложения в вашего Telegram бота:

1. Откройте [@BotFather](https://t.me/BotFather) в Telegram
2. Выберите вашего бота
3. Используйте команду `/newapp`
4. Следуйте инструкциям для создания нового Web App
5. Введите URL, где вы разместили мини-приложение
6. Придумайте название (например: "Панель модератора")
7. Скопируйте URL Web App

### Шаг 3: Интеграция с ботом

Добавьте кнопку мини-приложения в меню вашего бота или в инлайн-клавиатуру:

```javascript
// В telegramBot.js
const webAppUrl = 'https://your-domain.com/miniapp';

// Добавить кнопку в меню бота
await this.bot.setChatMenuButton({
  type: 'web_app',
  text: '📊 Панель',
  web_app: { url: webAppUrl }
});
```

Также можно добавить кнопку в инлайн-клавиатуру карточек нарушений:

```javascript
const keyboard = {
  inline_keyboard: [
    [
      { text: '📊 Открыть панель', web_app: { url: webAppUrl } }
    ]
  ]
};
```

### Шаг 4: Настройка API

Мини-приложение ожидает API endpoint по адресу `/api`. Вам нужно реализовать эти endpoints в вашем боте.

#### Требуемые endpoints:

- `GET /api/violations` — Получить последние нарушения
- `POST /api/punish/:id` — Применить наказание
- `POST /api/skip/:id` — Пропустить нарушение
- `GET /api/stats?days=30` — Получить статистику
- `GET /api/history?player=name` — Получить историю игрока

#### Пример реализации API:

Вам нужно добавить Express или другой веб-фреймворк в ваш проект. Пример с Express:

```javascript
// Установите Express: npm install express body-parser cors
import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Endpoint для получения нарушений
app.get('/api/violations', async (req, res) => {
  try {
    const violations = await this.violationHistory.getRecentViolations(20);
    res.json(violations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint для применения наказания
app.post('/api/punish/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // Найдите нарушение по ID и примените наказание
    const result = await this.applyPunishment(id);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint для пропуска нарушения
app.post('/api/skip/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // Отметьте нарушение как пропущенное
    const result = await this.skipViolation(id);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint для статистики
app.get('/api/stats', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const stats = await this.statisticsGenerator.generateFullReport(days);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint для истории игрока
app.get('/api/history', async (req, res) => {
  try {
    const { player } = req.query;
    if (!player) {
      return res.status(400).json({ error: 'Player name required' });
    }
    const history = await this.violationHistory.getPlayerHistory(player, 30);
    res.json({ player, history });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Запуск сервера
app.listen(3000, () => {
  console.log('API server running on port 3000');
});
```

#### Добавление API в index.js:

```javascript
// В начале index.js
import express from 'express';
import cors from 'cors';

// В конструкторе AIModeratorBot
this.apiServer = express();
this.apiServer.use(cors());
this.apiServer.use(express.json());

// В методе start()
this.setupAPI();

// Добавьте метод setupAPI()
setupAPI() {
  this.apiServer.get('/api/violations', async (req, res) => {
    const violations = this.getRecentViolations(20);
    res.json(violations);
  });

  // ... остальные endpoints

  this.apiServer.listen(3000, () => {
    console.log('[API] Server running on port 3000');
  });
}
```

### Шаг 5: Обновление URL в мини-приложении

Откройте `miniapp/app.js` и обновите `API_BASE_URL`:

```javascript
const API_BASE_URL = 'https://your-bot-domain.com/api';
// или если API на том же домене:
const API_BASE_URL = '/api';
```

## 📱 Функции приложения

### Вкладка "Нарушения"

- **Просмотр последних нарушений** — список из 20 последних нарушений
- **Быстрые действия** — кнопки "Наказать" и "Пропустить"
- **Индикаторы уверенности** — цветовая кодировка по уровню уверенности AI
- **Цветовая кодировка по серьезности** — красный (высокий), оранжевый (средний), зеленый (низкий)
- **Автообновление** — каждые 30 секунд (можно отключить в настройках)

### Вкладка "Статистика"

- **Общее количество нарушений** — за выбранный период
- **График распределения по правилам** — визуальное отображение количества нарушений по каждому правилу
- **Топ нарушителей** — список игроков с наибольшим количеством нарушений
- **Фильтрация по времени** — 7 дней, 30 дней, 90 дней

### Вкладка "История"

- **Поиск по игроку** — введите никнейм для поиска
- **История нарушений** — все нарушения выбранного игрока за последние 30 дней
- **Детальная информация** — правило, время нарушения

### Вкладка "Настройки"

- **Пуш-уведомления** — включить/выключить уведомления о новых нарушениях
- **Звуковые оповещения** — включить/выключить звук при новых нарушениях
- **Автообновление** — включить/выключить автоматическое обновление каждые 30 секунд
- **Очистить кэш** — удалить сохраненные данные
- **Выйти** — закрыть приложение

## 🎨 Кастомизация

### Тема

Мини-приложение автоматически использует цвета темы Telegram. Вы можете настроить цвета в `styles.css`:

```css
:root {
  --tg-theme-bg-color: #1a1a2e;
  --tg-theme-text-color: #ffffff;
  --tg-theme-button-color: #3b82f6;
  --tg-theme-secondary-bg-color: #16213e;
  --tg-theme-hint-color: #888;
}
```

### Изменение логотипа

Замените заголовок в `index.html`:

```html
<h1>🤖 Ваш Логотип</h1>
```

### Изменение цветов карточек

В `styles.css` измените цвета для разных уровней серьезности:

```css
.violation-card.high {
  border-left-color: #ef4444; /* Красный для высокого */
}

.violation-card.medium {
  border-left-color: #f59e0b; /* Оранжевый для среднего */
}

.violation-card.low {
  border-left-color: #10b981; /* Зеленый для низкого */
}
```

## 🔧 Разработка

### Локальное тестирование

Для тестирования локально без HTTPS:

1. Используйте ngrok или подобный сервис
2. Или используйте встроенный предпросмотр Web App в BotFather

#### Тестирование с ngrok:

1. Установите ngrok: `npm install -g ngrok`
2. Запустите ngrok: `ngrok http 3000` (или ваш порт)
3. Скопируйте HTTPS URL
4. Используйте этот URL в BotFather

### Сборка

Мини-приложение использует чистый JavaScript — сборка не требуется. Просто загрузите файлы на ваш сервер.

### Структура файлов

```
miniapp/
├── index.html    # Основной HTML файл
├── styles.css    # Стили
├── app.js        # Логика приложения
└── README.md     # Документация
```

## 📊 Поток данных

```
Telegram Mini App → API → Логика бота → Ответ
     ↓                    ↓              ↓
  Отображение UI      Обработка     Возврат данных
```

## 🔐 Безопасность

- Добавьте аутентификацию к вашим API endpoints
- Проверяйте пользовательские сессии
- Используйте HTTPS для всех коммуникаций
- Реализуйте ограничение частоты запросов (rate limiting)

#### Пример аутентификации:

```javascript
// В index.js
const API_KEY = process.env.API_KEY;

app.use((req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (apiKey !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});
```

В мини-приложении:

```javascript
// В app.js
const API_KEY = 'your-api-key';

fetch(`${API_BASE_URL}/violations`, {
  headers: {
    'X-API-Key': API_KEY
  }
});
```

## 🐛 Устранение проблем

### Мини-приложение не открывается

- Проверьте, что URL использует HTTPS
- Убедитесь, что URL доступен
- Проверьте конфигурацию в BotFather

### Ошибки API

- Убедитесь, что API endpoint правильный
- Проверьте настройки CORS
- Убедитесь, что бот запущен

### Тема не применяется

- Проверьте, что Telegram WebApp SDK загружен
- Убедитесь, что используются параметры темы

### Данные не обновляются

- Проверьте настройки автообновления
- Убедитесь, что API сервер работает
- Проверьте консоль браузера на ошибки

## 📝 Заметки

- Мини-приложение использует Telegram WebApp SDK для нативного ощущения
- Haptic feedback включен для лучшего UX
- Автообновление каждые 30 секунд (настраивается)
- Данные кэшируются локально для производительности
- Поддержка тем Telegram (светлая/темная)

## 🚀 Развертывание

### GitHub Pages

1. Загрузите папку miniapp в GitHub репозиторий
2. Включите GitHub Pages в настройках репозитория
3. Используйте предоставленный URL

### Vercel

1. Установите Vercel CLI: `npm i -g vercel`
2. Запустите: `vercel deploy miniapp`
3. Скопируйте предоставленный URL

### Netlify

1. Перетащите папку miniapp в панель управления Netlify
2. Скопируйте предоставленный URL

## 📱 Поддерживаемые функции Telegram WebApp

- **Темы** — автоматическая адаптация к теме Telegram
- **Haptic Feedback** — вибрация при нажатиях
- **Main Button** — основная кнопка действия
- **Back Button** — кнопка назад
- **Popup** — всплывающие окна
- **Scan QR** — сканирование QR-кодов

## 🔮 Планируемые улучшения

- [ ] Push-уведомления о новых нарушениях
- [ ] Фильтрация нарушений по правилам
- [ ] Экспорт статистики в CSV
- [ ] Графики в реальном времени
- [ ] Интеграция с Discord
- [ ] Голосовые команды

## 💡 Советы

1. **Тестируйте на разных устройствах** — убедитесь, что приложение работает на iOS и Android
2. **Оптимизируйте изображения** — используйте WebP для лучшей производительности
3. **Мониторьте API** — следите за нагрузкой на ваш API сервер
4. **Используйте кэширование** — уменьшите количество запросов к API
5. **Тестируйте с медленным интернетом** — убедитесь, что приложение работает при плохом соединении

## 📞 Поддержка

Если у вас есть вопросы или проблемы:
1. Проверьте этот README
2. Посмотрите консоль браузера на ошибки
3. Проверьте логи бота
4. Убедитесь, что все настройки правильные
