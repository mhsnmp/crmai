
import { Component, ChangeDetectionStrategy, output, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Referral, Customer, Trip } from '../../core/models/crm.models';
import { CrmService } from '../../core/services/crm.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-add-referral-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-referral-modal.component.html',
  styleUrls: ['./add-referral-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddReferralModalComponent {
  fb = inject(FormBuilder);
  crmService = inject(CrmService);
  userService = inject(UserService);

  close = output<void>();

  referralForm: FormGroup;
  currentUser = this.userService.currentUser;
  allUsers = this.userService.allUsers;

  // Search signals for Customer/Trip
  searchResults = signal<(Customer | Trip)[]>([]);
  selectedRelatedId = signal<number | null>(null);

  constructor() {
    this.referralForm = this.fb.group({
      toUser: ['', Validators.required],
      type: ['Task' as Referral['type'], Validators.required],
      subject: ['', Validators.required],
      initialNote: ['', Validators.required],
    });

    this.referralForm.get('type')?.valueChanges.subscribe(() => {
      this.referralForm.get('subject')?.setValue('');
      this.searchResults.set([]);
      this.selectedRelatedId.set(null);
    });
  }
  
  onSubjectInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    const type = this.referralForm.get('type')?.value;

    if (type === 'Customer') {
        this.searchResults.set(this.crmService.getCustomers().filter(c => c.name.includes(query)));
    } else if (type === 'Trip') {
        this.searchResults.set(this.crmService.getTrips().filter(t => t.tripName.includes(query)));
    }
  }

  selectItem(item: Customer | Trip): void {
    const type = this.referralForm.get('type')?.value;
    if (type === 'Customer') {
        this.referralForm.get('subject')?.setValue((item as Customer).name);
    } else if (type === 'Trip') {
        this.referralForm.get('subject')?.setValue((item as Trip).tripName);
    }
    this.selectedRelatedId.set(item.id);
    this.searchResults.set([]);
  }

  onSubmit(): void {
    if (this.referralForm.valid) {
      const formValue = this.referralForm.value;
      const referralData = {
        type: formValue.type,
        subject: formValue.subject,
        initialNote: formValue.initialNote,
        relatedId: this.selectedRelatedId() ?? undefined
      };
      
      this.crmService.addReferral(referralData, formValue.toUser, this.currentUser().name);
      this.closeModal();
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}
