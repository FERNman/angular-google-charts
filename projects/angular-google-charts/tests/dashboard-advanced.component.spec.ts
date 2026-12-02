import { Component, Input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render, waitFor } from '@testing-library/angular';

import { Column, ControlWrapper, Dashboard, GoogleChart, Row } from 'angular-google-charts';

const DASHBOARD_TIMEOUT = 20000;

async function waitForAdvancedDashboardReady(host: AdvancedDashboardTestHostComponent): Promise<void> {
  await waitFor(
    () => {
      if (host.dashboardReadyCount === 0 || host.salesChartReadyCount === 0 || host.regionChartReadyCount === 0) {
        throw new Error('The advanced dashboard is not ready yet.');
      }
    },
    { timeout: DASHBOARD_TIMEOUT }
  );
}

@Component({
  standalone: true,
  imports: [Dashboard, ControlWrapper, GoogleChart],
  template: `
    <dashboard [data]="salesData" [columns]="salesColumns" (ready)="dashboardReadyCount = dashboardReadyCount + 1">
      <control-wrapper [for]="[salesChart, regionChart]" type="DateRangeFilter" [options]="dateFilterOptions">
      </control-wrapper>
      <control-wrapper [for]="salesChart" type="CategoryFilter" [options]="categoryFilterOptions"> </control-wrapper>
      <google-chart
        #salesChart
        type="LineChart"
        [view]="salesChartView"
        (ready)="salesChartReadyCount = salesChartReadyCount + 1"
      ></google-chart>
      <google-chart
        #regionChart
        type="GeoChart"
        [view]="regionChartView"
        (ready)="regionChartReadyCount = regionChartReadyCount + 1"
      ></google-chart>
    </dashboard>
  `
})
class AdvancedDashboardTestHostComponent {
  @Input()
  public salesData: Row[] = [
    [new Date(2024, 0, 1), 'North', 1000],
    [new Date(2024, 0, 2), 'South', 1200],
    [new Date(2024, 0, 3), 'East', 800],
    [new Date(2024, 0, 4), 'West', 1500],
    [new Date(2024, 0, 5), 'North', 1100],
    [new Date(2024, 0, 6), 'South', 1300]
  ];

  @Input()
  public salesColumns: Column[] = ['Date', 'Region', 'Sales'];

  @Input()
  public dateFilterOptions = {
    filterColumnIndex: 0
  };

  @Input()
  public categoryFilterOptions = {
    filterColumnIndex: 1,
    ui: { caption: 'Choose a region...' }
  };

  @Input()
  public salesChartView = {
    columns: [0, 2]
  };

  @Input()
  public regionChartView = {
    columns: [1, 2]
  };

  public dashboardReadyCount = 0;
  public salesChartReadyCount = 0;
  public regionChartReadyCount = 0;
}

describe('AdvancedDashboardComponent', () => {
  afterEach(() => {
    // Destroy the components while google charts is still available
    TestBed.resetTestingModule();

    const scripts = document.querySelectorAll('script[src*="gstatic.com/charts"]');
    scripts.forEach(script => script.remove());

    if (typeof window !== 'undefined') {
      delete (window as any).google;
    }
  });

  it('should render an advanced dashboard with multi-chart bindings', async () => {
    const { container, fixture } = await render(AdvancedDashboardTestHostComponent);

    await waitForAdvancedDashboardReady(fixture.componentInstance);

    const chartHosts = Array.from(container.querySelectorAll('.google-chart'));
    expect(chartHosts.length).toBe(2);
    chartHosts.forEach(chartHost => expect(chartHost.childElementCount).toBeGreaterThan(0));
  });

  it('should redraw the advanced dashboard when shared data changes', async () => {
    const initialData: Row[] = [
      [new Date(2024, 0, 1), 'North', 1000],
      [new Date(2024, 0, 2), 'South', 1200],
      [new Date(2024, 0, 3), 'East', 800],
      [new Date(2024, 0, 4), 'West', 1500],
      [new Date(2024, 0, 5), 'North', 1100],
      [new Date(2024, 0, 6), 'South', 1300]
    ];
    const updatedData: Row[] = [
      [new Date(2024, 0, 1), 'North', 900],
      [new Date(2024, 0, 2), 'South', 1400],
      [new Date(2024, 0, 3), 'East', 950],
      [new Date(2024, 0, 4), 'West', 1700],
      [new Date(2024, 0, 5), 'North', 1050],
      [new Date(2024, 0, 6), 'South', 1250]
    ];

    const { fixture, rerender } = await render(AdvancedDashboardTestHostComponent, {
      componentInputs: {
        salesData: initialData,
        salesColumns: ['Date', 'Region', 'Sales'],
        dateFilterOptions: { filterColumnIndex: 0 },
        categoryFilterOptions: {
          filterColumnIndex: 1,
          ui: { caption: 'Choose a region...' }
        },
        salesChartView: { columns: [0, 2] },
        regionChartView: { columns: [1, 2] }
      }
    });

    await waitForAdvancedDashboardReady(fixture.componentInstance);

    const initialDashboardReadyCount = fixture.componentInstance.dashboardReadyCount;

    await rerender({
      componentInputs: {
        salesData: updatedData,
        salesColumns: ['Date', 'Region', 'Sales'],
        dateFilterOptions: { filterColumnIndex: 0 },
        categoryFilterOptions: {
          filterColumnIndex: 1,
          ui: { caption: 'Choose a region...' }
        },
        salesChartView: { columns: [0, 2] },
        regionChartView: { columns: [1, 2] }
      }
    });

    await waitFor(
      () => {
        if (fixture.componentInstance.dashboardReadyCount <= initialDashboardReadyCount) {
          throw new Error('The advanced dashboard has not emitted ready after data changes yet.');
        }

        if (
          fixture.componentInstance.salesChartReadyCount <= 1 ||
          fixture.componentInstance.regionChartReadyCount <= 1
        ) {
          throw new Error('The advanced dashboard charts have not redrawn after data changes yet.');
        }
      },
      { timeout: DASHBOARD_TIMEOUT }
    );

    expect(fixture.componentInstance.dashboardReadyCount).toBeGreaterThan(initialDashboardReadyCount);
    expect(fixture.componentInstance.salesChartReadyCount).toBeGreaterThan(1);
    expect(fixture.componentInstance.regionChartReadyCount).toBeGreaterThan(1);
  });
});
