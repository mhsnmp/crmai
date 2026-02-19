
import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SettingsService } from '../../core/services/settings.service';
import { ProfileTabSetting, LoyaltyConditionType } from '../../core/models/crm.models';

@Component({
  selector: 'app-customer-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customer-settings.component.html',
  styleUrls: ['./customer-settings.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerSettingsComponent {
  settingsService = inject(SettingsService);
  fb = inject(FormBuilder);

  // Signals from service
  loyaltyBadges = this.settingsService.loyaltyBadgeSettings;
  formFields = this.settingsService.customerFormFieldSettings;
  profileTabs = computed(() => this.settingsService.customerProfileTabs().sort((a,b) => a.order - b.order));

  // Form for new loyalty level
  newBadgeForm = this.fb.group({
    name: ['', Validators.required],
    conditionType: ['minTrips' as LoyaltyConditionType, Validators.required],
    conditionValue: [1, [Validators.required, Validators.min(1)]],
    color: ['indigo', Validators.required],
  });

  conditionTypeLabels: { [key in LoyaltyConditionType]: string } = {
    minTrips: 'حداقل سفر',
    minAnnualPurchase: 'حداقل خرید سالانه (دلار)',
    minContacts: 'حداقل تعداد تماس'
  };


  // Drag-and-drop state
  draggedTabId = signal<ProfileTabSetting['tabId'] | null>(null);

  // Methods
  addLoyaltyBadge(): void {
    if (this.newBadgeForm.valid) {
      const { name, conditionType, conditionValue, color } = this.newBadgeForm.value;
      if (name && conditionType && conditionValue !== null && color) {
        this.settingsService.addLoyaltyBadge({ name, conditionType, conditionValue, color });
        this.newBadgeForm.reset({ color: 'indigo', conditionValue: 1, conditionType: 'minTrips' });
      }
    }
  }

  removeLoyaltyBadge(id: number): void {
    this.settingsService.removeLoyaltyBadge(id);
  }

  toggleFieldRequired(fieldId: 'nationalId' | 'birthDate' | 'source', event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.settingsService.updateFormFieldRequired(fieldId, isChecked);
  }
  
  toggleTabVisibility(tabId: ProfileTabSetting['tabId'], event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    const updatedTabs = this.profileTabs().map(tab => 
      tab.tabId === tabId ? { ...tab, isVisible: isChecked } : tab
    );
    this.settingsService.updateProfileTabs(updatedTabs);
  }

  // Drag and drop handlers for tabs
  onDragStart(tabId: ProfileTabSetting['tabId']): void {
    this.draggedTabId.set(tabId);
  }

  onDrop(targetTab: ProfileTabSetting): void {
    const draggedId = this.draggedTabId();
    if (!draggedId || draggedId === targetTab.tabId) {
      this.draggedTabId.set(null);
      return;
    };

    let tabs = [...this.profileTabs()];
    const draggedIndex = tabs.findIndex(t => t.tabId === draggedId);
    
    // Remove the dragged tab from its original position
    const [draggedItem] = tabs.splice(draggedIndex, 1);
    
    const targetIndex = tabs.findIndex(t => t.tabId === targetTab.tabId);

    // Insert it at the target position
    tabs.splice(targetIndex, 0, draggedItem);
    
    // Update the 'order' property for all tabs
    const reorderedTabs = tabs.map((tab, index) => ({ ...tab, order: index + 1 }));

    this.settingsService.updateProfileTabs(reorderedTabs);
    this.draggedTabId.set(null);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault(); // Allow drop
  }
  
  onDragEnd(): void {
    this.draggedTabId.set(null);
  }
}
