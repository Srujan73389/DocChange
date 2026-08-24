export type ToolType = 
  | 'jpg-to-pdf'
  | 'png-to-pdf'
  | 'word-to-pdf'
  | 'excel-to-pdf'
  | 'ppt-to-pdf'
  | 'html-to-pdf'
  | 'url-to-pdf'
  | 'image-scanner'
  | 'batch-zip-converter'
  | 'pdf-to-jpg'
  | 'pdf-to-word'
  | 'pdf-to-excel'
  | 'pdf-to-ppt'
  | 'pdf-to-pdfa'
  | 'pdf-merge'
  | 'pdf-split'
  | 'pdf-compress'
  | 'pdf-rotate'
  | 'pdf-watermark'
  | 'pdf-protect'
  | 'pdf-remove-pages'
  | 'pdf-add-pages'
  | 'pdf-signature'
  | 'pdf-redact'
  | 'ai-suite'
  | 'ai-compare';

export interface ExtractedTable {
  page: number;
  table_index: number;
  headers: string[];
  rows: string[][];
}

export interface KeyInformation {
  document_purpose: string;
  entities: string[];
  key_metrics: string[];
  action_items: string[];
}

export interface DocumentInsights {
  word_count: number;
  char_count: number;
  estimated_reading_time_minutes: number;
  insights: string;
}

export interface RiskAnalysis {
  risk_score: number;
  risk_label: string;
  sentiment: string;
  flags: string[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface PodcastDialogue {
  speaker: string;
  text: string;
}

export interface AIContentScore {
  score: number;
  verdict: string;
  human_prob: number;
  ai_prob: number;
  breakdown: string[];
}

export interface VendorExpense {
  vendor: string;
  amount: number;
  percent: number;
}

export interface CategoryExpense {
  category: string;
  amount: number;
}

export interface ExpenseAnalytics {
  total_spent: number;
  currency: string;
  tax_total: number;
  vendor_breakdown: VendorExpense[];
  category_breakdown: CategoryExpense[];
}

export interface AIProcessResponse {
  filename: string;
  document_type: string;
  extracted_text: string;
  extracted_tables: ExtractedTable[];
  short_summary: string;
  detailed_summary: string;
  key_information: KeyInformation;
  insights: DocumentInsights;
  risk_analysis?: RiskAnalysis;
  quiz_questions?: QuizQuestion[];
  topic_tags?: string[];
  podcast_dialogue?: PodcastDialogue[];
  ai_content_score?: AIContentScore;
  expense_analytics?: ExpenseAnalytics;
}

export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

export interface DocumentDiffResponse {
  similarity_score: number;
  key_differences: string[];
  additions: string[];
  summary: string;
}
