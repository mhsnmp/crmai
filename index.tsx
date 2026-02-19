

import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';

import { AppComponent } from './src/app.component';
import { DashboardComponent } from './src/components/dashboard/dashboard.component';
import { CustomersComponent } from './src/components/customers/customers.component';
import { CustomerProfileComponent } from './src/components/customer-profile/customer-profile.component';
import { TripsComponent } from './src/components/trips/trips.component';
import { LeadsComponent } from './src/components/leads/leads.component';
import { ReportsComponent } from './src/components/reports/reports.component';
import { LeadSettingsComponent } from './src/components/settings/lead-settings.component';
import { CustomerSettingsComponent } from './src/components/settings/customer-settings.component';
import { CrmSettingsComponent } from './src/components/settings/crm-settings.component';
import { FeedbackSettingsComponent } from './src/components/settings/feedback-settings.component';
import { ContractSettingsComponent } from './src/components/settings/contract-settings.component';
import { ReferralsComponent } from './src/components/referrals/referrals.component';
import { UserProfileComponent } from './src/components/user-profile/user-profile.component';
import { PersonnelComponent } from './src/components/personnel/personnel.component';
import { AccountingComponent } from './src/components/accounting/accounting.component';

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