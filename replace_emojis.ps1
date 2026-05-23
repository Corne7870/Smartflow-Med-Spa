$path = "index.html"
$content = Get-Content -Path $path -Encoding UTF8 -Raw

$replacements = @{
    '💉' = '✦'
    '✨' = '✧'
    '🔬' = '◈'
    '🌟' = '◇'
    '🧪' = '✦'
    '💎' = '✧'
    '💧' = '◈'
    '🩸' = '◇'
    '⚕' = '✚'
    '📋' = '❖'
    '🎨' = '✦'
    '💳' = '◈'
    '🏥' = '✚'
    '💬' = '✉'
    '👋' = '✧'
    '📸' = 'IG'
    '📍' = '⚲'
    '📞' = '℡'
    '✉️' = '✉'
    '🕐' = '◷'
    '📘' = 'FB'
    '▶️' = 'YT'
    '♡' = '❤'
}

foreach ($key in $replacements.Keys) {
    $content = $content.Replace($key, $replacements[$key])
}

Set-Content -Path $path -Value $content -Encoding UTF8
Write-Host "Emojis replaced."
