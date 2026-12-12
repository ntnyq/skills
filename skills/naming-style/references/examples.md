# Naming examples

These examples come from Mditor and 3d-kit. Use the reason in each row to
decide whether the change fits another codebase.

## Functions

| Weak name              | Preferred name                                      | Why                                                                                                                          |
| ---------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `register`             | `createHistoryCommand`                              | In `commands.add(undo, createHistoryCommand('undo'))`, the inner call builds a definition. Only the outer call registers it. |
| `togglePlugin`         | `setPluginEnabled`                                  | Calling `setPluginEnabled(id, true)` twice leaves the plugin enabled. A toggle would undo the first call.                    |
| `imageTitleAttributes` | `parseImageTitle`                                   | The function parses `'Cover {width=320}'` into a title and an optional width. The noun phrase would fit the returned object. |
| `findLiteral`          | `findTextMatches`                                   | The search accepts both literal text and regular expressions.                                                                |
| `bindTextareaPaste`    | `bindSourcePaste`                                   | A textarea and CodeMirror both use the same source editing behavior.                                                         |
| `closestSnapSegment`   | `getSnapPointOnSegment`                             | The caller supplies the segment and receives a point on it when one is available.                                            |
| `getShortcut`          | `formatShortcut`                                    | The operation produces a platform-specific label for display.                                                                |
| `sourceChanges`        | `computeSourceChanges`                              | The diff helper compares two Markdown strings to derive edits.                                                               |
| `sourceChanges`        | `mapCodeMirrorChanges`                              | The adapter receives existing edits and maps offsets back to the original Markdown.                                          |
| `remember` / `resolve` | `toRelativeSelection` / `toAbsoluteSelection`       | Each name gives the destination of one conversion between editor offsets and relative positions.                             |
| `clear` / `erase`      | `clearCellSelection` / `deleteSelectedCellContents` | One removes the selection. The other edits the document.                                                                     |

**Keep** `gfmPlugin` and `gfmRender` when the suffix identifies which extension
the factory creates. Keep `editor.can(command)` and `editor.run(command)` when
the receiver supplies the domain and the argument names the command.

## Predicates and return values

| Weak name        | Preferred name               | Why                                                                                                       |
| ---------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| `markActive`     | `isMarkActive`               | A caller checks the current mark. The old spelling also reads as a command to activate it.                |
| `writable`       | `canReplaceDocument`         | The check covers read-only state, composition, and cancellation.                                          |
| `current`        | `isOpenRequestCurrent`       | After an asynchronous read, the request number and document revision must still match.                    |
| `arePointsReady` | `arePointAndSnapCachesReady` | Readiness depends on both point and snapping caches. A ready point cache alone can give the wrong answer. |
| `needsRichText`  | `shouldLoadRichText`         | The branch decides whether to load the rich text module.                                                  |
| `isFileUrl`      | `isAllowedResourceUrl`       | The predicate accepts relative paths and HTTP(S) addresses and rejects `file:` URLs.                      |
| `safeUrl`        | `resolveSafeUrl`             | The caller gets a resolved URL string or `undefined` after base URL and protocol checks.                  |

## Variables and parameters

| Weak name                   | Preferred name                             | Why                                                                                                                         |
| --------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `normal`                    | `unitDirection`                            | Dividing a line's direction by its length gives a unit vector along that line. Reserve `normal` for a perpendicular vector. |
| `length`                    | `projectedLengthSq`                        | `dx * dx + dy * dy` uses projected coordinates and omits the square root.                                                   |
| `distance`                  | `cameraOffset`                             | Subtracting the target position from the camera position produces a vector. Its magnitude would be a distance.              |
| `screen`                    | `rayPointAtDepth`                          | Unprojection has already produced a world-space point on a ray.                                                             |
| `slots` / `next`            | `exportSlotBySourceSlot` / `exportSlot`    | `exportSlotBySourceSlot.get(sourceSlot)` shows the direction even though both slots are numbers.                            |
| `index`                     | `slotIndex`                                | A nested callback iterates over slots while an outer index is still in scope.                                               |
| `meshCount` / `visitMeshes` | `meshInstanceCount` / `visitMeshInstances` | A single mesh referenced 100 times produces a count of 100 and 100 visits.                                                  |
| `maxFileSize`               | `maxEntryUncompressedBytes`                | The limit applies to each archive entry after decompression and is measured in bytes.                                       |

**Keep** `a`, `b`, and `t` in a short interpolation formula where the endpoints
and interpolation parameter are clear. Expand them when crossing coordinate
systems or when the same scope contains several candidate points.

## Constants

| Weak name or literal                | Preferred name                         | Why                                                                                                     |
| ----------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `maxCandidates`                     | `MAX_CANDIDATES`                       | The fixed cap of eight suggestions applies to every query. A per-query count would be `candidateCount`. |
| `queryBoundary`                     | `RE_QUERY_BOUNDARY`                    | The regular expression defines a stable matching rule. A match found at runtime can be `boundaryMatch`. |
| `repositoryUrl` / `editLinkPattern` | `REPOSITORY_URL` / `EDIT_LINK_PATTERN` | Both values are fixed for the site even though one is derived from the other.                           |
| `toolbarIconPaths`                  | `TOOLBAR_ICON_PATHS`                   | The table defines the built-in paths. A mutable cache populated by callers would use `iconPathCache`.   |
| `MAX_ANNOTATION_TEXT`               | `MAX_ANNOTATION_TEXT_LENGTH`           | Validation compares the string's length with the limit.                                                 |
| `0.0001`                            | `DEFAULT_PARALLEL_TOLERANCE_DEG`       | The fallback represents an angular tolerance in degrees.                                                |
| `METERS`                            | `METERS_PER_UNIT`                      | The existing conversion table gives the number of meters in one source unit.                            |

When picking and pruning enforce the same radius, derive the squared threshold
from the radius. Independent literals `4` and `16` hide that dependency.

```ts
const POINT_PICK_RADIUS_PX = 4
const POINT_PICK_RADIUS_SQ = POINT_PICK_RADIUS_PX ** 2
```

## Types

| Weak name              | Preferred name               | Why                                                                                                      |
| ---------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| `EditorToolbarControl` | `EditorToolbarControlId`     | The value identifies a control. The UI layer owns the control object.                                    |
| `Command`              | `CommandKey<Args>`           | The token identifies a command and carries its argument tuple. Execution lives in a separate definition. |
| `EditorEvents`         | `EditorEventMap`             | Indexing by event name gives the corresponding payload type.                                             |
| `EditorBatch`          | `EditorBatchContext`         | A batch callback receives operations it can use during the edit.                                         |
| `RichTextNodeView`     | `RichTextNodeViewOptions`    | Callers supply creation settings. The view instance has a separate type.                                 |
| `ClipboardOptions`     | `ClipboardPluginOptions`     | Only the clipboard plugin takes these options.                                                           |
| `WorkerFormatMetadata` | `WorkerFormatBaseOptions`    | Several worker configurations share fields including metadata and an optional timing callback.           |
| `SourceHistoryGroup`   | `InputHistoryGroup`          | The group applies to input transactions across source, rich text, and CodeMirror editing.                |
| `InputFile`            | `FileResource`               | Importers consume the same file representation that exporters return.                                    |
| `Chunk`                | `ThreeDsChunkRange`          | A parser records the chunk ID and the start and end offsets of its payload.                              |
| `Chunk`                | `TdsLoaderChunk`             | The loader also needs a data view and a moving read position.                                            |
| `PluginHistory`        | `PluginHistoryProvider`      | The implementation supplies undo and redo behavior.                                                      |
| `MeasurementProjects`  | `MeasurementProjectControls` | Consumers call project operations. A plural noun suggests a collection.                                  |
| `Progress`             | `AIChunkHandler`             | The callback receives generated text chunks.                                                             |
| `RenderNode`           | `NodeRenderer`               | This is the callable type. The verb phrase `renderNode` fits a function value.                           |
| `CodeHighlight`        | `CodeHighlightResult`        | The highlighter returns this value. `CodeHighlighter` names the callable.                                |
| `SavedTable`           | `SavedTableColumnWidths`     | Only the table index and column widths are persisted.                                                    |
| `MethodsOf`            | `ExposedMethodsOf<Plugin>`   | The utility extracts the methods returned by a plugin's `expose` hook.                                   |

**Keep** `TocOptions` when both a plugin and a standalone renderer consume the
options. Keep `CommandOutcome` for the operation proposed by a command and
`EditorResult` for the result of executing it. The two types describe
different stages.

## Files and public names

| Weak name in context                                     | Preferred name                      | Why                                                                                                                                                  |
| -------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `playground-preferences.ts` / `usePlaygroundPreferences` | `preferences.ts` / `usePreferences` | The playground's composables directory already supplies the scope.                                                                                   |
| `gfm`                                                    | `gfmPlugin`                         | A named import identifies the factory alongside other GFM exports. The package subpath `@mditor/plugins/gfm` and plugin ID `mditor.gfm` stay stable. |

A binding rename can silently change a serialized key. If historical reports
require `meshCount`, write `{ meshCount: meshInstanceCount }` at that boundary.
Use the new binding elsewhere. Check a serialized sample alongside the public
type declarations.
