export interface Offer {
  _id: string;
  client_id: string;
  client_name?: string;
  client?: { full_name: string; [key: string]: any };
  title: string;
  description: string;
  budget: number;
  deadline: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  proposal_count?: number;
  proposals?: any[];
  created_at: string;
  updated_at?: string;
}
