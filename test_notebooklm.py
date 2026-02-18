from notebooklm_mcp.server import notebook_list
import json

result = notebook_list(max_results=5)
print(json.dumps(result, indent=2))
