module ArchivesspaceBrowser

  class Engine < ::Rails::Engine

    config.generators do |g|
      g.test_framework :rspec
    end

    # Make JavaScript assets available for importmap
    initializer "archivesspace_browser.assets" do |app|
      # Add app/javascript to the asset paths for importmap
      if app.config.respond_to?(:assets)
        app.config.assets.paths << root.join("app", "javascript")
      end
    end

    # For apps using importmap-rails, the JavaScript will be pinned via:
    # pin "archivesspace_browser", to: "archivesspace_browser.js"
    # 
    # The gem provides app/javascript/archivesspace_browser.js
    #
    # Legacy Sprockets support maintained via app/assets/javascripts/

  end

end
