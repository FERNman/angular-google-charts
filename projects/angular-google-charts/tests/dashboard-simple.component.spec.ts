import { Component, Input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render, waitFor } from '@testing-library/angular';

import { Column, ControlWrapper, Dashboard, GoogleChart, Row } from 'angular-google-charts';

const DASHBOARD_TIMEOUT = 20000;

async function waitForSimpleDashboardReady(host: SimpleDashboardTestHostComponent): Promise<void> {
  await waitFor(
    () => {
      if (host.dashboardReadyCount === 0 || host.chartReadyCount === 0) {
        throw new Error('The simple dashboard is not ready yet.');
      }
    },
    { timeout: DASHBOARD_TIMEOUT }
  );
}

@Component({
  standalone: true,
  imports: [Dashboard, ControlWrapper, GoogleChart],
  template: `
    <dashboard
      [columns]="dashboardColumns"
      [data]="dashboardData"
      (ready)="dashboardReadyCount = dashboardReadyCount + 1"
    >
      <control-wrapper [for]="myChart" type="CategoryFilter" [options]="categoryFilterOptions"></control-wrapper>
      <google-chart #myChart type="ColumnChart" [data]="dashboardData" (ready)="chartReadyCount = chartReadyCount + 1">
      </google-chart>
    </dashboard>
  `
})
class SimpleDashboardTestHostComponent {
  @Input()
  public dashboardColumns: Column[] = ['Category', 'Value'];

  @Input()
  public dashboardData: Row[] = [
    ['A', 20],
    ['B', 35],
    ['C', 40],
    ['D', 25],
    ['E', 30]
  ];

  public categoryFilterOptions = {
    filterColumnIndex: 0
  };

  public dashboardReadyCount = 0;
  public chartReadyCount = 0;
}

describe('SimpleDashboardComponent', () => {
  afterEach(() => {
    // Destroy the components while google charts is still available
    TestBed.resetTestingModule();

    const scripts = document.querySelectorAll('script[src*="gstatic.com/charts"]');
    scripts.forEach(script => script.remove());

    if (typeof window !== 'undefined') {
      delete (window as any).google;
    }
  });

  it('should render a simple dashboard and emit ready', async () => {
    const { container, fixture } = await render(SimpleDashboardTestHostComponent);

    await waitForSimpleDashboardReady(fixture.componentInstance);

    expect(container.querySelector('.google-chart svg')).toBeVisible();
  });

  it('should redraw a simple dashboard when shared data changes', async () => {
    const initialData: Row[] = [
      ['A', 20],
      ['B', 35],
      ['C', 40],
      ['D', 25],
      ['E', 30]
    ];
    const updatedData: Row[] = [
      ['A', 24],
      ['B', 28],
      ['C', 46],
      ['D', 19],
      ['E', 33]
    ];

    const { container, fixture, rerender } = await render(SimpleDashboardTestHostComponent, {
      componentInputs: {
        dashboardColumns: ['Category', 'Value'],
        dashboardData: initialData
      }
    });

    await waitForSimpleDashboardReady(fixture.componentInstance);

    const initialDashboardReadyCount = fixture.componentInstance.dashboardReadyCount;
    const initialChartMarkup = container.querySelector('.google-chart svg')?.outerHTML;

    await rerender({
      componentInputs: {
        dashboardColumns: ['Category', 'Value'],
        dashboardData: updatedData
      }
    });

    await waitFor(
      () => {
        if (fixture.componentInstance.dashboardReadyCount <= initialDashboardReadyCount) {
          throw new Error('The simple dashboard has not emitted ready after data changes yet.');
        }

        if (container.querySelector('.google-chart svg')?.outerHTML === initialChartMarkup) {
          throw new Error('The simple dashboard chart markup has not changed yet.');
        }
      },
      { timeout: DASHBOARD_TIMEOUT }
    );

    expect(fixture.componentInstance.dashboardReadyCount).toBeGreaterThan(initialDashboardReadyCount);
    expect(container.querySelector('.google-chart svg')?.outerHTML).not.toBe(initialChartMarkup);
  });
});
