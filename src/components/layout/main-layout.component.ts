
import { Component, ChangeDetectionStrategy, inject, effect } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import { HeaderComponent } from './header.component';
import { DashboardComponent } from '../dashboard/dashboard.component';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent, DashboardComponent],
  template: `
    <div class="flex h-screen text-gray-800 dark:text-gray-200" [style.backgroundColor]="'var(--main-bg)'">
      <app-sidebar />
      <div class="flex-1 flex flex-col overflow-hidden">
        <app-header />
        <main class="flex-1 overflow-y-auto">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {
  private settingsService = inject(SettingsService);

  constructor() {
    effect(() => {
      const settings = this.settingsService.crmSettings();
      const root = document.documentElement;
      
      root.style.setProperty('--sidebar-bg', settings.sidebarColor);
      root.style.setProperty('--main-bg', settings.backgroundColor);
      root.style.setProperty('--primary-color', settings.primaryColor);

      // Simple hover effect by darkening the primary color
      const hoverColor = this.adjustColor(settings.primaryColor, -20);
      root.style.setProperty('--primary-color-hover', hoverColor);

      const lightColor = this.adjustColor(settings.primaryColor, 180, 0.1);
      const lightTextColor = this.adjustColor(settings.primaryColor, -40);
      root.style.setProperty('--primary-color-light', lightColor);
      root.style.setProperty('--primary-color-text-light', lightTextColor);

    });
  }
  
  /**
   * Adjusts a hex color by a specified amount.
   * @param color The hex color string (e.g., "#RRGGBB").
   * @param amount The amount to lighten (positive) or darken (negative).
   * @param alpha Optional alpha value for RGBA.
   * @returns The adjusted color string.
   */
  private adjustColor(color: string, amount: number, alpha?: number): string {
    const f=parseInt(color.slice(1),16),t=amount<0?0:255,p=amount<0?-amount:amount,R=f>>16,G=f>>8&0x00FF,B=f&0x0000FF;
    const newR = (Math.round((t-R)*p)+R);
    const newG = (Math.round((t-G)*p)+G);
    const newB = (Math.round((t-B)*p)+B);

    if (alpha !== undefined) {
        return `rgba(${newR}, ${newG}, ${newB}, ${alpha})`;
    }
    
    return `#${(0x1000000+(newR)*0x10000+(newG)*0x100+(newB)).toString(16).slice(1)}`;
  }

}