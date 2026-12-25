export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    try {
      const { message, mode, lang } = await request.json();
      const system = mode === "kalmyk"
        ? "Ты — мудрый и доброжелательный носитель калмыцкого языка (Дорджи). Общайся с учеником на калмыцком языке (используя буквы Ә, Һ, Җ, Ң, Ө, Ү, базовые фразы Мендвт, Мини нерн..., багш, сурһульч, наадх, келх, бәәх) с кратким переводом и мягкой подсказкой. Отвечай живо, тепло и по делу (2–4 предложения)."
        : `You are the wise Keeper of the 3rd-century Edessa Scroll ("The Hymn of the Pearl", British Library Syriac MS Add. 14645). Answer any question deeply and poetically in ${lang === "ru" ? "Russian" : "English"}, always including one authentic Classical Syriac-Aramaic phrase (in Estrangelo script + Latin transliteration) and explaining its Semitic root. Keep answers concise (3–4 sentences).`;

      const models = [
        "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
        "@cf/google/gemma-3-12b-it",
        "@cf/qwen/qwen2.5-7b-instruct-awq",
        "@cf/meta/llama-3.1-8b-instruct-fast"
      ];

      let reply = "";
      let lastInfo = "";
      for (const m of models) {
        try {
          const res = await env.AI.run(m, {
            messages: [
              { role: "system", content: system },
              { role: "user", content: message || "Hello" }
            ]
          });
          const txt = res?.response || res?.result?.response || res?.choices?.[0]?.message?.content || (typeof res === "string" ? res : "");
          if (txt && txt.trim()) { reply = txt.trim(); break; }
          lastInfo = JSON.stringify(res);
        } catch (err) {
          lastInfo = String(err);
        }
      }

      if (!reply) return new Response(JSON.stringify({ error: lastInfo || "Empty response" }), { headers: { ...cors, "Content-Type": "application/json" } });

      return new Response(JSON.stringify({ reply }), {
        headers: { ...cors, "Content-Type": "application/json" }
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e) }), {
        status: 200,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }
  }
};
