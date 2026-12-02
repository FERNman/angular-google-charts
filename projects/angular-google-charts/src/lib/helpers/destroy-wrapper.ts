/**
 * Removes all event listeners from a wrapper and its chart, and clears the chart.
 *
 * Google keeps references to registered listeners, which would otherwise keep destroyed components in memory.
 */
export function destroyWrapper(wrapper: google.visualization.ChartWrapper): void {
  const chart = wrapper.getChart() as (google.visualization.ChartBase & { clearChart?: () => void }) | null;
  if (chart) {
    google.visualization.events.removeAllListeners(chart);
    chart.clearChart?.();
  }

  google.visualization.events.removeAllListeners(wrapper);
}
