# Структура БД: Банківська система

## Колекції

### branches
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва відділення |
| address | String | так | Адреса |
| phone | String | ні | Телефон |

### employees
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| position | String | ні | Посада |
| branch_id | ObjectId | ні | Відділення |
| email | String | ні | Email (унікальний) |

### customers
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| email | String | так | Email (унікальний) |
| phone | String | ні | Телефон |
| passport_no | String | ні | Номер паспорта (унікальний) |
| address | String | ні | Адреса |
| registered_at | Date | ні | Дата реєстрації |

### accounts
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| account_number | String | так | Номер рахунку (унікальний) |
| account_type | String | так | checking / savings / credit |
| balance | Number | ні | Баланс |
| currency | String | ні | Валюта (UAH за замовч.) |
| customer_id | ObjectId | так | Власник рахунку |
| branch_id | ObjectId | ні | Відділення |
| opened_at | Date | ні | Дата відкриття |
| is_active | Boolean | ні | Активний |
| cards | Array | ні | **Вбудовані** картки |
| cards[].card_number | String | так | Номер картки |
| cards[].card_type | String | ні | debit / credit |
| cards[].expiry_date | Date | ні | Термін дії |
| cards[].is_active | Boolean | ні | Активна |

### transactions
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| from_account_id | ObjectId | ні | Рахунок відправника |
| to_account_id | ObjectId | ні | Рахунок отримувача |
| type | String | так | deposit / withdrawal / transfer / payment |
| amount | Number | так | Сума |
| currency | String | ні | Валюта |
| description | String | ні | Призначення |
| created_at | Date | ні | Дата операції |
| status | String | ні | pending / completed / failed |

### loans
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| customer_id | ObjectId | так | Позичальник |
| account_id | ObjectId | ні | Прив'язаний рахунок |
| amount | Number | так | Сума кредиту |
| interest_rate | Number | так | Відсоткова ставка |
| start_date | Date | так | Дата початку |
| end_date | Date | так | Дата погашення |
| status | String | ні | active / closed / defaulted |

---

## Зв'язки між колекціями

```
branches     ──(1:N)──>  employees     (employees.branch_id)
branches     ──(1:N)──>  accounts      (accounts.branch_id)
customers    ──(1:N)──>  accounts      (accounts.customer_id)
accounts     ──(1:N)──>  Card[]        (вбудований: accounts.cards[])
accounts     ──(1:N)──>  transactions  (transactions.from/to_account_id)
customers    ──(1:N)──>  loans         (loans.customer_id)
accounts     ──(1:N)──>  loans         (loans.account_id)
```

---

## Стратегія зберігання

| Рішення | Причина |
|---------|---------|
| `cards[]` вбудовані в `accounts` | Картка не існує без рахунку; їх завжди < 5 |
| `transactions` — окрема колекція | Велика кількість записів; потрібна пагінація та фільтрація |
| Два поля `from/to_account_id` | Підтримка переказів між рахунками, депозитів і зняття |
