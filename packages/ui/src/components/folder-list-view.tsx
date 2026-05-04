import * as React from "react"
import {
  ChevronDown,
  ChevronRight,
  File,
  Folder,
  FolderOpen,
} from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

export type FolderListNode = {
  id: string
  name: string
  type: "folder" | "file"
  children?: FolderListNode[]
}

type FlattenedFolderListNode = {
  node: FolderListNode
  depth: number
}

export type FolderListViewProps = {
  nodes: FolderListNode[]
  className?: string
  collapsible?: boolean
  expandedIds?: string[]
  defaultExpandedIds?: string[]
  defaultSelectedId?: string
  onExpandedIdsChange?: (expandedIds: string[]) => void
  onSelect?: (node: FolderListNode) => void
}

const indentStep = 20

function flattenNodes(
  nodes: FolderListNode[],
  expandedIds: Set<string>,
  depth = 0,
): FlattenedFolderListNode[] {
  return nodes.flatMap((node) => {
    const item = { node, depth }

    if (node.type !== "folder" || !expandedIds.has(node.id)) {
      return [item]
    }

    return [item, ...flattenNodes(node.children ?? [], expandedIds, depth + 1)]
  })
}

function collectFolderIds(nodes: FolderListNode[]): string[] {
  return nodes.flatMap((node) => {
    if (node.type !== "folder") {
      return []
    }

    return [node.id, ...collectFolderIds(node.children ?? [])]
  })
}

function findBreadcrumbById(
  nodes: FolderListNode[],
  selectedId: string | undefined,
): FolderListNode[] {
  if (!selectedId) {
    return []
  }

  for (const node of nodes) {
    if (node.id === selectedId) {
      return [node]
    }

    const childBreadcrumb = findBreadcrumbById(node.children ?? [], selectedId)

    if (childBreadcrumb.length > 0) {
      return [node, ...childBreadcrumb]
    }
  }

  return []
}

function findVisibleNodeIndex(
  visibleNodes: FlattenedFolderListNode[],
  nodeId: string | undefined,
) {
  if (!nodeId) {
    return -1
  }

  return visibleNodes.findIndex(({ node }) => node.id === nodeId)
}

export function FolderListView({
  nodes,
  className,
  collapsible = true,
  expandedIds,
  defaultExpandedIds = [],
  defaultSelectedId,
  onExpandedIdsChange,
  onSelect,
}: FolderListViewProps) {
  const rowRefs = React.useRef(new Map<string, HTMLDivElement>())
  const [internalExpandedIds, setInternalExpandedIds] = React.useState(
    () => new Set(defaultExpandedIds),
  )
  const [selectedId, setSelectedId] = React.useState(defaultSelectedId)
  const expandedIdSet = React.useMemo(
    () => new Set(expandedIds ?? internalExpandedIds),
    [expandedIds, internalExpandedIds],
  )
  const allExpandedIdSet = React.useMemo(
    () => new Set(collectFolderIds(nodes)),
    [nodes],
  )
  const visibleExpandedIdSet = collapsible ? expandedIdSet : allExpandedIdSet
  const setExpandedIdSet = React.useCallback(
    (next: Set<string>) => {
      if (expandedIds === undefined) {
        setInternalExpandedIds(next)
      }

      onExpandedIdsChange?.([...next])
    },
    [expandedIds, onExpandedIdsChange],
  )

  const visibleNodes = React.useMemo(
    () => flattenNodes(nodes, visibleExpandedIdSet),
    [nodes, visibleExpandedIdSet],
  )
  const breadcrumb = React.useMemo(
    () => findBreadcrumbById(nodes, selectedId),
    [nodes, selectedId],
  )

  const toggleFolder = React.useCallback(
    (node: FolderListNode) => {
      if (node.type !== "folder") {
        return
      }

      if (!collapsible) {
        return
      }

      const next = new Set(expandedIdSet)
      if (next.has(node.id)) {
        next.delete(node.id)
      } else {
        next.add(node.id)
      }

      setExpandedIdSet(next)
    },
    [collapsible, expandedIdSet, setExpandedIdSet],
  )

  const selectNode = React.useCallback(
    (node: FolderListNode) => {
      setSelectedId(node.id)
      onSelect?.(node)
    },
    [onSelect],
  )

  const focusNodeByIndex = React.useCallback(
    (index: number) => {
      const nextNode = visibleNodes[index]

      if (!nextNode) {
        return
      }

      selectNode(nextNode.node)
      rowRefs.current.get(nextNode.node.id)?.focus()
    },
    [selectNode, visibleNodes],
  )

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>, item: FlattenedFolderListNode) => {
      const currentIndex = findVisibleNodeIndex(visibleNodes, item.node.id)

      if (event.key === "ArrowDown") {
        event.preventDefault()
        focusNodeByIndex(Math.min(currentIndex + 1, visibleNodes.length - 1))
      }

      if (event.key === "ArrowUp") {
        event.preventDefault()
        focusNodeByIndex(Math.max(currentIndex - 1, 0))
      }

      if (
        collapsible &&
        event.key === "ArrowRight" &&
        item.node.type === "folder"
      ) {
        event.preventDefault()

        if (!expandedIdSet.has(item.node.id)) {
          toggleFolder(item.node)
        }
      }

      if (
        collapsible &&
        event.key === "ArrowLeft" &&
        item.node.type === "folder"
      ) {
        event.preventDefault()

        if (expandedIdSet.has(item.node.id)) {
          toggleFolder(item.node)
        }
      }

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault()
        selectNode(item.node)

        if (collapsible && item.node.type === "folder") {
          toggleFolder(item.node)
        }
      }
    },
    [
      collapsible,
      expandedIdSet,
      focusNodeByIndex,
      selectNode,
      toggleFolder,
      visibleNodes,
    ],
  )

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm",
        className,
      )}
    >
      <div role="tree" aria-label="Folder list">
        {visibleNodes.map((item) => {
          const isFolder = item.node.type === "folder"
          const isExpanded = visibleExpandedIdSet.has(item.node.id)
          const isSelected = selectedId === item.node.id
          const hasChildren = Boolean(item.node.children?.length)

          return (
            <div
              key={item.node.id}
              ref={(element) => {
                if (element) {
                  rowRefs.current.set(item.node.id, element)
                } else {
                  rowRefs.current.delete(item.node.id)
                }
              }}
              role="treeitem"
              aria-expanded={isFolder ? isExpanded : undefined}
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              className={cn(
                "group flex h-9 cursor-default select-none items-center gap-2 border-b px-3 text-sm outline-none last:border-b-0 focus-visible:bg-accent focus-visible:text-accent-foreground",
                "hover:bg-accent/70 hover:text-accent-foreground",
                isSelected && "bg-accent text-accent-foreground",
              )}
              style={{ paddingLeft: `${12 + item.depth * indentStep}px` }}
              onClick={() => selectNode(item.node)}
              onKeyDown={(event) => handleKeyDown(event, item)}
            >
              {isFolder && collapsible ? (
                <button
                  type="button"
                  aria-label={isExpanded ? "Collapse folder" : "Expand folder"}
                  className="flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-background/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  disabled={!hasChildren}
                  onClick={(event) => {
                    event.stopPropagation()
                    toggleFolder(item.node)
                    selectNode(item.node)
                  }}
                >
                  {hasChildren && isExpanded ? (
                    <ChevronDown className="size-4" />
                  ) : hasChildren ? (
                    <ChevronRight className="size-4" />
                  ) : null}
                </button>
              ) : (
                <span className="size-5 shrink-0" />
              )}

              {isFolder && isExpanded ? (
                <FolderOpen className="size-4 shrink-0 text-sky-600" />
              ) : isFolder ? (
                <Folder className="size-4 shrink-0 text-sky-600" />
              ) : (
                <File className="size-4 shrink-0 text-muted-foreground" />
              )}

              <span className="min-w-0 flex-1 truncate">{item.node.name}</span>
            </div>
          )
        })}
      </div>
      <div className="flex h-9 items-center gap-1 border-t bg-muted/30 px-3 text-xs text-muted-foreground">
        {breadcrumb.length > 0 ? (
          breadcrumb.map((node, index) => (
            <React.Fragment key={node.id}>
              {index > 0 ? <ChevronRight className="size-3 shrink-0" /> : null}
              <button
                type="button"
                className={cn(
                  "min-w-0 truncate rounded-sm px-1 py-0.5 text-left outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring",
                  index === breadcrumb.length - 1 && "text-foreground",
                )}
                onClick={() => selectNode(node)}
              >
                {node.name}
              </button>
            </React.Fragment>
          ))
        ) : (
          <span>No item selected</span>
        )}
      </div>
    </div>
  )
}
