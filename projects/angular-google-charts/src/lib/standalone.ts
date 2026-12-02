import { ChartEditorComponent } from './components/chart-editor/chart-editor.component';
import { ChartWrapperComponent } from './components/chart-wrapper/chart-wrapper.component';
import { ControlWrapperComponent } from './components/control-wrapper/control-wrapper.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { GoogleChartComponent } from './components/google-chart/google-chart.component';

// Aliases for the names of the former standalone subclasses.
// `const` aliases, unlike `export { X as Y }`, are flagged as deprecated by editors.

/** @deprecated Use `GoogleChartComponent` instead. */
export const GoogleChart = GoogleChartComponent;
/** @deprecated Use `GoogleChartComponent` instead. */
export type GoogleChart = GoogleChartComponent;

/** @deprecated Use `ChartWrapperComponent` instead. */
export const ChartWrapper = ChartWrapperComponent;
/** @deprecated Use `ChartWrapperComponent` instead. */
export type ChartWrapper = ChartWrapperComponent;

/** @deprecated Use `DashboardComponent` instead. */
export const Dashboard = DashboardComponent;
/** @deprecated Use `DashboardComponent` instead. */
export type Dashboard = DashboardComponent;

/** @deprecated Use `ControlWrapperComponent` instead. */
export const ControlWrapper = ControlWrapperComponent;
/** @deprecated Use `ControlWrapperComponent` instead. */
export type ControlWrapper = ControlWrapperComponent;

/** @deprecated Use `ChartEditorComponent` instead. */
export const ChartEditor = ChartEditorComponent;
/** @deprecated Use `ChartEditorComponent` instead. */
export type ChartEditor = ChartEditorComponent;
