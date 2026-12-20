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
import { t } from 'i18next'

/**
 * hc77 plugin mirror: the channel-type label helper the task-plugins domain
 * consumes. The authoritative copy lives in the main app's channels domain.
 */
const CHANNEL_TYPE_LABELS: Record<number, string> = {
  1: 'OpenAI',
  8: 'Custom',
  14: 'Anthropic',
  24: 'AWS',
}

export function getChannelTypeLabel(type: number): string {
  return CHANNEL_TYPE_LABELS[type] ?? t('Unknown')
}

export const ADVANCED_CUSTOM_BALANCE_PATH = '/v1/dashboard/billing/credit_grants'
export const ADVANCED_CUSTOM_BALANCE_LABEL = 'Balance Query'

export const ADVANCED_CUSTOM_CONVERTER_OPTIONS: Array<{
  value: string
  label: string
  triggerLabel: string
}> = [
  { value: 'none', label: 'None', triggerLabel: 'None' },
]
