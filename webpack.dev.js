const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
  mode: 'development',
  entry: './development/frontend/simple-app.js',
  devtool: 'inline-source-map',
  output: {
    filename: '[name].bundle.js',
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  devServer: {
    static: './dist',
    port: 8080,
    hot: true,
    open: true,
    historyApiFallback: true,
  },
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
        test: /\.scss$/i,
        use: [
          'style-loader',
          'css-loader',
          {
            loader: 'sass-loader',
            options: {
              api: 'modern',
              sassOptions: {
                quietDeps: true,
                // Suppress deprecation warnings
                logger: {
                  warn: function(message, options) {
                    // Ignore deprecation warnings
                    if (!message.includes('deprecated')) {
                      console.warn(message);
                    }
                  }
                }
              }
            }
          }
        ],
      },
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif|mp4|webm)$/i,
        type: 'asset/resource',
      },
      {
        test: /\.(woff|woff2|eot|ttf|otf)$/i,
        type: 'asset/resource',
      },
      {
        test: /\.html$/i,
        loader: 'html-loader',
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './development/frontend/index.html',
      title: 'MIRA Slide Show Viewer',
    }),
    new CopyWebpackPlugin({
      patterns: [
        {
          from: 'videos',
          to: 'videos',
          noErrorOnMissing: true,
        },
        {
          from: 'data',
          to: 'data',
          noErrorOnMissing: true,
        },
        {
          from: 'development/frontend/examples',
          to: 'development/frontend/examples',
          noErrorOnMissing: true,
        }
      ],
    }),
  ],
  resolve: {
    alias: {
      'video.js$': path.resolve(__dirname, 'node_modules/video.js/dist/video.min.js')
    }
  }
};