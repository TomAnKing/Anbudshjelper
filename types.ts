export interface UploadedFile {
  id: string;
  name: string;
  data: string; // base64 data URL
  mimeType: string;
}

export enum Page {
  Home = 'HOME',
  Settings = 'SETTINGS',
}

declare global {
  interface Window {
    mammoth: any;
    docx: any;
  }
}
