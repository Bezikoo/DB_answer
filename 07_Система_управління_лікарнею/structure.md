# Структура БД: Система управління лікарняним закладом

## Колекції

### departments
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| name | String | так | Назва відділення |
| location | String | ні | Розташування (корпус, поверх) |
| phone | String | ні | Телефон відділення |

### doctors
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| specialization | String | так | Спеціалізація |
| email | String | ні | Email (унікальний) |
| phone | String | ні | Телефон |
| department_id | ObjectId | ні | Відділення |
| schedule | Array | ні | **Вбудований** розклад прийому |
| schedule[].day | String | ні | День тижня |
| schedule[].from | String | ні | Початок прийому |
| schedule[].to | String | ні | Кінець прийому |

### nurses
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| department_id | ObjectId | ні | Відділення |
| email | String | ні | Email |

### rooms
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| room_number | String | так | Номер палати (унікальний) |
| department_id | ObjectId | ні | Відділення |
| capacity | Number | ні | Кількість ліжок |
| room_type | String | ні | ward / icu / operating / private |

### patients
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| first_name | String | так | Ім'я |
| last_name | String | так | Прізвище |
| birth_date | Date | так | Дата народження |
| gender | String | ні | male / female / other |
| phone | String | ні | Телефон |
| email | String | ні | Email |
| address | String | ні | Адреса |
| blood_type | String | ні | Група крові |
| allergies | String[] | ні | Список алергій (вбудований) |
| registered_at | Date | ні | Дата реєстрації |

### appointments
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| patient_id | ObjectId | так | Пацієнт |
| doctor_id | ObjectId | так | Лікар |
| date_time | Date | так | Дата та час прийому |
| reason | String | ні | Причина звернення |
| status | String | ні | scheduled / completed / cancelled |
| notes | String | ні | Нотатки лікаря |

### prescriptions
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| patient_id | ObjectId | так | Пацієнт |
| doctor_id | ObjectId | так | Лікар |
| appointment_id | ObjectId | ні | Прив'язаний запис |
| issued_at | Date | ні | Дата видачі |
| medications | Array | ні | **Вбудовані** ліки |
| medications[].name | String | так | Назва препарату |
| medications[].dosage | String | ні | Дозування |
| medications[].frequency | String | ні | Частота прийому |
| medications[].duration | String | ні | Тривалість курсу |

### hospitalizations
| Поле | Тип | Обов'язкове | Опис |
|------|-----|-------------|------|
| _id | ObjectId | авто | Унікальний ідентифікатор |
| patient_id | ObjectId | так | Пацієнт |
| room_id | ObjectId | так | Палата |
| doctor_id | ObjectId | так | Лікуючий лікар |
| admitted_at | Date | ні | Дата госпіталізації |
| discharged_at | Date | ні | Дата виписки |
| diagnosis | String | ні | Діагноз |

---

## Зв'язки між колекціями

```
departments ──(1:N)──>  doctors            (doctors.department_id)
departments ──(1:N)──>  nurses             (nurses.department_id)
departments ──(1:N)──>  rooms              (rooms.department_id)
doctors     ──(1:N)──>  appointments       (appointments.doctor_id)
patients    ──(1:N)──>  appointments       (appointments.patient_id)
doctors     ──(1:N)──>  prescriptions      (prescriptions.doctor_id)
patients    ──(1:N)──>  prescriptions      (prescriptions.patient_id)
patients    ──(1:N)──>  hospitalizations   (hospitalizations.patient_id)
rooms       ──(1:N)──>  hospitalizations   (hospitalizations.room_id)
doctors     ──(1:N)──>  hospitalizations   (hospitalizations.doctor_id)
```
