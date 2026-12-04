# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [21.0.0](https://github.com/FERNman/angular-google-charts/compare/v16.1.1...v21.0.0) (2026-12-04)


### ⚠ BREAKING CHANGES

* inputs are signals, so reading one in code needs a call, e.g. `chart.data()`. Outputs are `OutputEmitterRef`s; use `outputToObservable()` for RxJS operators. `mouseover` and `mouseleave` on `<google-chart>` are renamed to `chartMouseOver` and `chartMouseLeave`. `type` is now a required input on `<google-chart>` and `<control-wrapper>`, and `for` on `<control-wrapper>`.
* requires Angular 21 or newer. Use 16.x for Angular 16-20.

### Features

* add view input for charts inside dashboards ([#390](https://github.com/FERNman/angular-google-charts/issues/390)) ([b9f9a8e](https://github.com/FERNman/angular-google-charts/commit/b9f9a8e4641e418de58268686d06a27b618bb0bd))
* make all components standalone ([#405](https://github.com/FERNman/angular-google-charts/issues/405)) ([0c3bf41](https://github.com/FERNman/angular-google-charts/commit/0c3bf41f7f576c9330e36f910d98f4db71559804))
* make provideGoogleCharts optional ([#400](https://github.com/FERNman/angular-google-charts/issues/400)) ([3d7a26c](https://github.com/FERNman/angular-google-charts/commit/3d7a26c2040f5b11fd873de5508ea9c3ee859bb7))
* migrate inputs, outputs and queries to signals ([#411](https://github.com/FERNman/angular-google-charts/issues/411)) ([0efa97b](https://github.com/FERNman/angular-google-charts/commit/0efa97b6e1ab8d34837e3f684704c55df584eda7))
* redraw on container resize when dynamicResize is enabled ([#404](https://github.com/FERNman/angular-google-charts/issues/404)) ([e381b50](https://github.com/FERNman/angular-google-charts/commit/e381b50cad1fc6ecbbcb24e47d6cf0475b005e46))
* support Angular 21 and 22 ([#406](https://github.com/FERNman/angular-google-charts/issues/406)) ([d4bd9d8](https://github.com/FERNman/angular-google-charts/commit/d4bd9d8a8f340c4474d8ad2a70ef1299f900bb37))


### Bug Fixes

* accept string literals for chart and control types ([#392](https://github.com/FERNman/angular-google-charts/issues/392)) ([7815d3b](https://github.com/FERNman/angular-google-charts/commit/7815d3b466b9e6f7305d863b26320211692b6128))
* clean up listeners and charts on destroy ([#401](https://github.com/FERNman/angular-google-charts/issues/401)) ([9d89fdf](https://github.com/FERNman/angular-google-charts/commit/9d89fdf0a2ca7611d6d7abe57357a3a84d585ffa))
* load charts when the loader script is already on the page ([#399](https://github.com/FERNman/angular-google-charts/issues/399)) ([5249c28](https://github.com/FERNman/angular-google-charts/commit/5249c28bc96b909e508bb22169d25b6875e028a8))
* skip loading google charts during server-side rendering ([#402](https://github.com/FERNman/angular-google-charts/issues/402)) ([fce501d](https://github.com/FERNman/angular-google-charts/commit/fce501dfe4adef7791bf2777ccfc360ec96d8e52))


### Continuous Integration

* release with release-please ([#414](https://github.com/FERNman/angular-google-charts/issues/414)) ([a9ded6b](https://github.com/FERNman/angular-google-charts/commit/a9ded6be74a7a7972fec03c06e3c3dfe771df903))

### [16.1.1](https://github.com/FERNman/angular-google-charts/compare/v16.1.0...v16.1.1) (2026-12-01)

### Bug Fixes

- **deps:** resolve npm audit vulnerabilities ([#382](https://github.com/FERNman/angular-google-charts/issues/382)) ([e7e3317](https://github.com/FERNman/angular-google-charts/commit/e7e3317))

## [16.1.0](https://github.com/FERNman/angular-google-charts/compare/v16.0.2...v16.1.0) (2025-06-09)

### Features

- support standalone components 💛 ([396de00](https://github.com/FERNman/angular-google-charts/commit/396de00d5fe598f7af4698cf2f079e42b212b564))

### Bug Fixes

- compilation error in Angular 20 ([45fe7a4](https://github.com/FERNman/angular-google-charts/commit/45fe7a47e78e47107dc330008f83fbd4bbcebd36))

### [16.0.2](https://github.com/FERNman/angular-google-charts/compare/v16.0.1...v16.0.2) (2025-01-17)

### [16.0.1](https://github.com/FERNman/angular-google-charts/compare/v16.0.0...v16.0.1) (2024-09-12)

### Bug Fixes

- include typings in production build ([39cf41b](https://github.com/FERNman/angular-google-charts/commit/39cf41bb5ed4b0c57bbbc77d315fee8ddf8338b2))

## [16.0.0](https://github.com/FERNman/angular-google-charts/compare/v12.0.0...v16.0.0) (2024-09-12)

### ⚠ BREAKING CHANGES

- Angular 16 (#321)

- Angular 16 ([#321](https://github.com/FERNman/angular-google-charts/issues/321)) ([d236480](https://github.com/FERNman/angular-google-charts/commit/d236480e92f1436b5539a4e8b67a86f2d1f183d3))

## [12.0.0](https://github.com/FERNman/angular-google-charts/compare/v2.2.4...v12.0.0) (2024-09-12)

### Features

- expand `row` type ([#313](https://github.com/FERNman/angular-google-charts/issues/313)) ([ea6456b](https://github.com/FERNman/angular-google-charts/commit/ea6456b0747a3e17e364faa04a06492af0a1ce59))

### [2.2.4](https://github.com/FERNman/angular-google-charts/compare/v2.2.3...v2.2.4) (2024-09-02)

### Bug Fixes

- [#248](https://github.com/FERNman/angular-google-charts/issues/248) fixed WordTree in chart-type.ts, added sample WordTree ([#277](https://github.com/FERNman/angular-google-charts/issues/277)) ([34575a1](https://github.com/FERNman/angular-google-charts/commit/34575a1f757cc451a0f055280172c5686610c816))

### [2.2.3](https://github.com/FERNman/angular-google-charts/compare/v2.2.2...v2.2.3) (2022-07-18)

### [2.2.2](https://github.com/FERNman/angular-google-charts/compare/v2.2.1...v2.2.2) (2021-06-12)

### [2.2.1](https://github.com/FERNman/angular-google-charts/compare/v2.2.0...v2.2.1) (2021-05-03)

### Bug Fixes

- resize subscription memory leak ([#226](https://github.com/FERNman/angular-google-charts/issues/226)) ([c1f49a0](https://github.com/FERNman/angular-google-charts/commit/c1f49a05a6351ba9f5ef949baf47fa6cad191be4)), closes [#225](https://github.com/FERNman/angular-google-charts/issues/225)

## [2.2.0](https://github.com/FERNman/angular-google-charts/compare/v2.1.1...v2.2.0) (2021-04-19)

### Features

- add lazy loading for config ([#221](https://github.com/FERNman/angular-google-charts/issues/221)) ([f04d689](https://github.com/FERNman/angular-google-charts/commit/f04d689ac2a496b85ae51fa982f070edcb3dbe0c))

### [2.1.1](https://github.com/FERNman/angular-google-charts/compare/v2.1.0...v2.1.1) (2021-04-15)

### Bug Fixes

- loading correct package based on chart type ([#219](https://github.com/FERNman/angular-google-charts/issues/219)) ([d6e6922](https://github.com/FERNman/angular-google-charts/commit/d6e69226f80af3f7cd78cd925c562a99120f4ca5))

## [2.1.0](https://github.com/FERNman/angular-google-charts/compare/v2.0.1...v2.1.0) (2021-04-10)

### Features

- added support for add/remove custom event listeners ([65c6836](https://github.com/FERNman/angular-google-charts/commit/65c6836ce85f8db9be1f213491ea3a1c646bcaf9))
- add dashboard formatters ([9fbfefd](https://github.com/FERNman/angular-google-charts/commit/9fbfefd870f3e4b685433034e8ceed4f6ef9a3be))

### Bug Fixes

- get/set chartWrapper ([bf3a194](https://github.com/FERNman/angular-google-charts/commit/bf3a194e49a55fbbda2bef188e5bc02df44e89eb))

### [2.0.1](https://github.com/FERNman/angular-google-charts/compare/v2.0.0...v2.0.1) (2021-01-27)

## [2.0.0](https://github.com/FERNman/angular-google-charts/compare/v1.1.6...v2.0.0) (2021-01-16)

### ⚠ BREAKING CHANGES

- compile in strict mode

### Features

- **error-dash-events:** add error and ready listeners ([853dac4](https://github.com/FERNman/angular-google-charts/commit/853dac4c81408bcdb46819b5522196cf36f09755))

### Bug Fixes

- dataTable contains stale values ([4c9f7c6](https://github.com/FERNman/angular-google-charts/commit/4c9f7c69e7f4c7fd829b54687590d7858eb913d0))
- provide script-loader service in module ([a9dd652](https://github.com/FERNman/angular-google-charts/commit/a9dd65215b1f3e0eb2cf4d10350747cd84412a40))

- compile in strict mode ([d387928](https://github.com/FERNman/angular-google-charts/commit/d38792859231cabf4cf16d62da669fea5dbe7e32))

### [1.1.6](https://github.com/FERNman/angular-google-charts/compare/v1.1.5...v1.1.6) (2020-09-12)

### Bug Fixes

- compilation errors because of types ([24a5d6c](https://github.com/FERNman/angular-google-charts/commit/24a5d6c0b8c8e6e403e2ac4b9e0ab39196e76641)), closes [#167](https://github.com/FERNman/angular-google-charts/issues/167)

### [1.1.5](https://github.com/FERNman/angular-google-charts/compare/v1.1.4...v1.1.5) (2020-09-07)

### Bug Fixes

- incorrect documentation links ([eaba673](https://github.com/FERNman/angular-google-charts/commit/eaba67300582e8a49a03fcf698f5233d18271891))

### [1.1.4](https://github.com/FERNman/angular-google-charts/compare/v1.1.3...v1.1.4) (2020-04-26)

### Bug Fixes

- compile error when using typescript < 3.7 ([7e9ff39](https://github.com/FERNman/angular-google-charts/commit/7e9ff396ce7a92e4d23d6737f43f6fc050b07cd5)), closes [microsoft/typescript#33939](https://github.com/microsoft/typescript/issues/33939) [#140](https://github.com/FERNman/angular-google-charts/issues/140)

### [1.1.3](https://github.com/FERNman/angular-google-charts/compare/v1.1.2...v1.1.3) (2020-04-23)

### Bug Fixes

- no selector for directive error ([95e594b](https://github.com/FERNman/angular-google-charts/commit/95e594b38256ff88dd5d18313d3f478f4afdb8a5))

### [1.1.2](https://github.com/FERNman/angular-google-charts/compare/v1.1.1...v1.1.2) (2020-04-22)

### Bug Fixes

- select event not firing ([624b080](https://github.com/FERNman/angular-google-charts/commit/624b080d443e696b38c222b07f540bc52b8993bb))

### [1.1.1](https://github.com/FERNman/angular-google-charts/compare/v1.1.0...v1.1.1) (2020-04-22)

## [1.1.0](https://github.com/FERNman/angular-google-charts/compare/v0.1.6...v1.1.0) (2020-04-19)

### ⚠ BREAKING CHANGES

- always load the `google.visualization` namespace
- rename raw chart to chart wrapper
- raw chart component
- google chart component
- script loader service public interface

### Features

- add safe mode to config ([e11974c](https://github.com/FERNman/angular-google-charts/commit/e11974c9ae8a851329d99b00251051cb3f29059b))
- always load the `google.visualization` namespace ([1a9d892](https://github.com/FERNman/angular-google-charts/commit/1a9d892ff721693d6636b24670f325b91a533c05))
- controls and dashboards ([3c7c497](https://github.com/FERNman/angular-google-charts/commit/3c7c497edcfd9d11db61eafd1ed251349b6fa55f))
- editing charts ([c6eda2d](https://github.com/FERNman/angular-google-charts/commit/c6eda2db8b270f7289c911a789ba65aac1cb0d4e))
- provide config as object ([2d5953f](https://github.com/FERNman/angular-google-charts/commit/2d5953fb62401890e81d6d6cc170eb05ac797597))

### Bug Fixes

- mouse events emitting multiple times if chart is redrawn ([20e6ad1](https://github.com/FERNman/angular-google-charts/commit/20e6ad1e27018ad5c300b23c4a374c2d43b02466)), closes [#83](https://github.com/FERNman/angular-google-charts/issues/83)
- run callbacks after loading scripts in angular zone ([b567030](https://github.com/FERNman/angular-google-charts/commit/b567030fa7821549eef4ecde135c5431755a5271))

### improvement

- script loader service public interface ([8f1f36b](https://github.com/FERNman/angular-google-charts/commit/8f1f36b0254d6444cf5bc9da556176bac85713f3))

* google chart component ([013f978](https://github.com/FERNman/angular-google-charts/commit/013f978dae88cceb963983ae353574344c41726d))
* raw chart component ([ed88549](https://github.com/FERNman/angular-google-charts/commit/ed885493882d9c7266c28a44416cb406eccdafed))
* rename raw chart to chart wrapper ([875e71e](https://github.com/FERNman/angular-google-charts/commit/875e71e6eacaf119314d2b3e4d32d64cca35665d))
