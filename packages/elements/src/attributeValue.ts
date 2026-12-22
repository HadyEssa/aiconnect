// The on/off attributes of an element, such as `free-answers` and `tool-images`: a page's own templating
// writes the value, and some of it writes `False` or `FALSE` where the docs write `false`, as Django and Jinja
// render a boolean. Reading only the exact lowercase word left the setting on with nothing said, on the admin
// pages that turn free answers off so internal data stays from free models. The word is read without its case
// or surrounding spaces, and a value that is neither word is reported and leaves the setting on, as before.

export function readsOff(raw: string | null | undefined, label: string): boolean {
  const value = raw?.trim().toLowerCase();
  if (value === undefined || value === '' || value === 'true') {
    return false;
  }
  if (value === 'false') {
    return true;
  }
  console.error(`${label} reads "false" or "true", not ${JSON.stringify(raw)}.`);
  return false;
}
