
import { Injectable, signal } from '@angular/core';
import { Transaction, Payment, Trip, TransactionCategory, IncomeCategory, ExpenseCategory } from '../models/crm.models';

const EXCHANGE_RATES = {
    USD: 600000,
    EUR: 650000,
    IRR: 1
};

@Injectable({
  providedIn: 'root',
})
export class AccountingService {
  
  private transactions = signal<Transaction[]>([
    // Sample initial data
    { id: 1, date: '2024-07-01', type: 'Withdrawal', amount: 200000000, description: 'اجاره دفتر - ماه جولای', category: 'اجاره' },
    { id: 2, date: '2024-07-05', type: 'Withdrawal', amount: 50000000, description: 'شارژ پنل تبلیغات گوگل', category: 'تبلیغات' },
    { id: 3, date: '2024-07-10', type: 'Deposit', amount: 15000000, description: 'کارمزد ویزای کانادا - آقای زمانی', category: 'کارمزد ویزا' },
  ]);

  private nextTransactionId = 4;
  
  public readonly incomeCategories: IncomeCategory[] = ['فروش تور', 'کارمزد ویزا', 'سایر درآمدها'];
  public readonly expenseCategories: ExpenseCategory[] = ['پرداخت به تامین‌کننده', 'حقوق و دستمزد', 'اجاره', 'تبلیغات', 'هزینه‌های جاری', 'سایر هزینه‌ها'];

  getTransactions = this.transactions.asReadonly();

  addTransaction(data: Omit<Transaction, 'id'>): void {
    const newTransaction: Transaction = {
      ...data,
      id: this.nextTransactionId++,
    };
    this.transactions.update(current => [newTransaction, ...current].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  }

  addPaymentTransaction(payment: Omit<Payment, 'id'>, trip: Trip, customerName: string): void {
    const amountInIRR = payment.amount * EXCHANGE_RATES[payment.currency];
    this.addTransaction({
        date: payment.date,
        type: 'Deposit',
        amount: amountInIRR,
        description: `دریافت قسط تور "${trip.tripName}" از ${customerName}`,
        category: 'فروش تور',
        relatedTripId: trip.id,
        relatedCustomerId: trip.customerId
    });
  }
}