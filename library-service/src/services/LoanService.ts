import { AppDataSource } from "../data-source.ts";
import { Loan } from "../entities/Loan.ts";
import { Logger } from '../utils/Logger.ts';
import { ensureDatabaseConnection } from "../utils/dbConnection.ts";
import { publishDuePaymentEvent, publishLoanOverdueEvent } from '../kafka/loanProducer.ts';
import type { DeepPartial } from 'typeorm';

// Define return type interface if you want to return additional metadata
export interface ReturnLoanResult {
  loan: Loan;
  isOverdue: boolean;
}

export class LoanService {

  private async resolveLoanRepository() {
    await ensureDatabaseConnection();
    return AppDataSource.getRepository(Loan);
  }

  // Check Loan by book_id
  public async checkIssuedBook(book_id: number): Promise<Loan | null> {
    Logger.debug(`LoanService: Checking if book issued`, {book_id});
    const loanRepository = await this.resolveLoanRepository();
    const loan = await loanRepository.findOne({
      where: { book: { book_id }, status: "Issued" },
      relations: { book: true, user: true },
    });
    Logger.debug(`LoanService: Issued book lookup completed`, { book_id, found: Boolean(loan) });
    return loan;
  }

  // POST: User and Book
  public async issueBook(user_id: number, book_id: number, issue_date: string, due_date: string): Promise<Loan> {
    Logger.debug(`LoanService: Issuing book`, { user_id, book_id });
    const loanRepository = await this.resolveLoanRepository();

    // const issueDate = new Date().toISOString().split('T')[0]!; // what is this function structure???
    // // ISO Date format: YYYY-MM-DDTHH:mm:ss.sssZ

    // const dueDate = addDays(new Date(issueDate), 30).toISOString().split('T')[0]!; // 30 days

    // TypeORM requires object references for foreign keys when creating
    // const newLoan = loanRepository.create({
    //   user: { user_id, } as User,
    //   book: { book_id,  } as Book,
    //   issue_date: issue_date,
    //   due_date: due_date,
    //   status: "Issued"
    // });

    // Explicitly type the payload using DeepPartial<Loan>
  const loanPayload: DeepPartial<Loan> = {
    user: { user_id }, // TypeScript knows 'user_id' is valid inside DeepPartial!
    book: { book_id },
    issue_date,
    due_date,
    status: "Issued",
  };
  
    const newLoan = loanRepository.create(loanPayload);
    
    const savedLoan = await loanRepository.save(newLoan);
    Logger.info(`LoanService: Book issued`, { loan_id: savedLoan.loan_id, user_id, book_id });
    return savedLoan;
  }

  // GET: ID
  public async getIssuedBook(loan_id: number): Promise<Loan | null> {
    Logger.debug(`LoanService: Fetching issued loan`, { loan_id });
    const loanRepository = await this.resolveLoanRepository();

    const loan = await loanRepository.findOne({
      where: { loan_id,  },
      relations: { book: true, user: true },
    });
    Logger.debug(`LoanService: Loan lookup completed`, { loan_id, found: Boolean(loan) });
    return loan;
  }

  // POST: ID (Return)
  public async returnIssuedBook(loan_id: number): Promise<ReturnLoanResult> {
    Logger.debug(`LoanService: Returning issued book`, { loan_id });
    const loanRepository = await this.resolveLoanRepository();

    const loan = await this.getIssuedBook(loan_id);

    if (!loan) {
      Logger.warn(`LoanService: Return rejected because loan was not found or already returned`, { loan_id });
      throw new Error('Issued loan not found or already returned');
    }

    const current_date = new Date().toISOString().split('T')[0]!;
    loan.returned_date = current_date;

    // Check if book is returned after due date
    if (current_date > loan.due_date) {
      const returnDateObj = new Date(current_date);
      const dueDateObj = new Date(loan.due_date);
      const diffTime = returnDateObj.getTime() - dueDateObj.getTime();
      const overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Transition state to AWAITING_PAYMENT instead of closing the loan
      loan.status = 'Awaiting_Payment';
      const updatedLoan = await loanRepository.save(loan);

      // Emit Kafka event to Payment Service to create Due
      await publishLoanOverdueEvent({
        loan_id: updatedLoan.loan_id,
        user_id: updatedLoan.user.user_id,
        user_email: updatedLoan.user.user_email,
        overdue_days: overdueDays,
        due_date: updatedLoan.due_date,
        return_date: current_date,
      });
      Logger.info(`LoanService: Overdue return recorded and payment event published`, { loan_id, overdueDays });
    
      return { loan: updatedLoan, isOverdue: true };
    }
    
    // On-time return branch: Close loan immediately
    loan.status = 'Returned';
    const updatedLoan = await loanRepository.save(loan);

    Logger.info(`LoanService: On-time return recorded`, { loan_id });
    return { loan: updatedLoan, isOverdue: false };
  }

  // POST: due pay
  public async payLoanDue(loanId: number): Promise<{ message: string; loan: Loan }> {
    Logger.debug(`LoanService: Initiating due payment for Loan ID`, { loanId });

    // Find loan record
    const loanRepository = await this.resolveLoanRepository();
    const loan = await loanRepository.findOne({
      where: { loan_id: loanId },
      relations: { user: true },
    });

    if (!loan) {
      Logger.warn(`LoanService: Due payment rejected because loan was not found`, { loanId });
      throw new Error("LOAN_NOT_FOUND");
    }

    if (loan.status !== "Awaiting_Payment") {
      Logger.warn(`LoanService: Due payment rejected because loan is not awaiting payment`, { loanId, status: loan.status });
      throw new Error("LOAN_NOT_AWAITING_PAYMENT");
    }

    if (!loan.due_id) {
      Logger.warn(`LoanService: Due payment rejected because due ID is missing`, { loanId });
      throw new Error("DUE_ID_NOT_ATTACHED");
    }

    await publishDuePaymentEvent({
      due_id: loan.due_id,
      user_id: loan.user.user_id
    });
    Logger.info(`LoanService: Due payment event published`, { loanId, due_id: loan.due_id });

    // // 2. Call Payment Service via HTTP Proxy
    // await processDuePaymentInPaymentService(loan.due_id, userToken);

    // // Note: We do NOT set loan.status = 'Returned' here directly!
    // // Payment Service will process the payment, emit 'due.paid' via Kafka,
    // // and the Library Service Kafka Consumer will update loan.status = 'Returned'.

    return {
      message: "Payment request sent successfully. Loan will close upon event confirmation.",
      loan,
    };
  }

  // GET: user_id 
  public async getLoansByUser(user_id: number): Promise<Loan[]> {
    Logger.debug(`LoanService: Fetching loans for user`, { user_id });
    const loanRepository = await this.resolveLoanRepository();

    const loans = await loanRepository.find({
      where: { user: { user_id } },
      relations: { book: true },
      order: { issue_date: 'DESC' },
    });
    Logger.info(`LoanService: Retrieved user loans`, { user_id, count: loans.length });
    return loans;
  }
}