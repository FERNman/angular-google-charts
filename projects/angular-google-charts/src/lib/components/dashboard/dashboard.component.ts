import {
  ChangeDetectionStrategy,
  Component,
  ContentChildren,
  DestroyRef,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  SimpleChanges
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { combineLatest } from 'rxjs';

import { createDataTable } from '../../helpers/create-data-table';
import { ScriptLoaderService } from '../../services/script-loader.service';
import { ChartErrorEvent } from '../../types/events';
import { Formatter } from '../../types/formatter';
import { Column, Row } from '../chart-base/chart-base.component';
import { ControlWrapperComponent } from '../control-wrapper/control-wrapper.component';

@Component({
  selector: 'dashboard',
  standalone: true,
  template: '<ng-content></ng-content>',
  changeDetection: ChangeDetectionStrategy.OnPush,
  exportAs: 'dashboard',
  host: { class: 'dashboard' }
})
export class DashboardComponent implements OnInit, OnChanges, OnDestroy {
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
   * Used to change the displayed value of the specified column in all rows.
   *
   * Each array element must consist of an instance of a [`formatter`](https://developers.google.com/chart/interactive/docs/reference#formatters)
   * and the index of the column you want the formatter to get applied to.
   */
  @Input()
  public formatters?: Formatter[];

  /**
   * The dashboard has completed drawing and is ready to accept changes.
   *
   * The ready event will also fire:
   * - after the completion of a dashboard refresh triggered by a user or programmatic interaction with one of the controls,
   * - after redrawing any chart on the dashboard.
   */
  @Output()
  public ready = new EventEmitter<void>();

  /**
   * Emits when an error occurs when attempting to render the dashboard.
   * One or more of the controls and charts that are part of the dashboard may have failed rendering.
   */
  @Output()
  public error = new EventEmitter<ChartErrorEvent>();

  @ContentChildren(ControlWrapperComponent)
  private controlWrappers!: QueryList<ControlWrapperComponent>;

  private dashboard?: google.visualization.Dashboard;
  private dataTable?: google.visualization.DataTable;
  private initialized = false;
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private element: ElementRef,
    private loaderService: ScriptLoaderService
  ) {}

  public ngOnInit() {
    this.loaderService
      .loadChartPackages('controls')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.dataTable = createDataTable(this.data, this.columns, this.formatters);
        this.createDashboard();
        this.initialized = true;
      });
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (!this.initialized) {
      return;
    }

    if (changes['data'] || changes['columns'] || changes['formatters']) {
      this.dataTable = createDataTable(this.data, this.columns, this.formatters);

      if (this.dataTable) {
        this.dashboard?.draw(this.dataTable);
      }
    }
  }

  public ngOnDestroy(): void {
    if (this.dashboard) {
      google.visualization.events.removeAllListeners(this.dashboard);
    }
  }

  private createDashboard(): void {
    // TODO: This should happen in the control wrapper
    // However, I don't yet know how to do this because then `bind()` would get called multiple times
    // for the same control if something changes. This is not supported by google charts as far as I can tell
    // from their source code.
    const controlWrappersReady$ = this.controlWrappers.map(control => control.wrapperReady$);
    const chartsReady$ = this.controlWrappers
      .map(control => control.for)
      .map(charts => {
        if (Array.isArray(charts)) {
          // CombineLatest waits for all observables
          return combineLatest(charts.map(chart => chart.wrapperReady$));
        } else {
          return charts.wrapperReady$;
        }
      });

    // We have to wait for all chart wrappers and control wrappers to be initialized
    // before we can compose them together to create the dashboard
    combineLatest([...controlWrappersReady$, ...chartsReady$])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.dashboard = new google.visualization.Dashboard(this.element.nativeElement);
        this.initializeBindings();
        this.registerEvents();
        if (!this.dataTable) {
          console.warn(
            'No data table provided to the dashboard. Please provide a data table before drawing the dashboard.'
          );
        } else {
          this.dashboard.draw(this.dataTable);
        }
      });
  }

  private registerEvents(): void {
    google.visualization.events.removeAllListeners(this.dashboard);

    google.visualization.events.addListener(this.dashboard, 'ready', () => this.ready.emit());
    google.visualization.events.addListener(this.dashboard, 'error', (error: ChartErrorEvent) =>
      this.error.emit(error)
    );
  }

  private initializeBindings(): void {
    this.controlWrappers.forEach(control => {
      if (Array.isArray(control.for)) {
        const chartWrappers = control.for.map(chart => chart.chartWrapper);
        this.dashboard?.bind(control.controlWrapper, chartWrappers);
      } else {
        this.dashboard?.bind(control.controlWrapper, control.for.chartWrapper);
      }
    });
  }
}
