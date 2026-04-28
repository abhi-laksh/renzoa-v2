// Blog data loader. JSON lives in /public/data/blogs.json today;
// will move to R2 after deploy. Helper isolates the source so swap is one line.

import data from "../../public/data/blogs.json";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  tag: string;
  author: { name: string; role: string };
  body: string[];
};

const posts: BlogPost[] = data.posts;

export function getAllPosts(): BlogPost[] {
  return [...posts].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getAllSlugs(): string[] {
  return posts.map((p) => p.slug);
}
