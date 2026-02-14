import { Timestamp } from 'firebase/firestore';

export interface Content {
  id?: string;
  title: string;
  description?: string;
  collectionId: string;
  collection: string;
  collectionNum: number;
  author: string;
  genre: string[];
  tagLine: string;
  length: number;
  key: string;
  mode: 'reading' | 'watching';
  num: number;
  synopsis: string;
  thumbnail: string;
  rating: number;
  reviews: number;
  totalRatings: number;
  totalViews: number;
  totalCompletions: number;
  status: 'draft' | 'published' | 'archived';
  package: 'free' | 'premium' | 'subscription';
  categoryId: string;
  categoryName: string;
  contentUrl: string;
  uploadedAt: Timestamp;
  updatedAt: Timestamp;
  publishedAt?: Timestamp;
  metadata?: Record<string, any>;
  viewerIds: string[];
}

export interface Collection {
  id?: string;
  author: string;
  count: number;
  createdAt: Timestamp;
  genre: string[];
  name: string;
  type: string;
  mode: 'reading' | 'watching';
}

export interface ContentProgress {
  id: string;
  thumbnail: string;
  title: string;
  length: number;
  position: number;
  status: 'in_progress' | 'completed';
  completions?: number;
  lastRead?: any;
  content?: Content | null;
  mode: 'reading' | 'watching';
}
