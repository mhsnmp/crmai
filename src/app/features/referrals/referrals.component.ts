
import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CrmService } from '../../core/services/crm.service';
import { UserService } from '../../core/services/user.service';
import { Referral } from '../../core/models/crm.models';
import { AddReferralModalComponent } from '../add-referral-modal/add-referral-modal.component';
import { ReferralDetailsModalComponent } from '../referral-details-modal/referral-details-modal.component';

type ReferralStatus = 'Pending' | 'In Progress' | 'Completed';

@Component({
  selector: 'app-referrals',
  standalone: true,
  imports: [CommonModule, AddReferralModalComponent, ReferralDetailsModalComponent],
  templateUrl: './referrals.component.html',
  styleUrls: ['./referrals.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReferralsComponent {
  crmService = inject(CrmService);
  userService = inject(UserService);

  isAddModalOpen = signal(false);
  isDetailsModalOpen = signal(false);
  selectedReferral = signal<Referral | null>(null);

  currentUser = this.userService.currentUser;
  
  referralColumns: { status: ReferralStatus; title: string; color: string }[] = [
    { status: 'Pending', title: 'در انتظار', color: 'yellow' },
    { status: 'In Progress', title: 'در حال انجام', color: 'blue' },
    { status: 'Completed', title: 'تکمیل شده', color: 'green' },
  ];
  
  groupedReferrals = computed(() => {
    const allReferrals = this.crmService.getReferrals();
    const user = this.currentUser();
    // Show referrals sent to or from the current user
    const filtered = allReferrals.filter(r => r.toUser === user.name || r.fromUser === user.name);
    
    const groups = new Map<ReferralStatus, Referral[]>();
    this.referralColumns.forEach(col => groups.set(col.status, []));

    for (const referral of filtered) {
      if (groups.has(referral.status as ReferralStatus)) {
        groups.get(referral.status as ReferralStatus)!.push(referral);
      }
    }
    return groups;
  });

  getReferralsForStatus(status: ReferralStatus): Referral[] {
    return this.groupedReferrals().get(status) || [];
  }

  getBorderColorClass(color: string): string {
    return `border-${color}-500`;
  }
  
  getTypeIcon(type: Referral['type']): string {
    switch (type) {
      case 'Customer': return 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21v-1a6 6 0 00-1.78-4.125a4 4 0 00-6.44 0A6 6 0 003 20v1h12z';
      case 'Trip': return 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10';
      case 'Task': return 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4';
      default: return '';
    }
  }

  openDetailsModal(referral: Referral): void {
    this.selectedReferral.set(referral);
    this.isDetailsModalOpen.set(true);
  }
}
