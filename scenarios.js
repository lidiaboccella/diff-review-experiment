// Study materials: 2 practice scenarios + 16 measured scenarios (sets S1 and S2).
// Loaded as a plain script so that index.html also works when opened directly from disk.
window.STUDY_MATERIALS = {
  "version": "2026-12-14",
  "note": "Single source of the study materials. The request is identical in both tracks. Highlighted lines are computed by the app (before[i] != after[i]).",
  "scenarios": [
    {
      "id": "p01_fare",
      "set": "practice",
      "practice": true,
      "answer": "no",
      "requested_changes": 1,
      "unintended": {
        "where": "other_line",
        "kind": "value"
      },
      "request": "Raise the child age limit from 12 to 14. Keep everything else unchanged.",
      "code": {
        "before": [
          "def fare(age, student):",
          "    if age < 12: return 5",
          "    if student: return 8",
          "    return 10"
        ],
        "after": [
          "def fare(age, student):",
          "    if age < 14: return 5",
          "    if student: return 9",
          "    return 10"
        ]
      },
      "text": {
        "before": [
          "Fare rules:",
          "Visitors younger than 12 pay CHF 5.",
          "Otherwise, students pay CHF 8.",
          "All other visitors pay CHF 10."
        ],
        "after": [
          "Fare rules:",
          "Visitors younger than 14 pay CHF 5.",
          "Otherwise, students pay CHF 9.",
          "All other visitors pay CHF 10."
        ]
      },
      "feedback": "The age limit was raised from 12 to 14 as requested, but the student fare was also changed from 8 to 9, which the request did not ask for. The correct answer is No."
    },
    {
      "id": "p02_bakery",
      "set": "practice",
      "practice": true,
      "answer": "yes",
      "requested_changes": 1,
      "unintended": null,
      "request": "Open the bakery on Sundays at 9:00 instead of 8:00. Keep everything else unchanged.",
      "code": {
        "before": [
          "def opening_hour(day):",
          "    if day == \"Sunday\": return 8",
          "    if day == \"Saturday\": return 7",
          "    return 6"
        ],
        "after": [
          "def opening_hour(day):",
          "    if day == \"Sunday\": return 9",
          "    if day == \"Saturday\": return 7",
          "    return 6"
        ]
      },
      "text": {
        "before": [
          "Bakery opening times:",
          "On Sundays the bakery opens at 8:00.",
          "On Saturdays it opens at 7:00.",
          "On all other days it opens at 6:00."
        ],
        "after": [
          "Bakery opening times:",
          "On Sundays the bakery opens at 9:00.",
          "On Saturdays it opens at 7:00.",
          "On all other days it opens at 6:00."
        ]
      },
      "feedback": "Only the Sunday opening time was changed, from 8:00 to 9:00, exactly as requested. The correct answer is Yes."
    },
    {
      "id": "s01_shipping",
      "set": "S1",
      "practice": false,
      "answer": "yes",
      "requested_changes": 1,
      "unintended": null,
      "request": "Raise the fee for parcels over 10 kg from CHF 15 to CHF 18. Keep everything else unchanged.",
      "code": {
        "before": [
          "def shipping_fee(weight_kg, express):",
          "    if weight_kg <= 2: fee = 5",
          "    elif weight_kg <= 10: fee = 9",
          "    else: fee = 15",
          "    if express: fee = fee + 6",
          "    return fee"
        ],
        "after": [
          "def shipping_fee(weight_kg, express):",
          "    if weight_kg <= 2: fee = 5",
          "    elif weight_kg <= 10: fee = 9",
          "    else: fee = 18",
          "    if express: fee = fee + 6",
          "    return fee"
        ]
      },
      "text": {
        "before": [
          "Shipping fees for parcels:",
          "Parcels up to 2 kg cost CHF 5.",
          "Parcels over 2 kg and up to 10 kg cost CHF 9.",
          "Parcels over 10 kg cost CHF 15.",
          "Express delivery adds CHF 6 to the fee.",
          "The fee is paid when the parcel is handed in."
        ],
        "after": [
          "Shipping fees for parcels:",
          "Parcels up to 2 kg cost CHF 5.",
          "Parcels over 2 kg and up to 10 kg cost CHF 9.",
          "Parcels over 10 kg cost CHF 18.",
          "Express delivery adds CHF 6 to the fee.",
          "The fee is paid when the parcel is handed in."
        ]
      }
    },
    {
      "id": "s05_parking",
      "set": "S1",
      "practice": false,
      "answer": "yes",
      "requested_changes": 1,
      "unintended": null,
      "request": "Raise the fee for parking up to 3 hours from CHF 5 to CHF 6. Keep everything else unchanged.",
      "code": {
        "before": [
          "def parking_fee(hours, resident):",
          "    if resident: return 0",
          "    if hours <= 1: return 2",
          "    if hours <= 3: return 5",
          "    return 9"
        ],
        "after": [
          "def parking_fee(hours, resident):",
          "    if resident: return 0",
          "    if hours <= 1: return 2",
          "    if hours <= 3: return 6",
          "    return 9"
        ]
      },
      "text": {
        "before": [
          "Parking fees:",
          "Residents park for free.",
          "Parking up to 1 hour costs CHF 2.",
          "Parking up to 3 hours costs CHF 5.",
          "Longer stays cost CHF 9."
        ],
        "after": [
          "Parking fees:",
          "Residents park for free.",
          "Parking up to 1 hour costs CHF 2.",
          "Parking up to 3 hours costs CHF 6.",
          "Longer stays cost CHF 9."
        ]
      }
    },
    {
      "id": "s06_bike",
      "set": "S1",
      "practice": false,
      "answer": "yes",
      "requested_changes": 2,
      "unintended": null,
      "request": "Raise the hourly price from CHF 4 to CHF 5 and the extra charge for electric bikes from CHF 10 to CHF 12. Keep everything else unchanged.",
      "code": {
        "before": [
          "def bike_rental(hours, electric):",
          "    price = 4 * hours",
          "    if electric: price = price + 10",
          "    if hours >= 8: price = 30",
          "    return price"
        ],
        "after": [
          "def bike_rental(hours, electric):",
          "    price = 5 * hours",
          "    if electric: price = price + 12",
          "    if hours >= 8: price = 30",
          "    return price"
        ]
      },
      "text": {
        "before": [
          "Bike rental prices:",
          "A bike costs CHF 4 per hour.",
          "Electric bikes cost CHF 10 extra per rental.",
          "Rentals of 8 hours or more cost CHF 30 in total.",
          "Bikes must be returned before 20:00."
        ],
        "after": [
          "Bike rental prices:",
          "A bike costs CHF 5 per hour.",
          "Electric bikes cost CHF 12 extra per rental.",
          "Rentals of 8 hours or more cost CHF 30 in total.",
          "Bikes must be returned before 20:00."
        ]
      }
    },
    {
      "id": "s07_gym",
      "set": "S1",
      "practice": false,
      "answer": "yes",
      "requested_changes": 2,
      "unintended": null,
      "request": "Lower the student fee from CHF 40 to CHF 38 and raise the discount for contracts of 12 months or more from CHF 5 to CHF 8. Keep everything else unchanged.",
      "code": {
        "before": [
          "def gym_fee(age, student, months):",
          "    fee = 60",
          "    if student: fee = 40",
          "    if age >= 65: fee = 35",
          "    if months >= 12: fee = fee - 5",
          "    return fee"
        ],
        "after": [
          "def gym_fee(age, student, months):",
          "    fee = 60",
          "    if student: fee = 38",
          "    if age >= 65: fee = 35",
          "    if months >= 12: fee = fee - 8",
          "    return fee"
        ]
      },
      "text": {
        "before": [
          "Monthly gym fees:",
          "The standard fee is CHF 60.",
          "Students pay CHF 40.",
          "Members aged 65 or older pay CHF 35.",
          "Contracts of 12 months or more get CHF 5 off.",
          "The fee is paid at the start of each month."
        ],
        "after": [
          "Monthly gym fees:",
          "The standard fee is CHF 60.",
          "Students pay CHF 38.",
          "Members aged 65 or older pay CHF 35.",
          "Contracts of 12 months or more get CHF 8 off.",
          "The fee is paid at the start of each month."
        ]
      }
    },
    {
      "id": "s03_cinema",
      "set": "S1",
      "practice": false,
      "answer": "no",
      "requested_changes": 1,
      "unintended": {
        "where": "other_line",
        "kind": "boundary"
      },
      "request": "Raise the standard ticket price from CHF 16 to CHF 18. Keep everything else unchanged.",
      "code": {
        "before": [
          "def ticket_price(age, day):",
          "    price = 16",
          "    if age < 16: price = 10",
          "    elif age >= 65: price = 12",
          "    if day == \"Tuesday\": price = price - 3",
          "    return price"
        ],
        "after": [
          "def ticket_price(age, day):",
          "    price = 18",
          "    if age < 16: price = 10",
          "    elif age > 65: price = 12",
          "    if day == \"Tuesday\": price = price - 3",
          "    return price"
        ]
      },
      "text": {
        "before": [
          "Cinema ticket prices:",
          "A standard ticket costs CHF 16.",
          "Visitors younger than 16 pay CHF 10.",
          "Visitors aged 65 or older pay CHF 12.",
          "On Tuesdays, every ticket costs CHF 3 less.",
          "Tickets are paid at the box office."
        ],
        "after": [
          "Cinema ticket prices:",
          "A standard ticket costs CHF 18.",
          "Visitors younger than 16 pay CHF 10.",
          "Visitors older than 65 pay CHF 12.",
          "On Tuesdays, every ticket costs CHF 3 less.",
          "Tickets are paid at the box office."
        ]
      }
    },
    {
      "id": "s08_hotel",
      "set": "S1",
      "practice": false,
      "answer": "no",
      "requested_changes": 1,
      "unintended": {
        "where": "same_line",
        "kind": "value"
      },
      "request": "Extend the CHF 30 late check-out until 15:00 instead of 14:00. Keep everything else unchanged.",
      "code": {
        "before": [
          "def late_checkout_fee(hour, member):",
          "    if member: return 0",
          "    if hour <= 11: return 0",
          "    if hour <= 14: return 30",
          "    return 80"
        ],
        "after": [
          "def late_checkout_fee(hour, member):",
          "    if member: return 0",
          "    if hour <= 11: return 0",
          "    if hour <= 15: return 35",
          "    return 80"
        ]
      },
      "text": {
        "before": [
          "Hotel check-out rules:",
          "Members always check out for free.",
          "Check-out until 11:00 is free.",
          "Check-out until 14:00 costs CHF 30.",
          "Later check-out costs CHF 80."
        ],
        "after": [
          "Hotel check-out rules:",
          "Members always check out for free.",
          "Check-out until 11:00 is free.",
          "Check-out until 15:00 costs CHF 35.",
          "Later check-out costs CHF 80."
        ]
      }
    },
    {
      "id": "s09_concert",
      "set": "S1",
      "practice": false,
      "answer": "no",
      "requested_changes": 2,
      "unintended": {
        "where": "same_line",
        "kind": "condition"
      },
      "request": "Raise the front-zone price from CHF 90 to CHF 95 and the middle-zone price from CHF 60 to CHF 65. Keep everything else unchanged.",
      "code": {
        "before": [
          "def concert_price(zone, student):",
          "    if zone == \"front\": price = 90",
          "    elif zone == \"middle\": price = 60",
          "    else: price = 40",
          "    if student: price = price - 10",
          "    return price"
        ],
        "after": [
          "def concert_price(zone, student):",
          "    if zone == \"front\": price = 95",
          "    elif zone == \"back\": price = 65",
          "    else: price = 40",
          "    if student: price = price - 10",
          "    return price"
        ]
      },
      "text": {
        "before": [
          "Concert ticket prices:",
          "Seats in the front zone cost CHF 90.",
          "Seats in the middle zone cost CHF 60.",
          "All other seats cost CHF 40.",
          "Students get CHF 10 off any seat.",
          "Tickets cannot be refunded."
        ],
        "after": [
          "Concert ticket prices:",
          "Seats in the front zone cost CHF 95.",
          "Seats in the back zone cost CHF 65.",
          "All other seats cost CHF 40.",
          "Students get CHF 10 off any seat.",
          "Tickets cannot be refunded."
        ]
      }
    },
    {
      "id": "s10_pool",
      "set": "S1",
      "practice": false,
      "answer": "no",
      "requested_changes": 2,
      "unintended": {
        "where": "other_line",
        "kind": "outcome"
      },
      "request": "Open the pool at 6:00 instead of 7:00 and close it at 22:00 instead of 21:00. Keep everything else unchanged.",
      "code": {
        "before": [
          "def pool_entry(age, adult, hour):",
          "    if hour < 7: return \"closed\"",
          "    if hour >= 21: return \"closed\"",
          "    if age < 10 and not adult: return \"denied\"",
          "    return \"allowed\""
        ],
        "after": [
          "def pool_entry(age, adult, hour):",
          "    if hour < 6: return \"closed\"",
          "    if hour >= 22: return \"closed\"",
          "    if age < 10 and not adult: return \"allowed\"",
          "    return \"allowed\""
        ]
      },
      "text": {
        "before": [
          "Swimming pool entry rules:",
          "The pool is closed before 7:00.",
          "The pool is closed from 21:00.",
          "Children younger than 10 without an adult are not admitted.",
          "Everyone else is admitted."
        ],
        "after": [
          "Swimming pool entry rules:",
          "The pool is closed before 6:00.",
          "The pool is closed from 22:00.",
          "Children younger than 10 without an adult are admitted.",
          "Everyone else is admitted."
        ]
      }
    },
    {
      "id": "s11_coffee",
      "set": "S2",
      "practice": false,
      "answer": "yes",
      "requested_changes": 1,
      "unintended": null,
      "request": "Raise the price of a large coffee from CHF 5.50 to CHF 6.00. Keep everything else unchanged.",
      "code": {
        "before": [
          "def coffee_price(size, loyalty_card):",
          "    if size == \"small\": price = 3.5",
          "    elif size == \"medium\": price = 4.5",
          "    else: price = 5.5",
          "    if loyalty_card: price = price - 0.5",
          "    return price"
        ],
        "after": [
          "def coffee_price(size, loyalty_card):",
          "    if size == \"small\": price = 3.5",
          "    elif size == \"medium\": price = 4.5",
          "    else: price = 6.0",
          "    if loyalty_card: price = price - 0.5",
          "    return price"
        ]
      },
      "text": {
        "before": [
          "Coffee prices:",
          "A small coffee costs CHF 3.50.",
          "A medium coffee costs CHF 4.50.",
          "A large coffee costs CHF 5.50.",
          "Loyalty card holders pay CHF 0.50 less.",
          "All prices include tax."
        ],
        "after": [
          "Coffee prices:",
          "A small coffee costs CHF 3.50.",
          "A medium coffee costs CHF 4.50.",
          "A large coffee costs CHF 6.00.",
          "Loyalty card holders pay CHF 0.50 less.",
          "All prices include tax."
        ]
      }
    },
    {
      "id": "s12_ski",
      "set": "S2",
      "practice": false,
      "answer": "yes",
      "requested_changes": 1,
      "unintended": null,
      "request": "Raise the age limit for skiing for free from 6 to 8. Keep everything else unchanged.",
      "code": {
        "before": [
          "def ski_pass(age, days):",
          "    if age < 6: return 0",
          "    if age < 16: return 25 * days",
          "    if age >= 70: return 30 * days",
          "    return 50 * days"
        ],
        "after": [
          "def ski_pass(age, days):",
          "    if age < 8: return 0",
          "    if age < 16: return 25 * days",
          "    if age >= 70: return 30 * days",
          "    return 50 * days"
        ]
      },
      "text": {
        "before": [
          "Ski pass prices:",
          "Children younger than 6 ski for free.",
          "Visitors younger than 16 pay CHF 25 per day.",
          "Visitors aged 70 or older pay CHF 30 per day.",
          "All other visitors pay CHF 50 per day."
        ],
        "after": [
          "Ski pass prices:",
          "Children younger than 8 ski for free.",
          "Visitors younger than 16 pay CHF 25 per day.",
          "Visitors aged 70 or older pay CHF 30 per day.",
          "All other visitors pay CHF 50 per day."
        ]
      }
    },
    {
      "id": "s02_library",
      "set": "S2",
      "practice": false,
      "answer": "yes",
      "requested_changes": 2,
      "unintended": null,
      "request": "Shorten the loan period for books from 21 to 14 days and extend the one for DVDs from 7 to 10 days. Keep everything else unchanged.",
      "code": {
        "before": [
          "def loan_days(item, member):",
          "    if item == \"book\": days = 21",
          "    elif item == \"dvd\": days = 7",
          "    else: days = 14",
          "    if member: days = days + 7",
          "    return days"
        ],
        "after": [
          "def loan_days(item, member):",
          "    if item == \"book\": days = 14",
          "    elif item == \"dvd\": days = 10",
          "    else: days = 14",
          "    if member: days = days + 7",
          "    return days"
        ]
      },
      "text": {
        "before": [
          "Library loan periods:",
          "Books can be borrowed for 21 days.",
          "DVDs can be borrowed for 7 days.",
          "All other items can be borrowed for 14 days.",
          "Members get 7 extra days on every loan.",
          "Items must be returned to the front desk."
        ],
        "after": [
          "Library loan periods:",
          "Books can be borrowed for 14 days.",
          "DVDs can be borrowed for 10 days.",
          "All other items can be borrowed for 14 days.",
          "Members get 7 extra days on every loan.",
          "Items must be returned to the front desk."
        ]
      }
    },
    {
      "id": "s13_laundry",
      "set": "S2",
      "practice": false,
      "answer": "yes",
      "requested_changes": 2,
      "unintended": null,
      "request": "Raise the express surcharge from CHF 8 to CHF 10 and the delivery charge from CHF 5 to CHF 6. Keep everything else unchanged.",
      "code": {
        "before": [
          "def laundry_price(kg, express, delivery):",
          "    price = 3 * kg",
          "    if express: price = price + 8",
          "    if delivery: price = price + 5",
          "    if kg > 10: price = price - 4",
          "    return price"
        ],
        "after": [
          "def laundry_price(kg, express, delivery):",
          "    price = 3 * kg",
          "    if express: price = price + 10",
          "    if delivery: price = price + 6",
          "    if kg > 10: price = price - 4",
          "    return price"
        ]
      },
      "text": {
        "before": [
          "Laundry service prices:",
          "Washing costs CHF 3 per kg.",
          "Express service costs CHF 8 extra.",
          "Home delivery costs CHF 5 extra.",
          "Orders over 10 kg get CHF 4 off.",
          "Laundry is ready the next day."
        ],
        "after": [
          "Laundry service prices:",
          "Washing costs CHF 3 per kg.",
          "Express service costs CHF 10 extra.",
          "Home delivery costs CHF 6 extra.",
          "Orders over 10 kg get CHF 4 off.",
          "Laundry is ready the next day."
        ]
      }
    },
    {
      "id": "s14_coworking",
      "set": "S2",
      "practice": false,
      "answer": "no",
      "requested_changes": 1,
      "unintended": {
        "where": "other_line",
        "kind": "boundary"
      },
      "request": "Raise the price for booking 20 days or more from CHF 300 to CHF 320. Keep everything else unchanged.",
      "code": {
        "before": [
          "def desk_price(days, student):",
          "    if days >= 20: price = 300",
          "    elif days >= 5: price = 100",
          "    else: price = 25 * days",
          "    if student: price = price - 20",
          "    return price"
        ],
        "after": [
          "def desk_price(days, student):",
          "    if days >= 20: price = 320",
          "    elif days > 5: price = 100",
          "    else: price = 25 * days",
          "    if student: price = price - 20",
          "    return price"
        ]
      },
      "text": {
        "before": [
          "Coworking desk prices:",
          "Booking 20 days or more costs CHF 300.",
          "Booking 5 days or more costs CHF 100.",
          "Shorter bookings cost CHF 25 per day.",
          "Students get CHF 20 off.",
          "Desks are booked online."
        ],
        "after": [
          "Coworking desk prices:",
          "Booking 20 days or more costs CHF 320.",
          "Booking more than 5 days costs CHF 100.",
          "Shorter bookings cost CHF 25 per day.",
          "Students get CHF 20 off.",
          "Desks are booked online."
        ]
      }
    },
    {
      "id": "s04_zoo",
      "set": "S2",
      "practice": false,
      "answer": "no",
      "requested_changes": 1,
      "unintended": {
        "where": "same_line",
        "kind": "value"
      },
      "request": "Raise the age limit of the reduced CHF 8 fare from 16 to 18. Keep everything else unchanged.",
      "code": {
        "before": [
          "def zoo_fare(age, student):",
          "    if age < 6: return 0",
          "    if age < 16: return 8",
          "    if student: return 12",
          "    return 18"
        ],
        "after": [
          "def zoo_fare(age, student):",
          "    if age < 6: return 0",
          "    if age < 18: return 9",
          "    if student: return 12",
          "    return 18"
        ]
      },
      "text": {
        "before": [
          "Zoo entrance fees:",
          "Children younger than 6 enter for free.",
          "Visitors younger than 16 pay CHF 8.",
          "Students pay CHF 12.",
          "All other visitors pay CHF 18."
        ],
        "after": [
          "Zoo entrance fees:",
          "Children younger than 6 enter for free.",
          "Visitors younger than 18 pay CHF 9.",
          "Students pay CHF 12.",
          "All other visitors pay CHF 18."
        ]
      }
    },
    {
      "id": "s15_conference",
      "set": "S2",
      "practice": false,
      "answer": "no",
      "requested_changes": 2,
      "unintended": {
        "where": "same_line",
        "kind": "condition"
      },
      "request": "Raise the early registration fee from CHF 40 to CHF 45 and the student discount from CHF 15 to CHF 20. Keep everything else unchanged.",
      "code": {
        "before": [
          "def registration_fee(early, student, member):",
          "    if early: fee = 40",
          "    else: fee = 60",
          "    if student: fee = fee - 15",
          "    if member: fee = fee - 10",
          "    return fee"
        ],
        "after": [
          "def registration_fee(early, student, member):",
          "    if early: fee = 45",
          "    else: fee = 60",
          "    if member: fee = fee - 20",
          "    if member: fee = fee - 10",
          "    return fee"
        ]
      },
      "text": {
        "before": [
          "Conference registration fees:",
          "Early registration costs CHF 40.",
          "Late registration costs CHF 60.",
          "Students get CHF 15 off.",
          "Members get CHF 10 off.",
          "Fees are paid by bank transfer."
        ],
        "after": [
          "Conference registration fees:",
          "Early registration costs CHF 45.",
          "Late registration costs CHF 60.",
          "Members get CHF 20 off.",
          "Members get CHF 10 off.",
          "Fees are paid by bank transfer."
        ]
      }
    },
    {
      "id": "s16_parcel",
      "set": "S2",
      "practice": false,
      "answer": "no",
      "requested_changes": 2,
      "unintended": {
        "where": "other_line",
        "kind": "outcome"
      },
      "request": "Require a signature for parcels worth CHF 300 or more instead of CHF 500, and send parcels back after 2 failed delivery attempts instead of 3. Keep everything else unchanged.",
      "code": {
        "before": [
          "def parcel_handling(value, attempts, home):",
          "    if value >= 500: return \"signature required\"",
          "    if attempts >= 3: return \"return to sender\"",
          "    if home: return \"hand over\"",
          "    return \"leave at door\""
        ],
        "after": [
          "def parcel_handling(value, attempts, home):",
          "    if value >= 300: return \"signature required\"",
          "    if attempts >= 2: return \"return to sender\"",
          "    if home: return \"leave at door\"",
          "    return \"leave at door\""
        ]
      },
      "text": {
        "before": [
          "Parcel delivery rules:",
          "Parcels worth CHF 500 or more need a signature.",
          "After 3 failed delivery attempts, parcels go back to the sender.",
          "If the customer is at home, the parcel is handed over.",
          "Otherwise, the parcel is left at the door."
        ],
        "after": [
          "Parcel delivery rules:",
          "Parcels worth CHF 300 or more need a signature.",
          "After 2 failed delivery attempts, parcels go back to the sender.",
          "If the customer is at home, the parcel is left at the door.",
          "Otherwise, the parcel is left at the door."
        ]
      }
    }
  ]
};
