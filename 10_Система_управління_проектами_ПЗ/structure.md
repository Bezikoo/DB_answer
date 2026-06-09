# Структура БД: Система управління проектами розробки ПЗ

## Колекції

### users
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| username | String | так | Нік (унікальний) |
| email | String | так | Email (унікальний) |
| full_name | String | ні | Повне ім'я |
| role | String | ні | developer / tester / manager / devops |
| skills | String[] | ні | Навички (JavaScript, Python, ...) |
| joined_at | Date | ні | Дата реєстрації |

### projects
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва проекту |
| description | String | ні | Опис |
| status | String | ні | planning / active / on_hold / completed / cancelled |
| owner_id | ObjectId | так | Власник проекту |
| member_ids | ObjectId[] | ні | Учасники команди |
| start_date | Date | ні | Дата початку |
| end_date | Date | ні | Дата завершення |
| repository_url | String | ні | Посилання на репозиторій |
| tech_stack | String[] | ні | Технологічний стек |

### sprints
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| project_id | ObjectId | так | Проект |
| name | String | так | Назва спринту |
| goal | String | ні | Ціль спринту |
| start_date | Date | так | Початок |
| end_date | Date | так | Кінець |
| status | String | ні | planned / active / completed |

### tasks
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| project_id | ObjectId | так | Проект |
| sprint_id | ObjectId | ні | Спринт |
| title | String | так | Заголовок |
| description | String | ні | Опис |
| type | String | ні | feature / bug / task / story |
| status | String | ні | backlog / todo / in_progress / review / done |
| priority | String | ні | low / medium / high / critical |
| assignee_id | ObjectId | ні | Виконавець |
| reporter_id | ObjectId | ні | Автор задачі |
| story_points | Number | ні | Story points |
| created_at | Date | ні | Дата створення |
| comments | Array | ні | **Вбудовані** коментарі |

### bugs
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| project_id | ObjectId | так | Проект |
| task_id | ObjectId | ні | Пов'язана задача |
| title | String | так | Заголовок баг-репорту |
| description | String | ні | Опис |
| severity | String | ні | minor / major / critical / blocker |
| status | String | ні | open / in_progress / resolved / closed |
| reported_by | ObjectId | ні | Хто знайшов |
| assigned_to | ObjectId | ні | Кому призначено |
| created_at | Date | ні | Дата |

---

## Зв'язки між колекціями

```
users     ──(1:N)──>  projects   (projects.owner_id)
users     ──(M:N)──>  projects   (projects.member_ids[])
projects  ──(1:N)──>  sprints    (sprints.project_id)
projects  ──(1:N)──>  tasks      (tasks.project_id)
sprints   ──(1:N)──>  tasks      (tasks.sprint_id)
users     ──(1:N)──>  tasks      (tasks.assignee_id / reporter_id)
projects  ──(1:N)──>  bugs       (bugs.project_id)
tasks     ──(1:N)──>  bugs       (bugs.task_id)
```
