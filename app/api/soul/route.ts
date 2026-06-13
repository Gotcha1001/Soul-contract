import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { answers, colorName, colorHex } = await req.json();

  const prompt = `You are a mystical soul guide. Based on these 5 answers, write a deeply personal Soul Contract — a poetic, powerful declaration of this person's soul mission and life purpose.

The chosen colour is ${colorName} (${colorHex}), which reflects their energy.

Their answers:
${answers.map((a: string, i: number) => `Q${i + 1}: ${a}`).join("\n\n")}

Respond ONLY with a JSON object, no markdown, no backticks:
{
  "title": "A short evocative title for their soul contract (5-8 words)",
  "scroll": "The full soul contract text (4-6 paragraphs, poetic and personal, using 'you' to address them directly)"
}`;

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
        messages: [{ role: "user", content: prompt }],
      }),
    },
  );

  const data = await response.json();
  console.log("OpenRouter response:", JSON.stringify(data, null, 2));

  const text = data.choices?.[0]?.message?.content || "";
  if (!text) {
    return NextResponse.json(
      { error: "No response", raw: data },
      { status: 500 },
    );
  }

  const clean = text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean);

  return NextResponse.json(parsed);
}
