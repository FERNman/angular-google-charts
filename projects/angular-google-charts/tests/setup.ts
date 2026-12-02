import { getTestBed, TestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import JasmineDOM from '@testing-library/jasmine-dom';

beforeAll(() => {
  jasmine.addMatchers(JasmineDOM);
});

// Specs run in random order, so every spec starts without google charts loaded
afterEach(() => {
  // Destroy the components first, their cleanup still uses google charts
  TestBed.resetTestingModule();

  document.querySelectorAll('script[src*="gstatic.com/charts"]').forEach(script => script.remove());
  delete (window as any).google;
});

getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
