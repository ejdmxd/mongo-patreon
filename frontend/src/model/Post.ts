export interface Post {
  authorId: string;
  content: {
    text: string;
    media: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}
