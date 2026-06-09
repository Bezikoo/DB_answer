# Структура БД: Система управління страховими полісами

## Колекції

### policytypes
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва типу полісу |
| description | String | ні | Опис |
| category | String | ні | life / health / auto / property / travel |

### agents
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | так | Email (унікальний) |
| phone | String | ні | Телефон |
| license_no | String | ні | Ліцензія |
| hired_at | Date | ні | Дата прийому |
| commission_pct | Number | ні | Відсоток комісії |

### customers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | так | Email (унікальний) |
| phone | String | ні | Телефон |
| birth_date | Date | ні | Дата народження |
| address | String | ні | Адреса |
| passport_no | String | ні | Паспорт |
| registered_at | Date | ні | Дата реєстрації |

### policies
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| policy_number | String | так | Номер полісу (унікальний) |
| customer_id | ObjectId | так | Клієнт |
| agent_id | ObjectId | так | Агент |
| policy_type_id | ObjectId | так | Тип полісу |
| start_date | Date | так | Дата початку дії |
| end_date | Date | так | Дата закінчення дії |
| premium_amount | Number | так | Сума страхового внеску |
| coverage_amount | Number | так | Сума страхового покриття |
| status | String | ні | active / expired / cancelled / suspended |
| coverages | Array | ні | **Вбудовані** деталі покриття |

### payments
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| policy_id | ObjectId | так | Поліс |
| amount | Number | так | Сума платежу |
| paid_at | Date | ні | Дата |
| method | String | ні | cash / card / bank_transfer |
| period | String | ні | Розрахунковий період (напр. "2024-03") |

### claims
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| policy_id | ObjectId | так | Поліс |
| customer_id | ObjectId | так | Клієнт |
| claim_date | Date | ні | Дата подачі |
| incident_date | Date | так | Дата страхового випадку |
| description | String | так | Опис події |
| amount_claimed | Number | так | Заявлена сума |
| amount_approved | Number | ні | Затверджена сума |
| status | String | ні | submitted / under_review / approved / rejected / paid |
| documents | String[] | ні | Додані документи (URL) |
| resolved_at | Date | ні | Дата вирішення |

---

## Зв'язки між колекціями

```
policytypes ──(1:N)──>  policies   (policies.policy_type_id)
agents      ──(1:N)──>  policies   (policies.agent_id)
customers   ──(1:N)──>  policies   (policies.customer_id)
policies    ──(1:N)──>  Coverage[] (вбудований: policies.coverages[])
policies    ──(1:N)──>  payments   (payments.policy_id)
policies    ──(1:N)──>  claims     (claims.policy_id)
customers   ──(1:N)──>  claims     (claims.customer_id)
```
