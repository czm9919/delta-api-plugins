/* hc77 plugin entry — re-export domain surface */
export {
  getPerfMetricsSummary,
  getPerfMetrics,
} from './api'
export type {
  PerformanceSummary,
  PerformanceSeriesPoint,
  PerformanceGroup,
  PerformanceMetricsData,
  SuccessRatePoint,
  PerfModelSummary,
  PerfSummaryAllData,
} from './types'
export {
  formatThroughput,
  formatLatency,
  formatUptimePct,
  getSuccessRateLevel,
  getSuccessRateTextClass,
  getSuccessRateDotClass,
  getSuccessRateColor,
} from './lib/format'
export type { SuccessRateLevel } from './lib/format'
