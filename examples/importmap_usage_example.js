// Example: Using ArchivesSpace Browser with Importmap
//
// Add this to your app/javascript/application.js or a page-specific JS file

import ArchivesspaceBrowser from "archivesspace_browser"

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  
  // Define a callback to handle the selected record
  const handleSelectedRecord = (data) => {
    const record = JSON.parse(data);
    
    console.log('Selected ArchivesSpace record:', record);
    
    // Example: Update a form field with the record data
    const titleField = document.querySelector('#record_title');
    if (titleField) {
      titleField.value = record.title || record.display_string;
    }
    
    const uriField = document.querySelector('#record_uri');
    if (uriField) {
      uriField.value = record.uri;
    }
    
    // Example: Show a notification
    alert(`Selected: ${record.title || record.display_string}`);
    
    // Add your custom logic here...
  }
  
  // Initialize the browser with the callback
  // Only initialize if the browser container exists on the page
  if (document.querySelector('#archivesspace-browser')) {
    new ArchivesspaceBrowser({ 
      callback: handleSelectedRecord 
    });
  }
});


// Alternative: Using as a module in a class-based approach

class MyArchivesSpaceIntegration {
  constructor() {
    this.browser = null;
    this.initialize();
  }
  
  initialize() {
    if (document.querySelector('#archivesspace-browser')) {
      this.browser = new ArchivesspaceBrowser({ 
        callback: (data) => this.handleSelection(data)
      });
    }
  }
  
  handleSelection(data) {
    const record = JSON.parse(data);
    console.log('Record selected:', record);
    
    // Your custom handling logic
    this.updateForm(record);
    this.saveToServer(record);
  }
  
  updateForm(record) {
    // Update form fields with record data
  }
  
  saveToServer(record) {
    // Send record data to your server endpoint
  }
}

// Export if you need to use this elsewhere
// export default MyArchivesSpaceIntegration;

// Or initialize directly:
// document.addEventListener('DOMContentLoaded', () => {
//   new MyArchivesSpaceIntegration();
// });
