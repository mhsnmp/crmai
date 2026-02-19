

import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';

import { AppComponent } from './src/app/app.component';
import { DashboardComponent } from './src/app/features/dashboard/dashboard.component';
import { CustomersComponent } from './src/app/features/customers/customers.component';
import { CustomerProfileComponent } from './src/app/features/customer-profile/customer-profile.component';
import { TripsComponent } from './src/app/features/trips/trips.component';
import { LeadsComponent } from './src/app/features/leads/leads.component';
import { ReportsComponent } from './src/app/features/reports/reports.component';
import { LeadSettingsComponent } from './src/app/features/settings/lead-settings.component';
import { CustomerSettingsComponent } from './src/app/features/settings/customer-settings.component';
import { CrmSettingsComponent } from './src/app/features/settings/crm-settings.component';
import { FeedbackSettingsComponent } from './src/app/features/settings/feedback-settings.component';
import { ContractSettingsComponent } from './src/app/features/settings/contract-settings.component';
import { ReferralsComponent } from './src/app/features/referrals/referrals.component';
import { UserProfileComponent } from './src/app/features/user-profile/user-profile.component';
import { PersonnelComponent } from './src/app/features/personnel/personnel.component';
import { AccountingComponent } from './src/app/features/accounting/accounting.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(),
    provideRouter([
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'customers', component: CustomersComponent },
      { path: 'customers/:id', component: CustomerProfileComponent },
      { path: 'trips', component: TripsComponent },
      { path: 'leads', component: LeadsComponent },
      { path: 'referrals', component: ReferralsComponent },
      { path: 'reports', component: ReportsComponent },
      { path: 'profile', component: UserProfileComponent },
      { path: 'personnel', component: PersonnelComponent },
      { path: 'accounting', component: AccountingComponent },
      { path: 'settings/leads', component: LeadSettingsComponent },
      { path: 'settings/customers', component: CustomerSettingsComponent },
      { path: 'settings/crm', component: CrmSettingsComponent },
      { path: 'settings/feedback', component: FeedbackSettingsComponent },
      { path: 'settings/contract', component: ContractSettingsComponent },
    ], withHashLocation()),
  ],
}).catch(err => console.error(err));

// AI Studio always uses an `index.tsx` file for all project types.