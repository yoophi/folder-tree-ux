import { Fragment, useCallback, useMemo, useState } from "react"
import {
  FolderListView,
  type FolderListNode,
} from "@workspace/ui/components/folder-list-view"
import { FolderColumnView } from "@workspace/ui/components/folder-column-view"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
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
type FolderStyle = "list" | "finder-list" | "column"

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

const folderStyleNavItems: Array<{
  id: FolderStyle
  label: string
  description: string
}> = [
  {
    id: "list",
    label: "View as List",
    description: "Indented rows",
  },
  {
    id: "finder-list",
    label: "Finder Style List",
    description: "Grid columns",
  },
  {
    id: "column",
    label: "View as Column",
    description: "Column drilldown",
  },
]

const listInteractiveCode = `<FolderListView
  nodes={nodes}
  expandedIds={expandedIds}
  onExpandedIdsChange={setExpandedIds}
/>`

const listAlwaysExpandedCode = `<FolderListView
  nodes={nodes}
  collapsible={false}
/>`

const finderResizableCode = `<FinderGridSample
  rows={rows}
  expandedIds={expandedIds}
  gridTemplateColumns={gridTemplateColumns}
  resizable
/>`

const finderFixedCode = `<FinderGridSample
  rows={rows}
  expandedIds={expandedIds}
  gridTemplateColumns="280px 170px 160px 90px"
  resizable={false}
/>`

const finderAlwaysExpandedCode = `<FinderGridSample
  rows={allRows}
  expandedIds={allFolderIds}
  collapsible={false}
  resizable={false}
/>`

const columnInteractiveCode = `<FolderColumnView
  nodes={nodes}
  defaultSelectedPath={["apps"]}
  height={320}
/>`

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-xs leading-relaxed text-zinc-100 shadow-sm">
      <code>{code}</code>
    </pre>
  )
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

function findFinderBreadcrumbById(
  nodes: FinderListNode[],
  selectedId: string | undefined,
): FinderListNode[] {
  if (!selectedId) {
    return []
  }

  for (const node of nodes) {
    if (node.id === selectedId) {
      return [node]
    }

    const childBreadcrumb = findFinderBreadcrumbById(
      node.children ?? [],
      selectedId,
    )

    if (childBreadcrumb.length > 0) {
      return [node, ...childBreadcrumb]
    }
  }

  return []
}

function FinderGridSample({
  rows,
  expandedIds,
  gridTemplateColumns,
  gridMinWidth,
  resizable,
  collapsible = true,
  selectedId,
  onToggleFolder,
  onSelectRow,
  onSelectBreadcrumb,
  onColumnResizeStart,
}: {
  rows: FinderListRow[]
  expandedIds: Set<string>
  gridTemplateColumns: string
  gridMinWidth: number
  resizable: boolean
  collapsible?: boolean
  selectedId?: string
  onToggleFolder: (row: FinderListRow) => void
  onSelectRow: (row: FinderListRow) => void
  onSelectBreadcrumb: (node: FinderListNode) => void
  onColumnResizeStart?: (
    columnKey: FinderColumnKey,
    event: React.PointerEvent<HTMLButtonElement>,
  ) => void
}) {
  const breadcrumb = useMemo(
    () => findFinderBreadcrumbById(finderListNodes, selectedId),
    [selectedId],
  )

  return (
    <div className="overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm">
      <div className="overflow-x-auto">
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
              className={cn(
                "grid h-9 items-center text-sm hover:bg-accent/70 hover:text-accent-foreground",
                selectedId === row.id && "bg-accent text-accent-foreground",
              )}
              style={{ gridTemplateColumns }}
              onClick={() => {
                onSelectRow(row)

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
                      onSelectRow(row)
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
      <div className="flex h-9 items-center gap-1 border-t bg-muted/30 px-3 text-xs text-muted-foreground">
        {breadcrumb.length > 0 ? (
          breadcrumb.map((node, index) => (
            <Fragment key={node.id}>
              {index > 0 ? <ChevronRight className="size-3 shrink-0" /> : null}
              <button
                type="button"
                className={cn(
                  "min-w-0 truncate rounded-sm px-1 py-0.5 text-left outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring",
                  index === breadcrumb.length - 1 && "text-foreground",
                )}
                onClick={() => onSelectBreadcrumb(node)}
              >
                {node.name}
              </button>
            </Fragment>
          ))
        ) : (
          <span>No item selected</span>
        )}
      </div>
    </div>
  )
}

function App() {
  const [activeStyle, setActiveStyle] = useState<FolderStyle>("list")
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
  const [finderSelectedId, setFinderSelectedId] = useState(
    "documents/projects/spec",
  )
  const allFinderFolderIds = useMemo(
    () => collectFinderFolderIds(finderListNodes),
    [],
  )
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
  const selectFinderRow = useCallback((row: FinderListRow) => {
    setFinderSelectedId(row.id)
  }, [])
  const selectFinderBreadcrumb = useCallback((node: FinderListNode) => {
    setFinderSelectedId(node.id)
  }, [])

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <FolderTree className="size-4" />
            tree-ux-demo
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Folder view patterns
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

      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <nav
            aria-label="Folder style"
            className="rounded-lg border bg-card p-2 shadow-sm"
          >
            {folderStyleNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={cn(
                  "flex w-full items-start gap-3 rounded-md px-3 py-2 text-left outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring",
                  activeStyle === item.id && "bg-accent text-accent-foreground",
                )}
                onClick={() => setActiveStyle(item.id)}
              >
                <FolderTree className="mt-0.5 size-4 shrink-0" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">
                    {item.label}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {item.description}
                  </span>
                </span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 space-y-8">
          {activeStyle === "list" ? (
            <>
              <section className="space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-sm font-medium">
                      View as List - Interactive
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Folder and file rows share the same list layout.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="모두 접기"
                      title="모두 접기"
                      onClick={() => setExpandedIds([])}
                    >
                      <ChevronsDownUp />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="모두 펼치기"
                      title="모두 펼치기"
                      onClick={() => setExpandedIds(allFolderIds)}
                    >
                      <ChevronsUpDown />
                    </Button>
                  </div>
                </div>
                <CodeBlock code={listInteractiveCode} />
                <FolderListView
                  nodes={demoNodes}
                  expandedIds={expandedIds}
                  onExpandedIdsChange={setExpandedIds}
                  defaultSelectedId="packages/ui/src/components/folder-list-view.tsx"
                />
              </section>

              <section className="space-y-3">
                <div>
                  <h2 className="text-sm font-medium">
                    View as List - Always Expanded
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Every folder is rendered open and folder rows do not toggle.
                  </p>
                </div>
                <CodeBlock code={listAlwaysExpandedCode} />
                <FolderListView
                  nodes={demoNodes}
                  collapsible={false}
                  defaultSelectedId="packages/ui/src/components/folder-list-view.tsx"
                />
              </section>
            </>
          ) : null}

          {activeStyle === "finder-list" ? (
            <>
              <section className="space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-sm font-medium">
                      Finder Style List - Resizable Columns
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Additional file information is aligned in grid columns.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="모두 접기"
                      title="모두 접기"
                      onClick={() => setFinderExpandedIds([])}
                    >
                      <ChevronsDownUp />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="모두 펼치기"
                      title="모두 펼치기"
                      onClick={() => setFinderExpandedIds(allFinderFolderIds)}
                    >
                      <ChevronsUpDown />
                    </Button>
                  </div>
                </div>
                <CodeBlock code={finderResizableCode} />
                <FinderGridSample
                  rows={finderListRows}
                  expandedIds={finderExpandedIdSet}
                  gridTemplateColumns={finderGridTemplateColumns}
                  gridMinWidth={finderGridMinWidth}
                  resizable
                  selectedId={finderSelectedId}
                  onToggleFolder={toggleFinderFolder}
                  onSelectRow={selectFinderRow}
                  onSelectBreadcrumb={selectFinderBreadcrumb}
                  onColumnResizeStart={handleColumnResizeStart}
                />
              </section>

              <section className="space-y-3">
                <div>
                  <h2 className="text-sm font-medium">
                    Finder Style List - Fixed Columns
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Column widths are fixed, but folders can still be collapsed.
                  </p>
                </div>
                <CodeBlock code={finderFixedCode} />
                <FinderGridSample
                  rows={finderListRows}
                  expandedIds={finderExpandedIdSet}
                  gridTemplateColumns={fixedFinderGridTemplateColumns}
                  gridMinWidth={fixedFinderGridMinWidth}
                  resizable={false}
                  selectedId={finderSelectedId}
                  onToggleFolder={toggleFinderFolder}
                  onSelectRow={selectFinderRow}
                  onSelectBreadcrumb={selectFinderBreadcrumb}
                />
              </section>

              <section className="space-y-3">
                <div>
                  <h2 className="text-sm font-medium">
                    Finder Style List - Always Expanded
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    All folder contents are visible and folder rows do not
                    toggle.
                  </p>
                </div>
                <CodeBlock code={finderAlwaysExpandedCode} />
                <FinderGridSample
                  rows={allFinderListRows}
                  expandedIds={allFinderExpandedIdSet}
                  gridTemplateColumns={fixedFinderGridTemplateColumns}
                  gridMinWidth={fixedFinderGridMinWidth}
                  resizable={false}
                  collapsible={false}
                  selectedId={finderSelectedId}
                  onToggleFolder={() => undefined}
                  onSelectRow={selectFinderRow}
                  onSelectBreadcrumb={selectFinderBreadcrumb}
                />
              </section>
            </>
          ) : null}

          {activeStyle === "column" ? (
            <section className="space-y-3">
              <div>
                <h2 className="text-sm font-medium">
                  View as Column - Interactive
                </h2>
                <p className="text-sm text-muted-foreground">
                  Each column scrolls vertically. Selecting a folder opens its
                  immediate children in the next column.
                </p>
              </div>
              <CodeBlock code={columnInteractiveCode} />
              <FolderColumnView
                nodes={demoNodes}
                defaultSelectedPath={["apps"]}
                height={320}
              />
            </section>
          ) : null}
        </div>
      </div>
    </main>
  )
}

export default App
