export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({ ok: true, name: "Genesis AI", version: "0.1.0" });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      if (!env.OPENAI_API_KEY) {
        return Response.json({ error: "Server is missing its OPENAI_API_KEY secret." }, { status: 503 });
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return Response.json({ error: "Invalid JSON request." }, { status: 400 });
      }

      const messages = Array.isArray(body.messages) ? body.messages : [];
      if (!messages.length || messages.length > 20) {
        return Response.json({ error: "Send between 1 and 20 recent messages." }, { status: 400 });
      }

      const safeMessages = messages
        .filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
        .map(m => ({ role: m.role, content: m.content.slice(0, 6000) }));

      if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
        return Response.json({ error: "The last message must be from the user." }, { status: 400 });
      }

      const system = `You are Genesis AI, the user's personal AI project assistant.
Help with research, planning, learning and software development.
Be honest about uncertainty and never claim to have performed an action you did not perform.
You may propose code changes and plans, but do not claim you can run code, access accounts,
send messages, spend money, or change production systems unless a separately configured tool
actually does so. Before any consequential external action, ask for explicit approval.
For self-improvement, inspect and propose changes; require human review, tests and backups
before deployment. Give clear, practical steps suitable for a beginner using an Android phone.`;

      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.AI_MODEL || "gpt-6.3-astra",
          instructions: system,
          input: safeMessages,
          max_output_tokens: 1200
        })
      });

      const data = await response.json();
      if (!response.ok) {
        return Response.json({ error: data?.error?.message || "AI provider request failed." }, { status: response.status });
      }

      let answer = data.output_text;
      if (!answer && Array.isArray(data.output)) {
        answer = data.output.flatMap(item => item.content || [])
          .filter(part => part.type === "output_text")
          .map(part => part.text).join("\n");
      }
      return Response.json({ answer: answer || "I couldn't generate a text response." });
    }

    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Genesis AI is running. Open /", { headers: { "Content-Type": "text/plain" } });
  }
};
