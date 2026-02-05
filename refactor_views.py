import os
import shutil

# Paths
BASE_DIR = r"c:\Users\PUSHKAR\OneDrive\Desktop\testdata\app\components\views"
STYLES_IMPORT_OLD = 'from "../../styles/AppStyles";'
STYLES_IMPORT_NEW = 'from "../../../styles/AppStyles";'

def refactor_views():
    # Get all .jsx files in views folder
    files = [f for f in os.listdir(BASE_DIR) if f.endswith('.jsx')]

    for filename in files:
        component_name = filename.replace('.jsx', '')
        old_file_path = os.path.join(BASE_DIR, filename)
        
        # New folder path
        new_folder_path = os.path.join(BASE_DIR, component_name)
        
        # Create folder
        if not os.path.exists(new_folder_path):
            os.makedirs(new_folder_path)
            print(f"Created folder: {new_folder_path}")

        # New file paths
        new_jsx_path = os.path.join(new_folder_path, filename)
        new_css_path = os.path.join(new_folder_path, f"{component_name}.css")

        # 1. Move/Copy JSX
        try:
            with open(old_file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            # Fix imports
            # Fix AppStyles depth
            if '"../../styles/AppStyles"' in content:
                content = content.replace('"../../styles/AppStyles"', '"../../../styles/AppStyles"')
            elif "'../../styles/AppStyles'" in content:
                content = content.replace("'../../styles/AppStyles'", "'../../../styles/AppStyles'")
            
            # Add CSS import if not present
            if f'import "./{component_name}.css"' not in content:
                # Insert after the last import
                lines = content.split('\n')
                last_import_idx = -1
                for i, line in enumerate(lines):
                    if line.strip().startswith('import'):
                        last_import_idx = i
                
                if last_import_idx != -1:
                    lines.insert(last_import_idx + 1, f'import "./{component_name}.css";')
                    content = '\n'.join(lines)

            # Write to new location
            with open(new_jsx_path, 'w', encoding='utf-8') as f:
                f.write(content)
            
            # Delete old file
            os.remove(old_file_path)
            print(f"Moved and updated: {filename}")

        except Exception as e:
            print(f"Error processing {filename}: {e}")

        # 2. Create CSS file
        if not os.path.exists(new_css_path):
            with open(new_css_path, 'w', encoding='utf-8') as f:
                f.write(f"/* Styles for {component_name} */\n")
                f.write(".container {\n  padding: 20px;\n}\n")
            print(f"Created CSS: {component_name}.css")

if __name__ == "__main__":
    refactor_views()
