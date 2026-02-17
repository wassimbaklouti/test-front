export interface Product {
  id: number;
  name: string;
  quantity: string;
  price: number;
  // category might be returned as object depending on your entity JSON
  category?: any;
  imageUrl?: string;
}

export interface ProductRequest {
  name: string;
  quantity: string;
  price: number;
  categoryId: number;
  file?: File | null;
}