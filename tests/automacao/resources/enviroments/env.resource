# Variáveis que mudam por ambiente (ex: URL, API_KEY, etc.)
# Deve conter somente variáveis específicas de ambiente

*** Variables ***
${URL}    http://localhost:4200
${USER}   %{CV_EMAIL}
${PASS}   %{CV_SENHA}
