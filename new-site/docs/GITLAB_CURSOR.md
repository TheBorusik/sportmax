# Работа с GitLab и Cursor

Инструкция по использованию GitLab вместе с редактором Cursor.

---

## Оглавление

1. [Начальная настройка](#начальная-настройка)
2. [Ежедневная работа](#ежедневная-работа)
3. [Важные команды Git](#важные-команды-git)
4. [Интеграция Cursor + Git](#интеграция-cursor--git)
5. [Решение типичных проблем](#решение-типичных-проблем)

---

## Начальная настройка

### 1. Клонирование репозитория

Если проект уже есть на GitLab, клонируйте его:

```bash
git clone https://gitlab.c0l.ru/root/sportmax.git
cd sportmax
```

### 2. Проверка remote-адресов

Посмотреть, куда настроены push и pull:

```bash
git remote -v
```

Ожидаемый вывод:
```
gitlab    https://gitlab.c0l.ru/root/sportmax.git (fetch)
gitlab    https://gitlab.c0l.ru/root/sportmax.git (push)
```

### 3. Сохранение логина и пароля (опционально)

Чтобы не вводить логин/пароль при каждом push:

```bash
git config --global credential.helper store
```

При следующем `git push` введите логин и пароль — они сохранятся в `~/.git-credentials`.

**Безопаснее:** использовать SSH-ключ (см. раздел [SSH-ключ](#ssh-ключ)).

---

## Ежедневная работа

### Основной цикл

1. **Получить последние изменения** (перед началом работы):
   ```bash
   git pull gitlab main
   ```

2. **Делать правки** в Cursor как обычно.

3. **Проверить изменения**:
   ```bash
   git status
   ```

4. **Добавить файлы в коммит**:
   ```bash
   git add .                    # все изменения
   git add src/                 # только папка src
   git add файл.tsx             # конкретный файл
   ```

5. **Создать коммит**:
   ```bash
   git commit -m "Описание изменений"
   ```

6. **Отправить на GitLab**:
   ```bash
   git push gitlab main
   ```

---

## Важные команды Git

| Команда | Описание |
|---------|----------|
| `git status` | Показать изменённые и новые файлы |
| `git log --oneline -10` | Последние 10 коммитов |
| `git diff` | Показать изменения до `git add` |
| `git diff --staged` | Показать изменения после `git add` |
| `git pull gitlab main` | Получить изменения с GitLab |
| `git push gitlab main` | Отправить изменения на GitLab |
| `git checkout -- файл` | Отменить изменения в файле (до add) |
| `git reset HEAD файл` | Убрать файл из staged (после add) |

---

## Интеграция Cursor + Git

### Git в Cursor

Cursor имеет встроенную поддержку Git:

1. **Source Control (боковая панель)** — иконка ветки слева или `Ctrl+Shift+G` / `Cmd+Shift+G`.
2. **Изменённые файлы** — подсвечиваются в списке файлов.
3. **Diff** — клик по файлу показывает изменения.

### Рекомендуемый порядок действий

1. Редактируете код в Cursor.
2. Открываете **Source Control** (`Ctrl+Shift+G`).
3. Пишете сообщение коммита в поле сверху.
4. Нажимаете **Commit** (или галочку).
5. Нажимаете **Sync** или **Push** — изменения уходят на GitLab.

### Клонирование через Cursor

1. `File` → `Open Folder` или `Clone Repository`.
2. Вставьте URL: `https://gitlab.c0l.ru/root/sportmax.git`.
3. Выберите папку для клонирования.

---

## Решение типичных проблем

### «Permission denied» или 401 при push

- Проверьте логин и пароль.
- Убедитесь, что у вас есть права на проект в GitLab.

### «SSL certificate problem» при push/pull

Временно отключить проверку SSL (не рекомендуется для продакшена):

```bash
git config --global http.sslVerify false
```

### HTTP 500 при push большого репозитория

Увеличить буфер Git:

```bash
git config http.postBuffer 524288000
```

### Отмена последнего коммита (ещё не запушенного)

```bash
git reset --soft HEAD~1
```

Файлы останутся изменёнными, коммит будет удалён.

### Сравнение с версией на GitLab

```bash
git fetch gitlab
git diff main gitlab/main
```

---

## SSH-ключ (рекомендуется)

Чтобы не вводить пароль при каждом push:

1. **Создать ключ** (если его нет):
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com" -f ~/.ssh/gitlab_c0l
   ```

2. **Скопировать публичный ключ**:
   ```bash
   cat ~/.ssh/gitlab_c0l.pub
   ```

3. **Добавить в GitLab**: Profile → Settings → SSH Keys → вставить ключ.

4. **Переключить remote на SSH**:
   ```bash
   git remote set-url gitlab git@gitlab.c0l.ru:root/sportmax.git
   ```

5. **Добавить в `~/.ssh/config`** (если используется нестандартный хост):
   ```
   Host gitlab.c0l.ru
     HostName gitlab.c0l.ru
     User git
     IdentityFile ~/.ssh/gitlab_c0l
   ```

---

## Ссылки

- **Проект:** https://gitlab.c0l.ru/root/sportmax  
- **Cursor:** https://cursor.sh  
- **Git документация:** https://git-scm.com/doc  

---

*Документ обновлён: 2025*
