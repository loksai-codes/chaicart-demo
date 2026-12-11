export function redactPersonal(_value: unknown): string {
  return '[REDACTED]';
}

export function redactLogFields(fields: Record<string, unknown>, seen = new Set<object>()): Record<string, unknown> {
  if (seen.has(fields)) return {};
  const ancestors = new Set(seen).add(fields);
  const personal = /^(?:email(?:address)?|phone(?:number)?|mobile(?:number)?|address(?:line[12])?|line[12]|street(?:address)?|shippingaddress|billingaddress|city|postalcode|postcode|pincode|zipcode|pan(?:number)?|aadhaar(?:number)?|aadhar(?:number)?|dob|dateofbirth|birthdate)$/i;
  return Object.fromEntries(Object.entries(fields).map(([name, value]) => [
    name,
    personal.test(name.replace(/[_-]/g, '')) ? redactPersonal(value) :
      value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype
        ? redactLogFields(value as Record<string, unknown>, ancestors)
        : value,
  ]));
}
