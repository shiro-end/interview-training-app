type Level = "junior" | "middle" | "senior";
type PersonalityType = "honest" | "nervous" | "overconfident" | "quiet";

interface MockResponseContext {
  level: Level;
  personalityType: PersonalityType;
  question: string;
  candidateName: string;
  skills: string[];
  yearsOfExperience: number;
  selfIntroduction: string;
}

const prefixByPersonality: Record<PersonalityType, string[]> = {
  honest: ["", "", ""],
  nervous: ["あの...、えっと、", "すみません、少し緊張しているんですが、", "え、えーと...、"],
  overconfident: ["もちろんです！", "はい、それは得意分野です。", "当然ですが、"],
  quiet: ["...はい。", "そうですね。", ""],
};

const qualityByLevel: Record<Level, "low" | "medium" | "high"> = {
  junior: "low",
  middle: "medium",
  senior: "high",
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildSelfIntroResponse(ctx: MockResponseContext): string {
  const prefix = pickRandom(prefixByPersonality[ctx.personalityType]);
  const quality = qualityByLevel[ctx.level];

  if (quality === "low") {
    return `${prefix}はい、${ctx.candidateName}と申します。${ctx.yearsOfExperience}年ほど開発の仕事をしています。${ctx.skills.length > 0 ? `主に${ctx.skills.slice(0, 2).join("や")}を使っています。` : ""}よろしくお願いします。`;
  } else if (quality === "medium") {
    return `${prefix}${ctx.candidateName}と申します。${ctx.yearsOfExperience}年間のソフトウェア開発経験があり、${ctx.skills.length > 0 ? `特に${ctx.skills.join("、")}を中心に` : ""}業務に取り組んでまいりました。${ctx.selfIntroduction ? ctx.selfIntroduction : ""}本日はよろしくお願いいたします。`;
  } else {
    return `${prefix}${ctx.candidateName}と申します。${ctx.yearsOfExperience}年間のソフトウェア開発において、${ctx.skills.length > 0 ? `${ctx.skills.join("、")}等` : "様々な技術"}を活用し、プロジェクトのリード経験も複数ございます。${ctx.selfIntroduction ? ctx.selfIntroduction : "技術的なリーダーシップと品質の向上に注力してきました。"}本日はどうぞよろしくお願いいたします。`;
  }
}

function buildStrengthResponse(ctx: MockResponseContext): string {
  const prefix = pickRandom(prefixByPersonality[ctx.personalityType]);
  const quality = qualityByLevel[ctx.level];
  const skills = ctx.skills.length > 0 ? ctx.skills : ["プログラミング"];

  if (quality === "low") {
    return `${prefix}えっと、コードを書くのが好きなので、そこが強みかなと思います。${skills[0]}は割と得意です。`;
  } else if (quality === "medium") {
    return `${prefix}私の強みは問題解決能力と${skills.slice(0, 2).join("・")}の技術力です。課題に直面した際に、落ち着いて原因を特定し、適切な解決策を選択することが得意です。`;
  } else {
    return `${prefix}技術面では${skills.join("・")}において深い知識と実践経験があります。また、チームのメンタリングや技術的負債の解消など、組織全体の生産性向上に貢献してきた点が私の強みです。具体的には〇〇プロジェクトで...といった実績があります。`;
  }
}

function buildWeaknessResponse(ctx: MockResponseContext): string {
  const prefix = pickRandom(prefixByPersonality[ctx.personalityType]);
  const quality = qualityByLevel[ctx.level];

  if (quality === "low") {
    return `${prefix}うーん、ちょっと飽きっぽいところがあるかもしれません。でも、仕事はちゃんとやります。`;
  } else if (quality === "medium") {
    return `${prefix}完璧主義な面があり、時に細部にこだわりすぎることがあります。ただ、スプリントの締め切りを意識することで、適切なタイミングでリリースすることを心がけています。`;
  } else {
    return `${prefix}以前は全て自分で抱え込もうとする傾向がありましたが、それがチームのボトルネックになると気づいてからは、適切な委任と情報共有を意識するようになりました。今では定期的なレビューセッションを設けて改善しています。`;
  }
}

function buildGenericResponse(ctx: MockResponseContext): string {
  const prefix = pickRandom(prefixByPersonality[ctx.personalityType]);
  const quality = qualityByLevel[ctx.level];
  const q = ctx.question.toLowerCase();

  if (quality === "low") {
    const responses = [
      `${prefix}そうですね...正直よく分からないんですが、やってみれば何とかなると思います。`,
      `${prefix}ちょっとその分野は詳しくないですが、調べながらやると思います。`,
      `${prefix}うーん、難しい質問ですね。とりあえず頑張ります。`,
    ];
    return pickRandom(responses);
  } else if (quality === "medium") {
    const responses = [
      `${prefix}おっしゃる通りで、その点については${ctx.skills[0] || "技術"}を活用してアプローチしたいと考えています。以前のプロジェクトでも同様の課題に取り組んだ経験があります。`,
      `${prefix}ご質問ありがとうございます。私の場合は、まず状況を整理してから優先順位をつけて対応するようにしています。チームメンバーとのコミュニケーションも欠かせません。`,
      `${prefix}その観点は重要だと思います。実際の業務では、要件定義からテストまで一貫して品質を意識することで対応してきました。`,
    ];
    return pickRandom(responses);
  } else {
    const responses = [
      `${prefix}非常に重要な観点です。私の${ctx.yearsOfExperience}年の経験から申し上げると、そのような状況では技術的な側面だけでなく、ビジネスインパクトを考慮した意思決定が重要です。例えば以前のプロジェクトでは...という判断をして成果を出しました。`,
      `${prefix}その問題については複数のアプローチが考えられます。トレードオフを整理すると...という観点から、最終的には${ctx.skills[0] || "適切な技術"}を選択するのが合理的だと思います。実際に同様の判断を行った実績もございます。`,
      `${prefix}素晴らしい質問です。この領域では業界のベストプラクティスとして...が推奨されており、私自身もその方針で取り組んでいます。ただし状況によって柔軟に対応することも必要で、その判断基準についてもお話しできます。`,
    ];
    return pickRandom(responses);
  }
}

export function generateMockResponse(ctx: MockResponseContext): string {
  const q = ctx.question.toLowerCase();

  if (
    q.includes("自己紹介") ||
    q.includes("教えてください") && q.includes("自分") ||
    q.includes("あなたについて")
  ) {
    return buildSelfIntroResponse(ctx);
  }

  if (q.includes("強み") || q.includes("得意")) {
    return buildStrengthResponse(ctx);
  }

  if (q.includes("弱み") || q.includes("苦手") || q.includes("課題")) {
    return buildWeaknessResponse(ctx);
  }

  return buildGenericResponse(ctx);
}

interface FeedbackContext {
  candidateName: string;
  level: Level;
  messages: Array<{ role: string; content: string }>;
}

export function generateMockFeedback(ctx: FeedbackContext) {
  const interviewerMessages = ctx.messages.filter((m) => m.role === "interviewer");
  const questionCount = interviewerMessages.length;

  const levelScores: Record<Level, number> = { junior: 3, middle: 3.5, senior: 4 };
  const baseScore = levelScores[ctx.level];
  const score = Math.min(5, Math.max(1, baseScore + (Math.random() * 1 - 0.5)));
  const overallScore = Math.round(score * 10) / 10;

  const strengths = [
    "候補者のスキルセットや経験を引き出す質問ができていました",
    "面接の流れが自然でリラックスした雰囲気を作れていました",
  ];

  if (questionCount >= 3) {
    strengths.push("複数の観点から候補者を評価しようとしている点が良いです");
  }

  const improvements = [
    "STAR法（状況・課題・行動・結果）を意識した質問でより具体的なエピソードを引き出しましょう",
    "候補者の回答に対してフォローアップ質問を加えると、より深い評価が可能です",
  ];

  if (questionCount < 3) {
    improvements.push("質問の数をもう少し増やすと、より総合的な評価ができます");
  }

  const questionAnalysis = interviewerMessages.slice(0, 5).map((msg) => {
    const q = msg.content;
    const rating: "excellent" | "good" | "needs_improvement" =
      q.length > 30
        ? pickRandom(["excellent", "good"] as const)
        : pickRandom(["good", "needs_improvement"] as const);

    const assessments: Record<string, string> = {
      excellent: "具体的で明確な質問で、候補者の能力を効果的に評価できています",
      good: "適切な質問ですが、さらに具体例を求めると良いでしょう",
      needs_improvement: "もう少し具体的な状況や期待する回答のイメージを持って質問するとより効果的です",
    };

    return {
      question: q,
      assessment: assessments[rating],
      rating,
      highlight: false,
      issueType: null,
      candidateResponse: null,
      suggestedQuestion: null,
      insight: null,
    };
  });

  return {
    sessionId: "",
    overallScore,
    summary: `${ctx.candidateName}さんへの面接において、全体的に${overallScore >= 4 ? "良好な" : overallScore >= 3 ? "標準的な" : "改善の余地がある"}面接進行でした。${questionCount}つの質問を通じて候補者の${ctx.level === "senior" ? "シニアレベルとしての" : ctx.level === "middle" ? "ミドルレベルとしての" : "ジュニアレベルとしての"}能力を評価しました。`,
    strengths,
    improvements,
    questionAnalysis,
  };
}
