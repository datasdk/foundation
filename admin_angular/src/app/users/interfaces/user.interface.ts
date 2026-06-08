export interface User {
  id?: number;
  uid?: string;
  username?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  email: string;
  image?: string;
  type?: string;
  active?: boolean;
  email_verified?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UserPayload {
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  email: string;
  password?: string;
  password_confirmation?: string;
  type?: string;
  image?: string;
  role?: string | number;
  invite?: boolean;
  send_activation?: boolean;
  email_verified?: boolean;
}
