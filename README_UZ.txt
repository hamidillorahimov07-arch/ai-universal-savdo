AI UNIVERSAL SAVDO — MOBIL MVP

Ishlaydigan imkoniyatlar:
- Mahsulot qo‘shish, tahrirlash, o‘chirish va qidirish
- Kosmetika, atir, bijuteriya, zakolka, ayollar ichki kiyimi va boshqa kategoriyalar
- Brend, variant (rang/o‘lcham), kod, tannarx, sotuv narxi va qoldiq
- Savat, sotuvni yakunlash va qoldiqni avtomatik kamaytirish
- Kunlik va umumiy tushum/foyda hisoboti
- CSV hisobot va JSON zaxira nusxasi
- PWA/offline kesh, bosh ekranga o‘rnatish imkoniyati

Telefon orqali ishga tushirish:
1. ZIPni oching.
2. Fayllarni HTTPS qo‘llaydigan statik hostingga joylashtiring (masalan, GitHub Pages yoki boshqa hosting).
3. Android Chrome orqali sayt manzilini oching.
4. Chrome menyusidan “Bosh ekranga qo‘shish” / “Install app” ni tanlang.

Muhim:
- Bu birinchi mobil MVP, native APK emas.
- Mahsulot va sotuv ma’lumotlari hozircha faqat shu telefon brauzerining localStorage xotirasida saqlanadi.
- Brauzer ma’lumotlarini o‘chirishdan oldin yuqoridagi ⬇ tugmasi bilan JSON zaxira oling.
- Bulutli server, boshqa telefon bilan sinxronlash, foydalanuvchi loginlari yo‘q.
- Telegram, Instagram, Uzum Market va AI avtomatik savdo hali ulanmagan.
- Foyda = sotuv narxi - kiritilgan tannarx; boshqa xarajatlar hisobga olinmagan.
- Do‘konda ishlatishdan oldin test ma’lumotlari bilan sinab ko‘ring.

Keyingi bosqich: server/bulut baza, login, xarid-kirim, xarajatlar, qaytarish, chek, Telegram/Instagram/marketplace integratsiyasi va AI savdo yordamchisi.
