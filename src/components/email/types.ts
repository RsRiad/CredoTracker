export interface Recipient {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  type: "employee" | "intern" | "custom";
}

export interface EmailLog {
  id: string;
  from_email: string;
  to_emails: string[];
  subject: string;
  template_name: string | null;
  status: string;
  created_at: string;
  sent_by_name: string;
}
