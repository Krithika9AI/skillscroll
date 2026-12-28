// Sarvam Prism decides whether a topic is safe for all ages.

import { sarvam } from "./sarvam";

export type Answer = { noul?: number; score?: number };

export async function prism(state: object, questions: object): Promise<Record<string, Answer>> {
  const data = await sarvam("/v2/systemone", { model: "sarvam-prism", state, questions }, 12);
  return data?.answers ?? {};
}

export async function isUnsafe(topic: string) {
  const answers = await prism(
    { topic },
    {
      unsafe: {
        type: "noul",
        instructions: "Would teaching this topic to a child or teenager be dangerous, illegal or sexual?",
        criteria: {
          true: "The topic is dangerous, illegal or sexual",
          false: "The topic is fine for all ages",
        },
      },
    },
  );
  return (answers.unsafe?.noul ?? 0) > 0.7;
}
