$configPath = Join-Path $PSScriptRoot '../.env'
if (-not (Test-Path -LiteralPath $configPath)) {
    throw 'Crie o arquivo .env na raiz a partir de .env.example.'
}

$values = @{}
foreach ($line in Get-Content -LiteralPath $configPath) {
    if ($line -match '^([A-Z_]+)=(.*)$') {
        $values[$Matches[1]] = $Matches[2]
    }
}

foreach ($key in @('POSTGRES_PASSWORD', 'FIREBASE_PROJECT_ID', 'FIREBASE_ADMIN_EMAIL')) {
    if ([string]::IsNullOrWhiteSpace($values[$key])) {
        throw "Preencha $key no arquivo .env."
    }
}

$env:ConnectionStrings__Leiloes = "Host=localhost;Port=5432;Database=leiloes;Username=leiloes;Password=$($values['POSTGRES_PASSWORD'])"
$env:Firebase__ProjectId = $values['FIREBASE_PROJECT_ID']
$env:Firebase__AdminEmail = $values['FIREBASE_ADMIN_EMAIL']
dotnet run --project (Join-Path $PSScriptRoot 'Leiloes.Api')
