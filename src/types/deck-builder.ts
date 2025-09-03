export interface ContentSource {
  id: string;
  type: 'paste' | 'file' | 'url';
  content?: string;
  file?: File;
  url?: string;
  name?: string;
  status: 'pending' | 'processing' | 'success' | 'error';
  error?: string;
}

export interface EstimatorData {
  language: string;
  subject: string;
  contentLength: number;
  projectedCards: number;
  hasWarning: boolean;
}
