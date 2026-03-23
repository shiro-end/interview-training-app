export type LLMSettings = {
  provider: string;
  key: string;
  model: string;
};

let _settings: LLMSettings | null = null;

export function setActiveLLMSettings(settings: LLMSettings | null) {
  _settings = settings;
}

export function getActiveLLMSettings(): LLMSettings | null {
  return _settings;
}
