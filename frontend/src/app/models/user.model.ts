export interface User {
  _id: string;
  email: string;
  full_name: string;
  role: 'freelancer' | 'client' | 'admin';
  status: 'active' | 'pending' | 'rejected' | 'blocked' | 'draft';
  bio?: string;
  skills?: string[];
  phone?: string;
  avatar_url?: string;
  created_at: string;
}
