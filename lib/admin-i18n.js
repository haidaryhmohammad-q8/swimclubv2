/* Copy for the admin page: Arabic first, English equal. */
export const ADMIN_T = {
  en: {
    adminTitle: "Bookings and payments", signInTitle: "Admin sign in", signInSub: "For Little Dolphins staff only.",
    email: "Email", password: "Password", signIn: "Sign in", signingIn: "Signing in…", signOut: "Sign out",
    wrong: "These details don't open the admin page. Check the email and password.", busy: "Too many tries. Wait a few minutes, then try again.",
    unavailable: "We couldn't connect. Check your connection and try again.", not_configured: "The database key is missing on this server.",
    signed_out: "Your session ended. Sign in again.",
    search: "Search", searchHint: "Booking number, parent's name or mobile", refresh: "Refresh", filter: "Payment status", all: "All",
    loading: "Loading bookings…", none: "No bookings match.", more: "Showing the newest 100. Search to find older bookings.",
    st_pending: "Pending", st_paid: "Paid", st_failed: "Failed", st_expired: "Expired", st_refunded: "Refunded",
    children: "Children", when: "When", mobile: "Mobile", group: "Group", years: "{n} years",
    history: "Payment history", historyCount: "Payment history ({n})", created: "Booking created", by: "By {who}",
    src_checkout: "Checkout", src_return: "Back from Tap", src_webhook: "Tap webhook", src_cron: "Automatic check", src_refund: "Refund", src_manual: "Manual change",
    refund: "Refund", refundWaiting: "Refund sent. Waiting for Tap to finish.", refundUnsure: "The last refund request didn't finish. Press Refund to try again: it won't be refunded twice.",
    refundRefused: "Tap refused the last refund. You can try again.", review: "Needs review: {why}",
    refundAsk: "Refund this booking?", refundBody: "{no} for {name}. The full amount goes back to the parent's payment method. This can't be undone.",
    amount: "Amount", cancel: "Cancel", confirmRefund: "Refund now", refunding: "Refunding…", close: "Close",
    refund_failed: "Tap didn't accept the refund. Nothing changed for the customer. Try again later or check your Tap dashboard.",
    not_refundable: "Only a paid booking can be refunded. Refresh the list.",
    doneRefund: "Refunded — the customer can see it now", sentRefund: "Refund sent to Tap"
  },
  ar: {
    adminTitle: "الحجوزات والمدفوعات", signInTitle: "دخول المدير", signInSub: "لموظفي الدلافين الصغيرة فقط.",
    email: "البريد الإلكتروني", password: "كلمة المرور", signIn: "دخول", signingIn: "جارٍ الدخول…", signOut: "خروج",
    wrong: "هذه البيانات لا تفتح صفحة المدير. تأكد من البريد وكلمة المرور.", busy: "محاولات كثيرة. انتظر بضع دقائق ثم حاول مرة أخرى.",
    unavailable: "تعذّر الاتصال. تأكد من الإنترنت وحاول مرة أخرى.", not_configured: "مفتاح قاعدة البيانات غير موجود على هذا الخادم.",
    signed_out: "انتهت جلستك. سجّل الدخول من جديد.",
    search: "بحث", searchHint: "رقم الحجز أو اسم وليّ الأمر أو الهاتف", refresh: "تحديث", filter: "حالة الدفع", all: "الكل",
    loading: "جارٍ تحميل الحجوزات…", none: "لا توجد حجوزات مطابقة.", more: "تظهر أحدث 100 حجز. استخدم البحث للوصول إلى الأقدم.",
    st_pending: "بانتظار الدفع", st_paid: "مدفوع", st_failed: "فشل الدفع", st_expired: "انتهى الوقت", st_refunded: "مسترجع",
    children: "الأطفال", when: "الموعد", mobile: "الهاتف", group: "المجموعة", years: "{n} سنوات",
    history: "سجل الدفع", historyCount: "سجل الدفع ({n})", created: "إنشاء الحجز", by: "بواسطة {who}",
    src_checkout: "صفحة الدفع", src_return: "الرجوع من Tap", src_webhook: "إشعار Tap", src_cron: "الفحص التلقائي", src_refund: "استرجاع", src_manual: "تعديل يدوي",
    refund: "استرجاع المبلغ", refundWaiting: "أُرسل الاسترجاع، وننتظر Tap حتى يكتمل.", refundUnsure: "لم يكتمل طلب الاسترجاع الأخير. اضغط استرجاع للمحاولة من جديد، ولن يُسترجع المبلغ مرتين.",
    refundRefused: "رفض Tap الاسترجاع الأخير. يمكنك المحاولة من جديد.", review: "يحتاج مراجعة: {why}",
    refundAsk: "استرجاع مبلغ هذا الحجز؟", refundBody: "الحجز {no} باسم {name}. يعود المبلغ كاملًا إلى وسيلة دفع وليّ الأمر، ولا يمكن التراجع.",
    amount: "المبلغ", cancel: "إلغاء", confirmRefund: "استرجع الآن", refunding: "جارٍ الاسترجاع…", close: "إغلاق",
    refund_failed: "لم يقبل Tap الاسترجاع، ولم يتغيّر شيء عند العميل. حاول لاحقًا أو راجع لوحة Tap.",
    not_refundable: "يمكن استرجاع الحجز المدفوع فقط. حدّث القائمة.",
    doneRefund: "تم الاسترجاع، ويظهر للعميل الآن", sentRefund: "أُرسل الاسترجاع إلى Tap"
  }
};
