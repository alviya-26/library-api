import { addDays } from 'date-fns';
import { AppDataSource } from "../data-source.ts";
import { Loan } from "../entities/Loan.ts";
import { User } from "../entities/User.ts";
import { Book } from "../entities/Book.ts";
import { Logger } from "../utils/Logger.ts";
import { ensureDatabaseConnection } from "../utils/dbConnection.ts";

export class LoanService {

  private async resolveLoanRepository() {
    await ensureDatabaseConnection();
    return AppDataSource.getRepository(Loan);
  }

  public async checkIssuedBook(book_id: number): Promise<Loan | null> {
    Logger.debug(`LoanService: Checking if book issued`, {book_id});
    const loanRepository = await this.resolveLoanRepository();
    return await loanRepository.findOne({
      where: { book: { book_id }, status: "Issued" },
      relations: { book: true, user: true },
    });
  }

  public async issueBook(user_id: number, book_id: number): Promise<Loan> {
    Logger.info(`LoanService: Issuing book`, { user_id, book_id });
    const loanRepository = await this.resolveLoanRepository();

    const issueDate = new Date().toISOString().split('T')[0]!; // what is this function structure???
    // const dueDateObj = new Date(issueDate);
    // dueDateObj.setDate(dueDateObj.getDate() + 30);
    // const dueDate = dueDateObj.toISOString().split('T')[0]!;
    const dueDate = addDays(new Date(issueDate), 30).toISOString().split('T')[0]!;

    // TypeORM requires object references for foreign keys when creating
    const newLoan = loanRepository.create({
      user: { user_id, } as User,
      book: { book_id,  } as Book,
      issue_date: issueDate,
      due_date: dueDate,
      status: "Issued"
    });
    
    return await loanRepository.save(newLoan);
  }

  public async getIssuedBook(loan_id: number): Promise<Loan | null> {
    Logger.info(`LoanService: Fetching issued loan`, { loan_id });
    const loanRepository = await this.resolveLoanRepository();

    return await loanRepository.findOne({
      where: { loan_id, status: "Issued" },
      relations: { book: true, user: true },
    });
  }

  public async returnIssuedBook(loan_id: number): Promise<Loan> {
    Logger.info(`LoanService: Returning issued book`, { loan_id });
    const loanRepository = await this.resolveLoanRepository();

    const loan = await loanRepository.findOne({
      where: { loan_id, status: "Issued" },
      relations: { book: true, user: true },
    });

    if (!loan) {
      throw new Error('Issued loan not found or already returned');
    }

    loan.returned_date = new Date().toISOString().split('T')[0]!;
    loan.status = "Returned";

    return await loanRepository.save(loan);
  }

  public async getLoansByUser(user_id: number): Promise<Loan[]> {
    Logger.info(`LoanService: Fetching loans for user`, { user_id });
    const loanRepository = await this.resolveLoanRepository();

    return await loanRepository.find({
      where: { user: { user_id } },
      relations: { book: true },
      order: { issue_date: 'DESC' },
    });
  }
}