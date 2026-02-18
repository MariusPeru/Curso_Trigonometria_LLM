from notebooklm_mcp.server import mcp
print(f"Total tools: {len(mcp._tools)}")
for i, tool in enumerate(mcp._tools):
    print(f"{i+1}: {tool.name}")
