
import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CrmService } from '../../core/services/crm.service';
import { UserService } from '../../core/services/user.service';
import { SettingsService } from '../../core/services/settings.service';
import { Lead, LeadStatus, KanbanStatus } from '../../core/models/crm.models';
import { AddLeadModalComponent } from '../add-lead-modal/add-lead-modal.component';

@Component({
  selector: 'app-leads',
  standalone: true,
  imports: [CommonModule, AddLeadModalComponent],
  templateUrl: './leads.component.html',
  styleUrls: ['./leads.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeadsComponent {
  crmService = inject(CrmService);
  userService = inject(UserService);
  settingsService = inject(SettingsService);
  
  private allLeads = this.crmService.getLeads;
  currentUser = this.userService.currentUser;
  
  kanbanStatuses = this.settingsService.kanbanStatuses;

  isAddModalOpen = signal(false);
  
  // Sorting signal
  sortBy = signal<'score' | 'lastContacted'>('lastContacted');

  // Signals for drag-and-drop state
  draggedLeadId = signal<number | null>(null);
  dragOverStatusName = signal<string | null>(null);

  // Group leads by status for Kanban board
  groupedLeads = computed(() => {
    const leads = this.allLeads();
    const sortCriteria = this.sortBy();
    
    // Create a mutable copy to sort
    const sortedLeads = [...leads].sort((a, b) => {
        if (sortCriteria === 'score') {
            return b.score - a.score; // Descending score
        } else { // 'lastContacted'
            return new Date(b.lastContacted).getTime() - new Date(a.lastContacted).getTime(); // Descending date
        }
    });

    const groups = new Map<LeadStatus, Lead[]>();

    for (const lead of sortedLeads) {
      if (!groups.has(lead.status)) {
        groups.set(lead.status, []);
      }
      groups.get(lead.status)!.push(lead);
    }
    return groups;
  });
  
  getLeadScoreClass(score: number): string {
    if (score > 85) return 'bg-green-100 text-green-800';
    if (score > 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  }

  getLeadsForStatus(status: KanbanStatus): Lead[] {
    return this.groupedLeads().get(status.name) || [];
  }

  getBorderColorClass(color: string): string {
    return `border-${color}-500`;
  }

  setSortBy(criteria: 'score' | 'lastContacted'): void {
    this.sortBy.set(criteria);
  }

  changeLeadStatus(leadId: number, newStatus: LeadStatus) {
    this.crmService.updateLeadStatus(leadId, newStatus);
  }
  
  convertLead(lead: Lead) {
    this.crmService.convertLeadToCustomer(lead, this.currentUser().name);
  }

  handleLeadAdded(leadData: Partial<Lead>): void {
    this.crmService.addLead(leadData, this.currentUser().name);
    this.isAddModalOpen.set(false);
  }
  
  getNextStatus(currentStatus: KanbanStatus): KanbanStatus | undefined {
      const currentIndex = this.kanbanStatuses().findIndex(s => s.id === currentStatus.id);
      if (currentIndex > -1 && currentIndex < this.kanbanStatuses().length -1) {
          // Find next non-terminal status
          for (let i = currentIndex + 1; i < this.kanbanStatuses().length; i++) {
              const next = this.kanbanStatuses()[i];
              if (!next.isTerminal) {
                  return next;
              }
          }
      }
      return undefined;
  }
  
  // Drag and Drop Handlers
  onDragStart(event: DragEvent, leadId: number): void {
    event.dataTransfer?.setData('text/plain', leadId.toString());
    this.draggedLeadId.set(leadId);
  }

  onDragOver(event: DragEvent, statusName: string): void {
    event.preventDefault(); // This is crucial to allow dropping
    this.dragOverStatusName.set(statusName);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragOverStatusName.set(null);
  }

  onDrop(event: DragEvent, newStatus: KanbanStatus): void {
    event.preventDefault();
    const leadId = Number(event.dataTransfer?.getData('text/plain'));
    
    if (leadId) {
      const currentLead = this.allLeads().find(l => l.id === leadId);
      if (currentLead && currentLead.status !== newStatus.name) {
         this.changeLeadStatus(leadId, newStatus.name);
      }
    }

    // Cleanup
    this.dragOverStatusName.set(null);
    this.draggedLeadId.set(null);
  }

  onDragEnd(): void {
    // Cleanup in case drag is cancelled or dropped outside a valid target
    this.draggedLeadId.set(null);
    this.dragOverStatusName.set(null);
  }
}
