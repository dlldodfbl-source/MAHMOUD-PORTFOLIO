import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, validatePhoneNumberLength } from "libphonenumber-js/max";
import phoneExamples from "libphonenumber-js/examples.mobile.json";
import "flag-icons/css/flag-icons.min.css";
import {
  AlertCircle,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Code2,
  Wrench,
  AppWindow,
  Gauge,
  Globe2,
  Layers3,
  Mail,
  Maximize2,
  Minimize2,
  MessageCircle,
  Monitor,
  Pencil,
  Phone,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";

import mahmoudPortrait from "../assets/mahmoud-contact.webp";
import "../styles/Contact.css";

/* =========================================================
   CONFIG
========================================================= */

const STEPS = {
  NAME: "name",
  EMAIL: "email",
  PROJECT: "project",
  COUNTRY: "country",
  PHONE: "phone",
  BUDGET: "budget",
  DESCRIPTION: "description",
  CONTACT: "contact",
  DONE: "done",
};

const STEP_ORDER = [
  STEPS.NAME,
  STEPS.EMAIL,
  STEPS.PROJECT,
  STEPS.COUNTRY,
  STEPS.PHONE,
  STEPS.BUDGET,
  STEPS.DESCRIPTION,
  STEPS.CONTACT,
];

const PROJECTS = [
  { id: "websites", label: "Websites", icon: Globe2 },
  { id: "dashboard", label: "Dashboard", icon: Gauge },
  { id: "system", label: "System", icon: Layers3 },
  { id: "application", label: "Application", icon: AppWindow },
  { id: "landing", label: "Landing Page", icon: Monitor },
  { id: "desktop", label: "Desktop Application", icon: Monitor },
  { id: "update", label: "Website Update / Redesign", icon: Wrench },
  { id: "portfolio", label: "Portfolio", icon: UserRound },
];

const BUDGETS = [
  "$300 – $500",
  "$500 – $1,000",
  "$1,000 – $2,500",
  "$2,500+",
];

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const COUNTRIES = getCountries().map(code => ({
  code,
  name: regionNames.of(code) || code,
  dial: "+" + getCountryCallingCode(code),
  flag: Array.from(code, char => String.fromCodePoint(127397 + char.charCodeAt(0))).join(""),
  placeholder: phoneExamples[code] || "Enter your national number",
})).sort((a, b) => a.name.localeCompare(b.name, "en"));

function CountryFlag({ country }) {
  return <span className={"contact-country-flag fi fi-" + country.code.toLowerCase()} aria-hidden="true"/>;
}

function normalizePhoneText(value) {
  return String(value ?? "").trim()
    .replace(/[٠-٩]/g, ch => String(ch.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, ch => String(ch.charCodeAt(0) - 0x6f0));
}

function getValidPhone(value, country) {
  if (!country) return null;
  const text = normalizePhoneText(value);
  if (!/^\+?[0-9() .-]+$/.test(text)) return null;
  try {
    const number = parsePhoneNumberFromString(text, { defaultCountry: country.code, extract: false });
    return number?.country === country.code && number.isValid() ? number : null;
  } catch { return null; }
}

function phoneValidationError(value, country) {
  if (!country) return "Choose your country before entering your number.";
  if (getValidPhone(value, country)) return "";
  const text = normalizePhoneText(value);
  let reason;
  try { reason = validatePhoneNumberLength(text, country.code); } catch { reason = "NOT_A_NUMBER"; }
  const hint = phoneExamples[country.code] ? ` Example: ${country.dial} ${country.placeholder}.` : "";
  if (["TOO_SHORT", "TOO_LONG", "INVALID_LENGTH"].includes(reason)) {
    return `That number has an invalid length for ${country.name} (${country.dial}).${hint}`;
  }
  return `Enter a valid phone number for ${country.name} (${country.dial}).${hint}`;
}

function requestItems(data, messages = []) {
  const answered = field => messages.some(message => message.from === "user" && message.field === field);
  return [
    { label: "Name", value: data.name, icon: UserRound },
    { label: "Email", value: data.email, icon: Mail },
    { label: "Project", value: data.project, icon: BriefcaseBusiness },
    { label: "Country", value: data.country?.name, icon: Globe2 },
    { label: "Phone", value: data.phone, icon: Phone },
    { label: "Budget", value: data.budget || (answered(STEPS.BUDGET) ? "Not specified" : ""), icon: CircleDollarSign },
    { label: "Project details", value: data.description || (answered(STEPS.DESCRIPTION) ? "Not provided" : ""), icon: Pencil },
    { label: "Contact method", value: data.contactMethod === "whatsapp" ? "WhatsApp" : data.contactMethod === "email" ? "Email" : "", icon: MessageCircle },
  ];
}

/* =========================================================
   HELPERS
========================================================= */

const createBotMessage = (text, type = "normal", meta = {}) => ({
  id: crypto.randomUUID(),
  from: "bot",
  text,
  type,
  ...meta,
});

const createUserMessage = (text, field) => ({
  id: crypto.randomUUID(),
  from: "user",
  text,
  field,
});




/* =========================================================
   COMPONENT
========================================================= */

export default function Contact() {
  const [messages, setMessages] = useState([]);
  const [step, setStep] = useState(STEPS.NAME);
  const [typing, setTyping] = useState(false);
  const [started, setStarted] = useState(false);

  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState("");

  const [countrySearch, setCountrySearch] = useState("");

  const [showClearConfirm, setShowClearConfirm] =
    useState(false);

  const [editingMessageId, setEditingMessageId] =
    useState(null);

  const [editValue, setEditValue] = useState("");
  const [editError, setEditError] = useState("");

  const [optionEdit, setOptionEdit] = useState(null);
  const [optionCountrySearch, setOptionCountrySearch] =
    useState("");

  const [data, setData] = useState({
    name: "",
    email: "",
    project: "",
    country: null,
    phone: "",
    budget: "",
    description: "",
    contactMethod: "",
  });

  const resumeAfterPhone = useRef(null);
  const chatBodyRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef(null);
  const introRan = useRef(false);
  const pendingWaits = useRef(new Map());
  const wait = (ms) => new Promise(resolve => {
    const timer = setTimeout(() => {
      pendingWaits.current.delete(timer);
      resolve(true);
    }, ms);
    pendingWaits.current.set(timer, resolve);
  });

  /* =========================================================
     INTRO
  ========================================================= */

  const runIntro = async () => {
    setMessages([]);
    setStarted(false);

    if (!await wait(550)) return;
    setStarted(true);

    await botSequence([
      "Hey, welcome.",
      "Tell me a little about what you're building. I'll keep this quick.",
      "First, what should I call you?",
    ]);
  };

  /* =========================================================
     AUTO SCROLL
  ========================================================= */

  useEffect(() => {
    const body = chatBodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [messages, typing, step, optionEdit]);

  /* =========================================================
     FOCUS
  ========================================================= */

  useEffect(() => {
    const textSteps = [
      STEPS.NAME,
      STEPS.EMAIL,
      STEPS.PHONE,
      STEPS.DESCRIPTION,
    ];

    if (step !== STEPS.NAME && textSteps.includes(step) && !typing) {
      const timeout = setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 250);

      return () => clearTimeout(timeout);
    }
  }, [step, typing]);

  /* =========================================================
     BOT
  ========================================================= */

  const botReply = async (
    text,
    type = "normal",
    delay = 650,
    meta = {}
  ) => {
    setTyping(true);

    if (!await wait(delay)) return false;

    setTyping(false);

    setMessages((prev) => [
      ...prev,
      createBotMessage(text, type, meta),
    ]);

    return await wait(170);
  };

  const botSequence = async (items) => {
    for (const item of items) {
      if (typeof item === "string") {
        if (!await botReply(item)) return;
      } else {
        if (!await botReply(
          item.text,
          item.type || "normal",
          item.delay || 650,
          item.meta || {}
        )) return;
      }
    }
  };

  useEffect(() => {
    if (introRan.current) return;
    introRan.current = true;
    runIntro();
    const timers = pendingWaits.current;
    return () => {
      introRan.current = false;
      timers.forEach((resolve, timer) => {
        clearTimeout(timer);
        resolve(false);
      });
      timers.clear();
    };
  }, []);

  /* =========================================================
     VALIDATION
  ========================================================= */

  const validateField = (
    field,
    value,
    currentData = data
  ) => {
    const clean =
      typeof value === "string"
        ? value.trim().replace(/\s+/g, " ")
        : value;

    if (field === STEPS.NAME) {
      if (!clean || clean.length < 2) {
        return "Enter your real name using at least 2 letters.";
      }

      if (clean.length > 25) {
        return "Keep it short — your name can be up to 25 characters.";
      }

      if (
        !/^[A-Za-z\u0600-\u06FF]+(?: [A-Za-z\u0600-\u06FF]+){0,3}$/.test(
          clean
        )
      ) {
        return "Use letters only and normal spaces between name parts.";
      }

      const parts = clean.split(" ");

      if (
        parts.some(
          (part) =>
            part.length < 2 ||
            part.length > 20
        )
      ) {
        return "Please enter your name normally without splitting a word into separate parts.";
      }

      /*
        يمنع حالات واضحة زي:
        M ahmoud
        مح مود
        Ma hmoud
        لكن من غير ما نكون عدوانيين جدًا مع الأسماء الحقيقية.
      */
      if (
        parts.length > 1 &&
        parts.some((part) => part.length === 2) &&
        parts.join("").length <= 8
      ) {
        return "That looks like one name split into pieces. Please write your name normally.";
      }
    }

    if (field === STEPS.EMAIL) {
      const regex =
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

      if (!regex.test(clean)) {
        return "Enter a valid email, for example name@example.com.";
      }
    }

    if (field === STEPS.PHONE) {
      return phoneValidationError(clean, currentData.country);
    }

    if (field === STEPS.DESCRIPTION) {
      if (!clean) return "";

      if (clean.length < 15) {
        return "If you'd like to add a description, give me at least 15 characters.";
      }

      if (clean.length > 700) {
        return "Keep the first description under 700 characters.";
      }
    }

    return "";
  };

  /* =========================================================
     ERROR
  ========================================================= */

  const showValidationError = async (message) => {
    setInputError(message);

    await botReply(message, "error", 420);
  };

  /* =========================================================
     SEND TEXT
  ========================================================= */

  const handleSend = async () => {
    if (!input.trim() || typing) return;

    let value =
      step === STEPS.NAME
        ? input.trim().replace(/\s+/g, " ")
        : input.trim();

    const error = validateField(step, value);

    if (error) {
      await showValidationError(error);
      return;
    }

    if (step === STEPS.PHONE) value = getValidPhone(value, data.country).number;
    setInputError("");

    setMessages((prev) => [
      ...prev,
      createUserMessage(value, step),
    ]);

    setInput("");

    if (step === STEPS.NAME) {
      setData((prev) => ({
        ...prev,
        name: value,
      }));

      setStep(STEPS.EMAIL);

      await botSequence([
        {
          text: `Nice to meet you, ${value}.`,
          meta: { dynamicType: "nameWelcome" },
        },
        "What's the best email to reach you?",
      ]);
      return;
    }

    if (step === STEPS.EMAIL) {
      setData((prev) => ({
        ...prev,
        email: value,
      }));

      setStep(STEPS.PROJECT);

      await botReply(
        "Perfect. What are we building?"
      );
      return;
    }

    if (step === STEPS.PHONE) {
      setData((prev) => ({
        ...prev,
        phone: value,
      }));

      if (resumeAfterPhone.current) {
        const resume = resumeAfterPhone.current;
        resumeAfterPhone.current = null;
        setStep(resume === STEPS.DONE ? STEPS.CONTACT : resume);
        await botReply("Your phone number has been updated. Please review your details before continuing.");
        return;
      }
      setStep(STEPS.BUDGET);

      await botReply(
        "Got it. Do you have a budget range in mind? It's completely optional."
      );
      return;
    }

    if (step === STEPS.DESCRIPTION) {
      setData((prev) => ({
        ...prev,
        description: value,
      }));

      setStep(STEPS.CONTACT);

      await botSequence([
        "Please double-check your contact information so Mahmoud can reach you.",
        "How would you prefer this request to be delivered to Mahmoud?",
      ]);
    }
  };

  /* =========================================================
     PROJECT
  ========================================================= */

  const selectProject = async (project) => {
    if (typing) return;

    setMessages((prev) => [
      ...prev,
      createUserMessage(
        project.label,
        STEPS.PROJECT
      ),
    ]);

    setData((prev) => ({
      ...prev,
      project: project.label,
    }));

    // Close the current picker immediately so it can never flash back
    // between bot messages.
    setStep(STEPS.COUNTRY);

    await botSequence([
      `${project.label}. Good direction.`,
      "Which country are you based in?",
    ]);
  };

  /* =========================================================
     COUNTRY
  ========================================================= */

  const selectCountry = async (country) => {
    if (typing) return;

    setMessages((prev) => [
      ...prev,
      createUserMessage(
        `${country.flag} ${country.name} · ${country.dial}`,
        STEPS.COUNTRY
      ),
    ]);

    setData((prev) => ({
      ...prev,
      country,
      phone: "",
    }));

    setCountrySearch("");

    setStep(STEPS.PHONE);

    await botReply(
      `Enter your phone number for ${country.name}. You can enter it with or without the ${country.dial} country code.`
    );
  };

  /* =========================================================
     BUDGET
  ========================================================= */

  const selectBudget = async (budget) => {
    if (typing) return;

    setMessages((prev) => [
      ...prev,
      createUserMessage(
        budget,
        STEPS.BUDGET
      ),
    ]);

    setData((prev) => ({
      ...prev,
      budget,
    }));

    setStep(STEPS.DESCRIPTION);

    await botReply(
      "Give me a short description of the project. This is optional, so you can skip it if you'd rather explain later."
    );
  };

  const skipBudget = async () => {
    if (typing) return;

    setMessages((prev) => [
      ...prev,
      createUserMessage(
        "Not specified",
        STEPS.BUDGET
      ),
    ]);

    setData((prev) => ({
      ...prev,
      budget: "",
    }));

    setStep(STEPS.DESCRIPTION);

    await botReply(
      "No problem. You can also add a short project description, but that's optional too."
    );
  };

  /* =========================================================
     DESCRIPTION SKIP
  ========================================================= */

  const skipDescription = async () => {
    if (typing) return;

    setMessages((prev) => [
      ...prev,
      createUserMessage(
        "I'll explain later",
        STEPS.DESCRIPTION
      ),
    ]);

    setData((prev) => ({
      ...prev,
      description: "",
    }));

    setStep(STEPS.CONTACT);

    await botSequence([
      "Please double-check your contact information so Mahmoud can reach you.",
      "How would you prefer this request to be delivered to Mahmoud?",
    ]);
  };

  /* =========================================================
     CONTACT
  ========================================================= */

  const selectContactMethod = async (method) => {
    if (typing) return;

    const label =
      method === "whatsapp"
        ? "WhatsApp"
        : "Email";

    setMessages((prev) => [
      ...prev,
      createUserMessage(
        label,
        STEPS.CONTACT
      ),
    ]);

    const finalData = {
      ...data,
      contactMethod: method,
    };

    setData(finalData);

    // Hide contact choices immediately; prevents the old selector from
    // flashing between the two final bot messages.
    setStep(STEPS.DONE);

    await botSequence([
      `Your preferred contact method is ${label}.`,
      {
        text: "Your request is ready to review. Sending requests is not connected yet.",
        type: "success",
      },
    ]);

    // The request remains in the browser until a real submission endpoint is configured.
  };

  /* =========================================================
     API
  ========================================================= */

  /* =========================================================
     CLEAR
  ========================================================= */

  const clearConversation = async () => {
    pendingWaits.current.forEach((resolve, timer) => { clearTimeout(timer); resolve(false); });
    pendingWaits.current.clear();
    resumeAfterPhone.current = null;
    setShowClearConfirm(false);
    setOptionEdit(null);
    setEditingMessageId(null);
    setTyping(false);

    setMessages([]);
    setInput("");
    setInputError("");
    setCountrySearch("");
    setOptionCountrySearch("");

    setData({
      name: "",
      email: "",
      project: "",
      country: null,
      phone: "",
      budget: "",
      description: "",
      contactMethod: "",
    });

    setStep(STEPS.NAME);

    // Replay the same clean entrance instead of leaving pieces of the
    // previous request visible.
    setStarted(false);
    if (!await wait(180)) return;
    setStarted(true);

    await botSequence([
      "Hey, welcome.",
      "Tell me a little about what you're building. I'll keep this quick.",
      "First, what should I call you?",
    ]);
  };

  /* =========================================================
     NORMAL TEXT EDIT
  ========================================================= */

  const startEditing = (message) => {
    if (typing) return;
    if (
      [
        STEPS.PROJECT,
        STEPS.COUNTRY,
        STEPS.BUDGET,
        STEPS.CONTACT,
      ].includes(message.field)
    ) {
      setOptionEdit({
        messageId: message.id,
        field: message.field,
      });

      setOptionCountrySearch("");
      return;
    }

    setEditingMessageId(message.id);

    if (
      message.field === STEPS.DESCRIPTION &&
      !data.description
    ) {
      setEditValue("");
    } else {
      setEditValue(message.text);
    }

    setEditError("");
  };

  const cancelEditing = () => {
    setEditingMessageId(null);
    setEditValue("");
    setEditError("");
  };

  const saveEdit = (message) => {
    let value =
      message.field === STEPS.NAME
        ? editValue.trim().replace(/\s+/g, " ")
        : editValue.trim();

    if (
      !value &&
      message.field !== STEPS.DESCRIPTION
    ) {
      setEditError(
        "This answer can't be empty."
      );
      return;
    }

    const error = validateField(
      message.field,
      value,
      data
    );

    if (error) {
      setEditError(error);
      return;
    }

    if (message.field === STEPS.PHONE) value = getValidPhone(value, data.country).number;

    setMessages((prev) =>
      prev.map((item) => {
        if (item.id === message.id) {
          return {
            ...item,
            text:
              message.field === STEPS.DESCRIPTION &&
              !value
                ? "I'll explain later"
                : value,
          };
        }

        /*
          لو الاسم اتغير:
          نغير رسالة الترحيب القديمة نفسها
          بدون حذف أي شيء بعدها.
        */
        if (
          message.field === STEPS.NAME &&
          item.dynamicType === "nameWelcome"
        ) {
          return {
            ...item,
            text: `Nice to meet you, ${value}.`,
          };
        }

        return item;
      })
    );

    setData((prev) => ({
      ...prev,
      [message.field]: value,
    }));

    cancelEditing();
  };

  /* =========================================================
     OPTION EDIT
  ========================================================= */

  const cancelOptionEdit = () => {
    setOptionEdit(null);
    setOptionCountrySearch("");
  };

  const replaceOptionMessage = (
    messageId,
    newText
  ) => {
    setMessages((prev) =>
      prev.map((message) =>
        message.id === messageId
          ? {
              ...message,
              text: newText,
            }
          : message
      )
    );
  };

  const updateProjectEdit = (project) => {
    if (!optionEdit) return;

    replaceOptionMessage(
      optionEdit.messageId,
      project.label
    );

    setData((prev) => ({
      ...prev,
      project: project.label,
    }));

    cancelOptionEdit();
  };

  const updateCountryEdit = (country) => {
    if (!optionEdit || typing) return;
    const changed = data.country?.code !== country.code;
    const mustReenter = changed && Boolean(data.phone);
    replaceOptionMessage(optionEdit.messageId, `${country.flag} ${country.name} · ${country.dial}`);
    setData(prev => ({ ...prev, country, phone: changed ? "" : prev.phone }));
    cancelOptionEdit();
    if (changed) {
      setInput("");
      setInputError("");
    }
    if (mustReenter) {
      resumeAfterPhone.current = step === STEPS.PHONE ? null : step;
      setMessages(prev => prev.filter(message => !(message.from === "user" && message.field === STEPS.PHONE)));
      setStep(STEPS.PHONE);
      botReply(`Country changed to ${country.name}. Please enter a new valid phone number for ${country.dial}.`);
    }
  };

  const updateBudgetEdit = (budget) => {
    if (!optionEdit) return;

    replaceOptionMessage(
      optionEdit.messageId,
      budget || "Not specified"
    );

    setData((prev) => ({
      ...prev,
      budget,
    }));

    cancelOptionEdit();
  };

  const updateContactEdit = (method) => {
    if (!optionEdit) return;

    const label =
      method === "whatsapp"
        ? "WhatsApp"
        : "Email";

    replaceOptionMessage(
      optionEdit.messageId,
      label
    );

    setData((prev) => ({
      ...prev,
      contactMethod: method,
    }));

    cancelOptionEdit();
  };

  /* =========================================================
     FILTER COUNTRIES
  ========================================================= */

  const filteredCountries =
    useMemo(() => {
      const query =
        countrySearch
          .trim()
          .toLowerCase();

      if (!query) return COUNTRIES;

      return COUNTRIES.filter(
        (country) =>
          country.name
            .toLowerCase()
            .includes(query) ||
          country.dial.includes(query) || country.code.toLowerCase().includes(query)
      );
    }, [countrySearch]);

  const filteredEditCountries =
    useMemo(() => {
      const query =
        optionCountrySearch
          .trim()
          .toLowerCase();

      if (!query) return COUNTRIES;

      return COUNTRIES.filter(
        (country) =>
          country.name
            .toLowerCase()
            .includes(query) ||
          country.dial.includes(query) || country.code.toLowerCase().includes(query)
      );
    }, [optionCountrySearch]);

  /* =========================================================
     KEY
  ========================================================= */

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSend();
    }
  };

  const placeholder = {
    [STEPS.NAME]: "Your name...",
    [STEPS.EMAIL]: "name@example.com",
    [STEPS.PHONE]: data.country
      ? (phoneExamples[data.country.code] ? `e.g. ${data.country.placeholder}` : data.country.placeholder)
      : "Phone number",
    [STEPS.DESCRIPTION]:
      "Tell me what you need... (optional)",
  }[step];

  const canType = [
    STEPS.NAME,
    STEPS.EMAIL,
    STEPS.PHONE,
    STEPS.DESCRIPTION,
  ].includes(step);

  const currentStepIndex =
    step === STEPS.DONE
      ? STEP_ORDER.length
      : STEP_ORDER.indexOf(step) + 1;

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <main className={"contact-page contact-redesign" + (expanded ? " contact-chat-expanded" : "")}>
      <div
        className="contact-decoration"
        aria-hidden="true"
      >
        <div className="contact-blob contact-blob--one" />
        <div className="contact-blob contact-blob--two" />
        <div className="contact-noise" />
      </div>

      <section className="contact-layout">
        {/* LEFT */}

        <aside className="contact-side contact-side--visible">
          <div className="contact-story">
            <div className="contact-eyebrow contact-reveal reveal-1"><span/> LET&apos;S WORK TOGETHER</div>
            <h1 className="contact-reveal reveal-2">Talk to<br/><span>Mahmoud</span></h1>
            <p className="contact-description contact-reveal reveal-3">Please complete the form with your contact details and project information so we can start working together.</p>
          </div>
          <figure className="contact-portrait contact-reveal">
            <div className="contact-portrait-shape" aria-hidden="true"/>
            <div className="contact-portrait-frame">
              <img src={mahmoudPortrait} alt="Mahmoud working on his laptop" width="720" height="1280" fetchPriority="high" decoding="async"/>
              <span className="contact-portrait-orbit" aria-hidden="true"/>
            </div>
            <figcaption className="contact-portrait-role"><Code2 size={23}/><span>Software<br/><strong>Engineer</strong></span></figcaption>
          </figure>
          <div className="contact-request-fields contact-reveal reveal-4" aria-label="Your request details">
            {requestItems(data, messages).map(({ label, value, icon }) => <SummaryItem key={label} label={label} value={value} icon={icon}/>)}
          </div>
        </aside>

        {/* CHAT */}

        <section
          className={`chat-window ${
            started
              ? "chat-window--visible"
              : ""
          }`}
        >
          <header className="chat-header">
            <div className="chat-profile">
              <div className="profile-image"><ContactRobot/><span/></div>
              <div>
                <strong>Portfolio Assistant</strong>
                <span className="profile-status"><i/> Guided project request</span>
              </div>
            </div>

            <div className="chat-header-actions">
              <div className="step-indicator">
                <span className="step-count">
                  {Math.min(
                    currentStepIndex,
                    STEP_ORDER.length
                  )}
                  <small>
                    /{STEP_ORDER.length}
                  </small>
                </span>

                <div className="step-dots">
                  {STEP_ORDER.map(
                    (_, index) => (
                      <i
                        key={index}
                        className={
                          index <
                          currentStepIndex
                            ? "step-dot step-dot--active"
                            : "step-dot"
                        }
                      />
                    )
                  )}
                </div>
              </div>

              <button
                type="button"
                className="clear-chat-button"
                onClick={() =>
                  setShowClearConfirm(true)
                }
                aria-label="Clear conversation"
                title="Clear conversation"
              >
                <RotateCcw size={18} />
              </button>
              <button type="button" className="clear-chat-button contact-expand" onClick={() => setExpanded(value => !value)} aria-label={expanded ? "Exit expanded chat" : "Expand chat"} aria-pressed={expanded}>
                {expanded ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}
              </button>
            </div>
          </header>

          {/* MOBILE MINI SUMMARY */}

          <MobileRequestStrip data={data} messages={messages} />

          {showClearConfirm && (
            <div className="clear-popover">
              <div className="clear-popover-icon">
                <Trash2 size={18} />
              </div>

              <div>
                <strong>
                  Clear conversation?
                </strong>

                <p>
                  Your answers will be removed.
                </p>
              </div>

              <div className="clear-actions">
                <button
                  type="button"
                  onClick={() =>
                    setShowClearConfirm(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="clear-danger"
                  onClick={clearConversation}
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          <div className="chat-body" ref={chatBodyRef}>


            {messages.map((message) => (
              <div key={message.id}>
                <ChatMessage
                  message={message}
                  editing={
                    editingMessageId ===
                    message.id
                  }
                  editValue={editValue}
                  editError={editError}
                  onEdit={() =>
                    startEditing(message)
                  }
                  onEditChange={setEditValue}
                  onCancel={cancelEditing}
                  onSave={() =>
                    saveEdit(message)
                  }
                />

                {optionEdit?.messageId ===
                  message.id && (
                  <InlineOptionEditor
                    field={optionEdit.field}
                    projects={PROJECTS}
                    budgets={BUDGETS}
                    countries={
                      filteredEditCountries
                    }
                    countrySearch={
                      optionCountrySearch
                    }
                    setCountrySearch={
                      setOptionCountrySearch
                    }
                    onProject={
                      updateProjectEdit
                    }
                    onCountry={
                      updateCountryEdit
                    }
                    onBudget={
                      updateBudgetEdit
                    }
                    onContact={
                      updateContactEdit
                    }
                    onCancel={
                      cancelOptionEdit
                    }
                  />
                )}
              </div>
            ))}

            {step === STEPS.NAME && !data.name && !typing && messages.length > 0 && (
              <div className="contact-chat-suggestions" dir="ltr" lang="en">
                <p>Explore the portfolio before we begin:</p>
                <div>
                  <Link to="/#projects"><Layers3 size={17}/> Explore Projects</Link>
                  <Link to="/#services"><BriefcaseBusiness size={17}/> My Services</Link>
                  <Link to="/#about"><Code2 size={17}/> Tech & Skills</Link>
                  <Link to="/ai-assistant"><Sparkles size={17}/> Ask the Assistant</Link>
                </div>
              </div>
            )}
            {typing && (
              <TypingMessage />
            )}

            {!typing &&
              step === STEPS.PROJECT && (
                <div className="chat-action-block">
                  <div className="project-grid">
                    {PROJECTS.map(
                      (project) => {
                        const Icon =
                          project.icon;

                        return (
                          <button
                            type="button"
                            key={project.id}
                            onClick={() =>
                              selectProject(
                                project
                              )
                            }
                            className="project-choice"
                          >

                            <span className="choice-icon">
                              <Icon size={17} />
                            </span>

                            <strong>
                              {project.label}
                            </strong>

                            <ArrowRight
                              size={15}
                            />
                          </button>
                        );
                      }
                    )}
                  </div>

                  <p className="action-note">
                    Choose the closest match.
                    We can refine the scope later.
                  </p>
                </div>
              )}

            {!typing &&
              step === STEPS.COUNTRY && (
                <div className="chat-action-block">
                  <div className="country-picker">
                    <div className="country-search">
                      <Search size={16} />

                      <input
                        value={countrySearch}
                        onChange={(event) =>
                          setCountrySearch(
                            event.target.value
                          )
                        }
                        placeholder="Search country or code..."
                      />

                      {countrySearch && (
                        <button
                          type="button"
                          onClick={() =>
                            setCountrySearch("")
                          }
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>

                    <div className="country-list">
                      {filteredCountries.map(
                        (country) => (
                          <button
                            type="button"
                            key={country.code}
                            onClick={() =>
                              selectCountry(
                                country
                              )
                            }
                          >
                            <span className="country-flag">
                              <CountryFlag country={country}/>
                            </span>

                            <span className="country-name">
                              {country.name}
                            </span>

                            <span className="country-code">
                              {country.dial}
                            </span>

                            <ArrowRight
                              size={14}
                            />
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}

            {!typing &&
              step === STEPS.BUDGET && (
                <div className="chat-action-block">
                  <div className="optional-label">
                    <CircleDollarSign
                      size={12}
                    />
                    OPTIONAL
                  </div>

                  <div className="budget-list">
                    {BUDGETS.map(
                      (budget) => (
                        <button
                          type="button"
                          key={budget}
                          onClick={() =>
                            selectBudget(
                              budget
                            )
                          }
                        >
                          <WalletCards
                            size={15}
                          />
                          {budget}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      className="budget-skip"
                      onClick={skipBudget}
                    >
                      Skip for now
                      <ArrowRight
                        size={14}
                      />
                    </button>
                  </div>
                </div>
              )}

            {!typing &&
              step === STEPS.DESCRIPTION && (
                <div className="description-optional-action">
                  <span>
                    <BriefcaseBusiness
                      size={12}
                    />
                    PROJECT DETAILS · OPTIONAL
                  </span>

                  <button
                    type="button"
                    onClick={skipDescription}
                  >
                    Skip for now
                    <ArrowRight
                      size={13}
                    />
                  </button>
                </div>
              )}

            {!typing &&
              step === STEPS.CONTACT && (
                <div className="chat-action-block">
                  <div className="method-grid">
                    <button
                      type="button"
                      className="method-card method-card--whatsapp"
                      onClick={() =>
                        selectContactMethod(
                          "whatsapp"
                        )
                      }
                    >
                      <span>
                        <MessageCircle
                          size={20}
                        />
                      </span>

                      <div>
                        <strong>
                          WhatsApp
                        </strong>

                        <small>
                          Deliver via WhatsApp
                        </small>
                      </div>

                      <ArrowRight
                        size={16}
                      />
                    </button>

                    <button
                      type="button"
                      className="method-card"
                      onClick={() =>
                        selectContactMethod(
                          "email"
                        )
                      }
                    >
                      <span>
                        <Mail size={20} />
                      </span>

                      <div>
                        <strong>
                          Email
                        </strong>

                        <small>
                          Deliver via email
                        </small>
                      </div>

                      <ArrowRight
                        size={16}
                      />
                    </button>
                  </div>
                </div>
              )}

            {!typing &&
              step === STEPS.DONE && (
                <div className="success-card">
                  <div className="success-check">
                    <Check size={22} />
                  </div>

                  <div>
                    <span>
                      REQUEST READY
                    </span>

                    <strong>
                      We&apos;re all set.
                    </strong>

                    <p>
                      Preferred reply: {data.contactMethod === "whatsapp" ? "WhatsApp" : "email"}. Not sent yet.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={clearConversation}
                  >
                    <RotateCcw size={15} />
                    New request
                  </button>
                </div>
              )}


          </div>

          <footer className="chat-composer">
            {canType ? (
              <>
                <div
                  className={`composer-box ${
                    inputError
                      ? "composer-box--error"
                      : ""
                  }`}
                >
                  {step === STEPS.PHONE &&
                  data.country ? (
                    <div className="phone-prefix">
                      <span>
                        <CountryFlag country={data.country}/>
                      </span>

                      <strong>
                        {data.country.dial}
                      </strong>
                    </div>
                  ) : (
                    <ComposerIcon
                      step={step}
                    />
                  )}

                  {step ===
                  STEPS.DESCRIPTION ? (
                    <textarea
                      ref={inputRef}
                      value={input}
                      rows={1}
                      maxLength={700}
                      placeholder={placeholder}
                      onChange={(event) => {
                        setInput(
                          event.target.value
                        );
                        setInputError("");
                      }}
                      onKeyDown={(event) => {
                        if (
                          event.key ===
                            "Enter" &&
                          !event.shiftKey
                        ) {
                          event.preventDefault();
                          handleSend();
                        }
                      }}
                    />
                  ) : (
                    <input
                      ref={inputRef}
                      type={
                        step === STEPS.EMAIL
                          ? "email"
                          : step ===
                            STEPS.PHONE
                          ? "tel"
                          : "text"
                      }
                      value={input}
                      inputMode={step === STEPS.PHONE ? "tel" : undefined}
                      autoComplete={step === STEPS.PHONE ? "tel" : step === STEPS.EMAIL ? "email" : step === STEPS.NAME ? "name" : undefined}
                      placeholder={placeholder}
                      onChange={(event) => {
                        setInput(
                          event.target.value
                        );
                        setInputError("");
                      }}
                      onKeyDown={
                        handleKeyDown
                      }
                    />
                  )}

                  {input && (
                    <button
                      type="button"
                      className="composer-clear"
                      onClick={() => {
                        setInput("");
                        setInputError("");
                      }}
                    >
                      <X size={14} />
                    </button>
                  )}

                  <button
                    type="button"
                    className="composer-send"
                    disabled={
                      !input.trim() ||
                      typing
                    }
                    onClick={handleSend}
                  >
                    <Send size={17} />
                  </button>
                </div>

                {inputError && (
                  <div className="input-error">
                    <AlertCircle
                      size={13}
                    />
                    {inputError}
                  </div>
                )}
              </>
            ) : (
              <div className="choice-hint">
                {step === STEPS.DONE ? (
                  <>
                    <CheckCircle2
                      size={15}
                    />
                    Request complete
                  </>
                ) : (
                  <>
                    <ChevronDown
                      size={15}
                    />
                    Choose an option above
                  </>
                )}
              </div>
            )}

            <div className="composer-privacy">
              <ShieldCheck size={12} />
              Your answers stay on this page until submission is connected.
            </div>
          </footer>
        </section>
      </section>
    </main>
  );
}

/* =========================================================
   MESSAGE
========================================================= */

function ContactRobot() {
  return <span className="contact-robot" aria-hidden="true"><i className="contact-robot-ear left"/><i className="contact-robot-ear right"/><span className="contact-robot-face"><i/><i/></span></span>;
}

function ChatMessage({
  message,
  editing,
  editValue,
  editError,
  onEdit,
  onEditChange,
  onCancel,
  onSave,
}) {
  const isUser =
    message.from === "user";

  return (
    <div
      className={`message-line ${
        isUser
          ? "message-line--user"
          : "message-line--bot"
      }`}
    >
      {!isUser && (
        <div className="message-profile">
          <ContactRobot/>
        </div>
      )}

      <div className="message-content">
        {editing ? (
          <div
            className={`message-editor ${
              editError
                ? "message-editor--error"
                : ""
            }`}
          >
            <input
              autoFocus
              value={editValue}
              onChange={(event) =>
                onEditChange(
                  event.target.value
                )
              }
              onKeyDown={(event) => {
                if (
                  event.key === "Enter"
                ) {
                  onSave();
                }

                if (
                  event.key === "Escape"
                ) {
                  onCancel();
                }
              }}
            />

            <div className="editor-actions">
              <button
                type="button"
                onClick={onCancel}
              >
                <X size={13} />
              </button>

              <button
                type="button"
                className="editor-save"
                onClick={onSave}
              >
                <Check size={13} />
              </button>
            </div>

            {editError && (
              <p>
                <AlertCircle
                  size={12}
                />
                {editError}
              </p>
            )}
          </div>
        ) : (
          <>
            <div
              className={`message-bubble ${
                isUser
                  ? "message-bubble--user"
                  : message.type ===
                    "error"
                  ? "message-bubble--error"
                  : message.type ===
                    "success"
                  ? "message-bubble--success"
                  : "message-bubble--bot"
              }`}
            >
              {message.type ===
                "error" && (
                <AlertCircle
                  size={16}
                  className="bubble-status-icon"
                />
              )}

              {message.type ===
                "success" && (
                <CheckCircle2
                  size={16}
                  className="bubble-status-icon"
                />
              )}

              <span>
                {message.text}
              </span>
            </div>

            <div className="message-meta">
              <span>now</span>

              {isUser && (
                <>
                  <CheckCircle2
                    size={10}
                  />

                  <button
                    type="button"
                    onClick={onEdit}
                    title="Edit answer"
                  >
                    <Pencil
                      size={11}
                    />
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   INLINE OPTION EDITOR
========================================================= */

function InlineOptionEditor({
  field,
  projects,
  budgets,
  countries,
  countrySearch,
  setCountrySearch,
  onProject,
  onCountry,
  onBudget,
  onContact,
  onCancel,
}) {
  return (
    <div className="inline-option-editor">
      <div className="inline-editor-head">
        <span>
          EDIT ANSWER
        </span>

        <button
          type="button"
          onClick={onCancel}
        >
          <X size={13} />
        </button>
      </div>

      {field === STEPS.PROJECT && (
        <div className="inline-projects">
          {projects.map((project) => {
            const Icon = project.icon;

            return (
              <button
                type="button"
                key={project.id}
                onClick={() =>
                  onProject(project)
                }
              >
                <Icon size={14} />
                {project.label}
              </button>
            );
          })}
        </div>
      )}

      {field === STEPS.COUNTRY && (
        <>
          <div className="inline-country-search">
            <Search size={14} />

            <input
              value={countrySearch}
              onChange={(event) =>
                setCountrySearch(
                  event.target.value
                )
              }
              placeholder="Search country..."
            />
          </div>

          <div className="inline-countries">
            {countries.map(
              (country) => (
                <button
                  type="button"
                  key={country.code}
                  onClick={() =>
                    onCountry(country)
                  }
                >
                  <span>
                    <CountryFlag country={country}/>
                  </span>

                  <strong>
                    {country.name}
                  </strong>

                  <small>
                    {country.dial}
                  </small>
                </button>
              )
            )}
          </div>
        </>
      )}

      {field === STEPS.BUDGET && (
        <div className="inline-projects">
          {budgets.map((budget) => (
            <button
              type="button"
              key={budget}
              onClick={() =>
                onBudget(budget)
              }
            >
              <WalletCards
                size={14}
              />
              {budget}
            </button>
          ))}

          <button
            type="button"
            onClick={() =>
              onBudget("")
            }
          >
            <X size={14} />
            Not specified
          </button>
        </div>
      )}

      {field === STEPS.CONTACT && (
        <div className="inline-projects">
          <button
            type="button"
            onClick={() =>
              onContact("whatsapp")
            }
          >
            <MessageCircle
              size={14}
            />
            WhatsApp
          </button>

          <button
            type="button"
            onClick={() =>
              onContact("email")
            }
          >
            <Mail size={14} />
            Email
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   MOBILE REQUEST STRIP
========================================================= */

function MobileRequestStrip({ data, messages }) {
  const items = requestItems(data, messages).filter(item => item.value);

  if (!items.length) return null;

  return (
    <div className="mobile-request-strip">
      <div className="mobile-strip-track">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              className="mobile-strip-item"
              key={item.label}
            >
              <Icon size={12} />

              <span>
                {item.value}
              </span>

              <Check
                size={10}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================
   TYPING
========================================================= */

function TypingMessage() {
  return (
    <div className="message-line message-line--bot typing-line">
      <div className="message-profile">
        <ContactRobot/>
      </div>

      <div className="typing-message">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

/* =========================================================
   SUMMARY
========================================================= */

function SummaryItem({
  label,
  value,
  icon: Icon,
}) {
  return (
    <div
      className={`summary-item ${
        value
          ? "summary-item--filled"
          : ""
      }`}
    >
      <span className="summary-icon">
        <Icon size={15} />
      </span>

      <div>
        <small>{label}</small>

        <strong>
          {value || "Waiting..."}
        </strong>
      </div>

      {value && (
        <CheckCircle2
          size={15}
          className="summary-check"
        />
      )}
    </div>
  );
}

/* =========================================================
   COMPOSER ICON
========================================================= */

function ComposerIcon({
  step,
}) {
  const icons = {
    [STEPS.NAME]: UserRound,
    [STEPS.EMAIL]: Mail,
    [STEPS.PHONE]: Phone,
    [STEPS.DESCRIPTION]:
      BriefcaseBusiness,
  };

  const Icon =
    icons[step] ||
    MessageCircle;

  return (
    <span className="composer-icon">
      <Icon size={17} />
    </span>
  );
}