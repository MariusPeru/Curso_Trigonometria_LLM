import base64
import os

def convert_ggb_to_js():
    ggb_path = 'app/Seno.ggb'
    js_output_path = 'app/ggb_data.js'
    
    if not os.path.exists(ggb_path):
        print(f"Error: {ggb_path} not found.")
        return

    with open(ggb_path, "rb") as f:
        encoded_string = base64.b64encode(f.read()).decode('utf-8')
        
    js_content = f'const ggbBase64 = "{encoded_string}";'
    
    with open(js_output_path, "w") as f:
        f.write(js_content)
    
    print(f"Success: Converted {ggb_path} to {js_output_path}")

if __name__ == "__main__":
    convert_ggb_to_js()
