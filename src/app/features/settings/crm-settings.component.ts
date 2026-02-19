
import { Component, ChangeDetectionStrategy, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SettingsService } from '../../core/services/settings.service';
import { CrmSettings } from '../../core/models/crm.models';

@Component({
  selector: 'app-crm-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './crm-settings.component.html',
  styleUrls: ['./crm-settings.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrmSettingsComponent {
  settingsService = inject(SettingsService);

  currentSettings = this.settingsService.crmSettings;

  // Writable signals for two-way binding with ngModel
  agencyName = signal('');
  agencyLogo = signal('');
  sidebarColor = signal('');
  backgroundColor = signal('');
  primaryColor = signal('');

  constructor() {
    // Initialize signals from service state and keep them in sync
    effect(() => {
      const settings = this.currentSettings();
      this.agencyName.set(settings.agencyName);
      this.agencyLogo.set(settings.agencyLogo);
      this.sidebarColor.set(settings.sidebarColor);
      this.backgroundColor.set(settings.backgroundColor);
      this.primaryColor.set(settings.primaryColor);
    }, { allowSignalWrites: true });
  }
  
  // A helper to debounce the update calls
  private debounceTimer: any;
  onSettingsChange(): void {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.updateSettings();
    }, 200); 
  }

  updateSettings(): void {
    const newSettings: Partial<CrmSettings> = {
      agencyName: this.agencyName(),
      agencyLogo: this.agencyLogo(),
      sidebarColor: this.sidebarColor(),
      backgroundColor: this.backgroundColor(),
      primaryColor: this.primaryColor(),
    };
    this.settingsService.updateCrmSettings(newSettings);
  }

  resetToDefaults(): void {
    const defaultSettings: CrmSettings = {
      agencyName: 'آژانس هوشمند',
      agencyLogo: 'https://tailwindui.com/img/logos/mark.svg?color=indigo&shade=500',
      sidebarColor: '#111827',
      backgroundColor: '#f3f4f6',
      primaryColor: '#4f46e5',
    };
    this.settingsService.updateCrmSettings(defaultSettings);
  }
}
