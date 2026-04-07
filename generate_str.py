import os
import shutil

# Base directory where the script is located
BASE_DIR = "/home/abhi/monorepo/multi-lang-monorepo/apps/api/src/professional-data"

# Source entities directory
SRC_DIR = os.path.join(BASE_DIR, "entities")

# Special nested cases
SPECIAL_CASES = {
    "location": os.path.join(BASE_DIR, "services", "basics", "services", "location", "entities"),
    "social-profile": os.path.join(BASE_DIR, "services", "basics", "services", "social-profile", "entities"),
}

# Process each .entity.ts file in the entities directory
for filename in os.listdir(SRC_DIR):
    if filename.endswith(".entity.ts"):
        base_name = filename.replace(".entity.ts", "")

        # Determine the destination path
        if base_name in SPECIAL_CASES:
            dest_dir = SPECIAL_CASES[base_name]
        else:
            dest_dir = os.path.join(BASE_DIR, "services", base_name, "entities")

        # Ensure destination directory exists
        os.makedirs(dest_dir, exist_ok=True)

        # Full source and destination paths
        src_file = os.path.join(SRC_DIR, filename)
        dest_file = os.path.join(dest_dir, filename)

        # Move the file
        shutil.move(src_file, dest_file)
        print(f"Moved {filename} → {dest_dir}")
