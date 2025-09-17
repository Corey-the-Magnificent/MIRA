module.exports = function(config) {
  config.set({
    // Base path that will be used to resolve all patterns
    basePath: '',

    // Frameworks to use
    frameworks: ['jasmine'],

    // List of files / patterns to load in the browser
    files: [
      // Angular and dependencies
      'node_modules/angular/angular.js',
      'node_modules/angular-mocks/angular-mocks.js',
      'node_modules/video.js/dist/video.min.js',
      'node_modules/video.js/dist/video-js.css',

      // Application files
      'development/frontend/components/*.js',
      'development/frontend/services/*.js',
      'development/frontend/examples/*.js',

      // Template files
      'development/frontend/components/*.html',

      // Test files
      'test/unit/*.spec.js',
      'test/integration/*.spec.js'
    ],

    // List of files to exclude
    exclude: [],

    // Preprocess matching files before serving them to the browser
    preprocessors: {
      'development/frontend/components/*.html': ['ng-html2js'],
      'development/frontend/**/*.js': ['webpack'],
      'test/**/*.spec.js': ['webpack']
    },

    // Configure ng-html2js preprocessor
    ngHtml2JsPreprocessor: {
      stripPrefix: 'development/frontend/',
      moduleName: 'templates'
    },

    // Webpack configuration for tests
    webpack: {
      mode: 'development',
      module: {
        rules: [
          {
            test: /\.js$/,
            exclude: /node_modules/,
            use: {
              loader: 'babel-loader',
              options: {
                presets: ['@babel/preset-env']
              }
            }
          },
          {
            test: /\.css$/i,
            use: ['style-loader', 'css-loader'],
          },
          {
            test: /\.scss$/i,
            use: ['style-loader', 'css-loader', 'sass-loader'],
          }
        ]
      },
      resolve: {
        alias: {
          'video.js': require.resolve('video.js/dist/video.min.js')
        }
      }
    },

    webpackMiddleware: {
      noInfo: true,
      stats: 'errors-only'
    },

    // Test results reporter to use
    reporters: ['progress'],

    // Web server port
    port: 9876,

    // Enable / disable colors in the output (reporters and logs)
    colors: true,

    // Level of logging
    logLevel: config.LOG_INFO,

    // Enable / disable watching file and executing tests on file changes
    autoWatch: true,

    // Start these browsers
    browsers: ['ChromeHeadless'],

    // Custom Chrome launcher for CI environments
    customLaunchers: {
      ChromeHeadlessCI: {
        base: 'ChromeHeadless',
        flags: ['--no-sandbox', '--disable-web-security']
      }
    },

    // Continuous Integration mode - run tests once and exit
    singleRun: false,

    // Concurrency level - how many browser instances can be started simultaneously
    concurrency: Infinity,

    // Client configuration
    client: {
      jasmine: {
        random: false
      }
    }
  });
};