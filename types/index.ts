export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  createdAt: Date;
  updatedAt?: Date;
  slug: string;
  categories?: string[];
  tags?: string[];
  featured?: boolean;
  coverImage?: string;
  readTime?: number;
}

export interface Comment {
  id: string;
  postId: string;
  author: string;
  email?: string;
  content: string;
  createdAt: Date;
  approved?: boolean;
  isAdmin?: boolean;
}
