export interface Proposal {
  _id: string;
  offer_id: string;
  offer_title?: string;
  offer?: any;
  freelancer_id: string;
  freelancer_name?: string;
  freelancer?: { full_name: string; [key: string]: any };
  amount: number;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
}
