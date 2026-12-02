import { ChartType } from '../src/lib/types/chart-type';
import { Component, PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render, waitFor } from '@testing-library/angular';

import { GoogleChartComponent, Row, ScriptLoaderService } from 'angular-google-charts';
import { firstValueFrom } from 'rxjs';

describe('GoogleChartComponent', () => {
  it('should render a chart', async () => {
    const { container, fixture } = await render(GoogleChartComponent, {
      componentInputs: {
        type: ChartType.PieChart,
        columns: ['Task', 'Hours per Day'],
        data: [
          ['Work', 11],
          ['Eat', 2],
          ['Sleep', 7]
        ]
      }
    });

    await firstValueFrom(fixture.componentInstance.ready);

    expect(container.querySelector('svg')).toBeVisible();
  });

  it('should throw error when type is not provided', async () => {
    await expectAsync(
      render(GoogleChartComponent, {
        componentInputs: {
          columns: ['Task', 'Hours per Day'],
          data: [
            ['Work', 11],
            ['Eat', 2],
            ['Sleep', 7]
          ]
        }
      })
    ).toBeRejectedWithError(
      '[GoogleChartComponent] Required input "type" is not set. Please set the type of the chart to create.'
    );
  });

  it('should throw error when data is not provided', async () => {
    await expectAsync(
      render(GoogleChartComponent, {
        componentInputs: {
          type: ChartType.PieChart,
          columns: ['Task', 'Hours per Day']
        }
      })
    ).toBeRejectedWithError(
      '[GoogleChartComponent] Required input "data" is not set. Please set the data for the chart to create.'
    );
  });

  it('should update chart when data changes', async () => {
    const columns = ['Task', 'Hours per Day'];

    const { rerender, container, fixture } = await render(GoogleChartComponent, {
      componentInputs: {
        type: ChartType.PieChart,
        columns,
        data: [
          ['Work', 11],
          ['Eat', 2],
          ['Sleep', 7]
        ]
      }
    });

    await firstValueFrom(fixture.componentInstance.ready);
    expect(container.querySelector('svg')).toBeVisible();

    const initialSvg = container.querySelector('svg')?.outerHTML;
    expect(initialSvg).toBeDefined();

    await rerender({
      componentInputs: {
        type: ChartType.PieChart,
        columns,
        data: [
          ['Work', 10],
          ['Eat', 3],
          ['Sleep', 7]
        ]
      }
    });

    await waitFor(() => expect(container.querySelector('svg')?.outerHTML).not.toBe(initialSvg));

    expect(container.querySelector('svg')).toBeVisible();
  });

  it('should remove listeners and clear the chart on destroy', async () => {
    const { fixture } = await render(GoogleChartComponent, {
      componentInputs: {
        type: ChartType.PieChart,
        columns: ['Task', 'Hours per Day'],
        data: [
          ['Work', 11],
          ['Eat', 2]
        ]
      }
    });
    await firstValueFrom(fixture.componentInstance.ready);

    const wrapper = fixture.componentInstance.chartWrapper;
    const chart = wrapper.getChart() as google.visualization.PieChart;
    const removeAllListeners = spyOn(google.visualization.events, 'removeAllListeners').and.callThrough();
    const clearChart = spyOn(chart, 'clearChart').and.callThrough();

    fixture.destroy();

    expect(removeAllListeners).toHaveBeenCalledWith(wrapper);
    expect(removeAllListeners).toHaveBeenCalledWith(chart);
    expect(clearChart).toHaveBeenCalled();
  });

  it('should not create the chart when destroyed before google charts loaded', async () => {
    const { fixture } = await render(GoogleChartComponent, {
      componentInputs: {
        type: ChartType.PieChart,
        columns: ['Task', 'Hours per Day'],
        data: [['Work', 11]]
      }
    });

    fixture.destroy();
    await firstValueFrom(TestBed.inject(ScriptLoaderService).loadChartPackages('corechart'));

    expect(() => fixture.componentInstance.chartWrapper).toThrowError(/before it was fully initialized/);
  });

  it('should neither load google charts nor listen for resizes during server-side rendering', async () => {
    const addEventListener = spyOn(window, 'addEventListener').and.callThrough();

    const { fixture } = await render(GoogleChartComponent, {
      componentInputs: {
        type: ChartType.PieChart,
        columns: ['Task', 'Hours per Day'],
        data: [['Work', 11]],
        dynamicResize: true
      },
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }]
    });

    expect(addEventListener).not.toHaveBeenCalledWith('resize', jasmine.anything(), jasmine.anything());
    expect(() => fixture.componentInstance.chartWrapper).toThrowError(/before it was fully initialized/);
  });

  it('should redraw when its element is resized and dynamicResize is enabled', async () => {
    const settle = () => new Promise(resolve => setTimeout(resolve, 500));
    const { fixture } = await render(GoogleChartComponent, {
      componentInputs: {
        type: ChartType.PieChart,
        columns: ['Task', 'Hours per Day'],
        data: [
          ['Work', 11],
          ['Eat', 2]
        ],
        dynamicResize: true
      }
    });
    let draws = 0;
    fixture.componentInstance.ready.subscribe(() => draws++);
    const waitForDraws = (count: number) =>
      waitFor(() => {
        if (draws < count) {
          throw new Error(`Expected ${count} draws, got ${draws}`);
        }
      });

    await waitForDraws(1);
    await settle();
    const drawsBeforeResize = draws;

    (fixture.nativeElement as HTMLElement).style.width = '300px';
    await waitForDraws(drawsBeforeResize + 1);

    // Redrawing changes the element's height, which must not trigger further redraws
    await settle();
    expect(draws).toBe(drawsBeforeResize + 1);
  });

  it('should update its parent through outputs in a zoneless app', async () => {
    @Component({
      imports: [GoogleChartComponent],
      template: `
        <google-chart type="PieChart" [data]="data" (ready)="readyCount = readyCount + 1" />
        <span>{{ readyCount }}</span>
      `
    })
    class ZonelessHostComponent {
      public data: Row[] = [
        ['Work', 11],
        ['Eat', 2]
      ];
      public readyCount = 0;
    }

    const { container } = await render(ZonelessHostComponent, {
      providers: [provideZonelessChangeDetection()]
    });

    await waitFor(() => {
      if (container.querySelector('span')?.textContent !== '1') {
        throw new Error('The parent was not updated after the chart emitted ready');
      }
    });
  });

  // TODO: Test changing the input properties dynamically and checking if the chart updates accordingly.
  // TODO: Test for chart events like selection, error, etc.
});
