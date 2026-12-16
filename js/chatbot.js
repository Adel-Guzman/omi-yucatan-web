(() => {
  const API_URL = "https://api.omiyuc.org/chat";
  const MAX_CHARS = 500;
  const CONTACT_EMAIL = "omiyuc2025@gmail.com";
  const WELCOME_MESSAGE = "Hola, soy el asistente de ayuda de OMI Yucatán. ¿En qué te ayudo hoy?";

  if (document.getElementById("omi-chat-root")) return;

  const style = document.createElement("style");
  style.textContent = `
    #omi-chat-root {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 9999;
      font-family: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
    }
    #omi-chat-btn {
      background: #1b4d3e;
      color: #ffffff;
      border: none;
      border-radius: 999px;
      padding: 12px 18px;
      font-family: inherit;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
      transition: transform 0.15s ease, background 0.15s ease;
    }
    #omi-chat-btn:hover {
      background: #143a2f;
      transform: translateY(-1px);
    }
    #omi-chat-panel {
      display: none;
      width: 340px;
      max-width: calc(100vw - 32px);
      height: 440px;
      max-height: 75vh;
      background: #ffffff;
      color: #1f2937;
      border-radius: 14px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
      overflow: hidden;
      flex-direction: column;
      border: 1px solid #e5e7eb;
    }
    #omi-chat-panel.open {
      display: flex;
    }
    #omi-chat-header {
      background: #1b4d3e;
      color: #ffffff;
      padding: 12px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      font-weight: 600;
    }
    #omi-chat-close {
      background: transparent;
      border: none;
      color: #ffffff;
      font-size: 20px;
      cursor: pointer;
      line-height: 1;
      padding: 0 4px;
    }
    #omi-chat-messages {
      flex: 1;
      padding: 12px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: #f9fafb;
      font-size: 13.5px;
    }
    .omi-msg {
      padding: 9px 12px;
      border-radius: 10px;
      max-width: 85%;
      line-height: 1.4;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .omi-msg.bot {
      background: #e5e7eb;
      color: #111827;
      align-self: flex-start;
    }
    .omi-msg.user {
      background: #1b4d3e;
      color: #ffffff;
      align-self: flex-end;
    }
    #omi-chat-form {
      display: flex;
      gap: 6px;
      padding: 10px;
      border-top: 1px solid #e5e7eb;
      background: #ffffff;
    }
    #omi-chat-input {
      flex: 1;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 8px 10px;
      font-family: inherit;
      font-size: 13.5px;
      outline: none;
    }
    #omi-chat-input:focus {
      border-color: #1b4d3e;
    }
    #omi-chat-send {
      background: #1b4d3e;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 0 14px;
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
    }
    #omi-chat-send:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "omi-chat-root";
  root.innerHTML = `
    <button id="omi-chat-btn" type="button" aria-label="Abrir asistente de OMI Yucatán">
      Ayuda OMI Yucatán
    </button>
    <div id="omi-chat-panel" role="dialog" aria-label="Asistente OMI Yucatán">
      <div id="omi-chat-header">
        <span>Asistente OMI Yucatán</span>
        <button id="omi-chat-close" type="button" aria-label="Cerrar chat">&times;</button>
      </div>
      <div id="omi-chat-messages">
        <div class="omi-msg bot"></div>
      </div>
      <form id="omi-chat-form">
        <input
          id="omi-chat-input"
          type="text"
          maxlength="${MAX_CHARS}"
          placeholder="Escribe tu pregunta..."
          autocomplete="off"
          required
        />
        <button id="omi-chat-send" type="submit">Enviar</button>
      </form>
    </div>
  `;
  document.body.appendChild(root);

  const btn = document.getElementById("omi-chat-btn");
  const panel = document.getElementById("omi-chat-panel");
  const closeBtn = document.getElementById("omi-chat-close");
  const form = document.getElementById("omi-chat-form");
  const input = document.getElementById("omi-chat-input");
  const sendBtn = document.getElementById("omi-chat-send");
  const messages = document.getElementById("omi-chat-messages");
  const initialBotMsg = messages.querySelector(".omi-msg.bot");
  if (initialBotMsg) {
    initialBotMsg.textContent = WELCOME_MESSAGE;
  }

  function formatPlainReply(rawText) {
    return String(rawText || "")
      .replace(/\*\*/g, "")
      .replace(/`/g, "")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$2")
      .trim();
  }

  function addMessage(text, sender) {
    const div = document.createElement("div");
    div.className = `omi-msg ${sender}`;
    div.textContent = sender === "bot" ? formatPlainReply(text) : text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  btn.addEventListener("click", () => {
    panel.classList.add("open");
    btn.style.display = "none";
    input.focus();
  });

  closeBtn.addEventListener("click", () => {
    panel.classList.remove("open");
    btn.style.display = "inline-block";
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim().slice(0, MAX_CHARS);
    if (!text) return;

    addMessage(text, "user");
    input.value = "";
    input.disabled = true;
    sendBtn.disabled = true;

    const thinkingMsg = addMessage("Consultando información oficial...", "bot");

    try {
      const resp = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });
      const data = await resp.json();
      if (!resp.ok) {
        thinkingMsg.textContent = formatPlainReply(
          data.error || `No se pudo responder ahora. Escribe a ${CONTACT_EMAIL}.`
        );
      } else {
        thinkingMsg.textContent = formatPlainReply(
          data.reply || `Sin respuesta disponible. Escribe a ${CONTACT_EMAIL}.`
        );
      }
    } catch (_err) {
      thinkingMsg.textContent = formatPlainReply(
        `Error de conexión con el servicio. Si persiste, contacta a ${CONTACT_EMAIL}.`
      );
    } finally {
      input.disabled = false;
      sendBtn.disabled = false;
      input.focus();
      messages.scrollTop = messages.scrollHeight;
    }
  });
})();
