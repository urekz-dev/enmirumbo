// The initials of a business with no photo: the first letter of its first two
// words that start with a letter, in capitals ("Plomería Los Fontaneros" is
// "PL"). One word gives one letter; a name with no letter gives none.
export function initialsOf(name: string): string {
  return name
    .split(/\s+/u)
    .map((word) => /^\p{L}/u.exec(word)?.[0] ?? "")
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toLocaleUpperCase("es-MX");
}
