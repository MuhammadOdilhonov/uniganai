// Helper to generate fake AI content with 2 hours per topic logic
export const generateContent = (subjectName, type, totalHours) => {
    const topicsCount = Math.floor(totalHours / 2);
    const topics = [];

    const typeMap = {
        lecture: "Ma'ruza",
        practical: "Amaliy",
        lab: "Laboratoriya"
    };

    const typeDescMap = {
        lecture: "nazariy bilimlarni",
        practical: "amaliy ko'nikmalarni",
        lab: "laboratoriya tajribalarini"
    }

    for (let i = 1; i <= topicsCount; i++) {
        topics.push({
            id: i,
            title: `${subjectName} bo'yicha ${i}-mavzu. ${typeMap[type]} mashg'uloti`,
            hours: 2,
            description: `Ushbu darsda talabalar ${subjectName} fanining ${i}-mavzuga oid ${typeDescMap[type]} o'rganadilar. Mavzu dolzarb muammolar va zamonaviy yondashuvlarni qamrab oladi.`,
            aim: `Talabalarda ${subjectName} bo'yicha ${typeDescMap[type]} shakllantirish va mustahkamlash.`,
            result: `Talaba mavzuni to'liq tushunadi va kelajakdagi kasbiy faoliyatida qo'llay oladi.`,
            literature: `1. O'zbekiston Respublikasi Oliy Ta'lim standarti.\n2. ${subjectName} asoslari, Zamonaviy nashr, 2024 yil.`
        });
    }
    return topics;
};
