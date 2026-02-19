
import { Component, ChangeDetectionStrategy, inject, signal, computed, AfterViewInit, ElementRef, ViewChild, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AccountingService } from '../../core/services/accounting.service';
import { Transaction } from '../../core/models/crm.models';
import { AddTransactionModalComponent } from '../add-transaction-modal/add-transaction-modal.component';

declare var d3: any;

@Component({
  selector: 'app-accounting',
  standalone: true,
  imports: [CommonModule, FormsModule, AddTransactionModalComponent],
  templateUrl: './accounting.component.html',
  styleUrls: ['./accounting.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountingComponent implements AfterViewInit {
  accountingService = inject(AccountingService);

  @ViewChild('incomeChart') private incomeChartContainer!: ElementRef;
  @ViewChild('expenseChart') private expenseChartContainer!: ElementRef;
  
  activeTab = signal<'transactions' | 'reports'>('transactions');
  isModalOpen = signal(false);

  // Date filters for reports
  startDate = signal<string>('');
  endDate = signal<string>('');

  constructor() {
    // Default date range to current month
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    this.startDate.set(firstDay.toISOString().split('T')[0]);
    this.endDate.set(lastDay.toISOString().split('T')[0]);

    effect(() => {
        if(this.activeTab() === 'reports' && this.reportData()) {
             this.drawCharts();
        }
    });
  }
  
  ngAfterViewInit(): void {
    if (this.activeTab() === 'reports') {
      this.drawCharts();
    }
  }

  setTab(tab: 'transactions' | 'reports'): void {
    this.activeTab.set(tab);
  }

  transactions = this.accountingService.getTransactions;

  filteredTransactions = computed(() => {
    const all = this.transactions();
    const start = this.startDate();
    const end = this.endDate();
    if (!start || !end) return all;

    const startDate = new Date(start);
    const endDate = new Date(end);
    endDate.setHours(23, 59, 59, 999); // Include the whole end day

    return all.filter(t => {
      const tDate = new Date(t.date);
      return tDate >= startDate && tDate <= endDate;
    });
  });

  reportData = computed(() => {
    const transactions = this.filteredTransactions();
    let totalIncome = 0;
    let totalExpense = 0;
    const incomeByCategory: { [key: string]: number } = {};
    const expenseByCategory: { [key: string]: number } = {};

    for (const t of transactions) {
      if (t.type === 'Deposit') {
        totalIncome += t.amount;
        incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + t.amount;
      } else {
        totalExpense += t.amount;
        expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
      }
    }

    return {
      totalIncome,
      totalExpense,
      netProfit: totalIncome - totalExpense,
      incomeByCategory: Object.entries(incomeByCategory).map(([name, value]) => ({ name, value })),
      expenseByCategory: Object.entries(expenseByCategory).map(([name, value]) => ({ name, value })),
    };
  });
  
  handleTransactionAdded(): void {
    this.isModalOpen.set(false);
  }

  private drawCharts(): void {
    setTimeout(() => {
        this.drawPieChart(this.incomeChartContainer, this.reportData().incomeByCategory);
        this.drawPieChart(this.expenseChartContainer, this.reportData().expenseByCategory);
    }, 0);
  }

  private drawPieChart(container: ElementRef, data: { name: string, value: number }[]): void {
    if (!container || !data || data.length === 0) {
        if(container) d3.select(container.nativeElement).select('svg').remove();
        return;
    }

    const element = container.nativeElement;
    d3.select(element).select('svg').remove();
    
    const width = element.clientWidth;
    const height = 300;
    const radius = Math.min(width, height) / 2;

    const svg = d3.select(element).append('svg')
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const color = d3.scaleOrdinal(d3.schemeCategory10);

    const pie = d3.pie().value((d: any) => d.value);
    const data_ready = pie(data);

    const arc = d3.arc().innerRadius(0).outerRadius(radius);

    svg.selectAll('path')
        .data(data_ready)
        .enter()
        .append('path')
        .attr('d', arc)
        .attr('fill', (d: any) => color(d.data.name))
        .attr('stroke', 'white')
        .style('stroke-width', '2px')
        .style('opacity', 0.7)
        .append("title")
        .text((d: any) => `${d.data.name}: ${d.data.value.toLocaleString()} ریال`);
  }
}