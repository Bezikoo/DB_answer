# Запити та дані: Система управління лікарняним закладом

## 1. Заповнення даними

```js
// Відділення
db.departments.insertMany([
  { _id: ObjectId("dep000000000000000000001"), name: "Кардіологія",  location: "Корпус А, 2 поверх", phone: "+380441000001" },
  { _id: ObjectId("dep000000000000000000002"), name: "Хірургія",     location: "Корпус Б, 3 поверх", phone: "+380441000002" },
  { _id: ObjectId("dep000000000000000000003"), name: "Терапія",      location: "Корпус А, 1 поверх", phone: "+380441000003" }
]);

// Лікарі
db.doctors.insertMany([
  { first_name: "Михайло", last_name: "Кузьменко",  specialization: "Кардіолог",  email: "kuzmenko@hospital.ua", department_id: ObjectId("dep000000000000000000001"), schedule: [{ day: "Понеділок", from: "09:00", to: "14:00" }, { day: "Середа", from: "09:00", to: "14:00" }] },
  { first_name: "Наталія", last_name: "Романенко",  specialization: "Хірург",     email: "romanenko@hospital.ua", department_id: ObjectId("dep000000000000000000002"), schedule: [{ day: "Вівторок", from: "08:00", to: "16:00" }] },
  { first_name: "Олег",    last_name: "Гаврилюк",   specialization: "Терапевт",   email: "gavrylyuk@hospital.ua", department_id: ObjectId("dep000000000000000000003"), schedule: [{ day: "П'ятниця", from: "10:00", to: "15:00" }] }
]);

// Палати
db.rooms.insertMany([
  { room_number: "201", department_id: ObjectId("dep000000000000000000001"), capacity: 3, room_type: "ward"    },
  { room_number: "301", department_id: ObjectId("dep000000000000000000002"), capacity: 1, room_type: "private" },
  { room_number: "102", department_id: ObjectId("dep000000000000000000002"), capacity: 1, room_type: "icu"     }
]);

// Пацієнти
db.patients.insertMany([
  { first_name: "Григорій", last_name: "Панченко",  birth_date: new Date("1975-04-12"), gender: "male",   phone: "+380671234567", blood_type: "A+", allergies: ["Пеніцилін"], registered_at: new Date("2024-01-10") },
  { first_name: "Людмила",  last_name: "Федоренко", birth_date: new Date("1988-11-30"), gender: "female", phone: "+380501234567", blood_type: "O+", allergies: [],            registered_at: new Date("2024-02-20") }
]);

// Записи на прийом
db.appointments.insertOne({
  patient_id: db.patients.findOne({ last_name: "Панченко" })._id,
  doctor_id:  db.doctors.findOne({ last_name: "Кузьменко" })._id,
  date_time:  new Date("2024-06-15T10:00:00"),
  reason:     "Болі в серці",
  status:     "scheduled",
  notes:      ""
});

// Призначення
db.prescriptions.insertOne({
  patient_id: db.patients.findOne({ last_name: "Панченко" })._id,
  doctor_id:  db.doctors.findOne({ last_name: "Кузьменко" })._id,
  issued_at:  new Date("2024-06-15"),
  medications: [
    { name: "Аспірин 100мг",   dosage: "1 табл.",    frequency: "1 раз на день", duration: "30 днів" },
    { name: "Бісопролол 5мг",  dosage: "0.5 табл.",  frequency: "2 рази на день", duration: "60 днів" }
  ]
});
```

---

## 2. Базові запити (CRUD)

```js
// Знайти запис пацієнта по прізвищу
db.patients.findOne({ last_name: "Панченко" });

// Всі записи до лікаря на конкретний день
db.appointments.find({
  doctor_id: db.doctors.findOne({ last_name: "Кузьменко" })._id,
  date_time: { $gte: new Date("2024-06-15"), $lt: new Date("2024-06-16") }
});

// Скасувати запис
db.appointments.updateOne({ _id: ObjectId("...") }, { $set: { status: "cancelled" } });

// Знайти всі призначення пацієнта
db.prescriptions.find({ patient_id: db.patients.findOne({ last_name: "Панченко" })._id });

// Виписати пацієнта
db.hospitalizations.updateOne({ _id: ObjectId("...") }, { $set: { discharged_at: new Date() } });
```

---

## 3. Агрегаційні запити

```js
// Кількість прийомів по лікарях за поточний місяць
db.appointments.aggregate([
  { $match: {
      date_time: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      status: { $ne: "cancelled" }
  }},
  { $group: { _id: "$doctor_id", appointments_count: { $sum: 1 } } },
  { $lookup: { from: "doctors", localField: "_id", foreignField: "_id", as: "doctor" } },
  { $unwind: "$doctor" },
  { $project: { "doctor.first_name": 1, "doctor.last_name": 1, "doctor.specialization": 1, appointments_count: 1 } },
  { $sort: { appointments_count: -1 } }
]);

// Завантаженість відділень (кількість госпіталізацій)
db.hospitalizations.aggregate([
  { $match: { discharged_at: null } },
  { $lookup: { from: "rooms", localField: "room_id", foreignField: "_id", as: "room" } },
  { $unwind: "$room" },
  { $group: { _id: "$room.department_id", occupied_beds: { $sum: 1 } } },
  { $lookup: { from: "departments", localField: "_id", foreignField: "_id", as: "department" } },
  { $unwind: "$department" },
  { $project: { "department.name": 1, occupied_beds: 1 } }
]);

// Пацієнти з алергією на певний препарат
db.patients.find({ allergies: "Пеніцилін" }, { first_name: 1, last_name: 1, allergies: 1 });
```
