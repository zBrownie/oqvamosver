export interface FormData {
  name: string;
  email: string;
}
export interface FormErrors {
  name?: string;
  email?: string;
}

export type Step =
  | "welcome"
  | "name"
  | "email"
  | "password"
  | "review"
  | "success";
