import { describe, expect, it } from 'vitest';
import { matchesSearch } from './search-matcher';

describe('matchesSearch', () => {
  it('matches common spelling mistakes and repeated letters', () => {
    expect(matchesSearch('Rorilla', ['Dolor de rodilla'])).toBe(true);
    expect(matchesSearch('Rodillaaa', ['Dolor de rodilla'])).toBe(true);
  });

  it('matches a misspelled medication when searching by its approximate prefix', () => {
    expect(matchesSearch('Para', ['Parecetamol'])).toBe(true);
  });

  it('matches without accents and requires all query words', () => {
    expect(matchesSearch('infeccion', ['Infección respiratoria'])).toBe(true);
    expect(matchesSearch('infeccion dental', ['Infección respiratoria'])).toBe(false);
  });
});
