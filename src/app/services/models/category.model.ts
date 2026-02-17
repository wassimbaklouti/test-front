export interface Category {
  id: number;
  name: string;
  imageUrl?: string;
  file?: File | null;
}

export interface CategoryRequest {
  name: string;
  file?: File | null;
}
