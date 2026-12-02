export type ClassInput = string | false | null | undefined;

/** Zero-dependency className joiner for @derpycrabs/ui components. */
export function cx(...inputs: readonly ClassInput[]): string {
  return inputs.filter((value): value is string => typeof value === 'string' && value.length > 0).join(' ');
}
