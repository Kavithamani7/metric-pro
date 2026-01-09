// Number formatting utilities for Metric-Pro

export type NumberSystem = 'Indian' | 'International';

export function formatNumber(
  value: number,
  system: NumberSystem,
  precision: number,
  scientificNotation: boolean
): string | { mantissa: string; exponent: number; sign: string } {
  if (scientificNotation) {
    return formatScientific(value, precision);
  }
  
  const locale = system === 'Indian' ? 'en-IN' : 'en-US';
  const formatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
  
  return formatter.format(value);
}

export function formatScientific(value: number, precision: number): { mantissa: string; exponent: number; sign: string } {
  if (value === 0) return { mantissa: '0', exponent: 0, sign: '' };
  
  const sign = value < 0 ? '-' : '';
  const absValue = Math.abs(value);
  
  // Handle edge case for very small numbers
  if (absValue < 1) {
    const exponent = Math.floor(Math.log10(absValue));
    const mantissa = absValue / Math.pow(10, exponent);
    const formattedMantissa = mantissa.toFixed(precision);
    return { mantissa: formattedMantissa, exponent, sign };
  }
  
  const exponent = Math.floor(Math.log10(absValue));
  const mantissa = absValue / Math.pow(10, exponent);
  const formattedMantissa = mantissa.toFixed(precision);
  
  return { mantissa: formattedMantissa, exponent, sign };
}

export function formatForReport(
  inputValue: number,
  inputUnit: string,
  outputValue: number,
  outputUnit: string,
  precision: number
): string {
  return `VALUE: ${inputValue.toFixed(precision)} ${inputUnit} | ${outputValue.toFixed(precision)} ${outputUnit} [Precision: ${precision}]`;
}

