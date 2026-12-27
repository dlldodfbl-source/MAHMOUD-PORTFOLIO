import { publicT as t, useLanguage } from "../lib/i18n";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/AIAssistant.css";

// A guided, offline assistant: every question and answer is editable here.
// No AI API, chat input, database or external dependency is needed.
const categories = [
  {
    id: "websites",
    name: "المواقع الإلكترونية",
    subtitle: "تصميم وتطوير المواقع والمتاجر",
    icon: "website",
    color: "#9bd1dc",
    questions: [
      { q: "إيه أنواع المواقع اللي ممكن تنفذها؟", a: "مواقع للشركات والبراندات، صفحات هبوط، بورتفوليو، متاجر إلكترونية ومواقع لعرض الخدمات. بنحدد النوع الأنسب بعد ما نفهم هدفك والجمهور اللي بتستهدفه." },
      { q: "تكلفة تصميم موقع كام؟", a: "التكلفة مش رقم ثابت؛ بتتحدد حسب عدد الصفحات، التصميم، الوظائف والتكاملات المطلوبة. ابعتلي فكرة المشروع والمتطلبات الأساسية، وبعد تحليلها نقدر نحدد نطاق العمل والتكلفة.", action: "contact" },
      { q: "الموقع بياخد وقت قد إيه؟", a: "المدة بتختلف حسب حجم المشروع والتصميم والمميزات ومدى جاهزية المحتوى. بعد ما نتفق على المتطلبات، بنحدد خطة تنفيذ وموعد تسليم مناسب." },
      { q: "هل الموقع هيشتغل على الموبايل؟", a: "التصميم المتجاوب جزء أساسي من التنفيذ. بنراعي الموبايل والتابلت والكمبيوتر، مع الاهتمام بسهولة التصفح والسرعة والتفاعل على كل شاشة." },
      { q: "ممكن أعمل متجر إلكتروني كامل؟", a: "أيوه، نقدر نحدد مشروع متجر يشمل المنتجات والأقسام والسلة والطلبات وطرق الدفع والشحن ولوحة إدارة، حسب احتياجات نشاطك والسوق اللي بتستهدفه." },
      { q: "هل هقدر أعدل محتوى الموقع بنفسي؟", a: "لو محتاج تتحكم في المحتوى أو المنتجات بنفسك، نضيف لوحة إدارة مناسبة ضمن نطاق المشروع، بدل ما تحتاج ترجع لمبرمج مع كل تعديل." },
      { q: "هل بتساعدني في الدومين والاستضافة؟", a: "نقدر نحدد الاستضافة والدومين المناسبين ضمن مناقشة المشروع، حسب حجم الاستخدام والميزانية. تكاليف الخدمات الخارجية بتتحدد بشكل منفصل وواضح." },
      { q: "هل الموقع هيكون مناسب لمحركات البحث؟", a: "بنقدر نراعي أساسيات SEO التقنية زي تنظيم الصفحات والعناوين والوصف والسرعة وقابلية الفهرسة. أما ترتيب الموقع في نتائج البحث فبيعتمد على عوامل تانية ومفيش ضمان لترتيب معين." },
      { q: "ممكن أشوف مشاريع اتنفذت قبل كده؟", a: "طبعًا، في قسم المشاريع هتلاقي مجموعة مختارة من شغلي، وتقدر تفتح المواقع مباشرة وتشوف التجربة بنفسك.", action: "projects" },
      { q: "إيه اللي أحتاج أجهزه قبل ما نبدأ؟", a: "جهز فكرة النشاط، هدف الموقع، الجمهور، وأي محتوى أو لوجو أو أمثلة تعجبك. مش لازم تكون عارف التفاصيل التقنية؛ هنحددها من خلال مناقشة المشروع." },
    ],
  },
  {
    id: "support",
    name: "الدعم والتطوير",
    subtitle: "تحسين مشروع موجود وحل مشاكله",
    icon: "support",
    color: "#d6c49e",
    questions: [
      { q: "عندي موقع قديم، ممكن تطوره؟", a: "أيوه، نبدأ بمراجعة المشروع الحالي وفهم المشكلة والهدف. بعدها نحدد هل الأفضل تحسين التصميم والكود الحالي ولا إعادة بناء أجزاء منه." },
      { q: "موقعي بطيء، ممكن تساعدني؟", a: "نبدأ بقياس الأداء وتحديد أسباب البطء، زي أحجام الصور أو تحميل JavaScript أو طلبات الخادم. وبناءً على النتائج نختار تحسينات مناسبة من غير ما نغير وظائف الموقع بلا داعي.", action: "contact" },
      { q: "ممكن تصلح مشكلة أو Bug في موقعي؟", a: "ابعتلي وصف المشكلة، خطوات ظهورها وصورة أو رسالة الخطأ لو متاحة. نراجع الكود والسبب قبل ما نحدد الحل والوقت والتكلفة.", action: "contact" },
      { q: "هل ممكن تضيف ميزة جديدة لمشروع موجود؟", a: "ممكن، بعد مراجعة بنية المشروع والتقنيات المستخدمة. بنحدد طريقة إضافة الميزة بأقل تأثير على الوظائف الحالية، مع اختبار الأجزاء المتأثرة." },
      { q: "هل فيه دعم بعد تسليم المشروع؟", a: "نقدر نتفق على نطاق دعم وصيانة مناسب قبل التسليم، يشمل المدة ونوع التعديلات أو الإصلاحات المطلوبة. مفيش التزام مفتوح إلا باتفاق واضح." },
      { q: "عايز أنقل موقعي لاستضافة تانية، ينفع؟", a: "نقدر نراجع بيئة الموقع الحالية ونحدد خطة النقل المناسبة، مع مراعاة البيانات والإعدادات والنسخ الاحتياطي وتقليل توقف الخدمة." },
      { q: "هل ممكن تراجع أمان الموقع؟", a: "ممكن نحدد مراجعة للأجزاء اللي عندك تصريح بفحصها، زي تسجيل الدخول والصلاحيات والإعدادات والتعامل مع البيانات. نطاق المراجعة والاختبارات بيتحدد قبل التنفيذ." },
      { q: "إزاي أطلب دعم فني؟", a: "تواصل معايا ووضح اسم المشروع والمشكلة وطريقة تكرارها. ما تبعتش كلمات سر أو مفاتيح API في رسالة عامة؛ بنتفق على طريقة آمنة لو احتجنا صلاحيات.", action: "contact" },
    ],
  },
  {
    id: "applications",
    name: "التطبيقات والأنظمة",
    subtitle: "لوحات الإدارة وتطبيقات الويب",
    icon: "application",
    color: "#a6bde7",
    questions: [
      { q: "هل بتعمل تطبيقات؟", a: "تركيزي على تطبيقات الويب والأنظمة اللي بتشتغل من المتصفح على الكمبيوتر والموبايل. لو محتاج تطبيق موبايل أصلي للمتاجر، نتناقش في المتطلبات ونحدد الحل المناسب قبل الاتفاق." },
      { q: "ممكن أعمل لوحة تحكم لإدارة شغلي؟", a: "أيوه، نقدر نحدد لوحة إدارة مخصصة لإدارة الطلبات والعملاء والمنتجات والتقارير والصلاحيات، حسب طريقة شغلك والبيانات اللي بتحتاجها." },
      { q: "يعني إيه SaaS؟ وممكن تنفذ فكرة من النوع ده؟", a: "هو برنامج بيشتغل أونلاين ويقدم خدمة للمستخدمين، غالبًا بحسابات وخطط اشتراك. نقدر نحلل فكرتك ونحدد الوظائف الأساسية والبنية المطلوبة للتنفيذ." },
      { q: "هل ممكن النظام يبقى فيه حسابات وصلاحيات؟", a: "نقدر نخطط لتسجيل الدخول وإدارة المستخدمين وتحديد صلاحيات كل دور، مع مراعاة حماية البيانات والتحقق من الصلاحيات داخل النظام نفسه." },
      { q: "ممكن أربط النظام بخدمات خارجية أو API؟", a: "ممكن حسب الخدمة وتوفر واجهة API وصلاحيات استخدامها. بنراجع الوثائق والمتطلبات والتكاليف الخارجية قبل اختيار طريقة الربط." },
      { q: "ممكن أبدأ بنسخة بسيطة من فكرتي؟", a: "أيوه، أحيانًا الأفضل نبدأ بأهم الوظائف اللي تحقق الهدف الأساسي، وبعد اختبار الفكرة نضيف الميزات على مراحل بدل ما نبني كل حاجة من البداية." },
      { q: "هل لازم أختار التقنيات بنفسي؟", a: "لا، الأهم إنك توضح المطلوب. اختيار التقنيات بيكون حسب حجم المشروع والسرعة والأمان والتكلفة وإمكانية التوسع، مش مجرد استخدام تقنية بعينها." },
      { q: "ممكن أشوف أمثلة لأنظمة وتطبيقات؟", a: "في قسم المشاريع هتلاقي نماذج حقيقية لأنظمة ولوحات إدارة ومنصات ويب. تقدر تستكشفها قبل ما نتناقش في فكرتك.", action: "projects" },
    ],
  },
  {
    id: "other",
    name: "استفسار آخر",
    subtitle: "طريقة العمل والتواصل والاتفاق",
    icon: "other",
    color: "#b8cbb9",
    questions: [
      { q: "إزاي نبدأ الشغل مع بعض؟", a: "ابعتلي فكرة المشروع وهدفك. نتناقش في المتطلبات، نحدد الأولويات ونطاق العمل، وبعدها نتفق على التكلفة والمدة وطريقة التسليم.", action: "contact" },
      { q: "هل محتاج يكون عندي فكرة واضحة بالتفصيل؟", a: "مش لازم. ممكن تبدأ بفكرة بسيطة أو مشكلة عايز تحلها، ومن خلال المناقشة نحولها لمتطلبات واضحة ونحدد الخطوات المناسبة." },
      { q: "هل ممكن أطلب استشارة قبل تنفيذ المشروع؟", a: "ممكن نتناقش في الفكرة والتحديات والحلول المتاحة. لو محتاج تحليل أو استشارة فنية مفصلة، بنتفق على نطاقها بشكل منفصل.", action: "contact" },
      { q: "إيه طريقة الاتفاق والدفع؟", a: "طريقة الدفع ومراحل التنفيذ والتسليم بنتفق عليها حسب حجم المشروع ونطاقه، بشكل واضح قبل بداية الشغل." },
      { q: "هل هاستلم ملفات المشروع والكود؟", a: "تسليم الكود والملفات وطريقة الاستضافة وحقوق الاستخدام بنحددها في اتفاق المشروع قبل التنفيذ، مع توضيح أي خدمات أو تراخيص خارجية." },
      { q: "هل بتقدم تدريب أو Coaching؟", a: "نقدر نتناقش في هدفك من التعلم، مستواك الحالي والموضوعات اللي محتاج تركز عليها، ونحدد إمكانية وطريقة التدريب المناسبة.", action: "contact" },
      { q: "هل الردود دي مولدة بالذكاء الاصطناعي؟", a: "الردود هنا مكتوبة ومجهزة مسبقًا علشان توصل للمعلومة بسرعة. لو استفسارك محتاج تفاصيل خاصة بمشروعك، تواصل معايا مباشرة." },
      { q: "سؤالي مش موجود، أعمل إيه؟", a: "تواصل معايا مباشرة من صفحة التواصل، وابعت سؤالك أو فكرة مشروعك علشان نناقشها بشكل مناسب.", action: "contact" },
      { q: "ما هي خدماتك؟", a: "بقدم تصميم وتطوير المواقع والمتاجر، لوحات الإدارة وتطبيقات الويب، تطوير الأنظمة الموجودة والدعم الفني، بالإضافة للتدريب حسب احتياجك. تقدر تستكشف الخدمات بالتفصيل في الموقع.", action: "services" },
      { q: "خبرتك في البرمجة؟", a: "تركيزي على هندسة البرمجيات وتطوير الويب، من واجهات الاستخدام لحد منطق النظام والبيانات. بختار التقنيات المناسبة لكل مشروع بعد تحليل متطلباته، ومن أمثلة التقنيات React وASP.NET Core وSQL Server. تقدر تعرف أكتر في قسم عني.", action: "about" },
      { q: "لماذا أتعامل معك؟", a: "لأن هدفي مش مجرد تصميم شكل حلو، لكن بناء حل مناسب لنشاطك. بنبدأ بفهم المتطلبات والجمهور، ونحدد نطاق العمل بوضوح، ونراعي تجربة الاستخدام والأداء وقابلية التطوير. تقدر تشوف أمثلة من مشاريعي قبل ما نتفق.", action: "projects" },
    ],
  },
];

function AssistantIcon({ name, size = 24, ...props }) {
  useLanguage();
  const paths = {
    assistant: <><rect x="4" y="7" width="16" height="13" rx="4" /><path d="M12 7V3m-2 0h4M4 12H2m18 0h2M9 16h6" /><circle cx="9" cy="11.5" r=".8" /><circle cx="15" cy="11.5" r=".8" /></>,
    website: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M7 6.5h.01M10 6.5h.01M9 13l-2 2 2 2m6-4 2 2-2 2" /></>,
    support: <><path d="M4 13v-2a8 8 0 0 1 16 0v2M7 20h8a4 4 0 0 0 4-4" /><rect x="3" y="11" width="5" height="7" rx="2" /><rect x="16" y="11" width="5" height="7" rx="2" /></>,
    application: <><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></>,
    other: <><path d="M20 14a3 3 0 0 1-3 3H9l-5 4v-5a3 3 0 0 1-1-2V6a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3Z" /><path d="M7 8h9M7 12h6" /></>,
    sparkles: <><path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/><path d="M20 2v4m-2-2h4"/></>,
    introCode: <path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>,
    introProjects: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    introNavigate: <path d="m21 3-7 18-3-8-8-3 18-7Z"/>,
    menu: <><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M15 4v16M18 8h.01M18 12h.01"/></>,
    newChat: <><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 7v10M7 12h10"/></>,
    history: <><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8m0-5v5h5"/><path d="M12 7v5l3 2"/></>,
    trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6"/></>,
    switch: <><path d="M4 8h15l-4-4M20 16H5l4 4M19 8l-4 4M5 16l4-4"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    chevron: <path d="m14 6-6 6 6 6"/>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    check: <path d="m5 12 4 4L19 6" />,
    contact: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>,
  };
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{t(paths[name])}</svg>;
}

const STORAGE_KEY = "mahmoud-assistant-chats-v1";
const getCategory = id => categories.find(category => category.id === id);
const makeId = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);

function readChats() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter(chat => chat && typeof chat.id === "string" && getCategory(chat.category) && Array.isArray(chat.turns))
      .slice(0, 40).map(chat => ({
        ...chat,
        turns: chat.turns.filter(turn => Number.isInteger(turn?.index) && getCategory(turn.category)?.questions[turn.index]).slice(-100),
      }));
  } catch { return []; }
}

const introCards = [
  { label: "Ask Anything", icon: "other", position: "ask" },
  { label: "Explore Projects", icon: "introProjects", position: "projects" },
  { label: "My Skills", icon: "introCode", position: "skills" },
  { label: "Services", icon: "application", position: "services" },
  { label: "Navigate", icon: "introNavigate", position: "navigate" },
];

function Intro() {
  useLanguage();
  return <div className="aia-intro" >
    <div className="aia-intro-space" aria-hidden="true">
      <i className="aia-space-ring aia-space-ring-outer" />
      <i className="aia-space-ring aia-space-ring-inner" />
      <i className="aia-space-stars" />
      <div className="aia-space-waves"><i/><i/><i/></div>
    </div>
    <div className="aia-intro-stage" aria-hidden="true">
      <div className="aia-glass-platform"><i/><i/><i/><b/></div>
      <div className="aia-glass-beam" />
      <div className="aia-glass-assembly">
        <div className="aia-glass-float">
          <div className="aia-glass-orbit aia-glass-orbit-back" />
          <div className="aia-glass-head">
            <div className="aia-glass-face"><span className="aia-glass-eyes"><i/><i/></span></div>
            <span className="aia-glass-reflection"/>
          </div>
          <div className="aia-glass-orbit aia-glass-orbit-front" />
        </div>
      </div>
      {introCards.map((card, index) => <div key={card.position}
        className={"aia-intro-card aia-intro-card-" + card.position}
        style={{ "--card-delay": (0.44 + index * 0.12) + "s" }}>
        <div className="aia-intro-card-glass"><AssistantIcon name={card.icon} size={29}/><span>{t(card.label)}</span></div>
      </div>)}
    </div>
    <div className="aia-intro-copy">
      <h1>{t("AI Assistant")}</h1>
      <p>{t("Explore my projects and services")}</p>
      <div className="aia-intro-loader" aria-hidden="true"><i/><i/><i/></div>
      <span className="aia-intro-status" role="status">{t("Getting everything ready...")}</span>
    </div>
  </div>;
}

const pickerOrder = ["websites", "applications", "support", "other"];
const pickerColors = {
  websites: "#82c9ff",
  applications: "#77e7c2",
  support: "#f4c88b",
  other: "#b9b3f5",
};
const pickerSuggestions = [
  { label: "شوف مشاريعي", icon: "introProjects", category: "websites", question: 8 },
  { label: "ما هي خدماتك؟", icon: "application", category: "other", question: 8 },
  { label: "خبرتك في البرمجة؟", icon: "introCode", category: "other", question: 9 },
  { label: "لماذا أتعامل معك؟", icon: "sparkles", category: "other", question: 10 },
];

function WelcomeRobot() {
  useLanguage();
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let visible = true;
    const sync = () => node.classList.toggle("aia-welcome-paused", !visible || document.hidden);
    const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0 }) : null;
    observer?.observe(node);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return <div className="aia-welcome-robot" ref={ref} aria-hidden="true">
    <div className="aia-welcome-halo"><i/><i/></div>
    <div className="aia-welcome-robot-enter">
      <div className="aia-welcome-robot-float">
        <i className="aia-welcome-ear aia-welcome-ear-left"/>
        <i className="aia-welcome-ear aia-welcome-ear-right"/>
        <div className="aia-welcome-head">
          <div className="aia-welcome-face"><div className="aia-welcome-eyes"><i/><i/></div></div>
        </div>
      </div>
    </div>
  </div>;
}

function CategoryPicker({ onSelect, canReturn, onReturn }) {
  useLanguage();
  return <section className="aia-picker" aria-labelledby="aia-title">
    <div className="aia-picker-sky" aria-hidden="true"><i/><i/><i/></div>
    <WelcomeRobot />
    <div className="aia-welcome-copy">
      <h1 id="aia-title">{t("مرحبًا بك في")}{' '}<span>{t("المساعد الذكي")}</span></h1>
      <p>{t("اسأل عني، مشاريعي، خدماتي، التقنيات التي أستخدمها، أو تنقّل بين صفحات الموقع.")}</p>
    </div>
    <div className="aia-categories">
      {pickerOrder.map((id, i) => {
        const item = getCategory(id);
        return <div className="aia-category-enter" key={id} style={{ "--item-accent": pickerColors[id], "--i": i }}>
          <button type="button" className="aia-category" onClick={() => onSelect(id)}>
            <span className="aia-category-icon"><AssistantIcon name={id === "applications" ? "introProjects" : item.icon} size={30}/></span>
            <strong>{t(item.name)}</strong><small>{t(item.subtitle)}</small>
            <span className="aia-category-edge"><AssistantIcon name="chevron" size={21}/></span>
          </button>
        </div>;
      })}
    </div>
    <div className="aia-quick">
      <h2>{t("أو جرّب أحد الاقتراحات السريعة")}</h2>
      <div className="aia-quick-list">
        {pickerSuggestions.map(item => <button key={item.label} type="button" onClick={() => onSelect(item.category, item.question)}>
          <AssistantIcon name={item.icon} size={20}/><span>{t(item.label)}</span>
        </button>)}
      </div>
    </div>
    {canReturn && <button className="aia-return" onClick={onReturn}>{t("رجوع للمحادثة الحالية")}</button>}
    <p className="aia-disclaimer">{t("مساعد بأسئلة وإجابات معدّة مسبقًا.")}</p>
  </section>;
}

function ActionLink({ action }) {
  useLanguage();
  if (action === "projects") return <Link className="aia-answer-link" to="/#projects"><AssistantIcon name="website" size={17}/>{t("شوف المشاريع")}</Link>;
  if (action === "services") return <Link className="aia-answer-link" to="/#services"><AssistantIcon name="application" size={17}/>{t("شوف الخدمات")}</Link>;
  if (action === "about") return <Link className="aia-answer-link" to="/#about"><AssistantIcon name="introCode" size={17}/>{t("اعرف أكتر عني")}</Link>;
  if (action === "contact") return <Link className="aia-answer-link" to="/contact"><AssistantIcon name="contact" size={17}/>{t("تواصل معايا")}</Link>;
  return null;
}

function QuestionList({ category, onAsk, disabled }) {
  useLanguage();
  return <div id="aia-questions" className="aia-questions">
    {category.questions.map((question, i) => <button key={question.q} type="button" className="aia-question" disabled={disabled} onClick={() => onAsk(i)}>
      <span className="aia-question-symbol"><AssistantIcon name="other" size={18}/></span>
      <span>{t(question.q)}</span>
      <span className="aia-question-chevron"><AssistantIcon name="chevron" size={17}/></span>
    </button>)}
  </div>;
}

export default function AIAssistant() {
  useLanguage();
  const [chats, setChats] = useState(readChats);
  const [intro, setIntro] = useState(() => typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [activeId, setActiveId] = useState(null);
  const [picker, setPicker] = useState(true);
  const [changing, setChanging] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const [questionsOpen, setQuestionsOpen] = useState(true);
  const [pending, setPending] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [storageFailed, setStorageFailed] = useState(false);
  const threadRef = useRef(null);
  const dialogRef = useRef(null);
  const menuRef = useRef(null);
  const chat = chats.find(item => item.id === activeId);
  const category = getCategory(chat?.category);
  const typing = pending?.chatId === activeId && !picker;

  useEffect(() => {
    if (!intro) return;
    const timer = setTimeout(() => setIntro(false), 3300);
    return () => clearTimeout(timer);
  }, [intro]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(chats)); setStorageFailed(false); }
    catch { setStorageFailed(true); }
  }, [chats]);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setPending(null), 640);
    return () => clearTimeout(timer);
  }, [pending]);

  useEffect(() => {
    const node = threadRef.current;
    if (node) node.scrollTop = chat?.turns.length ? node.scrollHeight : 0;
  }, [activeId, chat?.turns.length, typing, picker]);

  useEffect(() => {
    if (!sidebar) return;
    const onKey = event => { if (event.key === "Escape" && !deleteId) { setSidebar(false); menuRef.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebar, deleteId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (deleteId && dialog && !dialog.open) dialog.showModal();
  }, [deleteId]);

  function selectCategory(id, questionIndex) {
    const question = getCategory(id)?.questions[questionIndex];
    const turn = question ? { id: makeId(), category: id, index: questionIndex } : null;
    const targetId = changing && chat ? chat.id : makeId();
    if (changing && chat) {
      setChats(previous => previous.map(item => item.id === targetId ? {
        ...item, category: id, turns: turn ? [...item.turns, turn].slice(-100) : item.turns,
      } : item));
    } else {
      const newChat = { id: targetId, category: id, turns: turn ? [turn] : [], createdAt: Date.now() };
      setChats(previous => [newChat, ...previous].slice(0, 40));
      setActiveId(targetId);
    }
    setPending(turn && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? { chatId: targetId, turnId: turn.id } : null);
    setPicker(false); setChanging(false); setQuestionsOpen(!turn); setSidebar(false);
  }

  function newChat() {
    setPending(null); setActiveId(null); setChanging(false); setPicker(true); setSidebar(false);
  }

  function openChat(id) {
    setPending(null); setActiveId(id); setPicker(false); setChanging(false); setQuestionsOpen(true); setSidebar(false);
  }

  function ask(index) {
    if (!chat || !category || typing || !category.questions[index]) return;
    const turn = { id: makeId(), category: category.id, index };
    setChats(previous => previous.map(item => item.id === chat.id ? { ...item, turns: [...item.turns, turn].slice(-100) } : item));
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPending({ chatId: chat.id, turnId: turn.id });
    else setPending(null);
    setQuestionsOpen(false);
  }

  function removeChat() {
    setChats(previous => previous.filter(item => item.id !== deleteId));
    if (activeId === deleteId) newChat();
    dialogRef.current?.close();
    setDeleteId(null);
  }

  function changeCategory() {
    setPending(null); setChanging(true); setPicker(true); setSidebar(false);
  }

  return <main id="ai" className={"aia-page" + (intro ? " aia-intro-page" : picker ? " aia-landing" : " aia-chat-page")}  style={{ "--aia-accent": category?.color || "#b4d5dc" }}>
    {intro ? <Intro/> : <div className="aia-shell">
      <header className="aia-top">
        <div className="aia-top-brand"><span className="aia-brand"><AssistantIcon name="assistant" size={25}/></span><div><strong>{t("المساعد الشخصي")}</strong><small>{t("MAHMOUD · ASSISTANT")}</small></div></div>
        <button ref={menuRef} className="aia-menu" onClick={() => setSidebar(value => !value)} aria-expanded={sidebar} aria-controls="aia-sidebar" aria-label={t("فتح سجل المحادثات")} title={t("سجل المحادثات")}><AssistantIcon name="menu" size={21}/></button>
      </header>
      <div className="aia-layout">
        {sidebar && <button className="aia-scrim" aria-label={t("إغلاق المحادثات")} onClick={() => setSidebar(false)}/>}
        <aside id="aia-sidebar" className={"aia-sidebar" + (sidebar ? " aia-sidebar-open" : "")}>
          <div className="aia-side-top"><h2>{t("المحادثات")}</h2><button className="aia-icon-button aia-mobile-close" aria-label={t("إغلاق القائمة")} onClick={() => setSidebar(false)}><AssistantIcon name="close" size={20}/></button></div>
          <button className="aia-new-chat" onClick={newChat}><AssistantIcon name="newChat" size={20}/>{t("محادثة جديدة")}</button>
          {chat && !picker && <button className="aia-side-option" onClick={changeCategory}><AssistantIcon name="switch" size={18}/>{t("تغيير قسم الأسئلة")}</button>}
          <div className="aia-history-heading"><AssistantIcon name="history" size={17}/>{t("سجل المحادثات")}</div>
          <div className="aia-history">
            {chats.length === 0 && <p className="aia-history-empty">{t("مفيش محادثات لسه.")}</p>}
            {chats.map(item => {
              const first = item.turns[0];
              const title = first ? getCategory(first.category).questions[first.index].q : getCategory(item.category).name;
              return <div className={"aia-history-row" + (item.id === activeId ? " aia-history-active" : "")} key={item.id}>
                <button className="aia-history-chat" title={t(title)} onClick={() => openChat(item.id)} aria-current={item.id === activeId ? "true" : undefined}>
                  <AssistantIcon name="other" size={17}/><span>{t(title)}</span>
                </button>
                <button className="aia-delete" aria-label={t("حذف المحادثة") + ': ' + t(title)} onClick={() => setDeleteId(item.id)}><AssistantIcon name="trash" size={16}/></button>
              </div>;
            })}
          </div>
          <div className="aia-side-bottom"><Link to="/contact"><AssistantIcon name="contact" size={18}/>{t("تواصل مع محمود")}</Link><small>{t(storageFailed ? "تعذر حفظ السجل على الجهاز." : "السجل محفوظ على جهازك فقط.")}</small></div>
        </aside>
        <div className="aia-main">
          {picker || !category ? <CategoryPicker onSelect={selectCategory} canReturn={Boolean(chat)} onReturn={() => { setPicker(false); setChanging(false); }}/> :
            <section className="aia-chat" key={chat.id} aria-label={t("المحادثة")}>
              <header className="aia-chat-header">
                <div className="aia-chat-heading"><span className="aia-category-icon" style={{ "--item-accent": category.color }}><AssistantIcon name={category.icon} size={24}/></span><div><h1>{t(category.name)}</h1></div></div>
                <button className="aia-change" onClick={changeCategory}><AssistantIcon name="switch" size={18}/><span>{t("تغيير القسم")}</span></button>
              </header>
              <div className="aia-thread" ref={threadRef} role="log" aria-live="polite" aria-relevant="additions">
                {chat.turns.length === 0 && <div className="aia-question-welcome">
                  <div className="aia-question-welcome-icon" aria-hidden="true"><AssistantIcon name="assistant" size={40}/></div>
                  <h2>{t("إيه اللي تحب تعرفه؟")}</h2>
                  <p>{t("اختار سؤالك من القائمة، وهتلاقي الإجابة في المحادثة.")}</p>
                  <QuestionList category={category} onAsk={ask} disabled={typing}/>
                </div>}

                {chat.turns.map(turn => {
                  const question = getCategory(turn.category).questions[turn.index];
                  const waiting = typing && pending.turnId === turn.id;
                  return <div className="aia-turn" key={turn.id}>
                    <div className="aia-message aia-user-message"><span className="aia-avatar"><AssistantIcon name="user" size={19}/></span><div className="aia-user-bubble">{t(question.q)}</div></div>
                    <div className="aia-message aia-assistant-message"><span className="aia-avatar"><AssistantIcon name="assistant" size={22}/></span><div className="aia-message-body"><strong>{t("المساعد")}</strong>
                      {waiting ? <span className="aia-typing" aria-label={t("جاري تجهيز الإجابة")}><i/><i/><i/></span> : <div className="aia-response"><p>{t(question.a)}</p><ActionLink action={question.action}/></div>}
                    </div></div>
                  </div>;
                })}
              </div>
              <div className="aia-composer">
                {chat.turns.length > 0 && <>
                  <button type="button" className="aia-question-toggle" onClick={() => setQuestionsOpen(value => !value)} aria-expanded={questionsOpen} aria-controls={questionsOpen ? "aia-questions" : undefined}><span><AssistantIcon name="other" size={20}/>{t("اختار سؤال تاني")}</span><span className="aia-toggle-icon"><AssistantIcon name={questionsOpen ? "minus" : "plus"} size={20}/></span></button>
                  {questionsOpen && <QuestionList category={category} onAsk={ask} disabled={typing}/>}
                </>}
                <p className="aia-disclaimer">{t("مساعد بأسئلة وإجابات مُعدّة مسبقًا.")}</p>
              </div>
            </section>}
        </div>
      </div>
      <dialog ref={dialogRef} className="aia-dialog" onClose={() => setDeleteId(null)} onCancel={() => setDeleteId(null)}>
        <h2>{t("حذف المحادثة؟")}</h2><p>{t("هيتم حذف المحادثة من السجل على الجهاز، ومش هتقدر تسترجعها.")}</p>
        <div><button onClick={() => dialogRef.current?.close()}>{t("إلغاء")}</button><button className="aia-danger" onClick={removeChat}>{t("حذف المحادثة")}</button></div>
      </dialog>
    </div>}
  </main>;
}
