import type {Post} from "@/model/Post.ts";

export interface Community {
  _id: string;
  name: string;
  description?: string;
  admins: string[];
  price: number;
  posts: Post[];
}
