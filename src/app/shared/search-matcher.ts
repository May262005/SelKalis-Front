function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/(.)\1{2,}/g, '$1$1');
}

function isWithinEditDistance(left: string, right: string, limit: number): boolean {
  if (Math.abs(left.length - right.length) > limit) return false;

  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex++) {
    const current = [leftIndex];
    let rowMinimum = leftIndex;

    for (let rightIndex = 1; rightIndex <= right.length; rightIndex++) {
      const cost = left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;
      current[rightIndex] = Math.min(
        current[rightIndex - 1] + 1,
        previous[rightIndex] + 1,
        previous[rightIndex - 1] + cost
      );
      rowMinimum = Math.min(rowMinimum, current[rightIndex]);
    }

    if (rowMinimum > limit) return false;
    previous = current;
  }

  return previous[right.length] <= limit;
}

export function matchesSearch(term: string, values: Array<string | null | undefined>): boolean {
  const queryTokens = normalizeSearchText(term).split(/[^a-z0-9]+/).filter(Boolean);
  if (!queryTokens.length) return true;

  const contentTokens = values
    .filter((value): value is string => Boolean(value))
    .flatMap(value => normalizeSearchText(value).split(/[^a-z0-9]+/).filter(Boolean));

  return queryTokens.every(query => contentTokens.some(content => {
    if (content.includes(query)) return true;
    const maxDistance = query.length >= 7 ? 2 : query.length >= 4 ? 1 : 0;
    if (maxDistance === 0) return false;
    if (isWithinEditDistance(query, content, maxDistance)) return true;

    const minPrefixLength = Math.max(1, query.length - maxDistance);
    const maxPrefixLength = Math.min(content.length, query.length + maxDistance);
    for (let length = minPrefixLength; length <= maxPrefixLength; length++) {
      if (isWithinEditDistance(query, content.slice(0, length), maxDistance)) return true;
    }

    return false;
  }));
}
