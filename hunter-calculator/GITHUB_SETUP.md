# 🚀 Инструкция по настройке GitHub

## Шаг 1: Установка Git

Если Git не установлен, скачайте и установите с [официального сайта](https://git-scm.com/download/win).

Проверьте установку:
```bash
git --version
```

## Шаг 2: Создание репозитория на GitHub

1. Перейдите на [GitHub.com](https://github.com)
2. Нажмите кнопку **"New repository"** (или перейдите по ссылке https://github.com/new)
3. Заполните:
   - **Repository name**: `HUNTER_TOOL` (или другое имя)
   - **Description**: "Калькулятор статов охотников"
   - Выберите **Public** или **Private**
   - **НЕ** добавляйте README, .gitignore или лицензию (они уже есть)
4. Нажмите **"Create repository"**

## Шаг 3: Инициализация локального репозитория

Откройте терминал в папке проекта и выполните:

```bash
# Перейдите в папку проекта
cd d:\Games\repo\HUNTER_TOOL

# Инициализируйте git (если еще не сделано)
git init

# Добавьте все файлы
git add .

# Создайте первый коммит
git commit -m "Initial commit: Hunter Calculator"

# Переименуйте ветку в main (если нужно)
git branch -M main

# Добавьте remote репозиторий (замените YOUR_USERNAME на ваш GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/HUNTER_TOOL.git

# Отправьте код на GitHub
git push -u origin main
```

**Важно**: Замените `YOUR_USERNAME` на ваш реальный GitHub username!

## Шаг 4: Настройка GitHub Pages

**⚠️ ВАЖНО**: Вы должны находиться в настройках **репозитория**, а не в настройках личного аккаунта!

1. **Перейдите в ваш репозиторий на GitHub**:
   - Откройте https://github.com/G4lKir95/HUNTER_TOOL (или ваш репозиторий)
   - ИЛИ нажмите на ваш профиль → **Your repositories** → выберите репозиторий `HUNTER_TOOL`

2. **Откройте настройки репозитория**:
   - В верхней части страницы репозитория нажмите на вкладку **"Settings"** (последняя вкладка справа)
   - ⚠️ Если вы видите "Public profile", "Account" и т.д. - вы в настройках аккаунта, а не репозитория!

3. **Настройте GitHub Pages**:
   - В левом меню найдите раздел **"Pages"** (в секции "Code, planning, and automation")
   - В разделе **"Source"** выберите **"GitHub Actions"** из выпадающего списка
   - Нажмите **"Save"** (если есть кнопка)

4. **Готово!** Теперь при каждом пуше в ветку `main` или `master` будет автоматически запускаться деплой на GitHub Pages.

**Как понять, что вы в правильном месте:**
- ✅ Правильно: URL выглядит как `https://github.com/G4lKir95/HUNTER_TOOL/settings/pages`
- ❌ Неправильно: URL выглядит как `https://github.com/settings/pages` (это настройки аккаунта!)

## Шаг 5: Проверка работы CI/CD

1. Перейдите на вкладку **Actions** в вашем репозитории
2. Вы должны увидеть запущенные workflows:
   - **CI** - тесты и сборка
   - **Deploy to GitHub Pages** - деплой

После успешного деплоя ваше приложение будет доступно по адресу:
```
https://YOUR_USERNAME.github.io/HUNTER_TOOL/
```

## Настройка base path (если репозиторий не в корне)

Если ваш репозиторий находится не в корне GitHub (например, в организации), нужно обновить `base` в `vite.config.js`:

```javascript
base: process.env.GITHUB_ACTIONS ? '/ВАШ_ПУТЬ/' : '/',
```

Например, если репозиторий: `https://github.com/org/HUNTER_TOOL`, то путь будет `/HUNTER_TOOL/`.

## Полезные команды Git

```bash
# Проверить статус
git status

# Посмотреть изменения
git diff

# Добавить изменения
git add .

# Создать коммит
git commit -m "Описание изменений"

# Отправить на GitHub
git push

# Получить изменения с GitHub
git pull
```

## Решение проблем

### Ошибка: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/HUNTER_TOOL.git
```

### Ошибка аутентификации
Используйте Personal Access Token вместо пароля:
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Создайте новый token с правами `repo`
3. Используйте token как пароль при `git push`

### Workflow не запускается
- Убедитесь, что файлы `.github/workflows/*.yml` добавлены в репозиторий
- Проверьте, что вы пушите в ветку `main` или `master`
- Проверьте вкладку Actions на наличие ошибок
