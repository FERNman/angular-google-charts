import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ChartType, GoogleChartComponent, Row, ScriptLoaderService } from 'angular-google-charts';

import { createFixture } from './create-fixture';

const columns = ['Task', 'Hours per Day'];
const data: Row[] = [
  ['Work', 11],
  ['Eat', 2],
  ['Sleep', 7]
];

describe('GoogleChartComponent', () => {
  it('should render a chart', async () => {
    const fixture = await createFixture(GoogleChartComponent, { type: ChartType.PieChart, columns, data });

    await firstValueFrom(fixture.componentInstance.ready);

    await expect.element(fixture.nativeElement.querySelector('svg')).toBeVisible();
  });

  it('should throw error when type is not provided', async () => {
    await expect(createFixture(GoogleChartComponent, { columns, data })).rejects.toThrowError(
      '[GoogleChartComponent] Required input "type" is not set. Please set the type of the chart to create.'
    );
  });

  it('should throw error when data is not provided', async () => {
    await expect(createFixture(GoogleChartComponent, { type: ChartType.PieChart, columns })).rejects.toThrowError(
      '[GoogleChartComponent] Required input "data" is not set. Please set the data for the chart to create.'
    );
  });

  it('should update chart when data changes', async () => {
    const fixture = await createFixture(GoogleChartComponent, { type: ChartType.PieChart, columns, data });
    await firstValueFrom(fixture.componentInstance.ready);
    const initialSvg = fixture.nativeElement.querySelector('svg')?.outerHTML;
    expect(initialSvg).toBeDefined();

    fixture.componentRef.setInput('data', [
      ['Work', 10],
      ['Eat', 3],
      ['Sleep', 7]
    ]);
    await fixture.whenStable();

    await vi.waitFor(() => expect(fixture.nativeElement.querySelector('svg')?.outerHTML).not.toBe(initialSvg));
    await expect.element(fixture.nativeElement.querySelector('svg')).toBeVisible();
  });

  it('should remove listeners and clear the chart on destroy', async () => {
    const fixture = await createFixture(GoogleChartComponent, { type: ChartType.PieChart, columns, data });
    await firstValueFrom(fixture.componentInstance.ready);

    const wrapper = fixture.componentInstance.chartWrapper;
    const chart = wrapper.getChart() as google.visualization.PieChart;
    const removeAllListeners = vi.spyOn(google.visualization.events, 'removeAllListeners');
    const clearChart = vi.spyOn(chart, 'clearChart');

    fixture.destroy();

    expect(removeAllListeners).toHaveBeenCalledWith(wrapper);
    expect(removeAllListeners).toHaveBeenCalledWith(chart);
    expect(clearChart).toHaveBeenCalled();
  });

  it('should not create the chart when destroyed before google charts loaded', async () => {
    const fixture = await createFixture(GoogleChartComponent, { type: ChartType.PieChart, columns, data });

    fixture.destroy();
    await firstValueFrom(TestBed.inject(ScriptLoaderService).loadChartPackages('corechart'));

    expect(() => fixture.componentInstance.chartWrapper).toThrowError(/before it was fully initialized/);
  });

  it('should neither load google charts nor listen for resizes during server-side rendering', async () => {
    const addEventListener = vi.spyOn(window, 'addEventListener');

    const fixture = await createFixture(
      GoogleChartComponent,
      { type: ChartType.PieChart, columns, data, dynamicResize: true },
      [{ provide: PLATFORM_ID, useValue: 'server' }]
    );

    expect(addEventListener).not.toHaveBeenCalledWith('resize', expect.anything(), expect.anything());
    expect(() => fixture.componentInstance.chartWrapper).toThrowError(/before it was fully initialized/);
  });

  it('should redraw when its element is resized and dynamicResize is enabled', async () => {
    const settle = () => new Promise(resolve => setTimeout(resolve, 500));
    const fixture = await createFixture(GoogleChartComponent, {
      type: ChartType.PieChart,
      columns,
      data,
      dynamicResize: true
    });
    let draws = 0;
    fixture.componentInstance.ready.subscribe(() => draws++);

    await vi.waitFor(() => expect(draws).toBeGreaterThan(0));
    await settle();
    const drawsBeforeResize = draws;

    (fixture.nativeElement as HTMLElement).style.width = '300px';
    await vi.waitFor(() => expect(draws).toBe(drawsBeforeResize + 1));

    // Redrawing changes the element's height, which must not trigger further redraws
    await settle();
    expect(draws).toBe(drawsBeforeResize + 1);
  });

  // The tests run zoneless, so this only passes if outputs trigger change detection in the parent
  it('should update its parent through outputs', async () => {
    @Component({
      imports: [GoogleChartComponent],
      template: `
        <google-chart type="PieChart" [data]="data" (ready)="readyCount = readyCount + 1" />
        <span>{{ readyCount }}</span>
      `
    })
    class HostComponent {
      public data = data;
      public readyCount = 0;
    }

    const fixture = await createFixture(HostComponent);

    await vi.waitFor(() => expect(fixture.nativeElement.querySelector('span')?.textContent).toBe('1'));
  });

  // TODO: Test changing the input properties dynamically and checking if the chart updates accordingly.
  // TODO: Test for chart events like selection, error, etc.
});
