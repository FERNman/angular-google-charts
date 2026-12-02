import { Component, input } from '@angular/core';
import { Column, ControlWrapperComponent, DashboardComponent, GoogleChartComponent, Row } from 'angular-google-charts';

import { createFixture } from './create-fixture';

const DASHBOARD_TIMEOUT = 20000;

async function waitForSimpleDashboardReady(host: SimpleDashboardTestHostComponent): Promise<void> {
  await vi.waitFor(
    () => {
      if (host.dashboardReadyCount === 0 || host.chartReadyCount === 0) {
        throw new Error('The simple dashboard is not ready yet.');
      }
    },
    { timeout: DASHBOARD_TIMEOUT }
  );
}

@Component({
  imports: [DashboardComponent, ControlWrapperComponent, GoogleChartComponent],
  template: `
    <dashboard
      [columns]="dashboardColumns()"
      [data]="dashboardData()"
      (ready)="dashboardReadyCount = dashboardReadyCount + 1"
    >
      <control-wrapper [for]="myChart" type="CategoryFilter" [options]="categoryFilterOptions"></control-wrapper>
      <google-chart
        #myChart
        type="ColumnChart"
        [data]="dashboardData()"
        (ready)="chartReadyCount = chartReadyCount + 1"
      >
      </google-chart>
    </dashboard>
  `
})
class SimpleDashboardTestHostComponent {
  public readonly dashboardColumns = input<Column[]>(['Category', 'Value']);

  public readonly dashboardData = input<Row[]>([
    ['A', 20],
    ['B', 35],
    ['C', 40],
    ['D', 25],
    ['E', 30]
  ]);

  public categoryFilterOptions = {
    filterColumnIndex: 0
  };

  public dashboardReadyCount = 0;
  public chartReadyCount = 0;
}

describe('SimpleDashboardComponent', () => {
  it('should render a simple dashboard and emit ready', async () => {
    const fixture = await createFixture(SimpleDashboardTestHostComponent);

    await waitForSimpleDashboardReady(fixture.componentInstance);

    await expect.element(fixture.nativeElement.querySelector('.google-chart svg')).toBeVisible();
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

    const fixture = await createFixture(SimpleDashboardTestHostComponent, {
      dashboardColumns: ['Category', 'Value'],
      dashboardData: initialData
    });
    const container = fixture.nativeElement as HTMLElement;

    await waitForSimpleDashboardReady(fixture.componentInstance);

    const initialDashboardReadyCount = fixture.componentInstance.dashboardReadyCount;
    const initialChartMarkup = container.querySelector('.google-chart svg')?.outerHTML;

    fixture.componentRef.setInput('dashboardData', updatedData);
    await fixture.whenStable();

    await vi.waitFor(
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
