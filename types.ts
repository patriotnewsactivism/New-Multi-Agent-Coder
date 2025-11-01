export type Role = 'user' | 'agent';

export interface Message {
  id: string;
  role: Role;
  content: string;
  plan?: string;
  code?: string;
  review?: string;
}
