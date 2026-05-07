# ArchivesSpace Browser - Importmap Migration Guide

## Overview

The ArchivesSpace Browser gem has been updated to support modern Rails applications using importmap-rails instead of Sprockets. This guide explains the changes and how to use the gem with both asset pipelines.

## What Changed

### Old (Sprockets) Approach
- JavaScript in `app/assets/javascripts/archivesspace_browser/archivesspace_browser.js.erb`
- Used ERB to inject Rails configuration
- Prototype-based JavaScript
- Loaded via Sprockets manifest with `//= require archivesspace_browser/archivesspace_browser`

### New (Importmap) Approach  
- JavaScript in `app/javascript/archivesspace_browser.js`
- ES6 module with class syntax
- Reads configuration from meta tag
- Imported as ES6 module: `import ArchivesspaceBrowser from "archivesspace_browser"`

## Installation for Importmap (Recommended)

### 1. Add gem to your Gemfile

```ruby
gem 'archivesspace_browser', path: '../path/to/gem'
# Or from git:
# gem 'archivesspace_browser', git: 'https://github.com/your/repo'
```

### 2. Add meta tag to your layout

Add this to your `app/views/layouts/application.html.erb` in the `<head>` section:

```erb
<meta name="app-root" content="<%= Rails.application.config.action_controller.relative_url_root %>">
```

### 3. Pin the module in importmap

Add to `config/importmap.rb`:

```ruby
pin "archivesspace_browser", to: "archivesspace_browser.js"
```

Or use pin_all_from if you want to include all JavaScript from the gem:

```ruby
# Pin all JavaScript files from the gem
pin_all_from "archivesspace_browser/app/javascript", under: "archivesspace_browser"
```

### 4. Import and use in your JavaScript

In your `app/javascript/application.js`:

```javascript
import ArchivesspaceBrowser from "archivesspace_browser"
```

Then in your page-specific JavaScript or in a DOMContentLoaded handler:

```javascript
document.addEventListener('DOMContentLoaded', function() {
  const callback = function(data) { 
    // Handle the selected record
    console.log('Selected record:', JSON.parse(data));
    // Do something with the data...
  }
  
  new ArchivesspaceBrowser({ callback: callback });
});
```

### 5. Add the container element to your view

```erb
<div id="archivesspace-browser"></div>
<div id="record-pane"></div>
```

## Legacy Sprockets Support

The gem still includes the original Sprockets version for backward compatibility.

### Using with Sprockets

1. In your `app/assets/javascripts/application.js`:

```javascript
//= require archivesspace_browser/archivesspace_browser
```

2. Initialize in your JavaScript:

```javascript
document.addEventListener('DOMContentLoaded', function() {
  var callback = function(data) { 
    // Handle selected record
  }
  new ArchivesspaceBrowser({ callback: callback });
});
```

## Migration Steps for Existing Apps

If you're migrating an existing application from Sprockets to importmap:

1. **Update your layout** - Add the app-root meta tag (see step 2 above)

2. **Setup importmap** - If not already using it:
   ```bash
   bundle add importmap-rails
   rails importmap:install
   ```

3. **Pin the module** - Add to `config/importmap.rb` (see step 3 above)

4. **Update your JavaScript** - Convert from Sprockets requires to ES6 imports

   Before (Sprockets):
   ```javascript
   //= require archivesspace_browser/archivesspace_browser
   ```

   After (Importmap):
   ```javascript
   import ArchivesspaceBrowser from "archivesspace_browser"
   ```

5. **Test** - Verify the browser loads and functions correctly

## Utilities Module

The new ES6 version includes all necessary utility functions inline. However, if your app has a `utilities.js` module with common functions (like `show()`, `hide()`, `getUrl()`, etc.), you can optionally use those instead by modifying the archivesspace_browser.js to import them.

The gem also provides `archivesspace_browser_utilities.js` with the utility functions used by the browser, which you can import if needed:

```javascript
import { show, hide, getUrl } from "archivesspace_browser_utilities"
```

## Differences Between Versions

### Configuration

**Sprockets**: Uses ERB to inject Rails configuration at asset compile time
```javascript
function rootPath() {
  return '<%= Rails.application.config.action_controller.relative_url_root %>';
}
```

**Importmap**: Reads from meta tag at runtime
```javascript
function rootPath() {
  return document.querySelector('meta[name="app-root"]')?.content || '';
}
```

### Syntax

**Sprockets**: Prototype-based
```javascript
function ArchivesspaceBrowser(options) {
  this.options = options;
}

ArchivesspaceBrowser.prototype.generate = function() {
  // ...
}
```

**Importmap**: ES6 class
```javascript
class ArchivesspaceBrowser {
  constructor(options) {
    this.options = options;
  }

  generate() {
    // ...
  }
}

export default ArchivesspaceBrowser;
```

### Module Loading

**Sprockets**: Global namespace
```javascript
// Automatically available as global ArchivesspaceBrowser
new ArchivesspaceBrowser({ callback: callback });
```

**Importmap**: Explicit imports
```javascript
import ArchivesspaceBrowser from "archivesspace_browser"
new ArchivesspaceBrowser({ callback: callback });
```

## Troubleshooting

### Module not found

If you get "Module not found: archivesspace_browser":

1. Check that the gem is properly installed: `bundle list | grep archivesspace`
2. Verify the pin in `config/importmap.rb`
3. Check that `app/javascript/archivesspace_browser.js` exists in the gem
4. Try restarting your Rails server

### rootPath is empty

If the root path isn't working:

1. Verify the meta tag is in your layout's `<head>` section
2. Check the meta tag content in your browser's developer tools
3. Ensure `Rails.application.config.action_controller.relative_url_root` is set if your app uses a subpath

### Callback not firing

Ensure your callback function is defined and passed correctly:

```javascript
const callback = (data) => {
  console.log('Callback received:', data);
  // Your logic here
}

new ArchivesspaceBrowser({ callback: callback });
```

## Example Applications

See the test applications in this repository:

- `archivesspace_browser_test_app/` - Example using Sprockets (legacy)
- Reference the wonda application for a complete importmap example

## Further Reading

- [importmap-rails](https://github.com/rails/importmap-rails)
- [Using JavaScript with importmap in Rails 7](https://guides.rubyonrails.org/working_with_javascript_in_rails.html#import-maps)
