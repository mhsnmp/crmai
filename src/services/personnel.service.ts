
import { Injectable, signal, inject } from '@angular/core';
import { Employee, PayrollRun, PayrollRecord, PayrollSettings } from '../models/crm.models';
import { AccountingService } from './accounting.service';

@Injectable({
  providedIn: 'root',
})
export class PersonnelService {
  private accountingService = inject(AccountingService);

  private employees = signal<Employee[]>([
    { id: 1, name: 'آرش قاسمی', title: 'مدیر عملیات', department: 'Management', hireDate: '2022-01-15', status: 'Active', salaryType: 'Monthly', salaryAmount: 180000000, currency: 'IRR', childrenCount: 2, bankName: 'پاسارگاد', bankAccountNumber: '123-456-789' },
    { id: 2, name: 'نگار زمانی', title: 'کارشناس فروش', department: 'Sales', hireDate: '2022-05-20', status: 'Active', salaryType: 'Monthly', salaryAmount: 120000000, currency: 'IRR', childrenCount: 0, bankName: 'ملت', bankAccountNumber: '987-654-321' },
    { id: 3, name: 'شیما محمدی', title: 'مدیر مالی', department: 'Finance', hireDate: '2021-11-01', status: 'Active', salaryType: 'Monthly', salaryAmount: 160000000, currency: 'IRR', childrenCount: 1, bankName: 'سامان', bankAccountNumber: '456-789-123' },
    { id: 4, name: 'رضا حسینی', title: 'کارشناس عملیات', department: 'Operations', hireDate: '2023-08-01', status: 'On Leave', salaryType: 'Monthly', salaryAmount: 95000000, currency: 'IRR', childrenCount: 0, bankName: 'تجارت', bankAccountNumber: '789-123-456' },
  ]);

  private payrollHistory = signal<PayrollRun[]>([]);
  
  private payrollSettings = signal<PayrollSettings>({
    housingAllowance: 9000000,
    foodAllowance: 14000000,
    childAllowance: 7166000,
    socialSecurityRate: 0.07,
    socialSecurityCap: 501620000, // Approx. 7x minimum wage for 1403
  });

  private nextEmployeeId = 5;
  private nextPayrollRunId = 101;

  getEmployees = this.employees.asReadonly();
  getPayrollHistory = this.payrollHistory.asReadonly();
  getPayrollSettings = this.payrollSettings.asReadonly();

  updatePayrollSettings(newSettings: PayrollSettings): void {
    this.payrollSettings.set(newSettings);
  }

  addEmployee(employeeData: Omit<Employee, 'id'>): void {
    const newEmployee: Employee = {
      ...employeeData,
      id: this.nextEmployeeId++,
    };
    this.employees.update(current => [...current, newEmployee]);
  }

  updateEmployee(updatedEmployee: Employee): void {
    this.employees.update(current => 
      current.map(e => e.id === updatedEmployee.id ? updatedEmployee : e)
    );
  }
  
  private calculateTax(monthlyIncome: number): number {
    const annualIncome = monthlyIncome * 12;
    let annualTax = 0;

    // Based on 1403 (2024) tax brackets
    const brackets = [
        { upTo: 1440000000, rate: 0 },
        { upTo: 1992000000, rate: 0.10 },
        { upTo: 3312000000, rate: 0.15 },
        { upTo: 4800000000, rate: 0.20 },
        { upTo: Infinity, rate: 0.30 }
    ];

    let remainingIncome = annualIncome;
    let previousLimit = 0;

    for (const bracket of brackets) {
        if (remainingIncome <= 0) break;
        
        const taxableInBracket = Math.min(remainingIncome, bracket.upTo - previousLimit);
        annualTax += taxableInBracket * bracket.rate;
        remainingIncome -= taxableInBracket;
        previousLimit = bracket.upTo;
    }

    return Math.round(annualTax / 12);
  }

  runPayroll(): { success: boolean, message: string } {
    const now = new Date();
    const runDate = now.toISOString().split('T')[0];
    const currentPeriod = new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long' }).format(now);

    if (this.payrollHistory().some(p => p.period === currentPeriod)) {
      return { success: false, message: `حقوق برای ${currentPeriod} قبلا محاسبه شده است.` };
    }

    const activeEmployees = this.employees().filter(e => e.status === 'Active' && e.currency === 'IRR');
    const records: PayrollRecord[] = [];
    let totalAmount = 0;
    const settings = this.payrollSettings();

    for (const employee of activeEmployees) {
      const baseSalary = employee.salaryType === 'Monthly' ? employee.salaryAmount : employee.salaryAmount * 160;
      
      const housingAllowance = settings.housingAllowance;
      const foodAllowance = settings.foodAllowance;
      const childAllowance = employee.childrenCount * settings.childAllowance;
      const grossSalary = baseSalary + housingAllowance + foodAllowance + childAllowance;

      // Social Security calculation
      const insuredSalary = Math.min(baseSalary + housingAllowance + foodAllowance, settings.socialSecurityCap);
      const socialSecurity = Math.round(insuredSalary * settings.socialSecurityRate);

      // Tax calculation
      // For simplicity, tax is calculated on gross salary minus social security deduction.
      // Real calculations might have other exemptions.
      const taxableIncome = grossSalary - socialSecurity;
      const incomeTax = this.calculateTax(taxableIncome);
      
      const netSalary = grossSalary - socialSecurity - incomeTax;

      records.push({
        employeeId: employee.id,
        employeeName: employee.name,
        baseSalary,
        housingAllowance,
        foodAllowance,
        childAllowance,
        grossSalary,
        socialSecurity,
        incomeTax,
        netSalary,
      });
      totalAmount += netSalary;
    }

    const newPayrollRun: PayrollRun = {
      id: this.nextPayrollRunId++,
      runDate: runDate,
      period: currentPeriod,
      totalAmount,
      records
    };

    this.payrollHistory.update(current => [newPayrollRun, ...current]);
    
    // Create accounting transaction
    this.accountingService.addTransaction({
        date: runDate,
        type: 'Withdrawal',
        amount: totalAmount,
        description: `پرداخت حقوق و دستمزد دوره ${currentPeriod}`,
        category: 'حقوق و دستمزد',
    });

    return { success: true, message: `محاسبه حقوق برای ${currentPeriod} با موفقیت انجام شد.` };
  }
}