import type { Localized } from "./types";

export const contact = {
  email: "youssefatiav@gmail.com",
  github: "https://github.com/YoussefAtia17",
  cv: "/Resume.pdf",
  /** International format, digits only (e.g. 2010xxxxxxxx). Leave empty to hide the WhatsApp buttons. */
  whatsapp: "201098504605",
};

export const whatsappUrl = contact.whatsapp ? `https://wa.me/${contact.whatsapp}` : null;

/** Big opening line of the About section. The middle part is highlighted. */
export const lead: { en: [string, string, string]; ar: [string, string, string] } = {
  en: ["I'm Youssef, a software engineer ", "building systems businesses rely on every day", ", from the first idea to the day it runs for the client."],
  ar: ["أنا يوسف، Software Engineer ", "ببني أنظمة بيعتمد عليها أصحابها في شغلهم كل يوم", "، من أول فكرة لحد ما يشتغل عند العميل."],
};

export const bio: Localized = {
  en: "I'm a computer science student, and I've worked with shop owners and small companies on systems they use every day: a cashier app for a PlayStation caf\u00e9, a system that keeps two phone shops' cash, wallets and stock in sync, and an iOS app for a watch dealer with a back-office for the staff. I start by understanding how the work is actually done, then design the database, the backend and the interface. Where a step can be automated, like reading receipts with AI in Splitter, I add it.",
  ar: "أنا طالب علوم حاسب، واشتغلت مع أصحاب محلات وشركات صغيرة على أنظمة بيستخدموها في شغلهم اليومي: كاشير لمحل بلايستيشن، وسيستم لمحلين موبايلات بيظبط الكاش والمحافظ والمخزن، وتطبيق iOS لمعرض ساعات مع لوحة إدارة للموظفين. ببدأ بفهم طريقة الشغل نفسها، وبعدها بصمّم قاعدة البيانات والباك إند والواجهة. ولما يكون فيه خطوة ممكن تتعمل أوتوماتيك، زي قراءة الفاتورة بالـ AI في Splitter، بضيفها.",
};

/** What I bring, in three lines. */
export const pillars: { key: "backend" | "mobile" | "ai"; title: Localized; text: Localized }[] = [
  {
    key: "backend",
    title: { en: "Backend & data", ar: "باك إند وداتا" },
    text: {
      en: "I design Postgres databases, auth and APIs that stay secure and fast once real users arrive.",
      ar: "بصمّم داتابيز Postgres، وأنظمة تسجيل دخول وصلاحيات، و APIs تفضل آمنة وسريعة لما المستخدمين الحقيقيين يدخلوا.",
    },
  },
  {
    key: "mobile",
    title: { en: "iOS & mobile", ar: "iOS وموبايل" },
    text: {
      en: "I build native SwiftUI and Flutter apps with smooth interfaces in Arabic and English.",
      ar: "ببني تطبيقات SwiftUI و Flutter بواجهات سلسة بالعربي والإنجليزي.",
    },
  },
  {
    key: "ai",
    title: { en: "AI & automation", ar: "AI وأتمتة" },
    text: {
      en: "I connect Gemini, OCR and n8n to automate the boring manual work.",
      ar: "بربط Gemini و n8n وقراءة الصور بالـ AI عشان أشيل الشغل اليدوي الممل.",
    },
  },
];

export const skillGroups: { title: Localized; items: string[] }[] = [
  { title: { en: "Languages", ar: "لغات البرمجة" }, items: ["Python", "JavaScript", "TypeScript", "Swift", "C++", "SQL", "Dart"] },
  { title: { en: "Web & Mobile", ar: "ويب وموبايل" }, items: ["HTML", "CSS", "Tailwind", "Flask", "FastAPI", "SwiftUI", "Flutter"] },
  { title: { en: "Data & Backend", ar: "داتا وباك إند" }, items: ["Supabase", "PostgreSQL", "MySQL", "Firebase"] },
  { title: { en: "AI & Automation", ar: "AI وأتمتة" }, items: ["NumPy", "Gemini API", "Ollama", "n8n"] },
  { title: { en: "Tools & Hardware", ar: "أدوات وهاردوير" }, items: ["Git", "Docker", "Vercel", "Raspberry Pi", "Arduino"] },
];

export type TimelineItem = {
  title: Localized;
  place: Localized;
  date: Localized;
  text?: Localized;
  points?: Localized[];
  tags?: string[];
};

export const experience: TimelineItem[] = [
  {
    title: { en: "Independent Software Engineer", ar: "Software Engineer مستقل" },
    place: { en: "Client projects · Cairo", ar: "مشاريع لعملاء · القاهرة" },
    date: { en: "Sep 2026 – Present", ar: "سبتمبر 2026 – لحد دلوقتي" },
    text: {
      en: "Five systems for four paying clients in Egypt and Saudi Arabia, each one designed, built and shipped end-to-end on my own.",
      ar: "5 سيستمات لـ 4 عملاء بيدفعوا في مصر والسعودية، كل واحد صمّمته وبنيته وسلّمته من أوله لآخره لوحدي.",
    },
    points: [
      {
        en: "Maab (client in Saudi Arabia): digital loyalty cards in Apple and Google Wallet, a native iOS app for shops, and the Hayyak order pager.",
        ar: "مآب (عميل في السعودية): كروت ولاء رقمية في Apple وGoogle Wallet، وتطبيق iOS للمحلات، و«حيّاك» لنداء الطلبات.",
      },
      {
        en: "Abu Nageela (Shell distributor, Egypt): an oil finder by car model, online orders and bookings, and a control panel with instant Telegram alerts.",
        ar: "أبو نجيلة (موزّع Shell، مصر): اختيار الزيت حسب العربية، طلبات وحجوزات أونلاين، ولوحة تحكم بتنبيهات تيليجرام فورية.",
      },
      {
        en: "MRC (Aser Watch): the deals and treasury back-office the client's staff uses every day, with WhatsApp reminders, payroll and a locked daily/monthly closing.",
        ar: "MRC (Aser Watch): سيستم الصفقات والخزنة اللي فريق العميل بيشتغل عليه كل يوم، بتذكيرات واتساب ومرتبات وقفل يومي وشهري للخزنة.",
      },
      {
        en: "Royal Palace (Aser Watch): a native iOS marketplace for pre-owned Swiss watches with real-time chat, price offers, row-level security and push notifications.",
        ar: "Royal Palace (Aser Watch): ماركت بليس iOS للساعات السويسري المستعملة، فيه شات لايف وعروض أسعار و row-level security وإشعارات push.",
      },
      {
        en: "PlayZone (PlayStation café): a POS with live per-device timers, hourly billing, stock tracking and daily/monthly profit reports.",
        ar: "PlayZone (كافيه بلايستيشن): سيستم كاشير بتايمر لايف لكل جهاز، وحساب بالساعة، ومخزون، وتقارير أرباح يومية وشهرية.",
      },
    ],
    tags: ["Supabase", "PostgreSQL", "SwiftUI", "TypeScript", "JavaScript", "Tailwind"],
  },
  {
    title: { en: "Assistant Tutor", ar: "Assistant Tutor" },
    place: { en: "iSchool · 2-week placement", ar: "iSchool · تدريب أسبوعين" },
    date: { en: "Jul 2026", ar: "يوليو 2026" },
    text: {
      en: "Ran hands-on coding practice with students and helped them get unstuck on their projects.",
      ar: "كنت بدير تدريب عملي على البرمجة مع الطلاب وبساعدهم لما يقفوا في مشاريعهم.",
    },
  },
  {
    title: { en: "Head of Technical", ar: "Head of Technical" },
    place: { en: "ICPC Community", ar: "مجتمع ICPC" },
    date: { en: "Oct 2025 – Present", ar: "أكتوبر 2025 – لحد دلوقتي" },
    text: {
      en: "Lead the technical side of the community: I teach problem-solving sessions on algorithms and data structures and follow up one-on-one with members on problems they get stuck on.",
      ar: "مسؤول عن الجانب التقني في المجتمع: بشرح سيشنز problem solving في الخوارزميات و data structures، وبتابع مع الأعضاء واحد واحد في المسائل اللي بيقفوا فيها.",
    },
    tags: ["Algorithms", "Data Structures", "C++", "Mentoring"],
  },
];

export const education: TimelineItem = {
  title: { en: "B.Sc. Computer Science", ar: "بكالوريوس علوم الحاسب" },
  place: { en: "Egyptian Chinese University (ECU)", ar: "الجامعة المصرية الصينية (ECU)" },
  date: { en: "Expected 2028", ar: "التخرج المتوقع 2028" },
};

/**
 * Certificates, strongest first. `image` is a file in /public/certificates, `url` the issuer's verify link.
 * `name` and `issuer` are plain text, or EN/AR when the course has an Arabic name.
 */
export type Certification = {
  name: string | Localized;
  issuer: string | Localized;
  date?: Localized;
  image?: string;
  url?: string;
};

const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};
/** "Jul 2025" / "يوليو 2025" */
const on = (year: number, month: number): Localized => ({
  en: `${MONTHS.en[month - 1]} ${year}`,
  ar: `${MONTHS.ar[month - 1]} ${year}`,
});
const img = (file: string) => `/certificates/${file}.webp`;
const yanfaa = { en: "Yanfaa", ar: "ينفع" };

export const certifications: Certification[] = [
  { name: "ICPC ECPC Qualifications 2025 · Honorable Mention", issuer: "ICPC", date: on(2025, 7), image: img("icpc-ecpc-2025") },
  { name: "ICPC ACPC Kickoff 2025 · Honorable Mention", issuer: "ICPC", date: on(2025, 4), image: img("icpc-acpc-kickoff-2025") },
  { name: "Summer Internship Program 2025", issuer: "CIB Egypt", date: on(2025, 9), image: img("cib-summer-internship") },
  { name: "Global Banking & Markets Job Simulation", issuer: "HSBC · Forage", date: on(2024, 9), image: img("hsbc-global-banking") },
  { name: { en: "Overview of AI", ar: "مقدمة في الذكاء الاصطناعي" }, issuer: "Huawei ICT Academy", date: on(2025, 11), image: img("huawei-ai") },
  { name: "Data Management and Analysis", issuer: "Huawei", date: on(2025, 3), image: img("huawei-data-management") },
  { name: "Information Representation and Data Organization", issuer: "Huawei", date: on(2025, 4), image: img("huawei-information-representation") },
  { name: "Responsible Innovation and Trustworthy AI", issuer: "SAS", image: img("sas-trustworthy-ai") },
  { name: "Zero Infrastructure → Azure Functions", issuer: "Microsoft Learn Student Ambassadors", image: img("azure-functions") },
  { name: { en: "English B2+ · Upper-intermediate", ar: "إنجليزي \u2066B2+\u2069 · فوق المتوسط" }, issuer: "SmallTalk", date: on(2025, 7), image: img("smalltalk-english-b2"), url: "https://app.smalltalk2.me/cert/d4baa44b" },
  { name: "Introduction to SQL", issuer: "DataCamp", date: on(2025, 7), image: img("datacamp-sql") },
  { name: "Introduction to Excel", issuer: "DataCamp", date: on(2025, 8), image: img("datacamp-excel") },
  { name: "Data Preparation in Excel", issuer: "DataCamp", date: on(2025, 9), image: img("datacamp-excel-prep") },
  { name: "Data Visualization in Excel", issuer: "DataCamp", date: on(2025, 10), image: img("datacamp-excel-viz") },
  { name: "Data Structures (C++) · Level 1", issuer: "ProgrammingAdvices", date: on(2025, 8), image: img("pa-data-structures") },
  { name: "OOP as It Should Be (Concepts)", issuer: "ProgrammingAdvices", date: on(2025, 2), image: img("pa-oop") },
  { name: "Resume Writing and Job Interviewing", issuer: "HP LIFE", date: on(2025, 4), image: img("hp-resume") },
  { name: "Effective Business Websites", issuer: "HP LIFE", date: on(2024, 9), image: img("hp-business-websites") },
  { name: "Selling Online", issuer: "HP LIFE", date: on(2024, 9), image: img("hp-selling-online") },
  { name: "Unique Value Proposition", issuer: "HP LIFE", date: on(2024, 9), image: img("hp-value-proposition") },
  { name: "Your Target Audience", issuer: "HP LIFE", date: on(2024, 9), image: img("hp-target-audience") },
  { name: { en: "Project Management Fundamentals", ar: "أساسيات إدارة المشروعات" }, issuer: yanfaa, date: on(2026, 11), image: img("yanfaa-pm-fundamentals") },
  { name: { en: "Project Management", ar: "إدارة المشروعات" }, issuer: yanfaa, date: on(2026, 11), image: img("yanfaa-pm") },
  { name: "CapCut Video Editing", issuer: yanfaa, date: on(2025, 12), image: img("yanfaa-capcut") },
  { name: "LinkedIn Profile Building", issuer: yanfaa, date: on(2025, 11), image: img("yanfaa-linkedin") },
  { name: { en: "English · Level 1", ar: "اللغة الإنجليزية · المستوى الأول" }, issuer: yanfaa, date: on(2025, 7), image: img("yanfaa-english") },
];
