
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SettingsService } from '../../core/services/settings.service';
import { ScoringRule } from '../../core/models/crm.models';

@Component({
  selector: 'app-lead-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './lead-settings.component.html',
  styleUrls: ['./lead-settings.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeadSettingsComponent {
  settingsService = inject(SettingsService);
  fb = inject(FormBuilder);

  kanbanStatuses = this.settingsService.kanbanStatuses;
  scoringRules = this.settingsService.scoringRules;

  newStatusForm = this.fb.group({
    name: ['', Validators.required],
  });

  newRuleForm = this.fb.group({
    description: ['', Validators.required],
    points: [0, [Validators.required, Validators.min(1)]],
  });

  addStatus(): void {
    if (this.newStatusForm.valid) {
      const { name } = this.newStatusForm.value;
      if (name) {
        this.settingsService.addKanbanStatus(name);
        this.newStatusForm.reset();
      }
    }
  }

  removeStatus(statusId: number): void {
    this.settingsService.removeKanbanStatus(statusId);
  }

  addRule(): void {
    if (this.newRuleForm.valid) {
      const { description, points } = this.newRuleForm.value;
      if (description && points) {
        const newRule: Omit<ScoringRule, 'id'> = {
          description,
          points,
          // This is a simplified condition for demonstration
          condition: { type: 'source' } 
        };
        this.settingsService.addScoringRule(newRule);
        this.newRuleForm.reset();
      }
    }
  }

  removeRule(ruleId: number): void {
    this.settingsService.removeScoringRule(ruleId);
  }
}
