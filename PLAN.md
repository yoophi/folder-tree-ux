# View as List Folder UI Plan

## Goal

Finder의 "View as List"와 유사하게 폴더와 파일을 한 줄 단위 리스트로 표시하는 React 컴포넌트를 구현한다. 폴더는 접힌 상태와 펼쳐진 상태를 가지며, 펼쳐진 폴더 안의 아이템은 해당 폴더의 indent 안에서 계층적으로 표시한다.

## Requirements

- 리스트 형태로 폴더와 파일을 표시한다.
- 폴더에는 접힌 상태와 펼쳐진 상태가 있다.
- 접힌 폴더의 하위 아이템은 표시하지 않는다.
- 펼쳐진 폴더의 하위 아이템은 부모 폴더보다 한 단계 깊은 indent 안에서 표시한다.
- 폴더 내부에는 폴더와 파일이 모두 포함될 수 있다.
- 중첩 폴더도 동일하게 접힘/펼침 동작을 가진다.

## Component Scope

- `FolderListView`: 전체 리스트 렌더링과 선택 상태를 관리하는 컨테이너 컴포넌트
- `FolderListRow`: 파일/폴더 한 줄을 표시하는 row 컴포넌트
- `FolderListToggle`: 폴더 펼침/접힘 버튼
- `FolderIcon`: 폴더/파일 타입별 아이콘 표시

## Data Model

```ts
type FolderNode = {
  id: string
  name: string
  type: "folder" | "file"
  children?: FolderNode[]
  metadata?: {
    size?: string
    modifiedAt?: string
    kind?: string
  }
}
```

## UI Behavior

- 폴더 row는 펼침/접힘 토글을 제공한다.
- 펼쳐진 폴더의 자식은 부모 아래에 표시한다.
- depth 값에 따라 row 좌측 padding을 증가시킨다.
- 폴더 안에 있는 파일과 폴더는 동일한 리스트 row 규칙을 따른다.
- 접힌 폴더는 자기 자신만 표시하고 children은 렌더링하지 않는다.
- 클릭한 row는 선택 상태로 강조한다.
- 파일 row에는 토글 영역을 비워 정렬을 유지한다.
- 긴 이름은 말줄임 처리한다.
- hover, selected, focus-visible 상태를 분리해 키보드 접근성을 확보한다.

## Layout

- 리스트는 `role="tree"`를 사용한다.
- 각 row는 `role="treeitem"`을 사용한다.
- 폴더는 `aria-expanded`를 제공한다.
- row 높이는 고정값으로 유지해 스캔하기 쉽게 만든다.
- 컬럼은 기본적으로 `Name`, `Kind`, `Modified`, `Size`를 지원하되 첫 구현에서는 `Name` 중심으로 시작한다.

## Implementation Steps

- [ ] `packages/ui/src/components/folder-list-view.tsx` 생성
- [ ] `FolderNode` 타입과 flatten helper 구현
- [ ] expanded node state 구현
- [ ] selected node state 구현
- [ ] shadcn/ui `Button`과 lucide icon 기반 row controls 구성
- [ ] `apps/tree-ux-demo/src/App.tsx`에 데모 데이터와 사용 예시 추가
- [ ] keyboard navigation 기본 동작 추가
- [ ] `pnpm lint` 실행
- [ ] `pnpm build` 실행

## Keyboard Interaction

- `ArrowRight`: 폴더를 펼친다.
- `ArrowLeft`: 폴더를 접는다.
- `ArrowDown`: 다음 표시 row로 이동한다.
- `ArrowUp`: 이전 표시 row로 이동한다.
- `Enter` 또는 `Space`: 현재 row를 선택하거나 폴더를 토글한다.

## Notes

- 첫 구현은 가상 스크롤 없이 단순 리스트로 시작한다.
- 대량 노드 렌더링이 필요해지면 flatten 결과 memoization과 virtualization을 별도 작업으로 분리한다.
- Finder와 동일한 픽셀 복제보다는 동작 모델과 정보 구조를 우선 구현한다.
