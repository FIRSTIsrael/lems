import { Locales } from '@lems/localization';
import { normalizeQuery } from '../../../lib/search-query';

const countryNames = Object.keys(Locales).map(
  locale => new Intl.DisplayNames(locale, { type: 'region' })
);

export interface TeamSearch {
  term: string;
  region: string;
}

// Accept a country in any portal language, by itself or next to a team query.
export function resolveTeamSearch(value: string, regions: string[]): TeamSearch {
  const query = value.trim().replace(/\s+/g, ' ');
  const lower = query.toLowerCase();
  if (/\p{L}/u.test(query)) {
    for (const region of regions) {
      if (!/^[a-z]{2}$/i.test(region)) continue;
      const aliases = [region, ...countryNames.map(names => names.of(region))];
      for (const alias of aliases) {
        if (!alias) continue;
        const country = alias.toLowerCase();
        if (lower === country) return { region, term: '' };
        if (lower.startsWith(`${country} `))
          return { region, term: normalizeQuery(query.slice(country.length)) };
        if (lower.endsWith(` ${country}`))
          return { region, term: normalizeQuery(query.slice(0, -country.length)) };
      }
    }
  }
  return { region: '', term: normalizeQuery(query) };
}
