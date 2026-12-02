import {
  ChartEditor,
  ChartEditorComponent,
  ChartWrapper,
  ChartWrapperComponent,
  ControlWrapper,
  ControlWrapperComponent,
  Dashboard,
  DashboardComponent,
  GoogleChart,
  GoogleChartComponent
} from 'angular-google-charts';

describe('Deprecated aliases', () => {
  it('should refer to the standalone components', () => {
    expect(GoogleChart).toBe(GoogleChartComponent);
    expect(ChartWrapper).toBe(ChartWrapperComponent);
    expect(Dashboard).toBe(DashboardComponent);
    expect(ControlWrapper).toBe(ControlWrapperComponent);
    expect(ChartEditor).toBe(ChartEditorComponent);
  });
});
