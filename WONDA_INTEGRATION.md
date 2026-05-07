# Integration Steps for Wonda

This document provides the specific steps to integrate the updated archivesspace_browser gem into the Wonda application.

## Prerequisites

The archivesspace_browser gem has been updated with:
- ✅ ES6 module version in `app/javascript/archivesspace_browser.js`
- ✅ ES6 class syntax (no more prototype-based code)
- ✅ Meta tag support (no ERB dependency)
- ✅ Backward compatibility with Sprockets maintained

## Integration Steps

### 1. Update or Verify Gem Source

In Wonda's `Gemfile`, ensure the gem points to the updated version:

```ruby
gem 'archivesspace_browser', path: '../gems/archivesspace_browser'
# Or when pushed to git:
# gem 'archivesspace_browser', git: 'https://github.ncsu.edu/NCSU-Libraries/archivesspace_browser_rails.git', branch: 'importmap'
```

Then run:
```bash
bundle install
```

### 2. Verify Meta Tag in Layout

Check that `app/views/layouts/application.html.erb` has the meta tag in the `<head>` section:

```erb
<meta name="app-root" content="<%= Rails.application.config.action_controller.relative_url_root %>">
```

✅ **Already present in Wonda's layout** - No changes needed!

### 3. Update config/importmap.rb

Replace or update the existing entry (line 6 currently has a TODO):

**Current (with TODO):**
```ruby
pin "archivesspace_browser", to: "archivesspace_browser.js"
# TODO: Verify this works or vendor the gem's JavaScript asset
```

**Updated (remove TODO):**
```ruby
pin "archivesspace_browser", to: "archivesspace_browser.js"
```

The gem now properly provides this file at `app/javascript/archivesspace_browser.js`.

### 4. Update app/javascript/application.js

The current import should work as-is:
```javascript
import "archivesspace_browser"
```

But you may want to verify it's actually used. If there's specific initialization needed for certain pages, you might want to move this to a page-specific JavaScript file or check for the presence of the container before initializing.

### 5. How to Use in Your Views

In any view where you want the ArchivesSpace browser:

```erb
<div id="archivesspace-browser"></div>
<div id="record-pane"></div>
```

Or use the helper if available:
```erb
<%= archivesspace_browser %>
```

### 6. Initialize with Callback

If you need to customize the initialization or add a callback, create a new file like `app/javascript/archivesspace_integration.js`:

```javascript
import ArchivesspaceBrowser from "archivesspace_browser"

document.addEventListener('DOMContentLoaded', function() {
  // Only initialize if the container exists on this page
  if (document.querySelector('#archivesspace-browser')) {
    
    const handleRecordSelection = (data) => {
      const record = JSON.parse(data);
      console.log('Selected ArchivesSpace record:', record);
      
      // Your custom logic here
      // For example, update a form field:
      const uriField = document.querySelector('#aspace_uri');
      if (uriField) {
        uriField.value = record.uri;
      }
      
      const titleField = document.querySelector('#aspace_title');
      if (titleField) {
        titleField.value = record.title || record.display_string;
      }
    }
    
    new ArchivesspaceBrowser({ 
      callback: handleRecordSelection 
    });
  }
});
```

Then import this in your `application.js` or in a page-specific JavaScript file:
```javascript
import "archivesspace_integration"
```

And pin it in `config/importmap.rb`:
```ruby
pin "archivesspace_integration", to: "archivesspace_integration.js"
```

### 7. Restart Rails Server

After making these changes:
```bash
rails restart
# or if using a process manager:
# foreman restart
```

## Testing Checklist

After integration, test the following:

- [ ] Wonda starts without errors
- [ ] Navigate to a page with the ArchivesSpace browser
- [ ] Browser interface renders correctly
- [ ] Search functionality works
  - [ ] Type at least 3 characters
  - [ ] Results appear
  - [ ] Can select a resource
- [ ] Tree navigation works
  - [ ] Tree loads after selecting resource
  - [ ] Can click through tree levels
  - [ ] Can go back to search
- [ ] Record selection works
  - [ ] Can select a final record
  - [ ] Record pane updates
  - [ ] Callback receives data (if configured)
- [ ] Check browser console for errors
- [ ] Check network tab for API requests to `/archivesspace_browser/*`

## Configuration

The ArchivesSpace connection should already be configured in:
```
config/initializers/archivesspace_config.rb
```

No changes needed to the configuration.

## Troubleshooting

### Module not found error

**Error:** `Failed to resolve import "archivesspace_browser"`

**Solution:**
1. Verify gem is installed: `bundle list | grep archivesspace`
2. Check the pin in `config/importmap.rb`
3. Restart Rails server
4. Clear browser cache and reload

### rootPath is empty

**Error:** API requests go to wrong path

**Solution:**
1. Verify meta tag exists in layout
2. Check in browser DevTools: `document.querySelector('meta[name="app-root"]').content`
3. Ensure `config.action_controller.relative_url_root` is set if using subpath

### Browser doesn't render

**Error:** Nothing appears on the page

**Solution:**
1. Check that container div exists: `<div id="archivesspace-browser"></div>`
2. Check browser console for JavaScript errors
3. Verify import is happening: look for network request for the JS file
4. Check that JavaScript is being loaded: look in page source for importmap

### CSS styling issues

**Note:** The CSS is still loaded via the asset pipeline (Sprockets), not importmap.

Ensure in `app/assets/stylesheets/application.css`:
```css
*= require archivesspace_browser/archivesspace_browser
```

## What Changed in the Gem

Key differences from the old version:

1. **JavaScript Location:**
   - Old: `app/assets/javascripts/archivesspace_browser/archivesspace_browser.js.erb`
   - New: `app/javascript/archivesspace_browser.js`

2. **Syntax:**
   - Old: Prototype-based, ERB template
   - New: ES6 class, no ERB

3. **Configuration:**
   - Old: ERB injection at compile time
   - New: Meta tag reading at runtime

4. **Module System:**
   - Old: Global scope
   - New: ES6 import/export

5. **Backward Compatibility:**
   - Old Sprockets version still exists and works
   - No breaking changes to API or configuration

## Benefits

- ✅ Modern JavaScript (ES6+)
- ✅ No asset compilation needed
- ✅ Better maintainability
- ✅ Runtime configuration
- ✅ Modular and importable
- ✅ Backward compatible

## Support

For issues, see:
- [IMPORTMAP_MIGRATION.md](./IMPORTMAP_MIGRATION.md) - Comprehensive migration guide
- [MIGRATION_SUMMARY.md](./MIGRATION_SUMMARY.md) - Technical details
- [examples/importmap_usage_example.js](./examples/importmap_usage_example.js) - Usage examples

## Quick Reference

**Import:**
```javascript
import ArchivesspaceBrowser from "archivesspace_browser"
```

**Initialize:**
```javascript
new ArchivesspaceBrowser({ callback: myCallback });
```

**Container:**
```html
<div id="archivesspace-browser"></div>
<div id="record-pane"></div>
```

**Meta tag:**
```erb
<meta name="app-root" content="<%= Rails.application.config.action_controller.relative_url_root %>">
```

**Pin:**
```ruby
pin "archivesspace_browser", to: "archivesspace_browser.js"
```
