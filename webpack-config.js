module.exports = {
  devtool: 'inline-source-map',

  module: {
    rules: [
      {
        // TypeScript
        test: /\.ts?$/,
        exclude: /node_modules/,
        use: 'ts-loader'
      },
      {
        // Images
        test: /\.(png|jpe?g|gif|webp|svg)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'images/[name][ext]'
        }
      }
    ]
  },

  output: {
    filename: 'bundle.js'
  }
}