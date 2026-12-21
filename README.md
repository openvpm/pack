# OpenVPM Pack

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-white.svg">
    <img src="docs/images/logo-black.svg" alt="OpenVPM Pack" width="320">
  </picture>
</p>

Create a ZIP archive of a VPM package for distribution.

## Usage

```yaml
steps:
  - uses: actions/checkout@v4

  - uses: openvpm/pack@v0.1.0-alpha.2
    with:
      package-path: Packages/com.example.my-package
      output-path: dist/com.example.my-package.zip
      ignore: |
        Samples~
        .git
```

`package-path` and `output-path` may be absolute paths. Relative paths are resolved from the GitHub workspace.

## Inputs

| Input          | Required | Description                                                                                                               |
| -------------- | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `package-path` | No       | Path to the VPM package directory. Defaults to `.`.                                                                       |
| `output-path`  | Yes      | Path to the output ZIP file, including the filename. Existing files are overwritten.                                      |
| `ignore`       | No       | Package-relative ignore patterns, one per line, using `.gitignore` syntax. Corresponding `.meta` files are also excluded. |

The package's `package.json` is validated against the VPM package manifest schema. The manifest must not be excluded by
`ignore`.

## License

OpenVPM Pack is licensed under the MIT License. See [LICENSE](LICENSE).
