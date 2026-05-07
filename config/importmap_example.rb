# Example importmap.rb configuration for using archivesspace_browser gem
#
# Add these lines to your config/importmap.rb file:

# Pin the main ArchivesSpace Browser module
pin "archivesspace_browser", to: "archivesspace_browser.js"

# Optional: If you need the utilities module
# pin "archivesspace_browser_utilities", to: "archivesspace_browser_utilities.js"

# If you want to pin all JavaScript from the gem (includes both modules):
# pin_all_from "app/javascript", under: "archivesspace_browser", to: "archivesspace_browser"
