## **MCP Tools: Neo4j Knowledge Graph**

**IMPORTANT: This project is backed by a Neo4j knowledge graph. ALWAYS query the graph BEFORE using Grep/Glob/Read.**
The graph is faster, cheaper, and gives structural context (callers, dependencies, test coverage) that file scanning cannot.

---

### **When to use Neo4j FIRST**

- **Exploring code**
  → Query nodes (functions, classes) instead of Grep

- **Understanding impact**
  → Traverse dependency relationships instead of manually tracing imports

- **Code review**
  → Analyze changed nodes + fetch only relevant subgraphs/snippets

- **Finding relationships**
  → Use graph traversals (callers, callees, imports, tests)

- **Architecture questions**
  → Query high-level graph structure / communities

---

### **Core Operations (Neo4j mindset)**

| Goal            | Graph Approach                             |
| --------------- | ------------------------------------------ |
| Find code       | Node search (by name, embedding, or label) |
| Review changes  | Diff nodes + inspect connected subgraph    |
| Impact analysis | Traverse outgoing/incoming edges           |
| Execution flow  | Path queries                               |
| Test coverage   | Traverse `tests_for` relationships         |
| Refactoring     | Detect unused / weakly connected nodes     |

---

### **Workflow**

1. The graph auto-updates as code changes.
2. Start with **node or semantic search**.
3. Traverse relationships to understand impact.
4. Check **test coverage via graph edges**.
5. Only read files if the graph lacks detail.

---

### **Rule of thumb**

- If you're about to Grep, you're doing it wrong. Query the graph first.
