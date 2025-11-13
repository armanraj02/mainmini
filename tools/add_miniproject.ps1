<#
PowerShell helper to add `miniproject` to this workspace.

Usage (run locally):
1. Open PowerShell in the workspace root: `c:\Users\HP\OneDrive\Desktop\7777\FloatChatAI`
2. Run: `./tools\add_miniproject.ps1 -Mode init_and_push`

Modes:
- clone: clones the remote into external/miniproject
- submodule: adds remote as a git submodule
- init_and_push: initializes a new repo in external/miniproject and pushes to given remote (requires auth)

Note: This script only writes commands and attempts to run them on your machine. You must have git installed and be authenticated with GitHub (use `gh auth login` or configure a PAT).
#>
param(
    [ValidateSet('clone','submodule','init_and_push')]
    [string]$Mode = 'clone',

    [string]$RemoteUrl = 'https://github.com/armanraj02/miniproject.git',

    [string]$TargetDir = "external/miniproject",

    [string]$DefaultBranch = 'main'
)

function Ensure-WorkspaceRoot {
    $cwd = Get-Location
    if (-not (Test-Path "$cwd\package.json")) {
        Write-Warning "It looks like you're not running this from the project root. Make sure you're in: c:\Users\HP\OneDrive\Desktop\7777\FloatChatAI"
    }
}

Ensure-WorkspaceRoot

switch ($Mode) {
    'clone' {
        Write-Output "Cloning $RemoteUrl into $TargetDir..."
        if (Test-Path $TargetDir) {
            Write-Output "Target folder already exists: $TargetDir"
            exit 1
        }
        git clone $RemoteUrl $TargetDir
        Write-Output "Done. Commit the new folder into the main repo if desired:"
        Write-Output "  git add $TargetDir && git commit -m \"Add miniproject (cloned)\""
    }
    'submodule' {
        Write-Output "Adding submodule $RemoteUrl at $TargetDir..."
        git submodule add $RemoteUrl $TargetDir
        git submodule update --init --recursive
        Write-Output "Commit the submodule reference: git add .gitmodules $TargetDir && git commit -m 'Add miniproject as submodule'"
    }
    'init_and_push' {
        Write-Output "Initializing a new git repo in $TargetDir and pushing to $RemoteUrl"
        if (-not (Test-Path $TargetDir)) { New-Item -ItemType Directory -Path $TargetDir -Force | Out-Null }
        Push-Location $TargetDir
        # Create README if missing
        if (-not (Test-Path README.md)) { "# miniproject" | Out-File -FilePath README.md -Encoding UTF8 }
        git init
        git add README.md
        git commit -m "first commit"
        git branch -M $DefaultBranch
        git remote add origin $RemoteUrl
        Write-Output "About to push to $RemoteUrl. Make sure you're authenticated (gh auth login) or have a PAT set in your git credentials." 
        try {
            git push -u origin $DefaultBranch
        } catch {
            Write-Error "Failed to push. See error above. You may need to authenticate with GitHub (use 'gh auth login' or set a PAT)."
        }
        Pop-Location
    }
}

Write-Output "Script finished. Check the git output above for success/fail messages."