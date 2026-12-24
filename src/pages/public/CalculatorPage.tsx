import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { SEOHead } from '../../components/common/SEOHead';

interface ApplianceRow {
  id: string;
  name: string;
  quantity: number;
  wattage: number;
  hours: number;
}

export const CalculatorPage: React.FC = () => {
  const { lang } = useApp();
  const { t } = useTranslation();

  const [rows, setRows] = useState<ApplianceRow[]>([
    { id: 'r1', name: t('calculator.presets.lights'), quantity: 8, wattage: 15, hours: 6 },
    { id: 'r2', name: t('calculator.presets.fridge'), quantity: 1, wattage: 180, hours: 10 },
    { id: 'r3', name: t('calculator.presets.tv'), quantity: 1, wattage: 120, hours: 5 },
    { id: 'r4', name: t('calculator.presets.fan'), quantity: 3, wattage: 60, hours: 8 },
  ]);

  const [sunHours, setSunHours] = useState(5.5);
  const [autonomyDays, setAutonomyDays] = useState(1);
  const [systemVoltage, setSystemVoltage] = useState(48);
  const [lossFactor, setLossFactor] = useState(20);
  const [dod, setDod] = useState(80);
  const [panelWattage, setPanelWattage] = useState(580);

  const addRow = (presetName = '', defaultWatts = 100) => {
    setRows((prev) => [
      ...prev,
      {
        id: `r-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: presetName,
        quantity: 1,
        wattage: defaultWatts,
        hours: 4,
      },
    ]);
  };

  const updateRow = (id: string, patch: Partial<ApplianceRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const results = useMemo(() => {
    const totalLoadWatts = rows.reduce((sum, r) => sum + Math.max(0, r.quantity) * Math.max(0, r.wattage), 0);
    const dailyWh = rows.reduce(
      (sum, r) => sum + Math.max(0, r.quantity) * Math.max(0, r.wattage) * Math.max(0, r.hours),
      0
    );

    const efficiencyMultiplier = Math.max(0.4, 1 - Math.min(50, Math.max(0, lossFactor)) / 100);
    const adjustedDailyWh = dailyWh / efficiencyMultiplier;
    const effectiveSunHours = Math.max(1, sunHours);
    const requiredSolarWatts = adjustedDailyWh / effectiveSunHours;
    const estimatedPanels = Math.ceil(requiredSolarWatts / Math.max(100, panelWattage));

    const safeDod = Math.max(0.3, Math.min(0.95, dod / 100));
    const batteryWh = (adjustedDailyWh * Math.max(0.5, autonomyDays)) / safeDod;
    const batteryKwh = batteryWh / 1000;
    const batteryAh = batteryWh / Math.max(12, systemVoltage);

    // Recommend inverter at 1.25x connected load rounded to clean kW step
    const inverterKw = Math.max(1, Math.ceil(((totalLoadWatts * 1.25) / 1000) * 2) / 2);

    return {
      totalLoadWatts,
      totalLoadKw: totalLoadWatts / 1000,
      dailyKwh: dailyWh / 1000,
      requiredSolarKw: requiredSolarWatts / 1000,
      estimatedPanels,
      batteryKwh,
      batteryAh,
      inverterKw,
    };
  }, [rows, sunHours, autonomyDays, systemVoltage, lossFactor, dod, panelWattage]);

  return (
    <div className="bg-white py-12 lg:py-16">
      <SEOHead title={t('calculator.title')} description={t('calculator.subtitle')} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            {t('calculator.title')}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            {t('calculator.subtitle')}
          </p>
        </div>

        <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#B45309]" />
          <p className="leading-relaxed">{t('calculator.disclaimer')}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Inputs Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Appliances Table */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 bg-[#F3F4F6]/50">
                <h2 className="text-base font-bold text-[#0F172A]">{t('calculator.appliancesTitle')}</h2>
                <button
                  type="button"
                  onClick={() => addRow()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#053E2F]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t('calculator.addAppliance')}</span>
                </button>
              </div>

              {/* Quick Add Presets */}
              <div className="flex flex-wrap gap-2 px-5 py-3 border-b border-slate-100 text-xs">
                <button
                  type="button"
                  onClick={() => addRow(t('calculator.presets.ac'), 1200)}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700 hover:bg-slate-200"
                >
                  + {t('calculator.presets.ac')} (1200W)
                </button>
                <button
                  type="button"
                  onClick={() => addRow(t('calculator.presets.pump'), 750)}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700 hover:bg-slate-200"
                >
                  + {t('calculator.presets.pump')} (750W)
                </button>
                <button
                  type="button"
                  onClick={() => addRow(t('calculator.presets.laptop'), 65)}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700 hover:bg-slate-200"
                >
                  + {t('calculator.presets.laptop')} (65W)
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-3 px-4 text-start font-semibold">{t('calculator.deviceName')}</th>
                      <th className="py-3 px-3 text-start font-semibold w-20">{t('calculator.quantity')}</th>
                      <th className="py-3 px-3 text-start font-semibold w-28">{t('calculator.wattage')}</th>
                      <th className="py-3 px-3 text-start font-semibold w-28">{t('calculator.hoursPerDay')}</th>
                      <th className="py-3 px-3 w-12" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2.5 px-4">
                          <input
                            type="text"
                            value={row.name}
                            onChange={(e) => updateRow(row.id, { name: e.target.value })}
                            placeholder={t('calculator.deviceName')}
                            className="w-full min-w-[140px] rounded-md border border-slate-200 px-2.5 py-1.5 text-sm"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min="0"
                            value={row.quantity}
                            onChange={(e) => updateRow(row.id, { quantity: Number(e.target.value) })}
                            className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-sm font-tech"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min="0"
                            value={row.wattage}
                            onChange={(e) => updateRow(row.id, { wattage: Number(e.target.value) })}
                            className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-sm font-tech"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min="0"
                            max="24"
                            step="0.5"
                            value={row.hours}
                            onChange={(e) => updateRow(row.id, { hours: Number(e.target.value) })}
                            className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-sm font-tech"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => removeRow(row.id)}
                            aria-label={t('common.delete')}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* System Parameters */}
            <div className="rounded-xl border border-slate-200 bg-[#F3F4F6]/35 p-6 space-y-5">
              <h2 className="text-base font-bold text-[#0F172A]">{t('calculator.paramsTitle')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('calculator.sunHours')}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="12"
                    value={sunHours}
                    onChange={(e) => setSunHours(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('calculator.autonomyDays')}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="7"
                    value={autonomyDays}
                    onChange={(e) => setAutonomyDays(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('calculator.systemVoltage')}
                  </label>
                  <select
                    value={systemVoltage}
                    onChange={(e) => setSystemVoltage(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-tech"
                  >
                    <option value={12}>12 V</option>
                    <option value={24}>24 V</option>
                    <option value={48}>48 V</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('calculator.lossFactor')}
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="45"
                    value={lossFactor}
                    onChange={(e) => setLossFactor(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('calculator.dod')}
                  </label>
                  <input
                    type="number"
                    min="30"
                    max="95"
                    value={dod}
                    onChange={(e) => setDod(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('calculator.panelWattage')}
                  </label>
                  <input
                    type="number"
                    step="10"
                    min="100"
                    max="1000"
                    value={panelWattage}
                    onChange={(e) => setPanelWattage(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-tech"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results Sticky Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="rounded-xl bg-[#0F172A] text-white p-6 space-y-5 shadow-lg">
              <h2 className="text-lg font-bold border-b border-slate-800 pb-3">
                {t('calculator.resultsTitle')}
              </h2>

              <dl className="space-y-4">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-xs text-slate-300">{t('calculator.totalLoad')}</dt>
                  <dd className="text-lg font-bold font-tech text-white">
                    {results.totalLoadKw.toFixed(2)} kW
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-xs text-slate-300">{t('calculator.dailyConsumption')}</dt>
                  <dd className="text-lg font-bold font-tech text-[#10B981]">
                    {results.dailyKwh.toFixed(2)} kWh
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-800 pt-4">
                  <dt className="text-xs text-slate-300">{t('calculator.requiredSolar')}</dt>
                  <dd className="text-lg font-bold font-tech text-[#F59E0B]">
                    {results.requiredSolarKw.toFixed(2)} kWp
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-xs text-slate-300">{t('calculator.panelCount')}</dt>
                  <dd className="text-lg font-bold font-tech text-white">
                    {results.estimatedPanels} {t('calculator.panelsUnit')}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-slate-800 pt-4">
                  <dt className="text-xs text-slate-300">{t('calculator.batteryCapacity')}</dt>
                  <dd className="text-end font-tech">
                    <div className="text-lg font-bold text-white">
                      {results.batteryKwh.toFixed(2)} kWh
                    </div>
                    <div className="text-xs text-slate-400">
                      {Math.round(results.batteryAh)} Ah @ {systemVoltage}V
                    </div>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-xs text-slate-300">{t('calculator.inverterSize')}</dt>
                  <dd className="text-lg font-bold font-tech text-[#10B981]">
                    {results.inverterKw.toFixed(1)} kW
                  </dd>
                </div>
              </dl>

              <Link
                to={`/${lang}/contact?tab=quote&loadKw=${results.requiredSolarKw.toFixed(2)}`}
                className="block w-full rounded-lg bg-[#10B981] px-4 py-3 text-center text-sm font-bold text-[#0F172A] hover:bg-[#0EA572] transition-colors"
              >
                {t('calculator.requestConsultation')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
