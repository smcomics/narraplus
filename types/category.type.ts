import { Timestamp } from 'firebase/firestore';
import { Content } from './content.type';

export interface Category {
  id: string;
  name: string;
  icon: string;
  description?: string;
  mode: 'reading' | 'watching';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CategoryWithContent {
  category: Category;
  contents: Content[];
  loading: boolean;
  error?: string;
}
