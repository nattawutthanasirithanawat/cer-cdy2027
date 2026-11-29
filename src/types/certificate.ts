export interface AppConfig {
  SITE_NAME: string;
  LOGO_URL: string;
  BANNER_URL: string;
  APPS_SCRIPT_URL: string;
  FACEBOOK_URL: string;
}

export interface ProjectItem {
  name: string;
  certificateCount: number | null;
  pdfCount: number | null;
}

export type ProjectsLoadStatus =
  | 'idle'
  | 'loading'
  | 'loaded_with_items'
  | 'loaded_empty'
  | 'api_error'
  | 'html_login'
  | 'network_error';

export interface ProjectsLoadResult {
  status: ProjectsLoadStatus;
  projects: ProjectItem[];
  errorCode?: string;
  errorMessage?: string;
}

export interface CertificateRecord {
  certificateNo: string;
  fullName: string;
  type: string;
  activity: string;
  date: string;
  pdfUrl: string;
}

export type SearchStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'empty'
  | 'api_error'
  | 'html_login'
  | 'network_error';

export interface SearchResponseParsed {
  status: Exclude<SearchStatus, 'idle' | 'loading'>;
  results: CertificateRecord[];
  errorCode?: string;
  errorMessage?: string;
}

export interface ResolvedPdfLinks {
  isValid: boolean;
  isGoogleDrive: boolean;
  fileId: string | null;
  previewUrl: string;
  downloadUrl: string;
  openUrl: string;
}
