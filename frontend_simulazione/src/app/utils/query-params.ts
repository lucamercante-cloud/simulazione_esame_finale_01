// Filtri -> parametri dell'indirizzo: i filtri vuoti vengono tolti (null = parametro rimosso)
//   { stato: 'expired', corso: '' }  ->  ?stato=expired
export function toQueryParams(filters: Record<string, string>): Record<string, string | null> {
  return Object.fromEntries(Object.entries(filters).map(([key, value]) => [key, value || null]));
}
