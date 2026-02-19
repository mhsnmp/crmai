
import { Component, ChangeDetectionStrategy, input, output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Referral, ReferralNote } from '../../core/models/crm.models';
import { CrmService } from '../../core/services/crm.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-referral-details-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './referral-details-modal.component.html',
  styleUrls: ['./referral-details-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReferralDetailsModalComponent {
  crmService = inject(CrmService);
  userService = inject(UserService);

  referral = input.required<Referral>();
  close = output<void>();

  newNote = signal('');
  
  currentUser = this.userService.currentUser;

  updateStatus(status: Referral['status']): void {
    this.crmService.updateReferralStatus(this.referral().id, status);
  }

  addNote(): void {
    const noteContent = this.newNote().trim();
    if (noteContent) {
      this.crmService.addNoteToReferral(this.referral().id, noteContent, this.currentUser().name);
      this.newNote.set('');
    }
  }

  addAttachment(): void {
    // This is a mock file upload
    const fileName = `File_${Date.now()}.pdf`;
    this.crmService.addAttachmentToReferral(this.referral().id, fileName, this.currentUser().name);
  }

  closeModal(): void {
    this.close.emit();
  }
}
