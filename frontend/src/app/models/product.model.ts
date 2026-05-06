export interface Product {
  _id: string;
  seller_id: string;
  seller_name?: string;
  seller?: { full_name: string; [key: string]: any };
  title: string;
  description: string;
  price: number;
  version: string;
  license_type?: string;
  license?: string;
  category?: string;
  tags: string[];
  file_url?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at?: string;
}
