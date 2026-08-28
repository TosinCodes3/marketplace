# Minimal static file server for previewing the landing pages locally.
# No Node or Python needed. Stop with Ctrl+C.
#   powershell -ExecutionPolicy Bypass -File serve.ps1
#   powershell -ExecutionPolicy Bypass -File serve.ps1 -Port 9000

param(
    [int]$Port = 8080,
    [string]$Root = $PSScriptRoot
)

$ErrorActionPreference = 'Stop'
$rootFull = (Resolve-Path $Root).Path

$types = @{
    '.html' = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.svg'  = 'image/svg+xml'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.webp' = 'image/webp'
    '.gif'  = 'image/gif'
    '.ico'  = 'image/x-icon'
    '.woff2'= 'font/woff2'
    '.mp4'  = 'video/mp4'
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
$listener.Start()
Write-Host "Serving $rootFull"
Write-Host "  http://localhost:$Port/synapse-warm/"
Write-Host "Ctrl+C to stop."

function Send-Response {
    param($Stream, [int]$Status, [string]$Reason, [string]$ContentType, [byte[]]$Body)

    $head = "HTTP/1.1 $Status $Reason`r`n" +
            "Content-Type: $ContentType`r`n" +
            "Content-Length: $($Body.Length)`r`n" +
            "Cache-Control: no-store`r`n" +
            "Connection: close`r`n`r`n"
    $headBytes = [System.Text.Encoding]::ASCII.GetBytes($head)
    $Stream.Write($headBytes, 0, $headBytes.Length)
    if ($Body.Length -gt 0) { $Stream.Write($Body, 0, $Body.Length) }
    $Stream.Flush()
}

while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
        $client.ReceiveTimeout = 5000
        $stream = $client.GetStream()
        $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII)

        $requestLine = $reader.ReadLine()
        if ([string]::IsNullOrWhiteSpace($requestLine)) { continue }

        $parts = $requestLine -split ' '
        $rawPath = ($parts[1] -split '\?')[0]
        $path = [System.Uri]::UnescapeDataString($rawPath)

        $relative = $path.TrimStart('/') -replace '/', '\'
        if ($relative -eq '') { $relative = 'index.html' }

        $candidate = Join-Path $rootFull $relative
        if (Test-Path -LiteralPath $candidate -PathType Container) {
            $candidate = Join-Path $candidate 'index.html'
        }

        $resolved = $null
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            $resolved = (Resolve-Path -LiteralPath $candidate).Path
        }

        # Refuse anything that escapes the served root.
        if ($resolved -and -not $resolved.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
            $resolved = $null
        }

        if ($resolved) {
            $ext = [System.IO.Path]::GetExtension($resolved).ToLower()
            $ctype = $types[$ext]
            if (-not $ctype) { $ctype = 'application/octet-stream' }
            $bytes = [System.IO.File]::ReadAllBytes($resolved)
            Send-Response -Stream $stream -Status 200 -Reason 'OK' -ContentType $ctype -Body $bytes
            Write-Host "200 $path"
        }
        else {
            $bytes = [System.Text.Encoding]::UTF8.GetBytes('<h1>404</h1><p>Not found.</p>')
            Send-Response -Stream $stream -Status 404 -Reason 'Not Found' -ContentType 'text/html; charset=utf-8' -Body $bytes
            Write-Host "404 $path"
        }
    }
    catch {
        Write-Host "err $($_.Exception.Message)"
    }
    finally {
        if ($client) { $client.Close() }
    }
}
