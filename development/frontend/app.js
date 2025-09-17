/**
 * MIRA Slide Show Viewer - Main Application Entry Point
 */

// Import styles
import './styles/app.scss';

// Import Video.js
import videojs from 'video.js';

// Make Video.js available globally for the component
window.videojs = videojs;

(function() {
    'use strict';

    // Initialize modules first
    angular.module('mira.components', []);
    angular.module('mira.slideshow', []);
    angular.module('mira.services', []);
    angular.module('mira.controllers', []);

    // Define the main MIRA application module
    angular.module('mira', [
        'mira.components',
        'mira.slideshow',
        'mira.services',
        'mira.controllers'
    ])
    .config(configureApp)
    .run(runApp);

    configureApp.$inject = ['$locationProvider'];
    runApp.$inject = ['$log'];

    function configureApp($locationProvider) {
        // Configure HTML5 mode for cleaner URLs
        $locationProvider.html5Mode({
            enabled: false, // Disable for development
            requireBase: false
        });
    }

    function runApp($log) {
        $log.info('MIRA Slide Show Viewer application started');
        console.log('Angular app running...');
    }

})();

// Import and initialize components
import './components/countdown-timer.js';
import './components/slideshow-viewer.js';
import './services/case-service.js';
import './controllers/main-controller.js';
import './examples/slideshow-example.js';