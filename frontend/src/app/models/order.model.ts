export interface Order {
  _id: string;
  buyer_id: string;
  buyer_name?: string;
  seller_id: string;
  seller_name?: string;
  product_id?: string;
  product_name?: string;
  gig_id?: string;
  gig_title?: string;
  amount: number;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
}
