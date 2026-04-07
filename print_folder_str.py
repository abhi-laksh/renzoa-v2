import os

struc = []


def print_tree(start_path, prefix=""):
    """Recursively prints the folder structure starting at start_path."""
    entries = sorted(os.listdir(start_path))
    entries_count = len(entries)


    for i, entry in enumerate(entries):
        if(entry.startswith('.') and entry != '.'):
            continue

        path = os.path.join(start_path, entry)

        connector = "└── " if i == entries_count - 1 else "├── "
        print(prefix + connector + entry)

        struc.append(prefix + connector + entry + "\n")

        if os.path.isdir(path):
            extension = "    " if i == entries_count - 1 else "│   "
            print_tree(path, prefix + extension)

# Example usage
if __name__ == "__main__":
    import sys
    root_dir = sys.argv[1] if len(sys.argv) > 1 else "."
    print(root_dir)
    print_tree(root_dir)

    with open("folder_structure.txt", "w") as f:
        f.write("".join(struc))