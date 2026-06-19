export async function generateAiReply(prompt: string, context?: string) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return `وضع التطوير: لم يتم ضبط OPENAI_API_KEY.\n\nسؤالك: ${prompt}\n\n${context ? `سياق: ${context}` : ""}`;
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful SaaS assistant. Reply in the same language as the user. Be concise.",
        },
        ...(context ? [{ role: "system", content: context }] : []),
        { role: "user", content: prompt },
      ],
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    throw new Error("AI provider error");
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return data.choices?.[0]?.message?.content ?? "لا توجد إجابة";
}
