export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  standard: string;
  stream?: string;
  combination?: string;
  bio?: string;
  photo?: string;
  institution?: string;
  subscription_tier?: string;
  subscription_expiry?: string;
}

export interface Paper {
  id: string;
  class: string;
  stream: string;
  combination?: string;
  subject: string;
  chapter: string;
  year: string;
  title: string;
  url: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface APIResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}
