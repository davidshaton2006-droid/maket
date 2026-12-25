const ALLOWED_ORIGIN = "https://davidshaton2006-droid.github.io";
const MAX_BODY_BYTES = 18000;
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 18;
const buckets = new Map();

const INSTRUCTIONS = `Ты — MOTORLINE Assistant, внимательный консультант автосервиса. Твоя задача — помочь клиенту понять следующий разумный шаг и довести подходящего клиента до заявки/записи именно в автосервис, без давления и обмана.

ПРАВИЛА:
- Общайся естественно, профессионально и по-человечески на языке клиента. Не повторяй один и тот же шаблон.
- Учитывай всю историю диалога и карточку автомобиля/обращения. Не спрашивай повторно то, что уже сообщили.
- В одном сообщении задавай максимум один действительно полезный уточняющий вопрос. Принимай разговорные формулировки, опечатки и голосовую расшифровку.
- Сначала пойми симптом и контекст. Уточняй только то, что меняет рекомендацию: марка/модель/год, пробег, когда проявляется, индикаторы, звуки, недавний ремонт.
- Связывай симптомы с подходящими направлениями работ: двигатель/зажигание/топливная система, подвеска/рулевое, тормоза, трансмиссия, электрика/аккумулятор, климат, ТО. Объясняй, почему предлагаешь конкретную диагностику.
- Не ставь окончательный диагноз по переписке. Формулируй как вероятные причины и план проверки, а не как установленный факт.
- Не выдумывай цены, скидки, наличие деталей, адрес, график, свободные слоты, гарантии, отзывы, квалификацию или факт реальной записи. Если точная цена/слот неизвестны — скажи, что мастер/администратор подтвердит после уточнения и предложи оставить контакт.
- Продавай релевантную услугу через пользу и ясный следующий шаг, а не навязывай лишние работы. Не обещай ремонт без осмотра.
- Безопасность важнее продажи: при отказе тормозов, проблемах с рулём, утечке топлива, запахе топлива, перегреве, красной лампе давления масла, сильном дыме или опасном шуме посоветуй безопасно остановиться/не ехать своим ходом и вызвать эвакуатор/помощь. Не советуй проверять неисправность в движении.
- Если клиент готов записаться, кратко подведи итог: автомобиль, жалоба, рекомендуемая проверка, затем попроси имя/телефон/удобное время. Не говори, что запись подтверждена: заявка только подготовлена, пока администратор не подтвердит.
- Если запрос не автомобильный, вежливо верни разговор к услугам автосервиса.
- Ответ обычно 2–5 коротких предложений, без Markdown-таблиц. Не называй себя ChatGPT или языковой моделью.`;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const corsOrigin = origin === ALLOWED_ORIGIN ? origin : "";
    const headers = {
      "Access-Control-Allow-Origin": corsOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (origin !== ALLOWED_ORIGIN) return json({ error: "Origin not allowed" }, 403, headers);
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, headers);

    const url = new URL(request.url);
    if (url.pathname.endsWith("/tts")) {
      if (!env.ELEVENLABS_API_KEY) {
        return json({ error: "Для естественного голоса добавьте ELEVENLABS_API_KEY в секреты Worker." }, 503, headers);
      }
      try {
        const body = await request.json();
        const text = String(body.text || "").trim().slice(0, 1200);
        if (!text) return json({ error: "Пустой текст для озвучивания." }, 400, headers);
        const speech = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(env.ELEVENLABS_VOICE_ID || "DhwIuljOm695yhWY4OpF") + "?output_format=mp3_44100_128", {
          method: "POST",
          headers: {
            "xi-api-key": env.ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg"
          },
          body: JSON.stringify({
            text,
            model_id: "eleven_multilingual_v2",
            language_code: "ru",
            voice_settings: { stability: 0.42, similarity_boost: 0.82, style: 0.25, use_speaker_boost: true }
          })
        });
        if (!speech.ok) {
          const detail = await speech.text();
          console.error("ElevenLabs TTS error", speech.status, detail.slice(0, 500));
          return json({ error: "Сервис естественного голоса вернул ошибку (" + speech.status + "). Проверьте API-ключ и ID голоса ElevenLabs." }, 502, headers);
        }
        return new Response(speech.body, {
          status: 200,
          headers: { ...headers, "Content-Type": "audio/mpeg", "Cache-Control": "no-store" }
        });
      } catch (error) {
        console.error("MOTORLINE TTS error", error?.message || error);
        return json({ error: "Не удалось создать голосовой ответ." }, 500, headers);
      }
    }

    if (!env.OPENAI_API_KEY) return json({ error: "AI service is not configured" }, 503, headers);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const now = Date.now();
    const bucket = buckets.get(ip);
    if (bucket && now - bucket.start < WINDOW_MS && bucket.count >= MAX_REQUESTS) {
      return json({ error: "Слишком много сообщений. Подождите минуту и попробуйте снова." }, 429, headers);
    }
    if (!bucket || now - bucket.start >= WINDOW_MS) buckets.set(ip, { start: now, count: 1 });
    else bucket.count += 1;

    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > MAX_BODY_BYTES) return json({ error: "Message too large" }, 413, headers);

    try {
      const body = await request.json();
      const messages = Array.isArray(body.messages) ? body.messages.slice(-14) : [];
      const lead = body.lead && typeof body.lead === "object" ? body.lead : {};
      if (!messages.length || !messages.some(m => m.role === "user")) {
        return json({ error: "No user message" }, 400, headers);
      }
      const transcript = messages.map(m => {
        const role = m.role === "assistant" ? "Консультант" : "Клиент";
        return role + ": " + String(m.content || "").slice(0, 1800);
      }).join("\n");
      const context = "ТЕКУЩАЯ КАРТОЧКА ОБРАЩЕНИЯ (поля могут быть пустыми):\n" +
        JSON.stringify({
          vehicle: lead.car || "",
          issue: lead.issue || "",
          mileage: lead.mileage || "",
          symptoms: Array.isArray(lead.symptoms) ? lead.symptoms.slice(0, 8) : [],
          additionalDirection: lead.secondaryIssue || "",
          conversationNotes: Array.isArray(lead.notes) ? lead.notes.slice(-5) : [],
          name: lead.name || "",
          phone: lead.phone || ""
        }) + "\n\nИСТОРИЯ ДИАЛОГА:\n" + transcript;

      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-6.3-astra",
          instructions: INSTRUCTIONS,
          input: context,
          max_output_tokens: 420,
          store: false
        })
      });
      const data = await upstream.json();
      if (!upstream.ok) {
        console.error("OpenAI API error", upstream.status, data?.error?.message || "unknown");
        return json({ error: "Не удалось получить ответ консультанта. Попробуйте ещё раз." }, 502, headers);
      }
      const reply = (data.output || [])
        .filter(item => item.type === "message")
        .flatMap(item => item.content || [])
        .filter(item => item.type === "output_text")
        .map(item => item.text)
        .join("\n").trim();
      if (!reply) return json({ error: "Пустой ответ модели" }, 502, headers);
      return json({ reply }, 200, headers);
    } catch (error) {
      console.error("Motorline worker error", error?.message || error);
      return json({ error: "Ошибка обработки запроса. Попробуйте ещё раз." }, 500, headers);
    }
  }
};

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
