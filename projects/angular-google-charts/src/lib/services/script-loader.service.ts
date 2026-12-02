import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, LOCALE_ID, NgZone, PLATFORM_ID } from '@angular/core';
import { EMPTY, Observable, of, Subject } from 'rxjs';
import { map, mergeMap, switchMap } from 'rxjs/operators';

import { getDefaultConfig } from '../helpers/get-default-config';
import { GoogleChartsConfig, GOOGLE_CHARTS_LAZY_CONFIG } from '../types/google-charts-config';

@Injectable({ providedIn: 'root' })
export class ScriptLoaderService {
  private readonly scriptSource = 'https://www.gstatic.com/charts/loader.js';
  private readonly scriptLoadSubject = new Subject<void>();
  private isLoadingScript = false;

  constructor(
    private zone: NgZone,
    @Inject(LOCALE_ID) private localeId: string,
    @Inject(GOOGLE_CHARTS_LAZY_CONFIG) private readonly config$: Observable<GoogleChartsConfig>,
    @Inject(PLATFORM_ID) private readonly platformId: object
  ) {}

  /**
   * Checks whether `google.charts` is available.
   *
   * If not, it can be loaded by calling `loadChartPackages`.
   *
   * @returns `true` if `google.charts` is available, `false` otherwise.
   */
  public isGoogleChartsAvailable(): boolean {
    if (typeof google === 'undefined' || typeof google.charts === 'undefined') {
      return false;
    }

    return true;
  }

  /**
   * Loads the Google Chart script and the provided chart packages.
   * Can be called multiple times to load more packages.
   *
   * When called without any arguments, this will just load the default package
   * containing the namespaces `google.charts` and `google.visualization` without any charts.
   *
   * @param packages The packages to load.
   * @returns A stream emitting as soon as the chart packages are loaded.
   * During server-side rendering, the stream completes without emitting.
   */
  public loadChartPackages(...packages: string[]): Observable<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return EMPTY;
    }

    return this.loadScript().pipe(
      mergeMap(() => this.config$),
      map(config => ({ ...getDefaultConfig(), ...(config || {}) })),
      switchMap((googleChartsConfig: GoogleChartsConfig) => {
        return new Observable<void>(observer => {
          const config = {
            packages,
            language: this.localeId,
            mapsApiKey: googleChartsConfig.mapsApiKey,
            safeMode: googleChartsConfig.safeMode
          };

          google.charts.load(googleChartsConfig.version ?? 'current', config).catch(err => {
            this.zone.run(() => {
              observer.error(new Error(`Failed to load Google Charts packages: ${err.message}`));
            });
          });
          google.charts.setOnLoadCallback(() => {
            this.zone.run(() => {
              observer.next(void 0);
              observer.complete();
            });
          });
        });
      })
    );
  }

  /**
   * Loads the Google Charts script. After the script is loaded, `google.charts` is defined.
   *
   * @returns A stream emitting as soon as loading has completed.
   * If the google charts script is already loaded, the stream emits immediately.
   */
  private loadScript(): Observable<void> {
    if (this.isGoogleChartsAvailable()) {
      return of(undefined);
    } else if (!this.isLoadingScript) {
      this.isLoadingScript = true;

      // The script might already be on the page, e.g. added in `index.html` or by another app
      const script = this.getGoogleChartsScript() ?? this.createGoogleChartsScript();
      script.addEventListener('load', () => {
        this.zone.run(() => {
          this.scriptLoadSubject.next();
          this.scriptLoadSubject.complete();
        });
      });

      script.addEventListener('error', () => {
        this.zone.run(() => {
          console.error('Failed to load the google charts script!');
          this.scriptLoadSubject.error(new Error('Failed to load the google charts script!'));
        });
      });
    }

    return this.scriptLoadSubject.asObservable();
  }

  private getGoogleChartsScript(): HTMLScriptElement | undefined {
    const pageScripts = Array.from(document.getElementsByTagName('script'));
    return pageScripts.find(script => script.src === this.scriptSource);
  }

  private createGoogleChartsScript(): HTMLScriptElement {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = this.scriptSource;
    script.async = true;
    document.getElementsByTagName('head')[0].appendChild(script);
    return script;
  }
}
