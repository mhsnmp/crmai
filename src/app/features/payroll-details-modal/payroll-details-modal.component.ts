
import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PayrollRun } from '../../core/models/crm.models';

@Component({
  selector: 'app-payroll-details-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payroll-details-modal.component.html',
  styleUrls: ['./payroll-details-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayrollDetailsModalComponent {
  payrollRun = input.required<PayrollRun>();
  close = output<void>();

  closeModal(): void {
    this.close.emit();
  }
}
