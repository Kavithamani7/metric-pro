// Unit conversion utilities for Metric-Pro

export type UnitType = 'pressure' | 'temperature' | 'power';

export type PressureUnit = 'PSI' | 'Bar' | 'Pascal';
export type TemperatureUnit = 'C' | 'F' | 'K';
export type PowerUnit = 'W' | 'hp' | 'BTU/hr';

export type Unit = PressureUnit | TemperatureUnit | PowerUnit;

// Conversion constants
const PSI_TO_PASCAL = 6894.76;
const BAR_TO_PASCAL = 100000;
const HP_TO_WATT = 745.7;
const BTU_HR_TO_WATT = 0.293071;

// Absolute zero in different temperature scales
const ABSOLUTE_ZERO_K = 0;
const ABSOLUTE_ZERO_C = -273.15;
const ABSOLUTE_ZERO_F = -459.67;

export function convertPressure(value: number, from: PressureUnit, to: PressureUnit): number {
  // Convert to Pascal first, then to target unit
  let pascal: number;
  
  switch (from) {
    case 'PSI':
      pascal = value * PSI_TO_PASCAL;
      break;
    case 'Bar':
      pascal = value * BAR_TO_PASCAL;
      break;
    case 'Pascal':
      pascal = value;
      break;
  }
  
  switch (to) {
    case 'PSI':
      return pascal / PSI_TO_PASCAL;
    case 'Bar':
      return pascal / BAR_TO_PASCAL;
    case 'Pascal':
      return pascal;
  }
}

export function convertTemperature(value: number, from: TemperatureUnit, to: TemperatureUnit): number {
  // First convert to Kelvin
  let kelvin: number;
  
  switch (from) {
    case 'K':
      kelvin = value;
      break;
    case 'C':
      kelvin = value + 273.15;
      break;
    case 'F':
      kelvin = (value - 32) * (5/9) + 273.15;
      break;
  }
  
  // Then convert to target unit
  switch (to) {
    case 'K':
      return kelvin;
    case 'C':
      return kelvin - 273.15;
    case 'F':
      return (kelvin - 273.15) * (9/5) + 32;
  }
}

export function convertPower(value: number, from: PowerUnit, to: PowerUnit): number {
  // Convert to Watt first, then to target unit
  let watt: number;
  
  switch (from) {
    case 'W':
      watt = value;
      break;
    case 'hp':
      watt = value * HP_TO_WATT;
      break;
    case 'BTU/hr':
      watt = value * BTU_HR_TO_WATT;
      break;
  }
  
  switch (to) {
    case 'W':
      return watt;
    case 'hp':
      return watt / HP_TO_WATT;
    case 'BTU/hr':
      return watt / BTU_HR_TO_WATT;
  }
}

export function isValidTemperature(value: number, unit: TemperatureUnit): boolean {
  switch (unit) {
    case 'K':
      return value >= ABSOLUTE_ZERO_K;
    case 'C':
      return value >= ABSOLUTE_ZERO_C;
    case 'F':
      return value >= ABSOLUTE_ZERO_F;
  }
}

export function getAbsoluteZeroWarning(unit: TemperatureUnit): string {
  switch (unit) {
    case 'K':
      return `Physical Limit Exceeded: Temperature cannot be below ${ABSOLUTE_ZERO_K} K`;
    case 'C':
      return `Physical Limit Exceeded: Temperature cannot be below ${ABSOLUTE_ZERO_C}°C`;
    case 'F':
      return `Physical Limit Exceeded: Temperature cannot be below ${ABSOLUTE_ZERO_F}°F`;
  }
}

