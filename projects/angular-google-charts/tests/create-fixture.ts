import { Provider, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

/**
 * Creates a component with the given inputs and waits until it's stable.
 */
export async function createFixture<T>(
  component: Type<T>,
  inputs: Record<string, unknown> = {},
  providers: Provider[] = []
) {
  TestBed.configureTestingModule({ providers });
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  await fixture.whenStable();
  return fixture;
}
