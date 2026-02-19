
import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SettingsService } from '../../core/services/settings.service';
import { UserService } from '../../core/services/user.service';

interface MenuItem {
  label: string;
  icon: string;
  link?: string;
  children?: Omit<MenuItem, 'children' | 'icon'>[];
  managerOnly?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  settingsService = inject(SettingsService);
  userService = inject(UserService);

  openSubmenu = signal<string | null>(null);

  currentUser = this.userService.currentUser;
  crmSettings = this.settingsService.crmSettings;

  menuItems = signal<MenuItem[]>([
    { label: 'داشبورد', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', link: '/dashboard' },
    { label: 'تورها', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10', link: '/trips', },
    { label: 'مسافران', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21v-1a6 6 0 00-1.78-4.125a4 4 0 00-6.44 0A6 6 0 003 20v1h12z', link: '/customers' },
    { label: 'سرنخ‌ها', icon: 'M13 7l5 5m0 0l-5 5m5-5H6', link: '/leads' },
    { label: 'ارجاعات', icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4', link: '/referrals' },
    { label: 'حسابداری', icon: 'M9 7h6m0 0v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7m6 0v1a2 2 0 002 2h2a2 2 0 002-2V7m-6 4h.01M9 12h.01M11 12h.01M13 12h.01M15 12h.01M7 16h.01M9 16h.01M11 16h.01M13 16h.01M15 16h.01M9 19h6a2 2 0 002-2v-1H7v1a2 2 0 002 2z', link: '/accounting', managerOnly: true },
    { label: 'گزارشات', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', link: '/reports' },
    { label: 'پرسنل', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm-9 3a2 2 0 11-4 0 2 2 0 014 0z', link: '/personnel', managerOnly: true },
    { 
      label: 'تنظیمات', 
      icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
      children: [
        { label: 'تنظیمات سرنخ', link: '/settings/leads' },
        { label: 'تنظیمات مسافران', link: '/settings/customers' },
        { label: 'تنظیمات CRM', link: '/settings/crm' },
        { label: 'تنظیمات بازخورد', link: '/settings/feedback' },
        { label: 'تنظیمات قرارداد', link: '/settings/contract' },
      ]
    },
  ]);

  toggleSubmenu(label: string): void {
    if (this.openSubmenu() === label) {
      this.openSubmenu.set(null);
    } else {
      this.openSubmenu.set(label);
    }
  }
}