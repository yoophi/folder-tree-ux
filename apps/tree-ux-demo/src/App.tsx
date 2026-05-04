import { useCallback, useMemo, useState } from "react"
import {
  FolderListView,
  type FolderListNode,
} from "@workspace/ui/components/folder-list-view"
import { Button } from "@workspace/ui/components/button"
import {
  ChevronDown,
  ChevronRight,
  File,
  Folder,
  FolderOpen,
  FolderTree,
  Plus,
} from "lucide-react"

const demoNodes: FolderListNode[] = [
  {
    id: "apps",
    name: "apps",
    type: "folder",
    children: [
      {
        id: "apps/tree-ux-demo",
        name: "tree-ux-demo",
        type: "folder",
        children: [
          {
            id: "apps/tree-ux-demo/src",
            name: "src",
            type: "folder",
            children: [
              {
                id: "apps/tree-ux-demo/src/App.tsx",
                name: "App.tsx",
                type: "file",
              },
              {
                id: "apps/tree-ux-demo/src/main.tsx",
                name: "main.tsx",
                type: "file",
              },
            ],
          },
          {
            id: "apps/tree-ux-demo/components.json",
            name: "components.json",
            type: "file",
          },
        ],
      },
    ],
  },
  {
    id: "packages",
    name: "packages",
    type: "folder",
    children: [
      {
        id: "packages/ui",
        name: "ui",
        type: "folder",
        children: [
          {
            id: "packages/ui/src/components",
            name: "components",
            type: "folder",
            children: [
              {
                id: "packages/ui/src/components/button.tsx",
                name: "button.tsx",
                type: "file",
              },
              {
                id: "packages/ui/src/components/folder-list-view.tsx",
                name: "folder-list-view.tsx",
                type: "file",
              },
            ],
          },
          {
            id: "packages/ui/src/lib",
            name: "lib",
            type: "folder",
            children: [
              {
                id: "packages/ui/src/lib/utils.ts",
                name: "utils.ts",
                type: "file",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "PLAN.md",
    name: "PLAN.md",
    type: "file",
  },
  {
    id: "TODO.md",
    name: "TODO.md",
    type: "file",
  },
]

type FinderListNode = {
  id: string
  name: string
  type: "folder" | "file"
  kind: string
  modified: string
  size: string
  children?: FinderListNode[]
}

type FinderListRow = FinderListNode & {
  depth: number
}

const finderListNodes: FinderListNode[] = [
  {
    id: "documents",
    name: "Documents",
    type: "folder",
    kind: "Folder",
    modified: "May 4, 2026",
    size: "--",
    children: [
      {
        id: "documents/projects",
        name: "Projects",
        type: "folder",
        kind: "Folder",
        modified: "Today, 8:14 PM",
        size: "--",
        children: [
          {
            id: "documents/projects/spec",
            name: "folder-list-plan.md",
            type: "file",
            kind: "Markdown Document",
            modified: "Today, 8:08 PM",
            size: "4 KB",
          },
          {
            id: "documents/projects/design",
            name: "finder-list-reference.fig",
            type: "file",
            kind: "Figma File",
            modified: "Yesterday, 6:32 PM",
            size: "1.8 MB",
          },
        ],
      },
      {
        id: "documents/assets",
        name: "Assets",
        type: "folder",
        kind: "Folder",
        modified: "Apr 30, 2026",
        size: "--",
        children: [
          {
            id: "documents/assets/icon-set.zip",
            name: "icon-set.zip",
            type: "file",
            kind: "Zip Archive",
            modified: "Apr 30, 2026",
            size: "542 KB",
          },
        ],
      },
    ],
  },
  {
    id: "downloads",
    name: "Downloads",
    type: "folder",
    kind: "Folder",
    modified: "May 3, 2026",
    size: "--",
    children: [
      {
        id: "downloads/export.csv",
        name: "export.csv",
        type: "file",
        kind: "CSV Document",
        modified: "May 3, 2026",
        size: "18 KB",
      },
    ],
  },
]

type FinderColumnKey = "name" | "kind" | "modified" | "size"

const finderColumns: Array<{
  key: FinderColumnKey
  label: string
  minWidth: number
  align?: "right"
}> = [
  { key: "name", label: "Name", minWidth: 220 },
  { key: "kind", label: "Kind", minWidth: 120 },
  { key: "modified", label: "Date Modified", minWidth: 130 },
  { key: "size", label: "Size", minWidth: 72, align: "right" },
]

const fixedFinderColumnWidths: Record<FinderColumnKey, number> = {
  name: 280,
  kind: 170,
  modified: 160,
  size: 90,
}

function collectFolderIds(nodes: FolderListNode[]): string[] {
  return nodes.flatMap((node) => {
    if (node.type !== "folder") {
      return []
    }

    return [node.id, ...collectFolderIds(node.children ?? [])]
  })
}

function flattenFinderRows(
  nodes: FinderListNode[],
  expandedIds: Set<string>,
  depth = 0,
): FinderListRow[] {
  return nodes.flatMap((node) => {
    const row = { ...node, depth }

    if (node.type !== "folder" || !expandedIds.has(node.id)) {
      return [row]
    }

    return [
      row,
      ...flattenFinderRows(node.children ?? [], expandedIds, depth + 1),
    ]
  })
}

function collectFinderFolderIds(nodes: FinderListNode[]): string[] {
  return nodes.flatMap((node) => {
    if (node.type !== "folder") {
      return []
    }

    return [node.id, ...collectFinderFolderIds(node.children ?? [])]
  })
}

function FinderGridSample({
  rows,
  expandedIds,
  gridTemplateColumns,
  gridMinWidth,
  resizable,
  collapsible = true,
  onToggleFolder,
  onColumnResizeStart,
}: {
  rows: FinderListRow[]
  expandedIds: Set<string>
  gridTemplateColumns: string
  gridMinWidth: number
  resizable: boolean
  collapsible?: boolean
  onToggleFolder: (row: FinderListRow) => void
  onColumnResizeStart?: (
    columnKey: FinderColumnKey,
    event: React.PointerEvent<HTMLButtonElement>,
  ) => void
}) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-card text-card-foreground shadow-sm">
      <div style={{ minWidth: `${gridMinWidth}px` }}>
        <div
          className="grid h-9 items-center border-b bg-muted/40 text-xs font-medium text-muted-foreground"
          style={{ gridTemplateColumns }}
        >
          {finderColumns.map((column) => (
            <div
              key={column.key}
              className="relative flex h-full min-w-0 items-center px-3"
            >
              <span
                className={
                  column.align === "right"
                    ? "w-full truncate text-right"
                    : "truncate"
                }
              >
                {column.label}
              </span>
              {resizable ? (
                <button
                  type="button"
                  aria-label={`Resize ${column.label} column`}
                  className="absolute right-0 top-0 h-full w-2 cursor-col-resize border-r border-transparent outline-none hover:border-border focus-visible:border-ring"
                  onPointerDown={(event) =>
                    onColumnResizeStart?.(column.key, event)
                  }
                />
              ) : (
                <span className="absolute right-0 top-2 h-5 border-r" />
              )}
            </div>
          ))}
        </div>

        <div className="divide-y">
          {rows.map((row) => (
            <div
              key={row.id}
              className="grid h-9 items-center text-sm hover:bg-accent/70 hover:text-accent-foreground"
              style={{ gridTemplateColumns }}
              onClick={() => {
                if (collapsible) {
                  onToggleFolder(row)
                }
              }}
            >
              <div
                className="flex min-w-0 items-center gap-2 px-3"
                style={{ paddingLeft: `${12 + row.depth * 20}px` }}
              >
                {row.type === "folder" && collapsible ? (
                  <button
                    type="button"
                    aria-label={
                      expandedIds.has(row.id)
                        ? "Collapse folder"
                        : "Expand folder"
                    }
                    className="flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-none hover:bg-background/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={(event) => {
                      event.stopPropagation()
                      onToggleFolder(row)
                    }}
                  >
                    {expandedIds.has(row.id) ? (
                      <ChevronDown className="size-4" />
                    ) : (
                      <ChevronRight className="size-4" />
                    )}
                  </button>
                ) : (
                  <span className="size-5 shrink-0" />
                )}

                {row.type === "folder" && expandedIds.has(row.id) ? (
                  <FolderOpen className="size-4 shrink-0 text-sky-600" />
                ) : row.type === "folder" ? (
                  <Folder className="size-4 shrink-0 text-sky-600" />
                ) : (
                  <File className="size-4 shrink-0 text-muted-foreground" />
                )}
                <span className="truncate">{row.name}</span>
              </div>
              <div className="truncate px-3 text-muted-foreground">
                {row.kind}
              </div>
              <div className="truncate px-3 text-muted-foreground">
                {row.modified}
              </div>
              <div className="truncate px-3 text-right text-muted-foreground">
                {row.size}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function App() {
  const allFolderIds = useMemo(() => collectFolderIds(demoNodes), [])
  const initialExpandedIds = useMemo(
    () => [
      "apps",
      "apps/tree-ux-demo",
      "apps/tree-ux-demo/src",
      "packages",
      "packages/ui",
      "packages/ui/src/components",
    ],
    [],
  )
  const [expandedIds, setExpandedIds] = useState(initialExpandedIds)
  const [finderColumnWidths, setFinderColumnWidths] = useState<
    Record<FinderColumnKey, number>
  >({
    name: 280,
    kind: 170,
    modified: 160,
    size: 90,
  })
  const [finderExpandedIds, setFinderExpandedIds] = useState([
    "documents",
    "documents/projects",
  ])
  const finderExpandedIdSet = useMemo(
    () => new Set(finderExpandedIds),
    [finderExpandedIds],
  )
  const finderListRows = useMemo(
    () => flattenFinderRows(finderListNodes, finderExpandedIdSet),
    [finderExpandedIdSet],
  )
  const allFinderExpandedIdSet = useMemo(
    () => new Set(collectFinderFolderIds(finderListNodes)),
    [],
  )
  const allFinderListRows = useMemo(
    () => flattenFinderRows(finderListNodes, allFinderExpandedIdSet),
    [allFinderExpandedIdSet],
  )

  const finderGridTemplateColumns = useMemo(
    () =>
      finderColumns
        .map((column) => `${finderColumnWidths[column.key]}px`)
        .join(" "),
    [finderColumnWidths],
  )
  const finderGridMinWidth = useMemo(
    () =>
      Object.values(finderColumnWidths).reduce((sum, width) => sum + width, 0),
    [finderColumnWidths],
  )
  const fixedFinderGridTemplateColumns = useMemo(
    () =>
      finderColumns
        .map((column) => `${fixedFinderColumnWidths[column.key]}px`)
        .join(" "),
    [],
  )
  const fixedFinderGridMinWidth = useMemo(
    () =>
      Object.values(fixedFinderColumnWidths).reduce(
        (sum, width) => sum + width,
        0,
      ),
    [],
  )

  const handleColumnResizeStart = useCallback(
    (
      columnKey: FinderColumnKey,
      event: React.PointerEvent<HTMLButtonElement>,
    ) => {
      event.preventDefault()

      const startX = event.clientX
      const startWidth = finderColumnWidths[columnKey]
      const minWidth =
        finderColumns.find((column) => column.key === columnKey)?.minWidth ?? 80

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const nextWidth = Math.max(
          minWidth,
          startWidth + moveEvent.clientX - startX,
        )

        setFinderColumnWidths((current) => ({
          ...current,
          [columnKey]: nextWidth,
        }))
      }

      const handlePointerUp = () => {
        window.removeEventListener("pointermove", handlePointerMove)
        window.removeEventListener("pointerup", handlePointerUp)
      }

      window.addEventListener("pointermove", handlePointerMove)
      window.addEventListener("pointerup", handlePointerUp)
    },
    [finderColumnWidths],
  )
  const toggleFinderFolder = useCallback((row: FinderListRow) => {
    if (row.type !== "folder") {
      return
    }

    setFinderExpandedIds((current) => {
      const next = new Set(current)

      if (next.has(row.id)) {
        next.delete(row.id)
      } else {
        next.add(row.id)
      }

      return [...next]
    })
  }, [])

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-4xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <FolderTree className="size-4" />
            tree-ux-demo
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Folder list view
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Folders can be collapsed or expanded. Items inside an expanded
            folder are rendered inside the folder indent.
          </p>
        </div>
        <Button>
          <Plus />
          New node
        </Button>
      </header>

      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-medium">View as List</h2>
            <p className="text-sm text-muted-foreground">
              Folder and file rows share the same list layout.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setExpandedIds([])}
            >
              모두 접기
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setExpandedIds(allFolderIds)}
            >
              모두 펼치기
            </Button>
          </div>
        </div>
        <FolderListView
          nodes={demoNodes}
          expandedIds={expandedIds}
          onExpandedIdsChange={setExpandedIds}
          defaultSelectedId="packages/ui/src/components/folder-list-view.tsx"
        />
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-medium">View as List - always expanded</h2>
          <p className="text-sm text-muted-foreground">
            Every folder is rendered open and folder rows do not toggle.
          </p>
        </div>
        <FolderListView
          nodes={demoNodes}
          collapsible={false}
          defaultSelectedId="packages/ui/src/components/folder-list-view.tsx"
        />
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-medium">
            Finder style list sample - resizable columns
          </h2>
          <p className="text-sm text-muted-foreground">
            Additional file information is aligned in grid columns.
          </p>
        </div>
        <FinderGridSample
          rows={finderListRows}
          expandedIds={finderExpandedIdSet}
          gridTemplateColumns={finderGridTemplateColumns}
          gridMinWidth={finderGridMinWidth}
          resizable
          onToggleFolder={toggleFinderFolder}
          onColumnResizeStart={handleColumnResizeStart}
        />
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-medium">
            Finder style list sample - fixed columns
          </h2>
          <p className="text-sm text-muted-foreground">
            Column widths are fixed, but folders can still be collapsed.
          </p>
        </div>
        <FinderGridSample
          rows={finderListRows}
          expandedIds={finderExpandedIdSet}
          gridTemplateColumns={fixedFinderGridTemplateColumns}
          gridMinWidth={fixedFinderGridMinWidth}
          resizable={false}
          onToggleFolder={toggleFinderFolder}
        />
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-medium">
            Finder style list sample - always expanded
          </h2>
          <p className="text-sm text-muted-foreground">
            All folder contents are visible and folder rows do not toggle.
          </p>
        </div>
        <FinderGridSample
          rows={allFinderListRows}
          expandedIds={allFinderExpandedIdSet}
          gridTemplateColumns={fixedFinderGridTemplateColumns}
          gridMinWidth={fixedFinderGridMinWidth}
          resizable={false}
          collapsible={false}
          onToggleFolder={() => undefined}
        />
      </section>
    </main>
  )
}

export default App
