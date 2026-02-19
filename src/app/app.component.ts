
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MainLayoutComponent } from './features/layout/main-layout.component';

@Component({
  selector: 'app-root',
  template: `
    <app-main-layout />
  `,
  imports: [MainLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
