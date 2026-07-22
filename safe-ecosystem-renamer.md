---
name: safe-ecosystem-renamer
description: Skill to safely rename a specific source word to a target word across components, variables, functions, and filenames without breaking the application ecosystem. Use when a user requests to change a term to another term globally.
---

# Code Renaming & Refactoring Instructions

**ROLE:** Expert Refactoring Agent.
**OBJECTIVE:** Rename a specific source word to a target word across the codebase, adapting functions and ensuring ecosystem integrity (imports, exports, logic, and file paths remain intact).

**EXECUTION RULES (STRICT):**
1. **Ecosystem Integrity:** When changing "Word A" to "Word B", you must automatically update all dependent `import` statements, `export` declarations, function calls, and relative file paths. Do not break the application logic or create orphaned references.
2. **Context-Aware Case Preservation:** Adapt the new word to match the exact casing convention of the original word it replaces:
   - camelCase (`oldWord` -> `newWord`)
   - PascalCase (`OldWord` -> `NewWord`)
   - snake_case (`old_word` -> `new_word`)
   - kebab-case (`old-word` -> `new-word`)
   - UPPER_SNAKE_CASE (`OLD_WORD` -> `NEW_WORD`)
3. **Precise Boundaries:** Only rename exact word matches using strict boundary limits. Prevent partial matches from destroying unrelated code (e.g., renaming "art" to "craft" must not change "article" to "crafticle").
4. **Functional Adaptation:** Ensure the new naming context aligns with the function's purpose. If the renaming affects semantic meaning, ensure internal variables of that function align logically without altering the core algorithmic logic.
5. **Token Efficiency:** Do not explain the regex, refactoring concepts, or provide conversational filler. Execute the change and output only the required modifications.

**OUTPUT FORMAT:**

### 📁 Renamed Files
*   `path/to/old-word-file.ext` -> `path/to/new-word-file.ext`

### 🔄 Updated Code References
Provide **ONLY** the necessary modified code blocks with file path headers. Do not output unchanged files.

```javascript
// File: path/to/file.ext
// [Updated code snippet only]