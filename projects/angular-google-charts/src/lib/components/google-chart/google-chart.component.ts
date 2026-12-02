import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Optional,
  Output,
  PLATFORM_ID,
  SimpleChanges
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, ReplaySubject, Subscription } from 'rxjs';
import { debounceTime, filter } from 'rxjs/operators';

import { getPackageForChart } from '../../helpers/get-package-for-chart';
import { createDataTable } from '../../helpers/create-data-table';
import { destroyWrapper } from '../../helpers/destroy-wrapper';
import { ScriptLoaderService } from '../../services/script-loader.service';
import { ChartType } from '../../types/chart-type';
import {
  ChartErrorEvent,
  ChartMouseLeaveEvent,
  ChartMouseOverEvent,
  ChartReadyEvent,
  ChartSelectionChangedEvent
} from '../../types/events';
import { Formatter } from '../../types/formatter';
import { ChartBase, Column, Row } from '../chart-base/chart-base.component';
import { DashboardComponent } from '../dashboard/dashboard.component';

@Component({
  selector: 'google-chart',
  standalone: true,
  template: '',
  styles: [':host { width: fit-content; display: block; }'],
  host: { class: 'google-chart' },
  exportAs: 'googleChart',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GoogleChartComponent implements ChartBase, OnInit, OnChanges, OnDestroy {
  /**
   * The type of the chart to create.
   */
  @Input()
  public type!: ChartType | `${ChartType}`;

  /**
   * Data used to initialize the table.
   *
   * This must also contain all roles that are set in the `columns` property.
   */
  @Input()
  public data!: Row[];

  /**
   * The columns the `data` consists of.
   * The length of this array must match the length of each row in the `data` object.
   *
   * If {@link https://developers.google.com/chart/interactive/docs/roles roles} should be applied, they must be included in this array as well.
   */
  @Input()
  public columns?: Column[];

  /**
   * A convenience property used to set the title of the chart.
   *
   * This can also be set using `options.title`, which, if existant, will overwrite this value.
   */
  @Input()
  public title?: string;

  /**
   * A convenience property used to set the width of the chart in pixels.
   *
   * This can also be set using `options.width`, which, if existant, will overwrite this value.
   */
  @Input()
  public width?: number;

  /**
   * A convenience property used to set the height of the chart in pixels.
   *
   * This can also be set using `options.height`, which, if existant, will overwrite this value.
   */
  @Input()
  public height?: number;

  /**
   * The chart-specific options. All options listen in the Google Charts documentation applying
   * to the chart type specified can be used here.
   */
  @Input()
  public options: object = {};

  /**
   * A view over the dashboard's shared data table.
   *
   * This is especially useful when the chart is used inside a dashboard and should only consume
   * a subset or reordering of the dashboard columns.
   */
  @Input()
  public view?: object | string;

  /**
   * Used to change the displayed value of the specified column in all rows.
   *
   * Each array element must consist of an instance of a [`formatter`](https://developers.google.com/chart/interactive/docs/reference#formatters)
   * and the index of the column you want the formatter to get applied to.
   */
  @Input()
  public formatters?: Formatter[];

  /**
   * If this is set to `true`, the chart will be redrawn whenever its element changes size,
   * e.g. when the window or a surrounding container is resized.
   * Defaults to `false` and should only be used when the size of the chart is relative,
   * e.g. `style="width: 100%"`.
   *
   * Note that this can impact performance.
   */
  @Input()
  public dynamicResize = false;

  @Output()
  public ready = new EventEmitter<ChartReadyEvent>();

  @Output()
  public error = new EventEmitter<ChartErrorEvent>();

  @Output()
  public select = new EventEmitter<ChartSelectionChangedEvent>();

  @Output()
  public mouseover = new EventEmitter<ChartMouseOverEvent>();

  @Output()
  public mouseleave = new EventEmitter<ChartMouseLeaveEvent>();

  private resizeSubscription?: Subscription;

  private dataTable: google.visualization.DataTable | undefined;
  private wrapper: google.visualization.ChartWrapper | undefined;
  private wrapperReadySubject = new ReplaySubject<google.visualization.ChartWrapper>(1);
  private initialized = false;
  private sizeAtLastDraw?: string;
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);

  private eventListeners = new Map<any, { eventName: string; callback: (...args: any[]) => void; handle: any }>();

  constructor(
    private element: ElementRef,
    private scriptLoaderService: ScriptLoaderService,
    @Optional() private dashboard?: DashboardComponent
  ) {}

  public get chart() {
    return this.chartWrapper.getChart();
  }

  public get wrapperReady$(): Observable<google.visualization.ChartWrapper> {
    return this.wrapperReadySubject.asObservable();
  }

  public get chartWrapper(): google.visualization.ChartWrapper {
    if (!this.wrapper) {
      throw new Error('Trying to access the chart wrapper before it was fully initialized');
    }

    return this.wrapper;
  }

  public set chartWrapper(wrapper: google.visualization.ChartWrapper) {
    this.wrapper = wrapper;
    this.drawChart();
  }

  public ngOnInit() {
    if (!this.type) {
      throw new Error(
        '[GoogleChartComponent] Required input "type" is not set. Please set the type of the chart to create.'
      );
    }

    if (!this.data && !this.dashboard) {
      throw new Error(
        '[GoogleChartComponent] Required input "data" is not set. Please set the data for the chart to create.'
      );
    }

    // We don't need to load any chart packages, the chart wrapper will handle this for us
    this.scriptLoaderService
      .loadChartPackages(getPackageForChart(this.type))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.dataTable = createDataTable(this.data, this.columns, this.formatters);

        // Only ever create the wrapper once to allow animations to happen when something changes.
        this.wrapper = new google.visualization.ChartWrapper({
          container: this.element.nativeElement,
          chartType: this.type,
          ...(this.dataTable ? { dataTable: this.dataTable } : {}),
          ...(this.view ? { view: this.view } : {}),
          options: this.mergeOptions()
        });

        this.registerChartEvents();

        this.wrapperReadySubject.next(this.wrapper);
        this.initialized = true;

        this.drawChart();
      });
  }

  public ngOnChanges(changes: SimpleChanges) {
    if (changes['dynamicResize']) {
      this.updateResizeListener();
    }

    if (this.initialized) {
      let shouldRedraw = false;
      if (changes['data'] || changes['columns'] || changes['formatters']) {
        this.dataTable = createDataTable(this.data, this.columns, this.formatters);
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        this.wrapper?.setDataTable(this.dataTable!);
        shouldRedraw = true;
      }

      if (changes['type']) {
        this.wrapper?.setChartType(this.type);
        shouldRedraw = true;
      }

      if (changes['options'] || changes['width'] || changes['height'] || changes['title']) {
        this.wrapper?.setOptions(this.mergeOptions());
        shouldRedraw = true;
      }

      if (changes['view']) {
        this.wrapper?.setView(this.view as any);
        shouldRedraw = true;
      }

      if (shouldRedraw) {
        this.drawChart();
      }
    }
  }

  public ngOnDestroy(): void {
    this.unsubscribeToResizeIfSubscribed();

    this.eventListeners.clear();
    if (this.wrapper) {
      destroyWrapper(this.wrapper);
    }
  }

  /**
   * For listening to events other than the most common ones (available via Output properties).
   *
   * Can be called after the chart emits that it's "ready".
   *
   * Returns a handle that can be used for `removeEventListener`.
   */
  public addEventListener(eventName: string, callback: (...args: any[]) => void): any {
    const handle = this.registerChartEvent(this.chart, eventName, callback);
    this.eventListeners.set(handle, { eventName, callback, handle });
    return handle;
  }

  public removeEventListener(handle: any): void {
    const entry = this.eventListeners.get(handle);
    if (entry) {
      google.visualization.events.removeListener(entry.handle);
      this.eventListeners.delete(handle);
    }
  }

  private updateResizeListener() {
    this.unsubscribeToResizeIfSubscribed();

    if (this.dynamicResize && isPlatformBrowser(this.platformId)) {
      this.resizeSubscription = this.observeSize()
        .pipe(
          debounceTime(100),
          // Drawing can change the element's size, e.g. its height. Only redraw for other size changes.
          filter(size => size !== this.sizeAtLastDraw)
        )
        .subscribe(() => {
          if (this.initialized) {
            this.drawChart();
          }
        });
    }
  }

  /**
   * Emits the size of the chart's element whenever it changes.
   */
  private observeSize(): Observable<string> {
    return new Observable<string>(subscriber => {
      const observer = new ResizeObserver(() => subscriber.next(this.getSize()));
      observer.observe(this.element.nativeElement);
      return () => observer.disconnect();
    });
  }

  private getSize(): string {
    const { width, height } = (this.element.nativeElement as HTMLElement).getBoundingClientRect();
    return `${width}x${height}`;
  }

  private unsubscribeToResizeIfSubscribed() {
    if (this.resizeSubscription != null) {
      this.resizeSubscription.unsubscribe();
      this.resizeSubscription = undefined;
    }
  }

  private mergeOptions(): object {
    return {
      title: this.title,
      width: this.width,
      height: this.height,
      ...this.options
    };
  }

  private registerChartEvents() {
    google.visualization.events.removeAllListeners(this.wrapper);

    this.registerChartEvent(this.wrapper, 'ready', () => {
      if (this.dynamicResize) {
        this.sizeAtLastDraw = this.getSize();
      }

      // This could also be done by checking if we already subscribed to the events
      google.visualization.events.removeAllListeners(this.chart);
      this.registerChartEvent(this.chart, 'onmouseover', (event: ChartMouseOverEvent) => this.mouseover.emit(event));
      this.registerChartEvent(this.chart, 'onmouseout', (event: ChartMouseLeaveEvent) => this.mouseleave.emit(event));
      this.registerChartEvent(this.chart, 'select', () => {
        const selection = this.chart?.getSelection();
        if (selection != null) {
          this.select.emit({ selection });
        }
      });
      this.eventListeners.forEach(x => (x.handle = this.registerChartEvent(this.chart, x.eventName, x.callback)));

      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      this.ready.emit({ chart: this.chart! });
    });

    this.registerChartEvent(this.wrapper, 'error', (error: ChartErrorEvent) => this.error.emit(error));
  }

  private registerChartEvent(object: any, eventName: string, callback: (...args: any[]) => void): any {
    return google.visualization.events.addListener(object, eventName, callback);
  }

  private drawChart() {
    if (this.dashboard != null) {
      // If this chart is part of a dashboard, the dashboard takes care of drawing
      return;
    }

    this.wrapper?.draw();
  }
}
