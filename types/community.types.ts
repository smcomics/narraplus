export interface User {
  id: string;
  name: string;
  avatar?: string;
  isVerified?: boolean;
}

export interface Post {
  id: string;
  userId: string;
  author: User;
  content: string;
  media?: PostMedia[];
  likes: string[];
  totalComments: number;
  comments?: Comment[];
  shares: number;
  allowInteractions?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PostMedia {
  id: string;
  type: 'image' | 'video';
  uri: string;
  thumbnail?: string;
  width?: number;
  height?: number;
}

export interface Comment {
  id: string;
  userId: string;
  user: User;
  content: string;
  likes: string[];
  postId: string;
  createdAt: Date;
  replies?: Comment[];
  parentCommentId?: string;
}

export interface CreatePostData {
  content: string;
  media?: PostMedia[];
  allowInteractions?: boolean;
}

export interface LikePostData {
  postId: string;
  userId: string;
}

export interface CreateCommentData {
  postId: string;
  content: string;
  parentCommentId?: string;
}

export interface ReportContentData {
  targetType: 'post' | 'comment' | 'user';
  targetId: string;
  postId?: string;
  ownerUserId?: string;
  reason: string;
}
