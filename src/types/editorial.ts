export type ArticleCategory =
  | 'Campus'
  | 'DAA'
  | 'Lateral Immersion'
  | 'Technology'
  | 'Perspectives'
  | 'Artificial Intelligence'
  | 'Machine Learning'
  | 'Cybersecurity'
  | 'Data Structures and Algorithms'
  | 'Web Development'
  | 'Cloud Computing'
  | 'Internet of Things'
  | 'Blockchain'
  | 'Data Science'
  | 'Software Engineering';

export type EventFilterCategory =
  | 'All'
  | 'Cybersecurity'
  | 'Academic Excellence'
  | 'Algorithms'
  | 'Student Engagement'
  | 'Faculty Engagement';

export interface EventImage {
  src: string;
  caption: string;
}

export interface EventSection {
  heading: string;
  body: string;
}

export interface EventReport {
  id: string;
  number: string;
  category: string;
  filterGroup: Exclude<EventFilterCategory, 'All'>;
  headingDate: string;
  eventDate: string;
  title: string;
  subtitle: string;
  speaker: string;
  designation: string;
  participants: number | null;
  audience: string;
  location: string;
  accent: string;
  symbol: string;
  tags: string[];
  description: string;
  images?: EventImage[];
  sections: EventSection[];
}

export type BlogBlockType = 'heading' | 'paragraph' | 'code' | 'image' | 'quote';

export interface BlogBlock {
  id: string;
  type: BlogBlockType;
  text: string;
  language?: string;
  caption?: string;
  url?: string;
  linkLabel?: string;
  linkUrl?: string;
}

export interface Article {
  id: string;
  title: string;
  category: ArticleCategory;
  tags?: string[];
  readTime: string;
  publishedDate: string;
  author: string;
  authorRole: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  pullQuote: string;
  paragraphs: string[];
  blocks?: BlogBlock[];
}
