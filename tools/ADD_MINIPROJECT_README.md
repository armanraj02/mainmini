# How to add `miniproject` to this workspace

This project cannot directly clone external GitHub repositories from inside the environment. Instead, use the following instructions locally on your machine to bring the `miniproject` into this repository.

You have three safe options: clone into a subfolder, add as a git submodule, or add as a git subtree. Choose one depending on how you want to manage the external project.

## Option A — Simple clone (fastest)
This copies the repository into a new folder inside this workspace. No git history from `miniproject` will be preserved in the main repo.

Open PowerShell in the workspace root (`c:\Users\HP\OneDrive\Desktop\7777\FloatChatAI`) and run:

```powershell
# Clone remote repo into external/miniproject
git clone https://github.com/armanraj02/miniproject.git external/miniproject

# Add files to current repo and commit
git add external/miniproject
git commit -m "Add external miniproject (cloned)"
```

## Option B — Git submodule (recommended if you want to track upstream changes)
This keeps the external repo as a separate git object and allows upstream updates.

```powershell
# Add submodule
git submodule add https://github.com/armanraj02/miniproject.git external/miniproject

# Initialize and fetch submodule
git submodule update --init --recursive

# Commit the submodule reference
git add .gitmodules external/miniproject
git commit -m "Add miniproject as submodule"
```

To update later:
```powershell
cd external/miniproject
git pull origin main
cd ../..
git add external/miniproject
git commit -m "Update miniproject submodule"
```

## Option C — Git subtree (if you want code included and history merged)
This merges the external repo contents into a subfolder while keeping an importable history.

```powershell
# Add remote and pull subtree
git remote add miniproject-remote https://github.com/armanraj02/miniproject.git
git fetch miniproject-remote
git subtree add --prefix=external/miniproject miniproject-remote main --squash

# Commit
git add external/miniproject
git commit -m "Add miniproject via subtree"
```

---

If you want, I can generate the exact commands for your preferred option and add a small PowerShell script under `tools/` to run them. Tell me which option you prefer and I'll produce the script.