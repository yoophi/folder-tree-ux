import * as React from "react"
import { ChevronRight, File, Folder, FolderOpen } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import type { FolderListNode } from "@workspace/ui/components/folder-list-view"

export type FolderColumnViewProps = {
  nodes: FolderListNode[]
  className?: string
  defaultSelectedPath?: string[]
  defaultColumnWidth?: number
  minColumnWidth?: number
  maxColumnWidth?: number
  height?: number
  onSelect?: (node: FolderListNode, path: string[]) => void
}

type FolderColumn = {
  id: string
  nodes: FolderListNode[]
}

function findNodeByPath(
  nodes: FolderListNode[],
  path: string[],
): FolderListNode | undefined {
  let currentNodes = nodes
  let currentNode: FolderListNode | undefined

  for (const id of path) {
    currentNode = currentNodes.find((node) => node.id === id)

    if (!currentNode) {
      return undefined
    }

    currentNodes = currentNode.children ?? []
  }

  return currentNode
}

function findBreadcrumbByPath(
  nodes: FolderListNode[],
  path: string[],
): FolderListNode[] {
  const breadcrumb: FolderListNode[] = []
  let currentNodes = nodes

  for (const id of path) {
    const node = currentNodes.find((item) => item.id === id)

    if (!node) {
      break
    }

    breadcrumb.push(node)
    currentNodes = node.children ?? []
  }

  return breadcrumb
}

function buildColumns(
  nodes: FolderListNode[],
  selectedPath: string[],
): FolderColumn[] {
  const columns: FolderColumn[] = [{ id: "root", nodes }]
  let currentNodes = nodes

  for (const id of selectedPath) {
    const selectedNode = currentNodes.find((node) => node.id === id)

    if (!selectedNode || selectedNode.type !== "folder") {
      break
    }

    const childNodes = selectedNode.children ?? []
    columns.push({ id: selectedNode.id, nodes: childNodes })
    currentNodes = childNodes
  }

  return columns
}

export function FolderColumnView({
  nodes,
  className,
  defaultSelectedPath = [],
  defaultColumnWidth = 240,
  minColumnWidth = 160,
  maxColumnWidth = 420,
  height = 320,
  onSelect,
}: FolderColumnViewProps) {
  const [selectedPath, setSelectedPath] =
    React.useState<string[]>(defaultSelectedPath)
  const [columnWidths, setColumnWidths] = React.useState<Record<number, number>>(
    {},
  )

  const columns = React.useMemo(
    () => buildColumns(nodes, selectedPath),
    [nodes, selectedPath],
  )
  const selectedIdSet = React.useMemo(
    () => new Set(selectedPath),
    [selectedPath],
  )
  const breadcrumb = React.useMemo(
    () => findBreadcrumbByPath(nodes, selectedPath),
    [nodes, selectedPath],
  )

  const getColumnWidth = React.useCallback(
    (columnIndex: number) => columnWidths[columnIndex] ?? defaultColumnWidth,
    [columnWidths, defaultColumnWidth],
  )

  const selectNode = React.useCallback(
    (node: FolderListNode, columnIndex: number) => {
      const nextPath = [...selectedPath.slice(0, columnIndex), node.id]

      setSelectedPath(nextPath)
      onSelect?.(node, nextPath)
    },
    [onSelect, selectedPath],
  )

  const handleResizeStart = React.useCallback(
    (columnIndex: number, event: React.PointerEvent<HTMLButtonElement>) => {
      event.preventDefault()

      const startX = event.clientX
      const startWidth = getColumnWidth(columnIndex)

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const nextWidth = Math.min(
          maxColumnWidth,
          Math.max(
            minColumnWidth,
            startWidth + moveEvent.clientX - startX,
          ),
        )

        setColumnWidths((current) => ({
          ...current,
          [columnIndex]: nextWidth,
        }))
      }

      const handlePointerUp = () => {
        window.removeEventListener("pointermove", handlePointerMove)
        window.removeEventListener("pointerup", handlePointerUp)
      }

      window.addEventListener("pointermove", handlePointerMove)
      window.addEventListener("pointerup", handlePointerUp)
    },
    [getColumnWidth, maxColumnWidth, minColumnWidth],
  )

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm",
        className,
      )}
      style={{ height }}
    >
      <div className="min-h-0 flex-1 overflow-x-auto">
        <div className="flex h-full min-w-max">
          {columns.map((column, columnIndex) => (
            <div
              key={`${column.id}-${columnIndex}`}
              className="relative h-full shrink-0 overflow-y-auto border-r last:border-r-0"
              style={{ width: getColumnWidth(columnIndex) }}
            >
              <div className="py-1">
                {column.nodes.map((node) => {
                  const isFolder = node.type === "folder"
                  const isSelected = selectedIdSet.has(node.id)
                  const isOpenFolder =
                    isFolder && selectedPath[columnIndex] === node.id

                  return (
                    <button
                      key={node.id}
                      type="button"
                      className={cn(
                        "flex h-9 w-full min-w-0 items-center gap-2 px-3 text-left text-sm outline-none hover:bg-accent/70 hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground",
                        isSelected && "bg-accent text-accent-foreground",
                      )}
                      onClick={() => selectNode(node, columnIndex)}
                    >
                      {isOpenFolder ? (
                        <FolderOpen className="size-4 shrink-0 text-sky-600" />
                      ) : isFolder ? (
                        <Folder className="size-4 shrink-0 text-sky-600" />
                      ) : (
                        <File className="size-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className="min-w-0 flex-1 truncate">
                        {node.name}
                      </span>
                      {isFolder ? (
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                      ) : null}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                aria-label={`Resize column ${columnIndex + 1}`}
                className="absolute right-0 top-0 h-full w-2 translate-x-1/2 cursor-col-resize outline-none focus-visible:bg-ring/30"
                onPointerDown={(event) => handleResizeStart(columnIndex, event)}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="flex h-9 shrink-0 items-center gap-1 border-t bg-muted/30 px-3 text-xs text-muted-foreground">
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
                onClick={() => {
                  const nextPath = selectedPath.slice(0, index + 1)

                  setSelectedPath(nextPath)
                  onSelect?.(node, nextPath)
                }}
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

export { findNodeByPath }
