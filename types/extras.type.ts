import { Timestamp } from 'firebase/firestore';

export interface Review {
  id: string;
  created_at: Timestamp;
  image: string;
  rating: number;
  reviewText: string;
  reviewer: string;
  helpfulVote: number;
  userId: string;
}

export interface ReviewPayload {
  contentId: string;
  rating: number;
  comment: string;
  isEditing?: boolean;
}
