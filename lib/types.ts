export type SubmissionStatus = "draft" | "received" | "in_progress" | "ready";

export type ProductType = "album" | "video";

export type Submission = {
  id: string;
  user_id: string | null;
  full_name: string;
  email: string | null;
  birth_year: number | null;
  location: string | null;
  product_type: ProductType;
  status: SubmissionStatus;
  created_at: string;
};

export type Photo = {
  id: string;
  user_id: string | null;
  submission_id: string;
  storage_url: string;
  caption: string | null;
  decade: string | null;
  created_at: string;
};

export type Memory = {
  id: string;
  user_id: string | null;
  submission_id: string;
  prompt: string;
  response: string;
  created_at: string;
};

export type AiDraft = {
  id: string;
  user_id: string | null;
  submission_id: string;
  field_name: string;
  generated_value: string;
  source: string;
  confidence: number | null;
  review_status: "unreviewed" | "approved" | "rejected";
  reviewed_at: string | null;
  created_at: string;
};

export type StatusLog = {
  id: string;
  user_id: string | null;
  submission_id: string;
  old_status: SubmissionStatus | null;
  new_status: SubmissionStatus;
  changed_by: string | null;
  created_at: string;
};

export type SubmissionWithRelations = Submission & {
  photos: Photo[];
  memories: Memory[];
  ai_drafts: AiDraft[];
  status_logs: StatusLog[];
};
