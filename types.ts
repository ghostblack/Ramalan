
export interface PredictionResult {
  zodiac: string;
  shio: string;
  weton_vibe: string;
  prediction_overall: string;
  love_detail: string;
  career_detail: string;
  finance_detail: string;
  health_detail: string;
  social_detail: string;
  lucky_numbers: string;
  lucky_colors: string;
  quarterly_forecast: {
    q1: string;
    q2: string;
    q3: string;
    q4: string;
  };
  khodam: string;
  lucky_charm: string;
  ultimate_quote: string;
}

export type AppStep = 'input' | 'loading' | 'result';

export interface UserInfo {
  name: string;
  birthDate: string;
}
