import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Code2,
  Gauge,
  Globe2,
  Layers3,
  Mail,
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

import mahmoudAi from "../assets/mahmoudAi.png";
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
  { id: "01", label: "Frontend", icon: Code2 },
  { id: "02", label: "Full Stack", icon: Layers3 },
  { id: "03", label: "Dashboard", icon: Gauge },
  { id: "04", label: "Desktop App", icon: Monitor },
  { id: "05", label: "System", icon: BriefcaseBusiness },
  { id: "06", label: "Landing Page", icon: Monitor },
  { id: "07", label: "Portfolio", icon: UserRound },
];

const BUDGETS = [
  "$300 – $500",
  "$500 – $1,000",
  "$1,000 – $2,500",
  "$2,500+",
];

const COUNTRIES = [
  {
    code: "QA",
    name: "Qatar",
    flag: "🇶🇦",
    dial: "+974",
    placeholder: "3312 3456",
    digits: [8],
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    flag: "🇸🇦",
    dial: "+966",
    placeholder: "50 123 4567",
    digits: [9],
  },
  {
    code: "AE",
    name: "UAE",
    flag: "🇦🇪",
    dial: "+971",
    placeholder: "50 123 4567",
    digits: [9],
  },
  {
    code: "KW",
    name: "Kuwait",
    flag: "🇰🇼",
    dial: "+965",
    placeholder: "500 12345",
    digits: [8],
  },
  {
    code: "BH",
    name: "Bahrain",
    flag: "🇧🇭",
    dial: "+973",
    placeholder: "3600 1234",
    digits: [8],
  },
  {
    code: "OM",
    name: "Oman",
    flag: "🇴🇲",
    dial: "+968",
    placeholder: "9212 3456",
    digits: [8],
  },
  {
    code: "JO",
    name: "Jordan",
    flag: "🇯🇴",
    dial: "+962",
    placeholder: "79 123 4567",
    digits: [9],
  },
  {
    code: "US",
    name: "United States",
    flag: "🇺🇸",
    dial: "+1",
    placeholder: "202 555 0123",
    digits: [10],
  },
  {
    code: "GB",
    name: "United Kingdom",
    flag: "🇬🇧",
    dial: "+44",
    placeholder: "7700 900123",
    digits: [10],
  },
];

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


const onlyDigits = (value) => value.replace(/\D/g, "");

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

  const bottomRef = useRef(null);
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
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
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

    if (textSteps.includes(step) && !typing) {
      const timeout = setTimeout(() => {
        inputRef.current?.focus();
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
      const selectedCountry =
        currentData.country;

      if (!selectedCountry) {
        return "Choose your country before entering your number.";
      }

      const digits = onlyDigits(clean);

      if (
        !selectedCountry.digits.includes(
          digits.length
        )
      ) {
        const required =
          selectedCountry.digits.join(" or ");

        return `${selectedCountry.name} numbers should contain ${required} digits after ${selectedCountry.dial}. Example: ${selectedCountry.placeholder}`;
      }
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

    const value =
      step === STEPS.NAME
        ? input.trim().replace(/\s+/g, " ")
        : input.trim();

    const error = validateField(step, value);

    if (error) {
      await showValidationError(error);
      return;
    }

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
        "That's enough for me to understand the direction.",
        "Where would you prefer to continue the conversation?",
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
      `Great. Enter your number after ${country.dial}.`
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

    await botReply(
      "No problem. Where would you prefer to continue the conversation?"
    );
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
      `Perfect. I'll reply through ${label}.`,
      {
        text: "Your request is ready. I'll get back to you as soon as possible.",
        type: "success",
      },
    ]);

    submitBooking(finalData);
  };

  /* =========================================================
     API
  ========================================================= */

  const submitBooking = async (bookingData) => {
    console.log(
      "CONTACT REQUEST:",
      bookingData
    );

    /*
    await fetch("https://your-api.com/api/contact", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        name: bookingData.name,
        email: bookingData.email,
        project: bookingData.project,
        country: bookingData.country?.name,
        countryCode: bookingData.country?.dial,
        phone: bookingData.phone,
        budget: bookingData.budget,
        description: bookingData.description,
        contactMethod: bookingData.contactMethod,
      }),
    });
    */
  };

  /* =========================================================
     CLEAR
  ========================================================= */

  const clearConversation = async () => {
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
    const value =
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
    if (!optionEdit) return;

    replaceOptionMessage(
      optionEdit.messageId,
      `${country.flag} ${country.name} · ${country.dial}`
    );

    setData((prev) => ({
      ...prev,
      country,
    }));

    cancelOptionEdit();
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
          country.dial.includes(query)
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
          country.dial.includes(query)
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
      ? data.country.placeholder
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
    <main className="contact-page">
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

        <aside
          className={`contact-side ${
            started
              ? "contact-side--visible"
              : ""
          }`}
        >
          <div className="contact-eyebrow contact-reveal reveal-1">
            <span />
            LET&apos;S WORK TOGETHER
          </div>

          <h1 className="contact-reveal reveal-2">
            Start with
            <br />
            <span>a conversation.</span>
          </h1>

          <p className="contact-description contact-reveal reveal-3">
            Tell me what you&apos;re building.
            <br />
            I&apos;ll handle the technical part.
          </p>

          <div className="request-summary contact-reveal reveal-4">
            <div className="summary-header">
              <div>
                <span className="summary-pulse" />
                LIVE REQUEST
              </div>

              <Sparkles size={15} />
            </div>

            <SummaryItem
              label="Project"
              value={data.project}
              icon={BriefcaseBusiness}
            />

            <SummaryItem
              label="Location"
              value={
                data.country
                  ? `${data.country.flag} ${data.country.name}`
                  : ""
              }
              icon={Globe2}
            />

            <SummaryItem
              label="Budget"
              value={data.budget}
              icon={CircleDollarSign}
            />

            <SummaryItem
              label="Reply via"
              value={
                data.contactMethod
                  ? data.contactMethod === "whatsapp"
                    ? "WhatsApp"
                    : "Email"
                  : ""
              }
              icon={MessageCircle}
            />
          </div>

          <div className="side-security contact-reveal reveal-5">
            <ShieldCheck size={16} />

            <span>
              Private by default.
              <br />
              No spam. No unnecessary emails.
            </span>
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
              <div className="profile-image">
                <img
                  src={mahmoudAi}
                  alt="Mahmoud"
                />

                <span />
              </div>

              <div>
                <strong>
                  Mahmoud · Software Engineer
                </strong>

                <span className="profile-status">
                  <i />
                  Available for projects
                </span>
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
                <Trash2 size={17} />
              </button>
            </div>
          </header>

          {/* MOBILE MINI SUMMARY */}

          <MobileRequestStrip data={data} />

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

          <div className="chat-body">
            <div className="chat-date">
              TODAY
            </div>

            {messages.map((message) => (
              <div key={message.id}>
                <ChatMessage
                  message={message}
                  image={mahmoudAi}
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

            {typing && (
              <TypingMessage
                image={mahmoudAi}
              />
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
                            <span className="choice-number">
                              {project.id}
                            </span>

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
                              {country.flag}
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
                          Continue there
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
                          Reply by email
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
                      I&apos;ll reply via{" "}
                      {data.contactMethod ===
                      "whatsapp"
                        ? "WhatsApp"
                        : "email"}
                      .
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

            <div ref={bottomRef} />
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
                        {data.country.flag}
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
              Your information stays private.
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

function ChatMessage({
  message,
  image,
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
          <img src={image} alt="" />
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
                    {country.flag}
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

function MobileRequestStrip({
  data,
}) {
  const items = [
    {
      label: "Name",
      value: data.name,
      icon: UserRound,
    },
    {
      label: "Email",
      value: data.email,
      icon: Mail,
    },
    {
      label: "Project",
      value: data.project,
      icon: BriefcaseBusiness,
    },
    {
      label: "Budget",
      value: data.budget,
      icon: CircleDollarSign,
    },
    {
      label: "Reply",
      value: data.contactMethod
        ? data.contactMethod ===
          "whatsapp"
          ? "WhatsApp"
          : "Email"
        : "",
      icon: MessageCircle,
    },
  ].filter((item) => item.value);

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

function TypingMessage({
  image,
}) {
  return (
    <div className="message-line message-line--bot typing-line">
      <div className="message-profile">
        <img src={image} alt="" />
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