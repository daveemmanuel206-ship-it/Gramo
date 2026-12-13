# ══════════════════════════════════════════════════════════════
# GRAMO : intègre les photos de plats déposées dans photos/
#   1. recadre chaque photo en carré (centré) et la réduit à 600 x 600 px (JPG léger)
#   2. l'enregistre dans images/plats/<id>.jpg
#   3. branche la photo sur le plat du même id dans js/menu-data.js (elle remplace l'ancienne image)
# Utilisation (depuis le dossier Gramo) :  powershell -ExecutionPolicy Bypass -File scripts\photos.ps1
# Le nom du fichier doit être l'id du plat (voir photos/A_TELECHARGER.md), ex. pad-thai.jpg
# ══════════════════════════════════════════════════════════════
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$racine = Split-Path $PSScriptRoot -Parent
$source = Join-Path $racine 'photos'
$cible = Join-Path $racine 'images\plats'
$menu = Join-Path $racine 'js\menu-data.js'
New-Item -ItemType Directory -Force $cible | Out-Null
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$qualite = New-Object System.Drawing.Imaging.EncoderParameters 1
$qualite.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 82L
$texte = [IO.File]::ReadAllText($menu, [Text.Encoding]::UTF8)
$faites = 0

Get-ChildItem $source -File | Where-Object { $_.Extension -match '^\.(jpe?g|png|webp)$' } | ForEach-Object {
    $id = $_.BaseName.ToLower()
    if ($texte -notmatch "id:\s*'$([regex]::Escape($id))'") { Write-Host "?  $($_.Name) : aucun plat avec l'id « $id » (nom de fichier à vérifier)"; return }
    $img = [System.Drawing.Image]::FromFile($_.FullName)
    try {
        $cote = [Math]::Min($img.Width, $img.Height)
        $bmp = New-Object System.Drawing.Bitmap 600, 600
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, 600, 600),
            (New-Object System.Drawing.Rectangle ([int](($img.Width - $cote) / 2)), ([int](($img.Height - $cote) / 2)), $cote, $cote),
            [System.Drawing.GraphicsUnit]::Pixel)
        $bmp.Save((Join-Path $cible "$id.jpg"), $codec, $qualite)
        $g.Dispose(); $bmp.Dispose()
    } finally { $img.Dispose() }
    # Branche la photo sur le plat : remplace l'absence d'image, l'ancien pixel art ou les GIF (y compris les listes des combos)
    $texte = [regex]::Replace($texte, "(id:\s*'$([regex]::Escape($id))'[^\n]*?image:\s*)(null|'[^']*'|\[[^\]]*\])", "`$1'images/plats/$id.jpg'")
    Write-Host "OK $($_.Name) -> images/plats/$id.jpg"
    $faites++
}
[IO.File]::WriteAllText($menu, $texte, (New-Object Text.UTF8Encoding $false))
Write-Host "$faites photo(s) intégrée(s). Pense à : npm run sync (app Android) et Ctrl+F5 dans le navigateur."
