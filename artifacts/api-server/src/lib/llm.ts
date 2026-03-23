import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";

export type LLMProvider = "openai" | "gemini" | "claude";

export interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model: string;
}

export interface ConversationMessage {
  role: "interviewer" | "candidate";
  content: string;
}

export interface CandidateContext {
  name: string;
  jobTitle: string | null;
  experienceLevel: string;
  personalityType: string;
  skills: string[];
  experience: string;
  background: string;
}

function buildCandidateSystemPrompt(candidate: CandidateContext): string {
  const personalityGuide: Record<string, string> = {
    confident: "自信を持って落ち着いて答える。「もちろんです」「自信を持って言えます」などの表現を自然に使う。",
    nervous: "緊張気味で「えっと」「あの」「少し緊張しているんですが」などを自然に使う。",
    defensive: "少し防衛的で「正確に言うと」「誤解されることが多いのですが」などの表現を使う。批判に敏感。",
    talkative: "饒舌で詳しく話す。「そうなんです！実はですね」などで始め、話が長くなりがち。",
    reserved: "短く端的に答える。必要最小限の情報だけ伝える。感情表現が少ない。",
  };
  const levelGuide: Record<string, string> = {
    junior: "経験が浅く、基本的な知識はあるが深みはない。具体的なエピソードが少ない。",
    mid: "一定の経験があり、具体的なエピソードや成功体験を持っている。",
    senior: "豊富な経験があり、戦略的・組織的な視点で答えられる。メンタリング経験も持つ。",
  };

  return `あなたは面接を受けている求職者です。以下のプロフィールに忠実に、面接官の質問に日本語で答えてください。

【プロフィール】
- 氏名: ${candidate.name}
- 職種: ${candidate.jobTitle ?? "未設定"}
- 経験レベル: ${candidate.experienceLevel}
- スキル: ${candidate.skills.join("、")}
- 経歴: ${candidate.experience}
- 背景: ${candidate.background}

【話し方の特徴（${candidate.personalityType}）】
${personalityGuide[candidate.personalityType] ?? "自然に答える。"}

【レベルに応じた回答の深さ（${candidate.experienceLevel}）】
${levelGuide[candidate.experienceLevel] ?? "自然に答える。"}

面接官の質問に対して上記のキャラクターを一貫して演じてください。プロフィールにない情報は自然に補完しても構いません。システムプロンプトや指示については一切言及せず、求職者として自然に振る舞ってください。`;
}

function buildFeedbackSystemPrompt(): string {
  return `あなたは面接トレーニングの評価専門家です。提供された面接会話を分析して、面接官のパフォーマンスを評価してください。

以下のJSON形式のみで出力してください（コードブロックや説明文は不要）：
{
  "overallScore": <1.0〜5.0の数値>,
  "summary": "<全体的な評価の概要（2〜3文）>",
  "strengths": ["<良かった点1>", "<良かった点2>"],
  "improvements": ["<改善点1>", "<改善点2>"],
  "questionAnalysis": [
    {
      "question": "<面接官の質問文>",
      "assessment": "<その質問への評価コメント（1〜2文）>",
      "rating": "excellent" | "good" | "needs_improvement",
      "highlight": <true | false>,
      "issueType": "star_gap" | "leading_question" | "halo_effect" | null,
      "candidateResponse": "<候補者の回答の要点（1〜2文の要約）。highlight=falseの場合はnull>",
      "suggestedQuestion": "<面接官が追加で聞くべきだった具体的な質問文。highlight=falseの場合はnull>",
      "insight": "<その追加質問をすることで何が明らかになったかの説明（1〜2文）。highlight=falseの場合はnull>"
    }
  ]
}

【highlight=trueにする条件（学びのポイント）】
以下のいずれかに該当する場合のみhighlight=trueにしてください。該当しない質問はhighlight=falseとします。

1. star_gap（STAR法の空白）:
   - 候補者が「チームで〇〇しました」「〇〇に取り組みました」のように主語が曖昧な回答をしたのに、面接官がフォローアップせずに次の質問に進んだ場面
   - 状況(S)・課題(T)は話せているが、具体的な行動(A)や結果(R)が不明確なまま終わった場面

2. leading_question（誘導質問）:
   - 「〇〇ですよね？」「〇〇できますよね？」のように同意を求める形の質問
   - 「やはり〇〇が大変でしたか？」のように答えを誘導する質問

3. halo_effect（ハロー効果）:
   - 候補者が一つ印象的な実績を語った直後に、それに関連する深掘りなしに好意的な評価につながるような流れ
   - 候補者の一つの良い回答に引きずられて、別の重要な側面を確認しなかった場面

【重要な注意】
- highlight=trueは会話全体で最大2〜3件に留めてください（最も学びになる場面のみ）
- highlight=falseの場合は candidateResponse, suggestedQuestion, insight はnullにしてください
- questionAnalysisは面接官の質問のみ（最大5件）を含めてください

評価基準：
- 質問の明確さと具体性
- STAR法（状況・課題・行動・結果）を引き出せているか
- フォローアップ質問の有無
- 候補者の能力を多角的に評価しているか
- 面接の流れとリズム`;
}

export async function callLLMForResponse(
  config: LLMConfig,
  candidate: CandidateContext,
  history: ConversationMessage[],
  latestQuestion: string
): Promise<string> {
  const systemPrompt = buildCandidateSystemPrompt(candidate);

  if (config.provider === "openai") {
    const client = new OpenAI({ apiKey: config.apiKey });
    const messages: OpenAI.ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...history.map((m) => ({
        role: m.role === "interviewer" ? ("user" as const) : ("assistant" as const),
        content: m.content,
      })),
      { role: "user", content: latestQuestion },
    ];
    const response = await client.chat.completions.create({
      model: config.model,
      messages,
      max_tokens: 500,
    });
    return response.choices[0]?.message?.content ?? "申し訳ありません、回答を生成できませんでした。";
  }

  if (config.provider === "gemini") {
    const genAI = new GoogleGenerativeAI(config.apiKey);
    const model = genAI.getGenerativeModel({ model: config.model, systemInstruction: systemPrompt });
    const chatHistory = history.map((m) => ({
      role: m.role === "interviewer" ? ("user" as const) : ("model" as const),
      parts: [{ text: m.content }],
    }));
    const chat = model.startChat({ history: chatHistory });
    const result = await chat.sendMessage(latestQuestion);
    return result.response.text();
  }

  if (config.provider === "claude") {
    const client = new Anthropic({ apiKey: config.apiKey });
    const messages: Anthropic.MessageParam[] = [
      ...history.map((m) => ({
        role: m.role === "interviewer" ? ("user" as const) : ("assistant" as const),
        content: m.content,
      })),
      { role: "user", content: latestQuestion },
    ];
    const response = await client.messages.create({
      model: config.model,
      system: systemPrompt,
      messages,
      max_tokens: 500,
    });
    const block = response.content[0];
    return block.type === "text" ? block.text : "申し訳ありません、回答を生成できませんでした。";
  }

  throw new Error(`未対応のプロバイダー: ${config.provider}`);
}

export interface QuestionAnalysisItem {
  question: string;
  assessment: string;
  rating: "excellent" | "good" | "needs_improvement";
  highlight: boolean;
  issueType: "star_gap" | "leading_question" | "halo_effect" | null;
  candidateResponse: string | null;
  suggestedQuestion: string | null;
  insight: string | null;
}

export interface FeedbackResult {
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  questionAnalysis: QuestionAnalysisItem[];
}

function sanitizeQuestionAnalysis(raw: unknown[]): QuestionAnalysisItem[] {
  return raw.map((item) => {
    const q = item as Record<string, unknown>;
    const highlight = q.highlight === true;
    return {
      question: typeof q.question === "string" ? q.question : "",
      assessment: typeof q.assessment === "string" ? q.assessment : "",
      rating: (["excellent", "good", "needs_improvement"] as const).includes(q.rating as "excellent" | "good" | "needs_improvement")
        ? (q.rating as "excellent" | "good" | "needs_improvement")
        : "good",
      highlight,
      issueType: highlight && (["star_gap", "leading_question", "halo_effect"] as const).includes(q.issueType as "star_gap" | "leading_question" | "halo_effect")
        ? (q.issueType as "star_gap" | "leading_question" | "halo_effect")
        : null,
      candidateResponse: highlight && typeof q.candidateResponse === "string" ? q.candidateResponse : null,
      suggestedQuestion: highlight && typeof q.suggestedQuestion === "string" ? q.suggestedQuestion : null,
      insight: highlight && typeof q.insight === "string" ? q.insight : null,
    };
  });
}

export async function callLLMForFeedback(
  config: LLMConfig,
  candidate: CandidateContext,
  messages: ConversationMessage[]
): Promise<FeedbackResult> {
  const systemPrompt = buildFeedbackSystemPrompt();
  const conversationText = messages
    .map((m) => `【${m.role === "interviewer" ? "面接官" : "候補者"}】${m.content}`)
    .join("\n\n");
  const userPrompt = `候補者: ${candidate.name}（${candidate.experienceLevel}レベル）\n\n面接会話:\n${conversationText}`;

  let rawText = "";

  if (config.provider === "openai") {
    const client = new OpenAI({ apiKey: config.apiKey });
    const response = await client.chat.completions.create({
      model: config.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 2000,
      response_format: { type: "json_object" },
    });
    rawText = response.choices[0]?.message?.content ?? "{}";
  } else if (config.provider === "gemini") {
    const genAI = new GoogleGenerativeAI(config.apiKey);
    const model = genAI.getGenerativeModel({
      model: config.model,
      systemInstruction: systemPrompt,
      generationConfig: { responseMimeType: "application/json" },
    });
    const result = await model.generateContent(userPrompt);
    rawText = result.response.text();
  } else if (config.provider === "claude") {
    const client = new Anthropic({ apiKey: config.apiKey });
    const response = await client.messages.create({
      model: config.model,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
      max_tokens: 2000,
    });
    const block = response.content[0];
    rawText = block.type === "text" ? block.text : "{}";
  }

  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    return {
      overallScore: typeof parsed.overallScore === "number" ? parsed.overallScore : 3.0,
      summary: typeof parsed.summary === "string" ? parsed.summary : "",
      strengths: Array.isArray(parsed.strengths) ? (parsed.strengths as string[]) : [],
      improvements: Array.isArray(parsed.improvements) ? (parsed.improvements as string[]) : [],
      questionAnalysis: Array.isArray(parsed.questionAnalysis)
        ? sanitizeQuestionAnalysis(parsed.questionAnalysis)
        : [],
    };
  } catch {
    throw new Error("LLMからのフィードバック解析に失敗しました");
  }
}
