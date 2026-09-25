import type { Request, Response, NextFunction } from "express";
import { LoanService } from "../services/LoanService.ts";
import { Logger } from '../utils/Logger.ts';
import { error } from "node:console";

export class LoanController {
  private loanService = new LoanService();

  // POST: Issue a book to user
  public issueBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    Logger.info(`LoanController: POST /loans/issue triggered`);
    try {
      const { user_id, book_id, issue_date, return_date } = req.body;

      if(!user_id || !book_id || !issue_date || !return_date ) {
        Logger.warn(`LoanController: Issue rejected because required fields are missing`, { user_id, book_id });
        res.status(400).json({ success: false, error: 'user_id, book_id, issue_date, and due_date are required' });
        return;
      }


      // Check issued book by book_id
      const checkLoan = await this.loanService.checkIssuedBook(book_id);
      if (checkLoan) {
        Logger.warn(`LoanController: Issue rejected because book is already issued`, { book_id });
        res.status(400).json({ success: false, error: 'current book is already issued'});
        return;
      }

      const loan = await this.loanService.issueBook(user_id, book_id, issue_date, return_date);

      res.status(201).json({
        success: true,
        data: {
          loan_id: loan.loan_id,
          issue_date: loan.issue_date,
          due_date: loan.due_date,
          returned_date: loan.returned_date,
          status: loan.status,
          book: loan.book,
          user: {
            user_id: loan.user?.user_id,
            user_email: loan.user?.user_email,
          },
        },
      });
      Logger.info(`LoanController: Successfully issued book`, { loan_id: loan.loan_id, user_id, book_id });
    } catch (error) {
      Logger.error(`LoanController: Error issuing book`, { error });
      next(error);
    }
  };


  // GET: Display an issued book by Loan ID 
  public getIssuedBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    Logger.info(`LoanController: GET /loans/:id triggered`);
    try {
      const loanId = Number(req.params.id);

      const loan = await this.loanService.getIssuedBook(loanId);
      if (!loan) {
        Logger.warn(`LoanController: Issued loan not found`, { loan_id: loanId });
        res.status(404).json({ success: false, error: 'Issued loan not found' });
        return;
      }

      Logger.info(`LoanController: Successfully fetched issued book`, { loan_id: loan.loan_id });
      res.json({
        success: true,
        data: {
          loan_id: loan.loan_id,
          issue_date: loan.issue_date,
          due_date: loan.due_date,
          returned_date: loan.returned_date,
          status: loan.status,
          book: loan.book,
          user: {
            user_id: loan.user.user_id,
            user_email: loan.user.user_email,
          },
        },
      });
    } catch (error) {
      Logger.error(`LoanController: Error fetching issued book`, { error });
      next(error);
    }
  };

  // POST: Return an issued book
  //atomic!!!
  public returnIssuedBook = async (req: Request, res: Response, next: NextFunction) => {
    Logger.info(`LoanController: POST /loans/return/:id triggered`);
    try {
      const loanId = Number(req.params.id);

      if (isNaN(loanId)) {
        Logger.warn(`LoanController: Return rejected because loan ID is invalid`, { loan_id: req.params.id });
        return res.status(400).json({ success: false, message: "Invalid loan ID provided." });
      }

      const { loan, isOverdue } = await this.loanService.returnIssuedBook(loanId);

      if (isOverdue) {
        Logger.info(`LoanController: Book returned overdue; payment is pending`, { loan_id: loan.loan_id });
        return res.status(200).json({
          success: false,
          message: "Book returned late. Fine calculation queued in Payment Service. Status: AWAITING_PAYMENT.",
          data: {
            loan_id: loan.loan_id,
            issue_date: loan.issue_date,
            due_date: loan.due_date,
            returned_date: loan.returned_date,
            status: loan.status,
            book: loan.book,
            user: {
              user_id: loan.user?.user_id,
              user_email: loan.user?.user_email,
            },
          },
        });
      }

      Logger.info(`LoanController: Successfully returned issued book`, { loan_id: loan.loan_id });
      res.json({
        success: true,
        data: {
          loan_id: loan.loan_id,
          issue_date: loan.issue_date,
          due_date: loan.due_date,
          returned_date: loan.returned_date,
          status: loan.status,
          book: loan.book,
          user: {
            user_id: loan.user?.user_id,
            user_email: loan.user?.user_email,
          },
        },
      });
    } catch (error) {
      Logger.error(`LoanController: Error returning issued book`, { error });
      res.status(404).json({ success: false, error: (error as Error).message });
    }
  };

  //POST: Pay the due
  public async payLoanDue(req: Request, res: Response) {
  try {
    const loanId = Number(req.params.id);

    if (isNaN(loanId)) {
      Logger.warn(`LoanController: Due payment rejected because loan ID is invalid`, { loan_id: req.params.id });
      return res.status(400).json({ success: false, message: "Invalid loan ID." });
    }

    const result = await this.loanService.payLoanDue(loanId);
    Logger.info(`LoanController: Loan due payment request submitted`, { loan_id: loanId });

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.loan,
    });
  } catch (error: any) {
    Logger.error(`LoanController: Error paying loan due`, { loan_id: req.params.id, error });
    if (error.message === "LOAN_NOT_FOUND") {
      return res.status(404).json({ success: false, message: "Loan not found." });
    }

    if (error.message === "LOAN_NOT_AWAITING_PAYMENT") {
      return res.status(400).json({ success: false, message: "This loan is not awaiting payment." });
    }
    if (error.message === "DUE_ID_NOT_ATTACHED") {
      return res.status(400).json({
        success: false,
        message: "Fine record is still being generated. Please try again in a few seconds.",
      });
    }

    return res.status(500).json({ success: false, message: error.message });
  }
}

  // GET: Retrieve loans assigned to current User
  public getMyLoans = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    Logger.info(`LoanController: GET /loans/my-loans triggered`);
    try {
      const user = (req as any).user;
      if (!user || (!user.id && !user.user_id)) {
        Logger.warn(`LoanController: User loans request is unauthorized`);
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const userId = Number(user.id ?? user.user_id);
      const loans = await this.loanService.getLoansByUser(userId);

      const data = loans.map(loan => ({
        loan_id: loan.loan_id,
        issue_date: loan.issue_date,
        due_date: loan.due_date,
        returned_date: loan.returned_date,
        status: loan.status,
        book: loan.book,
      }));

      res.json({ success: true, data });
      Logger.info(`LoanController: Successfully fetched user loans`, { user_id: userId, count: data.length });
    } catch (error) {
      Logger.error(`LoanController: Error fetching user loans`, { error });
      next(error);
    }
  };
}