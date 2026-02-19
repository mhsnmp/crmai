
import { Component, ChangeDetectionStrategy, output, inject, computed } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Transaction, TransactionType } from '../../core/models/crm.models';
import { AccountingService } from '../../core/services/accounting.service';

@Component({
  selector: 'app-add-transaction-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-transaction-modal.component.html',
  styleUrls: ['./add-transaction-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddTransactionModalComponent {
  fb = inject(FormBuilder);
  accountingService = inject(AccountingService);
  
  close = output<void>();
  transactionAdded = output<void>();

  transactionForm: FormGroup;

  constructor() {
      this.transactionForm = this.fb.group({
        type: ['Withdrawal' as TransactionType, Validators.required],
        date: [new Date().toISOString().split('T')[0], Validators.required],
        amount: [null, [Validators.required, Validators.min(1)]],
        description: ['', Validators.required],
        category: ['', Validators.required],
      });

      // Update category options when type changes
      this.transactionForm.get('type')?.valueChanges.subscribe(type => {
          this.transactionForm.get('category')?.setValue('');
      });
  }

  categories = computed(() => {
      const type = this.transactionForm.get('type')?.value;
      return type === 'Deposit' 
        ? this.accountingService.incomeCategories
        : this.accountingService.expenseCategories;
  });

  onSubmit(): void {
    if (this.transactionForm.valid) {
      const formValue = this.transactionForm.value;
      const newTransaction: Omit<Transaction, 'id'> = {
          date: formValue.date,
          type: formValue.type,
          amount: formValue.amount,
          description: formValue.description,
          category: formValue.category,
      };
      this.accountingService.addTransaction(newTransaction);
      this.transactionAdded.emit();
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}