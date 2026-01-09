'use client';

import { useState, useEffect } from 'react';
import { Hash, Thermometer, Gauge, Save, Copy, X, Trash2 } from 'lucide-react';
import { 
  UnitType, 
  PressureUnit, 
  TemperatureUnit, 
  PowerUnit,
  convertPressure,
  convertTemperature,
  convertPower,
  isValidTemperature,
  getAbsoluteZeroWarning
} from '@/lib/conversions';
import { formatNumber, formatForReport, formatScientific, NumberSystem } from '@/lib/formatting';
import { saveToHistory, getHistory, clearHistory, HistoryItem } from '@/lib/history';

const PRESSURE_UNITS: PressureUnit[] = ['PSI', 'Bar', 'Pascal'];
const TEMPERATURE_UNITS: TemperatureUnit[] = ['C', 'F', 'K'];
const POWER_UNITS: PowerUnit[] = ['W', 'hp', 'BTU/hr'];

const formatUnitLabel = (unit: string, unitType: UnitType): string => {
  if (unitType === 'temperature') {
    if (unit === 'C') return '°C';
    if (unit === 'F') return '°F';
    if (unit === 'K') return 'K';
  }
  return unit;
};

export default function Home() {
  const [unitType, setUnitType] = useState<UnitType>('pressure');
  const [inputValue, setInputValue] = useState<string>('');
  const [inputUnit, setInputUnit] = useState<string>('PSI');
  const [outputUnit, setOutputUnit] = useState<string>('Bar');
  const [numberSystem, setNumberSystem] = useState<NumberSystem>('International');
  const [precision, setPrecision] = useState<number>(2);
  const [scientificNotation, setScientificNotation] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string>('');

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    // Reset units when unit type changes
    if (unitType === 'pressure') {
      setInputUnit('PSI');
      setOutputUnit('Bar');
    } else if (unitType === 'temperature') {
      setInputUnit('C');
      setOutputUnit('F');
    } else if (unitType === 'power') {
      setInputUnit('W');
      setOutputUnit('hp');
    }
    setInputValue('');
    setValidationError('');
  }, [unitType]);

  const getAvailableUnits = (): string[] => {
    switch (unitType) {
      case 'pressure':
        return PRESSURE_UNITS;
      case 'temperature':
        return TEMPERATURE_UNITS;
      case 'power':
        return POWER_UNITS;
    }
  };

  // Pure conversion calculation (no side effects)
  const calculateConversion = (): number | null => {
    const numValue = parseFloat(inputValue);
    if (isNaN(numValue) || inputValue === '') return null;

    // Check validation but don't set state here
    if (unitType === 'temperature') {
      if (!isValidTemperature(numValue, inputUnit as TemperatureUnit)) {
        return null;
      }
    }

    switch (unitType) {
      case 'pressure':
        return convertPressure(numValue, inputUnit as PressureUnit, outputUnit as PressureUnit);
      case 'temperature':
        return convertTemperature(numValue, inputUnit as TemperatureUnit, outputUnit as TemperatureUnit);
      case 'power':
        return convertPower(numValue, inputUnit as PowerUnit, outputUnit as PowerUnit);
    }
  };

  // Handle validation separately with useEffect
  useEffect(() => {
    const numValue = parseFloat(inputValue);
    if (inputValue === '' || isNaN(numValue)) {
      setValidationError('');
      return;
    }

    if (unitType === 'temperature') {
      if (!isValidTemperature(numValue, inputUnit as TemperatureUnit)) {
        setValidationError(getAbsoluteZeroWarning(inputUnit as TemperatureUnit));
      } else {
        setValidationError('');
      }
    } else {
      setValidationError('');
    }
  }, [inputValue, inputUnit, unitType]);

  const handleConvert = () => {
    const result = calculateConversion();
    if (result !== null && inputValue) {
      saveToHistory({
        inputValue: parseFloat(inputValue),
        inputUnit,
        outputValue: result,
        outputUnit,
        unitType,
      });
      setHistory(getHistory());
    }
  };

  const handleCopyToReport = (item: HistoryItem) => {
    const report = formatForReport(
      item.inputValue,
      item.inputUnit,
      item.outputValue,
      item.outputUnit,
      precision
    );
    navigator.clipboard.writeText(report);
  };

  // Calculate result during render (pure function, no side effects)
  const result = calculateConversion();
  const formattedResult = result !== null 
    ? formatNumber(result, numberSystem, precision, scientificNotation)
    : null;

  const availableUnits = getAvailableUnits();

  const renderResult = () => {
    if (!formattedResult || result === null) return null;
    
    if (scientificNotation && typeof formattedResult === 'object') {
      const { mantissa, exponent, sign } = formattedResult;
      return (
        <span>
          {sign}{mantissa} × 10<sup>{exponent}</sup> {formatUnitLabel(outputUnit, unitType)}
        </span>
      );
    }
    
    if (typeof formattedResult === 'string') {
      return <span>{formattedResult} {formatUnitLabel(outputUnit, unitType)}</span>;
    }
    
    return null;
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8 border-b border-zinc-200 pb-6">
          <h1 className="text-4xl font-bold text-zinc-900 mb-2">Metric-Pro</h1>
          <p className="text-zinc-600">High-Precision Engineering Unit & Number Suite</p>
        </div>

        <div className="flex gap-6">
          {/* Main Converter */}
          <div className="flex-1 bg-white border border-zinc-200 rounded-lg p-6">
            {/* Unit Type Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                Unit Type
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setUnitType('pressure')}
                  className={`flex items-center gap-2 px-4 py-2 rounded border transition-colors ${
                    unitType === 'pressure'
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  <Gauge className="w-4 h-4" />
                  Pressure
                </button>
                <button
                  onClick={() => setUnitType('temperature')}
                  className={`flex items-center gap-2 px-4 py-2 rounded border transition-colors ${
                    unitType === 'temperature'
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  <Thermometer className="w-4 h-4" />
                  Temperature
                </button>
                <button
                  onClick={() => setUnitType('power')}
                  className={`flex items-center gap-2 px-4 py-2 rounded border transition-colors ${
                    unitType === 'power'
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50'
                  }`}
                >
                  <Hash className="w-4 h-4" />
                  Power
                </button>
              </div>
            </div>

            {/* Conversion Input */}
            <div className="mb-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    From
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      className="flex-1 px-4 py-2 border border-slate-300 rounded font-mono bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                      placeholder="Enter value"
                    />
                    <select
                      value={inputUnit}
                      onChange={(e) => setInputUnit(e.target.value)}
                      className="px-4 py-2 border border-slate-300 rounded bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                    >
                      {availableUnits.map((unit) => (
                        <option key={unit} value={unit}>
                          {formatUnitLabel(unit, unitType)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    To
                  </label>
                  <select
                    value={outputUnit}
                    onChange={(e) => setOutputUnit(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  >
                    {availableUnits.filter((u) => u !== inputUnit).map((unit) => (
                      <option key={unit} value={unit}>
                        {formatUnitLabel(unit, unitType)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Validation Error */}
              {validationError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                  {validationError}
                </div>
              )}

              {/* Convert Button */}
              <button
                onClick={handleConvert}
                className="w-full px-4 py-3 bg-zinc-900 text-white rounded hover:bg-zinc-800 transition-colors font-medium"
              >
                Convert
              </button>
            </div>

            {/* Result */}
            {formattedResult && (
              <div className="mb-6 p-4 bg-zinc-50 border border-zinc-200 rounded">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-zinc-600 mb-1">Result</p>
                    <p className="text-2xl font-mono font-semibold text-zinc-900">
                      {renderResult()}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (result !== null) {
                        const report = formatForReport(
                          parseFloat(inputValue),
                          inputUnit,
                          result,
                          outputUnit,
                          precision
                        );
                        navigator.clipboard.writeText(report);
                      }
                    }}
                    className="flex items-center gap-2 px-3 py-2 text-sm bg-white border border-zinc-300 rounded hover:bg-zinc-50 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    Copy to Report
                  </button>
                </div>
              </div>
            )}

            {/* Settings */}
            <div className="space-y-4 border-t border-zinc-200 pt-6">
              {/* Number System Toggle */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-2">
                  Number System
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setNumberSystem('International')}
                    className={`flex-1 px-4 py-2 rounded border transition-colors ${
                      numberSystem === 'International'
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50'
                    }`}
                  >
                    International (100,000)
                  </button>
                  <button
                    onClick={() => setNumberSystem('Indian')}
                    className={`flex-1 px-4 py-2 rounded border transition-colors ${
                      numberSystem === 'Indian'
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50'
                    }`}
                  >
                    Indian (1,00,000)
                  </button>
                </div>
              </div>

              {/* Precision Slider */}
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-2">
                  Precision: {precision} decimal places
                </label>
                <input
                  type="range"
                  min="0"
                  max="6"
                  value={precision}
                  onChange={(e) => setPrecision(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Scientific Notation Toggle */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scientificNotation}
                    onChange={(e) => setScientificNotation(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-zinc-700">
                    Scientific Notation
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* History Sidebar */}
          <div className={`w-80 bg-white border border-zinc-200 rounded-lg p-6 transition-all ${
            showHistory ? 'block' : 'hidden lg:block'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                <Save className="w-5 h-5" />
                Recent Calculations
              </h2>
              <div className="flex gap-2">
                {history.length > 0 && (
                  <button
                    onClick={() => {
                      clearHistory();
                      setHistory([]);
                    }}
                    className="p-1 text-zinc-500 hover:text-red-600 transition-colors"
                    title="Clear history"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className="lg:hidden p-1 text-zinc-500 hover:text-zinc-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {history.length === 0 ? (
              <p className="text-sm text-zinc-500 text-center py-8">
                No calculations yet. Perform a conversion to see history.
              </p>
            ) : (
              <div className="space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-zinc-50 border border-zinc-200 rounded text-sm"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-mono text-zinc-900">
                          {typeof formatNumber(item.inputValue, numberSystem, precision, false) === 'string' 
                            ? formatNumber(item.inputValue, numberSystem, precision, false) as string
                            : ''} {item.inputUnit}
                        </p>
                        <p className="font-mono text-zinc-600 mt-1">
                          → {typeof formatNumber(item.outputValue, numberSystem, precision, false) === 'string'
                            ? formatNumber(item.outputValue, numberSystem, precision, false) as string
                            : ''} {item.outputUnit}
                        </p>
                        <p className="text-xs text-zinc-500 mt-2 capitalize">
                          {item.unitType}
                        </p>
                        <p className="text-xs text-zinc-400 mt-1">
                          {new Date(item.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={() => handleCopyToReport(item)}
                        className="ml-2 p-1 text-zinc-500 hover:text-zinc-700 transition-colors"
                        title="Copy to report"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile History Toggle */}
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="lg:hidden fixed bottom-4 right-4 bg-zinc-900 text-white p-3 rounded-full shadow-lg hover:bg-zinc-800 transition-colors"
        >
          <Save className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
