import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { GoogleChartsConfig, GOOGLE_CHARTS_CONFIG } from './types/google-charts-config';

/**
 * Configures Google Charts for the whole application.
 *
 * Optional: the components work without it, using the default configuration.
 *
 * @param config Optional configuration for Google Charts
 * @returns Environment providers for Google Charts
 *
 * @example
 * ```typescript
 * import { bootstrapApplication } from '@angular/platform-browser';
 * import { provideGoogleCharts } from 'angular-google-charts';
 *
 * bootstrapApplication(AppComponent, {
 *   providers: [
 *     provideGoogleCharts({ version: '49' })
 *   ]
 * });
 * ```
 */
export function provideGoogleCharts(config: GoogleChartsConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: GOOGLE_CHARTS_CONFIG, useValue: config }]);
}
