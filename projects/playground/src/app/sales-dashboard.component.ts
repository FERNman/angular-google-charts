import { Component } from '@angular/core';
import { ControlWrapperComponent, DashboardComponent, GoogleChartComponent } from 'angular-google-charts';

@Component({
  selector: 'app-sales-dashboard',
  standalone: true,
  imports: [DashboardComponent, ControlWrapperComponent, GoogleChartComponent],
  template: `
    <h2>Sales Dashboard</h2>
    <dashboard [data]="salesData" [columns]="salesColumns">
      <!-- Date range filter -->
      <control-wrapper [for]="[salesChart, regionChart]" type="DateRangeFilter" [options]="dateFilterOptions">
      </control-wrapper>

      <!-- Category filter -->
      <control-wrapper [for]="salesChart" type="CategoryFilter" [options]="categoryFilterOptions"> </control-wrapper>

      <!-- Charts controlled by filters -->
      <google-chart #salesChart type="LineChart" [view]="salesChartView"></google-chart>
      <google-chart #regionChart type="GeoChart" [view]="regionChartView"></google-chart>
    </dashboard>
  `,
  styles: [
    `
      :host {
        display: block;
        padding: 20px;
      }
      h2 {
        color: #333;
        margin-bottom: 20px;
      }
    `
  ]
})
export class SalesDashboardComponent {
  salesData = [
    [new Date(2024, 0, 1), 'DE', 1000],
    [new Date(2024, 0, 2), 'FR', 1200],
    [new Date(2024, 0, 3), 'BR', 800],
    [new Date(2024, 0, 4), 'JP', 1500],
    [new Date(2024, 0, 5), 'DE', 1100],
    [new Date(2024, 0, 6), 'FR', 1300]
  ];

  salesColumns = ['Date', 'Region', 'Sales'];

  salesChartView = {
    columns: [0, 2]
  };

  regionChartView = {
    columns: [1, 2]
  };

  dateFilterOptions = {
    filterColumnIndex: 0
  };

  categoryFilterOptions = {
    filterColumnIndex: 1,
    ui: { caption: 'Choose a region...' }
  };
}
