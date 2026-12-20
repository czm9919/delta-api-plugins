/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
/**
 * hc77 plugin mirror: cross-domain types the task-plugins domain consumes.
 * The authoritative copies live in the main app's pricing / system-settings /
 * usage-logs domains; these mirrors only keep the fields this plugin reads.
 */

export type BillingUsageUnit = 'second' | 'count' | 'token' | 'credit'

export type BillingUsageFieldSchema = {
  type?: 'number' | 'boolean'
  unit?: BillingUsageUnit
  unitLabel?: string | Record<string, string>
  enum?: string[]
  enumLabels?: Record<string, string | Record<string, string>>
  description?: string | Record<string, string>
}

export type BillingUsageSchema = Record<string, BillingUsageFieldSchema>

export type BillingUsageExample = {
  label: string
  facts: Record<string, string | number>
}

/** A task model price one plugin provider cannot charge, as the gateway reports it. */
export type ModelPricingIssue = {
  model_name: string
  plugin_key: string
  plugin_name: string
  reason: 'unconfigured' | 'incompatible' | 'stale'
}

/** Plain-language reason labels; the values are i18n keys. */
export const PRICING_ISSUE_REASONS: Record<ModelPricingIssue['reason'], string> = {
  unconfigured: 'No price set',
  incompatible: 'The price uses usage the plugin no longer provides',
  stale: 'The plugin no longer offers this model',
}

/**
 * Kept under the model pricing config key, so every pricing save that
 * invalidates that key also refreshes the issues.
 */
export const MODEL_PRICING_ISSUES_QUERY_KEY = [
  'model-pricing-config',
  { issues: true },
] as const

/** What one request processing plugin did to a request, public on the log. */
export type RequestPluginRecordChange = {
  op: string
  path: string
  from?: string
  value?: unknown
  type?: string
  length?: number
  overridden?: boolean
}

export type RequestPluginRecordAttachment = {
  kind: string
  mime: string
  status: string
  reason?: string
  rewritten?: boolean
}

export type RequestPluginRecordEntry = {
  plugin: string
  name?: import('@hc63/core/lib/localized-text').LocalizedTextValue
  stage: string
  changes?: RequestPluginRecordChange[]
  more_changes?: number
  headers?: {
    set?: string[]
    remove?: string[]
    overridden?: string[]
  }
  reasoning_effort?: string
  media?: {
    index: number
    from: { mime: string; bytes: number }
    to: { mime: string; bytes: number }
    lossless?: boolean
  }[]
  findings?: { category: string; count: number }[]
  notice?: import('@hc63/core/lib/localized-text').LocalizedTextValue
  rejected?: { code: string }
  masked?: number
  unchecked?: boolean
  audio?: boolean
  attachments?: RequestPluginRecordAttachment[]
  more_attachments?: number
}

/** One request processing run as administrators see it. */
export type RequestPluginAdminStep = {
  instance: string
  name?: string
  plugin: string
  version?: string
  stage: string
  action?: string
  duration_ms?: number
  error?: string
  error_class?: string
  rule?: string
  findings?: { rule: string; category?: string; count: number }[]
}

/** The record ends with a count of the entries left out, when it was cut. */
export type RequestPluginRecordItem =
  | RequestPluginRecordEntry
  | { truncated: number }
/** A bindable task plugin as the channel binding flow reads it (channels domain mirror). */
export type TaskPluginOption = {
  sortPriority?: number
  website?: string
  key: string
  name: string
  name_i18n?: import('@hc63/core/lib/localized-text').LocalizedTextValue | null
  description?: Record<string, string> | null
  icon?: string
  hasIcon?: boolean
  baseUrl?: string
  models: string[]
  channelTypes?: number[] | null
  upstreams?: string[] | null
  task?: boolean
  provider?: boolean
  login?: boolean
  refresh?: boolean
  transform?: boolean
  optional?: boolean
  transform_hooks?: string[] | null
  configSchema?: import('./types').RequestPluginConfigSchema
  samples?: import('./types').RequestPluginSample[] | null
  channelConfig?: import('./types').RequestPluginConfigSchema | null
  keyHint?: import('@hc63/core/lib/localized-text').LocalizedTextValue | null
  checkKey?: boolean
  balance?: boolean
  relayPaths?: string[] | null
  responsesWebsocket?: boolean
}
