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

      const aiRes = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
        messages: [
          { role: "system", content: system },
          { role: "user", content: message || "Hello" }
        ]
      });

      return new Response(JSON.stringify({ reply: aiRes.response }), {
        headers: { ...cors, "Content-Type": "application/json" }
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: e.message }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }
  }
};
