# Структура БД: Система управління проектами будівництва

## Колекції

### clients
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва / ПІБ клієнта |
| phone | String | ні | Телефон |
| email | String | ні | Email |
| address | String | ні | Адреса |
| type | String | ні | individual / company |

### workers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| speciality | String | так | Спеціальність (муляр, електрик...) |
| phone | String | ні | Телефон |
| daily_rate | Number | ні | Денна ставка |

### suppliers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва |
| phone | String | ні | Телефон |
| email | String | ні | Email |
| address | String | ні | Адреса |

### materials
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва матеріалу |
| unit | String | так | Одиниця (м², кг, шт) |
| price_per_unit | Number | ні | Ціна за одиницю |
| supplier_id | ObjectId | ні | Постачальник |

### projects
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва проекту |
| description | String | ні | Опис |
| client_id | ObjectId | так | Замовник |
| address | String | ні | Адреса об'єкту |
| start_date | Date | ні | Початок |
| end_date | Date | ні | Плановий кінець |
| budget | Number | ні | Бюджет |
| status | String | ні | planning / in_progress / paused / completed / cancelled |
| manager_id | ObjectId | ні | Керівник проекту |
| worker_ids | ObjectId[] | ні | Бригада |

### tasks
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| project_id | ObjectId | так | Проект |
| title | String | так | Назва роботи |
| description | String | ні | Опис |
| assigned_to | ObjectId[] | ні | Виконавці |
| start_date | Date | ні | Початок |
| end_date | Date | ні | Кінець |
| status | String | ні | planned / in_progress / done |

### materialusages
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| project_id | ObjectId | так | Проект |
| material_id | ObjectId | так | Матеріал |
| quantity | Number | так | Витрачена кількість |
| usage_date | Date | ні | Дата |
| total_cost | Number | ні | Загальна вартість |

### inspections
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| project_id | ObjectId | так | Проект |
| inspector | String | ні | ПІБ інспектора |
| date | Date | так | Дата перевірки |
| result | String | ні | passed / failed / pending |
| notes | String | ні | Нотатки |

---

## Зв'язки між колекціями

```
clients    ──(1:N)──>  projects        (projects.client_id)
workers    ──(1:N)──>  projects        (projects.manager_id)
workers    ──(M:N)──>  projects        (projects.worker_ids[])
projects   ──(1:N)──>  tasks           (tasks.project_id)
workers    ──(M:N)──>  tasks           (tasks.assigned_to[])
suppliers  ──(1:N)──>  materials       (materials.supplier_id)
projects   ──(1:N)──>  materialusages  (materialusages.project_id)
materials  ──(1:N)──>  materialusages  (materialusages.material_id)
projects   ──(1:N)──>  inspections     (inspections.project_id)
```
