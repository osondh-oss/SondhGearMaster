import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { CalculationResultRow } from '../../types';

type AccuracyFilter = 'all' | 'exact' | 'ultra' | 'tight';

interface ResultsTableProps {
  title: string;
  results: CalculationResultRow[];
  targetValue: number;
  emptyMessage?: string;
}

export const ResultsTable: React.FC<ResultsTableProps> = ({
  title,
  results,
  targetValue,
  emptyMessage = 'No matching gear combinations found.',
}) => {
  const [filter, setFilter] = useState<AccuracyFilter>('all');
  const [copiedRank, setCopiedRank] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(30);

  const filteredResults = useMemo(() => {
    switch (filter) {
      case 'exact':
        return results.filter((r) => r.errorPercentage < 0.000001);
      case 'ultra':
        return results.filter((r) => r.errorPercentage < 0.001);
      case 'tight':
        return results.filter((r) => r.errorPercentage < 0.01);
      default:
        return results;
    }
  }, [results, filter]);

  const displayedResults = useMemo(
    () => filteredResults.slice(0, visibleCount),
    [filteredResults, visibleCount]
  );
  const hasMore = filteredResults.length > visibleCount;

  const handleCopy = (r: CalculationResultRow) => {
    const text = r.gearC
      ? `A=${r.gearA}T, B=${r.gearB}T, C=${r.gearC}T, D=${r.gearD}T (Value: ${r.calculatedValue.toFixed(8)}, Err: ${r.errorPercentage.toFixed(6)}%)`
      : `A=${r.gearA}T, B=${r.gearB}T (Value: ${r.calculatedValue.toFixed(8)}, Err: ${r.errorPercentage.toFixed(6)}%)`;

    navigator.clipboard.writeText(text);
    setCopiedRank(r.rank);
    setTimeout(() => setCopiedRank(null), 1500);
  };

  const filterOptions: { id: AccuracyFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'exact', label: 'Exact' },
    { id: 'ultra', label: '< 0.001%' },
    { id: 'tight', label: '< 0.01%' },
  ];

  return (
    <div className="flex-1 rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] overflow-hidden flex flex-col min-h-[360px] md:min-h-0 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      {/* Toolbar */}
      <div className="px-3.5 py-2.5 sm:px-5 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight">
            {title}
          </h2>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-black/[0.05] dark:bg-white/[0.08] text-[#1D1D1F] dark:text-[#E4E4E7]">
            {filteredResults.length}
          </span>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div
            className="inline-flex items-center p-0.5 rounded-lg bg-[#E5E5EA]/70 dark:bg-[#27272A]"
            role="group"
            aria-label="Filter results by accuracy"
          >
            {filterOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setFilter(opt.id);
                  setVisibleCount(30);
                }}
                className={`px-2 py-1 rounded-md text-[10px] sm:text-[11px] font-medium transition-all ${
                  filter === opt.id
                    ? 'bg-white dark:bg-[#111113] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-sm'
                    : 'text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 pl-3 border-l border-black/[0.08] dark:border-white/[0.1] text-[11px] font-mono text-[#6E6E73] dark:text-[#A1A1AA]">
            <span>Target</span>
            <strong className="text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold tabular-nums">
              {Number.isFinite(targetValue) ? targetValue.toFixed(6) : '—'}
            </strong>
          </div>
        </div>
      </div>

      {/* Results Content */}
      <div className="flex-1 md:overflow-auto">
        {filteredResults.length > 0 ? (
          <>
            {/* Mobile Card List (Zero Horizontal Scroll) */}
            <div className="md:hidden divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              {displayedResults.map((res) => {
                const isBest = res.rank === 1;
                const isExact = res.errorPercentage < 0.000001;
                const isCopied = copiedRank === res.rank;

                return (
                  <div
                    key={res.rank}
                    onClick={() => handleCopy(res)}
                    className={`p-3.5 transition-colors active:bg-black/[0.04] dark:active:bg-white/[0.06] ${
                      isBest ? 'bg-[#34C759]/[0.06] dark:bg-[#30D158]/[0.07]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold ${
                            isBest
                              ? 'bg-[#34C759]/15 text-[#1D7A36] dark:text-[#30D158]'
                              : 'bg-black/[0.05] dark:bg-white/[0.08] text-[#6E6E73] dark:text-[#A1A1AA]'
                          }`}
                        >
                          #{res.rank}
                        </span>
                        {isExact ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#34C759]/15 text-[#1D7A36] dark:text-[#30D158]">
                            Exact 0.00%
                          </span>
                        ) : (
                          <span
                            className={`text-[11px] font-mono font-semibold tabular-nums ${
                              res.errorPercentage < 0.001
                                ? 'text-[#0071E3] dark:text-[#2997FF]'
                                : 'text-[#6E6E73] dark:text-[#A1A1AA]'
                            }`}
                          >
                            Err: {res.errorPercentage.toFixed(5)}%
                          </span>
                        )}
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold ${
                          isCopied
                            ? 'bg-[#34C759]/15 text-[#1D7A36] dark:text-[#30D158]'
                            : 'bg-black/[0.04] dark:bg-white/[0.06] text-[#6E6E73] dark:text-[#A1A1AA]'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Done</span>
                            {hasMore && (
              <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 30)}
                  className="px-4 py-1.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.1] dark:hover:bg-white/[0.14] text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors"
                >
                  Show more ({filteredResults.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                            {hasMore && (
              <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 30)}
                  className="px-4 py-1.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.1] dark:hover:bg-white/[0.14] text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors"
                >
                  Show more ({filteredResults.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
                        )}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5 mb-2">
                      <div className="rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] py-1.5 text-center">
                        <div className="text-[9px] text-[#6E6E73] dark:text-[#71717A] font-medium">A</div>
                        <div className="text-xs font-mono font-bold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">
                          {res.gearA}T
                        </div>
                      </div>
                      <div className="rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] py-1.5 text-center">
                        <div className="text-[9px] text-[#6E6E73] dark:text-[#71717A] font-medium">B</div>
                        <div className="text-xs font-mono font-bold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">
                          {res.gearB}T
                        </div>
                      </div>
                      <div className="rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] py-1.5 text-center">
                        <div className="text-[9px] text-[#6E6E73] dark:text-[#71717A] font-medium">C</div>
                        <div className="text-xs font-mono font-bold text-[#0071E3] dark:text-[#2997FF] tabular-nums">
                          {res.gearC ? `${res.gearC}T` : '—'}
                        </div>
                      </div>
                      <div className="rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] py-1.5 text-center">
                        <div className="text-[9px] text-[#6E6E73] dark:text-[#71717A] font-medium">D</div>
                        <div className="text-xs font-mono font-bold text-[#0071E3] dark:text-[#2997FF] tabular-nums">
                          {res.gearD ? `${res.gearD}T` : '—'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#6E6E73] dark:text-[#71717A]">Calculated Value</span>
                      <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">
                        {res.calculatedValue.toFixed(8)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop / Tablet Full Table */}
            <table className="hidden md:table w-full min-w-[600px] text-left text-xs font-mono border-collapse">
              <thead className="sticky top-0 z-10 bg-[#F5F5F7] dark:bg-[#141416] border-b border-black/[0.06] dark:border-white/[0.08] text-[10px] uppercase tracking-wider text-[#6E6E73] dark:text-[#71717A] font-sans font-semibold">
                <tr>
                  <th className="py-2.5 px-4">Rank</th>
                  <th className="py-2.5 px-3">Driver A</th>
                  <th className="py-2.5 px-3">Driven B</th>
                  <th className="py-2.5 px-3">Driver C</th>
                  <th className="py-2.5 px-3">Driven D</th>
                  <th className="py-2.5 px-4">Calculated Value</th>
                  <th className="py-2.5 px-4 text-right">Error %</th>
                  <th className="py-2.5 px-4 text-right w-24">Copy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
                {displayedResults.map((res) => {
                  const isBest = res.rank === 1;
                  const isExact = res.errorPercentage < 0.000001;
                  const isCopied = copiedRank === res.rank;

                  return (
                    <tr
                      key={res.rank}
                      onClick={() => handleCopy(res)}
                      className={`cursor-pointer transition-colors group ${
                        isBest
                          ? 'bg-[#34C759]/[0.06] dark:bg-[#30D158]/[0.07] hover:bg-[#34C759]/[0.1]'
                          : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03]'
                      }`}
                      title="Click row to copy gear combination"
                    >
                      <td className="py-2.5 px-4 font-semibold whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] ${
                            isBest
                              ? 'bg-[#34C759]/15 text-[#1D7A36] dark:text-[#30D158]'
                              : 'text-[#6E6E73] dark:text-[#71717A]'
                          }`}
                        >
                          #{res.rank}
                        </span>
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="inline-flex items-center justify-center min-w-[52px] px-2 py-1 rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold text-xs tabular-nums">
                          {res.gearA}T
                        </span>
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="inline-flex items-center justify-center min-w-[52px] px-2 py-1 rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold text-xs tabular-nums">
                          {res.gearB}T
                        </span>
                      </td>

                      <td className="py-2.5 px-3">
                        {res.gearC ? (
                          <span className="inline-flex items-center justify-center min-w-[52px] px-2 py-1 rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] text-[#0071E3] dark:text-[#2997FF] font-semibold text-xs tabular-nums">
                            {res.gearC}T
                          </span>
                        ) : (
                          <span className="text-[#86868B]">—</span>
                        )}
                      </td>

                      <td className="py-2.5 px-3">
                        {res.gearD ? (
                          <span className="inline-flex items-center justify-center min-w-[52px] px-2 py-1 rounded-lg bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] text-[#0071E3] dark:text-[#2997FF] font-semibold text-xs tabular-nums">
                            {res.gearD}T
                          </span>
                        ) : (
                          <span className="text-[#86868B]">—</span>
                        )}
                      </td>

                      <td className="py-2.5 px-4 font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">
                        {res.calculatedValue.toFixed(8)}
                      </td>

                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        {isExact ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#34C759]/15 text-[#1D7A36] dark:text-[#30D158]">
                            Exact 0.00%
                          </span>
                        ) : (
                          <span
                            className={`font-semibold tabular-nums ${
                              res.errorPercentage < 0.001
                                ? 'text-[#0071E3] dark:text-[#2997FF]'
                                : 'text-[#6E6E73] dark:text-[#A1A1AA]'
                            }`}
                          >
                            {res.errorPercentage.toFixed(6)}%
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-4 text-right">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-sans font-semibold transition-all ${
                            isCopied
                              ? 'bg-[#34C759]/15 text-[#1D7A36] dark:text-[#30D158]'
                              : 'bg-black/[0.04] dark:bg-white/[0.06] text-[#6E6E73] dark:text-[#A1A1AA] group-hover:bg-[#0071E3] group-hover:text-white'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Done</span>
                              {hasMore && (
              <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 30)}
                  className="px-4 py-1.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.1] dark:hover:bg-white/[0.14] text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors"
                >
                  Show more ({filteredResults.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                              {hasMore && (
              <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 30)}
                  className="px-4 py-1.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.1] dark:hover:bg-white/[0.14] text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors"
                >
                  Show more ({filteredResults.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {hasMore && (
              <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 30)}
                  className="px-4 py-1.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.1] dark:hover:bg-white/[0.14] text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors"
                >
                  Show more ({filteredResults.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center">
            <p className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {emptyMessage}
            </p>
            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1AA] mt-1">
              Try loosening the accuracy filter or adjusting your input parameters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
