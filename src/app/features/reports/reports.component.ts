import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CrmService } from '../../core/services/crm.service';
import { SettingsService } from '../../core/services/settings.service';
import { FeedbackForm, FeedbackQuestion } from '../../core/models/crm.models';

// Local interfaces for report data structures
interface QuestionAnalysis {
  questionId: number;
  questionText: string;
  type: 'Rating' | 'Text';
  averageRating: number;
  responseCount: number;
}

interface TextFeedback {
    customerName: string;
    tripName: string;
    questionText: string;
    answer: string;
    submittedDate: string;
}

type ReportTab = 'sales' | 'customers' | 'leads' | 'feedback';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsComponent {
    crmService = inject(CrmService);
    settingsService = inject(SettingsService);

    activeTab = signal<ReportTab>('sales');

    // --- RAW DATA SIGNALS ---
    allTrips = this.crmService.getTrips;
    allCustomers = this.crmService.getCustomersWithBadges;
    allLeads = this.crmService.getLeads;
    allResponses = this.crmService.getFeedbackResponses;
    allForms = this.crmService.getFeedbackForms;
    kanbanStatuses = this.settingsService.kanbanStatuses;

    // --- COMPUTED REPORT DATA ---

    // 1. Sales Report
    salesReportData = computed(() => {
        const trips = this.allTrips();
        const totalRevenueUSD = trips.reduce((sum, trip) => sum + (trip.financials.currencyPrimary === 'USD' ? trip.financials.totalPricePrimary : 0), 0);
        const totalRevenueIRR = trips.reduce((sum, trip) => sum + trip.financials.totalPriceSecondary, 0);
        const totalTrips = trips.length;

        const totalProfit = trips.reduce((sum, trip) => {
            const profits = this.crmService.calculateProfit(trip);
            // Simplified: summing up primary currency profit only for this KPI
            return sum + (profits.find(p => p.currency === 'USD')?.amount || 0);
        }, 0);

        // Sales by employee
        const salesByEmployee = trips.reduce((acc, trip) => {
            if (!acc[trip.createdBy]) {
                acc[trip.createdBy] = { name: trip.createdBy, count: 0, revenue: 0 };
            }
            acc[trip.createdBy].count++;
            acc[trip.createdBy].revenue += trip.financials.totalPricePrimary; // Simplified
            return acc;
        }, {} as { [key: string]: { name: string, count: number, revenue: number } });

        return {
            totalRevenueUSD,
            totalRevenueIRR,
            totalTrips,
            totalProfit,
            avgRevenuePerTrip: totalTrips > 0 ? totalRevenueUSD / totalTrips : 0,
            // FIX: Explicitly type sort parameters to resolve TypeScript inference issue where `a` and `b` were `unknown`.
            salesByEmployee: Object.values(salesByEmployee).sort((a: { revenue: number }, b: { revenue: number }) => b.revenue - a.revenue),
            topProfitTrips: trips.map(trip => ({ trip, profit: this.crmService.calculateProfit(trip).find(p=>p.currency ==='USD')?.amount || 0 }))
                                 .sort((a,b) => b.profit - a.profit).slice(0, 5)
        };
    });

    // 2. Customer Report
    customerReportData = computed(() => {
        const customers = this.allCustomers();
        const currentYear = new Date().getFullYear().toString();
        const newCustomersThisYear = customers.filter(c => c.registeredDate.startsWith(currentYear)).length;
        const repeatCustomers = customers.filter(c => c.travelHistory > 1).length;
        
        const acquisitionBySource = customers.reduce((acc, customer) => {
            const source = customer.source || 'Other';
            acc[source] = (acc[source] || 0) + 1;
            return acc;
        }, {} as {[key: string]: number});
        
        const topCustomersByLTV = customers.map(customer => {
             const ltv = this.allTrips()
                .filter(trip => trip.customerId === customer.id)
                .reduce((sum, trip) => sum + trip.financials.totalPricePrimary, 0); // simplified LTV
             return { name: customer.name, ltv };
        }).sort((a,b) => b.ltv - a.ltv).slice(0,5);

        return {
            totalCustomers: customers.length,
            newCustomersThisYear,
            repeatCustomerRate: customers.length > 0 ? (repeatCustomers / customers.length) * 100 : 0,
            acquisitionBySource: Object.entries(acquisitionBySource).map(([name, count]) => ({name, count})),
            topCustomersByLTV
        };
    });
    
    // 3. Leads Report
    leadsReportData = computed(() => {
        const leads = this.allLeads();
        const totalLeads = leads.length;
        const convertedLeads = leads.filter(l => l.status === 'Converted').length;
        
        const leadsBySource = leads.reduce((acc, lead) => {
            if (!acc[lead.source]) {
                acc[lead.source] = { name: lead.source, count: 0, converted: 0 };
            }
            acc[lead.source].count++;
            if (lead.status === 'Converted') {
                acc[lead.source].converted++;
            }
            return acc;
        }, {} as {[key:string]: {name: string, count: number, converted: number}});

        const leadFunnel = this.kanbanStatuses()
            .filter(s => !s.isTerminal || s.name === 'Converted')
            .map(status => {
                const count = leads.filter(l => l.status === status.name).length;
                return { name: status.name, count };
            });
            
        return {
            totalLeads,
            conversionRate: totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0,
            leadsBySource: Object.values(leadsBySource),
            leadFunnel,
        }
    });

    // 4. Feedback Report (Re-using original logic)
    feedbackAnalysis = computed(() => {
        const completedResponses = this.allResponses().filter(r => r.status === 'Completed');
        const analysisMap = new Map<number, { totalScore: number, count: number, question: FeedbackQuestion }>();

        for (const response of completedResponses) {
            const form = this.allForms().find(f => f.id === response.formId);
            if (!form) continue;
            for (const answer of response.answers) {
                const question = form.questions.find(q => q.id === answer.questionId);
                if (!question || question.type !== 'Rating') continue;
                if (!analysisMap.has(question.id)) {
                    analysisMap.set(question.id, { totalScore: 0, count: 0, question });
                }
                const stats = analysisMap.get(question.id)!;
                stats.totalScore += Number(answer.value);
                stats.count++;
            }
        }
        
        const results: QuestionAnalysis[] = [];
        for (const [questionId, stats] of analysisMap.entries()) {
            results.push({
                questionId, questionText: stats.question.text, type: stats.question.type,
                averageRating: stats.totalScore / stats.count, responseCount: stats.count
            });
        }
        return results.sort((a,b) => b.responseCount - a.responseCount);
    });
    
    recentTextFeedback = computed(() => {
        const completedResponses = this.allResponses().filter(r => r.status === 'Completed' && r.submittedDate)
            .sort((a,b) => new Date(b.submittedDate!).getTime() - new Date(a.submittedDate!).getTime());
        
        const feedbackList: TextFeedback[] = [];
        for (const response of completedResponses.slice(0, 10)) {
            const form = this.allForms().find(f => f.id === response.formId);
            const customer = this.allCustomers().find(c => c.id === response.customerId);
            const trip = this.allTrips().find(t => t.id === response.tripId);
            if (!form || !customer || !trip) continue;

            for (const answer of response.answers) {
                const question = form.questions.find(q => q.id === answer.questionId);
                 if (!question || question.type !== 'Text' || !answer.value) continue;
                 feedbackList.push({
                     customerName: customer.name, tripName: trip.tripName, questionText: question.text,
                     answer: answer.value.toString(), submittedDate: response.submittedDate!
                 });
            }
        }
        return feedbackList;
    });

    // --- METHODS ---
    setTab(tab: ReportTab): void {
        this.activeTab.set(tab);
    }
    
    getCurrencySymbol(currency: string): string {
        return currency === 'USD' ? '$' : currency;
    }
}
