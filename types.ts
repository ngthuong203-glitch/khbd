export interface LessonPlanData {
  bookSet: string;
  subject: string;
  grade: string;
  sgkFile: File[];
  ycddFile: File[];
  plan5512File: File[];
}

export interface LessonPlanGenerationData {
  bookSet: string;
  subject: string;
  grade: string;
  sgkFiles: Array<{ content: string; mimeType: string }>;
  ycddContents: string[];
  plan5512Contents: string[];
}
