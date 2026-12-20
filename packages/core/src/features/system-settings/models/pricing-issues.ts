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
import { useAuthStore } from '@hc63/core/stores/auth-store'
import { ROLE } from '@hc63/core/lib/roles'

/**
 * Core-side mirror of the model-pricing issue badge hook.
 *
 * The full pricing-issue scanner lives in the `model-pricing` feature;
 * the core sidebar only needs the "can edit" permission check.
 */
export function useModelPricingIssueBadge(): string | undefined {
  const canEdit = useCanEditModelPricing()
  return canEdit ? '1' : undefined
}

export function useCanEditModelPricing() {
  return useAuthStore((state) => state.auth.user?.role === ROLE.SUPER_ADMIN)
}
