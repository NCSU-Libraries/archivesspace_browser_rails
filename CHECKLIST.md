# Quick Start Checklist

Use this checklist when integrating the updated gem into Wonda or any other Rails app using importmap.

## Pre-Integration Checklist

- [ ] Gem has been updated on the `importmap` branch
- [ ] All JavaScript files are created in `app/javascript/`
- [ ] JavaScript syntax validated (run: `node --check app/javascript/*.js`)
- [ ] Documentation reviewed
- [ ] Git changes committed to gem repository

## Integration Checklist (For Wonda)

### 1. Update Gem
- [ ] Update Gemfile with gem path or git URL
- [ ] Run `bundle install`
- [ ] Verify gem installed: `bundle list | grep archivesspace`

### 2. Configuration
- [ ] Meta tag exists in layout: `<meta name="app-root" content="...">`
- [ ] Pin exists in `config/importmap.rb`: `pin "archivesspace_browser"`
- [ ] Import exists in `app/javascript/application.js`: `import "archivesspace_browser"`
- [ ] ArchivesSpace config exists: `config/initializers/archivesspace_config.rb`

### 3. View Setup
- [ ] Container div added to view: `<div id="archivesspace-browser"></div>`
- [ ] Record pane div added: `<div id="record-pane"></div>`
- [ ] CSS still included in stylesheets manifest

### 4. Testing
- [ ] Rails server starts without errors
- [ ] Navigate to page with browser
- [ ] Browser interface renders
- [ ] Search works (type 3+ characters)
- [ ] Results display
- [ ] Can select a resource
- [ ] Tree navigation works
- [ ] Can traverse tree levels
- [ ] Back to search works
- [ ] Can select final record
- [ ] Record pane updates correctly
- [ ] No JavaScript errors in console
- [ ] Network requests to `/archivesspace_browser/*` succeed

### 5. Custom Integration (Optional)
- [ ] Custom callback function created (if needed)
- [ ] Callback tested with real data
- [ ] Form fields update correctly (if applicable)
- [ ] Data saved to database (if applicable)

### 6. Deployment
- [ ] Changes committed to Wonda repository
- [ ] Tested in development environment
- [ ] Tested in staging environment (if available)
- [ ] Ready for production deployment

## Verification Commands

```bash
# Verify gem is installed
bundle list | grep archivesspace

# Check JavaScript syntax
node --check app/javascript/archivesspace_browser.js

# View gem contents
bundle show archivesspace_browser

# Check if importmap includes the module
bin/importmap json | grep archivesspace

# Start Rails server
rails s
```

## Common Issues & Quick Fixes

| Issue | Quick Fix |
|-------|-----------|
| Module not found | Check pin in importmap.rb, restart server |
| rootPath empty | Verify meta tag in layout |
| Browser doesn't render | Check container div exists, check console |
| CSS missing | Verify CSS included in stylesheets manifest |
| API errors | Check ArchivesSpace config and connectivity |

## Success Criteria

✅ Browser renders on page
✅ Search returns results
✅ Tree navigation functional
✅ Record selection works
✅ Callback receives data
✅ No JavaScript errors
✅ No network errors
✅ User can successfully select ArchivesSpace records

## Rollback Plan (If Needed)

If issues arise:

1. Revert Wonda's Gemfile to previous gem version
2. Run `bundle install`
3. Restart Rails server
4. Old Sprockets version will still work

The gem maintains backward compatibility, so Sprockets-based apps continue working unchanged.

## Documentation Reference

- [WONDA_INTEGRATION.md](./WONDA_INTEGRATION.md) - Detailed integration steps for Wonda
- [IMPORTMAP_MIGRATION.md](./IMPORTMAP_MIGRATION.md) - General migration guide
- [MIGRATION_SUMMARY.md](./MIGRATION_SUMMARY.md) - Technical details and changes
- [examples/importmap_usage_example.js](./examples/importmap_usage_example.js) - Code examples

## Timeline Estimate

- **Gem Update**: ✅ Complete
- **Integration**: ~15-30 minutes
- **Testing**: ~30-60 minutes
- **Total**: ~1-2 hours

## Contact

For issues or questions, refer to the documentation above or contact the gem maintainer.
