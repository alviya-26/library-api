export interface LoanOverdueEvent {
  loan_id: number;
  user_id: number;
  user_email: string;
  overdue_days: number;
  due_date: string;
  return_date: string;
}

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

export interface DuePaymentEvent {
  due_id: string;
  user_id: number;
}