const MINIMUM_ADULT_AGE = 18;

/**
 * Calcula a idade exata em anos completos na data de referência (UTC).
 */
export function calculateAge(
  birthDate: Date,
  referenceDate: Date = new Date()
): number {
  const birthYear = birthDate.getUTCFullYear();
  const birthMonth = birthDate.getUTCMonth();
  const birthDay = birthDate.getUTCDate();

  const refYear = referenceDate.getUTCFullYear();
  const refMonth = referenceDate.getUTCMonth();
  const refDay = referenceDate.getUTCDate();

  let age = refYear - birthYear;

  if (
    refMonth < birthMonth ||
    (refMonth === birthMonth && refDay < birthDay)
  ) {
    age -= 1;
  }

  return age;
}

/**
 * Valida se a data de nascimento corresponde a um usuário maior de 18 anos.
 */
export function isAdultBirthDate(
  birthDate: Date,
  referenceDate: Date = new Date()
): boolean {
  if (Number.isNaN(birthDate.getTime())) {
    return false;
  }
  const age = calculateAge(birthDate, referenceDate);
  return age >= MINIMUM_ADULT_AGE && age <= 120;
}
