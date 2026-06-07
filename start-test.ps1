$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot
Get-Content ".\razorpay-test.env" | ForEach-Object {
  if ($_ -and -not $_.StartsWith("#")) {
    $name, $value = $_.Split("=", 2)
    [Environment]::SetEnvironmentVariable($name.Trim(), $value.Trim(), "Process")
  }
}

& "C:\Users\ganga\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" ".\server.js"
