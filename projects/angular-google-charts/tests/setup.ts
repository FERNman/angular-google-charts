import { TestBed } from '@angular/core/testing';

// Every spec starts without google charts loaded
afterEach(() => {
  // Destroy the components first, their cleanup still uses google charts
  TestBed.resetTestingModule();

  document.querySelectorAll('script[src*="gstatic.com/charts"]').forEach(script => script.remove());
  delete (window as any).google;
});
