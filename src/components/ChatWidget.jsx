import { useState } from "react";
import { useI18n } from "../i18n/I18nContext";
import { useAuth } from "../auth/AuthContext";

function getTimeStr() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function getAiReply(text) {
  const q = text.toLowerCase();
  if (q.includes("bid") || q.includes("հայտ") || q.includes("ставка") || q.includes("գին")) {
    return "Խաղադրույք կատարելու համար բացեք ցանկացած ակտիվ լոտ, ընտրեք արագ քայլ կամ մուտքագրեք ձեր գինը և սեղմեք «Առաջարկել»։ Ավտոմեքենաների և Live լոտերի համար գործում է 15 վայրկյանանոց քայլային թայմեր։";
  }
  if (q.includes("card") || q.includes("pay") || q.includes("քարտ") || q.includes("վճար") || q.includes("карт")) {
    return "Կարող եք կցել Visa, Mastercard կամ ArCa քարտ և համալրել երաշխիքային հաշվեկշիռը «Անձնական էջ → Վճարման եղանակներ» բաժնում։";
  }
  if (q.includes("verif") || q.includes("վերիֆ") || q.includes("հաստատ") || q.includes("паспорт")) {
    return "Ինքնության հաստատման (100% վստահության նշանի) համար անցեք «Անձնական էջ → Ինքնության հաստատում» և վերբեռնեք փաստաթուղթը։";
  }
  if (q.includes("lot") || q.includes("sell") || q.includes("լոտ") || q.includes("վաճառ")) {
    return "Նոր լոտ ավելացնելու համար սեղմեք «Իմ լոտերը → + Ավելացնել լոտ». կարող եք կցել լուսանկարներ և ընտրել ստանդարտ կամ Live աճուրդի ձևաչափ։";
  }
  return "Շնորհակալություն հարցի համար։ Gavel-ի աջակցության թիմը պատրաստ է օգնել ձեզ աճուրդների, վճարումների կամ վերիֆիկացիայի հարցերում։";
}

export default function ChatWidget() {
  const { t } = useI18n();
  const { session } = useAuth();

  const userName = session?.firstName || "Հյուր";

  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState([]);

  const [sellerInput, setSellerInput] = useState("");
  const [sellerMessages, setSellerMessages] = useState([
    {
      id: "s1",
      from: "seller",
      sender: "ArmeniaAutoClub",
      text: "Շնորհավորում ենք աճուրդին մասնակցելու կապակցությամբ։ Լոտի բոլոր փաստաթղթերը և Run & Drive սերտիֆիկատը պատրաստ են։",
      time: "16:40",
    },
    {
      id: "s2",
      from: "me",
      sender: userName,
      text: "Բարև Ձեզ, շնորհակալություն։ Կարո՞ղ ենք վաղը ժամը 14:00-ին զննել մեքենան։",
      time: "16:42",
    },
    {
      id: "s3",
      from: "seller",
      sender: "ArmeniaAutoClub",
      text: "Այո, սիրով, ժամը 14:00-ին ձեզ կսպասենք։ Ձեզ հետ վերցրեք անձնագիրը և Gavel համակարգի հաստատումը։",
      time: "16:43",
    },
  ]);

  const handleAiSend = (e) => {
    e.preventDefault();
    const trimmed = aiInput.trim();
    if (!trimmed) return;
    const nowTime = getTimeStr();
    const userMsg = { id: `u_${Date.now()}`, from: "me", text: trimmed, time: nowTime };
    const botMsg = { id: `b_${Date.now() + 1}`, from: "bot", text: getAiReply(trimmed), time: nowTime };
    setAiMessages((prev) => [...prev, userMsg, botMsg]);
    setAiInput("");
  };

  const handleSellerSend = (e) => {
    e.preventDefault();
    const trimmed = sellerInput.trim();
    if (!trimmed) return;
    const nowTime = getTimeStr();
    const myMsg = {
      id: `sm_${Date.now()}`,
      from: "me",
      sender: userName,
      text: trimmed,
      time: nowTime,
    };
    setSellerMessages((prev) => [...prev, myMsg]);
    setSellerInput("");
    setTimeout(() => {
      setSellerMessages((prev) => [
        ...prev,
        {
          id: `sr_${Date.now()}`,
          from: "seller",
          sender: "ArmeniaAutoClub",
          text: "Շնորհակալություն հաղորդագրության համար։ Մեր մասնագետը շուտով կպատասխանի մանրամասներով։",
          time: getTimeStr(),
        },
      ]);
    }, 650);
  };

  return (
    <div className="chat-widget-wrapper">
      <input type="checkbox" id="chat-widget-toggle" className="chat-widget-toggle-cb" />

      <label htmlFor="chat-widget-toggle" className="chat-fab-btn" title={t("chat_fab_title")}>
        <span className="chat-fab-icon chat-fab-open">
          <svg viewBox="0 0 24 24" width="26" height="26">
            <path
              d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="chat-fab-icon chat-fab-close">
          <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </span>
        <span className="chat-fab-pulse"></span>
        <span className="chat-fab-badge">1</span>
      </label>

      <aside className="chat-widget-window" aria-label="Gavel Live Chat">
        <div className="chat-widget-header">
          <div className="chat-header-main">
            <div className="chat-avatar-wrap">
              <span className="chat-header-avatar">
                <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
                  <line x1="3" x2="21" y1="22" y2="22" />
                  <line x1="6" x2="6" y1="18" y2="11" />
                  <line x1="10" x2="10" y1="18" y2="11" />
                  <line x1="14" x2="14" y1="18" y2="11" />
                  <line x1="18" x2="18" y1="18" y2="11" />
                  <polygon points="12 2 20 7 4 7" />
                </svg>
              </span>
              <span className="chat-status-dot"></span>
            </div>
            <div className="chat-header-info">
              <h4 className="chat-header-title">{t("chat_header_title")}</h4>
              <span className="chat-header-status">
                <span className="status-dot-online"></span>
                <span>{t("chat_online_status")}</span>
              </span>
            </div>
          </div>
          <label htmlFor="chat-widget-toggle" className="chat-close-btn" title={t("chat_close_title")}>
            <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </label>
        </div>

        <input type="radio" name="chat-tab" id="chat-tab-ai" className="chat-tab-radio" defaultChecked />
        <input type="radio" name="chat-tab" id="chat-tab-seller" className="chat-tab-radio" />

        <div className="chat-tabs-bar">
          <label htmlFor="chat-tab-ai" className="chat-tab-btn chat-tab-btn-ai">
            <span className="chat-tab-icon">
              <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
              </svg>
            </span>
            <span>{t("chat_tab_ai")}</span>
          </label>
          <label htmlFor="chat-tab-seller" className="chat-tab-btn chat-tab-btn-seller">
            <span className="chat-tab-icon">
              <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
              </svg>
            </span>
            <span>{t("chat_tab_seller")}</span>
            <span className="chat-unread-dot"></span>
          </label>
        </div>

        {/* AI Assistant Tab */}
        <div className="chat-tab-content chat-content-ai">
          <div className="chat-messages-scroll">
            <div className="chat-msg chat-msg-bot">
              <div className="chat-msg-avatar">
                <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                </svg>
              </div>
              <div className="chat-msg-bubble">
                <div className="chat-msg-sender">
                  Gavel AI Bot · <small>{t("chat_auto_badge")}</small>
                </div>
                <p>
                  <span>{t("chat_hello")}</span> <b>{userName}</b>{" "}
                  <span>{t("chat_ai_intro_full")}</span>
                </p>
              </div>
            </div>

            <div className="chat-faq-section">
              <small className="chat-faq-title">
                <span>{t("chat_faq_title")}</span>
              </small>

              <input type="checkbox" id="faq-toggle-1" className="chat-faq-cb" />
              <label htmlFor="faq-toggle-1" className="chat-faq-chip">
                <span>{t("chat_faq_q1")}</span>
                <span className="faq-chip-arrow">▼</span>
              </label>
              <div className="chat-faq-answer">
                <p>{t("chat_faq_a1_full")}</p>
              </div>

              <input type="checkbox" id="faq-toggle-2" className="chat-faq-cb" />
              <label htmlFor="faq-toggle-2" className="chat-faq-chip">
                <span>{t("chat_faq_q2")}</span>
                <span className="faq-chip-arrow">▼</span>
              </label>
              <div className="chat-faq-answer">
                <p>{t("chat_faq_a2_full")}</p>
              </div>

              <input type="checkbox" id="faq-toggle-3" className="chat-faq-cb" />
              <label htmlFor="faq-toggle-3" className="chat-faq-chip">
                <span>{t("chat_faq_q3")}</span>
                <span className="faq-chip-arrow">▼</span>
              </label>
              <div className="chat-faq-answer">
                <p>
                  <span>{t("chat_faq_a3_p1")}</span> <b>{t("chat_tab_seller")}</b>{" "}
                  <span>{t("chat_faq_a3_p2")}</span>
                </p>
              </div>
            </div>

            {aiMessages.map((m) => (
              <div
                key={m.id}
                className={`chat-msg ${m.from === "me" ? "chat-msg-me" : "chat-msg-bot"}`}
              >
                {m.from === "bot" && (
                  <div className="chat-msg-avatar">
                    <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                    </svg>
                  </div>
                )}
                <div className="chat-msg-bubble">
                  <div className="chat-msg-sender">
                    {m.from === "me" ? userName : "Gavel AI Bot"}
                  </div>
                  <p>{m.text}</p>
                  <span className="chat-msg-time">{m.time}</span>
                </div>
              </div>
            ))}
          </div>

          <form className="chat-input-bar" onSubmit={handleAiSend}>
            <input
              type="text"
              className="chat-input-field"
              placeholder={t("chat_ai_placeholder")}
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
            />
            <button type="submit" className="chat-send-btn" title={t("chat_send_title")}>
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path
                  d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
        </div>

        {/* Seller Chat Tab */}
        <div className="chat-tab-content chat-content-seller">
          <div className="chat-deal-context">
            <div className="chat-deal-img">
              <img src="/images/car-front.jpg" alt="Porsche 911" />
            </div>
            <div className="chat-deal-info">
              <div className="chat-deal-badge">
                <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" />
                  <circle cx="12" cy="8" r="6" />
                </svg>{" "}
                <span>{t("chat_won_lot_badge")}</span>
              </div>
              <div className="chat-deal-title">2021 Porsche 911 Carrera 4S</div>
              <small className="chat-deal-seller">
                <span>{t("chat_seller_label")}</span> <b>ArmeniaAutoClub</b>
              </small>
            </div>
          </div>

          <div className="chat-messages-scroll">
            {sellerMessages.map((m) => (
              <div
                key={m.id}
                className={`chat-msg ${m.from === "me" ? "chat-msg-me" : "chat-msg-seller"}`}
              >
                {m.from === "seller" && <div className="chat-msg-avatar seller-av">A</div>}
                <div className="chat-msg-bubble">
                  <div className="chat-msg-sender">{m.sender}</div>
                  <p>{m.text}</p>
                  <span className="chat-msg-time">{m.time}</span>
                </div>
              </div>
            ))}
          </div>

          <form className="chat-input-bar" onSubmit={handleSellerSend}>
            <input
              type="text"
              className="chat-input-field"
              placeholder={t("chat_seller_placeholder")}
              value={sellerInput}
              onChange={(e) => setSellerInput(e.target.value)}
            />
            <button type="submit" className="chat-send-btn" title={t("chat_send_title")}>
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path
                  d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
