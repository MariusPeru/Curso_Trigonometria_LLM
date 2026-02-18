import os
import sys
import json

# Añadir la ruta de los paquetes si es necesario
sys.path.append(r'C:\Users\USUARIO\AppData\Local\Programs\Python\Python312\Lib\site-packages')

from notebooklm_mcp.server import get_client

try:
    client = get_client()
    notebooks = client.list_notebooks()
    
    print("--- Resultado de la Prueba Funcional ---")
    print(f"Total de notebooks encontrados: {len(notebooks)}")
    for nb in notebooks[:5]:
        print(f" - {nb.title} (ID: {nb.id})")
    
    if not notebooks:
        print("No se encontraron notebooks, pero la conexión fue exitosa.")
        
except Exception as e:
    print(f"Error en la prueba: {e}")
