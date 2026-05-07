# Importmap Migration Summary

## What Was Done

This gem has been successfully updated to support modern Rails applications using importmap-rails while maintaining backward compatibility with Sprockets.

### Files Created

1. **app/javascript/archivesspace_browser.js**
   - New ES6 module version of the ArchivesSpace Browser
   - Converted from prototype-based to ES6 class syntax
   - Removed ERB dependency (uses meta tag instead)
   - Includes all necessary utility functions inline
   - Exports `ArchivesspaceBrowser` class as default export

2. **app/javascript/archivesspace_browser_utilities.js**
   - Optional standalone utilities module
   - Provides common functions used by the browser
   - Can be imported separately if needed

3. **lib/archivesspace_browser/engine.rb** (updated)
   - Added initializer to include app/javascript in asset paths
   - Supports both importmap and Sprockets

4. **IMPORTMAP_MIGRATION.md**
   - Comprehensive migration guide
   - Installation instructions for importmap
   - Troubleshooting tips
   - Comparison of old vs new approaches

5. **README.md** (updated)
   - Added prominent notice about importmap support
   - Quick start guide for importmap apps
   - Link to detailed migration guide

6. **config/importmap_example.rb**
   - Example configuration for pinning the module

7. **examples/importmap_usage_example.js**
   - Example code showing how to use the browser
   - Multiple usage patterns demonstrated

### Files Retained (Backward Compatibility)

- **app/assets/javascripts/archivesspace_browser/archivesspace_browser.js.erb**
  - Original Sprockets version kept for legacy apps
  - No changes made to maintain compatibility

### Key Technical Changes

#### 1. Module System
- **Old**: Global scope, prototype-based
- **New**: ES6 modules with import/export

#### 2. Configuration Injection
- **Old**: ERB template processing (`.js.erb`)
  ```javascript
  function rootPath() {
    return '<%= Rails.application.config.action_controller.relative_url_root %>';
  }
  ```
- **New**: Meta tag reading at runtime
  ```javascript
  function rootPath() {
    return document.querySelector('meta[name="app-root"]')?.content || '';
  }
  ```

#### 3. Class Structure
- **Old**: Prototype-based constructor
  ```javascript
  function ArchivesspaceBrowser(options) { ... }
  ArchivesspaceBrowser.prototype.method = function() { ... }
  ```
- **New**: ES6 class
  ```javascript
  class ArchivesspaceBrowser {
    constructor(options) { ... }
    method() { ... }
  }
  ```

#### 4. Variable Declarations
- **Old**: `var` keyword
- **New**: `const` and `let` with appropriate scoping

#### 5. Arrow Functions
- **Old**: Traditional function expressions
- **New**: Arrow functions for callbacks and event handlers

## Integration with Consuming Apps

### Required in Consuming App

1. **Meta Tag** (in layout):
   ```erb
   <meta name="app-root" content="<%= Rails.application.config.action_controller.relative_url_root %>">
   ```

2. **Importmap Pin** (in config/importmap.rb):
   ```ruby
   pin "archivesspace_browser", to: "archivesspace_browser.js"
   ```

3. **Import Statement** (in JavaScript):
   ```javascript
   import ArchivesspaceBrowser from "archivesspace_browser"
   ```

4. **HTML Container** (in view):
   ```erb
   <%= archivesspace_browser %>
   ```
   or manually:
   ```html
   <div id="archivesspace-browser"></div>
   <div id="record-pane"></div>
   ```

### How It Works

1. Rails engine adds `app/javascript` to asset paths via initializer
2. Importmap resolves the pin to the gem's JavaScript file
3. Browser loads the ES6 module when imported
4. Module reads configuration from meta tag at runtime
5. Class instantiation creates the browser interface
6. Callbacks handle selected records

## Testing Checklist

### In the Gem

- [ ] JavaScript syntax is valid (no errors)
- [ ] All prototype methods converted to class methods
- [ ] No ERB references in the new JS file
- [ ] All utility functions included/available
- [ ] Export statement present
- [ ] Documentation complete

### In a Consuming App (e.g., Wonda)

- [ ] Gem installed and bundled
- [ ] Meta tag added to layout
- [ ] Module pinned in importmap.rb
- [ ] Import statement in application.js
- [ ] Browser renders on page
- [ ] Search functionality works
- [ ] Tree navigation works
- [ ] Record selection works
- [ ] Callback receives data correctly
- [ ] Console shows no JavaScript errors
- [ ] Network requests to /archivesspace_browser/* succeed
- [ ] Selected record displays correctly

### Backward Compatibility

- [ ] Sprockets version still works in test app
- [ ] No breaking changes to API/interface
- [ ] Helper method still works
- [ ] Configuration system unchanged
- [ ] CSS unchanged

## Next Steps for Wonda Integration

1. **Update Gemfile**
   ```ruby
   gem 'archivesspace_browser', path: '../gems/archivesspace_browser'
   ```
   Or update to use git source when ready

2. **Update config/importmap.rb**
   ```ruby
   pin "archivesspace_browser", to: "archivesspace_browser.js"
   ```

3. **Verify meta tag exists in layout**
   Check `app/views/layouts/application.html.erb` for:
   ```erb
   <meta name="app-root" content="<%= Rails.application.config.action_controller.relative_url_root %>">
   ```

4. **Update app/javascript/application.js**
   Remove the old placeholder/broken import if present, ensure correct import:
   ```javascript
   import "archivesspace_browser"
   ```

5. **Test functionality**
   - Navigate to page with browser
   - Test search
   - Test tree navigation
   - Test selection and callback
   - Check console for errors

6. **Remove workarounds**
   - Remove the TODO comment in config/importmap.rb
   - Remove any temporary fixes or vendored versions

## Benefits of This Migration

1. **Modern JavaScript**: Uses current ES6+ syntax and patterns
2. **Better Maintainability**: Class-based structure is easier to understand and modify
3. **No Build Step**: Importmap serves files directly without transpilation
4. **Runtime Configuration**: Meta tag approach more flexible than ERB
5. **Module Isolation**: Explicit imports prevent global namespace pollution
6. **Future Proof**: Aligned with Rails 7+ defaults
7. **Backward Compatible**: Legacy apps can continue using Sprockets version

## Potential Issues & Solutions

### Issue: Module not found
**Solution**: Verify gem is installed, pin is correct, and Rails server restarted

### Issue: rootPath returns empty
**Solution**: Add meta tag to layout, verify content attribute

### Issue: Callback not working
**Solution**: Check callback function is defined and passed correctly to constructor

### Issue: CSS not loading
**Solution**: Ensure CSS is still included via Sprockets or Asset Pipeline (CSS handling unchanged)

### Issue: Can't find archivesspace_browser.js
**Solution**: Check that app/javascript directory exists in gem and engine.rb initializer runs

## Files Changed Summary

- ✅ Created: app/javascript/archivesspace_browser.js (689 lines)
- ✅ Created: app/javascript/archivesspace_browser_utilities.js (94 lines)
- ✅ Updated: lib/archivesspace_browser/engine.rb (added initializer)
- ✅ Created: IMPORTMAP_MIGRATION.md (comprehensive guide)
- ✅ Updated: README.md (added importmap section)
- ✅ Created: config/importmap_example.rb
- ✅ Created: examples/importmap_usage_example.js
- ✅ Retained: app/assets/javascripts/archivesspace_browser/archivesspace_browser.js.erb (unchanged)

Total new lines of code: ~900
Total documentation: ~400 lines
