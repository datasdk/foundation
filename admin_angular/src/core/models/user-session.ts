export interface UserSession {
  user: AdminUser;
  token: string;
}

export interface AdminUser {
  id?: number;
  uid?: string;
  username?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  email?: string;
  image?: string;
  type?: string;
  active?: boolean;
  email_verified?: boolean;
  created_at?: string;
  updated_at?: string;
}
