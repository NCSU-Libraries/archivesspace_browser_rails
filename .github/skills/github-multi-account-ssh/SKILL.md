---
name: github-multi-account-ssh
description: 'Manage GitHub SSH authentication with multiple accounts (personal trevorthornton and enterprise trthorn2_ncstate). Use for troubleshooting git push failures, SSH key conflicts, or authentication issues with public vs enterprise repos.'
argument-hint: 'Optional: describe the issue (e.g., "push failed", "wrong account")'
---

# GitHub Multi-Account SSH Management

## Overview

This skill helps manage SSH authentication for git operations when working with multiple GitHub accounts:
- **Personal account**: `trevorthornton` (for public repos)
- **Enterprise account**: `trthorn2_ncstate` (for NC State enterprise repos on github.com)

## SSH Configuration

The SSH config at `~/.ssh/config` uses host aliases to route connections:

```ssh
Host github-personal
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes
  AddKeysToAgent no

Host github.com
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_rsa
  IdentitiesOnly yes
```

## Key Associations

- `~/.ssh/id_ed25519` → Associated with `trevorthornton` (personal account)
- `~/.ssh/id_rsa` → Associated with `trthorn2_ncstate` (enterprise account)

## Common Issues

### Issue: Git push uses wrong GitHub account

**Symptom**: Error like "Permission denied to trthorn2_ncstate" when pushing to a public repo

**Root cause**: SSH agent has multiple keys loaded, and GitHub accepts the first one it recognizes, ignoring `IdentitiesOnly yes` in the config.

**Diagnosis steps**:
1. Check which keys are in the SSH agent:
   ```bash
   ssh-add -l
   ```

2. Test which account authenticates:
   ```bash
   ssh -T git@github-personal
   # or
   ssh -T git@github.com
   ```

3. Check which key is actually being used (verbose):
   ```bash
   ssh -vT git@github-personal 2>&1 | grep -E "(Offering|Hi)"
   ```

### Solution 1: Force specific key for single push

```bash
GIT_SSH_COMMAND="ssh -i ~/.ssh/id_ed25519 -o IdentitiesOnly=yes" git push origin <branch>
```

### Solution 2: Configure per-repository (recommended)

For repositories that need the personal account:

```bash
git config core.sshCommand "ssh -i ~/.ssh/id_ed25519 -o IdentitiesOnly=yes"
```

Verify:
```bash
git config --get core.sshCommand
```

### Solution 3: Update SSH config (permanent)

Add `IdentityAgent none` to prevent agent interference:

```ssh
Host github-personal
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes
  IdentityAgent none
  AddKeysToAgent no
```

## Repository Setup

### For public repos (trevorthornton access)

1. Set remote to use `github-personal`:
   ```bash
   git remote set-url origin git@github-personal:NCSU-Libraries/repo-name.git
   ```

2. Configure repository SSH command:
   ```bash
   git config core.sshCommand "ssh -i ~/.ssh/id_ed25519 -o IdentitiesOnly=yes"
   ```

### For enterprise repos (trthorn2_ncstate access)

1. Use standard `github.com`:
   ```bash
   git remote set-url origin git@github.com:NC-State-Org/repo-name.git
   ```

2. No special SSH command needed (will use `id_rsa` automatically)

## Troubleshooting Checklist

When git push fails with authentication errors:

1. **Check remote URL**: 
   ```bash
   git remote -v
   ```
   - Public repos should use `git@github-personal:`
   - Enterprise repos should use `git@github.com:`

2. **Test SSH authentication**:
   ```bash
   ssh -T git@github-personal  # Should say "Hi trevorthornton!"
   ssh -T git@github.com        # Should say "Hi trthorn2_ncstate!"
   ```

3. **Check loaded keys**:
   ```bash
   ssh-add -l
   ```
   Both keys should be present for full functionality

4. **Verify key associations on GitHub**:
   - `id_ed25519` should only be in trevorthornton account
   - `id_rsa` should only be in trthorn2_ncstate account
   - A key can only be associated with ONE GitHub account

5. **Check repository SSH config**:
   ```bash
   git config --get core.sshCommand
   ```

## Quick Fix Command

For immediate resolution when pushing to public repo fails:

```bash
git remote set-url origin git@github-personal:$(git remote get-url origin | sed 's|^git@github.com:||') && \
git config core.sshCommand "ssh -i ~/.ssh/id_ed25519 -o IdentitiesOnly=yes" && \
git push
```

This command:
1. Updates remote to use `github-personal` host
2. Configures repository to force `id_ed25519` key
3. Pushes to the remote
