export interface Gig {
  _id: string;
  freelancer_id: string;
  freelancer_name?: string;
  freelancer?: { full_name: string; [key: string]: any };
  title: string;
  description: string;
  price: number;
  tags: string[];
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at?: string;
  category?: string;
}
