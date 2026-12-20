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
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Pencil, Play, Plus, Trash2 } from 'lucide-react'
import { lazy, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ConfirmDialog } from '@hc63/core/components/confirm-dialog'
import { EmptyState } from '@hc63/core/components/empty-state'
import { ErrorState } from '@hc63/core/components/error-state'
import { SectionPageLayout } from '@hc63/core/components/layout'
import { LoadingState } from '@hc63/core/components/loading-state'
import { Badge } from '@hc63/core/components/ui/badge'
import { Button } from '@hc63/core/components/ui/button'
import { Switch } from '@hc63/core/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@hc63/core/components/ui/table'
import { api } from '@hc63/core/lib/api'

type ApiResponse<T = unknown> = {
  success: boolean
  message?: string
  data?: T
}

/** Mirrors features/channels/api getEnabledModels (kept local to avoid static cross-plugin import). */
async function getEnabledModels(): Promise<ApiResponse<string[]>> {
  const res = await api.get('/api/channel/models_enabled')
  return res.data
}

/** Mirrors features/users/api getGroups (kept local to avoid static cross-plugin import). */
async function getGroups(): Promise<ApiResponse<string[]>> {
  const res = await api.get('/api/group/')
  return res.data
}
import { usePluginModule } from '@hc63/core/hooks/use-plugin-module'
import {
  getServerErrorMessage,
  requireServerSuccess,
} from '@hc63/core/lib/server-error-message'


// ---- task-plugins plugin bridge (local copy of host task-plugins-plugin-api) ----

type PluginIconInput = {
  icon?: string
  channelTypes?: number[] | null
  key: string
  name?: string
  hasIcon?: boolean
  iconSrc?: string
}

type RequestPluginConfigSchema = {
  properties?: Record<string, unknown>
  required?: string[]
}

export type RequestPluginInstance = {
  id: string
  name: string
  plugin: string
  enabled: boolean
  global: boolean
  groups: string[]
  models: string[]
  config: Record<string, unknown>
}

type TaskPluginsApi = {
  PluginIcon: (props: {
    plugin: PluginIconInput
    size?: number
  }) => React.ReactElement | null
  localizedPluginName: (
    plugin: { name?: string; name_i18n?: unknown },
    language: string
  ) => string
  REQUEST_PLUGIN_INSTANCES_QUERY_KEY: readonly unknown[]
  REQUEST_PLUGIN_OPTIONS_QUERY_KEY: readonly unknown[]
  listRequestPluginOptions: () => Promise<
    Array<{ key: string; name?: string; name_i18n?: unknown }>
  >
  listRequestPluginInstances: () => Promise<RequestPluginInstance[]>
  saveRequestPluginInstances: (
    instances: RequestPluginInstance[]
  ) => Promise<RequestPluginInstance[]>
  RequestPluginConfigForm: (props: Record<string, unknown>) => React.ReactElement | null
  RequestPluginDryRunDialog: (props: Record<string, unknown>) => React.ReactElement | null
  RequestPluginInstanceEditor: (props: Record<string, unknown>) => React.ReactElement | null
}

const TASK_PLUGINS_FALLBACK: TaskPluginsApi = {
  PluginIcon: () => null,
  localizedPluginName: (plugin) => plugin?.name ?? '',
  REQUEST_PLUGIN_INSTANCES_QUERY_KEY: ['request-plugin-instances'],
  REQUEST_PLUGIN_OPTIONS_QUERY_KEY: ['request-plugin-options'],
  async listRequestPluginOptions() {
    return []
  },
  async listRequestPluginInstances() {
    return []
  },
  async saveRequestPluginInstances() {
    return []
  },
  RequestPluginConfigForm: () => null,
  RequestPluginDryRunDialog: () => null,
  RequestPluginInstanceEditor: () => null,
}

function pickTaskPluginsApi(mod: Record<string, unknown> | null): TaskPluginsApi {
  if (!mod) return TASK_PLUGINS_FALLBACK
  return {
    PluginIcon: mod.PluginIcon as TaskPluginsApi['PluginIcon'],
    localizedPluginName:
      mod.localizedPluginName as TaskPluginsApi['localizedPluginName'],
    REQUEST_PLUGIN_INSTANCES_QUERY_KEY:
      (mod.REQUEST_PLUGIN_INSTANCES_QUERY_KEY as readonly unknown[]) ??
      TASK_PLUGINS_FALLBACK.REQUEST_PLUGIN_INSTANCES_QUERY_KEY,
    REQUEST_PLUGIN_OPTIONS_QUERY_KEY:
      (mod.REQUEST_PLUGIN_OPTIONS_QUERY_KEY as readonly unknown[]) ??
      TASK_PLUGINS_FALLBACK.REQUEST_PLUGIN_OPTIONS_QUERY_KEY,
    listRequestPluginOptions:
      mod.listRequestPluginOptions as TaskPluginsApi['listRequestPluginOptions'],
    listRequestPluginInstances:
      mod.listRequestPluginInstances as TaskPluginsApi['listRequestPluginInstances'],
    saveRequestPluginInstances:
      mod.saveRequestPluginInstances as TaskPluginsApi['saveRequestPluginInstances'],
    RequestPluginConfigForm:
      mod.RequestPluginConfigForm as TaskPluginsApi['RequestPluginConfigForm'],
    RequestPluginDryRunDialog:
      mod.RequestPluginDryRunDialog as TaskPluginsApi['RequestPluginDryRunDialog'],
    RequestPluginInstanceEditor:
      mod.RequestPluginInstanceEditor as TaskPluginsApi['RequestPluginInstanceEditor'],
  }
}

function useTaskPluginsApi(): TaskPluginsApi {
  const mod = usePluginModule('task-plugins')
  return pickTaskPluginsApi(mod)
}

// ---- end task-plugins plugin bridge ----

const NodeSyncIndicator = lazy(async () => {
  try {
    const mod = await import('@hc63-plugin/system-info')
    return {
      default:
        (mod as Record<string, unknown>).NodeSyncIndicator as React.ComponentType<{
          topics?: string[]
        }>,
    }
  } catch {
    return { default: () => null }
  }
})

/**
 * The request processing page: the instances in the order they run. Every
 * change saves the whole list at once.
 */
export function RequestProcessing() {
  const {
    PluginIcon,
    RequestPluginDryRunDialog,
    RequestPluginInstanceEditor,
    localizedPluginName,
    REQUEST_PLUGIN_INSTANCES_QUERY_KEY,
    REQUEST_PLUGIN_OPTIONS_QUERY_KEY,
    listRequestPluginInstances,
    listRequestPluginOptions,
    saveRequestPluginInstances,
  } = useTaskPluginsApi()
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<RequestPluginInstance | 'new' | null>(
    null
  )
  const [deleteTarget, setDeleteTarget] =
    useState<RequestPluginInstance | null>(null)
  const [dryRunOpen, setDryRunOpen] = useState(false)
  const instancesQuery = useQuery({
    queryKey: REQUEST_PLUGIN_INSTANCES_QUERY_KEY,
    queryFn: listRequestPluginInstances,
    meta: { errorToast: false },
  })
  const pluginsQuery = useQuery({
    queryKey: REQUEST_PLUGIN_OPTIONS_QUERY_KEY,
    queryFn: listRequestPluginOptions,
  })
  const groupsQuery = useQuery({
    queryKey: ['groups'],
    queryFn: async () => requireServerSuccess(await getGroups()),
  })
  const modelsQuery = useQuery({
    queryKey: ['enabled-models'],
    queryFn: async () => requireServerSuccess(await getEnabledModels()),
  })
  const onSaved = (instances: RequestPluginInstance[]) =>
    queryClient.setQueryData(REQUEST_PLUGIN_INSTANCES_QUERY_KEY, instances)
  const listMutation = useMutation({
    mutationFn: saveRequestPluginInstances,
    onSuccess: (instances) => {
      onSaved(instances)
      setDeleteTarget(null)
    },
  })
  const editorMutation = useMutation({
    mutationFn: saveRequestPluginInstances,
    meta: { errorToast: false },
    onSuccess: (instances) => {
      onSaved(instances)
      setEditing(null)
    },
  })
  const instances = instancesQuery.data ?? []
  const plugins = pluginsQuery.data ?? []
  const instanceCounts: Record<string, number> = {}
  for (const instance of instances) {
    instanceCounts[instance.plugin] = (instanceCounts[instance.plugin] ?? 0) + 1
  }
  const groups = groupsQuery.data?.data ?? []
  const models = modelsQuery.data?.data ?? []
  const busy = listMutation.isPending || editorMutation.isPending

  const move = (index: number, offset: -1 | 1) => {
    const next = [...instances]
    ;[next[index], next[index + offset]] = [next[index + offset], next[index]]
    listMutation.mutate(next)
  }
  const openEditor = (instance: RequestPluginInstance | 'new') => {
    editorMutation.reset()
    setEditing(instance)
  }

  let content = null
  if (instancesQuery.isPending) content = <LoadingState />
  else if (instancesQuery.isError) {
    content = (
      <ErrorState
        description={getServerErrorMessage(instancesQuery.error)}
        onRetry={() => void instancesQuery.refetch()}
      />
    )
  } else if (instances.length === 0) {
    content = (
      <EmptyState
        title={t('No request processing yet')}
        description={t(
          'Add an instance to check or change requests before they reach the model.'
        )}
      />
    )
  } else {
    content = (
      <div className='overflow-x-auto rounded-md border'>
        <Table aria-label={t('Request processing')}>
          <TableHeader>
            <TableRow>
              <TableHead className='w-24'>{t('Order')}</TableHead>
              <TableHead>{t('Name')}</TableHead>
              <TableHead>{t('Plugin')}</TableHead>
              <TableHead>{t('Applies to')}</TableHead>
              <TableHead>{t('Enabled')}</TableHead>
              <TableHead className='text-right'>{t('Actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {instances.map((instance, index) => {
              const plugin = plugins.find(
                (item) => item.key === instance.plugin
              )
              let scope = t('Channels only')
              if (instance.global) scope = t('All requests')
              else if (instance.groups?.length) {
                scope = instance.groups.join(', ')
              }
              return (
                <TableRow key={instance.id || index}>
                  <TableCell>
                    <div className='flex items-center gap-1'>
                      <span className='text-muted-foreground w-5 text-xs tabular-nums'>
                        {index + 1}
                      </span>
                      <Button
                        variant='ghost'
                        size='icon-sm'
                        disabled={busy || index === 0}
                        aria-label={t('Move {{name}} up', {
                          name: instance.name,
                        })}
                        onClick={() => move(index, -1)}
                      >
                        <ArrowUp aria-hidden='true' />
                      </Button>
                      <Button
                        variant='ghost'
                        size='icon-sm'
                        disabled={busy || index === instances.length - 1}
                        aria-label={t('Move {{name}} down', {
                          name: instance.name,
                        })}
                        onClick={() => move(index, 1)}
                      >
                        <ArrowDown aria-hidden='true' />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className='max-w-48 font-medium break-words whitespace-normal'>
                    {instance.name}
                  </TableCell>
                  <TableCell>
                    <div className='flex min-w-0 items-center gap-2'>
                      <PluginIcon
                        plugin={plugin ?? { key: instance.plugin }}
                        size={18}
                      />
                      <span className='min-w-0 truncate'>
                        {plugin
                          ? localizedPluginName(plugin, i18n.language)
                          : instance.plugin}
                      </span>
                      {!plugin && pluginsQuery.isSuccess && (
                        <Badge variant='secondary'>
                          {t('Plugin disabled')}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className='max-w-56 break-words whitespace-normal'>
                    {scope}
                    {/* Servers before the model filter send no list. */}
                    {(instance.models ?? []).length > 0 && (
                      <span className='text-muted-foreground block text-xs'>
                        {t('Models: {{models}}', {
                          models: (instance.models ?? []).join(', '),
                        })}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={instance.enabled}
                      disabled={busy}
                      aria-label={t('Enable {{name}}', { name: instance.name })}
                      onCheckedChange={(checked) =>
                        listMutation.mutate(
                          instances.map((item, itemIndex) =>
                            itemIndex === index
                              ? { ...item, enabled: checked }
                              : item
                          )
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div className='flex justify-end gap-1'>
                      <Button
                        variant='ghost'
                        size='icon-sm'
                        disabled={busy}
                        aria-label={t('Edit {{name}}', { name: instance.name })}
                        onClick={() => openEditor(instance)}
                      >
                        <Pencil aria-hidden='true' />
                      </Button>
                      <Button
                        variant='ghost'
                        size='icon-sm'
                        disabled={busy}
                        aria-label={t('Delete {{name}}', {
                          name: instance.name,
                        })}
                        onClick={() => setDeleteTarget(instance)}
                      >
                        <Trash2 aria-hidden='true' />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    )
  }

  return (
    <>
      <SectionPageLayout>
        <SectionPageLayout.Title>
          {t('Request processing')}
        </SectionPageLayout.Title>
        <SectionPageLayout.Actions>
          <NodeSyncIndicator topics={['options']} />
          <Button
            variant='outline'
            disabled={!instancesQuery.isSuccess}
            onClick={() => setDryRunOpen(true)}
          >
            <Play aria-hidden='true' />
            {t('Dry run')}
          </Button>
          <Button
            disabled={!instancesQuery.isSuccess || busy}
            onClick={() => openEditor('new')}
          >
            <Plus aria-hidden='true' />
            {t('Add')}
          </Button>
        </SectionPageLayout.Actions>
        <SectionPageLayout.Content>
          <div className='space-y-4'>
            <p className='text-muted-foreground text-sm'>
              {t(
                "Instances run from top to bottom. Those for all requests run first, then those for the request's group, then those a channel adds."
              )}
            </p>
            {content}
          </div>
        </SectionPageLayout.Content>
      </SectionPageLayout>
      <RequestPluginInstanceEditor
        open={editing !== null}
        instance={editing === 'new' ? null : editing}
        plugins={plugins}
        instanceCounts={instanceCounts}
        groups={groups}
        models={models}
        saving={editorMutation.isPending}
        error={
          editorMutation.isError
            ? getServerErrorMessage(editorMutation.error)
            : undefined
        }
        onOpenChange={(open: boolean) => {
          if (!open) setEditing(null)
        }}
        onSave={(instance: RequestPluginInstance) => {
          const index =
            editing === 'new' || editing === null
              ? -1
              : instances.findIndex((item) => item.id === editing.id)
          editorMutation.mutate(
            index < 0
              ? [...instances, instance]
              : instances.map((item, itemIndex) =>
                  itemIndex === index ? instance : item
                )
          )
        }}
      />
      <RequestPluginDryRunDialog
        open={dryRunOpen}
        onOpenChange={setDryRunOpen}
        instances={instances}
        plugins={plugins}
        groups={groups}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !listMutation.isPending) setDeleteTarget(null)
        }}
        title={t('Delete instance?')}
        desc={t(
          '{{name}} stops processing requests, including on channels that added it.',
          { name: deleteTarget?.name }
        )}
        destructive
        isLoading={listMutation.isPending}
        confirmText={t('Delete')}
        handleConfirm={() => {
          if (!deleteTarget) return
          listMutation.mutate(
            instances.filter((instance) => instance.id !== deleteTarget.id)
          )
        }}
      />
    </>
  )
}
