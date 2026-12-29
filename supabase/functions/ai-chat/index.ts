// Supabase Edge Function: ai-chat
// 作用：接收前端 { messages, temperature }，用服务端 Secrets 中的 DEEPSEEK_API_KEY 调用 DeepSeek，返回文本。
// 注意：Key 只存在于 Supabase Secrets，不写死在代码里，也不下发到浏览器。

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ ok: false, error: "只支持 POST" }, 405);
  }

  try {
    const { messages, temperature } = await req.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return json({ ok: false, error: "messages 必须是非空数组" }, 400);
    }

    const apiKey = Deno.env.get("DEEPSEEK_API_KEY");
    if (!apiKey) {
      return json({ ok: false, error: "服务端未配置 DEEPSEEK_API_KEY" }, 500);
    }

    const resp = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages,
        temperature: typeof temperature === "number" ? temperature : 0.3,
        max_tokens: 3000,
        stream: false,
      }),
      signal: AbortSignal.timeout(100_000),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return json(
        { ok: false, error: `DeepSeek ${resp.status}: ${errText.slice(0, 300)}` },
        502,
      );
    }

    const data = await resp.json();
    const content: string = data?.choices?.[0]?.message?.content ?? "";

    if (!content) {
      return json({ ok: false, error: "模型返回空内容" }, 502);
    }

    return json({ ok: true, content, usage: data?.usage ?? null });
  } catch (e) {
    return json({ ok: false, error: (e as Error).message }, 500);
  }
});
