# Структура БД: Система управління технічною підтримкою

## Колекції

### categories
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва категорії |
| description | String | ні | Опис |
| parent_id | ObjectId | ні | Батьківська категорія |

### customers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | так | Email (унікальний) |
| phone | String | ні | Телефон |
| company | String | ні | Компанія |
| created_at | Date | ні | Дата реєстрації |

### agents
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | так | Email (унікальний) |
| department | String | ні | Відділ |
| skills | String[] | ні | Сфери компетенції |
| is_available | Boolean | ні | Доступний для прийому тікетів |

### tickets
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| title | String | так | Заголовок звернення |
| description | String | так | Опис проблеми |
| customer_id | ObjectId | так | Клієнт |
| agent_id | ObjectId | ні | Відповідальний агент |
| category_id | ObjectId | ні | Категорія |
| priority | String | ні | low / medium / high / urgent |
| status | String | ні | open / in_progress / pending / resolved / closed |
| created_at | Date | ні | Дата створення |
| resolved_at | Date | ні | Дата вирішення |
| comments | Array | ні | **Вбудовані** коментарі |
| comments[].author_id | ObjectId | ні | Автор |
| comments[].author_type | String | ні | customer / agent |
| comments[].text | String | ні | Текст |
| comments[].created_at | Date | ні | Дата |
| attachments | String[] | ні | Файли (URL) |
| rating | Number | ні | Оцінка 1–5 |

### solutions
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| title | String | так | Заголовок рішення |
| description | String | так | Опис рішення |
| category_id | ObjectId | ні | Категорія |
| created_by | ObjectId | ні | Автор (агент) |
| created_at | Date | ні | Дата |
| tags | String[] | ні | Теги для пошуку |

---

## Зв'язки між колекціями

```
categories  ──(1:N)──>  categories  (self-reference: parent_id)
categories  ──(1:N)──>  tickets     (tickets.category_id)
customers   ──(1:N)──>  tickets     (tickets.customer_id)
agents      ──(1:N)──>  tickets     (tickets.agent_id)
tickets     ──(1:N)──>  Comment[]   (вбудований: tickets.comments[])
categories  ──(1:N)──>  solutions   (solutions.category_id)
agents      ──(1:N)──>  solutions   (solutions.created_by)
```
