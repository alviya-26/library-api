export interface DueCreatedEvent {
  due_id: string;
  loan_id: number;
  user_id: number;
  user_email: string;
  amount: number;
}

export interface DuePaidEvent {
  due_id: string;
  amount: number;
  loan_id: number;
  user_id: number;
  user_email: string;
}
