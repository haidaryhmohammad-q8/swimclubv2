/* Booking data. Demo content: replace with real seasons. `price` is only used in demo mode; real prices are in the services table. */
export const MAX_CHILDREN = 6;

export const SEASONS = [
  {
    id: "winter", image: "pool-scene.svg", price: 45,
    name: { en: "Winter season", ar: "الموسم الشتوي" },
    dates: { en: "Dec 2026 – Feb 2027", ar: "ديسمبر 2026 – فبراير 2027" },
    blurb: { en: "8 sessions a month in our warm indoor pool.", ar: "8 حصص شهريًا في مسبحنا الداخلي الدافئ." },
    tag: { en: "Starts soon", ar: "يبدأ قريبًا" },
    periods: [
      { id: "dec", name: { en: "December", ar: "ديسمبر" }, dates: { en: "6 – 31 Dec", ar: "\u20666 – 31\u2069 ديسمبر" }, sessions: 8 },
      { id: "jan", name: { en: "January", ar: "يناير" }, dates: { en: "3 – 28 Jan", ar: "\u20663 – 28\u2069 يناير" }, sessions: 8 },
      { id: "feb", name: { en: "February", ar: "فبراير" }, dates: { en: "1 – 25 Feb", ar: "\u20661 – 25\u2069 فبراير" }, sessions: 8 }
    ]
  },
  {
    id: "spring", image: "float-coach.svg", price: 45,
    name: { en: "Spring season", ar: "موسم الربيع" },
    dates: { en: "Mar – May 2027", ar: "مارس – مايو 2027" },
    blurb: { en: "8 sessions a month, ideal for a confident first float.", ar: "8 حصص شهريًا، مثالية لأول طفو بثقة." },
    periods: [
      { id: "mar", name: { en: "March", ar: "مارس" }, dates: { en: "7 – 31 Mar", ar: "\u20667 – 31\u2069 مارس" }, sessions: 8 },
      { id: "apr", name: { en: "April", ar: "أبريل" }, dates: { en: "4 – 29 Apr", ar: "\u20664 – 29\u2069 أبريل" }, sessions: 8 },
      { id: "may", name: { en: "May", ar: "مايو" }, dates: { en: "2 – 27 May", ar: "\u20662 – 27\u2069 مايو" }, sessions: 8 }
    ]
  },
  {
    id: "summer", image: "kickboards.svg", price: 60,
    name: { en: "Summer intensive", ar: "الموسم الصيفي المكثّف" },
    dates: { en: "Jun – Aug 2027", ar: "يونيو – أغسطس 2027" },
    blurb: { en: "12 sessions a month — fast progress in the holidays.", ar: "12 حصة شهريًا — تقدّم سريع في العطلة." },
    tag: { en: "Most popular", ar: "الأكثر طلبًا" },
    periods: [
      { id: "jun", name: { en: "June", ar: "يونيو" }, dates: { en: "6 – 30 Jun", ar: "\u20666 – 30\u2069 يونيو" }, sessions: 12 },
      { id: "jul", name: { en: "July", ar: "يوليو" }, dates: { en: "4 – 29 Jul", ar: "\u20664 – 29\u2069 يوليو" }, sessions: 12 },
      { id: "aug", name: { en: "August", ar: "أغسطس" }, dates: { en: "1 – 26 Aug", ar: "\u20661 – 26\u2069 أغسطس" }, sessions: 12 }
    ]
  }
];

export const SHIFTS = [
  { id: "morning", name: { en: "Morning", ar: "صباحي" }, time: "09:00 – 10:00" },
  { id: "afternoon", name: { en: "Afternoon", ar: "بعد الظهر" }, time: "16:00 – 17:00" },
  { id: "evening", name: { en: "Evening", ar: "مسائي" }, time: "18:00 – 19:00" }
];

export const GROUPS = [
  { id: "starfish", name: { en: "Starfish", ar: "نجمة البحر" }, ages: "3–5" },
  { id: "seahorses", name: { en: "Seahorses", ar: "فرس البحر" }, ages: "6–8" },
  { id: "dolphins", name: { en: "Dolphins", ar: "الدلافين" }, ages: "9–12" }
];

export const PAY_METHODS = [
  { id: "tap", icon: "🌐", name: { en: "Tap", ar: "Tap" }, desc: { en: "Choose your method on Tap's page", ar: "اختر طريقتك في صفحة Tap" } },
  { id: "knet", icon: "💳", name: { en: "KNET", ar: "كي نت" }, desc: { en: "Kuwaiti debit card", ar: "بطاقة السحب الكويتية" } },
  { id: "apple", icon: "📱", name: { en: "Apple Pay", ar: "Apple Pay" }, desc: { en: "Pay from your Apple device", ar: "ادفع من جهاز Apple" } },
  { id: "card", icon: "🏦", name: { en: "Visa / Mastercard", ar: "فيزا / ماستركارد" }, desc: { en: "Credit card", ar: "بطاقة ائتمان" } }
];
