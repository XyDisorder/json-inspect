# Domain model (current state)

No persisted entities. Everything is derived in memory from pasted JSON.

## Types

### JsonValue / JsonObject / JsonPrimitive
- **Path:** `lib/jsonValue.ts`
- **Role:** recursive JSON type, imported by nearly every other module; `isPlainObject` lives here too

### TreeNode
- **Path:** `lib/treeBuilder.ts`
- **Fields:** key, path, type (object / array / primitive), text?, children

### JsonSchema
- **Path:** `lib/jsonToSchema.ts`
- **Role:** standard JSON Schema; samples found at the same place are described together

### JsonDiff
- **Path:** `lib/jsonCompare.ts`
- **Fields:** path, type (added / removed / modified / unchanged), left?, right? (path, text and lines of each side), isDuplicateKey?
- **Role:** single source for the Differences list and the highlighting

### JsonNode
- **Path:** `lib/jsonDocument.ts`
- **Fields:** kind, path, firstLine, lastLine, then raw + value, items or members
- **Role:** reading of the text that keeps exact numbers, repeated keys, key order and lines; used by compare, Format and the tree

## Path conventions
- Never compare or display a number from its parsed value: large ones are rounded. Use the raw text.
- Dot notation, array indexes as segments: `items.0.id`.
- Tree and path views prefix with `root.`; diffs omit it for object roots.
- "No JSON" is `isValid: false` in the compare flow; `null` is a JSON value.
- Keys containing dots are ambiguous: `{"a.b": 1}` produces `root.a.b`.
