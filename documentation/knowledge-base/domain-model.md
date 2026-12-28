# Domain model (current state)

No persisted entities. Everything is derived in memory from pasted JSON.

## Types

### JsonValue / JsonObject / JsonPrimitive
- **Path:** `lib/jsonValue.ts`
- **Role:** recursive JSON type, imported by nearly every other module; `isPlainObject` lives here too

### TreeNode
- **Path:** `lib/treeBuilder.ts`
- **Fields:** key, path, type (object / array / primitive), value?, children

### SchemaNode
- **Path:** `lib/jsonToSchema.ts`
- **Fields:** key?, type, children?

### JsonDiff
- **Path:** `lib/jsonCompare.ts`
- **Fields:** path, type (added / removed / modified / unchanged), leftValue?, rightValue?, duplicates? (raw values of a repeated key, per side)

### JsonTextEntry
- **Path:** `lib/jsonTextScan.ts`
- **Fields:** path, lineIndex, value (raw text), kind (root / key / item), repeated?
- **Role:** single source for path-to-line lookup and duplicate-key detection

## Path conventions
- Dot notation, array indexes as segments: `items.0.id`.
- Tree and path views prefix with `root.`; diffs omit it for object roots.
- "No JSON" is `undefined` in the compare flow; `null` is a JSON value.
- Keys containing dots are ambiguous: `{"a.b": 1}` produces `root.a.b`.
